import * as THREE from 'three';

function createSoftMistTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.clearRect(0, 0, 256, 128);
  // Layered soft cloud puffs for realistic valley fog banks
  const puffs = [
    [68, 72, 62, 0.24],
    [128, 60, 72, 0.28],
    [186, 74, 58, 0.22],
    [104, 82, 48, 0.16],
    [158, 84, 52, 0.16]
  ];
  for (const [cx, cy, r, a] of puffs) {
    const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
    g.addColorStop(0, `rgba(196, 212, 222, ${a})`);
    g.addColorStop(0.55, `rgba(154, 174, 186, ${a * 0.45})`);
    g.addColorStop(1, 'rgba(130, 150, 162, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMoteTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
  g.addColorStop(0, 'rgba(220, 232, 238, 0.85)');
  g.addColorStop(0.45, 'rgba(190, 206, 216, 0.3)');
  g.addColorStop(1, 'rgba(190, 206, 216, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function setupLighting(scene, renderer, assetManager, qualityManager) {
  // Moody Carpathian storm-break sky & cool layered valley mist
  const bgColor = new THREE.Color(0x4b5d69);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0x4f616d, qualityManager.profile.fogDensity);

  // Stronger cool/warm temperature separation: cool slate-blue sky vs dark damp moss bounce
  const hemi = new THREE.HemisphereLight(0x8eb4ce, 0x2a3122, 0.86);
  scene.add(hemi);

  // Low-angle warm mountain sun breaking through storm clouds
  const sun = new THREE.DirectionalLight(0xffd299, 2.35);
  sun.position.set(42, 32, 18);
  sun.castShadow = qualityManager.profile.shadows && !qualityManager.isSoftwareGl;
  const sSize = qualityManager.profile.shadowSize;
  sun.shadow.mapSize.set(sSize, sSize);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 128;
  const d = 28;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 2.8;
  // Refresh only the directional shadow map at a bounded cadence.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  let shadowElapsed = 0;
  let lastShadowFocus = null;
  scene.add(sun);
  scene.add(sun.target);

  // Cool valley rim light separating silhouettes from wet cliffs and dark spruce trees
  const rim = new THREE.DirectionalLight(0x7ca6c4, 0.78);
  rim.position.set(-36, 20, -45);
  scene.add(rim);

  // Apply verified Poly Haven CC0 HDRI via PMREMGenerator for authentic PBR reflections
  let pmrem = null;
  let envRT = null;
  let disposed = false;
  const environmentReady = assetManager.loadHDRI('./public/assets/hdri/mountain_sky_1k.hdr')
    .then((hdrTex) => {
      if (disposed) return 'disposed';
      pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      envRT = pmrem.fromEquirectangular(hdrTex);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.85;
      scene.background = envRT.texture;
      scene.backgroundBlurriness = 0.09;
      scene.backgroundIntensity = 0.50;
      pmrem.dispose();
      pmrem = null;
      return 'ready';
    })
    .catch((err) => {
      console.warn('[Lighting] HDRI fallback to solid sky color:', err.message);
      return 'fallback';
    });

  // Grounded atmospheric drizzle / mist particles
  const maxRain = 900;
  let rainCount = Math.min(maxRain, qualityManager.profile.rainCount);
  let weatherIntensity = 0.8;
  const rainGeo = new THREE.BufferGeometry();
  const rainPositions = new Float32Array(maxRain * 6);
  for (let i = 0; i < maxRain; i++) {
    const j = i * 6;
    const x = (Math.random() - 0.5) * 34, y = Math.random() * 18, z = (Math.random() - 0.5) * 34;
    rainPositions.set([x, y, z, x + 0.035, y + 0.34, z], j);
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3).setUsage(THREE.DynamicDrawUsage));
  rainGeo.setDrawRange(0, rainCount * 2);
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xc8d8e2,
    transparent: true,
    opacity: 0.34,
    depthWrite: false
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible = qualityManager.presetKey !== 'low';
  scene.add(rain);

  // Subtle sun-shaft planes through valley mist
  const shaftGeo = new THREE.PlaneGeometry(8.5, 30);
  const shaftCanvas = document.createElement('canvas');
  shaftCanvas.width = 64;
  shaftCanvas.height = 128;
  const sCtx = shaftCanvas.getContext('2d');
  const grad = sCtx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, 'rgba(255, 224, 178, 0.25)');
  grad.addColorStop(0.55, 'rgba(255, 214, 168, 0.09)');
  grad.addColorStop(1, 'rgba(255, 214, 168, 0.0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 64, 128);
  const hMask = sCtx.createLinearGradient(0, 0, 64, 0);
  hMask.addColorStop(0, 'rgba(0,0,0,0)');
  hMask.addColorStop(0.5, 'rgba(0,0,0,1)');
  hMask.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.globalCompositeOperation = 'destination-in';
  sCtx.fillStyle = hMask;
  sCtx.fillRect(0, 0, 64, 128);
  const shaftTex = new THREE.CanvasTexture(shaftCanvas);
  const shaftMat = new THREE.MeshBasicMaterial({
    map: shaftTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });

  const shafts = new THREE.Group();
  const shaftCoords = [
    [6, 13, -10, -0.35],
    [-4, 16, -34, -0.32],
    [8, 18, -68, -0.36],
    [-6, 15, -94, -0.30],
    [-34, 16, -196, -0.34]
  ];
  for (const [x, y, z, rz] of shaftCoords) {
    const m = new THREE.Mesh(shaftGeo, shaftMat);
    m.position.set(x, y, z);
    m.rotation.set(0.08, -0.3, rz);
    shafts.add(m);
  }
  shafts.visible = qualityManager.presetKey !== 'low';
  scene.add(shafts);

  // Low drifting valley mist banks (huge atmospheric depth lift, zero shadow cost)
  const mistTex = createSoftMistTexture();
  const mistGeo = new THREE.PlaneGeometry(38, 14);
  const mistMat = new THREE.MeshBasicMaterial({
    map: mistTex || null,
    color: 0xa6bcc9,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const mistGroup = new THREE.Group();
  const mistAnchors = [
    [-6, 2.2, -26, 0.2],
    [12, 2.6, -54, -0.4],
    [-22, 3.0, -78, 0.5],
    [28, 1.4, -124, -0.2],
    [-48, 2.4, -186, 0.3],
    [32, 3.8, -246, -0.3],
    [0, -9.0, -325, 0.1],
    [-26, 2.2, -378, 0.4]
  ];
  const mistNodes = mistAnchors.map(([x, y, z, ry], i) => {
    const m = new THREE.Mesh(mistGeo, mistMat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    m.scale.set(0.9 + (i % 3) * 0.25, 0.85 + (i % 2) * 0.3, 1);
    mistGroup.add(m);
    return { mesh: m, baseX: x, phase: i * 1.1 };
  });
  mistGroup.visible = qualityManager.presetKey !== 'low';
  scene.add(mistGroup);

  // Subtle floating forest/rain mist motes following player (adds cinematic air density)
  const moteCount = 90;
  const moteTex = createMoteTexture();
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 28;
    motePos[i * 3 + 1] = Math.random() * 8;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 28;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3).setUsage(THREE.DynamicDrawUsage));
  const moteMat = new THREE.PointsMaterial({
    map: moteTex || null,
    color: 0xd4e2ea,
    size: 0.18,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    sizeAttenuation: true
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  motes.frustumCulled = false;
  motes.visible = qualityManager.presetKey !== 'low';
  scene.add(motes);

  let interiorFactor = 0;
  const unsub = qualityManager.onChange((key, p) => {
    scene.fog.density = p.fogDensity * (0.9 + weatherIntensity * 0.35);
    rainCount = Math.min(maxRain, p.rainCount);
    rainGeo.setDrawRange(0, rainCount * 2);
    sun.castShadow = p.shadows && !qualityManager.isSoftwareGl;
    if (sun.shadow.mapSize.width !== p.shadowSize) {
      sun.shadow.mapSize.set(p.shadowSize, p.shadowSize);
      if (sun.shadow.map) {
        sun.shadow.map.dispose();
        sun.shadow.map = null;
      }
    }
    sun.shadow.needsUpdate = true;
    lastShadowFocus = null;
    rain.visible = key !== 'low' && weatherIntensity > 0;
    shafts.visible = key !== 'low' && interiorFactor < 0.95;
    mistGroup.visible = key !== 'low';
    motes.visible = key !== 'low';
  });

  return {
    environmentReady,
    sun,
    hemi,
    rim,
    rain,
    update(dt, focusPos, simTime) {
      shadowElapsed += dt;
      const moved = !lastShadowFocus || Math.hypot(focusPos.x - lastShadowFocus.x, focusPos.y - lastShadowFocus.y, focusPos.z - lastShadowFocus.z) > 0.75;
      if (sun.castShadow && (!lastShadowFocus || shadowElapsed >= 1 / 30 || moved)) {
        sun.position.set(focusPos.x + 34, focusPos.y + 30, focusPos.z + 18);
        sun.target.position.set(focusPos.x, focusPos.y, focusPos.z - 4);
        sun.target.updateMatrixWorld();
        sun.shadow.needsUpdate = true;
        lastShadowFocus = { x: focusPos.x, y: focusPos.y, z: focusPos.z };
        shadowElapsed = 0;
      }

      if (rain.visible && weatherIntensity > 0) {
        const attr = rainGeo.getAttribute('position');
        const arr = attr.array;
        for (let i = 0; i < rainCount; i++) {
          const j = i * 6;
          let y = arr[j + 1] - dt * 13.5;
          let x = arr[j] - dt * 1.4;
          if (y < -2) {
            y = 16;
            x = (Math.random() - 0.5) * 34;
          }
          if (x < -17) x += 34;
          arr[j] = x;
          arr[j + 1] = y;
          arr[j + 3] = x + 0.035;
          arr[j + 4] = y + 0.34;
          arr[j + 5] = arr[j + 2];
        }
        attr.needsUpdate = true;
        rain.position.set(focusPos.x, focusPos.y, focusPos.z);
      }

      if (mistGroup.visible) {
        mistMat.opacity = (0.19 + weatherIntensity * 0.11) * (1 - interiorFactor * 0.65);
        for (const n of mistNodes) {
          n.mesh.position.x = n.baseX + Math.sin(simTime * 0.11 + n.phase) * 5.2;
        }
      }

      if (motes.visible) {
        const mAttr = moteGeo.getAttribute('position');
        const mArr = mAttr.array;
        for (let i = 0; i < moteCount; i++) {
          const k = i * 3;
          let y = mArr[k + 1] + Math.sin(simTime * 0.6 + i) * dt * 0.25;
          let x = mArr[k] - dt * 0.35;
          if (x < -14) x += 28;
          if (y < 0.2) y = 7.5;
          if (y > 8) y = 0.4;
          mArr[k] = x;
          mArr[k + 1] = y;
        }
        mAttr.needsUpdate = true;
        motes.position.set(focusPos.x, focusPos.y, focusPos.z);
      }

      if (shafts.visible) {
        shaftMat.opacity = (0.34 + Math.sin(simTime * 0.4) * 0.06) * (1 - interiorFactor);
      }
    },
    setWeatherIntensity(intensity) {
      weatherIntensity = THREE.MathUtils.clamp(intensity, 0, 1);
      rain.visible = qualityManager.presetKey !== 'low' && weatherIntensity > 0;
      rainMat.opacity = weatherIntensity * 0.42;
      scene.fog.density = qualityManager.profile.fogDensity * (0.9 + weatherIntensity * 0.35);
    },
    setInteriorFactor(factor) {
      interiorFactor = THREE.MathUtils.clamp(factor, 0, 1);
      shafts.visible = qualityManager.presetKey !== 'low' && interiorFactor < 0.95;
    },
    dispose() {
      disposed = true;
      unsub();
      if (pmrem) { pmrem.dispose(); pmrem = null; }
      if (envRT) { envRT.dispose(); envRT = null; }
      rainGeo.dispose();
      rainMat.dispose();
      shaftGeo.dispose();
      shaftMat.dispose();
      shaftTex.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      if (mistTex) mistTex.dispose();
      moteGeo.dispose();
      moteMat.dispose();
      if (moteTex) moteTex.dispose();
    }
  };
}
