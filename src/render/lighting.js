import * as THREE from 'three';

export function setupLighting(scene, renderer, assetManager, qualityManager) {
  // Grounded cinematic mountain overcast/golden break sky & valley mist
  const bgColor = new THREE.Color(0x526470);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0x566974, qualityManager.profile.fogDensity);

  // Subtle hemisphere fill: cool slate-blue sky vs damp moss/earth bounce
  const hemi = new THREE.HemisphereLight(0x9fb8c9, 0x353b2d, 0.92);
  scene.add(hemi);

  // Low-angle mountain sun breaking through clouds (warm amber key)
  const sun = new THREE.DirectionalLight(0xffd7a3, 2.15);
  sun.position.set(42, 34, 18);
  sun.castShadow = qualityManager.profile.shadows && !qualityManager.isSoftwareGl;
  const sSize = qualityManager.profile.shadowSize;
  sun.shadow.mapSize.set(sSize, sSize);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 140;
  const d = 34;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.00055;
  sun.shadow.normalBias = 0.032;
  // Refresh only the directional shadow map at a bounded cadence.
  sun.shadow.autoUpdate = false;
  sun.shadow.needsUpdate = true;
  let shadowElapsed = 0;
  let lastShadowFocus = null;
  scene.add(sun);
  scene.add(sun.target);

  // Subtle cool valley rim light to separate silhouettes from wet cliff walls
  const rim = new THREE.DirectionalLight(0x7ca3bd, 0.62);
  rim.position.set(-36, 20, -45);
  scene.add(rim);

  // Apply verified Poly Haven CC0 HDRI via PMREMGenerator for authentic PBR reflections
  let pmrem = null;
  let envRT = null;
  const environmentReady = assetManager.loadHDRI('./public/assets/hdri/mountain_sky_1k.hdr')
    .then((hdrTex) => {
      pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      envRT = pmrem.fromEquirectangular(hdrTex);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.72;
      // Use softly dimmed sky dome as background
      // Reuse the prefiltered cube atlas for the blurred sky and PBR reflections.
      scene.background = envRT.texture;
      scene.backgroundBlurriness = 0.08;
      scene.backgroundIntensity = 0.52;
      pmrem.dispose();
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
    rainPositions.set([x,y,z,x+0.035,y+0.34,z],j);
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
  const shaftGeo = new THREE.PlaneGeometry(8, 28);
  const shaftCanvas = document.createElement('canvas');
  shaftCanvas.width = 64;
  shaftCanvas.height = 128;
  const sCtx = shaftCanvas.getContext('2d');
  const grad = sCtx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, 'rgba(255, 224, 178, 0.22)');
  grad.addColorStop(0.55, 'rgba(255, 214, 168, 0.08)');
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
    opacity: 0.38,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });

  const shafts = new THREE.Group();
  const shaftCoords = [
    [6, 13, -10, -0.35],
    [-4, 16, -34, -0.32],
    [8, 18, -68, -0.36],
    [-6, 15, -94, -0.30]
  ];
  for (const [x, y, z, rz] of shaftCoords) {
    const m = new THREE.Mesh(shaftGeo, shaftMat);
    m.position.set(x, y, z);
    m.rotation.set(0.08, -0.3, rz);
    shafts.add(m);
  }
  scene.add(shafts);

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
    rain.visible = key !== 'low';
  });

  return {
    environmentReady,
    sun,
    hemi,
    rim,
    rain,
    update(dt, focusPos, simTime) {
      // Keep directional shadow frustum centered around active protagonist
      shadowElapsed += dt;
      const moved = !lastShadowFocus || Math.hypot(focusPos.x-lastShadowFocus.x,focusPos.y-lastShadowFocus.y,focusPos.z-lastShadowFocus.z)>0.75;
      if (sun.castShadow && (!lastShadowFocus || shadowElapsed >= 1/30 || moved)) {
        sun.position.set(focusPos.x + 34, focusPos.y + 30, focusPos.z + 18);
        sun.target.position.set(focusPos.x, focusPos.y, focusPos.z - 4);
        sun.target.updateMatrixWorld();
        sun.shadow.needsUpdate = true;
        lastShadowFocus = {x:focusPos.x,y:focusPos.y,z:focusPos.z};
        shadowElapsed = 0;
      }

      if (rain.visible && weatherIntensity>0) {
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

      shaftMat.opacity = 0.30 + Math.sin(simTime * 0.4) * 0.05;
    },
    setWeatherIntensity(intensity) {
      weatherIntensity = THREE.MathUtils.clamp(intensity, 0, 1);
      rain.visible=qualityManager.presetKey!=='low'&&weatherIntensity>0;
      rainMat.opacity = weatherIntensity * 0.42;
      scene.fog.density = qualityManager.profile.fogDensity * (0.9 + weatherIntensity * 0.35);
    },
    dispose() {
      unsub();
      if (envRT) envRT.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      shaftGeo.dispose();
      shaftMat.dispose();
      shaftTex.dispose();
    }
  };
}
