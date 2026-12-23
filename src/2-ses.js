const AU = {
  ctx: null,
  master: null,
  sfx: null,
  mus: null,
  noise: null,
  eng: null,
  scrapeN: null,
  musicT: 0,
  step: 0,
  musicOn: false,
  lastGroan: 0,
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      this.ctx = ctx;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      comp.connect(ctx.destination);
      this.master = ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(comp);
      this.sfx = ctx.createGain();
      this.sfx.gain.value = 0;
      this.sfx.connect(this.master);
      this.mus = ctx.createGain();
      this.mus.gain.value = 0;
      this.mus.connect(this.master);
      // motor sesi ayrı kanal: ayarlardan ayrı ayarlanır
      this.engBus = ctx.createGain();
      this.engBus.gain.value = 0;
      this.engBus.connect(this.master);
      this.sfx.gain.value = 0;
      setTimeout(() => this.applyVol(), 0);
      const len = ctx.sampleRate * 1.5;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noise = buf;
      this.makeEngine();
      this.makeLoops();
      setInterval(() => this.tickMusic(), 40);
    } catch (e) {
      this.ctx = null;
    }
  },
  vol(k) {
    const v = save.set[k];
    return v == null ? 1 : v;
  },
  applyVol() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.sfx.gain.setTargetAtTime(save.set.sound ? this.vol('vSfx') : 0, t, 0.05);
    this.engBus.gain.setTargetAtTime(save.set.sound ? this.vol('vEng') : 0, t, 0.05);
    this.mus.gain.setTargetAtTime(save.set.music ? 0.8 * this.vol('vMus') : 0, t, 0.1);
  },
  // ---- pistonlu motor sesi: ateşleme darbelerinden üretilen döngü. İki kopya, çok motorlu uçakta hafif kayık devirle vurur.
  makeEngine() {
    const c = this.ctx,
      G = (v) => {
        const g = c.createGain();
        g.gain.value = v;
        return g;
      },
      F = (t, f, q) => {
        const b = c.createBiquadFilter();
        b.type = t;
        b.frequency.value = f;
        b.Q.value = q;
        return b;
      };
    const out = G(0),
      hp = F('highpass', 24, 0.7),
      lp = F('lowpass', 900, 0.8),
      pk = F('peaking', 120, 0.9),
      sh = c.createWaveShaper(),
      curve = new Float32Array(1024);
    pk.gain.value = 7;
    for (let i = 0; i < 1024; i++) {
      const x = i / 512 - 1;
      curve[i] = Math.tanh(x * 1.8) / Math.tanh(1.8);
    }
    sh.curve = curve;
    sh.oversample = '2x';
    const pre = G(1),
      gOn = G(0),
      gOff = G(0);
    gOn.connect(pre);
    gOff.connect(pre);
    pre.connect(sh);
    sh.connect(pk);
    pk.connect(lp);
    lp.connect(hp);
    hp.connect(out);
    this.eng = { out, lp, pk, pre, gOn, gOff, src: [], key: '', R0: 1000 };
    this.engBufs = new Map();
  },
  // Bir motor çevriminin (720°) ateşleme darbelerinden ses döngüsü üretir.
  synthEngine(E, T, load) {
    const c = this.ctx,
      sr = c.sampleRate,
      S = E.snd;
    const n = E.cyl;
    const R0 = (E.idle + E.red) / 2;
    const cyc = 120 / R0;
    const Lc = Math.round(cyc * sr);
    const nC = Math.max(8, Math.round(1.2 / cyc));
    const L = Lc * nC;
    const buf = c.createBuffer(1, L, sr);
    const d = buf.getChannelData(0);
    let seed = 7;
    for (let i = 0; i < T.key.length; i++) seed = (seed * 31 + T.key.charCodeAt(i)) | 0;
    const r = mulberry32(seed + (load ? 7 : 13));
    const I = Lc / n;
    const w1 = (TAU * S.ring) / I,
      w2 = w1 * 2.13;
    const k1 = Math.exp(-1 / (S.dec * I)),
      k2 = Math.exp(-1 / (S.dec * I * 0.45)),
      kn = Math.exp(-1 / (0.28 * I)),
      kc = Math.exp(-1 / (0.025 * I));
    const tail = Math.min(L - 1, Math.ceil(S.dec * I * 6));
    const sub = (S.sub || 0) + (T.lope ? 0.3 : 0);
    const jit = ((S.jit || 0.08) + (T.lope ? 0.05 : 0)) * (load ? 1 : 1.6);
    const nz = S.nz * (load ? 1.4 : 0.8);
    const popP = E.kind === 'd' ? 0 : T.pops ? 0.09 : 0.03;
    const clat = S.clat || 0,
      clatN = Math.round(I * 0.12);
    let lp = 0;
    for (let cy = 0; cy < nC; cy++) {
      const cyA = 1 + sub * (r() * 2 - 1) * (load ? 0.5 : 1);
      for (let k = 0; k < n; k++) {
        let A = S.amp[k % S.amp.length] * cyA * (1 + jit * (r() * 2 - 1));
        if (!load) A *= 0.5;
        if (S.brap && !load && r() < S.brap) A *= r() < 0.5 ? 0.1 : 1.9;
        const off = S.off ? S.off[k % S.off.length] : 0;
        const t0 = Math.round(cy * Lc + (k + off + (r() - 0.5) * 0.04) * I);
        const ph = r() * 0.6;
        let e1 = 1,
          e2 = 1,
          en = 1,
          ec = 1;
        for (let j = 0; j < tail; j++) {
          const att = j < 8 ? j / 8 : 1;
          lp += (r() * 2 - 1 - lp) * 0.3;
          let v = e1 * Math.sin(w1 * j + ph) + 0.45 * e2 * Math.sin(w2 * j + ph + 0.7) + nz * en * lp;
          if (clat && j < clatN) {
            v += clat * (r() * 2 - 1) * ec;
            ec *= kc;
          }
          d[(((t0 + j) % L) + L) % L] += A * att * v;
          e1 *= k1;
          e2 *= k2;
          en *= kn;
        }
        // gazdan ayakken egzozda patlama
        if (!load && r() < popP) {
          const t1 = t0 + Math.round(I * 0.3),
            pl = Math.round(I * 0.9),
            kp = Math.exp(-1 / (I * 0.12));
          let ep = 1;
          for (let j = 0; j < pl; j++) {
            d[(((t1 + j) % L) + L) % L] += 1.6 * (r() * 2 - 1) * ep;
            ep *= kp;
          }
        }
      }
    }
    let mean = 0;
    for (let i = 0; i < L; i++) mean += d[i];
    mean /= L;
    let mx = 1e-6;
    for (let i = 0; i < L; i++) {
      d[i] -= mean;
      const a = Math.abs(d[i]);
      if (a > mx) mx = a;
    }
    const g = 0.92 / mx;
    for (let i = 0; i < L; i++) d[i] *= g;
    return buf;
  },
  // uçak motorunun ses karakteri: silindir sayısı, hacim ve tipten çıkar
  voice(E) {
    if (E.voice) return E.voice;
    const r = mulberry32(E.cyl * 977 + Math.round(E.cc * 10)),
      un = { r: 0.34, v: 0.16, b: 0.2, i: 0.1 }[E.k],
      big = clamp(E.cc / E.cyl, 0.3, 3);
    return (E.voice = {
      cyl: E.cyl,
      idle: E.red * 0.22,
      red: E.red,
      kind: E.dz ? 'd' : 'p',
      snd: {
        amp: Array.from({ length: E.cyl }, () => 1 - r() * un),
        off: E.k === 'r' ? Array.from({ length: E.cyl }, () => (r() - 0.5) * 0.16) : null,
        body: clamp(150 / Math.sqrt(big), 62, 210),
        cut: E.k === 'v' ? 1500 : E.k === 'r' ? 900 : 1000,
        ring: E.k === 'v' ? 2.6 : 1.8,
        dec: E.cyl > 9 ? 0.75 : 0.5,
        nz: E.k === 'r' ? 0.42 : 0.3,
        clat: E.dz ? 0.6 : 0,
        jit: E.k === 'r' ? 0.16 : 0.08,
        sub: E.k === 'r' ? 0.2 : 0.05,
        gain: clamp(0.8 + Math.log10(E.kW / 70) * 0.35, 0.8, 1.5),
      },
    });
  },
  setEngine(E, n, pops) {
    const e = this.eng,
      c = this.ctx,
      key = E.id + (pops ? 'x' : '') + (n > 1 ? 2 : 1);
    if (e.key === key) return;
    const t = c.currentTime,
      V = this.voice(E),
      T = { key, pops };
    for (const s of e.src) {
      try {
        s.stop(t + 0.1);
      } catch (er) {
        /* yok */
      }
    }
    e.src = [];
    e.key = key;
    let b = this.engBufs.get(key);
    if (!b) {
      b = { on: this.synthEngine(V, T, true), off: this.synthEngine(V, T, false) };
      this.engBufs.set(key, b);
      if (this.engBufs.size > 5) this.engBufs.delete(this.engBufs.keys().next().value);
    }
    e.R0 = (V.idle + V.red) / 2;
    e.pk.frequency.setValueAtTime(V.snd.body, t);
    const mk = (buf, g, d) => {
      const s = c.createBufferSource();
      s.buffer = buf;
      s.loop = true;
      s.dt = d;
      s.playbackRate.value = V.idle / e.R0;
      s.connect(g);
      s.start(t, Math.random() * buf.duration);
      e.src.push(s);
    };
    for (const d of n > 1 ? [1, 1.013] : [1]) {
      mk(b.on, e.gOn, d);
      mk(b.off, e.gOff, d);
    }
  },
  // rpm 0…1 (rölanti…tam devir), thr gaz
  piston(on, E, rpm, thr, n, pops) {
    if (!this.ctx || !this.eng) return;
    const t = this.ctx.currentTime,
      e = this.eng,
      S = (p, v, k) => p.setTargetAtTime(v, t, k || 0.05);
    if (!on) {
      S(e.out.gain, 0, 0.1);
      return;
    }
    this.setEngine(E, n, pops);
    const V = this.voice(E),
      s = V.snd,
      real = V.idle + clamp(rpm, 0, 1.05) * (V.red - V.idle);
    for (const q of e.src) S(q.playbackRate, (real / e.R0) * q.dt, 0.03);
    S(e.gOn.gain, 0.4 + 0.6 * thr);
    S(e.gOff.gain, (1 - thr) * clamp((rpm - 0.3) / 0.4, 0, 1) * (pops ? 1.2 : 0.8));
    S(e.pre.gain, 0.75 + 0.85 * thr);
    S(e.lp.frequency, clamp(s.cut * (0.55 + 0.95 * rpm) * (0.75 + 0.5 * thr) * (pops ? 1.5 : 1), 180, 11000));
    S(e.out.gain, (0.13 + 0.07 * thr + 0.04 * rpm) * s.gain * (pops ? 1.25 : 1) * (n > 1 ? 0.8 : 1));
  },
  makeLoops() {
    const c = this.ctx;
    const mk = (type, freq, q) => {
      const src = c.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const f = c.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = c.createGain();
      g.gain.value = 0;
      src.connect(f);
      f.connect(g);
      g.connect(this.sfx);
      src.start();
      return { f, g };
    };
    this.scrapeN = mk('bandpass', 2600, 2.5);
  },
  scrape(v) {
    if (!this.ctx) return;
    this.scrapeN.g.gain.setTargetAtTime(clamp(v || 0, 0, 0.35), this.ctx.currentTime, 0.04);
  },
  env(node, t, a, peak, d) {
    node.gain.setValueAtTime(0.0001, t);
    node.gain.exponentialRampToValueAtTime(peak, t + a);
    node.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  },
  noiseHit(type, freq, q, peak, dur, sweepTo) {
    if (!this.ctx) return;
    const c = this.ctx,
      t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = q;
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    const g = c.createGain();
    src.connect(f);
    f.connect(g);
    g.connect(this.sfx);
    this.env(g, t, 0.004, peak, dur);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.05);
  },
  tone(type, f0, f1, peak, dur, delay) {
    if (!this.ctx) return;
    const c = this.ctx,
      t = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = c.createGain();
    o.connect(g);
    g.connect(this.sfx);
    this.env(g, t, 0.005, peak, dur);
    o.start(t);
    o.stop(t + dur + 0.05);
  },
  thud(p) {
    p = clamp(p, 0.1, 1.5);
    this.tone('sine', 85, 32, 0.55 * p, 0.22);
    this.noiseHit('lowpass', 380, 1, 0.3 * p, 0.2);
  },
  metal(p) {
    p = clamp(p, 0.1, 1.5);
    this.noiseHit('bandpass', 1900, 6, 0.25 * p, 0.25);
    this.tone('triangle', 420 + Math.random() * 200, 300, 0.12 * p, 0.3);
  },
  boom() {
    this.noiseHit('lowpass', 1400, 0.8, 1.1, 1.1, 90);
    this.tone('sine', 70, 28, 0.9, 0.9);
  },
  coin(i) {
    this.tone('triangle', 880 * Math.pow(1.122, i || 0), 0, 0.12, 0.12);
    this.tone('sine', 1320 * Math.pow(1.122, i || 0), 0, 0.06, 0.18, 0.05);
  },
  click() {
    this.tone('square', 600, 300, 0.05, 0.04);
  },
  buy() {
    [0, 4, 7, 12].forEach((s, i) => this.tone('triangle', 392 * Math.pow(2, s / 12), 0, 0.12, 0.18, i * 0.06));
  },
  deny() {
    this.tone('square', 180, 120, 0.08, 0.15);
  },
  fanfare() {
    [0, 4, 7, 12, 16, 19].forEach((s, i) => this.tone('triangle', 330 * Math.pow(2, s / 12), 0, 0.14, 0.5, i * 0.11));
  },
  fail() {
    [7, 3, 0].forEach((s, i) => this.tone('triangle', 220 * Math.pow(2, s / 12), 0, 0.12, 0.35, i * 0.16));
  },
  beep() {
    this.tone('square', 880, 0, 0.05, 0.08);
    this.tone('square', 660, 0, 0.05, 0.08, 0.12);
  },
  // ---- hangar müziği: ağır akorlar, yumuşak tını (76 vuruş)
  musicOn: false,
  music(on) {
    this.musicOn = on;
  },
  tickMusic() {
    if (!this.ctx || !this.musicOn || !save.set.music) return;
    const c = this.ctx,
      sp = 60 / 76 / 4;
    if (this.musicT < c.currentTime) this.musicT = c.currentTime + 0.05;
    while (this.musicT < c.currentTime + 0.2) {
      this.note(this.step, this.musicT, sp);
      this.musicT += sp;
      this.step++;
    }
  },
  mv(type, f0, f1, t, dur, g, ft, ff) {
    const c = this.ctx,
      o = c.createOscillator(),
      a = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
    let n = o;
    if (ft) {
      const f = c.createBiquadFilter();
      f.type = ft;
      f.frequency.value = ff;
      o.connect(f);
      n = f;
    }
    n.connect(a);
    a.connect(this.mus);
    a.gain.setValueAtTime(0.0001, t);
    a.gain.exponentialRampToValueAtTime(g, t + 0.006);
    a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t);
    o.stop(t + dur + 0.03);
  },
  mn(type, f, t, dur, g) {
    const c = this.ctx,
      s = c.createBufferSource(),
      fl = c.createBiquadFilter(),
      a = c.createGain();
    s.buffer = this.noise;
    fl.type = type;
    fl.frequency.value = f;
    s.connect(fl);
    fl.connect(a);
    a.connect(this.mus);
    a.gain.setValueAtTime(g, t);
    a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.start(t, Math.random());
    s.stop(t + dur + 0.02);
  },
  note(st, t, sp) {
    const bar = Math.floor(st / 16),
      s = st % 16,
      hz = (m) => 440 * Math.pow(2, (m - 69) / 12),
      C = [
        [38, 57, 62, 66, 69],
        [35, 57, 62, 66, 71],
        [43, 55, 59, 62, 66],
        [45, 57, 61, 64, 69],
      ][bar % 4];
    if (s === 0) {
      this.mv('sine', hz(C[0]), 0, t, sp * 15, 0.22);
      for (const n of C.slice(1)) for (const d of [0.998, 1.003]) this.mv('sawtooth', hz(n) * d, 0, t, sp * 17, 0.018, 'lowpass', 520);
    }
    if (s === 10) this.mv('sine', hz(C[0]), 0, t, sp * 5, 0.14);
    const P = [
      [0, 1],
      [3, 3],
      [6, 4],
      [8, 2],
      [11, 4],
      [14, 3],
    ].find((q) => q[0] === s);
    if (P && Math.floor(bar / 4) % 3) this.mv('triangle', hz(C[P[1]] + 12), 0, t, sp * 7, 0.05);
    if (s % 8 === 4 && Math.floor(bar / 8) % 2) this.mn('highpass', 7000, t, 0.06, 0.012);
  },
};
