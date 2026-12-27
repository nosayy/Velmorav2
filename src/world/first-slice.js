import * as THREE from 'three';
import {FIRST_SLICE_ANCHORS} from './chapter-layout.js';
import {sampleChapterHeight} from './terrain.js';

export function buildFirstSlice(scene,physics){
  const group=new THREE.Group();group.name='ch01_first_slice';scene.add(group);
  const materials=new Map();
  function box(id,x,z,w,h,d,color,offset=0,ledge=false){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:1}));
    const y=sampleChapterHeight(x,z)+offset+h/2;
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),materials.get(color));
    mesh.name=id;mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
    physics.addStaticBox({id,cx:x,cy:y,cz:z,hx:w/2,hy:h/2,hz:d/2,isLedge:ledge});
    return mesh;
  }
  box('camp_radio_table',3,-4,1.8,.85,.8,0x806d50);
  box('camp_supply_crate',-3,-5,1.2,.65,1,0x73684f);
  box('camp_shelter_back',0,5,8,2.5,.3,0x667060);
  box('forest_fallen_trunk',-44,-48,5,.65,1.2,0x68513b,0,true);
  box('forest_rock_step',-52,-73,3,.4,2,0x777a72,0,true);
  box('forest_rock_ledge',-52,-76,3,1.15,3,0x777a72,0,true);
  box('forest_stream_crossing',-12,-85,3,.35,5,0x806d50);
  box('station_back_wall',35,-138,22,3,.5,0x858984);
  box('station_west_wall',24,-134,.5,3,8,0x858984);
  box('station_east_wall',46,-134,.5,3,8,0x858984);
  box('station_platform',35,-134,12,.45,4,0x858984,0,true);
  box('station_latch_pedestal',46,-130,.8,1,.8,0x5c6669);
  // Visible rescue placeholder; not the final animated NPC.
  const technician=new THREE.Group();technician.name='station_technician_placeholder';
  const suit=new THREE.MeshStandardMaterial({color:0xc38d42});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.23,.48,4,8),suit);
  torso.position.y=.48;torso.rotation.z=.35;technician.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),new THREE.MeshStandardMaterial({color:0xbba18a}));
  head.position.set(-.15,.98,0);technician.add(head);
  technician.position.set(35,sampleChapterHeight(35,-134)+.45,-134);group.add(technician);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(19,6),new THREE.MeshStandardMaterial({color:0x416d80,transparent:true,opacity:.65,roughness:.35,depthWrite:false}));
  water.name='station_water_visual';water.rotation.x=-Math.PI/2;water.position.set(35,sampleChapterHeight(35,-130)+.25,-130);group.add(water);
  const initialWaterY=water.position.y;
  const initialTechnician=technician.position.clone();
  function syncProgress(progress){
    const state=progress.snapshot();
    water.position.y=initialWaterY-(1-state.waterLevel)*.8;
    water.visible=state.waterLevel>.01;
    const rescued=Object.hasOwn(state.missions,'rescue');
    technician.position.copy(initialTechnician);
    if(rescued){technician.position.set(35,sampleChapterHeight(35,-125),-125);}
  }
  return {group,technician,water,syncProgress};
}

// Adapter for the existing Smart Controls resolver. Caller supplies authoritative visibility and position.
export function registerFirstSliceInteractions(resolver,progress,{getPlayerPosition,canSee,onProgress=()=>{}}){
  return FIRST_SLICE_ANCHORS.map(anchor=>{
    const pos={x:anchor.x,y:sampleChapterHeight(anchor.x,anchor.z)+.9,z:anchor.z};
    return resolver.register({id:anchor.id,pos,radius:2.5,labelKey:'action.interact',priority:2,
      isAvailable:()=>progress.graph.available().includes(anchor.mission)&&canSee(getPlayerPosition(),pos),
      onInteract:()=>{const player=getPlayerPosition();if(progress.interact(anchor.id,player,{lineOfSight:canSee(player,pos)}))onProgress(progress.snapshot());}
    });
  });
}
