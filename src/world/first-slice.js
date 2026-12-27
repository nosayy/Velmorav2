import {firAssets} from './firs.js';
import * as THREE from 'three';
import {FIRST_SLICE_ANCHORS} from './chapter-layout.js?v=044';
import {sampleChapterHeight} from './terrain.js';

export function buildFirstSlice(scene,physics,traversal){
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
  box('forest_rock_ledge',-52,-76,3,3,3,0x777a72,0,true);
  // A windfall rests on two rocks. Enter the crouch zone before capsule contact.
  const floor=sampleChapterHeight(-9,-51);
  const log=new THREE.Mesh(new THREE.CylinderGeometry(.42,.48,7.6,12),
    new THREE.MeshStandardMaterial({color:0x604632,roughness:1}));
  log.rotation.z=Math.PI/2;
  log.position.set(-9,floor+1.79,-51);
  group.add(log);
  physics.addStaticBox({id:'ford_windfall',cx:-9,cy:log.position.y,cz:-51,hx:3.8,hy:.47,hz:.43});
  for(const x of [-12.1,-5.9])box('ford_support_'+x,x,-51,1.5,1.42,1.9,0x64675c);
  traversal.registerLowPassage({minX:-13.25,maxX:-4.75,minY:floor-.25,maxY:floor+.3,minZ:-52.3,maxZ:-49.7});
  box('forest_stream_crossing',-12,-85,3,.35,5,0x806d50);
  box('station_back_wall',35,-138,22,3,.5,0x858984);
  box('station_west_wall',24,-134,.5,3,8,0x858984);
  box('station_east_wall',46,-134,.5,3,8,0x858984);
  box('station_platform',35,-134,20,.25,4,0x858984,0,true);
  box('station_service_ledge',46,-129,4,2.85,3.8,0x636e6f,0,true);
  box('station_latch_pedestal',46,-130,.8,1,.8,0x5c6669,2.85);
  // Mark the approach faces without adding a protruding collision lip.
  const stripe=new THREE.MeshBasicMaterial({color:0xffbf5c});
  for(const [x,z,h,d] of [[-52,-76,3,3],[46,-129,2.85,3.8]]){
    const edge=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.12),stripe);
    edge.position.set(x,sampleChapterHeight(x,z)+h-.11,z+d/2+.01);
    group.add(edge);
  }
  // Visible rescue placeholder; not the final animated NPC.
  const technician=new THREE.Group();technician.name='station_technician_placeholder';
  const suit=new THREE.MeshStandardMaterial({color:0xc38d42});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.23,.48,4,8),suit);
  torso.position.y=.48;torso.rotation.z=.35;technician.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.16,12,8),new THREE.MeshStandardMaterial({color:0xbba18a}));
  head.position.set(-.15,.98,0);technician.add(head);
  technician.position.set(35,sampleChapterHeight(35,-134)+.25,-134);group.add(technician);
  const water=new THREE.Mesh(new THREE.PlaneGeometry(19,6),new THREE.MeshStandardMaterial({color:0x416d80,transparent:true,opacity:.65,roughness:.35,depthWrite:false}));
  water.name='station_water_visual';water.rotation.x=-Math.PI/2;water.position.set(35,sampleChapterHeight(35,-130)+.74,-130);group.add(water);
  const gate=box('station_sluice',35,-131,2.4,2.4,.35,0x354549);
  const wings=[-1,1].map(side=>box('station_panel_'+side,35+side*6,-131,9.6,2.4,.35,0x354549));
  const ladder=box('station_ladder_deck',35,-130,2,.22,6,0x976f3a);
  // One walkable collider with the rails and rungs instanced on its surface.
  const metal=new THREE.MeshStandardMaterial({color:0xc9a45a,roughness:.65});
  const rungs=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),metal,16);
  for(let i=0;i<16;i++){
    const rail=i<2;
    const matrix=new THREE.Matrix4().makeScale(rail?.12:1.75,.055,rail?6:.13);
    matrix.setPosition(rail?(i===0?-.92:.92):0,.1375,rail?0:(i-8.5)*.43);
    rungs.setMatrixAt(i,matrix);
  }
  ladder.add(rungs);
  const latch=box('station_latch_handle',46,-130,1.1,.15,.22,0xffac37,3.85);
  latch.material=latch.material.clone();
  box('station_winch',24,-130,.8,1,.8,0xb27b39);
  box('camp_radio_unit',3,-4,.64,.34,.35,0x393e3d,.85);
  box('camp_antenna',3.24,-4,.12,.65,.12,0xdfa145,1.19);
  const paint=new THREE.MeshBasicMaterial({color:0xffbd53});
  function marker(x,z,h=0){
    const pole=new THREE.Mesh(new THREE.BoxGeometry(.14,1.5,.14),paint);
    pole.position.set(x,sampleChapterHeight(x,z)+.75+h,z);group.add(pole);
  }
  for(const a of FIRST_SLICE_ANCHORS)marker(a.x+.85,a.z,a.height);
  // Trail blazes along the two approaches, drawn in one call.
  const paths=[[[0,-7],[-26,-40],[-50,-70],[-52,-79],[16,-112],[35,-124]],
    [[0,-7],[-8,-43],[-12,-85],[16,-112]]];
  const points=[];
  for(const path of paths)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/5);
    for(let j=0;j<n;j++)points.push([x+(u-x)*j/n,z+(v-z)*j/n]);
  }
  // Share the campaign's fir meshes, leaving both marked routes clear.
  const {trunkGeo,trunkMat,foliageGeo,foliageMat}=firAssets();
  const trees=[];
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i];
    if(z>-12||z<-110)continue;
    for(const side of [-1,1]){
      const tx=x+side*(4+3*Math.sin(i*19)**2),tz=z+2*Math.cos(i*13);
      if(points.some(([a,b])=>Math.hypot(tx-a,tz-b)<4))continue;
      if(trees.some(([a,b])=>Math.hypot(tx-a,tz-b)<3))continue;
      trees.push([tx,tz]);
    }
  }
  const trunks=new THREE.InstancedMesh(trunkGeo,trunkMat,trees.length);
  const crowns=new THREE.InstancedMesh(foliageGeo,foliageMat,trees.length);
  trees.forEach(([x,z],i)=>{
    const y=sampleChapterHeight(x,z),scale=.85+.45*Math.sin(i*42)**2;
    const m=new THREE.Matrix4().makeScale(scale,scale,scale).setPosition(x,y-.22,z);
    trunks.setMatrixAt(i,m);crowns.setMatrixAt(i,m);
    physics.addStaticBox({id:'fir_'+i,cx:x,cy:y+1.8,cz:z,hx:.26*scale,hy:2,hz:.26*scale});
  });
  group.add(trunks,crowns);
  const blazes=new THREE.InstancedMesh(new THREE.BoxGeometry(.35,.12,.35),paint,points.length);
  points.forEach(([x,z],i)=>blazes.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,sampleChapterHeight(x,z)+.09,z)));
  group.add(blazes);
  const initialWaterY=water.position.y;
  function syncProgress(progress,escortZ){
    const done=progress.graph.completed;
    water.position.y=initialWaterY-(1-progress.waterLevel)*.8;
    water.visible=progress.waterLevel>.01;
    const closed=!done.has('station_access');
    gate.visible=closed;
    physics.setStaticBoxActive(gate.name,closed);
    ladder.visible=done.get('station_access')==='ladder_anchor';
    physics.setStaticBoxActive(ladder.name,ladder.visible);
    const released=done.get('station_access')==='side_latch';
    for(const panel of wings){
      panel.visible=!released;
      physics.setStaticBoxActive(panel.name,panel.visible);
    }
    latch.material.color.setHex(released?0x73ca94:0xffac37);
    technician.position.z=escortZ;
    technician.position.y=-4+(escortZ<=-132?.25:ladder.visible&&escortZ<=-127?.22:0);
  }
  return {group,technician,water,syncProgress};
}

export function registerFirstSliceInteractions(resolver,progress,{getPlayerPosition,canSee,onProgress}){
  return FIRST_SLICE_ANCHORS.map(anchor=>{
    const pos={x:anchor.x,y:sampleChapterHeight(anchor.x,anchor.z)+anchor.height+1.35,z:anchor.z};
    const available=()=>progress.graph.available().includes(anchor.mission)
      &&(anchor.mission!=='assist'||progress.waterLevel<=.25)
      &&canSee(getPlayerPosition(),pos,anchor);
    return resolver.register({id:anchor.id,pos,radius:2.5,labelKey:'slice.'+anchor.id,priority:2,
      isAvailable:available,
      onInteract:()=>{
        if(available()&&progress.interact(anchor.id,getPlayerPosition(),{lineOfSight:true}))onProgress();
      }
    });
  });
}
