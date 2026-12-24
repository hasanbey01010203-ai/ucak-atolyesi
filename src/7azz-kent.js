// =====================================================================
//  ŞEHİRLER: ızgara caddeler, gerçek kat ölçülü gökdelenler, içi görünen camlar, dükkânlar, park, trafik ve yayalar.
//  Bütün şehir birkaç çizimle gelir. Binaların birbirine ve sokağa düşürdüğü gölge tek bir yükseklik haritasından okunur.
//  Yerel ölçü: (u, v) metre, şehrin ortası sıfır; y sokak düzeyinden yukarı.
// =====================================================================
const KT = { L: [], AD: 112, YL: 11 };
// cephe türleri: b dikme aralığı, f kat yüksekliği (metre)
KT.ST = [
  { b: 3, f: 3.9, r: 0.45 }, // 0 mavi cam
  { b: 3, f: 3.9, r: 0.4 }, // 1 bronz cam, dik kanatlar
  { b: 3.4, f: 3.7, r: 0.86 }, // 2 kesme taş
  { b: 6, f: 3.7, r: 0.8 }, // 3 beton kuşak
  { b: 4.2, f: 3.1, r: 0.84 }, // 4 konut
  { b: 3.3, f: 3.3, r: 0.9 }, // 5 tuğla
  { b: 7, f: 5.2, r: 0.6 }, // 6 dükkân
  { b: 3, f: 3, r: 0.6 }, // 7 panjur, otopark
];

// ---------- yer seçimi
FW.kentYeri = function () {
  this.kz = [];
  APT.forEach((A, i) => {
    for (const [lx, lz, R0, n, hm0] of A.Y.kent || []) {
      const x = A.x + lx,
        z = A.z + lz * A.m,
        uy = (R) =>
          !APT.some((Q) => kutu(Q, x, z) < R + 250 || (Math.abs(z - Q.z) < R + 380 && x > Q.x - 7500 && x < Q.x + Q.L + 6500)) &&
          !this.kz.some((k) => Math.hypot(k[0] - x, k[1] - z) < k[2] + R - 60);
      if (this.shore(x, z) < 60) continue;
      // eldeki yere sığan en geniş şehir
      const R = [1.5, 1.35, 1.2, 1.05, 0.9, 0.75].map((k) => R0 * k).find(uy);
      if (!R || R < 230) continue;
      const hm = hm0 < 100 ? hm0 * 1.15 : Math.min(430, hm0 * 1.3),
        o = this.kz.find((k) => Math.hypot(k[0] - x, k[1] - z) < k[2] + R + 900);
      if (o) this.R.duz.push([x, z, R + 70, R + 770, o[6]]);
      this.kz.push([x, z, R, n, hm, i, o ? o[6] : this.duzle(x, z, R + 70, R + 770)]);
    }
  });
};
// ---------- plan: hangi ada dolu, hangisinde ne var
FW.kentler = function () {
  KT.L = this.kz.map((k) => KT.plan(k)).filter((c) => c.n > 3);
  for (const c of KT.L) this.ob.push([c.x, c.z, c.R + 60, c.y + c.top + 8]);
};
KT.plan = function ([x, z, R, , hm, i, y]) {
  const AD = this.AD,
    sd = Math.abs(Math.round(x * 3 + z)) + 7,
    r = mulberry32(sd),
    th = [0, 0.32, -0.26, 0.14, -0.42][sd % 5],
    co = Math.cos(th),
    si = Math.sin(th),
    N = Math.ceil(R / AD) + 1,
    c = { x, z, y, R, hm, i, sd, th, co, si, N, H: new Map(), n: 0, top: 0 };
  c.W = (u, v) => [x + u * co - v * si, z + u * si + v * co];
  c.dolu = (a, b) => c.H.get(a * 1000 + b);
  for (let a = -N; a < N; a++)
    for (let b = -N; b < N; b++) {
      const u = (a + 0.5) * AD,
        v = (b + 0.5) * AD,
        d = Math.hypot(u, v);
      if (d > R - 34 + (r() - 0.5) * 70) continue;
      let ok = true;
      for (const [p, q] of [
        [0, 0],
        [-1, -1],
        [1, 1],
        [-1, 1],
        [1, -1],
      ]) {
        const [X, Z] = c.W(u + p * 67, v + q * 67);
        if (FW.shore(X, Z) < 78 || FW.sm.some((o) => Math.hypot(o.x - X, o.z - Z) < o.r + (p ? 10 : 78))) ok = false;
        if (FW.kz.some((k) => k !== FW.kz.find((m) => m[0] === x && m[1] === z) && Math.hypot(k[0] - X, k[1] - Z) < k[2] - 20)) ok = false;
      }
      if (ok) c.H.set(a * 1000 + b, { a, b, u, v, d: d / R, t: '' });
    }
  // tek başına kalan adalar atılır
  for (const [k, h] of c.H) if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([p, q]) => c.dolu(h.a + p, h.b + q))) c.H.delete(k);
  c.n = c.H.size;
  const L = [...c.H.values()].sort((p, q) => p.d - q.d),
    bos = (h) => h && !h.t,
    kap = (P, t) => P.forEach((h) => (h.t = t));
  if (!L.length) return c;
  const uz = hm > 120,
    K = L.map((h) => [r(), h]).sort((p, q) => p[0] - q[0]).map((q) => q[1]); // özel yapılar her şehirde başka yerde
  // merkez: en yüksek kule
  L[0].t = uz ? 'bas' : 'orta';
  if (uz) {
    // içinden uçakla geçilen kapı kule: iki ada, aralarında cadde
    for (const h of K) {
      const e = c.dolu(h.a + 1, h.b);
      if (h.d > 0.16 && h.d < 0.62 && bos(h) && bos(e)) {
        h.t = 'kapi';
        e.t = 'kapi2';
        c.kapi = h;
        break;
      }
    }
    // ikiz kuleler: aralarında köprü
    for (const h of K) {
      const e = c.dolu(h.a, h.b + 1);
      if (h.d > 0.16 && h.d < 0.55 && bos(h) && bos(e) && L.length > 14) {
        h.t = 'ikiz';
        e.t = 'ikiz2';
        break;
      }
    }
    if (L.length > 6) L[1].t = L[1].t || 'meydan';
  }
  // stadyum ve büyük park: kenar yakınında dört ada
  for (const t of L.length > 34 ? ['stad', 'park4'] : L.length > 18 ? ['park4'] : [])
    for (const h of K) {
      const Q = [h, c.dolu(h.a + 1, h.b), c.dolu(h.a, h.b + 1), c.dolu(h.a + 1, h.b + 1)];
      if (h.d > (t === 'stad' ? 0.5 : 0.3) && Q.every(bos)) {
        kap(Q, t === 'stad' ? 'stad2' : 'park');
        if (t === 'stad') h.t = 'stad';
        break;
      }
    }
  for (const h of L) {
    if (h.t) continue;
    const q = r();
    if (h.d > 0.18 && q < 0.07) h.t = 'park';
    else if (uz && h.d < 0.4) h.t = q < 0.7 ? 'kule' : 'cift';
    else if (uz && h.d < 0.68) h.t = q < 0.5 ? 'parsel' : q < 0.68 ? 'kule' : 'cevre';
    else h.t = !uz && h.d < 0.45 && q < 0.6 ? 'parsel' : 'cevre';
  }
  c.top = uz ? hm * 1.42 + 40 : hm * 1.15;
  // cadde doğruları: iki yanından biri dolu olan kenarlar uç uca eklenir
  c.S = [];
  for (const yon of [0, 1])
    for (let a = -N; a <= N; a++) {
      let s0 = null;
      for (let b = -N; b <= N; b++) {
        const v = b < N && (yon ? c.dolu(b, a - 1) || c.dolu(b, a) : c.dolu(a - 1, b) || c.dolu(a, b));
        if (v && s0 == null) s0 = b;
        if (!v && s0 != null) {
          c.S.push([yon, a * AD, s0 * AD, b * AD]);
          s0 = null;
        }
      }
    }
  return c;
};
// verilen yer şehir zemininin içinde mi (m: kenardan pay)
KT.icte = function (x, z, m) {
  for (const c of this.L) {
    const dx = x - c.x,
      dz = z - c.z;
    if (Math.abs(dx) > c.R + 90 || Math.abs(dz) > c.R + 90) continue;
    const u = dx * c.co + dz * c.si,
      v = -dx * c.si + dz * c.co,
      D = (p, q) => c.dolu(Math.floor((u + p) / this.AD), Math.floor((v + q) / this.AD));
    if (m ? D(m, m) && D(-m, m) && D(m, -m) && D(-m, -m) : D(0, 0)) return c;
  }
  return null;
};

// şehir zeminine m metreden yakın mı
KT.yakin = function (x, z, m) {
  for (const c of this.L) {
    const dx = x - c.x,
      dz = z - c.z,
      r = c.R + 90 + m;
    if (dx * dx + dz * dz > r * r) continue;
    const u = dx * c.co + dz * c.si,
      v = -dx * c.si + dz * c.co,
      k = m + this.YL;
    for (const [p, q] of [
      [0, 0],
      [-k, -k],
      [k, -k],
      [k, k],
      [-k, k],
    ])
      if (c.dolu(Math.floor((u + p) / this.AD), Math.floor((v + q) / this.AD))) return true;
  }
  return false;
};
// arazi ağının şehir altında ne kadar ineceği
KT.oyuk = function (x, z, y, st, yk) {
  if (yk) return this.icte(x, z, st * 1.45) ? 7 : 0;
  for (const c of this.L) if (Math.hypot(x - c.x, z - c.z) < c.R + 60 + st * 1.45) return Math.max(0, y - Math.max(1.2, c.y - 3));
  return 0;
};
KT.sil = function () {
  // plan kalır (aynı rota yeniden çizilebilir), çizilenler gider
  for (const c of this.L) {
    if (c.G) c.G.t.dispose();
    c.g = c.G = c.zm = null;
    c.Lo = c.In = c.Es = null;
  }
  CRP.temiz();
};
// ---------- cephe dokuları: renk + cam payı (alfa), kabartma. Bir döşeme 4 dikme aralığı × 4 kat.
KT.doku = function () {
  if (this.tx && this.txR === GX.renderer && this.txQ === GX.q) return this.tx;
  this.txR = GX.renderer;
  this.txQ = GX.q;
  const T = GX.T,
    lo = GX.q === 'low',
    S = lo ? 64 : 128,
    W = S * 4,
    r = mulberry32(412),
    out = [],
    ctx = () => {
      const c = document.createElement('canvas');
      c.width = c.height = W;
      return c.getContext('2d', { willReadFrequently: true });
    },
    g = ctx(), // renk
    h = ctx(), // yükseklik
    m = ctx(); // cam
  const R = (c, i, j, x0, y0, x1, y1, col) => {
      c.fillStyle = col;
      c.fillRect((i + x0) * S, (4 - j - y1) * S, (x1 - x0) * S, (y1 - y0) * S);
    },
    gri = (v) => `rgb(${v},${v},${v})`,
    par = (i, j, x0, y0, x1, y1, col, yuk, cam) => {
      if (col) R(g, i, j, x0, y0, x1, y1, col);
      if (yuk != null) R(h, i, j, x0, y0, x1, y1, gri(yuk));
      if (cam != null) R(m, i, j, x0, y0, x1, y1, gri(cam));
    },
    kum = (n, a) => {
      for (let k = 0; k < n; k++) {
        const s = 1 + r() * 3;
        g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * a})` : `rgba(0,0,0,${r() * a})`;
        g.fillRect(r() * W, r() * W, s, s);
      }
    },
    akma = (n) => {
      // yağmur izi
      for (let k = 0; k < n; k++) {
        const x = r() * W,
          y = r() * W,
          l = 20 + r() * 70,
          q = g.createLinearGradient(0, y, 0, y + l);
        q.addColorStop(0, `rgba(30,26,20,${0.05 + r() * 0.1})`);
        q.addColorStop(1, 'rgba(30,26,20,0)');
        g.fillStyle = q;
        g.fillRect(x, y, 2 + r() * 5, l);
      }
    },
    tam = (col, yuk, cam) => {
      g.fillStyle = col;
      g.fillRect(0, 0, W, W);
      h.fillStyle = gri(yuk);
      h.fillRect(0, 0, W, W);
      m.fillStyle = gri(cam);
      m.fillRect(0, 0, W, W);
    },
    her = (f) => {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) f(i, j);
    };
  const ciz = [
    () => {
      tam('#2c4152', 110, 255);
      her((i, j) => {
        const k = r() * 14 - 7;
        par(i, j, 0, 0, 1, 1, `rgb(${40 + k},${60 + k},${76 + k})`);
        par(i, j, 0, 0, 1, 0.2, `rgb(${62 + k},${78 + k},${90 + k})`, 120, 150); // kat alnı
        par(i, j, 0, 0.19, 1, 0.225, '#a9b3ba', 200, 0);
        par(i, j, 0, 0.975, 1, 1, '#8f9aa2', 190, 0);
        for (const x of [0, 0.5]) par(i, j, x - 0.022, 0, x + 0.022, 1, '#b4bdc3', 255, 0);
        par(i, j, 0.978, 0, 1, 1, '#b4bdc3', 255, 0);
        if (r() < 0.12) par(i, j, 0.05, 0.62, 0.45, 0.66, '#7f8a92', 170, 40); // açılır kanat
      });
    },
    () => {
      tam('#2e2822', 100, 255);
      her((i, j) => {
        const k = r() * 10 - 5;
        par(i, j, 0, 0, 1, 1, `rgb(${50 + k},${43 + k},${36 + k})`);
        par(i, j, 0, 0, 1, 0.26, '#5a4a39', 130, 60);
        par(i, j, 0, 0.25, 1, 0.28, '#8a7358', 190, 0);
        for (let q = 0; q < 4; q++) {
          par(i, j, q / 4, 0, q / 4 + 0.075, 1, '#8d7658', 255, 0);
          par(i, j, q / 4 + 0.075, 0, q / 4 + 0.1, 1, '#4a3d2e', 150, 0);
        }
      });
    },
    () => {
      tam('#cbbfa6', 180, 0);
      kum(lo ? 500 : 2600, 0.09);
      her((i, j) => {
        for (let y = 0; y < 6; y++) {
          par(i, j, 0, y / 6, 1, y / 6 + 0.012, 'rgba(88,76,58,.5)', 150);
          for (let x = 0; x < 3; x++) par(i, j, (x + (y % 2) * 0.5) / 3, y / 6, (x + (y % 2) * 0.5) / 3 + 0.01, (y + 1) / 6, 'rgba(88,76,58,.4)', 155);
        }
        par(i, j, 0, 0, 0.09, 1, '#d8cdb5', 235, 0); // plaster
        par(i, j, 0.91, 0, 1, 1, '#d8cdb5', 235, 0);
        par(i, j, 0.2, 0.15, 0.8, 0.88, '#a5987e', 210, 0);
        par(i, j, 0.17, 0.12, 0.83, 0.17, '#e2d8c2', 255, 0); // denizlik
        par(i, j, 0.17, 0.86, 0.83, 0.93, '#ddd2ba', 250, 0);
        par(i, j, 0.25, 0.17, 0.75, 0.85, '#2b3742', 40, 255);
        par(i, j, 0.485, 0.17, 0.515, 0.85, '#efe9db', 90, 0);
        par(i, j, 0.25, 0.55, 0.75, 0.575, '#efe9db', 90, 0);
        par(i, j, 0, 0.965, 1, 1, '#b9ad94', 225);
      });
      akma(90);
    },
    () => {
      tam('#c4c2bb', 200, 0);
      kum(lo ? 500 : 2600, 0.07);
      her((i, j) => {
        par(i, j, 0, 0.36, 1, 0.92, '#25323d', 70, 255);
        for (let q = 0; q < 4; q++) par(i, j, q / 4 - 0.008, 0.36, q / 4 + 0.012, 0.92, '#c9cfd2', 130, 0);
        par(i, j, 0, 0.92, 1, 0.945, '#8e8c86', 150);
        par(i, j, 0, 0.33, 1, 0.365, '#dddbd4', 240, 0);
        for (const x of [0, 0.5]) par(i, j, x, 0, x + 0.008, 0.33, '#8c8a83', 140);
        for (const x of [0.06, 0.44, 0.56, 0.94]) par(i, j, x, 0.26, x + 0.01, 0.28, '#7a7872', 120);
      });
      akma(120);
    },
    () => {
      tam('#d9d1c4', 180, 0);
      kum(lo ? 400 : 1800, 0.06);
      her((i, j) => {
        const b = (i + j) % 2 === 0 || i % 2 === 0;
        if (b) {
          // balkon: gölgeli cep, sürme kapı, korkuluk
          par(i, j, 0.07, 0.06, 0.93, 0.93, '#8f877b', 90, 0);
          par(i, j, 0.12, 0.08, 0.72, 0.86, '#26313a', 40, 255);
          par(i, j, 0.41, 0.08, 0.435, 0.86, '#f1eee8', 80, 0);
          par(i, j, 0.05, 0, 0.95, 0.075, '#efeae0', 255, 0);
          par(i, j, 0.05, 0.36, 0.95, 0.385, '#5c6267', 240, 0);
          for (let q = 0; q < 14; q++) par(i, j, 0.06 + q * 0.0645, 0.075, 0.068 + q * 0.0645, 0.36, '#7e868b', 220, 0);
          if (r() < 0.5) par(i, j, 0.76, 0.1, 0.9, 0.28, ['#e9e9e6', '#4a7a4a', '#b2683a'][Math.floor(r() * 3)], 130);
        } else {
          par(i, j, 0.27, 0.28, 0.73, 0.86, '#f4f1ea', 215, 0);
          par(i, j, 0.3, 0.31, 0.7, 0.83, '#27323b', 70, 255);
          par(i, j, 0.49, 0.31, 0.51, 0.83, '#f1eee8', 110, 0);
          par(i, j, 0.24, 0.245, 0.76, 0.285, '#c9c1b3', 240, 0);
          if (r() < 0.45) {
            par(i, j, 0.78, 0.2, 0.95, 0.36, '#e4e4e0', 245, 0); // klima
            par(i, j, 0.81, 0.23, 0.92, 0.33, '#8a8d8e', 200);
          }
        }
        par(i, j, 0, 0.95, 1, 1, '#c4bbac', 220);
      });
      akma(140);
    },
    () => {
      tam('#93553f', 170, 0);
      for (let y = 0; y < W; y += S / 16) {
        g.fillStyle = 'rgba(214,196,176,.34)';
        g.fillRect(0, y, W, 1);
        for (let x = 0; x < W; x += S / 9) {
          const q = r();
          g.fillStyle = q < 0.3 ? 'rgba(60,26,16,.2)' : q < 0.5 ? 'rgba(206,130,96,.22)' : 'rgba(0,0,0,0)';
          g.fillRect(x + ((y / (S / 16)) % 2) * (S / 18), y, S / 9 - 1, S / 16 - 1);
        }
      }
      her((i, j) => {
        par(i, j, 0.23, 0.14, 0.77, 0.9, '#d8cdb9', 215, 0);
        par(i, j, 0.28, 0.2, 0.72, 0.84, '#242d35', 40, 255);
        par(i, j, 0.28, 0.5, 0.72, 0.535, '#efeade', 90, 0);
        par(i, j, 0.485, 0.2, 0.515, 0.84, '#efeade', 90, 0);
        par(i, j, 0.2, 0.12, 0.8, 0.17, '#e4dac6', 255, 0);
        par(i, j, 0, 0.955, 1, 1, '#c9bda6', 225, 0);
      });
      akma(60);
    },
    () => {
      tam('#a09a90', 190, 0);
      const AD = ['KAFE', 'MARKET', 'ECZANE', 'OTEL', 'BANKA', 'KİTAP', 'FIRIN', 'SİNEMA', 'MODA', 'ÇİÇEK', 'OPTİK', 'PİZZA', 'SPOR', 'MÜZİK', 'KUAFÖR', 'OYUNCAK'],
        RN = ['#1c1d20', '#8d1f24', '#1d4f7a', '#2c5b3c', '#c8932c', '#3b2c55', '#e9e6df', '#a14d20'];
      her((i, j) => {
        const k = j * 4 + i,
          re = RN[Math.floor(r() * 8)];
        par(i, j, 0, 0, 0.06, 1, '#c8c2b6', 250, 0);
        par(i, j, 0.94, 0, 1, 1, '#c8c2b6', 250, 0);
        par(i, j, 0.06, 0.04, 0.94, 0.72, '#22292e', 60, 255);
        for (const x of [0.34, 0.6]) par(i, j, x, 0.04, x + 0.018, 0.72, '#4a4e52', 140, 0);
        par(i, j, 0.06, 0.6, 0.94, 0.62, '#4a4e52', 140, 0);
        par(i, j, 0.06, 0, 0.94, 0.045, '#6b665e', 150, 0);
        par(i, j, 0.05, 0.73, 0.95, 0.93, re, 235, 0);
        g.save();
        g.font = `800 ${Math.round(S * 0.13)}px "Sofia Sans",Arial,sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillStyle = re === '#e9e6df' ? '#1c1d20' : '#fff';
        g.fillText(AD[k], (i + 0.5) * S, (4 - j - 0.825) * S, S * 0.78);
        g.restore();
        par(i, j, 0, 0.95, 1, 1, '#d6d0c4', 250, 0);
      });
    },
    () => {
      tam('#85888a', 160, 0);
      her((i, j) => {
        for (let q = 0; q < 10; q++) {
          par(i, j, 0.06, q / 10, 0.94, q / 10 + 0.055, '#3c4043', 60);
          par(i, j, 0.06, q / 10 + 0.055, 0.94, q / 10 + 0.085, '#a4a8aa', 230);
        }
        par(i, j, 0, 0, 0.06, 1, '#9da0a2', 245);
        par(i, j, 0.94, 0, 1, 1, '#9da0a2', 245);
      });
      akma(50);
    },
  ];
  ciz.forEach((f) => {
    f();
    const a = g.getImageData(0, 0, W, W).data,
      b = m.getImageData(0, 0, W, W).data,
      e = h.getImageData(0, 0, W, W).data,
      D = new Uint8Array(W * W * 4);
    for (let y = 0; y < W; y++)
      for (let x = 0; x < W; x++) {
        const o = ((W - 1 - y) * W + x) * 4,
          p = (y * W + x) * 4;
        D[p] = a[o];
        D[p + 1] = a[o + 1];
        D[p + 2] = a[o + 2];
        D[p + 3] = b[o];
      }
    const yap = (d, srgb) => {
      const t = new T.DataTexture(d, W, W, T.RGBAFormat);
      if (srgb) t.colorSpace = T.SRGBColorSpace;
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.generateMipmaps = true;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.magFilter = T.LinearFilter;
      t.anisotropy = lo ? 2 : 8;
      t.needsUpdate = true;
      return t;
    };
    let nm = null;
    if (!lo) {
      const n = new Uint8Array(W * W * 4),
        q = (x, y) => e[((W - 1 - ((y + W) % W)) * W + ((x + W) % W)) * 4];
      for (let y = 0; y < W; y++)
        for (let x = 0; x < W; x++) {
          const dx = (q(x - 1, y) - q(x + 1, y)) / 90,
            dy = (q(x, y - 1) - q(x, y + 1)) / 90,
            l = 1 / Math.hypot(dx, dy, 1),
            p = (y * W + x) * 4;
          n[p] = (dx * l * 0.5 + 0.5) * 255;
          n[p + 1] = (dy * l * 0.5 + 0.5) * 255;
          n[p + 2] = (l * 0.5 + 0.5) * 255;
          n[p + 3] = 255;
        }
      nm = yap(n, false);
    }
    out.push([yap(D, true), nm]);
  });
  return (this.tx = out);
};
// ---------- zemin döşemesi: bir ada ve çevresindeki yarım caddeler (112 m)
KT.zeminDoku = function () {
  if (this.zt && this.ztR === GX.renderer) return this.zt;
  this.ztR = GX.renderer;
  const lo = GX.q === 'low',
    W = lo ? 512 : 1024,
    A = this.AD,
    k = W / A;
  const cizim = (tur, gece) => (g) => {
    const r = mulberry32(tur * 31 + 5),
      m = (x, y, w, h, c) => {
        g.fillStyle = c;
        g.fillRect(x * k, y * k, w * k, h * k);
      },
      dort = (f) => {
        // aynı şey dört kenarda: döndürerek
        for (let q = 0; q < 4; q++) {
          g.save();
          g.translate(W / 2, W / 2);
          g.rotate((q * Math.PI) / 2);
          g.translate(-W / 2, -W / 2);
          f(q);
          g.restore();
        }
      };
    if (gece) {
      m(0, 0, A, A, '#000');
      dort(() => {
        for (const y of [14, 42, 70, 98]) {
          const q = g.createRadialGradient(5.5 * k, y * k, 0, 5.5 * k, y * k, 13 * k);
          q.addColorStop(0, 'rgba(255,190,110,.75)');
          q.addColorStop(0.45, 'rgba(255,170,90,.3)');
          q.addColorStop(1, 'rgba(255,160,80,0)');
          g.fillStyle = q;
          g.fillRect(0, (y - 13) * k, 19 * k, 26 * k);
        }
      });
      if (tur === 0) {
        g.globalAlpha = 0.5;
        dort(() => {
          for (let y = 14; y < 98; y += 7) if (r() < 0.6) m(9.2, y, 1.8, 5, ['#ffd9a0', '#cfe2ff', '#ffb0a0'][Math.floor(r() * 3)]);
        });
        g.globalAlpha = 1;
      }
      return;
    }
    m(0, 0, A, A, '#3c3d40');
    for (let q = 0; q < (lo ? 1500 : 9000); q++) {
      const s = 0.1 + r() * 0.35;
      m(r() * A, r() * A, s, s, r() < 0.5 ? `rgba(255,255,255,${r() * 0.07})` : `rgba(0,0,0,${r() * 0.14})`);
    }
    for (let q = 0; q < 26; q++) m(r() * A, r() < 0.5 ? r() * 7 : A - r() * 7, 1 + r() * 7, 0.6 + r() * 2, `rgba(20,20,22,${0.1 + r() * 0.2})`); // yama
    dort(() => {
      for (let q = 0; q < 14; q++) m(r() * 7, r() * A, 0.7 + r() * 1.6, 1 + r() * 7, `rgba(16,16,18,${0.08 + r() * 0.16})`);
      m(2.2, 0, 1, A, 'rgba(18,18,20,.13)'); // teker izi
      m(4.3, 0, 1, A, 'rgba(18,18,20,.10)');
    });
    dort(() => {
      m(0.12, 14, 0.16, A - 28, '#d9b23c');
      for (let y = 16; y < A - 16; y += 7) m(3.55, y, 0.15, 3, '#d9d9d4');
      m(0.4, 12.6, 6.4, 0.55, '#e6e6e0'); // dur çizgisi
      for (const y of [8, 100.6]) for (let x = 0.5; x < 6.8; x += 1.05) m(x, y, 0.55, 3.4, '#e4e4de'); // yaya geçidi
      for (const y of [20, 86]) {
        // ok
        m(1.72, y, 0.18, 2.6, '#d9d9d4');
        g.fillStyle = '#d9d9d4';
        g.beginPath();
        g.moveTo(1.2 * k, (y + 0.2) * k);
        g.lineTo(1.81 * k, (y - 1.3) * k);
        g.lineTo(2.42 * k, (y + 0.2) * k);
        g.fill();
      }
      for (let y = 26; y < 84; y += 6) m(4.6, y, 2.3, 0.1, 'rgba(220,220,214,.6)'); // park yeri
      for (let q = 0; q < 3; q++) {
        const x = (1 + r() * 5) * k,
          y = (18 + r() * 76) * k;
        g.fillStyle = '#26272a';
        g.beginPath();
        g.arc(x, y, 0.42 * k, 0, TAU);
        g.fill();
        g.strokeStyle = '#55575b';
        g.lineWidth = 0.08 * k;
        g.stroke();
      }
    });
    // kaldırım
    g.fillStyle = '#c4c1b8';
    g.beginPath();
    (g.roundRect ? g.roundRect(7 * k, 7 * k, (A - 14) * k, (A - 14) * k, 3 * k) : g.rect(7 * k, 7 * k, (A - 14) * k, (A - 14) * k));
    g.fill();
    m(7.35, 7.35, A - 14.7, A - 14.7, '#98948b');
    for (let x = 7.5; x < A - 7.5; x += 1.5) {
      m(x, 7.4, 0.06, A - 14.8, 'rgba(60,56,48,.32)');
      m(7.4, x, A - 14.8, 0.06, 'rgba(60,56,48,.32)');
    }
    for (let q = 0; q < 900; q++) m(7.5 + Math.floor((r() * (A - 15)) / 1.5) * 1.5, 7.5 + Math.floor((r() * (A - 15)) / 1.5) * 1.5, 1.44, 1.44, r() < 0.5 ? 'rgba(255,250,238,.08)' : 'rgba(40,34,26,.09)');
    if (tur === 0) {
      m(11, 11, A - 22, A - 22, '#a7a196');
      for (let x = 11; x < A - 11; x += 3) {
        m(x, 11, 0.1, A - 22, 'rgba(70,64,54,.35)');
        m(11, x, A - 22, 0.1, 'rgba(70,64,54,.35)');
      }
      for (let q = 0; q < 260; q++) m(11 + Math.floor(r() * 30) * 3, 11 + Math.floor(r() * 30) * 3, 3, 3, r() < 0.5 ? 'rgba(255,250,238,.12)' : 'rgba(50,44,36,.13)');
      for (let q = 0; q < 16; q++) {
        const x = 14 + r() * 74,
          y = 14 + r() * 74;
        m(x, y, 4 + r() * 10, 3 + r() * 8, r() < 0.6 ? '#5b7440' : 'rgba(60,56,50,.18)');
      }
    } else if (tur === 1) {
      // park: çim, yollar, gölet
      m(10, 10, A - 20, A - 20, '#4d6a2c');
      for (let q = 0; q < 5000; q++) m(10 + r() * (A - 20), 10 + r() * (A - 20), 0.3 + r(), 0.3 + r(), r() < 0.5 ? 'rgba(122,148,66,.24)' : 'rgba(24,44,12,.22)');
      g.strokeStyle = '#b8aa8c';
      g.lineWidth = 3 * k;
      for (const [a, b, c, d, e, f] of [
        [10, 10, 60, 40, 102, 102],
        [102, 10, 50, 50, 10, 102],
        [10, 56, 56, 70, 102, 56],
      ]) {
        g.beginPath();
        g.moveTo(a * k, b * k);
        g.quadraticCurveTo(c * k, d * k, e * k, f * k);
        g.stroke();
      }
      g.fillStyle = '#cfc6b0';
      g.beginPath();
      g.ellipse(74 * k, 34 * k, 15.4 * k, 10.4 * k, 0.4, 0, TAU);
      g.fill();
      g.fillStyle = '#2f5a66';
      g.beginPath();
      g.ellipse(74 * k, 34 * k, 14 * k, 9 * k, 0.4, 0, TAU);
      g.fill();
      for (let q = 0; q < 14; q++) {
        g.fillStyle = ['#c9483c', '#e0b03a', '#d88ab0', '#efe9e0'][q % 4];
        for (let e = 0; e < 40; e++) g.fillRect((16 + (q % 7) * 12 + r() * 5) * k, ((q < 7 ? 15 : 93) + r() * 3) * k, 0.35 * k, 0.35 * k);
      }
    } else {
      // meydan: halkalı taş döşeme
      m(10, 10, A - 20, A - 20, '#b4aa98');
      for (let q = 14; q > 0; q--) {
        g.fillStyle = q % 2 ? '#a3978280' : '#cdc3b0';
        g.beginPath();
        g.arc(W / 2, W / 2, q * 3.2 * k, 0, TAU);
        g.fill();
      }
      g.strokeStyle = 'rgba(70,60,48,.35)';
      g.lineWidth = 0.1 * k;
      for (let q = 0; q < 48; q++) {
        g.beginPath();
        g.moveTo(W / 2, W / 2);
        g.lineTo(W / 2 + Math.cos((q / 48) * TAU) * 45 * k, W / 2 + Math.sin((q / 48) * TAU) * 45 * k);
        g.stroke();
      }
    }
  };
  this.zt = [0, 1, 2].map((t) => [GX.tex(W, W, cizim(t, false), true), GX.tex(W / 2, W / 2, (g) => {
    g.scale(0.5, 0.5);
    cizim(t, true)(g);
  }, true)]);
  return this.zt;
};

// ---------- gölgelendirici: gölge haritası, sokak kuytusu, cam içi odalar, gece ışıkları
KT.kafa = `
uniform sampler2D kH; uniform vec4 kG; uniform float kI,kE; varying vec3 kW,kN;
float kh(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 kGA=vec2(1.0);
void kOku(vec3 n){ vec2 u=(kW.xz+n.xz*5.0-kG.xy)*kG.z; if(u.x<0.01||u.y<0.01||u.x>0.99||u.y>0.99) return; vec2 h=texture2D(kH,u).rg*512.0; float y=kW.y-kG.w; kGA=vec2(1.0-smoothstep(0.5,7.0,h.x-y),1.0-0.62*smoothstep(0.0,75.0,h.y-y)); }
`;
KT.oda = `
  vec3 kTon=vec3(1.0);
  #ifdef USE_COLOR
   kTon=vColor.rgb;
  #endif
  vec2 kc=floor(kU), kf=fract(kU); float kw=max(fwidth(kU.x),fwidth(kU.y)), kg=diffuseColor.a, k1=kh(kc+floor(kB.x*911.0)), k2=kh(kc.yx+floor(kB.x*577.0)+13.0), kn=1.0-smoothstep(0.3,1.1,kw); diffuseColor.a=1.0;
  if(kg>0.03){
    float yan=step(0.86,kh(vec2(kc.y,floor(kB.x*333.0)))); float acik;
    if(kRf<0.5){ // iş kulesi: ışık katlarda uzun şeritler hâlinde yanar, aralar karanlık kalır
      float kz=kh(vec2(kc.y,floor(kB.x*331.0)+5.0)), ks=kh(vec2(floor((kc.x+floor(kz*7.0))/(4.0+floor(kz*5.0))),kc.y+floor(kB.x*97.0)));
      acik=max(yan*0.55,step(ks,0.10+0.34*kz)*(0.22+0.5*kh(vec2(ks*91.0,kz*17.0))))*(0.75+0.35*k1)+0.035; acik=mix(0.13,acik,kn);
    } else acik=mix(0.24,step(k1,0.3)*(0.4+0.6*kh(kc*1.7+3.0))+0.02,kn);
    vec3 is=mix(vec3(1.0,0.74,0.44),vec3(0.80,0.90,1.0),step(0.62,k2)); vec3 c=vec3(0.42);
    #ifdef ODA
    if(kw<0.2){
      vec3 V=normalize(kW-cameraPosition), N=normalize(kN), Tn=vec3(N.z,0.0,-N.x);
      vec3 d=vec3(dot(V,Tn)/kB.y,V.y/kB.z,max(-dot(V,N),0.03)/(4.5+3.0*k2)); d+=vec3(1e-4)*step(abs(d),vec3(1e-4));
      vec3 o=vec3(kf,0.0), t3=(step(vec3(0.0),d)-o)/d; float t=min(t3.x,min(t3.y,t3.z)); vec3 h=o+d*t; vec3 q;
      if(t==t3.y) q=d.y>0.0?vec3(0.8)+3.0*step(abs(fract(h.x*2.0)-0.5),0.12)*step(abs(fract(h.z*2.0)-0.5),0.34):mix(vec3(0.34,0.28,0.22),vec3(0.25,0.27,0.30),step(0.5,k1));
      else if(t==t3.z){ q=mix(vec3(0.62,0.58,0.50),vec3(0.42,0.48,0.54),k1); q*=1.0-0.55*step(h.y,0.30+0.2*kh(floor(h.xx*4.0)+kc))*step(0.35,kh(floor(h.xx*4.0)+kc+7.0)); float ki=abs(h.x-0.25-0.5*k2); q=mix(q,vec3(0.10,0.09,0.10),step(0.45,k2)*max(step(ki,0.055)*step(h.y,0.40),step(length(vec2(ki*1.0,(h.y-0.46)*1.1)),0.05))); }
      else q=vec3(0.55,0.53,0.50);
      c=mix(vec3(0.42),q*exp(-h.z*0.75),smoothstep(0.2,0.1,kw));
    }
    #endif
    // stor perde
    float st=step(k1,0.4)*step(1.0-k2*0.8,kf.y)*kn; c=mix(c,vec3(0.62,0.59,0.53),st*0.8);
    totalEmissiveRadiance+=c*kg*(kI*(0.35+0.65*kGA.x)+kE*acik*is*(0.7+0.6*k2));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(0.52,0.60,0.66)*kTon,vec3(0.40,0.39,0.36),st*0.5),kg*0.72);
  }
  float kr=mix(kRf,0.05+0.07*k1,kg);
`;
KT.sar = function (mat, c, tur) {
  const oda = GX.q !== 'low';
  mat.customProgramCacheKey = () => 'kt2' + tur + (oda ? 1 : 0) + (mat.normalMap ? 1 : 0);
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, FW.U, c.U, { kT: KT.uT });
    if (tur === 'cephe') s.uniforms.kRf = { value: mat.userData.r };
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 kW,kN;' + (tur === 'cephe' ? 'attribute vec3 bk; varying vec3 kB; varying vec2 kU;' : '') + (tur === 'yol' ? 'attribute vec3 yl; uniform float kT;' : ''))
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n' +
          (tur === 'yol' ? 'transformed.x+=mod(yl.z+yl.y*kT,yl.x);\n' : '') +
          'vec4 k_=vec4(transformed,1.0); vec3 n_=normal;\n#ifdef USE_INSTANCING\n k_=instanceMatrix*k_; n_=mat3(instanceMatrix)*n_;\n#endif\n kW=(modelMatrix*k_).xyz; kN=n_;' +
          (tur === 'cephe' ? ' kB=bk; kU=uv*4.0;' : ''),
      );
    const isik = (GX.T.ShaderChunk && GX.T.ShaderChunk.lights_fragment_begin) || '',
      yer = /getDirectionalLightInfo\([^;]*\);/;
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + (oda && tur === 'cephe' ? '#define ODA\n' : '') + FW.aer + KT.kafa + (tur === 'cephe' ? 'uniform float kRf; varying vec3 kB; varying vec2 kU;' : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n kOku(normalize(kN));\n' + (tur === 'cephe' ? KT.oda : tur === 'zemin' ? 'kGA.y=0.35+0.65*kGA.y;' : ''))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse*=kGA.y; reflectedLight.indirectSpecular*=0.4+0.6*kGA.y;')
      .replace('#include <opaque_fragment>', 'outgoingLight=aer(outgoingLight,kW,cameraPosition);\n#include <opaque_fragment>')
      .replace('#include <output_fragment>', 'outgoingLight=aer(outgoingLight,kW,cameraPosition);\n#include <output_fragment>')
      .replace('#include <fog_fragment>', '');
    if (yer.test(isik)) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', isik.replace(yer, (q) => q + ' directLight.color*=kGA.x;'));
    if (tur === 'cephe')
      s.fragmentShader = s.fragmentShader
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kr;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=0.86*kg;')
        // her cam bir parmak eğri durur: yansıma kırık kırık görünür
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(normal+kg*kn*((k1-0.5)*0.035*normalize((viewMatrix*vec4(kN.z,0.0,-kN.x,0.0)).xyz)+(k2-0.5)*0.035*viewMatrix[1].xyz));');
  };
  return mat;
};
KT.uT = { value: 0 };

// ---------- örgü yapıcı
KT.usta = function (c) {
  const T = GX.T,
    ST = this.ST,
    { co, si } = c,
    F = ST.map(() => ({ P: [], N: [], U: [], C: [], B: [], I: [], n: 0 })),
    KV = {}, // düz renkli parçalar: bölge + (ince iş mi)
    cr = [], // çarpma üçgenleri
    gz = [], // gölge için: [çokgen, üst yükseklik]
    rk = (h) => {
      const q = (this.rn || (this.rn = {}))[h];
      return q || (this.rn[h] = new T.Color(h).toArray());
    },
    X = (u, v) => u * co - v * si,
    Z = (u, v) => u * si + v * co,
    ucg = (a, b, d) => cr.push(a[0], a[1], a[2], b[0], b[1], b[2], d[0], d[1], d[2]);
  let D = null,
    kn = ['', ''],
    ki = 0;
  const kova = (h, i) => {
    if (h) kn = [8, 4].map((s) => Math.floor((h.a + 40) / s) + ',' + Math.floor((h.b + 40) / s));
    ki = i ? 1 : 0;
    const k = kn[ki] + (ki ? 'i' : '');
    D = KV[k] || (KV[k] = { P: [], N: [], C: [], I: [], n: 0, i: ki });
  };
  // düz renkli dörtgen (yerel köşeler: [u, y, v])
  const yuz = (p, q, r, s, col, hz) => {
    const A = [p, q, r, s].map((k) => [X(k[0], k[2]), k[1], Z(k[0], k[2])]),
      a = [A[1][0] - A[0][0], A[1][1] - A[0][1], A[1][2] - A[0][2]],
      b = [A[3][0] - A[0][0], A[3][1] - A[0][1], A[3][2] - A[0][2]],
      n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      l = 1 / (Math.hypot(...n) || 1);
    for (const k of A) {
      D.P.push(...k);
      D.N.push(n[0] * l, n[1] * l, n[2] * l);
      D.C.push(...col);
    }
    const o = D.n;
    D.I.push(o, o + 1, o + 2, o, o + 2, o + 3);
    D.n += 4;
    if (hz) {
      ucg(A[0], A[1], A[2]);
      ucg(A[0], A[2], A[3]);
    }
  };
  // kutu: ortası (u, v), tabanı y
  const kut = (u, y, v, w, h, d, renk, o = {}) => {
    const cs = Math.cos(o.a || 0),
      sn = Math.sin(o.a || 0),
      col = rk(renk),
      p = (a, b, e) => [u + (a * w * cs) / 2 - (b * d * sn) / 2, y + e * h, v + (a * w * sn) / 2 + (b * d * cs) / 2],
      f = [
        [-1, 1, 1, 1],
        [1, 1, 1, -1],
        [1, -1, -1, -1],
        [-1, -1, -1, 1],
      ];
    for (const [a, b, e, g] of f) yuz(p(a, b, 0), p(e, g, 0), p(e, g, 1), p(a, b, 1), col, o.c);
    yuz(p(-1, 1, 1), p(1, 1, 1), p(1, -1, 1), p(-1, -1, 1), col, o.c);
    if (o.alt) yuz(p(-1, -1, 0), p(1, -1, 0), p(1, 1, 0), p(-1, 1, 0), col, o.c);
  };
  const sil = (u, y, v, r0, r1, h, n, renk, o = {}) => {
    const col = rk(renk);
    for (let i = 0; i < n; i++) {
      const a = (-i / n) * TAU,
        b = (-(i + 1) / n) * TAU,
        P = (t, r, e) => [u + Math.cos(t) * r, y + e, v + Math.sin(t) * r];
      yuz(P(a, r0, 0), P(b, r0, 0), P(b, r1, h), P(a, r1, h), col, o.c);
      if (r1 > 0.05 && i % 2 === 0) yuz(P(a, r1, h), P(b, r1, h), P((-(i + 2) / n) * TAU, r1, h), [u, y + h, v], col);
    }
  };
  // iki nokta arası çubuk
  const cub = (a, b, k, renk) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = Math.hypot(...d),
      yt = Math.hypot(d[0], d[2]) > l * 0.2,
      s = yt ? [(-d[2] / Math.hypot(d[0], d[2])) * k, 0, (d[0] / Math.hypot(d[0], d[2])) * k] : [k, 0, 0],
      t = yt ? [0, k, 0] : [0, 0, k],
      q = (p, e, f) => [p[0] + s[0] * e + t[0] * f, p[1] + t[1] * f, p[2] + s[2] * e + t[2] * f],
      col = rk(renk),
      K = [
        [-0.5, -0.5],
        [0.5, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ];
    for (let i = 0; i < 4; i++) {
      const [e, f] = K[i],
        [g, h] = K[(i + 1) % 4];
      yuz(q(a, e, f), q(a, g, h), q(b, g, h), q(b, e, f), col);
      yuz(q(b, e, f), q(b, g, h), q(a, g, h), q(a, e, f), col);
    }
  };
  // cepheli gövde. K: taban çokgeni [[u, v]…], o: {s tür, c ton, sd tohum, ust çokgen, hy köşe yükseklikleri, cat çatı rengi, par korkuluk}
  const gov = (K, y0, y1, o) => {
    const n = K.length,
      mu = K.reduce((a, k) => a + k[0], 0) / n,
      mv = K.reduce((a, k) => a + k[1], 0) / n,
      s = ST[o.s],
      B = F[o.s],
      d0 = [K[1][0] - K[0][0], K[1][1] - K[0][1]];
    let U = o.ust || K,
      hy = o.hy;
    // dıştan bakınca soldan sağa sıralansın
    if (-d0[1] * (K[0][0] - mu) + d0[0] * (K[0][1] - mv) < 0) {
      K = K.slice().reverse();
      U = U.slice().reverse();
      if (hy) hy = hy.slice().reverse();
    }
    const v0 = Math.round(y0 / s.f),
      kn = Math.max(1, Math.round((y1 - y0) / s.f)),
      col = o.c || [1, 1, 1];
    let u0 = 0;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a = K[i],
        b = K[j],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 0.05) continue;
      const nb = Math.max(1, Math.round(l / s.b)),
        ya = hy ? hy[i] : y1,
        yb = hy ? hy[j] : y1,
        N = [X(-(b[1] - a[1]) / l, (b[0] - a[0]) / l), 0, Z(-(b[1] - a[1]) / l, (b[0] - a[0]) / l)],
        P = [
          [a, y0, u0, v0],
          [b, y0, u0 + nb, v0],
          [U[j], yb, u0 + nb, v0 + (kn * (yb - y0)) / (y1 - y0)],
          [U[i], ya, u0, v0 + (kn * (ya - y0)) / (y1 - y0)],
        ],
        Q = P.map(([k, y]) => [X(k[0], k[1]), y, Z(k[0], k[1])]);
      P.forEach(([, , e, f], q) => {
        B.P.push(...Q[q]);
        B.N.push(...N);
        B.U.push(e / 4, f / 4);
        B.C.push(...col);
        B.B.push(o.sd || 0, l / nb, (y1 - y0) / kn);
      });
      B.I.push(B.n, B.n + 1, B.n + 2, B.n, B.n + 2, B.n + 3);
      B.n += 4;
      ucg(Q[0], Q[1], Q[2]);
      ucg(Q[0], Q[2], Q[3]);
      u0 += nb;
    }
    if (o.cat !== false) {
      const cat = rk(o.cat || '#6d6a64');
      for (let i = 1; i < n - 1; i++) {
        const [a, b, d] = [0, i, i + 1].map((k) => [U[k][0], hy ? hy[k] : y1, U[k][1]]);
        const m = D.n;
        for (const k of [a, b, d]) {
          D.P.push(X(k[0], k[2]), k[1], Z(k[0], k[2]));
          D.N.push(0, 1, 0);
          D.C.push(...cat);
        }
        D.I.push(m, m + 1, m + 2);
        D.n += 3;
        ucg(...[a, b, d].map((k) => [X(k[0], k[2]), k[1], Z(k[0], k[2])]));
      }
      const kz = ki;
      if (o.par !== false && n < 9 && !hy) {
        kova(null, 1);
        for (let i = 0; i < n; i++) {
          const a = U[i],
            b = U[(i + 1) % n],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (l > 2) kut((a[0] + b[0]) / 2 + ((b[1] - a[1]) / l) * 0.2, y1, (a[1] + b[1]) / 2 - ((b[0] - a[0]) / l) * 0.2, l, 1.15, 0.4, o.pr || '#a29e95', { a: Math.atan2(b[1] - a[1], b[0] - a[0]) });
        }
        kova(null, kz);
      }
    }
    gz.push([U, hy ? Math.max(...hy) : y1]);
  };
  return { kova, ince: (i) => kova(null, i), F, KV, cr, gz, yuz, kut, sil, cub, gov, rk, X, Z, lm: [], tr: [], bl: [], led: [] };
};
const kDik = (u, v, w, d, a) => {
    const c = Math.cos(a || 0),
      s = Math.sin(a || 0);
    return [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([p, q]) => [u + (p * w * c - q * d * s) / 2, v + (p * w * s + q * d * c) / 2]);
  },
  kPah = (u, v, w, d, k) => {
    const x = w / 2,
      y = d / 2;
    return [
      [-x + k, -y],
      [x - k, -y],
      [x, -y + k],
      [x, y - k],
      [x - k, y],
      [-x + k, y],
      [-x, y - k],
      [-x, -y + k],
    ].map(([a, b]) => [u + a, v + b]);
  },
  kCok = (u, v, a, b, n, t) => Array.from({ length: n }, (_, i) => [u + Math.cos((i / n) * TAU + (t || 0)) * a, v + Math.sin((i / n) * TAU + (t || 0)) * b]),
  kOlc = (K, u, v, s, t) => {
    const c = Math.cos(t || 0) * s,
      e = Math.sin(t || 0) * s;
    return K.map(([a, b]) => [u + (a - u) * c - (b - v) * e, v + (a - u) * e + (b - v) * c]);
  };

// ---------- çatı: havalandırma, merdiven evi, helikopter pisti, anten, su deposu
KT.cati = function (Y, u, v, w, d, y, r, o = {}) {
  const { kut, sil, cub } = Y,
    lo = GX.q === 'low';
  if (w < 9 || d < 9) return;
  const G = ['#8f9396', '#a5a8a9', '#6f7376', '#b9b7b0'];
  kut(u - w * 0.18, y, v + d * 0.12, Math.min(9, w * 0.3), 3.6, Math.min(8, d * 0.3), '#98948b');
  if (o.heli && w > 22 && d > 22) {
    sil(u, y + 4.2, v, 10.5, 10.5, 0.6, 20, '#4b4f53');
    sil(u, y, v, 4, 4, 4.2, 8, '#7c7f82');
    for (const [a, b, p, q] of [
      [-2.4, 0, 1.1, 7],
      [2.4, 0, 1.1, 7],
      [0, 0, 4, 1.1],
    ])
      kut(u + a, y + 4.82, v + b, p, 0.06, q, '#f1f1ec');
  }
  const n = lo ? 2 : 3 + Math.floor(r() * 5);
  Y.ince(1);
  for (let k = 0; k < n; k++) {
    const a = u + (r() - 0.5) * w * 0.68,
      b = v + (r() - 0.5) * d * 0.68;
    if (o.heli && Math.hypot(a - u, b - v) < 13) continue;
    if (r() < 0.3 && !lo) {
      sil(a, y, b, 1.7, 1.5, 2.6, 8, G[k % 4]);
      sil(a, y + 2.6, b, 1.2, 1.2, 0.5, 8, '#2f3336');
    } else {
      const p = 2 + r() * 3.4,
        q = 1.8 + r() * 2.4;
      kut(a, y + 0.4, b, p, 1.5 + r() * 1.1, q, G[k % 4]);
      if (!lo) kut(a, y + 0.45, b + q / 2 + 0.02, p * 0.8, 1, 0.1, '#33373a');
    }
  }
  if (!lo && r() < 0.6) {
    const a = u + (r() - 0.5) * w * 0.5;
    kut(a, y + 0.3, v, 0.9, 0.8, d * 0.62, '#aeb2b4');
    kut(u, y + 0.3, v + (r() - 0.5) * d * 0.4, w * 0.5, 0.7, 0.8, '#a2a6a8');
  }
  if (o.su && !lo) {
    // ayaklı ahşap su deposu
    const a = u + w * 0.24,
      b = v - d * 0.24;
    for (const [p, q] of [
      [-1.4, -1.4],
      [1.4, -1.4],
      [1.4, 1.4],
      [-1.4, 1.4],
    ])
      cub([a + p, y, b + q], [a + p * 0.8, y + 4.4, b + q * 0.8], 0.22, '#3c3a37');
    sil(a, y + 4.4, b, 2.3, 2.2, 3.6, 10, '#7a5a3e');
    sil(a, y + 8, b, 2.5, 0.1, 1.6, 10, '#4a4541');
  }
  if (o.gunes && !lo)
    for (let k = 0; k < 6; k++) {
      const a = u - w * 0.32 + k * w * 0.12;
      Y.yuz([a, y + 1.5, v - d * 0.36], [a, y + 0.5, v - d * 0.12], [a + w * 0.1, y + 0.5, v - d * 0.12], [a + w * 0.1, y + 1.5, v - d * 0.36], Y.rk('#1d2c4a'));
    }
  Y.ince(0);
};
KT.anten = function (Y, u, v, y, h) {
  Y.sil(u, y, v, h * 0.035 + 0.5, h * 0.016 + 0.25, h * 0.45, 8, '#c4c8cb', { c: 1 });
  Y.sil(u, y + h * 0.45, v, h * 0.013 + 0.2, 0.12, h * 0.55, 6, '#d9dcde', { c: 1 });
  Y.lm.push([u, y + h + 0.6, v]);
};
// cadde katı ve kaide
KT.kaide = function (Y, u, v, w, d, h, r, sd, c) {
  Y.gov(kDik(u, v, w, d), 0, 5.2, { s: 6, sd, cat: '#85817a', par: false });
  if (h > 7) Y.gov(kDik(u, v, w - 0.6, d - 0.6), 5.2, h, { s: r() < 0.5 ? 3 : 2, sd: sd + 0.1, c, cat: ['#66714e', '#8a877f', '#75736d', '#9a958a'][Math.floor(r() * 4)] });
  // tenteler
  if (GX.q === 'low') return;
  const R = ['#a3262b', '#224f7c', '#2c6042', '#caa23a', '#e6e1d6', '#30343a'];
  Y.ince(1);
  for (const [yn, L, q] of [
    [0, w, d],
    [1, d, w],
  ])
    for (const s of [-1, 1])
      for (let k = -Math.floor(L / 14) + 0.5; k < L / 14 - 0.4; k++) {
        if (r() < 0.5) continue;
        const a = k * 7,
          b = s * (q / 2 + 0.9),
          p = (x, y, e) => (yn ? [u + e, y, v + x] : [u + x, y, v + e]),
          col = Y.rk(R[Math.floor(r() * 6)]),
          A = [p(a - 2.8, 3.7, s * (q / 2)), p(a + 2.8, 3.7, s * (q / 2)), p(a + 2.8, 2.9, b + s * 0.7), p(a - 2.8, 2.9, b + s * 0.7)];
        Y.yuz(A[0], A[1], A[2], A[3], col);
        Y.yuz(A[3], A[2], A[1], A[0], col);
      }
  Y.ince(0);
};
const KTON = {
  cam: ['#ffffff', '#cfe3f2', '#e2f0ea', '#b9cfe0', '#f3f6f8', '#a8bccb'],
  bronz: ['#ffffff', '#f0dcc2', '#cfd6dc', '#e8d2b0'],
  tas: ['#ffffff', '#f3e6cd', '#e4dccf', '#d8c8ae', '#efe9e0'],
  beton: ['#ffffff', '#e9e4d8', '#d4d8da', '#f1e6da', '#cfc8bc'],
  konut: ['#ffffff', '#f1ddc4', '#e6e9e4', '#ead0bf', '#dfe4ea', '#f6eed6'],
  tugla: ['#ffffff', '#e6c9b6', '#d7b09a', '#f1dfd0', '#c9a08a'],
};
// kule: gövde biçimi yüksekliğe ve tohuma göre
KT.kule = function (Y, u, v, w, d, h, r, sd, y0 = 0) {
  const sec = (L) => Y.rk(L[Math.floor(r() * L.length)]),
    q = r(),
    { gov } = Y;
  if (h > 150 ? q < 0.2 : q < 0.14) {
    // eski usul kademeli taş kule
    const c = sec(KTON.tas),
      K = [
        [1, 0.42],
        [0.8, 0.64],
        [0.62, 0.82],
        [0.42, 0.93],
        [0.24, 1],
      ];
    let y = y0;
    K.forEach(([k, e], i) => {
      const y1 = y0 + (h - y0) * e;
      gov(kPah(u, v, w * k, d * k, Math.min(w, d) * k * 0.1), y, y1, { s: 2, sd, c, cat: '#8f8a7e', pr: '#cfc4ac' });
      if (i === 1) this.cati(Y, u, v, w * k, d * k, y1, () => 0.9, {});
      y = y1;
    });
    Y.sil(u, y, v, w * 0.1, 0.3, h * 0.1, 8, '#7f9a90', { c: 1 });
    this.anten(Y, u, v, y + h * 0.1, h * 0.09);
    return;
  }
  if (q < 0.42) {
    // pahlı cam gövde, üstte ışıklı taç
    const s = r() < 0.7 ? 0 : 1,
      c = sec(s ? KTON.bronz : KTON.cam),
      k = Math.min(w, d) * (0.08 + r() * 0.16),
      hb = h * 0.955;
    gov(kPah(u, v, w, d, k), y0, h * 0.5, { s, sd, c, cat: false });
    gov(kPah(u, v, w, d, k), h * 0.5, h * 0.5 + 6, { s: 7, sd, cat: false });
    gov(kPah(u, v, w, d, k), h * 0.5 + 6, hb, { s, sd, c });
    gov(kPah(u, v, w * 0.8, d * 0.8, k * 0.8), hb, h, { s: 7, sd });
    this.cati(Y, u, v, w * 0.8, d * 0.8, h, r, { heli: h > 130 && r() < 0.6 });
    Y.bl.push([kPah(u, v, w, d, k), hb]);
    if (r() < 0.4) this.anten(Y, u + w * 0.2, v + d * 0.2, h, 18 + h * 0.08);
    return;
  }
  if (q < 0.56) {
    // yuvarlak kule
    const s = r() < 0.6 ? 0 : 3,
      a = w * 0.52,
      b = d * (0.4 + r() * 0.12),
      n = GX.q === 'low' ? 12 : 24;
    gov(kCok(u, v, a, b, n), y0, h * 0.94, { s, sd, c: sec(s ? KTON.beton : KTON.cam) });
    gov(kCok(u, v, a * 0.76, b * 0.76, n), h * 0.94, h, { s: 0, sd, c: sec(KTON.cam) });
    this.cati(Y, u, v, a, b, h, r, {});
    Y.bl.push([kCok(u, v, a, b, n), h * 0.94]);
    return;
  }
  if (q < 0.68 && h > 90) {
    // burgulu kule
    const n = GX.q === 'low' ? 10 : 22,
      K = kPah(u, v, w * 0.92, d * 0.92, Math.min(w, d) * 0.2),
      t = (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.8),
      c = sec(KTON.cam);
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n;
      gov(kOlc(K, u, v, 1 - a * 0.24, t * a), y0 + (h - y0) * a, y0 + (h - y0) * b, { s: 0, sd, c, ust: kOlc(K, u, v, 1 - b * 0.24, t * b), cat: i === n - 1 ? '#5c6064' : false, par: false });
    }
    this.cati(Y, u, v, w * 0.55, d * 0.55, h, r, {});
    Y.bl.push([kOlc(K, u, v, 0.76, t), h - 0.5]);
    return;
  }
  if (q < 0.8) {
    // demet kule: dokuz boru, boyları başka
    const c = sec(KTON.bronz),
      s = r() < 0.7 ? 1 : 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        const m = i === 1 && j === 1,
          e = m ? 1 : 0.45 + r() * 0.48,
          x = u + (i - 1) * w * 0.333,
          z = v + (j - 1) * d * 0.333,
          y = y0 + (h - y0) * e;
        gov(kDik(x, z, w * 0.334, d * 0.334), y0, y, { s, sd, c, cat: '#4f5356' });
        if (r() < 0.5) this.cati(Y, x, z, w * 0.33, d * 0.33, y, r, {});
      }
    this.anten(Y, u - w * 0.08, v, h, 14 + h * 0.13);
    this.anten(Y, u + w * 0.08, v, h, 10 + h * 0.1);
    return;
  }
  if (q < 0.9) {
    // çatısı eğik kesik kule
    const e = h * (0.12 + r() * 0.1),
      a = Math.floor(r() * 4),
      H = [0, 1, 2, 3].map((k) => ((k - a + 4) % 4 < 2 ? h : h - e)),
      c = sec(KTON.cam);
    gov(kDik(u, v, w, d), y0, h - e, { s: 0, sd, c, cat: false });
    gov(kDik(u, v, w, d), h - e, h, { s: 0, sd, c, hy: H, cat: '#31475a' });
    return;
  }
  // ofis bloğu: beton kuşaklı iki kanat
  const c = sec(KTON.beton);
  gov(kDik(u - w * 0.16, v, w * 0.68, d), y0, h, { s: 3, sd, c });
  gov(kDik(u + w * 0.34, v + d * 0.1, w * 0.32, d * 0.76), y0, h * 0.84, { s: 0, sd: sd + 0.3, c: sec(KTON.cam) });
  this.cati(Y, u - w * 0.16, v, w * 0.68, d, h, r, { heli: h > 120 });
};
// konut: balkonları gerçekten çıkan apartman
KT.konut = function (Y, u, v, w, d, h, r, sd, a) {
  const c = Y.rk(KTON.konut[Math.floor(r() * 6)]),
    K = kDik(u, v, w, d, a || 0),
    f = this.ST[4].f;
  h = Math.max(4, Math.round(h / f)) * f;
  Y.gov(K, 0, 5.2, { s: 6, sd, cat: false });
  Y.gov(K, 5.2, 5.2 + h, { s: 4, sd, c });
  this.cati(Y, u, v, w * 0.9, d * 0.9, 5.2 + h, r, { gunes: r() < 0.4 });
  if (GX.q === 'low' || a || Y.bk > (GX.hi ? 900 : 420)) return;
  const n = Math.round(h / f);
  Y.ince(1);
  for (const [yn, L, q] of [
    [0, w, d],
    [1, d, w],
  ])
    for (const s of [-1, 1]) {
      const m = Math.max(1, Math.floor(L / 8.4));
      for (let k = 0; k < m; k++)
        for (let i = 0; i < n; i++) {
          const x = (k - (m - 1) / 2) * 8.4 + 1.2,
            e = s * (q / 2 + 0.75),
            y = 5.2 + i * f;
          Y.kut(yn ? u + e : u + x, y - 0.05, yn ? v + x : v + e, yn ? 1.5 : 3.8, 0.2, yn ? 3.8 : 1.5, '#e9e5dc', { alt: 1 });
          Y.kut(yn ? u + s * (q / 2 + 1.46) : u + x, y + 0.15, yn ? v + x : v + s * (q / 2 + 1.46), yn ? 0.06 : 3.8, 0.95, yn ? 3.8 : 0.06, i % 2 ? '#6f8790' : '#7d959e');
          Y.bk++;
        }
    }
  Y.ince(0);
};
// ---------- adaların içi
KT.ada = function (Y, c, h, r) {
  const { u, v, d, t } = h,
    hm = c.hm,
    sd = r(),
    boy = (k) => hm * k * (0.8 + 0.4 * r()),
    I = 90;
  if (t === 'bas') {
    // şehrin simgesi: incelen, dört yivli çok yüksek kule
    const H = hm * 1.3,
      cl = Y.rk('#e4eef6');
    this.kaide(Y, u, v, 78, 78, 16, r, sd);
    const K = kCok(u, v, 27, 27, 8, Math.PI / 8);
    let y = 16;
    [
      [1, 0.3],
      [0.88, 0.55],
      [0.74, 0.76],
      [0.56, 0.9],
      [0.36, 1],
    ].forEach(([k, e], i, L) => {
      const y1 = 16 + (H - 16) * e,
        b = L[i + 1] ? k * 0.965 : k * 0.6;
      Y.gov(kOlc(K, u, v, k), y, y1, { s: 0, sd, c: cl, ust: kOlc(K, u, v, b) });
      Y.bl.push([kOlc(K, u, v, b * 1.01), y1]);
      y = y1;
    });
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      Y.cub([u + Math.cos(a) * 27.5, 16, v + Math.sin(a) * 27.5], [u + Math.cos(a) * 6, H, v + Math.sin(a) * 6], 1.3, '#dfe6ea');
    }
    this.anten(Y, u, v, H, H * 0.12);
    c.top = Math.max(c.top, H * 1.12);
    return;
  }
  if (t === 'orta') return this.konut(Y, u, v, 34, 24, hm, r, sd);
  if (t === 'kapi' || t === 'kapi2') {
    // kapı kule: ayakların arası 62 m, altı açık. Uçak geçer.
    const s = t === 'kapi' ? 1 : -1,
      H = Math.max(170, hm * 0.72),
      ac = H * 0.66,
      m = u + s * (this.AD / 2);
    this.kaide(Y, u - s * 12, v, 62, 74, 10, r, sd);
    const b = m - s * (31 + 18);
    Y.gov(kDik(b, v, 36, 56), 10, ac, { s: 1, sd: 0.31, cat: false });
    if (s > 0) {
      const K = kDik(m, v, 134, 56);
      Y.gov(K, ac, H, { s: 1, sd: 0.31 });
      Y.yuz([m - 31, ac, v + 28], [m - 31, ac, v - 28], [m + 31, ac, v - 28], [m + 31, ac, v + 28], Y.rk('#5a4a39'), 1);
      for (const p of [-22, 0, 22]) for (const e of [-18, 0, 18]) Y.kut(m + p, ac - 0.5, v + e, 9, 0.4, 1.2, '#fff3d8', { alt: 1 });
      this.cati(Y, m - 40, v, 44, 50, H, r, { heli: 1 });
      this.cati(Y, m + 34, v, 50, 50, H, r, {});
      Y.bl.push([K, H], [kDik(m, v, 134, 56), ac + 0.4]);
      Y.lm.push([m - 66, H + 1.5, v - 27], [m + 66, H + 1.5, v + 27]);
      const [x, z] = c.W(m, v);
      for (let k = 0; k < 7; k++) for (const e of [-24, 24]) Y.tr.push([m + e, v - 42 + k * 14, 0.6]);
      c.gecit = { x, z, y: c.y + ac * 0.5, h: ac, w: 62, d: 56, a: c.th + Math.PI / 2 };
    }
    return;
  }
  if (t === 'ikiz' || t === 'ikiz2') {
    const s = t === 'ikiz' ? 1 : -1,
      H = hm * 0.92;
    this.kaide(Y, u, v, 70, 70, 12, r, sd);
    const K = kCok(u, v + s * 4, 21, 21, 16, Math.PI / 16);
    let y = 12;
    for (const [k, e] of [
      [1, 0.62],
      [0.86, 0.84],
      [0.66, 0.95],
      [0.4, 1],
    ]) {
      const y1 = 12 + (H - 12) * e;
      Y.gov(kOlc(K, u, v + s * 4, k), y, y1, { s: 0, sd: 0.57, c: Y.rk('#dbe5ea') });
      Y.bl.push([kOlc(K, u, v + s * 4, k * 1.01), y1]);
      y = y1;
    }
    this.anten(Y, u, v + s * 4, H, H * 0.14);
    if (s > 0) {
      const m = v + this.AD / 2,
        y1 = H * 0.44,
        l = this.AD - 8 - 40;
      Y.gov(kDik(u, m, 7, l + 6), y1, y1 + 8, { s: 0, sd: 0.2, cat: '#6a6e72', par: false });
      Y.yuz([u - 3.5, y1, m + l / 2], [u - 3.5, y1, m - l / 2], [u + 3.5, y1, m - l / 2], [u + 3.5, y1, m + l / 2], Y.rk('#8a9095'), 1);
      for (const e of [-1, 1]) for (const p of [-3, 3]) Y.cub([u + p, y1 - 30, v + 4 + (e < 0 ? 19 : this.AD - 8 - 19)], [u + p, y1, m + e * 4], 1.1, '#c4c9cd');
    }
    return;
  }
  if (t === 'meydan') {
    // meydan: havuz, heykel, dev ekranlar, köşe yapıları
    Y.sil(u, 0, v, 9, 9, 0.9, 24, '#c9c0ae');
    Y.sil(u, 0.9, v, 8.3, 8.3, 0.05, 24, '#3f7f92');
    Y.sil(u, 0.9, v, 2, 1.4, 3, 12, '#b9af9c');
    Y.sil(u, 3.9, v, 3.2, 2.6, 0.5, 16, '#b9af9c');
    Y.sil(u, 4.4, v, 0.5, 0.4, 5, 8, '#8d8371');
    for (const [a, b] of [
      [-1, -1],
      [1, 1],
    ]) {
      const x = u + a * 32,
        z = v + b * 32;
      Y.gov(kPah(x, z, 24, 24, 6), 0, 5.2, { s: 6, sd, cat: false });
      Y.gov(kPah(x, z, 24, 24, 6), 5.2, 34, { s: 1, sd });
      this.cati(Y, x, z, 22, 22, 34, r, {});
      Y.led.push([x - a * 12.2, 14, z, 0, 14, -a], [x, 14, z - b * 12.2, 1, 14, -b]);
    }
    return;
  }
  if (t === 'park') return;
  if (t === 'stad') return this.stad(Y, u + this.AD / 2, v + this.AD / 2, r);
  if (t === 'stad2') return;
  if (t === 'kule') {
    const w = 34 + r() * 16,
      e = 34 + r() * 14,
      kh = 10 + Math.floor(r() * 3) * 5;
    this.kaide(Y, u, v, 74 + r() * 14, 74 + r() * 14, kh, r, sd, Y.rk(KTON.beton[Math.floor(r() * 5)]));
    this.cati(Y, u + 27, v + 27, 24, 24, kh, r, {});
    this.kule(Y, u + (r() - 0.5) * 18, v + (r() - 0.5) * 18, w, e, Math.max(48, boy(0.98 - d * 0.95)), r, sd, kh);
    return;
  }
  if (t === 'cift') {
    this.kaide(Y, u, v, 84, 84, 10, r, sd);
    this.cati(Y, u + 28, v - 28, 24, 24, 10, r, {});
    this.kule(Y, u - 21, v - 19, 32, 30, Math.max(45, boy(0.86 - d * 0.8)), r, sd, 10);
    this.kule(Y, u + 20, v + 21, 32, 32, Math.max(40, boy(0.68 - d * 0.7)), r, sd + 0.4, 10);
    return;
  }
  if (t === 'parsel') {
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      const x = u + a * 23.5,
        z = v + b * 23.5,
        q = r(),
        w = 34 + r() * 8,
        e = 34 + r() * 8,
        y = Math.max(16, boy(0.52 - d * 0.42)),
        s2 = r();
      if (q < 0.4) this.konut(Y, x, z, w * 0.94, e * 0.62, y, r, s2);
      else if (q < 0.55) {
        // çok katlı otopark
        Y.gov(kDik(x, z, w, e), 0, 5.2, { s: 6, sd: s2, cat: false });
        Y.gov(kDik(x, z, w, e), 5.2, 20, { s: 7, sd: s2, cat: '#55565a' });
        for (let k = 0; k < 9; k++) Y.kut(x - w * 0.36 + k * w * 0.09, 20.1, z + (k % 2 ? 6 : -6), 1.8, 1.3, 4.3, ['#c9ccd0', '#8a1f22', '#23272c', '#2a4d7c'][k % 4]);
      } else {
        Y.gov(kDik(x, z, w, e), 0, 5.2, { s: 6, sd: s2, cat: false });
        const s = [2, 3, 0, 5][Math.floor(r() * 4)],
          T = [KTON.tas, KTON.beton, KTON.cam, KTON.tugla][[2, 3, 0, 5].indexOf(s)];
        Y.gov(kDik(x, z, w, e), 5.2, y, { s, sd: s2, c: Y.rk(T[Math.floor(r() * T.length)]) });
        this.cati(Y, x, z, w, e, y, r, { su: s === 5 || r() < 0.3 });
      }
    }
    return;
  }
  // çevre blok: sokak boyunca bitişik nizam, ortası avlu
  const D = 14;
  for (const [yn, s] of [
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 1],
  ]) {
    const L = yn ? I - D * 2 : I;
    let x = -L / 2;
    while (x < L / 2 - 1) {
      let w = Math.min(L / 2 - x, 15 + r() * 14);
      if (L / 2 - x - w < 11) w = L / 2 - x;
      const y = Math.max(9, Math.min(34, 11 + r() * 15 + (1 - d) * hm * 0.09)),
        m = x + w / 2,
        e = s * (I / 2 - D / 2),
        [a, b, p, q] = yn ? [u + e, v + m, D, w] : [u + m, v + e, w, D],
        z = r(),
        st = z < 0.36 ? 5 : z < 0.62 ? 2 : 4,
        T = st === 5 ? KTON.tugla : st === 2 ? KTON.tas : KTON.konut,
        s2 = r(),
        K = kDik(a, b, p, q);
      Y.gov(K, 0, 5.2, { s: 6, sd: s2, cat: false });
      Y.gov(K, 5.2, 5.2 + y, { s: st, sd: s2, c: Y.rk(T[Math.floor(r() * T.length)]), cat: ['#6d6a64', '#7a5a4a', '#5d6165'][Math.floor(r() * 3)] });
      Y.ince(1);
      Y.kut(a, 5.2 + y - 0.5, b, p + 0.9, 0.55, q + 0.9, '#d9d1c0', { alt: 1 }); // saçak
      Y.ince(0);
      if (r() < 0.8) this.cati(Y, a, b, p, q, 5.2 + y, r, { su: st === 5 && r() < 0.5, gunes: r() < 0.3 });
      x += w;
    }
  }
  if (GX.q !== 'low') {
    Y.kut(u, 0, v, 40, 0.3, 40, '#5d7440');
    Y.kut(u + 8, 0.3, v - 6, 14, 3.4, 9, '#b0a490');
    for (let k = 0; k < 5; k++) Y.tr.push([u - 16 + r() * 32, v - 16 + r() * 32, 0.55 + r() * 0.35]);
  }
};
// stadyum: iki katlı tribün, çatı halkası, ışık direkleri, çizgili çim
KT.stad = function (Y, u, v, r) {
  const n = GX.q === 'low' ? 24 : 48,
    R = (a, k, y) => [u + Math.cos(a) * (52 + k), y, v + Math.sin(a) * (40 + k)],
    K = ['#b3262c', '#e9e6df', '#b3262c', '#262a30'];
  for (let k = 0; k < 10; k++) Y.kut(u - 36 + k * 8, 0.1, v, 8, 0.12, 52, k % 2 ? '#4f8a34' : '#5a9a3c');
  for (const [a, b, w, d] of [
    [0, 0, 0.3, 50],
    [-39, 0, 0.3, 50],
    [39, 0, 0.3, 50],
    [0, -25, 78, 0.3],
    [0, 25, 78, 0.3],
    [-31, 0, 0.3, 26],
    [31, 0, 0.3, 26],
  ])
    Y.kut(u + a, 0.24, v + b, w, 0.04, d, '#f4f4ee');
  for (let i = 0; i < n; i++) {
    const a = (-i / n) * TAU,
      b = (-(i + 1) / n) * TAU,
      q = (k0, y0, k1, y1, c, h) => Y.yuz(R(a, k0, y0), R(b, k0, y0), R(b, k1, y1), R(a, k1, y1), Y.rk(c), h);
    // içeriden görünen tribün
    const c1 = K[Math.floor((i / n) * 16) % 4];
    q(18, 12, 0, 1.6, c1, 1);
    q(33, 27, 19, 15, c1, 1);
    q(19, 15, 18, 12, '#d9d6cf');
    q(0, 1.6, 0, 0, '#2b4d80');
    // dış yüz ve kolonlar
    q(35, 0, 36, 30, i % 2 ? '#d6d3cb' : '#b9b6ae', 1);
    q(36, 30, 33, 27, '#8f8c86');
    // giriş camları, renkli kuşak, dikey nervürler
    q(35.4, 1, 35.5, 7, '#1f2a33');
    q(35.9, 12, 36, 15.5, '#26323c');
    q(36.1, 19, 36.3, 22.5, c1);
    if (i % 2) Y.cub(R(a, 36.6, 0), R(a, 37.4, 31), 0.7, '#eceae4');
    // çatı halkası
    q(38, 33, 12, 37, '#e7e9ea', 1);
    q(12, 37, 38, 33, '#aeb3b6');
    if (i % 4 === 0) {
      Y.cub(R(a, 38, 0), R(a, 40, 42), 1.1, '#e4e6e7');
      Y.cub(R(a, 40, 42), R(a, 13, 37), 0.4, '#e4e6e7');
    }
  }
  for (const [a, b] of [
    [-1, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
  ]) {
    Y.cub([u + a * 88, 0, v + b * 74], [u + a * 84, 52, v + b * 70], 1.4, '#c9cdd0');
    Y.kut(u + a * 84, 50, v + b * 70, 9, 6, 1, '#fff6dc', { a: Math.atan2(b * 70, a * 84) + Math.PI / 2 });
  }
  Y.gz.push([kCok(u, v, 88, 76, 16), 32]);
};
// inşaat hâlindeki kule ve vinci
KT.insaat = function (Y, u, v, h, r) {
  const n = Math.round(h / 4);
  Y.gov(kDik(u, v, 30, 30), 0, Math.round(n * 0.55) * 4, { s: 0, sd: r() });
  for (let i = Math.round(n * 0.55); i < n; i++) {
    Y.kut(u, i * 4, v, 31, 0.45, 31, '#a8a59d', { alt: 1, c: 1 });
    for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) Y.kut(u + a * 13, i * 4 + 0.45, v + b * 13, 1, 3.55, 1, '#9a978f', { c: 1 });
  }
  const x = u + 21,
    H = h + 26,
    S = '#e0a21c';
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    Y.cub([x + a, 0, v + b], [x + a, H, v + b], 0.25, S);
  for (let y = 0; y < H; y += 5) {
    Y.cub([x - 1, y, v - 1], [x + 1, y + 5, v - 1], 0.14, S);
    Y.cub([x - 1, y + 5, v + 1], [x + 1, y, v + 1], 0.14, S);
  }
  Y.cub([x + 14, H, v], [x - 48, H, v], 1.1, S);
  Y.cub([x, H + 9, v], [x - 44, H + 0.6, v], 0.22, '#5a5a5a');
  Y.cub([x, H + 9, v], [x + 13, H + 0.6, v], 0.22, '#5a5a5a');
  Y.cub([x, H, v], [x, H + 9, v], 0.6, S);
  Y.kut(x + 12, H - 3, v, 5, 3, 3, '#8c8a84');
  Y.kut(x - 2, H - 2.6, v + 1.6, 2.4, 2.4, 2, '#e9e9e4');
  Y.cub([x - 34, H, v], [x - 34, h + 4, v], 0.16, '#333');
  Y.lm.push([x, H + 10, v], [x - 48, H + 1, v]);
};

// ---------- gölge haritası: yapı yükseklikleri; güneş değişince satır satır güneşin tersine süpürülür
KT.golge = function (c) {
  const T = GX.T,
    n = GX.q === 'low' ? 192 : GX.hi ? 448 : 320,
    s = (c.R + 150) * 2,
    q = s / n,
    H = new Float32Array(n * n);
  for (const [K, y] of c.gz) {
    const P = K.map(([u, v]) => [(u * c.co - v * c.si + s / 2) / q, (u * c.si + v * c.co + s / 2) / q]);
    let a = 1e9,
      b = -1e9,
      d = 1e9,
      e = -1e9;
    for (const [x, z] of P) {
      a = Math.min(a, x);
      b = Math.max(b, x);
      d = Math.min(d, z);
      e = Math.max(e, z);
    }
    for (let j = Math.max(0, Math.floor(d)); j <= Math.min(n - 1, e); j++)
      for (let i = Math.max(0, Math.floor(a)); i <= Math.min(n - 1, b); i++) {
        let t = 0;
        for (let k = 0; k < P.length; k++) {
          const [x0, z0] = P[k],
            [x1, z1] = P[(k + 1) % P.length];
          if (z0 > j + 0.5 !== z1 > j + 0.5 && i + 0.5 < ((x1 - x0) * (j + 0.5 - z0)) / (z1 - z0) + x0) t ^= 1;
        }
        if (t && H[j * n + i] < y) H[j * n + i] = y;
      }
  }
  // çevredeki yapıların ortalaması: sokak ne kadar kuytu
  const B = new Float32Array(n * n),
    G = new Float32Array(n * n),
    m = Math.max(2, Math.round(26 / q));
  for (let j = 0; j < n; j++) {
    let t = 0;
    for (let i = -m; i < n; i++) {
      if (i + m < n) t += Math.min(140, H[j * n + i + m]);
      if (i - m - 1 >= 0) t -= Math.min(140, H[j * n + i - m - 1]);
      if (i >= 0) B[j * n + i] = t / (2 * m + 1);
    }
  }
  for (let i = 0; i < n; i++) {
    let t = 0;
    for (let j = -m; j < n; j++) {
      if (j + m < n) t += B[(j + m) * n + i];
      if (j - m - 1 >= 0) t -= B[(j - m - 1) * n + i];
      if (j >= 0) G[j * n + i] = t / (2 * m + 1);
    }
  }
  const d = new Uint8Array(n * n * 4),
    t = new T.DataTexture(d, n, n, T.RGBAFormat);
  t.minFilter = t.magFilter = T.LinearFilter;
  for (let i = 0; i < n * n; i++) {
    d[i * 4 + 1] = Math.min(255, G[i] / 2);
    d[i * 4 + 3] = 255;
  }
  c.G = { n, q, H, d, t };
  c.U = {
    kH: { value: t },
    kG: { value: new T.Vector4(c.x - s / 2, c.z - s / 2, 1 / s, c.y) },
    kI: this.uI || (this.uI = { value: 0.1 }),
    kE: this.uE || (this.uE = { value: 0 }),
  };
};
KT.gunes = function (c, sd) {
  const { n, q, H, d, t } = c.G,
    S = new Float32Array(n * n),
    hz = Math.hypot(sd.x, sd.z) || 1e-3,
    ax = Math.abs(sd.x) > Math.abs(sd.z),
    m = ax ? sd.x : sd.z, // güneş hangi uçta
    k = (ax ? sd.z : sd.x) / Math.abs(m),
    ds = (q * hz) / Math.abs(m),
    dh = (Math.max(0.03, sd.y) / hz) * ds,
    yn = m > 0 ? -1 : 1,
    at = (a, b) => (ax ? b * n + a : a * n + b);
  for (let e = 1; e < n; e++) {
    const a = m > 0 ? n - 1 - e : e,
      p = a - yn;
    for (let b = 0; b < n; b++) {
      const f = b + k,
        i = Math.floor(f),
        w = f - i;
      if (i < 0 || i >= n - 1) continue;
      const o0 = at(p, i),
        o1 = at(p, i + 1),
        v = Math.max(S[o0], H[o0]) * (1 - w) + Math.max(S[o1], H[o1]) * w - dh;
      if (v > 0) S[at(a, b)] = v;
    }
  }
  for (let i = 0; i < n * n; i++) d[i * 4] = Math.min(255, S[i] / 2);
  t.needsUpdate = true;
};

// ---------- sokak eşyası örgüleri
KT.renkli = (P) => {
  const g = TR.merge(P);
  for (const [q] of P) q.dispose();
  return g;
};
KT.araba = function (tur) {
  const T = GX.T,
    b = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z),
    // üstü daralan gövde
    k = (L, W, H, x, y, s, t) => {
      const g = new T.BoxGeometry(L, H, W),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++)
        if (p.getY(i) > 0) {
          p.setX(i, p.getX(i) * s + (t || 0));
          p.setZ(i, p.getZ(i) * (0.5 + s * 0.45));
        }
      g.computeVertexNormals();
      return g.translate(x, y + H / 2, 0);
    },
    tk = (x, z, r) => new T.CylinderGeometry(r, r, 0.24, 10).rotateX(Math.PI / 2).translate(x, r, z),
    P = [];
  if (tur === 'sade') P.push([k(4.4, 1.8, 0.75, 0, 0.18, 0.97), '#ffffff'], [k(2.5, 1.62, 0.56, -0.25, 0.92, 0.68, -0.1), '#1b2228']);
  else if (tur === 'oto') {
    P.push([k(4.4, 1.8, 0.62, 0, 0.3, 0.97), '#ffffff'], [k(2.5, 1.62, 0.56, -0.25, 0.92, 0.68, -0.1), '#1b2228'], [b(1.5, 0.05, 1.18, -0.33, 1.47, 0), '#ffffff'], [b(4.3, 0.2, 1.7, 0, 0.32, 0), '#15171a']);
    for (const x of [-1.38, 1.4]) for (const z of [-0.84, 0.84]) P.push([tk(x, z, 0.33), '#111214'], [new T.CylinderGeometry(0.17, 0.17, 0.26, 6).rotateX(Math.PI / 2).translate(x, 0.33, z), '#b9bdc0']);
    for (const z of [-0.62, 0.62]) P.push([b(0.06, 0.15, 0.36, 2.19, 0.72, z), '#fffbe8'], [b(0.06, 0.15, 0.36, -2.19, 0.76, z), '#c01810']);
    P.push([b(0.05, 0.12, 0.5, 2.2, 0.46, 0), '#e8e8e4'], [b(0.05, 0.12, 0.5, -2.2, 0.5, 0), '#e8e8e4']);
  } else {
    P.push([b(11.4, 2.5, 2.5, 0, 1.75, 0), '#ffffff'], [b(11.42, 0.95, 2.52, 0.1, 2.25, 0), '#1c242b'], [b(11.3, 0.12, 2.4, 0, 3.05, 0), '#e9e9e4'], [b(4, 0.35, 1.9, -1.5, 3.25, 0), '#c9ccce']);
    for (const x of [-3.6, 3.7]) for (const z of [-1.12, 1.12]) P.push([tk(x, z, 0.5), '#111214']);
    for (const z of [-0.9, 0.9]) P.push([b(0.06, 0.2, 0.4, 5.72, 0.9, z), '#fffbe8'], [b(0.06, 0.2, 0.4, -5.72, 1, z), '#c01810']);
  }
  return this.renkli(P);
};
KT.esya = {
  lamba: () => {
    const T = GX.T;
    return [
      [new T.CylinderGeometry(0.07, 0.13, 8.6, 6).translate(0, 4.3, 0), '#4c5156'],
      [new T.CylinderGeometry(0.2, 0.24, 0.7, 6).translate(0, 0.35, 0), '#3a3e42'],
      [new T.BoxGeometry(2.7, 0.09, 0.09).translate(-1.3, 8.7, 0), '#4c5156'],
      [new T.BoxGeometry(0.95, 0.12, 0.34).translate(-2.7, 8.68, 0), '#d9dcde'],
    ];
  },
  isik: () => {
    const T = GX.T;
    return [
      [new T.CylinderGeometry(0.08, 0.11, 5.4, 6).translate(0, 2.7, 0), '#3b3f43'],
      [new T.BoxGeometry(4.4, 0.1, 0.1).translate(-2.1, 5.3, 0), '#3b3f43'],
      [new T.BoxGeometry(0.32, 0.95, 0.3).translate(-4.1, 5, 0), '#1c1e20'],
      [new T.BoxGeometry(0.32, 0.95, 0.3).translate(0.2, 3, 0), '#1c1e20'],
      [new T.SphereGeometry(0.12, 6, 5).translate(-4.1, 5.28, 0.13), '#ff3a24'],
      [new T.SphereGeometry(0.12, 6, 5).translate(0.2, 2.7, 0.13), '#38e06a'],
    ];
  },
  bank: () => {
    const T = GX.T,
      b = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
    return [
      [b(1.8, 0.08, 0.5, 0, 0.45, 0), '#7a5a3a'],
      [b(1.8, 0.4, 0.07, 0, 0.78, -0.24), '#7a5a3a'],
      [b(0.08, 0.45, 0.5, -0.8, 0.22, 0), '#33363a'],
      [b(0.08, 0.45, 0.5, 0.8, 0.22, 0), '#33363a'],
      [new T.CylinderGeometry(0.24, 0.2, 0.85, 8).translate(1.6, 0.42, 0), '#2f6b46'],
    ];
  },
  durak: () => {
    const T = GX.T,
      b = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
    return [
      [b(4.4, 0.12, 1.7, 0, 2.6, 0), '#3a3f44'],
      [b(4.2, 2, 0.06, 0, 1.4, -0.75), '#8fa7b2'],
      [b(0.08, 2.6, 0.08, -2.1, 1.3, 0.7), '#3a3f44'],
      [b(0.08, 2.6, 0.08, 2.1, 1.3, 0.7), '#3a3f44'],
      [b(0.12, 1.9, 1.2, 2.05, 1.3, -0.1), '#f0b429'],
      [b(3, 0.08, 0.4, -0.3, 0.5, -0.5), '#7a5a3a'],
    ];
  },
  insan2: () => {
    const T = GX.T,
      b = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
    return [
      [b(0.3, 0.66, 0.42, 0, 1.17, 0), '#ffffff'],
      [b(0.22, 0.26, 0.22, 0, 1.68, 0), '#a5826a'],
      [b(0.28, 0.86, 0.26, 0, 0.43, 0), '#2a3040'],
    ];
  },
  insan: () => {
    const T = GX.T,
      b = (w, h, d, x, y, z) => new T.BoxGeometry(w, h, d).translate(x, y, z);
    return [
      [new T.CylinderGeometry(0.17, 0.2, 0.62, 6).translate(0, 1.18, 0), '#ffffff'],
      [new T.SphereGeometry(0.125, 7, 6).translate(0, 1.68, 0), '#d9ab88'],
      [new T.SphereGeometry(0.135, 7, 4, 0, TAU, 0, 1.5).translate(-0.02, 1.7, 0), '#2b211b'],
      [b(0.15, 0.86, 0.15, 0.13, 0.43, 0.09), '#2a3040'],
      [b(0.15, 0.86, 0.15, -0.13, 0.43, -0.09), '#2a3040'],
      [b(0.1, 0.6, 0.1, -0.08, 1.14, 0.24), '#e6e2da'],
      [b(0.1, 0.6, 0.1, 0.08, 1.14, -0.24), '#e6e2da'],
    ];
  },
};
KT.ekran = function () {
  if (this.ek && this.ekR === GX.renderer) return this.ek;
  this.ekR = GX.renderer;
  const S = [
    ['HASAN SOLO TÜRK', 'Bu akşam gökyüzünde', '#b0141c', '#fff'],
    ['UÇ', 'Şimdi, hemen', '#0b0c0f', '#ff3b30'],
    ['TAZE SİMİT', 'Sokağın köşesinde', '#e0a12e', '#2a1806'],
    ['GECE KONSERİ', 'Şehir meydanı, 21.00', '#22114a', '#ffd34d'],
  ];
  return (this.ek = S.map(
    ([a, b, z, y], k) =>
      new GX.T.MeshBasicMaterial({
        fog: false,
        map: GX.tex(512, 512, (g) => {
          const q = g.createLinearGradient(0, 0, 512, 512);
          q.addColorStop(0, z);
          q.addColorStop(1, k === 2 ? '#c2761a' : '#1a0508');
          g.fillStyle = q;
          g.fillRect(0, 0, 512, 512);
          g.fillStyle = 'rgba(255,255,255,.12)';
          for (let i = 0; i < 9; i++) {
            g.beginPath();
            g.moveTo(-60 + i * 80, 512);
            g.lineTo(60 + i * 80, 512);
            g.lineTo(420 + i * 20, 0);
            g.fill();
          }
          g.fillStyle = y;
          g.save();
          // uçak
          g.translate(256, 170);
          g.rotate(-0.5);
          g.beginPath();
          g.moveTo(120, 0);
          g.lineTo(20, -14);
          g.lineTo(-40, -84);
          g.lineTo(-66, -84);
          g.lineTo(-40, -14);
          g.lineTo(-86, -10);
          g.lineTo(-108, -40);
          g.lineTo(-122, -40);
          g.lineTo(-110, 0);
          g.lineTo(-122, 40);
          g.lineTo(-108, 40);
          g.lineTo(-86, 10);
          g.lineTo(-40, 14);
          g.lineTo(-66, 84);
          g.lineTo(-40, 84);
          g.lineTo(20, 14);
          g.fill();
          g.restore();
          g.textAlign = 'center';
          g.font = '800 62px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';
          g.fillText(a, 256, 370, 470);
          g.font = '600 32px "Sofia Sans",Arial,sans-serif';
          g.fillText(b, 256, 428, 460);
          for (let i = 0; i < 512; i += 4) {
            g.fillStyle = 'rgba(0,0,0,.13)';
            g.fillRect(0, i, 512, 1);
          }
        }),
      }),
  ));
};

// ---------- kuruluş
FW.gokdelen = async function (kir, ara) {
  let n = 0;
  for (const c of KT.L) {
    KT.kur(c, kir);
    if (ara) await ara(0.6 + (0.2 * ++n) / KT.L.length);
  }
};
KT.kur = function (c, kir) {
  const T = GX.T,
    lo = GX.q === 'low',
    r = mulberry32(c.sd * 7 + 3),
    AD = this.AD,
    Y = this.usta(c),
    g = (c.g = new T.Group());
  Y.bk = 0;
  g.position.set(c.x, c.y, c.z);
  FW.g.add(g);
  c.Lo = [];
  c.In = [];
  c.Es = [];
  let ins = c.hm > 120 ? 1 : 0;
  for (const h of c.H.values()) {
    Y.kova(h, 0);
    if (ins && h.t === 'kule' && h.d > 0.3) {
      ins = 0;
      this.insaat(Y, h.u, h.v, c.hm * 0.45, r);
      continue;
    }
    this.ada(Y, c, h, r);
  }
  c.gz = Y.gz;
  this.golge(c);
  const f32 = (a, n) => new T.BufferAttribute(new Float32Array(a), n),
    std = (o, tur) => this.sar(new T.MeshStandardMaterial(o), c, tur);
  // cepheler
  const tx = this.doku();
  Y.F.forEach((B, k) => {
    if (!B.n) return;
    const G = new T.BufferGeometry();
    G.setAttribute('position', f32(B.P, 3));
    G.setAttribute('normal', f32(B.N, 3));
    G.setAttribute('uv', f32(B.U, 2));
    G.setAttribute('color', f32(B.C, 3));
    G.setAttribute('bk', f32(B.B, 3));
    G.setIndex(new T.BufferAttribute(new Uint32Array(B.I), 1));
    G.computeBoundingSphere();
    const m = new T.MeshStandardMaterial({ map: tx[k][0], normalMap: tx[k][1], vertexColors: true, envMapIntensity: 1.25 });
    m.userData.r = this.ST[k].r;
    g.add(new T.Mesh(G, this.sar(m, c, 'cephe')));
  });
  // çatılar, kutular, parçalar
  const dz = std({ vertexColors: true, roughness: 0.8 }, 'duz');
  for (const k in Y.KV) {
    const B = Y.KV[k],
      G = new T.BufferGeometry();
    if (!B.n) continue;
    G.setAttribute('position', f32(B.P, 3));
    G.setAttribute('normal', f32(B.N, 3));
    G.setAttribute('color', f32(B.C, 3));
    G.setIndex(new T.BufferAttribute(new Uint32Array(B.I), 1));
    G.computeBoundingSphere();
    const m = new T.Mesh(G, dz),
      s = G.boundingSphere;
    g.add(m);
    if (B.i) c.In.push([m, c.x + s.center.x, c.z + s.center.z, s.radius]);
  }
  this.zemin(c, g, r);
  // gece: taç çizgileri, kırmızı uyarı ışıkları
  if (Y.bl.length) {
    const L = [];
    for (const [K, y] of Y.bl)
      K.forEach((a, i) => {
        const b = K[(i + 1) % K.length];
        L.push([a, b, y]);
      });
    const m = new T.InstancedMesh(new T.BoxGeometry(1, 0.8, 0.5), new T.MeshBasicMaterial({ fog: false }), L.length),
      M = new T.Matrix4(),
      q = new T.Quaternion(),
      e = new T.Vector3(0, 1, 0),
      R = ['#ffe2b0', '#9fd0ff', '#ff5a4a', '#ffffff', '#8affc0'].map((k) => new T.Color(k).multiplyScalar(1.5));
    let rr = 0,
      sn = -1;
    L.forEach(([a, b, y], i) => {
      if (y !== sn) {
        sn = y;
        rr = Math.floor(r() * 5);
      }
      const x0 = Y.X(...a),
        z0 = Y.Z(...a),
        x1 = Y.X(...b),
        z1 = Y.Z(...b),
        l = Math.hypot(x1 - x0, z1 - z0);
      M.compose(new T.Vector3((x0 + x1) / 2, y + 0.2, (z0 + z1) / 2), q.setFromAxisAngle(e, -Math.atan2(z1 - z0, x1 - x0)), new T.Vector3(l + 0.4, 1, 1));
      m.setMatrixAt(i, M);
      m.setColorAt(i, R[rr]);
    });
    m.frustumCulled = false;
    g.add(m);
    FW.lit.push(m);
  }
  for (const [u, y, v] of Y.lm) if (kir.length < 160) kir.push([c.x + Y.X(u, v), c.y + y, c.z + Y.Z(u, v)]);
  // dev ekranlar
  Y.led.forEach(([u, y, v, yn, b, s], i) => {
    const m = new T.Mesh(new T.PlaneGeometry(b, b), this.ekran()[i % 4]);
    m.position.set(Y.X(u, v), y + b / 2 - 2, Y.Z(u, v));
    m.rotation.y = -c.th + (yn ? (s > 0 ? 0 : Math.PI) : (s * Math.PI) / 2);
    g.add(m);
  });
  this.sokak(c, Y, r);
  this.agac(c, Y, r);
  // çarpma üçgenleri
  CRP.ekle(new Float32Array(Y.cr), c.x, c.y, c.z);
};
// caddeler ve kaldırımlar
KT.zemin = function (c, g) {
  const T = GX.T,
    AD = this.AD,
    q = this.YL,
    X = (u, v) => u * c.co - v * c.si,
    Z = (u, v) => u * c.si + v * c.co,
    B = [0, 1, 2].map(() => ({ P: [], N: [], U: [], I: [], n: 0 })),
    dort = (b, u0, v0, u1, v1, a0, b0, a1, b1) => {
      for (const [u, v, a, e] of [
        [u0, v0, a0, b0],
        [u0, v1, a0, b1],
        [u1, v1, a1, b1],
        [u1, v0, a1, b0],
      ]) {
        b.P.push(X(u, v), 0.12, Z(u, v));
        b.N.push(0, 1, 0);
        b.U.push(a, e);
      }
      b.I.push(b.n, b.n + 1, b.n + 2, b.n, b.n + 2, b.n + 3);
      b.n += 4;
    },
    etek = (b, u0, v0, u1, v1, nu, nv) => {
      for (const [u, v, y] of [
        [u0, v0, 0.12],
        [u1, v1, 0.12],
        [u1, v1, -16],
        [u0, v0, -16],
      ]) {
        b.P.push(X(u, v), y, Z(u, v));
        b.N.push(X(nu, nv), 0, Z(nu, nv));
        b.U.push(0.0665 + (y > 0 ? 0 : 0.0005), 0.5);
      }
      b.I.push(b.n, b.n + 1, b.n + 2, b.n, b.n + 2, b.n + 3, b.n, b.n + 2, b.n + 1, b.n, b.n + 3, b.n + 2);
      b.n += 4;
    },
    e = q / AD;
  for (const h of c.H.values()) {
    const b = B[h.t === 'park' ? 1 : h.t === 'meydan' ? 2 : 0],
      u0 = h.a * AD,
      v0 = h.b * AD,
      u1 = u0 + AD,
      v1 = v0 + AD;
    dort(b, u0, v0, u1, v1, 0, 0, 1, 1);
    const S = [c.dolu(h.a - 1, h.b), c.dolu(h.a + 1, h.b), c.dolu(h.a, h.b - 1), c.dolu(h.a, h.b + 1)];
    if (!S[0]) {
      dort(b, u0 - q, v0, u0, v1, 1 - e, 0, 1, 1);
      etek(b, u0 - q, v0, u0 - q, v1, -1, 0);
    }
    if (!S[1]) {
      dort(b, u1, v0, u1 + q, v1, 0, 0, e, 1);
      etek(b, u1 + q, v0, u1 + q, v1, 1, 0);
    }
    if (!S[2]) {
      dort(b, u0, v0 - q, u1, v0, 0, 1 - e, 1, 1);
      etek(b, u0, v0 - q, u1, v0 - q, 0, -1);
    }
    if (!S[3]) {
      dort(b, u0, v1, u1, v1 + q, 0, 0, 1, e);
      etek(b, u0, v1 + q, u1, v1 + q, 0, 1);
    }
    for (const [i, j, a, k] of [
      [0, 2, -1, -1],
      [1, 2, 1, -1],
      [1, 3, 1, 1],
      [0, 3, -1, 1],
    ])
      if (!S[i] && !S[j]) {
        const p = a < 0 ? u0 - q : u1,
          m = k < 0 ? v0 - q : v1;
        dort(b, p, m, p + q, m + q, a < 0 ? 1 - e : 0, k < 0 ? 1 - e : 0, a < 0 ? 1 : e, k < 0 ? 1 : e);
        etek(b, a < 0 ? p : p + q, m, a < 0 ? p : p + q, m + q, a, 0);
        etek(b, p, k < 0 ? m : m + q, p + q, k < 0 ? m : m + q, 0, k);
      }
  }
  const D = this.zeminDoku();
  B.forEach((b, k) => {
    if (!b.n) return;
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(new Float32Array(b.P), 3));
    G.setAttribute('normal', new T.BufferAttribute(new Float32Array(b.N), 3));
    G.setAttribute('uv', new T.BufferAttribute(new Float32Array(b.U), 2));
    G.setIndex(new T.BufferAttribute(new Uint32Array(b.I), 1));
    G.computeBoundingSphere();
    const m = new T.Mesh(G, this.sar(new T.MeshStandardMaterial({ map: D[k][0], emissiveMap: D[k][1], emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.9, envMapIntensity: 0.6 }), c, 'zemin'));
    m.receiveShadow = true;
    g.add(m);
    (c.zm = c.zm || []).push(m.material);
  });
};
// lambalar, ışıklar, trafik, park etmiş arabalar, yayalar
KT.sokak = function (c, Y, r) {
  const T = GX.T,
    AD = this.AD,
    md = GX.q === 'medium',
    lo = GX.q === 'low',
    M = new T.Matrix4(),
    qt = new T.Quaternion(),
    e = new T.Vector3(0, 1, 0),
    b1 = new T.Vector3(1, 1, 1),
    p = new T.Vector3(),
    col = new T.Color(),
    // yakında ayrıntılı, uzakta sade örgü; her kare bir türün yakınlık listesi yenilenir
    kur = (P, L, uz, tur, renk) => {
      if (!L.length) return;
      const n = L.length,
        o = { n, uz, M: new Float32Array(n * 16), C: renk ? new Float32Array(n * 3) : null, Y: tur === 'yol' ? new Float32Array(n * 3) : null, X: new Float32Array(n * 4), m: [] },
        mt = this.sar(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }), c, tur || 'duz');
      L.forEach((k, i) => {
        const x = Y.X(k[0], k[1]),
          z = Y.Z(k[0], k[1]),
          a = k[2] + c.th;
        M.compose(p.set(x, 0.12, z), qt.setFromAxisAngle(e, -a), b1).toArray(o.M, i * 16);
        if (o.C) col.set(k[3]).toArray(o.C, i * 3);
        if (o.Y) o.Y.set(k[4], i * 3);
        o.X.set([x + c.x, z + c.z, Math.cos(a), Math.sin(a)], i * 4);
      });
      uz.forEach((u, k) => {
        const G = P[k].isBufferGeometry ? P[k].clone() : this.renkli(P[k]),
          N = Math.min(n, u[1]),
          m = new T.InstancedMesh(G, mt, N);
        if (o.C) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3);
        if (o.Y) G.setAttribute('yl', new T.InstancedBufferAttribute(new Float32Array(N * 3), 3));
        m.count = 0;
        m.frustumCulled = false;
        c.g.add(m);
        o.m.push(m);
      });
      c.Es.push(o);
    };
  const lam = [],
    isk = [],
    bnk = [],
    drk = [],
    prk = [],
    ins = [],
    KR = ['#dfe1e3', '#f5f5f2', '#17191c', '#8a9096', '#9c1a1c', '#1f4a86', '#c4881c', '#2c5638', '#5c6066', '#ececea'],
    GY = ['#c23b32', '#2f5c94', '#e6e2d8', '#2b2e33', '#d9a53a', '#3f7a52', '#7a4a8a', '#8fa3ad'];
  for (const h of c.H.values()) {
    const u0 = h.a * AD,
      v0 = h.b * AD;
    for (let s = 0; s < 4; s++) {
      // kenar boyunca: a yolu, dış normal
      const at = (a, d) => (s === 0 ? [u0 + d, v0 + a] : s === 1 ? [u0 + AD - d, v0 + a] : s === 2 ? [u0 + a, v0 + d] : [u0 + a, v0 + AD - d]),
        ac = [0, Math.PI, Math.PI / 2, -Math.PI / 2][s],
        bo = s < 2 ? Math.PI / 2 : 0;
      for (const a of [14, 42, 70, 98]) lam.push([...at(a, 7.9), ac]);
      isk.push([...at(9, 7.7), ac]);
      if (r() < 0.6) bnk.push([...at(30 + r() * 50, 9.6), ac + Math.PI / 2]);
      if (r() < 0.16) drk.push([...at(56, 9.2), ac - Math.PI / 2]);
      if (!md || r() < 0.5) for (let a = 27; a < 84; a += 6) if (r() < 0.42) prk.push([...at(a + 1, 5.8), bo + (r() < 0.5 ? Math.PI : 0), KR[Math.floor(r() * 10)]]);
      for (let k = 0; k < (md ? 2 : 4); k++) {
        const L = AD - 20,
          t = r() < 0.5,
          [a, b] = at(t ? 10 : AD - 10, 8.6 + r() * 1.9);
        ins.push([a, b, bo + (t ? 0 : Math.PI), GY[Math.floor(r() * 8)], [L, 0.9 + r() * 0.7, r() * L]]);
      }
    }
  }
  const oto = [],
    bus = [];
  for (const [yn, k, a, b] of c.S) {
    const L = b - a,
      n = Math.round((L / (md ? 60 : 36)) * (0.6 + r() * 0.8));
    for (let i = 0; i < n; i++) {
      const t = r() < 0.5 ? 1 : -1, // gidiş yönü
        s = r() < 0.7 ? 1.85 : 5,
        bs = r() < 0.1 && s < 3;
      // sağdan akar: ileri f, sağı (-fz, fx)
      const f = yn ? [t, 0] : [0, t],
        sg = [-f[1] * s, f[0] * s],
        [u, v] = yn ? [t > 0 ? a : b, k] : [k, t > 0 ? a : b],
        o = [u + sg[0], v + sg[1], Math.atan2(f[1], f[0]), bs ? ['#c8242a', '#e8e4da', '#2a6a9c'][Math.floor(r() * 3)] : KR[Math.floor(r() * 10)], [L, bs ? 8 : 9 + (s < 3 ? 4 : 0) + r() * 1.2, r() * L]];
      (bs ? bus : oto).push(o);
    }
  }
  const go = this.araba('oto'),
    gb = this.araba('bus');
  const gs = this.araba('sade'),
    k = lo ? 0.5 : md ? 0.75 : 1;
  if (!lo) {
    kur([this.esya.lamba()], lam, [[900 * k, 900]]);
    kur([this.esya.isik()], isk, [[420 * k, 260]]);
    kur([this.esya.bank()], bnk, [[300 * k, 160]]);
    kur([this.esya.durak()], drk, [[600 * k, 60]]);
    kur([go, gs], prk, [[150 * k, 170], [1100 * k, 1400]], 'duz', 1);
    kur([this.esya.insan(), this.esya.insan2()], ins, [[110 * k, 150], [420 * k, 700]], 'yol', 1);
  }
  kur([go, gs], oto, [[190 * k, 160], [2200 * k, 1200]], 'yol', 1);
  kur([gb], bus, [[2000 * k, 120]], 'yol', 1);
  gs.dispose();
  // gece: araba farları ve lamba başları
  const far = new T.MeshBasicMaterial({ vertexColors: true, fog: false }),
    P = this.renkli([
      [new T.BoxGeometry(0.2, 0.28, 1.5).translate(2.3, 0.75, 0), '#fff4d4'],
      [new T.BoxGeometry(0.2, 0.24, 1.5).translate(-2.3, 0.8, 0), '#ff2414'],
    ]),
    y = new Float32Array(oto.length * 3);
  oto.forEach((o, i) => y.set(o[4], i * 3));
  P.setAttribute('yl', new T.InstancedBufferAttribute(y, 3));
  far.customProgramCacheKey = () => 'ktfar';
  far.onBeforeCompile = (s) => {
    s.uniforms.kT = KT.uT;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 yl; uniform float kT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed.x+=mod(yl.z+yl.y*kT,yl.x);');
  };
  const fm = new T.InstancedMesh(P, far, Math.max(1, oto.length));
  oto.forEach((o, i) => fm.setMatrixAt(i, M.compose(p.set(Y.X(o[0], o[1]), 0.12, Y.Z(o[0], o[1])), qt.setFromAxisAngle(e, -(o[2] + c.th)), b1)));
  fm.frustumCulled = false;
  c.g.add(fm);
  const lb = new T.InstancedMesh(new T.BoxGeometry(0.95, 0.16, 0.4).translate(-2.7, 8.58, 0), new T.MeshBasicMaterial({ color: new T.Color('#ffc98a').multiplyScalar(1.8), fog: false }), lam.length);
  lam.forEach((o, i) => lb.setMatrixAt(i, M.compose(p.set(Y.X(o[0], o[1]), 0.12, Y.Z(o[0], o[1])), qt.setFromAxisAngle(e, -(o[2] + c.th)), b1)));
  lb.frustumCulled = false;
  c.g.add(lb);
  c.Lo.push([fm, 3500, 1], [lb, 5000, 1]);
  go.dispose();
  gb.dispose();
};
// kaldırım ağaçları ve park korusu: ağaçları doğa bölümü çizer
KT.agac = function (c, Y, r) {
  const AD = this.AD,
    A = APT[c.i],
    L = (c.ag = []),
    ek = (u, v, s) => {
      const [x, z] = c.W(u, v),
        t = FW.agac(A, x, z, c.y, r()),
        v2 = t === 0 ? (r() < 0.5 ? 0 : 1) : t === 1 ? (r() < 0.4 ? 0 : 3) : t + 2;
      L.push([x, c.y + 0.1, z, s, v2, r(), r()]);
    };
  for (const h of c.H.values()) {
    const u0 = h.a * AD,
      v0 = h.b * AD;
    if (h.t === 'park')
      for (let k = 0; k < 34; k++) {
        const u = 14 + r() * 84,
          v = 14 + r() * 84;
        if (Math.hypot(u - 74, v - 34) > 17) ek(u0 + u, v0 + v, 0.6 + r() * 0.6);
      }
    else if (h.t === 'meydan') for (let k = 0; k < 16; k++) ek(h.u + Math.cos((k / 16) * TAU) * 22, h.v + Math.sin((k / 16) * TAU) * 22, 0.55);
    if (r() < 0.7)
      for (let s = 0; s < 4; s++)
        for (const a of [21, 28, 35, 49, 56, 63, 77, 84, 91]) {
          if (r() < 0.35) continue;
          ek(...(s === 0 ? [u0 + 9.4, v0 + a] : s === 1 ? [u0 + AD - 9.4, v0 + a] : s === 2 ? [u0 + a, v0 + 9.4] : [u0 + a, v0 + AD - 9.4]), 0.48 + r() * 0.24);
        }
  }
  for (const [u, v, s] of Y.tr) ek(u, v, s);
};
// saat ve hava değişince
KT.boya = function () {
  const t = FW.th,
    ak = FW.key === 'aksam';
  if (!t || !this.uI) return;
  this.uI.value = t.night ? 0.004 : ak ? 0.09 : 0.2;
  this.uE.value = t.night ? 1.15 : ak ? 0.5 : 0;
  for (const c of this.L) {
    if (!c.G) continue;
    this.gunes(c, TR.sd);
    for (const m of c.zm || []) m.emissiveIntensity = t.night ? 0.55 : ak ? 0.16 : 0;
  }
};
// her kare: uzaktaki şehirde ayrıntı çizilmez
KT.kare = function () {
  const p = GX.cam.position,
    g = !!(FW.th && FW.th.night);
  this.uT.value = GX.time % 36000;
  this.sk = (this.sk || 0) + 1;
  for (const c of this.L) {
    if (!c.g) continue;
    const d = Math.max(0, Math.hypot(p.x - c.x, p.z - c.z) - c.R),
      e = Math.hypot(d, Math.max(0, p.y - c.y - 60));
    for (const [m, u, gc] of c.Lo) m.visible = e < u && (!gc || g);
    const iu = GX.q === 'low' ? 700 : GX.hi ? 1700 : 1150;
    for (const [m, x, z, r] of c.In) m.visible = Math.hypot(Math.max(0, Math.hypot(p.x - x, p.z - z) - r), Math.max(0, p.y - c.y - 100)) < iu;
    c.Es.forEach((o, i) => {
      const y = e < o.uz[o.uz.length - 1][0];
      if (!y) for (const m of o.m) m.visible = false;
      else if (!o.d || this.sk % c.Es.length === i) this.diz(o, p, c.y);
      o.d = y;
    });
  }
};
// kameraya yakın örnekleri seçer
KT.diz = function (o, p, cy) {
  const { n, uz, M, C, Y, X, m } = o,
    t = this.uT.value,
    dy = (p.y - cy) ** 2,
    s = [0, 0],
    A = uz.map((u) => u[0] * u[0]);
  for (let i = 0; i < n; i++) {
    let x = X[i * 4],
      z = X[i * 4 + 1];
    if (Y) {
      const L = Y[i * 3],
        q = (Y[i * 3 + 2] + Y[i * 3 + 1] * t) % L;
      x += X[i * 4 + 2] * q;
      z += X[i * 4 + 3] * q;
    }
    const d = (x - p.x) ** 2 + (z - p.z) ** 2 + dy;
    let k = d < A[0] ? 0 : 1;
    if (k === 1 && (A.length < 2 || d > A[1])) continue;
    if (s[k] >= m[k].instanceMatrix.count) {
      if (++k >= A.length || s[k] >= m[k].instanceMatrix.count) continue;
    }
    const j = s[k]++,
      I = m[k].instanceMatrix.array;
    for (let a = 0, u = j * 16, v = i * 16; a < 16; a++) I[u + a] = M[v + a];
    if (C) for (let a = 0, u = m[k].instanceColor.array; a < 3; a++) u[j * 3 + a] = C[i * 3 + a];
    if (Y) for (let a = 0, u = m[k].geometry.attributes.yl.array; a < 3; a++) u[j * 3 + a] = Y[i * 3 + a];
  }
  m.forEach((q, k) => {
    q.visible = s[k] > 0;
    q.count = s[k];
    if (!s[k]) return;
    q.instanceMatrix.needsUpdate = true;
    if (C) q.instanceColor.needsUpdate = true;
    if (Y) q.geometry.attributes.yl.needsUpdate = true;
  });
};

// =====================================================================
//  ÇARPMA: binalar, köprüler, simge yapılar ve evler gerçek yüzeyleriyle sınanır
// =====================================================================
const CRP = { L: [], G: null, K: 64 };
CRP.temiz = function () {
  this.L = [];
  this.G = null;
};
// üçgenler (köşe dizisi) ve yeri
CRP.ekle = function (P, x, y, z, ix) {
  const n = ix ? ix.length : P.length / 3,
    a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const k = (ix ? ix[i] : i) * 3;
    a[i * 3] = P[k] + x;
    a[i * 3 + 1] = P[k + 1] + y;
    a[i * 3 + 2] = P[k + 2] + z;
  }
  this.L.push(a);
  this.G = null;
};
CRP.kutu = function (x, y, z, w, h, d, ry) {
  const c = Math.cos(ry || 0),
    s = Math.sin(ry || 0),
    p = [],
    k = (a, b, e) => p.push((a * w * c + b * d * s) / 2, e * h, (-a * w * s + b * d * c) / 2);
  for (const [a, b, e, f] of [
    [-1, 1, 1, 1],
    [1, 1, 1, -1],
    [1, -1, -1, -1],
    [-1, -1, -1, 1],
  ]) {
    k(a, b, 0), k(e, f, 0), k(e, f, 1);
    k(a, b, 0), k(e, f, 1), k(a, b, 1);
  }
  k(-1, -1, 1), k(1, -1, 1), k(1, 1, 1);
  k(-1, -1, 1), k(1, 1, 1), k(-1, 1, 1);
  this.ekle(new Float32Array(p), x, y, z);
};
// ağın üçgenleri (dünya yerine çevrilir)
CRP.ag = function (o) {
  o.updateMatrixWorld(true);
  const v = new GX.T.Vector3();
  o.traverse((m) => {
    if (!m.isMesh || m.isInstancedMesh || !m.geometry.attributes.position) return;
    const p = m.geometry.attributes.position,
      a = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).toArray(a, i * 3);
    this.ekle(a, 0, 0, 0, m.geometry.index && m.geometry.index.array);
  });
};
CRP.kur = function () {
  const n = this.L.reduce((a, b) => a + b.length, 0),
    A = (this.A = new Float32Array(n)),
    G = (this.G = new Map()),
    K = this.K;
  let o = 0;
  for (const a of this.L) {
    A.set(a, o);
    o += a.length;
  }
  this.L = [A];
  for (let i = 0; i < n; i += 9) {
    const x0 = Math.floor(Math.min(A[i], A[i + 3], A[i + 6]) / K),
      x1 = Math.floor(Math.max(A[i], A[i + 3], A[i + 6]) / K),
      z0 = Math.floor(Math.min(A[i + 2], A[i + 5], A[i + 8]) / K),
      z1 = Math.floor(Math.max(A[i + 2], A[i + 5], A[i + 8]) / K);
    for (let z = z0; z <= z1; z++)
      for (let x = x0; x <= x1; x++) {
        const k = x * 100003 + z,
          l = G.get(k);
        if (l) l.push(i);
        else G.set(k, [i]);
      }
  }
};
// doğru parçası bir yüzeye değiyor mu: en yakın değme oranı (0..1) ya da 0'dan küçük. tek: ilk bulduğunda dur
CRP.isin = function (a, b, tek) {
  if (!this.G) {
    if (!this.L.length) return -1;
    this.kur();
  }
  const K = this.K,
    A = this.A,
    x0 = Math.floor(Math.min(a.x, b.x) / K),
    x1 = Math.floor(Math.max(a.x, b.x) / K),
    z0 = Math.floor(Math.min(a.z, b.z) / K),
    z1 = Math.floor(Math.max(a.z, b.z) / K),
    lo = Math.min(a.y, b.y),
    hi = Math.max(a.y, b.y),
    dx = b.x - a.x,
    dy = b.y - a.y,
    dz = b.z - a.z;
  let bt = 2;
  for (let z = z0; z <= z1; z++)
    for (let x = x0; x <= x1; x++) {
      const l = this.G.get(x * 100003 + z);
      if (!l) continue;
      for (const i of l) {
        const y0 = A[i + 1],
          y1 = A[i + 4],
          y2 = A[i + 7];
        if ((y0 < lo && y1 < lo && y2 < lo) || (y0 > hi && y1 > hi && y2 > hi)) continue;
        const ax = A[i],
          az = A[i + 2],
          ex = A[i + 3] - ax,
          ey = y1 - y0,
          ez = A[i + 5] - az,
          fx = A[i + 6] - ax,
          fy = y2 - y0,
          fz = A[i + 8] - az,
          px = dy * fz - dz * fy,
          py = dz * fx - dx * fz,
          pz = dx * fy - dy * fx,
          D = ex * px + ey * py + ez * pz;
        if (Math.abs(D) < 1e-7) continue;
        const q = 1 / D,
          sx = a.x - ax,
          sy = a.y - y0,
          sz = a.z - az,
          u = (sx * px + sy * py + sz * pz) * q;
        if (u < 0 || u > 1) continue;
        const rx = sy * ez - sz * ey,
          ry = sz * ex - sx * ez,
          rz = sx * ey - sy * ex,
          v = (dx * rx + dy * ry + dz * rz) * q;
        if (v < 0 || u + v > 1) continue;
        const t = (fx * rx + fy * ry + fz * rz) * q;
        if (t < 0 || t > 1 || t >= bt) continue;
        bt = t;
        const nx = ey * fz - ez * fy,
          ny = ez * fx - ex * fz,
          nz_ = ex * fy - ey * fx,
          m = (dx * nx + dy * ny + dz * nz_ > 0 ? -1 : 1) / (Math.hypot(nx, ny, nz_) || 1);
        (this.n || (this.n = new GX.T.Vector3())).set(nx * m, ny * m, nz_ * m);
        if (tek) return t;
      }
    }
  return bt > 1 ? -1 : bt;
};
// uçağın iskeleti: burun-kuyruk, kanat uçları, dümen tepesi
CRP.ucak = function (a) {
  if (!this.L.length) return false;
  const T = GX.T,
    S = GX.D2.spec[a.id],
    V = this.V || (this.V = Array.from({ length: 6 }, () => new T.Vector3())),
    [x0, x1] = this.uz && this.uzI === a.id ? this.uz : ((this.uzI = a.id), (this.uz = EK.uzun(a.id))),
    at = (v, x, y, z) => v.set(x, y, z).applyQuaternion(a.q).add(a.p),
    kx = -S.len * 0.06,
    P = [at(V[0], x1, 0, 0), at(V[1], x0, 0, 0), at(V[2], kx, 0, S.span * 0.48), at(V[3], kx, 0, -S.span * 0.48), at(V[4], x0 * 0.85, S.len * 0.17, 0), V[5].copy(a.p)];
  for (const [p, q] of [
    [1, 0],
    [2, 5],
    [3, 5],
    [4, 5],
  ]) {
    const t = this.isin(P[p], P[q]);
    if (t >= 0) {
      (this.h || (this.h = new T.Vector3())).copy(P[p]).lerp(P[q], t);
      if (this.n.dot(a.v) > 0) this.n.negate();
      return true;
    }
  }
  return false;
};
// duvarın içinde kalan gövdeyi sokağa çeker
CRP.cek = function (a) {
  for (let i = 0; i < 24 && this.ucak(a); i++) {
    const l = Math.hypot(this.n.x, this.n.z);
    if (l < 0.2) break;
    a.p.x += (this.n.x / l) * 0.9;
    a.p.z += (this.n.z / l) * 0.9;
  }
};
