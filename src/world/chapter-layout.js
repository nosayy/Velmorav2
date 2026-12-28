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

 // Greybox planning: continuous corridor centerlines between authored sector centers.
 // These are data only; terrain and collision must be generated and validated separately.
export function buildSectorCorridors(layout=CHAPTER_ONE_LAYOUT){
  const sectors=new Map(layout.sectors.map(s=>[s.id,s]));
  return layout.links.map(link=>{
    const a=sectors.get(link.from),b=sectors.get(link.to);
    if(!a||!b)throw Error('Unknown corridor endpoint: '+link.id);
    return {id:link.id,from:a.id,to:b.id,width:link.forwardRequires?8:6,
      points:[{x:a.x,z:a.z},{x:(a.x+b.x)/2,z:(a.z+b.z)/2},{x:b.x,z:b.z}],
      forwardRequires:link.forwardRequires};
  });
}
export function validateChapterLayout(layout=CHAPTER_ONE_LAYOUT){
  const errors=[],ids=new Set();
  for(const s of layout.sectors){
    if(ids.has(s.id))errors.push('Duplicate sector '+s.id);
    ids.add(s.id);
    if(![s.x,s.z,s.width,s.depth].every(Number.isFinite)||s.width<=0||s.depth<=0)errors.push('Invalid footprint '+s.id);
    const b=layout.bounds;
    if(s.x-s.width/2<b.minX||s.x+s.width/2>b.maxX||s.z-s.depth/2<b.minZ||s.z+s.depth/2>b.maxZ)errors.push('Outside bounds '+s.id);
  }
  for(const l of layout.links)if(!ids.has(l.from)||!ids.has(l.to)||l.from===l.to)errors.push('Invalid link '+l.id);
  return errors;
}

// Authored first-slice route anchors, shared by future world and mission integration.
export const FIRST_SLICE_ANCHORS=Object.freeze([
 ['camp_radio','ch01_camp',3,-4,'distress','radio'],
 ['forest_high_trail','ch01_storm_forest',-52,-76,'forest_route','high_trail',3],
 ['forest_stream','ch01_storm_forest',-12,-85,'forest_route','stream'],
 ['station_ladder','ch01_flood_station',24,-130,'station_access','ladder_anchor'],
 ['station_latch','ch01_flood_station',46,-130,'station_access','side_latch',2.85],
 ['station_assist','ch01_flood_station',35,-134,'assist','technician'],
 ['station_bank','ch01_flood_station',35,-124,'rescue','safe_bank'],
 ['mill_office','ch01_sawmill',-57,-204,'sawmill_evidence','office'],
 ['mill_cache','ch01_sawmill',-68,-192,'sawmill_evidence','exterior_cache'],
 ['ridge_survey','ch01_ridge_quarry',40,-247,'ridge_crossing','ridge',9],
 ['quarry_survey','ch01_ridge_quarry',37,-256.5,'ridge_crossing','rope_descent',.02],
 ['gorge_cross_cart','ch01_gorge',0,-340,'bridge_crossing','cart',.02],
 ['gorge_cross_pulley','ch01_gorge',0,-340,'bridge_crossing','pulley',.02],
 ['rockfall_shelter','ch01_rockfall_shelter',-35,-392,'shelter','default',.02],
 ['intake_evidence','ch01_underground_intake',10,-430,'intake','default',.02],
 ['chapter_exit','ch01_underground_intake',10,-434,'chapter_complete','default',.02]
].map(([id,sector,x,z,mission,solution,height=0])=>Object.freeze({id,sector,x,z,mission,solution,height})));
