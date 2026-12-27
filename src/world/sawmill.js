import * as THREE from 'three';
import {sampleChapterHeight as height} from './terrain.js?v=046';

export const MILL_ENTRY={x:-43,z:-174};
export const MILL_CACHE={x:-68,z:-192};
export const MILL_OFFICE={x:-57,z:-204};
export const MILL_DISTRACTION={x:-33,z:-188};
export const MILL_PATROLS=[
  [[-41,-184],[-29,-184],[-29,-205],[-43,-205]],
  [[-49,-194],[-49,-211],[-64,-211],[-64,-199]]
].map(route=>route.map(([x,z])=>({x,z})));

export function buildSawmill(scene,physics){
  const group=new THREE.Group();group.name='ch01_sawmill';scene.add(group);
  const materials=new Map(),obstacles=[];
  function box(id,x,z,w,h,d,color,offset=0,solid=true){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.92}));
    const y=height(x,z)+offset+h/2;
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),materials.get(color));
    mesh.name='mill_'+id;mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
    if(solid){physics.addStaticBox({id:mesh.name,cx:x,cy:y,cz:z,hx:w/2,hy:h/2,hz:d/2});if(offset<1.8)obstacles.push({x,z,w,d});}
    return mesh;
  }
  // Walkable office, entrance on south, windowed front and separate open-sided mill.
  box('office_back',-57,-208,10,3.8,.4,0x776b59);
  box('office_left',-62,-204,.4,3.8,8,0x776b59);
  box('office_right',-52,-204,.4,3.8,8,0x776b59);
  for(const x of [-60.5,-53.5])box('office_front_'+x,x,-200,3,3.8,.4,0x776b59);
  box('office_lintel',-57,-200,4,.9,.4,0x776b59,2.9);
  box('office_roof',-57,-204,10.8,.25,8.8,0x464c4c,3.8);
  box('office_desk',-57,-206,2.6,.9,.85,0x6e5137);
  box('ledger',-57,-206,.44,.08,.54,0xc0ad87,.9,false);
  for(const x of [-40,-23])for(const z of [-193,-207])box('post_'+x+'_'+z,x,z,.5,4.2,.5,0x6b5b4b);
  box('shed_roof',-31.5,-200,18,.28,15,0x525b5b,4.2);
  box('saw_table',-33,-199,5,1.1,2.2,0x616969);
  box('generator',-33,-188,1.6,1.2,1.1,0x9a7848);
  for(const [x,z] of [[-44,-194],[-38,-210],[-58,-186],[-67,-202]]){
    box('stack_'+x+'_'+z,x,z,4,1.45,2,0x735539);
    for(let i=0;i<5;i++)box('strip_'+x+'_'+i+'_'+z,x,z-0.8+i*.4,4.14,.12,.17,0x9b7850,1.45,false);
  }
  box('cache',MILL_CACHE.x,MILL_CACHE.z,1.2,.7,.8,0x7d8266);
  // A western treeline allows a wider exterior bypass around the yard.
  for(let i=0;i<11;i++){
    const z=-177-i*3.8,x=-73+Math.sin(i*1.7)*1.8;
    box('tree_trunk_'+i,x,z,.45,6,.45,0x584638);
    const tree=new THREE.Mesh(new THREE.ConeGeometry(2.4,6,9),new THREE.MeshStandardMaterial({color:0x394b36}));
    tree.position.set(x,height(x,z)+5,z);group.add(tree);
  }
  // Mark the approach from station and forest with visible stake markers.
  const path=[[22,-142],[-6,-158],[-28,-166],[-43,-174],[-43,-181]];
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],n=Math.ceil(Math.hypot(u-x,v-z)/8);
    for(let j=0;j<n;j++)box('trail_'+i+'_'+j,x+(u-x)*j/n,z+(v-z)*j/n,.16,1.1,.16,0xd3a650,0,false);
  }
  function guardVisual(id){
    const root=new THREE.Group();root.name=id+'_temporary';
    const bodyMat=new THREE.MeshStandardMaterial({color:0x574b3e});
    const helmet=new THREE.MeshStandardMaterial({color:0x525c54});
    const chest=new THREE.Mesh(new THREE.CapsuleGeometry(.25,.42,4,8),bodyMat);
    chest.position.y=1.05;root.add(chest);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),helmet);head.position.y=1.58;root.add(head);
    const legs=[-.13,.13].map(x=>{
      const leg=new THREE.Mesh(new THREE.BoxGeometry(.18,.65,.2),bodyMat);
      leg.position.set(x,.35,0);root.add(leg);return leg;
    });
    const arms=[-.34,.34].map(x=>{const arm=new THREE.Mesh(new THREE.BoxGeometry(.17,.55,.18),bodyMat);arm.position.set(x,1.02,0);root.add(arm);return arm;});
    const signal=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0x9cbbb0}));
    signal.position.y=1.93;root.add(signal);group.add(root);
    return {root,legs,arms,signal};
  }
  return {group,obstacles,guards:MILL_PATROLS.map((_,i)=>guardVisual('mill_guard_'+i))};
}
