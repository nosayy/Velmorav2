import * as THREE from 'three';
import { detectSoftwareWebGL } from './quality.js';

export function createRenderer(container, qualityManager) {
  const canvas = document.createElement('canvas');
  canvas.id = 'velmora-canvas';
  canvas.setAttribute('aria-label', 'VELMORA 3D viewport');
  container.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !qualityManager.isSoftwareGl,
      powerPreference: 'high-performance',
      stencil: false
    });
  } catch (err) {
    canvas.remove();
    throw new Error('WebGL could not be initialized on this device/browser.');
  }

  const gl = renderer.getContext();
  const isSw = detectSoftwareWebGL(gl);
  if (isSw) {
    qualityManager.isSoftwareGl = true;
    qualityManager.setPreset('low');
    document.body.classList.add('low-gfx');
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = qualityManager.profile.exposure;
  renderer.shadowMap.enabled = qualityManager.profile.shadows && !isSw;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  function applySize() {
    const w = Math.max(1, container.clientWidth || window.innerWidth);
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    renderer.setPixelRatio(qualityManager.getEffectivePixelRatio());
    renderer.setSize(w, h, false);
    return { width: w, height: h };
  }

  function applyQuality() {
    const p = qualityManager.profile;
    renderer.toneMappingExposure = p.exposure;
    renderer.shadowMap.enabled = p.shadows && !qualityManager.isSoftwareGl;
    if (renderer.shadowMap.enabled) renderer.shadowMap.needsUpdate = true;
    renderer.setPixelRatio(qualityManager.getEffectivePixelRatio());
    document.body.classList.toggle('low-gfx', qualityManager.isSoftwareGl || qualityManager.presetKey === 'low');
  }

  applySize();
  const unsub = qualityManager.onChange(applyQuality);

  const onContextLost = (e) => {
    e.preventDefault();
    console.warn('[Renderer] WebGL context lost.');
  };
  const onContextRestored = () => {
    console.info('[Renderer] WebGL context restored.');
    applyQuality();
    applySize();
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);

  return {
    renderer,
    canvas,
    isSoftwareGl: isSw,
    applySize,
    applyQuality,
    dispose() {
      unsub();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      renderer.dispose();
      canvas.remove();
    }
  };
}
