// =====================================================================
//  KOKPİT: panolar, şalterler, düğmeler, etiketler, kollar ve canlı ekranlar.
//  Hepsi tek malzeme ve tek dokuyla çizilir. Koordinat: x ileri, y yukarı, z sağ; orijin pilotun gözü.
// =====================================================================
const KP = { lin: {}, uG: { value: 0 }, uT: { value: null }, cep: null };

KP.renk = function (c) {
  if (this.lin[c]) return this.lin[c];
  const q = new GX.T.Color(c);
  return (this.lin[c] = [q.r * 255, q.g * 255, q.b * 255]);
};
// malzeme: [renk, pürüz, metal, ışık]  ışık: 0 yok, .5 gece aydınlanan yazı, 1 kendi ışığı
KP.M = {
  siyah: ['#1a1b1d', 0.55, 0.05, 0],
  lastik: ['#101112', 0.9, 0, 0],
  gri: ['#54585d', 0.5, 0.1, 0],
  acik: ['#9a9d9e', 0.5, 0.05, 0],
  beyaz: ['#d6d6d0', 0.42, 0, 0],
  metal: ['#b4b8bd', 0.3, 1, 0],
  koyum: ['#5b5f64', 0.38, 1, 0],
  kirmizi: ['#b01c14', 0.42, 0, 0],
  sari: ['#dfa514', 0.5, 0, 0],
  kemik: ['#c9c2b0', 0.6, 0, 0],
  kumas: ['#3c4038', 0.95, 0, 0],
};
KP.ISIK = { g: '#3dff7e', a: '#ffae2b', r: '#ff3a24', b: '#6fc3ff', w: '#fff3da', c: '#4ff0ff' };

const kpN = (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  kpX = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  kpD = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// taban: o köşe (m), u sağa, v aşağı; n yüzden dışarı
const kpB = (o, u, v) => {
  u = kpN(u);
  v = kpN(v);
  return { o, u, v, n: kpN(kpX(v, u)) };
};
const kpP = (b, x, y, z) => [0, 1, 2].map((i) => b.o[i] + (b.u[i] * x + b.v[i] * y + b.n[i] * z) * 0.001),
  kpV = (b, x, y, z) => kpN([0, 1, 2].map((i) => b.u[i] * x + b.v[i] * y + b.n[i] * z));
const KPB0 = { o: [0, 0, 0], u: [0, 0, 1], v: [-1, 0, 0], n: [0, 1, 0] }; // yatay taban: u sağ, v geri, n yukarı (mm)
const KPO = (x, y, z) => ({ ...KPB0, o: [x, y, z] });

class KPY {
  constructor(ana) {
    Object.assign(this, { p: [], n: [], t: [], pid: [], c: [], k: [], i: [], s: 0 });
    this.ana = ana || this;
    if (!ana) {
      this.L = [];
      this.par = {};
      this.ek = { p: [], t: [], i: [], K: new Set() };
      this.r = mulberry32(11);
    }
  }
  // hareketli parça: kendi dönme noktası olan alt yapı
  parca(ad, o) {
    const q = new KPY(this.ana);
    q.o = o;
    this.ana.par[ad] = q;
    return q;
  }
  m(k) {
    return typeof k === 'string' ? KP.M[k] || [k, 0.55, 0, 0] : k;
  }
  v(P, N, M, s, pid, u, w) {
    const c = KP.renk(M[0]);
    this.p.push(P[0], P[1], P[2]);
    this.n.push(N[0], N[1], N[2]);
    this.c.push(Math.min(255, c[0] * s), Math.min(255, c[1] * s), Math.min(255, c[2] * s));
    this.k.push(M[1] * 255, M[2] * 255, M[3] * 255);
    this.pid.push(pid || 0);
    this.t.push(u || 0, w || 0);
    return this.s++;
  }
  // dörtgen: yönü normale göre düzeltilir
  q(P, N, M, S, pid, T) {
    const a = P.map((q, i) => this.v(q, N, M, S[i % S.length], pid, T && T[i][0], T && T[i][1])),
      e = (q, w) => [q[0] - w[0], q[1] - w[1], q[2] - w[2]],
      f = kpD(kpX(e(P[1], P[0]), e(P[2], P[0])), N) >= 0;
    for (let i = 1; i < P.length - 1; i++) f ? this.i.push(a[0], a[i], a[i + 1]) : this.i.push(a[0], a[i + 1], a[i]);
  }
  // pahlı kutu; merkez x,y mm
  kutu(b, x, y, w, h, z0, z1, k, o = {}) {
    const Y0 = this.m(k),
      M = o.t && Y0[0] === '#ffffff' ? [o.yc || '#1d1f21', Y0[1], Y0[2], 0] : Y0,
      e = o.e == null ? Math.min(w, h, Math.abs(z1 - z0)) * 0.14 : o.e,
      a = w / 2,
      c = h / 2,
      R = (A, C, z, dy = 0) => [
        [-A, -C],
        [-A, C],
        [A, C],
        [A, -C],
      ].map(([i, j]) => kpP(b, x + i, y + j + dy, z)),
      r0 = R(a, c, z0),
      r1 = R(a, c, z1 - e, o.ey || 0),
      r2 = R(a - e, c - e, z1, o.ey || 0),
      Y = [
        [-1, 0],
        [0, 1],
        [1, 0],
        [0, -1],
      ];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.q([r0[i], r0[j], r1[j], r1[i]], kpV(b, Y[i][0], Y[i][1], 0), M, o.ta ? [1] : [0.5, 0.5, 0.95, 0.95]);
      if (e > 0) this.q([r1[i], r1[j], r2[j], r2[i]], kpV(b, Y[i][0], Y[i][1], 1), M, [1.12]);
    }
    const T = o.t
      ? [
          [-a + e, -c + e],
          [-a + e, c - e],
          [a - e, c - e],
          [a - e, -c + e],
        ].map(([i, j]) => (o.t === 2 ? [i, j] : [x + i, y + j]))
      : 0;
    this.q(r2, b.n, o.t ? ['#ffffff', Y0[1], Y0[2], Y0[3]] : M, [1], o.t ? (o.pid == null ? b.id : o.pid) : 0, T);
  }
  // dönel yüzey: prof [[z,r],...] mm; kn: tırtıl
  don(b, x, y, prof, k, o = {}) {
    const M = this.m(k),
      n = o.n || 12,
      A = Array.from({ length: n + 1 }, (_, i) => (i / n) * TAU + (o.a || 0));
    for (let j = 0; j < prof.length - 1; j++) {
      const [z0, r0] = prof[j],
        [z1, r1] = prof[j + 1],
        l = Math.hypot(z1 - z0, r1 - r0) || 1,
        nr = (z1 - z0) / l,
        nz = (r0 - r1) / l,
        s0 = j === 0 && !o.ta ? 0.5 : 1;
      if (o.d) {
        // köşeli: her yüz kendi normaliyle
        for (let i = 0; i < n; i++) {
          const c0 = Math.cos(A[i]),
            q0 = Math.sin(A[i]),
            c1 = Math.cos(A[i + 1]),
            q1 = Math.sin(A[i + 1]),
            t = (o.d === 2 && i % 2 ? 0.87 : 1),
            am = (A[i] + A[i + 1]) / 2;
          this.q(
            [kpP(b, x + c0 * r0 * t, y + q0 * r0 * t, z0), kpP(b, x + c1 * r0 * t, y + q1 * r0 * t, z0), kpP(b, x + c1 * r1 * t, y + q1 * r1 * t, z1), kpP(b, x + c0 * r1 * t, y + q0 * r1 * t, z1)],
            kpV(b, Math.cos(am) * nr, Math.sin(am) * nr, nz),
            M,
            [s0 * (t < 1 ? 0.6 : 1), s0 * (t < 1 ? 0.6 : 1), t < 1 ? 0.6 : 1, t < 1 ? 0.6 : 1],
          );
        }
        continue;
      }
      let e = -1;
      for (let i = 0; i <= n; i++) {
        const c = Math.cos(A[i]),
          q = Math.sin(A[i]),
          N = kpV(b, c * nr, q * nr, nz),
          f = this.v(kpP(b, x + c * r0, y + q * r0, z0), N, M, s0),
          g = this.v(kpP(b, x + c * r1, y + q * r1, z1), N, M, 1);
        if (e >= 0) this.i.push(e, e + 1, f, f, e + 1, g);
        e = f;
      }
    }
    const [zt, rt] = prof[prof.length - 1];
    if (rt > 0.05 && !o.ac) {
      const f = [],
        Q = o.t ? ['#ffffff', M[1], M[2], M[3]] : M,
        t = o.t ? b.id : 0;
      for (let i = 0; i < n; i++) f.push(this.v(kpP(b, x + Math.cos(A[i]) * rt, y + Math.sin(A[i]) * rt, zt), b.n, Q, 1, t, x + Math.cos(A[i]) * rt, y + Math.sin(A[i]) * rt));
      for (let i = 1; i < n - 1; i++) this.i.push(f[0], f[i + 1], f[i]);
    }
  }
  // iki nokta arası çubuk (mm, taban içinde)
  cubuk(b, P, Q, r0, r1, k, n = 8) {
    const d = kpN([Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]]),
      L = Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]),
      a = kpN(Math.abs(d[2]) > 0.9 ? kpX(d, [0, 1, 0]) : kpX(d, [0, 0, 1])),
      c = kpX(d, a),
      W = (q) => kpV(b, q[0], q[1], q[2]),
      t = { o: kpP(b, P[0], P[1], P[2]), u: W(a), v: W(c), n: W(d) };
    this.don(t, 0, 0, [[0, r0], [L, r1], [L + r1 * 0.55, r1 * 0.72], [L + r1 * 0.85, r1 * 0.1]], k, { n });
  }
  // kesitlerden gövde: S [[x,y,z,rx,ry],...] mm; tutamaklar için
  sup(b, S, k, n = 14, ex = 2.4) {
    const M = this.m(k),
      f = (a) => {
        const c = Math.cos(a),
          s = Math.sin(a);
        return [Math.sign(c) * Math.abs(c) ** (2 / ex), Math.sign(s) * Math.abs(s) ** (2 / ex)];
      },
      R = S.map(([x, y, z, rx, ry]) => Array.from({ length: n + 1 }, (_, i) => {
        const [c, s] = f((i / n) * TAU);
        return [x + c * rx, y + s * ry, z];
      })),
      I = [];
    R.forEach((r, j) => {
      const a = R[Math.max(0, j - 1)],
        c = R[Math.min(R.length - 1, j + 1)];
      I.push(
        r.map((q, i) => {
          const h = r[(i + 1) % n],
            g = r[(i + n - 1) % n],
            t = [h[0] - g[0], h[1] - g[1], h[2] - g[2]],
            w = [c[i][0] - a[i][0], c[i][1] - a[i][1], c[i][2] - a[i][2]],
            N = kpX(t, w);
          return this.v(kpP(b, q[0], q[1], q[2]), kpV(b, N[0], N[1], N[2]), M, 1);
        }),
      );
    });
    for (let j = 0; j < R.length - 1; j++)
      for (let i = 0; i < n; i++) this.i.push(I[j][i], I[j + 1][i], I[j][i + 1], I[j][i + 1], I[j + 1][i], I[j + 1][i + 1]);
    const u = S.length - 1;
    this.q(R[u].slice(0, n).map((q) => kpP(b, q[0], q[1], q[2])), b.n, M, [1]);
  }
  // hazır three.js geometrisi (m, gövde ekseni)
  ekle(G, k, s = 1) {
    const M = this.m(k),
      P = G.attributes.position,
      N = G.attributes.normal,
      o = this.s;
    for (let i = 0; i < P.count; i++) this.v([P.getX(i), P.getY(i), P.getZ(i)], [N.getX(i), N.getY(i), N.getZ(i)], M, s);
    if (G.index) for (let i = 0; i < G.index.count; i++) this.i.push(G.index.getX(i) + o);
    else for (let i = 0; i < P.count; i++) this.i.push(i + o);
    G.dispose();
  }
  boru(P, r, k, n = 8, m = 12) {
    const T = GX.T;
    this.ekle(new T.TubeGeometry(new T.CatmullRomCurve3(P.map((q) => new T.Vector3(q[0], q[1], q[2]))), P.length * m, r, n, false), k);
  }
  // pano: o sol üst köşe (m), w,h mm
  pano(o, u, v, w, h, c = '#3a3d41', s = {}) {
    const b = kpB(o, u, v);
    b.id = this.ana.L.length + 1;
    const D = { w, h, c, ops: [], vida: s.vida !== 0, yip: s.yip == null ? 1 : s.yip };
    this.ana.L.push(D);
    if (!s.duz) this.kutu(b, w / 2, h / 2, w, h, -(s.d || 6), 0, [c, 0.72, 0.05, 0.5], { e: Math.min(1.2, w * 0.02), t: 1 });
    else this.kutu(b, w / 2, h / 2, w, h, -0.1, 0, [c, s.pz || 0.72, 0, s.is == null ? 0.5 : s.is], { e: 0, t: 1 });
    return new KPP(this, b, D);
  }
  bitir(W, k) {
    const T = GX.T,
      G = new T.BufferGeometry(),
      n = this.s,
      U = new Float32Array(n * 2),
      L = this.ana.L;
    for (let i = 0; i < n; i++) {
      const d = this.pid[i] ? L[this.pid[i] - 1] : null;
      U[i * 2] = d ? (d.px + this.t[i * 2] * k) / W : 2 / W;
      U[i * 2 + 1] = 1 - (d ? (d.py + this.t[i * 2 + 1] * k) / W : 2 / W);
    }
    G.setAttribute('position', new T.BufferAttribute(new Float32Array(this.p), 3));
    G.setAttribute('normal', new T.BufferAttribute(new Int8Array(this.n.map((q) => q * 127)), 3, true));
    G.setAttribute('uv', new T.BufferAttribute(U, 2));
    G.setAttribute('color', new T.BufferAttribute(new Uint8Array(this.c), 3, true));
    G.setAttribute('kk', new T.BufferAttribute(new Uint8Array(this.k), 3, true));
    G.setIndex(new T.BufferAttribute(n > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1));
    return G;
  }
}

// ---------- pano üstündeki parçalar (mm)
const KPF = '"Sofia Sans Extra Condensed","Barlow Condensed","Sofia Sans","Arial Narrow",Arial,sans-serif';
class KPP {
  constructor(Y, b, D) {
    Object.assign(this, { Y, b, D, w: D.w, h: D.h });
  }
  op(f) {
    this.D.ops.push(f);
    return this;
  }
  yaz(x, y, s, t, o = {}) {
    if (!t) return this;
    return this.op((g) => {
      g.fillStyle = o.c || '#eceadf';
      g.font = `${o.b || 700} ${s}px ${KPF}`;
      g.textAlign = o.al || 'center';
      g.textBaseline = 'middle';
      const L = String(t).split('/'),
        m = o.m || 1e3;
      L.forEach((q, i) => {
        const w = g.measureText(q).width;
        g.save();
        g.translate(x, y + (i - (L.length - 1) / 2) * s * 0.98);
        if (w > m) g.scale(m / w, 1);
        g.fillText(q, 0, 0);
        g.restore();
      });
    });
  }
  golge(x, y, rx, ry, a = 0.6) {
    return this.op((g) => {
      g.save();
      g.translate(x, y);
      g.scale(rx, ry);
      const q = g.createRadialGradient(0, 0, 0.45, 0, 0, 1);
      q.addColorStop(0, `rgba(0,0,0,${a})`);
      q.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = q;
      g.beginPath();
      g.arc(0, 0, 1, 0, TAU);
      g.fill();
      g.restore();
    });
  }
  cerceve(x, y, w, h, t, c = 'rgba(230,228,215,.75)', s = 5) {
    this.op((g) => {
      g.strokeStyle = c;
      g.lineWidth = 0.45;
      const m = t ? g.measureText && ((g.font = `700 ${s}px ${KPF}`), g.measureText(t).width + 3) : 0;
      g.beginPath();
      g.moveTo(x + w / 2 - m / 2, y);
      g.lineTo(x + 2, y);
      g.quadraticCurveTo(x, y, x, y + 2);
      g.lineTo(x, y + h - 2);
      g.quadraticCurveTo(x, y + h, x + 2, y + h);
      g.lineTo(x + w - 2, y + h);
      g.quadraticCurveTo(x + w, y + h, x + w, y + h - 2);
      g.lineTo(x + w, y + 2);
      g.quadraticCurveTo(x + w, y, x + w - 2, y);
      g.lineTo(x + w / 2 + m / 2, y);
      g.stroke();
    });
    return t ? this.yaz(x + w / 2, y, s, t) : this;
  }
  // --- şalter
  T(x, y, s = 1, yon, k = 'metal') {
    const { Y, b } = this,
      r = Y.ana.r;
    if (yon == null) yon = r() < 0.72 ? -1 : r() < 0.6 ? 1 : 0;
    this.golge(x + 0.6 * s, y + 3 * s, 10 * s, 13 * s, 0.6);
    Y.don(b, x, y, [[0, 6.6 * s], [2.2 * s, 6.4 * s]], 'koyum', { n: 6, d: 1, a: 0.3 });
    Y.don(b, x, y, [[2.2 * s, 4.4 * s], [5.4 * s, 3.9 * s]], 'metal', { n: 10 });
    const e = [x, y + yon * 7.6 * s, 19 * s];
    Y.cubuk(b, [x, y, 4 * s], e, 1.7 * s, 3 * s, k, 8);
    return this;
  }
  // --- emniyet kapaklı şalter
  G(x, y, s = 1, c = 'kirmizi') {
    const { Y, b } = this;
    this.golge(x + 1, y + 3 * s, 13 * s, 19 * s, 0.7);
    Y.kutu(b, x, y, 14 * s, 27 * s, 0, 3 * s, 'siyah');
    Y.kutu(b, x, y + 1 * s, 11.5 * s, 21 * s, 3 * s, 12 * s, c, { e: 2.4 * s });
    Y.kutu(b, x, y - 11.5 * s, 13.5 * s, 4 * s, 3 * s, 9 * s, 'koyum');
    return this;
  }
  // --- döner düğme; L: konum yazıları
  K(x, y, s = 1, L, k = 'siyah', aci) {
    const { Y, b } = this,
      n = L && L.length ? L.length : 0,
      A = (i) => (-210 + (240 * (i + 0.5)) / Math.max(1, n)) * RAD,
      a = aci != null ? aci : n ? A((Y.ana.r() * n) | 0) : (-90 + (Y.ana.r() - 0.5) * 200) * RAD;
    this.golge(x + 1, y + 3 * s, 15 * s, 17 * s, 0.7);
    this.op((g) => {
      g.strokeStyle = 'rgba(236,234,223,.85)';
      g.lineWidth = 0.5;
      const N = n || 11;
      for (let i = 0; i < N; i++) {
        const q = n ? A(i) : (-225 + (270 * i) / (N - 1)) * RAD;
        g.beginPath();
        g.moveTo(x + Math.cos(q) * 10.6 * s, y + Math.sin(q) * 10.6 * s);
        g.lineTo(x + Math.cos(q) * (n ? 12.6 : 12) * s, y + Math.sin(q) * (n ? 12.6 : 12) * s);
        g.stroke();
      }
    });
    if (n) L.forEach((t, i) => this.yaz(x + Math.cos(A(i)) * 16 * s, y + Math.sin(A(i)) * 14.6 * s, 4 * s, t, { m: 14 * s }));
    Y.don(b, x, y, [[0, 9 * s], [2.4 * s, 8.8 * s], [3 * s, 7.4 * s]], 'siyah', { n: 16 });
    Y.don(b, x, y, [[3 * s, 7.4 * s], [12 * s, 6.6 * s], [13 * s, 5.8 * s]], k, { n: 18, d: 2 });
    // gösterge çizgisi
    const t = { o: kpP(b, x, y, 13.05 * s), u: kpV(b, Math.cos(a), Math.sin(a), 0), v: kpV(b, -Math.sin(a), Math.cos(a), 0), n: b.n };
    Y.kutu(t, 3.4 * s, 0, 6 * s, 1.3 * s, -0.2, 0.15, ['#f4f2e8', 0.5, 0, 0.5], { e: 0 });
    return this;
  }
  // --- ışıklı basmalı düğme; f: yazı rengi, on: yanıyor
  B(x, y, w, h, t, f, on, k = '#26282b') {
    const { Y, b } = this,
      I = KP.ISIK[f];
    this.golge(x, y + 1.4, w * 0.68, h * 0.8, 0.8);
    this.op((g) => {
      g.fillStyle = '#08090a';
      g.fillRect(x - w / 2 - 1, y - h / 2 - 1, w + 2, h + 2);
      g.fillStyle = k;
      g.fillRect(x - w / 2, y - h / 2, w, h);
      if (on && I) {
        const q = g.createRadialGradient(x, y, 0, x, y, w * 0.7);
        q.addColorStop(0, I);
        q.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = 0.35;
        g.fillStyle = q;
        g.fillRect(x - w / 2, y - h / 2, w, h);
        g.globalAlpha = 1;
      }
    });
    this.yaz(x, y, Math.min(h * (String(t).includes('/') ? 0.36 : 0.52), w * 0.34), t, { c: I ? (on ? I : '#8d8a80') : '#eceadf', m: w * 0.88 });
    Y.kutu(b, x, y, w, h, 0, 3.4, ['#ffffff', 0.5, 0, on ? 1 : 0.5], { t: 1, e: 0.7 });
    return this;
  }
  // --- tuş takımı
  tus(x, y, w, h, c, T, k = '#33363a', o = {}) {
    const r = Math.ceil(T.length / c),
      a = w / c,
      e = h / r;
    T.forEach((t, i) => {
      if (t === '') return;
      const X = x + ((i % c) + 0.5) * a,
        Z = y + (((i / c) | 0) + 0.5) * e,
        W = a * (o.d || 0.8),
        H = e * (o.d || 0.78),
        s = String(t).split('|');
      this.golge(X, Z + H * 0.14, W * 0.75, H * 0.85, 0.75);
      this.op((g) => {
        g.fillStyle = k;
        g.fillRect(X - W / 2, Z - H / 2, W, H);
      });
      if (s[1]) {
        this.yaz(X, Z - H * 0.24, H * 0.34, s[1], { m: W * 0.86 });
        this.yaz(X, Z + H * 0.16, H * 0.5, s[0], { m: W * 0.86 });
      } else this.yaz(X, Z, Math.min(H * 0.56, W * 0.6), s[0], { m: W * 0.86, c: o.c });
      this.Y.kutu(this.b, X, Z, W, H, 0, o.z || 3, ['#ffffff', 0.55, 0, 0.5], { t: 1, yc: k, e: Math.min(W, H) * 0.12 });
    });
    return this;
  }
  // --- lamba
  L(x, y, f = 'g', on, s = 1) {
    const { Y, b } = this,
      I = KP.ISIK[f] || KP.ISIK.g;
    this.golge(x, y + 1, 9 * s, 9 * s, 0.6);
    if (on)
      this.op((g) => {
        const q = g.createRadialGradient(x, y, 2, x, y, 13 * s);
        q.addColorStop(0, I);
        q.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalAlpha = 0.45;
        g.fillStyle = q;
        g.fillRect(x - 14 * s, y - 14 * s, 28 * s, 28 * s);
        g.globalAlpha = 1;
      });
    Y.don(b, x, y, [[0, 6 * s], [2.6 * s, 5.8 * s], [3 * s, 4.6 * s]], 'koyum', { n: 12 });
    const q = KP.renk(I),
      c = on ? I : `#${new GX.T.Color((q[0] / 255) * 0.16, (q[1] / 255) * 0.16, (q[2] / 255) * 0.16).getHexString()}`;
    Y.don(b, x, y, [[2.6 * s, 4.5 * s], [5 * s, 3.8 * s], [6.4 * s, 2.2 * s], [6.9 * s, 0.4 * s]], [c, 0.25, 0, on ? 1 : 0], { n: 12, ta: 1 });
    return this;
  }
  // --- rakam penceresi (sabit yazılı)
  D_(x, y, w, h, t, c = '#ffb43a') {
    this.op((g) => {
      g.fillStyle = '#0a0b0c';
      g.fillRect(x - w / 2 - 1.4, y - h / 2 - 1.4, w + 2.8, h + 2.8);
      g.fillStyle = '#000';
      g.fillRect(x - w / 2, y - h / 2, w, h);
    });
    this.yaz(x, y + h * 0.04, h * 0.8, t, { c, m: w * 0.92 });
    this.Y.kutu(this.b, x, y, w, h, -0.1, 0.5, ['#ffffff', 0.18, 0, 1], { t: 1, e: 0 });
    return this;
  }
  // --- sigorta
  C(x, y, t, s = 1) {
    const { Y, b } = this;
    this.golge(x, y + 1.4, 9 * s, 9.5 * s, 0.7);
    Y.don(b, x, y, [[0, 6 * s], [3 * s, 5.6 * s]], 'koyum', { n: 6, d: 1 });
    Y.don(b, x, y, [[3 * s, 4.5 * s], [8.5 * s, 4.1 * s], [9 * s, 3.4 * s]], 'siyah', { n: 12 });
    this.op((g) => {
      g.fillStyle = '#141517';
      g.beginPath();
      g.arc(x, y, 4.2 * s, 0, TAU);
      g.fill();
    });
    this.yaz(x, y, 4.4 * s, t);
    Y.don(b, x, y, [[9 * s, 3.4 * s], [9.02 * s, 3.4 * s]], ['#ffffff', 0.5, 0, 0.5], { n: 12, t: 1 });
    return this;
  }
  // --- parmak tekeri
  W(x, y, s = 1) {
    const { Y, b } = this;
    this.op((g) => {
      g.fillStyle = '#060606';
      g.fillRect(x - 4 * s, y - 8 * s, 8 * s, 16 * s);
    });
    const t = { o: kpP(b, x - 3 * s, y, -1 * s), u: b.v, v: b.n, n: b.u };
    Y.don(t, 0, 0, [[0, 7.6 * s], [6 * s, 7.6 * s]], 'gri', { n: 20, d: 2 });
    return this;
  }
  // --- çekme kolu (sarı siyah)
  X(x, y, w, h, t, c = 'sari') {
    const { Y, b } = this;
    this.golge(x + 1, y + 4, w * 0.7, h * 1.1, 0.7);
    Y.cubuk(b, [x, y, 0], [x, y, 16], 3.5, 3.5, 'metal');
    this.op((g) => {
      g.save();
      g.beginPath();
      g.rect(x - w / 2, y - h / 2, w, h);
      g.clip();
      g.fillStyle = c === 'sari' ? '#e9b01a' : c === 'k' ? '#b3190f' : '#b3190f';
      g.fillRect(x - w / 2, y - h / 2, w, h);
      if (c === 'sari') {
        g.fillStyle = '#111';
        for (let i = -8; i < 14; i++) {
          g.beginPath();
          g.moveTo(x - w / 2 + i * 7, y + h / 2);
          g.lineTo(x - w / 2 + i * 7 + 3.5, y + h / 2);
          g.lineTo(x - w / 2 + i * 7 + 3.5 + h, y - h / 2);
          g.lineTo(x - w / 2 + i * 7 + h, y - h / 2);
          g.fill();
        }
      }
      g.restore();
    });
    this.yaz(x, y, h * 0.62, t, { c: '#fff', m: w * 0.9 });
    Y.kutu(b, x, y, w, h, 15, 24, ['#ffffff', 0.5, 0, 0], { t: 1, e: 1.6, yc: c === 'sari' ? '#d89f12' : '#a3160e' });
    return this;
  }
  // --- canlı ekran penceresi: R oyun tuvalindeki alan [x,y,w,h]
  ek(x, y, w, h, R, key, o = {}) {
    const { Y, b } = this,
      E = Y.ana.ek,
      z = o.z || 0.7,
      n = E.p.length / 3;
    if (key) E.K.add(key);
    if (o.yu) {
      // yuvarlak
      Y.don(b, x, y, [[0, w / 2 + 5], [3.4, w / 2 + 4.2], [3.8, w / 2 + 1], [0.4, w / 2]], 'siyah', { n: 28, ac: 1, ta: 1 });
      const q = 28;
      for (let i = 0; i < q; i++) {
        const c = Math.cos((i / q) * TAU) / 2,
          s = Math.sin((i / q) * TAU) / 2;
        E.p.push(...kpP(b, x + c * w, y + s * h, z));
        E.t.push((R[0] + (0.5 + c) * R[2]) / 1024, 1 - (R[1] + (0.5 + s) * R[3]) / 1024);
        if (i > 1) E.i.push(n, n + i, n + i - 1);
      }
      return this;
    }
    if (o.ce !== 0) {
      const c = o.ce || 3;
      this.golge(x, y + 1, w * 0.62, h * 0.75, 0.7);
      for (const [X, Z, W, H] of [
        [x, y - h / 2 - c / 2, w + c * 2, c],
        [x, y + h / 2 + c / 2, w + c * 2, c],
        [x - w / 2 - c / 2, y, c, h],
        [x + w / 2 + c / 2, y, c, h],
      ])
        Y.kutu(b, X, Z, W, H, 0, 3, 'siyah', { e: 0.6 });
    }
    for (const [i, j] of [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
    ]) {
      E.p.push(...kpP(b, x + (i - 0.5) * w, y + (j - 0.5) * h, z));
      E.t.push((R[0] + i * R[2]) / 1024, 1 - (R[1] + j * R[3]) / 1024);
    }
    E.i.push(n, n + 1, n + 2, n, n + 2, n + 3);
    return this;
  }
  // --- satır düzeni: her öğe "Tür YAZI:konum,konum^renk*"
  dol(R, x0 = 0, y0 = 0, w = this.w, h = this.h) {
    const rh = h / R.length;
    R.forEach((S, j) => {
      const L = S.split('|'),
        cw = w / L.length;
      L.forEach((t, i) => {
        const x = x0 + (i + 0.5) * cw,
          yc = y0 + (j + 0.5) * rh,
          tp = t[0];
        if (tp === '-' || !t) return;
        let q = t.slice(2),
          on = false,
          f = null;
        if (q.endsWith('*')) {
          on = true;
          q = q.slice(0, -1);
        }
        const m = q.match(/\^(\w)$/);
        if (m) {
          f = m[1];
          q = q.slice(0, -2);
        }
        const [lb, ps] = q.split(':'),
          s = clamp(Math.min(cw / 21, rh / 34), 0.5, 1.12),
          y = yc + (tp === 'B' || tp === 'D' || tp === 'X' ? 0 : 3.6 * s),
          LY = y - (tp === 'K' ? (ps ? 21.5 : 17) : tp === 'G' ? 18 : tp === 'C' || tp === 'L' ? 10.5 : tp === 'W' ? 13 : 15.5) * s,
          ts = 5.4 * Math.min(1, s * 1.12);
        if (tp === 'T') this.T(x, y, s);
        else if (tp === 'G') this.G(x, y, s, f === 'b' ? 'siyah' : f === 'a' ? 'sari' : 'kirmizi');
        else if (tp === 'K') this.K(x, y, s, ps && ps.split(','), f === 'w' ? 'acik' : f === 'g' ? 'gri' : 'siyah');
        else if (tp === 'k') this.K(x, y, s * 0.72, null, 'gri');
        else if (tp === 'B') return this.B(x, yc, Math.min(cw * 0.8, 24), Math.min(rh * 0.66, 15), lb, f || 'w', on);
        else if (tp === 'L') this.L(x, y, f, on, s);
        else if (tp === 'C') this.C(x, y, ps || '5', s);
        else if (tp === 'W') this.W(x, y, s);
        else if (tp === 'D') return this.D_(x, yc, Math.min(cw * 0.86, 60), Math.min(rh * 0.6, 12), lb, KP.ISIK[f] || undefined);
        else if (tp === 'X') return this.X(x, yc, Math.min(cw * 0.8, 60), Math.min(rh * 0.5, 15), lb, f === 'r' ? 'kirmizi' : 'sari');
        else if (tp === 'I') return this.yaz(x, yc, Math.min(6.4, rh * 0.6), lb, { m: cw * 0.96 });
        else if (tp === '=') return this.izgara(x, yc, cw * 0.8, rh * 0.8);
        this.yaz(x, LY, ts, lb, { m: cw * 0.96 });
      });
    });
    return this;
  }
  // --- başlıklı bölüm
  grup(x, y, w, h, t, R) {
    this.cerceve(x + 2, y + 4, w - 4, h - 6, t);
    return this.dol(R, x + 3, y + 7, w - 6, h - 10);
  }
  izgara(x, y, w, h) {
    return this.op((g) => {
      for (let j = 0; j < h / 3.4; j++)
        for (let i = 0; i < w / 3.4; i++) {
          g.fillStyle = '#050506';
          g.beginPath();
          g.arc(x - w / 2 + (i + 0.5) * 3.4, y - h / 2 + (j + 0.5) * 3.4, 1.1, 0, TAU);
          g.fill();
        }
    });
  }
}

// ---------- doku: panoların yüzü, yazıları, düğme gölgeleri
KP.dizil = function (L, W, k) {
  const S = L.map((d, i) => i).sort((a, b) => L[b].h - L[a].h),
    e = 3;
  let x = e,
    y = 8,
    r = 0;
  for (const i of S) {
    const d = L[i],
      w = Math.ceil(d.w * k),
      h = Math.ceil(d.h * k);
    if (x + w + e > W) {
      x = e;
      y += r + e * 2;
      r = 0;
    }
    if (w + e * 2 > W || y + h + e > W) return false;
    d.px = x;
    d.py = y;
    x += w + e * 2;
    r = Math.max(r, h);
  }
  return true;
};
KP.doku = function (L, W) {
  let a = 0.5,
    b = 4.2;
  for (let i = 0; i < 12; i++) {
    const m = (a + b) / 2;
    this.dizil(L, W, m) ? (a = m) : (b = m);
  }
  this.dizil(L, W, a);
  const c = document.createElement('canvas'),
    R = mulberry32(4);
  c.width = c.height = W;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, W, W);
  // boya dokusu: ince benek
  if (!this.ben) {
    const q = (this.ben = document.createElement('canvas'));
    q.width = q.height = 128;
    const z = q.getContext('2d'),
      d = z.createImageData(128, 128);
    for (let i = 0; i < 16384; i++) {
      const v = R() > 0.5 ? 255 : 0;
      d.data.set([v, v, v, R() * R() * 26], i * 4);
    }
    z.putImageData(d, 0, 0);
  }
  const pt = g.createPattern(this.ben, 'repeat');
  for (const d of L) {
    const w = d.w,
      h = d.h;
    g.save();
    g.beginPath();
    g.rect(d.px - 3, d.py - 3, Math.ceil(w * a) + 6, Math.ceil(h * a) + 6);
    g.clip();
    g.fillStyle = d.c;
    g.fillRect(d.px - 3, d.py - 3, w * a + 8, h * a + 8);
    g.fillStyle = pt;
    g.fillRect(d.px - 3, d.py - 3, w * a + 8, h * a + 8);
    g.translate(d.px, d.py);
    g.scale(a, a);
    if (d.yip) {
      // kenar aşınması ve çizikler
      g.lineWidth = 0.5;
      g.strokeStyle = 'rgba(255,255,255,.16)';
      g.strokeRect(0.5, 0.5, w - 1, h - 1);
      g.strokeStyle = 'rgba(0,0,0,.4)';
      g.lineWidth = 0.9;
      g.strokeRect(1.5, 1.5, w - 3, h - 3);
      const n = Math.min(60, (w * h) / 500);
      for (let i = 0; i < n * d.yip; i++) {
        const x = R() * w,
          y = R() < 0.5 ? R() * h : R() < 0.5 ? R() * 5 : h - R() * 5,
          l = 2 + R() * 9,
          q = R() * 6;
        g.strokeStyle = `rgba(235,232,220,${0.03 + R() * 0.09})`;
        g.lineWidth = 0.15 + R() * 0.25;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l);
        g.stroke();
      }
    }
    if (d.vida)
      for (const [x, y] of [
        [5, 5],
        [w - 5, 5],
        [5, h - 5],
        [w - 5, h - 5],
      ]) {
        const q = g.createRadialGradient(x - 0.8, y - 0.8, 0.3, x, y, 3.6);
        q.addColorStop(0, '#c4c6c6');
        q.addColorStop(0.7, '#75787a');
        q.addColorStop(0.8, '#0a0a0b');
        q.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = q;
        g.fillRect(x - 4, y - 4, 8, 8);
        g.strokeStyle = '#1b1c1d';
        g.lineWidth = 0.7;
        const t = R() * 3;
        g.beginPath();
        g.moveTo(x - Math.cos(t) * 2.4, y - Math.sin(t) * 2.4);
        g.lineTo(x + Math.cos(t) * 2.4, y + Math.sin(t) * 2.4);
        g.stroke();
      }
    for (const f of d.ops) {
      g.save();
      f(g);
      g.restore();
    }
    g.restore();
  }
  const t = new GX.T.CanvasTexture(c);
  t.colorSpace = GX.T.SRGBColorSpace;
  t.anisotropy = 8;
  return [t, a];
};
KP.malz = function () {
  if (this.mt) return this.mt;
  const T = GX.T,
    m = (this.mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 0.75 }));
  m.name = 'kokpit';
  m.customProgramCacheKey = () => 'kokpit';
  m.onBeforeCompile = (s) => {
    s.uniforms.uG = this.uG;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 kk; varying vec3 vK; varying float oY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n vK=kk; oY=position.y;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vK; varying float oY; uniform float uG;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vK.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vK.y;')
      .replace(
        '#include <emissivemap_fragment>',
        `float kL=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));
        totalEmissiveRadiance+=vK.z>0.75?diffuseColor.rgb*1.5*smoothstep(0.02,0.25,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))):vK.z>0.25?diffuseColor.rgb*uG*smoothstep(0.2,0.6,kL):vec3(0.0);`,
      );
  };
  return m;
};

// ---------- canlı ekran alanları (FM.sc tuvalinin boş yerleri)
const KPR = {
  w: [400, 590, 200, 200], // radar uyarı
  u: [600, 590, 230, 200], // uyarı ışıkları
  d: [830, 590, 194, 80], // yazı ekranı
  mc: [830, 672, 64, 40],
  mw: [896, 672, 64, 40],
  ao: [964, 672, 60, 118],
  ge: [830, 716, 130, 74],
  c: [0, 800, 250, 224], // uçuş bilgisayarı
  k: [250, 800, 774, 44], // otopilot pencereleri
  x: [250, 846, 774, 44], // telsiz pencereleri
  j: [250, 892, 272, 132], // iki küçük saat
  q: [524, 892, 132, 132], // saat
  a: [200, 380, 200, 200],
  r: [200, 590, 200, 200],
  s: [0, 380, 200, 200],
  h: [400, 380, 200, 200],
};
const KPRi = (k, i, n) => [KPR[k][0] + (KPR[k][2] / n) * i, KPR[k][1], KPR[k][2] / n, KPR[k][3]];

// ---------- ortak kurucular
class KPK extends KPY {
  constructor(id, K) {
    super();
    this.id = id;
    this.K = K;
    this.pxx = { c172: 0.8, hurkus: 0.78, b350: 0.86, g650: 0.86, f16: 0.84, b738: 0.94, b744: 0.94, a380: 0.94, hurjet: 0.83, kaan: 0.85, r44: 0.8, gokbey: 0.86, atak: 0.79 }[id] || (JET(id) ? 0.84 : 0.78);
  }
  // ön panonun eğik yüzü
  yuz(z, y, w, h, c, s) {
    return this.pano([this.pxx - (0.1 * (-0.195 - y)) / 0.405 - 0.009, y, z], [0, 0, 1], [-0.1, -0.405, 0], w, h, c, s);
  }
  // yan konsol: panolar art arda; L: [yükseklik, kur(p), renk]
  konsol(o, u, v, w, L, c) {
    let t = 0;
    const V = kpN(v),
      R = [];
    for (const [h, f, k] of L) {
      const p = this.pano([0, 1, 2].map((i) => o[i] + V[i] * t * 0.001), u, V, w, h, k || c);
      f && f(p);
      R.push(p);
      t += h + 1.6;
    }
    return R;
  }
  // lastik körük
  koruk(b, x, y, r, h, r1) {
    const P = [[0, r * 1.12]],
      n = 5;
    for (let i = 0; i < n; i++) {
      const a = i / n,
        q = r + (r1 - r) * a;
      P.push([a * h + 1, q], [(a + 0.5 / n) * h, q * 0.84]);
    }
    P.push([h, r1]);
    this.don(b, x, y, P, 'lastik', { n: 18 });
  }
  // savaş uçağı lövyesi: küçük düğmeleriyle. Kökü z0 mm yukarıda
  lovye(S, z0, yk = 1) {
    const b = KPO(0, z0 / 1000, 0),
      k = ['#24262a', 0.5, 0.05, 0];
    S.sup(
      b,
      [
        [0, 0, 0, 21, 23],
        [0, 0, 5, 21, 23],
        [0, 0, 8, 16, 18],
        [0, -1, 26, 14.5, 17.5],
        [0, -2, 48, 15.5, 19.5],
        [0, -3, 70, 15, 18.5],
        [0, -3, 84, 16.5, 20],
        [-1, -4, 97, 20, 22],
        [-1, -4, 112, 21, 21],
        [-1, -5, 121, 18, 18],
        [-1, -6, 126, 11, 11],
      ],
      k,
      18,
    );
    // parmak olukları ve avuç dayaması
    for (let i = 0; i < 3; i++) S.kutu({ o: [0.0, z0 / 1000 + 0.03 + i * 0.016, 0], u: [0, 0, 1], v: [0, -1, 0], n: [1, 0, 0] }, 0, 0, 22, 2.4, 14, 19.5 + i * 0.6, ['#17181a', 0.7, 0, 0], { e: 0.8 });
    S.sup(b, [[14, 4, 6, 8, 14], [18, 5, 12, 11, 17], [17, 5, 17, 9, 14], [15, 4, 20, 4, 8]], ['#1c1d20', 0.6, 0, 0], 12);
    // tetik ve kırmızı ayırma mandalı (ön yüz)
    const f = { o: [0, z0 / 1000, 0], u: [0, 0, 1], v: [0, -1, 0], n: [1, 0, 0] };
    S.cubuk(f, [-1, -88, 22], [-1, -72, 30], 3.6, 3.2, ['#8f1a12', 0.4, 0, 0]);
    S.kutu(f, 0, -20, 12, 26, 15, 21, 'koyum', { e: 2 });
    // pilota bakan yüz: düğmeler
    const a = kpB([-0.019 + 0.004, z0 / 1000 + 0.128, -0.021], [0, 0, 1], [-0.26, -0.96, 0]);
    S.don(a, 11, 13, [[-2, 5.4], [3, 5.2], [4.4, 3.6]], ['#b01c14', 0.35, 0, 0], { n: 14 });
    const hat = (x, y, c) => {
      S.don(a, x, y, [[-3, 5.6], [1, 5.4]], 'siyah', { n: 12 });
      S.don(a, x, y, [[1, 2.2], [4, 2.2], [4.4, 4.6], [6.6, 4.8], [7.6, 3.6]], c, { n: 8, d: 1 });
    };
    hat(28, 12, 'acik');
    hat(12, 31, 'gri');
    hat(29, 30, 'koyum');
    S.don(a, 20, 45, [[-4, 4], [2, 3.8], [2.6, 2.6]], 'acik', { n: 12 });
    void yk;
  }
  // kablo ve hortum
  hortum(P, r, c = 'lastik', hal = 26) {
    this.boru(P, r, c, 10, 10);
    const T = GX.T,
      E = new T.CatmullRomCurve3(P.map((q) => new T.Vector3(q[0], q[1], q[2])));
    for (let i = 0; i <= hal; i++) {
      const p = E.getPointAt(i / hal),
        t = E.getTangentAt(i / hal),
        a = kpN(Math.abs(t.y) > 0.9 ? kpX([t.x, t.y, t.z], [1, 0, 0]) : kpX([t.x, t.y, t.z], [0, 1, 0])),
        c2 = kpX(a, [t.x, t.y, t.z]);
      this.don({ o: [p.x, p.y, p.z], u: a, v: c2, n: [t.x, t.y, t.z] }, 0, 0, [[-1.6, r * 1000], [0, r * 1130], [1.6, r * 1000]], c, { n: 10, ac: 1, ta: 1 });
    }
  }
  // iniş takımı kolu: tekerlek başlı. p panosunda x,y mm
  takimKol(p, x, y, l = 62) {
    p.op((g) => {
      g.fillStyle = '#050506';
      g.fillRect(x - 4, y - l * 0.62, 8, l * 1.24);
    });
    p.yaz(x - 15, y - l * 0.5, 4.4, 'UP').yaz(x - 15, y + l * 0.5, 4.4, 'DN');
    const o = kpP(p.b, x, y, -20),
      S = this.parca('takim', o),
      b = { ...p.b, o: [0, 0, 0] };
    S.ek = p.b.u;
    S.cubuk(b, [0, 0, 0], [0, 0, 62], 3, 3, 'metal');
    const t = { o: kpP(b, -7, 0, 70), u: b.v, v: b.n, n: b.u };
    S.don(t, 0, 0, [[0, 7], [1, 13], [4, 15.5], [10, 15.5], [13, 13], [14, 7]], ['#d8d9d4', 0.35, 0, 0], { n: 20 });
    S.don(t, 0, 0, [[-0.6, 6], [14.6, 6]], ['#c22a1c', 0.4, 0, 0], { n: 14 });
    return S;
  }
  // uçuş bilgisayarı: ekran ve tuş takımı
  fms(p, x, y, w, h) {
    const s = w / 146;
    p.op((g) => {
      g.fillStyle = '#4a4b4a';
      g.fillRect(x, y, w, h);
    });
    p.ek(x + w / 2, y + h * 0.235, w * 0.66, h * 0.37, KPR.c, 'c', { ce: 4 * s });
    for (const a of [0.085, 0.915])
      for (let i = 0; i < 6; i++) p.B(x + w * a, y + h * (0.085 + i * 0.058), 9 * s, 5.4 * s, '-', 'w', 0, '#3a3c3e');
    p.tus(x + w * 0.05, y + h * 0.455, w * 0.78, h * 0.15, 6, ['INIT/REF', 'RTE', 'CLB', 'CRZ', 'DES', 'EXEC', 'MENU', 'LEGS', 'DEP/ARR', 'HOLD', 'PROG', 'FIX'], '#2d2f31');
    p.tus(x + w * 0.05, y + h * 0.62, w * 0.34, h * 0.35, 3, ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '+/-'], '#2d2f31');
    p.tus(x + w * 0.41, y + h * 0.62, w * 0.54, h * 0.35, 5, [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'SP', 'DEL', '/', 'CLR'], '#2d2f31');
  }
}
KP.ucak = {};
const KS16 = '#303338';
KP.ucak.f16 = (Y, K, o = {}) => {
  // HUD altı tuş takımı
  let p;
  if (!o.genis) {
  p = Y.pano([0.655, -0.2, -0.073], [0, 0, 1], [-0.12, -0.99, 0], 146, 104, '#1f2124', { d: 105 });
  p.ek(73, 14, 126, 21, KPR.d, 'd');
  p.tus(9, 28, 128, 13, 6, ['COM 1', 'COM 2', 'IFF', 'LIST', 'A-A', 'A-G'], '#3b3e42');
  p.tus(31, 43, 84, 57, 4, ['1|T-ILS', '2|ALOW', '3', 'RCL', '4|STPT', '5|CRUS', '6|TIME', 'ENTR', '7|MARK', '8|FIX', '9|A-CAL', '0|M-SEL'], '#3b3e42');
  p.W(17, 56).yaz(17, 45.5, 3.4, 'SYM').W(17, 84).yaz(17, 73.5, 3.4, 'BRT');
  p.W(130, 56).yaz(130, 45.5, 3.4, 'CONT').K(130, 86, 0.62, null, 'gri').yaz(130, 74.5, 3.4, 'DCS');
  }
  // sol şerit: radar uyarı, silah, iniş takımı
  p = Y.yuz(-0.411, -0.226, 126, 212, KS16);
  p.ek(42, 38, 62, 62, KPR.w, 'w', { yu: 1 });
  [
    ['HAND/OFF', 'a'],
    ['LAUNCH', 'r'],
    ['PRI/MODE', 'g', 1],
    ['SYS/POWER', 'g', 1],
  ].forEach(([t, c, o], i) => p.B(101, 14 + i * 16.4, 32, 12.4, t, c, o));
  p.grup(0, 76, 126, 40, 'STORES CONFIG', ['G MASTER/ARM^b|T LASER/ARM|T CAT I/CAT III|B ALT/REL^w']);
  p.cerceve(3, 119, 120, 90, 'LDG GEAR');
  p.ek(33, 138, 46, 26, KPR.ge, 'ge');
  p.T(18, 180, 0.95, -1).yaz(18, 164, 4, 'LANDING').T(44, 180, 0.95, 1).yaz(44, 164, 4, 'TAXI');
  p.X(33, 200, 50, 11, 'EMER JETT');
  Y.takimKol(p, 96, 166);
  // sağ şerit: motor saatleri, uyarı ışıkları
  p = Y.yuz(0.285, -0.226, 126, 212, KS16);
  p.ek(33, 35, 48, 48, KPR.r, 'r', { yu: 1 });
  p.ek(93, 35, 48, 48, KPRi('j', 0, 2), 'j', { yu: 1 });
  p.ek(33, 94, 48, 48, KPRi('j', 1, 2), 'j', { yu: 1 });
  p.K(93, 92, 1.05, ['TEST', 'NORM', 'RSVR', 'INT', 'EXT']).yaz(93, 68, 4.4, 'FUEL QTY SEL');
  p.ek(63, 163, 112, 78, KPR.u, 'u');
  // ekranların altı: yedek saatler
  p = Y.yuz(-0.3, -0.494, 212, 112, KS16);
  p.ek(48, 48, 62, 62, KPR.s, 's', { yu: 1 }).ek(124, 48, 62, 62, KPR.h, 'h', { yu: 1 });
  p.K(184, 36, 0.8, null, 'gri').yaz(184, 20, 5, 'PEDAL/ADJ').T(184, 78, 0.8).yaz(184, 62, 5, 'AUTOPILOT').yaz(84, 96, 5.4, 'STANDBY INSTRUMENTS');
  p = Y.yuz(0.088, -0.494, 212, 112, KS16);
  p.ek(88, 48, 62, 62, KPR.q, 'q', { yu: 1 }).ek(164, 48, 62, 62, KPR.a, 'a', { yu: 1 });
  p.K(28, 36, 0.8, null, 'gri').yaz(28, 20, 5, 'HSI').T(28, 78, 0.8).yaz(28, 62, 5, 'BRT/DIM').yaz(126, 96, 5.4, 'CLOCK  ·  ATTITUDE');
  // siperlik altı uyarı kutuları
  p = Y.pano([0.768, -0.2, -0.36], [0, 0, 1], [0, -1, 0], 128, 21, '#17181a', { d: 14, vida: 0 });
  p.ek(24, 10.5, 34, 14, KPR.mc, 'mc').B(70, 10.5, 30, 14, 'TF FAIL', 'a').B(105, 10.5, 30, 14, 'F ACK', 'w');
  p = Y.pano([0.768, -0.2, 0.17], [0, 0, 1], [0, -1, 0], 190, 21, '#17181a', { d: 14, vida: 0 });
  p.ek(24, 10.5, 34, 14, KPR.mw, 'mw');
  ['ENGINE', 'HYD/OIL PRESS', 'FLCS', 'CANOPY'].forEach((t, i) => p.B(66 + i * 34, 10.5, 30, 14, t, 'r'));
  // hücum açısı göstergesi ve yakıt ikmal ışığı
  for (const [z, k] of [
    [-0.187, 1],
    [0.163, 0],
  ]) {
    p = Y.pano([0.62, -0.096, z], [0, 0, 1], [-0.08, -1, 0], 24, 58, '#151618', { d: 26, vida: 0 });
    if (k) p.ek(12, 29, 18, 50, KPR.ao, 'ao', { ce: 1.5 });
    else ['RDY', 'AR/NWS', 'DISC'].forEach((t, i) => p.B(12, 12 + i * 17, 18, 13, t, 'gga'[i], i === 1));
    Y.cubuk(KPO(0.633, -0.2, z + 0.012), [0, 0, 0], [0, 0, 50], 5, 5, 'koyum');
  }
  // sol konsol
  const uL = [0, -0.04, 0.18],
    uR = [0, 0.04, 0.18];
  const sol = Y.konsol([0.612, -0.321, -0.412], uL, [-1, 0, 0], 184, [
    [58, (q) => q.grup(0, 0, 184, 58, 'EXT LIGHTING', ['T ANTI/COLL|T FLASH|T WING/TAIL|k FORM|k AERIAL|G MASTER^b'])],
    [176, (q) => q.yaz(24, 12, 4.6, 'AB').yaz(24, 60, 4.6, 'MIL').yaz(24, 118, 4.6, 'IDLE').yaz(24, 160, 4.6, 'OFF').op((g) => { g.fillStyle = '#040405'; g.fillRect(70, 14, 11, 148); g.fillRect(100, 14, 11, 148); g.strokeStyle = 'rgba(236,234,223,.8)'; g.lineWidth = 0.6; for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(64, 16 + i * 6.8); g.lineTo(i % 5 ? 60 : 55, 16 + i * 6.8); g.stroke(); } }).T(156, 40, 1).yaz(156, 24, 4.2, 'MAN RNG').T(156, 86, 1).yaz(156, 70, 4.2, 'ENG CONT').G(156, 136, 0.9).yaz(156, 119, 4.2, 'JFS')],
    [62, (q) => q.grup(0, 0, 184, 62, 'FUEL', ['G MASTER|T TANK/INERTING|K ENG FEED:OFF,NORM,AFT,FWD|T AIR/REFUEL'])],
    [60, (q) => q.grup(0, 0, 184, 60, 'FLT CONTROL', ['T FLCS BIT|G ALT/FLAPS^b|T LE FLAPS|G DIGITAL/BACKUP|L RUN^g*|L FAIL^a'])],
    [62, (q) => q.grup(0, 0, 184, 62, 'MANUAL TRIM', ['K ROLL|W PITCH|K YAW|T TRIM/AP DISC'])],
    [66, (q) => q.grup(0, 0, 184, 66, 'AUDIO 1', ['k COMM 1|k COMM 2|k SECURE|k MSL|k TF|k THREAT'])],
    [70, (q) => q.grup(0, 0, 184, 70, 'UHF', ['D 292.300^a|I BACKUP', 'K CHAN|K MODE:MNL,PRE,GRD|k VOL|T TONE'])],
    [60, (q) => q.grup(0, 0, 184, 60, 'TEST', ['T FIRE/OHEAT|T OXY QTY|T MAL IND/LTS|T PROBE HEAT|G EPU/GEN'])],
  ], KS16);
  void sol;
  // sağ konsol: lövye önde, kolçak arkasında
  Y.konsol([0.612, -0.36, 0.2335], uR, [-1, 0, 0], 184, [
    [58, (q) => q.grup(0, 0, 184, 58, 'SNSR PWR', ['T LEFT/HDPT|T RIGHT/HDPT|T FCR|T RDR ALT|L TGP^g*'])],
    [158, (q) => q.grup(0, 0, 52, 158, '', ['T SCALES', 'T FPM', 'T DED/DATA', 'T DEPR/RET'])],
    [66, (q) => q.grup(0, 0, 184, 66, 'INT LIGHTING', ['k CONSOLE|k INST PNL|k DED|k FLOOD|k MAL IND|T UTIL'])],
    [70, (q) => q.grup(0, 0, 184, 70, 'AIR COND', ['K TEMP:MAN,AUTO,COLD,HOT|K AIR SOURCE:OFF,NORM,DUMP,RAM|L EQUIP/HOT^a|T DEFOG'])],
    [84, (q) => q.grup(0, 0, 184, 84, 'AVIONICS POWER', ['T MMC|T ST STA|T MFD|T UFC|T GPS|T DL', 'K INS:OFF,STOR,NORM,NAV,CAL|D N 41 15.6^g|B ZERO/IZE^a'])],
    [96, (q) => q.grup(0, 0, 184, 96, 'OXYGEN REGULATOR', ['=|D FLOW^g|L ON^g*', 'T EMER|T 100%|T SUPPLY'])],
  ], KS16);
  // lövye: sağ konsolda, bileğin altında kolçak
  const S = Y.parca('lovye', [0.466, -0.343, 0.337]);
  Y.koruk({ ...kpB([0.466, -0.349, 0.337], uR, [-1, 0, 0]) }, 0, 0, 38, 34, 15);
  Y.lovye(S, 22);
  S.don(KPO(0, 0, 0), 0, 0, [[4, 9], [26, 9]], 'metal', { n: 12 });
  Y.sup(KPO(0.29, -0.352, 0.335), [[0, 0, 0, 33, 66], [0, 0, 16, 35, 68], [0, 0, 24, 31, 64], [0, 0, 28, 22, 54]], 'kumas', 20, 4);
  // gaz kolu
  if (o.heli) Y.kolektif(-0.2);
  else {
    const G = Y.parca('gaz', [0.45, -0.345, -0.316]);
    G.yol = [-0.075, 0.075];
    Y.gazSap(G);
  }
  // çadır rayı üstü: kanopi kolu, kancalar
  for (const z of [-1, 1]) for (let i = 0; i < 5; i++) Y.kutu(KPO(0.62 - i * 0.24, -0.258, z * 0.4), 0, 0, 12, 34, 14, 26, 'koyum', { e: 3 });
  p = Y.pano([0.37, -0.262, -0.392], [0, -0.7, 0.7], [-1, 0, 0], 30, 86, '#d9a016', { d: 5 });
  p.X(15, 26, 26, 12, 'CANOPY').yaz(15, 44, 3.8, 'JETTISON', { c: '#111' }).T(15, 68, 0.9);
  if (o.heli) return; // helikopterde fırlatma koltuğu ve oksijen hortumu yok
  // fırlatma kolu
  Y.boru([[0.4, -0.72, -0.045], [0.41, -0.63, -0.05], [0.415, -0.6, 0], [0.41, -0.63, 0.05], [0.4, -0.72, 0.045]], 0.0085, 'sari', 10, 5);
  Y.pano([0.4, -0.7, -0.06], [0, 0, 1], [-0.5, -0.86, 0], 120, 40, '#e2ab1c', { d: 20, vida: 0 }).yaz(60, 14, 9, 'PULL TO EJECT', { c: '#111' }).yaz(60, 28, 6, 'DANGER', { c: '#a11' });
  Y.hortum([[0.06, -0.33, 0.33], [0.16, -0.34, 0.27], [0.2, -0.47, 0.16], [0.1, -0.62, 0.06], [0.0, -0.6, 0.0]], 0.014);
};
// helikopter toplu hatve kolu: pilotun solunda, öne uzanır; gazla birlikte kalkar. İki yanında motor gazı bileziği
KPK.prototype.kolektif = function (z) {
  const R = this.parca('kolektif', [-0.2, -0.8, z]),
    b = { o: [0.47, 0.17, 0], u: [0, 0, 1], v: [-0.34, 0.94, 0], n: [0.94, 0.34, 0] };
  R.boru([[0, 0, 0], [0.22, 0.03, 0], [0.4, 0.13, 0], [0.5, 0.181, 0]], 0.014, 'metal', 12, 10);
  R.don(b, 0, 0, [[-62, 17], [-60, 21], [-8, 21], [-6, 17]], ['#1c1d20', 0.7, 0, 0], { n: 20 });
  R.don(b, 0, 0, [[-4, 23], [22, 23], [24, 18]], ['#2b2e33', 0.55, 0, 0], { n: 20 });
  R.kutu(b, 0, 0, 56, 38, 24, 58, ['#1f2125', 0.55, 0.03, 0], { e: 6 });
  const u = kpB([0.515, 0.226, -0.028], [0, 0, 1], [-0.94, -0.34, 0]);
  R.don(u, 14, 14, [[-3, 6], [2, 5.6], [3, 4]], 'kirmizi', { n: 12 });
  R.don(u, 40, 14, [[-3, 6], [2, 5.6], [3, 4]], 'gri', { n: 12 });
  R.don(u, 27, 28, [[-3, 4.6], [5, 4.2], [6, 2.6]], 'acik', { n: 10 });
  // kökteki lastik körük
  this.koruk(KPO(-0.2, -0.84, z), 0, 0, 44, 50, 18);
};
// savaş uçağı gaz kolu: avuç içi gövde, parmak düğmeleri
KPK.prototype.gazSap = function (G) {
  const b = KPO(0, 0, 0),
    y = { o: [0, 0.078, -0.036], u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
  G.kutu(b, -10, 0, 7, 26, -20, 64, 'metal', { e: 1.5 });
  G.kutu(b, 16, 0, 7, 26, -20, 64, 'metal', { e: 1.5 });
  G.sup(
    y,
    [
      [0, 0, 0, 16, 14],
      [0, 0, 3, 21, 19],
      [-2, 1, 18, 24, 21],
      [-2, 2, 40, 25, 22],
      [-1, 1, 60, 23, 20],
      [0, 0, 70, 20, 17],
      [0, 0, 74, 13, 11],
    ],
    ['#26282c', 0.5, 0.05, 0],
    18,
  );
  const a = kpB([-0.024, 0.097, -0.03], [0, 0, 1], [0, -1, 0]);
  G.don(a, 12, 13, [[-3, 5], [2, 4.8], [5, 4.6], [6, 3]], 'acik', { n: 8, d: 1 });
  G.don(a, 30, 13, [[-3, 6], [1.5, 5.8], [2.4, 4.4]], 'gri', { n: 14 });
  G.kutu(a, 48, 14, 12, 7, -3, 4, 'kirmizi', { e: 1.2 });
  G.don(kpB([0.006, 0.1, 0.034], [0, 0, 1], [-1, 0, 0]), 0, 0, [[0, 9], [6, 8.6], [7, 7]], 'gri', { n: 18, d: 2 });
};

// ---------- kur: ilk binişte bir kez, sonra saklanır
KP.kur = function (O) {
  if (!O || O.kp || !this.ucak[O.id]) return;
  const T = GX.T,
    K = O.S.ck;
  let C = this.cep;
  if (!C || C.id !== O.id) {
    if (C) this.at(C);
    const Y = new KPK(O.id, K);
    this.ucak[O.id](Y, K);
    const W = GX.q === 'low' ? 1024 : GX.renderer.capabilities.maxTextureSize >= 4096 && GX.q === 'ultra' ? 4096 : 2048,
      [t, k] = this.doku(Y.L, W),
      E = Y.ek,
      eg = new T.BufferGeometry();
    eg.setAttribute('position', new T.BufferAttribute(new Float32Array(E.p), 3));
    eg.setAttribute('uv', new T.BufferAttribute(new Float32Array(E.t), 2));
    eg.setIndex(E.i);
    C = this.cep = { id: O.id, t, k, W, ana: Y.bitir(W, k), eg, K: [...E.K], par: {} };
    for (const a in Y.par) {
      const { o, ek, yol, aci, doner, duz, kay, yk } = Y.par[a];
      C.par[a] = { g: Y.par[a].bitir(W, k), o, ek, yol, k: aci || 0, don: doner, duz, kay, yk };
    }
    this.uc = (C.ana.index.count + Object.values(C.par).reduce((s, q) => s + q.g.index.count, 0)) / 3;
  }
  const m = this.malz(),
    g = new T.Group(),
    P = (O.kp = { g, par: {} });
  m.map = C.t;
  m.needsUpdate = true;
  const ek = (G, o) => {
    const q = new T.Mesh(G, m);
    q.castShadow = q.receiveShadow = true;
    q.frustumCulled = false;
    q.layers.set(1);
    o && q.position.set(o[0], o[1], o[2]);
    g.add(q);
    return q;
  };
  ek(C.ana);
  for (const a in C.par) {
    const q = (P.par[a] = ek(C.par[a].g, C.par[a].o));
    q.userData.d = C.par[a];
    if (C.par[a].yk) O.yk.forEach((y, i) => y.add(i ? q.clone() : q));
  }
  const s = new T.Mesh(C.eg, FM.scrM());
  s.frustumCulled = false;
  g.add(s);
  for (const k of C.K) O.scr.push(k);
  g.traverse((q) => q.layers.set(1));
  g.name = 'kokpit';
  if (GX.q !== 'low') {
    const c = (P.par.cam = new T.Mesh(this.camG || (this.camG = new T.SphereGeometry(1.7, 40, 20)), this.camM()));
    c.frustumCulled = false;
    c.layers.set(2);
    g.add(c);
  }
  O.ck.add(g);
  if (P.par.lovye) for (const y of O.yk) y.visible = false;
  if (P.par.gaz || P.par.gaz1 || (P.par.kolektif && K.nl < 2)) for (const l of O.lv) l.visible = false;
};
// kanopi camı: güneşe yakın parlayan ince çizikler ve hafif yansıma
KP.camM = function () {
  if (this.cM) return this.cM;
  const T = GX.T,
    R = mulberry32(9),
    t = GX.tex(
      512,
      512,
      (g) => {
        g.fillStyle = '#000';
        g.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 900; i++) {
          const x = R() * 512,
            y = R() * 512,
            r = 6 + R() * 70,
            a = R() * TAU,
            v = 40 + R() * 150;
          g.strokeStyle = `rgba(${v},${v},${v},.55)`;
          g.lineWidth = 0.4 + R() * 0.5;
          for (const [i, j] of [
            [0, 0],
            [512, 0],
            [0, 512],
          ]) {
            g.beginPath();
            g.arc(x - i, y - j, r, a, a + 0.25 + R() * 0.7);
            g.stroke();
          }
        }
        for (let i = 0; i < 700; i++) {
          g.fillStyle = `rgba(255,255,255,${R() * 0.3})`;
          g.fillRect(R() * 512, R() * 512, 1.2, 1.2);
        }
      },
      true,
      true,
    );
  return (this.cM = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.BackSide,
    blending: T.AdditiveBlending,
    uniforms: { t: { value: t }, s: { value: new T.Vector3(0, 1, 0) }, k: { value: 1 }, r: { value: new T.Color('#fff2dc') } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: `uniform sampler2D t;uniform vec3 s,r;uniform float k;varying vec3 d;
      void main(){vec3 n=normalize(d);float c=max(dot(n,s),0.0);vec2 u=vec2(atan(n.z,n.x),n.y)*1.6;float z=texture2D(t,u).r;
      float h=pow(c,18.0)*0.5+pow(c,3.0)*0.045+0.004;float y=0.02*smoothstep(0.25,-0.15,n.y);
      gl_FragColor=vec4(r*k*(z*h+pow(c,9.0)*0.028+y),1.0);}`,
  }));
};
KP.at = function (C) {
  C.t.dispose();
  C.ana.dispose();
  C.eg.dispose();
  for (const a in C.par) C.par[a].g.dispose();
  this.cep = null;
};
// yaylı takip: kol, itilen yere hafifçe salınarak gider
KP.yay = function (k, h, dt, w = 16, s = 0.75) {
  const q = this.Y || (this.Y = {}),
    o = q[k] || (q[k] = [h, 0]),
    n = Math.max(1, Math.ceil(dt / 0.017));
  dt = Math.min(dt, 0.2) / n;
  for (let i = 0; i < n; i++) {
    o[1] += ((h - o[0]) * w * w - 2 * s * w * o[1]) * dt;
    o[0] += o[1] * dt;
  }
  return o[0];
};
KP.kare = function (dt) {
  const O = FM.ob,
    a = FM.a;
  if (!O || !a) return;
  const gor = FM.inn && (FM.view === 0 || FM.st === 'board');
  const ic = !!FM.inn && FM.view === 0 && FM.st !== 'board';
  if (ic !== this.ic) $('#fhud').classList.toggle('ick', (this.ic = ic));
  if (gor && !O.kp) this.kur(O);
  this.uG.value = GX.night ? 0.85 : (FTHEME[FW.key] || 0).al ? 0.35 : 0;
  if (!O.kp) return;
  O.kp.g.visible = !!FM.inn;
  if (O.kp.par.cam) {
    const U = this.cM.uniforms,
      g = GX.sun.intensity;
    // güneş yönü gövde eksenlerinde
    U.s.value.copy(TR.sd).applyQuaternion((this.qi || (this.qi = new GX.T.Quaternion())).copy(a.q).invert());
    U.k.value = GX.night ? 0.12 : clamp(g / 3, 0.3, 1.1) * 0.8;
  }
  if (!FM.inn) return;
  const I = FM.I || { x: 0, y: 0, rud: 0 },
    u = FM.st === 'uc' ? 1 : 0,
    P = O.kp.par,
    x = this.yay('x', (FM.st === 'taksi' ? 0 : I.x) * u, dt),
    y0 = this.yay('y', I.y * u, dt),
    t = this.yay('t', a.thr, dt, 14, 1);
  if (P.lovye) {
    const k = P.lovye.userData.d.k || 0.24;
    P.lovye.rotation.set(x * k, 0, y0 * k * 0.9);
  }
  for (const y of O.yk)
    if (O.S.ck.yt === 'y') {
      y.rotation.x = x * 1.15;
      y.position.x = O.S.ck.yoke[0] - y0 * 0.075;
    } else y.rotation.set(x * 0.2, 0, y0 * 0.18);
  if (P.kolektif) P.kolektif.rotation.z = 0.3 * t;
  if (P.gaz) {
    const d = P.gaz.userData.d;
    if (d.don) P.gaz.rotation.z = 0.42 - 0.84 * t;
    else {
      P.gaz.position.x = d.o[0] + d.yol[0] + (d.yol[1] - d.yol[0]) * t;
      if (!d.duz) P.gaz.rotation.z = 0.16 - 0.32 * t;
    }
  }
  if (P.flap) {
    const d = P.flap.userData.d,
      f = this.yay('f', a.flapT || 0, dt, 9, 1);
    if (d.kay) P.flap.position.set(d.o[0] + d.kay[0] * f, d.o[1] + d.kay[1] * f, d.o[2] + d.kay[2] * f);
    else P.flap.rotation.z = -0.62 + 1.24 * f;
  }
  if (P.fren) {
    const b = u && I.brake && a.spd > 4 ? 1 : a.gnd && a.air0 && a.spd > 22 && a.thr < 0.15 ? 1 : 0;
    P.fren.rotation.z = -0.5 + 0.95 * this.yay('s', b, dt, 9, 1);
  }
  if (P.trim) P.trim.rotation.z = this.yay('w', (a.trim || 0) * 22, dt, 5, 1);
  if (P.tiller) P.tiller.rotation.y = this.yay('l', FM.st === 'taksi' ? -a.sx * 1.2 : 0, dt, 8, 1);
  if (P.takim) {
    const d = P.takim.userData.d;
    P.takim.quaternion.setFromAxisAngle(this.eks || (this.eks = new GX.T.Vector3()), 0);
    this.eks.set(d.ek[0], d.ek[1], d.ek[2]);
    P.takim.quaternion.setFromAxisAngle(this.eks, (a.P.fix ? 0 : this.yay('g', a.gearT ? -1 : 1, dt, 11, 0.8)) * 0.42);
  }
};
HK.on('frame', (dt) => KP.kare(dt));
// kokpit malzemelerinin hangarda ön derlemesi için küçük temsilci parça
KP.on = function (O) {
  if (O.kp || !this.ucak[O.id]) return null;
  const T = GX.T,
    G = new T.BufferGeometry(),
    g = new T.Group(),
    m = this.malz();
  for (const [a, n] of [
    ['position', 3],
    ['normal', 3],
    ['uv', 2],
    ['color', 3],
    ['kk', 3],
  ])
    G.setAttribute(a, new T.BufferAttribute(new Float32Array(n * 3), n));
  if (!m.map) m.map = GX.tex(2, 2, () => 0, true);
  const q = new T.Mesh(G, m);
  q.castShadow = q.receiveShadow = true;
  q.layers.set(1);
  g.add(q);
  if (GX.q !== 'low') {
    const c = new T.Mesh(G, this.camM());
    c.layers.set(2);
    g.add(c);
  }
  O.inn.add(g);
  return g;
};
HK.on('start', () => {
  KP.kur(FM.ob);
});

// ---------- canlı ekranların çizimi
KP.ciz = function () {
  const O = FM.ob,
    a = FM.a,
    g = FM.sc.getContext('2d'),
    S = O.scr,
    V = (k) => S.includes(k),
    on = FM.pw >= 1,
    F = (s, w = 700) => (g.font = `${w} ${s}px ${KPF}`),
    kut = (R, c = '#050607') => {
      g.save();
      g.beginPath();
      g.rect(R[0], R[1], R[2], R[3]);
      g.clip();
      g.fillStyle = c;
      g.fillRect(R[0], R[1], R[2], R[3]);
      g.translate(R[0], R[1]);
    },
    y2 = (t) => String(t).padStart(2, '0'),
    s2 = Math.floor(GX.time * 2) % 2,
    H = Math.round(hdgN(a.hdg)) % 360;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (V('w')) {
    // radar uyarı ekranı
    kut(KPR.w, '#020a05');
    if (on) {
      g.strokeStyle = '#1c7a40';
      g.lineWidth = 1.6;
      for (const r of [22, 52, 84]) {
        g.beginPath();
        g.arc(100, 100, r, 0, TAU);
        g.stroke();
      }
      g.fillStyle = g.strokeStyle = '#46ff8a';
      g.fillRect(92, 99, 16, 2);
      g.fillRect(99, 92, 2, 16);
      F(22);
      for (const [t, h, r] of [
        ['S', 40, 66],
        ['A', 205, 74],
        ['16', 300, 44],
      ]) {
        const q = (h - H - 90) * RAD;
        g.fillText(t, 100 + Math.cos(q) * r, 100 + Math.sin(q) * r);
      }
      const q = (300 - H - 90) * RAD;
      g.beginPath();
      g.moveTo(100 + Math.cos(q) * 44, 84 + Math.sin(q) * 44);
      g.lineTo(100 + Math.cos(q) * 44 + 15, 100 + Math.sin(q) * 44);
      g.lineTo(100 + Math.cos(q) * 44, 116 + Math.sin(q) * 44);
      g.lineTo(100 + Math.cos(q) * 44 - 15, 100 + Math.sin(q) * 44);
      g.closePath();
      g.stroke();
    }
    g.restore();
  }
  // uyarı durumları
  const yak = a.fu < (a.P.fuel || a.fu0 || 1e9) * 0.12 && a.fu < 600,
    U = {
      'ENG FAULT': !a.on && !a.gnd,
      'FUEL LOW': yak,
      STALL: a.stall > 0.35,
      'GEAR UNSAFE': !a.P.fix && a.gear > 0.03 && a.gear < 0.97,
      'HYD PRESS': !a.on,
      'ELEC SYS': FM.pw < 2 && !a.on,
      'PARK BRAKE': !!a.park,
      'ANTI SKID': false,
      'OIL PRESS': !a.on,
      'CABIN PRESS': a.p.y > 13500,
      'NWS FAIL': false,
      'AVIONICS': false,
      'OVERHEAT': false,
      'OXY LOW': false,
      'SEAT ARM': !!a.gnd,
      'AP ON': !!FM.ap,
    },
    uy = U.STALL || U['FUEL LOW'] || U['ENG FAULT'] || U['GEAR UNSAFE'];
  if (V('u')) {
    kut(KPR.u, '#0a0a0a');
    F(17);
    Object.keys(U).forEach((k, i) => {
      const x = (i % 4) * 57.5 + 1.5,
        y = ((i / 4) | 0) * 50 + 1.5,
        v = on && (U[k] || FM.pw < 1.2),
        c = k === 'AP ON' ? '#3dff7e' : '#ffb32e';
      g.fillStyle = v ? (k === 'AP ON' ? '#0c3a1c' : '#4a2f05') : '#15140f';
      g.fillRect(x, y, 54.5, 47);
      g.fillStyle = v ? c : '#4c493d';
      const L = TL(k).split(' ');
      L.slice(0, 2).forEach((t, j) => g.fillText(t, x + 27, y + 24 + (j - (Math.min(2, L.length) - 1) / 2) * 17, 51));
    });
    g.restore();
  }
  const kor = (R, t, c, v) => {
    kut(R, v ? c[1] : '#141310');
    g.fillStyle = v ? c[0] : '#5a5646';
    F(R[3] * 0.44);
    const L = t.split('/');
    L.forEach((q, i) => g.fillText(q, R[2] / 2, R[3] / 2 + (i - (L.length - 1) / 2) * R[3] * 0.42, R[2] - 4));
    g.restore();
  };
  if (V('mc')) kor(KPR.mc, 'MASTER/CAUTION', ['#ffc23a', '#5a3a04'], on && uy && s2);
  if (V('mw')) kor(KPR.mw, V('ao') ? 'ENG/FIRE' : 'FIRE/WARN', ['#ff5a3c', '#5a0c04'], on && !!a.fire && s2);
  if (V('ao')) {
    // hücum açısı ışıkları
    kut(KPR.ao, '#060606');
    const q = (a.al || 0) / RAD,
      d = a.gear > 0.5 || !a.gnd,
      f = (i, v, c, r) => {
        g.save();
        g.translate(30, 22 + i * 37);
        g.strokeStyle = on && d && v ? c : '#26261f';
        g.lineWidth = 6;
        g.beginPath();
        if (r === 'o') g.arc(0, 0, 11, 0, TAU);
        else {
          g.moveTo(-13, r * 8);
          g.lineTo(0, -r * 7);
          g.lineTo(13, r * 8);
        }
        g.stroke();
        g.restore();
      };
    f(0, q > 14, '#ff4a34', -1);
    f(1, q > 10 && q <= 15, '#3dff7e', 'o');
    f(2, q <= 11, '#ffc23a', 1);
    g.restore();
  }
  if (V('ge')) {
    // üç yeşil
    kut(KPR.ge, '#0b0b0b');
    for (const [x, y] of [
      [65, 20],
      [28, 52],
      [102, 52],
    ]) {
      const v = on && (a.P.fix || a.gear > 0.97),
        w = on && !v && a.gear > 0.03;
      g.fillStyle = v ? '#3dff7e' : w ? '#ff4a34' : '#12241a';
      g.beginPath();
      g.arc(x, y, 14, 0, TAU);
      g.fill();
    }
    g.restore();
  }
  if (V('d')) {
    // yazı ekranı: beş satır yeşil
    kut(KPR.d, '#020704');
    if (on) {
      const D = FM.dest || APT[0],
        dk = Math.hypot(D.x + 380 - a.p.x, D.z - a.p.z),
        t = new Date();
      g.fillStyle = '#5dff9a';
      F(17);
      g.textAlign = 'left';
      g.fillText('UHF 292.30   STPT  1 ' + D.ic, 8, 12);
      g.fillText('VHF 121.50   ' + (dk / 1852).toFixed(1) + ' NM', 8, 31);
      g.fillText('BNGO ' + Math.round((a.fu || 0) * 0.3), 8, 50);
      g.fillText('M1 3C  T' + D.ic.slice(-3) + ' ILS 109', 8, 69);
      g.textAlign = 'right';
      g.fillText(y2(t.getHours()) + ':' + y2(t.getMinutes()) + ':' + y2(t.getSeconds()), 187, 50);
      g.textAlign = 'center';
    }
    g.restore();
  }
  if (V('j')) {
    const d = (i, t, v, m, n) => {
      const R = KPRi('j', i, 2);
      kut(R, '#0b0c0e');
      g.translate(68, 66);
      g.scale(0.66, 0.66);
      g.strokeStyle = g.fillStyle = '#e8e8e2';
      F(26);
      for (let q = 0; q <= n; q++) {
        const r = (135 + (270 * q) / n) * RAD;
        g.lineWidth = q % 2 ? 2 : 4;
        g.beginPath();
        g.moveTo(Math.cos(r) * 92, Math.sin(r) * 92);
        g.lineTo(Math.cos(r) * 78, Math.sin(r) * 78);
        g.stroke();
        if (!(q % 2)) g.fillText((m * q) / n, Math.cos(r) * 58, Math.sin(r) * 58);
      }
      g.lineWidth = 7;
      g.strokeStyle = '#3dbf62';
      g.beginPath();
      g.arc(0, 0, 88, 200 * RAD, 330 * RAD);
      g.stroke();
      F(22);
      g.fillText(TL(t), 0, 40);
      g.save();
      g.translate(-100, -100);
      FM.hand(g, (135 + 270 * clamp(v / m, 0, 1)) * RAD, 76, 9);
      g.restore();
      g.restore();
    };
    d(0, 'OIL', a.eng > 0.05 ? 38 + a.eng * 24 : 0, 100, 10);
    d(1, a.rig.E.k === 'e' ? 'VOLT' : 'FTIT', a.rig.E.k === 'e' ? (on ? 7 : 0) : (120 + a.eng * 690 + a.ab * 160) / 100, 12, 12);
  }
  this.cizJet(g, V, on, F, kut, H);
};
{
  const D0 = FM.draw;
  FM.draw = function () {
    D0.call(this);
    if (this.ob.kp) KP.ciz();
  };
}
