/**
 * Grounded Procedural Web Audio Engine (SOUND-DESIGN.md)
 * Layered mountain wind, rain hiss, subtle tension bed, and surface-aware foley.
 * Unlocked on first user gesture; separate Music / SFX / Dialogue gain buses.
 */
export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.dialogueBus = null;
    this._started = false;
    this._muted = false;
    this._noiseBuf = null;
    this._volumes = { music: 0.55, sfx: 0.78, dialogue: 0.85 };
  }

  unlock() {
    if (this._started) {
      if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this._muted ? 0 : 1;
      this.master.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.sfxBus = this.ctx.createGain();
      this.dialogueBus = this.ctx.createGain();
      this.musicBus.gain.value = this._volumes.music;
      this.sfxBus.gain.value = this._volumes.sfx;
      this.dialogueBus.gain.value = this._volumes.dialogue;
      this.musicBus.connect(this.master);
      this.sfxBus.connect(this.master);
      this.dialogueBus.connect(this.master);

      // Shared white noise buffer for wind/rain/footsteps/rockslide
      const len = this.ctx.sampleRate * 2;
      this._noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this._noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      this._startAmbience();
      this._started = true;
    } catch (err) {
      console.warn('[Audio] Web Audio init skipped:', err?.message);
    }
  }

  _startAmbience() {
    // Low mountain wind (bandpass noise)
    const wind = this.ctx.createBufferSource();
    wind.buffer = this._noiseBuf;
    wind.loop = true;
    const wf = this.ctx.createBiquadFilter();
    wf.type = 'bandpass';
    wf.frequency.value = 340;
    wf.Q.value = 0.7;
    const wg = this.ctx.createGain();
    wg.gain.value = 0.08;
    wind.connect(wf).connect(wg).connect(this.sfxBus);
    wind.start();

    // Soft drizzle hiss
    const rain = this.ctx.createBufferSource();
    rain.buffer = this._noiseBuf;
    rain.loop = true;
    const rf = this.ctx.createBiquadFilter();
    rf.type = 'highpass';
    rf.frequency.value = 2600;
    const rg = this.ctx.createGain();
    rg.gain.value = 0.025;
    rain.connect(rf).connect(rg).connect(this.sfxBus);
    rain.start();

    // Subtle atmospheric low chord (exploration drone — grounded, never arcade)
    for (const freq of [55, 82.41, 110]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.value = freq === 55 ? 0.055 : 0.028;
      osc.connect(g).connect(this.musicBus);
      osc.start();
    }
  }

  setVolumes({ music, sfx, dialogue }) {
    if (typeof music === 'number') this._volumes.music = music;
    if (typeof sfx === 'number') this._volumes.sfx = sfx;
    if (typeof dialogue === 'number') this._volumes.dialogue = dialogue;
    if (!this.ctx) return;
    this.musicBus.gain.value = this._volumes.music;
    this.sfxBus.gain.value = this._volumes.sfx;
    this.dialogueBus.gain.value = this._volumes.dialogue;
  }

  setMuted(muted) {
    this._muted = !!muted;
    if (this.master) this.master.gain.value = this._muted ? 0 : 1;
  }

  playFootstep(crouching = false) {
    if (!this.ctx || !this._noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = crouching ? 320 : 520 + Math.random() * 140;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(crouching ? 0.04 : 0.085, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    src.connect(flt).connect(g).connect(this.sfxBus);
    src.start(now, Math.random() * 1.4, 0.11);
  }

  playJump() {
    if (!this.ctx || !this._noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(300, now);
    flt.frequency.exponentialRampToValueAtTime(640, now + 0.12);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(flt).connect(g).connect(this.sfxBus);
    src.start(now, 0.1, 0.15);
  }

  playLand(hard = false) {
    if (!this.ctx || !this._noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = hard ? 280 : 420;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(hard ? 0.24 : 0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (hard ? 0.22 : 0.11));
    src.connect(flt).connect(g).connect(this.sfxBus);
    src.start(now, 0.3, 0.24);
  }

  playWoodCreak() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(54, now + 0.9);
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 340;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
    osc.connect(flt).connect(g).connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 1.05);
  }

  playGenerator(){
    if(!this.ctx||!this._noiseBuf)return;
    const c=this.ctx,now=c.currentTime,src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();
    src.buffer=this._noiseBuf;src.loop=true;
    filter.type='bandpass';filter.frequency.value=165;filter.Q.value=1.6;
    gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.24,now+.25);
    gain.gain.setValueAtTime(.17,now+2.6);gain.gain.exponentialRampToValueAtTime(.001,now+3);
    src.connect(filter).connect(gain).connect(this.sfxBus);
    src.start(now);src.stop(now+3);
  }

  playRockRumble() {
    if (!this.ctx || !this._noiseBuf) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this._noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 140;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.28, now + 0.2);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    src.connect(flt).connect(g).connect(this.sfxBus);
    src.start(now, 0.0, 1.25);
  }

  playClueCue() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (const [f, delay] of [[220, 0], [329.63, 0.12]]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(0.09, now + delay + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.9);
      osc.connect(g).connect(this.dialogueBus);
      osc.start(now + delay);
      osc.stop(now + delay + 0.95);
    }
  }

  suspend() {
    this.ctx?.suspend?.().catch(() => {});
  }

  resume() {
    if (this._started && this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }
}
