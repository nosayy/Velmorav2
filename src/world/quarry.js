import * as THREE from 'three';
import {sampleChapterHeight} from './terrain.js?v=048';
export const QUARRY_ROPE=Object.freeze({
  id:'quarry_rope',anchorId:'quarry_massif',
  points:Object.freeze([{x:34,y:15.10,z:-253.1},{x:34,y:15.10,z:-255.85},{x:34,y:6.10,z:-255.85}].map(Object.freeze))
});
export function buildQuarry(scene,physics){
  const group=new THREE.Group();group.name='ch01_ridge_quarry';scene.add(group);
  const materials=new Map();
  function box(id,x,y,z,w,h,d,color,ledge=false,solid=true){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.92}));
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),materials.get(color));
    mesh.name=id;mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
    if(solid)physics.addStaticBox({id,cx:x,cy:y,cz:z,hx:w/2,hy:h/2,hz:d/2,isLedge:ledge});
    return mesh;
  }
  // Flat quarry floor is generated in the same height mesh. Three ascending cuts
  // on the north side and a separate eastern descent face.
  box('quarry_step1',34,7.5,-237,9,3,4,0x78766c,true);
  box('quarry_step2',34,9,-240,9,6,2,0x706f65,true);
  box('quarry_massif',34,10.5,-248,20,9,14,0x666a62,true);
  // Overlap seams intentionally avoided: massif begins z=-241, edge at -255.
  // Rope is on the south face; the exterior endpoint is 0.85 m clear of the cliff face.
  box('quarry_east_step2',46,9,-249,4,6,6,0x77786d,true);
  box('quarry_east_step1',50,7.5,-249,4,3,6,0x858477,true);
  const stripe=new THREE.MeshBasicMaterial({color:0xe8b45d});
  for(const [z,y] of [[-235,8.89],[-239,11.89],[-241,14.89]]){
    const mark=new THREE.Mesh(new THREE.PlaneGeometry(7.5,.13),stripe);
    mark.position.set(34,y,z+.016);group.add(mark);
  }
  const ropeMaterial=new THREE.MeshStandardMaterial({color:0xcaae67,roughness:.75});
  function line(a,b,r,mat){
    const start=new THREE.Vector3(a.x,a.y,a.z),end=new THREE.Vector3(b.x,b.y,b.z);
    const direction=end.clone().sub(start),mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,direction.length(),8),mat);
    mesh.position.copy(start.clone().add(end).multiplyScalar(.5));mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.normalize());group.add(mesh);
  }
  // Bright anchor ring / rope guide, both nonblocking development visuals.
  const metal=new THREE.MeshStandardMaterial({color:0x9b9e9c,metalness:.65,roughness:.45});
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.065,8,16),metal);
  ring.position.set(34,15.95,-253.1);group.add(ring);
  const [a,b,c]=QUARRY_ROPE.points;
  line({x:a.x,y:a.y+.85,z:a.z},{x:b.x,y:b.y+.85,z:b.z},.045,ropeMaterial);
  line({x:b.x,y:b.y+.85,z:b.z},{x:c.x,y:c.y+.18,z:c.z},.045,ropeMaterial);
  // Survey slabs and geological layers, placed outside the traversal corridor.
  box('ridge_survey',40,15.42,-249,1.3,.75,.9,0x776451,false,true);
  box('quarry_survey',37,6.48,-258,1.25,.9,.9,0x776451,false,true);
  for(let i=0;i<6;i++)box('quarry_stratum_'+i,29,6.7+i*1.35,-255.02,6,.16,.12,i%2?0xa89875:0x887d61,false,false);
  for(const [x,z] of [[5,-224],[16,-229],[25,-232],[34,-233],[54,-251],[42,-260]]){
    box('quarry_marker_'+x+'_'+z,x,sampleChapterHeight(x,z)+.45,z,.17,.9,.17,0xd3a650,false,false);
  }
  return group;
}
