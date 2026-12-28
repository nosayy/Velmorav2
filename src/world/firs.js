import * as THREE from 'three';

const _hasDom = typeof document !== 'undefined';
const _windUniforms = { uWindTime: { value: 0 }, uWindStrength: { value: 1.0 } };

let _cachedTextures = null;

function createSpruceBoughTextures() {
  if (!_hasDom) return { map: null, bumpMap: null };
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  ctx.clearRect(0, 0, w, h);

  // Deterministic pseudo-random helper so every session looks identical.
  let seed = 13379;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Draw central woody stem running from bottom (trunk mount) to top tip.
  const cx = w * 0.5;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3d2c1e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx, h - 8);
  ctx.quadraticCurveTo(cx + 4, h * 0.52, cx - 2, 26);
  ctx.stroke();

  // Draw layered radiating side-shoots & individual spruce needle clusters (dark base -> brighter outer tips).
  const shootCount = 19;
  for (let i = 0; i < shootCount; i++) {
    const t = i / (shootCount - 1); // 0 = trunk base, 1 = tip
    const baseY = h - 24 - t * (h - 62);
    const maxLen = (1 - Math.pow(t, 1.35)) * (w * 0.44) + 26;
    const sides = t > 0.9 ? [0] : [-1, 1];
    for (const side of sides) {
      const len = maxLen * (0.78 + rand() * 0.34);
      const angle = side === 0
        ? -Math.PI * 0.5 + (rand() - 0.5) * 0.2
        : -Math.PI * 0.5 + side * (0.72 + (1 - t) * 0.48 + (rand() - 0.5) * 0.14);
      const ex = cx + Math.cos(angle) * len;
      const ey = baseY + Math.sin(angle) * len;

      // Woody twig
      ctx.strokeStyle = '#3b2b1d';
      ctx.lineWidth = Math.max(2, 5.5 * (1 - t * 0.6));
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      // Dense needles along each twig
      const needles = Math.floor(28 + len * 0.28);
      for (let n = 0; n < needles; n++) {
        const nt = n / Math.max(1, needles - 1);
        const nx = cx + (ex - cx) * nt;
        const ny = baseY + (ey - baseY) * nt;
        const nSide = n % 2 === 0 ? 1 : -1;
        const nLen = (13 + rand() * 17) * (1 - nt * 0.45) * (0.78 + 0.32 * (1 - t));
        const nAng = angle + nSide * (0.52 + rand() * 0.55);
        const tipX = nx + Math.cos(nAng) * nLen;
        const tipY = ny + Math.sin(nAng) * nLen;

        // Inner shadows darker, outer tips slightly brighter damp blue-green/olive
        const exposure = Math.min(1, t * 0.55 + nt * 0.45);
        const r = Math.round(24 + exposure * 36 + rand() * 10);
        const g = Math.round(44 + exposure * 52 + rand() * 14);
        const b = Math.round(28 + exposure * 24 + rand() * 10);
        ctx.strokeStyle = `rgb(${r},${g},${b})`;
        ctx.lineWidth = 3.2 + rand() * 2.2;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();
      }
    }
  }

  // Secondary filler sub-sprays near center stem so boughs read thick and volumetric.
  for (let i = 0; i < 120; i++) {
    const t = rand();
    const y = h - 32 - t * (h - 72);
    const spread = (1 - t * 0.72) * 115;
    const x = cx + (rand() - 0.5) * 2 * spread;
    const len = 14 + rand() * 18;
    const a = -Math.PI * 0.5 + (rand() - 0.5) * 1.9;
    const r = Math.round(20 + t * 24 + rand() * 8);
    const g = Math.round(38 + t * 38 + rand() * 12);
    const b = Math.round(24 + t * 18 + rand() * 8);
    ctx.strokeStyle = `rgb(${r},${g},${b})`;
    ctx.lineWidth = 3.8 + rand() * 2.0;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.needsUpdate = true;

  return { map, bumpMap: null };
}

function createFurrowedBarkTextures() {
  if (!_hasDom) return { map: null, bumpMap: null };
  const w = 256;
  const h = 512;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = w;
  diffCanvas.height = h;
  const dCtx = diffCanvas.getContext('2d');
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');
  if (!dCtx || !bCtx) return { map: null, bumpMap: null };

  dCtx.fillStyle = '#473628';
  dCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, w, h);

  let seed = 4421;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 240; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const bw = 2 + rand() * 8;
    const bh = 36 + rand() * 140;
    const isCrevice = i % 3 === 0;
    if (isCrevice) {
      dCtx.fillStyle = `rgba(26, 18, 12, ${0.42 + rand() * 0.35})`;
      bCtx.fillStyle = `rgba(24, 24, 24, ${0.5 + rand() * 0.35})`;
    } else {
      const tone = 72 + Math.floor(rand() * 36);
      dCtx.fillStyle = `rgba(${tone}, ${Math.floor(tone * 0.78)}, ${Math.floor(tone * 0.58)}, 0.42)`;
      bCtx.fillStyle = `rgba(205, 205, 205, 0.36)`;
    }
    dCtx.fillRect(x, y, bw, bh);
    bCtx.fillRect(x, y, bw, bh);
    if (y + bh > h) {
      dCtx.fillRect(x, y - h, bw, bh);
      bCtx.fillRect(x, y - h, bw, bh);
    }
  }

  // Subtle green lichen speckles along damp side
  for (let i = 0; i < 55; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 3 + rand() * 8;
    dCtx.fillStyle = `rgba(74, 92, 62, ${0.14 + rand() * 0.16})`;
    dCtx.beginPath();
    dCtx.ellipse(x, y, r, r * 0.6, rand() * Math.PI, 0, Math.PI * 2);
    dCtx.fill();
  }

  // Damp darkened root collar at bottom
  const g = dCtx.createLinearGradient(0, h * 0.72, 0, h);
  g.addColorStop(0, 'rgba(20, 22, 16, 0)');
  g.addColorStop(1, 'rgba(16, 19, 13, 0.58)');
  dCtx.fillStyle = g;
  dCtx.fillRect(0, h * 0.72, w, h * 0.28);

  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function getSharedTextures() {
  if (!_cachedTextures) {
    _cachedTextures = {
      bough: createSpruceBoughTextures(),
      bark: createFurrowedBarkTextures()
    };
  }
  return _cachedTextures;
}

/**
 * Advances gentle wind sway across all instanced spruce crowns (zero GC).
 */
export function updateFirsWind(timeSec) {
  _windUniforms.uWindTime.value = timeSec || 0;
}

/**
 * Builds realistic layered drooping spruce-bough geometry (alpha-cutout cards + vertex AO)
 * plus a tapered bark trunk. Renders as just 2 InstancedMesh draw calls total!
 */
export function firAssets({ isLow = false } = {}) {
  const { bough, bark } = getSharedTextures();

  // Tapered organic spruce trunk with slight root flare
  const trunkProfile = [
    new THREE.Vector2(0.42, 0.0),
    new THREE.Vector2(0.32, 0.45),
    new THREE.Vector2(0.24, 2.2),
    new THREE.Vector2(0.16, 4.8),
    new THREE.Vector2(0.08, 7.6),
    new THREE.Vector2(0.03, 9.2)
  ];
  const trunkGeo = new THREE.LatheGeometry(trunkProfile, isLow ? 6 : 9);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: bark.map ? 0xffffff : 0x453528,
    map: bark.map || null,
    bumpMap: bark.bumpMap || null,
    bumpScale: 0.09,
    roughness: 0.94,
    metalness: 0.01
  });

  // Layered arched drooping branch whorls using alpha-tested spruce-bough cards
  const tiers = isLow
    ? [
        { y: 1.35, r: 2.45, len: 2.75, w: 2.0, count: 4, droop: 0.62 },
        { y: 2.65, r: 2.15, len: 2.45, w: 1.78, count: 4, droop: 0.54 },
        { y: 4.15, r: 1.75, len: 2.05, w: 1.5, count: 4, droop: 0.42 },
        { y: 5.65, r: 1.35, len: 1.62, w: 1.22, count: 3, droop: 0.30 },
        { y: 7.15, r: 0.9, len: 1.15, w: 0.88, count: 3, droop: 0.16 }
      ]
    : [
        { y: 1.15, r: 2.65, len: 3.05, w: 2.18, count: 6, droop: 0.68 },
        { y: 2.05, r: 2.48, len: 2.86, w: 2.06, count: 6, droop: 0.62 },
        { y: 2.95, r: 2.26, len: 2.62, w: 1.88, count: 6, droop: 0.55 },
        { y: 3.85, r: 2.0, len: 2.34, w: 1.70, count: 5, droop: 0.48 },
        { y: 4.75, r: 1.74, len: 2.04, w: 1.48, count: 5, droop: 0.40 },
        { y: 5.65, r: 1.42, len: 1.70, w: 1.24, count: 5, droop: 0.32 },
        { y: 6.55, r: 1.08, len: 1.34, w: 1.0, count: 4, droop: 0.22 },
        { y: 7.45, r: 0.76, len: 1.0, w: 0.78, count: 4, droop: 0.10 },
        { y: 8.35, r: 0.42, len: 0.72, w: 0.56, count: 3, droop: -0.08 }
      ];

  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];
  let vOff = 0;

  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let ti = 0; ti < tiers.length; ti++) {
    const tier = tiers[ti];
    const hNorm = ti / Math.max(1, tiers.length - 1);
    const yawOffset = ti * 1.13 + (rand() - 0.5) * 0.45;
    for (let bi = 0; bi < tier.count; bi++) {
      const a = yawOffset + (bi / tier.count) * Math.PI * 2 + (rand() - 0.5) * 0.32;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const sideX = -sinA;
      const sideZ = cosA;

      const len = tier.len * (0.72 + rand() * 0.48);
      const halfW = tier.w * 0.5 * (0.78 + rand() * 0.44);
      const yBase = tier.y + (rand() - 0.5) * 0.52;
      const droop = tier.droop + (rand() - 0.5) * 0.14;
      const vCurl = 0.22 + (1 - hNorm) * 0.18;

      // 3x2 curved arched quad strip per bough (inner root -> mid arch -> drooping tip)
      const segs = 2;
      for (let s = 0; s <= segs; s++) {
        const t = s / segs; // 0 = trunk, 1 = outer tip
        const dist = 0.1 + t * len;
        const yDrop = -Math.pow(t, 1.32) * droop * len * 0.5 + Math.sin(t * Math.PI) * 0.14;
        const midX = cosA * dist;
        const midZ = sinA * dist;
        const midY = yBase + yDrop;

        // Softened inner AO so bough undersides stay lush dark green rather than crushing to black
        const ao = THREE.MathUtils.clamp(0.58 + t * 0.36 + hNorm * 0.18, 0.52, 1.05);
        const rC = ao * (0.94 + hNorm * 0.06);
        const gC = ao * (1.02 + hNorm * 0.03);
        const bC = ao * 0.94;

        positions.push(
          midX - sideX * halfW, midY - vCurl, midZ - sideZ * halfW,
          midX,                 midY + vCurl * 0.55, midZ,
          midX + sideX * halfW, midY - vCurl, midZ + sideZ * halfW
        );
        uvs.push(
          0.0, t,
          0.5, t,
          1.0, t
        );
        colors.push(
          rC * 0.92, gC * 0.92, bC * 0.92,
          rC * 1.04, gC * 1.04, bC * 1.04,
          rC * 0.92, gC * 0.92, bC * 0.92
        );
      }

      for (let s = 0; s < segs; s++) {
        const row0 = vOff + s * 3;
        const row1 = row0 + 3;
        indices.push(
          row0, row0 + 1, row1,
          row0 + 1, row1 + 1, row1,
          row0 + 1, row0 + 2, row1 + 1,
          row0 + 2, row1 + 2, row1 + 1
        );
      }
      vOff += (segs + 1) * 3;
    }
  }

  // Crown spire tip crossed cards
  const spireBase = 7.9;
  const spireH = 2.1;
  const spireW = 0.62;
  for (let p = 0; p < 2; p++) {
    const a = p * (Math.PI * 0.5);
    const sx = Math.cos(a) * spireW;
    const sz = Math.sin(a) * spireW;
    positions.push(
      -sx, spireBase, -sz,
      sx, spireBase, sz,
      -sx * 0.35, spireBase + spireH, -sz * 0.35,
      sx * 0.35, spireBase + spireH, sz * 0.35
    );
    uvs.push(0.15, 0.0, 0.85, 0.0, 0.28, 1.0, 0.72, 1.0);
    colors.push(
      0.85, 0.9, 0.84,
      0.85, 0.9, 0.84,
      1.05, 1.08, 1.02,
      1.05, 1.08, 1.02
    );
    indices.push(vOff, vOff + 1, vOff + 2, vOff + 1, vOff + 3, vOff + 2);
    vOff += 4;
  }

  const foliageGeo = new THREE.BufferGeometry();
  foliageGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  foliageGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  foliageGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  foliageGeo.setIndex(indices);
  foliageGeo.computeVertexNormals();
  // Blend foliage normals outward & upward (classic vegetation lighting trick to eliminate harsh dark underside bands)
  const fNorm = foliageGeo.attributes.normal;
  const fPos = foliageGeo.attributes.position;
  for (let i = 0; i < fNorm.count; i++) {
    const px = fPos.getX(i), py = fPos.getY(i) - 4.0, pz = fPos.getZ(i);
    const len = Math.hypot(px, py, pz) || 1;
    const ox = px / len, oy = Math.max(0.35, py / len * 0.5 + 0.65), oz = pz / len;
    const oLen = Math.hypot(ox, oy, oz) || 1;
    fNorm.setXYZ(i, ox / oLen, oy / oLen, oz / oLen);
  }
  fNorm.needsUpdate = true;

  const foliageMat = new THREE.MeshStandardMaterial({
    color: bough.map ? 0xc2d4bd : 0x2f4331,
    map: bough.map || null,
    vertexColors: true,
    alphaTest: bough.map ? 0.38 : 0.0,
    roughness: 0.88,
    metalness: 0.01,
    side: THREE.DoubleSide
  });

  // Subtle organic wind sway driven by shared uWindTime uniform
  foliageMat.customProgramCacheKey = () => 'velmora_spruce_wind_v1';
  foliageMat.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = _windUniforms.uWindTime;
    shader.uniforms.uWindStrength = _windUniforms.uWindStrength;
    shader.vertexShader =
      `uniform float uWindTime;\nuniform float uWindStrength;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float windH = clamp((position.y - 1.4) / 7.5, 0.0, 1.0);
         float phase = uWindTime * 1.45 + position.x * 0.65 + position.z * 0.55;
         #ifdef USE_INSTANCING
           phase += instanceMatrix[3].x * 0.27 + instanceMatrix[3].z * 0.31;
         #endif
         float gust = (sin(phase) * 0.65 + sin(phase * 2.13 + 1.2) * 0.35) * windH * windH * 0.14 * uWindStrength;
         transformed.x += gust;
         transformed.z += gust * 0.55;`
      );
  };

  return { trunkGeo, trunkMat, foliageGeo, foliageMat };
}
