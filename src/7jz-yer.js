// =====================================================================
//  YER VE HAVA AYRINTILARI: teker izi, dokunuş dumanı, motor çalışma isi, kanat buharı, takla sarmalı, yer ekibi, kuşlar, hangar
// =====================================================================
const YR = { g: null, sc: null, i: 0, NT: 160 };
YR.init = function () {
  const T = GX.T,
    { bx, cy } = SN;
  if (this.sc === GX.scene) return;
  this.sc = GX.scene;
  // teker izi: yere yapışık koyu şeritler
  const G = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    m = new T.InstancedMesh(G, new T.MeshBasicMaterial({ color: '#0c0c0d', transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60 }), this.NT);
  m.frustumCulled = false;
  m.renderOrder = 3;
  this.iz = m;
  SN.g.add(m);
  this.lw = [V3(), V3()];
  // fren kızıllığı
  this.br = [0, 1].map(() => {
    const s = SN.glow('#ff3a10', 1);
    s.visible = false;
    SN.g.add(s);
    return s;
  });
  this.ht = 0;
  // kuş sürüsü: kanat çırpması ekran kartında
  const B = new T.BufferGeometry(),
    n = GX.q === 'low' ? 10 : 22,
    P = [],
    X = [];
  for (let i = 0; i < n; i++) {
    const p = [rnd(-9, 9), rnd(-3, 3), rnd(-9, 9)],
      f = Math.random() * 6;
    for (const s of [-1, 1])
      for (const v of [
        [0.28, 0, 0],
        [-0.22, 0, 0],
        [-0.02, 0, s * 0.62],
      ]) {
        P.push(...v);
        X.push(...p, f);
      }
  }
  B.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  B.setAttribute('o', new T.Float32BufferAttribute(X, 4));
  this.ku = new T.Mesh(
    B,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { t: { value: 0 }, k: { value: 1 } },
      vertexShader: 'attribute vec4 o; uniform float t,k; void main(){ vec3 p=position; p.y+=abs(p.z)*sin(t*11.0+o.w)*0.75; vec3 q=o.xyz*(0.5+k*0.9)+vec3(sin(t*0.9+o.w)*1.5,sin(t*1.3+o.w*2.0),cos(t*0.8+o.w)*1.5)*k; gl_Position=projectionMatrix*modelViewMatrix*vec4(p*1.25+q,1.0); }',
      fragmentShader: 'void main(){ gl_FragColor=vec4(0.055,0.055,0.065,1.0);\n#include <colorspace_fragment>\n}',
    }),
  );
  this.ku.frustumCulled = false;
  this.ku.visible = false;
  SN.g.add(this.ku);
  // yer ekibi: el işaretçisi, takoz çeken görevli
  this.mr = SN.man('yer');
  for (const k of ['aL', 'aR']) {
    const w = SN.kit('cubuk', () => [cy(0.022, 0.022, 0.5, 8, 0, -0.9, 0, '#ff7a2a'), cy(0.026, 0.026, 0.14, 8, 0, -0.62, 0, '#22262a')]);
    w.material = this.wm || (this.wm = new T.MeshBasicMaterial({ vertexColors: true }));
    this.mr.userData[k].add(w);
  }
  this.tk = SN.man('yer');
  this.tz = SN.kit('takoz', () => [bx(0.34, 0.2, 0.55, 0, 0.1, 0, '#e8c81e'), bx(0.34, 0.2, 0.55, 0.95, 0.1, 0, '#e8c81e'), bx(0.95, 0.04, 0.04, 0.47, 0.06, 0.3, '#22262a')]);
  // apron otobüsü
  this.bus = SN.kit('otobus', () => [
    bx(11, 2.3, 2.7, 0, 1.75, 0, '#f2f0ea'),
    bx(11.04, 0.95, 2.74, 0, 2.15, 0, '#16202a'),
    bx(11.06, 0.22, 2.76, 0, 1.15, 0, '#c8202f'),
    ...[-3.6, -1.2, 1.2, 3.6].map((x) => bx(0.16, 1, 2.78, x, 2.15, 0, '#f2f0ea')),
    bx(9, 0.2, 2.2, -0.4, 3, 0, '#c9cdcf'),
    ...[-3.6, 3.7].flatMap((x) => [1.15, -1.15].map((z) => cy(0.48, 0.48, 0.34, 14, x, 0.48, z, '#121315', 'z'))),
  ]);
  // hangar teknisyenleri ve takım arabası
  this.tn = [SN.man('teknik'), SN.man('teknik')];
  this.ar = SN.kit('araba', () => [bx(1, 0.75, 0.55, 0, 0.6, 0, '#c8202f'), bx(1.02, 0.03, 0.57, 0, 0.78, 0, '#7a1018'), bx(1.02, 0.03, 0.57, 0, 0.55, 0, '#7a1018'), bx(1.1, 0.06, 0.62, 0, 1, 0, '#22262a'), ...[-0.4, 0.4].flatMap((x) => [-0.2, 0.2].map((z) => cy(0.09, 0.09, 0.07, 8, x, 0.1, z, '#121315', 'z')))]);
  this.all = [this.mr, this.tk, this.tz, this.bus, this.ar, ...this.tn];
  for (const o of this.all) {
    o.visible = false;
    SN.g.add(o);
  }
};
YR.clean = function () {
  if (!this.iz) return;
  SN.m4.makeScale(0, 0, 0);
  for (let i = 0; i < this.NT; i++) this.iz.setMatrixAt(i, SN.m4);
  this.iz.instanceMatrix.needsUpdate = true;
  FM.tdA = null;
  this.ht = 0;
  this.kt = -1;
  this.e0 = 0;
  this.is = 0;
  this.ay = 0;
  this.alk = 0;
  this.wh = null;
  for (const o of this.all) o.visible = false;
  for (const s of this.br) s.visible = false;
  this.ku.visible = false;
};
YR.track = function (x0, z0, x1, z1, y, w) {
  const L = Math.hypot(x1 - x0, z1 - z0);
  if (L < 0.1 || L > 40) return;
  const i = (this.i = (this.i + 1) % this.NT);
  SN.q.setFromAxisAngle(SN.a1.set(0, 1, 0), -Math.atan2(z1 - z0, x1 - x0));
  SN.m4.compose(SN.a1.set((x0 + x1) / 2, y + 0.03, (z0 + z1) / 2), SN.q, SN.a2.set(L + 0.1, 1, w));
  this.iz.setMatrixAt(i, SN.m4);
  this.iz.instanceMatrix.needsUpdate = true;
};
const tkW = (S) => clamp(S.len * 0.014, 0.16, 0.9);
// tekerin yere değdiği an: her ana tekerden duman halkası ve iz
SN.touch = function (v) {
  const a = FM.a,
    S = FM.ob.S;
  if (!this.g) return;
  for (const g of S.gear.slice(1)) {
    const p = this.onPlane(this.a1, g[1][0], -S.gh, -g[1][1]),
      w = tkW(S) * 2 + 0.35;
    for (let i = PX.n(16 + v * 5); i > 0; i--)
      PX.e(p.x + rnd(-0.4, 0.4), p.y + 0.25, p.z + rnd(-0.4, 0.4), a.v.x * rnd(0.05, 0.55) + rnd(-1.5, 1.5), rnd(0.2, 1.6), a.v.z * rnd(0.05, 0.55) + rnd(-2, 2), w * 0.5, w * rnd(2.4, 4.6), rnd(1.4, 3), 0.8, 0.8, 0.83, 0.75, 0, 1.6, 0.5);
    if (a.gear > 0.5) this.later(0.01, () => YR.track(p.x, p.z, p.x + a.v.x * 0.32, p.z + a.v.z * 0.32, FW.ground(p.x, p.z), tkW(S)));
  }
  YR.sd = 0.35;
};
HK.on('dunya', () => YR.init());
SN.X.push(() => YR.clean());
HK.on('bump', () => (YR.sd = Math.max(YR.sd || 0, 0.12)) && undefined);
HK.on('step', (dt) => {
  const a = FM.a,
    O = FM.ob,
    S = O.S;
  if (SN.C || !YR.iz) return;
  const br = FM.I ? FM.I.brake || 0 : 0,
    V = a.spd,
    wet = !!FW.st;
  // ---------- yerde
  if (a.gnd) {
    YR.sd = Math.max(0, (YR.sd || 0) - dt);
    const kay = a.gear > 0.5 && V > 9 && (YR.sd > 0 || (br > 0.5 && V > 14)),
      m = S.gear.length > 2 ? [S.gear[1], S.gear[2]] : [S.gear[1], S.gear[1]];
    for (let i = 0; i < 2; i++) {
      const p = SN.onPlane(SN.a3, m[i][1][0], -S.gh, -m[i][1][1]),
        l = YR.lw[i];
      if (!kay) l.copy(p);
      else if (Math.hypot(p.x - l.x, p.z - l.z) > 5) {
        YR.track(l.x, l.z, p.x, p.z, FW.ground(p.x, p.z), tkW(S));
        l.copy(p);
      }
      if (kay && Math.random() < dt * 26 * PX.k) PX.e(p.x, p.y + 0.2, p.z, a.v.x * 0.3, 0.6, a.v.z * 0.3, 0.3, rnd(1, 2.4) + S.len * 0.03, rnd(0.8, 1.6), 0.8, 0.8, 0.83, 0.45, 0, 1.5, 0.5);
      // ıslak pist: tekerden su perdesi; toprakta toz
      const rw = FM.onRwy(a.p);
      if (V > 12 && (wet || !rw) && Math.random() < dt * 70 * PX.k) {
        const s = i ? 1 : -1,
          k = clamp(V / 60, 0.3, 1.2);
        if (wet) PX.e(p.x, p.y + 0.15, p.z, a.v.x * 0.45 + a.R.x * s * rnd(1, 6) * k, rnd(1.5, 5) * k, a.v.z * 0.45 + a.R.z * s * rnd(1, 6) * k, 0.35, rnd(1.6, 3.4) + S.len * 0.03, rnd(0.6, 1.2), 0.85, 0.88, 0.92, 0.4, 2, 1.1, -4);
        else SN.dust(p.x, p.y, p.z, 0.8 + S.len * 0.02, 1);
      }
      // fren diskleri ısınır
      const g = YR.br[i];
      g.visible = YR.ht > 0.25;
      if (g.visible) {
        g.position.copy(p).addScaledVector(a.U, S.gh * 0.12);
        g.material.opacity = clamp(YR.ht - 0.2, 0, 0.9);
        g.scale.setScalar(0.7 + S.len * 0.035);
      }
    }
    if (a.gear < 0.5 && V > 6 && Math.random() < dt * 90 * PX.k)
      PX.e(a.p.x + rnd(-1, 1) * S.len * 0.2, a.p.y - S.gh * 0.36, a.p.z + rnd(-0.6, 0.6), a.v.x * rnd(0.2, 0.6) + rnd(-3, 3), rnd(1, 6), a.v.z * rnd(0.2, 0.6) + rnd(-3, 3), 0.05, 0.02, rnd(0.4, 0.9), 2.4, 1.3, 0.45, 1, 3, 0.6, -9.8);
  } else for (const g of YR.br) g.visible = YR.ht > 0.25 && a.agl < 30 && g.visible;
  YR.ht = clamp(YR.ht + (a.gnd && br > 0.5 && V > 12 ? V * 0.0042 : -0.035) * dt, 0, 1.2);
  // ---------- motor gücü: arkada toz, sıcak hava, ters itkide öne savrulan toz
  const pw = a.on ? a.eng : 0,
    pr = O.pr.length > 0;
  if (a.gnd && pw > 0.42 && V < 75) {
    const X = O.exh.length ? O.exh[Math.floor(Math.random() * O.exh.length)] : [-S.len * 0.3, 0, 0],
      rv = a.rev > 0.4;
    if (Math.random() < dt * 34 * pw * PX.k) {
      const p = SN.onPlane(SN.a3, X[0] - (rv ? -S.len * 0.08 : S.len * rnd(0.25, 0.8)), 0, -X[1] + rnd(-1.5, 1.5)),
        gy = FW.ground(p.x, p.z),
        d = rv ? 1 : -1,
        rw = FM.onRwy(p);
      PX.e(p.x, gy + 0.4, p.z, a.F.x * d * rnd(8, 22) * pw + a.v.x * 0.4 + rnd(-3, 3), rnd(0.3, 2), a.F.z * d * rnd(8, 22) * pw + a.v.z * 0.4 + rnd(-3, 3), 0.6, rnd(2, 4) + S.len * 0.07, rnd(1.2, 2.6), wet ? 0.85 : rw ? 0.62 : 0.45, wet ? 0.88 : rw ? 0.6 : 0.4, wet ? 0.92 : rw ? 0.56 : 0.28, wet ? 0.4 : rw ? 0.16 : 0.42, 2, 1.1, 0.35);
    }
    if (!pr && Math.random() < dt * 14 * PX.k) {
      const p = SN.onPlane(SN.a3, X[0] - 0.6, X[2], -X[1]);
      PX.e(p.x, p.y, p.z, a.v.x - a.F.x * 26, rnd(0, 1), a.v.z - a.F.z * 26, S.len * 0.014 + 0.2, S.len * 0.06 + 1, rnd(0.6, 1.1), 0.5, 0.47, 0.44, 0.13, 0, 1.4, 1.6);
    }
  }
  if (a.gnd) return;
  // ---------- havada: çok G'de kanat üstü buharı, takla atarken kanat ucu sarmalı
  const q = clamp(a.V / (a.P.vs * 2.2), 0, 1.4),
    vb = clamp((a.lf - (FM.wp ? 1.9 : 2.7)) / 2.2, 0, 1) * q;
  if (vb > 0.05 && a.p.y < 7000)
    for (let i = PX.n(dt * 130 * vb); i > 0; i--) {
      const s = Math.random() < 0.5 ? 1 : -1,
        z = rnd(0.12, 0.42) * S.span,
        p = SN.onPlane(SN.a3, S.len * rnd(-0.08, 0.04) - z * (a.id === 'f16' ? 0.3 : 0.12), S.hg * 0.05 + 0.25, s * z);
      PX.e(p.x, p.y, p.z, a.v.x * 0.9, a.v.y * 0.9, a.v.z * 0.9, S.len * 0.02 + 0.2, S.len * 0.05 + 0.5, rnd(0.16, 0.34), 1, 1, 1, 0.5 * vb, 2, 0.4, 0);
    }
  const w = Math.abs(a.w.x);
  if (w > 0.9) {
    YR.tp = (YR.tp || 0) + a.spd * dt;
    const st = 3.2 / clamp(PX.k, 0.35, 1);
    let k = 0;
    while (YR.tp > st && k++ < 5) {
      YR.tp -= st;
      const s = k % 2 ? 1 : -1;
      for (const e of [s, -s]) {
        const p = SN.onPlane(SN.a3, -S.len * 0.05, 0, (e * S.span) / 2).addScaledVector(a.v, -YR.tp / Math.max(1, a.spd));
        PX.e(p.x, p.y, p.z, 0, 0, 0, 0.14 + S.span * 0.005, 0.5 + S.span * 0.016, rnd(1.6, 2.6), 1, 1, 1, clamp(w * 0.28, 0, 0.7), 2, 1, 0);
      }
    }
    if (!YR.wo) {
      YR.wo = 1;
      AU.noiseHit('bandpass', 700, 0.8, clamp(w * 0.16, 0.1, 0.45), 0.9, 260);
    }
  } else if (w < 0.4) YR.wo = 0;
  // yere yakın hızlı geçişte ve perdövitesde rüzgâr uğultusu
  SN.vol('uğultu', 'bandpass', 480, 0.8, a.stall > 0.4 ? a.stall * 0.22 : clamp((a.V / a.P.vmax - 0.85) * 1.2, 0, 0.2), 320 + a.V * 3);
  // denizin ya da ovanın üstünde alçak uçuş: su ve toz kalkar
  if (a.agl < S.span * 0.7 && a.V > 45 && !FM.onRwy(a.p) && Math.random() < dt * 40 * PX.k) {
    const x = a.p.x - a.F.x * S.len * 0.6 + rnd(-0.3, 0.3) * S.span,
      z = a.p.z - a.F.z * S.len * 0.6 + rnd(-0.3, 0.3) * S.span,
      sea = FW.h(x, z) < 0.3,
      c = sea ? [0.92, 0.95, 0.98] : [0.5, 0.44, 0.32];
    PX.e(x, FW.ground(x, z) + 0.4, z, a.v.x * 0.15, rnd(1, 4), a.v.z * 0.15, 0.8, rnd(3, 5) + S.span * 0.08, rnd(1.4, 2.6), c[0], c[1], c[2], 0.4, 2, 1, 0.1);
  }
});
// ---------- temas gölgesi: gövdenin ve her tekerin altında yumuşak koyuluk; uçak yere oturmuş görünür
YR.temas = function (h) {
  const T = GX.T,
    a = FM.a,
    O = FM.ob,
    S = O.S;
  if (!this.tm) {
    const t = GX.tex(64, 64, (g) => {
      const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, 'rgba(0,0,0,1)');
      q.addColorStop(0.45, 'rgba(0,0,0,.62)');
      q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 64, 64);
    });
    this.tmM = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -7, polygonOffsetUnits: -150, fog: false });
    this.tm = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.tmM, 24);
    this.tm.frustumCulled = false;
    this.tm.renderOrder = 5;
    SN.g.add(this.tm);
  }
  const y = a.agl,
    op = (1 - sstep(0.02, S.gh * 1.6, y)) * (GX.night ? 0.5 : 0.8);
  this.tm.visible = op > 0.02;
  if (!this.tm.visible) return;
  this.tmM.opacity = op;
  let n = 0;
  const koy = (x, z, L, W) => {
    const p = SN.onPlane(SN.a3, x, 0, z);
    SN.q.setFromAxisAngle(SN.a1.set(0, 1, 0), -a.hdg);
    SN.m4.compose(SN.a1.set(p.x, FW.ground(p.x, p.z) + 0.045, p.z), SN.q, SN.a2.set(L, 1, W));
    this.tm.setMatrixAt(n++, SN.m4);
  };
  koy(0, 0, S.len * 0.86, S.len * 0.13 + S.gh * 0.9);
  if (a.gear > 0.5)
    O.gr.forEach((g, i) => {
      for (const w of this.aks(O, i)) {
        const r = w[3] || S.gh * 0.3;
        koy(w[0], w[2], r * 2.1, r * 2.2);
        koy(w[0], w[2], r * 1.3, r * 1.7);
      }
    });
  this.tm.count = Math.min(24, n);
  this.tm.instanceMatrix.needsUpdate = true;
};
// ---------- her karede: ekip, kuşlar, kumanda denemesi, teker dönüşü, hangar
YR.defl = function (s, r) {
  s.m.quaternion.setFromAxisAngle(s.ax, (s.r || 0) + r);
};
// Takımın birleşik örgüsünden lastikler bulunur; lastik, jant, bijon ve fren göbeği kendi milinde dönen bir düğüme taşınır.
YR.ayir = function (ad, node) {
  const T = GX.T,
    B = this.wB || (this.wB = {});
  if (B[ad]) return B[ad];
  const ML = [];
  node.traverse((m) => {
    if (m.isMesh && m.name !== 'ayp' && m.geometry.index && m.material && m.parent === node) ML.push(m);
  });
  // bağlı parçalar: aynı noktadaki köşeler tek sayılır
  const par = (G) => {
    const P = G.attributes.position.array,
      I = G.index.array,
      n = P.length / 3,
      U = new Int32Array(n),
      H = new Map(),
      f = (i) => {
        while (U[i] !== i) i = U[i] = U[U[i]];
        return i;
      };
    for (let i = 0; i < n; i++) {
      const k = Math.round(P[i * 3] * 2e4) + '_' + Math.round(P[i * 3 + 1] * 2e4) + '_' + Math.round(P[i * 3 + 2] * 2e4),
        j = H.get(k);
      U[i] = j == null ? i : j;
      if (j == null) H.set(k, i);
    }
    for (let i = 0; i < I.length; i += 3) {
      const a = f(I[i]),
        b = f(I[i + 1]);
      if (a !== b) U[b] = a;
      const c = f(I[i + 2]),
        d = f(I[i]);
      if (c !== d) U[c] = d;
    }
    const K = new Map();
    for (let i = 0; i < I.length; i += 3) {
      const r = f(I[i]);
      let q = K.get(r);
      if (!q) K.set(r, (q = { t: [], a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }));
      q.t.push(i);
      for (let k = 0; k < 3; k++) for (let e = 0; e < 3; e++) {
        const v = P[I[i + k] * 3 + e];
        if (v < q.a[e]) q.a[e] = v;
        if (v > q.b[e]) q.b[e] = v;
      }
    }
    return [...K.values()];
  };
  const C = ML.map((m) => par(m.geometry)),
    A = [];
  ML.forEach((m, i) => {
    if (!/rubber/.test(m.material.name || m.name)) return;
    for (const q of C[i]) {
      const s = [0, 1, 2].map((e) => q.b[e] - q.a[e]);
      if (q.t.length < 160 || Math.abs(s[0] - s[1]) > s[1] * 0.06 || s[2] > s[1] * 0.9 || s[2] < s[1] * 0.12) continue;
      const c = [0, 1, 2].map((e) => (q.b[e] + q.a[e]) / 2);
      let k = A.find((x) => Math.hypot(x.c[0] - c[0], x.c[1] - c[1]) < s[1] * 0.1);
      if (!k) A.push((k = { c: [c[0], c[1]], r: s[1] / 2, z: [] }));
      k.z.push([c[2], s[2]]);
    }
  });
  for (const k of A) k.z.sort((a, b) => a[0] - b[0]);
  // hangi parça hangi milde: yarıçapın içinde ve lastik eninde olanlar
  const icinde = (x, y, z, h, pay) => A.findIndex((k) => Math.hypot(x - k.c[0], y - k.c[1]) + h < k.r * 1.02 && k.z.some((w) => Math.abs(z - w[0]) < w[1] * pay));
  const out = { A, icinde, m: [] };
  ML.forEach((m, i) => {
    const nm = m.material.name || m.name;
    if (!A.length || /strut|paint|belly|^p[wnt]$|chrome/.test(nm)) return;
    const G = m.geometry,
      I = G.index.array,
      L = A.map(() => []),
      R = [];
    for (const q of C[i]) {
      const k = icinde((q.a[0] + q.b[0]) / 2, (q.a[1] + q.b[1]) / 2, (q.a[2] + q.b[2]) / 2, Math.max(q.b[0] - q.a[0], q.b[1] - q.a[1]) / 2, 0.55),
        D = k < 0 ? R : L[k];
      for (const t of q.t) D.push(I[t], I[t + 1], I[t + 2]);
    }
    if (!L.some((x) => x.length)) return;
    const mk = (x) => {
      if (!x.length) return null;
      const g = new T.BufferGeometry();
      for (const n in G.attributes) g.setAttribute(n, G.attributes[n]);
      g.setIndex(new T.BufferAttribute(G.attributes.position.count > 65535 ? new Uint32Array(x) : new Uint16Array(x), 1));
      g.computeBoundingSphere();
      return g;
    };
    out.m.push({ i, r: mk(R), k: L.map(mk) });
  });
  out.ML = ML.length;
  return (B[ad] = out);
};
// uçak değişince: miller kurulur. g.ml: [{ p düğüm, y yön düğümü, c, r }]
YR.wheels = function () {
  const O = FM.ob,
    T = GX.T;
  this.wh = [];
  this.wo2 = O;
  for (const [gi, g] of O.gr.entries()) {
    if (g.ml) {
      this.wh.push(...g.ml);
      continue;
    }
    const ad = O.S.gear[gi][0],
      B = this.ayir(ad, g.m),
      ML = g.m.children.filter((m) => m.isMesh && m.name !== 'ayp' && m.geometry.index);
    g.ml = B.A.map((k) => {
      const y = new T.Group(),
        p = new T.Group();
      y.position.set(k.c[0], k.c[1], (k.z[0][0] + k.z[k.z.length - 1][0]) / 2);
      y.add(p);
      g.m.add(y);
      const w = { p, y, r: k.r, c: k.c, z0: y.position.z, on: gi === 0 };
      // lastik kayma işareti: yanaktaki kırmızı ve beyaz çizgiler dönüşü gösterir
      for (const [z, e] of k.z)
        for (const s of [-1, 1])
          for (const [an, cl] of [
            [0, this.wK || (this.wK = new T.MeshStandardMaterial({ color: '#c3201c', roughness: 0.8 }))],
            [2.2, this.wW || (this.wW = new T.MeshStandardMaterial({ color: '#d9d7cf', roughness: 0.85 }))],
            [4.3, this.wW],
          ]) {
            const b = new T.Mesh(this.wg || (this.wg = new T.BoxGeometry(1, 1, 1)), cl);
            b.scale.set(k.r * 0.2, k.r * 0.055, e * 0.02);
            b.position.set(Math.cos(an) * k.r * 0.74, Math.sin(an) * k.r * 0.74, z - w.z0 + s * e * 0.5);
            b.rotation.z = an;
            p.add(b);
          }
      return w;
    });
    for (const q of B.m) {
      const m = ML[q.i];
      if (!m) continue;
      q.k.forEach((G, j) => {
        if (!G) return;
        const n = new T.Mesh(G, m.material),
          w = g.ml[j];
        n.name = m.name;
        n.castShadow = m.castShadow;
        n.receiveShadow = true;
        n.position.set(-w.c[0], -w.c[1], -w.z0);
        w.p.add(n);
      });
      if (q.r) m.geometry = q.r;
      else m.visible = false;
    }
    this.wh.push(...g.ml);
  }
  this.wv = 0;
};
// yere basan mil noktaları (gövde ekseninde): [x, y, z, yarıçap]
YR.aks = function (O, gi) {
  const g = O.gr[gi];
  if (g.ak) return g.ak;
  if (this.wo2 !== O || !g.ml) this.wheels();
  const q = O.S.gear[gi][1],
    e = g.m.position;
  g.ak = g.ml.length ? g.ml.map((w) => [e.x + w.c[0], (g.y0 == null ? e.y : g.y0) + w.c[1], e.z + w.z0, w.r]) : [[q[0], -O.S.gh, -q[1], 0]];
  return g.ak;
};
SN.F.push((dt) => {
  const a = FM.a,
    O = FM.ob,
    st = FM.st;
  if (!YR.iz || !O || !a || SN.C) return;
  const S = O.S,
    A = APT[0],
    t = GX.time,
    h = st === 'hangar';
  // teker dönüşü: havalanınca bir süre daha döner
  if (YR.wo2 !== O || !YR.wh) YR.wheels();
  {
    const vf = a.v.x * a.F.x + a.v.z * a.F.z;
    YR.wv = a.gnd && !h ? vf : YR.wv * (1 - damp(a.gear < 0.9 ? 3 : 0.35, dt));
    // yavaşken tam yuvarlanma; hızlanınca göz kırpması ters dönüyor gibi göstermesin diye dönüş sınırlı
    if (Math.abs(YR.wv) > 0.02) for (const w of YR.wh) w.p.rotation.z -= clamp(YR.wv / w.r, -26, 26) * dt;
    const sx = st === 'taksi' ? a.sx * 0.35 : a.gnd && !h ? (a.st || 0) * 0.8 : 0;
    YR.dy = lerp(YR.dy || 0, clamp(sx, -0.45, 0.45), damp(9, dt));
    for (const w of YR.wh) if (w.on) w.y.rotation.y = -YR.dy;
  }
  YR.temas(h);
  // motor ilk çalışırken egzozdan is
  if (!h) {
    if (a.on && YR.e0 < 0.05 && a.eng > 0.02 && a.eng < 0.2) YR.is = 1.6;
    YR.e0 = a.eng;
    if (YR.is > 0) {
      YR.is -= dt;
      const X = O.exh.length ? O.exh[Math.floor(Math.random() * O.exh.length)] : [S.len * 0.2, 0, -S.gh * 0.4];
      if (Math.random() < dt * 40 * PX.k) {
        const p = SN.onPlane(SN.a3, X[0], X[2], -X[1]);
        PX.e(p.x, p.y, p.z, -a.F.x * rnd(3, 7), rnd(0.4, 1.4), -a.F.z * rnd(3, 7), 0.25 + S.len * 0.006, 1 + S.len * 0.045, rnd(1.4, 2.8), 0.42, 0.44, 0.5, 0.5, 0, 1.2, 0.7);
      }
    }
  }
  // kumanda yüzeyi denemesi: hangarda uçak çevrilince ve taksiye çıkmadan önce
  let ck = 0;
  if (h) {
    if (FM.orb && !FM.orb.auto && !FM.eo) YR.ch = Math.min(1, (YR.ch || 0) + dt * 2);
    else YR.ch = Math.max(0, (YR.ch || 0) - dt * 2);
    ck = YR.ch;
  } else if (st === 'taksi') ck = sstep(1.5, 2.2, FM.ts || 0) * (1 - sstep(38, 46, FM.ts || 0));
  if (ck > 0.01)
    for (const s of O.sf) {
      const w = t * 1.5;
      YR.defl(s, ck * (s.k === 'ai' ? Math.sin(w) * 0.3 * s.sg : s.k === 'el' ? Math.sin(w * 0.8 + 1.4) * 0.3 : s.k === 'ru' ? Math.sin(w * 0.7 + 2.6) * 0.32 : h ? (0.5 + 0.5 * Math.sin(w * 0.35)) * 0.35 : 0));
    }
  // hangar: teknisyen ve takım arabası uçağın yanında çalışır
  const low = GX.q === 'low',
    hv = h && !low && !FM.eo && !FM.cmp && UI.cur !== 'fhud';
  YR.tn[0].visible = YR.tn[1].visible = YR.ar.visible = hv;
  if (hv) {
    const m = YR.tn[0],
      n = YR.tn[1],
      u = (t * 0.05) % 1,
      go = u < 0.42 ? u / 0.42 : u < 0.5 ? 1 : u < 0.92 ? 1 - (u - 0.5) / 0.42 : 0,
      yr = (u > 0 && u < 0.42) || (u > 0.5 && u < 0.92),
      z0 = S.span * 0.22 + 2.6;
    SN.onPlane(m.position, lerp(-S.len * 0.34, S.len * 0.26, go), 0, z0);
    m.position.y = FW.ground(m.position.x, m.position.z);
    m.rotation.y = -a.hdg + (u < 0.46 ? 0 : Math.PI);
    SN.pose(m, yr ? 'yuru' : 'calis', t, 1);
    m.userData.aL.rotation.z = m.userData.aR.rotation.z = yr ? 1.1 : m.userData.aR.rotation.z;
    YR.ar.position.copy(m.position).addScaledVector(a.F, u < 0.46 ? 0.95 : -0.95);
    YR.ar.rotation.y = -a.hdg;
    SN.onPlane(n.position, S.gl[1] * 0.45, 0, -(S.span * 0.05 + 1.6));
    n.position.y = FW.ground(n.position.x, n.position.z);
    n.rotation.y = -a.hdg - Math.PI / 2;
    SN.pose(n, t % 14 < 3 ? 'salla' : 'calis', t);
  }
  // el işaretçisi: kalkış öncesi yolu gösterir, geçerken selam verir
  const yer = !low && (st === 'kontak' || st === 'taksi' || st === 'board'),
    m = YR.mr;
  m.visible = yer || (YR.pk && st === 'uc' && a.gnd);
  if (yer) {
    const ts = st === 'taksi' ? FM.ts : 0;
    m.position.set(A.x + 175 + S.span * 0.5 + 5, 0, A.z + 262 - S.len * 0.5 - 16);
    m.position.y = FW.ground(m.position.x, m.position.z);
    const d = Math.atan2(a.p.z - m.position.z, a.p.x - m.position.x);
    m.rotation.y = -d;
    SN.pose(m, st === 'taksi' ? (ts > 16 ? 'selam' : 'gel') : st === 'kontak' ? 'salla' : 'dur', t);
    // takozlar çekilir
    const T2 = YR.tk,
      gp = S.gear[1][1],
      u = st === 'taksi' ? clamp(ts / 5, 0, 1) : 0;
    YR.tz.visible = st !== 'taksi' || ts < 40;
    T2.visible = YR.tz.visible && st !== 'board';
    if (st !== 'taksi') YR.t0 = null;
    if (!YR.t0) YR.t0 = SN.onPlane(V3(), gp[0], -S.gh, Math.abs(gp[1]));
    YR.tz.position.set(YR.t0.x + u * (S.span * 0.4 + 3) + 0.5, FW.ground(YR.t0.x, YR.t0.z) + 0.02, YR.t0.z + 0.45);
    YR.tz.rotation.y = Math.PI / 2;
    T2.position.copy(YR.tz.position).x += 0.9;
    T2.rotation.y = u > 0 && u < 1 ? 0 : Math.PI;
    SN.pose(T2, u > 0 && u < 1 ? 'yuru' : ts > 16 ? 'selam' : 'dur', t, 1.4);
    if (u === 0) SN.pose(T2, 'yok', t);
  } else YR.tk.visible = YR.tz.visible = false;
  // yolcu otobüsü kalkıştan önce uzaklaşır
  const bv = !low && S.cb && (st === 'kontak' || st === 'taksi');
  YR.bus.visible = !!bv && (YR.bz = (YR.bz || 0) + dt) < 40;
  if (st === 'board') YR.bz = 0;
  if (YR.bus.visible) {
    const s = Math.max(0, YR.bz - 2),
      x = Math.min(s * s * 0.6, s * 7);
    YR.bus.position.set(A.x + 175 - S.span * 0.5 - 12, 0, A.z + 262 + 6 + x);
    YR.bus.position.y = FW.ground(YR.bus.position.x, YR.bus.position.z);
    YR.bus.rotation.y = -Math.PI / 2;
    if (x > 120) YR.bz = 99;
  }
  // kuşlar: pist kenarında konar, uçak yaklaşınca havalanır
  if (st === 'uc' && !low) {
    const K = YR.ku;
    if (YR.kt === -1 && a.gnd) {
      YR.kt = 0;
      K.position.set(A.x + rnd(700, 1150), 0, A.z + (Math.random() < 0.5 ? -1 : 1) * rnd(42, 60));
      YR.ky = FW.ground(K.position.x, K.position.z) + 2.4;
      K.position.y = YR.ky;
      K.visible = true;
    }
    if (K.visible) {
      if (!YR.kt && a.p.distanceToSquared(K.position) < 230 * 230 && a.spd > 14) YR.kt = 0.01;
      if (YR.kt) {
        YR.kt += dt;
        K.position.x += dt * 9;
        K.position.z += Math.sign(K.position.z - A.z) * dt * 15;
        K.position.y += dt * 6.5;
        if (YR.kt > 14) K.visible = false;
      }
      K.material.uniforms.k.value = 0.35 + sstep(0, 2, YR.kt);
      K.material.uniforms.t.value = YR.kt ? t : t * 0.12;
    }
  }
  // iniş sonrası: yumuşaksa kabin alkışlar
  if (st === 'uc' && FM.tdA && a.gnd && a.spd < 32 && !YR.alk && FM.ft > 8) {
    YR.alk = 1;
    if (S.cb && FM.tdA.vs < 1.9) {
      FHUD.say('Yolcular alkışlıyor!');
      for (let i = 0; i < 46; i++) SN.later(0.2 + Math.random() * 2.6, () => AU.noiseHit('bandpass', rnd(1100, 2300), 1.6, rnd(0.05, 0.16), 0.05, 900));
    }
  }
});
