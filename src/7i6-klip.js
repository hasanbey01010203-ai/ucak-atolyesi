// =====================================================================
//  KISA VİDEOLAR: her klip kodla çizilir, kısa bir ses döngüsü vardır
//  TKL: { id, kim, yazi, muz, L süre(sn), b beğeni, y yorumlar, c(g,W,H,t), s(q,L) }
//  Tuval birimi: W = 360, H = 560…800
// =====================================================================
const TKC = {
  // yazı şeridi
  y(g, t, x, y, b, o) {
    const q = o || {};
    g.save();
    g.translate(x, y);
    if (q.r) g.rotate(q.r);
    if (q.k) g.scale(q.k, q.k);
    g.font = '900 ' + b + 'px "Sofia Sans","Arial",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const L = t.split('\n');
    // kenara taşan yazı küçülür
    const en = Math.max(...L.map((s) => g.measureText(s).width)) + (q.kutu ? b * 0.9 : b * 0.3),
      yer = (2 * Math.min(x, 360 - x) - 12) / (q.k ? Math.max(1, q.k) : 1);
    if (en > yer) g.scale(yer / en, yer / en);
    L.forEach((s, i) => {
      const yy = (i - (L.length - 1) / 2) * b * 1.18;
      if (q.kutu) {
        const w = g.measureText(s).width + b * 0.9;
        TCZ.rr(g, -w / 2, yy - b * 0.68, w, b * 1.34, b * 0.32);
        g.fillStyle = q.kutu;
        g.fill();
      } else {
        g.lineJoin = 'round';
        g.lineWidth = b * 0.22;
        g.strokeStyle = 'rgba(0,0,0,.72)';
        g.strokeText(s, 0, yy);
      }
      g.fillStyle = q.c || '#fff';
      g.fillText(s, 0, yy + (q.kutu ? b * 0.04 : 0));
    });
    g.restore();
  },
  // 0→1 zıplayan giriş
  zip: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + Math.pow(2, -9 * t) * Math.sin((t * 9 - 0.75) * 2.1) * -1),
  ar: (t, a, b) => clamp((t - a) / (b - a), 0, 1),
  uzuv(g, c, w, x, y, a1, l1, a2, l2, uc, ur) {
    const x1 = x + Math.sin(a1) * l1,
      y1 = y + Math.cos(a1) * l1,
      x2 = x1 + Math.sin(a1 + a2) * l2,
      y2 = y1 + Math.cos(a1 + a2) * l2;
    g.lineCap = g.lineJoin = 'round';
    TCZ.ln(g, c, w, x, y, x1, y1, x2, y2);
    if (uc) TCZ.el(g, x2, y2, ur, ur, uc);
    return [x2, y2];
  },
  // karikatür insan: ayak ortası x,y; s boy. sk/kk sol ve sağ kol [omuz, dirsek], dz diz [sol, sağ]
  adam(g, id, x, y, s, o) {
    const q = o || {},
      F = TCZ.Y[id],
      cocuk = F.k ? 1 : 0,
      kafa = s * (cocuk ? 0.27 + F.k * 0.015 : 0.215),
      bac = s * (cocuk ? 0.27 : 0.37),
      gov = s * (cocuk ? 0.32 : 0.34);
    g.save();
    g.translate(x, y);
    TCZ.el(g, 0, 0, s * 0.22, s * 0.03, 'rgba(0,0,0,.25)');
    g.translate(q.kx || 0, -(q.zip || 0));
    if (q.don) {
      g.translate(0, -s * 0.5);
      g.rotate(q.don);
      g.translate(0, s * 0.5);
    }
    const dz = q.dz || [0, 0],
      cok = q.cok || 0,
      ky = -bac * (1 - cok * 0.3),
      pan = q.pan || '#2c3550',
      ust = q.ust || F.ust;
    const kos = q.kos;
    // kuyruk (dinozor kostümü)
    if (kos) {
      g.fillStyle = kos;
      g.beginPath();
      g.moveTo(s * 0.1, ky - s * 0.12);
      g.quadraticCurveTo(s * 0.34, ky + s * 0.02, s * 0.46, ky - s * 0.1 + Math.sin(q.kuy || 0) * s * 0.06);
      g.quadraticCurveTo(s * 0.3, ky + s * 0.16, 0, ky + s * 0.06);
      g.fill();
    }
    for (const i of [0, 1]) {
      const d = i ? 1 : -1,
        e = this.uzuv(g, kos || pan, s * 0.085, d * s * 0.065, ky, d * (0.12 + cok * 0.5) + dz[i] * d * 0.5, bac * 0.5, -d * (0.1 + cok * 0.8) - dz[i] * d * 0.9, bac * 0.5);
      TCZ.el(g, e[0] + d * s * 0.02, e[1], s * 0.06, s * 0.035, q.ayk || '#e9e6df');
    }
    g.rotate(q.eg || 0);
    // gövde
    g.fillStyle = TCZ.gr(g, 0, ky - gov, 0, ky, [kos || ust, kos || ust]);
    TCZ.rr(g, -s * 0.135, ky - gov, s * 0.27, gov + s * 0.045, s * 0.09);
    g.fill();
    if (kos) TCZ.el(g, 0, ky - gov * 0.42, s * 0.085, s * 0.12, 'rgba(255,248,200,.75)');
    else {
      g.fillStyle = 'rgba(255,255,255,.14)';
      TCZ.rr(g, -s * 0.105, ky - gov + s * 0.03, s * 0.05, gov * 0.7, s * 0.02);
      g.fill();
    }
    const oy = ky - gov + s * 0.07,
      kl = s * 0.155,
      so = q.sk || [-0.3, 0.2],
      sa = q.kk || [0.3, -0.2];
    const K = kos || ust;
    const E = [this.uzuv(g, K, s * 0.075, -s * 0.12, oy, so[0], kl, so[1], kl, F.ten, s * 0.042), this.uzuv(g, K, s * 0.075, s * 0.12, oy, sa[0], kl, sa[1], kl, F.ten, s * 0.042)];
    g.save();
    g.translate(0, ky - gov - kafa * 0.36);
    g.rotate(q.kf || 0);
    if (kos) {
      TCZ.el(g, 0, -kafa * 0.08, kafa * 0.62, kafa * 0.66, kos);
      for (let i = -2; i <= 2; i++) TCZ.po(g, '#f2c23c', i * kafa * 0.2 - kafa * 0.09, -kafa * (0.68 - Math.abs(i) * 0.07), i * kafa * 0.22, -kafa * (0.94 - Math.abs(i) * 0.09), i * kafa * 0.2 + kafa * 0.09, -kafa * (0.68 - Math.abs(i) * 0.07));
    }
    TCZ.yuz(g, id, 0, 0, kafa * (kos ? 0.92 : 1), { govdesiz: 1, ag: q.ag || 0, kp: q.kp || 0, mut: q.mut, bx: q.bx || 0 });
    g.restore();
    if (q.el) q.el(E, ky - gov);
    g.restore();
  },
  oda(g, W, H, d, z, zy) {
    g.fillStyle = TCZ.gr(g, 0, 0, 0, H * zy, d);
    g.fillRect(0, 0, W, H * zy + 1);
    g.fillStyle = TCZ.gr(g, 0, H * zy, 0, H, z);
    g.fillRect(0, H * zy, W, H * (1 - zy) + 1);
    g.fillStyle = 'rgba(255,255,255,.35)';
    g.fillRect(0, H * zy - 5, W, 5);
  },
  pist(g, W, H, y, gece) {
    g.fillStyle = TCZ.gr(g, 0, y, 0, H, gece ? ['#1c222c', '#0c0f15'] : ['#5b626b', '#3a3f47']);
    g.fillRect(0, y, W, H - y);
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.fillRect(0, y + 5, W, 3);
  },
  duman(g, x, y, r, a) {
    if (a <= 0) return;
    g.fillStyle = TCZ.rg(g, x, y, r, ['rgba(240,240,245,' + a.toFixed(3) + ')', 'rgba(230,232,240,0)']);
    g.fillRect(x - r, y - r, r * 2, r * 2);
  },
};
// ses yardımcıları: q.n nota, q.h hışırtı; m() midi → frekans
const TKS = {
  m: (n) => 440 * Math.pow(2, (n - 69) / 12),
  kick(q, t, v) {
    q.n('sine', 130, 42, v || 0.5, 0.2, t);
  },
  trampet(q, t, v) {
    q.h('bandpass', 1900, 0.8, v || 0.22, 0.14, t);
    q.n('triangle', 210, 150, (v || 0.22) * 0.7, 0.08, t);
  },
  zil(q, t, v) {
    q.h('highpass', 7800, 0.7, v || 0.08, 0.05, t);
  },
  // desenler 16'lık adım dizgisi: 'x..x'
  dizi(p, ad, f) {
    for (let i = 0; i < p.length; i++) if (p[i] !== '.') f(i * ad, p[i]);
  },
  boing(q, t, f, v) {
    q.n('sine', f || 180, (f || 180) * 3.2, v || 0.25, 0.22, t);
    q.n('sine', (f || 180) * 3, (f || 180) * 1.6, (v || 0.25) * 0.5, 0.18, t + 0.2);
  },
  ciyak(q, t, v) {
    q.h('bandpass', 2300, 7, v || 0.22, 0.28, t, 1500);
  },
  alkis(q, t, d, v) {
    for (let i = 0; i < d * 26; i++) q.h('bandpass', 1100 + Math.random() * 1500, 1.4, (v || 0.1) * (0.4 + Math.random() * 0.6), 0.035, t + Math.random() * d);
  },
};
const TKL = [
  {
    id: 'inis',
    kim: 'pist',
    yazi: 'İniş derlemesi. Üçüncüsü bizi çok yordu. #iniş #pist',
    muz: 'pist09, orijinal ses',
    L: 9.6,
    b: 184200,
    y: [['kemal', 'Üçüncüsünde ben de zıpladım'], ['kc', 'KURBAĞA UÇAK'], ['kule', 'Üç ayrı iniş, tek uçak. Hepsini saydık.'], ['efe', 'Sıçrama sayısı 3, yükseklik giderek azalıyor. Sönümlü salınım.'], ['anne', 'Allah kavuştursun']],
    c(g, W, H, t) {
      const n = Math.min(2, (t / 3.2) | 0),
        u = (t - n * 3.2) / 3.2,
        y0 = H * 0.66;
      TCZ.gok(g, W, y0, [
        ['#2a5fae', '#9fd0ee', '#fdebc8'],
        ['#6a3f7c', '#f08a4b', '#ffd98c'],
        ['#1d3f75', '#7fa6cf', '#dfe9ee'],
      ][n]);
      for (let i = 0; i < 4; i++) TCZ.bulut(g, ((i * 131 + 400 - t * 26) % (W + 160)) - 80, H * (0.14 + i * 0.07), 24 + i * 5, 'rgba(255,255,255,.75)', i + 3);
      TCZ.dag(g, W, y0, y0, H * 0.09, ['#7fa08a', '#7a4a5c', '#6c88a0'][n], 12 + n);
      TKC.pist(g, W, H, y0);
      const kay = (u * 900) % 120;
      g.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = -1; i < 5; i++) g.fillRect(i * 120 - kay, y0 + (H - y0) * 0.44, 62, 9);
      const zemin = y0 + (H - y0) * 0.2;
      let y,
        a = 0,
        d = 0;
      const k = clamp(u / 0.42, 0, 1);
      if (n === 0) {
        y = zemin - (1 - sstep(0, 1, k)) * H * 0.34;
        a = -0.09 * (1 - TKC.ar(u, 0.45, 0.7));
        d = TKC.ar(u, 0.4, 0.44) - TKC.ar(u, 0.5, 0.75);
      } else if (n === 1) {
        const v = u - 0.36;
        y = v < 0 ? zemin + (v / 0.36) * H * 0.34 : zemin - Math.abs(Math.sin(v * 11)) * H * 0.1 * Math.max(0, 1 - v / 0.55);
        a = v < 0 ? -0.05 : Math.sin(v * 22) * 0.1 * Math.max(0, 1 - v / 0.5);
        d = v > 0 && Math.abs(Math.sin(v * 11)) < 0.3 ? 0.8 * (1 - v) : 0;
      } else {
        const v = u - 0.24;
        y = v < 0 ? zemin + (v / 0.24) * H * 0.36 : zemin - Math.abs(Math.sin(v * 13.6)) * H * 0.26 * Math.max(0, 1 - v / 0.72);
        a = v < 0 ? 0.12 : Math.sin(v * 27) * 0.26 * Math.max(0, 1 - v / 0.7);
        d = v > 0 && Math.abs(Math.sin(v * 13.6)) < 0.3 ? 1 : 0;
      }
      if (d > 0) for (let i = 0; i < 4; i++) TKC.duman(g, W * 0.44 - i * 26 * (1 - d * 0.4), zemin + 4, 22 + i * 9, d * 0.5);
      TCZ.el(g, W * 0.5, zemin + 10, 90, 7, 'rgba(0,0,0,' + (0.32 - clamp((zemin - y) / H, 0, 0.26)).toFixed(3) + ')');
      TCZ.ucakYan(g, W * 0.5, y - 22, 210, a, { tk: 1, ks: ['#c8202f', '#1d5aa6', '#d9822b'][n] });
      TKC.y(g, ['1. İNİŞ', '2. İNİŞ', '3. İNİŞ'][n], W / 2, H * 0.13, 30, { kutu: '#fff', c: '#14161c' });
      if (u > 0.52) TKC.y(g, ['98 PUAN\ntereyağı', '61 PUAN\nhafif seksek', '12 PUAN\nbasketbol topu'][n], W / 2, H * 0.3, 34, { k: TKC.zip((u - 0.52) * 4), c: ['#8dffbd', '#ffe08a', '#ff9a8a'][n], r: -0.06 });
    },
    s(q) {
      q.h('lowpass', 420, 0.6, 0.16, 9.4, 0);
      TKS.ciyak(q, 1.36, 0.1);
      TKS.dizi('x.y.z', 0.12, (t, c) => q.n('triangle', TKS.m({ x: 72, y: 76, z: 79 }[c]), 0, 0.16, 0.4, 1.66 + t));
      for (const t of [4.35, 5.27]) TKS.ciyak(q, t, 0.2), TKS.boing(q, t, 150, 0.14);
      q.n('triangle', 392, 370, 0.14, 0.3, 4.9);
      [7.17, 7.91, 8.65].forEach((t, i) => (TKS.boing(q, t, 200 - i * 30, 0.34 - i * 0.08), TKS.ciyak(q, t, 0.2)));
      [58, 57, 56, 53].forEach((n, i) => q.n('sawtooth', TKS.m(n), TKS.m(n) * 0.97, 0.09, i === 3 ? 0.6 : 0.2, 8.1 + i * 0.22));
    },
  },
  {
    id: 'kcdans',
    kim: 'bc',
    yazi: 'küçük kardeşim dino kostümünü 4 gündür çıkarmıyor. ritim benden dans ondan #cihangir',
    muz: 'Büyük Cihangir, "Dino Yürüyüşü"',
    L: 8,
    b: 412000,
    y: [['nazli', 'Kostümü yıkamam lazım, kim ikna edecek'], ['kc', 'BEN MEŞHURUM ARTIK BROKOLİ YEMEM'], ['dede', 'AYNI BEN'], ['kemal', 'Kuyruk ritmi kaçırmıyor, helal'], ['kahve', 'Bütün kafe oynuyor']],
    c(g, W, H, t) {
      const b = t * 2, // 120 vuruş
        v = b % 1,
        zp = Math.abs(Math.sin(b * Math.PI)),
        bolum = ((b / 4) | 0) % 4;
      TKC.oda(g, W, H, ['#3a2f63', '#6a4a8c'], ['#8a5a3a', '#5c3820'], 0.7);
      // ışık huzmeleri
      for (let i = 0; i < 4; i++) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.translate(W * (0.1 + i * 0.27), -10);
        g.rotate(Math.sin(t * 1.6 + i * 1.7) * 0.4);
        g.fillStyle = TCZ.gr(g, 0, 0, 0, H * 0.85, [['rgba(255,90,120,.5)', 'rgba(90,220,255,.45)', 'rgba(255,210,90,.45)', 'rgba(140,255,150,.4)'][(i + bolum) % 4], 'rgba(0,0,0,0)']);
        g.beginPath();
        g.moveTo(-6, 0);
        g.lineTo(6, 0);
        g.lineTo(80, H * 0.85);
        g.lineTo(-80, H * 0.85);
        g.fill();
        g.restore();
      }
      // raf ve posterler
      TCZ.rr(g, 24, H * 0.2, 84, 108, 5);
      g.fillStyle = '#f6efdc';
      g.fill();
      TCZ.ucakYan(g, 66, H * 0.2 + 54, 66, -0.3);
      TCZ.rr(g, W - 104, H * 0.17, 78, 78, 5);
      g.fillStyle = '#223a66';
      g.fill();
      TCZ.roketCiz(g, W - 65, H * 0.17 + 66, 56, 0.2, 0.6);
      TCZ.el(g, W / 2, H * 0.84, 130, 22, 'rgba(230,80,110,.55)');
      TCZ.el(g, W / 2, H * 0.84, 100, 15, 'rgba(255,190,110,.45)');
      const s = Math.sin(b * Math.PI),
        o = { kos: '#46b061', kuy: b * Math.PI, kf: s * 0.12, ag: zp * 0.5, zip: zp * 16, kp: v > 0.85 && bolum === 1 ? 1 : 0 };
      if (bolum === 0) Object.assign(o, { sk: [-1.2 - s * 0.9, -0.9], kk: [1.2 - s * 0.9, 0.9], dz: [Math.max(0, s) * 1.6, Math.max(0, -s) * 1.6] });
      else if (bolum === 1) Object.assign(o, { sk: [-2.7 + s * 0.3, 0.2], kk: [2.7 + s * 0.3, -0.2], eg: s * 0.16, kx: s * 26, cok: zp * 0.5 });
      else if (bolum === 2) Object.assign(o, { sk: [-1.1, -1.9 + s * 0.4], kk: [1.1, 1.9 + s * 0.4], cok: zp, zip: 0, kf: s * 0.2 });
      else Object.assign(o, { don: (b % 4) * (Math.PI / 2), sk: [-1.6, 0], kk: [1.6, 0], zip: 22 + zp * 22 });
      TKC.adam(g, 'kc', W / 2, H * 0.84, H * 0.36, o);
      for (let i = 0; i < 9; i++) {
        const z = (t * 0.6 + i * 0.37) % 1;
        TKC.y(g, i % 2 ? '♪' : '♫', W * (0.12 + ((i * 0.31) % 0.8)), H * (0.8 - z * 0.7), 18 + (i % 3) * 6, { c: ['#ffd36b', '#7fd8e6', '#ff9aa8'][i % 3], r: Math.sin(t * 3 + i) * 0.4 });
      }
      TKC.y(g, ['DİNO YÜRÜ', 'DİNO SALLAN', 'DİNO ÇÖK', 'DİNO DÖN'][bolum], W / 2, H * 0.115, 38, { k: 1 + zp * 0.06, c: '#ffe08a' });
    },
    s(q) {
      TKS.dizi('x...x...x...x...x...x...x...x...x...x...x...x...x...x...x...x...', 0.125, (t) => TKS.kick(q, t, 0.5));
      TKS.dizi('....x.......x.......x.......x..x....x.......x.......x.......x.xx', 0.125, (t) => TKS.trampet(q, t, 0.2));
      TKS.dizi('..x...x...x...x...x...x...x...x...x...x...x...x...x...x...x...x.', 0.125, (t) => TKS.zil(q, t, 0.07));
      const B = [36, 36, 39, 41, 36, 36, 34, 31];
      for (let i = 0; i < 16; i++) q.n('sawtooth', TKS.m(B[i >> 1] + (i % 2 ? 12 : 0)), 0, 0.13, 0.2, i * 0.5 + 0.25);
      const M = '6.68.6.3.6.68b8.6.68.6.3.1.13.31'.split('');
      M.forEach((c, i) => c !== '.' && q.n('square', TKS.m(60 + parseInt(c, 16)), 0, 0.05, 0.16, i * 0.25));
    },
  },
  {
    id: 'kagit',
    kim: 'efe',
    yazi: 'Kağıt uçak testi: A, B ve C modeli. Sonuç bilimseldir. #deney',
    muz: 'sahin.laboratuvari, orijinal ses',
    L: 10.5,
    b: 98700,
    y: [['bc', 'C modeli mutfaktan çıkıp bi daha görülmedi'], ['dede', 'GÖZLÜĞÜME KONDU'], ['planor', 'C modelinin süzülüşü bizde yok.'], ['defne', 'Kağıtlar benim resimlerimdi ŞAHİN'], ['motor', 'Motorsuz ama saygı duyduk']],
    c(g, W, H, t) {
      const n = Math.min(2, (t / 3.5) | 0),
        u = (t - n * 3.5) / 3.5;
      TKC.oda(g, W, H, ['#cfe3e6', '#e9f0ea'], ['#c79b6a', '#96683c'], 0.74);
      // pencere ve tablo
      TCZ.rr(g, W - 128, H * 0.14, 100, 130, 6);
      g.fillStyle = '#fff';
      g.fill();
      g.fillStyle = TCZ.gr(g, 0, H * 0.14, 0, H * 0.14 + 130, ['#6fb4e6', '#dff1f8']);
      g.fillRect(W - 121, H * 0.14 + 7, 86, 116);
      TCZ.bulut(g, W - 78, H * 0.14 + 58, 16, '#fff', 2);
      g.fillStyle = '#fff';
      g.fillRect(W - 80, H * 0.14, 5, 130);
      TCZ.rr(g, 22, H * 0.15, 104, 132, 6);
      g.fillStyle = '#26483f';
      g.fill();
      g.font = '700 15px "Sofia Sans",sans-serif';
      g.textAlign = 'left';
      g.fillStyle = '#eaf5ee';
      ['MODEL', 'A', 'B', 'C'].forEach((s, i) => g.fillText(s, 34, H * 0.15 + 28 + i * 27));
      const R = ['0,4 m', 'burun', '61 m'];
      R.forEach((s, i) => {
        if (n > i || (n === i && u > 0.74)) g.fillText(s, 66, H * 0.15 + 55 + i * 27);
      });
      const at = TKC.ar(u, 0.1, 0.24),
        yy = H * 0.88;
      TKC.adam(g, 'efe', 74, yy, H * 0.3, {
        kk: [lerp(2.6, 1.3, at), lerp(0.9, 0.05, at)],
        sk: [-0.4, 0.5],
        ag: u > 0.75 ? Math.abs(Math.sin(t * 9)) * 0.6 : 0,
        mut: n === 2 || u < 0.6 ? 0.9 : 0,
        bx: 1,
      });
      TKC.adam(g, 'dede', W - 58, yy, H * 0.36, { sk: [-0.5, 1.5], kk: [0.5, -1.5], mut: 0.6, ag: n === 1 && u > 0.62 ? 0.7 : 0, bx: -1, kp: n === 1 && u > 0.6 && u < 0.7 ? 1 : 0 });
      // uçuş yolu
      let x, y, a;
      const v = TKC.ar(u, 0.2, 0.66),
        ex = 118,
        ey = yy - H * 0.2;
      if (n === 0) {
        x = ex + v * 46;
        y = ey - Math.sin(v * 2.2) * 24 + v * v * (H * 0.19);
        a = -0.4 + v * 2;
      } else if (n === 1) {
        x = lerp(ex, W - 74, v);
        y = ey - Math.sin(v * Math.PI) * 60 - v * H * 0.075;
        a = -0.5 + v * 0.9;
      } else {
        const w = TKC.ar(u, 0.2, 0.95),
          c = Math.min(1, w * 2.1);
        if (w < 0.48) {
          x = ex + 80 + Math.sin(c * TAU) * 78 - 80 * (1 - c);
          y = ey - 70 + Math.cos(c * TAU) * 70 - 40 * c;
          a = -c * TAU;
        } else {
          const z = (w - 0.48) / 0.52;
          x = ex + 80 + z * (W - ex);
          y = ey - 40 - z * H * 0.32;
          a = -0.6;
        }
      }
      g.save();
      g.translate(x, y);
      g.rotate(a);
      TCZ.po(g, '#fff', 26, 0, -20, -13, -11, 0);
      TCZ.po(g, '#cdd6e2', 26, 0, -11, 0, -16, 11);
      TCZ.ln(g, 'rgba(60,80,110,.5)', 1, 26, 0, -11, 0);
      g.restore();
      TKC.y(g, 'MODEL ' + 'ABC'[n], W / 2, H * 0.085, 30, { kutu: '#174a5c' });
      if (u > 0.7) TKC.y(g, ['Yerçekimi kazandı', 'Dede kazandı', 'Mutfağa kalkış izni\nverilmişti'][n], W / 2, H * 0.47, 27, { k: TKC.zip((u - 0.7) * 5) });
    },
    s(q) {
      for (let i = 0; i < 3; i++) {
        const o = i * 3.5;
        q.h('bandpass', 900, 1, 0.2, 0.3, o + 0.6, 2600);
        for (let k = 0; k < 4; k++) q.n('triangle', TKS.m([64, 67, 71, 67][k]), 0, 0.07, 0.2, o + k * 0.18);
      }
      [67, 63, 60, 55].forEach((n, i) => q.n('triangle', TKS.m(n), 0, 0.14, 0.24, 2.3 + i * 0.16));
      TKS.boing(q, 5.8, 320, 0.24);
      q.h('bandpass', 700, 1, 0.16, 1.1, 7.8, 3200);
      [60, 64, 67, 72, 76].forEach((n, i) => q.n('triangle', TKS.m(n), 0, 0.14, i === 4 ? 0.8 : 0.18, 9.45 + i * 0.1));
    },
  },
  {
    id: 'cayt',
    kim: 'kahve',
    yazi: 'Türbülansta çay testi. Son saniyeyi izleyin. #çay #türbülans',
    muz: 'bulutustu.kahve, "İnce Belli"',
    L: 8,
    b: 263000,
    y: [['anne', 'Dökülmediyse nazar değmesin'], ['efe', 'Çayın yüzeyi yere değil ivmeye bakar.'], ['kemal', 'O bardak benim hayatım'], ['gok', 'Hostes hanım bana da bir tane']],
    c(g, W, H, t) {
      const siddet = t < 1.6 ? 0.15 : t < 5.8 ? 1 : 0.15 + 0.85 * (1 - TKC.ar(t, 5.8, 6.4)),
        s = Math.sin(t * 13) * 5 * siddet + Math.sin(t * 29) * 2.5 * siddet,
        e = (Math.sin(t * 4.2) * 0.34 + Math.sin(t * 9.1) * 0.12) * siddet;
      g.fillStyle = TCZ.gr(g, 0, 0, W, H, ['#e8e2d6', '#cfc7b8', '#b3a892']);
      g.fillRect(0, 0, W, H);
      g.save();
      g.translate(s * 0.7, s);
      // pencere
      TCZ.rr(g, W * 0.22, H * 0.1, W * 0.56, H * 0.33, 78);
      g.fillStyle = '#f7f3ea';
      g.fill();
      g.save();
      TCZ.rr(g, W * 0.27, H * 0.125, W * 0.46, H * 0.28, 64);
      g.clip();
      g.save();
      g.translate(W / 2, H * 0.27);
      g.rotate(-e * 0.8);
      g.fillStyle = TCZ.gr(g, 0, -120, 0, 120, siddet > 0.5 ? ['#33405a', '#6d7c96', '#8d99ab'] : ['#3f7fc0', '#9fd0ee', '#eef6f8']);
      g.fillRect(-220, -200, 440, 400);
      for (let i = 0; i < 4; i++) TCZ.bulut(g, ((i * 120 - t * 150 + 2000) % 460) - 230, 30 + (i % 2) * 34, 30, siddet > 0.5 ? 'rgba(210,216,228,.75)' : '#fff', i + 6);
      g.restore();
      if (siddet > 0.9 && t % 1.7 < 0.09) {
        g.fillStyle = 'rgba(255,255,255,.7)';
        g.fillRect(0, 0, W, H);
      }
      g.restore();
      g.restore();
      // masa ve bardak
      g.save();
      g.translate(-s * 0.5, s * 1.2);
      g.rotate(Math.sin(t * 17) * 0.012 * siddet);
      TCZ.rr(g, -10, H * 0.78, W + 20, H * 0.05, 10);
      g.fillStyle = TCZ.gr(g, 0, H * 0.78, 0, H * 0.83, ['#fbf8f1', '#b8ad97']);
      g.fill();
      const zy = Math.abs(Math.sin(t * 13)) * 8 * siddet;
      TCZ.cay(g, W / 2 + Math.sin(t * 6) * 10 * siddet, H * 0.66 - zy, H * 0.22, -e);
      TCZ.simit(g, W * 0.84, H * 0.755 - zy * 0.5, 30);
      for (let i = 0; i < 6 * siddet; i++) {
        const z = (t * 1.9 + i * 0.29) % 1;
        if (siddet > 0.6) TCZ.el(g, W / 2 + Math.sin(i * 7) * 60 * z, H * 0.55 - Math.sin(z * Math.PI) * 60, 3.4, 4.6, '#a8431a');
      }
      g.restore();
      for (let i = 0; i < 3; i++) {
        const z = (t * 0.4 + i / 3) % 1;
        TKC.duman(g, W / 2 + Math.sin(t * 2 + i * 2) * 12, H * 0.53 - z * 80, 20 + z * 14, 0.22 * (1 - z));
      }
      const M = [
        [0.2, 1.5, 'Kaptan: "Hafif bir sarsıntı"'],
        [1.7, 5.6, 'HAFİF BİR SARSINTI:'],
        [6.4, 8, 'Tek damla dökülmedi.\nBiz terledik.'],
      ].find((x) => t >= x[0] && t < x[1]);
      if (M) TKC.y(g, M[2], W / 2, H * 0.485, 25, { k: TKC.zip((t - M[0]) * 4) });
    },
    s(q) {
      q.h('lowpass', 260, 0.6, 0.26, 7.8, 0);
      q.h('lowpass', 700, 0.8, 0.3, 4.4, 1.5);
      for (let t = 1.6; t < 5.8; t += rnd(0.08, 0.17)) q.n('sine', rnd(2500, 3300), 0, 0.045, 0.12, t);
      q.n('sine', 1318, 0, 0.12, 0.6, 1.25);
      q.n('sine', 1046, 0, 0.1, 0.8, 1.5);
      q.n('sine', 2637, 0, 0.12, 1.2, 6.5);
      [60, 64, 67].forEach((n) => q.n('triangle', TKS.m(n), 0, 0.07, 1.2, 6.5));
    },
  },
  {
    id: 'motor',
    kim: 'motor',
    yazi: 'Soğuk çalıştırma. Kulaklığı takın, komşuya haber verin. #jetmotoru',
    muz: 'motor.sesi, soğuk çalıştırma',
    L: 9,
    b: 331500,
    y: [['kemal', 'Ninni gibi'], ['bc', 'bunu zil sesi yaptım annem kızdı'], ['kc', 'YAPRAKLARI SAYDIM 24'], ['kanat', 'O ilk ateşleme sesi yok mu…']],
    c(g, W, H, t) {
      const n = t < 0.8 ? 0 : t < 6.5 ? sstep(0, 1, (t - 0.8) / 5.7) * 0.92 + 0.08 * TKC.ar(t, 0.8, 1.4) : 1,
        // dönme açısı: hızın yaklaşık integrali
        a = Math.pow(Math.max(0, t - 0.8), 2.2) * 1.4,
        ti = Math.sin(t * 60) * n * 1.4;
      TCZ.gok(g, W, H, ['#1a2030', '#38435a', '#8a7a66']);
      g.fillStyle = '#23272f';
      g.fillRect(0, H * 0.84, W, H * 0.16);
      g.save();
      g.translate(W / 2 + ti, H * 0.46);
      const R = W * 0.46;
      TCZ.po(g, '#8f98a8', -34, -R * 0.94, 34, -R * 0.94, 60, -H * 0.5, -60, -H * 0.5);
      TCZ.el(g, 0, 0, R * 1.08, R * 1.08, '#59616f');
      g.lineWidth = 20;
      g.strokeStyle = TCZ.gr(g, -R, -R, R, R, ['#ffffff', '#9aa4b4', '#e9edf3', '#6a7382']);
      g.beginPath();
      g.arc(0, 0, R, 0, TAU);
      g.stroke();
      TCZ.el(g, 0, 0, R * 0.94, R * 0.94, '#12151c');
      if (t > 2.6) TCZ.parla(g, 0, 0, R, 'rgba(255,130,50,.8)', 0.2 + 0.35 * TKC.ar(t, 2.6, 3) * (1 - TKC.ar(t, 3, 4.2)));
      const bl = TKC.ar(n, 0.25, 0.75);
      for (let i = 0; i < 24; i++) {
        g.save();
        g.rotate(a + (i / 24) * TAU);
        g.globalAlpha = 1 - bl * 0.72;
        g.fillStyle = TCZ.gr(g, -12, 0, 16, 0, ['#4d5565', '#c6cedb', '#5a6272']);
        g.beginPath();
        g.moveTo(-7, -R * 0.24);
        g.quadraticCurveTo(-20, -R * 0.6, -6, -R * 0.93);
        g.lineTo(15, -R * 0.92);
        g.quadraticCurveTo(4, -R * 0.6, 7, -R * 0.24);
        g.fill();
        g.restore();
      }
      if (bl > 0) {
        g.globalAlpha = bl * 0.5;
        for (let i = 0; i < 5; i++) {
          g.strokeStyle = i % 2 ? '#aeb7c6' : '#7a8393';
          g.lineWidth = R * 0.13;
          g.beginPath();
          g.arc(0, 0, R * (0.3 + i * 0.135), a * 0.3 + i, a * 0.3 + i + 5.2);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
      TCZ.el(g, 0, 0, R * 0.26, R * 0.26, '#333a47');
      g.save();
      g.rotate(a);
      g.strokeStyle = '#f5f0e6';
      g.lineWidth = 7;
      g.beginPath();
      for (let i = 0; i < 26; i++) g.lineTo(Math.cos(i * 0.32) * i * R * 0.0085, Math.sin(i * 0.32) * i * R * 0.0085);
      g.stroke();
      g.restore();
      g.restore();
      // gösterge
      TCZ.rr(g, W * 0.12, H * 0.72, W * 0.76, 58, 12);
      g.fillStyle = 'rgba(8,10,16,.82)';
      g.fill();
      g.fillStyle = '#2b3240';
      TCZ.rr(g, W * 0.16, H * 0.72 + 38, W * 0.68, 8, 4);
      g.fill();
      g.fillStyle = TCZ.gr(g, W * 0.16, 0, W * 0.84, 0, ['#58d39a', '#ffd36b', '#ff7a4a']);
      TCZ.rr(g, W * 0.16, H * 0.72 + 38, Math.max(8, W * 0.68 * n), 8, 4);
      g.fill();
      g.font = '800 19px "Sofia Sans",sans-serif';
      g.fillStyle = '#fff';
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      g.fillText(t < 0.8 ? 'Marş' : t < 2.6 ? 'Hava geliyor' : t < 3.2 ? 'ATEŞLEME' : t < 6.5 ? 'Hızlanıyor' : 'Rölanti tamam', W * 0.16, H * 0.72 + 20);
      g.textAlign = 'right';
      g.fillText('N1 %' + (n * 24).toFixed(1).replace('.', ','), W * 0.84, H * 0.72 + 20);
    },
    s(q) {
      q.h('bandpass', 1500, 3, 0.08, 0.1, 0.1);
      q.n('sine', 90, 640, 0.13, 6, 0.8);
      q.n('sawtooth', 45, 300, 0.05, 6, 0.8);
      q.h('bandpass', 300, 0.8, 0.3, 6, 0.8, 1500);
      q.h('lowpass', 260, 0.7, 0.5, 0.9, 2.6);
      q.n('sine', 70, 34, 0.4, 0.6, 2.6);
      q.n('sine', 640, 640, 0.13, 2.3, 6.7);
      q.n('sawtooth', 300, 300, 0.05, 2.3, 6.7);
      q.h('bandpass', 1500, 0.8, 0.3, 2.3, 6.7);
    },
  },
  {
    id: 'roket',
    kim: 'gok',
    yazi: 'Geri sayımı sesli yapan var mı? Hepimiz yaptık. #roket',
    muz: 'gokyuzu.gunlugu, "Üç İki Bir"',
    L: 9,
    b: 720400,
    y: [['efe', 'Saniyede 11,2 km. Kaçış hızı. Ben kaçmam.'], ['kc', 'BABAM DA GİTSİN Mİ'], ['nazli', 'Gitmesin, sofra 19.00'], ['pist', 'Camlarımız sizden bahsediyor.']],
    c(g, W, H, t) {
      const k = Math.max(0, t - 3.2),
        h = k < 0 ? 0 : Math.pow(k, 2.3) * 0.022,
        kam = Math.min(h, 0.35) * H * 0.4,
        sars = t > 2.6 && t < 6 ? Math.sin(t * 70) * 3 : 0;
      TCZ.gok(g, W, H, ['#060818', '#1d2350', '#7a3f6a', '#f08a4b']);
      TCZ.yildiz(g, W, H * 0.6, 70, 9);
      g.save();
      g.translate(sars, kam + sars * 0.6);
      TCZ.dag(g, W, H * 1.2, H * 0.82, H * 0.08, '#2a2142', 21);
      g.fillStyle = '#120f20';
      g.fillRect(-10, H * 0.82, W + 20, H);
      // kule
      if (t > 2.8) TCZ.parla(g, W / 2, H * 0.82, 220, 'rgba(255,150,60,.9)', clamp(1.4 - k * 0.22, 0.12, 1));
      g.strokeStyle = '#6a5a7c';
      g.lineWidth = 3;
      for (let i = 0; i < 8; i++) TCZ.ln(g, '#5b4d70', 2.5, W * 0.29, H * 0.82 - i * 24, W * 0.36, H * 0.82 - (i + 1) * 24, W * 0.29, H * 0.82 - (i + 1) * 24, W * 0.36, H * 0.82 - i * 24);
      TCZ.ln(g, '#7c6c92', 4, W * 0.29, H * 0.83, W * 0.29, H * 0.82 - 196);
      TCZ.ln(g, '#7c6c92', 4, W * 0.36, H * 0.83, W * 0.36, H * 0.82 - 196);
      const ry = H * 0.82 - h * H * 1.3;
      if (t > 2.6)
        for (let i = 0; i < 18; i++) {
          const z = (t * 0.55 + i * 0.137) % 1,
            d = i % 2 ? 1 : -1;
          TKC.duman(g, W / 2 + d * z * (70 + (i % 5) * 26), H * 0.83 - z * 22, 26 + z * 52, 0.5 * (1 - z) * TKC.ar(t, 2.6, 3.2) * (1 - TKC.ar(t, 7, 9) * 0.5));
        }
      if (k > 0.3) for (let i = 0; i < 12; i++) TKC.duman(g, W / 2 + Math.sin(i * 5 + t) * 7, Math.min(H * 0.84, ry + 60 + i * 34), 20 + i * 3, 0.34 * (1 - i / 14));
      TCZ.roketCiz(g, W / 2, ry, H * 0.27, Math.sin(t * 2) * 0.012 * Math.min(1, k), t > 2.6 ? 0.55 + Math.sin(t * 40) * 0.12 + Math.min(0.5, k * 0.2) : 0);
      g.restore();
      if (t < 3) {
        const n = 3 - (t | 0);
        TKC.y(g, String(n), W / 2, H * 0.28, 120, { k: 1.35 - (t % 1) * 0.5, c: '#ffe08a' });
      } else if (t < 4.4) TKC.y(g, 'KALKTI!', W / 2, H * 0.17, 54, { k: TKC.zip((t - 3) * 3), r: -0.05 });
      else if (t > 6.4) TKC.y(g, 'Boynumuz tutuldu, değdi.', W / 2, H * 0.17, 25, { k: TKC.zip((t - 6.4) * 4) });
    },
    s(q) {
      [0, 1, 2].forEach((t) => q.n('sine', 880, 0, 0.18, 0.16, t));
      q.n('sine', 1760, 0, 0.18, 0.5, 3);
      q.h('lowpass', 320, 0.6, 0.7, 6, 2.6);
      q.h('bandpass', 900, 0.6, 0.3, 5, 3, 260);
      for (let t = 3; t < 7; t += 0.09) q.h('lowpass', 500, 1, 0.2 * (1 - (t - 3) / 5), 0.05, t);
      [57, 60, 64, 69].forEach((n, i) => q.n('triangle', TKS.m(n), 0, 0.09, 2.2, 5.6 + i * 0.25));
    },
  },
  {
    id: 'dort',
    kim: 'nazli',
    yazi: 'Akşam yemeğine bir Cihangir çağırdım. #dörtcihangir #annelik',
    muz: 'nazlinin.mutfagi, orijinal ses',
    L: 9,
    b: 1240000,
    y: [['dede', 'BEN DE GELDİM KIZIM, BENİM ADIM DA CİHANGİR'], ['anne', 'İsmi ben önerdim, pişman değilim'], ['bc', 'ben çağrılan cihangirim'], ['oc', 'ben aç olan cihangirim'], ['efe', 'Matematiksel olarak hepimiz doğru geldik.'], ['kahve', 'Beşinci Cihangir finali güzeldi']],
    c(g, W, H, t) {
      TKC.oda(g, W, H, ['#e9d6b4', '#d9b98a'], ['#8d5b34', '#6a3f20'], 0.72);
      // dört kapı
      const K = ['bc', 'oc', 'efe', 'kc'],
        T0 = [2, 2.7, 3.4, 4.1];
      for (let i = 0; i < 4; i++) {
        const x = 12 + i * 86,
          y = H * 0.23,
          w = 78,
          h = H * 0.49,
          a = TKC.zip(clamp((t - T0[i]) * 3, 0, 1));
        g.fillStyle = '#4a2c17';
        g.fillRect(x, y, w, h);
        g.fillStyle = TCZ.gr(g, x, 0, x + w, 0, ['#2a1a10', '#5b3a22']);
        g.fillRect(x + 5, y + 6, w - 10, h - 6);
        g.save();
        g.beginPath();
        g.rect(x + 5, y + 6, w - 10, h - 6);
        g.clip();
        if (a > 0) TKC.adam(g, K[i], x + w / 2 + (1 - a) * 80, y + h - 2 - (t > 5.6 ? 0 : Math.abs(Math.sin(t * 8 + i)) * 4), H * [0.42, 0.33, 0.31, 0.25][i], { kos: i === 3 ? '#46b061' : 0, ag: t < T0[i] + 0.8 ? 0.8 : 0, bx: t > 5.6 ? Math.sin(t * 3) : 0, sk: [-0.3, 0.3], kk: [t < T0[i] + 0.9 ? 2.6 + Math.sin(t * 16) * 0.3 : 0.3, -0.2] });
        g.restore();
        // kapı kanadı
        g.fillStyle = '#a56f3d';
        g.fillRect(x + 5, y + 6, (w - 10) * (1 - clamp(a, 0, 1) * 0.88), h - 6);
        TCZ.el(g, x + 5 + (w - 10) * (1 - clamp(a, 0, 1) * 0.88) - 7, y + h * 0.55, 3.4, 3.4, '#f2d58a');
      }
      TKC.adam(g, 'nazli', W * 0.3, H * 0.94, H * 0.42, { kk: [t < 1.8 ? 2.4 : 0.5, t < 1.8 ? 0.7 : -1.6], sk: [-0.5, 1.6], ag: t > 0.5 && t < 1.7 ? Math.abs(Math.sin(t * 9)) : 0, mut: t > 5.4 && t < 7 ? -0.2 : 0.7, kp: t > 5.6 && t < 6.1 ? 1 : 0, bx: 1 });
      const d = TKC.zip(clamp((t - 6.6) * 2.4, 0, 1));
      if (d > 0) TKC.adam(g, 'dede', W * 0.76 + (1 - d) * 200, H * 0.95, H * 0.42, { ag: t < 8 ? Math.abs(Math.sin(t * 10)) * 0.9 : 0, sk: [-0.4, 0.4], kk: [2.5, 0.4] });
      if (t > 0.4 && t < 1.9) TKC.y(g, 'CİHANGİR!\nYEMEK!', W * 0.6, H * 0.13, 38, { k: TKC.zip((t - 0.4) * 3), c: '#ffd36b' });
      else if (t > 1.9 && t < 5) TKC.y(g, ['Efendim?', 'Efendim?', 'Efendim?', 'EFENDİM!'][Math.min(3, ((t - 2) / 0.7) | 0)], W * (0.18 + Math.min(3, Math.max(0, ((t - 2) / 0.7) | 0)) * 0.21), H * 0.17, 22, { kutu: '#fff', c: '#222' });
      else if (t > 5.2 && t < 6.6) TKC.y(g, 'Birinizi çağırmıştım…', W / 2, H * 0.14, 27, { k: TKC.zip((t - 5.2) * 4) });
      else if (t > 6.8) TKC.y(g, 'BENİM DE ADIM\nCİHANGİR!', W * 0.55, H * 0.13, 34, { k: TKC.zip((t - 6.8) * 3), c: '#ffd36b' });
    },
    s(q) {
      q.v('nazli', 1.2, 0.5);
      [0, 1, 2, 3].forEach((i) => {
        q.h('bandpass', 420, 2, 0.24, 0.09, 1.96 + i * 0.7);
        q.v(['bc', 'oc', 'efe', 'kc'][i], 0.5, 2.06 + i * 0.7);
      });
      q.n('triangle', 392, 370, 0.1, 0.3, 5.3);
      q.n('triangle', 311, 262, 0.1, 0.7, 5.65);
      q.v('dede', 1.4, 6.9);
      TKS.dizi('x..x..x.', 0.12, (t, c) => q.n('triangle', TKS.m(72 + t * 8), 0, 0.08, 0.14, 8.2 + t * 0.8));
    },
  },
  {
    id: 'bavul',
    kim: 'kemal',
    yazi: 'Annem "iki günlüğüne gidiyorsun" dedi, bavulu o hazırladı. #bavul',
    muz: 'kemal.13numara, "Fermuar Direnişi"',
    L: 9,
    b: 156800,
    y: [['anne', 'Kazak üşütme diye oğlum'], ['nazli', 'Bizim evde bunun altı kişilik versiyonu var'], ['kule', 'Fazla bagaj ücreti: bir tepsi börek'], ['oc', 'börek en altta kalmış yazık']],
    c(g, W, H, t) {
      TKC.oda(g, W, H, ['#7c93a8', '#a9bccb'], ['#b98a5c', '#85592f'], 0.66);
      const E = [
        [0.3, '#d9822b', 'kazak'],
        [0.8, '#a32638', 'kazak'],
        [1.3, '#f2c23c', 'kavanoz'],
        [1.8, '#4d5b76', 'kazak'],
        [2.3, '#e39a4c', 'börek'],
        [2.8, '#58a36a', 'kavanoz'],
        [3.3, '#e07ba0', 'yorgan'],
      ];
      const kap = TKC.ar(t, 4, 4.5),
        titre = t > 4.5 && t < 6.9 ? Math.sin(t * 50) * 2.5 * TKC.ar(t, 4.5, 6.9) : 0,
        pat = t - 6.9,
        bx = W / 2 + titre,
        by = H * 0.78;
      // bavul alt
      TCZ.rr(g, bx - 110, by - 62, 220, 74, 14);
      g.fillStyle = TCZ.gr(g, 0, by - 62, 0, by + 12, ['#b84a2c', '#7d2c18']);
      g.fill();
      E.forEach(([z, c, n], i) => {
        let p = clamp((t - z) * 2.4, 0, 1),
          x = bx - 74 + (i % 4) * 48,
          y = lerp(-40, by - 60 - ((i / 4) | 0) * 26, p * p),
          r = (1 - p) * 2 + Math.sin(i * 3) * 0.2;
        if (kap >= 1 && pat < 0) return;
        if (pat > 0) {
          const a = -Math.PI * (0.16 + (i / 6) * 0.68),
            v = 430 + (i % 3) * 90;
          x = W / 2 + Math.cos(a) * v * pat * 0.62;
          y = by - 60 + Math.sin(a) * v * pat + 420 * pat * pat;
          r = pat * (4 + i);
        } else y += kap * 26;
        g.save();
        g.translate(x, y);
        g.rotate(r);
        if (n === 'kavanoz') {
          TCZ.rr(g, -14, -20, 28, 38, 6);
          g.fillStyle = c;
          g.fill();
          g.fillStyle = '#c8202f';
          g.fillRect(-15, -27, 30, 9);
        } else if (n === 'börek') {
          TCZ.el(g, 0, 0, 34, 15, '#8d939c');
          TCZ.el(g, 0, -4, 30, 12, c);
          TCZ.ln(g, '#a86526', 2, -20, -8, 20, 0, 0, -14, 2, 7);
        } else {
          TCZ.rr(g, -30, -13, 60, 26, 9);
          g.fillStyle = c;
          g.fill();
          for (let j = -2; j < 3; j++) TCZ.ln(g, 'rgba(255,255,255,.35)', 2.4, j * 10 - 4, -8, j * 10 + 4, 8);
        }
        g.restore();
      });
      // kapak
      g.save();
      g.translate(bx - 110, by - 62);
      const ka = pat > 0 ? lerp(-0.1, -2.1, Math.min(1, pat * 5)) : lerp(-1.9, -0.1 + Math.abs(titre) * 0.012, kap);
      g.rotate(ka);
      TCZ.rr(g, 0, -34, 220, 36, 12);
      g.fillStyle = '#c95734';
      g.fill();
      TCZ.ln(g, '#f2d58a', 4, 12, -4, 208, -4);
      g.restore();
      const zi = t > 4.5 && t < 6.9;
      TKC.adam(g, 'kemal', zi ? W / 2 + titre : W * 0.2, zi ? by - 70 : H * 0.93, H * 0.36, zi ? { cok: 1, sk: [-0.9, 1.2], kk: [0.9, -1.2], zip: Math.abs(Math.sin(t * 9)) * 12, ag: 0.4, mut: 0.1 } : { ag: pat > 0 ? 0.9 : 0, mut: pat > 0 ? 0.2 : 0.7, kk: [t < 3.8 ? 1.6 + Math.sin(t * 12) * 0.5 : 1, 0.4], bx: 1 });
      if (t < 3.8) TKC.y(g, 'İki gün için\n' + Math.min(7, Math.max(1, E.filter((x) => t > x[0]).length)) + '. parça', W / 2, H * 0.13, 30);
      else if (zi) TKC.y(g, 'Kapanır, kapanır…', W / 2, H * 0.13, 30);
      else if (pat > 0) TKC.y(g, 'KAPANMADI', W / 2, H * 0.13, 50, { k: TKC.zip(pat * 3), c: '#ff9a8a', r: -0.07 });
    },
    s(q) {
      for (let i = 0; i < 7; i++) {
        q.h('lowpass', 520, 1, 0.3, 0.12, 0.7 + i * 0.5);
        q.n('triangle', TKS.m(55 + i * 2), 0, 0.1, 0.14, 0.7 + i * 0.5);
      }
      for (let t = 4.5; t < 6.85; t += 0.055) q.h('bandpass', 1500 + (t - 4.5) * 900, 5, 0.1, 0.03, t);
      q.n('sawtooth', 120, 420, 0.05, 2.3, 4.5);
      q.h('lowpass', 1500, 0.7, 0.55, 0.35, 6.9);
      TKS.boing(q, 6.95, 240, 0.3);
      for (let i = 0; i < 6; i++) q.h('lowpass', 400, 1, 0.24, 0.09, 7.6 + i * 0.13);
    },
  },
  {
    id: 'marti',
    kim: 'dunya',
    yazi: 'Bu martı benden iyi uçuyor, benden iyi besleniyor. #martı #simit',
    muz: 'pencere.kenari, "Vapur Rüzgârı"',
    L: 8,
    b: 508300,
    y: [['oc', 'martıyı anlıyorum'], ['kule', 'İniş izni istemedi, not ettik.'], ['kc', 'MARTI PİLOT MU'], ['planor', 'Kanat açısına bakın, ders gibi']],
    c(g, W, H, t) {
      TCZ.gok(g, W, H * 0.6, ['#3f86c8', '#a9d8ef', '#fdf0d2']);
      TCZ.sehir(g, W, H * 0.56, 70, 'rgba(70,90,130,.55)');
      g.fillStyle = TCZ.gr(g, 0, H * 0.56, 0, H, ['#2f7fa6', '#0f4a6c']);
      g.fillRect(0, H * 0.56, W, H);
      for (let i = 0; i < 16; i++) {
        const y = H * 0.58 + i * i * 1.7;
        TCZ.ln(g, 'rgba(255,255,255,.3)', 1 + i * 0.14, ((i * 97 - t * (20 + i * 6)) % (W + 100)) + (i % 2 ? 0 : 40), y, ((i * 97 - t * (20 + i * 6)) % (W + 100)) + 50 + i * 4, y);
      }
      // korkuluk
      g.fillStyle = '#f5f0e6';
      g.fillRect(0, H * 0.8, W, 10);
      for (let i = 0; i < 6; i++) g.fillRect(i * 74 + 6, H * 0.8, 7, H * 0.2);
      const cal = t > 3.6,
        u = TKC.ar(t, 1, 3.6),
        v = TKC.ar(t, 3.6, 5.6);
      const ex = W * 0.42,
        ey = H * 0.55;
      TKC.adam(g, 'kemal', W * 0.2, H * 1.02, H * 0.52, { kk: [1.9, 0.35], sk: [-0.3, 0.3], ag: t > 3.8 && t < 5.4 ? 1 : 0, mut: t > 3.8 ? -0.1 : 0.9, bx: 1, kf: t > 3.8 ? -0.12 : 0 });
      const mx = cal ? lerp(ex + 16, W + 90, v * v) : lerp(W + 60, ex + 16, sstep(0, 1, u)),
        my = cal ? ey - 20 - v * H * 0.34 : lerp(H * 0.12, ey - 16, u * u);
      const el = [W * 0.2 + H * 0.12, H * 0.555];
      if (!cal) TCZ.simit(g, el[0] + 14, el[1] - 6, 24);
      // martı
      g.save();
      g.translate(mx, my);
      g.scale(cal ? 1 : -1, 1);
      g.rotate(cal ? -0.3 : 0.25 * u);
      const kn = Math.sin(t * (cal ? 15 : 7)) * 26;
      TCZ.po(g, '#dfe5ec', -8, -4, -26, -44 - kn, 14, -6);
      TCZ.el(g, 0, 0, 34, 14, '#fff');
      TCZ.po(g, '#fff', -30, -4, -54, -8, -50, 6, -28, 6);
      TCZ.el(g, 30, -9, 13, 12, '#fff');
      TCZ.po(g, '#f2a52c', 41, -10, 58, -4, 41, -2);
      TCZ.el(g, 34, -12, 2.4, 2.4, '#1a1c22');
      TCZ.po(g, '#c5ceda', -10, -2, -34, -40 - kn * 1.1, -46, -34 - kn, 12, 2);
      if (cal) TCZ.simit(g, 58, 12, 24);
      g.restore();
      for (let i = 0; i < 3; i++) TCZ.marti(g, ((i * 130 + t * 40) % (W + 60)) - 30, H * (0.12 + i * 0.05), 26, Math.sin(t * 6 + i), '#fff');
      if (t < 1.4) TKC.y(g, 'Boğaz havası, huzur…', W / 2, H * 0.27, 27);
      else if (cal && t < 5.6) TKC.y(g, 'SİMİDİM!', W * 0.42, H * 0.3, 48, { k: TKC.zip((t - 3.6) * 3), r: -0.08, c: '#ffd36b' });
      else if (t > 5.8) TKC.y(g, 'Uçuş süresi: 2,6 saniye\nİkram: 1 simit', W / 2, H * 0.27, 25, { k: TKC.zip((t - 5.8) * 4) });
    },
    s(q) {
      q.h('lowpass', 500, 0.5, 0.16, 7.8, 0);
      const c = (t) => [0, 0.22, 0.42].forEach((d, i) => q.n('sawtooth', 1250 - i * 60, 820, 0.05, 0.17, t + d));
      [0.4, 2.2, 4, 6.4].forEach(c);
      q.h('bandpass', 900, 1, 0.3, 0.25, 3.5, 2600);
      q.v('kemal', 0.8, 3.8);
      [60, 64, 67, 71, 67, 64].forEach((n, i) => q.n('triangle', TKS.m(n), 0, 0.06, 0.5, 5.6 + i * 0.3));
    },
  },
  {
    id: 'marshal',
    kim: 'kanat',
    yazi: 'Apronun en ritmik adamı: 13 numara. Uçak da ona uydu. #apron #dans',
    muz: 'anadolu.kanatlari, "Fener Dansı"',
    L: 8,
    b: 645900,
    y: [['kemal', 'Sadece işimi yapıyordum'], ['kule', 'Sola dön mü dedin, horon mu başlattın anlamadık'], ['bc', 'amca akışa düştü'], ['anne', 'Oğlum meşhur oldu, yemeğini yemiyor']],
    c(g, W, H, t) {
      const b = t * 2.5,
        zp = Math.abs(Math.sin(b * Math.PI)),
        s = Math.sin(b * Math.PI),
        n = ((b / 5) | 0) % 4;
      TCZ.gok(g, W, H * 0.6, ['#0b1030', '#33285c', '#c0607a']);
      TCZ.yildiz(g, W, H * 0.3, 40, 4);
      TKC.pist(g, W, H, H * 0.58, 1);
      for (let i = 0; i < 7; i++) TCZ.parla(g, 24 + i * 52, H * 0.585, 22, i % 2 ? '#4f8cff' : '#ffb050', 0.8);
      // uçak önden, ritme göre yatar
      g.save();
      g.translate(W / 2 + s * 10, H * 0.45 - zp * 7);
      g.rotate(s * 0.07);
      TCZ.po(g, '#8d97a8', -170, -2, -26, 16, -26, 30, -172, 4);
      TCZ.po(g, '#8d97a8', 170, -2, 26, 16, 26, 30, 172, 4);
      TCZ.po(g, '#c8202f', -5, -110, 5, -110, 8, -30, -8, -30);
      for (const d of [-1, 1]) {
        TCZ.el(g, d * 84, 30, 21, 21, '#dfe3ea');
        TCZ.el(g, d * 84, 30, 16, 16, '#1b2029');
        TCZ.ln(g, '#8d97a8', 2, d * 84 - 14, 30, d * 84 + 14, 30);
        TCZ.ln(g, '#3a414d', 8, d * 34, 34, d * 34, 76);
        TCZ.el(g, d * 34, 78, 8, 12, '#15181e');
      }
      TCZ.el(g, 0, 0, 46, 48, '#f4f2ec');
      TCZ.el(g, 0, 14, 40, 32, 'rgba(120,130,150,.25)');
      TCZ.po(g, '#18202e', -30, -16, -4, -20, -4, -5, -26, -3);
      TCZ.po(g, '#18202e', 30, -16, 4, -20, 4, -5, 26, -3);
      TCZ.ln(g, '#3a414d', 7, 0, 44, 0, 80);
      TCZ.el(g, 0, 82, 7, 11, '#15181e');
      TCZ.parla(g, -120, 6, 40 + zp * 20, '#fff', 0.8);
      TCZ.parla(g, 120, 6, 40 + zp * 20, '#fff', 0.8);
      g.restore();
      const P = [
        { sk: [-1.5 - s * 1.2, -0.1], kk: [1.5 - s * 1.2, 0.1], eg: s * 0.1 },
        { sk: [-2.7, 0.8 * s], kk: [2.7, 0.8 * s], cok: zp * 0.6 },
        { sk: [-1.6, -1.5 * zp], kk: [1.6, 1.5 * zp], dz: [Math.max(0, s) * 1.7, Math.max(0, -s) * 1.7] },
        { sk: [-2.2 - s, 0.4], kk: [0.6 - s * 0.6, 1.4], eg: s * 0.2, kx: s * 24 },
      ][n];
      TKC.adam(g, 'kemal', W / 2, H * 0.93, H * 0.42, Object.assign({ zip: zp * 12, ust: '#ff8a1c', kf: s * 0.12, ag: zp * 0.3 }, P, {
        el: (E) => E.forEach((e, i) => {
          const a = (i ? P.kk : P.sk)[0] + (i ? P.kk : P.sk)[1],
            x = e[0] + Math.sin(a) * 34,
            y = e[1] + Math.cos(a) * 34;
          g.lineCap = 'round';
          TCZ.ln(g, '#ffcf5a', 9, e[0], e[1], x, y);
          TCZ.parla(g, x, y, 34, '#ffa030', 0.9);
        }),
      }));
      TKC.y(g, ['SAĞA AL', 'BİRAZ DAHA', 'YAVAŞ YAVAŞ', 'TAMAM, DUR!'][n], W / 2, H * 0.12, 36, { k: 1 + zp * 0.05 });
    },
    s(q) {
      TKS.dizi('x.......x.......x.......x.......x.......', 0.2 / 2, (t) => [0, 4].forEach((o) => (TKS.kick(q, t + o, 0.5), TKS.kick(q, t + 0.4 + o, 0.5))));
      TKS.dizi('....x.......x.......x.......x.......x...', 0.1, (t) => [0, 4].forEach((o) => TKS.trampet(q, t + o, 0.17)));
      TKS.dizi('x.xxx.x.x.xxx.x.x.xxx.x.x.xxx.x.x.xxx.x.', 0.1, (t) => [0, 4].forEach((o) => TKS.zil(q, t + o, 0.06)));
      const M = [57, 60, 64, 62, 60, 57, 55, 57, 60, 64, 67, 64, 62, 60, 62, 64, 65, 64, 62, 60];
      M.forEach((n, i) => (q.n('square', TKS.m(n + 12), 0, 0.045, 0.17, i * 0.4), q.n('sawtooth', TKS.m(n - 24), 0, 0.1, 0.18, i * 0.4 + 0.2)));
    },
  },
  {
    id: 'lofi',
    kim: 'bulut',
    yazi: 'Gece uçuşu, 1. saat. Sadece bulutlar ve sen. #lofi #huzur',
    muz: 'bulut.avcisi, "Yarı Uykuda"',
    L: 12,
    b: 877000,
    y: [['nazli', 'Çocuklar uyudu, bunu açtım, ben de uyudum'], ['kahve', 'Ders çalışırken ideal'], ['oc', 'ders demeyin şu saatte'], ['gok', 'Ay biraz fazla güzel çıkmış']],
    c(g, W, H, t) {
      const u = t / 12;
      TCZ.gok(g, W, H, ['#070b22', '#1c2457', '#4a3f86', '#8a6aa6']);
      TCZ.yildiz(g, W, H * 0.6, 90, 14);
      TCZ.parla(g, W * 0.7, H * 0.2, 130, 'rgba(255,240,200,.7)', 0.8);
      TCZ.el(g, W * 0.7, H * 0.2, 34, 34, '#fdf4d8');
      TCZ.el(g, W * 0.68, H * 0.19, 7, 6, 'rgba(200,185,150,.4)');
      TCZ.el(g, W * 0.72, H * 0.215, 5, 5, 'rgba(200,185,150,.4)');
      const P = W + 240;
      for (let k = 0; k < 3; k++)
        for (let i = 0; i < 5; i++) TCZ.bulut(g, ((((i * P) / 5 - u * P * (k + 1) + k * 57) % P) + P) % P - 120, H * (0.62 + k * 0.13 + (i % 2) * 0.03), 44 + k * 22, ['rgba(120,110,180,.55)', 'rgba(150,135,200,.65)', 'rgba(190,175,225,.85)'][k], i + k * 7 + 1);
      const y = H * 0.47 + Math.sin(u * TAU) * 9;
      TCZ.ucakYan(g, W * 0.46, y, 200, -0.03 + Math.cos(u * TAU) * 0.02, { isik: 1, g: '#c9c6dc', alt: '#6d6a94', ks: '#a83248' });
      if (t % 1.5 < 0.12) TCZ.parla(g, W * 0.46 - 96, y - 40, 34, '#ff5a5a', 1);
      if (t % 1.5 > 0.7 && t % 1.5 < 0.8) TCZ.parla(g, W * 0.5, y + 8, 40, '#fff', 1);
      TKC.y(g, 'derin nefes al', W / 2, H * 0.34, 23, { c: 'rgba(255,255,255,' + (0.45 + Math.sin(u * TAU * 2) * 0.35).toFixed(2) + ')' });
    },
    s(q) {
      const A = [
        [53, 60, 64, 69],
        [52, 59, 62, 67],
        [50, 57, 60, 65],
        [48, 55, 59, 64],
      ];
      A.forEach((k, i) => k.forEach((n, j) => (q.n('triangle', TKS.m(n), 0, 0.07, 2.7, i * 3 + j * 0.03), q.n('sine', TKS.m(n + 12), 0, 0.03, 2.4, i * 3 + 0.03 * j))));
      TKS.dizi('x.....x.x.......', 0.1875, (t) => [0, 3, 6, 9].forEach((o) => TKS.kick(q, t + o, 0.32)));
      TKS.dizi('....x.......x...', 0.1875, (t) => [0, 3, 6, 9].forEach((o) => TKS.trampet(q, t + o + 0.02, 0.09)));
      [76, 74, 72, 69, 67, 69, 72, 64].forEach((n, i) => q.n('sine', TKS.m(n), 0, 0.08, 0.9, i * 1.5 + 0.4));
      for (let i = 0; i < 26; i++) q.h('highpass', 5000, 1, 0.025, 0.012, Math.random() * 11.8);
    },
  },
  {
    id: 'takla',
    kim: 'kanat',
    yazi: 'Takla sırasında kahve içme dersi. Evde denemeyin, uçakta da denemeyin. #takla',
    muz: 'anadolu.kanatlari, "Dönen Dünya"',
    L: 7.2,
    b: 391000,
    y: [['bc', 'babam bunu çayla yapıyor'], ['efe', '1 G çekilirse sıvı bardakta kalır. Formülü var.'], ['anne', 'Kahveyi yere indir önce'], ['kc', 'BİR DAHA BİR DAHA']],
    c(g, W, H, t) {
      const u = TKC.ar(t, 1.5, 4.7),
        a = sstep(0, 1, u) * TAU;
      // dışarısı döner
      g.save();
      g.translate(W / 2, H * 0.36);
      g.rotate(-a);
      const R = H;
      g.fillStyle = TCZ.gr(g, 0, -R, 0, 0, ['#1f57a8', '#7fc0ea', '#e9f6f8']);
      g.fillRect(-R, -R, R * 2, R + 1);
      g.fillStyle = TCZ.gr(g, 0, 0, 0, R, ['#8fae7a', '#54783f', '#3a5a30']);
      g.fillRect(-R, 0, R * 2, R);
      for (let i = 0; i < 6; i++) TCZ.po(g, i % 2 ? 'rgba(210,180,90,.5)' : 'rgba(60,110,60,.5)', -R + i * 230, 40, -R + i * 230 + 130, 40, -R + i * 300 + 160, R, -R + i * 300 - 60, R);
      for (let i = 0; i < 7; i++) TCZ.bulut(g, ((i * 190 - t * 60 + 2000) % 1100) - 550, -60 - (i % 3) * 70, 34, 'rgba(255,255,255,.9)', i + 2);
      g.restore();
      // kokpit çerçevesi
      g.fillStyle = TCZ.gr(g, 0, H * 0.6, 0, H, ['#2a303b', '#12151b']);
      g.beginPath();
      g.moveTo(0, H * 0.66);
      g.quadraticCurveTo(W / 2, H * 0.55, W, H * 0.66);
      g.lineTo(W, H);
      g.lineTo(0, H);
      g.fill();
      g.strokeStyle = '#1a1e26';
      g.lineWidth = 20;
      g.beginPath();
      g.moveTo(-6, H * 0.68);
      g.quadraticCurveTo(W * 0.1, H * 0.05, W / 2, H * 0.05);
      g.quadraticCurveTo(W * 0.9, H * 0.05, W + 6, H * 0.68);
      g.stroke();
      // ufuk göstergesi
      g.save();
      g.beginPath();
      g.arc(W * 0.24, H * 0.76, 42, 0, TAU);
      g.clip();
      g.translate(W * 0.24, H * 0.76);
      g.rotate(-a);
      g.fillStyle = '#3f8fd8';
      g.fillRect(-50, -50, 100, 50);
      g.fillStyle = '#8a5a30';
      g.fillRect(-50, 0, 100, 50);
      g.fillStyle = '#fff';
      g.fillRect(-50, -1, 100, 2);
      g.restore();
      TCZ.ln(g, '#ffcf5a', 4, W * 0.24 - 20, H * 0.76, W * 0.24 + 20, H * 0.76);
      g.lineWidth = 6;
      g.strokeStyle = '#4a5262';
      g.beginPath();
      g.arc(W * 0.24, H * 0.76, 43, 0, TAU);
      g.stroke();
      // el ve kupa
      const s = Math.sin(t * 20) * u * (1 - u) * 8;
      g.save();
      g.translate(W * 0.62 + s, H * 0.77);
      TCZ.po(g, '#17223a', 60, 190, 14, 60, 74, 34, 170, 190);
      TCZ.rr(g, -44, -58, 88, 104, 14);
      g.fillStyle = TCZ.gr(g, -44, 0, 44, 0, ['#fff', '#f1ece0', '#bcb4a2']);
      g.fill();
      g.lineWidth = 12;
      g.strokeStyle = '#e2dccd';
      g.beginPath();
      g.arc(-46, -6, 22, 1.4, 4.9);
      g.stroke();
      TCZ.el(g, 0, -57, 44, 12, '#e9e3d5');
      g.save();
      g.translate(0, -57);
      TCZ.el(g, 0, 0, 38, 9, '#4a2a14');
      TCZ.el(g, Math.sin(a) * 6, -1, 26, 4.5, '#7a4a24');
      g.restore();
      TCZ.ucakUst(g, 0, -6, 46, '#c8202f');
      for (let i = 0; i < 4; i++) {
        TCZ.rr(g, 26, -34 + i * 19, 32, 17, 8);
        g.fillStyle = '#dfa97f';
        g.fill();
      }
      g.restore();
      TKC.y(g, t < 1.4 ? 'Kahve dolu.' : t < 4.8 ? Math.round((a / TAU) * 360) + '°' : 'Kahve hâlâ dolu.', W / 2, H * 0.15, t > 1.4 && t < 4.8 ? 50 : 32, { c: t > 4.8 ? '#8dffbd' : '#fff' });
    },
    s(q) {
      q.h('lowpass', 420, 0.6, 0.28, 7, 0);
      q.n('sawtooth', 95, 140, 0.07, 3.2, 1.5);
      q.h('bandpass', 700, 0.9, 0.3, 3.2, 1.5, 1900);
      for (let i = 0; i < 12; i++) q.n('triangle', TKS.m(60 + [0, 4, 7, 12][i % 4] + ((i / 4) | 0) * 2), 0, 0.08, 0.24, 1.6 + i * 0.26);
      [67, 72, 76, 79].forEach((n) => q.n('triangle', TKS.m(n), 0, 0.08, 1.6, 4.9));
      q.h('bandpass', 1300, 3, 0.1, 0.4, 6.1, 700);
    },
  },
  {
    id: 'kedi',
    kim: 'kc',
    yazi: 'KAPTAN DUMAN UÇUŞA HAZIR. YOLCULAR FARE',
    muz: 'kucuk.cihangir.dino, "Miyav Kulesi"',
    L: 8.4,
    b: 934000,
    y: [['kule', 'Duman kaptan, miyav izni verildi.'], ['nazli', 'O şapkanın üstü tüy olmuş'], ['yusuf', 'mıyav'], ['kemal', 'Benden iyi kontrol listesi okuyor'], ['defne', 'Kuyruğuyla gaz verdi!']],
    c(g, W, H, t) {
      TCZ.gok(g, W, H * 0.6, ['#4a90d0', '#bfe3f2']);
      for (let i = 0; i < 4; i++) TCZ.bulut(g, ((i * 140 - t * 50 + 1000) % 520) - 80, H * (0.14 + (i % 3) * 0.08), 32, '#fff', i + 4);
      g.fillStyle = TCZ.gr(g, 0, H * 0.55, 0, H, ['#3a4250', '#171a21']);
      g.beginPath();
      g.moveTo(0, H * 0.6);
      g.quadraticCurveTo(W / 2, H * 0.52, W, H * 0.6);
      g.lineTo(W, H);
      g.lineTo(0, H);
      g.fill();
      TCZ.rr(g, W * 0.27, H * 0.28, W * 0.46, H * 0.5, 40);
      g.fillStyle = '#5b3a2a';
      g.fill();
      const bas = [2, 3, 3.6, 4.1, 4.4, 4.7].filter((x) => t > x && t < x + 0.25).length,
        miyav = t > 6.2 && t < 7.4;
      TCZ.kedi(g, W / 2, H * 0.5 - bas * 5, H * 0.34, { sapka: 1, eg: Math.sin(t * 1.6) * 0.06, kp: t % 2.7 < 0.13 ? 1 : 0, bx: t < 2 ? Math.sin(t * 4) : t < 5 ? 0.8 : 0 });
      // tuşlar
      const M = 12;
      for (let i = 0; i < M; i++) {
        const x = W * 0.14 + (i % 6) * W * 0.144,
          y = H * (0.78 + ((i / 6) | 0) * 0.08),
          ya = t > 5 ? Math.sin(t * 22 + i * 2) > 0 : t > 2 && i <= [2, 3, 3.6, 4.1, 4.4, 4.7].filter((z) => t > z).length * 2 - 1;
        TCZ.rr(g, x - 19, y - 15, 38, 30, 7);
        g.fillStyle = ya ? ['#58d39a', '#ffd36b', '#ff7a6a', '#7fd8e6'][i % 4] : '#4a5262';
        g.fill();
        if (ya) TCZ.parla(g, x, y, 34, ['#58d39a', '#ffd36b', '#ff7a6a', '#7fd8e6'][i % 4], 0.5);
      }
      if (t > 2 && t < 5) {
        const px = W * (0.4 + 0.2 * Math.sin(t * 5)),
          py = H * (0.76 - bas * -0.015);
        g.lineCap = 'round';
        TCZ.ln(g, '#e39a4c', 30, W * 0.44, H * 0.64, px, py);
        TCZ.el(g, px, py, 20, 16, '#fbeedb');
      }
      const Y = t < 1.8 ? 'Kaptan Duman kontrolde' : t < 5 ? 'Kontrol listesi:\nher tuşa bas' : t < 6.2 ? 'HER ŞEY YANIYOR' : 'MİYAV! (Kalkışa hazırız)';
      TKC.y(g, Y, W / 2, H * 0.115, 28, { k: miyav ? 1 + Math.abs(Math.sin(t * 9)) * 0.06 : 1 });
    },
    s(q) {
      q.h('lowpass', 300, 0.6, 0.18, 8.2, 0);
      [2, 3, 3.6, 4.1, 4.4, 4.7].forEach((t, i) => (q.h('bandpass', 2400, 4, 0.16, 0.04, t), q.n('sine', 700 + i * 130, 0, 0.12, 0.14, t)));
      for (let t = 5; t < 6.2; t += 0.12) q.n('square', t % 0.24 < 0.12 ? 880 : 1174, 0, 0.04, 0.08, t);
      q.n('sawtooth', 520, 760, 0.1, 0.32, 6.3, 1300);
      q.n('sawtooth', 760, 430, 0.1, 0.5, 6.62, 1100);
      [60, 64, 67, 72].forEach((n, i) => q.n('triangle', TKS.m(n), 0, 0.09, 0.4, 7.4 + i * 0.1));
    },
  },
  {
    id: 'kazak',
    kim: 'anne',
    yazi: 'Uçak üşümesin diye. Ölçüsünü göz kararı aldım. #örgü #babaanne',
    muz: 'sultan.oruyor, "Ters Düz"',
    L: 9.6,
    b: 1530000,
    y: [['kemal', 'Anne bunun kolu hangi kanat'], ['kanat', 'Buzlanmaya karşı ilk yerli çözüm.'], ['nazli', 'Annem bir haftada bitirdi, uçak bir ömürlük'], ['efe', 'Sürtünme %400 arttı ama çok şık.'], ['dede', 'BANA HALA ÇORAP YOK']],
    c(g, W, H, t) {
      TKC.oda(g, W, H, ['#caa98a', '#e4cdb0'], ['#7a4a30', '#54301d'], 0.7);
      TCZ.el(g, W / 2, H * 0.88, 190, 34, '#8a2f3c');
      TCZ.el(g, W / 2, H * 0.88, 160, 26, '#b5525c');
      const o = TKC.ar(t, 0.6, 6),
        gx = W * 0.5,
        gy = H * 0.42,
        ha = Math.sin(t * 1.4) * 5 + (t > 6.6 ? -Math.sin(TKC.ar(t, 6.6, 9.6) * Math.PI) * 30 : 0);
      TCZ.ucakYan(g, gx, gy + ha, 300, -0.02 + (t > 6.6 ? Math.sin(t * 4) * 0.04 : 0));
      // kazak soldan sağa örülür
      if (o > 0) {
        const x0 = gx - 92,
          en = 178 * o;
        g.save();
        g.translate(0, ha);
        g.beginPath();
        g.rect(x0, gy - 32, en, 60);
        g.clip();
        TCZ.rr(g, x0, gy - 19, 178, 37, 9);
        g.fillStyle = '#c8303f';
        g.fill();
        for (let j = 0; j < 6; j++)
          for (let i = 0; i < 30; i++) {
            const c = j === 2 || j === 3 ? ((i + j) % 4 < 2 ? '#fff4dc' : '#2f6da3') : 'rgba(255,255,255,.2)';
            TCZ.ln(g, c, 1.7, x0 + i * 6, gy - 15 + j * 6, x0 + i * 6 + 3, gy - 12 + j * 6, x0 + i * 6 + 6, gy - 15 + j * 6);
          }
        g.restore();
        if (o < 1) {
          const nx = x0 + en;
          g.lineCap = 'round';
          TCZ.ln(g, '#d9dee6', 4, nx - 30, gy - 58 + Math.sin(t * 18) * 6 + ha, nx + 8, gy - 6 + ha);
          TCZ.ln(g, '#d9dee6', 4, nx + 34, gy - 58 - Math.sin(t * 18) * 6 + ha, nx - 4, gy - 4 + ha);
          g.strokeStyle = '#c8303f';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(nx, gy + ha);
          g.quadraticCurveTo(nx + 40, H * 0.62, W * 0.78, H * 0.85);
          g.stroke();
        }
      }
      // yumak
      g.save();
      g.translate(W * 0.8, H * 0.86);
      g.rotate(t * (o < 1 ? 3 : 0));
      TCZ.el(g, 0, 0, 30 - o * 10, 30 - o * 10, '#c8303f');
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = '#e8707a';
        g.lineWidth = 2.4;
        g.beginPath();
        g.ellipse(0, 0, 26 - o * 9, 9, i * 0.8, 0, TAU);
        g.stroke();
      }
      g.restore();
      TKC.adam(g, 'anne', W * 0.3, H * 0.92, H * 0.4, { sk: [-0.7, 1.7 + Math.sin(t * 18) * (o < 1 ? 0.2 : 0)], kk: [0.7, -1.7 - Math.sin(t * 18) * (o < 1 ? 0.2 : 0)], ag: t > 6.4 && t < 8 ? Math.abs(Math.sin(t * 8)) * 0.6 : 0, kf: Math.sin(t * 2) * 0.05, bx: 0.7 });
      TKC.y(g, t < 0.9 ? 'Hava soğuk' : t < 6 ? 'İlmek ' + fmt(Math.round(o * 48200)) : 'Oldu mu? Oldu!', W / 2, H * 0.13, 32, { k: t > 6 ? TKC.zip((t - 6) * 3) : 1 });
    },
    s(q) {
      for (let t = 0.6; t < 6; t += 0.17) q.h('bandpass', 3400, 6, 0.1, 0.025, t);
      const M = [64, 0, 67, 69, 67, 0, 64, 62, 60, 0, 62, 64, 62, 0, 57, 0, 60, 0, 62, 64, 65, 64, 62, 60, 62, 0, 60, 0, 57, 0, 60, 0];
      M.forEach((n, i) => {
        if (n) q.n('triangle', TKS.m(n + 5), 0, 0.1, 0.32, i * 0.3);
        if (i % 4 === 0) q.n('sine', TKS.m([41, 45, 46, 48][(i / 4) % 4 | 0]), 0, 0.16, 0.5, i * 0.3);
        if (i % 4 === 2) TKS.zil(q, i * 0.3, 0.04);
      });
      q.v('anne', 1.2, 6.5);
    },
  },
  {
    id: 'yagmur',
    kim: 'gok',
    yazi: 'Kalkış öncesi yağmur, kapı ağzında 4 dakika. #yağmur #havalimanı',
    muz: 'gokyuzu.gunlugu, yağmur sesi',
    L: 12,
    b: 455000,
    y: [['kahve', 'Bu sesle kahve içmek'], ['anne', 'Şemsiyeni aldın mı oğlum'], ['pist', 'Islak pist, kuru mizah'], ['bulut', 'Benden selam getirdi yağmur']],
    c(g, W, H, t) {
      const r = mulberry32(33);
      TCZ.gok(g, W, H, ['#10182c', '#253552', '#4c5a74', '#1a2030']);
      for (let i = 0; i < 26; i++) {
        const x = r() * W,
          y = H * (0.4 + r() * 0.42),
          R = 10 + r() * 26;
        TCZ.el(g, x, y, R, R, ['rgba(255,180,80,.26)', 'rgba(90,160,255,.24)', 'rgba(255,90,90,.2)', 'rgba(255,240,200,.2)'][i % 4]);
      }
      g.globalAlpha = 0.5;
      TCZ.ucakYan(g, W * 0.52, H * 0.62, 250, 0, { tk: 1, isik: 1, g: '#8f99ab', alt: '#5a6478' });
      g.globalAlpha = 1;
      const p = t % 1.5 < 0.14;
      if (p) TCZ.parla(g, W * 0.5, H * 0.57, 70, '#ff4040', 0.9);
      // camdan süzülen damlalar
      for (let i = 0; i < 34; i++) {
        const x = r() * W,
          h = 0.35 + ((r() * 4) | 0) * 0.25,
          z = (r() + (t / 12) * Math.round(h * 6)) % 1,
          R = 2.4 + r() * 4,
          y = z * (H + 60) - 30,
          sx = x + Math.sin(y * 0.03 + i) * 5;
        g.strokeStyle = 'rgba(200,220,245,.2)';
        g.lineWidth = R * 0.9;
        g.lineCap = 'round';
        g.beginPath();
        for (let k = 0; k < 6; k++) g.lineTo(x + Math.sin((y - k * 12) * 0.03 + i) * 5, y - k * 12);
        g.stroke();
        TCZ.el(g, sx, y, R, R * 1.3, 'rgba(215,232,252,.75)');
        TCZ.el(g, sx - R * 0.3, y - R * 0.5, R * 0.34, R * 0.34, '#fff');
      }
      for (let i = 0; i < 70; i++) TCZ.el(g, r() * W, r() * H, 1 + r() * 1.8, 1 + r() * 1.8, 'rgba(210,228,250,.4)');
      TCZ.rr(g, W * 0.2, H * 0.12, W * 0.6, 58, 10);
      g.fillStyle = 'rgba(6,8,14,.72)';
      g.fill();
      g.font = '800 20px "Sofia Sans",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#ffcf5a';
      g.fillText('KAPI 14', W / 2, H * 0.12 + 19);
      g.fillStyle = '#fff';
      g.fillText(t < 6 ? 'Rötar: 4 dakika' : 'Sebep: hava çok güzel', W / 2, H * 0.12 + 41);
    },
    s(q) {
      q.h('highpass', 2400, 0.4, 0.14, 11.8, 0);
      q.h('lowpass', 500, 0.5, 0.16, 11.8, 0);
      for (let i = 0; i < 60; i++) q.h('bandpass', 1500 + Math.random() * 3000, 6, 0.09, 0.02, Math.random() * 11.7);
      [
        [57, 64, 69],
        [53, 60, 69],
        [55, 62, 67],
        [52, 59, 67],
      ].forEach((k, i) => k.forEach((n, j) => q.n('sine', TKS.m(n), 0, 0.07, 2.6, i * 3 + j * 0.35)));
      q.h('lowpass', 130, 0.7, 0.4, 2.6, 7);
    },
  },
  {
    id: 'robot',
    kim: 'efe',
    yazi: 'Kaptan-Robot 3. sürüm: çay servisi. Yazılım doğru, merdiven yanlış.',
    muz: 'sahin.laboratuvari, "Bip Bop"',
    L: 8.4,
    b: 288000,
    y: [['dede', 'ÇAYIM NEREDE KALDI'], ['motor', 'Sol diz dişlisi. Kesin.'], ['bc', 'bip bop ne güzel ya, kullanabilir miyim'], ['oc', 'tostu taşısaydı düşmezdi'], ['kemal', 'Gel oğlum hangarda bakarız']],
    c(g, W, H, t) {
      TKC.oda(g, W, H, ['#2e4c5c', '#5f8b98'], ['#8d6a48', '#5d4128'], 0.8);
      // basamaklar soldan sağa iner
      for (let i = 0; i < 4; i++) {
        g.fillStyle = TCZ.gr(g, 0, H * (0.5 + i * 0.075), 0, H * (0.55 + i * 0.075), ['#c79b6a', '#8b6238']);
        g.fillRect(0, H * (0.5 + i * 0.075), W * (0.36 + i * 0.13), H * 0.4);
      }
      TKC.adam(g, 'dede', W * 0.88, H * 0.95, H * 0.34, { sk: [-1.3, 0.4], kk: [0.4, -0.3], ag: t > 5.6 && t < 7 ? 0.8 : 0, mut: t > 4.4 ? 0 : 0.9, bx: -1 });
      let x,
        y,
        a = 0;
      const yur = Math.sin(t * 12) * 0.05;
      if (t < 2.4) {
        x = lerp(-30, W * 0.33, t / 2.4);
        y = H * 0.5;
        a = yur;
      } else {
        const p = TKC.ar(t, 2.8, 4.6),
          k = p * 4,
          n = Math.min(3, k | 0),
          f = k - (k | 0);
        x = lerp(W * 0.33, W * 0.7, p);
        y = p >= 1 ? H * 0.95 : H * (0.5 + n * 0.075) + H * 0.075 * f * f - Math.sin(f * Math.PI) * 24;
        a = p * TAU * 1.25;
        if (p <= 0) a = Math.sin(t * 20) * 0.12;
      }
      g.save();
      g.translate(x, y - 42);
      g.rotate(a);
      TCZ.robot(g, 0, 0, 104, { kol: 1, goz: t > 4.6 ? 0 : 1 });
      g.restore();
      const u = t - 2.9;
      if (t < 2.9) TCZ.cay(g, x + 48, y - 84 + Math.sin(t * 12) * 2, 44, yur * 3);
      else if (u < 1.7) TCZ.cay(g, lerp(x + 48, W * 0.76, u / 1.7) - (u < 0.1 ? 0 : 0), lerp(H * 0.38, H * 0.62, u / 1.7) - Math.sin((u / 1.7) * Math.PI) * H * 0.2, 44, Math.sin(u * 9) * 0.4);
      else TCZ.cay(g, W * 0.75, H * 0.62, 44, 0);
      if (t > 4.6) for (let i = 0; i < 5; i++) TCZ.el(g, x + Math.cos(t * 5 + i * 1.25) * 40, y - 100 + Math.sin(t * 5 + i * 1.25) * 9, 5, 5, '#ffd36b');
      TKC.y(g, t < 2.4 ? 'Çay taşıma: BAŞARILI' : t < 4.6 ? 'Merdiven: HESAPLANIYOR' : 'Robot: DÜŞTÜ\nÇay: DEDEDE', W / 2, H * 0.14, 29, { k: t > 4.6 ? TKC.zip((t - 4.6) * 3) : 1, c: t < 2.4 ? '#8dffbd' : t < 4.6 ? '#ffd36b' : '#fff' });
    },
    s(q) {
      for (let i = 0; i < 8; i++) q.n('square', TKS.m([72, 79, 76, 84][i % 4]), 0, 0.05, 0.1, i * 0.3);
      for (let i = 0; i < 8; i++) q.h('bandpass', 700, 3, 0.14, 0.05, i * 0.3 + 0.15);
      q.n('square', 620, 1240, 0.05, 0.4, 2.4);
      for (let i = 0; i < 4; i++) q.h('bandpass', 900 - i * 130, 2, 0.4, 0.13, 3.25 + i * 0.45), q.n('square', 300 - i * 40, 130, 0.07, 0.16, 3.25 + i * 0.45);
      [72, 68, 65, 60].forEach((n, i) => q.n('square', TKS.m(n), TKS.m(n) * 0.95, 0.06, 0.22, 4.8 + i * 0.2));
      q.v('dede', 1.1, 5.7);
      [67, 72, 76].forEach((n, i) => q.n('triangle', TKS.m(n), 0, 0.1, 0.3, 7.2 + i * 0.12));
    },
  },
  {
    id: 'dede',
    kim: 'dede',
    yazi: 'BU ÇEKİYOR MU. ÇEKİYORSA SELAMLAR. ÇEKMİYORSA NAZLI KIZIM GEL BAK',
    muz: 'cihangir_dede_1954, orijinal ses',
    L: 10,
    b: 2110000,
    y: [['nazli', 'Çekiyor dedeciğim, 2 milyon kişi izledi'], ['kc', 'DEDEMİN BURNU ÇOK YAKIN'], ['kahve', 'İnternetin en dürüst videosu'], ['bc', 'dede benden meşhur oldu'], ['gok', 'Selamlar aldık, ellerinizden öperiz']],
    c(g, W, H, t) {
      TCZ.gok(g, W, H, ['#8a6d4a', '#c9ab7a', '#6a4a2c']);
      g.fillStyle = 'rgba(60,35,18,.4)';
      for (let i = 0; i < 6; i++) g.fillRect(i * 70 - 10, 0, 3, H);
      TCZ.rr(g, W * 0.6, H * 0.1, 112, 84, 4);
      g.fillStyle = '#4a2c17';
      g.fill();
      g.drawImage(TCZ.resim('dortlu', 200, 150), W * 0.6 + 7, H * 0.1 + 7, 98, 70);
      const T = [
          [0, 1.05, 0.62, 0, 1.2],
          [1.8, 2.4, 0.75, 0.25, 0.2],
          [3.6, 1.6, 0.3, -0.5, -1],
          [5.2, 0.86, 0.56, 0, 0],
          [8.6, 3.4, 0.5, 0.6, 0],
          [10, 1.05, 0.62, 0, 1.2],
        ],
        i = Math.max(0, T.findIndex((x) => x[0] > t) - 1),
        A = T[i],
        B = T[i + 1] || T[0],
        u = sstep(0, 1, clamp((t - A[0]) / 0.7, 0, 1)),
        O = T[Math.max(0, i - 1)];
      void B;
      const z = lerp(O[1], A[1], u),
        ti = Math.sin(t * 7) * 3;
      g.save();
      g.translate(W / 2 + ti + lerp(O[4], A[4], u) * 40, H * lerp(O[2], A[2], u) + Math.cos(t * 5) * 3);
      g.rotate(lerp(O[3], A[3], u));
      const ko = (t > 0.4 && t < 1.7) || (t > 2.4 && t < 3.5) || (t > 5.6 && t < 8.3);
      TCZ.yuz(g, 'dede', 0, 0, 190 * z, { ag: ko ? Math.abs(Math.sin(t * 10) * Math.sin(t * 4.3)) : 0, kp: t % 3.1 < 0.12 ? 1 : 0, bx: Math.sin(t * 1.3), mut: 0.7 });
      g.restore();
      if (t > 8.6) {
        const p = TKC.ar(t, 8.8, 9.6);
        TCZ.el(g, W * (1.1 - p * 0.6), H * (1.05 - p * 0.5), 60 + p * 230, 70 + p * 280, '#dcab84');
      }
      const M = [
        [0.4, 1.8, 'BU ÇEKİYOR MU'],
        [2.4, 3.6, 'KIRMIZI NOKTA YANIYOR'],
        [3.7, 5.2, '(tavan)'],
        [5.6, 8.4, 'SELAMLAR HERKESE.\nHASAN OĞLUM İYİ UÇUŞLAR'],
        [8.9, 10, 'NASIL KAPANIYOR BU'],
      ].find((x) => t > x[0] && t < x[1]);
      if (M) TKC.y(g, M[2], W / 2, H * 0.27, 25, { kutu: 'rgba(0,0,0,.7)' });
    },
    s(q) {
      q.h('lowpass', 300, 0.6, 0.09, 9.8, 0);
      q.v('dede', 1.2, 0.4);
      q.v('dede', 1, 2.4);
      q.h('bandpass', 600, 1, 0.3, 0.2, 3.5);
      q.v('dede', 2.5, 5.6);
      for (let i = 0; i < 5; i++) q.h('lowpass', 900, 1, 0.3, 0.06, 8.8 + i * 0.16);
      q.n('sine', 1560, 0, 0.05, 0.08, 9.3);
    },
  },
];
