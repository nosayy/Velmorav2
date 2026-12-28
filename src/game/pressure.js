import {capacity,move} from './mechanisms.js';

export function targetLevels(route){
  if(route==='ladder_anchor')return [4,4,0];
  if(route==='side_latch')return [4,1,3];
  return [8,0,0];
}
export function balanced(v,route){
  return targetLevels(route).every((n,i)=>n===v[i]);
}
// Derive legal saves from the same complete-pour rules used at the controls.
const reachable=new Set(['8,0,0']);
for(const key of reachable){
  const v=key.split(',').map(Number);
  for(let i=0;i<9;i++){
    const next=move('pump',v,i);
    if(next)reachable.add(next.join());
  }
}
export function validLevels(v){
  return Array.isArray(v)&&v.length===3&&capacity.every((cap,i)=>Number.isInteger(v[i])&&v[i]>=0&&v[i]<=cap)&&reachable.has(v.join());
}
