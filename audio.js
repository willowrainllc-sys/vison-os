/* ==========================================================================
   J.A.R.V.I.S. Synthesized Web Audio UI Foley Engine (Zero external assets)
   ========================================================================== */

class JarvisAudio {
  constructor() {
    this.ctx = null;
    this.enabled = false;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      this._ensureCtx();
      this.chime();
    }
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  playTone({ freq = 660, endFreq = null, duration = 0.08, type = 'sine', gain = 0.045, delay = 0 } = {}) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + Math.min(0.012, duration * 0.25));
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.playTone({ freq: 920, endFreq: 520, duration: 0.045, type: 'triangle', gain: 0.03 });
  }

  chime() {
    this.playTone({ freq: 523.25, duration: 0.11, type: 'sine', gain: 0.04, delay: 0 });
    this.playTone({ freq: 783.99, duration: 0.14, type: 'sine', gain: 0.035, delay: 0.065 });
    this.playTone({ freq: 1046.5, duration: 0.22, type: 'sine', gain: 0.028, delay: 0.13 });
  }

  execute() {
    this.playTone({ freq: 440, endFreq: 880, duration: 0.09, type: 'triangle', gain: 0.035 });
    this.playTone({ freq: 1180, duration: 0.07, type: 'sine', gain: 0.025, delay: 0.07 });
  }

  pulse() {
    this.playTone({ freq: 140, endFreq: 56, duration: 0.28, type: 'sine', gain: 0.07 });
    this.playTone({ freq: 480, endFreq: 240, duration: 0.18, type: 'triangle', gain: 0.025, delay: 0.02 });
  }

  alert() {
    this.playTone({ freq: 620, endFreq: 420, duration: 0.16, type: 'sawtooth', gain: 0.032, delay: 0 });
    this.playTone({ freq: 620, endFreq: 420, duration: 0.16, type: 'sawtooth', gain: 0.032, delay: 0.2 });
  }

  timerDone() {
    for (let i = 0; i < 3; i++) {
      this.playTone({ freq: 880, duration: 0.12, type: 'sine', gain: 0.045, delay: i * 0.16 });
      this.playTone({ freq: 1320, duration: 0.14, type: 'sine', gain: 0.03, delay: i * 0.16 + 0.06 });
    }
  }
}

window.JarvisAudio = JarvisAudio;
