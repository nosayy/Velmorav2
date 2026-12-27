import {poolFixtures} from '../render/budget.js';
import * as THREE from 'three';
import { CONFIG } from '../core/config.js';

/**
 * Deterministic heightfield for Chapter 1: Interrupted Expedition.
 * One shared math source drives both rendered terrain mesh and Jolt MeshShape / fallback sampler.
 */
export function sampleValleyHeight(x, z) {
  // Subtle natural rolling ridges on left/right canyon flanks (containment walls)
  const edgeX = Math.max(0, Math.abs(x) - 11.5);
  let h = Math.pow(edgeX / 11.0, 1.85) * 9.5;

  // Natural gentle ground undulation
  h += Math.sin(x * 0.14 + z * 0.08) * 0.34 + Math.cos(x * 0.22 - z * 0.19) * 0.22;

  // Camp plateau (z: +16 to -8)
  if (z > -8) {
    const t = Math.min(1, (z + 8) / 10);
    const flat = 0.0;
    const blend = Math.max(0, 1 - Math.abs(x) / 12.5);
    h = THREE.MathUtils.lerp(h, flat, t * blend * 0.92);
    // Landslide mound blocking retreat behind z > 13
    if (z > 12) {
      h += Math.pow((z - 12) / 5.5, 1.6) * 5.2;
    }
  }

  // Descent toward forest river (z: -18 to -32)
  if (z <= -10 && z >= -48) {
    const riverDist = Math.abs(z + 25.5);
    if (riverDist < 6.5) {
      const riverDip = Math.cos((riverDist / 6.5) * Math.PI * 0.5) * 1.45;
      h -= riverDip;
    }
    const trailBlend = Math.max(0, 1 - Math.abs(x) / 9.0);
    h = THREE.MathUtils.lerp(h, -0.55 - Math.max(0, 1 - riverDist / 6.5) * 0.85, trailBlend * 0.65);
  }

  // Deep dramatic gorge separating approach (-55) from shelter ridge (-69)
  if (z < -53.5 && z > -70.5) {
    const gCenter = -62.0;
    const gDist = Math.abs(z - gCenter);
    if (gDist < 8.5) {
      const t = 1 - gDist / 8.5;
      const gorgeDrop = t * t * (3 - 2 * t) * 13.5;
      h -= gorgeDrop;
    }
  }

  // Shelter plateau and stone cliff backing (z: -70 to -126)
  if (z <= -70) {
    const shelterFlat = Math.max(0, 1 - Math.abs(x) / 10.5);
    const targetY = 0.6 + Math.min(2.4, Math.max(0, (-74 - z) * 0.08));
    h = THREE.MathUtils.lerp(h, targetY, shelterFlat * 0.88);
    // Rear mountain wall sealing shelter exit visually
    if (z < -108) {
      h += Math.pow((-108 - z) / 6.0, 1.7) * 8.5;
    }
  }

  return h;
}

export async function buildVelmoraWorld(scene, physics, assetManager, qualityManager, streaming, interactions, traversal, callbacks) {
  const worldRoot = new THREE.Group();
  worldRoot.name = 'velmora_world_ch1';
  scene.add(worldRoot);

  // Register unified height sampler for fallback/ground probes
  physics.setHeightSampler(sampleValleyHeight);

  // Load verified CC0 Poly Haven PBR material sets in parallel
  const [groundMat, rockMat, cliffMat, woodMat] = await Promise.all([
    assetManager.loadPBRSet(CONFIG.assets.textures.forestGround, { repeatX: 16, repeatY: 26, roughness: 0.94, metalness: 0.02, normalScale: 1.3 }),
    assetManager.loadPBRSet(CONFIG.assets.textures.mossyRock, { repeatX: 2, repeatY: 2, roughness: 0.88, metalness: 0.04, normalScale: 1.25 }),
    assetManager.loadPBRSet(CONFIG.assets.textures.rockWall, { repeatX: 3, repeatY: 2, roughness: 0.90, metalness: 0.05, normalScale: 1.35 }),
    assetManager.loadPBRSet(CONFIG.assets.textures.woodPlanks, { repeatX: 2, repeatY: 1, roughness: 0.86, metalness: 0.04, normalScale: 1.2 })
  ]);

  // Build continuous natural terrain mesh (exact same math as physics)
  const terrainW = 96;
  const terrainL = 152;
  const segW = qualityManager.presetKey === 'low' ? 48 : 72;
  const segL = qualityManager.presetKey === 'low' ? 76 : 112;
  const terrainGeo = new THREE.PlaneGeometry(terrainW, terrainL, segW, segL);
  terrainGeo.rotateX(-Math.PI / 2);
  // Shift Z to span [+24 .. -128]
  terrainGeo.translate(0, 0, -52);

  const pos = terrainGeo.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  const cMoss = new THREE.Color(0x526146);
  const cMud = new THREE.Color(0x5e5041);
  const cSlate = new THREE.Color(0x565e62);
  const cTmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = sampleValleyHeight(x, z);
    pos.setY(i, y);

    // Subtle vertex color blending (forest mud trail vs mossy slopes vs rocky canyon walls)
    const onTrail = Math.max(0, 1 - Math.abs(x + Math.sin(z * 0.09) * 1.4) / 3.8);
    const highRock = Math.min(1, Math.max(0, (y - 2.2) / 5.0));
    const gorgeWall = (z < -53 && z > -71) ? 0.65 : 0;
    cTmp.copy(cMoss).lerp(cMud, onTrail * 0.72).lerp(cSlate, Math.min(1, highRock * 0.85 + gorgeWall * 0.55));
    // Deterministic broad patches and fine variation, no extra geometry.
    const patch=0.5+0.5*Math.sin(x*0.49+Math.sin(z*0.23)*2.1)*Math.cos(z*0.37-x*0.19);
    const grain=Math.sin(x*2.7+z*1.9)*Math.cos(z*2.3-x*1.1);
    const damp=0.5+0.5*Math.cos(z*0.61+x*0.33);
    cTmp.lerp(cMud,patch*0.22*(1-onTrail)*(1-highRock));
    cTmp.multiplyScalar(0.94+0.10*patch+0.045*grain-0.045*damp*onTrail);
    colors[i * 3] = cTmp.r;
    colors[i * 3 + 1] = cTmp.g;
    colors[i * 3 + 2] = cTmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.setAttribute('uv1', terrainGeo.getAttribute('uv').clone());
  terrainGeo.computeVertexNormals();
  groundMat.vertexColors = true;

  const terrainMesh = new THREE.Mesh(terrainGeo, groundMat);
  terrainMesh.receiveShadow = true;
  worldRoot.add(terrainMesh);

  // Register unified terrain collider in Jolt WASM
  physics.addTerrainMesh(terrainGeo, 'valley_terrain');

  // Flowing river water plane (Forest River & Gorge Abyss)
  // Tileable procedural ripple normal map, animated without changing collision geometry.
  const rippleSize=128;
  const rippleData=new Uint8Array(rippleSize*rippleSize*4);
  for(let y=0;y<rippleSize;y++) for(let x=0;x<rippleSize;x++){
    const u=x/rippleSize*Math.PI*2,v=y/rippleSize*Math.PI*2;
    const nx=0.16*Math.cos(u*3+v*5)+0.08*Math.sin(u*7-v*2);
    const ny=0.24*Math.cos(v*5+u*3)+0.06*Math.sin(v*9-u*4);
    const nz=Math.sqrt(1-nx*nx-ny*ny);
    const i=(y*rippleSize+x)*4;
    rippleData.set([Math.round((nx+1)*127.5),Math.round((ny+1)*127.5),Math.round((nz+1)*127.5),255],i);
  }
  const rippleMap=new THREE.DataTexture(rippleData,rippleSize,rippleSize);
  rippleMap.wrapS=rippleMap.wrapT=THREE.RepeatWrapping;
  rippleMap.repeat.set(8,3);
  rippleMap.magFilter=THREE.LinearFilter;
  rippleMap.minFilter=THREE.LinearMipmapLinearFilter;
  rippleMap.generateMipmaps=true;
  rippleMap.needsUpdate=true;
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x2a4d57,
    roughness: 0.14,
    metalness: 0.12,
    transmission: 0,
    normalMap: rippleMap,
    normalScale: new THREE.Vector2(0.65,0.65),
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
    reflectivity: 0.85
  });
  const riverMesh = new THREE.Mesh(new THREE.PlaneGeometry(58, 12), waterMat);
  riverMesh.rotation.x = -Math.PI / 2;
  riverMesh.position.set(0, -1.05, -25.5);
  riverMesh.receiveShadow = true;
  worldRoot.add(riverMesh);

  const gorgeWater = new THREE.Mesh(new THREE.PlaneGeometry(78, 18), waterMat);
  gorgeWater.rotation.x = -Math.PI / 2;
  gorgeWater.position.set(0, -11.4, -62);
  worldRoot.add(gorgeWater);

  // Create streaming sectors
  const secCamp = new THREE.Group();
  const secForest = new THREE.Group();
  const secBridge = new THREE.Group();
  const secShelter = new THREE.Group();
  worldRoot.add(secCamp, secForest, secBridge, secShelter);

  streaming.registerSector('camp', secCamp, -12, 24);
  streaming.registerSector('forest_river', secForest, -48, -6);
  streaming.registerSector('bridge_gorge', secBridge, -74, -42);
  streaming.registerSector('shelter_cave', secShelter, -128, -66);

  // Load verified CC0 Poly Haven GLTF prop prototypes (with graceful null fallback)
  const loadOpt = (url, label) => assetManager.loadGLTF(url, { license: 'CC0 1.0 (Poly Haven)', label }).catch(() => null);
  const [boulderGltf, lanternGltf, barrelGltf, fernGltf, logGltf] = await Promise.all([
    loadOpt(CONFIG.assets.models.boulder, 'boulder_01'),
    loadOpt(CONFIG.assets.models.lantern, 'Lantern_01'),
    loadOpt(CONFIG.assets.models.barrel, 'Barrel_01'),
    loadOpt(CONFIG.assets.models.fern, 'fern_02'),
    loadOpt(CONFIG.assets.models.deadLog, 'dead_tree_trunk')
  ]);

  const practicalLights = [];
  const propLods=[];
  const foliageLods=[];
  const distantLogGeo=new THREE.CylinderGeometry(0.44,0.5,1,16,5);
  distantLogGeo.rotateZ(Math.PI/2);
  const lp=distantLogGeo.attributes.position;
  for(let i=0;i<lp.count;i++){
    const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i);
    const angle=Math.atan2(z,y);
    const k=1+0.07*Math.cos(angle*5+x*8)+0.04*Math.sin(angle*3-x*12);
    lp.setXYZ(i,x,y*k,z*k);
  }
  distantLogGeo.computeVertexNormals();

  const distantRockGeo=new THREE.IcosahedronGeometry(1,2);
  const distantLanternGeo=new THREE.CylinderGeometry(0.10,0.14,0.38,12);
  const distantLanternMat=new THREE.MeshStandardMaterial({color:0x92734a,metalness:0.5,roughness:0.6});
  const lodCenter=new THREE.Vector3();
  function registerPropLod(parent,original,geometry,material,distance){
    original.updateWorldMatrix(true,true);
    const bounds=new THREE.Box3().setFromObject(original);
    if(bounds.isEmpty())return;
    const low=new THREE.Mesh(geometry,material);
    low.name='distant_'+(original.name||geometry.type);
    low.position.copy(parent.worldToLocal(bounds.getCenter(new THREE.Vector3())));
    const size=bounds.getSize(new THREE.Vector3());
    if(geometry===distantRockGeo)low.scale.copy(size.multiplyScalar(0.5));
    else low.scale.set(size.x/0.28,size.y/0.38,size.z/0.28);
    low.receiveShadow=true;low.visible=false;parent.add(low);
    propLods.push({original,low,distance,far:false});
  }
  const lanternShadowGeo = new THREE.CylinderGeometry(0.10,0.14,0.38,8);
  const lanternShadowMat = new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  function placeLantern(parent, x, y, z, intensity = 3.2) {
    if (lanternGltf) {
      const l = lanternGltf.scene.clone(true);
      l.scale.setScalar(1.35);
      l.position.set(x, y, z);
      l.traverse((c) => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = true; } });
      parent.add(l);
      registerPropLod(parent,l,distantLanternGeo,distantLanternMat,22);
      // Small prop shadow proxy: retain original textured model in color pass.
      const proxy = new THREE.Mesh(lanternShadowGeo,lanternShadowMat);
      proxy.name='lantern_shadow_proxy';
      proxy.position.set(x,y+0.19,z);
      proxy.castShadow=true;
      parent.add(proxy);
    } else {
      const fallbackLan = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.13, 0.34, 8),
        new THREE.MeshStandardMaterial({ color: 0xb98b4f, emissive: 0xff9a3c, emissiveIntensity: 1.2 })
      );
      fallbackLan.position.set(x, y + 0.17, z);
      parent.add(fallbackLan);
    }
    const glow = new THREE.PointLight(0xffa652, intensity, 14, 1.7);
    glow.position.set(x, y + 0.42, z);
    parent.add(glow);
    practicalLights.push({ light: glow, base: intensity, phase: x * 1.7 + z * 0.9 });
  }

  function addSolidBox(parent, { id, x, y, z, w, h, d, mat, isLedge = false, castShadow = true, collider = true, tag = 'solid' }) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    parent.add(mesh);
    if (collider) {
      physics.addStaticBox({ id, cx: x, cy: y, cz: z, hx: w * 0.5, hy: h * 0.5, hz: d * 0.5, isLedge, tag });
    }
    return mesh;
  }

  const rockShadowGeo = new THREE.IcosahedronGeometry(1,1);
  function placeBoulder(parent, x, z, scale = 1.0, rotY = 0, addCollider = true, id = '') {
    const gy = sampleValleyHeight(x, z);
    if (boulderGltf) {
      const b = boulderGltf.scene.clone(true);
      b.scale.setScalar(scale);
      b.position.set(x, gy - 0.18 * scale, z);
      b.rotation.y = rotY;
      b.traverse((c) => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = true; } });
      parent.add(b);
      registerPropLod(parent,b,distantRockGeo,rockMat,32);
      b.updateWorldMatrix(true,true);
      const bounds=new THREE.Box3().setFromObject(b);
      if(!bounds.isEmpty()){
        const center=bounds.getCenter(new THREE.Vector3());
        const size=bounds.getSize(new THREE.Vector3());
        const proxy=new THREE.Mesh(rockShadowGeo,lanternShadowMat);
        proxy.name='boulder_shadow_proxy';
        proxy.position.copy(parent.worldToLocal(center));
        proxy.scale.copy(size.multiplyScalar(0.47));
        proxy.castShadow=true;
        parent.add(proxy);
      }
    } else {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(scale * 1.1, 1), rockMat);
      m.position.set(x, gy + scale * 0.4, z);
      m.rotation.set(rotY * 0.3, rotY, 0.2);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
    }
    if (addCollider) {
      const r = Math.max(0.55, scale * 0.95);
      physics.addStaticBox({ id: id || `boulder_${x.toFixed(1)}_${z.toFixed(1)}`, cx: x, cy: gy + r * 0.55, cz: z, hx: r, hy: r * 0.8, hz: r, tag: 'rock' });
    }
  }

  // ==================== SECTOR 1: EXPEDITION CAMP (z: +16 .. -8) ====================
  const tentMat = new THREE.MeshStandardMaterial({ color: 0x6f6853, roughness: 0.92, metalness: 0.02, side: THREE.DoubleSide });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0x8f7958, roughness: 0.95 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x3b4146, roughness: 0.45, metalness: 0.72 });

  // Closed expedition shelter: match the existing solid gameplay footprint.
  const tentGround = sampleValleyHeight(-5.2, 4.5);
  const tent = new THREE.Group();
  tent.position.set(-5.2, tentGround, 4.5);
  const w = 1.9, d = 2.1, h = 2.4;
  const canvas = new THREE.BufferGeometry();
  canvas.setAttribute('position', new THREE.Float32BufferAttribute([
    -w,0,-d, 0,h,-d, 0,h,d, -w,0,-d, 0,h,d, -w,0,d,
    w,0,-d, w,0,d, 0,h,d, w,0,-d, 0,h,d, 0,h,-d,
    -w,0,-d, w,0,-d, 0,h,-d,
    -w,0,d, 0,h,d, w,0,d
  ],3));
  canvas.computeVertexNormals();
  const cover = new THREE.Mesh(canvas, tentMat);
  cover.castShadow = true;
  cover.receiveShadow = true;
  tent.add(cover);
  const seamMat = new THREE.MeshStandardMaterial({color:0x403e31, roughness:1});
  function tentSeam(a,b,r=0.022) {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const delta = vb.clone().sub(va);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),6),seamMat);
    m.position.copy(va).add(vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
    tent.add(m);
  }
  tentSeam([0,h,-d],[0,h,d]);
  for (const z of [-d,d]) {
    tentSeam([-w,0,z],[0,h,z]);
    tentSeam([w,0,z],[0,h,z]);
  }
  tentSeam([0,0,d+0.015],[0,h,d+0.015],0.014);
  secCamp.add(tent);
  physics.addStaticBox({ id: 'camp_tent', cx: -5.2, cy: tentGround + h/2, cz: 4.5, hx: w, hy: h/2, hz: d, tag: 'tent' });

  // Expedition supply table & radio relay unit
  const tableY = sampleValleyHeight(3.9, 1.8);
  addSolidBox(secCamp, { id: 'camp_table', x: 3.9, y: tableY + 0.45, z: 1.8, w: 2.4, h: 0.9, d: 1.15, mat: woodMat }).visible = false;
  addSolidBox(secCamp, { x: 3.9, y: tableY + 0.85, z: 1.8, w: 2.4, h: 0.1, d: 1.15, mat: woodMat, collider: false });
  for (const dx of [-1.03,1.03]) for (const dz of [-0.43,0.43]) {
    addSolidBox(secCamp, { x: 3.9+dx, y: tableY+0.4, z: 1.8+dz, w: 0.12, h: 0.8, d: 0.12, mat: steelMat, collider: false });
  }
  for (const dz of [-0.43,0.43]) {
    addSolidBox(secCamp, { x: 3.9, y: tableY+0.23, z: 1.8+dz, w: 2.06, h: 0.07, d: 0.07, mat: steelMat, collider: false });
  }
  const radioBox = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.42), steelMat);
  radioBox.position.set(3.9, sampleValleyHeight(3.9, 1.8) + 1.11, 1.8);
  radioBox.castShadow = true;
  secCamp.add(radioBox);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.022,0.74,8),steelMat);
  antenna.position.set(3.65,tableY+1.68,1.66);
  antenna.rotation.z = 0.12;
  secCamp.add(antenna);
  const dialMat = new THREE.MeshStandardMaterial({color:0x202426,roughness:0.8});
  for (const x of [3.76,3.94]) {
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.065,0.065,0.045,12),dialMat);
    dial.rotation.x = Math.PI/2;
    dial.position.set(x,tableY+1.06,2.035);
    secCamp.add(dial);
  }
  const radioLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffb347 })
  );
  radioLed.position.set(4.12, sampleValleyHeight(3.9, 1.8) + 1.18, 2.02);
  secCamp.add(radioLed);
  placeLantern(secCamp, 3.2, sampleValleyHeight(3.2, 1.8) + 0.9, 1.75, 4.2);

  // Camp barrels (real Poly Haven Barrel_01 GLTF)
  const barrelCoords = [[-2.6, 1.2, 0.3], [-2.1, 2.1, 1.1], [5.8, 3.0, 2.4]];
  for (const [bx, bz, rot] of barrelCoords) {
    const by = sampleValleyHeight(bx, bz);
    if (barrelGltf) {
      const br = barrelGltf.scene.clone(true);
      br.scale.setScalar(1.05);
      br.position.set(bx, by, bz);
      br.rotation.y = rot;
      br.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
      secCamp.add(br);
    } else {
      const br = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 10), woodMat);
      br.position.set(bx, by + 0.45, bz);
      secCamp.add(br);
    }
    physics.addStaticBox({ id: `barrel_${bx}_${bz}`, cx: bx, cy: by + 0.46, cz: bz, hx: 0.38, hy: 0.48, hz: 0.38, tag: 'prop' });
  }

  // Campfire stone ring & glowing embers
  const fireY = sampleValleyHeight(0, 1.5);
  const fireStoneGeo = new THREE.DodecahedronGeometry(0.19,1);
  for (let i=0;i<13;i++) {
    const a=i*Math.PI*2/13;
    const stone=new THREE.Mesh(fireStoneGeo,rockMat);
    stone.position.set(Math.cos(a)*0.68,fireY+0.09,1.5+Math.sin(a)*0.68);
    stone.scale.set(1+0.18*Math.sin(i*3),0.65+0.15*Math.cos(i),1);
    stone.rotation.set(i*0.4,i*1.7,i*0.2);
    stone.castShadow=true;
    stone.receiveShadow=true;
    secCamp.add(stone);
  }
  const charredMat=new THREE.MeshStandardMaterial({color:0x30231c,roughness:1});
  for(let i=0;i<3;i++){
    const log=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,0.85,8),charredMat);
    log.position.set(0,fireY+0.13+i*0.055,1.5);
    log.rotation.set(Math.PI/2,0,i*Math.PI/3);
    secCamp.add(log);
  }
  const flameCanvas=document.createElement('canvas');
  flameCanvas.width=64; flameCanvas.height=128;
  const fc=flameCanvas.getContext('2d');
  const fg=fc.createRadialGradient(32,94,2,32,76,45);
  fg.addColorStop(0,'rgba(255,244,170,1)');
  fg.addColorStop(0.35,'rgba(255,160,40,0.85)');
  fg.addColorStop(0.7,'rgba(220,65,10,0.35)');
  fg.addColorStop(1,'rgba(180,35,0,0)');
  fc.scale(0.65,1.35);
  fc.translate(17,-20);
  fc.fillStyle=fg; fc.fillRect(-30,-20,130,150);
  const flameTexture=new THREE.CanvasTexture(flameCanvas);
  const flameMat=new THREE.SpriteMaterial({map:flameTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const flames=[];
  for(let i=0;i<3;i++){
    const flame=new THREE.Sprite(flameMat);
    flame.position.set((i-1)*0.16,fireY+0.48,1.5);
    flame.scale.set(0.52,0.9,1);
    secCamp.add(flame); flames.push(flame);
  }
  const fireGlow = new THREE.PointLight(0xff8e3c, 5.5, 16, 1.6);
  fireGlow.position.set(0, fireY + 0.72, 1.5);
  secCamp.add(fireGlow);
  practicalLights.push({ light: fireGlow, base: 5.5, phase: 0.2 });

  const emberGeo = new THREE.BufferGeometry();
  const emberCount = 26;
  const emberPos = new Float32Array(emberCount * 3);
  for (let i = 0; i < emberCount; i++) {
    emberPos[i * 3] = (Math.random() - 0.5) * 0.7;
    emberPos[i * 3 + 1] = fireY + Math.random() * 2.2;
    emberPos[i * 3 + 2] = 1.5 + (Math.random() - 0.5) * 0.7;
  }
  emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
  const emberMat = new THREE.PointsMaterial({ color: 0xffa44c, size: 0.085, transparent: true, opacity: 0.9, depthWrite: false });
  const embers = new THREE.Points(emberGeo, emberMat);
  secCamp.add(embers);

  // Landslide boulders sealing rear trail
  placeBoulder(secCamp, -3.5, 13.5, 1.9, 0.8);
  placeBoulder(secCamp, 0.6, 14.0, 2.2, 2.1);
  placeBoulder(secCamp, 4.2, 13.2, 1.7, 1.4);

  // Path lanterns guiding sightlines toward the forest valley
  placeLantern(secCamp, -2.0, sampleValleyHeight(-2.0, -7.2), -7.2, 3.0);

  // ==================== SECTOR 2: FOREST RIVER TRAIL (z: -6 .. -48) ====================
  // Instanced mountain fir trees framing the valley (fast for mobile WebGL)
  const treeCount = qualityManager.profile.trees;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 4.8, 7);
  trunkGeo.translate(0, 2.4, 0);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x453528, roughness: 0.95 });
  // Interim procedural fir silhouette: irregular layered branch whorls,
  // still a development asset until licensed tree meshes are integrated.
  const firProfile = [
    [0.12, 2.0], [1.95, 2.35], [1.48, 2.8], [0.55, 3.65],
    [1.75, 3.5], [1.22, 4.1], [0.42, 4.95],
    [1.35, 4.8], [0.92, 5.45], [0.28, 6.25],
    [0.98, 6.1], [0.58, 6.85], [0.04, 8.6]
  ];
  const foliageGeo = new THREE.LatheGeometry(firProfile.map(([r, y]) => new THREE.Vector2(r, y)), 15);
  const fp = foliageGeo.attributes.position;
  for (let i = 0; i < fp.count; i++) {
    const x = fp.getX(i), y = fp.getY(i), z = fp.getZ(i);
    const a = Math.atan2(z, x);
    const variation = 1 + 0.17 * Math.cos(a * 5 + y * 1.8) + 0.08 * Math.sin(a * 9 - y);
    fp.setXYZ(i, x * variation, y, z * variation);
  }
  fp.needsUpdate = true;
  foliageGeo.computeVertexNormals();
  const foliageColors=new Float32Array(fp.count*3);
  const needleTint=new THREE.Color();
  for(let i=0;i<fp.count;i++){
    const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i);
    const radius=Math.hypot(x,z);
    const light=THREE.MathUtils.clamp(0.72+0.15*(y/8.6)+0.13*Math.min(1,radius)+0.05*Math.sin(y*7+Math.atan2(z,x)*5),0.65,1);
    needleTint.setRGB(light,light,light*0.97);
    foliageColors.set([needleTint.r,needleTint.g,needleTint.b],i*3);
  }
  foliageGeo.setAttribute('color',new THREE.BufferAttribute(foliageColors,3));
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2f4331, vertexColors:true, roughness: 0.92, metalness: 0.02 });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const foliage = new THREE.InstancedMesh(foliageGeo, foliageMat, treeCount);
  trunks.castShadow = true;
  foliage.castShadow = true;
  foliage.receiveShadow = true;

  const dummy = new THREE.Object3D();
  let tIdx = 0;
  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  while (tIdx < treeCount) {
    const z = 12 - rand() * 116;
    // Keep gorge clear of trees
    if (z < -52 && z > -72) continue;
    const side = rand() > 0.5 ? 1 : -1;
    const x = side * (6.8 + rand() * 20.0);
    const y = sampleValleyHeight(x, z);
    const s = 0.8 + rand() * 0.72;
    dummy.position.set(x, y - 0.15, z);
    dummy.rotation.set((rand() - 0.5) * 0.06, rand() * Math.PI * 2, (rand() - 0.5) * 0.06);
    dummy.scale.set(s, s * (0.9 + rand() * 0.25), s);
    dummy.updateMatrix();
    trunks.setMatrixAt(tIdx, dummy.matrix);
    foliage.setMatrixAt(tIdx, dummy.matrix);
    foliage.setColorAt(tIdx, new THREE.Color().setHSL(0.27 + rand() * 0.055, 0.18 + rand() * 0.12, 0.66 + rand() * 0.24));
    tIdx++;
  }
  // Split forest instances into spatial batches so Three.js can cull distant
  // groups independently instead of drawing the whole valley's trees.
  const treeBatches = new Map();
  const treeMatrix = new THREE.Matrix4();
  const treeColor = new THREE.Color();
  for(let i=0;i<treeCount;i++){
    trunks.getMatrixAt(i,treeMatrix);
    const key=Math.floor(treeMatrix.elements[14]/24);
    if(!treeBatches.has(key))treeBatches.set(key,[]);
    treeBatches.get(key).push(i);
  }
  for(const indices of treeBatches.values()){
    const tb=new THREE.InstancedMesh(trunkGeo,trunkMat,indices.length);
    const fb=new THREE.InstancedMesh(foliageGeo,foliageMat,indices.length);
    tb.castShadow=true;fb.castShadow=true;fb.receiveShadow=true;
    indices.forEach((source,i)=>{
      trunks.getMatrixAt(source,treeMatrix);
      tb.setMatrixAt(i,treeMatrix);fb.setMatrixAt(i,treeMatrix);
      foliage.getColorAt(source,treeColor);fb.setColorAt(i,treeColor);
    });
    tb.computeBoundingSphere();fb.computeBoundingSphere();
    worldRoot.add(tb,fb);
  }
  trunks.dispose();foliage.dispose();

  // Scatter real CC0 fern_02 GLTF clusters along trail edges
  if (fernGltf) {
    const fCount = Math.min(24, Math.round(qualityManager.profile.ferns * 0.45));
    for (let i = 0; i < fCount; i++) {
      const z = 6 - rand() * 54;
      if (z < -22 && z > -29) continue;
      const side = rand() > 0.5 ? 1 : -1;
      const x = side * (3.6 + rand() * 5.8);
      const y = sampleValleyHeight(x, z);
      const fern = fernGltf.scene.clone(true);
      fern.scale.setScalar(0.95 + rand() * 0.65);
      fern.position.set(x, y - 0.05, z);
      fern.rotation.y = rand() * Math.PI * 2;
      fern.traverse(c=>{if(c.isMesh){c.castShadow=false;c.receiveShadow=true;}});
      secForest.add(fern);
      foliageLods.push({object:fern,x,z,far:false});
    }
  }

  // Small non-colliding trail-edge scree, kept outside the central walking route.
  const screeCount = Math.min(160, Math.max(24, treeCount * 2));
  const screeGeo = new THREE.DodecahedronGeometry(1,0);
  const scree = new THREE.InstancedMesh(screeGeo,rockMat,screeCount);
  for(let i=0;i<screeCount;i++){
    const z=-8-rand()*39;
    const x=(rand()<0.5?-1:1)*(3.1+rand()*2.5);
    const y=sampleValleyHeight(x,z);
    const s=0.07+rand()*0.22;
    dummy.position.set(x,y+s*0.18,z);
    dummy.rotation.set(rand()*0.6,rand()*6.28,rand()*0.6);
    dummy.scale.set(s*(1+rand()*0.6),s*0.48,s);
    dummy.updateMatrix();
    scree.setMatrixAt(i,dummy.matrix);
  }
  scree.receiveShadow=true;
  secForest.add(scree);

  // Natural river stepping boulders
  const stepCoords = [[0.2, -23.0, 0.9], [-1.1, -25.4, 0.95], [0.4, -27.8, 0.92]];
  for (const [sx, sz, s] of stepCoords) {
    const stepGeo = new THREE.CylinderGeometry(s * 1.15, s * 1.35, 0.72, 12, 2);
    const sp=stepGeo.attributes.position;
    for(let i=0;i<sp.count;i++){
      const x=sp.getX(i),z=sp.getZ(i);
      const a=Math.atan2(z,x);
      const k=1+0.07*Math.cos(a*3+sz)+0.04*Math.sin(a*5);
      sp.setXYZ(i,x*k,sp.getY(i),z*k);
    }
    stepGeo.computeVertexNormals();
    const m = new THREE.Mesh(stepGeo, rockMat);
    m.position.set(sx, -0.95, sz);
    m.receiveShadow = true;
    m.castShadow = true;
    secForest.add(m);
    physics.addStaticBox({ id: `step_${sz}`, cx: sx, cy: -0.95, cz: sz, hx: s * 0.95, hy: 0.36, hz: s * 0.95, tag: 'rock' });
  }

  // Climbable ledge overlook for optional Clue #2 (height 1.55m fits 1.15..2.35m mantle range cleanly)
  const ledgeY = sampleValleyHeight(6.2, -31.5);
  const ledgeH = 1.55;
  addSolidBox(secForest, { id: 'clue_ledge_rock', x: 6.2, y: ledgeY + ledgeH * 0.5, z: -31.5, w: 3.4, h: ledgeH, d: 3.2, mat: cliffMat, isLedge: true, tag: 'ledge' });
  // Painted weathered pale edge marking natural climbable lip
  const lipStrip = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.08, 0.14), new THREE.MeshStandardMaterial({ color: 0xb9b099, roughness: 0.9 }));
  lipStrip.position.set(6.2, ledgeY + ledgeH - 0.02, -29.92);
  secForest.add(lipStrip);

  // Fallen tree trunk creating low crawl/crouch squeeze passage (validates safe crouch & headroom block!)
  const passZ = -39.5;
  const passY = sampleValleyHeight(0, passZ);
  if (logGltf) {
    // dead_tree_trunk length runs along X (-1.54..+1.51m), height ~0.29m -> span across trail without Y rotation
    const log = logGltf.scene.clone(true);
    log.scale.set(2.9, 3.8, 3.8);
    log.position.set(0, passY + 1.24, passZ);
    log.traverse((c) => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = true; } });
    secForest.add(log);
    log.updateWorldMatrix(true,true);
    const logBounds=new THREE.Box3().setFromObject(log);
    if(!logBounds.isEmpty()){
      const size=logBounds.getSize(new THREE.Vector3());
      const center=logBounds.getCenter(new THREE.Vector3());
      const geo=new THREE.CylinderGeometry(0.45,0.5,1,10);
      geo.rotateZ(Math.PI/2);
      const proxy=new THREE.Mesh(geo,lanternShadowMat);
      const distantLog=new THREE.Mesh(distantLogGeo,woodMat);
      distantLog.name='distant_log_interim';
      distantLog.position.copy(secForest.worldToLocal(center.clone()));
      distantLog.scale.copy(size);
      distantLog.receiveShadow=true;distantLog.visible=false;
      secForest.add(distantLog);
      propLods.push({original:log,low:distantLog,distance:45,far:false});
      proxy.name='log_shadow_proxy';
      proxy.position.copy(secForest.worldToLocal(center));
      proxy.scale.copy(size);
      proxy.castShadow=true;
      secForest.add(proxy);
    }
  }
  // Overhead beam collision box leaving 1.32m crouch clearance (standing = 1.76m cannot stand inside!)
  const overheadBox = addSolidBox(secForest, { id: 'squeeze_log_overhead', x: 0, y: passY + 2.0, z: passZ, w: 9.2, h: 1.35, d: 2.2, mat: woodMat, castShadow: !logGltf, tag: 'overhead' });
  if (logGltf) overheadBox.visible = false;
  addSolidBox(secForest, { id: 'squeeze_rock_left', x: -4.2, y: passY + 1.4, z: passZ, w: 3.2, h: 2.8, d: 2.8, mat: rockMat });
  addSolidBox(secForest, { id: 'squeeze_rock_right', x: 4.2, y: passY + 1.4, z: passZ, w: 3.2, h: 2.8, d: 2.8, mat: rockMat });
  traversal.registerLowPassage({ minX: -2.8, minY: passY - 0.5, minZ: passZ - 1.75, maxX: 2.8, maxY: passY + 2.2, maxZ: passZ + 1.75 });
  placeLantern(secForest, 1.8, passY + 0.05, passZ - 2.6, 3.2);

  // ==================== SECTOR 3: DAMAGED BRIDGE GORGE & COUNTERWEIGHT PUZZLE ====================
  // bridgeY = +0.28 keeps both south (+0.19m) and north (+0.28m) abutment steps below stepHeight (0.42m)
  const bridgeY = 0.28;
  // Exposed strata outside the bridge corridor; decorative only.
  const strataGeo = new THREE.DodecahedronGeometry(1,1);
  const strataCount = 48;
  const strata = new THREE.InstancedMesh(strataGeo,cliffMat,strataCount);
  for(let i=0;i<strataCount;i++){
    const side=i%2===0?-1:1;
    const x=side*(8+rand()*18);
    const z=(i%4<2?-55.8:-68.2)+(rand()-0.5)*2;
    const y=sampleValleyHeight(x,z);
    dummy.position.set(x,y-0.65,z);
    dummy.rotation.set((rand()-0.5)*0.45,rand()*Math.PI,(rand()-0.5)*0.55);
    dummy.scale.set(0.9+rand()*1.8,0.65+rand()*1.25,0.65+rand()*0.8);
    dummy.updateMatrix();
    strata.setMatrixAt(i,dummy.matrix);
    strata.setColorAt(i,new THREE.Color().setScalar(0.72+rand()*0.28));
  }
  strata.receiveShadow=true;
  secBridge.add(strata);

  // Stone bridge abutments on both cliffs
  addSolidBox(secBridge, { id: 'bridge_abut_south', x: 0, y: bridgeY - 1.2, z: -53.8, w: 6.4, h: 2.4, d: 3.6, mat: cliffMat });
  addSolidBox(secBridge, { id: 'bridge_abut_north', x: 0, y: bridgeY - 1.2, z: -70.2, w: 6.4, h: 2.4, d: 3.6, mat: cliffMat });

  // Vertical wooden bridge pylons & tension ropes
  const pylonCoords = [[-2.4, -54.5], [2.4, -54.5], [-2.4, -69.5], [2.4, -69.5]];
  for (const [px, pz] of pylonCoords) {
    addSolidBox(secBridge, { id: `pylon_${px}_${pz}`, x: px, y: bridgeY + 1.9, z: pz, w: 0.42, h: 3.8, d: 0.42, mat: woodMat });
  }
  placeLantern(secBridge, -2.1, Math.max(bridgeY, sampleValleyHeight(-2.1, -52.5)) + 0.02, -52.5, 4.0);
  placeLantern(secBridge, 2.1, Math.max(bridgeY, sampleValleyHeight(2.1, -71.5)) + 0.02, -71.5, 4.0);

  // Articulated wooden drawbridge deck (initially raised vertically -> blocks crossing until counterweight puzzle solved!)
  const bridgePivot = new THREE.Group();
  bridgePivot.position.set(0, bridgeY, -55.5);
  secBridge.add(bridgePivot);

  const deckLen = 13.4;
  for (let i = 0; i < 14; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.24, 0.86), woodMat);
    plank.position.set(0, 0, -0.55 - i * 0.96);
    plank.scale.x=0.97+0.03*Math.sin(i*2.7);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgePivot.add(plank);
  }
  // Longitudinal support beams and rope lashings move with the deck.
  const supportGeo=new THREE.BoxGeometry(0.28,0.34,deckLen);
  const tieGeo=new THREE.TorusGeometry(0.25,0.035,5,10);
  for(const sx of [-1.35,1.35]){
    const support=new THREE.Mesh(supportGeo,woodMat);
    support.position.set(sx,-0.23,-deckLen*0.5);
    support.castShadow=true;
    bridgePivot.add(support);
    for(let i=0;i<14;i++){
      const tie=new THREE.Mesh(tieGeo,ropeMat);
      tie.rotation.y=Math.PI/2;
      tie.position.set(sx,-0.05,-0.55-i*0.96);
      bridgePivot.add(tie);
    }
  }
  const postGeo=new THREE.CylinderGeometry(0.075,0.1,1.05,7);
  for(const sx of [-1.82,1.82]){
    for(let i=0;i<5;i++){
      const post=new THREE.Mesh(postGeo,woodMat);
      post.position.set(sx,0.49,-0.55-i*3.12);
      bridgePivot.add(post);
    }
  }
  const railGeo = new THREE.CylinderGeometry(0.045, 0.045, deckLen, 6);
  railGeo.rotateX(Math.PI / 2);
  for (const sx of [-1.9, 1.9]) {
    const rail = new THREE.Mesh(railGeo, ropeMat);
    rail.position.set(sx, 0.95, -deckLen * 0.5);
    bridgePivot.add(rail);
  }
  const batches = new Map();
  for (const mesh of bridgePivot.children.slice()) {
    const key = mesh.geometry.type + JSON.stringify(mesh.geometry.parameters) + mesh.material.uuid + mesh.castShadow;
    if (!batches.has(key)) batches.set(key,[]);
    batches.get(key).push(mesh);
  }
  for (const parts of batches.values()) {
    const first = parts[0];
    const batch = new THREE.InstancedMesh(first.geometry,first.material,parts.length);
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    parts.forEach((mesh,i)=>{
      mesh.updateMatrix();
      batch.setMatrixAt(i,mesh.matrix);
      bridgePivot.remove(mesh);
      if(mesh.geometry!==first.geometry) mesh.geometry.dispose();
    });
    bridgePivot.add(batch);
  }
  bridgePivot.rotation.x = 1.08;

  // Authoritative bridge deck collider (starts INACTIVE until puzzle lowers bridge!)
  physics.addStaticBox({
    id: 'bridge_deck_solid',
    cx: 0,
    cy: bridgeY - 0.14,
    cz: -62.1,
    hx: 2.1,
    hy: 0.22,
    hz: 7.4,
    active: false,
    tag: 'bridge'
  });

  // Side pulley winch stand & counterweight crate
  const winchX = -3.8;
  const winchZ = -52.2;
  const winchY = sampleValleyHeight(winchX, winchZ);
  addSolidBox(secBridge, { id: 'winch_base', x: winchX, y: winchY + 0.65, z: winchZ, w: 1.2, h: 1.3, d: 1.2, mat: steelMat });
  const winchLever = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.15, 8), new THREE.MeshStandardMaterial({ color: 0xb98a4b, metalness: 0.55, roughness: 0.4 }));
  winchLever.position.set(winchX, winchY + 1.45, winchZ);
  winchLever.rotation.z = -0.5;
  secBridge.add(winchLever);

  // Heavy counterweight iron gear pickup inside nearby rock alcove (x: +5.4, z: -50.8)
  const cwPos = { x: 5.4, y: sampleValleyHeight(5.4, -50.8), z: -50.8 };
  const cwMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 10), new THREE.MeshStandardMaterial({ color: 0x8f744c, metalness: 0.72, roughness: 0.36, emissive: 0x4b3519, emissiveIntensity: 0.35 }));
  cwMesh.position.set(cwPos.x, cwPos.y + 0.25, cwPos.z);
  cwMesh.castShadow = true;
  secBridge.add(cwMesh);
  placeLantern(secBridge, cwPos.x + 0.9, cwPos.y, cwPos.z - 0.5, 3.0);

  // Attached counterweight visual on winch (hidden until loaded)
  const loadedWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.26, 10), cwMesh.material);
  loadedWeight.position.set(winchX, winchY + 0.75, winchZ + 0.78);
  loadedWeight.visible = false;
  secBridge.add(loadedWeight);

  // ==================== SECTOR 4: ROCKSLIDE RIDGE & STONE SHELTER (z: -70 .. -112) ====================
  // Ancient carved stone shelter entrance framing Chapter 1 finale
  const shZ = -97.5;
  const shY = sampleValleyHeight(0, shZ);
  addSolidBox(secShelter, { id: 'shelter_wall_l', x: -5.2, y: shY + 2.6, z: shZ, w: 4.8, h: 5.2, d: 6.8, mat: cliffMat });
  addSolidBox(secShelter, { id: 'shelter_wall_r', x: 5.2, y: shY + 2.6, z: shZ, w: 4.8, h: 5.2, d: 6.8, mat: cliffMat });
  addSolidBox(secShelter, { id: 'shelter_roof', x: 0, y: shY + 5.1, z: shZ, w: 15.2, h: 1.8, d: 7.4, mat: rockMat });
  // The door opens onto a walkable corridor, with a solid threshold until fully raised.
  for(const side of [-1,1]) {
    addSolidBox(secShelter,{id:'passage_wall_'+side,x:side*3.55,y:shY+2.6,z:-104.6,w:3.9,h:5.2,d:7.6,mat:cliffMat});
  }
  addSolidBox(secShelter,{id:'passage_ceiling',x:0,y:shY+4.8,z:-104.6,w:4,h:1.5,d:7.6,mat:rockMat});
  addSolidBox(secShelter,{id:'passage_end',x:0,y:shY+2.5,z:-108.6,w:5,h:5,d:0.8,mat:cliffMat});
  physics.addStaticBox({id:'stone_gate',cx:0,cy:shY+1.8,cz:shZ-3.1,hx:1.6,hy:1.8,hz:0.23});
  placeLantern(secShelter,1.05,sampleValleyHeight(1.05,-106.5),-106.5,4.2);
  placeLantern(secShelter, -1.8, shY + 0.05, shZ + 3.4, 4.4);
  placeLantern(secShelter, 1.8, shY + 0.05, shZ + 3.4, 4.4);
  placeLantern(secShelter, 0, shY + 0.1, shZ - 1.2, 5.2);

  // Heavy ancient stone doorway leading deeper toward Chapter 2: Lost Valley
  const doorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 3.6, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x3b4448, roughness: 0.72, metalness: 0.25 })
  );
  doorMesh.position.set(0, shY + 1.8, shZ - 3.1);
  secShelter.add(doorMesh);

  // Field pump and independent evacuation lever on the near bank.
  function station(id,x,z,mat) {
    const y=sampleValleyHeight(x,z);
    addSolidBox(secForest,{id,x,y:y+0.56,z,w:1.05,h:1.12,d:0.72,mat});
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(0.31,0.045,6,20),clueMarkerMat);
    wheel.position.set(x,y+0.81,z+0.42);
    secForest.add(wheel);
    for(let i=0;i<3;i++){
      const spoke=new THREE.Mesh(new THREE.BoxGeometry(0.61,0.035,0.04),steelMat);
      spoke.rotation.z=i*Math.PI/3;
      wheel.add(spoke);
    }
    return {wheel,pos:{x,y:y+0.8,z:z+0.42}};
  }
  // Each rock waits for the approach to its own section of the ridge.
  const fallingRocks = [];
  const rockGeo=new THREE.DodecahedronGeometry(1,1);
  const warningGeo=new THREE.RingGeometry(1.13,1.3,20);
  const warningMat=new THREE.MeshBasicMaterial({color:0xe9aa5b,transparent:true,opacity:0.73,depthWrite:false,side:THREE.DoubleSide});
  for(let i=0;i<6;i++) {
    const x=[0,-2.5,1.2,0,2.4,-1.2][i],z=-77-i*2.6;
    const floor=sampleValleyHeight(x,z);
    const mesh=new THREE.Mesh(rockGeo,rockMat);
    mesh.castShadow=true;
    const warning=new THREE.Mesh(warningGeo,warningMat);
    warning.rotation.x=-Math.PI/2;
    warning.position.set(x,floor+0.17,z);
    secShelter.add(mesh,warning);
    fallingRocks.push({x,z,mesh,warning,landY:floor+0.55});
  }
  function resetRocks(finished=false) {
    for(const r of fallingRocks) {
      r.elapsed=finished?2:-1;
      r.mesh.visible=finished;
      r.mesh.position.set(r.x,r.landY,r.z);
      r.warning.visible=false;
    }
  }
  resetRocks();

  // ==================== INTERACTIVE PROPS / CLUES (Context Resolver) ====================
  const clueMarkerMat = new THREE.MeshStandardMaterial({ color: 0xd9c28d, emissive: 0xd9a14b, emissiveIntensity: 0.45, roughness: 0.55 });

  function addClueProp(parent, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.34), clueMarkerMat);
    m.position.set(x, y + 0.06, z);
    m.rotation.y = 0.4;
    parent.add(m);
    return m;
  }

  const clue1Pos = { x: 3.9, y: sampleValleyHeight(3.9, 1.8) + 0.9, z: 2.0 };
  const clue1Mesh = addClueProp(secCamp, clue1Pos.x, clue1Pos.y, clue1Pos.z);

  const clue2Pos = { x: 6.2, y: ledgeY + ledgeH, z: -31.5 };
  const clue2Mesh = addClueProp(secForest, clue2Pos.x, clue2Pos.y, clue2Pos.z);

  // Optional field recorder at the end of the western detour.
  const recorderPos={x:-8.6,y:sampleValleyHeight(-8.6,-42.5)+0.4,z:-42.5};
  const recorder=new THREE.Group();
  recorder.position.set(recorderPos.x,recorderPos.y-0.18,recorderPos.z);
  const caseShell=new THREE.Mesh(new THREE.BoxGeometry(0.65,0.44,0.42),steelMat);
  const faceplate=new THREE.Mesh(new THREE.BoxGeometry(0.53,0.25,0.04),clueMarkerMat);
  faceplate.position.set(0,0.02,0.22);
  const recorderAntenna=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.025,0.9,5),steelMat);
  recorderAntenna.position.set(-0.25,0.66,0);
  recorder.add(caseShell,faceplate,recorderAntenna);
  recorder.rotation.y=0.55;
  secForest.add(recorder);

  const clue3Pos = { x: 0.8, y: shY + 0.08, z: shZ - 1.4 };
  const clue3Mesh = addClueProp(secShelter, clue3Pos.x, clue3Pos.y, clue3Pos.z);

  const pump=station('pump',-4.8,-19.5,steelMat);
  const release=station('release',5.1,-19.6,woodMat);
  // The rescue anchor must hold above the flood line. Fractured wood cannot take the load.
  const towerX=-5.4, towerZ=-12.3, towerY=sampleValleyHeight(towerX,towerZ);
  const postX=3.8, postZ=-13.6, postY=sampleValleyHeight(postX,postZ);
  const anchorRock=new THREE.Mesh(new THREE.DodecahedronGeometry(1,1),rockMat);
  anchorRock.position.set(towerX,towerY+0.54,towerZ);
  anchorRock.scale.set(0.83,1.15,0.68);
  anchorRock.rotation.y=0.3;
  anchorRock.castShadow=true;anchorRock.receiveShadow=true;
  secForest.add(anchorRock);
  physics.addStaticBox({id:'anchor_stone',cx:towerX,cy:towerY+0.65,cz:towerZ,hx:0.66,hy:0.89,hz:0.54});
  addSolidBox(secForest,{id:'anchor_post',x:postX,y:postY+0.5,z:postZ,w:0.33,h:1.05,d:0.33,mat:woodMat});
  const splinter=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.65,0.23),woodMat);
  splinter.position.set(postX+0.2,postY+1.21,postZ);
  splinter.rotation.z=-0.75;
  secForest.add(splinter);
  const eyeGeo=new THREE.TorusGeometry(0.19,0.04,6,16);
  for(const [x,y,z] of [[towerX,towerY+1.24,towerZ+0.58],[postX,postY+0.72,postZ+0.19]]){
    const eye=new THREE.Mesh(eyeGeo,clueMarkerMat);
    eye.position.set(x,y,z);
    secForest.add(eye);
  }
  const cable=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(towerX,towerY+1.24,towerZ+0.58),new THREE.Vector3(-4.65,towerY+1.19,towerZ),
    new THREE.Vector3(-3.55,0.32,-17.5),new THREE.Vector3(-3.2,0.48,-21.6),new THREE.Vector3(-3.2,-0.98,-21.6)
  ]),22,0.04,6,false),ropeMat);
  secForest.add(cable);
  const ladder=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),steelMat,8);
  const segment=new THREE.Object3D();
  for(let i=0;i<8;i++){
    segment.position.set(-3.2+(i<2?(i?0.48:-0.48):0),i<2?-0.43:0.35-(i-2)*0.3,-21.6);
    segment.scale.set(i<2?0.06:1,i<2?2:0.05,0.07);
    segment.updateMatrix();ladder.setMatrixAt(i,segment.matrix);
  }
  secForest.add(ladder);
  const state = {
    recorderRead:false,clue1Read:false, clue2Read:false, clue3Read:false, counterweightCollected:false,
    counterweightLoaded:false, bridgeLowered:false, bridgeAnim:0, rockslideTriggered:false,
    rockslideFinished:false, shelterReached:false
  };
  const flags=callbacks.flags;
  let doorTravel=0;
  function syncVisualState(restore=false) {
    cable.visible=flags.lineSecured&&!flags.evacuated;
    state.clue1Read=flags.campLogRead;
    state.clue3Read=flags.recordingFound;
    state.counterweightCollected=flags.counterweightTaken;
    state.counterweightLoaded=flags.bridgeLowered;
    state.shelterReached=flags.shelterReached;
    cwMesh.visible=!flags.counterweightTaken;
    loadedWeight.visible=flags.bridgeLowered;
    clue1Mesh.visible=!flags.campLogRead;
    faceplate.visible=!state.recorderRead;
    clue2Mesh.visible=!state.clue2Read;
    clue3Mesh.visible=!flags.recordingFound;
    radioLed.material.color.setHex(flags.signalFound?0x69ffd0:0xffb347);
    pump.wheel.rotation.z=flags.pumpBalanced?0.48:0;
    release.wheel.rotation.z=flags.evacuated?0.48:0;
    if(restore || !flags.bridgeLowered) {
      state.bridgeAnim=flags.bridgeLowered?1:0;
      bridgePivot.rotation.x=flags.bridgeLowered?0:1.08;
      winchLever.rotation.z=flags.bridgeLowered?0.55:-0.5;
      physics.setStaticBoxActive('bridge_deck_solid',flags.bridgeLowered);
    }
    state.bridgeLowered=flags.bridgeLowered;
    if(restore) {
      state.rockslideTriggered=state.rockslideFinished=flags.shelterReached;
      resetRocks(flags.shelterReached);
      doorTravel=flags.passageOpen?1:0;
      physics.setStaticBoxActive('stone_gate',!flags.passageOpen);
      doorMesh.position.y=shY+1.8+doorTravel*3.6;
      riverMesh.position.y=flags.evacuated?-1.05:-0.29;
    }
  }
  syncVisualState(true);

  function register(id,pos,label,step,radius=2.8) {
    interactions.register({id,pos,labelKey:'action.'+label,radius,priority:step?4:2,
      isAvailable:()=>step?callbacks.next()===step:!state.clue2Read,
      onInteract:()=>callbacks.interact(id)});
  }
  register('memo',clue1Pos,'inspect_log','campLogRead');
  register('radio',clue1Pos,'radio','signalFound');
  register('pump',pump.pos,'pump','pumpBalanced');
  register('anchor',{x:towerX,y:towerY+1,z:towerZ},'anchor','lineSecured');
  register('weak_anchor',{x:postX,y:postY+0.7,z:postZ},'anchor','lineSecured');
  register('release',release.pos,'release','evacuated');
  register('marks',clue2Pos,'inspect_clue',null,2.6);
  interactions.register({id:'recorder',pos:recorderPos,labelKey:'action.recorder',radius:2.5,priority:3,
    isAvailable:()=>!state.recorderRead,onInteract:()=>callbacks.interact('recorder')});
  register('weight',cwPos,'take_weight','counterweightTaken');
  register('winch',{x:winchX,y:winchY+0.8,z:winchZ},'use_winch','bridgeLowered',3.1);
  register('audio',clue3Pos,'inspect_log','recordingFound');
  const doorPos={x:0,y:shY+1,z:shZ-2.6};
  register('door',doorPos,'door','passageOpen',3.2);
  register('exit',{x:0,y:sampleValleyHeight(0,-106.6)+0.75,z:-106.6},'continue_ch2','chapter1Complete',2.5);

  // Checkpoint zones
  const checkpoints = [
    { id: 'cp_camp', x: 0, y: sampleValleyHeight(0, 6.2), z: 6.2, radius: 5.5, yaw: Math.PI },
    { id: 'cp_river', requires:'signalFound', x: 0, y: sampleValleyHeight(0, -17.5), z: -17.5, radius: 6.0, yaw: Math.PI },
    { id: 'cp_gorge', requires:'gorgeReached', x: 0, y: sampleValleyHeight(0, -48.5), z: -48.5, radius: 4.5, yaw: Math.PI },
    { id:'cp_ridge', requires:'ridgeReached', x:0, y:sampleValleyHeight(0,-72.5), z:-72.5, radius:2.5, yaw:Math.PI },
    { id: 'cp_shelter', requires:'shelterReached', x: 0, y: sampleValleyHeight(0, -93.5), z: -93.5, radius: 5.0, yaw: Math.PI }
  ];

  const fixtureCount=qualityManager.presetKey==='low'?3:4;
  const lightFixtures=poolFixtures(worldRoot,practicalLights,fixtureCount);
  let lastLodX=Infinity,lastLodZ=Infinity;
  function updateLods(playerPos) {
    if((lastLodX-playerPos.x)**2+(lastLodZ-playerPos.z)**2<0.16)return;
    lastLodX=playerPos.x;lastLodZ=playerPos.z;
    for(const entry of foliageLods){
      const limit=entry.far?38:46;
      const far=(entry.x-playerPos.x)**2+(entry.z-playerPos.z)**2>limit*limit;
      if(far!==entry.far){entry.far=far;entry.object.visible=!far;}
    }
    for(const entry of propLods){
      entry.low.getWorldPosition(lodCenter);
      const distance=Math.hypot(lodCenter.x-playerPos.x,lodCenter.y-playerPos.y,lodCenter.z-playerPos.z);
      const threshold=entry.distance*(entry.far?0.85:1.15);
      const far=distance>threshold;
      if(far!==entry.far){entry.far=far;entry.original.visible=!far;entry.low.visible=far;}
    }
  }
  function update(dt,simTime,playerPos) {
    updateLods(playerPos);
    lightFixtures(playerPos,simTime);
    rippleMap.offset.set((simTime*0.075)%1,(simTime*0.012)%1);
    if(secCamp.visible){
    for(let i=0;i<flames.length;i++){
      const pulse=0.85+0.15*Math.sin(simTime*8+i*2.1)+0.08*Math.sin(simTime*17+i);
      flames[i].scale.set(0.48*pulse,0.95*pulse,1);
      flames[i].position.y=fireY+0.43*pulse;
    }
    // Campfire rising embers
    const ea = emberGeo.getAttribute('position');
    const arr = ea.array;
    for (let i = 0; i < emberCount; i++) {
      arr[i * 3 + 1] += dt * (0.85 + (i % 3) * 0.25);
      if (arr[i * 3 + 1] > fireY + 2.8) {
        arr[i * 3 + 1] = fireY + 0.1;
        arr[i * 3] = (Math.random() - 0.5) * 0.65;
        arr[i * 3 + 2] = 1.5 + (Math.random() - 0.5) * 0.65;
      }
    }
    ea.needsUpdate = true;
    }

    // Gentle rotating counterweight glimmer
    if (cwMesh.visible) {
      cwMesh.rotation.y += dt * 0.9;
    }

    return streaming.update(playerPos.z);
  }

  function simulate(dt,playerPos) {
    // Smooth drawbridge lowering animation when solved
    if (state.bridgeLowered && state.bridgeAnim < 1) {
      state.bridgeAnim = Math.min(1, state.bridgeAnim + dt * 0.42);
      const ease = state.bridgeAnim * state.bridgeAnim * (3 - 2 * state.bridgeAnim);
      bridgePivot.rotation.x = THREE.MathUtils.lerp(1.08, 0, ease);
      winchLever.rotation.z = THREE.MathUtils.lerp(-0.5, 0.55, ease);
      if (state.bridgeAnim >= 1) {
        physics.setStaticBoxActive('bridge_deck_solid', true);
      }
    }


    if(flags.evacuated) riverMesh.position.y=Math.max(-1.05,riverMesh.position.y-dt*0.52);
    if(flags.passageOpen && doorTravel<1) {
      doorTravel=Math.min(1,doorTravel+dt*0.7);
      if(doorTravel>=1)physics.setStaticBoxActive('stone_gate',false);
      doorMesh.position.y=shY+1.8+doorTravel*3.6;
    }
    if(!flags.ridgeReached || state.rockslideFinished) return;
    if(!state.rockslideTriggered && playerPos.z<-73.5){
      state.rockslideTriggered=true;
      callbacks.onRockslideStart();
    }
    if(!state.rockslideTriggered) return;
    for(const r of fallingRocks) {
      if(r.elapsed>=1.55)continue;
      if(r.elapsed<0 && playerPos.z>r.z+5) {
        r.warning.visible=state.recorderRead&&playerPos.z<=r.z+12;
        continue;
      }
      r.elapsed=Math.max(0,r.elapsed)+dt;
      r.warning.visible=r.elapsed<1.55;
      r.mesh.visible=true;
      r.mesh.position.y=r.landY+Math.max(0,12.96-9*Math.max(0,r.elapsed-0.35)**2);
      r.mesh.rotation.z+=dt*2.4;
      if(r.elapsed>=1.55) {
        callbacks.onBoulderImpact();
        if(Math.hypot(playerPos.x-r.x,playerPos.z-r.z,playerPos.y-r.landY)<1.65) callbacks.onRockslideHit(32);
      }
    }
    state.rockslideFinished=fallingRocks.every(r=>r.elapsed>=1.55);
  }



  return {
    root: worldRoot, fixtureCount,
    state,
    checkpoints,
    cluePositions: { clue1Pos, clue2Pos, clue3Pos, cwPos, winchPos: { x: winchX, y: winchY, z: winchZ } },
    syncVisualState, simulate, resetRocks, get doorReady(){return doorTravel>=1;},
    update,
    dispose() {
      warningGeo.dispose();warningMat.dispose();rockGeo.dispose();
      distantLogGeo.dispose();
      distantRockGeo.dispose();distantLanternGeo.dispose();distantLanternMat.dispose();
      terrainGeo.dispose();
      groundMat.dispose();
      rockMat.dispose();
      cliffMat.dispose();
      woodMat.dispose();
      waterMat.dispose();
      rippleMap.dispose();
      strataGeo.dispose();
      supportGeo.dispose();
      tieGeo.dispose();
      postGeo.dispose();
      flameTexture.dispose();
      flameMat.dispose();
      fireStoneGeo.dispose();
      charredMat.dispose();
      emberGeo.dispose();
      emberMat.dispose();
    }
  };
}
