// Only committed moves are persisted. A selected tank or a hint is local UI state.
export const initial = {
  radio: [0,0], pump: [8,0,0], winch: [1,1], door: [0,0,0,0,0,0,0,0,0]
};
export const capacity = [8,5,3];
export const targets = {radio:'signalFound',pump:'pumpBalanced',winch:'bridgeLowered',door:'passageOpen'};
export function restoreMechanisms(saved) {
  const limits = {radio:[9,9],pump:capacity,winch:[6,6],door:Array(9).fill(3)};
  return Object.fromEntries(Object.entries(initial).map(([id,start])=>{
    const v=saved?.[id];
    const valid=Array.isArray(v) && v.length===start.length &&
      v.every((n,i)=>Number.isInteger(n) && n>=(id==='winch'?1:0) && n<=limits[id][i]) &&
      (id!=='pump'||v.reduce((a,b)=>a+b,0)===8);
    return [id,valid?v.slice():start.slice()];
  }));
}
// Clockwise ports N E S W. A pressure path must connect west of cell 0 to east of cell 8.
export const pipes = [5,5,6,12,5,9,3,5,5];
export function ports(v,i) {
  const mask=pipes[i], r=v[i];
  return ((mask<<r)|(mask>>(4-r)))&15;
}
export function flow(v) {
  const wet=new Set();
  if (ports(v,0)&8) wet.add(0);
  for (const i of wet) {
    for (const [bit,delta,opposite] of [[1,-3,4],[2,1,8],[4,3,1],[8,-1,2]]) {
      const j=i+delta;
      if(j<0||j>8||Math.abs(i%3-j%3)>1) continue;
      if((ports(v,i)&bit)&&(ports(v,j)&opposite)) wet.add(j);
    }
  }
  return wet;
}
export function solved(id,v) {
  const [a,b]=v;
  switch(id) {
    case 'radio': return a===4 && b===7;
    case 'pump': return a===4 && b===4;
    case 'winch': return a+b===7 && 3*a===4*b;
    case 'door': return flow(v).has(8) && !!(ports(v,8)&2);
    default: return false;
  }
}
export function move(id,v,action) {
  const out=v.slice();
  if(action==='reset') return initial[id].slice();
  if(!Number.isInteger(action) || action<0) return null;
  if(id==='pump') {
    const from=Math.floor(action/3), to=action%3;
    if(from>2||from===to) return null;
    const amount=Math.min(v[from],capacity[to]-v[to]);
    if(!amount) return null;
    out[from]-=amount;
    out[to]+=amount;
  } else if(id==='door' && action<9) {
    out[action]=(v[action]+1)%4;
  } else if((id==='radio'||id==='winch') && action<4) {
    const i=action>>1, min=id==='winch'?1:0, count=min?6:10;
    out[i]=min+(v[i]-min+(action%2?1:-1)+count)%count;
  } else return null;
  return out;
}
