import {CONFIG} from '../core/config.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);

// A reusable authored taut line. The capsule follows the swept polyline only
// with positive/negative stick intent. It is not a free-swinging rope solver.
export class RopeTraversal{
  constructor(physics){this.physics=physics;this.reset();}
  reset(){this.route=null;this.points=[];this.lengths=[];this.distance=0;this.total=0;this.entry=null;this.aligning=false;this.blocked=false;}
  supported(p){
    const r=CONFIG.player.radius*.8;
    return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([x,z])=>{
      const hit=this.physics.castRay(p.x+x,p.y+.1,p.z+z,0,-1,0,.32);
      return hit.hit&&Math.abs(hit.y-p.y)<=.18;
    });
  }
  valid(route){
    return route&&typeof route.id==='string'&&Array.isArray(route.points)&&route.points.length>=2&&route.points.every(finite)&&route.points.every((p,i)=>!i||dist(p,route.points[i-1])>.05)&&
      (!route.anchorId||this.physics.staticBoxes.some(b=>b.id===route.anchorId&&b.active));
  }
  canAttach(pos,route,end){
    if(this.route||!this.physics.sweeps||!this.valid(route)||!['top','bottom'].includes(end))return false;
    const points=route.points,point=end==='top'?points[0]:points.at(-1);
    return dist(pos,point)<.72&&Math.abs(pos.y-point.y)<.2&&this.supported(points[0])&&this.supported(points.at(-1))&&
      this.physics.sweeps.clear(pos,point)&&points.every((p,i)=>!i||this.physics.sweeps.clear(points[i-1],p));
  }
  attach(pos,route,end){
    if(!this.canAttach(pos,route,end))return false;
    this.route=route;this.points=route.points.map(p=>({...p}));this.lengths=[0];
    for(let i=1;i<this.points.length;i++)this.lengths.push(this.lengths[i-1]+dist(this.points[i-1],this.points[i]));
    this.total=this.lengths.at(-1);this.entry=end;this.distance=end==='top'?0:this.total;
    this.aligning=true;this.blocked=false;return true;
  }
  get endpoint(){if(!this.route||this.aligning)return null;return this.distance<=1e-5?'top':this.distance>=this.total-1e-5?'bottom':null;}
  canDetach(pos){return !!this.endpoint&&this.supported(pos)&&this.physics.sweeps.clear(pos,{...pos,y:pos.y+.02});}
  detach(pos){
    if(!this.canDetach(pos))return null;
    const result={id:this.route.id,from:this.entry,to:this.endpoint};this.reset();return result;
  }
  step(dt,pos,moveY){
    if(!this.route)return false;
    this.blocked=false;
    const speed=1.6;
    if(!this.valid(this.route)){this.blocked=true;return true;}
    if(this.aligning){
      const p=this.entry==='top'?this.points[0]:this.points.at(-1),d=dist(pos,p);
      const next=d<=speed*dt?p:mix(pos,p,speed*dt/d);
      if(!this.physics.sweeps.clear(pos,next)){this.blocked=true;return true;}
      Object.assign(pos,next);this.aligning=d>speed*dt;return true;
    }
    const direction=Math.abs(moveY||0)<.18?0:-Math.sign(moveY);
    let nextDistance=Math.max(0,Math.min(this.total,this.distance+direction*speed*dt*Math.min(1,Math.abs(moveY||0))));
    // Never cut a corner: end a fixed step on the vertex before traversing the next segment.
    if(direction>0){const edge=this.lengths.find(v=>v>this.distance+1e-6);if(edge!==undefined)nextDistance=Math.min(edge,nextDistance);}
    if(direction<0){const edge=this.lengths.findLast(v=>v<this.distance-1e-6);if(edge!==undefined)nextDistance=Math.max(edge,nextDistance);}
    if(Math.abs(nextDistance-this.distance)<1e-7)return true;
    let i=this.lengths.findIndex(v=>v>=nextDistance-1e-7);i=Math.max(1,i);
    const next=mix(this.points[i-1],this.points[i],(nextDistance-this.lengths[i-1])/(this.lengths[i]-this.lengths[i-1]));
    if(!this.physics.sweeps.clear(pos,next)){this.blocked=true;return true;}
    Object.assign(pos,next);this.distance=nextDistance;return true;
  }
}
