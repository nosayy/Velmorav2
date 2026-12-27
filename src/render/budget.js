import * as THREE from 'three';

// Inventory of scene resources only. Driver allocation, MSAA, PMREM internals,
// shadow attachments, backbuffers and shader programs are not measurable here.
export function estimateSceneMemory(scene) {
  const buffers=new Set(), sources=new Set(), materials=new Set();
  let texels=0,bytes=0,largest=0,unknown=0;
  function buffer(a) {
    const view=a?.array;
    if(!view||buffers.has(view.buffer))return;
    buffers.add(view.buffer);
    bytes+=view.buffer.byteLength;
  }
  function texture(t) {
    if(!t?.isTexture||sources.has(t.source))return;
    sources.add(t.source);
    let {width:w,height:h}=t.image||{};
    if(!w||!h||t.isCompressedTexture||t.format!==THREE.RGBAFormat){unknown++;return;}
    const bpp=t.type===THREE.HalfFloatType?8:t.type===THREE.FloatType?16:4;
    largest=Math.max(largest,w,h);
    texels+=w*h*bpp;
    while(t.generateMipmaps&&(w>1||h>1)){
      w=Math.max(w>>1,1);h=Math.max(h>>1,1);
      texels+=w*h*bpp;
    }
  }
  scene.traverse(o=>{
    if(!o.geometry)return;
    buffer(o.geometry.index);
    for(const attr of Object.values(o.geometry.attributes))buffer(attr);
    buffer(o.instanceMatrix);buffer(o.instanceColor);
    for(const mat of [].concat(o.material||[])) {
      if(materials.has(mat))continue;
      materials.add(mat);
      for(const value of Object.values(mat))texture(value);
    }
  });
  texture(scene.background);texture(scene.environment);
  return {uniqueSources:sources.size,unknown,largestDimension:largest,
    estimatedRGBAColorMiB:+(texels/1048576).toFixed(2),meshBuffersMiB:+(bytes/1048576).toFixed(2)};
}

// A fixed shader light count avoids recompiles as entire sectors become hidden.
// All authored fixtures are in world-aligned sector groups.
export function poolFixtures(root,fixtures,count) {
  const pool=Array.from({length:count},()=>new THREE.PointLight(0xffa652,0,14,1.7));
  root.add(...pool);
  for(const entry of fixtures)entry.light.removeFromParent();
  let lastX=Infinity,lastZ=Infinity;
  return (pos,time)=>{
    if((pos.x-lastX)**2+(pos.z-lastZ)**2>0.25) {
      lastX=pos.x;lastZ=pos.z;
      for(const f of fixtures)f.distance=f.light.position.distanceToSquared(pos);
      fixtures.sort((a,b)=>a.distance-b.distance);
    }
    for(let i=0;i<pool.length;i++){
      const target=pool[i], f=fixtures[i];
      target.position.copy(f.light.position);
      target.color.copy(f.light.color);
      target.distance=f.light.distance;target.decay=f.light.decay;
      const fade=THREE.MathUtils.smoothstep(Math.sqrt(f.distance),14,23);
      target.intensity=(1-fade)*(f.base+Math.sin(time*5.2+f.phase)*0.35+Math.cos(time*8.9+f.phase)*0.16);
    }
  };
}
