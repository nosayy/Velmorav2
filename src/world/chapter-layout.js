// Proposed chapter-one blockout data; not yet connected to the live world.
export const CHAPTER_ONE_LAYOUT = Object.freeze({
  id: 'chapter_01',
  bounds: Object.freeze({minX:-160,maxX:160,minZ:-440,maxZ:40}),
  sectors: Object.freeze([
    ['camp',0,0,55,45],['storm_forest',-35,-65,95,75],
    ['flood_station',35,-125,85,65],['sawmill',-45,-195,100,85],
    ['ridge_quarry',35,-260,100,80],['gorge',0,-325,85,65],
    ['rockfall_shelter',-35,-385,85,65],['underground_intake',10,-420,55,35]
  ].map(([id,x,z,width,depth])=>Object.freeze({id:'ch01_'+id,x,z,width,depth}))),
  links: Object.freeze([
    ['camp','storm_forest'],['storm_forest','flood_station'],
    ['flood_station','sawmill'],['storm_forest','sawmill'],
    ['sawmill','ridge_quarry'],['ridge_quarry','gorge'],
    ['gorge','rockfall_shelter'],['rockfall_shelter','underground_intake']
  ].map(([a,b])=>Object.freeze({id:'ch01_'+a+'__'+b,from:'ch01_'+a,to:'ch01_'+b,
    forwardRequires:a==='sawmill'&&b==='ridge_quarry'?'evacuated':null})))
});
export function reachableSectors(start, flags={}, layout=CHAPTER_ONE_LAYOUT){
  const known=new Set(layout.sectors.map(s=>s.id));
  if(!known.has(start))return new Set();
  const visited=new Set([start]),queue=[start];
  while(queue.length){
    const id=queue.shift();
    for(const link of layout.links){
      const next=link.from===id?(!link.forwardRequires||flags[link.forwardRequires]?link.to:null):link.to===id?link.from:null;
      if(next&&known.has(next)&&!visited.has(next)){visited.add(next);queue.push(next);}
    }
  }
  return visited;
}
