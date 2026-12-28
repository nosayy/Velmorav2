import * as T from 'three';
export function rng(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
export async function surfaces(){
  const loader=new T.TextureLoader();
  async function set(id){
    const [map,normalMap,roughnessMap]=await Promise.all(['diff','nor','rough'].map(async name=>{
      const t=await loader.loadAsync('./public/assets/textures/'+id+'_'+name+'.jpg');
      t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
      if(name==='diff')t.colorSpace=T.SRGBColorSpace;
      return t;
    }));
    return {map,normalMap,roughnessMap};
  }
  const [stone,moss,earth]=await Promise.all(['rock_wall_04','mossy_rock','forest_ground_04'].map(set));
  const mat=(maps,color,options={})=>new T.MeshStandardMaterial({...maps,color,roughness:.91,normalScale:new T.Vector2(.7,.7),...options});
  const rock=mat(moss,0xb3b4a1,{vertexColors:true});
  const carved=mat(stone,0xa7aea6,{vertexColors:true});
  const soil=mat(earth,0x797867,{vertexColors:true});
  // Fine hammer marks and patina interrupt the direction of reflected light on gold.
  const steps=mat(moss,0xbfb8a5,{vertexColors:true,roughness:.8});
  const rand=rng(113),pixels=new Uint8Array(128*128*4);
  for(let i=0;i<128*128;i++){
    const u=i%128/128*Math.PI*2,v=Math.floor(i/128)/128*Math.PI*2;
    const wear=rand()*.32+.29+.12*Math.sin(5*u+Math.sin(7*v))+.11*Math.cos(8*v-3*u);
    pixels.set([234-74*wear,170-62*wear,62+42*wear,255],i*4);
  }
  const metal=new T.DataTexture(pixels,128,128);
  metal.wrapS=metal.wrapT=T.RepeatWrapping;
  metal.magFilter=T.LinearFilter;metal.minFilter=T.LinearMipmapLinearFilter;metal.generateMipmaps=true;metal.needsUpdate=true;
  const bronze=mat({map:metal,bumpMap:metal,roughnessMap:metal,metalnessMap:metal},0xffbd68,
    {metalness:.84,bumpScale:.025,roughness:.83,emissive:0x421700});
  const seal={gold:bronze,moon:mat(stone,0x68dcd6,{emissive:0x50eede,emissiveIntensity:3.4}),obsidian:mat(stone,0x384849),jade:mat(moss,0x4c9586),
    ember:mat(stone,0xffce81,{emissive:0xff9a28,emissiveIntensity:3.5})};
  // Longitudinal ridges break up the bark at the base of each buttress root.
  const barkData=new Uint8Array(128*256*4);
  for(let j=0;j<256;j++)for(let i=0;i<128;i++){
    const u=i*Math.PI/64,v=j*Math.PI/128;
    const rib=Math.sin(11*u+1.6*Math.sin(v+u*2)+Math.cos(v*3+u*4));
    const fine=Math.cos(27*u+Math.sin(7*v)+rib*2);
    const value=52+17*rib+12*fine+rand()*28;
    barkData.set([value*1.22,value*.9,value*.6,255],(j*128+i)*4);
  }
  const grain=new T.DataTexture(barkData,128,256);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;
  grain.generateMipmaps=true;grain.needsUpdate=true;
  const bark=mat({map:grain,bumpMap:grain,roughnessMap:stone.roughnessMap},0x897359,{bumpScale:.14});
  return {rock,carved,soil,seal,steps,bark};
}
