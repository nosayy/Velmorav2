// Local campaign discoveries are independent of the hero's one-time reward.
export const sites=[
  {id:'camp',name:'Tábor',x:4,z:-125},
  {id:'ruin',name:'Slnečné ruiny',x:-16,z:-138},
  {id:'tower',name:'Strážna veža',x:24,z:-138}
];
export const atSite=p=>sites.find(s=>Math.hypot(s.x-p.x,s.z-p.z)<2.65);
export const rewardKey=hero=>'velmora.hero.'+hero+'.survey.v1';
export const blankSurvey=()=>({camp:false,ruin:false,tower:false,complete:false});
export function restoreSurvey(raw){
  const flags=blankSurvey();
  for(const key of Object.keys(flags))flags[key]=raw?.[key]===true;
  flags.complete=flags.complete&&flags.camp&&flags.ruin&&flags.tower;
  return flags;
}
export function surveyAction(flags,site){
  if(!site)return null;
  if(site.id==='camp'){
    if(flags.ruin&&flags.tower&&!flags.complete)return 'Spojiť';
    return flags.camp?null:'Táboriť';
  }
  return flags[site.id]?null:'Zobrať';
}
export function investigate(flags,site){
  if(!surveyAction(flags,site))return false;
  flags[site.id]=true;
  if(site.id==='camp'&&flags.ruin&&flags.tower)flags.complete=true;
  return true;
}
export function objective(f){
  if(f.complete)return 'Mapa je úplná. Preskúmaj údolie.';
  if(f.ruin&&f.tower)return 'Spoj obe časti mapy pri ohni v tábore';
  if(f.ruin)return 'Druhá časť mapy je pri veži na východe';
  if(f.tower)return 'Druhá časť mapy je v ruinách na západe';
  return f.camp?'Nájdi časti mapy v ruinách a pri veži':'Preskúmaj ruiny, tábor alebo vežu';
}
