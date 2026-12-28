import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {PhysicsWorld} from '../physics/world.js';
export async function createWorld(scene){
  const physics=new PhysicsWorld();
  await physics.init();
  const batches=new Map();
  function add(geometry,material){
    if(!material.vertexColors)geometry.deleteAttribute("color");
    if(!batches.has(material))batches.set(material,[]);
    batches.get(material).push(geometry);
  }
  function finish(parent=scene,shadow=true){
    for(const [mat,parts] of batches){
      const geometry=mergeGeometries(parts);
      const mesh=new T.Mesh(geometry,mat);
      mesh.castShadow=shadow;mesh.receiveShadow=true;
      parent.add(mesh);
      const id=physics.addTerrainMesh(geometry,'sanctuary');
      if(!id)throw Error('Missing Jolt temple surface');
      // addTerrainMesh returns a copy. The body itself belongs to the Jolt world.
      physics.jolt.destroy(id);
      for(const g of parts)g.dispose();
    }
    batches.clear();
  }
  return {physics,add,finish};
}
