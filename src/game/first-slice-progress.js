import {MissionGraph,CHAPTER_ONE_MISSIONS} from './mission-graph.js';
import {FIRST_SLICE_ANCHORS} from '../world/chapter-layout.js';

export class FirstSliceProgress {
  constructor(){this.graph=new MissionGraph(CHAPTER_ONE_MISSIONS);this.waterLevel=1;this.revision=0;}
  interact(id,position,{lineOfSight=false,expectedRevision=this.revision}={}){
    const a=FIRST_SLICE_ANCHORS.find(x=>x.id===id);
    if(!a||!position||![position.x,position.z].every(Number.isFinite)||!lineOfSight||expectedRevision!==this.revision)return false;
    if(Math.hypot(position.x-a.x,position.z-a.z)>2.5)return false;
    if(!this.graph.complete(a.mission,a.solution))return false;
    this.revision++;return true;
  }
  update(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    if(this.graph.completed.has('rescue'))this.waterLevel=Math.max(0,this.waterLevel-Math.min(dt,.1)*.25);
  }
  snapshot(){return {revision:this.revision,missions:this.graph.serialize(),waterLevel:this.waterLevel};}
}
