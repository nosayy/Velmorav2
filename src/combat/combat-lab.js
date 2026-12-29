import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
import { AssetManager } from '../render/assets.js';
import { createCharacterRig } from '../player/animation.js?v=menu-mara3';
import { CombatTouchInput } from '../input/combat-touch.js';
import {
  createCombatState, beginAim, cancelAim, fireArrow, lightAttack,
  beginHeavyAttack, releaseHeavyAttack, dodge, startEnemyAttack, stepCombat
} from './combat-state.js';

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
  ? [['aim','Mieriť'],['fire','Vystreliť'],['dodge','Úskok']]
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
let yaw = 0, pitch = .18, radius = 8;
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

// Use the same production character rig, expedition outfit and retargeted animation
// pipeline as the temple game. This lab remains isolated from temple gameplay.
const assets = new AssetManager(renderer, 2);
const rig = await createCharacterRig(assets, hero);
// Read-only QA handle used by the isolated Playwright combat-lab suite.
window.__velmoraCombatLab = { hero, state, rig };
rig.root.position.set(0, 0, 2.0);
rig.root.rotation.y = Math.PI;
scene.add(rig.root, rig.contactShadow);

// Temporary weapon proxies attach to the real hand bones. Replace with the
// authored Blender bow/sword assets when those production assets are ready.
let weapon;
if (hero === 'mara') {
  weapon = new THREE.Group();
  const bowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-.055,-.48,0), new THREE.Vector3(-.19,-.25,0),
    new THREE.Vector3(-.205,0,0), new THREE.Vector3(-.19,.25,0),
    new THREE.Vector3(-.055,.48,0)
  ]);
  const bow = new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 24, .022, 7, false), metalMat);
  weapon.add(bow);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.88,5),
    new THREE.MeshBasicMaterial({color:0xe6d7b6}));
  string.position.x=.02; weapon.add(string);
  const hand = rig.bones.Bip01_L_Hand || rig.bones.Bip01_R_Hand || rig.bones.Bip01_Spine2;
  hand.add(weapon);
  weapon.position.set(.015,.005,.045);
  weapon.rotation.set(0,0,.08);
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
const enemy = new THREE.Group(); enemy.position.set(0,0,-3.3); scene.add(enemy);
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
let flashTime = 0;
const message = (text,show=true)=>{$('message').textContent=text;$('message').hidden=!show;};
message(hero==='mara'?'Podrž Mieriť, potom stlač Vystreliť.':'Ťukni Rýchly útok alebo podrž Silný útok.',true);
setTimeout(()=>message('',false),2800);

const input = new CombatTouchInput(document.getElementById('controls'), {
 onLook:(dx,dy)=>{yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch+dy*.004,-.15,.85);},
 onAction:({action,phase})=>{
   if(action==='aim'){if(phase==='start')beginAim(state);else cancelAim(state);}
   if(action==='fire'&&phase==='pressed')fireArrow(state);
   if(action==='light'&&phase==='pressed')lightAttack(state);
   if(action==='heavy'){if(phase==='start')beginHeavyAttack(state);if(phase==='end')releaseHeavyAttack(state);if(phase==='cancel')state.heavyCharging=false;}
   if(action==='dodge'&&phase==='pressed')dodge(state);
 }
});
input.setEnabled(true);
function updateHud(){
 $('hero-health').style.width=(state.health)+'%';
 $('resource').style.width=((hero==='mara'?state.arrows/12:state.stamina/100)*100)+'%';
 $('enemy-health').style.width=(state.enemy.health/60*100)+'%';
 $('stats').textContent=hero==='mara'
   ? 'MARA · '+state.arrows+' ŠÍPOV · '+Math.round(state.bowDraw/.9*100)+'% NATIAHNUTIE'
   : 'ADAM · '+Math.round(state.stamina)+' STAMINY · '+(state.heavyCharging?'NABÍJANIE':'');
}
function updateCamera(){
 const target=new THREE.Vector3(0,1.05,-.3);
 const cp=Math.cos(pitch);
 camera.position.set(target.x+Math.sin(yaw)*cp*radius,target.y+Math.sin(pitch)*radius,target.z+Math.cos(yaw)*cp*radius);
 camera.lookAt(target);
}
let last=performance.now();
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(!state.defeated){
   stepCombat(state,dt);
   nextEnemyAttack-=dt;
   if(nextEnemyAttack<=0 && state.enemy.attackPhase==='ready'){
     startEnemyAttack(state);nextEnemyAttack=2.8;
   }
 }
 if(state.enemy.health<previousEnemyHealth){flashTime=.18;previousEnemyHealth=state.enemy.health;}
 if(flashTime>0){flashTime-=dt;enemyBody.material=enemyMat;enemyMat.emissive.setHex(0x7d2418);enemyMat.emissiveIntensity=Math.max(0,flashTime*4);}
 else{enemyMat.emissive.setHex(0x000000);enemyMat.emissiveIntensity=0;}
 if(state.health<previousHealth){previousHealth=state.health;message('Zasiahol ťa útok nepriateľa!',true);setTimeout(()=>message('',false),900);}
 for(const [projectile,mesh] of projectileMeshes){
   if(!state.projectiles.includes(projectile)){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();projectileMeshes.delete(projectile);}
   else{mesh.position.z=-1.9+(1-projectile.remaining/.28)*-1.1;}
 }
 for(const projectile of state.projectiles){
   if(!projectileMeshes.has(projectile)){
     const mesh=new THREE.Mesh(new THREE.SphereGeometry(.065,10,8),new THREE.MeshStandardMaterial({color:0xe7d2a0,emissive:0x75512b}));
     mesh.position.set(0,1.35,-1.9);scene.add(mesh);projectileMeshes.set(projectile,mesh);
   }
 }
 if(state.defeated)message('Nepriateľ porazený! Skús druhú postavu.',true);
 else if(state.health<=0)message('Hrdina padol. Obnov stránku a skús to znova.',true);
 rig.root.position.set(0, 0, state.dodgeTime > 0 ? 2.0 + Math.sin(now*.025)*.12 : 2.0);
 rig.root.rotation.y = Math.PI;
 const aimingPose = hero === 'mara' ? state.aiming : state.heavyCharging;
 rig.update(dt, {
   horizontalSpeed: 0, verticalSpeed: 0, grounded: true, crouching: false,
   aiming: aimingPose, bowDraw: hero === 'mara' ? state.bowDraw / .9 : 0,
   mode: state.downed ? 'downed' : 'normal', action: state.animationAction,
   y: 0, groundY: 0
 });
 if(state.dodgeTime>0) rig.root.rotation.y = Math.PI + .12;
 if(hero==='mara') weapon.rotation.z = state.aiming ? -.04-(state.bowDraw/.9)*.1 : .08;
 else weapon.rotation.z = state.heavyCharging ? -.48 : -.2;
 updateCamera();updateHud();renderer.render(scene,camera);
 requestAnimationFrame(frame);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));}
addEventListener('resize',resize);
addEventListener('pagehide',()=>{input.dispose();scene.remove(rig.root,rig.contactShadow);rig.dispose();assets.dispose();renderer.dispose();},{once:true});
requestAnimationFrame(frame);
