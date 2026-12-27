import { CONFIG } from './config.js';

export class FixedLoop {
  constructor({ onFixed, onRender, fixedDt = CONFIG.sim.fixedDt, maxFrameDt = CONFIG.sim.maxFrameDt, maxSubsteps = CONFIG.sim.maxSubsteps }) {
    this._onFixed = onFixed;
    this._onRender = onRender;
    this._fixedDt = fixedDt;
    this._maxFrameDt = maxFrameDt;
    this._maxSubsteps = maxSubsteps;

    this._running = false;
    this._paused = false;
    this._rafId = 0;
    this._lastTime = 0;
    this._accumulator = 0;
    this._simTime = 0;

    // Real frame-time ring buffer (never fabricated)
    this._frameMsSamples = new Float32Array(60);
    this._sampleIdx = 0;
    this._sampleCount = 0;
    this.metrics = { fixedCpuMs: 0, renderCpuMs: 0, substeps: 0, droppedFrames: 0 };

    this._tick = this._tick.bind(this);
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this._running = false;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._rafId = 0;
  }

  setPaused(paused) {
    this._paused = !!paused;
    if (!this._paused) {
      this._lastTime = performance.now();
      this._accumulator = 0;
    }
  }

  get simTime() {
    return this._simTime;
  }

  getAvgFrameMs() {
    if (this._sampleCount === 0) return 16.7;
    let sum = 0;
    for (let i = 0; i < this._sampleCount; i++) sum += this._frameMsSamples[i];
    return sum / this._sampleCount;
  }

  resetAccumulator() {
    this._accumulator = 0;
    this._lastTime = performance.now();
  }

  _tick(now) {
    if (!this._running) return;
    this._rafId = requestAnimationFrame(this._tick);

    const rawMs = now - this._lastTime;
    this._lastTime = now;
    if (rawMs > 0 && rawMs < 250) {
      this._frameMsSamples[this._sampleIdx] = rawMs;
      this._sampleIdx = (this._sampleIdx + 1) % this._frameMsSamples.length;
      if (this._sampleCount < this._frameMsSamples.length) this._sampleCount++;
    }

    const clampedDt = Math.min(Math.max(rawMs / 1000, 0), this._maxFrameDt);

    const fixedStart = performance.now();
    let steps = 0;
    if (!this._paused) {
      this._accumulator += clampedDt;
      while (this._accumulator >= this._fixedDt && steps < this._maxSubsteps) {
        this._onFixed(this._fixedDt, this._simTime);
        this._simTime += this._fixedDt;
        this._accumulator -= this._fixedDt;
        steps++;
      }
      if (steps >= this._maxSubsteps) {
        if(this._accumulator >= this._fixedDt) this.metrics.droppedFrames++;
        this._accumulator = 0; // bounded catch-up prevents spiral of death
      }
    }

    const alpha = this._paused ? 1 : Math.min(1, this._accumulator / this._fixedDt);
    this.metrics.fixedCpuMs = performance.now()-fixedStart;
    this.metrics.substeps = steps;
    const renderStart=performance.now();
    this._onRender(clampedDt, alpha, this._simTime);
    this.metrics.renderCpuMs=performance.now()-renderStart;
  }
}
