import {FirstSliceProgress,atAnchorHeight} from './first-slice-progress.js?v=044';
import {createChapterTerrain} from '../world/terrain-mesh.js';
import {sampleChapterHeight} from '../world/terrain.js';
import {buildFirstSlice,registerFirstSliceInteractions} from '../world/first-slice.js?v=044';
import {FIRST_SLICE_ANCHORS} from '../world/chapter-layout.js?v=044';

export function createSliceSession({scene,physics,traversal,interactions,loc,player,camera,ui,checkpoint,save}){
  createChapterTerrain(scene,physics);
  const model=buildFirstSlice(scene,physics,traversal);
  const progress=new FirstSliceProgress();
  const checkpoints=[
    ['camp',0,0],['high_trail',-52,-81],['stream',-12,-89],['station',35,-125],['platform',35,-133]
  ].map(([id,x,z])=>({id,x,z,y:sampleChapterHeight(x,z)+(id==='platform'?.4:.12),yaw:Math.PI}));
  let escortZ=-134,elapsed=0;
  function refresh(){
    const done=progress.graph.completed;
    const cp=checkpoint();
    cp.activeId=done.has('assist')&&!done.has('rescue')?'platform':
      done.has('station_access')?'station':done.get('forest_route')||'camp';
    cp.visited.add(cp.activeId);
    model.syncProgress(progress,escortZ);
  }
  function guide(){
    const p=player().pos;
    const available=progress.graph.available();
    const targets=FIRST_SLICE_ANCHORS.filter(a=>available.includes(a.mission));
    if(!targets.length)return loc.t('slice.done');
    if(targets[0].mission==='rescue'&&escortZ<-125)return loc.t('slice.escort')+' · '+Math.round(Math.hypot(p.x-35,p.z-escortZ))+' m';
    if(targets.some(a=>a.height>0&&Math.hypot(a.x-p.x,a.z-p.z)<5&&p.y<sampleChapterHeight(a.x,a.z)+a.height-.4)){
      return loc.t('slice.climb');
    }
    return targets.map(a=>{
      const dx=a.x-p.x,dz=a.z-p.z;
      const angle=Math.atan2(dx,-dz)+camera().yaw;
      const arrow='↑↗→↘↓↙←↖'[(Math.round(angle*4/Math.PI)%8+8)%8];
      return loc.t('slice.'+a.id)+' '+arrow+' '+Math.round(Math.hypot(dx,dz))+' m';
    }).join(' / ');
  }
  registerFirstSliceInteractions(interactions,progress,{
    getPlayerPosition:()=>player().pos,
    canSee(p,target,a){
      if(!player().grounded||player().downed||a.mission==='rescue'&&escortZ<-125)return false;
      if(!atAnchorHeight(a,p))return false;
      const dx=target.x-p.x,dy=target.y-p.y-1.42,dz=target.z-p.z;
      const distance=Math.hypot(dx,dy,dz);
      return distance<2.6&&(distance<.05||!physics.castRay(p.x,p.y+1.42,p.z,dx,dy,dz,distance-.04).hit);
    },
    onProgress(){
      refresh();
      ui().updateObjective(guide());
      if(save())ui().showToast(loc.t('hud.checkpoint'));
    }
  });
  model.syncProgress(progress,escortZ);
  return {
    progress,checkpoints,state:{},guide,
    start(saved){
      progress.restore((saved||new FirstSliceProgress()).snapshot());
      escortZ=progress.graph.completed.has('rescue')?-124:-134;
      refresh();
      const cp=checkpoint().getActive();
      player().teleport(cp.x,cp.y,cp.z,cp.yaw);
      camera().snapBehind(player().pos,0);
      ui().updateObjective(guide());
    },
    journal(){document.getElementById('trail').textContent=loc.t('slice.note');},
    fixed(dt){
      const p=player().pos,done=progress.graph.completed;
      const water=progress.waterLevel,previousZ=escortZ;
      progress.update(dt);
      if(done.has('rescue'))escortZ=-124;
      else if(done.has('assist')&&!player().downed&&Math.abs(p.x-35)<3&&p.z>escortZ&&p.z-escortZ<6){
        escortZ=Math.min(-124,p.z,escortZ+dt*1.65);
      }
      if(previousZ!==escortZ||water!==progress.waterLevel)model.syncProgress(progress,escortZ);
      if(water>0&&progress.waterLevel===0)save();
      elapsed+=dt;
      if(elapsed>=.2){elapsed=0;ui().updateObjective(guide());}
    },
    update(dt,time,p){return p.z<-105?'ch01_flood_station':p.z<-20?'ch01_storm_forest':'ch01_camp';}
  };
}
