import * as THREE from 'three';
import { buildChapterTerrainGrid, sampleChapterHeight } from './terrain.js?v=048';

export function createChapterTerrain(scene,physics,{step=2,material=null}={}){
  const grid=buildChapterTerrainGrid(step);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(grid.positions,3));
  geometry.setIndex(new THREE.BufferAttribute(grid.indices,1));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const ownedMaterial=!material;
  const mesh=new THREE.Mesh(geometry,material||new THREE.MeshStandardMaterial({color:0x66765a,roughness:1}));
  mesh.name='chapter_01_greybox_terrain';
  mesh.receiveShadow=true;
  const bodyId=physics.addTerrainMesh(geometry,'chapter_01_greybox');
  if(!bodyId){geometry.dispose();if(ownedMaterial)mesh.material.dispose();throw Error('Chapter terrain collider creation failed');}
  physics.setHeightSampler(sampleChapterHeight);
  scene.add(mesh);
  return {mesh,bodyId,grid};
}
