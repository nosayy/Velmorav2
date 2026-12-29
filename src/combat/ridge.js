import * as T from 'three';
import {createCombatState,stepCombat,COMBAT_TUNING as rules,beginAim,cancelAim,fireArrow,bowMorphValue,
  beginHeavyAttack,releaseHeavyAttack,lightAttack,dodge} from './combat-state.js';
import {createCryptboundSentinel,stepCryptboundSentinel,damageCryptboundSentinel,
  SENTINEL_TUNING as tuning} from '../enemies/cryptbound-sentinel.js';
import {ridgeActor,ridgeBow,fieldBlade} from './ridge-actor.js?v=mara-bow-morph-qa-3';
import {ridgeInput} from './ridge-input.js';

const home={x:4,z:-155};
const patrolPoints=[{x:2,z:-155},{x:6,z:-155}];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const $=id=>document.getElementById(id);
export function ridge({scene,assets,physics,player,cam,hero,rig,bow,a,b,onVictory,onDamage,won:previouslyWon=false}){
  const p=player.pos,archer=hero==='mara',controls=ridgeInput(hero,cam,a,b);
  const pos=new T.Vector3(),bladePos=new T.Vector3(),start=new T.Vector3(),target=new T.Vector3();
  const hud=$('ridge-hud'),drawRig=bow?ridgeBow(rig,bow):null;
  let sword;
  let actor,body,loading=false,failed=false,disposed=false,active=false,paused=false;
  let state,enemy,won=previouslyWon,respawnAllowed=!previouslyWon,deadTime=0,dashX=0,dashY=0,pending=0,held=0,stored=0;
  let feedback='',messageTime=0,flight=null,visible=false,returning=false;
  function message(text,time=1){feedback=text;messageTime=time;}
  function newFight(){
    state=createCombatState(hero);state.enemy.health=tuning.maxHealth;
    enemy=createCryptboundSentinel({home,patrolPoints});
    held=stored=pending=0;flight=null;returning=false;
    if(actor)actor.arrow.visible=false;
  }
  function stopCharge(){
    cancelAim(state);state.heavyCharging=false;state.heavyCharge=0;held=0;
  }
  function engage(value){
    if(value===active)return;
    if(value&&!archer&&!sword)sword=fieldBlade(scene,rig);
    if(!value){sword?.show(false);drawRig?.draw(0);}
    active=value;controls.enable(active&&!paused);
    if(!value){stopCharge();pending=stored=0;state.projectiles.length=0;flight=null;actor.arrow.visible=false;}
  }
  function place(x,z){
    const floor=physics.castRay(x,9,z,0,-1,0,14);
    if(!floor.hit)return;
    pos.set(x,floor.y,z);actor.root.position.copy(pos);actor.root.position.y-=.05;
    body.move(x,floor.y,z);
  }
  function reset(){
    engage(false);newFight();messageTime=deadTime=0;
    if(won){
      enemy.health=0;enemy.dead=true;enemy.state='dead';deadTime=2;
      if(actor)actor.root.visible=false;
      return;
    }
    if(actor){place(home.x,home.z);actor.root.rotation.y=0;actor.animate('Idle',0,enemy);}
  }
  reset();
  async function load(){
    loading=true;
    try{
      const asset=await assets.loadGLTF('./public/assets/models/enemies/cryptbound_sentinel.glb',{role:'ridge_sentinel'});
      if(disposed)return;
      actor=ridgeActor(scene,asset);
      body=physics.actorCapsule(.46,2.18);
      reset();
    }catch(error){
      failed=true;actor?.dispose();actor=null;
      console.error('Ridge encounter unavailable',error);
    }
  }
  // Preload the Sentinel while the player explores the valley. Loading only
  // after crossing z=-100 made the encounter miss its approach window on
  // slower mobile devices and after camera/terrain traversal delays.
  load();
  function clear(from,to,height=1.1){
    const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z;
    return !physics.castRay(from.x,from.y+height,from.z,dx,dy,dz,Math.hypot(dx,dy,dz)).hit;
  }
  function facing(){
    const dx=pos.x-p.x,dz=pos.z-p.z;
    return (-Math.sin(cam.yaw)*dx-Math.cos(cam.yaw)*dz)/Math.max(.01,Math.hypot(dx,dz));
  }
  function launch(){
    if(!fireArrow(state))return;
    flight=state.projectiles[0];
    if(actor.arrow.visible)start.copy(actor.arrow.position);else start.set(p.x,p.y+1.35,p.z);
    const assisted=facing()>.86&&Math.abs(cam.pitch)<.66;
    if(assisted)target.set(pos.x,pos.y+1.39,pos.z);
    else target.set(p.x-12*Math.sin(cam.yaw),p.y+1.35-12*Math.sin(cam.pitch),p.z-12*Math.cos(cam.yaw));
    const delta=target.clone().sub(start);
    const obstruction=physics.castRay(start.x,start.y,start.z,delta.x,delta.y,delta.z,delta.length());
    if(obstruction.hit)target.lerpVectors(start,target,obstruction.fraction);
    // Keep the lab flight time at sight range. Close shots travel the same
    // distance per second, so the seal can still be hit after a short dodge.
    flight.duration=flight.remaining=Math.max(1/60,start.distanceTo(target)*rules.arrowTravelSeconds/tuning.sightRange);
    flight.hit=!obstruction.hit&&assisted;
    flight.start=start.clone();
    flight.target=target.clone();
    flight.elapsed=0;
    actor.arrow.visible=true;actor.arrow.position.copy(start);actor.arrow.lookAt(target);
  }
  function commands(input,dt){
    if(!active)return;
    controls.gamepad(input);
    input.slotAPressed=input.slotBPressed=input.jumpPressed=input.crouchPressed=false;
    for(const cmd of controls.queue){
      if(cmd==='cancel'){stopCharge();stored=0;continue;}
      if(cmd==='dodge'||cmd==='slide'){
        if(!player.grounded||!dodge(state)){
          if(cmd==='slide')stopCharge();
          continue;
        }
        pending=0;
        if(state.aiming)stored=state.bowDraw;
        stopCharge();
        const length=Math.hypot(input.moveX,input.moveY);
        if(length>.2){dashX=input.moveX/length;dashY=input.moveY/length;}
        else{
          const x=p.x-pos.x,z=p.z-pos.z,d=Math.hypot(x,z)||1;
          dashX=(x*Math.cos(cam.yaw)-z*Math.sin(cam.yaw))/d;
          dashY=(-x*Math.sin(cam.yaw)-z*Math.cos(cam.yaw))/d;
        }
        continue;
      }
      if(state.dodgeTime>0||pending>0)continue;
      if(cmd==='start'&&state.attackCooldown===0){
        if(archer){
          if(!state.arrows){message('Bez šípov · ustúp za ohne');continue;}
          if(beginAim(state)){state.bowDraw=stored;stored=0;}
        }else held=dt;
      }
      if(cmd==='end'){
        if(archer&&state.aiming){launch();cancelAim(state);}
        if(!archer&&held){
          const heavy=state.heavyCharging;
          const cost=heavy?18+Math.round(12*state.heavyCharge/rules.heavyChargeSeconds):8;
          if(state.stamina<cost)message('Dochádza výdrž');
          else{
            pending=heavy?.21:.12;
            state.animationAction='strike';state.animationActionTime=.55;
          }
          held=0;
          if(!pending)stopCharge();
        }
      }
    }
    controls.queue.length=0;
    if(held&&(held+=dt)>.22&&!state.heavyCharging)beginHeavyAttack(state);
    if(state.dodgeTime>.14){input.moveX=dashX;input.moveY=dashY;input.sprint=true;}
  }
  function resolve(dt,d){
    const open=enemy.state==='attack_recovery';
    if(flight){
      const previous=actor.arrow.position.clone();
      flight.elapsed=Math.min(flight.duration,flight.elapsed+dt);
      const t=flight.elapsed/flight.duration;
      const arc=4.905*flight.duration*flight.duration*t*(1-t);
      actor.arrow.position.lerpVectors(flight.start,flight.target,t);
      actor.arrow.position.y-=arc;
      const segment=actor.arrow.position.clone().sub(previous);
      if(segment.lengthSq()>1e-8){
        const obstruction=physics.castRay(previous.x,previous.y,previous.z,
          segment.x,segment.y,segment.z,segment.length());
        if(obstruction.hit&&obstruction.fraction<.995){
          flight.hit=false;
          flight.remaining=0;
        }
        actor.arrow.lookAt(actor.arrow.position.clone().add(segment));
      }
      if(flight.elapsed>=flight.duration||flight.remaining<=dt){
        flight.hit=flight.hit&&distance(flight.target,pos)<.83&&Math.abs(flight.target.y-pos.y-1.3)<.98;
        if(!flight.hit)message('Vedľa');
        actor.arrow.visible=false;flight=null;
      }
    }
    if(pending>0&&(pending-=dt)<=0){
      if(d<2.08&&visible&&Math.abs(p.y-pos.y)<1.1&&facing()>.18){
        if(state.heavyCharging)releaseHeavyAttack(state);else lightAttack(state);
      }else{message('Úder mimo dosahu');state.attackCooldown=.28;}
      stopCharge();pending=0;
    }
    stepCombat(state,dt);
    const base=enemy.health-state.enemy.health;
    if(base<=0)return;
    const hit=damageCryptboundSentinel(enemy,open?Math.round(base*1.5):base);
    state.enemy.health=enemy.health;
    message((open?'Pečať · ':'Zásah · ')+hit.applied,.72);
    if(hit.killed){
      won=true;deadTime=0;engage(false);
      actor.animate('Death',0,enemy);
      message('Strážca porazený · severný hrebeň je voľný',4);
      onVictory();
    }
  }
  function update(dt){
    messageTime=Math.max(0,messageTime-dt);
    if(won){
      deadTime+=dt;
      if(actor&&deadTime<1.6){
        actor.animate('Death',dt,enemy);
        if(deadTime>1)actor.root.position.y-=dt*3;
        if(deadTime>=1.6)actor.root.visible=false;
      }
      if(respawnAllowed&&deadTime>=4){
        won=false;deadTime=0;newFight();
        if(actor){actor.root.visible=true;place(home.x,home.z);actor.root.rotation.y=0;actor.animate('Idle',0,enemy);}
        message('Strážca sa vrátil · môžeš skúšať znova',3);
      }
      return;
    }
    if(!loading&&p.z< -100)load();
    if(!actor)return;
    if(p.z> -118&&!active&&!actor.root.visible)return;
    actor.root.visible=p.z< -118;
    if(!actor.root.visible){reset();return;}
    const d=distance(pos,p),inRange=p.z< -144&&distance(p,home)<12;
    visible=inRange&&d<12&&clear(pos,p);
    if(!inRange&&active){returning=true;engage(false);message('Ústup · strážca sa vracia',1.8);}
    if(visible&&d<=tuning.sightRange&&!active)engage(true);
    const next=stepCryptboundSentinel(enemy,{distance:d,hasLineOfSight:visible,
      targetPosition:p,atPatrolPoint:distance(pos,patrolPoints[enemy.patrolIndex])<.12,
      atHome:distance(pos,home)<.16},dt);
    let goal=null,speed=1;
    if(next.movement==='move_patrol')goal=patrolPoints[enemy.patrolIndex];
    if(next.movement==='chase_target'||next.movement==='search_last_known'){
      goal=visible?p:enemy.lastKnownTarget;speed=2.15;
    }
    if(next.movement==='return_home'){goal=home;speed=2.2;}
    const face=goal||(next.movement==='face_target'?p:null);
    if(face)actor.root.rotation.y=Math.atan2(face.x-pos.x,face.z-pos.z);
    if(goal){
      const len=distance(pos,goal),step=Math.min(speed*dt,len-(goal===p?1.32:.04));
      if(step>0){
        const x=pos.x+(goal.x-pos.x)*step/len,z=pos.z+(goal.z-pos.z)*step/len;
        if(Math.hypot(x-home.x,z-home.z)<8.6&&Math.hypot(x-p.x,z-p.z)>.84)place(x,z);
      }
    }
    if(returning&&!active&&enemy.state==='patrol'){
      newFight();
    }
    actor.animate(next.animation,dt,enemy);
    if(!active)return;
    resolve(dt,d);
    if(won)return;
    if(next.canDealDamage&&state.invulnerability<=0&&!enemy.dead){
      // Check the animated cleaver against the hero's vertical capsule, not
      // just the AI radius. A sidestep or a ridge between them can spoil a swing.
      actor.blade.getWorldPosition(bladePos);
      const vertical=bladePos.y-T.MathUtils.clamp(bladePos.y,p.y+.32,p.y+1.45);
      if(Math.hypot(bladePos.x-p.x,vertical,bladePos.z-p.z)<.93&&clear(pos,p)){
        player.damage(tuning.damage,'sentinel');onDamage();
      }
    }
    if(state.aiming||state.heavyCharging||state.animationAction==='strike')
      player.yaw=Math.atan2(pos.x-p.x,pos.z-p.z);
  }
  function display(){
    hud.hidden=!active||paused;
    if(!active)return;
    const phase=enemy.state;
    const warning=phase==='attack_windup';
    const charge=archer?state.bowDraw/rules.bowDrawSeconds:state.heavyCharge/rules.heavyChargeSeconds;
    $('ridge-hp').value=enemy.health;
    $('ridge-stamina').value=state.stamina;
    const title='Strážca · '+enemy.health+' / 100'+(archer?'　Šípy '+state.arrows:'')+
      (charge?'　'+Math.round(charge*100)+' %':'');
    if($('ridge-title').textContent!==title)$('ridge-title').textContent=title;
    hud.classList.toggle('danger',warning);
    hud.classList.toggle('open',phase==='attack_recovery');
  }
  return {commands,update,display,reset,
    pause(value){paused=value;controls.enable(!paused&&active);if(value){pending=stored=0;stopCharge();controls.cancel();}display();},
    get active(){return active;},
    get primary(){return archer?(state.aiming?'Vypustiť':'Luk'):(state.heavyCharging?'Silný úder':'Úder');},
    get hint(){
      if(active&&enemy.state==='attack_windup')return 'Náprah · uhni!';
      if(active&&enemy.state==='attack_recovery')return 'Odkrytá pečať · zásah ×1,5';
      if(messageTime>0)return feedback;
      if(active&&state.aiming)return 'Potiahni na Úskok · náťah ostane';
      if(active)return archer?(stored?'Náťah zachovaný · zamier znova':'Podrž luk, mier ťahom a pusť'):'Ťukni na úder · podrž na silný úder';
      if(!won&&p.z< -131&&p.z> -146&&Math.abs(p.x-4)<7)return failed?'Strážca sa nenačítal':'Za ohňami hliadkuje strážca · voliteľné';
      return null;
    },
    pose(){
      if(active&&state.aiming)drawRig?.grip();
      sword?.show(active,state);
    },
    drawBow(){
      if(!active||!drawRig)return;
      if(!flight)actor.arrow.visible=false;
      drawRig.draw(bowMorphValue(state),flight?null:actor.arrow,
        state.aiming||state.animationAction==='release');
    },
    get animation(){return active?{aiming:state.aiming||state.heavyCharging||state.animationAction==='release',
      bowDraw:bowMorphValue(state),action:state.animationAction,actionTime:state.animationActionTime}:{};},
    info:()=>({ready:!!actor,active,won,phase:enemy.state,hp:enemy.health,arrows:state.arrows,
      armed:!!sword&&active||!!actor?.arrow.visible,stamina:state.stamina,draw:state.bowDraw,bowMorph:bowMorphValue(state),stored,heavy:state.heavyCharge,dodge:state.dodgeTime,
      serial:enemy.attackSerial,x:pos.x,z:pos.z,clips:actor?.clips,
      ...(archer&&drawRig?drawRig.info():{})}),
    dispose(){disposed=true;controls.dispose();sword?.dispose();body?.dispose();actor?.dispose();}
  };
}
