// Procedural Web Audio: generative ambient score and hand-made sound effects.
// No audio files are required; every sound is synthesised after a user gesture.

const SCALES = {
  menu: {
    bar: 7.2, root: 62, chords: [[62, 66, 69, 76], [59, 62, 66, 74], [55, 59, 62, 69], [57, 61, 64, 71]],
    melody: [74, 78, 81, 76, 74, 71, 69, 66, 69, 74], wave: 'sine', padVol: 0.035, melVol: 0.055, bass: 0.05,
  },
  forest: {
    bar: 6.4, root: 55, chords: [[55, 59, 62, 67], [52, 55, 59, 64], [48, 52, 55, 60], [50, 54, 57, 62]],
    melody: [67, 71, 74, 69, 67, 64, 62, 67, 71, 76, 74, 71], wave: 'triangle', padVol: 0.028, melVol: 0.06, bass: 0.055,
  },
  city: {
    bar: 6.8, root: 50, chords: [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 48, 52, 57]],
    melody: [62, 65, 69, 64, 62, 60, 57, 60, 62, 65, 67, 64], wave: 'triangle', padVol: 0.03, melVol: 0.045, bass: 0.065,
  },
  edge: {
    bar: 8.0, root: 50, chords: [[50, 57, 62, 64, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 64], [45, 52, 57, 61, 64]],
    melody: [74, 76, 81, 78, 76, 74, 69, 71, 74, 81, 86, 78], wave: 'sine', padVol: 0.03, melVol: 0.05, bass: 0.05,
  },
};

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class AudioEngine {
  constructor(settings = {}) {
    this.settings = { master: 0.8, music: 0.55, sfx: 0.8, ...settings };
    this.ctx = null;
    this.scene = null;
    this.ducked = false;
    this.barIndex = 0;
    this.nextBarTime = 0;
    this.bed = null;
    this.musicTimer = null;
    this.scratchNodes = [];
    this._unlocked = false;
  }

  get supported() {
    return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
  }

  // Must be called from a user gesture at least once.
  unlock() {
    if (!this.supported) return;
    if (!this.ctx) this._build();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this._unlocked = true;
    this._startScheduler();
    if (this.scene) this._applySceneAudio();
  }

  _build() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.music = ctx.createGain();
      this.sfx = ctx.createGain();
      this.music.connect(this.master);
      this.sfx.connect(this.master);
      this.master.connect(ctx.destination);

      // Soft echo for the ambient score.
      this.delay = ctx.createDelay(1.5);
      this.delay.delayTime.value = 0.42;
      this.feedback = ctx.createGain();
      this.feedback.gain.value = 0.26;
      this.delayFilter = ctx.createBiquadFilter();
      this.delayFilter.type = 'lowpass';
      this.delayFilter.frequency.value = 1400;
      this.music.connect(this.delay);
      this.delay.connect(this.delayFilter);
      this.delayFilter.connect(this.feedback);
      this.feedback.connect(this.delay);
      this.delayFilter.connect(this.master);
      this.delayWet = ctx.createGain();
      this.delayWet.gain.value = 0.35;
      this.music.connect(this.delayWet);
      this.delayWet.connect(this.delay);

      // Shared noise buffer for wind, rain, pencil scratches and footsteps.
      const len = Math.floor(ctx.sampleRate * 2.2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.035 * white) / 1.035;
        d[i] = last * 3.2 + white * 0.22;
      }
      this.noise = buf;
      this._applyVolumes();
    } catch (_) {
      this.ctx = null;
    }
  }

  _applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const s = this.settings;
    const mv = Math.pow(Math.max(0, Math.min(1, s.music)), 1.2) * (this.ducked ? 0.38 : 1);
    this.master.gain.setTargetAtTime(s.master, t, 0.04);
    this.music.gain.setTargetAtTime(mv, t, 0.08);
    this.sfx.gain.setTargetAtTime(s.sfx, t, 0.03);
  }

  applySettings(settings) {
    this.settings = { ...this.settings, ...settings };
    this._applyVolumes();
  }

  setDucked(ducked) {
    this.ducked = !!ducked;
    this._applyVolumes();
  }

  setScene(scene) {
    if (this.scene === scene) return;
    this.scene = scene;
    if (this.ctx) this._applySceneAudio();
  }

  _applySceneAudio() {
    if (!this.ctx) return;
    this.barIndex = 0;
    this.nextBarTime = this.ctx.currentTime + 0.25;
    this._setBed();
  }

  _startScheduler() {
    if (!this.ctx || this.musicTimer) return;
    this.musicTimer = setInterval(() => this._schedule(), 220);
    this._schedule();
  }

  _schedule() {
    if (!this.ctx || !this.scene || this.ctx.state !== 'running') return;
    const def = SCALES[this.scene];
    if (!def) return;
    const now = this.ctx.currentTime;
    if (this.nextBarTime < now - 2) this.nextBarTime = now + 0.1;
    let guard = 0;
    while (this.nextBarTime < now + 2.4 && guard++ < 4) {
      this._scheduleBar(def, this.barIndex, this.nextBarTime);
      this.barIndex++;
      this.nextBarTime += def.bar;
    }
  }

  _scheduleBar(def, index, t0) {
    const ctx = this.ctx;
    const bus = this.music;
    const chord = def.chords[index % def.chords.length];
    const bar = def.bar;
    const scene = this.scene;

    // Pad: slow overlapping chord tones.
    chord.forEach((m, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i === 0 ? 'sine' : 'triangle';
      o.frequency.value = mtof(m);
      o.detune.value = (i - 1) * 4;
      const peak = def.padVol * (i === 0 ? 1.25 : 0.68);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 1.1 + i * 0.12);
      g.gain.setValueAtTime(peak, t0 + bar * 0.58);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + bar + 1.6);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = scene === 'city' ? 720 : 1250;
      o.connect(g); g.connect(lp); lp.connect(bus);
      o.start(t0); o.stop(t0 + bar + 1.8);
    });

    // Low root.
    {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = mtof(def.root - 12 + (index % 2 ? 0 : 0));
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(def.bass, t0 + 0.45);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + bar * 0.95);
      o.connect(g); g.connect(bus);
      o.start(t0); o.stop(t0 + bar + 0.2);
    }

    // Sparse melody drawn from the scene's note pool, deterministic per bar.
    const notes = def.melody;
    const count = scene === 'edge' ? 4 : 5;
    for (let i = 0; i < count; i++) {
      const pick = notes[(index * 3 + i * 2 + (i * i)) % notes.length];
      const when = t0 + 0.35 + (i / count) * (bar * 0.84) + ((index * 17 + i * 13) % 7) * 0.035;
      this._tone({
        freq: mtof(pick + (i === count - 1 && index % 3 === 0 ? 12 : 0)),
        type: def.wave, dur: scene === 'edge' ? 2.6 : 1.9, vol: def.melVol * (0.8 + ((i * 7 + index) % 4) * 0.08),
        attack: scene === 'city' ? 0.02 : 0.07, when, bus, filter: scene === 'city' ? 1500 : 2400,
      });
    }

    // Scene colours: distant bells / clock chimes / bird answers.
    if (scene === 'city' && index % 2 === 1) {
      this._bell(mtof(62), t0 + bar * 0.3, 4.2, 0.032, bus);
      this._bell(mtof(57), t0 + bar * 0.58, 3.6, 0.022, bus);
    }
    if (scene === 'edge' && index % 2 === 0) {
      this._bell(mtof(86), t0 + bar * 0.42, 3.2, 0.02, bus);
      this._bell(mtof(81), t0 + bar * 0.68, 2.8, 0.016, bus);
    }
    if (scene === 'forest') {
      const when = t0 + (index % 2 ? bar * 0.42 : bar * 0.7);
      this._tone({ freq: 1560 + (index % 4) * 110, freqEnd: 1980 + (index % 3) * 130, type: 'sine', dur: 0.16, vol: 0.018, when, bus });
      this._tone({ freq: 1740 + (index % 3) * 90, freqEnd: 1480, type: 'sine', dur: 0.18, vol: 0.014, when: when + 0.24, bus });
    }
  }

  _setBed() {
    if (!this.ctx) return;
    this._stopBed();
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const scene = this.scene;
    let level = 0.0;
    if (scene === 'forest') { filter.type = 'bandpass'; filter.frequency.value = 480; filter.Q.value = 0.65; level = 0.075; }
    else if (scene === 'city') { filter.type = 'lowpass'; filter.frequency.value = 260; filter.Q.value = 0.5; level = 0.11; }
    else if (scene === 'edge') { filter.type = 'highpass'; filter.frequency.value = 1900; filter.Q.value = 0.4; level = 0.032; }
    else if (scene === 'menu') { filter.type = 'bandpass'; filter.frequency.value = 360; filter.Q.value = 0.5; level = 0.04; }
    else { level = 0.0001; filter.type = 'lowpass'; filter.frequency.value = 300; }
    lfo.frequency.value = scene === 'edge' ? 0.11 : 0.07;
    lfoGain.gain.value = scene === 'city' ? 120 : 170;
    lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(level, ctx.currentTime + 2.2);
    src.connect(filter); filter.connect(gain); gain.connect(this.music);
    src.start();
    lfo.start();
    this.bed = { src, gain, lfo };
  }

  _stopBed() {
    if (!this.bed || !this.ctx) return;
    const { src, gain, lfo } = this.bed;
    try {
      const t = this.ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0.0001, t, 0.25);
      src.stop(t + 1.1);
      lfo.stop(t + 1.1);
    } catch (_) { /* already stopped */ }
    this.bed = null;
  }

  _tone({ freq, freqEnd, type = 'sine', dur = 0.2, vol = 0.1, attack = 0.005, when = 0, bus = null, filter = 0, q = 0.7 }) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = (when || ctx.currentTime);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(20, freq), t);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.max(0.002, attack));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = filter; f.Q.value = q;
      o.connect(g); g.connect(f); f.connect(bus || this.sfx);
    } else {
      o.connect(g); g.connect(bus || this.sfx);
    }
    o.start(t); o.stop(t + dur + 0.05);
  }

  _bell(freq, when, dur, vol, bus) {
    if (!this.ctx) return;
    this._tone({ freq, type: 'sine', dur, vol, attack: 0.01, when, bus });
    this._tone({ freq: freq * 2.01, type: 'sine', dur: dur * 0.55, vol: vol * 0.35, attack: 0.008, when, bus });
    this._tone({ freq: freq * 2.98, type: 'sine', dur: dur * 0.32, vol: vol * 0.16, attack: 0.006, when, bus });
  }

  _noise({ dur = 0.12, vol = 0.1, freq = 900, freqEnd = 0, type = 'bandpass', q = 0.8, when = 0, bus = null }) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = when || ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(bus || this.sfx);
    src.start(t); src.stop(t + dur + 0.05);
  }

  // --- Sound effects -------------------------------------------------------

  uiClick() { this._tone({ freq: 520, freqEnd: 390, type: 'triangle', dur: 0.08, vol: 0.09 }); }
  uiHover() { this._tone({ freq: 880, type: 'sine', dur: 0.045, vol: 0.022 }); }
  jump() {
    this._tone({ freq: 310, freqEnd: 560, type: 'triangle', dur: 0.15, vol: 0.1, filter: 1800 });
    this._noise({ dur: 0.07, vol: 0.035, freq: 1600, type: 'highpass' });
  }
  land() {
    this._tone({ freq: 120, freqEnd: 62, type: 'sine', dur: 0.14, vol: 0.15 });
    this._noise({ dur: 0.09, vol: 0.06, freq: 420, type: 'lowpass' });
  }
  step() { this._noise({ dur: 0.045, vol: 0.022, freq: 700, type: 'bandpass', q: 0.6 }); }
  graphite() {
    const t = this.ctx ? this.ctx.currentTime : 0;
    this._bell(1046, t, 0.55, 0.085, this.sfx);
    this._bell(1568, t + 0.075, 0.5, 0.065, this.sfx);
    this._noise({ dur: 0.09, vol: 0.03, freq: 3600, type: 'highpass', when: t });
  }
  deny() {
    this._tone({ freq: 190, freqEnd: 150, type: 'triangle', dur: 0.15, vol: 0.08 });
    this._tone({ freq: 150, freqEnd: 120, type: 'triangle', dur: 0.18, vol: 0.07, when: this.ctx ? this.ctx.currentTime + 0.1 : 0 });
  }
  checkpoint() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [659.25, 830.6, 987.77, 1318.5].forEach((f, i) => this._bell(f, t + i * 0.11, 1.3, 0.065, this.sfx));
  }
  save() {
    this._tone({ freq: 740, type: 'sine', dur: 0.09, vol: 0.055 });
    this._tone({ freq: 988, type: 'sine', dur: 0.12, vol: 0.05, when: this.ctx ? this.ctx.currentTime + 0.08 : 0 });
  }
  memory() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this._bell(f, t + i * 0.14, 2.2, 0.07, this.sfx));
    this._noise({ dur: 1.1, vol: 0.02, freq: 5200, type: 'highpass', when: t });
  }
  secret() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => this._bell(f, t + i * 0.09, 1.0, 0.055, this.sfx));
  }
  solved() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this._tone({ freq: f, type: 'triangle', dur: 0.55, vol: 0.075, when: t + i * 0.13, filter: 2400 });
      this._bell(f * 2, t + i * 0.13, 0.8, 0.02, this.sfx);
    });
  }
  switchOn() {
    this._tone({ freq: 330, freqEnd: 440, type: 'triangle', dur: 0.12, vol: 0.08 });
    this._noise({ dur: 0.05, vol: 0.045, freq: 2000, type: 'bandpass' });
  }
  switchWrong() {
    this._tone({ freq: 220, freqEnd: 130, type: 'triangle', dur: 0.26, vol: 0.09 });
    this._tone({ freq: 165, freqEnd: 98, type: 'triangle', dur: 0.3, vol: 0.07, when: this.ctx ? this.ctx.currentTime + 0.08 : 0 });
  }
  reveal() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise({ dur: 0.75, vol: 0.1, freq: 320, freqEnd: 3200, type: 'bandpass', q: 1.1, when: t });
    this._bell(1318.5, t + 0.08, 1.4, 0.05, this.sfx);
    this._bell(1760, t + 0.2, 1.6, 0.04, this.sfx);
    this._tone({ freq: 440, freqEnd: 880, type: 'sine', dur: 0.5, vol: 0.055, when: t });
  }
  revealEnd() {
    this._noise({ dur: 0.45, vol: 0.055, freq: 2400, freqEnd: 280, type: 'bandpass', q: 0.9 });
    this._tone({ freq: 660, freqEnd: 330, type: 'sine', dur: 0.4, vol: 0.04 });
  }
  erase() {
    this._noise({ dur: 0.5, vol: 0.11, freq: 900, freqEnd: 160, type: 'bandpass', q: 0.6 });
    this._tone({ freq: 220, freqEnd: 70, type: 'triangle', dur: 0.45, vol: 0.08 });
  }
  respawn() {
    this._noise({ dur: 0.34, vol: 0.06, freq: 380, freqEnd: 1300, type: 'bandpass', q: 0.8 });
    this._tone({ freq: 330, freqEnd: 523, type: 'sine', dur: 0.35, vol: 0.045 });
  }
  restoreDone() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [587.33, 739.99, 880, 1174.66].forEach((f, i) => this._bell(f, t + i * 0.1, 1.25, 0.06, this.sfx));
  }
  startScratch(duration = 2.2) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noise; src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = 2300; f.Q.value = 1.1;
    const f2 = ctx.createBiquadFilter();
    f2.type = 'highpass'; f2.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    let step = 0.052;
    for (let time = 0; time < duration; time += step) {
      const accent = Math.sin(time * 19) * 0.5 + 0.5;
      g.gain.setValueAtTime(0.018 + accent * 0.075, t + time);
      g.gain.setValueAtTime(0.008, t + time + step * 0.55);
      f.frequency.setValueAtTime(1900 + Math.sin(time * 13.7) * 700 + accent * 800, t + time);
    }
    g.gain.setValueAtTime(0.0001, t + duration + 0.08);
    src.connect(f); f.connect(f2); f2.connect(g); g.connect(this.sfx);
    src.start(t); src.stop(t + duration + 0.15);
    this.scratchNodes.push(src);
    src.onended = () => { this.scratchNodes = this.scratchNodes.filter((n) => n !== src); };
  }
  complete() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const notes = [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((f, i) => {
      this._tone({ freq: f, type: 'triangle', dur: 1.1, vol: 0.085, when: t + i * 0.16, filter: 2600 });
      this._tone({ freq: f * 2, type: 'sine', dur: 0.8, vol: 0.025, when: t + i * 0.16 });
    });
    [261.63, 329.63, 392].forEach((f) => this._tone({ freq: f, type: 'sine', dur: 3.2, vol: 0.04, attack: 0.3, when: t + 0.9 }));
  }
  clockToll(count = 3) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < count; i++) {
      const w = t + 0.45 + i * 1.15;
      this._bell(146.83, w, 3.4, 0.11, this.sfx);
      this._bell(220, w, 2.8, 0.055, this.sfx);
      this._bell(293.66, w + 0.02, 2.0, 0.03, this.sfx);
    }
  }
  door() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._noise({ dur: 2.3, vol: 0.08, freq: 160, freqEnd: 420, type: 'lowpass', when: t });
    this._tone({ freq: 110, freqEnd: 164.81, type: 'sine', dur: 2.6, vol: 0.08, attack: 0.5, when: t + 0.2 });
    this._bell(329.63, t + 1.3, 2.4, 0.045, this.sfx);
  }
}

export { SCALES };
