import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Float32BufferAttribute} from 'three';

// Both sculptures are authored in metres, with positive Z facing the visitor.
export async function relief(world,materials,file,y,z){
  const {scene}=await new GLTFLoader().loadAsync('./public/assets/temple/'+file+'.glb');
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    if(!o.isMesh)return;
    const g=o.geometry.clone().applyMatrix4(o.matrixWorld).translate(0,y,z);
    const p=g.attributes.position,uv=[];
    for(let i=0;i<p.count;i++)uv.push(p.getX(i)*.45,p.getY(i)*.45);
    g.setAttribute('uv',new Float32BufferAttribute(uv,2));
    world.add(g,materials[o.material.name]);
    o.geometry.dispose();o.material.dispose();
  });
}
