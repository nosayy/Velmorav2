import * as T from 'three';
import {SENTINEL_TUNING} from '../enemies/cryptbound-sentinel.js';
import {solveBoneChain} from './arm-ik.js';

const clips=['Idle','Patrol','Alert','Chase','Attack','Hit','Death'];
export function ridgeActor(scene,asset){
  const root=asset.scene;
  root.scale.setScalar(1.1);
  const mixer=new T.AnimationMixer(root);
  const actions={};
  for(const name of clips){
    const clip=T.AnimationClip.findByName(asset.animations,name);
    if(!clip?.tracks.length)throw Error('Missing Sentinel animation: '+name);
    const action=mixer.clipAction(clip);
    if(['Attack','Hit','Death'].includes(name)){
      action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;
    }
    actions[name]=action;
  }
  const blade=root.getObjectByName('Rust_cleaver'),heart=root.getObjectByName('Heart_seal');
  if(!blade||!heart)throw Error('Missing Sentinel attachments');
  const glowing=new T.MeshBasicMaterial({color:0x84fffc});
  const normal=heart.material;
  const seal=new T.Mesh(new T.TorusGeometry(.23,.026,6,24),glowing);
  root.add(seal);
  const warning=new T.Mesh(new T.RingGeometry(1.57,1.77,40,1,-Math.PI*.78,Math.PI*.56),
    new T.MeshBasicMaterial({color:0xff7c36,side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));
  warning.rotation.x=-Math.PI/2;root.add(warning);warning.position.y=.14;
  const arrow=new T.Group();
  const shaft=new T.Mesh(new T.CylinderGeometry(.019,.019,.78,6),new T.MeshBasicMaterial({color:0xffdb8b}));
  shaft.rotation.x=Math.PI/2;arrow.add(shaft);
  const tip=new T.Mesh(new T.ConeGeometry(.053,.17,6),new T.MeshStandardMaterial({color:0xc9d2d0,metalness:.62,roughness:.3}));
  tip.rotation.x=Math.PI/2;tip.position.z=.45;arrow.add(tip);
  const fletchMat=new T.MeshStandardMaterial({color:0x9b5938,roughness:.78,side:T.DoubleSide});
  for(let i=0;i<3;i++){
    const feather=new T.Mesh(new T.BoxGeometry(.012,.055,.14),fletchMat);
    feather.position.z=-.31;
    feather.rotation.z=i*Math.PI*2/3;
    arrow.add(feather);
  }
  const nock=new T.Mesh(new T.TorusGeometry(.023,.006,5,12),new T.MeshStandardMaterial({color:0xd9c69a,roughness:.6}));
  nock.position.z=-.405;arrow.add(nock);
  scene.add(root,arrow);arrow.visible=false;
  let previous=null;
  function animate(name,dt,enemy){
    const action=actions[name];
    if(previous!==action){
      previous?.fadeOut(.085);
      action.reset().fadeIn(.085).play();previous=action;
    }
    const winding=enemy.state==='attack_windup';
    warning.visible=winding;
    if(winding)warning.scale.setScalar(.32+.68*(1-enemy.attackTime/SENTINEL_TUNING.attackWindup));
    const exposed=enemy.state==='attack_recovery';
    seal.visible=exposed;heart.material=exposed?glowing:normal;
    mixer.update(dt);
    if(exposed){
      heart.getWorldPosition(seal.position);
      root.worldToLocal(seal.position);seal.position.z+=.08;
    }
  }
  return {root,arrow,blade,animate,clips,
    dispose(){
      mixer.stopAllAction();mixer.uncacheRoot(root);
      root.removeFromParent();arrow.removeFromParent();
      heart.material=normal;
      for(const obj of [root,arrow])obj.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});
    }};
}

// Shared CCD solver also drives the Combat Lab. Keep live hand positions
// tied to the hero's world-space height on uneven ground.
export function ridgeBow(rig,bow){
  const b=rig.bones,left=b.Bip01_L_Hand,right=b.Bip01_R_Hand;
  const chain=side=>[b[side+'Forearm']||b[side+'LowerArm'],b[side+'UpperArm']||b[side+'Arm']];
  const l=chain('Bip01_L_'),r=chain('Bip01_R_');
  const gripTarget=new T.Vector3(),stringTarget=new T.Vector3(),handPosition=new T.Vector3();
  const forward=new T.Vector3(),bowWorldQ=new T.Quaternion();
  const drawMeshes=[];
  bow.traverse(mesh=>{
    const i=mesh.morphTargetDictionary?.Draw;
    if(i!==undefined)drawMeshes.push({mesh,i});
  });
  function updateTargets(value){
    bow.updateMatrixWorld(true);
    bow.localToWorld(gripTarget.set(0,0,0));
    bow.localToWorld(stringTarget.set(-.145,0,.028-.24*value));
    bow.getWorldQuaternion(bowWorldQ);
    forward.set(0,0,1).applyQuaternion(bowWorldQ).normalize();
  }
  function grip(){
    updateTargets(0);
    if(left&&l.every(Boolean))solveBoneChain(rig.root,left,l,gripTarget,7,.34);
  }
  function draw(value,arrow,aiming=false){
    value=T.MathUtils.clamp(value,0,1);
    for(const {mesh,i} of drawMeshes)mesh.morphTargetInfluences[i]=value;
    if(!aiming&&value<=.001)return;
    updateTargets(value);
    // Both hands solve against the actual bow in world space, not a guessed
    // shoulder-relative point. This keeps the grip stable while Mara turns.
    if(left&&l.every(Boolean))solveBoneChain(rig.root,left,l,gripTarget,7,.34);
    if(right&&r.every(Boolean))solveBoneChain(rig.root,right,r,stringTarget,7,.34);
    if(!arrow)return;
    if(!aiming||value<=.015){arrow.visible=false;return;}
    arrow.visible=true;
    arrow.position.copy(stringTarget).addScaledVector(forward,.13);
    arrow.quaternion.copy(bowWorldQ);
  }
  function errors(){
    rig.root.updateMatrixWorld(true);
    updateTargets(0);
    const leftError=left?(left.getWorldPosition(handPosition).distanceTo(gripTarget)):null;
    updateTargets(1);
    const rightError=right?(right.getWorldPosition(handPosition).distanceTo(stringTarget)):null;
    return {leftGripError:leftError,rightStringError:rightError};
  }
  return {grip,draw,info:()=>({...errors(),drawMeshCount:drawMeshes.length})};
}

// A short field blade. Follow the animated hand in world units so the
// imported rig's centimetre scale doesn't shrink the weapon.
export function fieldBlade(scene,rig){
  const hand=rig.bones.Bip01_R_Hand;
  const steel=new T.MeshStandardMaterial({color:0xbacaca,metalness:.45,roughness:.36});
  const brass=new T.MeshStandardMaterial({color:0xc6893d,metalness:.55});
  const grip=new T.MeshStandardMaterial({color:0x492c21});
  const group=new T.Group();
  function part(geometry,material,y){
    const piece=new T.Mesh(geometry,material);
    piece.position.y=y;group.add(piece);
  }
  part(new T.CylinderGeometry(.036,.039,.28,8),grip,0);
  part(new T.BoxGeometry(.24,.046,.069),brass,.135);
  part(new T.CylinderGeometry(.052,.073,.68,4),steel,.49);
  part(new T.ConeGeometry(.052,.18,4),steel,.92);
  scene.add(group);group.visible=false;
  return {
    show(active,state){
      group.visible=active&&!!hand;
      if(!group.visible)return;
      hand.getWorldPosition(group.position);
      const swing=state.animationAction==='strike'?Math.sin(Math.PI*state.animationActionTime/.55):0;
      group.rotation.set(state.heavyCharging?-.28:1.04+swing*.68,rig.root.rotation.y,.35-swing*.82,'YXZ');
    },
    dispose(){
      group.removeFromParent();group.children.forEach(o=>o.geometry.dispose());
      steel.dispose();brass.dispose();grip.dispose();
    }
  };
}
