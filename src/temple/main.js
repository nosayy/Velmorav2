import * as T from 'three';
import {createWorld} from './world.js';
import {surfaces} from './surfaces.js';
import {sanctuary} from './sanctuary.js';
import {grove} from './grove.js';
import {atmosphere} from './atmosphere.js';
import {pool} from './water.js';

async function boot(){
  const canvas=document.querySelector('canvas'),params=new URLSearchParams(location.search);
  const low=params.has('quality') ? params.get('quality')==='low' : (navigator.deviceMemory||8)<=4;
  const renderer=new T.WebGLRenderer({canvas,antialias:!low,powerPreference:'high-performance'});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
  renderer.info.autoReset=false;
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.08,80);
  const [world,palette]=await Promise.all([createWorld(scene),surfaces()]);
  await sanctuary(world,palette,low);
  const wind=grove(scene,palette,low),light=atmosphere(scene,renderer,low),water=pool(scene,renderer,low,palette.soil.map);
  let az=0,alt=0,range=15.3,drag=null,elapsed=0,last=0;
  let desiredAz=0,desiredAlt=0,desiredRange=range;
  const clamp=T.MathUtils.clamp;
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:1.5,Math.sqrt((low?670000:1650000)/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=clamp(52/Math.min(1,camera.aspect**.72),52,69);
    camera.updateProjectionMatrix();water.resize();
  }
  size();window.addEventListener('resize',size);
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e;};
  canvas.onpointermove=e=>{
    if(drag?.pointerId!==e.pointerId)return;
    desiredAz=clamp(desiredAz-(e.clientX-drag.clientX)*.002,-.27,.27);
    desiredAlt=clamp(desiredAlt+(e.clientY-drag.clientY)*.012,-1.25,3.8);
    drag=e;
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  const zoom=d=>{desiredRange=clamp(desiredRange+d,9.3,16);};
  document.querySelector('#near').onclick=()=>zoom(-2.7);
  document.querySelector('#far').onclick=()=>zoom(2.7);
  canvas.onwheel=e=>zoom(Math.sign(e.deltaY));
  const probes=[[0,8,5.75,0,-1,0],[0,8,2.1,0,-1,0],[0,5.37,7,0,0,-1],[0,4,10,0,-1,0]]
    .map(args=>world.physics.castRay(...args,20));
  // Build the sun shadow and reflected view while the load caption is visible.
  // Leave the main framebuffer to the next animation frame.
  camera.position.set(0,1.65,range);
  camera.lookAt(0,3.55,-1);
  light(0);wind(0);water.update(camera,0);
  const preparation={...renderer.info.render};
  await new Promise(resolve=>requestAnimationFrame(resolve));
  function frame(now){
    const dt=Math.min(.1,(now-last)/1000);last=now;
    elapsed+=dt;
    const settle=(a,b)=>Math.abs(a-b)<.0003?b:T.MathUtils.damp(a,b,10,dt);
    az=settle(az,desiredAz);alt=settle(alt,desiredAlt);
    range=settle(range,desiredRange);
    camera.position.set(Math.sin(az)*range,1.65+alt,Math.cos(az)*range);
    camera.lookAt(0,3.55,-1);
    renderer.info.reset();
    light(elapsed);wind(elapsed);water.update(camera,elapsed);
    renderer.render(scene,camera);
    if(params.has('qa'))window.templeQA={preparation,probes,az,range,elapsed,physics:world.physics.backend,render:{...renderer.info.render},memory:{...renderer.info.memory}};
  }
  frame(0);document.querySelector('output').hidden=true;document.querySelector('nav').hidden=false;
  renderer.setAnimationLoop(frame);
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return;
    renderer.setAnimationLoop(null);
    const owned=new Set();
    scene.traverse(o=>{
      if(o.geometry)owned.add(o.geometry);
      if(o.material){owned.add(o.material);for(const v of Object.values(o.material))if(v?.isTexture)owned.add(v);}
      o.shadow?.dispose();if(o.isInstancedMesh)o.dispose();
    });
    owned.forEach(x=>x.dispose());water.dispose();world.physics.dispose();renderer.dispose();
  });
}
boot().catch(error=>{console.error(error);document.querySelector('output').textContent='Načítanie zlyhalo. '+error.message;});
