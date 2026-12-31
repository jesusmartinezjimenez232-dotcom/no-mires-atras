// =====================================================================
//  NO MIRES ATRÁS — js/audio.js
//  Audio 100 % Web Audio API: nada de archivos. Drone, viento, tensión,
//  pasos, puertas, susurros, golpes, campanas... se sintetizan al vuelo.
//  El AudioContext se crea en la primera interacción del usuario.
// =====================================================================

const ZONE_MIX = {
  z1: { drone: 0.085, df: 160, wind: 0.05, pad: 0.0, tension: 0.0, padF: [146.8, 196.0, 246.9] },
  z2: { drone: 0.095, df: 150, wind: 0.055, pad: 0.0, tension: 0.0, padF: [146.8, 196.0, 246.9] },
  z3: { drone: 0.12, df: 118, wind: 0.085, pad: 0.0, tension: 0.05, padF: [138.6, 164.8, 207.7] },
  z4: { drone: 0.115, df: 130, wind: 0.06, pad: 0.022, tension: 0.08, padF: [138.6, 164.8, 207.7] },
  z5: { drone: 0.1, df: 108, wind: 0.04, pad: 0.05, tension: 0.1, padF: [123.5, 164.8, 185.0] },
  z6: { drone: 0.04, df: 185, wind: 0.07, pad: 0.055, tension: 0.0, padF: [130.8, 164.8, 196.0] },
  menu: { drone: 0.075, df: 140, wind: 0.06, pad: 0.03, tension: 0.0, padF: [130.8, 155.6, 196.0] },
};

export class AudioEngine {
  constructor() {
    this.ctx = null; this.ready = false; this.vol = { master: 0.8, music: 0.65, sfx: 0.9 };
    this.zone = 'menu'; this.tension = 0; this.whisperT = 0; this.stepT = 0; this.droneNodes = null;
  }

  /** Crea el contexto y las capas continuas. Debe llamarse tras un gesto del usuario. */
  init() {
    if (this.ready) { this.ctx.resume && this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      const ctx = new AC(); this.ctx = ctx; this.ready = true;
      // Cadena: buses -> compresor -> master -> salida
      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -18; this.comp.knee.value = 18; this.comp.ratio.value = 4; this.comp.attack.value = 0.01; this.comp.release.value = 0.3;
      this.master = ctx.createGain(); this.musicBus = ctx.createGain(); this.sfxBus = ctx.createGain();
      this.musicBus.connect(this.comp); this.sfxBus.connect(this.comp); this.comp.connect(this.master); this.master.connect(ctx.destination);
      this.applyVolumes(true);

      // Ruido blanco reutilizable (2 s)
      const len = Math.floor(ctx.sampleRate * 2);
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      // --- Capa 1: drone grave (dos osciladores desafinados -> filtro -> ganancia) ---
      const dg = ctx.createGain(); dg.gain.value = 0; dg.connect(this.musicBus);
      const df = ctx.createBiquadFilter(); df.type = 'lowpass'; df.frequency.value = 160; df.Q.value = 3; df.connect(dg);
      const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 55;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 41.2;
      const o3 = ctx.createOscillator(); o3.type = 'triangle'; o3.frequency.value = 27.5;
      const g1 = ctx.createGain(); g1.gain.value = 0.5; const g2 = ctx.createGain(); g2.gain.value = 0.6; const g3 = ctx.createGain(); g3.gain.value = 0.7;
      o1.connect(g1); g1.connect(df); o2.connect(g2); g2.connect(df); o3.connect(g3); g3.connect(df);
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 60; lfo.connect(lg); lg.connect(df.frequency);
      o1.start(); o2.start(); o3.start(); lfo.start();
      this.drone = { gain: dg, filter: df, o1, o2, o3 };

      // --- Capa 2: viento (ruido -> filtro pasa-banda con LFO) ---
      const wsrc = ctx.createBufferSource(); wsrc.buffer = this.noiseBuf; wsrc.loop = true;
      const wf = ctx.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = 0.9;
      const wg = ctx.createGain(); wg.gain.value = 0; wsrc.connect(wf); wf.connect(wg); wg.connect(this.musicBus);
      const wl = ctx.createOscillator(); wl.frequency.value = 0.09; const wlg = ctx.createGain(); wlg.gain.value = 180; wl.connect(wlg); wlg.connect(wf.frequency);
      wsrc.start(); wl.start(); this.wind = { gain: wg, filter: wf };

      // --- Capa 3: siseo agudo ---
      const hsrc = ctx.createBufferSource(); hsrc.buffer = this.noiseBuf; hsrc.loop = true;
      const hf = ctx.createBiquadFilter(); hf.type = 'highpass'; hf.frequency.value = 5200;
      const hg = ctx.createGain(); hg.gain.value = 0; hsrc.connect(hf); hf.connect(hg); hg.connect(this.musicBus); hsrc.start();
      this.hiss = { gain: hg };

      // --- Capa 4: acorde de tensión (tres osciladores disonantes) ---
      const tg = ctx.createGain(); tg.gain.value = 0; tg.connect(this.musicBus);
      const tf = ctx.createBiquadFilter(); tf.type = 'lowpass'; tf.frequency.value = 900; tf.connect(tg);
      this.tOsc = [110, 116.5, 164.8].map((f, i) => { const o = ctx.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = 0.33; o.connect(g); g.connect(tf); o.start(); return o; });
      this.tensionLayer = { gain: tg, filter: tf };

      // --- Capa 5: pad (acorde suave para las zonas finales) ---
      const pg = ctx.createGain(); pg.gain.value = 0; pg.connect(this.musicBus);
      const pf = ctx.createBiquadFilter(); pf.type = 'lowpass'; pf.frequency.value = 700; pf.connect(pg);
      this.pad = { gain: pg, filter: pf, oscs: [], base: [146.8, 196.0, 246.9] };
      for (const f of this.pad.base) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = ctx.createGain(); g.gain.value = 0.3; o.connect(g); g.connect(pf); o.start(); this.pad.oscs.push(o); }

      this.setZone(this.zone, true);
    } catch (e) { this.ready = false; }
  }

  applyVolumes(instant = false) {
    if (!this.ready) return;
    const t = this.ctx.currentTime, tc = instant ? 0.01 : 0.04;
    this.master.gain.setTargetAtTime(this.vol.master, t, tc);
    this.musicBus.gain.setTargetAtTime(this.vol.music, t, tc);
    this.sfxBus.gain.setTargetAtTime(this.vol.sfx, t, tc);
  }

  setVolumes(v) { Object.assign(this.vol, v); this.applyVolumes(); }

  /** Cambia la mezcla continua según la zona. */
  setZone(id, instant = false) {
    this.zone = id; if (!this.ready) return;
    const m = ZONE_MIX[id] || ZONE_MIX.z1; const t = this.ctx.currentTime, tc = instant ? 0.2 : 1.6;
    this.drone.gain.gain.setTargetAtTime(m.drone, t, tc);
    this.drone.filter.frequency.setTargetAtTime(m.df, t, tc);
    this.drone.o1.frequency.setTargetAtTime(55 * (m.df / 150), t, tc);
    this.wind.gain.gain.setTargetAtTime(m.wind, t, tc);
    this.hiss.gain.gain.setTargetAtTime(0.006 + m.wind * 0.12, t, tc);
    this.tensionLayer.gain.gain.setTargetAtTime(m.tension + this.tension * 0.09, t, tc);
    this.pad.gain.gain.setTargetAtTime(m.pad, t, tc);
    m.padF.forEach((f, i) => { if (this.pad.oscs[i]) this.pad.oscs[i].frequency.setTargetAtTime(f, t, 1.5); });
  }

  /** Tensión 0..1 (sube con el miedo y las persecuciones). */
  setTension(x) {
    this.tension = Math.max(0, Math.min(1, x));
    if (!this.ready) return;
    const m = ZONE_MIX[this.zone] || ZONE_MIX.z1;
    this.tensionLayer.gain.gain.setTargetAtTime(m.tension + this.tension * 0.09, this.ctx.currentTime, 0.5);
  }

  /** Silencia las capas continuas (p. ej. durante un silencio absoluto de la historia). */
  setSilence(on) {
    if (!this.ready) return; const t = this.ctx.currentTime;
    const m = on ? { drone: 0, wind: 0, pad: 0, tension: 0 } : (ZONE_MIX[this.zone] || ZONE_MIX.z1);
    this.drone.gain.gain.setTargetAtTime(m.drone, t, 0.25); this.wind.gain.gain.setTargetAtTime(m.wind, t, 0.25);
    this.pad.gain.gain.setTargetAtTime(m.pad, t, 0.25); this.tensionLayer.gain.gain.setTargetAtTime(on ? 0 : (m.tension + this.tension * 0.09), t, 0.25);
  }

  // ---------- Helpers de síntesis ----------
  _noise(dur, vol, type, f0, f1, q = 1, delay = 0) {
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.02, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.sfxBus); src.start(t); src.stop(t + dur + 0.05);
  }

  _tone(freq, dur, vol, type = 'sine', f1 = null, delay = 0, dest = null) {
    const ctx = this.ctx, t = ctx.currentTime + delay;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }

  /** Reproduce un efecto de sonido sintetizado. opts: {vol, delay, dur, pitch} */
  play(name, opts = {}) {
    if (!this.ready) return; const v = opts.vol == null ? 1 : opts.vol, d = opts.delay || 0, dur = opts.dur || 0.4;
    try {
      switch (name) {
        case 'click': this._tone(1400, 0.05, 0.12 * v, 'square', 700, d); break;
        case 'ui': this._tone(520, 0.09, 0.1 * v, 'sine', 660, d); break;
        case 'pickup': this._tone(660, 0.12, 0.18 * v, 'triangle', 990, d); this._tone(990, 0.22, 0.12 * v, 'sine', 1320, d + 0.08); break;
        case 'paper': this._noise(0.32, 0.25 * v, 'highpass', 1800, 4200, 0.7, d); break;
        case 'step': this._noise(0.11, 0.22 * v, 'lowpass', 260, 90, 0.8, d); this._tone(70, 0.08, 0.12 * v, 'sine', 45, d); break;
        case 'enemyStep': this._tone(52, 0.24, 0.4 * v, 'sine', 32, d); this._noise(0.2, 0.18 * v, 'lowpass', 160, 60, 1, d); break;
        case 'doorOpen': this._tone(180, 0.55, 0.07 * v, 'sawtooth', 320, d); this._noise(0.5, 0.05 * v, 'bandpass', 700, 1500, 7, d); this._tone(95, 0.2, 0.12 * v, 'sine', 60, d + 0.5); break;
        case 'doorClose': this._tone(90, 0.28, 0.22 * v, 'sine', 50, d); this._noise(0.22, 0.16 * v, 'lowpass', 300, 120, 1, d); break;
        case 'slam': this._tone(70, 0.6, 0.55 * v, 'sine', 34, d); this._noise(0.45, 0.5 * v, 'lowpass', 900, 90, 1, d); this._tone(180, 0.15, 0.2 * v, 'square', 60, d); break;
        case 'slam3': for (let i = 0; i < 3; i++) { this._tone(60, 0.28, 0.5 * v, 'sine', 36, d + i * 0.42); this._noise(0.2, 0.4 * v, 'lowpass', 520, 90, 1, d + i * 0.42); } break;
        case 'locked': this._tone(150, 0.08, 0.22 * v, 'square', 110, d); this._tone(130, 0.1, 0.18 * v, 'square', 100, d + 0.12); break;
        case 'unlock': this._tone(900, 0.06, 0.14 * v, 'square', 500, d); this._tone(420, 0.14, 0.1 * v, 'triangle', 220, d + 0.09); this._tone(140, 0.22, 0.2 * v, 'sine', 70, d + 0.14); break;
        case 'switch': this._tone(2100, 0.03, 0.16 * v, 'square', 1200, d); this._noise(0.08, 0.1 * v, 'highpass', 3000, 3000, 1, d + 0.02); break;
        case 'power': this._tone(50, 2.2, 0.3 * v, 'sawtooth', 120, d); this._noise(1.6, 0.12 * v, 'bandpass', 300, 1800, 2, d); this._tone(1180, 0.4, 0.08 * v, 'sine', 1180, d + 1.8); break;
        case 'sting': [1046, 1108, 1568, 2093].forEach((f, i) => { this._tone(f, 1.9, 0.2 * v, 'sawtooth', f * 0.97, d + i * 0.004); this._tone(f * 0.5, 2.1, 0.16 * v, 'sawtooth', f * 0.49, d); }); this._noise(1.2, 0.25 * v, 'bandpass', 2500, 600, 3, d); break;
        case 'hit': this._tone(48, 0.7, 0.7 * v, 'sine', 28, d); this._noise(0.5, 0.6 * v, 'lowpass', 1200, 80, 1, d); this._tone(95, 0.9, 0.25 * v, 'sawtooth', 40, d); break;
        case 'scream': this._tone(700, 1.1, 0.28 * v, 'sawtooth', 180, d); this._tone(940, 1.0, 0.2 * v, 'square', 240, d); this._noise(1.0, 0.3 * v, 'bandpass', 3000, 700, 4, d); break;
        case 'whisper': {
          for (let i = 0; i < 7; i++) this._noise(Math.min(0.38, dur / 4), (0.1 + Math.random() * 0.07) * v, 'bandpass', 1400 + Math.random() * 2200, 900 + Math.random() * 1600, 6, d + i * (dur / 8) + Math.random() * 0.05);
          break;
        }
        case 'heartbeat': for (let i = 0; i < 2; i++) { this._tone(58, 0.16, 0.5 * v, 'sine', 38, d + i * 0.22); this._noise(0.1, 0.18 * v, 'lowpass', 120, 60, 1, d + i * 0.22); } break;
        case 'thud': this._tone(64, 0.5, 0.45 * v, 'sine', 32, d); this._noise(0.35, 0.35 * v, 'lowpass', 380, 70, 1, d); break;
        case 'flicker': this._tone(3200, 0.04, 0.08 * v, 'square', 900, d); this._noise(0.06, 0.1 * v, 'highpass', 2400, 2400, 1, d + 0.03); break;
        case 'chime': [523, 659, 784, 1046].forEach((f, i) => this._tone(f, 1.6, 0.14 * v, 'sine', f, d + i * 0.16)); break;
        case 'bell': [196, 294, 392].forEach((f, i) => { this._tone(f, 3.2, 0.16 * v, 'sine', f * 0.995, d + i * 0.02); this._tone(f * 2.01, 2, 0.06 * v, 'sine', f * 2, d + i * 0.02); }); break;
        case 'bugle': [392, 523, 659, 784].forEach((f, i) => this._tone(f, 0.7, 0.08 * v, 'triangle', f, d + i * 0.32)); break;
        case 'whoosh': this._noise(dur, 0.35 * v, 'bandpass', 200, 2600, 1.4, d); break;
        case 'static': this._noise(dur, 0.25 * v, 'highpass', 1800, 3600, 0.5, d); break;
        case 'glass': for (let i = 0; i < 10; i++) this._tone(1800 + Math.random() * 3600, 0.25 + Math.random() * 0.4, 0.06 * v, 'triangle', 900 + Math.random() * 900, d + Math.random() * 0.35); this._noise(0.5, 0.3 * v, 'highpass', 2500, 5000, 1, d); break;
        case 'breath': this._noise(dur, 0.22 * v, 'bandpass', 500, 900, 1.2, d); this._noise(dur, 0.14 * v, 'bandpass', 700, 380, 1.2, d + dur * 0.55); break;
        default: this._tone(440, 0.1, 0.08 * v, 'sine', 440, d);
      }
    } catch (e) { /* nunca debe romper el juego */ }
  }
}
