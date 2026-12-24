// =====================================================================
//  TÜNELLER: dağın içinden geçen, uçağın sığdığı üçer şeritli yol tünelleri
//  yerel eksenler: u tünel boyu, v yana, y yukarı. Yarı boy HL, iç yarı genişlik W, tepe K
// =====================================================================
const TN = { L: [], HL: 450, W: 21, D: 10, K: 28, VL: 760, k: null, ad: ['ÇİÇEK SIMULATOR TÜNELİ', 'KARTAL TÜNELİ', 'YILDIZ TÜNELİ'] };
TN.yerel = function (t, x, z, o) {
  const a = x - t.x,
    b = z - t.z;
  o[0] = a * t.co + b * t.si;
  o[1] = -a * t.si + b * t.co;
  return o;
};
TN.dunya = (t, u, v) => [t.x + u * t.co - v * t.si, t.z + u * t.si + v * t.co];
// tünel kesitinin tavanı (e: dışa pay)
TN.tavan = function (v, e) {
  const q = v / (this.W + (e || 0));
  return q * q >= 1 ? 0 : this.D + (this.K - this.D + (e || 0)) * Math.sqrt(1 - q * q);
};
const tnO = [0, 0];
// ---------- yer seçimi: düz, boş, yaklaşma yollarından ve şehirlerden uzak
TN.plan = function () {
  this.L = [];
  this.k = null;
  const yol = FW.anaSec(),
    r = mulberry32(77 + APT[0].sd * 5 + APT[1].sd),
    HL = this.HL;
  const uygun = (x, z, th, VL, sk) => {
      const co = Math.cos(th),
        si = Math.sin(th),
        w = (u, v) => [x + u * co - v * si, z + u * si + v * co];
      for (const [u, v, m] of [
        [0, 0, 500],
        [HL + 200, 0, 330],
        [-HL - 200, 0, 330],
        [0, VL * 0.8, 200],
        [0, -VL * 0.8, 200],
        [HL + 850, 0, 120],
        [-HL - 850, 0, 120],
        [HL, VL * 0.6, 200],
        [-HL, VL * 0.6, 200],
        [HL, -VL * 0.6, 200],
        [-HL, -VL * 0.6, 200],
      ]) {
        const [p, q] = w(u, v);
        if (FW.shore(p, q) < m * sk) return 1e9;
        if (KT.yakin(p, q, 150) || FW.sm.some((o) => Math.hypot(o.x - p, o.z - q) < o.r + 260)) return 1e9;
        if (FW.R.gol.some((g) => golIc(g, p, q) > -260)) return 1e9;
        for (const A of APT) {
          const e = kutu(A, p, q);
          if (e < 1000 * sk || (Math.abs(q - A.z) < 1250 * sk && p > A.x - 9000 && p < A.x + A.L + 8000)) return 1e9;
        }
      }
      let c = 0;
      for (const p of yol) {
        const [u, v] = this.yerel({ x, z, co, si }, p[0], p[1], tnO);
        if (Math.abs(u) < HL + 700 && Math.abs(v) < VL + 200) c += 900;
      }
      const H = [
          [0, 0],
          [HL + 100, 0],
          [-HL - 100, 0],
          [HL + 800, 0],
          [-HL - 800, 0],
          [HL + 1700, 0],
          [-HL - 1700, 0],
          [HL, 160],
          [-HL, -160],
          [0, VL * 0.6],
          [0, -VL * 0.6],
        ].map(([u, v]) => FW.h(...w(u, v))),
        y = Math.max(6, (H[1] + H[2]) / 2);
      for (const h of H) c += Math.abs(h - y) * (h > y ? 2.2 : 1);
      if (Math.max(...H) - y > 190 || Math.min(...H) < 0.5) c += 700;
      // iki meydan arasındaki hattı kapatmasın
      c += Math.max(0, 1500 - kapsul(x, z, FW.R.va)) * 0.35;
      return { c, y };
    },
    bul = (A, d0, on) => {
      let b = null;
      for (const [VL, sk] of [
        [this.VL, 1],
        [520, 0.7],
        [400, 0.45],
      ]) {
        for (let R = d0; R < d0 + 5600; R += 560)
          for (let k = 0; k < 22; k++) {
            const a = (k / 22 + r() * 0.03) * TAU,
              x = A.x + 1300 + Math.cos(a) * R,
              z = A.z + Math.sin(a) * R;
            if (FW.shore(x, z) < 300 || KT.yakin(x, z, 260) || Math.abs(z - A.z) < 1500 * sk) continue;
            if (this.L.some((t) => Math.hypot(t.x - x, t.z - z) < 3300)) continue;
            for (let q = 0; q < 6; q++) {
              const th = (q * Math.PI) / 6 + 0.13,
                s = uygun(x, z, th, VL, sk);
              if (s === 1e9) continue;
              // uzaklık ve önceki tünelle hizalanma
              let c = s.c + (R - d0) * 0.02;
              if (on) {
                const g = Math.atan2(z - on.z, x - on.x);
                c += 160 * Math.abs(Math.sin(th - g)) + Math.abs(Math.hypot(x - on.x, z - on.z) - 5200) * 0.03;
              }
              if (!b || c < b.c) b = { c, x, z, th, y: s.y, VL };
            }
          }
        if (b && b.c < 900) break;
      }
      return b;
    };
  const ek = (b) => {
    if (!b) return;
    const n = this.L.length;
    // yakın arazi ağı 48 (düşükte 74) metre: yar, ağızdan bir hücre geride başlar
    this.L.push({
      x: b.x,
      z: b.z,
      y: Math.round(b.y * 10) / 10,
      th: b.th,
      co: Math.cos(b.th),
      si: Math.sin(b.th),
      VL: b.VL,
      H: b.VL > 700 ? 215 : b.VL > 500 ? 165 : 130,
      sd: n * 7.3 + 1.7,
      ad: this.ad[n],
      n,
    });
    const t = this.L[n];
    FW.ob.push([b.x, b.z, 700, FW.h(b.x, b.z) + 20]);
    return t;
  };
  const a = ek(bul(APT[0], 3300));
  ek(bul(APT[0], 3300, a));
  ek(bul(APT[1], 3300));
};
// arazi yüksekliğine eklenen dağ ve yarma
TN.yer = function (x, z, y) {
  const { HL, W } = this,
    YP = GX.q === 'low' ? 92 : 63, // düz tabanın payı: bir arazi hücresinden geniş
    CL = HL - (GX.q === 'low' ? 108 : 72);
  for (const t of this.L) {
    const a = x - t.x,
      b = z - t.z;
    if (a * a + b * b > 1.05e7) continue;
    const au = Math.abs(a * t.co + b * t.si),
      av = Math.abs(-a * t.si + b * t.co);
    if (au > HL + 2700 || av > t.VL + 60) {
      if (au > HL + 2700 || av > 330) continue;
    }
    const e = au / (HL + 130),
      f = av / t.VL,
      s = 1 - Math.sqrt(Math.pow(e, 2.6) + Math.pow(f, 2.2));
    if (s > 0) {
      const g = 1 - Math.abs(nz(x / 420 + t.sd, z / 420) * 2 - 1);
      const q = 1 - Math.abs(nz(x / 190 + 7, z / 190 + t.sd) * 2 - 1);
      y += t.H * sstep(0, 0.86, s) * (0.5 + 0.42 * g + 0.36 * nz(x / 640 + t.sd, z / 640)) + (q * q * 58 + nz(x / 70 + 3, z / 70) * 20 - 14) * sstep(0.04, 0.4, s);
    }
    if (au < CL) {
      if (av < W + 95) {
        const m = t.y + this.K + 13 + 12 * nz(x / 60, z / 60 + 2);
        if (y < m) y = lerp(m, y, sstep(W + 18, W + 95, av));
      }
    } else {
      const k = (1 - sstep(W + YP, W + YP + 95, av)) * (1 - sstep(HL + 520, HL + 1050, au));
      if (k > 0) y = lerp(y, t.y, k);
      if (av < 330 && au > HL + 250) {
        // uçağın yaklaşma yolu açık kalsın
        const l = t.y + 2 + (au - HL - 250) * 0.05 + Math.max(0, av - 90) * 0.3;
        if (y > l) y = lerp(l, y, Math.max(sstep(180, 330, av), sstep(HL + 1900, HL + 2700, au)));
      }
    }
  }
  return y;
};
// yol ve ağız çevresi: ağaç ve ev konmaz
TN.yakin = function (x, z, m) {
  for (const t of this.L) {
    const [u, v] = this.yerel(t, x, z, tnO),
      a = Math.abs(u),
      b = Math.abs(v);
    if (a < this.HL + 660 + m && a > this.HL - 110 - m && b < this.W + 9 + m) return true;
    if (m > 60 && a < this.HL + 300 + m && b < t.VL + m) return true;
  }
  return false;
};
// bir nokta tünelin içinde mi
TN.ic = function (p, e) {
  for (const t of this.L) {
    const [u, v] = this.yerel(t, p.x, p.z, tnO);
    if (Math.abs(u) < this.HL + (e || 0) && Math.abs(v) < this.W + 1.5 && p.y > t.y - 6 && p.y < t.y + this.tavan(v, 1.5) + 1) return t;
  }
  return null;
};
// tünel içi ve ağız önü: çimen çizilmez
TN.agiz = function (c, n) {
  return this.L.some((t) => {
    const [u, v] = this.yerel(t, c.x, c.z, tnO);
    return Math.abs(u) < this.HL + (n || 52) && Math.abs(v) < this.W + 4 && c.y > t.y - 4 && c.y < t.y + this.K + (n ? 90 : 6);
  });
};
// uçak ya da kamera içerideyken tünel tabanı yer sayılır
TN.adim = function (p) {
  this.k = this.L.length ? this.ic(p) || (GX.cam && this.ic(GX.cam.position)) : null;
};
TN.zemin = function (x, z) {
  const t = this.k,
    [u, v] = this.yerel(t, x, z, tnO);
  return Math.abs(u) < this.HL + 2 && Math.abs(v) < this.W + 3 ? t.y + 0.16 : null;
};
// ---------- dokular
TN.doku = function () {
  if (this.T) return this.T;
  const r = mulberry32(904),
    { W, D, K } = this,
    A = K - D,
    // yarım kesit çevresi: duvar + çeyrek elips
    N = 24,
    pr = [[W, 0]];
  for (let i = 0; i <= N; i++) {
    const a = ((i / N) * Math.PI) / 2;
    pr.push([W * Math.cos(a), D + A * Math.sin(a)]);
  }
  let S = 0;
  pr.forEach((p, i) => {
    if (i) S += Math.hypot(p[0] - pr[i - 1][0], p[1] - pr[i - 1][1]);
    p.s = S;
  });
  const LS = 25.5, // ışık şeridinin kesit boyunca yeri
    at = (s) => {
      let i = 1;
      while (i < pr.length - 1 && pr[i].s < s) i++;
      const a = pr[i - 1],
        b = pr[i],
        u = (s - a.s) / (b.s - a.s);
      return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    };
  const leke = (g, w, h, n, a) => {
    for (let i = 0; i < n; i++) {
      const s = 2 + r() * r() * 60;
      g.fillStyle = r() < 0.5 ? `rgba(20,18,15,${r() * a})` : `rgba(255,250,240,${r() * a * 0.7})`;
      g.fillRect(r() * w, r() * h, s, s * (0.3 + r()));
    }
  };
  const duvar = GX.tex(
    512,
    2048,
    (g, w, h) => {
      const m = h / S,
        q = w / 12,
        Y = (s) => h - s * m,
        dik = (s0, s1, c) => {
          g.fillStyle = c;
          g.fillRect(0, Y(s1), w, (s1 - s0) * m);
        };
      dik(0, S, '#a39d93');
      leke(g, w, h, 5200, 0.07);
      // yaya yolu üstü: beyaz emaye panolar
      dik(0, 1.1, '#6d6a64');
      dik(1.1, 5, '#e6e7e4');
      for (let x = 0; x < 12; x += 1.5) {
        g.fillStyle = 'rgba(60,64,66,.55)';
        g.fillRect(x * q, Y(5), 2, 3.9 * m);
        for (let s = 1.1; s < 5; s += 1.3) {
          g.fillStyle = `rgba(${r() < 0.5 ? '40,36,30' : '255,255,255'},${r() * 0.12})`;
          g.fillRect(x * q, Y(s + 1.3), 1.5 * q, 1.3 * m);
        }
      }
      for (let s = 2.4; s < 5; s += 1.3) {
        g.fillStyle = 'rgba(60,64,66,.5)';
        g.fillRect(0, Y(s), w, 2);
      }
      const kir = g.createLinearGradient(0, Y(3.6), 0, Y(1.1));
      kir.addColorStop(0, 'rgba(52,44,34,0)');
      kir.addColorStop(1, 'rgba(52,44,34,.62)');
      g.fillStyle = kir;
      g.fillRect(0, Y(3.6), w, 2.5 * m);
      dik(5, 5.5, '#a8202a');
      dik(5.5, 5.62, '#f2f0ea');
      // kablo yolları
      for (const s of [7.4, 8.2, 9]) {
        dik(s, s + 0.42, '#4b4d4e');
        dik(s + 0.42, s + 0.5, '#8b8d8c');
        for (let i = 0; i < 4; i++) {
          g.fillStyle = ['#1c1d1e', '#242626', '#5a2018', '#1d2c44'][i];
          g.fillRect(0, Y(s + 0.36) + i * 3.4, w, 2.4);
        }
        for (let x = 0.5; x < 12; x += 1.5) {
          g.fillStyle = '#77797a';
          g.fillRect(x * q, Y(s + 0.7), 5, 0.9 * m);
        }
      }
      // tavan halkaları: iki metrelik beton dilimler, şaşırtmalı ek yerleri, cıvata cepleri
      for (let i = 0; i < 6; i++) {
        const x = i * 2 * q;
        g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${0.03 + r() * 0.06})`;
        g.fillRect(x, 0, 2 * q, Y(10));
        g.fillStyle = 'rgba(28,25,21,.62)';
        g.fillRect(x - 1.5, 0, 3, Y(9.7));
        g.fillStyle = 'rgba(255,248,235,.22)';
        g.fillRect(x + 1.5, 0, 1.5, Y(9.7));
        for (let s = 10.5 + (i % 2) * 2.6; s < S; s += 5.2) {
          g.fillStyle = 'rgba(28,25,21,.55)';
          g.fillRect(x, Y(s), 2 * q, 3);
          g.fillStyle = 'rgba(20,18,15,.75)';
          for (const k of [0.35, 1.45]) g.fillRect(x + k * q, Y(s + 0.75), 9, 13);
        }
      }
      // su izleri
      for (let i = 0; i < 26; i++) {
        const x = r() * w,
          s0 = 11 + r() * 26,
          l = 2 + r() * 9,
          a = g.createLinearGradient(0, Y(s0), 0, Y(s0 - l));
        const c = r() < 0.35 ? '225,220,205' : '34,29,23';
        a.addColorStop(0, `rgba(${c},${0.15 + r() * 0.25})`);
        a.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = a;
        g.fillRect(x, Y(s0), 3 + r() * 14, l * m);
      }
      // ışık: lambadan uzaklaştıkça koyulaşan sıcak ton
      g.globalCompositeOperation = 'multiply';
      const I = g.createLinearGradient(0, h, 0, 0);
      for (let i = 0; i <= 12; i++) {
        const s = (S * i) / 12,
          k = 0.3 + 0.72 * Math.exp(-(((s - LS) / 15) ** 2)) + 0.4 * Math.exp(-((s / 8) ** 2));
        I.addColorStop(i / 12, `rgb(${Math.min(255, 266 * k) | 0},${Math.min(255, 236 * k) | 0},${Math.min(255, 194 * k) | 0})`);
      }
      g.fillStyle = I;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'lighter';
      for (const x of [-3, 3, 9, 15]) {
        g.save();
        g.translate(x * q, Y(LS));
        g.scale(1, m / q);
        const p = g.createRadialGradient(0, 0, 0, 0, 0, 5.4 * q);
        p.addColorStop(0, 'rgba(255,206,136,.95)');
        p.addColorStop(0.3, 'rgba(255,190,112,.38)');
        p.addColorStop(1, 'rgba(255,170,90,0)');
        g.fillStyle = p;
        g.fillRect(-6 * q, -6 * q, 12 * q, 12 * q);
        g.restore();
      }
      g.globalCompositeOperation = 'source-over';
    },
    true,
  );
  duvar.wrapT = GX.T.ClampToEdgeWrapping;
  // yol: enine 42 metre, boyuna 12 metre
  const yol = (ic) =>
    GX.tex(
      1024,
      512,
      (g, w, h) => {
        const m = w / 42,
          n = h / 12,
          X = (v) => (v + 21) * m,
          b = (v0, v1, c) => {
            g.fillStyle = c;
            g.fillRect(X(v0), 0, (v1 - v0) * m, h);
          };
        b(-21, 21, '#3a3a3c');
        leke(g, w, h, 5200, 0.09);
        for (const s of [-1, 1]) {
          // şerit ortası lastik izleri
          for (const v of [4.6, 9.4, 14.2]) for (const k of [-0.95, 0.95]) b(s * v + k - 0.28, s * v + k + 0.28, 'rgba(12,12,13,.22)');
          const kn = (v, l) => {
            g.fillStyle = '#e9e8e2';
            g.fillRect(X(s * v) - 0.09 * m * 1.2, 0, 0.22 * m, l ? 5 * n : h);
          };
          kn(2.2);
          kn(16.6);
          kn(7, 1);
          kn(11.8, 1);
          // kaldırım ve bordür
          const a = s > 0 ? 18.4 : -21;
          b(a, a + 2.6, '#8f8b83');
          b(s > 0 ? 18.4 : -18.65, s > 0 ? 18.65 : -18.4, '#c9c5bb');
          for (let i = 0; i < 6; i++) {
            g.fillStyle = 'rgba(40,36,30,.5)';
            g.fillRect(X(a), i * 2 * n, 2.6 * m, 2);
          }
        }
        b(-0.75, 0.75, '#565550');
        for (let i = 0; i < 30; i++) {
          g.fillStyle = 'rgba(10,10,12,.25)';
          g.beginPath();
          g.ellipse(r() * w, r() * h, 3 + r() * 16, 3 + r() * 20, 0, 0, 7);
          g.fill();
        }
        if (!ic) return;
        g.globalCompositeOperation = 'multiply';
        g.fillStyle = 'rgb(214,184,150)';
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'lighter';
        for (const v of [-12, 12])
          for (const u of [-3, 3, 9, 15]) {
            g.save();
            g.translate(X(v), u * n);
            g.scale(m, n);
            const p = g.createRadialGradient(0, 0, 0, 0, 0, 7);
            p.addColorStop(0, 'rgba(255,196,120,.3)');
            p.addColorStop(1, 'rgba(255,170,90,0)');
            g.fillStyle = p;
            g.fillRect(-7, -7, 14, 14);
            g.restore();
          }
        g.globalCompositeOperation = 'source-over';
      },
      true,
    );
  // ağız betonu
  const beton = GX.tex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#c4beb2';
      g.fillRect(0, 0, w, h);
      leke(g, w, h, 3000, 0.07);
      for (let y = 0; y < 4; y++)
        for (let x = 0; x < 4; x++) {
          g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.07})`;
          g.fillRect(x * 128, y * 128, 128, 128);
          g.strokeStyle = 'rgba(60,54,46,.55)';
          g.lineWidth = 2.5;
          g.strokeRect(x * 128, y * 128, 128, 128);
          g.fillStyle = 'rgba(48,42,34,.7)';
          for (const [a, b] of [
            [24, 24],
            [104, 24],
            [24, 104],
            [104, 104],
          ]) {
            g.beginPath();
            g.arc(x * 128 + a, y * 128 + b, 3.4, 0, 7);
            g.fill();
          }
        }
      for (let i = 0; i < 34; i++) {
        const x = r() * w,
          y = r() * h,
          l = 40 + r() * 200,
          a = g.createLinearGradient(0, y, 0, y + l);
        a.addColorStop(0, `rgba(44,38,30,${0.1 + r() * 0.2})`);
        a.addColorStop(1, 'rgba(44,38,30,0)');
        g.fillStyle = a;
        g.fillRect(x, y, 2 + r() * 12, l);
      }
    },
    true,
  );
  // levhalar: 4×2 göz
  const lev = GX.tex(1024, 512, (g) => {
    const k = (i, j, c) => {
      g.fillStyle = c;
      g.fillRect(i * 256, j * 256, 256, 256);
    };
    const yaz = (t, x, y, s, c, f) => {
      g.fillStyle = c;
      g.font = `${f || 800} ${s}px "Arial Narrow",Arial,sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t, x, y);
    };
    // 0 acil çıkış
    k(0, 0, '#0b8a4a');
    g.fillStyle = '#fff';
    g.fillRect(150, 40, 66, 150);
    g.fillStyle = '#0b8a4a';
    g.fillRect(160, 50, 46, 140);
    g.strokeStyle = '#fff';
    g.lineWidth = 17;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(104, 84), g.lineTo(84, 130), g.lineTo(112, 158), g.lineTo(100, 194);
    g.moveTo(84, 130), g.lineTo(58, 156), g.lineTo(26, 154);
    g.moveTo(98, 96), g.lineTo(134, 118);
    g.moveTo(96, 96), g.lineTo(62, 100), g.lineTo(50, 122);
    g.stroke();
    g.fillStyle = '#fff';
    g.beginPath(), g.arc(114, 56, 16, 0, 7), g.fill();
    yaz('ACİL ÇIKIŞ', 128, 228, 34, '#fff');
    // 1 SOS
    k(1, 0, '#e4660f');
    yaz('SOS', 384, 100, 104, '#fff', 900);
    yaz('TELEFON', 384, 196, 44, '#fff');
    // 2 hız
    k(2, 0, '#15171a');
    g.beginPath(), g.arc(640, 128, 108, 0, 7);
    g.fillStyle = '#d81e1e';
    g.fill();
    g.beginPath(), g.arc(640, 128, 82, 0, 7);
    g.fillStyle = '#fff';
    g.fill();
    yaz('110', 640, 134, 88, '#111', 900);
    // 3 yeşil ok, 4 kırmızı çarpı
    k(3, 0, '#0c0e10');
    g.strokeStyle = '#35ff7a';
    g.lineWidth = 26;
    g.lineCap = 'butt';
    g.beginPath(), g.moveTo(896, 34), g.lineTo(896, 212), g.moveTo(832, 146), g.lineTo(896, 214), g.lineTo(960, 146), g.stroke();
    k(0, 1, '#0c0e10');
    g.strokeStyle = '#ff3a2a';
    g.beginPath(), g.moveTo(56, 312), g.lineTo(200, 456), g.moveTo(200, 312), g.lineTo(56, 456), g.stroke();
    // 5 sarı siyah çizgili uyarı
    k(1, 1, '#f2b705');
    g.fillStyle = '#17181a';
    g.save();
    g.beginPath(), g.rect(256, 256, 256, 256), g.clip();
    for (let i = -4; i < 8; i++) g.beginPath(), g.moveTo(256 + i * 64, 512), g.lineTo(256 + i * 64 + 32, 512), g.lineTo(256 + i * 64 + 288, 256), g.lineTo(256 + i * 64 + 256, 256), g.fill();
    g.restore();
    // 6 uçak geçişi levhası
    k(2, 1, '#15386e');
    g.strokeStyle = '#fff';
    g.lineWidth = 8;
    g.strokeRect(524, 268, 232, 232);
    g.fillStyle = '#fff';
    g.beginPath();
    for (const [i, [x, y]] of [[640, 290], [652, 330], [652, 360], [724, 408], [724, 428], [652, 408], [650, 450], [674, 470], [674, 484], [640, 474], [606, 484], [606, 470], [630, 450], [628, 408], [556, 428], [556, 408], [628, 360], [628, 330]].entries())
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    g.fill();
    // 7 kapı
    k(3, 1, '#2d6b46');
    g.fillStyle = '#235738';
    g.fillRect(786, 274, 220, 238);
    g.fillStyle = '#d8dcd9';
    g.fillRect(850, 386, 92, 14);
    g.fillStyle = '#eef6f0';
    g.fillRect(806, 300, 60, 60);
  });
  return (this.T = { duvar, yolI: yol(1), yolD: yol(0), beton, lev, pr, S, LS, at });
};
TN.yaziDoku = (t) =>
  GX.tex(1024, 192, (g, w, h) => {
    g.fillStyle = '#14202e';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e9edf0';
    g.lineWidth = 6;
    g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 92px "Arial Narrow",Arial,sans-serif';
    g.fillText(t, w / 2, 78, w - 80);
    g.font = '600 44px "Arial Narrow",Arial,sans-serif';
    g.fillStyle = '#c9d3da';
    g.fillText('Uzunluk 900 m   ·   Yükseklik 28 m   ·   110 km/sa', w / 2, 146, w - 80);
  });
// ---------- örgü kurucu
TN.usta = function () {
  const P = [],
    N = [],
    U = [],
    C = [],
    c = new GX.T.Color();
  const Y = {
    // dörtgen: köşeler saat yönü tersine; uv köşe başına [u,v]
    d(a, b, e, f, uv, col, n, cs) {
      if (!n) {
        const x1 = b[0] - a[0],
          y1 = b[1] - a[1],
          z1 = b[2] - a[2],
          x2 = f[0] - a[0],
          y2 = f[1] - a[1],
          z2 = f[2] - a[2];
        n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2];
        const l = Math.hypot(...n) || 1;
        n = n.map((q) => q / l);
      }
      c.set(col || '#ffffff');
      const Q = [a, b, e, f];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        P.push(...Q[i]);
        N.push(...(Array.isArray(n[0]) ? n[i] : n));
        U.push(...((uv && uv[i]) || [0, 0]));
        const k = cs ? cs[i] : 1;
        C.push(c.r * k, c.g * k, c.b * k);
      }
    },
    // kutu; m: doku metresi
    k(x, y, z, w, h, d, col, m) {
      const a = w / 2,
        b = d / 2,
        s = 1 / (m || 12),
        q = (A, B, E, F, p, r) => Y.d(A, B, E, F, [[0, 0], [p * s, 0], [p * s, r * s], [0, r * s]], col);
      q([x - a, y, z + b], [x + a, y, z + b], [x + a, y + h, z + b], [x - a, y + h, z + b], w, h);
      q([x + a, y, z - b], [x - a, y, z - b], [x - a, y + h, z - b], [x + a, y + h, z - b], w, h);
      q([x + a, y, z + b], [x + a, y, z - b], [x + a, y + h, z - b], [x + a, y + h, z + b], d, h);
      q([x - a, y, z - b], [x - a, y, z + b], [x - a, y + h, z + b], [x - a, y + h, z - b], d, h);
      q([x - a, y + h, z + b], [x + a, y + h, z + b], [x + a, y + h, z - b], [x - a, y + h, z - b], w, d);
      q([x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b], w, d);
    },
    // u boyunca silindir
    s(x, y, z, r0, l, col, n) {
      n = n || 12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          p = (q, X) => [X, y + Math.sin(q) * r0, z + Math.cos(q) * r0];
        Y.d(p(a, x - l / 2), p(a, x + l / 2), p(b, x + l / 2), p(b, x - l / 2), null, col);
        Y.d([x + l / 2, y, z], [x + l / 2, y + Math.sin(b) * r0, z + Math.cos(b) * r0], [x + l / 2, y + Math.sin(a) * r0, z + Math.cos(a) * r0], [x + l / 2, y, z], null, '#1a1c1e');
        Y.d([x - l / 2, y, z], [x - l / 2, y + Math.sin(a) * r0, z + Math.cos(a) * r0], [x - l / 2, y + Math.sin(b) * r0, z + Math.cos(b) * r0], [x - l / 2, y, z], null, '#1a1c1e');
      }
    },
    // levha gözü (i,j) olan pano; yön: normalin u ya da v ekseni
    l(x, y, z, w, h, i, j, yon) {
      const u0 = i / 4 + 0.002,
        u1 = (i + 1) / 4 - 0.002,
        v1 = 1 - j / 2 - 0.004,
        v0 = 1 - (j + 1) / 2 + 0.004,
        a = w / 2,
        b = h / 2,
        [nx, nz_] = yon,
        // panonun sağı: normale dik
        rx = nz_,
        rz = -nx;
      Y.d([x - rx * a, y - b, z - rz * a], [x + rx * a, y - b, z + rz * a], [x + rx * a, y + b, z + rz * a], [x - rx * a, y + b, z - rz * a], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], '#ffffff');
    },
    // ışığı boyaya işler (ışıksız malzeme için)
    pis() {
      for (let i = 0; i < P.length; i += 3) {
        const k = 0.64 + 0.24 * N[i + 1] + 0.14 * Math.abs(N[i + 2]);
        C[i] *= k * 1.06;
        C[i + 1] *= k * 0.92;
        C[i + 2] *= k * 0.75;
      }
      return Y;
    },
    bit() {
      const g = new GX.T.BufferGeometry();
      for (const [k, a, n] of [
        ['position', P, 3],
        ['normal', N, 3],
        ['uv', U, 2],
        ['color', C, 3],
      ])
        g.setAttribute(k, new GX.T.BufferAttribute(new Float32Array(a), n));
      g.computeBoundingSphere();
      return g;
    },
    P,
  };
  return Y;
};
// ---------- örgüler: bütün tünellerde aynı
TN.orgu = function () {
  const q = GX.q === 'low' ? 0 : GX.hi ? 2 : 1;
  if (this.G && this.Gq === q) return this.G;
  this.Gq = q;
  const { HL, W, D, K } = this,
    { pr, S, LS, at } = this.doku(),
    G = {};
  // iç kabuk
  let Y = this.usta();
  const ad = q ? 1 : 3,
    kes = pr.filter((p, i) => i < 2 || (i - 1) % ad === 0),
    boy = [];
  for (let u = -HL; u < HL; u += Math.abs(u) > HL - 120 ? 20 : 60) boy.push(u);
  boy.push(HL);
  const nrm = (p) => {
    if (p[1] <= D) return [0, 0, -1];
    const a = p[0] / (W * W),
      b = (p[1] - D) / ((K - D) * (K - D)),
      l = Math.hypot(a, b);
    return [0, -b / l, -a / l];
  };
  for (const s of [-1, 1])
    for (let i = 1; i < boy.length; i++)
      for (let j = 1; j < kes.length; j++) {
        const a = kes[j - 1],
          b = kes[j],
          u0 = boy[i - 1],
          u1 = boy[i],
          n0 = nrm(a),
          n1 = nrm(b),
          k = (n) => [0, n[1], n[2] * s],
          A = [u0, a[1], s * a[0]],
          B = [u1, a[1], s * a[0]],
          E = [u1, b[1], s * b[0]],
          F = [u0, b[1], s * b[0]],
          ta = [u0 / 12, a.s / S],
          tb = [u1 / 12, a.s / S],
          te = [u1 / 12, b.s / S],
          tf = [u0 / 12, b.s / S];
        if (s > 0) Y.d(B, A, F, E, [tb, ta, tf, te], '#fff', [k(n0), k(n0), k(n1), k(n1)]);
        else Y.d(A, B, E, F, [ta, tb, te, tf], '#fff', [k(n0), k(n0), k(n1), k(n1)]);
      }
  G.ic = Y.bit();
  // iç yol, dış yol
  const serit = (u0, u1, n, w) => {
    for (let i = 0; i < n; i++) {
      const a = lerp(u0, u1, i / n),
        b = lerp(u0, u1, (i + 1) / n),
        x0 = Math.min(a, b),
        x1 = Math.max(a, b),
        g0 = w(x0),
        g1 = w(x1),
        y = 0.16;
      Y.d([x0, y, g0], [x1, y, g1], [x1, y, -g1], [x0, y, -g0], [[0.5 + g0 / (2 * W), x0 / 12], [0.5 + g1 / (2 * W), x1 / 12], [0.5 - g1 / (2 * W), x1 / 12], [0.5 - g0 / (2 * W), x0 / 12]], '#fff', [0, 1, 0]);
    }
  };
  Y = this.usta();
  serit(-HL, HL, boy.length - 1, () => W);
  G.yolI = Y.bit();
  Y = this.usta();
  const dar = (u) => lerp(W, 6, sstep(HL + 330, HL + 610, Math.abs(u)));
  serit(HL, HL + 620, 20, dar);
  serit(-HL - 620, -HL, 20, dar);
  G.yolD = Y.bit();
  // orta bariyer, kaldırım kenarı, fanlar, kapılar, tabelalar
  Y = this.usta();
  const I = this.usta(), // ışıklı parçalar
    Lv = this.usta(); // levhalar
  for (let u = -HL; u < HL; u += 60) Y.k(u + 30, 0.16, 0, 60, 0.95, 0.55, '#b9b6ae');
  if (q)
    for (let u = -HL + 6; u < HL; u += 12) {
      for (const s of [-1, 1]) {
        I.k(u, 0.62, s * 0.31, 0.18, 0.16, 0.06, '#ffb43a');
        I.k(u, 0.42, s * 18.3, 0.18, 0.12, 0.08, s > 0 ? '#fff4d8' : '#ff4a32');
      }
    }
  const [lv, ly] = at(LS),
    ea = Math.atan2(-(ly - D) / ((K - D) * (K - D)), -lv / (W * W)); // tavanın o noktadaki içe dönük yönü
  for (let u = -HL + 3; u < HL; u += 6)
    for (const s of [-1, 1]) {
      // lamba: gövde ve ışıyan yüz
      const nz_ = s * Math.cos(ea),
        ny = Math.sin(ea),
        o = (e, t) => [ly + ny * e + Math.cos(ea) * -t, s * (lv + Math.cos(ea) * e + Math.sin(ea) * t)],
        p0 = o(0.34, -0.42),
        p1 = o(0.34, 0.42),
        c = [
          [u - 1.6, p0[0], p0[1]],
          [u + 1.6, p0[0], p0[1]],
          [u + 1.6, p1[0], p1[1]],
          [u - 1.6, p1[0], p1[1]],
        ];
      if (s < 0) c.reverse();
      I.d(...c, null, '#ffe6b8', [0, ny, nz_], [2.1, 2.1, 2.1, 2.1]);
      if (q > 1) for (const t of [-0.5, 0.5]) Y.k(u, o(0.14, t)[0] - 0.08, o(0.14, t)[1], 3.4, 0.16, 0.1, '#b9b4a8');
    }
  if (q)
    for (let u = -HL + 45; u < HL; u += 90)
      for (const s of [-1, 1]) {
        // jet fanlar, askıları ve susturucu halkaları
        const y = K - 3.6,
          z = s * 4.6;
        Y.s(u, y, z, 1.25, 5.2, '#7f8890', q > 1 ? 14 : 9);
        Y.s(u - 2.9, y, z, 1.42, 1, '#a7adb2', q > 1 ? 14 : 9);
        Y.s(u + 2.9, y, z, 1.42, 1, '#a7adb2', q > 1 ? 14 : 9);
        for (const x of [-1.8, 1.8]) Y.k(u + x, y + 1.1, z, 0.2, this.tavan(4.6) - y - 1, 0.2, '#5d6266');
      }
  for (let u = -HL + 75; u < HL; u += 150) {
    // şerit işaretleri köprüsü
    Y.k(u, 16.6, 0, 0.5, 0.5, 34, '#6a7075');
    Y.k(u, 17.7, 0, 0.35, 0.35, 33, '#6a7075');
    if (q > 1) for (let z = -16; z <= 16; z += 2.3) Y.k(u, 17, z, 0.16, 0.8, 0.16, '#6a7075');
    for (const s of [-1, 1])
      for (const v of [4.6, 9.4, 14.2]) {
        for (const e of [-1, 1]) Lv.l(u + e * 0.32, 15.3, s * v, 2.3, 2.3, v === 9.4 ? 2 : 3, 0, [e, 0]);
        Y.k(u, 14.1, s * v, 0.5, 2.5, 2.5, '#22262a');
      }
  }
  for (let u = -HL + 60; u < HL; u += 120)
    for (const s of [-1, 1]) {
      const z = s * (W - 0.12);
      Lv.l(u, 1.75, z, 2.4, 3.1, 3, 1, [0, -s]); // yeşil kapı
      Lv.l(u, 4.15, s * (W - 0.6), 2.2, 1.6, 0, 0, [0, -s]);
      Lv.l(u + 18, 2.3, z, 1.5, 1.9, 1, 0, [0, -s]);
      if (q) {
        // sokağa çıkık acil çıkış ışığı, yangın dolabı
        for (const e of [-1, 1]) Lv.l(u + e * 0.1 + 2.2, 6.6, s * (W - 1.1), 1.7, 1.7, 0, 0, [e, 0]);
        Y.k(u + 20.6, 0.9, s * (W - 0.25), 1.3, 1.5, 0.5, '#b5201c');
        I.k(u, 5.15, s * (W - 0.35), 2.6, 0.16, 0.3, '#4dff9a');
      }
    }
  G.esya = Y.pis().bit();
  // ---- ağız: dış kabuk, alın duvarı, saçak halkası, istinat duvarları
  Y = this.usta();
  const uv = (a, b) => [a / 16, b / 16],
    dis = (p, e) => [p[0] + (p[1] <= D ? e : (e * p[0]) / W), p[1] <= D ? p[1] : p[1] + (e * (p[1] - D)) / (K - D)];
  for (const f of [-1, 1]) {
    const X = (d) => f * (HL + d);
    for (const s of [-1, 1]) {
      for (let j = 1; j < kes.length; j++) {
        const a = kes[j - 1],
          b = kes[j],
          kz = f * s > 0,
          ekle = (A, B, E, F, t, c) => (kz ? Y.d(A, B, E, F, t, c) : Y.d(B, A, F, E, [t[1], t[0], t[3], t[2]], c));
        // saçak halkası: dışa taşan kemer (iç yüz, ön yüz, dış yüz)
        const a2 = dis(a, 2.4),
          b2 = dis(b, 2.4),
          p = (d, q_) => [X(d), q_[1], s * q_[0]];
        const L0 = a.s,
          L1 = b.s;
        ekle(p(9, a), p(-1, a), p(-1, b), p(9, b), [uv(0, L0), uv(10, L0), uv(10, L1), uv(0, L1)], '#8d877c');
        ekle(p(9, a2), p(9, a), p(9, b), p(9, b2), [uv(0, L0), uv(2.4, L0), uv(2.4, L1), uv(0, L1)], '#ffffff');
        ekle(p(-70, a2), p(9, a2), p(9, b2), p(-70, b2), [uv(0, L0), uv(79, L0), uv(79, L1), uv(0, L1)], '#e6e1d6');
        // kemer çevresinde kırmızı-beyaz uyarı kuşağı
        const t0 = dis(a, 0.25),
          t1 = dis(b, 0.25),
          t2 = dis(b, 1.7),
          t3 = dis(a, 1.7);
        ekle(p(9.06, t3), p(9.06, t0), p(9.06, t1), p(9.06, t2), [uv(0, 0), uv(1, 0), uv(1, 1), uv(0, 1)], Math.floor(b.s / 3.2) % 2 ? '#c8202a' : '#ffffff');
        // alın duvarı: kemerin üstünden duvar tepesine
        const ust = (z) => (z < 30 ? K + 17 : lerp(K + 17, 15, sstep(30, 78, z))),
          ap = p(0, a2),
          bp = p(0, b2);
        if (j > 1) {
          const ya = ust(a2[0]),
            yb = ust(b2[0]);
          ekle([X(0), ya, s * a2[0]], ap, bp, [X(0), yb, s * b2[0]], [uv(a2[0], ya), uv(a2[0], a2[1]), uv(b2[0], b2[1]), uv(b2[0], yb)], '#f4f0e6');
        }
      }
      // alın duvarının yan kanatları ve tepesi
      const y0 = W + 2.4,
        ust = (z) => (z < 30 ? K + 17 : lerp(K + 17, 15, sstep(30, 78, z))),
        n = 8;
      for (let i = 0; i < n; i++) {
        const z0 = lerp(y0, 80, i / n),
          z1 = lerp(y0, 80, (i + 1) / n),
          h0 = ust(z0),
          h1 = ust(z1),
          kz = f * s > 0;
        const c = [
            [X(0), -4, s * z1],
            [X(0), -4, s * z0],
            [X(0), h0, s * z0],
            [X(0), h1, s * z1],
          ],
          t = [uv(z1, -4), uv(z0, -4), uv(z0, h0), uv(z1, h1)];
        if (kz) Y.d(...c, t, '#f4f0e6');
        else Y.d(c[1], c[0], c[3], c[2], [t[1], t[0], t[3], t[2]], '#f4f0e6');
      }
      for (let i = 0; i < 12; i++) {
        // tepe hatılı
        const z0 = (i / 12) * 80,
          z1 = ((i + 1) / 12) * 80,
          h0 = ust(z0),
          h1 = ust(z1),
          q_ = (d, h, z) => [X(d), h, s * z],
          A = [q_(1.1, h0 - 1.6, z0), q_(1.1, h1 - 1.6, z1), q_(1.1, h1 + 0.9, z1), q_(1.1, h0 + 0.9, z0)],
          B = [q_(1.1, h0 + 0.9, z0), q_(1.1, h1 + 0.9, z1), q_(-2.6, h1 + 0.9, z1), q_(-2.6, h0 + 0.9, z0)],
          al = (z) => (z > W + 2 ? -4 : this.tavan(z, 2.4)),
          E = [q_(-2.6, al(z0), z0), q_(-2.6, h0 + 0.9, z0), q_(-2.6, h1 + 0.9, z1), q_(-2.6, al(z1), z1)];
        for (const M of [A, B, E]) {
          const kz = f * s < 0;
          const t = M.map((m) => uv(m[2], m[1] + m[0]));
          if (kz) Y.d(...M, t, '#ded8cb');
          else Y.d(M[0], M[3], M[2], M[1], [t[0], t[3], t[2], t[1]], '#ded8cb');
        }
      }
      // istinat duvarları: ağızdan dışa alçalarak uzaklaşır
      const g0 = [HL, 79],
        g1 = [HL + 150, 100];
      for (let i = 0; i < 6; i++) {
        const k = (t, y, d) => [f * lerp(g0[0], g1[0], t), y, s * (lerp(g0[1], g1[1], t) + d)],
          t0 = i / 6,
          t1 = (i + 1) / 6,
          h = (t) => lerp(15, 2.4, t),
          M = [k(t0, -3, 0), k(t1, -3, 0), k(t1, h(t1), 0), k(t0, h(t0), 0)],
          T2 = [k(t0, h(t0), 0), k(t1, h(t1), 0), k(t1, h(t1), 1.8), k(t0, h(t0), 1.8)],
          A2 = [k(t0, h(t0), 1.8), k(t1, h(t1), 1.8), k(t1, -3, 1.8), k(t0, -3, 1.8)];
        for (const Q of [M, T2, A2]) {
          const t = Q.map((m) => uv(m[0], m[1] + m[2]));
          if (f * s < 0) Y.d(...Q, t, '#ddd6c8');
          else Y.d(Q[0], Q[3], Q[2], Q[1], [t[0], t[3], t[2], t[1]], '#ddd6c8');
        }
        if (q) {
          // payandalar
          const c = k(t0 + 0.08, 0, -0.35);
          Y.k(c[0], -2, c[2], 1.4, h(t0 + 0.08) + 1.2, 0.9, '#cfc8ba', 16);
        }
      }
      if (q) {
        // işletme binası, trafo, direkler
        if (s > 0) {
          Y.k(f * (HL + 26), 0, 29.5, 16, 5.4, 6, '#efe9dc', 16);
          Y.k(f * (HL + 26), 5.4, 29.5, 17, 0.5, 7, '#8f8a80', 16);
        }
        for (let i = 0; i < 9; i++) {
          const u = f * (HL + 42 + i * 58),
            w = lerp(W, 6, sstep(HL + 330, HL + 610, Math.abs(u)));
          Y.k(u, 0, s * (w + 1.2), 0.32, 10.5, 0.32, '#6e7478', 16);
          Y.k(u, 10.3, s * (w - 0.6), 0.22, 0.22, 3.8, '#6e7478', 16);
          I.k(u, 10.12, s * (w - 2.2), 0.7, 0.16, 1.1, '#ffd9a0');
        }
        // korkuluk
        for (let i = 0; i < 10; i++) {
          const u = HL + 118 + i * 22,
            w0 = lerp(W, 6, sstep(HL + 330, HL + 610, u)) + 0.4;
          Y.k(f * (u + 11), 0.75, s * w0, 22, 0.34, 0.1, '#b9bec1', 16);
          Y.k(f * u, 0, s * (w0 + 0.12), 0.14, 0.9, 0.14, '#8c9296', 16);
        }
      }
    }
    // ağız çevresi ışıkları ve levhalar
    for (let i = 0; i < 26; i++) {
      const a = ((i + 0.5) / 26) * Math.PI,
        z = Math.cos(a) * (W + 1),
        y = D + Math.sin(a) * (K - D + 1);
      I.k(X(9.3), y - 0.3, z, 0.5, 0.6, 0.6, i % 2 ? '#ffffff' : '#ff3b2c');
    }
    Lv.l(X(1.3), K + 5.2, 32, 5.6, 5.6, 2, 0, [f, 0]);
    Lv.l(X(1.3), K + 5.2, -32, 5.6, 5.6, 2, 1, [f, 0]);
  }
  G.dis = Y.bit();
  G.isi = I.bit();
  G.lev = Lv.bit();
  // çarpma yüzeyleri
  const c = [],
    dq = (A, B, E, F) => c.push(...A, ...B, ...E, ...A, ...E, ...F),
    pk = pr.filter((p, i) => i < 2 || (i - 1) % 4 === 0);
  for (const s of [-1, 1]) {
    for (let u = -HL; u < HL; u += 60)
      for (let j = 1; j < pk.length; j++) {
        const a = pk[j - 1],
          b = pk[j],
          x0 = u ? u : u,
          x1 = Math.min(HL, u + 60);
        dq([x0, a[1], s * a[0]], [x1, a[1], s * a[0]], [x1, b[1], s * b[0]], [x0, b[1], s * b[0]]);
      }
    for (const f of [-1, 1]) {
      for (let j = 2; j < pk.length; j++) {
        const a = pk[j - 1],
          b = pk[j];
        dq([f * (HL + 9), a[1], s * a[0]], [f * (HL + 9), K + 17, s * a[0]], [f * (HL + 9), K + 17, s * b[0]], [f * (HL + 9), b[1], s * b[0]]);
        dq([f * HL, a[1], s * a[0]], [f * (HL + 9), a[1], s * a[0]], [f * (HL + 9), b[1], s * b[0]], [f * HL, b[1], s * b[0]]);
      }
      dq([f * HL, 0, s * W], [f * (HL + 9), 0, s * W], [f * (HL + 9), D, s * W], [f * HL, D, s * W]);
      dq([f * HL, 0, s * W], [f * HL, 0, s * 60], [f * HL, 30, s * 60], [f * HL, K + 17, s * W]);
      dq([f * HL, 0, s * 60], [f * HL, 0, s * 80], [f * HL, 15, s * 80], [f * HL, 30, s * 60]);
      dq([f * HL, 0, s * 79], [f * (HL + 150), 0, s * 100], [f * (HL + 150), 2.4, s * 100], [f * HL, 15, s * 79]);
    }
  }
  G.crp = new Float32Array(c);
  return (this.G = G);
};
// ---------- çizim
TN.kur = function () {
  if (!this.L.length) return;
  const T = GX.T,
    D = this.doku(),
    G = this.orgu(),
    M = {
      ic: new T.MeshBasicMaterial({ map: D.duvar, vertexColors: true, fog: false, side: T.DoubleSide }),
      yolI: new T.MeshBasicMaterial({ map: D.yolI, vertexColors: true, fog: false }),
      yolD: new T.MeshStandardMaterial({ map: D.yolD, vertexColors: true, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -20 }),
      esya: new T.MeshBasicMaterial({ vertexColors: true, fog: false }),
      isi: new T.MeshBasicMaterial({ vertexColors: true, fog: false, side: T.DoubleSide }),
      lev: new T.MeshBasicMaterial({ map: D.lev, vertexColors: true, fog: false }),
      dis: new T.MeshStandardMaterial({ map: D.beton, vertexColors: true, roughness: 0.94 }),
    };
  this.M = M;
  for (const t of this.L) {
    const g = (t.g = new T.Group());
    g.position.set(t.x, t.y, t.z);
    g.rotation.y = -t.th;
    for (const k of ['ic', 'yolI', 'yolD', 'esya', 'isi', 'lev', 'dis']) {
      const m = new T.Mesh(G[k], M[k]);
      m.name = 'tünel ' + k;
      m.castShadow = GX.hi && (k === 'ic' || k === 'dis');
      m.receiveShadow = k === 'dis' || k === 'yolD';
      g.add(m);
    }
    // ad levhası
    const yz = new T.MeshBasicMaterial({ map: this.yaziDoku(t.ad), fog: false });
    for (const f of [-1, 1]) {
      const m = new T.Mesh(new T.PlaneGeometry(46, 8.6), yz);
      m.position.set(f * (this.HL + 1.35), this.K + 11.2, 0);
      m.rotation.y = (f * Math.PI) / 2;
      g.add(m);
    }
    FW.g.add(g);
    g.updateMatrixWorld(true);
    // dünya yerine çevrilmiş çarpma yüzeyi
    const c = G.crp,
      a = new Float32Array(c.length);
    for (let i = 0; i < c.length; i += 3) {
      const [x, z] = this.dunya(t, c[i], c[i + 2]);
      a[i] = x;
      a[i + 1] = c[i + 1] + t.y;
      a[i + 2] = z;
    }
    CRP.ekle(a, 0, 0, 0);
  }
  this.araba();
  this.boya();
};
// gün ışığının ağızdan içeri sızması: saate göre
TN.boya = function () {
  if (!this.G || !this.L.length) return;
  const t = FW.key,
    d = t === 'gece' ? 0 : t === 'aksam' || t === 'safak' ? 0.55 : 1.25;
  for (const k of ['ic', 'yolI']) {
    const g = this.G[k],
      P = g.attributes.position,
      C = g.attributes.color;
    for (let i = 0; i < P.count; i++) {
      const q = d * Math.exp(-(this.HL - Math.abs(P.getX(i))) / 34),
        b = 0.92;
      C.setXYZ(i, b + q, b + q * 1.12, b + q * 1.32);
    }
    C.needsUpdate = true;
  }
  this.M.lev.color.setScalar(d > 1 ? 1 : 0.9);
  // gece ağız ve yol direklerin ışığında kalır
  for (const k of ['dis', 'yolD']) {
    const m = this.M[k];
    m.emissive.set('#ffd8ac');
    m.emissiveMap = m.map;
    m.emissiveIntensity = (t === 'gece' ? 0.12 : d < 1 ? 0.04 : 0) * (k === 'dis' ? 1 : 0.7);
    m.needsUpdate = true;
  }
};
// tünel trafiği: tek ağ, en yakın tünelde yürür
TN.araba = function () {
  const T = GX.T,
    n = GX.q === 'low' ? 10 : GX.hi ? 26 : 18,
    r = mulberry32(55),
    pis = (g) => {
      const N = g.attributes.normal,
        C = g.attributes.color;
      for (let i = 0; i < N.count; i++) {
        const k = Math.min(1, 0.45 + 0.5 * Math.max(0, N.getY(i)) + 0.18 * Math.abs(N.getZ(i))),
          l = C.getX(i) > 0.7 && C.getZ(i) < 0.2 ? 1.6 : k; // arka stop parlak kalır
        C.setXYZ(i, C.getX(i) * l, C.getY(i) * l * 0.9, C.getZ(i) * l * 0.76);
      }
      return g;
    },
    m = new T.MeshBasicMaterial({ vertexColors: true, fog: false }),
    c = new T.Color(),
    RN = ['#d9dadb', '#22262b', '#8d1a1c', '#1e3f78', '#a7abad', '#f0efe9', '#3c4a3e', '#c98a1e'];
  this.ar = ['oto', 'bus'].map((k, j) => {
    const N = j ? Math.round(n * 0.25) : n,
      o = new T.InstancedMesh(pis(KT.araba(k)), m, N);
    o.L = Array.from({ length: N }, (_, i) => {
      const y = i % 2 ? 1 : -1,
        s = j ? 2 : Math.floor(r() * 2);
      o.setColorAt(i, c.set(j ? ['#e8e6df', '#c03a2a', '#2f5e9a'][i % 3] : RN[Math.floor(r() * 8)]));
      return { y, v: y * [4.6, 9.4, 14.2][s], h: [31, 27, 22][s] + r() * 3, u: (i / N) * 2 * (this.HL + 560) };
    });
    o.frustumCulled = false;
    o.visible = false;
    FW.g.add(o);
    return o;
  });
};
TN.kare = function (dt) {
  if (!this.L.length || !this.ar) return;
  const C = GX.cam.position;
  let b = null,
    bd = 1e9;
  for (const t of this.L) {
    const d = Math.hypot(t.x - C.x, t.z - C.z);
    t.g.visible = d < 9000;
    if (d < bd) {
      bd = d;
      b = t;
    }
  }
  const ac = bd < 2300;
  this.fr = SN.C && SN.C.tn ? Math.max(0, (this.fr ?? 1) - dt * 0.9) : 1; // kazada trafik durur
  for (const o of this.ar) {
    o.visible = ac;
    if (!ac) continue;
    const m = this.m4 || (this.m4 = new GX.T.Matrix4()),
      q = this.q4 || (this.q4 = new GX.T.Quaternion()),
      e = this.e4 || (this.e4 = new GX.T.Vector3()),
      p = this.p4 || (this.p4 = new GX.T.Vector3()),
      Y = this.y4 || (this.y4 = new GX.T.Vector3(0, 1, 0)),
      B = this.HL + 560;
    o.L.forEach((w, i) => {
      w.u = (w.u + w.h * this.fr * dt) % (2 * B);
      const u = (w.u - B) * w.y,
        a = Math.abs(u),
        s = sstep(B, B - 60, a),
        dr = lerp(1, 0.24, sstep(this.HL + 330, this.HL + 610, a)),
        [x, z] = this.dunya(b, u, w.v * dr);
      m.compose(p.set(x, b.y + 0.2, z), q.setFromAxisAngle(Y, -b.th + (w.y > 0 ? 0 : Math.PI)), e.setScalar(Math.max(0.001, s)));
      o.setMatrixAt(i, m);
    });
    o.instanceMatrix.needsUpdate = true;
  }
};
// uçak içerideyken: karanlık, geçen lambalar, yankı, geçiş ödülü
TN.icerde = function (dt) {
  const a = FM.a;
  if (!a || !this.L.length) return;
  const t = this.ic(a.p),
    g0 = this.gc;
  this.kd = lerp(this.kd || 0, t ? 1 : 0, damp(t ? 9 : 5, dt));
  if (t && !g0) {
    const [u] = this.yerel(t, a.p.x, a.p.z, tnO);
    this.gc = { t, y: Math.sign(u) || 1, v: 0, n: 0, en: 1e9 };
    if (FM.on && !a.crash && a.spd > 20) AU.noiseHit('lowpass', 420, 0.7, 0.55, 1.1, 110);
  } else if (t && g0) {
    g0.v += a.spd * dt;
    g0.n += dt;
    g0.en = Math.min(g0.en, a.p.y - t.y);
    if (a.gnd) g0.yer = 1;
  } else if (!t && g0) {
    const [u] = this.yerel(g0.t, a.p.x, a.p.z, tnO);
    this.gc = null;
    if (!a.crash && FM.st === 'uc' && Math.abs(u) > this.HL - 5 && Math.sign(u) !== g0.y && g0.n > 0.4) {
      const v = g0.v / g0.n;
      this.son = { t: g0.t, v, z: GX.time, yer: g0.yer };
      AU.noiseHit('highpass', 900, 0.5, 0.5, 0.9, 300);
      this.odul(g0.t, v);
    }
  }
  // tavandaki en yakın lamba uçağın üstünden kayar
  if (this.kd > 0.02 && t && GX.lampA.visible) {
    const [u, v] = this.yerel(t, a.p.x, a.p.z, tnO),
      D = this.doku(),
      [lv, ly] = D.at(D.LS),
      k = Math.round((u - 3) / 6) * 6 + 3,
      s = v > 0 ? 1 : -1,
      [x, z] = this.dunya(t, k, s * lv * 0.8);
    GX.lampA.color.set('#ffcf8a');
    GX.lampA.position.set(x, t.y + ly - 1, z);
    GX.lampA.distance = 46;
    GX.lampA.intensity = 900 * this.kd;
    this.lm = 1;
  } else if (this.lm) {
    this.lm = 0;
    GX.lampA.distance = 30;
    GX.lampA.color.set('#ffb060');
  }
};
TN.odul = function (t, v) {
  if (GV.M || FM.mode === 'gorev') return;
  const st = (save.tunel = save.tunel || { n: 0, v: 0 }),
    p = Math.round((600 + v * 12) / 50) * 50;
  st.n++;
  st.v = Math.max(st.v, v);
  if (!save.admin) save.money += p;
  Store.changed();
  AU.coin(5);
  FHUD.say('Tünel geçildi! ' + UN.S(v) + ' · +' + fmt(p));
};
// görev rotası: iki tünelin en rahat sırası ve yönü; arası sabit yarıçaplı dönüş, düzlük, dönüş (uçağın rahat uçacağı en kısa yol)
TN.rota = function () {
  const HL = this.HL,
    YR = 1600,
    ADM = 150,
    T = this.L,
    U = (x) => ((x % TAU) + TAU) % TAU,
    V = (t, u, y) => {
      const [x, z] = this.dunya(t, u, 0);
      return V3(x, y, z);
    },
    // nokta dizisinin yüksekliği: arazinin 75 metre üstü, eğim sınırlı
    yuk = (L, y0, y1) => {
      const n = L.length - 1;
      L.forEach((p, i) => (p.y = Math.max(lerp(y0, y1, i / n), GK.top(p.x, p.z, 170) + 75)));
      for (let i = 1; i <= n; i++) L[i].y = Math.max(L[i].y, L[i - 1].y - ADM * 0.075);
      for (let i = n; i > 0; i--) L[i - 1].y = Math.max(L[i - 1].y, L[i].y - ADM * 0.075);
      return Math.max(0, L[0].y - y0) / 25 + Math.max(0, L[n].y - y1) / 12;
    };
  let b = null;
  for (const [t, q] of T.length > 1 ? [[T[0], T[1]], [T[1], T[0]]] : [[T[0], T[0]]])
    for (const f of [1, -1]) {
      const s = V(t, -f * (HL + 3700), 0),
        A = [];
      for (let u = 3700; u >= 1700; u -= ADM) A.push(V(t, -f * (HL + u), 0));
      const c0 = yuk(A, t.y + 230, t.y + 113) + Math.max(0, A[0].y - t.y - 330) / 60;
      for (const g of [1, -1]) {
        const h1 = Math.atan2(t.si * f, t.co * f),
          h2 = Math.atan2(q.si * g, q.co * g),
          E = V(t, f * (HL + 800), 0),
          Q = V(q, -g * (HL + 1700), 0);
        for (const s1 of [1, -1])
          for (const s2 of [1, -1]) {
            const ax = E.x - s1 * YR * Math.sin(h1),
              az = E.z + s1 * YR * Math.cos(h1),
              dx = Q.x - s2 * YR * Math.sin(h2) - ax,
              dz = Q.z + s2 * YR * Math.cos(h2) - az,
              d = Math.hypot(dx, dz),
              k = (YR * (s2 - s1)) / (d || 1);
            if (Math.abs(k) >= 1) continue;
            const w = Math.asin(k),
              ht = Math.atan2(dz, dx) - w,
              a1 = U(s1 * (ht - h1)),
              a2 = U(s2 * (h2 - ht)),
              dl = d * Math.cos(w),
              B1 = a1 > TAU - 0.02 ? 0 : a1,
              B2 = a2 > TAU - 0.02 ? 0 : a2,
              L = YR * (B1 + B2) + dl;
            if (b && c0 + L / 1500 > b.c) continue;
            const n = Math.max(2, Math.round(L / ADM)),
              Y = [];
            for (let i = 0; i <= n; i++) {
              let l = (L * i) / n,
                x = E.x,
                z = E.z;
              const l1 = YR * B1;
              if (l <= l1) {
                const h = h1 + (s1 * l) / YR;
                x = ax + s1 * YR * Math.sin(h);
                z = az - s1 * YR * Math.cos(h);
              } else {
                x = ax + s1 * YR * Math.sin(ht) + Math.cos(ht) * Math.min(dl, l - l1);
                z = az - s1 * YR * Math.cos(ht) + Math.sin(ht) * Math.min(dl, l - l1);
                l -= l1 + dl;
                if (l > 0) {
                  const h = ht + (s2 * l) / YR,
                    cx = Q.x - s2 * YR * Math.sin(h2),
                    cz = Q.z + s2 * YR * Math.cos(h2);
                  x = cx + s2 * YR * Math.sin(h);
                  z = cz - s2 * YR * Math.cos(h);
                }
              }
              Y.push(V3(x, 0, z));
            }
            const c = c0 + L / 1500 + (B1 + B2) * 0.6 + yuk(Y, t.y + 80, q.y + 113);
            if (!b || c < b.c) b = { c, a: t, b: q, f, g, s: A[0], h: h1, A, Y, L };
          }
      }
    }
  const { A, Y, g } = b,
    n = Math.max(1, Math.round(b.L / 1400));
  b.yol = Y;
  b.on = A;
  b.A = [A[A.length - 1].clone(), V(b.a, -b.f * (HL + 750), b.a.y + 55)];
  b.B = [];
  for (let i = 0; i <= n; i++) b.B.push(Y[Math.round((i * (Y.length - 1)) / n)].clone());
  b.B.push(V(b.b, -g * (HL + 750), b.b.y + 55));
  return b;
};
// içeride gök ışığı kısılır; dışarının ışığı kare sonunda geri gelir
TN.karart = function (ciz) {
  const k = this.kd || 0;
  if (k < 0.02) return ciz();
  const h = GX.hemi,
    s = GX.sun,
    h0 = h.intensity,
    s0 = s.intensity;
  h.intensity = h0 * (1 - 0.5 * k);
  s.intensity = s0 * (1 - k * (FM.inn ? 0.9 : GX.hi ? 0.35 : 0.8));
  try {
    ciz();
  } finally {
    h.intensity = h0;
    s.intensity = s0;
  }
};
// ---------- arazi gölgelendiricisi: tünel boşluğuna denk gelen toprak çizilmez
TN.glBas = function () {
  return 'uniform vec4 tA[' + this.L.length + '],tB[' + this.L.length + '];\n';
};
TN.gl = function () {
  return `for(int i=0;i<${this.L.length};i++){ vec2 t_=vwp.xz-tA[i].xy; float u_=abs(dot(t_,tA[i].zw)), v_=dot(t_,vec2(-tA[i].w,tA[i].z)); if(u_<${(this.HL + 1).toFixed(1)}&&abs(v_)<${(this.W + 1.6).toFixed(1)}&&vwp.y>tB[i].x-0.4){ float q_=v_/${(this.W + 1.6).toFixed(1)}; if(vwp.y<tB[i].x+${this.D.toFixed(1)}+${(this.K - this.D + 1.6).toFixed(1)}*sqrt(max(0.0,1.0-q_*q_))) discard; } }\n`;
};
TN.glU = function () {
  const T = GX.T;
  return {
    tA: { value: this.L.map((t) => new T.Vector4(t.x, t.z, t.co, t.si)) },
    tB: { value: this.L.map((t) => new T.Vector4(t.y, 0, 0, 0)) },
  };
};
// bu arazi parçası bir tünele değiyor mu
TN.deger = function (x0, x1, z0, z1) {
  return this.L.some((t) => {
    const r = this.HL + 60;
    return t.x > x0 - r && t.x < x1 + r && t.z > z0 - r && t.z < z1 + r;
  });
};
// ---------- bağlantılar
HK.on('frame', (dt) => {
  if (!FM.a || !FW.g || !TN.L.length) return;
  TN.adim(FM.a.p);
  TN.kare(dt);
  TN.icerde(dt);
});
