import {renderKit} from '../ui/field-kit.js?v=054';
import {awardsSupply} from './field-kit.js?v=054';
import {createInstruments} from '../ui/instruments.js?v=053';
import {balanced} from './pressure.js?v=053';
import {createFieldBow} from './field-bow.js?v=053';
import {buildChapterEnd} from '../world/chapter-end.js?v=049';
import {buildGorge} from '../world/gorge.js?v=049';
import {buildQuarry,QUARRY_ROPE} from '../world/quarry.js?v=049';
import {buildSawmill,MILL_DISTRACTION} from '../world/sawmill.js?v=049';
import {createSawmillEncounter} from './sawmill-encounter.js?v=061';
import {NpcWorld} from '../physics/npc-world.js?v=052';
import {FirstSliceProgress,atAnchorHeight} from './first-slice-progress.js?v=054';
import {createChapterTerrain} from '../world/terrain-mesh.js?v=049';
import {sampleChapterHeight} from '../world/terrain.js?v=049';
import {buildFirstSlice,registerFirstSliceInteractions} from '../world/first-slice.js?v=049';
import {FIRST_SLICE_ANCHORS} from '../world/chapter-layout.js?v=049';
import {createSlicePalette,buildChapterHorizon} from '../world/slice-art.js';

export function createSliceSession({scene,physics,traversal,interactions,loc,audio,player,camera,ui,checkpoint,save,resume,freezeStation,onComplete,assets=null,quality=null,streaming=null}){
  const art=createSlicePalette(assets,{isLow:quality?.presetKey==='low'||!!quality?.isSoftwareGl});
  const terrain=createChapterTerrain(scene,physics,{assetManager:assets});
  const model=buildFirstSlice(scene,physics,traversal,art);
  const mill=buildSawmill(scene,physics,art);
  const quarryGroup=buildQuarry(scene,physics,art);
  const bridge=buildGorge(scene,physics,art);
  const end=buildChapterEnd(scene,physics,art);
  scene.add(buildChapterHorizon(art));
  if(streaming){
    streaming.registerSector('ch01_camp',model.secCamp,-28,26);
    streaming.registerSector('ch01_storm_forest',model.secForest,-116,-14);
    streaming.registerSector('ch01_flood_station',model.secStation,-166,-98);
    streaming.registerSector('ch01_sawmill',mill.group,-236,-152);
    streaming.registerSector('ch01_ridge_quarry',quarryGroup,-292,-214);
    streaming.registerSector('ch01_gorge',bridge.group,-364,-276);
    streaming.registerSector('ch01_rockfall_shelter',end.secRockfall,-412,-338);
    streaming.registerSector('ch01_underground_intake',end.secIntake,-446,-392);
    // Distance-cull small decorative clusters with hysteresis to curb Android overdraw.
    const lowScale = art.isLow ? 0.72 : 1.0;
    streaming.registerDetail('camp_grass',model.secCamp.getObjectByName('camp_grass'),0,-1,52*lowScale,8);
    streaming.registerDetail('forest_ferns',model.secForest.getObjectByName('forest_ferns'),-30,-62,56*lowScale,8);
    streaming.registerDetail('forest_grass',model.secForest.getObjectByName('forest_grass'),-30,-62,54*lowScale,8);
    streaming.registerDetail('mill_ferns',mill.group.getObjectByName('mill_ferns'),-45,-195,52*lowScale,8);
    streaming.registerDetail('mill_grass',mill.group.getObjectByName('mill_grass'),-46,-198,52*lowScale,8);
    streaming.registerDetail('quarry_scree',quarryGroup.getObjectByName('quarry_scree_boulders'),35,-254,82*lowScale,10);
    streaming.registerDetail('quarry_firs',quarryGroup.getObjectByName('quarry_edge_firs'),35,-252,96*lowScale,10);
    streaming.registerDetail('gorge_firs',bridge.group.getObjectByName('gorge_rim_firs'),0,-325,98*lowScale,10);
    streaming.registerDetail('rockfall_scree',end.secRockfall.getObjectByName('rockfall_scree_boulders'),-34,-376,72*lowScale,8);
    // Stream seamless visual terrain Z-chunks without changing Jolt collider or activeSector ID.
    if(terrain?.chunks){
      const chunkPad=art.isLow?58:78;
      for(const c of terrain.chunks){
        streaming.registerChunk(c.id,c.mesh,c.minZ,c.maxZ,chunkPad,10);
      }
    }
  }
  const progress=new FirstSliceProgress();
  const bow=createFieldBow({scene,physics,player,camera,progress,interactions,loc,ui,save});
  const checkpoints=[
    ['camp',0,0],['high_trail',-52,-81],['stream',-12,-89],['station',35,-125],['platform',35,-133],['mill',-43,-174],['ridge_top',40,-247,9],['quarry_floor',37,-256.5],['bridge_entry',0,-304],['bridge_exit',0,-340],['shelter',-35,-392],['intake',10,-430],['chapter_exit',10,-434]
  ].map(([id,x,z,offset=0])=>({id,x,z,y:sampleChapterHeight(x,z)+offset+(id==='platform'?.4:.12),yaw:Math.PI}));
  let npcWorld,technician,encounter,elapsed=0;
  const stationStart={x:35,y:-3.73,z:-134},stationSafe={x:36.4,y:-3.98,z:-124};
  const escortReady=()=>!!technician&&technician.grounded&&technician.pos.z>=-125.25&&Math.abs(technician.pos.x-35)<.8;
  function syncNpc(){
    model.technician.position.set(technician.pos.x,technician.pos.y,technician.pos.z);
    model.technician.rotation.y=technician.yaw;
  }
  function resetEscort(){
    bow.reset();
    progress.ropeDescentReady=false;progress.bridgeRouteReady=null;
    progress.shelterReady=progress.intakeReady=false;end.reset(progress.graph.completed.has('intake'));
    bridge.reset(progress.graph.completed.get('bridge_crossing')||null);
    const point=progress.graph.completed.has('rescue')?stationSafe:stationStart;
    if(!npcWorld)npcWorld=physics.npcWorld=new NpcWorld(physics);
    if(!technician)technician=npcWorld.spawn('technician',point);
    else npcWorld.reset(technician,point);
    syncNpc();
    if(!encounter)encounter=createSawmillEncounter(npcWorld,mill,physics,progress,save,heard=>{
      audio.playClueCue();
      ui().showToast(loc.locale==='sk'?(heard?'Strážca preveruje zvuk.':'Nikto nereaguje.'):(heard?'Guard investigating.':'No response.'));
    });
    else encounter.reset();
  }
  function refresh(){
    const done=progress.graph.completed;
    const cp=checkpoint();
    cp.activeId=done.has('chapter_complete')?'chapter_exit':done.has('intake')?'intake':done.has('shelter')?'shelter':done.has('bridge_crossing')?'bridge_exit':progress.bridgeApproach?'bridge_entry':done.has('ridge_crossing')?(done.get('ridge_crossing')==='ridge'?'ridge_top':'quarry_floor'):
      done.has('assist')&&!done.has('rescue')?'platform':
      (progress.millApproach||done.has('sawmill_evidence')&&done.has('rescue'))?'mill':(done.has('station_access')||progress.levels[0]!==8)?'station':done.get('forest_route')||'camp';
    cp.visited.add(cp.activeId);
    model.syncProgress(progress);
  }
  function evidenceText(){const route=progress.graph.completed.get('sawmill_evidence');return route?loc.t('slice.evidence_'+route):'';}
  function quarryText(){const route=progress.graph.completed.get('ridge_crossing');return route?loc.t('slice.quarry_'+route):'';}
  function gorgeText(){const route=progress.graph.completed.get('bridge_crossing');return route?loc.t('slice.gorge_'+route+'_evidence'):'';}
  function guide(){
    const p=player().pos;
    const available=progress.graph.available();
    if(encounter?.delay)return (loc.locale==='sk'?'Ukry sa · návnada za ':'Hide · lure in ')+Math.ceil(encounter.delay)+' s';
    if(p.z>-12&&progress.arrows===null&&progress.graph.completed.has('distress'))return loc.t('bow.find');
    const all=FIRST_SLICE_ANCHORS.filter(a=>available.includes(a.mission));
    const nearMill=p.z<-176;
    // Maintain rescue guidance until delivered, while permitting the forest shortcut.
    const targets=all.filter(a=>nearMill?a.sector==='ch01_sawmill':a.sector!=='ch01_sawmill'||progress.graph.completed.has('rescue'));
    if(nearMill&&encounter?.guards.some(g=>encounter.canDefend(g,player())))return loc.t('slice.defend_hint');
    if(nearMill&&encounter?.threatened(p))return loc.t('slice.guard_alert');
    if(traversal.mode==='rope')return loc.t(traversal.rope.blocked?'slice.rope_blocked':traversal.rope.canDetach(p)?'slice.rope_end':'slice.rope_move');
    if(available.includes('ridge_crossing')){
      const top=p.y>14.75&&p.x>23&&p.x<45&&p.z<-241&&p.z>-255;
      if(progress.ropeDescentReady)return loc.t('slice.quarry_survey')+' · '+Math.round(Math.hypot(p.x-37,p.z+256.5))+' m';
      if(top)return loc.t('slice.ridge_choice');
      if(Math.hypot(p.x-34,p.z+238)<15)return loc.t('slice.ridge_climb');
      const dx=34-p.x,dz=-233-p.z,angle=Math.atan2(dx,-dz)+camera().yaw;
      return loc.t('slice.ridge_approach')+' '+'↑↗→↘↓↙←↖'[(Math.round(angle*4/Math.PI)%8+8)%8]+' '+Math.round(Math.hypot(dx,dz))+' m';
    }
    if(available.includes('bridge_crossing')){
      const m=bridge.machine;
      if(p.z>-298){
        const dx=-p.x,dz=-304-p.z,angle=Math.atan2(dx,-dz)+camera().yaw;
        return loc.t('slice.gorge_approach')+' '+'↑↗→↘↓↙←↖'[(Math.round(angle*4/Math.PI)%8+8)%8]+' '+Math.round(Math.hypot(dx,dz))+' m';
      }
      if(m.blocked)return loc.t('slice.gorge_blocked');
      if(!m.pinned)return loc.t('slice.gorge_brake_hint');
      if(m.locked)return loc.t('slice.gorge_cross_hint');
      if(m.lowering)return loc.t('slice.gorge_lowering');
      if(m.travel===1)return loc.t('slice.gorge_release_hint');
      if(m.method)return loc.t(m.method==='cart'?'slice.gorge_follow':'slice.gorge_crank')+' · '+Math.round(m.travel*100)+' %';
      return loc.t(m.hooked?'slice.gorge_crank':'slice.gorge_choice');
    }
    if(available.includes('shelter')){
      if(p.z>-360)return loc.t('slice.rockfall_approach')+' · '+Math.round(Math.hypot(p.x+35,p.z+392))+' m';
      return loc.t('slice.rockfall_warning');
    }
    if(available.includes('intake')){
      if(p.z>-408)return loc.t('slice.intake_approach')+' · '+Math.round(Math.hypot(p.x-10,p.z+410))+' m';
      return loc.t(!end.flow.divert?'slice.intake_divert_hint':!end.flow.drain?'slice.intake_drain_hint':end.flow.open<1?'slice.intake_wait':'slice.intake_cross');
    }
    if(available.includes('chapter_complete'))return loc.t('slice.chapter_exit')+' · '+Math.round(Math.hypot(p.x-10,p.z+434))+' m';
    if(nearMill&&!targets.length&&!progress.graph.completed.has('rescue'))return loc.t('slice.return_station');
    if(!targets.length)return loc.t('slice.done');
    if(targets.some(a=>a.mission==='rescue')&&!escortReady())return loc.t('slice.escort')+' · '+Math.round(Math.hypot(p.x-35,p.z-(technician?.pos.z??-134)))+' m';
    if(targets.some(a=>a.height>0&&Math.hypot(a.x-p.x,a.z-p.z)<5&&p.y<sampleChapterHeight(a.x,a.z)+a.height-.4)){
      return loc.t('slice.climb');
    }
    return targets.map(a=>{
      const dx=a.x-p.x,dz=a.z-p.z;
      const angle=Math.atan2(dx,-dz)+camera().yaw;
      const arrow='↑↗→↘↓↙←↖'[(Math.round(angle*4/Math.PI)%8+8)%8];
      return loc.t('slice.'+a.id)+' '+arrow+' '+Math.round(Math.hypot(dx,dz))+' m';
    }).join(' / ');
  }
  const actions=registerFirstSliceInteractions(interactions,progress,{
    getPlayerPosition:()=>player().pos,
    canSee(p,target,a){
      if(!player().grounded||player().downed||a.mission==='rescue'&&!escortReady())return false;
      if(a.solution==='rope_descent'&&!progress.ropeDescentReady)return false;
      if(a.mission==='bridge_crossing'&&progress.bridgeRouteReady!==a.solution)return false;
      if(a.mission==='shelter'&&!progress.shelterReady||a.mission==='intake'&&!progress.intakeReady)return false;
      if(!atAnchorHeight(a,p)||a.mission==='sawmill_evidence'&&encounter?.threatened(p))return false;
      const dx=target.x-p.x,dy=target.y-p.y-1.42,dz=target.z-p.z;
      const distance=Math.hypot(dx,dy,dz);
      return distance<2.6&&(distance<.05||!physics.castRay(p.x,p.y+1.42,p.z,dx,dy,dz,distance-.04).hit);
    },
    onProgress(anchor){
      refresh();
      ui().updateObjective(guide());
      const clue=anchor.mission==='sawmill_evidence'?evidenceText():anchor.mission==='ridge_crossing'?quarryText():anchor.mission==='bridge_crossing'?gorgeText():anchor.mission==='intake'?loc.t('slice.intake_clue'):'';
      if(save()){ui().showToast((clue||loc.t('hud.checkpoint'))+(awardsSupply(anchor.mission)?(loc.locale==='sk'?' · +1 materiál (Q)':' · +1 supply (Q)'):''),clue?5:2.8);if(anchor.mission==='chapter_complete')onComplete?.();}
      else if(anchor.mission==='chapter_complete'){progress.graph.completed.delete('chapter_complete');progress.revision--;refresh();}
    }
  });
  // The existing ladder and latch share the same water supply. A player may
  // leave a partial setup at one control and finish at the other.
  let panel=null;
  for(const action of actions){
    const anchor=FIRST_SLICE_ANCHORS.find(a=>a.id===action.id);
    if(anchor.mission!=='station_access')continue;
    const commit=action.onInteract;
    action.onInteract=()=>{
      if(panel?.current||!action.isAvailable())return;
      if(balanced(progress.levels,anchor.solution))return commit();
      const leave=()=>{freezeStation(false);ui().updateObjective(guide());};
      panel=createInstruments(loc,(_,command)=>{
        if(!panel.current||!action.isAvailable())return;
        const before=progress.levels;
        if(!progress.transfer(command))return;
        if(!save()){progress.levels=before;return;}
        refresh();
        panel.refresh('pump',progress.levels);
        if(balanced(progress.levels,anchor.solution)){
          panel.close();commit();
        }
      },leave,anchor.solution);
      freezeStation(true);
      panel.open('pump',progress.levels);
    };
  }
  const machine={x:MILL_DISTRACTION.x,z:MILL_DISTRACTION.z,y:sampleChapterHeight(MILL_DISTRACTION.x,MILL_DISTRACTION.z)+1.4};
  interactions.register({id:'mill_noise',pos:machine,radius:2.6,priority:1,labelKey:'slice.mill_noise',
    isAvailable:()=>!!encounter&&!encounter.noisy&&player().grounded&&!player().downed&&Math.hypot(player().pos.x-machine.x,player().pos.z-machine.z)<2.5,
    onInteract(){encounter.disturb();audio.playGenerator();ui().showToast(loc.t('slice.noise_active'));}});
  // Only an imminent, reachable attack can replace slot A; slot B stays jump.
  for(let i=0;i<mill.guards.length;i++){
    const point={x:0,y:0,z:0};
    interactions.register({id:'mill_defend_'+i,pos:point,radius:2.6,priority:20,labelKey:'slice.defend',
      isAvailable(){const g=encounter?.guards[i];if(!g||!encounter.canDefend(g,player()))return false;Object.assign(point,g.actor.pos);return true;},
      onInteract(){if(encounter.defend(encounter.guards[i],player()))ui().showToast(loc.t('slice.defended'));}});
  }
  for(const end of ['top','bottom']){
    const pos=end==='top'?QUARRY_ROPE.points[0]:QUARRY_ROPE.points.at(-1);
    interactions.register({id:'quarry_rope_'+end,pos,radius:1,priority:5,labelKey:'slice.rope_attach',
      isAvailable(){const pl=player();return progress.graph.completed.has('rescue')&&progress.graph.completed.has('sawmill_evidence')&&pl.grounded&&!pl.downed&&!pl.crouching&&traversal.mode==='normal'&&(end==='top'||progress.ropeDescentReady||progress.graph.completed.get('ridge_crossing')==='rope_descent')&&traversal.rope.canAttach(pl.pos,QUARRY_ROPE,end);},
      onInteract(){const pl=player();if(pl.grounded&&!pl.downed&&!pl.crouching)traversal.startRope(pl.pos,QUARRY_ROPE,end);}});
  }
  end.register(interactions,player,progress,()=>{
    progress.recorder=true;
    if(save())ui().showToast(loc.t('slice.recorder_read'));else progress.recorder=false;
  },()=>ui().updateObjective(guide()));
  bridge.register(interactions,player,()=>progress.graph.available().includes('bridge_crossing'),()=>ui().updateObjective(guide()));
  traversal.events.on('player:rope_detached',r=>{
    if(r.id==='quarry_rope'&&r.from==='top'&&r.to==='bottom')progress.ropeDescentReady=true;
  });
  model.syncProgress(progress);
  return {
    bow,progress,checkpoints,state:{},guide,resetEscort,
    get technician(){return technician;},get encounter(){return encounter;},get bridge(){return bridge;},get end(){return end;},
    start(saved){
      progress.restore((saved||new FirstSliceProgress()).snapshot());
      refresh();
      resetEscort();
      const cp=checkpoint().getActive();
      player().teleport(cp.x,cp.y,cp.z,cp.yaw);
      camera().snapBehind(player().pos,0);
      ui().updateObjective(guide());
    },
    journal(){
      renderKit({progress,loc,save,resume,encounter,player:player(),traversal,redraw:()=>this.journal()});
      document.getElementById('trail').textContent=[loc.t('slice.note'),progress.arrows===null?'':loc.t('bow.help')+' · '+progress.arrows,evidenceText(),quarryText(),gorgeText(),progress.recorder?loc.t('slice.recorder_read'):'',progress.graph.completed.has('intake')?loc.t('slice.intake_clue'):''].filter(Boolean).join(' · ');},
    fixed(dt){
      const p=player().pos,done=progress.graph.completed;
      const water=progress.waterLevel;
      progress.update(dt);
      if(technician){
        const q=technician.pos;
        const distance=Math.hypot(p.x-q.x,p.z-q.z);
        const follow=done.has('assist')&&!done.has('rescue')&&!player().downed
          &&Math.abs(p.x-35)<3&&p.z>q.z&&distance<6&&distance>.85;
        const next=follow?{x:35,z:Math.min(-124,p.z-.80)}:null;
        if(distance<55||!technician.grounded)npcWorld.step(technician,dt,next,1.65);
        syncNpc();
      }
      encounter?.tick(dt,player());
      if(done.has('ridge_crossing')&&!done.has('bridge_crossing')){
        bridge.tick(dt,player());
        if(bridge.machine.crossStage===3)progress.bridgeRouteReady=bridge.machine.method;
      }
      if(done.has('bridge_crossing'))progress.shelterReady=end.tickRockfall(dt,player(),progress.recorder,()=>{audio.playRockRumble();ui().showToast(loc.t('slice.rockfall_warning'),4);},done.has('shelter'));
      if(done.has('shelter')&&!done.has('intake'))progress.intakeReady=end.tickIntake(dt,player());
      if(water!==progress.waterLevel)model.syncProgress(progress);
      if(water>0&&progress.waterLevel===0)save();
      elapsed+=dt;
      if(elapsed>=.2){
        elapsed=0;
        if(player().grounded&&!player().downed&&progress.markMillApproach(p)){
          refresh();
          if(save())ui().showToast(loc.t('hud.checkpoint'));
          else{progress.millApproach=false;refresh();}
        }
        if(player().grounded&&!player().downed&&progress.markBridgeApproach(p)){
          refresh();
          if(save())ui().showToast(loc.t('hud.checkpoint'));
          else{progress.bridgeApproach=false;refresh();}
        }
        ui().updateObjective(guide());
      }
    },
    update(dt,time,p){
      art.update(dt,time);
      if(streaming)streaming.updateDetails(p.x,p.z);
      const sector=streaming?streaming.update(p.z):
        p.z<-405?'ch01_underground_intake':p.z<-355?'ch01_rockfall_shelter':p.z<-294?'ch01_gorge':p.z<-224?'ch01_ridge_quarry':p.z<-166?'ch01_sawmill':p.z<-105?'ch01_flood_station':p.z<-20?'ch01_storm_forest':'ch01_camp';
      if(progress.discoverSector(sector)){
        const labels={
          ch01_camp:['Expedičný tábor','Expedition Camp'],
          ch01_storm_forest:['Búrkový prales','Storm Forest'],
          ch01_flood_station:['Zatopená stanica','Flood Station'],
          ch01_sawmill:['Stará píla','Old Sawmill'],
          ch01_ridge_quarry:['Hrebeň a lom','Ridge & Quarry'],
          ch01_gorge:['Horská priepasť','Mountain Gorge'],
          ch01_rockfall_shelter:['Úkryt po zosuve','Rockfall Shelter'],
          ch01_underground_intake:['Podzemný kanál','Underground Intake']
        };
        const label=labels[sector]?.[loc.locale==='sk'?0:1]||sector;
        if(save())ui().showToast((loc.locale==='sk'?'Objavená oblasť: ':'Area discovered: ')+label,3.2);
        else progress.forgetSector(sector);
      }
      return sector;
    },
    dispose(){
      art.dispose();
    }
  };
}
