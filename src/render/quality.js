import { CONFIG } from '../core/config.js';

export function detectSoftwareWebGL(gl) {
  try {
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|ANGLE \(.*SwiftShader/i.test(renderer);
  } catch {
    return false;
  }
}

export class QualityManager {
  constructor(initialPreset = 'high', isSoftwareGl = false) {
    this.isSoftwareGl = isSoftwareGl;
    this.presetKey = isSoftwareGl ? 'low' : (CONFIG.qualityProfiles[initialPreset] ? initialPreset : 'high');
    this.adaptiveScale = 1.0;
    this._listeners = new Set();
    this._fastSamples=0;
    this.adaptiveChanges=0;
  }

  get profile() {
    return CONFIG.qualityProfiles[this.presetKey] || CONFIG.qualityProfiles.medium;
  }

  getEffectivePixelRatio() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const target = this.profile.pixelRatio * this.adaptiveScale;
    return Math.max(0.6, Math.min(dpr, target));
  }

  setPreset(presetKey) {
    if (!CONFIG.qualityProfiles[presetKey]) return;
    this.presetKey = presetKey;
    this._fastSamples=0;
    this.adaptiveScale = 1.0;
    for (const fn of this._listeners) fn(this.presetKey, this.profile);
  }

  onChange(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  updateAdaptive(avgFrameMs) {
    if (this.isSoftwareGl) return;
    if(!Number.isFinite(avgFrameMs)||avgFrameMs<=0)return;
    this._fastSamples=avgFrameMs<16.9?this._fastSamples+1:0;
    const before=this.adaptiveScale;
    if (avgFrameMs > 28 && this.adaptiveScale > 0.72) {
      this.adaptiveScale = Math.max(0.72, this.adaptiveScale - 0.05);
    } else if (this._fastSamples >= 5 && this.adaptiveScale < 1.0) {
      this.adaptiveScale = Math.min(1.0, this.adaptiveScale + 0.03);
    }
    if(before!==this.adaptiveScale){this.adaptiveChanges++;this._fastSamples=0;}
  }
}
