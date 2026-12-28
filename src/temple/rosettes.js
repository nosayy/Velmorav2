import * as T from 'three';
import {rng} from './surfaces.js';

// Ribbed leaves and scarlet inner bracts share a single draw and wind uniform.
export function rosettes(parent,low){
  const rand=rng(413);
  const blade=new T.PlaneGeometry(1,1,2,low?3:6);
  const {position,uv}=blade.attributes;
  const colors=[];
  for(let i=0;i<position.count;i++){
    const u=uv.getX(i)-.5,t=uv.getY(i);
    const width=.043+.32*Math.sin(Math.PI*t)**.75;
    position.setXYZ(i,width*u,.89*t-.32*t*t+.06*Math.abs(u),.7*t*t);
    const c=(.26+.73*t)*(u===0?1.32:1);
    colors.push(c,c,c*.84);
  }
  blade.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  blade.computeVertexNormals();
  const data=new Uint8Array(32*128*4);
  for(let i=0;i<32*128;i++){
    const u=i%32-16,v=i>>5;
    const vein=Math.abs(u)<2?42:Math.sin(.7*v-.8*Math.abs(u))*18;
    const c=166+vein+rand()*22;
    data.set([c,c,c,255],i*4);
  }
  const lines=new T.DataTexture(data,32,128);
  lines.magFilter=T.LinearFilter;lines.needsUpdate=true;
  const mat=new T.MeshStandardMaterial({map:lines,bumpMap:lines,bumpScale:.044,roughness:.89,
    roughnessMap:lines,vertexColors:true,side:T.DoubleSide});
  const time={value:0};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time;
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=.048*uv.y*uv.y*sin(windTime*1.6+instanceMatrix[3].x*4.3);
    `);
  };
  const sites=[[3.33,.29,39.7],[-3.85,.19,38.4],[-3.67,.37,35.3],[2.65,.33,34],
    [3.15,.42,31.4],[-3.31,.45,28.52],[2.78,.42,27.3],[-3.41,.4,36.73]];
  const n=low?14:22,mesh=new T.InstancedMesh(blade,mat,n*sites.length);
  const pivot=new T.Object3D();
  sites.forEach(([x,y,z],i)=>{
    pivot.position.set(x,y,z);
    for(let j=0;j<n;j++){
      const red=j>=n*.66;
      const length=(red?.55:1.04)*(.8+rand()*.65);
      pivot.rotation.set((red?-.53:.21)+rand()*.42,j*2.39+z,rand()*.36-.18,'YXZ');
      pivot.scale.set(red?.55:length,length,length);
      pivot.updateMatrix();
      mesh.setMatrixAt(i*n+j,pivot.matrix);
      mesh.setColorAt(i*n+j,new T.Color(red?(j%2?0xff5322:0xec2e12):(j%2?0x87b128:0x478730)));
    }
  });
  parent.add(mesh);
  return t=>{time.value=t;};
}
