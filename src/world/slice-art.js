import * as THREE from 'three';
import { CONFIG } from '../core/config.js';
import { firAssets, updateFirsWind } from './firs.js';
import { sampleChapterHeight } from './terrain.js?v=049';

// Shared unit geometries with uv1 copied for Three.js r170 aoMap compatibility.
function withUv1(geo) {
  if (geo.attributes.uv && !geo.attributes.uv1) {
    geo.setAttribute('uv1', geo.attributes.uv.clone());
  }
  return geo;
}
export const UNIT_BOX = withUv1(new THREE.BoxGeometry(1, 1, 1));
export const UNIT_CYL = withUv1(new THREE.CylinderGeometry(1, 1, 1, 12));
export const UNIT_CYL_LOW = withUv1(new THREE.CylinderGeometry(1, 1, 1, 8));
export const UNIT_PLANE = withUv1(new THREE.PlaneGeometry(1, 1));

const _hasDom = typeof document !== 'undefined';
const _grassUniforms = { uGrassTime: { value: 0 } };
const _waterUniforms = { uWaterTime: { value: 0 } };

function makeCanvasTexture(width, height, drawFn, { isColor = true, repeatX = 1, repeatY = 1, wrap = true } = {}) {
  if (!_hasDom) return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeSeededRand(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createWaterRippleNormal() {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * Math.PI * 2;
      const v = (y / size) * Math.PI * 2;
      const nx = 0.14 * Math.cos(u * 3 + v * 5) + 0.08 * Math.sin(u * 7 - v * 2) + 0.05 * Math.cos(u * 13 + v * 11);
      const ny = 0.21 * Math.cos(v * 5 + u * 3) + 0.07 * Math.sin(v * 9 - u * 4) + 0.04 * Math.sin(v * 15 - u * 9);
      const nz = Math.sqrt(Math.max(0.01, 1 - nx * nx - ny * ny));
      const i = (y * size + x) * 4;
      data[i] = Math.round((nx + 1) * 127.5);
      data[i + 1] = Math.round((ny + 1) * 127.5);
      data[i + 2] = Math.round((nz + 1) * 127.5);
      data[i + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(data, size, size);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 2);
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function createCorrugatedSet() {
  const ribs = 16;
  const rand = makeSeededRand(2049);
  const map = makeCanvasTexture(512, 512, (ctx, w, h) => {
    const step = w / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * step;
      const g = ctx.createLinearGradient(x, 0, x + step, 0);
      g.addColorStop(0, '#333b3e');
      g.addColorStop(0.28, '#5f696b');
      g.addColorStop(0.5, '#727b7d');
      g.addColorStop(0.75, '#4c5456');
      g.addColorStop(1, '#2b3133');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, step, h);
    }
    // Fine zinc galvanization grain
    for (let i = 0; i < 650; i++) {
      const x = rand() * w, y = rand() * h;
      ctx.fillStyle = i % 2 ? 'rgba(220,228,232,0.05)' : 'rgba(22,26,28,0.08)';
      ctx.fillRect(x, y, 2 + rand() * 5, 2 + rand() * 5);
    }
    // Realistic vertical rust drips & bolted overlaps
    ctx.fillStyle = 'rgba(24,26,26,0.45)';
    ctx.fillRect(0, h * 0.49, w, 4);
    for (let i = 0; i < 65; i++) {
      const rx = rand() * w;
      const ry = rand() * h;
      const rh = 36 + rand() * 140;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(118, 66, 36, 0.28)' : 'rgba(30, 28, 26, 0.2)';
      ctx.fillRect(rx, ry, 2 + rand() * 7, rh);
    }
  }, { isColor: true, repeatX: 3, repeatY: 2 });

  const bumpMap = makeCanvasTexture(512, 512, (ctx, w, h) => {
    const step = w / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * step;
      const g = ctx.createLinearGradient(x, 0, x + step, 0);
      g.addColorStop(0, '#282828');
      g.addColorStop(0.5, '#f0f0f0');
      g.addColorStop(1, '#282828');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, step, h);
    }
    ctx.fillStyle = '#0c0c0c';
    ctx.fillRect(0, h * 0.49, w, 4);
  }, { isColor: false, repeatX: 3, repeatY: 2 });

  const roughnessMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#848484';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(220,220,220,0.4)' : 'rgba(70,70,70,0.28)';
      ctx.fillRect(rand() * w, rand() * h, 4 + rand() * 10, 24 + rand() * 80);
    }
  }, { isColor: false, repeatX: 3, repeatY: 2 });

  return { map, bumpMap, roughnessMap };
}

function createConcreteSet() {
  const rand = makeSeededRand(7813);
  const map = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6c726f';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) {
      const x = rand() * w, y = rand() * h;
      const s = 2 + rand() * 7;
      const tone = 82 + Math.floor(rand() * 52);
      ctx.fillStyle = `rgba(${tone},${tone + 2},${tone - 1},${0.18 + rand() * 0.22})`;
      ctx.fillRect(x, y, s, s);
    }
    // Formwork panel seams & tie-rod holes
    ctx.strokeStyle = 'rgba(34, 38, 36, 0.48)';
    ctx.lineWidth = 3;
    for (let y = 0; y < h; y += 128) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let x = 0; x < w; x += 256) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(28, 31, 30, 0.6)';
    for (let y = 64; y < h; y += 128) {
      for (let x = 64; x < w; x += 128) {
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Vertical rain streaks & damp mossy base
    for (let i = 0; i < 48; i++) {
      const sx = rand() * w;
      const sh = 60 + rand() * 240;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(46, 58, 42, 0.22)' : 'rgba(32, 36, 34, 0.16)';
      ctx.fillRect(sx, 0, 3 + rand() * 10, sh);
    }
    const g = ctx.createLinearGradient(0, h * 0.62, 0, h);
    g.addColorStop(0, 'rgba(32, 42, 32, 0)');
    g.addColorStop(1, 'rgba(24, 34, 24, 0.54)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);
  }, { isColor: true, repeatX: 1, repeatY: 1 });

  const bumpMap = makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      const tone = 80 + Math.floor(rand() * 105);
      ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 5, 2 + rand() * 5);
    }
    ctx.strokeStyle = '#202020';
    ctx.lineWidth = 4;
    for (let y = 0; y < h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    for (let x = 0; x < w; x += 256) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  }, { isColor: false, repeatX: 1, repeatY: 1 });

  const roughnessMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dcdcdc';
    ctx.fillRect(0, 0, w, h);
    // Damp darkened base is noticeably shinier when wet
    const g = ctx.createLinearGradient(0, h * 0.55, 0, h);
    g.addColorStop(0, 'rgba(100,100,100,0)');
    g.addColorStop(1, 'rgba(65,65,65,0.68)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(110,110,110,0.35)';
      ctx.fillRect(rand() * w, 0, 2 + rand() * 8, 40 + rand() * 160);
    }
  }, { isColor: false, repeatX: 1, repeatY: 1 });

  return { map, bumpMap, roughnessMap };
}

function createCanvasFabricSet() {
  const rand = makeSeededRand(5591);
  const map = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5e644f';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 ? 'rgba(30,32,24,0.14)' : 'rgba(220,218,195,0.06)';
      ctx.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = x % 8 ? 'rgba(30,32,24,0.12)' : 'rgba(215,214,190,0.05)';
      ctx.fillRect(x, 0, 2, h);
    }
    // Stitched seam lines & subtle dirt blotches
    ctx.strokeStyle = 'rgba(36,34,26,0.5)';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, h * 0.5); ctx.lineTo(w, h * 0.5); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = `rgba(38,34,24,${0.08 + rand() * 0.1})`;
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 14 + rand() * 26, 8 + rand() * 18, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    // Damp wet edge near bottom
    const g = ctx.createLinearGradient(0, h * 0.72, 0, h);
    g.addColorStop(0, 'rgba(26,28,22,0)');
    g.addColorStop(1, 'rgba(22,24,18,0.45)');
    ctx.fillStyle = g;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
  }, { isColor: true, repeatX: 2, repeatY: 1 });

  const bumpMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      ctx.fillStyle = y % 8 ? '#6e6e6e' : '#959595';
      ctx.fillRect(0, y, w, 2);
    }
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = x % 8 ? 'rgba(60,60,60,0.4)' : 'rgba(180,180,180,0.3)';
      ctx.fillRect(x, 0, 2, h);
    }
  }, { isColor: false, repeatX: 2, repeatY: 1 });

  return { map, bumpMap };
}

function createWeatheredMetalSet(baseHex, rustAmount = 0.3) {
  const rand = makeSeededRand(baseHex);
  const map = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#' + baseHex.toString(16).padStart(6, '0');
    ctx.fillRect(0, 0, w, h);
    // Directional brushed wear streaks
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.075)';
      ctx.fillRect(rand() * w, rand() * h, 18 + rand() * 80, 1 + rand() * 2);
    }
    // Rust & oil oxidation patches
    const patches = Math.floor(65 * rustAmount);
    for (let i = 0; i < patches; i++) {
      ctx.fillStyle = i % 3 === 0 ? 'rgba(98,48,26,0.34)' : 'rgba(62,36,22,0.24)';
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 6 + rand() * 22, 4 + rand() * 14, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { isColor: true, repeatX: 2, repeatY: 2 });

  const roughnessMap = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = rustAmount > 0.4 ? '#b8b8b8' : '#707070';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(235,235,235,0.28)' : 'rgba(55,55,55,0.24)';
      ctx.fillRect(rand() * w, rand() * h, 8 + rand() * 44, 2 + rand() * 10);
    }
  }, { isColor: false, repeatX: 2, repeatY: 2 });

  return { map, roughnessMap };
}

function createHazardTex() {
  return makeCanvasTexture(128, 64, (ctx, w, h) => {
    ctx.fillStyle = '#c8963e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#262724';
    for (let x = -h; x < w + h; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 14, 0);
      ctx.lineTo(x + 14 - h * 0.7, h);
      ctx.lineTo(x - h * 0.7, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(38, 34, 28, 0.25)';
    ctx.fillRect(0, 0, w, h);
  }, { isColor: true, repeatX: 2, repeatY: 1 });
}

function createLogEndTex() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2;
    ctx.fillStyle = '#8d6c47';
    ctx.fillRect(0, 0, w, h);
    for (let r = w * 0.48; r > 6; r -= 7.5) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = r % 15 < 7.5 ? 'rgba(78, 52, 28, 0.58)' : 'rgba(182, 146, 102, 0.44)';
      ctx.lineWidth = 3.2;
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(42, 28, 16, 0.55)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 76, cy + 40);
    ctx.moveTo(cx, cy); ctx.lineTo(cx - 56, cy + 64);
    ctx.moveTo(cx, cy); ctx.lineTo(cx + 12, cy - 82);
    ctx.stroke();
  }, { isColor: true, repeatX: 1, repeatY: 1 });
}

function createBarkSet() {
  const rand = makeSeededRand(3311);
  const map = makeCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4c3827';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      const x = rand() * w, y = rand() * h;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(32, 22, 14, 0.56)' : 'rgba(104, 79, 55, 0.34)';
      ctx.fillRect(x, y, 2 + rand() * 7, 28 + rand() * 110);
    }
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = 'rgba(72, 92, 58, 0.16)';
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 4 + rand() * 9, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { isColor: true, repeatX: 2, repeatY: 1 });

  const bumpMap = makeCanvasTexture(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#242424' : '#cccccc';
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 7, 28 + rand() * 110);
    }
  }, { isColor: false, repeatX: 2, repeatY: 1 });

  return { map, bumpMap };
}

function createSawdustTex() {
  const rand = makeSeededRand(8123);
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a48352';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#bd9b66' : i % 3 === 1 ? '#7d5f37' : '#c9aa77';
      ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 4, 2 + rand() * 4);
    }
  }, { isColor: true, repeatX: 3, repeatY: 3 });
}

function createGrassCardTexture() {
  const rand = makeSeededRand(6607);
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const blades = 26;
    for (let i = 0; i < blades; i++) {
      const bx = 22 + (i / (blades - 1)) * (w - 44) + (rand() - 0.5) * 14;
      const bh = h * (0.42 + rand() * 0.54);
      const lean = (rand() - 0.5) * 58;
      const bw = 7 + rand() * 6;
      const grad = ctx.createLinearGradient(bx, h, bx + lean, h - bh);
      const hueShift = rand() * 20;
      grad.addColorStop(0, `rgb(${Math.round(30 + hueShift * 0.4)}, ${Math.round(44 + hueShift * 0.5)}, 24)`);
      grad.addColorStop(0.55, `rgb(${Math.round(58 + hueShift)}, ${Math.round(86 + hueShift)}, ${Math.round(38 + hueShift * 0.4)})`);
      grad.addColorStop(1, `rgb(${Math.round(98 + hueShift)}, ${Math.round(122 + hueShift * 0.8)}, ${Math.round(52 + hueShift * 0.4)})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx - bw * 0.5, h);
      ctx.quadraticCurveTo(bx + lean * 0.42 - bw * 0.25, h - bh * 0.58, bx + lean, h - bh);
      ctx.quadraticCurveTo(bx + lean * 0.48 + bw * 0.25, h - bh * 0.58, bx + bw * 0.5, h);
      ctx.closePath();
      ctx.fill();
    }
  }, { isColor: true, wrap: false });
}

function createContactShadowTexture() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    const cx = w * 0.5, cy = h * 0.5;
    const g = ctx.createRadialGradient(cx, cy, w * 0.06, cx, cy, w * 0.48);
    g.addColorStop(0, 'rgba(10, 12, 10, 0.72)');
    g.addColorStop(0.55, 'rgba(10, 12, 10, 0.32)');
    g.addColorStop(1, 'rgba(10, 12, 10, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { isColor: true, wrap: false });
}

function createFlameSpriteTexture() {
  return makeCanvasTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.76, 6, w * 0.5, h * 0.58, w * 0.54);
    g.addColorStop(0, 'rgba(255, 248, 200, 0.98)');
    g.addColorStop(0.28, 'rgba(255, 178, 68, 0.9)');
    g.addColorStop(0.62, 'rgba(232, 86, 20, 0.55)');
    g.addColorStop(1, 'rgba(140, 26, 6, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.06);
    ctx.bezierCurveTo(w * 0.95, h * 0.46, w * 0.92, h * 0.92, w * 0.5, h * 0.98);
    ctx.bezierCurveTo(w * 0.08, h * 0.92, w * 0.05, h * 0.46, w * 0.5, h * 0.06);
    ctx.fill();
  }, { isColor: true, wrap: false });
}

function createSmokeSpriteTexture() {
  return makeCanvasTexture(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.48);
    g.addColorStop(0, 'rgba(182, 190, 194, 0.45)');
    g.addColorStop(0.55, 'rgba(145, 155, 160, 0.18)');
    g.addColorStop(1, 'rgba(120, 130, 136, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { isColor: true, wrap: false });
}

/**
 * Shared material & prototype library for the Chapter 1 A–H preview.
 * Gracefully degrades to crisp PBR-configured fallback materials in headless Node tests.
 */
export function createSlicePalette(assetManager = null, { isLow = false } = {}) {
  const flatCache = new Map();
  const shadowMatCache = new Map();
  const disposables = [];
  const animators = [];

  const waterNormal = createWaterRippleNormal();
  const corrugatedSet = createCorrugatedSet();
  const concreteSet = createConcreteSet();
  const canvasSet = createCanvasFabricSet();
  const rustSet = createWeatheredMetalSet(0x4b3d33, 0.65);
  const steelSet = createWeatheredMetalSet(0x525b60, 0.22);
  const barkSet = createBarkSet();
  const hazardTex = createHazardTex();
  const logEndTex = createLogEndTex();
  const sawdustTex = createSawdustTex();
  const grassTex = createGrassCardTexture();
  const contactShadowTex = createContactShadowTexture();
  const flameTex = createFlameSpriteTexture();
  const smokeTex = createSmokeSpriteTexture();

  for (const t of [
    waterNormal,
    corrugatedSet.map, corrugatedSet.bumpMap, corrugatedSet.roughnessMap,
    concreteSet.map, concreteSet.bumpMap, concreteSet.roughnessMap,
    canvasSet.map, canvasSet.bumpMap,
    rustSet.map, rustSet.roughnessMap,
    steelSet.map, steelSet.roughnessMap,
    barkSet.map, barkSet.bumpMap,
    hazardTex, logEndTex, sawdustTex, grassTex, contactShadowTex, flameTex, smokeTex
  ]) {
    if (t) disposables.push(t);
  }

  function mat(color, roughness = 0.88, metalness = 0.04) {
    const key = `${color}|${roughness.toFixed(2)}|${metalness.toFixed(2)}`;
    if (!flatCache.has(key)) {
      const m = new THREE.MeshStandardMaterial({ color, roughness, metalness });
      flatCache.set(key, m);
      disposables.push(m);
    }
    return flatCache.get(key);
  }

  const wood = new THREE.MeshStandardMaterial({ color: 0x7b5f42, roughness: 0.88, metalness: 0.03 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x4d3a28, roughness: 0.92, metalness: 0.03 });
  const rock = new THREE.MeshStandardMaterial({ color: 0x7a7f76, roughness: 0.9, metalness: 0.04 });
  const rockMoss = new THREE.MeshStandardMaterial({ color: 0x7a7f76, roughness: 0.9, metalness: 0.04, vertexColors: true });
  const cliff = new THREE.MeshStandardMaterial({ color: 0x626865, roughness: 0.91, metalness: 0.05 });

  const concrete = new THREE.MeshStandardMaterial({
    color: concreteSet.map ? 0xffffff : 0x747a76,
    map: concreteSet.map || null,
    bumpMap: concreteSet.bumpMap || null,
    bumpScale: 0.08,
    roughnessMap: concreteSet.roughnessMap || null,
    roughness: 0.9,
    metalness: 0.04
  });

  const industrialFloor = new THREE.MeshStandardMaterial({ color: 0x777b76, roughness: 0.94, metalness: 0.02 });
  const gravelFloor = new THREE.MeshStandardMaterial({ color: 0x716b60, roughness: 0.96, metalness: 0.01 });
  disposables.push(industrialFloor, gravelFloor);

  const corrugated = new THREE.MeshStandardMaterial({
    color: corrugatedSet.map ? 0xffffff : 0x4c5455,
    map: corrugatedSet.map || null,
    bumpMap: corrugatedSet.bumpMap || null,
    bumpScale: 0.14,
    roughnessMap: corrugatedSet.roughnessMap || null,
    roughness: 0.56,
    metalness: 0.64
  });

  const hazard = new THREE.MeshStandardMaterial({
    color: hazardTex ? 0xffffff : 0xc8963e,
    map: hazardTex || null,
    roughness: 0.68,
    metalness: 0.14
  });

  const bark = new THREE.MeshStandardMaterial({
    color: barkSet.map ? 0xffffff : 0x553f2c,
    map: barkSet.map || null,
    bumpMap: barkSet.bumpMap || null,
    bumpScale: 0.11,
    roughness: 0.96,
    metalness: 0.02
  });

  const logEnd = new THREE.MeshStandardMaterial({
    color: logEndTex ? 0xffffff : 0x9b7950,
    map: logEndTex || null,
    roughness: 0.86,
    metalness: 0.02
  });

  const sawdust = new THREE.MeshStandardMaterial({
    color: sawdustTex ? 0xffffff : 0xa58352,
    map: sawdustTex || null,
    roughness: 0.98,
    metalness: 0.0
  });

  const rustSteel = new THREE.MeshStandardMaterial({
    color: rustSet.map ? 0xffffff : 0x4a3d34,
    map: rustSet.map || null,
    roughnessMap: rustSet.roughnessMap || null,
    roughness: 0.66,
    metalness: 0.66
  });

  const steel = new THREE.MeshStandardMaterial({
    color: steelSet.map ? 0xffffff : 0x525b60,
    map: steelSet.map || null,
    roughnessMap: steelSet.roughnessMap || null,
    roughness: 0.42,
    metalness: 0.84
  });

  const brass = new THREE.MeshStandardMaterial({ color: 0xc2934b, roughness: 0.30, metalness: 0.88 });
  const lanternGlass = new THREE.MeshStandardMaterial({
    color: 0xffd592,
    emissive: 0xff9b32,
    emissiveIntensity: 1.55,
    roughness: 0.22,
    metalness: 0.05
  });

  const tentCanvas = new THREE.MeshStandardMaterial({
    color: canvasSet.map ? 0xffffff : 0x676b56,
    map: canvasSet.map || null,
    bumpMap: canvasSet.bumpMap || null,
    bumpScale: 0.05,
    roughness: 0.92,
    metalness: 0.02,
    side: THREE.DoubleSide
  });

  const yellowPaint = new THREE.MeshStandardMaterial({ color: 0xb08b43, roughness: 0.84, metalness: 0.04 });

  // Enhanced water material: dark peat-slate alpine water + soft bank-edge UV feathering + Fresnel sky sheen
  const water = new THREE.MeshPhysicalMaterial({
    color: 0x13262c,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.45,
    clearcoatRoughness: 0.14,
    transmission: 0,
    normalMap: waterNormal,
    normalScale: new THREE.Vector2(0.32, 0.32),
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
    reflectivity: 0.82
  });
  water.customProgramCacheKey = () => 'velmora_water_feathered_v2';
  water.onBeforeCompile = (shader) => {
    shader.uniforms.uWaterTime = _waterUniforms.uWaterTime;
    shader.vertexShader =
      `varying vec3 vWaterWorldPos;\nvarying vec2 vWaterUv;\n` +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
         vWaterWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
         vWaterUv = uv;`
      );
    shader.fragmentShader =
      `uniform float uWaterTime;\nvarying vec3 vWaterWorldPos;\nvarying vec2 vWaterUv;\n` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `vec3 wView = normalize(cameraPosition - vWaterWorldPos);
         float wFres = pow(1.0 - max(0.0, wView.y), 3.2);
         float wShimmer = 0.5 + 0.5 * sin(vWaterWorldPos.x * 3.1 + uWaterTime * 1.7 + sin(vWaterWorldPos.z * 2.6 - uWaterTime * 1.3));
         // Smooth organic shoreline edge fade along cross-stream UV.x (prevents hard blue ribbon borders)
         float bankNoise = 0.06 * sin(vWaterWorldPos.z * 0.9 + vWaterWorldPos.x * 0.7);
         float edgeFade = smoothstep(0.0, 0.24, vWaterUv.x + bankNoise) * smoothstep(1.0, 0.76, vWaterUv.x - bankNoise);
         outgoingLight = mix(outgoingLight, vec3(0.16, 0.23, 0.28), wFres * 0.52);
         outgoingLight += vec3(0.025, 0.036, 0.042) * wShimmer * wFres;
         diffuseColor.a = clamp(mix(0.42, 0.84, wFres) * edgeFade, 0.0, 0.88);
         #include <opaque_fragment>`
      );
  };

  const grassMat = new THREE.MeshStandardMaterial({
    color: grassTex ? 0xcad6c2 : 0x3b5930,
    map: grassTex || null,
    alphaTest: grassTex ? 0.36 : 0,
    roughness: 0.88,
    metalness: 0.01,
    side: THREE.DoubleSide
  });
  grassMat.customProgramCacheKey = () => 'velmora_grass_wind_v1';
  grassMat.onBeforeCompile = (shader) => {
    shader.uniforms.uGrassTime = _grassUniforms.uGrassTime;
    shader.vertexShader =
      `uniform float uGrassTime;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         float gH = clamp(position.y / 0.55, 0.0, 1.0);
         float gPhase = uGrassTime * 2.1 + position.x * 1.3;
         #ifdef USE_INSTANCING
           gPhase += instanceMatrix[3].x * 0.45 + instanceMatrix[3].z * 0.39;
         #endif
         transformed.x += sin(gPhase) * gH * gH * 0.095;
         transformed.z += cos(gPhase * 0.83) * gH * gH * 0.055;`
      );
  };

  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: contactShadowTex || null,
    color: 0x050605,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  });

  const flameMat = new THREE.MeshBasicMaterial({
    map: flameTex || null,
    color: 0xffd28a,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide
  });

  const smokeMat = new THREE.MeshBasicMaterial({
    map: smokeTex || null,
    color: 0xaab5bc,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  disposables.push(
    wood, darkWood, rock, rockMoss, cliff, concrete, corrugated, hazard, bark, logEnd, sawdust,
    rustSteel, steel, brass, lanternGlass, tentCanvas, yellowPaint, water, grassMat,
    contactShadowMat, flameMat, smokeMat
  );

  // Hydrate shared PBR texture sets asynchronously when running in browser with AssetManager.
  const models = { boulder: null, barrel: null, fern: null, lantern: null, deadLog: null, pipes: null, crate: null, stump: null };
  let readyPromise = Promise.resolve();

  if (assetManager) {
    const loadTexInto = async (target, paths, opts, tint = 0xffffff) => {
      try {
        const pbr = await assetManager.loadPBRSet(paths, opts);
        if (pbr.map) target.map = pbr.map;
        if (pbr.normalMap) target.bumpMap = null;
        if (pbr.normalMap) {
          target.normalMap = pbr.normalMap;
          target.normalScale.copy(pbr.normalScale);
        }
        if (pbr.roughnessMap) target.roughnessMap = pbr.roughnessMap;
        if (pbr.aoMap) {
          target.aoMap = pbr.aoMap;
          target.aoMapIntensity = pbr.aoMapIntensity;
        }
        target.color.setHex(tint);
        target.needsUpdate = true;
        pbr.dispose?.();
      } catch {
        // Retain clean procedural fallback material
      }
    };

    const optModel = (url, label) =>
      assetManager.loadGLTF(url, { license: 'CC0 1.0 (Poly Haven)', label }).catch(() => null);

    const industrial = (id) => Object.fromEntries(['diff','nor','rough','ao'].map(k => [k, `./public/assets/textures/${id}_${k}.jpg`]));
    readyPromise = Promise.allSettled([
      ...(!isLow ? [
        loadTexInto(industrialFloor, industrial('concrete_floor_01'), { normalScale: 0.7, aoIntensity: 0.65 }),
        loadTexInto(gravelFloor, industrial('gravel_concrete_04'), { normalScale: 0.8, aoIntensity: 0.65 }),
        loadTexInto(concrete, industrial('concrete'), { normalScale: 0.8, aoIntensity: 0.65 }),
        loadTexInto(rustSteel, industrial('rusty_metal_04'), { normalScale: 0.75, aoIntensity: 0.65 }),
        loadTexInto(steel, industrial('rusty_metal_02'), { normalScale: 0.55, aoIntensity: 0.5 })
      ] : []),
      loadTexInto(wood, CONFIG.assets.textures.woodPlanks, { repeatX: 2, repeatY: 1, roughness: 0.85, normalScale: 1.25 }, 0xcab8a2),
      loadTexInto(darkWood, CONFIG.assets.textures.woodPlanks, { repeatX: 2, repeatY: 1, roughness: 0.91, normalScale: 1.3 }, 0x85705b),
      loadTexInto(rock, CONFIG.assets.textures.mossyRock, { repeatX: 2, repeatY: 2, roughness: 0.88, normalScale: 1.35 }, 0xd4d8d0),
      loadTexInto(rockMoss, CONFIG.assets.textures.mossyRock, { repeatX: 2, repeatY: 2, roughness: 0.88, normalScale: 1.35 }, 0xd4d8d0),
      loadTexInto(cliff, CONFIG.assets.textures.rockWall, { repeatX: 3, repeatY: 2, roughness: 0.9, normalScale: 1.45 }, 0xc8cbc7),
      ...(!isLow ? [optModel('./public/assets/models/modular_industrial_pipes_01/modular_industrial_pipes_01_1k.gltf', 'modular industrial pipes').then(g => { models.pipes = g; })] : []),
      ...(!isLow ? ['wooden_crate_01','tree_stump_01'].map((id,i) => optModel(`./public/assets/models/${id}/${id}_1k.gltf`, id).then(g => { models[i === 0 ? 'crate' : 'stump'] = g; })) : []),
      optModel(CONFIG.assets.models.barrel, 'Barrel_01').then((g) => { models.barrel = g; }),
      optModel(CONFIG.assets.models.fern, 'fern_02').then((g) => { models.fern = g; })
    ]);
  }

  return {
    isLow,
    wood,
    darkWood,
    rock,
    rockMoss,
    cliff,
    concrete,
    industrialFloor,
    gravelFloor,
    corrugated,
    hazard,
    bark,
    logEnd,
    sawdust,
    rustSteel,
    steel,
    brass,
    lanternGlass,
    tentCanvas,
    yellowPaint,
    water,
    waterNormal,
    grassMat,
    contactShadowMat,
    shadowMatCache,
    flameMat,
    smokeMat,
    models,
    ready: readyPromise,
    mat,
    registerAnimator(fn) {
      if (typeof fn === 'function') animators.push(fn);
    },
    update(dt, timeSec = null) {
      const t = timeSec !== null ? timeSec : (_waterUniforms.uWaterTime.value + dt);
      _waterUniforms.uWaterTime.value = t;
      _grassUniforms.uGrassTime.value = t;
      updateFirsWind(t);
      if (waterNormal) {
        waterNormal.offset.x = (waterNormal.offset.x + dt * 0.085) % 1;
        waterNormal.offset.y = (waterNormal.offset.y + dt * 0.145) % 1;
      }
      for (const fn of animators) fn(dt, t);
    },
    dispose() {
      animators.length = 0;
      for (const m of shadowMatCache.values()) {
        if (m !== contactShadowMat) m.dispose?.();
      }
      shadowMatCache.clear();
      for (const d of disposables) d.dispose?.();
    }
  };
}

/**
 * Helper to place a scaled UNIT_BOX mesh with shared material/geometry and optional shadow.
 */
export function makeScaledBox(w, h, d, material, { name = '', x = 0, y = 0, z = 0, castShadow = false, receiveShadow = true } = {}) {
  const m = new THREE.Mesh(UNIT_BOX, material);
  if (name) m.name = name;
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  return m;
}

/**
 * Builds a box mesh whose UVs tile proportionally to real-world meters (prevents stretched planks/rock on big walls).
 * Includes uv1 so Three.js r170 aoMap renders properly.
 */
export function makeTiledBox(w, h, d, material, { tile = 2.6, name = '', x = 0, y = 0, z = 0, castShadow = false, receiveShadow = true } = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const pos = geo.attributes.position;
  const norm = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(norm.getX(i));
    const ny = Math.abs(norm.getY(i));
    const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i);
    if (ny > 0.5) uv.setXY(i, px / tile, pz / tile);
    else if (nx > 0.5) uv.setXY(i, pz / tile, py / tile);
    else uv.setXY(i, px / tile, py / tile);
  }
  uv.needsUpdate = true;
  withUv1(geo);
  const m = new THREE.Mesh(geo, material);
  if (name) m.name = name;
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  return m;
}

/**
 * Soft radial ground contact shadow decal (prevents props/NPCs from looking like they float).
 */
export function makeContactShadow(palette, x, y, z, radiusX = 0.8, radiusZ = 0.8, opacity = 0.46) {
  const bucket = Math.round(opacity * 20) / 20;
  let mat = palette.contactShadowMat;
  if (palette.shadowMatCache) {
    if (!palette.shadowMatCache.has(bucket)) {
      const m = bucket === 0.5 ? palette.contactShadowMat : palette.contactShadowMat.clone();
      m.opacity = bucket;
      palette.shadowMatCache.set(bucket, m);
    }
    mat = palette.shadowMatCache.get(bucket);
  }
  const m = new THREE.Mesh(UNIT_PLANE, mat);
  m.scale.set(radiusX * 2, radiusZ * 2, 1);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, y + 0.02, z);
  m.renderOrder = 1;
  return m;
}

/**
 * Async helper: mounts real Poly Haven glTF prop clones once palette.ready resolves,
 * hiding any lightweight fallback mesh if provided. Skips heavy models when skipLow is true.
 */
export function attachRealGltf(palette, modelKey, parent, transforms, { castShadow = false, skipLow = false, hideFallback = null, tint = null } = {}) {
  if (!palette?.ready || (skipLow && palette.isLow)) return;
  palette.ready.then(() => {
    const gltf = palette.models?.[modelKey];
    if (!gltf?.scene || !parent) return;
    const mounted = [];
    for (const tf of transforms) {
      const clone = gltf.scene.clone(true);
      clone.position.set(tf.x, tf.y, tf.z);
      if (tf.rotY !== undefined) clone.rotation.y = tf.rotY;
      if (tf.rotX !== undefined) clone.rotation.x = tf.rotX;
      if (tf.rotZ !== undefined) clone.rotation.z = tf.rotZ;
      if (Array.isArray(tf.scale)) clone.scale.set(tf.scale[0], tf.scale[1], tf.scale[2]);
      else clone.scale.setScalar(tf.scale ?? 1);
      clone.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = castShadow && !palette.isLow;
          c.receiveShadow = true;
          if (tint && c.material && c.material.color) {
            c.material = c.material.clone();
            c.material.color.multiply(new THREE.Color(tint));
          }
        }
      });
      parent.add(clone);
      mounted.push(clone);
    }
    if (hideFallback && mounted.length) {
      for (const fb of [].concat(hideFallback)) {
        if (fb) fb.visible = false;
      }
    }
  }).catch(() => {});
}

/**
 * Builds a small lantern housing (brass base/cap + warm emissive glass, zero dynamic PointLight cost).
 */
export function makeEmissiveLantern(palette, x, y, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  const base = new THREE.Mesh(UNIT_CYL_LOW, palette.brass);
  base.scale.set(0.092, 0.052, 0.092);
  base.position.y = 0.026;
  const collar = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
  collar.scale.set(0.072, 0.024, 0.072);
  collar.position.y = 0.062;
  const glass = new THREE.Mesh(UNIT_CYL_LOW, palette.lanternGlass);
  glass.scale.set(0.062, 0.165, 0.062);
  glass.position.y = 0.15;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rib = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
    rib.scale.set(0.008, 0.185, 0.008);
    rib.position.set(Math.cos(a) * 0.072, 0.15, Math.sin(a) * 0.072);
    g.add(rib);
  }
  const cap = new THREE.Mesh(UNIT_CYL_LOW, palette.brass);
  cap.scale.set(0.105, 0.036, 0.105);
  cap.position.y = 0.245;
  const dome = new THREE.Mesh(UNIT_CYL_LOW, palette.rustSteel);
  dome.scale.set(0.055, 0.045, 0.055);
  dome.position.y = 0.285;
  g.add(base, collar, glass, cap, dome);
  return g;
}

/**
 * Builds a realistic animated campfire assembly (charred coal bed + multi-plane additive flames
 * + rising soft smoke puffs + tight flickering warm amber PointLight).
 */
export function buildCampfireAssembly(palette, x, y, z, { withLight = true } = {}) {
  const group = new THREE.Group();
  group.name = 'campfire_assembly';
  group.position.set(x, y, z);

  // Dark ash/charcoal bed
  const ash = new THREE.Mesh(UNIT_CYL, palette.mat(0x22201d, 0.98, 0.0));
  ash.scale.set(0.46, 0.04, 0.46);
  ash.position.y = 0.02;
  ash.receiveShadow = true;
  group.add(ash);

  // Ring of irregular hearth stones with contact darkening
  const fireStones = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.16, 0), palette.rock, 11);
  const fd = new THREE.Object3D();
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2;
    const r = 0.56 + (i % 3) * 0.05;
    fd.position.set(Math.cos(a) * r, 0.075, Math.sin(a) * r);
    fd.scale.set(1.15 + (i % 2) * 0.22, 0.65 + (i % 3) * 0.14, 1.0);
    fd.rotation.set((i % 3) * 0.18, a, 0.1);
    fd.updateMatrix();
    fireStones.setMatrixAt(i, fd.matrix);
  }
  fireStones.instanceMatrix.needsUpdate = true;
  fireStones.computeBoundingSphere();
  group.add(fireStones);

  // Charred stacked split logs
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(UNIT_CYL_LOW, palette.bark);
    log.scale.set(0.068, 0.72, 0.068);
    log.rotation.set(Math.PI / 2 - 0.14, 0, (i * Math.PI) / 2 + 0.3);
    log.position.set(0, 0.10 + (i % 2) * 0.03, 0);
    group.add(log);
  }

  // Crossed flickering additive flame sprites
  const flamePlanes = [];
  const flameGeo = new THREE.PlaneGeometry(0.46, 0.78);
  for (let i = 0; i < 3; i++) {
    const fm = new THREE.Mesh(flameGeo, palette.flameMat);
    fm.rotation.y = (i * Math.PI) / 3;
    fm.position.y = 0.38;
    group.add(fm);
    flamePlanes.push(fm);
  }

  // Subtle rising smoke wisps
  const smokeGeo = new THREE.PlaneGeometry(0.65, 0.65);
  const smokes = [];
  for (let i = 0; i < 4; i++) {
    const smMat = palette.smokeMat.clone();
    const sm = new THREE.Mesh(smokeGeo, smMat);
    sm.position.set(0, 0.65 + i * 0.55, 0);
    group.add(sm);
    smokes.push({ mesh: sm, mat: smMat, phase: i * 0.25 });
  }

  let fireLight = null;
  if (withLight) {
    // Tight warm amber light licking across table, Mara/Adam, barrels & wet camp dirt
    fireLight = new THREE.PointLight(0xff8c38, 8.5, 14, 2);
    fireLight.position.set(0, 0.68, 0);
    fireLight.castShadow = false;
    group.add(fireLight);
  }

  palette.registerAnimator((_, t) => {
    const flick = 0.88 + 0.16 * Math.sin(t * 9.3) + 0.09 * Math.sin(t * 17.7 + 1.4);
    for (let i = 0; i < flamePlanes.length; i++) {
      const p = flamePlanes[i];
      const s = flick * (0.92 + 0.14 * Math.sin(t * 11.2 + i * 2.1));
      p.scale.set(0.95 + 0.1 * Math.sin(t * 8.1 + i), s, 1);
      p.position.y = 0.35 * s + 0.05;
    }
    if (fireLight) {
      fireLight.intensity = 8.2 * flick;
      fireLight.position.x = Math.sin(t * 6.4) * 0.035;
      fireLight.position.z = Math.cos(t * 5.8) * 0.035;
    }
    for (const s of smokes) {
      const cycle = ((t * 0.24 + s.phase) % 1);
      s.mesh.position.y = 0.62 + cycle * 2.8;
      s.mesh.position.x = Math.sin(t * 0.9 + s.phase * 6) * 0.22 * cycle - cycle * 0.35;
      s.mesh.scale.setScalar(0.65 + cycle * 1.65);
      s.mat.opacity = Math.sin(cycle * Math.PI) * 0.24;
    }
  });

  return group;
}

/**
 * Adds a subtle drifting exhaust/steam puff emitter (used on Sawmill D generator).
 */
export function buildSteamEmitter(palette, x, y, z, { height = 2.1, driftX = -0.35, scale = 0.55 } = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  const geo = new THREE.PlaneGeometry(scale, scale);
  const puffs = [];
  for (let i = 0; i < 3; i++) {
    const m = palette.smokeMat.clone();
    const mesh = new THREE.Mesh(geo, m);
    g.add(mesh);
    puffs.push({ mesh, mat: m, phase: i / 3 });
  }
  palette.registerAnimator((_, t) => {
    for (const p of puffs) {
      const c = (t * 0.35 + p.phase) % 1;
      p.mesh.position.set(driftX * c + Math.sin(t * 1.5 + p.phase * 5) * 0.09, c * height, 0);
      p.mesh.scale.setScalar(0.55 + c * 1.45);
      p.mat.opacity = Math.sin(c * Math.PI) * 0.22;
    }
  });
  return g;
}

/**
 * Builds an upgraded multi-part realistic-proportioned human figure for NPCs
 * (guards & injured technician) preserving the exact { root, legs, arms, signal } contract
 * used by sawmill-encounter.js.
 */
export function buildHumanSilhouette(id, options = {}) {
  const {
    jacketColor = 0x4f493f,
    vestColor = 0x3b443b,
    pantsColor = 0x363936,
    bootColor = 0x26211d,
    skinColor = 0xc2a189,
    headgearColor = 0x3d463f,
    headgearType = 'cap', // 'cap' | 'helmet' | 'hardhat'
    signalColor = 0x9cbbb0,
    withPack = false,
    withRadio = false,
    withFlashlight = false,
    matFn = (c, r = 0.86, m = 0.04) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m })
  } = options;

  const root = new THREE.Group();
  root.name = id;

  const jacketMat = matFn(jacketColor, 0.88, 0.03);
  const vestMat = matFn(vestColor, 0.82, 0.08);
  const pantsMat = matFn(pantsColor, 0.9, 0.02);
  const bootMat = matFn(bootColor, 0.78, 0.06);
  const skinMat = matFn(skinColor, 0.72, 0.02);
  const hatMat = matFn(headgearColor, headgearType === 'hardhat' ? 0.38 : 0.72, headgearType === 'hardhat' ? 0.14 : 0.08);
  const gearMat = matFn(0x2d302e, 0.65, 0.25);

  const pelvis = new THREE.Mesh(UNIT_CYL, pantsMat);
  pelvis.scale.set(0.15, 0.19, 0.115);
  pelvis.position.set(0, 0.86, 0);
  pelvis.castShadow = true;
  root.add(pelvis);

  const belt = new THREE.Mesh(UNIT_CYL, bootMat);
  belt.scale.set(0.165, 0.055, 0.125);
  belt.position.set(0, 0.94, 0);
  root.add(belt);

  const torsoGeo = new THREE.CylinderGeometry(0.195, 0.155, 0.44, 12);
  const chest = new THREE.Mesh(torsoGeo, jacketMat);
  chest.scale.set(1.0, 1.0, 0.68);
  chest.position.set(0, 1.16, 0);
  chest.castShadow = true;
  chest.receiveShadow = true;
  root.add(chest);

  const vestGeo = new THREE.CylinderGeometry(0.205, 0.172, 0.30, 12);
  const vest = new THREE.Mesh(vestGeo, vestMat);
  vest.scale.set(1.02, 1.0, 0.72);
  vest.position.set(0, 1.17, 0.005);
  vest.castShadow = true;
  root.add(vest);

  const collar = new THREE.Mesh(UNIT_CYL_LOW, jacketMat);
  collar.scale.set(0.088, 0.06, 0.085);
  collar.position.set(0, 1.385, 0);
  root.add(collar);

  const shoulders = new THREE.Mesh(UNIT_CYL, jacketMat);
  shoulders.scale.set(0.095, 0.45, 0.095);
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.set(0, 1.345, 0);
  shoulders.castShadow = true;
  root.add(shoulders);

  const pouchL = new THREE.Mesh(UNIT_BOX, gearMat);
  pouchL.scale.set(0.075, 0.10, 0.065);
  pouchL.position.set(-0.14, 0.92, 0.105);
  root.add(pouchL);

  if (withRadio) {
    const radio = new THREE.Mesh(UNIT_BOX, gearMat);
    radio.scale.set(0.055, 0.11, 0.045);
    radio.position.set(0.11, 1.24, 0.135);
    root.add(radio);
    const ant = new THREE.Mesh(UNIT_CYL_LOW, gearMat);
    ant.scale.set(0.007, 0.17, 0.007);
    ant.position.set(0.125, 1.38, 0.135);
    root.add(ant);
  }

  if (withPack) {
    const pack = new THREE.Mesh(UNIT_BOX, matFn(0x5a5141, 0.92, 0.03));
    pack.scale.set(0.26, 0.34, 0.13);
    pack.position.set(0, 1.18, -0.17);
    pack.castShadow = true;
    root.add(pack);
  }

  const neck = new THREE.Mesh(UNIT_CYL, skinMat);
  neck.scale.set(0.055, 0.11, 0.055);
  neck.position.set(0, 1.43, 0);
  root.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.116, 14, 12), skinMat);
  head.scale.set(0.90, 1.07, 0.96);
  head.position.set(0, 1.56, 0.01);
  head.castShadow = true;
  root.add(head);

  if (headgearType === 'hardhat') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.128, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.56), hatMat);
    dome.position.set(0, 1.59, 0.005);
    dome.castShadow = true;
    root.add(dome);
    const brim = new THREE.Mesh(UNIT_CYL, hatMat);
    brim.scale.set(0.145, 0.018, 0.165);
    brim.position.set(0, 1.585, 0.02);
    root.add(brim);
    const lamp = new THREE.Mesh(UNIT_BOX, matFn(0xffe2a8, 0.25, 0.1));
    lamp.scale.set(0.055, 0.032, 0.03);
    lamp.position.set(0, 1.615, 0.135);
    root.add(lamp);
  } else {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.124, 12, 9, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
    cap.position.set(0, 1.59, 0);
    cap.castShadow = true;
    root.add(cap);
    const visor = new THREE.Mesh(UNIT_CYL, hatMat);
    visor.scale.set(0.095, 0.016, 0.085);
    visor.position.set(0, 1.60, 0.10);
    visor.rotation.x = 0.18;
    root.add(visor);
  }

  const thighGeo = new THREE.CylinderGeometry(0.082, 0.066, 0.42, 10);
  const shinGeo = new THREE.CylinderGeometry(0.064, 0.050, 0.34, 10);
  const legs = [-0.098, 0.098].map((x) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(x, 0.82, 0);
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.position.set(0, -0.21, 0);
    thigh.castShadow = true;
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.063, 8, 6), gearMat);
    knee.position.set(0, -0.41, 0.015);
    const shin = new THREE.Mesh(shinGeo, pantsMat);
    shin.position.set(0, -0.57, 0);
    shin.castShadow = true;
    const boot = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.12, 4, 8), bootMat);
    boot.rotation.x = Math.PI / 2;
    boot.scale.set(1.05, 1.0, 0.85);
    boot.position.set(0, -0.765, 0.045);
    boot.castShadow = true;
    legGroup.add(thigh, knee, shin, boot);
    root.add(legGroup);
    return legGroup;
  });

  const upperArmGeo = new THREE.CylinderGeometry(0.058, 0.048, 0.30, 8);
  const lowerArmGeo = new THREE.CylinderGeometry(0.046, 0.038, 0.27, 8);
  const arms = [-0.24, 0.24].map((x, idx) => {
    const armGroup = new THREE.Group();
    armGroup.position.set(x, 1.34, 0);
    const upper = new THREE.Mesh(upperArmGeo, jacketMat);
    upper.position.set(0, -0.15, 0);
    upper.castShadow = true;
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 6), jacketMat);
    elbow.position.set(0, -0.295, 0.008);
    const lower = new THREE.Mesh(lowerArmGeo, jacketMat);
    lower.position.set(0, -0.415, 0.02);
    lower.castShadow = true;
    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 6), bootMat);
    glove.scale.set(0.9, 1.15, 0.85);
    glove.position.set(0, -0.555, 0.03);
    armGroup.add(upper, elbow, lower, glove);
    if (withFlashlight && idx === 1) {
      const torch = new THREE.Mesh(UNIT_CYL_LOW, gearMat);
      torch.rotation.x = Math.PI / 2;
      torch.scale.set(0.024, 0.19, 0.024);
      torch.position.set(0, -0.55, 0.11);
      armGroup.add(torch);
    }
    root.add(armGroup);
    return armGroup;
  });

  const signal = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 8, 6),
    new THREE.MeshBasicMaterial({ color: signalColor })
  );
  signal.position.set(0, 1.92, 0);
  root.add(signal);

  return { root, legs, arms, signal };
}

/**
 * Adds instanced stacked cylindrical pine logs inside an exact bounding footprint
 * so sawmill cover piles look like timber instead of bare boxes.
 */
export function buildLogStackVisual(parent, palette, x, z, w, h, d, yBase) {
  const stackGroup = new THREE.Group();
  stackGroup.position.set(x, yBase, z);
  const rows = 4;
  const radius = Math.min(0.22, h / (rows * 1.65));
  const cols = Math.max(3, Math.floor(d / (radius * 2.02)));
  const total = rows * cols;
  const barkInst = new THREE.InstancedMesh(UNIT_CYL, palette.bark, total);
  const capInst = new THREE.InstancedMesh(UNIT_CYL_LOW, palette.logEnd, total * 2);
  barkInst.castShadow = !palette.isLow;
  barkInst.receiveShadow = true;
  capInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const capDummy = new THREE.Object3D();
  const tint = new THREE.Color();
  let bi = 0, ci = 0;

  for (let r = 0; r < rows; r++) {
    const rowCols = r % 2 === 1 ? cols - 1 : cols;
    const y = radius * (1 + r * 1.66);
    const zSpan = (rowCols - 1) * radius * 2.05;
    for (let c = 0; c < rowCols; c++) {
      const lz = -zSpan * 0.5 + c * radius * 2.05;
      const lenJitter = 0.94 + ((r * 7 + c * 13) % 10) * 0.012;
      const radJitter = 0.93 + ((r * 5 + c * 11) % 7) * 0.018;
      dummy.position.set(((r + c) % 3 - 1) * 0.04, y, lz);
      dummy.rotation.set(0, 0, Math.PI / 2);
      dummy.scale.set(radius * radJitter, w * lenJitter, radius * radJitter);
      dummy.updateMatrix();
      barkInst.setMatrixAt(bi, dummy.matrix);
      const shade = 0.85 + ((bi * 37) % 18) * 0.015;
      tint.setRGB(shade, shade * 0.96, shade * 0.9);
      barkInst.setColorAt(bi, tint);
      bi++;

      for (const side of [-1, 1]) {
        capDummy.position.set(dummy.position.x + side * (w * lenJitter * 0.5 + 0.008), y, lz);
        capDummy.rotation.set(0, 0, Math.PI / 2);
        capDummy.scale.set(radius * radJitter * 0.92, 0.018, radius * radJitter * 0.92);
        capDummy.updateMatrix();
        capInst.setMatrixAt(ci++, capDummy.matrix);
      }
    }
  }
  barkInst.count = bi;
  capInst.count = ci;
  barkInst.instanceMatrix.needsUpdate = true;
  capInst.instanceMatrix.needsUpdate = true;
  if (barkInst.instanceColor) barkInst.instanceColor.needsUpdate = true;
  barkInst.computeBoundingSphere();
  capInst.computeBoundingSphere();

  const chockL = makeScaledBox(0.16, 0.14, d + 0.1, palette.darkWood, { x: -w * 0.36, y: 0.07, z: 0 });
  const chockR = makeScaledBox(0.16, 0.14, d + 0.1, palette.darkWood, { x: w * 0.36, y: 0.07, z: 0 });
  stackGroup.add(barkInst, capInst, chockL, chockR);

  for (const sx of [-w * 0.38, w * 0.38]) {
    for (const sz of [-d * 0.5 - 0.02, d * 0.5 + 0.02]) {
      stackGroup.add(makeScaledBox(0.11, h * 0.96, 0.11, palette.darkWood, { x: sx, y: h * 0.48, z: sz }));
    }
  }
  parent.add(stackGroup);
  return stackGroup;
}

/**
 * Instanced forest trees with organic scale & tint variation (only 2 draw calls total!).
 */
export function buildInstancedFirGrove(positions, { castShadow = false, physics = null, idPrefix = 'fir', solid = false, isLow = false } = {}) {
  const group = new THREE.Group();
  if (!positions.length) return group;
  const { trunkGeo, trunkMat, foliageGeo, foliageMat } = firAssets({ isLow });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, positions.length);
  const crowns = new THREE.InstancedMesh(foliageGeo, foliageMat, positions.length);
  trunks.castShadow = castShadow;
  crowns.castShadow = castShadow;
  trunks.receiveShadow = true;
  crowns.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  positions.forEach(([x, z, baseScale], i) => {
    const y = sampleChapterHeight(x, z);
    const scale = baseScale ?? (0.82 + 0.46 * (Math.sin(i * 42.3) ** 2));
    const yaw = (i * 2.39996) % (Math.PI * 2);
    dummy.position.set(x, y - 0.24, z);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(scale * (0.94 + (i % 5) * 0.03), scale, scale * (0.94 + ((i + 2) % 5) * 0.03));
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);

    const shade = 0.80 + ((i * 29) % 19) * 0.02;
    color.setRGB(shade * 0.96, shade * 1.05, shade * 0.94);
    crowns.setColorAt(i, color);

    if (solid && physics) {
      physics.addStaticBox({ id: `${idPrefix}_${i}`, cx: x, cy: y + 1.8, cz: z, hx: 0.26 * scale, hy: 2, hz: 0.26 * scale });
    }
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  group.add(trunks, crowns);
  return group;
}

/**
 * Instanced multi-blade wild grass / sedge tufts (1 draw call, GPU wind sway).
 */
export function buildInstancedGrass(palette, positions) {
  if (!positions.length) return new THREE.Group();
  const positionsArr = [];
  const uvsArr = [];
  const idxArr = [];
  const cards = 3;
  const hw = 0.34;
  const h = 0.56;
  for (let c = 0; c < cards; c++) {
    const a = (c / cards) * Math.PI;
    const dx = Math.cos(a) * hw;
    const dz = Math.sin(a) * hw;
    const base = c * 4;
    positionsArr.push(-dx, 0, -dz, dx, 0, dz, -dx * 1.08, h, -dz * 1.08, dx * 1.08, h, dz * 1.08);
    uvsArr.push(0, 0, 1, 0, 0, 1, 1, 1);
    idxArr.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positionsArr, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvsArr, 2));
  geo.setIndex(idxArr);
  geo.computeVertexNormals();

  const list = palette.isLow ? positions.filter((_, i) => i % 2 === 0) : positions;
  const mesh = new THREE.InstancedMesh(geo, palette.grassMat, list.length);
  mesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  list.forEach(([x, z, s], i) => {
    const y = sampleChapterHeight(x, z);
    const scale = s ?? (0.78 + (i % 5) * 0.14);
    dummy.position.set(x, y - 0.04, z);
    dummy.rotation.set(0, i * 1.9, 0);
    dummy.scale.set(scale * (0.9 + (i % 3) * 0.12), scale, scale * (0.9 + ((i + 1) % 3) * 0.12));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    const shade = 0.72 + ((i * 23) % 21) * 0.022;
    color.setRGB(shade * 0.92, shade * 1.08, shade * 0.78);
    mesh.setColorAt(i, color);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/**
 * Instanced stratified scree boulders & rock outcrops with mossy top tinting (1 draw call).
 */
export function buildInstancedBoulders(palette, positions, { castShadow = false } = {}) {
  if (!positions.length) return new THREE.Group();
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const pos = geo.attributes.position;
  const cols = new Float32Array(pos.count * 3);
  const baseCol = new THREE.Color(0x6b706d);
  const mossCol = new THREE.Color(0x3f5432);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i), vy = pos.getY(i), vz = pos.getZ(i);
    // Sharper angular rock stratification instead of soft round blobs
    const strata = 0.09 * Math.sin(vy * 5.2 + vx * 1.7);
    const facets = 0.12 * Math.sin(vx * 3.6 + vy * 2.1) + 0.09 * Math.cos(vz * 3.1 - vx * 2.4);
    const n = 1 + strata + facets;
    pos.setXYZ(i, vx * n, vy * n * 0.74, vz * n);
  }
  geo.computeVertexNormals();
  const norm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const up = Math.max(0, norm.getY(i));
    const mossAmt = THREE.MathUtils.clamp((up - 0.35) * 1.45, 0, 0.75);
    tmp.copy(baseCol).lerp(mossCol, mossAmt);
    cols[i * 3] = tmp.r;
    cols[i * 3 + 1] = tmp.g;
    cols[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  withUv1(geo);

  const mesh = new THREE.InstancedMesh(geo, palette.rockMoss || palette.rock, positions.length);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  positions.forEach(([x, y, z, sx, sy, sz, rotY], i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set((i % 3) * 0.12, rotY ?? i * 1.7, ((i + 1) % 3) * 0.08);
    dummy.scale.set(sx ?? 1, sy ?? (sx ?? 1) * 0.76, sz ?? sx ?? 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    const shade = 0.8 + ((i * 19) % 21) * 0.018;
    color.setRGB(shade, shade * 1.01, shade * 0.96);
    mesh.setColorAt(i, color);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

/**
 * Multi-frond arched fern cluster (1 draw call fallback) + automatic upgrade to real
 * photoscanned Poly Haven fern_02 GLTF when palette is provided.
 */
function createFernRosetteGeo() {
  const fronds = 7;
  const segs = 3;
  const positions = [];
  const uvs = [];
  const indices = [];
  let vOff = 0;
  for (let f = 0; f < fronds; f++) {
    const a = (f / fronds) * Math.PI * 2 + (f % 2) * 0.25;
    const cos = Math.cos(a), sin = Math.sin(a);
    const len = 0.56 + (f % 3) * 0.11;
    const droop = 0.28 + (f % 2) * 0.1;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const r = t * len;
      const y = 0.04 + Math.sin(t * Math.PI * 0.85) * droop;
      const w = 0.095 * Math.sin(t * Math.PI + 0.15);
      positions.push(
        cos * r - sin * w, y, sin * r + cos * w,
        cos * r + sin * w, y, sin * r - cos * w
      );
      uvs.push(0, t, 1, t);
      if (s < segs) {
        const b = vOff + s * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    vOff += (segs + 1) * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildInstancedFerns(positions, palette = null) {
  if (!positions.length) return new THREE.Group();
  const group = new THREE.Group();
  const geo = createFernRosetteGeo();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x3b5930,
    roughness: 0.9,
    metalness: 0.01,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.InstancedMesh(geo, mat, positions.length);
  mesh.receiveShadow = true;
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  positions.forEach(([x, z, s], i) => {
    const y = sampleChapterHeight(x, z);
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, i * 2.1, 0);
    dummy.scale.setScalar(s ?? (0.85 + (i % 5) * 0.16));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    const shade = 0.72 + ((i * 17) % 23) * 0.022;
    color.setRGB(shade * 0.88, shade * 1.12, shade * 0.78);
    mesh.setColorAt(i, color);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  group.add(mesh);

  // Hydrate nearby/visible clusters with REAL Poly Haven fern_02 photoscanned GLTF (~6,232 tris total across 4 sub-meshes, cap to protect mobile budget)
  if (palette?.ready && !palette.isLow) {
    const gltfTransforms = positions.slice(0, 8).map(([x, z, s], i) => ({
      x,
      y: sampleChapterHeight(x, z) - 0.04,
      z,
      rotY: i * 2.3,
      scale: (s ?? 1) * 1.15
    }));
    attachRealGltf(palette, 'fern', group, gltfTransforms, { castShadow: false, skipLow: true });
  }
  return group;
}

/**
 * Continuous sculpted distant mountain ridge ring (1 draw call, zero cone spikes!).
 * Smoothly blends base into valley mist color to eliminate hard map cutoffs.
 */
export function buildChapterHorizon(palette) {
  const group = new THREE.Group();
  group.name = 'chapter_01_horizon_peaks';
  const layers = [
    // Closer misty forested foothills eliminating barren gray single-triangle wall
    { segs: 96, rx: 148, rz: 196, baseH: 10, amp1: 14, amp2: 9, amp3: 6, yOff: -10, baseHex: 0x2d3a37, ridgeHex: 0x1d2927, peakHex: 0x354642 },
    // Farther atmospheric alpine peaks fading into storm overcast sky
    { segs: 96, rx: 224, rz: 308, baseH: 28, amp1: 24, amp2: 16, amp3: 10, yOff: -12, baseHex: 0x4b5c66, ridgeHex: 0x2c3b43, peakHex: 0x5c6d77 }
  ];
  const cx = 0, cz = -200;
  for (let li = 0; li < layers.length; li++) {
    const L = layers[li];
    const pos = new Float32Array((L.segs + 1) * 2 * 3);
    const cols = new Float32Array((L.segs + 1) * 2 * 3);
    const indices = [];
    const baseCol = new THREE.Color(L.baseHex);
    const ridgeCol = new THREE.Color(L.ridgeHex);
    const peakCol = new THREE.Color(L.peakHex);
    const tmpCol = new THREE.Color();
    for (let i = 0; i <= L.segs; i++) {
      const a = (i / L.segs) * Math.PI * 2 + li * 0.42;
      const rx = L.rx + Math.sin(a * 5 + li) * 16 + Math.cos(a * 11) * 9;
      const rz = L.rz + Math.cos(a * 4 - li) * 20 + Math.sin(a * 9) * 11;
      const x = cx + Math.cos(a) * rx;
      const z = cz + Math.sin(a) * rz;
      const ridgeH = L.baseH
        + L.amp1 * Math.abs(Math.sin(a * 3.5 + 0.4 + li))
        + L.amp2 * Math.abs(Math.cos(a * 7.2 - 1.1 + li))
        + L.amp3 * Math.sin(a * 17.0 + 0.7)
        + 4 * Math.cos(a * 29.0);
      const v = i * 2;
      pos.set([x, -26, z, x, ridgeH + L.yOff, z], v * 3);
      cols.set([baseCol.r, baseCol.g, baseCol.b], v * 3);
      tmpCol.copy(ridgeCol).lerp(peakCol, Math.min(1, Math.max(0, (ridgeH - L.baseH) / (L.amp1 + L.amp2))));
      cols.set([tmpCol.r, tmpCol.g, tmpCol.b], (v + 1) * 3);
      if (i < L.segs) {
        indices.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.0,
      fog: true,
      side: THREE.DoubleSide
    });
    const m = new THREE.Mesh(geo, mat);
    m.name = li === 0 ? 'chapter_01_foothills' : 'chapter_01_alpine_peaks';
    group.add(m);
  }
  void palette;
  return group;
}
