(function () {
  window.SOLARIS = window.SOLARIS || {};

  var STORAGE_KEY = 'solaris_audio_muted';
  var ctx = null;
  var masterGain = null;
  var sfxGain = null;
  var ambientGain = null;
  var noiseBuffer = null;
  var muted = false;
  var ambientStarted = false;
  var lastStepTime = 0;

  try {
    muted = localStorage.getItem(STORAGE_KEY) === '1';
  } catch (e) {
    muted = false;
  }

  function createNoiseBuffer(audioCtx) {
    var length = audioCtx.sampleRate * 2;
    var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    var lastOut = 0;
    for (var i = 0; i < length; i++) {
      var white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.6;
    }
    return buffer;
  }

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.72;
      masterGain.connect(ctx.destination);

      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.85;
      sfxGain.connect(masterGain);

      ambientGain = ctx.createGain();
      ambientGain.gain.value = 0.24;
      ambientGain.connect(masterGain);

      noiseBuffer = createNoiseBuffer(ctx);
      startAmbient();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function startAmbient() {
    if (!ctx || ambientStarted || !noiseBuffer) return;
    ambientStarted = true;

    // High-altitude wind bed
    var windSrc = ctx.createBufferSource();
    windSrc.buffer = noiseBuffer;
    windSrc.loop = true;

    var windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 1.6;

    var lfo = ctx.createOscillator();
    var lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 170;
    lfo.connect(lfoGain);
    lfoGain.connect(windFilter.frequency);
    lfo.start();

    var windLevel = ctx.createGain();
    windLevel.gain.value = 0.55;
    windSrc.connect(windFilter);
    windFilter.connect(windLevel);
    windLevel.connect(ambientGain);
    windSrc.start();

    // Subtle sunlit sanctuary harmonic drone
    var droneFreqs = [110, 164.81, 220];
    for (var i = 0; i < droneFreqs.length; i++) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = droneFreqs[i];
      g.gain.value = i === 0 ? 0.065 : 0.028;
      osc.connect(g);
      g.connect(ambientGain);
      osc.start();
    }
  }

  function playTone(freqStart, freqEnd, duration, type, volume, delay) {
    var c = ensureContext();
    if (!c || muted) return;
    var t = c.currentTime + (delay || 0);
    var osc = c.createOscillator();
    var gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freqStart, t);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + duration);
    }
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume || 0.2, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(sfxGain);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  function playNoise(filterFreq, q, duration, volume, endFreq) {
    var c = ensureContext();
    if (!c || muted || !noiseBuffer) return;
    var t = c.currentTime;
    var src = c.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;

    var filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t);
    if (endFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + duration);
    }
    filter.Q.value = q || 1.2;

    var gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume || 0.2, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(sfxGain);
    src.start(t, Math.random() * 1.4, duration + 0.04);
  }

  window.SOLARIS.audio = {
    unlock: function () {
      ensureContext();
    },

    isMuted: function () {
      return muted;
    },

    toggleMute: function () {
      muted = !muted;
      try {
        localStorage.setItem(STORAGE_KEY, muted ? '1' : '0');
      } catch (e) {}
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.04);
      }
      if (!muted) {
        ensureContext();
        this.uiClick();
      }
      return muted;
    },

    uiClick: function () {
      playTone(620, 440, 0.06, 'triangle', 0.14);
    },

    step: function () {
      var c = ensureContext();
      if (!c || muted) return;
      var now = c.currentTime;
      if (now - lastStepTime < 0.22) return;
      lastStepTime = now;
      var base = 190 + Math.random() * 65;
      playNoise(base * 2.4, 2.2, 0.075, 0.18, base * 1.2);
      playTone(base * 0.55, 65, 0.05, 'sine', 0.09);
    },

    jump: function () {
      playTone(210, 420, 0.16, 'triangle', 0.16);
      playNoise(550, 1.5, 0.14, 0.12, 1100);
    },

    land: function (intensity) {
      var v = Math.min(1, Math.max(0.25, intensity || 0.5));
      playTone(130, 48, 0.14, 'sine', 0.28 * v);
      playNoise(260, 1.1, 0.12, 0.24 * v, 110);
    },

    ledgeGrab: function () {
      playTone(180, 120, 0.08, 'triangle', 0.16);
      playNoise(420, 2.0, 0.08, 0.16, 260);
    },

    roll: function () {
      playNoise(680, 1.0, 0.26, 0.22, 220);
      playTone(170, 95, 0.2, 'sine', 0.1);
    },

    grapple: function () {
      playTone(480, 1280, 0.22, 'sawtooth', 0.08);
      playTone(720, 1440, 0.28, 'sine', 0.16);
      playNoise(1400, 3.0, 0.2, 0.1, 560);
    },

    discThrow: function () {
      playNoise(900, 2.2, 0.22, 0.16, 2200);
      playTone(540, 880, 0.16, 'triangle', 0.14);
      playTone(810, 1220, 0.18, 'sine', 0.08, 0.04);
    },

    discHit: function () {
      playTone(980, 460, 0.18, 'triangle', 0.22);
      playTone(1480, 1120, 0.22, 'sine', 0.16);
    },

    crystalCharge: function () {
      playTone(440, 440, 0.45, 'sine', 0.18, 0);
      playTone(554.37, 554.37, 0.45, 'sine', 0.16, 0.06);
      playTone(659.25, 659.25, 0.5, 'sine', 0.18, 0.12);
      playTone(880, 880, 0.65, 'triangle', 0.14, 0.18);
    },

    bridgeActive: function () {
      playTone(220, 440, 0.55, 'triangle', 0.16, 0);
      playTone(330, 660, 0.65, 'sine', 0.14, 0.08);
    },

    switchPress: function () {
      playTone(150, 75, 0.16, 'square', 0.11);
      playTone(320, 240, 0.18, 'triangle', 0.14, 0.04);
    },

    mirrorTurn: function () {
      playNoise(320, 3.0, 0.24, 0.16, 180);
      playTone(520, 680, 0.2, 'sine', 0.14, 0.06);
    },

    sealCollect: function () {
      var notes = [392.0, 493.88, 587.33, 783.99, 987.77];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], notes[i] * 1.005, 0.72, i % 2 === 0 ? 'triangle' : 'sine', 0.16, i * 0.09);
      }
    },

    relicCollect: function () {
      playTone(880, 880, 0.24, 'sine', 0.16, 0);
      playTone(1318.5, 1318.5, 0.32, 'triangle', 0.14, 0.07);
    },

    checkpoint: function () {
      playTone(329.63, 329.63, 0.42, 'sine', 0.16, 0);
      playTone(493.88, 493.88, 0.56, 'triangle', 0.16, 0.1);
      playTone(659.25, 659.25, 0.68, 'sine', 0.14, 0.2);
    },

    scanPulse: function () {
      playTone(320, 960, 0.36, 'sine', 0.14, 0);
      playTone(640, 1280, 0.5, 'sine', 0.1, 0.08);
      playTone(1180, 840, 0.55, 'triangle', 0.06, 0.22);
    },

    hurt: function () {
      playTone(190, 65, 0.26, 'sawtooth', 0.18);
      playNoise(420, 1.0, 0.2, 0.22, 120);
    },

    golemStep: function () {
      playTone(72, 34, 0.22, 'sine', 0.24);
      playNoise(160, 1.2, 0.18, 0.18, 70);
    },

    golemSlam: function () {
      playTone(95, 28, 0.48, 'sine', 0.34);
      playTone(140, 42, 0.36, 'triangle', 0.2);
      playNoise(260, 0.8, 0.42, 0.32, 65);
    },

    victory: function () {
      var chord = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
      for (var i = 0; i < chord.length; i++) {
        playTone(chord[i], chord[i], 1.4, 'triangle', 0.12, i * 0.1);
      }
    },

    gameOver: function () {
      var chord = [293.66, 261.63, 220.0, 174.61];
      for (var i = 0; i < chord.length; i++) {
        playTone(chord[i], chord[i] * 0.96, 0.8, 'triangle', 0.14, i * 0.18);
      }
    }
  };
})();
