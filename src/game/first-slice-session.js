import {createChapterTerrain} from '../world/terrain-mesh.js';
import {buildFirstSlice,registerFirstSliceInteractions} from '../world/first-slice.js';
import {FirstSliceProgress} from './first-slice-progress.js';
import {sampleChapterHeight} from '../world/terrain.js';

export function createFirstSliceSession({scene,physics,resolver,saveStore,getPlayerPosition,isAuthoritative=()=>true,onProgress=()=>{},resume=false}){
  if(physics.backend!=='jolt')throw Error('First slice requires Jolt');
  const terrain=createChapterTerrain(scene,physics);
  const world=buildFirstSlice(scene,physics);
  const progress=(resume&&saveStore.loadFirstSlice())||new FirstSliceProgress();
  function canSee(player,target){
    if(!player||!target)return false;
    const origin={x:player.x,y:player.y+1.35,z:player.z};
    const dx=target.x-origin.x,dy=target.y-origin.y,dz=target.z-origin.z;
    const distance=Math.hypot(dx,dy,dz);
    if(!Number.isFinite(distance)||distance>3||!isAuthoritative())return false;
    if(distance<.05)return true;
    const ray=physics.castRay(origin.x,origin.y,origin.z,dx,dy,dz,distance);
    return !ray.hit||ray.distance>=distance-.12;
  }
  const registered=registerFirstSliceInteractions(resolver,progress,{getPlayerPosition,canSee,onProgress(snapshot){
    world.syncProgress(progress);
    const saved=isAuthoritative()&&saveStore.saveFirstSlice(progress);
    onProgress(snapshot,{saved});
  }});
  world.syncProgress(progress);
  physics.optimizeBroadPhase();
  return {terrain,world,progress,registered,spawn:{x:0,y:sampleChapterHeight(0,6.2),z:6.2,yaw:Math.PI},
    update(dt){if(isAuthoritative())progress.update(dt);world.syncProgress(progress);},
    save(){return isAuthoritative()&&saveStore.saveFirstSlice(progress);}
  };
}
