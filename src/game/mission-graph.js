// Independent mission graph. Legacy QuestSystem remains active until migration.
export class MissionGraph {
  constructor(definitions) {
    this.nodes=new Map();
    for(const d of definitions){
      if(!d.id||this.nodes.has(d.id))throw Error('Invalid or duplicate mission ID');
      this.nodes.set(d.id,{id:d.id,requires:[...(d.requires||[])],solutions:[...(d.solutions||['default'])]});
    }
    const visiting=new Set(),done=new Set();
    const visit=id=>{
      if(visiting.has(id))throw Error('Mission dependency cycle');
      if(done.has(id))return;
      const n=this.nodes.get(id);
      if(!n||!n.solutions.length||new Set(n.solutions).size!==n.solutions.length)throw Error('Invalid mission definition');
      visiting.add(id);n.requires.forEach(visit);visiting.delete(id);done.add(id);
    };
    this.nodes.forEach(n=>visit(n.id));
    this.completed=new Map();
  }
  available(){return [...this.nodes.values()].filter(n=>!this.completed.has(n.id)&&n.requires.every(id=>this.completed.has(id))).map(n=>n.id);}
  complete(id,solution='default'){
    const n=this.nodes.get(id);
    if(!n||!n.solutions.includes(solution)||this.completed.has(id)||!n.requires.every(k=>this.completed.has(k)))return false;
    this.completed.set(id,solution);return true;
  }
  serialize(){return Object.fromEntries([...this.nodes.keys()].filter(id=>this.completed.has(id)).map(id=>[id,this.completed.get(id)]));}
  restore(saved={}){
    this.completed.clear();
    if(!saved||typeof saved!=='object'||Array.isArray(saved))return;
    let changed=true;
    while(changed){changed=false;for(const id of this.available())if(Object.hasOwn(saved,id)&&this.complete(id,saved[id]))changed=true;}
  }
}
export const CHAPTER_ONE_MISSIONS=Object.freeze([
  {id:'distress',solutions:['radio']},
  {id:'forest_route',requires:['distress'],solutions:['high_trail','stream']},
  {id:'station_access',requires:['forest_route'],solutions:['ladder_anchor','side_latch']},
  {id:'assist',requires:['station_access'],solutions:['technician']},
  {id:'rescue',requires:['assist'],solutions:['safe_bank']},
  {id:'sawmill_evidence',requires:['forest_route'],solutions:['office','exterior_cache']},
  {id:'ridge_crossing',requires:['rescue','sawmill_evidence'],solutions:['ridge','rope_descent']},
  {id:'bridge_crossing',requires:['ridge_crossing'],solutions:['cart','pulley']},
  {id:'shelter',requires:['bridge_crossing']},
  {id:'intake',requires:['shelter']},
  {id:'chapter_complete',requires:['intake']}
]);

// Read-only compatibility projection. Never invent alternative route choices from legacy flags.
export function projectLegacyChapterProgress(flags={}) {
  const graph=new MissionGraph(CHAPTER_ONE_MISSIONS);
  if(flags.signalFound===true)graph.complete('distress','radio');
  return {completed:graph.serialize(),available:graph.available(),legacyRescueRecorded:flags.evacuated===true,legacyChapterCompleted:flags.chapter1Complete===true};
}
