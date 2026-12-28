import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {rng} from './surfaces.js';
const {sin,cos,PI}=Math;

// Paint fronds including the ribs into a single cutout. The mesh curves in three dimensions.
function frondTexture(){
  const c=document.createElement('canvas');c.width=256;c.height=512;
  const g=c.getContext('2d'),rand=rng(307);
  for(let i=0;i<32;i++)for(const d of [-1,1]){
    const t=i/32,y=480-t*440,dx=d*(26+95*sin((t+.15)*PI*.86))*(1-.64*t),dy=-26-rand()*54;
    const grad=g.createLinearGradient(128,y,128+dx,y+dy);
    grad.addColorStop(0,'#527d48');grad.addColorStop(.57,i%3?'#a1be6a':'#82ad62');grad.addColorStop(1,'#e1dd95');
    g.fillStyle=grad;g.beginPath();g.moveTo(128,y);
    g.quadraticCurveTo(128+dx*.53,y+dy*.82,128+dx,y+dy);
    g.quadraticCurveTo(128+dx*.62,y+dy*.75+21,128,y+7);g.fill();
    g.strokeStyle='#e6dda68a';g.lineWidth=1.3;g.beginPath();g.moveTo(128,y);g.lineTo(128+dx,y+dy);g.stroke();
  }
  g.fillStyle='#adc677';g.beginPath();g.moveTo(124,512);g.lineTo(128,0);g.lineTo(132,512);g.fill();
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  return tex;
}
export function grove(scene,materials,low,plant){
  const rand=rng(983),roots=[],time={value:0};
  const leafMap=frondTexture();
  const foliage=new T.MeshStandardMaterial({map:leafMap,alphaTest:.32,side:T.DoubleSide,roughness:.88,color:0x98b49b,emissive:0x031309,emissiveIntensity:.42,
    roughnessMap:leafMap,bumpMap:leafMap,bumpScale:.012});
  foliage.onBeforeCompile=shader=>{
    shader.uniforms.windTime=time;
    shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.x+=.048*uv.y*uv.y*sin(windTime*1.72+instanceMatrix[3].x*2.7+instanceMatrix[3].z);
      transformed.y+=.028*uv.y*sin(windTime*2.3+instanceMatrix[3].z*2.);
    `);
  };
  const leaf=new T.PlaneGeometry(1,1,1,low?2:4),pos=leaf.attributes.position;
  for(let i=0;i<pos.count;i++){
    const t=pos.getY(i)+.5;
    pos.setXYZ(i,pos.getX(i)*.56,1.35*t-t*t,.86*t);
  }
  leaf.computeVertexNormals();
  const sites=[];
  function cluster(x,y,z,length,count,fall=false){
    for(let i=0;i<count;i++){
      const pivot=new T.Object3D();
      pivot.position.set(x,y,z);pivot.rotation.order='YXZ';
      pivot.rotation.set((fall?1.14:-.55)+rand()*.95,i*2.4+rand(),rand()*.7-.35);
      pivot.scale.setScalar(length*(.42+rand()*.77));pivot.updateMatrix();
      sites.push([pivot.matrix,new T.Color().setHSL(.19+rand()*.11,.32+rand()*.34,.24+rand()*.34)]);
    }
  }
  function vine(points,radius){
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const g=new T.TubeGeometry(curve,points.length===3?(low?3:4):(low?6:9),radius,low?3:4,false);
    roots.push(g);
  }
  if(plant)plant({cluster,vine});
  else {
  for(const s of [-1,1]){
    for(let i=0;i<(low?26:42);i++){
      const z=rand()*17-1,x=s*(5.2+rand()*1.7);
      cluster(x,.28+rand()*.57,z,1.2+rand(),low?3:5);
    }
    for(let i=0;i<(low?12:19);i++){
      const x=s*(2.45+rand()*4),y=8+rand()*5,z=rand()*12-4;
      const len=2+rand()*5,drift=rand()-.5;
      vine([[s*8,y+1,z-.7],[s*6,y+.31,z+.1],[x,y,z]],.115);
      vine([[x,y,z],[x+.25,y-len*.38,z-.25],[x+drift,y-len*.7,z],[x+drift*.7,y-len,z]],.014+rand()*.035);
      cluster(x,y,z,2.4,6,true);
      cluster(x+drift,y-len*.7,z,.63,3,true);
    }
    for(let i=0;i<12;i++){
      const z=i*.96;
      vine([[s*8,9,z],[s*7,4,z-.5],[s*5.2,1.1,z+.8],[s*4.3,.4,z],[s*3.8,-.25,z+.4]],.05+rand()*.08);
      cluster(s*3.9,.26,z,.83,6);
    }
    for(let i=0;i<15;i++){
      const z=6.2-i*.42;
      cluster(s*(2.96+rand()*.38),.51+i*.17,z,.55+rand()*.42,4,true);
    }
    for(let i=0;i<8;i++){
      const x=s*(1.55+i*.57);
      vine([[x,11,-1],[x-.6,9,-.35],[x+.24,7.5,-.35],[x+.41,6.1+rand(),-.23]],.03);
      cluster(x,9.3,-.4,1.8,6,true);
      cluster(x,10.6,-1,2.1,6,true);
      cluster(x+.41,6.6,-.18,.7,3,true);
    }
    for(let i=0;i<14;i++){
      const z=rand()*11;
      const x=s*(5+rand()*2),y=7+rand()*3;
      vine([[s*8.6,y-1,z+.8],[s*7,y+.1,z],[x,y,z]],.13);
      cluster(x,y,z,3.4,7,true);
      cluster(s*(6.4+rand()),3+rand()*4,z,2.2,5,true);
    }
    for(let i=0;i<9;i++)cluster(s*(3.68+rand()*1.6),.12+rand()*.46,9.7+rand()*2,1.9,5);
  }
  // Backlit crown of the trees growing behind the keystone.
  for(let i=0;i<13;i++){
    const x=-5+i*.77,y=10.4+rand()*1.72;
    vine([[x*1.1,8.2,-4],[x-.4,10,-3.3],[x,y,-2.85]],.096);
    cluster(x,y,-2.85,1.9+rand()*.7,low?5:9,true);
  }
  }
  const bark=plant?materials.bark:materials.bark.clone();
  const wood=new T.Mesh(mergeGeometries(roots),bark);wood.receiveShadow=true;scene.add(wood);
  roots.forEach(g=>g.dispose());
  const leaves=new T.InstancedMesh(leaf,foliage,sites.length);
  sites.forEach(([matrix,color],i)=>{leaves.setMatrixAt(i,matrix);leaves.setColorAt(i,color);});
  leaves.receiveShadow=true;scene.add(leaves);
  return t=>{time.value=t;};
}
