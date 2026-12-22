// Paisaje sonoro generado con Web Audio (sin archivos de audio).
export class Sonido {
  constructor() { this.ctx = null; this.on = true; this.emitters = []; }
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = this.on ? .9 : 0; this.master.connect(c.destination);
    // ruido base reutilizable
    const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } // ruido marrón
    this.brown = buf;
    const wb = c.createBuffer(1, c.sampleRate, c.sampleRate), wd = wb.getChannelData(0); for (let i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
    this.white = wb;
    // murmullo de ciudad
    const hum = c.createBufferSource(); hum.buffer = buf; hum.loop = true;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    this.humGain = c.createGain(); this.humGain.gain.value = .22;
    hum.connect(lp).connect(this.humGain).connect(this.master); hum.start();
    // música de la concha (bambuco instrumental generado) y prácticas del conservatorio
    this.music = this.makeEmitter(); this.piano = this.makeEmitter();
    this.pianoNext = c.currentTime + 1; this.pianoStep = 0;
    // pista de bambuco (trío andino, composición original sintetizada) en bucle
    fetch('audio/bambuco.mp3').then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(buf => {
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(this.music.g); src.start();
    }).catch(() => { });
    // río: ruido filtrado continuo
    const rv = c.createBufferSource(); rv.buffer = this.white; rv.loop = true;
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = .5;
    const rl = c.createBufferSource(); rl.buffer = buf; rl.loop = true;
    this.riverGain = c.createGain(); this.riverGain.gain.value = 0;
    rv.connect(bp).connect(this.riverGain); rl.connect(this.riverGain); this.riverGain.connect(this.master); rv.start(); rl.start();
    // viento de alta montaña
    const wnd = c.createBufferSource(); wnd.buffer = buf; wnd.loop = true; wnd.playbackRate.value = .7;
    const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = .7;
    this.windGain = c.createGain(); this.windGain.gain.value = 0; wnd.connect(wf).connect(this.windGain).connect(this.master); wnd.start();
    this.windF = wf;
    this.trafficT = 2; this.birdT = 1;
  }
  setOn(v) { this.on = v; if (this.master) this.master.gain.setTargetAtTime(v ? .9 : 0, this.ctx.currentTime, .05); }
  makeEmitter() { const g = this.ctx.createGain(); g.gain.value = 0; const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null; if (p) { g.connect(p).connect(this.master); } else g.connect(this.master); return { g, p }; }
  // volumen y paneo de una fuente según la posición del oyente
  place(em, sx, sz, lx, lz, yaw, range, gain) {
    const dx = sx - lx, dz = sz - lz, d = Math.hypot(dx, dz);
    const v = Math.max(0, 1 - d / range) ** 1.6 * gain;
    em.g.gain.setTargetAtTime(v, this.ctx.currentTime, .15);
    if (em.p) { const ang = Math.atan2(dx, dz) - yaw; em.p.pan.setTargetAtTime(Math.max(-.9, Math.min(.9, Math.sin(ang) * -1)), this.ctx.currentTime, .15); }
    return v;
  }
  oneShot(sx, sz, l, range, gain) {
    const dx = sx - l.x, dz = sz - l.z, d = Math.hypot(dx, dz); const v = Math.max(0, 1 - d / range) ** 1.5 * gain; if (v < .01) return null;
    const g = this.ctx.createGain(); g.gain.value = v;
    if (this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-.9, Math.min(.9, -Math.sin(Math.atan2(dx, dz) - l.yaw))); g.connect(p).connect(this.master); } else g.connect(this.master);
    return g;
  }
  // ---------- tonos ----------
  pluck(dest, f, t, dur = .5, vol = .25, type = 'triangle') {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter();
    o.type = type; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f * 6, t); fl.frequency.exponentialRampToValueAtTime(f * 1.5, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(fl).connect(g).connect(dest); o.start(t); o.stop(t + dur + .05);
  }
  noise(dest, t, dur, f, q, vol, type = 'bandpass') {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.white;
    const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(fl).connect(g).connect(dest); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  // ---------- eventos ----------
  paso(run) { if (!this.ctx) return; this.noise(this.master, this.ctx.currentTime, run ? .07 : .06, run ? 1400 : 1100, .8, run ? .16 : .11); }
  chirp(x, z, l) {
    const g = this.oneShot(x, z, l, 45, .25); if (!g) return;
    const t0 = this.ctx.currentTime, n = 2 + Math.floor(Math.random() * 4), base = 2600 + Math.random() * 1600;
    for (let i = 0; i < n; i++) {
      const t = t0 + i * (.09 + Math.random() * .05), o = this.ctx.createOscillator(), e = this.ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * .4), t + .06);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.35, t + .01); e.gain.exponentialRampToValueAtTime(.001, t + .08);
      o.connect(e).connect(g); o.start(t); o.stop(t + .1);
    }
  }
  coo(x, z, l) {
    const g = this.oneShot(x, z, l, 18, .5); if (!g) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), e = this.ctx.createGain(), lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(260, t + .55);
    lfo.frequency.value = 22; lg.gain.value = 18; lfo.connect(lg).connect(o.frequency);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.3, t + .08); e.gain.linearRampToValueAtTime(0, t + .6);
    o.connect(e).connect(g); o.start(t); lfo.start(t); o.stop(t + .65); lfo.stop(t + .65);
  }
  aleteo(x, z, l) { const g = this.oneShot(x, z, l, 25, .6); if (!g) return; const t = this.ctx.currentTime; for (let i = 0; i < 7; i++) this.noise(g, t + i * .045, .05, 700, .7, .5); }
  ladrido(x, z, l) {
    const g = this.oneShot(x, z, l, 35, .55); if (!g) return;
    const t0 = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const t = t0 + i * .22, o = this.ctx.createOscillator(), e = this.ctx.createGain(), f = this.ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(260, t + .12);
      f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.5, t + .01); e.gain.exponentialRampToValueAtTime(.001, t + .14);
      o.connect(f).connect(e).connect(g); o.start(t); o.stop(t + .16);
      this.noise(g, t, .1, 1200, 1, .25);
    }
  }
  mugido(x, z, l) {
    const g = this.oneShot(x, z, l, 60, .6); if (!g) return;
    const t = this.ctx.currentTime, o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), e = this.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(150, t); o.frequency.linearRampToValueAtTime(120, t + 1.1); o.frequency.linearRampToValueAtTime(95, t + 1.5);
    f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(900, t + .4); f.frequency.linearRampToValueAtTime(400, t + 1.5);
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.4, t + .2); e.gain.linearRampToValueAtTime(.3, t + 1.2); e.gain.linearRampToValueAtTime(0, t + 1.6);
    o.connect(f).connect(e).connect(g); o.start(t); o.stop(t + 1.7);
  }
  pito(l) { const t = this.ctx.currentTime, g = this.ctx.createGain(); g.gain.value = .05; g.connect(this.master); for (const [f, dt] of [[440, 0], [440, .28]]) { const o = this.ctx.createOscillator(), e = this.ctx.createGain(); o.type = 'square'; o.frequency.value = f; e.gain.setValueAtTime(0, t + dt); e.gain.linearRampToValueAtTime(.5, t + dt + .02); e.gain.linearRampToValueAtTime(0, t + dt + .2); o.connect(e).connect(g); o.start(t + dt); o.stop(t + dt + .22); } }
  carroPasa() {
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(); s.buffer = this.brown; s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(200, t); f.frequency.linearRampToValueAtTime(700, t + 1.6); f.frequency.linearRampToValueAtTime(220, t + 3.4);
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.18, t + 1.6); g.gain.linearRampToValueAtTime(0, t + 3.4);
    let dest = this.master; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.setValueAtTime(-.7, t); p.pan.linearRampToValueAtTime(.7, t + 3.4); p.connect(this.master); dest = p; }
    s.connect(f).connect(g).connect(dest); s.start(t); s.stop(t + 3.5);
  }
  campana() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.pluck(this.master, f, t + i * .09, .9, .18, 'sine'));
  }
  fanfarria() {
    if (!this.ctx) return; const t = this.ctx.currentTime;
    [[392, 0], [523.25, .14], [659.25, .28], [783.99, .42], [659.25, .62], [783.99, .74]].forEach(([f, d]) => { this.pluck(this.master, f, t + d, .7, .2, 'triangle'); this.pluck(this.master, f / 2, t + d, .7, .1, 'sine'); });
  }
  puerta() { if (!this.ctx) return; const t = this.ctx.currentTime; [196, 246.94, 293.66, 392, 493.88, 587.33].forEach((f, i) => this.pluck(this.master, f, t + i * .12, 1.4, .16, 'sine')); }

  // ---------- bucle por cuadro ----------
  update(dt, l, sources) {
    if (!this.ctx || !this.on) return;
    const c = this.ctx;
    this.humGain.gain.setTargetAtTime(sources.hum, c.currentTime, .5);
    const gust = .65 + .35 * Math.sin(c.currentTime * .31) * Math.sin(c.currentTime * .13 + 1);
    this.windGain.gain.setTargetAtTime((sources.wind || 0) * gust, c.currentTime, .4);
    this.windF.frequency.setTargetAtTime(380 + 220 * gust, c.currentTime, .4);
    this.riverGain.gain.setTargetAtTime(sources.river == null ? 0 : Math.max(0, 1 - sources.river / 70) ** 1.5 * .5, c.currentTime, .3);
    if (sources.music) this.place(this.music, sources.music[0], sources.music[1], l.x, l.z, l.yaw, sources.musicRange || 80, 1.1); else this.music.g.gain.setTargetAtTime(0, c.currentTime, .3);
    const vp = sources.piano ? this.place(this.piano, sources.piano[0], sources.piano[1], l.x, l.z, l.yaw, 55, .8) : (this.piano.g.gain.setTargetAtTime(0, c.currentTime, .3), 0);
    if (vp > .002) {
      while (this.pianoNext < c.currentTime + .25) {
        const sc = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
        const i = this.pianoStep % 16, f = sc[i < 8 ? i : 15 - i];
        this.pluck(this.piano.g, f, this.pianoNext, .9, .12, 'sine'); this.pluck(this.piano.g, f * 2, this.pianoNext, .4, .03, 'sine');
        this.pianoNext += (this.pianoStep % 16 === 15) ? 1.6 : .26; this.pianoStep++;
      }
    } else this.pianoNext = c.currentTime + .1;
    // tráfico lejano y pitos esporádicos (más en las calles)
    this.trafficT -= dt; if (this.trafficT < 0) { this.trafficT = (3 + Math.random() * 6) * (sources.traffic || 1); if (sources.traffic) { this.carroPasa(); if (Math.random() < .15 && sources.traffic < 2) this.pito(l); } }
    // pájaros cerca de parques y arboledas
    this.birdT -= dt; if (this.birdT < 0) { this.birdT = .6 + Math.random() * 1.8; const s = sources.birds[Math.floor(Math.random() * sources.birds.length)]; if (s) this.chirp(s[0] + (Math.random() - .5) * 20, s[1] + (Math.random() - .5) * 20, l); }
  }
}
