/**
 * Synthesized Web Audio sound effects for TUFA — no external MP3 files needed.
 */
(function () {
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = localStorage.getItem('tufa_muted') === '1';
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      localStorage.setItem('tufa_muted', this.muted ? '1' : '0');
      return this.muted;
    }

    tone(freq, duration, type = 'sine', gainVal = 0.12, delay = 0, slideTo = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    pop() {
      this.tone(420, 0.09, 'triangle', 0.13, 0, 680);
    }

    buzz() {
      this.tone(175, 0.16, 'sawtooth', 0.12, 0, 120);
      this.tone(145, 0.2, 'sawtooth', 0.12, 0.14, 100);
    }

    tufalandin() {
      // Classic comedic "wah-wah-waaaah" slide!
      this.tone(392, 0.18, 'sawtooth', 0.11, 0, 365);
      this.tone(349, 0.18, 'sawtooth', 0.11, 0.19, 325);
      this.tone(311, 0.45, 'sawtooth', 0.12, 0.38, 220);
    }

    correct() {
      this.tone(523.25, 0.12, 'triangle', 0.13, 0);
      this.tone(659.25, 0.12, 'triangle', 0.13, 0.1);
      this.tone(783.99, 0.25, 'triangle', 0.14, 0.2);
    }

    fanfare() {
      this.tone(523.25, 0.12, 'triangle', 0.14, 0);
      this.tone(659.25, 0.12, 'triangle', 0.14, 0.12);
      this.tone(783.99, 0.14, 'triangle', 0.14, 0.24);
      this.tone(1046.5, 0.4, 'triangle', 0.16, 0.38);
    }
  }

  window.TufaSound = new SoundFX();
})();
