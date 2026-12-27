import { CONFIG } from './config.js';

export class FixedLoop {
  constructor({ onFixed, onRender, isBenchmarkActive = () => true, benchmarkContext = () => null, fixedDt = CONFIG.sim.fixedDt, maxFrameDt = CONFIG.sim.maxFrameDt, maxSubsteps = CONFIG.sim.maxSubsteps }) {
    this._onFixed = onFixed;
    this._onRender = onRender;
    this._isBenchmarkActive=isBenchmarkActive;
    this._previousBenchmarkActive=false;
    this._excludedTransitions=0;
    this._longFrames=[];
    this._worstFrames=[];
    this._benchmarkContext=benchmarkContext;
    this._benchmarkStarted=0;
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
    this._bench = new Float32Array(3600);
    this._benchCount=0;this._benchIndex=0;
    this.metrics = { fixedCpuMs: 0, renderCpuMs: 0, substeps: 0, droppedFrames: 0 };

    this._tick = this._tick.bind(this);
    this._visibilityChanged=()=>{this._previousBenchmarkActive=false;this.resetAccumulator();};
  }

  start() {
    if (this._running) return;
    this._running = true;
    document.addEventListener('visibilitychange',this._visibilityChanged);
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this._running = false;
    document.removeEventListener('visibilitychange',this._visibilityChanged);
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

  getBenchmark(){
    const a=Array.from(this._bench.subarray(0,this._benchCount)).sort((a,b)=>a-b);
    const n=a.length;
    if(!n)return {samples:0};
    const q=p=>Math.round(a[Math.ceil(p*n)-1]*100)/100;
    return {samples:n,excludedTransitions:this._excludedTransitions,longFrames:this._longFrames.slice(),worstFrames:this._worstFrames.slice(),averageFps:Math.round(n*10000/a.reduce((s,v)=>s+v,0))/10,windowSeconds:Math.round(a.reduce((s,v)=>s+v,0)/1000*10)/10,p50Ms:q(.5),p95Ms:q(.95),p99Ms:q(.99),worstMs:q(1),over33ms:a.filter(v=>v>33.34).length};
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
    const active=!this._paused && !document.hidden && this._isBenchmarkActive();
    if(active && !this._previousBenchmarkActive){this._excludedTransitions++;if(!this._benchmarkStarted)this._benchmarkStarted=now;}
    if(rawMs>0 && active && this._previousBenchmarkActive){
      if(rawMs>50){const entry={ms:Math.round(rawMs*10)/10,atSeconds:Math.round((now-this._benchmarkStarted)/100)/10,previousFixedCpuMs:this.metrics.fixedCpuMs,previousRenderCpuMs:this.metrics.renderCpuMs,context:this._benchmarkContext()};this._longFrames.push(entry);if(this._longFrames.length>20)this._longFrames.shift();this._worstFrames.push(entry);this._worstFrames.sort((a,b)=>b.ms-a.ms);if(this._worstFrames.length>10)this._worstFrames.pop();}
      this._bench[this._benchIndex]=rawMs;
      this._benchIndex=(this._benchIndex+1)%this._bench.length;
      this._benchCount=Math.min(this._benchCount+1,this._bench.length);
    }
    this._previousBenchmarkActive=active;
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
