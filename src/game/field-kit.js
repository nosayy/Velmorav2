const rewards=['distress','forest_route','rescue','sawmill_evidence'];
export const awardsSupply=id=>rewards.includes(id);
export const earned=graph=>rewards.filter(id=>graph.completed.has(id)).length;
export function validKit(kit,graph){
  return !!kit&&Number.isInteger(kit.spent)&&Number.isInteger(kit.lures)
    &&kit.lures>=0&&kit.lures<=2&&kit.lures<=kit.spent&&kit.spent<=earned(graph);
}
export function available(p,action){
  if(action==='plant')return p.kit.lures>0;
  if(p.kit.spent>=earned(p.graph))return false;
  if(action==='arrows')return p.arrows!==null&&p.arrows<=5;
  return action==='lure'&&p.kit.lures<2;
}
export function useKit(p,action,save){
  if(!available(p,action))return false;
  const {kit,arrows}=p;
  p.kit={...kit};
  if(action==='plant')p.kit.lures--;
  else{
    p.kit.spent++;
    if(action==='lure')p.kit.lures++;
    else p.arrows+=3;
  }
  if(save())return true;
  p.kit=kit;p.arrows=arrows;
  return false;
}
