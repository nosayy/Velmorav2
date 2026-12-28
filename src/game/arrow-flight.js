import {CONFIG} from '../core/config.js';

export function launchArrow(origin,dir,draw=1){
  const power=Math.min(1,Math.max(0,draw));
  const speed=29+19*power;
  return {pos:{x:origin.x,y:origin.y,z:origin.z},vx:dir.x*speed,vy:dir.y*speed,vz:dir.z*speed,remaining:14+21*power};
}

// Sweep every fixed step, including the last partial segment at maximum range.
export function stepArrow(a,dt,physics){
  const p=a.pos,dx=a.vx*dt,dy=(a.vy+.5*CONFIG.sim.gravity*dt)*dt,dz=a.vz*dt;
  const length=Math.hypot(dx,dy,dz);
  if(!length)return null;
  const range=Math.min(length,a.remaining);
  const hit=physics.castRay(p.x,p.y,p.z,dx,dy,dz,range,true);
  const fraction=hit.distance/length;
  p.x+=dx*fraction;p.y+=dy*fraction;p.z+=dz*fraction;
  a.vy+=CONFIG.sim.gravity*dt;
  a.remaining-=range;
  return hit.hit||a.remaining<=0?hit:null;
}
