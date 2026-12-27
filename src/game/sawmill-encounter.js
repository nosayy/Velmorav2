import {GuardAwareness} from './guard-awareness.js';
import {MILL_PATROLS,MILL_DISTRACTION} from '../world/sawmill.js';
import {sampleChapterHeight} from '../world/terrain.js?v=045';

function inYard(p){return p.x>-71&&p.x<-22&&p.z<-178&&p.z>-217;}
export function createSawmillEncounter(npcs,model,physics){
  const guards=MILL_PATROLS.map((route,i)=>{
    const p=route[0];
    const actor=npcs.spawn('guard_'+i,{...p,y:sampleChapterHeight(p.x,p.z)+.1});
    actor.yaw=Math.atan2(route[1].x-p.x,route[1].z-p.z);
    return {actor,route,index:1,mind:new GuardAwareness(),clock:0,blocked:0,phase:0,visual:model.guards[i]};
  });
  let noiseTime=0,noisePoint=null,active=false;
  function reset(){
    noiseTime=0;noisePoint=null;
    for(const g of guards){
      const p=g.route[0];npcs.reset(g.actor,{...p,y:sampleChapterHeight(p.x,p.z)+.1});
      g.actor.yaw=Math.atan2(g.route[1].x-p.x,g.route[1].z-p.z);g.index=1;g.mind.reset();g.clock=0;g.blocked=0;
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
    v.signal.material.color.setHex(g.mind.state==='chase'?0xe45846:g.mind.state==='patrol'?0x9cbbb0:0xe6be55);
    v.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(g.phase+i*Math.PI)*Math.min(.6,a.speed*.3));
  }
  function tick(dt,player){
    const p=player.pos;
    const near=Math.hypot(p.x+45,p.z+195)<75;
    if(!near){if(active)reset();active=false;return;}
    active=true;noiseTime=Math.max(0,noiseTime-dt);
    for(const g of guards){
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
      if(g.mind.lastKnown&&g.mind.state!=='patrol'&&inYard(g.mind.lastKnown)&&g.blocked<1){
        target=g.mind.lastKnown;speed=g.mind.state==='chase'?2.65:1.65;
      }else if(Math.hypot(target.x-q.x,target.z-q.z)<.3){
        g.index=(g.index+1)%g.route.length;target=g.route[g.index];g.blocked=0;
      }
      // Never move into the player; there is no combat or capture in this preview.
      const moving=!(d<1.25&&g.mind.state==='chase');
      npcs.step(a,dt,moving?target:null,speed);
      g.blocked=moving&&a.speed<.12&&Math.hypot(target.x-q.x,target.z-q.z)>.4?g.blocked+dt:Math.max(0,g.blocked-dt*.3);
      if(g.blocked>1.3){g.mind.reset();g.index=g.route.reduce((best,n,i)=>Math.hypot(n.x-q.x,n.z-q.z)<Math.hypot(g.route[best].x-q.x,g.route[best].z-q.z)?i:best,0);g.blocked=0;}
      g.phase+=a.speed*dt*5;
      render(g);
    }
  }
  reset();
  return {guards,reset,tick,disturb(){noiseTime=3;noisePoint=MILL_DISTRACTION;},get noisy(){return noiseTime>0;},
    threatened(p){return guards.some(g=>g.mind.state==='chase'&&Math.hypot(g.actor.pos.x-p.x,g.actor.pos.z-p.z)<4&&clear(g.actor.pos,p));}};
}
