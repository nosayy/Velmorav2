import {MissionGraph,CHAPTER_ONE_MISSIONS} from './mission-graph.js';
import {FIRST_SLICE_ANCHORS} from '../world/chapter-layout.js?v=045';

import {sampleChapterHeight} from '../world/terrain.js?v=045';

export function atAnchorHeight(a,p){
  return !a.height||(Number.isFinite(p.y)&&Math.abs(p.y-sampleChapterHeight(a.x,a.z)-a.height)<=.15);
}

export class FirstSliceProgress {
  constructor(){this.graph=new MissionGraph(CHAPTER_ONE_MISSIONS);this.waterLevel=1;this.revision=0;}
  interact(id,position,{lineOfSight=false,expectedRevision=this.revision}={}){
    const a=FIRST_SLICE_ANCHORS.find(x=>x.id===id);
    if(!a||!position||![position.x,position.z].every(Number.isFinite)||!lineOfSight||expectedRevision!==this.revision)return false;
    if(!atAnchorHeight(a,position)||Math.hypot(position.x-a.x,position.z-a.z)>2.5)return false;
    if(a.mission==='assist'&&this.waterLevel>.25)return false;
    if(!this.graph.complete(a.mission,a.solution))return false;
    this.revision++;return true;
  }
  update(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    if(this.graph.completed.has('station_access'))this.waterLevel=Math.max(0,this.waterLevel-Math.min(dt,.1)*.25);
  }
  restore(snapshot){
    if(!snapshot||!snapshot.missions||typeof snapshot.missions!=='object'||Array.isArray(snapshot.missions)||!Number.isSafeInteger(snapshot.revision)||snapshot.revision<0)return false;
    const candidate=new MissionGraph(CHAPTER_ONE_MISSIONS);
    candidate.restore(snapshot.missions);
    const missions=candidate.serialize();
    if(Object.keys(missions).some(id=>!FIRST_SLICE_ANCHORS.some(a=>a.mission===id&&a.solution===missions[id])))return false;
    if(Object.keys(missions).length!==Object.keys(snapshot.missions||{}).length)return false;
    if(snapshot.revision!==Object.keys(missions).length)return false;
    if(!Number.isFinite(snapshot.waterLevel)||snapshot.waterLevel<0||snapshot.waterLevel>1)return false;
    if(!candidate.completed.has('station_access')&&snapshot.waterLevel!==1)return false;
    if(candidate.completed.has('assist')&&snapshot.waterLevel>.25)return false;
    this.graph=candidate;this.revision=snapshot.revision;this.waterLevel=snapshot.waterLevel;return true;
  }
  snapshot(){return {revision:this.revision,missions:this.graph.serialize(),waterLevel:this.waterLevel};}
}
