import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { AssetManager } from '../render/assets.js';
import { createCharacterRig } from '../player/animation.js?v=menu-mara3';
import { CombatTouchInput } from '../input/combat-touch.js';
import {
  createCombatState, beginAim, cancelAim, fireArrow, lightAttack,
  beginHeavyAttack, releaseHeavyAttack, dodge, startEnemyAttack, stepCombat
} from './combat-state.js';

const BOW_KEYFRAMES = Object.freeze({
  Bow_Idle: Object.freeze([[0,0],[0.4,0]]),
  Bow_Draw: Object.freeze([[0,0],[0.12,0.12],[0.65,0.9],[0.9,1]]),
  Bow_Hold: Object.freeze([[0,1],[0.4,1]]),
  Bow_Release: Object.freeze([[0,1],[0.04,0.18],[0.10,0],[0.33,0]])
});
function sampleBowKeyframes(name, time) {
  const keys=BOW_KEYFRAMES[name]||BOW_KEYFRAMES.Bow_Idle;
  const t=THREE.MathUtils.clamp(time,keys[0][0],keys[keys.length-1][0]);
  for(let i=1;i<keys.length;i++){
    const [t1,v1]=keys[i], [t0,v0]=keys[i-1];
    if(t<=t1)return THREE.MathUtils.lerp(v0,v1,(t-t0)/Math.max(1e-6,t1-t0));
  }
  return keys[keys.length-1][1];
}

const params = new URLSearchParams(location.search);
const hero = params.get('hero') === 'adam' ? 'adam' : 'mara';
const state = createCombatState(hero);
const $ = id => document.getElementById(id);
$('mara-link').href = '?hero=mara';
$('adam-link').href = '?hero=adam';
$('mara-link').setAttribute('aria-current', hero === 'mara' ? 'true' : 'false');
$('adam-link').setAttribute('aria-current', hero === 'adam' ? 'true' : 'false');
$('hero-label').textContent = hero === 'mara' ? 'MARA VOSS · ZDRAVIE' : 'ADAM KOVÁČ · ZDRAVIE';
$('resource-label').textContent = hero === 'mara' ? 'ŠÍPY' : 'STAMINA';

const actionSpecs = hero === 'mara'
  ? [['aim','PODRŽ · ŤAHAJ · PUSŤ'] ,['dodge','Úskok']]
  : [['light','Rýchly útok'],['heavy','Silný útok'],['dodge','Úskok']];
for (const [action,label] of actionSpecs) {
  const button = document.createElement('button');
  button.type = 'button'; button.id = action; button.dataset.combatAction = action;
  button.textContent = label; $('actions').append(button);
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x10231d);
scene.fog = new THREE.Fog(0x10231d, 12, 30);
const camera = new THREE.PerspectiveCamera(48, innerWidth/innerHeight, .1, 80);
let yaw = 0, pitch = .18, radius = 8, aimBlend = 0;
let playerX = 0, playerZ = 2.0, moveX = 0, moveY = 0, moveSpeed = 0;
let dodgeX = 0, dodgeZ = 0;
const enemyStart = new THREE.Vector3(0, 0, -3.3);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc8e4d8,0x263027,2.0));
const key = new THREE.DirectionalLight(0xffd5a0,3.0);
key.position.set(-4,8,5); key.castShadow = true; scene.add(key);
const fill = new THREE.PointLight(0x5cae91,18,14); fill.position.set(4,3,-3); scene.add(fill);

const floor = new THREE.Mesh(new THREE.CircleGeometry(12,64),new THREE.MeshStandardMaterial({color:0x263b31,roughness:.96}));
floor.rotation.x=-Math.PI/2; floor.position.y=-.04; floor.receiveShadow=true; scene.add(floor);
const grid = new THREE.GridHelper(22,22,0x8c9870,0x506452); grid.position.y=-.025; scene.add(grid);
const metalMat = new THREE.MeshStandardMaterial({color:0x9b8760,metalness:.72,roughness:.3});

function solveBoneChain(root, effector, chain, target, iterations=6, maxStep=.28) {
  const effectorPos=new THREE.Vector3(),jointPos=new THREE.Vector3();
  const toEffector=new THREE.Vector3(),toTarget=new THREE.Vector3();
  const deltaQ=new THREE.Quaternion(),worldQ=new THREE.Quaternion();
  const parentQ=new THREE.Quaternion(),identityQ=new THREE.Quaternion();
  for(let iteration=0;iteration<iterations;iteration++){
    for(const bone of chain){
      root.updateMatrixWorld(true);
      effector.getWorldPosition(effectorPos);
      bone.getWorldPosition(jointPos);
      toEffector.copy(effectorPos).sub(jointPos);
      toTarget.copy(target).sub(jointPos);
      if(toEffector.lengthSq()<1e-8||toTarget.lengthSq()<1e-8)continue;
      toEffector.normalize();toTarget.normalize();
      deltaQ.setFromUnitVectors(toEffector,toTarget);
      const angle=2*Math.acos(THREE.MathUtils.clamp(Math.abs(deltaQ.w),-1,1));
      if(angle>maxStep)deltaQ.slerp(identityQ,1-maxStep/angle);
      bone.getWorldQuaternion(worldQ);
      worldQ.premultiply(deltaQ);
      if(bone.parent)bone.parent.getWorldQuaternion(parentQ).invert();
      else parentQ.identity();
      bone.quaternion.copy(parentQ.multiply(worldQ)).normalize();
    }
  }
  root.updateMatrixWorld(true);
  effector.getWorldPosition(effectorPos);
  return effectorPos.distanceTo(target);
}

// Use the same production character rig, expedition outfit and retargeted animation
// pipeline as the temple game. This lab remains isolated from temple gameplay.
const assets = new AssetManager(renderer, 2);
const rig = await createCharacterRig(assets, hero);
rig.root.position.set(0, 0, 2.0);
rig.root.rotation.y = Math.PI;
scene.add(rig.root, rig.contactShadow);

// Production weapon asset: Mara's separately generated Blender bow.
let weapon;
let bowDesiredLocalQ = null;
let nockedArrow = null;
let bowMeshes = { stave: null, string: null };
let bowDrawMorphs = [];
let bowState = 'Bow_Idle';
let bowHandError = null;
let bowLeftHandError = null;
let bowRightTarget = null;
let bowRightHandPosition = null;
let bowLeftTarget = null;
let bowLeftHandPosition = null;
if (hero === 'mara') {
  const bowAsset = await assets.loadGLTF('./public/assets/models/weapons/mara_wooden_bow.glb', {
    role: 'mara_wooden_bow',
    license: 'Original VELMORA asset generated with Blender'
  });
  weapon = bowAsset.scene;
  weapon.name = 'Mara_Wooden_Bow';
  const hand = rig.bones.Bip01_L_Hand || rig.bones.Bip01_R_Hand || rig.bones.Bip01_Spine2;
  hand.add(weapon);
  // Match the GLB to the hand's rest orientation and preserve its 1.76 m size.
  rig.root.updateMatrixWorld(true);
  const modelQ=(rig.model||rig.root).getWorldQuaternion(new THREE.Quaternion());
  const handQ=hand.getWorldQuaternion(new THREE.Quaternion());
  bowDesiredLocalQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,.08));
  weapon.quaternion.copy(handQ.invert().multiply(modelQ.clone().multiply(bowDesiredLocalQ)));
  const handScale=hand.getWorldScale(new THREE.Vector3());
  weapon.scale.setScalar(1/Math.max(1e-6,handScale.x));
  const gripOffset=new THREE.Vector3(.015,.005,.045).applyQuaternion(modelQ);
  const gripWorld=hand.getWorldPosition(new THREE.Vector3()).add(gripOffset);
  weapon.position.copy(hand.worldToLocal(gripWorld));
  weapon.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    if (obj.name === 'Bow_Stave') bowMeshes.stave = obj;
    if (obj.name === 'Bow_String') bowMeshes.string = obj;
    const index = obj.morphTargetDictionary?.Draw;
    if (index !== undefined && obj.morphTargetInfluences) {
      bowDrawMorphs.push({ mesh: obj, index });
      obj.morphTargetInfluences[index] = 0;
    }
  });
  if (!bowMeshes.stave || !bowMeshes.string || bowDrawMorphs.length !== 2) {
    throw new Error('Mara bow GLB is missing Bow_Stave/Bow_String Draw morph targets.');
  }
  nockedArrow=new THREE.Group();
  nockedArrow.name='Mara_Nocked_Arrow';
  const arrowWood=new THREE.MeshStandardMaterial({color:0x76502e,roughness:.78});
  const arrowSteel=new THREE.MeshStandardMaterial({color:0xb9a77d,metalness:.62,roughness:.34});
  const arrowFeather=new THREE.MeshStandardMaterial({color:0x873a32,roughness:.8});
  const arrowShaft=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.88,7),arrowWood);
  arrowShaft.position.y=.44;
  nockedArrow.add(arrowShaft);
  const arrowHead=new THREE.Mesh(new THREE.ConeGeometry(.022,.12,7),arrowSteel);
  arrowHead.position.y=.94;
  nockedArrow.add(arrowHead);
  for(let featherIndex=0;featherIndex<3;featherIndex++){
    const feather=new THREE.Mesh(new THREE.BoxGeometry(.012,.14,.004),arrowFeather);
    feather.position.set(Math.cos(featherIndex*Math.PI*2/3)*.014,.09,Math.sin(featherIndex*Math.PI*2/3)*.014);
    feather.rotation.y=featherIndex*Math.PI*2/3;
    nockedArrow.add(feather);
  }
  // The bow's plane is XY and its firing axis is +Z. Rotate the shaft's
  // native +Y axis onto +Z so the nocked arrow points through the bow plane.
  nockedArrow.rotation.x=Math.PI/2;
  nockedArrow.position.set(-.145,.028,0);
  nockedArrow.visible=false;
  weapon.add(nockedArrow);
} else {
  weapon = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(.075,.78,.045), metalMat);
  blade.position.y=.38; weapon.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(.25,.055,.09), metalMat);
  guard.position.y=.025; weapon.add(guard);
  const hand = rig.bones.Bip01_R_Hand || rig.bones.Bip01_L_Hand || rig.bones.Bip01_Spine2;
  hand.add(weapon);
  weapon.position.set(.015,.005,.045);
  weapon.rotation.z=-.2;
}
// Read-only QA handle used by the isolated Playwright combat-lab suite.
window.__velmoraCombatLab = { hero, state, rig, weapon, bowMeshes, nockedArrow, bowAnimationClips: BOW_KEYFRAMES };
const enemy = new THREE.Group(); enemy.position.copy(enemyStart); scene.add(enemy);
const enemyMat = new THREE.MeshStandardMaterial({color:0x70463a,roughness:.9});
const enemyBody = new THREE.Mesh(new THREE.CapsuleGeometry(.48,.85,5,10),enemyMat);
enemyBody.position.y=1.12; enemyBody.castShadow=true; enemy.add(enemyBody);
const enemyHead = new THREE.Mesh(new THREE.SphereGeometry(.28,16,12),new THREE.MeshStandardMaterial({color:0x987052}));
enemyHead.position.y=1.92; enemyHead.castShadow=true; enemy.add(enemyHead);
const eyeMat = new THREE.MeshBasicMaterial({color:0xff7c4c});
for(const x of [-.105,.105]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),eyeMat);eye.position.set(x,1.96,.25);enemy.add(eye);}
const shadow = new THREE.Mesh(new THREE.CircleGeometry(.7,24),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22}));
shadow.rotation.x=-Math.PI/2;shadow.position.y=.015;enemy.add(shadow);

const projectileMeshes = new Map();
let nextEnemyAttack = 1.8;
let previousHealth = state.health;
let previousEnemyHealth = state.enemy.health;
let previousEnemyPhase = state.enemy.attackPhase;
let flashTime = 0;
const message = (text,show=true)=>{$('message').textContent=text;$('message').hidden=!show;};
message(hero==='mara'?'Podrž Mieriť, potom stlač Vystreliť.':'Ťukni Rýchly útok alebo podrž Silný útok.',true);
setTimeout(()=>message('',false),2800);

const input = new CombatTouchInput(document.getElementById('controls'), {
 onLook:(dx,dy)=>{yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch+dy*.004,-.15,.85);},
 onMove:({x,y})=>{moveX=x;moveY=y;},
 onAction:({action,phase})=>{
   if(action==='aim'){
     if(phase==='start')beginAim(state);
     else if(phase==='end'){
       if(!fireArrow(state))message('Nemáš šíp alebo luk ešte nie je pripravený.',true);
       cancelAim(state);
     }else if(phase==='cancel')cancelAim(state);
   }
   if(action==='light'&&phase==='pressed'){if(Math.hypot(playerX-enemy.position.x,playerZ-enemy.position.z)<=2.45)lightAttack(state);else message('Si príliš ďaleko! Priblíž sa joystickom.',true);}
   if(action==='heavy'){if(phase==='start'){if(Math.hypot(playerX-enemy.position.x,playerZ-enemy.position.z)<=2.65)beginHeavyAttack(state);else message('Si príliš ďaleko! Priblíž sa joystickom.',true);}if(phase==='end'){if(Math.hypot(playerX-enemy.position.x,playerZ-enemy.position.z)<=2.65)releaseHeavyAttack(state);else{state.heavyCharging=false;state.heavyCharge=0;message('Silný útok nedosiahol cieľ.',true);}}if(phase==='cancel')state.heavyCharging=false;}
   if(action==='dodge'&&phase==='pressed'&&dodge(state)){
     const len=Math.hypot(moveX,moveY);
     if(len>.15){dodgeX=(moveX*Math.cos(yaw)+moveY*Math.sin(yaw))/len;dodgeZ=(moveX*Math.sin(yaw)+moveY*Math.cos(yaw))/len;}
     else{const ax=playerX-enemy.position.x,az=playerZ-enemy.position.z,al=Math.hypot(ax,az)||1;dodgeX=ax/al;dodgeZ=az/al;}
   }
 }
});
input.setEnabled(true);
window.__velmoraCombatLab.getMovementQA = () => ({
  playerX, playerZ, moveX, moveY, moveSpeed,
  playerDistance: state.playerDistance,
  movePointer: input.movePointer,
  inputEnabled: input.enabled,
  actionPointers: [...input.actionPointers.entries()],
  heavyButtonAction: $('heavy')?.dataset.combatAction || null
});
window.__velmoraCombatLab.getBowQA = () => {
  if(hero!=='mara')return null;
  rig.root.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(weapon);
  return {
    visible:weapon.visible,
    worldPosition:weapon.getWorldPosition(new THREE.Vector3()).toArray(),
    boundsSize:box.getSize(new THREE.Vector3()).toArray(),
    staveColor:(Array.isArray(bowMeshes.stave.material)?bowMeshes.stave.material[0]:bowMeshes.stave.material).color.toArray(),
    nockedArrowAxisLocal:new THREE.Vector3(0,1,0).applyQuaternion(nockedArrow.quaternion).toArray()
  };
};
function updateHud(){
 $('hero-health').style.width=(state.health)+'%';
 $('resource').style.width=((hero==='mara'?state.arrows/12:state.stamina/100)*100)+'%';
 $('enemy-health').style.width=(state.enemy.health/60*100)+'%';
 $('stats').textContent=hero==='mara'
   ? 'MARA · '+state.arrows+' ŠÍPOV · '+Math.round(state.bowDraw/.9*100)+'% NATIAHNUTIE'
   : 'ADAM · '+Math.round(state.stamina)+' STAMINY · '+(state.heavyCharging?'NABÍJANIE':'');
}
function updateCamera(){
 const target=new THREE.Vector3(playerX,1.42,playerZ-.12);
 const cp=Math.cos(pitch);
 const distance=THREE.MathUtils.lerp(8,4.85,aimBlend);
 const shoulder=THREE.MathUtils.lerp(0,.48,aimBlend);
 const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 target.addScaledVector(right,shoulder);
 camera.position.set(target.x+Math.sin(yaw)*cp*distance,target.y+Math.sin(pitch)*distance,target.z+Math.cos(yaw)*cp*distance);
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 camera.lookAt(target.clone().addScaledVector(forward,5));
 const nextFov=THREE.MathUtils.lerp(48,42,aimBlend);
 if(Math.abs(camera.fov-nextFov)>.05){camera.fov=nextFov;camera.updateProjectionMatrix();}
}
let last=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 const moving = Math.hypot(moveX,moveY)>.08 && !state.downed && !state.defeated;
 let dx=0,dz=0;
 if(moving){dx=moveX*Math.cos(yaw)+moveY*Math.sin(yaw);dz=moveX*Math.sin(yaw)+moveY*Math.cos(yaw);const len=Math.hypot(dx,dz)||1;dx/=len;dz/=len;}
 if(state.dodgeTime>0){dx=dodgeX;dz=dodgeZ;moveSpeed=6.1;}
 else moveSpeed=moving?3.15:0;
 if(!state.downed&&!state.defeated){playerX=THREE.MathUtils.clamp(playerX+dx*moveSpeed*dt,-8,8);playerZ=THREE.MathUtils.clamp(playerZ+dz*moveSpeed*dt,-8,7);}
 state.playerDistance=Math.hypot(playerX-enemy.position.x,playerZ-enemy.position.z);
 if(!state.defeated){
   stepCombat(state,dt);
   nextEnemyAttack-=dt;
   if(nextEnemyAttack<=0 && state.enemy.attackPhase==='ready' && state.playerDistance<=3.15){
     startEnemyAttack(state);nextEnemyAttack=2.8;
   }
 }
 if(state.enemy.attackPhase==='windup'&&previousEnemyPhase!=='windup'){message('POZOR! NEPRIATEĽ ÚTOČÍ — UHNI!',true);setTimeout(()=>{if(!state.downed&&!state.defeated)message('',false);},650);}
 previousEnemyPhase=state.enemy.attackPhase;
 if(state.enemy.health<previousEnemyHealth){flashTime=.18;previousEnemyHealth=state.enemy.health;}
 enemy.rotation.y=Math.atan2(playerX-enemy.position.x,playerZ-enemy.position.z);
 enemyBody.rotation.x=state.enemy.attackPhase==='windup'?-.28+Math.sin(now*.025)*.08:Math.sin(now*.0018)*.025;
 enemyBody.scale.y=state.enemy.attackPhase==='windup'?1.08:1;
 if(flashTime>0){flashTime-=dt;enemyBody.material=enemyMat;enemyMat.emissive.setHex(0x7d2418);enemyMat.emissiveIntensity=Math.max(0,flashTime*4);}
 else{enemyMat.emissive.setHex(0x000000);enemyMat.emissiveIntensity=0;}
 if(state.health<previousHealth){previousHealth=state.health;message('Zasiahol ťa útok nepriateľa!',true);setTimeout(()=>message('',false),900);}
 for(const [projectile,record] of projectileMeshes){
   if(!state.projectiles.includes(projectile)){
     scene.remove(record.mesh);
     record.mesh.traverse(obj=>{obj.geometry?.dispose?.();if(obj.material){const mats=Array.isArray(obj.material)?obj.material:[obj.material];mats.forEach(m=>m.dispose?.());}});
     projectileMeshes.delete(projectile);
   } else {
     const progress=THREE.MathUtils.clamp(1-projectile.remaining/.28,0,1);
     record.mesh.position.lerpVectors(record.start,record.target,progress);
     record.mesh.lookAt(record.target);
   }
 }
 for(const projectile of state.projectiles){
   if(!projectileMeshes.has(projectile)){
     const arrow=new THREE.Group();
     const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.72,7),
       new THREE.MeshStandardMaterial({color:0x80613b,roughness:.78}));
     shaft.rotation.x=Math.PI/2;arrow.add(shaft);
     const head=new THREE.Mesh(new THREE.ConeGeometry(.026,.11,7),
       new THREE.MeshStandardMaterial({color:0xb8a17a,metalness:.62,roughness:.34}));
     head.rotation.x=Math.PI/2;head.position.z=.405;arrow.add(head);
     const start=new THREE.Vector3(playerX,1.35,playerZ-.15);
     if(hero==='mara'&&nockedArrow){
       rig.root.updateMatrixWorld(true);
       weapon.updateMatrixWorld(true);
       nockedArrow.getWorldPosition(start);
     }
     // Third-person aiming: first resolve the point under the camera's
     // center ray, then launch the visible arrow from the bow toward that point.
     // This avoids firing parallel to an offset shoulder camera.
     const cameraDirection=camera.getWorldDirection(new THREE.Vector3()).normalize();
     const cameraRay=new THREE.Raycaster(camera.position,cameraDirection,0,40);
     const cameraHits=cameraRay.intersectObjects(enemy.children,true);
     const cameraTarget=cameraHits.length
       ? cameraHits[0].point.clone()
       : camera.position.clone().addScaledVector(cameraDirection,30);
     const launchVector=cameraTarget.clone().sub(start);
     const launchDistance=launchVector.length();
     const launchDirection=launchVector.normalize();
     const projectileRay=new THREE.Raycaster(start,launchDirection,0,launchDistance+.04);
     const projectileHits=projectileRay.intersectObjects(enemy.children,true);
     const impact=projectileHits[0]||null;
     const hit=!!impact;
     const target=hit?impact.point.clone():cameraTarget;
     projectile.hit=hit;
     window.__velmoraCombatLab.lastArrowShot={
       hit,
       cameraTarget:cameraTarget.toArray(),
       start:start.toArray(),
       direction:launchDirection.toArray(),
       target:target.toArray(),
       impactPoint:impact?.point.toArray()||null
     };
     arrow.position.copy(start);scene.add(arrow);
     projectileMeshes.set(projectile,{mesh:arrow,start,target,hit});
   }
 }
 if(state.defeated)message('Nepriateľ porazený! Skús druhú postavu.',true);
 else if(state.health<=0)message('Hrdina padol. Obnov stránku a skús to znova.',true);
 rig.root.position.set(playerX, 0, playerZ);
 if(state.aiming){rig.root.rotation.y=Math.atan2(-Math.sin(yaw),-Math.cos(yaw));}
 else if(moveSpeed>.1)rig.root.rotation.y=Math.atan2(dx,dz);
 else if(state.dodgeTime>0)rig.root.rotation.y=Math.atan2(dodgeX,dodgeZ);
 const aimingPose = hero === 'mara' ? state.aiming : state.heavyCharging;
 rig.update(dt, {
   horizontalSpeed: moveSpeed, verticalSpeed: 0, grounded: true, crouching: false,
   aiming: aimingPose, bowDraw: hero === 'mara' ? state.bowDraw / .9 : 0,
   mode: state.downed ? 'downed' : 'normal', action: state.animationAction, actionTime: state.animationActionTime,
   y: 0, groundY: 0
 });
 if(hero==='mara'){
   let draw=0;
   if(state.animationAction==='release'){
     bowState='Bow_Release';
     const elapsed=THREE.MathUtils.clamp(.33-state.animationActionTime,0,.33);
     draw=state.releaseDraw*sampleBowKeyframes('Bow_Release',elapsed);
   }else if(state.aiming){
     const elapsed=THREE.MathUtils.clamp(state.bowDraw,0,.9);
     bowState=elapsed>=.9?'Bow_Hold':'Bow_Draw';
     draw=sampleBowKeyframes(bowState==='Bow_Hold'?'Bow_Hold':'Bow_Draw',elapsed);
   }else{
     bowState='Bow_Idle';
     draw=sampleBowKeyframes('Bow_Idle',0);
   }
   for(const item of bowDrawMorphs)item.mesh.morphTargetInfluences[item.index]=draw;
   nockedArrow.position.y=.028-.24*draw;
   nockedArrow.visible=state.aiming&&state.arrows>0&&draw>.05&&state.animationAction!=='release';
   const leftHand=rig.bones.Bip01_L_Hand;
   const leftForearm=rig.bones.Bip01_L_Forearm||rig.bones.Bip01_L_LowerArm;
   const leftUpperArm=rig.bones.Bip01_L_UpperArm||rig.bones.Bip01_L_Arm;
   if(aimingPose && leftHand && leftForearm && leftUpperArm){
     const yaw=rig.root.rotation.y;
     const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
     const left=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
     const leftTarget=new THREE.Vector3(playerX,1.34,playerZ)
       .addScaledVector(forward,.48).addScaledVector(left,.24);
     bowLeftTarget=leftTarget.toArray();
     bowLeftHandError=solveBoneChain(rig.root,leftHand,[leftForearm,leftUpperArm],leftTarget,8,.32);
     bowLeftHandPosition=leftHand.getWorldPosition(new THREE.Vector3()).toArray();
   }
   rig.root.updateMatrixWorld(true);
   if(leftHand){
     const modelQ=(rig.model||rig.root).getWorldQuaternion(new THREE.Quaternion());
     const handQ=leftHand.getWorldQuaternion(new THREE.Quaternion());
     weapon.quaternion.copy(handQ.invert().multiply(modelQ.multiply(bowDesiredLocalQ)));
   }
   weapon.updateMatrixWorld(true);
   const rightHand=rig.bones.Bip01_R_Hand;
   const rightForearm=rig.bones.Bip01_R_Forearm||rig.bones.Bip01_R_LowerArm;
   const rightUpperArm=rig.bones.Bip01_R_UpperArm||rig.bones.Bip01_R_Arm;
   if(aimingPose && rightHand && rightForearm && rightUpperArm && draw>.08){
     const target=weapon.localToWorld(new THREE.Vector3(-.145,.028-.24*draw,0));
     bowRightTarget=target.toArray();
     bowHandError=solveBoneChain(rig.root,rightHand,[rightForearm,rightUpperArm],target,8,.32);
     bowRightHandPosition=rightHand.getWorldPosition(new THREE.Vector3()).toArray();
   }else{bowHandError=null;bowRightTarget=null;bowRightHandPosition=null;}
   window.__velmoraCombatLab.bowState=bowState;
   window.__velmoraCombatLab.bowDraw=draw;
   window.__velmoraCombatLab.nockedArrowVisible=nockedArrow.visible;
   window.__velmoraCombatLab.bowHandError=bowHandError;
   window.__velmoraCombatLab.bowLeftHandError=bowLeftHandError;
   window.__velmoraCombatLab.bowLeftTarget=bowLeftTarget;
   window.__velmoraCombatLab.bowLeftHandPosition=bowLeftHandPosition;
   window.__velmoraCombatLab.bowRightTarget=bowRightTarget;
   window.__velmoraCombatLab.bowRightHandPosition=bowRightHandPosition;
 }
 if(state.dodgeTime>0) rig.root.rotation.y += .10;
 if(hero==='mara') weapon.rotation.z = state.aiming ? -.04-(state.bowDraw/.9)*.1 : .08;
 else weapon.rotation.z = state.heavyCharging ? -.48 : -.2;
 aimBlend=THREE.MathUtils.damp(aimBlend,state.aiming?1:0,7,dt);
 window.__velmoraCombatLab.aimCamera={blend:aimBlend,distance:THREE.MathUtils.lerp(8,4.85,aimBlend),fov:camera.fov};
 updateCamera();updateHud();renderer.render(scene,camera);
 requestAnimationFrame(frame);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}
addEventListener('resize',resize);
addEventListener('pagehide',()=>{input.dispose();scene.remove(rig.root,rig.contactShadow);rig.dispose();assets.dispose();renderer.dispose();},{once:true});
requestAnimationFrame(frame);
