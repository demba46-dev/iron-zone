class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this._createNoiseBuffer();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffer() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 1.2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _envGain(start, peak, duration, dest) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    g.connect(dest || this.ctx.destination);
    return g;
  }

  playShot(weaponId, distance = 0) {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const volScale = Math.max(0.05, Math.min(1, 1 - distance / 150));
    if (volScale <= 0.05) return;

    const now = this.ctx.currentTime;
    const profiles = {
      m4a1: { f1: 1100, f2: 260, dur: 0.12, punch: 165, vol: 0.28 },
      ak47: { f1: 880, f2: 190, dur: 0.16, punch: 135, vol: 0.34 },
      mp5k: { f1: 1500, f2: 420, dur: 0.09, punch: 210, vol: 0.22 },
      kar98k: { f1: 950, f2: 110, dur: 0.42, punch: 105, vol: 0.44 },
      m870: { f1: 720, f2: 120, dur: 0.28, punch: 95, vol: 0.42 },
    };
    const p = profiles[weaponId] || profiles.m4a1;

    // Noise burst (gunpowder crack)
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(p.f1, now);
    filter.frequency.exponentialRampToValueAtTime(p.f2, now + p.dur);
    filter.Q.value = weaponId === 'kar98k' ? 0.6 : 0.9;

    const g = this._envGain(now, p.vol * volScale, p.dur);
    src.connect(filter);
    filter.connect(g);
    src.start(now);
    src.stop(now + p.dur + 0.03);

    // Low punch oscillator
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(p.punch, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + Math.min(0.14, p.dur));
    const og = this._envGain(now, p.vol * 0.8 * volScale, Math.min(0.16, p.dur));
    osc.connect(og);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playHit(isHeadshot = false) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = isHeadshot ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isHeadshot ? 1750 : 980, now);
    osc.frequency.exponentialRampToValueAtTime(isHeadshot ? 2400 : 420, now + 0.075);
    const g = this._envGain(now, isHeadshot ? 0.24 : 0.14, isHeadshot ? 0.12 : 0.07);
    osc.connect(g);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  playKill() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      const g = this._envGain(now + i * 0.055, 0.14, 0.26);
      osc.connect(g);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.28);
    });
  }

  playReload() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [0, 0.26].forEach((offset, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(i === 0 ? 480 : 720, now + offset);
      osc.frequency.exponentialRampToValueAtTime(i === 0 ? 220 : 420, now + offset + 0.06);
      const g = this._envGain(now + offset, 0.09, 0.07);
      osc.connect(g);
      osc.start(now + offset);
      osc.stop(now + offset + 0.08);
    });
  }

  playPickup() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.09);
    const g = this._envGain(now, 0.12, 0.12);
    osc.connect(g);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playHeal() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [440, 554.37, 659.25].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      const g = this._envGain(now + idx * 0.08, 0.1, 0.22);
      osc.connect(g);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.25);
    });
  }

  playStep(sprint = false) {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = sprint ? 480 : 320;
    const g = this._envGain(now, sprint ? 0.075 : 0.045, 0.065);
    src.connect(f);
    f.connect(g);
    src.start(now);
    src.stop(now + 0.08);
  }

  playExplosion(distance = 0) {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const vol = Math.max(0.08, Math.min(1, 1 - distance / 180));
    const now = this.ctx.currentTime;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(55, now + 0.9);
    const g = this._envGain(now, 0.55 * vol, 0.95);
    src.connect(filter);
    filter.connect(g);
    src.start(now);
    src.stop(now + 1.0);

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.55);
    const og = this._envGain(now, 0.5 * vol, 0.6);
    osc.connect(og);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  playDamage() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.14);
    const f = this.ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 340;
    const g = this._envGain(now, 0.18, 0.15);
    osc.connect(f);
    f.connect(g);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playAirdrop() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    [330, 440, 330].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.16);
      const g = this._envGain(now + i * 0.16, 0.08, 0.22);
      osc.connect(g);
      osc.start(now + i * 0.16);
      osc.stop(now + i * 0.16 + 0.25);
    });
  }

  playVictory() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.12);
      const g = this._envGain(now + i * 0.12, 0.16, 0.55);
      osc.connect(g);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.58);
    });
  }

  playBounce() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.05);
    const g = this._envGain(now, 0.08, 0.06);
    osc.connect(g);
    osc.start(now);
    osc.stop(now + 0.07);
  }
}

export const sound = new SoundEngine();
