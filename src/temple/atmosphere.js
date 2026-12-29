import * as T from 'three';
import {subterraneanLight} from './crypt.js';
import {fire as gas} from './flame.js';
import {rng} from './surfaces.js';
export function atmosphere(scene,renderer,low,room){
  const rand=rng(522);
  scene.background=new T.Color(0xd0dfcc);
  scene.fog=new T.FogExp2(0x4f9899,.031);
  const sky=new T.HemisphereLight(0x95ddeb,0x2d4641,1.44);
  const sun=new T.DirectionalLight(0xffdeaa,3.38);
  sun.position.set(7,14,5);sun.target.position.set(0,2,1);
  sun.castShadow=true;sun.shadow.mapSize.setScalar(low?512:1024);
  Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-11,top:11,near:.5,far:36});
  sun.shadow.normalBias=.036;sun.shadow.bias=-.00035;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  scene.add(sky,sun,sun.target);
  const glow=document.createElement('canvas');glow.width=glow.height=128;
  const g=glow.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);
  for(const [x,a] of [[0,1],[.08,.82],[.28,.32],[.55,.085],[1,0]])grad.addColorStop(x,'rgba(255,255,255,'+a+')');
  g.fillStyle=grad;g.fillRect(0,0,128,128);
  const map=new T.CanvasTexture(glow);
  function halo(x,y,z,size,color,opacity){
    const sprite=new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
    sprite.position.set(x,y,z);sprite.scale.setScalar(size);scene.add(sprite);
    return sprite;
  }
  const seal=halo(0,5.37,-.98,3.8,0xff963c,.74);
  const shaftGeometry=new T.PlaneGeometry(1,1);
  let shaft;
  for(let i=0;i<9;i++){
    shaft=new T.Mesh(shaftGeometry,new T.ShaderMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
      vertexShader:`varying vec2 v;void main(){v=uv;vec3 p=position;p.x*=1.6-uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`varying vec2 v;void main(){float a=pow(max(0.,sin(v.x*3.14159)),1.6)*smoothstep(0.,.68,v.y)*(1.-smoothstep(.85,1.,v.y));gl_FragColor=vec4(1.,.84,.49,.115*a);}`
    }));
    shaft.position.set(-4+i*.92,6,1+rand()*4);shaft.scale.set(.32+rand()*1.9,17,1);shaft.rotation.z=-.49;scene.add(shaft);
  }
  for(let i=0;i<8;i++){
    const ray=shaft.clone();
    ray.position.set(-5.3+i*1.06,6.6,29+rand()*5);ray.scale.x=.54+rand()*1.74;
    ray.rotation.z=-.42;scene.add(ray);
  }
  const glimmer=halo(-3.9,8.35,31,5.2,0xffd998,.41);
  const flames=[];
  for(const sign of [-1,1]){
    const x=sign*2.58,y=1.53,z=4.23;
    const lamp=new T.PointLight(0xff7922,18,6,1.6);
    lamp.position.set(x,y+.28,z);scene.add(lamp);
    halo(x,y+.26,z,2.75,0xff6722,.94);
    const fire=halo(x,y+.27,z,.5,0xffd686,1);
    flames.push({lamp,fire,update:gas(scene,x,y,z,.72,.92,x)});
  }
  const dust=new T.BufferGeometry(),pts=[];
  for(let i=0;i<(low?180:450);i++)pts.push(rand()*13-6.5,rand()*10,rand()*13);
  dust.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  const flecks=new T.Points(dust,new T.PointsMaterial({map,color:0xffdd9b,size:.095,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));
  scene.add(flecks);
  // Cycle embers independently so a gust never moves the entire spray as one sheet.
  const sparks=new T.BufferGeometry(),n=low?32:84,seed=[];
  const xyz=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
  sparks.setAttribute('position',xyz);
  for(let i=0;i<n;i++)seed.push([rand(),rand()*6.28,rand()]);
  const spray=new T.Points(sparks,new T.PointsMaterial({map,color:0xff9f28,size:.058,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  spray.frustumCulled=false;scene.add(spray);
  const interior=subterraneanLight(room,scene,map,low);
  return (t,z,lift)=>{
    const daylight=T.MathUtils.smoothstep(-z,55,66);
    const amount=T.MathUtils.smoothstep(-z,-8,6)*(1-daylight);
    interior(t,amount);
    sun.intensity=3.38*(1-.955*amount);
    sky.intensity=1.44*(1-.72*amount);
    scene.background.setRGB(.63-.625*amount,.74-.717*amount,.60-.572*amount);
    scene.fog.color.setHex(0x4f9899).multiplyScalar(1-.61*amount);
    scene.background.r+=.29*daylight;scene.background.g+=.09*daylight;
    seal.position.y=5.37+lift;
    seal.visible=lift<4;
    for(let i=0;i<n;i++){
      const [offset,angle,speed]=seed[i],age=(offset+t*(.57+speed*.48))%1;
      const radius=.07+age*.21;
      xyz.setXYZ(i,(i%2?2.58:-2.58)+radius*Math.cos(angle+age*3)+age*age*.14,
        1.65+age*(1.22+speed*.6),4.23+radius*Math.sin(angle+age*2));
    }
    xyz.needsUpdate=true;
    glimmer.material.opacity=.39+.041*Math.sin(t*.85);
    flecks.position.set(.56*Math.sin(t*.38),.45*Math.sin(t*.56),0);
    flames.forEach(({lamp,fire,update},i)=>{
      update(t);
      const f=.5+.24*Math.sin(t*13+i)+.2*Math.sin(t*23+3*i);
      lamp.intensity=13+f*10;fire.scale.set(.48+f*.23,.76+f*.62,1);fire.position.x=lamp.position.x+.06*Math.sin(t*9);
    });
  };
}
