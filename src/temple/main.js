import * as T from 'three';
import {createWorld} from './world.js';
import {surfaces} from './surfaces.js';
import {sanctuary} from './sanctuary.js';
import {atmosphere} from './atmosphere.js';
import {pool} from './water.js';
import {frameMeter} from './frame-meter.js?v=eclipse-5';
import {profiles,load} from './preferences.js';
import {crypt} from './crypt.js';
import {grove} from './grove.js';
import {heightMist} from './haze.js';
import {ravine} from './ravine.js';
import {spring} from './spring.js';

async function boot(){
  const canvas=document.querySelector('canvas'),params=new URLSearchParams(location.search);
  const mainMenu=document.querySelector('#main-menu');
  if(mainMenu)mainMenu.hidden=!params.has('menu');
  const settings=load(),requested=params.get('quality');
  if(Object.hasOwn(profiles,requested))settings.quality=requested;
  let profile=profiles[settings.quality];
  const low=!profile.detail;
  const renderer=new T.WebGLRenderer({canvas,antialias:profile.aa,powerPreference:'high-performance'});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.16;
  renderer.info.autoReset=false;
  renderer.shadowMap.autoUpdate=false;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.08,80);
  const [world,palette]=await Promise.all([createWorld(scene),surfaces()]);
  const meter=frameMeter(renderer);
  const entrance=new T.Group();scene.add(entrance);
  const door=await sanctuary(world,palette,low,entrance);
  // Restore the original river, waterfall, ravine and canopy around the playable sanctuary.
  const gateLeaves=new T.Group();scene.add(gateLeaves);
  const wind=grove(gateLeaves,palette,low);
  const reach=ravine(scene,world,palette,low);
  const falls=spring(reach.forest,reach.cave,low);
  heightMist(scene);
  const room=await crypt(world,palette,low);
  scene.add(room);
  const deepBed=room.children.find(o=>o.material===palette.soil);
  const entranceBed=entrance.children.find(o=>o.material===palette.soil);
  const entranceStone=entrance.children.find(o=>o.material===palette.rock);
  const light=atmosphere(scene,renderer,low,room);
  // Keep the secondary reflection pass focused on authored stone details.
  scene.traverse(o=>{
    if(o.isLight||o.isSprite||o.material===palette.rock||o.material===palette.steps||
      o.material===palette.seal.obsidian||o.material===palette.seal.ember||
      o.renderOrder===2||(!low&&o.material===palette.seal.gold))o.layers.enable(1);
  });
  const reflected=[];
  room.traverse(o=>{if(o.isMesh||o.isSprite)reflected.push(o);});
  const water=pool(scene,renderer,low,palette.soil.map);
  const game=await (await import('./play.js?v=mara-string-axis-fix-2')).createGame({
    scene,renderer,canvas,camera,physics:world.physics,door,params,settings,gallery:room.userData.gallery
  });
  const forward=new T.Vector3();
  let elapsed=0,last=0;
  function animate(){
    const z=camera.position.z;
    const lookingIntoRoom=camera.getWorldDirection(forward).z<-.42;
    const lift=door.height;
    room.visible=true;
    deepBed.visible=true;
    entrance.visible=true;
    entranceBed.visible=true;
    for(const obj of reflected){
      if(z < -6&&(obj.renderOrder===4||obj.isSprite||obj.material===palette.seal.moon||
        obj.material===palette.seal.gold||obj.material===palette.seal.obsidian||
        obj.material===palette.carved))obj.layers.enable(1);
      else obj.layers.disable(1);
    }
    if(entranceStone){
      if(z<26&&lift===0)entranceStone.layers.enable(1);
      else entranceStone.layers.disable(1);
    }
    reach.update(elapsed,z);
    // These are now part of the playable environment, not camera-tour-only scenery.
    reach.cave.visible=true;reach.forest.visible=true;
    wind(elapsed);falls(elapsed);
    light(elapsed,z,lift);
    water.update(camera,elapsed,room.visible,lookingIntoRoom,game.wake);
  }
  const clamp=T.MathUtils.clamp;
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,profile.ratio,Math.sqrt(profile.pixels/(w*h))));
    renderer.setSize(w,h,false);camera.aspect=w/h;
    camera.fov=clamp(52/Math.min(1,camera.aspect**.72),52,69);
    camera.updateProjectionMatrix();water.resize();
  }
  const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow);
  function configure(event){
    const previous=settings.quality;
    if(event){
      Object.assign(settings,event.detail);
      if(params.has('quality')&&previous!==settings.quality){
        params.set('quality',settings.quality);
        history.replaceState(null,'','?'+params);
      }
    }
    profile=profiles[settings.quality];
    renderer.toneMappingExposure=1.16*settings.brightness/100;
    document.documentElement.style.setProperty('--hint-size',({sm:13,md:16,lg:19})[settings.subtitleSize]+'px');
    if(!event||previous!==settings.quality){
      const resolution=Math.min(profile.shadow,renderer.capabilities.maxTextureSize);
      if(sun.shadow.mapSize.x!==resolution){
        sun.shadow.map?.dispose();sun.shadow.map=null;
        sun.shadow.mapSize.setScalar(resolution);
        renderer.shadowMap.needsUpdate=true;
      }
      water.setResolution(profile.reflection);
      size();
    }
    meter.configure(settings.showFps||params.has('perf'),profile.label,params.has('perf'));
    game.configure();
  }
  window.addEventListener('velmora-settings',configure);
  configure();window.addEventListener('resize',size);
  const probes=[[0,8,5.75,0,-1,0],[0,8,2.1,0,-1,0],[0,5.37,7,0,0,-1],[0,4,10,0,-1,0],[0,4,14.083333,0,-1,0]]
    .map(args=>world.physics.castRay(...args,20));
  animate();
  const preparation={...renderer.info.render};
  await new Promise(resolve=>requestAnimationFrame(resolve));
  function frame(now){
    const dt=Math.min(.1,(now-last)/1000);last=now;
    elapsed+=dt;
    renderer.info.reset();
    game.advance(dt);
    animate();
    renderer.render(scene,camera);
    meter.update(now);
    if(params.has('qa'))window.playQA=game.info();
    if(params.has('qa'))window.templeQA={
      quality:settings.quality,shadow:sun.shadow.mapSize.x,reflection:water.resolution,
      brightness:renderer.toneMappingExposure,ratio:renderer.getPixelRatio(),
      lift:door.height,blocked:world.physics.castRay(0,5.37,7,0,0,-1,12).hit,
      preparation,probes,elapsed,physics:world.physics.backend,
      render:{...renderer.info.render},memory:{...renderer.info.memory}
    };
  }
  frame(0);document.querySelector('output').hidden=true;
  renderer.setAnimationLoop(frame);
  window.addEventListener('pagehide',e=>{
    if(e.persisted)return;
    renderer.setAnimationLoop(null);
    window.removeEventListener('velmora-settings',configure);meter.dispose();
    game.dispose();falls.dispose();
    const owned=new Set();
    scene.traverse(o=>{
      if(o.geometry)owned.add(o.geometry);
      if(o.material){owned.add(o.material);for(const v of Object.values(o.material))if(v?.isTexture)owned.add(v);}
      o.shadow?.dispose();if(o.isInstancedMesh)o.dispose();
    });
    owned.forEach(x=>x.dispose());water.dispose();door.dispose();world.physics.dispose();renderer.dispose();
  });
}
boot().catch(error=>{console.error(error);document.querySelector('output').textContent='Načítanie katakomb zlyhalo. '+error.message;});
