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
  function finish(parent=scene,shadow=true,handles=null){
    for(const [mat,parts] of batches){
      const geometry=mergeGeometries(parts);
      const mesh=new T.Mesh(geometry,mat);
      mesh.castShadow=shadow;mesh.receiveShadow=true;
      parent.add(mesh);
      const id=physics.addTerrainMesh(geometry,'sanctuary');
      if(!id)throw Error('Missing Jolt temple surface');
      // addTerrainMesh returns a copy. The body itself belongs to the Jolt world.
      if(handles)handles.push(id);else physics.jolt.destroy(id);
      for(const g of parts)g.dispose();
    }
    batches.clear();
  }
  function lift(group){
    const handles=[],J=physics.jolt;
    const offset=new J.RVec3(0,0,0);
    finish(group,false,handles);
    function set(y){
      if(group.position.y===y)return;
      offset.Set(0,y,0);
      for(const id of handles)physics.bodyInterface.SetPosition(id,offset,J.EActivation_DontActivate);
      group.position.y=y;
    }
    function dispose(){
      J.destroy(offset);
      for(const id of handles)J.destroy(id);
    }
    return {set,dispose,get height(){return group.position.y;}};
  }
  return {physics,add,finish,lift};
}
