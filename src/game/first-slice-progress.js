import {move} from './mechanisms.js';
import {balanced,validLevels,targetLevels} from './pressure.js?v=053';
import {MissionGraph,CHAPTER_ONE_MISSIONS} from './mission-graph.js';
import {FIRST_SLICE_ANCHORS,CHAPTER_ONE_LAYOUT} from '../world/chapter-layout.js?v=049';

import {sampleChapterHeight} from '../world/terrain.js?v=049';

export function atAnchorHeight(a,p){
  return !a.height||(Number.isFinite(p.y)&&Math.abs(p.y-sampleChapterHeight(a.x,a.z)-a.height)<=.15);
}

import {validKit} from './field-kit.js?v=054';
export class FirstSliceProgress {
  constructor(){this.kit={spent:0,lures:0};this.levels=[8,0,0];this.guardHP=[2,2];this.arrows=null;this.graph=new MissionGraph(CHAPTER_ONE_MISSIONS);this.waterLevel=1;this.revision=0;this.millApproach=false;this.ropeDescentReady=false;this.bridgeApproach=false;this.bridgeRouteReady=null;this.recorder=false;this.shelterReady=false;this.intakeReady=false;this.discoveredSectors=new Set();}
  discoverSector(id){
    if(!CHAPTER_ONE_LAYOUT.sectors.some(s=>s.id===id)||this.discoveredSectors.has(id))return false;
    this.discoveredSectors.add(id);return true;
  }
  forgetSector(id){return this.discoveredSectors.delete(id);}
  interact(id,position,{lineOfSight=false,expectedRevision=this.revision}={}){
    const a=FIRST_SLICE_ANCHORS.find(x=>x.id===id);
    if(!a||!position||![position.x,position.z].every(Number.isFinite)||!lineOfSight||expectedRevision!==this.revision)return false;
    if(!atAnchorHeight(a,position)||Math.hypot(position.x-a.x,position.z-a.z)>2.5)return false;
    if(a.mission==='bridge_crossing'&&a.solution!==this.bridgeRouteReady)return false;
    if(a.solution==='rope_descent'&&!this.ropeDescentReady)return false;
    if(a.mission==='shelter'&&!this.shelterReady||a.mission==='intake'&&!this.intakeReady)return false;
    if(a.mission==='station_access'&&!balanced(this.levels,a.solution))return false;
    if(a.mission==='assist'&&this.waterLevel>.25)return false;
    if(!this.graph.complete(a.mission,a.solution))return false;
    this.revision++;return true;
  }
  transfer(command){
    if(!this.graph.available().includes('station_access'))return false;
    const next=move('pump',this.levels,command);
    if(!next||!validLevels(next))return false;
    this.levels=next;return true;
  }
  markMillApproach(p){
    if(this.millApproach||!this.graph.completed.has('rescue')||!p||![p.x,p.y,p.z].every(Number.isFinite))return false;
    if(Math.hypot(p.x+43,p.z+174)>2.5||Math.abs(p.y-sampleChapterHeight(p.x,p.z))>.6)return false;
    this.millApproach=true;return true;
  }
  markBridgeApproach(p){
    if(this.bridgeApproach||!this.graph.completed.has('ridge_crossing')||!p||![p.x,p.y,p.z].every(Number.isFinite))return false;
    if(Math.hypot(p.x,p.z+304)>2.5||Math.abs(p.y-sampleChapterHeight(p.x,p.z))>.6)return false;
    this.bridgeApproach=true;return true;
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
    if(snapshot.millApproach!==undefined&&(typeof snapshot.millApproach!=='boolean'||snapshot.millApproach&&!candidate.completed.has('rescue')))return false;
    if(snapshot.bridgeApproach!==undefined&&(typeof snapshot.bridgeApproach!=='boolean'||snapshot.bridgeApproach&&!candidate.completed.has('ridge_crossing')))return false;
    if(snapshot.recorder!==undefined&&(typeof snapshot.recorder!=='boolean'||snapshot.recorder&&!candidate.completed.has('bridge_crossing')))return false;
    const discovered=snapshot.discoveredSectors??[];
    const knownSectors=new Set(CHAPTER_ONE_LAYOUT.sectors.map(s=>s.id));
    if(!Array.isArray(discovered)||new Set(discovered).size!==discovered.length||discovered.some(id=>!knownSectors.has(id)))return false;
    if(snapshot.arrows!==undefined&&(!Number.isInteger(snapshot.arrows)||snapshot.arrows<0||snapshot.arrows>8))return false;
    const kit=snapshot.kit===undefined?{spent:0,lures:0}:snapshot.kit;
    if(!validKit(kit,candidate))return false;
    const hp=snapshot.guardHP===undefined?[2,2]:snapshot.guardHP;
    if(!Array.isArray(hp)||hp.length!==2||![hp[0],hp[1]].every(n=>Number.isInteger(n)&&n>=0&&n<=2))return false;
    const route=candidate.completed.get('station_access');
    const levels=snapshot.levels===undefined?targetLevels(route):snapshot.levels;
    if(!validLevels(levels)||route&&!balanced(levels,route)||!candidate.completed.has('forest_route')&&levels[0]!==8)return false;
    this.levels=levels.slice();
    this.guardHP=hp.slice();
    this.kit={spent:kit.spent,lures:kit.lures};
    this.arrows=snapshot.arrows??null;
    this.recorder=snapshot.recorder===true;this.shelterReady=this.intakeReady=false;
    this.bridgeApproach=snapshot.bridgeApproach===true;this.bridgeRouteReady=null;
    this.millApproach=snapshot.millApproach===true;
    this.ropeDescentReady=false;this.graph=candidate;this.revision=snapshot.revision;this.waterLevel=snapshot.waterLevel;this.discoveredSectors=new Set(discovered);return true;
  }
  snapshot(){return {...(this.discoveredSectors.size?{discoveredSectors:[...this.discoveredSectors]}:{}),...(this.kit.spent?{kit:{...this.kit}}:{}),levels:this.levels.slice(),...(this.guardHP.some(n=>n<2)?{guardHP:this.guardHP.slice()}:{}),...(this.arrows===null?{}:{arrows:this.arrows}),revision:this.revision,missions:this.graph.serialize(),waterLevel:this.waterLevel,...(this.millApproach?{millApproach:true}:{}),...(this.bridgeApproach?{bridgeApproach:true}:{}),...(this.recorder?{recorder:true}:{})};}
}
