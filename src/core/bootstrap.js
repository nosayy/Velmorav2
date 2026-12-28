import { drawTrail } from '../ui/trail.js';
import {estimateSceneMemory,evaluateFrameBudget} from '../render/budget.js';
import { createExpedition } from '../game/expedition.js';
import { TestDriver } from '../qa/test-driver.js?v=025qa18';
import { runSelfTests } from '../qa/self-tests.js?v=042';
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { EventBus } from './events.js?v=025qa';
import { FixedLoop } from './loop.js?v=037';
import { QualityManager } from '../render/quality.js?v=035';
import { createRenderer } from '../render/renderer.js';
import { createGpuTimer } from '../render/gpu-timer.js';
import { setupLighting } from '../render/lighting.js?v=042';
import { AssetManager } from '../render/assets.js?v=038';
import { PhysicsWorld } from '../physics/world.js?v=052';
import { createCharacterRig } from '../player/animation.js?v=061';
import { TraversalSystem } from '../player/traversal.js?v=049';
import { PlayerController } from '../player/controller.js?v=049';
import { CameraController } from '../camera/controller.js?v=058';
import { InputRouter } from '../input/router.js';
import { WorldStreaming } from '../world/streaming.js?v=034';
import { InteractionResolver } from '../world/interactions.js?v=049';
import { buildVelmoraWorld, sampleValleyHeight } from '../world/entities.js?v=043';
import { Localization, StorySystem } from '../game/story.js?v=061';
import { QuestSystem } from '../game/quests.js?v=042';
import { InventorySystem } from '../game/inventory.js';
import { CheckpointSystem } from '../game/checkpoints.js?v=042';
import { CombatHazardSystem } from '../game/combat.js';
import { SaveStore } from '../save/store.js?v=054';
import { PeerTransport } from '../net/transport.js?v=042';
import { CoopReplication } from '../net/replication.js';
import { AudioEngine } from '../audio/engine.js?v=049';
import { UIController } from '../ui/hud.js?v=049';
import { installDebugPanel } from '../ui/debug.js?v=042';

import {createSliceSession} from '../game/slice-session.js?v=061';
const preview=new URLSearchParams(location.search).get('chapter')==='station';
const START_POS = preview ? {x:0,y:.15,z:0} : { x: 0, y: sampleValleyHeight(0, 6.2), z: 6.2 };

async function boot() {
  const events = new EventBus();
  const runtimeErrors=[];
  const captureError=(type,message)=>{runtimeErrors.push({type,atMs:Math.round(performance.now()),message:String(message||'Unknown error').slice(0,500)});if(runtimeErrors.length>40)runtimeErrors.shift();};
  window.addEventListener('error',e=>captureError('error',e.message||e.target?.tagName),true);
  window.addEventListener('unhandledrejection',e=>captureError('promise',e.reason?.message||e.reason));
  const qaMode=new URLSearchParams(location.search).get('qa')==='1';
  const qaMemory=new Map();
  const saveStore=new SaveStore(qaMode?{getItem:k=>qaMemory.get(k)??null,setItem:(k,v)=>qaMemory.set(k,String(v)),removeItem:k=>qaMemory.delete(k)}:null);
  const qaDriver=qaMode?new TestDriver(true):null;
  const qaRun={enabled:qaMode,status:qaMode?'ready':'disabled',start:null,end:null};
  const settings = saveStore.loadSettings();
  const loc = new Localization(settings.locale);
  const story = new StorySystem(events, loc);
  const quests = new QuestSystem(events);
  const inventory = new InventorySystem(events);
  const combat = new CombatHazardSystem(events);
  const audio = new AudioEngine();
  audio.setVolumes({ music: settings.volMusic, sfx: settings.volSfx, dialogue: settings.volDialogue });

  const transport = new PeerTransport(events);
  const replication = new CoopReplication(transport, events);
  const streaming = new WorldStreaming();
  const interactions = new InteractionResolver();

  const viewportEl = document.getElementById('viewport');
  const loadingBar = document.getElementById('loading-fill');
  const loadingText = document.getElementById('loading-text');
  const loadingOverlay = document.getElementById('loading-screen');

  const setProgress = (pct, msg) => {
    if (loadingBar) loadingBar.style.width = `${pct}%`;
    if (loadingText) loadingText.textContent = msg;
  };

  let ui;
  let rendererWrap;
  let scene;
  let camera;
  let lighting;
  let assets;
  let physics;
  let traversal;
  let player;
  let localRig = null;
  let remoteRig = null;
  let camCtrl;
  let inputRouter;
  let world;
  let checkpoints;
  let loop;

  let mode = 'menu'; // menu | playing | paused | chapter_done
  let playSeconds = 0;
  let puzzleSeconds=0, instrumentStart=null, respawnRemaining=0;
  function puzzleTime() {
    return puzzleSeconds+(instrumentStart===null?0:(performance.now()-instrumentStart)/1000);
  }
  function stopInstrumentClock() {
    puzzleSeconds=puzzleTime();
    instrumentStart=null;
  }
  let activeSector = 'camp';
  let latestContext = null;
  let adaptiveTimer = 0;
  let expedition;
  let openingCamActive = false;

  const interpPos = { x: START_POS.x, y: START_POS.y, z: START_POS.z };

  try {
    setProgress(15, loc.locale === 'sk' ? 'Inicializácia WebGL renderera...' : 'Initializing WebGL renderer...');
    const quality = new QualityManager(settings.quality);
    rendererWrap = createRenderer(viewportEl, quality);
    const { renderer, canvas } = rendererWrap;
    const gpuTimer=createGpuTimer(renderer.getContext());
    let qaOverlay=null,qaRayLines=null,qaOverlayRequested=false;
    const qaArrowDirection=new THREE.Vector3();
    function updateQARays(){if(!qaRayLines?.visible)return;const pos=qaRayLines.geometry.attributes.position,col=qaRayLines.geometry.attributes.color;let count=0;const now=performance.now();for(const ray of physics.qaRays||[]){if(now-ray.at>250)continue;for(const point of [ray.from,ray.to]){pos.setXYZ(count,...point);col.setXYZ(count,ray.hit?1:.1,ray.hit?.15:1,.2);count++;}}pos.needsUpdate=true;col.needsUpdate=true;qaRayLines.geometry.setDrawRange(0,count);}
    const renderMeasured=()=>{if(qaOverlay)qaOverlay.visible=qaOverlayRequested&&mode==='playing';if(qaRayLines)qaRayLines.visible=qaOverlayRequested&&mode==='playing';physics.qaCaptureRays=qaOverlayRequested&&mode==='playing';updateQARays();if(qaOverlay?.visible&&mode==='playing'){qaOverlay.position.set(player.pos.x,player.pos.y,player.pos.z);qaOverlay.children[0].visible=!player.crouching;qaOverlay.children[1].visible=player.crouching;const v=player.vel;const speed=Math.hypot(v.x,v.y,v.z);qaOverlay.children[2].visible=speed>0.01;if(speed>0.01){qaOverlay.children[2].setDirection(qaArrowDirection.set(v.x,v.y,v.z).normalize());qaOverlay.children[2].setLength(Math.min(3,speed*.3));}}gpuTimer.begin();try{renderer.render(scene,camera);}finally{gpuTimer.end();}};

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(
      CONFIG.camera.fov,
      Math.max(1, viewportEl.clientWidth) / Math.max(1, viewportEl.clientHeight),
      CONFIG.camera.near,
      CONFIG.camera.far
    );

    assets = new AssetManager(renderer, quality.profile.aniso);
    quality.onChange((_key, profile) => assets.setAnisotropy(profile.aniso));
    lighting = setupLighting(scene, renderer, assets, quality);

    setProgress(35, loc.locale === 'sk' ? 'Inicializácia fyziky Jolt WASM...' : 'Initializing Jolt WASM physics...');
    physics = new PhysicsWorld();
    await physics.init();

    traversal = new TraversalSystem(physics, events);

    setProgress(58, loc.locale === 'sk' ? 'Načítavam údolie a PBR materiály...' : 'Loading valley & CC0 PBR materials...');
    world = preview ? createSliceSession({scene,physics,traversal,interactions,loc,audio,assets,quality,streaming,
      player:()=>player, camera:()=>camCtrl, ui:()=>ui, checkpoint:()=>checkpoints, save:saveNow,resume:resumePlay,freezeStation(active){
        if(active){instrumentStart=performance.now();world.bow.cancel();}
        else stopInstrumentClock();
        mode=active?'instrument':'playing';
        loop.setPaused(active);
        inputRouter.setGameplayActive(!active);
      },onComplete(){
        mode='chapter_done';loop.setPaused(true);inputRouter.setGameplayActive(false);
        document.querySelector('[data-i18n="ui.ch1_done_body"]').textContent=loc.t('slice.complete_body');
        document.getElementById('btn-ch1-explore').classList.remove('hidden');
        ui.openModal('ch1done');
      }
    }) : await buildVelmoraWorld(scene, physics, assets, quality, streaming, interactions, traversal, {
      flags: quests.flags,
      next: () => quests.next(),
      interact: id => expedition.act(id),
      onRockslideStart() {
        audio.playRockRumble();
        camCtrl.addShake(0.45);
        ui.showToast(loc.t('hud.rockslide_warn'), 3.6);
      },
      onBoulderImpact() {
        audio.playRockRumble();
        camCtrl.addShake(0.28);
      },
      onRockslideHit(dmg) {
        combat.applyHazardDamage(player, dmg, 'rockslide');
        camCtrl.addShake(0.45);
      },
    });
    physics.optimizeBroadPhase();

    checkpoints = new CheckpointSystem(world.checkpoints, events);

    setProgress(82, loc.locale === 'sk' ? 'Načítavam animované postavy...' : 'Loading rigged character...');
    localRig = await createCharacterRig(assets, settings.protagonist);
    scene.add(localRig.root, localRig.contactShadow);

    player = new PlayerController(physics, traversal, events, START_POS);
    camCtrl = new CameraController(camera, physics);
    camCtrl.sensitivity = settings.sensitivity;
    camCtrl.shakeEnabled = settings.cameraShake;

    ui = new UIController(loc, {
      onDrawTrail:()=>preview?world.journal():drawTrail(loc,quests.flags,player.pos,quests.next(),interactions.interactables),
      onStartSolo: () => startGame(false),
      onContinue: () => startGame(true),
      onHost: async () => {
        if(preview)return;
        if(qaMode)return;
        audio.unlock();
        try {
          await transport.hostRoom();
          startGame(false);
        } catch (err) {
          ui.updateNetStatus({ status: 'error', error: err?.message });
        }
      },
      onJoin: async (code) => {
        if(preview)return;
        if(qaMode)return;
        audio.unlock();
        try {
          await transport.joinRoom(code);
          startGame(false);
        } catch (err) {
          ui.updateNetStatus({ status: 'error', error: err?.message });
        }
      },
      onSelectProtagonist: async (id) => {
        settings.protagonist = id === 'adam' ? 'adam' : 'mara';
        saveStore.saveSettings(settings);
        if (localRig) {
          scene.remove(localRig.root, localRig.contactShadow);
          localRig.dispose();
        }
        localRig = await createCharacterRig(assets, settings.protagonist);
        scene.add(localRig.root, localRig.contactShadow);
        localRig.root.position.set(player.pos.x, player.pos.y, player.pos.z);
      },
      onToggleJournal: () => {
        if (mode !== 'playing' && mode !== 'paused') return;
        const opening = ui.elJournal.classList.contains('hidden');
        if (opening) {
          ui.renderJournal(inventory);
          ui.openModal('journal');
          inputRouter.setGameplayActive(false);
          if(preview)world.bow.cancel();
          mode = 'paused';
          loop.setPaused(true);
        } else {
          resumePlay();
        }
      },
      onTogglePause: () => {
        if (mode === 'playing') {
          if(preview)world.bow.cancel();
          mode = 'paused';
          loop.setPaused(true);
          inputRouter.setGameplayActive(false);
          ui.openModal('pause');
        } else if (mode === 'paused') {
          resumePlay();
        }
      },
      onResume: () => resumePlay(),
      onUseBandage: () => {
        if (combat.useBandage(player, inventory)) {
          ui.updateHealth(player.health);
          ui.showToast(loc.locale === 'sk' ? 'Použitý terénny obväz (+45 HP)' : 'Field bandage used (+45 HP)', 2.2);
          saveNow();
        }
      },
      onLoadCheckpoint: () => {
        const cp = checkpoints.getActive();
        if(preview)world.resetEscort();
        player.teleport(cp.x, cp.y, cp.z, cp.yaw);
        player.revive(1.0);
        openingCamActive = false;
        camCtrl.snapBehind(player.pos, cp.yaw - Math.PI);
        if(cp.id==='cp_ridge'){world.resetRocks();world.state.rockslideTriggered=world.state.rockslideFinished=false;}
        ui.updateDowned(false);
        resumePlay();
      },
      onReturnMenu: () => {
        transport.destroy();
        if (remoteRig) {
          scene.remove(remoteRig.root, remoteRig.contactShadow);
          remoteRig.dispose();
          remoteRig = null;
        }
        mode = 'menu';
        story.openingActive = false;
        openingCamActive = false;
        camCtrl.setCinematicOverride(null);
        inputRouter.setGameplayActive(false);
        loop.setPaused(false);
        ui.showMenu((preview?!!saveStore.loadFirstSlice():saveStore.hasCampaignSave()));
      },
      onSkipCinematic: () => {
        openingCamActive = false;
        if (story.skipOpening()) {
          camCtrl.setCinematicOverride(null);
        }
      },
      onSettingChange: (key, value) => {
        settings[key] = value;
        saveStore.saveSettings(settings);
        if (key === 'locale') {
          loc.setLocale(value);
          ui.applyLocalization();
          ui.updateObjective((preview?world.guide():quests.getCurrentObjectiveKey()));
          story.refreshLocale();
        }
        if (key === 'quality') quality.setPreset(value);
        if (key === 'subtitleSize') document.body.dataset.subSize = value;
        if (key === 'sensitivity') camCtrl.sensitivity = value;
        if (key === 'cameraShake') camCtrl.shakeEnabled = value;
        if (key === 'volMusic' || key === 'volSfx' || key === 'volDialogue') {
          audio.setVolumes({ music: settings.volMusic, sfx: settings.volSfx, dialogue: settings.volDialogue });
        }
      }
    });

    expedition=createExpedition({
      quests,inventory,world,player,interactions,story,loc,transport,replication,checkpoints,audio,camCtrl,
      toast:text=>ui.showToast(text),save:saveNow,
      freeze(active){
        if(active)instrumentStart=performance.now();
        else stopInstrumentClock();
        mode=active?'instrument':'playing';
        loop.setPaused(active);
        inputRouter.setGameplayActive(!active);
      },
      finish(){
        mode='chapter_done';
        loop.setPaused(true);
        inputRouter.setGameplayActive(false);
        document.querySelector('[data-i18n="ui.ch1_done_body"]').textContent=loc.t(world.state.recorderRead?'ui.evidence':'ui.ch1_done_body');
        ui.openModal('ch1done');
      }
    });
    document.getElementById('btn-ch1-explore').onclick=()=>resumePlay();
    if(preview)document.getElementById('build-label').textContent='VELMORA · 061 · TEST A–H';
    const switcher=document.getElementById('btn-slice');
    switcher.dataset.i18n=preview?'slice.back':'slice.menu';
    switcher.onclick=()=>{
      const url=new URL(location.href);
      if(preview)url.searchParams.delete('chapter');
      else url.searchParams.set('chapter','station');
      location.assign(url);
    };
    if(preview){
      document.querySelector('.coop-row').style.display='none';
      document.querySelector('.nat-note').dataset.i18n='slice.note';
      document.getElementById('btn-solo').dataset.i18n='slice.new';
    }
    ui.syncSettings(settings);
    ui.applyLocalization();

    inputRouter = new InputRouter(canvas, document.getElementById('touch-controls'), {
      onLook: (dx, dy) => {
        if (mode === 'playing') {
          if (openingCamActive) {
            openingCamActive = false;
            camCtrl.setCinematicOverride(null);
          }
          camCtrl.applyLook(dx, dy);
        }
      },
      onPause: () => {
        if (mode === 'playing') {
          if(preview)world.bow.cancel();
          mode = 'paused';
          loop.setPaused(true);
          inputRouter.setGameplayActive(false);
          ui.openModal('pause');
        } else if (mode === 'paused') {
          resumePlay();
        }
      },
      onJournal: () => {
        if (mode === 'playing' || mode === 'paused') {
          if (ui.elJournal.classList.contains('hidden')) {
            ui.renderJournal(inventory);
            ui.openModal('journal');
            if(preview)world.bow.cancel();
            mode = 'paused';
            loop.setPaused(true);
            inputRouter.setGameplayActive(false);
          } else {
            resumePlay();
          }
        }
      },
      onLantern: () => {
        player.lanternOn = !player.lanternOn;
        localRig?.setLanternActive(player.lanternOn);
      },
      onHeal: () => {
        if (mode === 'playing' && combat.useBandage(player, inventory)) {
          ui.updateHealth(player.health);
          ui.showToast(loc.locale === 'sk' ? 'Použitý terénny obväz (+45 HP)' : 'Field bandage used (+45 HP)', 2.2);
          saveNow();
        }
      },
      onSkipCinematic: () => {
        openingCamActive = false;
        camCtrl.setCinematicOverride(null);
        return story.skipOpening();
      }
    });

    // Event bindings
    events.on('player:footstep', (e) => audio.playFootstep(e.crouching));
    events.on('player:jump', () => audio.playJump());
    events.on('player:land', (e) => {
      audio.playLand(e.hard);
      if (e.hard) camCtrl.addShake(0.22);
    });
    events.on('player:fell_abyss', () => {
      const cp = checkpoints.getActive();
      player.damage(35, 'fall');
      if (!player.downed) {if(preview)world.resetEscort();player.teleport(cp.x, cp.y, cp.z, cp.yaw);}
    });
    events.on('player:damaged', (e) => {
      ui.updateHealth(e.health);
      camCtrl.addShake(0.18);
    });
    events.on('player:healed', (e) => ui.updateHealth(e.health));
    events.on('player:downed', () => {
      ui.updateDowned(true);
      respawnRemaining=2.6;
    });
    events.on('player:revived', (e) => {
      ui.updateDowned(false);
      ui.updateHealth(e.health);
    });
    events.on('quest:updated', (e) => ui.updateObjective(e.currentObjectiveKey));
    events.on('checkpoint:reached', () => ui.showToast(loc.t('hud.checkpoint'), 2.4));
    events.on('story:subtitle', (sub) => ui.setSubtitle(sub, story.openingActive));
    events.on('story:opening_end', () => {
      openingCamActive = false;
      camCtrl.setCinematicOverride(null);
      ui.setSubtitle(null, false);
    });
    events.on('net:status', (info) => ui.updateNetStatus(info));

    // Co-op host sends authoritative snapshot on peer join
    events.on('net:peer_connected', async () => {
      expedition.snapshot();
      const otherId = settings.protagonist === 'mara' ? 'adam' : 'mara';
      if (!remoteRig) {
        remoteRig = await createCharacterRig(assets, otherId);
        scene.add(remoteRig.root, remoteRig.contactShadow);
      }
    });

    events.on('net:peer_disconnected', () => {
      if (remoteRig) {
        scene.remove(remoteRig.root, remoteRig.contactShadow);
        remoteRig.dispose();
        remoteRig = null;
      }
    });

    events.on('net:snapshot', snap=>expedition.receive(snap));
    events.on('net:event', ev=>{
      if(ev.name==='operate') expedition.request(ev.data);
      if(ev.name==='revive'&&player.downed&&replication.remoteTarget) {
        const p=replication.remoteTarget;
        if(!p.downed&&Math.hypot(p.x-player.pos.x,p.y-player.pos.y,p.z-player.pos.z)<3.25)player.revive(0.75);
      }
    });

    function broadcastEvent(name, data) {
      transport.sendEvent(name, data);
    }

    function saveNow() {
      if(transport.status!=='solo'&&!transport.isHost)return false;
      const saved=preview?saveStore.saveFirstSlice(world.progress):saveStore.saveCampaign({
        protagonist: settings.protagonist,
        checkpointId: checkpoints.activeId,
        player: { x: player.pos.x, y: player.pos.y, z: player.pos.z, yaw: player.yaw, health: player.health },
        questFlags: quests.serialize(),
        worldState: { ...world.state, panels:expedition.panels,puzzleSeconds:puzzleTime() },
        inventory: inventory.serialize(),
        playSeconds
      });
      if(!saved)ui.showToast(loc.t("hud.save_failed"));
      return saved;
    }

    function resumePlay() {
      ui.closeModals();
      mode = 'playing';
      loop.setPaused(false);
      inputRouter.setGameplayActive(true);
    }

    function startGame(loadFromSave) {
      if(qaMode){qaDriver.reset();qaRun.status='running';qaRun.start=null;qaRun.end=null;qaRun.metrics={distance:0,airborne:false,landed:false,crouched:false,stood:false,invalid:0,jumps:0};qaRun.results=null;loadFromSave=false;}
      audio.unlock();
      loop.setPaused(false);
      story.skipOpening();
      story.activeSubtitle=null;
      story.playedLines.clear();
      ui.setSubtitle(null,false);
      latestContext=null;
      checkpoints.reset();
      player.revive(1);
      if(preview){
        inventory.resetDefaults();
        playSeconds=0;
        openingCamActive=false;
        camCtrl.setCinematicOverride(null);
        world.start(loadFromSave?saveStore.loadFirstSlice():null);
        ui.showHUD();
        resumePlay();
        if(!loadFromSave)saveNow();
        return;
      }
      if (loadFromSave) {
        const saved = saveStore.loadCampaign();
        if (saved) {
          playSeconds = saved.playSeconds || 0;
          const previous=saved.worldState.puzzleSeconds;
          puzzleSeconds=Number.isFinite(previous)&&previous>0?previous:0;

          quests.restore(saved.questFlags);
          inventory.restore(saved.inventory);
          const cp=world.checkpoints.find(c=>c.id===saved.checkpointId);
          if(cp&&(!cp.requires||quests.flags[cp.requires]))checkpoints.restore(cp.id);
          expedition.restore(saved.worldState);
          const spawn=checkpoints.getActive();
          player.teleport(spawn.x,spawn.y,spawn.z,spawn.yaw);
          player.health=saved.player.health;
          openingCamActive=false;
          camCtrl.snapBehind(player.pos,spawn.yaw-Math.PI);
          ui.updateHealth(player.health);
          ui.updateObjective((preview?world.guide():quests.getCurrentObjectiveKey()));
          mode = 'playing';
          ui.showHUD();
          inputRouter.setGameplayActive(true);
          return;
        }
      }

      // Fresh Chapter 1 run
      playSeconds = 0;
      puzzleSeconds=0;
      quests.reset();
      inventory.resetDefaults();
      expedition.restore();
      player.teleport(START_POS.x, START_POS.y, START_POS.z, Math.PI);
      player.revive(1.0);
      openingCamActive = true;
      camCtrl.snapBehind(player.pos, 0);
      ui.updateHealth(player.health);
      ui.updateObjective((preview?world.guide():quests.getCurrentObjectiveKey()));
      ui.showHUD();
      mode = 'playing';
      inputRouter.setGameplayActive(true);
      story.startOpening();
      saveNow();
    }

    // Resize & visibility lifecycle handling (mobile rotation + background resume)
    const onResize = () => {
      const { width, height } = rendererWrap.applySize();
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', () => setTimeout(onResize, 120));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopInstrumentClock();
        audio.suspend();
        if (mode === 'playing'||mode==='instrument') saveNow();
      } else {
        if(mode==='instrument')instrumentStart=performance.now();
        audio.resume();
        loop.resetAccumulator();
      }
    });

    const flightRecorder={samples:new Array(600),cursor:0,count:0,elapsed:0,clock:0};
    function recordFlight(dt,intent){flightRecorder.clock+=dt;flightRecorder.elapsed+=dt;if(flightRecorder.elapsed<.1)return;flightRecorder.elapsed%=.1;const p=player.pos,v=player.vel;flightRecorder.samples[flightRecorder.cursor]={t:+flightRecorder.clock.toFixed(2),p:[p.x,p.y,p.z],v:[v.x,v.y,v.z],input:[intent.moveX||0,intent.moveY||0],grounded:player.grounded,crouching:player.crouching,traversal:traversal.mode,health:player.health,animation:localRig?.getAnimStateName?.()||null,objective:(preview?world.guide():quests.getCurrentObjectiveKey()),checkpoint:checkpoints.activeId,frameMs:loop.getAvgFrameMs()};flightRecorder.cursor=(flightRecorder.cursor+1)%600;flightRecorder.count=Math.min(600,flightRecorder.count+1);}
    function flightSnapshot(){return Array.from({length:flightRecorder.count},(_,i)=>flightRecorder.samples[(flightRecorder.cursor-flightRecorder.count+i+600)%600]);}
    const movementQA={blockedSeconds:0,blockedEpisodes:0,invalidSamples:0,jumpUnconfirmed:0};
    let pendingJump=null;
    const actionQA={requests:{slotA:0,slotB:0,jump:0,crouch:0},transitions:{grounded:0,airborne:0,crouch:0,stand:0,traversal:0},recent:[]};
    const recordAction=(entry)=>{actionQA.recent.push({at:Math.round(playSeconds*100)/100,...entry});if(actionQA.recent.length>80)actionQA.recent.shift();};
    // Main Fixed-Timestep Loop
    loop = new FixedLoop({
      isBenchmarkActive:()=>mode==='playing',
      benchmarkContext:()=>({sector:activeSector,scale:quality.adaptiveScale,adaptiveChanges:quality.adaptiveChanges,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),
      onFixed(dt, simTime) {
        if (mode !== 'playing') return;

        if(player.downed && (!transport.connected||replication.remoteTarget?.downed)){
          respawnRemaining-=dt;
          if(respawnRemaining<=0){
            const cp=checkpoints.getActive();
            if(preview)world.resetEscort();
            player.teleport(cp.x,cp.y,cp.z,cp.yaw);
            player.revive(1);
          }
        }
        playSeconds += dt;
        const intent = inputRouter.sample(dt);
        if(openingCamActive&&(intent.moveX||intent.moveY))openingCamActive=false;
        if(qaMode){
          if(!qaRun.start)qaRun.start={x:player.pos.x,y:player.pos.y,z:player.pos.z};
          const step=qaDriver.sample(dt);
          Object.assign(intent,{moveX:step.moveX,moveY:step.moveY,jumpPressed:!!step.jumpPressed,crouchPressed:!!step.crouchPressed,sprint:false,slotAPressed:false,slotBPressed:false});
          if(step.done&&qaRun.status==='running'){qaRun.status='finished';qaRun.end={x:player.pos.x,y:player.pos.y,z:player.pos.z};const m=qaRun.metrics;qaRun.results={movement:m.distance>0.5,jump:m.jumps>0&&m.airborne,landing:m.landed,crouch:m.crouched,stand:m.stood,finite:m.invalid===0};}
        }

        // Partner downed check for Smart Controls revive prompt
        let partnerDowned = null;
        if (replication.remoteState?.downed) {
          const rs = replication.remoteState;
          const dist = Math.hypot(rs.x - player.pos.x, rs.y - player.pos.y, rs.z - player.pos.z);
          partnerDowned = {
            dist,
            pos: { x: rs.x, y: rs.y, z: rs.z },
            onRevive: () => {
              traversal.triggerInteract(0.8);
              broadcastEvent('revive', {});
            }
          };
        }

        latestContext = interactions.resolve(
          player.pos,
          player.yaw,
          { crouching: player.crouching, traversalMode: traversal.mode, ropeRelease:traversal.mode==='rope'&&traversal.rope.canDetach(player.pos) },
          loc,
          partnerDowned
        );

        if(preview){
          world.encounter.controls(dt,latestContext,intent,player,camCtrl.yaw,traversal.mode,loc,result=>{
            if(result!=='miss')camCtrl.addShake(.12);
            ui.showToast(loc.t(result==='down'?'bow.down':'melee.'+result),1.25);
          });
          world.bow.controls(dt,latestContext,intent,world.encounter,traversal.mode);
        }
        const before={grounded:player.grounded,crouching:player.crouching,traversal:traversal.mode};
        for(const [key,pressed,slot] of [['slotA',intent.slotAPressed,latestContext.slotA],['slotB',intent.slotBPressed,latestContext.slotB]]){
          if(pressed){actionQA.requests[key]++;recordAction({type:'slot',key,kind:slot?.kind,target:slot?.target?.id||null});}
        }
        // Execute Smart Controls Slot A / Slot B mapping cleanly
        if (intent.slotAPressed && !player.downed) {
          if (latestContext.slotA.kind === 'interact' && latestContext.slotA.target) {
            latestContext.slotA.target.onInteract();
            if(mode!=='playing')return;
          } else if(latestContext.slotA.kind==='rope_release'){
            intent.ropeReleasePressed=true;
          } else if (latestContext.slotA.kind === 'mantle' || latestContext.slotA.kind === 'jump') {
            intent.jumpPressed = true;
          }
        }
        if (intent.slotBPressed) {
          if (latestContext.slotB.kind === 'jump') {
            intent.jumpPressed = true;
          } else if (latestContext.slotB.kind === 'crouch' || latestContext.slotB.kind === 'drop') {
            intent.crouchPressed = true;
          }
        }

        for(const [key,pressed] of [['jump',intent.jumpPressed],['crouch',intent.crouchPressed]])if(pressed){actionQA.requests[key]++;recordAction({type:'request',key,...before});}
        const px=player.pos.x,pz=player.pos.z;
        if(intent.jumpPressed)pendingJump={remaining:Math.max(.3,CONFIG.player.jumpBufferTime+.1),count:events.qaCounts['player:jump']||0};
        player.update(dt, intent, camCtrl.yaw);
        if(![player.pos.x,player.pos.y,player.pos.z,player.vel.x,player.vel.y,player.vel.z].every(Number.isFinite))movementQA.invalidSamples++;
        const blocked=Math.hypot(intent.moveX||0,intent.moveY||0)>.65&&player.grounded&&!player.downed&&traversal.mode==='normal'&&Math.hypot(player.pos.x-px,player.pos.z-pz)<dt*.08;
        if(blocked){const old=movementQA.blockedSeconds;movementQA.blockedSeconds+=dt;if(old<1.5&&movementQA.blockedSeconds>=1.5){movementQA.blockedEpisodes++;recordAction({type:'warning',key:'movement_blocked',x:player.pos.x,z:player.pos.z});}}else movementQA.blockedSeconds=0;
        if(pendingJump){if((events.qaCounts['player:jump']||0)>pendingJump.count||before.traversal!==traversal.mode)pendingJump=null;else if((pendingJump.remaining-=dt)<=0){movementQA.jumpUnconfirmed++;recordAction({type:'warning',key:'jump_unconfirmed'});pendingJump=null;}}
        if(before.grounded!==player.grounded){const key=player.grounded?'grounded':'airborne';actionQA.transitions[key]++;recordAction({type:'transition',key});}
        if(before.crouching!==player.crouching){const key=player.crouching?'crouch':'stand';actionQA.transitions[key]++;recordAction({type:'transition',key});}
        if(before.traversal!==traversal.mode){actionQA.transitions.traversal++;recordAction({type:'traversal',from:before.traversal,to:traversal.mode});}
        if(qaMode&&qaRun.status==='running'){
          const m=qaRun.metrics;
          m.distance+=Math.hypot(player.pos.x-px,player.pos.z-pz);
          if(intent.jumpPressed)m.jumpRequested=true;
          if(m.jumpRequested&&!player.grounded)m.airborne=true;
          if(m.airborne&&player.grounded)m.landed=true;
          if(player.crouching)m.crouched=true;
          if(m.crouched&&!player.crouching)m.stood=true;
          m.jumps=events.qaCounts['player:jump']||0;
          if(![player.pos.x,player.pos.y,player.pos.z,player.vel.x,player.vel.y,player.vel.z].every(Number.isFinite))m.invalid++;
        }
        recordFlight(dt,intent);
        combat.update(dt, player);
        physics.step(dt);

        if(preview)world.fixed(dt);else expedition.update(dt);
        story.update(dt);

        // Co-op outbound state (~16 Hz)
        replication.tickSend(dt, {
          x: Number(player.pos.x.toFixed(3)),
          y: Number(player.pos.y.toFixed(3)),
          z: Number(player.pos.z.toFixed(3)),
          yaw: Number(player.yaw.toFixed(3)),
          speed: Number(player.getHorizontalSpeed().toFixed(2)),
          crouch: player.crouching,
          grounded: player.grounded,
          downed: player.downed,
          protagonist: settings.protagonist,
          hp: Math.round(player.health)
        });
      },

      onRender(dt, alpha, simTime) {
        if(mode==='instrument'||mode==='chapter_done'||mode==='paused')return;
        if (mode === 'menu') {
          // Live atmospheric 3D menu orbit overlooking expedition camp
          const angle = simTime * 0.14;
          camCtrl.setCinematicOverride({
            pos: new THREE.Vector3(Math.sin(angle) * 7.8 + 1.5, 4.1 + Math.sin(simTime * 0.25) * 0.35, 11.2 + Math.cos(angle) * 3.2),
            target: new THREE.Vector3(0, 1.35, 0.8),
            fov: 48
          });
          localRig.root.position.set(START_POS.x, START_POS.y, START_POS.z);
          localRig.root.rotation.y = 0.25;
          localRig.update(dt, { horizontalSpeed: 0, grounded: true, crouching: false, y: START_POS.y, groundY: START_POS.y });
          camCtrl.update(dt, START_POS, { simTime });
          world.update(dt, simTime, START_POS);
          lighting.setWeatherIntensity(0.55);
          lighting.update(dt, START_POS, simTime);
          renderMeasured();
          return;
        }

        // Only play gentle intro sweep while openingCamActive; clears immediately on player move/look
        if (openingCamActive && story.openingActive) {
          const t = Math.min(1, story.openingTimer / story.openingDuration);
          camCtrl.setCinematicOverride({
            pos: new THREE.Vector3(THREE.MathUtils.lerp(-5.5, 0.5, t), THREE.MathUtils.lerp(4.2, 2.3, t), THREE.MathUtils.lerp(12.2, 10.4, t)),
            target: new THREE.Vector3(player.pos.x, player.pos.y + 1.45, player.pos.z),
            fov: THREE.MathUtils.lerp(48, 54, t)
          });
        } else {
          camCtrl.setCinematicOverride(null);
        }

        player.getInterpolated(alpha, interpPos);
        localRig.root.position.set(interpPos.x, interpPos.y, interpPos.z);
        localRig.root.rotation.y = player.yaw;
        localRig.update(dt, {
          horizontalSpeed: player.getHorizontalSpeed(),
          verticalSpeed: player.vel.y,
          crouching: player.crouching,
          grounded: player.grounded,
          action:preview&&!player.downed?world.encounter?.pose:null,
          aiming: preview && !!world.bow?.aiming,
          bowDraw: preview ? (world.bow?.draw || 0) : 0,
          mode: player.downed ? 'downed' : traversal.mode,
          turnBank: player.turnBank,
          y: interpPos.y,
          groundY: player.groundY
        });

        // Interpolated remote co-op protagonist
        const rs = replication.interpolateRemote(dt);
        if (rs && remoteRig) {
          remoteRig.root.position.set(rs.x, rs.y, rs.z);
          remoteRig.root.rotation.y = rs.yaw;
          remoteRig.update(dt, {
            horizontalSpeed: rs.speed,
            crouching: rs.crouch,
            grounded: rs.grounded,
            mode: rs.downed ? 'downed' : 'normal',
            y: rs.y,
            groundY: sampleValleyHeight(rs.x, rs.z)
          });
        }

        camCtrl.update(dt, interpPos, { aimMode:preview&&world.bow.aiming, crouching: player.crouching, simTime });
        activeSector = world.update(dt, simTime, interpPos);
        // Match storm intensity to active campaign geometry (legacy valley vs A–H preview).
        if(preview){
          const az=-interpPos.z;
          const storm=THREE.MathUtils.smoothstep(az,18,65)*(1-0.45*THREE.MathUtils.smoothstep(az,175,205)+0.35*THREE.MathUtils.smoothstep(az,225,280));
          const inOffice=interpPos.x>-62&&interpPos.x<-52&&interpPos.z<-200&&interpPos.z>-208;
          const inShelter=interpPos.x>-39&&interpPos.x<-31&&interpPos.z<-388&&interpPos.z>-396;
          const inGallery=interpPos.x>-47&&interpPos.x<-39&&interpPos.z<-363&&interpPos.z>-389;
          const inIntake=THREE.MathUtils.smoothstep(az,402,410);
          const cover=(inOffice||inShelter||inGallery)?1:inIntake;
          lighting.setInteriorFactor(cover);
          lighting.setWeatherIntensity(THREE.MathUtils.clamp(0.32+0.58*storm,0,1)*(1-cover));
        }else{
          const ridge=THREE.MathUtils.smoothstep(-interpPos.z,49,78);
          const cover=THREE.MathUtils.smoothstep(-interpPos.z,91,96);
          lighting.setWeatherIntensity((0.55+0.45*ridge)*(1-cover));
        }
        lighting.update(dt, interpPos, simTime);
        if (latestContext) ui.updateContext(latestContext);
        ui.updateHealth(player.health);
        ui.tick(dt);

        adaptiveTimer += dt;
        if (adaptiveTimer >= 2.0) {
          adaptiveTimer = 0;
          const previousRatio=quality.getEffectivePixelRatio();
          quality.updateAdaptive(loop.getAvgFrameMs());
          if(Math.abs(previousRatio-quality.getEffectivePixelRatio())>0.001) rendererWrap.applySize();
        }

        renderMeasured();
      }
    });

    // Scene complexity inventory, not a GPU draw capture.
    let meshReportTime=-Infinity, meshReport=[];
    function inspectMeshes(){
      const now=performance.now();
      if(now-meshReportTime<2000)return meshReport;
      meshReportTime=now;
      const rows=[];
      scene.traverseVisible(o=>{
        if(!o.isMesh || !o.geometry)return;
        const g=o.geometry;
        const count=g.index?.count ?? g.attributes.position?.count ?? 0;
        const instances=o.isInstancedMesh?o.count:1;
        rows.push({name:o.name||o.parent?.name||g.type,triangles:Math.floor(count/3)*instances,instances,shadow:o.castShadow});
      });
      meshReport=rows.sort((a,b)=>b.triangles-a.triangles).slice(0,15);
      return meshReport;
    }
    // Read-only runtime inspection hook for QA verification (never alters gameplay)
    function inspectCampaignQA(){
      const q=quests.flags,w=world.state,inv=inventory.serialize(),warnings=[];
      const check=(ok,id)=>{if(!ok)warnings.push(id);return !!ok;};
      const checks={
        checkpointKnown:check(checkpoints.checkpoints.some(cp=>cp.id===checkpoints.activeId),'unknown_checkpoint'),
        checkpointVisited:check(checkpoints.visited.has(checkpoints.activeId),'checkpoint_not_visited'),
        inventoryQuantities:check(inv.items.every(it=>Number.isSafeInteger(it.qty)&&it.qty>0&&it.qty<=99),'invalid_inventory_quantity'),
        inventoryIds:check(inv.items.every(it=>typeof it.id==='string'&&it.id.length>0),'invalid_inventory_id'),
        bridgeRequiresWeight:check(!w.bridgeLowered||w.counterweightLoaded,'bridge_without_loaded_weight'),
        bridgeMatchesQuest:check(!!w.bridgeLowered===q.bridgeLowered,'bridge_quest_mismatch'),
        campLogMatches:check(!!w.clue1Read===q.campLogRead,'camp_log_mismatch'),
        chapterRequiresShelter:check(!q.chapter1Complete||q.shelterReached,'chapter_without_shelter'),
        objectiveSequence:check(!q.chapter1Complete||['campLogRead','riverCrossed','gorgeReached','bridgeLowered','shelterReached'].every(k=>q[k]),'chapter_missing_objectives')
      };
      return {checks,warnings,visited:[...checkpoints.visited],activeCheckpoint:checkpoints.getActive()?.id||null,sequenceGaps:['campLogRead','riverCrossed','gorgeReached','bridgeLowered','shelterReached'].filter((k,i,a)=>!q[k]&&a.slice(i+1).some(next=>q[next])),counterweight:{collected:!!w.counterweightCollected,loaded:!!w.counterweightLoaded,inInventory:inventory.hasItem('counterweight')}};
    }
    const shaderWarmup={status:'pending',durationMs:0,error:null,environment:'pending'};
    const selfTestResults=runSelfTests();
    window.VELMORA_DEBUG = {
      getState: () => ({
        gameplayQA:{
          actions:actionQA,
          movement:movementQA,
          selfTests:selfTestResults,
          testRun:{...qaRun,step:qaDriver?.index??null},
          traversalQA:{insideLowPassage:traversal.isInsideLowPassage(player.pos),canStand:traversal.canStand(player.pos),registeredPassages:traversal.lowPassageZones.length},
          flightRecorder:{sampleHz:10,capacity:600,samples:flightSnapshot()},
          campaign:inspectCampaignQA(),
          velocity:{x:player.vel.x,y:player.vel.y,z:player.vel.z},
          jumpBuffer:player.jumpBufferTimer,
          coyoteTimer:player.coyoteTimer,
          crouchIntent:player.crouchIntent,
          slice:preview?world.progress.snapshot():null,
          technician:preview&&world.technician?{pos:{...world.technician.pos},grounded:world.technician.grounded}:null,
          objective:(preview?world.guide():quests.getCurrentObjectiveKey()),
          inventory:inventory.serialize(),
          downed:!!player.downed,
          groundY:Number.isFinite(player.groundY)?player.groundY:null,
          yaw:player.yaw,
          context:[latestContext?.slotA,latestContext?.slotB].map(s=>s?{kind:s.kind,targetId:s.target?.id||null}:null),
          saveExists:(preview?!!saveStore.loadFirstSlice():saveStore.hasCampaignSave()),
          saveQA:saveStore.inspectCampaign(),
          network:{status:transport.status,connected:transport.connected,isHost:transport.isHost,counters:{...transport.qa},stateAgeMs:transport.qa.lastStateAt===null?null:performance.now()-transport.qa.lastStateAt,remoteInterpolationError:replication.remoteState&&replication.remoteTarget?Math.hypot(replication.remoteState.x-replication.remoteTarget.x,replication.remoteState.y-replication.remoteTarget.y,replication.remoteState.z-replication.remoteTarget.z):null,rttMs:null},
          eventCounts:{...events.qaCounts},
          recentEvents:events.qaHistory.slice(),
          listenerErrors:events.qaErrors.slice(),
          runtimeErrors:runtimeErrors.slice(),
          checks:{finitePosition:[player.pos.x,player.pos.y,player.pos.z].every(Number.isFinite),healthInRange:Number.isFinite(player.health)&&player.health>=0&&player.health<=100,joltActive:physics.backend==='jolt',bridgeFlagMatches:quests.flags.bridgeLowered===!!world.state.bridgeLowered,chapterPrerequisites:!quests.flags.chapter1Complete||quests.flags.shelterReached}
        },
        version: CONFIG.version,
        build: '056',
        shaderWarmup:{...shaderWarmup},
        physicsBackend: physics.backend,
        qaOverlayEnabled:!!qaOverlay?.visible,
        physicsQA:{character:physics.qaCharacter||null,rayCount:physics.qaRayCount||0,recentRays:physics.qaRays||[],standingHeight:CONFIG.player.standingHeight,crouchHeight:CONFIG.player.crouchHeight,stepHeight:CONFIG.player.stepHeight},
        mode,
        activeSector,
        streamingQA: streaming.getDiagnostics(),
        protagonist: settings.protagonist,
        pos: { x: +player.pos.x.toFixed(2), y: +player.pos.y.toFixed(2), z: +player.pos.z.toFixed(2) },
        grounded: player.grounded,
        crouching: player.crouching,
        health: player.health,
        avgFrameMs: +loop.getAvgFrameMs().toFixed(2),
        fpsEstimate: Math.round(1000 / Math.max(0.01,loop.getAvgFrameMs())),
        quality: quality.presetKey,
        adaptiveScale: quality.adaptiveScale,
        adaptiveChanges: quality.adaptiveChanges,
        topSceneMeshes: inspectMeshes(),
        timing: {...loop.metrics},
        benchmark: loop.getBenchmark(),
        gpu: gpuTimer.getStats(),
        gpuEstimate:{...estimateSceneMemory(scene),fixtureCount:world.fixtureCount,shadowMapSide:lighting.sun.castShadow?lighting.sun.shadow.mapSize.x:0},
        softwareRenderer: rendererWrap.isSoftwareGl,
        viewport: { width: canvas.width, height: canvas.height, pixelRatio: renderer.getPixelRatio() },
        render: { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures },
        frameBudget: evaluateFrameBudget(renderer.info.render, quality.presetKey),
        traversal: traversal.mode,
        speed: +player.getHorizontalSpeed().toFixed(2),
        physicsHorizontalSpeed: +Math.hypot(player.vel.x,player.vel.z).toFixed(2),
        camera: { x: +camera.position.x.toFixed(2), y: +camera.position.y.toFixed(2), z: +camera.position.z.toFixed(2), fov: camera.fov },
        playSeconds: Math.floor(playSeconds),
        puzzleSeconds: Math.floor(puzzleTime()),
        jsHeapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize/1048576) : null,
        questFlags: quests.serialize(),
        worldState: { ...world.state, panels:expedition.panels,puzzleSeconds:puzzleTime() },
        checkpointId: checkpoints.activeId,
        animationQA:{local:localRig?.getAnimationQA?.()||null,remote:remoteRig?.getAnimationQA?.()||null},
        animState: localRig?.getAnimStateName?.() || null,
        animClips: localRig?.availableClips?.length || 0,
        assetsLoaded: assets.registry.length,
        assetStats: assets.getStats(),
        assetsFailed: assets.registry.filter((a) => a.status === 'failed').map((a) => a.url)
      })
    };
    function toggleQAOverlay(on){
      if(on&&!qaOverlay){
        qaOverlay=new THREE.Group();qaOverlay.name='QA collision overlay';
        for(const h of [CONFIG.player.standingHeight,CONFIG.player.crouchHeight]){
          const r=CONFIG.player.radius;
          const g=new THREE.CapsuleGeometry(r,Math.max(0,h-2*r),4,12);
          const m=new THREE.MeshBasicMaterial({color:0x55ff99,wireframe:true,depthTest:false,depthWrite:false});
          const mesh=new THREE.Mesh(g,m);mesh.position.y=h/2;mesh.renderOrder=999;qaOverlay.add(mesh);
        }
        qaOverlay.add(new THREE.ArrowHelper(new THREE.Vector3(0,0,1),new THREE.Vector3(0,.5,0),1,0xffbb33));
        scene.add(qaOverlay);
      }
      if(qaOverlay)qaOverlay.visible=!!on;
      qaOverlayRequested=!!on;physics.qaCaptureRays=!!on&&mode==='playing';
      if(on&&!qaRayLines){const g=new THREE.BufferGeometry();for(const name of ['position','color'])g.setAttribute(name,new THREE.BufferAttribute(new Float32Array(96*2*3),3).setUsage(THREE.DynamicDrawUsage));g.setDrawRange(0,0);qaRayLines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,depthTest:false,depthWrite:false}));qaRayLines.frustumCulled=false;qaRayLines.renderOrder=1000;scene.add(qaRayLines);}
      if(qaRayLines)qaRayLines.visible=!!on;
      if(!on)physics.qaRays=[];
    }
    setProgress(94, loc.locale === 'sk' ? 'Príprava grafických shaderov...' : 'Preparing graphics shaders...');
    let environmentTimer;
    try {
      shaderWarmup.environment=await Promise.race([lighting.environmentReady,new Promise(resolve=>{environmentTimer=setTimeout(()=>resolve('timeout'),5000);})]);
    }finally{clearTimeout(environmentTimer);}
    const warmupStarted=performance.now();
    let warmupTimer;
    world.update(0,0,START_POS);
    try {
      if(typeof renderer.compileAsync==='function'){
        await Promise.race([
          renderer.compileAsync(scene,camera),
          new Promise((_,reject)=>{warmupTimer=setTimeout(()=>reject(new Error('Shader warmup timeout')),8000);})
        ]);
        shaderWarmup.status='compiled';
      }else shaderWarmup.status='unsupported';
    }catch(error){
      shaderWarmup.status='incomplete';
      shaderWarmup.error=String(error?.message||error);
      console.warn('[VELMORA] Shader warmup incomplete',error);
    }finally{
      clearTimeout(warmupTimer);
      shaderWarmup.durationMs=Math.round(performance.now()-warmupStarted);
    }
    installDebugPanel(window.VELMORA_DEBUG.getState,toggleQAOverlay);

    setProgress(100, 'Ready');
    loadingOverlay?.classList.add('hidden');
    ui.showMenu((preview?!!saveStore.loadFirstSlice():saveStore.hasCampaignSave()));
    loop.start();
    if(qaMode)startGame(false);
  } catch (err) {
    console.error('[VELMORA] Boot failure:', err);
    loadingOverlay?.classList.add('hidden');
    const errEl = document.getElementById('boot-error');
    if (errEl) {
      errEl.textContent = err?.message || 'Failed to initialize VELMORA.';
      errEl.classList.remove('hidden');
    }
  }
}

boot();
