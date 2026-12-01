(function () {
  const Sound = {
    ctx: null,
    muted: false,
    ready: false,

    init() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
          this.master = this.ctx.createGain();
          this.master.gain.value = 0.9;
          this.master.connect(this.ctx.destination);
        }
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.ready = true;
      } catch (e) { /* 声音不可用继续游戏 */ }
    },

    setMuted(v) {
      this.muted = v;
      try { localStorage.setItem('rc.muted', v ? '1' : '0'); } catch (e) { /* ignore */ }
    },

    tone(freq, dur, type, vol, delay = 0, slideTo) {
      if (!this.ready || this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g).connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    },

    noise(dur, vol, delay = 0, freq = 2200) {
      if (!this.ready || this.muted || !this.ctx) return;
      const t0 = this.ctx.currentTime + delay;
      const n = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const g = this.ctx.createGain();
      g.gain.value = vol || 0.06;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq;
      src.connect(f).connect(g).connect(this.master);
      src.start(t0);
    },

    cut() {
      this.noise(0.06, 0.08, 0, 2600);
      this.tone(1520, 0.045, 'square', 0.03, 0, 920);
      this.noise(0.05, 0.05, 0.045, 3000);
      this.tone(1760, 0.04, 'triangle', 0.035, 0.05, 1100);
    },
    paste() { this.tone(185, 0.1, 'sine', 0.16, 0, 92); this.noise(0.05, 0.045, 0, 1400); },
    rotate() { this.noise(0.04, 0.03, 0, 1800); this.tone(440, 0.07, 'triangle', 0.055, 0, 660); },
    flip() { this.noise(0.04, 0.03, 0, 2100); this.tone(520, 0.07, 'sine', 0.055, 0, 390); },
    scaleUp() { this.tone(320, 0.11, 'sine', 0.075, 0, 640); this.tone(640, 0.07, 'triangle', 0.05, 0.06, 820); },
    scaleDown() { this.tone(540, 0.11, 'sine', 0.07, 0, 260); },
    lockOpen() {
      this.tone(140, 0.12, 'sawtooth', 0.07, 0, 95);
      this.tone(920, 0.08, 'triangle', 0.07, 0.08, 1280);
    },
    whoosh() {
      this.noise(0.22, 0.06, 0, 1400);
      this.tone(240, 0.22, 'sine', 0.05, 0, 420);
    },
    wingFlap() {
      this.noise(0.07, 0.05, 0, 1700);
      this.noise(0.07, 0.045, 0.1, 1900);
      this.tone(660, 0.06, 'triangle', 0.045, 0.04, 880);
    },
    zap() {
      this.tone(220, 0.06, 'square', 0.06, 0, 440);
      this.tone(580, 0.08, 'sawtooth', 0.05, 0.06, 180);
      this.tone(740, 0.05, 'triangle', 0.055, 0.16, 980);
      this.tone(880, 0.05, 'triangle', 0.055, 0.28, 1140);
    },
    tapeRoll() {
      this.noise(0.28, 0.055, 0, 2200);
      this.tone(392, 0.18, 'sine', 0.05, 0.05, 523);
    },
    ghostPhase() {
      this.tone(480, 0.22, 'sine', 0.06, 0, 620);
      this.tone(620, 0.26, 'sine', 0.045, 0.12, 440);
    },
    eraseGate() {
      this.noise(0.18, 0.05, 0, 1800);
      this.tone(620, 0.22, 'triangle', 0.065, 0, 260);
    },
    bounce() { this.tone(240, 0.16, 'sine', 0.11, 0, 560); },
    meow() { this.tone(540, 0.12, 'triangle', 0.08, 0, 760); this.tone(760, 0.18, 'triangle', 0.07, 0.1, 460); },
    purr() { this.tone(125, 0.25, 'sawtooth', 0.025, 0, 110); },
    alarm() {
      for (let i = 0; i < 4; i++) {
        this.tone(1320, 0.06, 'square', 0.04, i * 0.075, 1180);
      }
    },
    sunChime() {
      [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.2, 'sine', 0.065, i * 0.065));
    },
    gear() { this.tone(220, 0.12, 'sawtooth', 0.045, 0, 330); this.noise(0.06, 0.04, 0.03, 1200); },
    pauseClick() { this.tone(300, 0.05, 'square', 0.05, 0, 180); this.tone(180, 0.06, 'triangle', 0.06, 0.04, 120); },
    doorOpen() { this.tone(280, 0.18, 'triangle', 0.08, 0, 420); this.noise(0.08, 0.03, 0.04, 900); },
    tunnelPop() { this.tone(190, 0.12, 'sine', 0.12, 0, 480); this.tone(480, 0.1, 'triangle', 0.07, 0.11, 260); },
    stamp() { this.tone(160, 0.08, 'triangle', 0.14, 0, 80); this.tone(660, 0.14, 'sine', 0.06, 0.04, 880); },
    brake() { this.tone(320, 0.22, 'sawtooth', 0.04, 0, 160); },
    success() { this.tone(523, 0.12, 'triangle', 0.1, 0.02); this.tone(784, 0.16, 'triangle', 0.09, 0.13); },
    win() {
      this.tone(523, 0.14, 'triangle', 0.1, 0);
      this.tone(659, 0.14, 'triangle', 0.09, 0.09);
      this.tone(784, 0.16, 'triangle', 0.09, 0.18);
      this.tone(1046, 0.32, 'triangle', 0.1, 0.27);
    },
    click() { this.tone(660, 0.04, 'square', 0.03); },
    deny() { this.tone(150, 0.09, 'square', 0.045, 0, 110); },
    take() { this.tone(880, 0.06, 'triangle', 0.06, 0, 1320); }
  };

  try {
    const m = localStorage.getItem('rc.muted');
    if (m === '1') Sound.muted = true;
  } catch (e) { /* ignore */ }

  window.Sound = Sound;
})();
