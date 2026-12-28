import * as T from 'three';
import {createWorld} from './world.js';
import {surfaces} from './surfaces.js';
import {sanctuary} from './sanctuary.js';
import {grove} from './grove.js';
import {atmosphere} from './atmosphere.js';
import {pool} from './water.js';

import {heightMist} from './haze.js';
import {ravine} from './ravine.js';
import {spring} from './spring.js';
import {frameMeter} from './frame-meter.js';
import {crypt} from './crypt.js';
import {journey,inspectRoute,doorLift} from './journey.js';

async function boot(){
  const canvas=document.querySelector('canvas'),params=new URLSearchParams(location.search);
  const low=params.has('quality') ? params.get('quality')==='low' : (navigator.deviceMemory||8)<=4;
  const renderer=new T.WebGLRenderer({canvas,antialias:!low,powerPreference:'high-performance'});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
  renderer.info.autoReset=false;
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.08,80);
  const [world,palette]=await Promise.all([createWorld(scene),surfaces()]);
  const meter=params.has("perf")?frameMeter(renderer,low):null;
  const exterior=new T.Group();scene.add(exterior);
  const door=await sanctuary(world,palette,low,exterior);
  const room=await crypt(world,palette,low);
  scene.add(room);
  const deepBed=room.children.find(o=>o.material===palette.soil);
  const basinRocks=exterior.children.find(o=>o.material===palette.rock);
  const submerged=exterior.children.find(o=>o.material===palette.soil);
  scene.add(submerged);
  const gateLeaves=new T.Group();scene.add(gateLeaves);
  const wind=grove(gateLeaves,palette,low);
  const reach=ravine(scene,world,palette,low);
  const falls=spring(reach.forest,reach.cave,low);
  const light=atmosphere(scene,renderer,low,room);
  // Exclude fine foliage, dust and small ornaments from the secondary pass.
  scene.traverse(o=>{
    if(o.isLight||o.isSprite||o.material===palette.rock||o.material===palette.steps||
      o.material===palette.seal.obsidian||o.material===palette.seal.ember||
      o.renderOrder===2||(!low&&o.material===palette.seal.gold))o.layers.enable(1);
  });
  const reflected=[];
  room.traverse(o=>{if(o.isMesh||o.isSprite)reflected.push(o);});
  const haze=heightMist(scene,gateLeaves);
  const water=pool(scene,renderer,low,palette.soil.map);
  const play=!params.has('view');
  const game=play?await (await import('./play.js?v=menu-archer-1')).createGame({scene,renderer,canvas,camera,physics:world.physics,door,params}):null;
  const route=play?null:journey(camera,params,world.physics);
  const survey=!play&&params.has('qa')?inspectRoute(world.physics,door):null;
  const forward=new T.Vector3();
  function animate(now){
    route?.place(now,az,alt,range);
    const z=camera.position.z;
    const upriver=play&&camera.getWorldDirection(forward).z>-.42;
    const lift=game?door.height:doorLift(route.progress);
    door.set(lift);
    room.visible=lift>0;
    deepBed.visible=play||z<0;
    exterior.visible=play||z> -6;
    gateLeaves.visible=z<26&&(play||z> -1);
    haze(elapsed,z);
    for(const obj of reflected){
      if(z < -6&&(obj.renderOrder===4||obj.isSprite||obj.material===palette.seal.moon||obj.material===palette.seal.gold||
        obj.material===palette.seal.obsidian||obj.material===palette.carved))obj.layers.enable(1);
      else obj.layers.disable(1);
    }
    submerged.visible=play||z<26&&z> -16;
    // At the far bend the vault occludes the cliffs in the reflected view.
    if(z<26&&lift===0)basinRocks.layers.enable(1);
    else basinRocks.layers.disable(1);
    reach.update(elapsed,z);
    if(upriver&&z> -6){
      reach.cave.visible=true;
      if(z>7)reach.forest.visible=true;
    }
    falls(elapsed);light(elapsed,z,lift);wind(elapsed);
    water.update(camera,elapsed,room.visible,upriver,game?.wake);
  }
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
  if(!play){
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
  }
  const probes=[[0,8,5.75,0,-1,0],[0,8,2.1,0,-1,0],[0,5.37,7,0,0,-1],[0,4,10,0,-1,0],[0,4,14.083333,0,-1,0]]
    .map(args=>world.physics.castRay(...args,20));
  if(survey){
    survey.roof=world.physics.castRay(0,1.3,21,0,1,0,12);
    survey.bank=world.physics.castRay(2.2,2,40,0,-1,0,5);
    survey.spring=world.physics.castRay(-.5,5,32.2,-1,0,0,15);
  }
  // Build the sun shadow and reflected view while the load caption is visible.
  // Leave the main framebuffer to the next animation frame.
  animate(0);
  const preparation={...renderer.info.render};
  await new Promise(resolve=>requestAnimationFrame(resolve));
  function frame(now){
    const dt=Math.min(.1,(now-last)/1000);last=now;
    elapsed+=dt;
    const settle=(a,b)=>Math.abs(a-b)<.0003?b:T.MathUtils.damp(a,b,10,dt);
    az=settle(az,desiredAz);alt=settle(alt,desiredAlt);
    range=settle(range,desiredRange);
    renderer.info.reset();
    game?.advance(dt);
    animate(now);
    renderer.render(scene,camera);
    meter?.(now);
    if(game&&params.has('qa'))window.playQA=game.info();
    else if(params.has('qa'))window.templeQA={lift:door.height,blocked:world.physics.castRay(0,5.37,7,0,0,-1,12).hit,reflections:water.passes,survey,view:route.name,station:route.progress,preparation,probes,az,range,elapsed,physics:world.physics.backend,render:{...renderer.info.render},memory:{...renderer.info.memory}};
  }
  frame(0);document.querySelector('output').hidden=true;document.querySelector('nav').hidden=play;
  renderer.setAnimationLoop(frame);
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return;
    renderer.setAnimationLoop(null);
    game?.dispose();
    const owned=new Set();
    scene.traverse(o=>{
      if(o.geometry)owned.add(o.geometry);
      if(o.material){owned.add(o.material);for(const v of Object.values(o.material))if(v?.isTexture)owned.add(v);}
      o.shadow?.dispose();if(o.isInstancedMesh)o.dispose();
    });
    owned.forEach(x=>x.dispose());water.dispose();door.dispose();world.physics.dispose();renderer.dispose();
  });
}
boot().catch(error=>{console.error(error);document.querySelector('output').textContent='Načítanie zlyhalo. '+error.message;});
