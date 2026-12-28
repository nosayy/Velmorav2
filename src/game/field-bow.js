import {launchArrow,stepArrow} from './arrow-flight.js?v=053';
import * as THREE from 'three';
import {sampleChapterHeight} from '../world/terrain.js?v=049';

function bowModel(){
  const group=new THREE.Group();
  const limb=new THREE.CatmullRomCurve3([[-.7,0],[-.42,.19],[0,.25],[.42,.19],[.7,0]].map(([x,y])=>new THREE.Vector3(x,y,0)));
  group.add(new THREE.Mesh(new THREE.TubeGeometry(limb,20,.026,6,false),new THREE.MeshStandardMaterial({color:0xc38a46})));
  const string=new THREE.Mesh(new THREE.BoxGeometry(1.4,.009,.009),new THREE.MeshBasicMaterial({color:0xeee4c5}));
  group.add(string);
  return group;
}

export function createFieldBow({scene,physics,player,camera,progress,interactions,loc,ui,save}){
  const rack=bowModel(),held=bowModel();
  const pos={x:-3,y:sampleChapterHeight(-3,-5)+.72,z:-5};
  rack.position.copy(pos);held.visible=false;held.rotation.z=Math.PI/2;
  scene.add(rack,held);
  const y=sampleChapterHeight(-3,-14);
  const target=new THREE.Group();
  target.position.set(-3,y+1,-14);
  scene.add(target);
  const board=physics.addStaticBox({id:'bow_target',cx:-3,cy:y+1,cz:-14,hx:.8,hy:.8,hz:.09});
  const woodMat=new THREE.MeshStandardMaterial({color:0x4b3827,roughness:.92,metalness:.03});
  const strawMat=new THREE.MeshStandardMaterial({color:0x786544,roughness:.98,metalness:0});
  const backing=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.6,.18),strawMat);
  backing.castShadow=true;backing.receiveShadow=true;
  target.add(backing);
  // Outer timber frame rails boxing in the straw target
  const topRail=new THREE.Mesh(new THREE.BoxGeometry(1.74,.1,.22),woodMat);topRail.position.y=.81;
  const botRail=new THREE.Mesh(new THREE.BoxGeometry(1.74,.1,.22),woodMat);botRail.position.y=-.81;
  const leftRail=new THREE.Mesh(new THREE.BoxGeometry(.1,1.72,.22),woodMat);leftRail.position.x=-.82;
  const rightRail=new THREE.Mesh(new THREE.BoxGeometry(.1,1.72,.22),woodMat);rightRail.position.x=.82;
  // Grounded A-frame upright legs + angled rear diagonal support braces anchored below terrain
  for(const sx of [-.78,.78]){
    const leg=new THREE.Mesh(new THREE.BoxGeometry(.1,2.2,.12),woodMat);
    leg.position.set(sx,-.15,0);leg.castShadow=true;
    target.add(leg);
    const brace=new THREE.Mesh(new THREE.BoxGeometry(.09,2.05,.1),woodMat);
    brace.position.set(sx,-.32,-.48);brace.rotation.x=.46;brace.castShadow=true;
    target.add(brace);
  }
  const rearCross=new THREE.Mesh(new THREE.BoxGeometry(1.66,.09,.09),woodMat);
  rearCross.position.set(0,-.22,-.32);
  // Dark wood X-bracing on the rear face so looking back from Camp A never shows a bare beige square
  for(const rz of [.68,-.68]){
    const diag=new THREE.Mesh(new THREE.BoxGeometry(.08,2.05,.04),woodMat);
    diag.position.set(0,0,-.11);diag.rotation.z=rz;
    target.add(diag);
  }
  target.add(topRail,botRail,leftRail,rightRail,rearCross);
  for(const [radius,color] of [[.72,0xdccfae],[.54,0x7d3321],[.36,0xdccfae],[.18,0x7d3321]]){
    const ring=new THREE.Mesh(new THREE.CircleGeometry(radius,32),new THREE.MeshStandardMaterial({color,roughness:.94,metalness:.01}));
    ring.position.z=.1+(.75-radius)*.012;target.add(ring);
  }
  const marker=document.getElementById('bow-reticle');
  const start=new THREE.Vector3(),dir=new THREE.Vector3(),point=new THREE.Vector3();
  const trace=new THREE.Line(new THREE.BufferGeometry().setFromPoints([start,point]),new THREE.LineBasicMaterial({color:0xffdd94}));
  trace.frustumCulled=false;trace.visible=false;scene.add(trace);
  const gauge=document.createElement('span');
  gauge.style.cssText='position:absolute;inset:-9px;border-radius:50%;mask:radial-gradient(transparent 55%,black 58%);pointer-events:none';
  marker.append(gauge);
  let aiming=false,cooldown=0,flight=null,draw=0;
  function cancel(){aiming=false;draw=0;held.visible=false;marker.classList.add('hidden');}
  function reset(){cancel();flight=null;cooldown=0;trace.visible=false;rack.visible=progress.arrows===null;}
  const ready=()=>progress.arrows===null&&player().grounded&&!player().downed&&Math.hypot(player().pos.x+3,player().pos.z+5)<2.2;
  interactions.register({id:'camp_bow',pos,radius:2.4,priority:3,labelKey:'bow.pick',isAvailable:ready,
    onInteract(){
      if(!ready())return;
      progress.arrows=8;
      if(!save()){progress.arrows=null;return;}
      rack.visible=false;ui().showToast(loc.t('bow.help'),6);
    }});
  const canRefill=()=>progress.arrows!==null&&progress.arrows<8&&player().grounded&&!player().downed&&Math.hypot(player().pos.x+3,player().pos.z+5)<2.2;
  interactions.register({id:'camp_arrows',pos,radius:2.4,priority:3,labelKey:'bow.refill',isAvailable:canRefill,
    onInteract(){
      if(!canRefill())return;
      const before=progress.arrows;progress.arrows=8;
      if(!save())progress.arrows=before;
      else ui().showToast(loc.t('bow.full'));
    }});
  function cast(origin,direction,length){
    return physics.castRay(origin.x,origin.y,origin.z,direction.x,direction.y,direction.z,length,true);
  }
  function shoot(pl){
    // Project the camera reticle onto the first Jolt body, then check the line from the archer.
    const cam=camera().camera;
    cam.getWorldDirection(dir);
    const sight=cast(cam.position,dir,40);
    point.copy(cam.position).addScaledVector(dir,sight.distance);
    start.set(pl.pos.x,pl.pos.y+.87,pl.pos.z);
    const length=point.distanceTo(start);
    if(length<.1||point.clone().sub(start).dot(dir)<=0)return;
    dir.subVectors(point,start).normalize();

    progress.arrows--;
    if(!save()){progress.arrows++;return;}
    cooldown=.55+.3*draw;
    flight=launchArrow(start,dir,draw);
    draw=0;
    if(!progress.arrows)cancel();
  }
  function advance(dt,encounter){
    if(!flight)return;
    start.copy(flight.pos);
    const impact=stepArrow(flight,dt,physics);
    point.copy(flight.pos);
    trace.geometry.setFromPoints([start,point]);trace.visible=!impact;
    if(!impact)return;
    flight=null;
    const practice=impact.hit&&impact.bodyIndex===board.bodyId.GetIndexAndSequenceNumber();
    const hit=impact.hit&&!practice&&encounter.arrowImpact(impact.bodyIndex,point);
    if(hit==='unsaved')return;
    ui().showToast(loc.t(practice?'bow.practice':hit==='down'?'bow.down':hit?'bow.hit':progress.arrows?'bow.miss':'bow.empty'),1.4);
    if(!progress.arrows)cancel();
  }
  function controls(dt,ctx,intent,encounter,mode){
    cooldown=Math.max(0,cooldown-dt);
    advance(dt,encounter);
    const pl=player();
    if(!progress.arrows||(!aiming&&Math.hypot(intent.moveX||0,intent.moveY||0)>.15)||!pl.crouching||!pl.crouchIntent||!pl.grounded||pl.downed||mode!=='normal'||ctx.activePrompt||intent.jumpPressed||intent.crouchPressed){
      cancel();return;
    }
    const label=loc.t(aiming?'bow.fire':'bow.aim')+' · '+progress.arrows;
    ctx.activePrompt={id:'bow',label:aiming?label+'  /  F '+loc.t('bow.cancel'):label};
    ctx.slotA={kind:aiming?'bow_fire':'bow_aim',label,keyHint:'E'};
    if(aiming){
      if(!cooldown&&!flight)draw=Math.min(1,draw+dt/.95);
      ctx.slotB={kind:'bow_cancel',label:loc.t('bow.cancel'),keyHint:'F'};
      if(intent.slotBPressed){cancel();return;}
      if(intent.slotAPressed&&cooldown===0&&!flight)shoot(pl);
    }else if(intent.slotAPressed)aiming=true;
    marker.classList.toggle('hidden',!aiming);
    marker.style.opacity=cooldown>0?'.35':'1';
    held.visible=aiming;
    if(aiming){
      const fill=Math.round(draw*100);
      if(gauge.dataset.fill!==String(fill)){
        gauge.dataset.fill=String(fill);
        gauge.style.background='conic-gradient('+(fill===100?'#9df4c8':'#ffd491')+' '+fill+'%,#15191499 0)';
      }
      const yaw=camera().yaw;
      held.position.set(pl.pos.x-.42*Math.sin(yaw)-.22*Math.cos(yaw),pl.pos.y+.88,pl.pos.z-.42*Math.cos(yaw)+.22*Math.sin(yaw));
      held.rotation.set(0,yaw,Math.PI/2,'YXZ');
    }
  }
  return {controls,reset,cancel,get draw(){return draw;},get inFlight(){return !!flight;},get aiming(){return aiming;}};
}
