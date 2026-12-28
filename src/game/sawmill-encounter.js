import {useKit} from './field-kit.js?v=054';
import {CloseCombat} from './close-combat.js?v=052';
import {MillNavigation} from './mill-navigation.js?v=049';
import {GuardDefense,GUARD_ATTACK} from './guard-defense.js?v=049';
import {GuardAwareness} from './guard-awareness.js';
import {MILL_PATROLS,MILL_DISTRACTION} from '../world/sawmill.js?v=049';
import {sampleChapterHeight} from '../world/terrain.js?v=049';

function inYard(p){return p.x>-71&&p.x<-22&&p.z<-178&&p.z>-217;}
export function createSawmillEncounter(npcs,model,physics,progress={guardHP:[2,2]},save=()=>true,onPulse=()=>{}){
  const navigation=new MillNavigation(model.obstacles);
  const guards=MILL_PATROLS.map((route,i)=>{
    const p=route[0];
    const actor=npcs.spawn('guard_'+i,{...p,y:sampleChapterHeight(p.x,p.z)+.1});
    actor.yaw=Math.atan2(route[1].x-p.x,route[1].z-p.z);
    return {slot:i,actor,route,index:1,mind:new GuardAwareness(),defense:new GuardDefense(),path:[],planTime:0,clock:0,blocked:0,phase:0,visual:model.guards[i]};
  });
  const combat=new CloseCombat();
  let swing=0;
  let noiseTime=0,noisePoint=null,active=false;
  let lure=null;
  function canPlant(pl){
    return !lure&&pl.grounded&&!pl.downed&&inYard(pl.pos)&&guards.some(g=>g.hp>0);
  }
  function plant(pl){
    if(!canPlant(pl)||!useKit(progress,'plant',save))return false;
    lure={x:pl.pos.x,z:pl.pos.z,delay:4};
    return true;
  }
  function pulse(){
    let closest=null,range=20;
    for(const g of guards){
      const q=g.actor.pos,d=Math.hypot(q.x-lure.x,q.z-lure.z);
      if(g.hp&&g.mind.state==='patrol'&&d<=range){closest=g;range=d;}
    }
    if(closest){
      closest.mind.update(.1,{noise:lure});
      closest.planTime=0;
    }
    lure=null;
    onPulse(!!closest);
  }
  function reset(){
    lure=null;
    combat.reset();swing=0;noiseTime=0;noisePoint=null;
    for(const g of guards){
      const p=g.route[0],spawn={...p,y:sampleChapterHeight(p.x,p.z)+.1};
      g.called=false;g.hp=progress.guardHP[g.slot];g.fall=0;
      g.visual.root.visible=g.hp>0;g.visual.root.rotation.x=0;g.visual.signal.visible=true;
      if(!g.hp){npcs.despawn(g.actor);continue;}
      if(!g.actor.body)g.actor=npcs.spawn('guard_'+g.slot,spawn);
      else npcs.reset(g.actor,spawn);
      g.actor.yaw=Math.atan2(g.route[1].x-p.x,g.route[1].z-p.z);g.index=1;g.mind.reset();g.clock=0;g.blocked=0;g.defense.reset();g.path=[];g.planTime=0;
      render(g);
    }
  }
  function clear(a,b,fromY=1.45,toY=1.45){
    const dx=b.x-a.x,dy=b.y+toY-a.y-fromY,dz=b.z-a.z,d=Math.hypot(dx,dy,dz);
    return d<.08||!physics.castRay(a.x,a.y+fromY,a.z,dx,dy,dz,d-.05).hit;
  }
  function render(g){
    const {actor:a,visual:v}=g;
    v.root.position.set(a.pos.x,a.pos.y,a.pos.z);v.root.rotation.y=a.yaw;
    v.signal.material.color.setHex(g.defense.phase==='windup'?0xffa020:g.defense.phase==='stagger'?0x8dd6e0:g.mind.state==='chase'?0xe45846:g.mind.state==='patrol'?0x9cbbb0:0xe6be55);
    v.signal.scale.setScalar(g.defense.phase==='windup'?2:g.hp===1?1.45:1);
    v.root.rotation.x=g.defense.phase==='stagger'?.26:g.defense.phase==='windup'?-.12:0;
    v.arms.forEach(arm=>arm.rotation.x=g.defense.phase==='windup'?-1.35:g.defense.phase==='recovery'?-0.5:0);
    v.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(g.phase+i*Math.PI)*Math.min(.6,a.speed*.3));
  }
  function attackEligible(g,player){
    const p=player.pos,q=g.actor.pos;
    return g.hp>0&&g.mind.state==='chase'&&inYard(p)&&!player.downed&&Math.abs(q.y-p.y)<.8&&Math.hypot(p.x-q.x,p.z-q.z)<1.9&&clear(q,p,1.15,player.crouching?.7:1.15);
  }
  function damage(g,stun){
      progress.guardHP[g.slot]=g.hp-1;
      if(!save()){progress.guardHP[g.slot]=g.hp;return 'unsaved';}
      g.hp--;
      if(!g.hp){
        g.mind.reset();g.defense.reset();g.fall=.48;g.visual.signal.visible=false;
        npcs.despawn(g.actor);
        return 'down';
      }
      g.defense.phase='stagger';g.defense.remaining=stun;
      g.mind.reset();g.planTime=0;
      return true;
  }
  function canStrike(g,pl){
    if(!g.hp||!pl.grounded||pl.downed||!inYard(pl.pos)||g.defense.phase==='windup')return false;
    const q=g.actor.pos,p=pl.pos,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
    if(d>1.8||Math.abs(q.y-p.y)>.65)return false;
    const facing=dx*Math.sin(pl.yaw)+dz*Math.cos(pl.yaw);
    return facing>d*.35&&clear(p,q,pl.crouching?.75:1.15,1.15);
  }
  function controls(dt,ctx,intent,pl,yaw,mode,loc,feedback){
    const valid=mode==='normal'&&pl.grounded&&!pl.downed&&!intent.jumpPressed;
    swing=valid&&!intent.slotBPressed?Math.max(0,swing-dt):0;
    combat.tick(dt,valid&&!intent.slotBPressed,g=>{
      if(!canStrike(g,pl)){feedback('miss');return;}
      const result=damage(g,1.1);
      if(result==='unsaved')return;
      noiseTime=2;noisePoint={x:pl.pos.x,z:pl.pos.z};
      feedback(result==='down'?'down':'hit');
    });
    if(!valid)return;
    const defend=ctx.slotA.target?.id.startsWith('mill_defend_');
    const moving=Math.hypot(intent.moveX,intent.moveY)>.35;
    if(defend&&moving&&!pl.crouching&&!combat.cooldown){
      const label=loc.t('melee.dodge');
      ctx.slotA={kind:'dodge',keyHint:'E',label};
      ctx.activePrompt={id:'dodge',label};
      if(intent.slotAPressed&&!intent.slotBPressed)combat.startDodge(intent,yaw);
    }else if(!ctx.activePrompt&&!combat.dodge){
      const g=guards.filter(g=>canStrike(g,pl)).sort((a,b)=>
        Math.hypot(a.actor.pos.x-pl.pos.x,a.actor.pos.z-pl.pos.z)-Math.hypot(b.actor.pos.x-pl.pos.x,b.actor.pos.z-pl.pos.z))[0];
      if(g){
        const label=loc.t(combat.cooldown?'melee.recover':'melee.strike');
        ctx.slotA={kind:'strike',keyHint:'E',label};
        ctx.slotB={kind:'jump',keyHint:'SPACE',label:loc.t('action.jump')};
        ctx.activePrompt={id:'strike_'+g.slot,label};
        if(intent.slotAPressed&&!intent.slotBPressed&&combat.startStrike(g))swing=.39;
      }
    }
    combat.steer(dt,intent,yaw);
  }
  function tick(dt,player){
    const p=player.pos;
    const near=Math.hypot(p.x+45,p.z+195)<75;
    if(!near){if(active)reset();active=false;return;}
    if(lure&&(lure.delay-=dt)<=1e-8)pulse();
    active=true;noiseTime=Math.max(0,noiseTime-dt);
    for(const g of guards){
      if(!g.hp){
        if(g.fall>0){
          g.fall=Math.max(0,g.fall-dt);
          const t=1-g.fall/.48;
          g.visual.root.rotation.x=-Math.PI*.5*t;
          g.visual.root.position.y=g.actor.pos.y+.25*t;
        }
        continue;
      }
      const a=g.actor,q=a.pos,d=Math.hypot(p.x-q.x,p.z-q.z);
      g.clock+=dt;
      if(g.clock>=.1){
        const elapsed=g.clock;g.clock=0;
        const facing=((p.x-q.x)*Math.sin(a.yaw)+(p.z-q.z)*Math.cos(a.yaw))/Math.max(.001,d);
        const sees=inYard(p)&&!player.downed&&(d<2||facing>.48)&&d<=15&&clear(q,p,1.45,player.crouching?.7:1.45);
        const moveNoise=inYard(p)&&!player.crouching&&player.getHorizontalSpeed()>2.8&&d<7?p:null;
        const heard=noiseTime>0&&Math.hypot(q.x-noisePoint.x,q.z-noisePoint.z)<19?noisePoint:moveNoise;
        g.mind.update(elapsed,{visible:sees,distance:d,crouched:player.crouching,position:p,noise:heard});
        if(!inYard(p)&&g.mind.state==='chase')g.mind.state='search';
      }
      let target=g.route[g.index],speed=1.45;
      if(g.mind.lastKnown&&g.mind.state!=='patrol'&&inYard(g.mind.lastKnown)){
        target=g.mind.lastKnown;speed=g.mind.state==='chase'?2.65:1.65;
      }else if(Math.hypot(target.x-q.x,target.z-q.z)<.3){
        g.index=(g.index+1)%g.route.length;target=g.route[g.index];g.blocked=0;
      }
      const eligible=attackEligible(g,player);
      // A single visible attack prompt at a time; the other guard can approach.
      const canStart=g.defense.phase!=='ready'||!guards.some(other=>other!==g&&other.hp>0&&other.defense.phase==='windup');
      if(g.defense.update(dt,eligible&&canStart))player.damage(GUARD_ATTACK.damage,'sawmill_guard');
      // A shout reveals the last sighting to the partner, who still needs personal sight to chase.
      if(g.mind.state==='chase'&&!g.called){
        g.called=true;
        for(const other of guards){
          if(other===g||!other.hp||other.mind.state==='chase'||Math.hypot(q.x-other.actor.pos.x,q.z-other.actor.pos.z)>19)continue;
          other.mind.state='investigate';other.mind.lastKnown={x:p.x,z:p.z};
          other.mind.searchTime=5;other.planTime=0;
        }
      }else if(g.mind.state==='patrol')g.called=false;
      const moving=g.defense.phase==='ready'&&!(d<1.25&&g.mind.state==='chase');
      if(!moving&&eligible)a.yaw=Math.atan2(p.x-q.x,p.z-q.z);
      g.planTime-=dt;
      if(g.planTime<=0){
        g.path=navigation.route(q,target);
        g.planTime=.4;
      }
      while(g.path.length>1&&Math.hypot(g.path[0].x-q.x,g.path[0].z-q.z)<.22)g.path.shift();
      const waypoint=moving?g.path[0]:null;
      npcs.step(a,dt,waypoint,speed);
      g.blocked=waypoint&&a.speed<.12&&Math.hypot(waypoint.x-q.x,waypoint.z-q.z)>.4?g.blocked+dt:0;
      if(g.blocked>.65){g.planTime=0;g.blocked=0;}
      g.phase+=a.speed*dt*5;
      render(g);
    }
  }
  reset();
  return {guards,navigation,reset,tick,controls,canPlant,plant,get pose(){return swing>0?'strike':combat.dodge?'roll':null;},get delay(){return lure?.delay||0;},
    canDefend(g,player){return player.grounded&&g.defense.canDefend(attackEligible(g,player));},
    defend(g,player){return player.grounded&&g.defense.defend(attackEligible(g,player));},
    arrowImpact(bodyIndex,point){
      if(!inYard(point))return false;
      noiseTime=1.5;noisePoint={x:point.x,z:point.z};
      const g=guards.find(g=>g.hp>0&&g.actor.body.GetInnerBodyID().GetIndexAndSequenceNumber()===bodyIndex);
      if(!g)return false;
      return damage(g,4);
    },
    disturb(){noiseTime=3;noisePoint=MILL_DISTRACTION;},get noisy(){return noiseTime>0;},
    threatened(p){return guards.some(g=>g.hp>0&&g.mind.state==='chase'&&Math.hypot(g.actor.pos.x-p.x,g.actor.pos.z-p.z)<4&&clear(g.actor.pos,p));}};
}
