import * as T from 'three';
import {EventBus} from '../core/events.js';
import {AssetManager} from '../render/assets.js';
import {createCharacterRig} from '../player/animation.js?v=mara-archery-pose-2';
import {PlayerController} from '../player/controller.js';
import {TraversalSystem} from '../player/traversal.js';
import {CameraController} from '../camera/controller.js?v=waterfall-3';
import {InputRouter} from '../input/router.js';
import {ridge} from '../combat/ridge.js?v=mara-bow-morph-qa-3';
import {journal} from './journal.js';
import {rewardKey,atSite} from './survey.js';
import {read,slotKey,checkpointAt,activeSlot,save,write} from './preferences.js';

const $=s=>document.querySelector(s);
const fixed=1/60;
export async function createGame({scene,renderer,canvas,camera,physics,door,params,settings,gallery}){
  const menuMode=params.has('menu');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=(params.get('hero')||settings.protagonist)==='adam'?'adam':'mara';
  const assets=new AssetManager(renderer,2);
  const rig=await createCharacterRig(assets,hero);
  let maraBow=null;
  let bowDesiredLocalQ=null;
  let bowReady=0;
  if(hero==='mara'){
    const bowAsset=await assets.loadGLTF('./public/assets/models/weapons/mara_wooden_bow.glb',{
      role:'mara_wooden_bow',
      license:'Original VELMORA asset generated with Blender'
    });
    maraBow=bowAsset.scene;
    maraBow.name='Mara_Wooden_Bow';
    const model=rig.model||rig.root;
    model.add(maraBow);
    // Keep the prop life-sized under the avatar's centimeter-scaled model.
    rig.root.updateMatrixWorld(true);
    const modelQ=model.getWorldQuaternion(new T.Quaternion());
    const modelScale=model.getWorldScale(new T.Vector3());
    bowDesiredLocalQ=new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,.08));
    maraBow.scale.setScalar(1/Math.max(1e-6,modelScale.x));
    maraBow.quaternion.copy(bowDesiredLocalQ);
    maraBow.position.set(.18,.42,-.16);
    maraBow.traverse(obj=>{
      if(obj.isMesh){obj.castShadow=true;obj.receiveShadow=true;}
    });
  }
  const slot=['1','2'].includes(params.get('slot'))?params.get('slot'):activeSlot();
  const key=slotKey(slot,hero);
  const freshStart=!menuMode&&params.has('new');
  const resetSentinel=!menuMode&&params.has('resetSentinel');
  const storedCheckpoint=!menuMode&&!freshStart?checkpointAt(slot,hero):null;
  const saved=storedCheckpoint&&resetSentinel?{...storedCheckpoint,sentinelDown:false}:storedCheckpoint;
  let checkpoint=!!saved,savedCheckpoint=saved;
  if(!menuMode){
    write('velmora.active-slot',slot);
    settings.protagonist=hero;
    save(settings);
    if(freshStart){
      try{localStorage.removeItem(key);}catch{}
      params.delete('new');
      history.replaceState(null,'','?'+params);
    }else if(resetSentinel){
      if(saved&&!write(key,JSON.stringify(saved)))saveFailed=true;
      params.delete('resetSentinel');
      history.replaceState(null,'','?'+params);
    }
  }
  const events=new EventBus(),travel=new TraversalSystem(physics,events);
  function spawn(){
    const [x,z]=menuMode?[1.32,6.65]:[-.65,41.5];
    const floor=physics.castRay(x,6,z,0,-1,0,10);
    if(!floor.hit)throw Error('Chýba breh pri vodopáde');
    return {x,y:floor.y+(menuMode?0:.045),z};
  }
  const startPos=!menuMode&&savedCheckpoint?savedCheckpoint:spawn();
  const player=new PlayerController(physics,travel,events,startPos),p=player.pos;
  if(!menuMode)player.yaw= savedCheckpoint&&Number.isFinite(savedCheckpoint.yaw)?savedCheckpoint.yaw:Math.PI;
  const cam=new CameraController(camera,physics);
  function configure(){
    cam.sensitivity=settings.sensitivity;cam.shakeEnabled=settings.cameraShake;
    $('#switch').href='?hero='+(hero==='mara'?'adam':'mara')+'&slot='+slot+'&quality='+settings.quality;
  }
  const controls=new InputRouter(canvas,$('#touch-controls'),{
    onLook:(x,y)=>cam.applyLook(x,y),onPause:()=>{if(!menuMode&&!ending&&$('#main-menu').hidden)pause(!paused);}
  });
  const lamp=new T.PointLight(0xffbf73,2,3.8);
  const menuFill=menuMode?new T.HemisphereLight(0xc9e7ed,0x443329,1.15):null;
  const menuKey=menuMode?new T.DirectionalLight(0xffd8ad,1.35):null;
  if(menuKey){menuKey.position.set(-1.5,4.5,9.5);menuKey.target.position.set(0,1.15,7.4);scene.add(menuKey,menuKey.target);}
  scene.add(rig.root,rig.contactShadow,lamp);
  if(menuFill)scene.add(menuFill);
  const menuDust=menuMode?(()=>{
    const count=34,positions=new Float32Array(count*3),phases=new Float32Array(count);
    for(let i=0;i<count;i++){
      positions[i*3]=(Math.random()-.5)*5.2;
      positions[i*3+1]=.25+Math.random()*2.9;
      positions[i*3+2]=5.6+Math.random()*4.4;
      phases[i]=Math.random()*Math.PI*2;
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(positions,3));
    const material=new T.PointsMaterial({color:0xd9c69d,size:.027,transparent:true,opacity:.36,depthWrite:false,sizeAttenuation:true});
    const points=new T.Points(geometry,material);points.frustumCulled=false;scene.add(points);
    return {points,positions,phases,geometry,material};
  })():null;
  const wave=new T.Mesh(new T.CylinderGeometry(.062,.062,18,8).rotateZ(Math.PI/2),
    new T.MeshBasicMaterial({transparent:true,opacity:.91,blending:T.AdditiveBlending,depthWrite:false}));
  const gem=new T.Mesh(new T.OctahedronGeometry(.21),new T.MeshStandardMaterial({
    color:0x5edbc9,emissive:0x39bbaa,roughness:.19,metalness:.65
  }));
  const ring=new T.Mesh(new T.TorusGeometry(.35,.023,8,36),new T.MeshStandardMaterial({
    color:0xffc478,emissive:0xaa6014,roughness:.28,metalness:.77
  }));
  gem.add(ring);scene.add(gem,wave);
  const wake=new T.Vector3();
  let paused=false,ending='',timer=0,lag=0,open=checkpoint?1:0,solved=checkpoint;
  let sun=3,moon=1,dial=false,cast=0,high=false,hit=false,hurt=0,collect=0,avoided=0;
  door.set(open*7);
  gallery.restore(savedCheckpoint);
  const claim=rewardKey(hero);
  let earned=read(claim)==='1',saveFailed=false;
  function syncReward(){
    // Completing a quest in another slot or resuming after a failed write
    // can only set the same hero event. XP is derived, never incremented.
    if(gallery.survey.complete&&!earned){
      earned=true;
      if(!write(claim,'1'))saveFailed=true;
    }
  }
  syncReward();
  function saveGallery(){
    checkpoint=true;
    savedCheckpoint={...savedCheckpoint,...gallery.checkpoint()};
    if(!write(key,JSON.stringify(savedCheckpoint)))saveFailed=true;
    syncReward();
  }
  const container=$('#trial'),shade=$('#shade'),hint=$('#hint'),a=$('#touch-slot-a'),b=$('#touch-slot-b');
  let sentinelDown=saved?.sentinelDown===true;
  const encounter=ridge({scene,assets,physics,player,cam,hero,rig,bow:maraBow,a,b,won:sentinelDown,
    onDamage(){hurt=.36;cam.addShake(.14);},
    onVictory(){
      sentinelDown=true;
      savedCheckpoint={...savedCheckpoint,sentinelDown:true};
      if(!write(key,JSON.stringify(savedCheckpoint)))saveFailed=true;
      events.emit('enemy:defeated',{id:'cryptbound_sentinel',hero});
    }
  });
  const needles=document.querySelectorAll('.face i');
  configure();
  $('#switch').textContent=hero==='mara'?'Hrať za Adama':'Hrať za Maru';
  canvas.setAttribute('aria-label','Brána zatmenia · ovládanie postavy');
  function pause(on){
    paused=on;shade.hidden=!on;
    $('#pause').hidden=on;$('#resume').hidden=!!ending;
    encounter.pause(on);
    if(on)journal(p,cam,gallery.survey,earned,sentinelDown);
    $('#shade h1').textContent=ending||(p.z<=-68?'':'Prestávka');
    $('#again').textContent=checkpoint?'Od kontrolného bodu':'Od vodopádu';
    controls.setGameplayActive(!on);
    document.activeElement?.blur();
  }
  $('#pause').onclick=()=>pause(true);
  $('#resume').onclick=()=>pause(false);
  $('#again').onclick=()=>{
    gallery.restore(savedCheckpoint);encounter.reset();
    const s=savedCheckpoint||spawn();player.revive(1);player.teleport(s.x,s.y,s.z,s.yaw??Math.PI);
    player.crouchIntent=false;player.jumpBufferTimer=0;
    resetView();solved=checkpoint;open=checkpoint?1:0;door.set(open*7);
    cast=hurt=collect=avoided=0;sun=3;moon=1;dial=high=hit=false;ending='';
    pause(false);
  };
  const lost=()=>{if(document.hidden&&!menuMode&&!paused)pause(true);};
  document.addEventListener('visibilitychange',lost);
  function atDoor(){return !solved&&Math.abs(p.x)<2.05&&p.z>=-1.6&&p.z<2.1&&p.y>1.65&&player.grounded;}
  function atGem(){return !gallery.unlocked&&solved&&Math.hypot(p.x,p.z+26.45)<1.86&&player.grounded;}
  function tide(){
    wave.visible=false;
    if(gallery.unlocked||!solved||p.z> -9.8||p.z< -28||collect){cast=0;return;}
    if(cast===0){high=!high;cast=.01;hit=false;}
    cast+=fixed;
    const z=-28+cast*5.3;
    wave.visible=true;
    wave.material.color.setHex(high?0xff822c:0x4fdfff);
    wave.position.set(0,high?.56:.074,z);
    if(!hit&&z>=p.z-.2){
      hit=true;
      const passed=high?player.crouching&&player.grounded&&p.y+1.05<wave.position.y-.05:!player.grounded&&p.y>wave.position.y+.04;
      if(passed)avoided++;
      else{player.damage(50,'tide');cam.addShake(.26);hurt=.38;}
    }
    if(z> -9.5)cast=0;
  }
  function tick(){
    timer+=fixed;hurt=Math.max(0,hurt-fixed);
    const input=controls.sample(fixed);
    encounter.commands(input,fixed);
    const action=player.grounded&&gallery.action(p);
    if(action&&(input.slotAPressed||action==='Otočiť'&&input.slotBPressed)){
      const result=gallery.interact(p,input.slotBPressed);
      if(result){
        travel.triggerInteract(.48);cam.addShake(.05);
        if(result==='checkpoint')saveGallery();
      }
      input.slotAPressed=input.slotBPressed=false;
    }
    if(dial&&(Math.hypot(input.moveX,input.moveY)>.2||!atDoor()))dial=false;
    if(dial){
      if(input.slotAPressed||input.slotBPressed){
        sun++;moon+=input.slotAPressed?1:-2;
        travel.triggerInteract(.37);
        if(sun%8===0&&moon%8===0){solved=true;dial=false;cam.addShake(.15);}
      }
      input.jumpPressed=input.crouchPressed=false;
    }else{
      if(input.slotAPressed){
        if(atDoor()){dial=true;player.yaw=Math.PI;}
        else if(atGem()&&!collect){collect=fixed;travel.triggerInteract(.91);}
        else input.jumpPressed=true;
      }
      input.crouchPressed||=input.slotBPressed;
    }
    if(collect||dial){input.moveX=input.moveY=0;input.jumpPressed=false;}
    if(solved&&open<1){open=Math.min(1,open+fixed*.52);door.set(7*T.MathUtils.smoothstep(open,0,1));}
    if(p.y<-.18&&player.grounded){input.moveX*=.82;input.moveY*=.82;input.sprint=false;}
    input.trailStride=earned&&p.z< -96;
    player.update(fixed,input,cam.yaw);physics.step(fixed);
    if(solved&&!checkpoint&&p.z< -5&&player.grounded){
      checkpoint=true;
      savedCheckpoint={x:p.x,y:p.y,z:p.z,yaw:player.yaw};
      try{localStorage.setItem(key,JSON.stringify(savedCheckpoint));}catch{}
    }
    tide();
    wake.set(p.x,p.z,T.MathUtils.damp(wake.z,p.y<0?Math.min(1,player.getHorizontalSpeed()*.6):0,5,fixed));
    if(collect){
      collect+=fixed;
      if(collect>.88){
        collect=0;gallery.unlock();cam.addShake(.24);saveGallery();
      }
    }
    if(gallery.update(fixed,p,timer,player.grounded))saveGallery();
    encounter.update(fixed);
    if(player.downed||p.y< -3)ending='Výprava zlyhala';
    rig.root.position.copy(p);rig.root.rotation.y=player.yaw;
    rig.update(fixed,{horizontalSpeed:player.getHorizontalSpeed(),verticalSpeed:player.vel.y,
      grounded:player.grounded,crouching:player.crouching,mode:travel.mode,turnBank:player.turnBank,
      ...encounter.animation,wading:p.y<-.18,action:collect?'collect':hurt?'hurt':encounter.animation.action,y:p.y,groundY:player.groundY});
    encounter.pose();
    if(maraBow){
      const model=rig.model||rig.root;
      rig.root.updateMatrixWorld(true);
      const modelQ=model.getWorldQuaternion(new T.Quaternion());
      const modelScale=model.getWorldScale(new T.Vector3());
      const hand=rig.bones.Bip01_L_Hand||rig.bones.Bip01_R_Hand||rig.bones.Bip01_Spine2;
      const spine=rig.bones.Bip01_Spine2||rig.bones.Bip01_Spine||hand;
      const handWorld=hand.getWorldPosition(new T.Vector3())
        .add(new T.Vector3(.015,.005,.045).applyQuaternion(modelQ));
      const backWorld=spine.getWorldPosition(new T.Vector3())
        .add(new T.Vector3(.18,.22,-.18).applyQuaternion(modelQ));
      const ready=!!encounter.animation.aiming;
      bowReady=T.MathUtils.damp(bowReady,ready?1:0,ready?8:5,fixed);
      const worldPosition=backWorld.lerp(handWorld,bowReady);
      const backRotation=modelQ.clone().multiply(bowDesiredLocalQ)
        .multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,.42)));
      const handRotation=modelQ.clone().multiply(bowDesiredLocalQ);
      maraBow.position.copy(model.worldToLocal(worldPosition));
      maraBow.quaternion.copy(modelQ.clone().invert().multiply(backRotation.slerp(handRotation,bowReady)));
      maraBow.scale.setScalar(1/Math.max(1e-6,modelScale.x));
      maraBow.updateMatrixWorld(true);
      encounter.drawBow();
    }
    if(p.y<-.32)cam.pitch=Math.max(.095,cam.pitch);
    cam.update(fixed,p,{combat:encounter.active,crouching:player.crouching,simTime:timer});
    if(ending)pause(true);
  }
  function ui(){
    rig.lanternMesh.getWorldPosition(lamp.position);
    gem.position.set(0,1+.065*Math.sin(timer*2),-26.45);
    gem.rotation.y=timer*1.35;gem.visible=!gallery.unlocked&&collect<.56;
    ring.rotation.y=-timer*1.35;
    $('#seal').hidden=!dial;
    const label=(el,v)=>{if(el.textContent!==v)el.textContent=v;};
    if(dial){
      needles[0].style.transform='rotate('+sun*45+'deg)';
      needles[1].style.transform='rotate('+moon*45+'deg)';
      label($('#rings'),'☀ '+sun%8+'　☾ '+(moon%8+8)%8+'　/ 8');
    }
    const action=player.grounded&&gallery.action(p);
    const region=p.z< -96?(atSite(p)?.name.toUpperCase()||'ZELENÉ ÚDOLIE'):null;
    label($('#status'),rig.name+' · '+(region|| (p.z< -87.8?'AKVADUKT':p.z< -80?'NÁDRŽ':p.z< -68?'TERASA':p.z< -60?'ODTOK':gallery.unlocked&&p.z< -39?'SIEŇ LÚČOV':solved?'KATAKOMBY':'BRÁNA ZATMENIA'))+(saveFailed?' · Uloženie zlyhalo':''));
    encounter.display();
    label(a,encounter.active?encounter.primary:action||(dial?'+1 / +1':atDoor()?'Pečať':atGem()?'Zobrať':'Skok'));
    label(b,encounter.active?'Úskok':action==='Otočiť'?'Opačne':dial?'+1 / −2':player.crouching?'Vstať':'Drep');
    const keys=controls.isTouchDevice?'':'  ·  E '+a.textContent+' / F '+b.textContent;
    label(hint,(encounter.hint||(gallery.unlocked?gallery.hint(p):dial?'Natoč obe ručičky na sever':atDoor()?'Preskúmaj pečať':p.z>25?'Prebroď sa k skalnému oblúku':p.z>12?'Prejdi pod oblúkom k bráne':!solved?'Vystúp po schodoch k pečati':
      atGem()?'Získaj Oko sovy':wave.visible&&!hit?(high?'Oranžová vlna · prikrč sa':'Modrá vlna · preskoč ju'):
      checkpoint?'Dostaň sa k svetlu pod sovou':'Prejdi cez bránu'))+keys);
    container.classList.toggle('hit',hurt>0);
    $('progress').value=player.health;
  }
  function resetView(){
    cam.snapBehind(p);
    if(p.z>34){
      cam.pitch=.074;
      cam.update(0,p);
    }
    rig.root.position.copy(p);
    rig.root.rotation.y=player.yaw;
  }
  resetView();wave.visible=false;pause(false);ui();
  if(menuMode){
    container.hidden=true;controls.setGameplayActive(false);player.yaw=0;
    rig.root.position.copy(p);rig.root.rotation.y=0;
    camera.position.set(0,1.75,9.78);camera.lookAt(0,1.04,6.65);
  }else container.hidden=false;
  function bowInfo(){
    if(!maraBow)return null;
    rig.root.updateMatrixWorld(true);
    const box=new T.Box3().setFromObject(maraBow);
    const center=box.getCenter(new T.Vector3());
    const size=box.getSize(new T.Vector3());
    return {
      visible:maraBow.visible,
      handPosition:rig.bones.Bip01_L_Hand?.getWorldPosition(new T.Vector3()).toArray()||null,
      bowPosition:maraBow.getWorldPosition(new T.Vector3()).toArray(),
      boundsCenter:center.toArray(),
      boundsSize:size.toArray(),
      readyBlend:bowReady
    };
  }
  return {
    wake,configure,advance(dt){
      if(menuMode){
        timer+=Math.min(.1,dt);
        rig.root.position.copy(p);rig.root.rotation.y=0;
        const t=timer;
        rig.update(Math.min(.1,dt),{horizontalSpeed:0,verticalSpeed:0,grounded:true,crouching:false,
          aiming:false,bowDraw:0,mode:'normal',action:'rest',y:p.y,groundY:p.y});
        rig.lanternMesh.getWorldPosition(lamp.position);
        if(menuKey)menuKey.intensity=1.28+.09*Math.sin(t*.72)+.035*Math.sin(t*2.1);
        if(menuFill)menuFill.intensity=1.08+.035*Math.sin(t*.55);
        const portrait=camera.aspect<1;
        const sway=reducedMotion.matches?0:1;
        camera.position.set((portrait?1.68:.8)+.035*sway*Math.sin(t*.19),1.56+.018*sway*Math.sin(t*.31),portrait?8.38:9.04);
        camera.lookAt(portrait?1.25:1.32-Math.min(1.42,.51*camera.aspect),portrait?1.09:1.02,6.65);
        if(menuDust){
          const a=menuDust.positions,ph=menuDust.phases;
          for(let i=0;i<ph.length;i++){
            a[i*3+1]=.25+((ph[i]*.37+t*(.035+(i%5)*.006))%2.9);
          }
          menuDust.geometry.attributes.position.needsUpdate=true;
          menuDust.points.rotation.y=.018*Math.sin(t*.12);
        }
        return;
      }
      if(paused)return;
      cam.baseFov=Math.min(71,54/Math.sqrt(Math.min(1,camera.aspect)));
      lag+=Math.min(.1,dt);
      while(lag>=fixed&&!paused){tick();lag-=fixed;}
      ui();
    },
    info:()=>({hero,...p,camera:{position:camera.position.toArray(),followTarget:cam._followTarget.toArray(),yaw:cam.yaw,pitch:cam.pitch},gallery:gallery.state,ridge:encounter.info(),trailStride:earned,xp:earned?100:0,speed:player.getHorizontalSpeed(),grounded:player.grounded,crouching:player.crouching,health:player.health,
      menuMode,menuPose:menuMode?'idle':'gameplay',bow:maraBow?'mara_wooden_bow':null,bowTransform:bowInfo(),dial,sun,moon,open,checkpoint,high,wave:wave.visible?wave.position.z:null,avoided,ending,paused,
      ...rig.getAnimationQA().expedition}),
    dispose(){
      document.removeEventListener('visibilitychange',lost);
      encounter.dispose();gallery.dispose();controls.dispose();maraBow?.parent?.remove(maraBow);maraBow?.traverse(obj=>{obj.geometry?.dispose?.();if(obj.material){const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose?.());}});scene.remove(rig.root,rig.contactShadow);if(menuFill)scene.remove(menuFill);if(menuKey){scene.remove(menuKey,menuKey.target);}if(menuDust){scene.remove(menuDust.points);menuDust.geometry.dispose();menuDust.material.dispose();}rig.dispose();assets.dispose();
    }
  };
}
