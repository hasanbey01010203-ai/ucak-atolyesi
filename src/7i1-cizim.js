// =====================================================================
//  TELEFON ÇİZİMLERİ: kişilerin yüzleri, fotoğraflar, çocuk resimleri
//  Hepsi tuvale çizilir; dışarıdan resim yok.
// =====================================================================
const TCZ = { yc: {}, sc: new Map() };
TCZ.tuval = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};
TCZ.gr = (g, x0, y0, x1, y1, R) => {
  const q = g.createLinearGradient(x0, y0, x1, y1);
  R.forEach((c, i) => q.addColorStop(i / (R.length - 1), c));
  return q;
};
TCZ.rg = (g, x, y, r, R) => {
  const q = g.createRadialGradient(x, y, 0, x, y, Math.max(0.01, r));
  R.forEach((c, i) => q.addColorStop(i / (R.length - 1), c));
  return q;
};
TCZ.rr = (g, x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};
TCZ.el = (g, x, y, a, b, c, rot) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.abs(a), Math.abs(b), rot || 0, 0, TAU);
  g.fill();
};
TCZ.po = (g, c, ...P) => {
  g.fillStyle = c;
  g.beginPath();
  for (let i = 0; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]);
  g.closePath();
  g.fill();
};
TCZ.ln = (g, c, w, ...P) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  for (let i = 0; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]);
  g.stroke();
};
// ---------- yüzler: ten, saç rengi, st saç biçimi, goz, ust kıyafet, bg arka plan
TCZ.Y = {
  hasan: { ten: '#dfa97f', sac: '#2a1d16', st: 'kaptan', goz: '#3b2a1c', ust: '#17223a', bg: ['#1b2741', '#c79a4e'], biyik: '#2f211a' },
  nazli: { ten: '#f1c6a2', sac: '#5a2d1b', st: 'uzun', goz: '#3f7350', ust: '#a32638', bg: ['#6b2a3a', '#e0a07a'], ruj: 1 },
  bc: { ten: '#e2ae84', sac: '#1d1714', st: 'daginik', goz: '#33241a', ust: '#2b2f3b', bg: ['#23283a', '#6f7fa8'], biyik: '#5b4334', ince: 1, kulak: 1 },
  oc: { ten: '#e8b78d', sac: '#4a2a17', st: 'kivir', goz: '#5a3b22', ust: '#c8202f', bg: ['#17492f', '#63b27a'], cil: 1, k: 1, cizgi: '#fff' },
  efe: { ten: '#efc29b', sac: '#33231a', st: 'yan', goz: '#2f4f79', ust: '#e8e3d6', bg: ['#174a5c', '#6cc0c9'], gozluk: '#22262e', k: 1 },
  kc: { ten: '#f2c7a0', sac: '#3b2417', st: 'kase', goz: '#3a2718', ust: '#3f9a57', bg: ['#a65a1b', '#f4c45c'], disk: 1, k: 2, mut: 0.95 },
  defne: { ten: '#f3caa6', sac: '#6d3b1f', st: 'orgu', goz: '#4c7a46', ust: '#e07ba0', bg: ['#7a3d78', '#f0a9c0'], cil: 1, k: 1, mut: 0.95 },
  yusuf: { ten: '#f6d0ae', sac: '#7a4a28', st: 'tutam', goz: '#46301e', ust: '#6fb0de', bg: ['#2f6da3', '#bfe3f4'], k: 3, yanak: 1, mut: 0.95 },
  anne: { ten: '#ecc3a0', sac: '#8a8f96', st: 'ortu', goz: '#4b3a2b', ust: '#4d5b76', bg: ['#4b3a5e', '#c9a9c9'], gozluk: '#8a6a3c', yas: 1 },
  dede: { ten: '#dcab84', sac: '#e4e2dc', st: 'kasket', goz: '#4a5a66', ust: '#5b4a38', bg: ['#3c3527', '#b9a271'], biyik: '#f1efe9', yas: 1, posb: 1 },
  kemal: { ten: '#d9a378', sac: '#20170f', st: 'sapka', goz: '#33251a', ust: '#d9822b', bg: ['#2e3338', '#8c98a3'], sakal: '#2b1e15' },
};
// g üstüne yüz çizer. s: yarım boy (daire yarıçapı). o: ag ağız 0-1, kp göz kırpma 0-1, eg eğim, mut mutluluk -1..1, bx bakış
TCZ.yuz = function (g, id, x, y, s, o) {
  const F = this.Y[id] || this.Y.hasan,
    E = this.el,
    q = o || {},
    k = F.k || 0,
    ag = q.ag || 0,
    mut = q.mut == null ? F.mut || 0.8 : q.mut,
    rx = 0.36 + k * 0.012,
    ry = 0.45 - k * 0.022,
    ko = 'rgba(70,25,5,.16)';
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = g.lineJoin = 'round';
  // gövde
  const w = k ? 0.62 - k * 0.03 : 0.76;
  if (!q.govdesiz) {
    g.fillStyle = F.ust;
    g.beginPath();
    g.moveTo(-w - 0.08, 1.25);
    g.bezierCurveTo(-w, 0.75, -w * 0.72, 0.6, -0.17, 0.52);
    g.lineTo(0.17, 0.52);
    g.bezierCurveTo(w * 0.72, 0.6, w, 0.75, w + 0.08, 1.25);
    g.fill();
    g.fillStyle = 'rgba(0,0,0,.13)';
    g.beginPath();
    g.moveTo(0.1, 0.55);
    g.bezierCurveTo(w * 0.72, 0.6, w, 0.75, w + 0.08, 1.25);
    g.lineTo(0.3, 1.25);
    g.fill();
    if (id === 'hasan') {
      this.po(g, '#f3f1ea', -0.16, 0.5, 0.16, 0.5, 0.11, 1.25, -0.11, 1.25);
      this.po(g, '#10141f', -0.045, 0.58, 0.045, 0.58, 0.065, 1.25, -0.065, 1.25);
      this.po(g, '#223052', -0.2, 0.5, -0.02, 0.98, -0.17, 1.25, -0.36, 0.72);
      this.po(g, '#1b2745', 0.2, 0.5, 0.02, 0.98, 0.17, 1.25, 0.36, 0.72);
      for (const d of [-1, 1]) for (const j of [0, 1, 2]) this.ln(g, '#e2bd70', 0.028, d * (0.42 + j * 0.07), 0.66 + j * 0.035, d * (0.46 + j * 0.07), 0.78 + j * 0.035);
    }
    if (F.cizgi) for (const d of [-0.4, -0.13, 0.14, 0.41]) this.po(g, F.cizgi, d - 0.045, 0.6 + Math.abs(d) * 0.3, d + 0.045, 0.6 + Math.abs(d) * 0.3, d + 0.055, 1.25, d - 0.055, 1.25);
    if (id === 'bc') {
      g.strokeStyle = '#d8dbe4';
      g.lineWidth = 0.025;
      for (const d of [-0.08, 0.08]) this.ln(g, '#d8dbe4', 0.025, d, 0.6, d * 1.2, 0.86);
      g.strokeStyle = '#3c4152';
      g.lineWidth = 0.1;
      g.beginPath();
      g.arc(0, 0.42, 0.27, 0.35, Math.PI - 0.35);
      g.stroke();
    }
    if (id === 'efe') {
      this.po(g, '#6fa8c9', -0.13, 0.52, 0.13, 0.52, 0, 0.9);
      this.ln(g, '#b9b3a2', 0.02, 0, 0.9, 0, 1.25);
      this.ln(g, '#c8202f', 0.03, 0.27, 0.8, 0.27, 0.95);
      this.ln(g, '#1f55c0', 0.03, 0.33, 0.8, 0.33, 0.95);
    }
    if (id === 'kc') {
      this.po(g, '#ffe28a', -0.18, 0.95, -0.1, 0.78, 0.04, 0.76, 0.16, 0.84, 0.13, 0.9, 0.05, 0.9, 0.06, 1.1, -0.2, 1.1);
      E(g, 0.06, 0.82, 0.016, 0.016, '#333');
    }
    if (id === 'defne') for (const d of [-0.33, -0.11, 0.11, 0.33]) E(g, d, 0.86 + Math.abs(d) * 0.2, 0.045, 0.045, '#fff3f7');
    if (id === 'yusuf') {
      E(g, 0, 0.62, 0.25, 0.2, '#fff');
      E(g, 0, 0.66, 0.06, 0.05, '#f0b13c');
    }
    if (id === 'kemal') {
      this.po(g, '#3a4250', -0.4, 0.6, -0.27, 0.57, -0.24, 1.25, -0.42, 1.25);
      this.po(g, '#3a4250', 0.4, 0.6, 0.27, 0.57, 0.24, 1.25, 0.42, 1.25);
      this.po(g, '#3a4250', -0.42, 0.9, 0.42, 0.9, 0.44, 1.25, -0.44, 1.25);
    }
    if (id === 'dede') {
      this.po(g, '#f0ece0', -0.16, 0.52, 0.16, 0.52, 0, 0.95);
      this.ln(g, '#3e3125', 0.03, 0, 0.95, 0, 1.25);
    }
    if (id === 'nazli') {
      g.fillStyle = F.ten;
      g.beginPath();
      g.moveTo(-0.17, 0.5);
      g.quadraticCurveTo(0, 0.86, 0.17, 0.5);
      g.fill();
      E(g, 0, 0.7, 0.028, 0.028, '#f0c65a');
    }
  }
  g.rotate(q.eg || 0);
  g.translate((q.bx || 0) * 0.03, q.zy || 0);
  // arka saç
  g.fillStyle = F.sac;
  if (F.st === 'uzun') {
    g.beginPath();
    g.moveTo(-0.4, -0.2);
    g.bezierCurveTo(-0.56, 0.12, -0.43, 0.36, -0.54, 0.62);
    g.bezierCurveTo(-0.6, 0.78, -0.46, 0.86, -0.36, 0.76);
    g.bezierCurveTo(-0.3, 0.84, -0.18, 0.78, -0.17, 0.55);
    g.lineTo(0.17, 0.55);
    g.bezierCurveTo(0.18, 0.78, 0.3, 0.84, 0.36, 0.76);
    g.bezierCurveTo(0.46, 0.86, 0.6, 0.78, 0.54, 0.62);
    g.bezierCurveTo(0.43, 0.36, 0.56, 0.12, 0.4, -0.2);
    g.fill();
  }
  if (F.st === 'orgu')
    for (const d of [-1, 1]) {
      const sal = (q.eg || 0) * -0.4;
      for (let i = 0; i < 4; i++) E(g, d * (0.43 + i * 0.035) + sal * i * 0.12, 0.12 + i * 0.13, 0.085 - i * 0.01, 0.085, F.sac);
      E(g, d * 0.42, 0.05, 0.06, 0.05, '#ffd23a');
      E(g, d * 0.55 + sal * 0.4, 0.6, 0.045, 0.06, F.sac);
    }
  // boyun, kulak
  g.fillStyle = F.ten;
  g.fillRect(-0.13, 0.3, 0.26, 0.27);
  g.fillStyle = ko;
  g.beginPath();
  g.ellipse(0, 0.4, 0.17, 0.1, 0, 0, Math.PI);
  g.fill();
  if (F.st !== 'ortu')
    for (const d of [-1, 1]) {
      E(g, d * rx, 0.06, 0.065, 0.09, F.ten);
      E(g, d * rx, 0.07, 0.03, 0.05, ko);
    }
  // kafa
  g.fillStyle = F.ten;
  g.beginPath();
  g.moveTo(-rx, -0.08);
  g.bezierCurveTo(-rx - 0.02, 0.24, -rx * 0.6, ry, 0, ry);
  g.bezierCurveTo(rx * 0.6, ry, rx + 0.02, 0.24, rx, -0.08);
  g.bezierCurveTo(rx, -0.62, -rx, -0.62, -rx, -0.08);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = 'rgba(120,50,15,.13)';
  g.beginPath();
  g.ellipse(0.36, 0.1, 0.22, 0.6, 0, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,240,215,.16)';
  g.beginPath();
  g.ellipse(-0.16, -0.12, 0.2, 0.3, 0, 0, TAU);
  g.fill();
  for (const d of [-1, 1]) E(g, d * 0.215, 0.165, 0.085, 0.055, F.yanak || k ? 'rgba(232,96,80,.32)' : 'rgba(220,90,70,.2)');
  if (F.sakal) {
    g.fillStyle = F.sakal;
    g.beginPath();
    g.moveTo(-0.4, 0.06);
    g.quadraticCurveTo(-0.27, 0.1, -0.2, 0.15);
    g.quadraticCurveTo(0, 0.09, 0.2, 0.15);
    g.quadraticCurveTo(0.27, 0.1, 0.4, 0.06);
    g.lineTo(0.4, 0.6);
    g.lineTo(-0.4, 0.6);
    g.fill();
  }
  g.restore();
  if (F.cil)
    for (const [a, b] of [
      [-0.22, 0.12],
      [-0.16, 0.15],
      [-0.25, 0.18],
      [0.22, 0.12],
      [0.16, 0.15],
      [0.25, 0.18],
    ])
      E(g, a, b, 0.011, 0.011, 'rgba(150,80,35,.6)');
  // gözler
  const gz = 0.052 + k * 0.006,
    kp = clamp(q.kp || 0, 0, 1);
  for (const d of [-1, 1]) {
    const ex = d * (0.145 + k * 0.004),
      ey = 0.035;
    if (kp > 0.75) {
      g.strokeStyle = '#3a2216';
      g.lineWidth = 0.022;
      g.beginPath();
      g.arc(ex, ey - 0.02, gz, 0.35, Math.PI - 0.35);
      g.stroke();
    } else {
      const a = gz * 1.35,
        b = gz * 1.12 * (1 - kp);
      E(g, ex, ey, a, b, '#fdfbf6');
      g.save();
      g.beginPath();
      g.ellipse(ex, ey, a, b, 0, 0, TAU);
      g.clip();
      E(g, ex + (q.bx || 0) * 0.02, ey + 0.004, gz * 0.8, gz * 0.8, F.goz);
      E(g, ex + (q.bx || 0) * 0.02, ey + 0.004, gz * 0.42, gz * 0.42, '#120c08');
      g.restore();
      E(g, ex + 0.016, ey - 0.018, 0.013, 0.013, '#fff');
      g.strokeStyle = F.ruj ? '#2a120c' : '#4a2a1a';
      g.lineWidth = F.ruj ? 0.026 : 0.017;
      g.beginPath();
      g.ellipse(ex, ey, a, b, 0, Math.PI + 0.12, TAU - 0.12);
      g.stroke();
      if (F.ruj) this.ln(g, '#2a120c', 0.018, ex + d * a, ey - 0.012, ex + d * (a + 0.028), ey - 0.038);
    }
    // kaş
    g.strokeStyle = F.st === 'ortu' ? '#8d7f74' : F.st === 'kasket' ? '#eae7de' : F.sac;
    g.lineWidth = F.ruj ? 0.022 : F.posb ? 0.045 : k ? 0.024 : 0.036;
    g.beginPath();
    g.moveTo(ex - d * 0.065, -0.075 - mut * 0.012 + (mut < 0 ? -0.025 : 0));
    g.quadraticCurveTo(ex + d * 0.02, -0.105 - mut * 0.015, ex + d * 0.082, -0.066 + (mut < 0 ? 0.015 : 0));
    g.stroke();
  }
  // burun
  g.strokeStyle = 'rgba(120,60,25,.55)';
  g.lineWidth = 0.02;
  g.beginPath();
  g.moveTo(-0.032 - (F.yas ? 0.012 : 0), 0.145);
  g.quadraticCurveTo(0, 0.178 + (F.yas ? 0.012 : 0), 0.032 + (F.yas ? 0.012 : 0), 0.145);
  g.stroke();
  if (F.yas)
    for (const d of [-1, 1]) {
      g.strokeStyle = 'rgba(120,60,25,.3)';
      g.lineWidth = 0.013;
      g.beginPath();
      g.moveTo(d * 0.24, 0.03);
      g.lineTo(d * 0.29, 0.01);
      g.moveTo(d * 0.24, 0.055);
      g.lineTo(d * 0.29, 0.065);
      g.moveTo(d * 0.1, 0.17);
      g.quadraticCurveTo(d * 0.18, 0.21, d * 0.165, 0.29);
      g.stroke();
    }
  // ağız
  const my = 0.262,
    mw = 0.1 + mut * 0.03 + (k ? 0.005 : 0);
  if (ag > 0.08 || mut > 0.85) {
    const h = Math.max(ag * 0.115, mut > 0.85 ? 0.062 : 0);
    g.fillStyle = '#6b1f1c';
    g.beginPath();
    g.moveTo(-mw, my - 0.012);
    g.quadraticCurveTo(0, my + 0.012, mw, my - 0.012);
    g.quadraticCurveTo(mw * 0.75, my + h * 1.35, 0, my + h * 1.35);
    g.quadraticCurveTo(-mw * 0.75, my + h * 1.35, -mw, my - 0.012);
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = '#fbf8f0';
    if (F.disk) {
      g.fillRect(-0.09, my - 0.02, 0.055, 0.045);
      g.fillRect(0.022, my - 0.02, 0.055, 0.045);
    } else g.fillRect(-0.08, my - 0.02, 0.16, 0.04);
    E(g, 0, my + h * 1.35, 0.055, h * 0.45, '#d8685e');
    g.restore();
  } else {
    g.strokeStyle = F.ruj ? '#b1322f' : '#8f4434';
    g.lineWidth = F.ruj ? 0.036 : 0.024;
    g.beginPath();
    g.moveTo(-mw, my);
    g.quadraticCurveTo(0, my + mut * 0.092, mw, my);
    g.stroke();
  }
  if (F.biyik) {
    g.strokeStyle = g.fillStyle = F.biyik;
    if (F.ince) {
      g.globalAlpha = 0.45;
      this.ln(g, F.biyik, 0.02, -0.075, 0.222, -0.01, 0.212);
      this.ln(g, F.biyik, 0.02, 0.075, 0.222, 0.01, 0.212);
      g.globalAlpha = 1;
    } else {
      const b = F.posb ? 1.55 : 1;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(0, 0.187);
        g.bezierCurveTo(d * 0.06, 0.17, d * 0.12 * b, 0.2, d * 0.135 * b, 0.235 + 0.02 * b);
        g.bezierCurveTo(d * 0.09, 0.235 + 0.02 * b, d * 0.05, 0.245, 0, 0.226 + (b > 1 ? 0.02 : 0));
        g.fill();
      }
    }
  }
  // ön saç ve şapkalar
  g.fillStyle = F.sac;
  g.beginPath();
  if (F.st === 'uzun') {
    g.moveTo(-0.4, 0.16);
    g.bezierCurveTo(-0.44, -0.3, -0.36, -0.56, 0, -0.56);
    g.bezierCurveTo(0.4, -0.56, 0.46, -0.26, 0.4, 0.16);
    g.bezierCurveTo(0.36, -0.1, 0.27, -0.24, 0.06, -0.31);
    g.bezierCurveTo(-0.1, -0.2, -0.33, -0.16, -0.4, 0.16);
    g.fill();
    g.strokeStyle = 'rgba(255,190,130,.28)';
    g.lineWidth = 0.028;
    g.beginPath();
    g.moveTo(0.08, -0.46);
    g.quadraticCurveTo(0.31, -0.38, 0.38, -0.08);
    g.moveTo(-0.02, -0.45);
    g.quadraticCurveTo(-0.24, -0.4, -0.34, -0.16);
    g.stroke();
  } else if (F.st === 'daginik') {
    g.moveTo(-0.4, 0.02);
    for (const [a, b] of [
      [-0.45, -0.22],
      [-0.4, -0.3],
      [-0.44, -0.44],
      [-0.28, -0.46],
      [-0.27, -0.6],
      [-0.1, -0.53],
      [0.02, -0.65],
      [0.12, -0.53],
      [0.3, -0.59],
      [0.29, -0.45],
      [0.45, -0.42],
      [0.4, -0.25],
      [0.45, -0.15],
      [0.38, 0.03],
      [0.34, -0.14],
      [0.24, -0.27],
      [0.16, -0.17],
      [0.08, -0.29],
      [-0.02, -0.18],
      [-0.11, -0.3],
      [-0.2, -0.17],
      [-0.3, -0.25],
      [-0.35, -0.1],
    ])
      g.lineTo(a, b);
    g.fill();
  } else if (F.st === 'kivir') {
    for (const [a, b, r] of [
      [-0.34, -0.14, 0.11],
      [-0.33, -0.3, 0.13],
      [-0.2, -0.42, 0.15],
      [0, -0.48, 0.16],
      [0.2, -0.42, 0.15],
      [0.33, -0.3, 0.13],
      [0.34, -0.14, 0.11],
      [-0.1, -0.31, 0.12],
      [0.12, -0.31, 0.12],
      [-0.24, -0.26, 0.1],
      [0.25, -0.26, 0.1],
    ])
      E(g, a, b, r, r, F.sac);
    g.strokeStyle = 'rgba(255,190,130,.2)';
    g.lineWidth = 0.02;
    for (const [a, b] of [
      [-0.2, -0.44],
      [0, -0.5],
      [0.2, -0.44],
      [-0.1, -0.31],
      [0.12, -0.32],
    ]) {
      g.beginPath();
      g.arc(a, b, 0.07, 3.4, 5.6);
      g.stroke();
    }
  } else if (F.st === 'yan') {
    g.moveTo(-0.385, 0.03);
    g.bezierCurveTo(-0.43, -0.3, -0.36, -0.53, 0, -0.54);
    g.bezierCurveTo(0.36, -0.54, 0.42, -0.3, 0.385, 0.03);
    g.bezierCurveTo(0.35, -0.08, 0.36, -0.15, 0.33, -0.2);
    g.bezierCurveTo(0.12, -0.16, -0.06, -0.22, -0.17, -0.35);
    g.bezierCurveTo(-0.22, -0.24, -0.35, -0.18, -0.385, 0.03);
    g.fill();
    g.strokeStyle = 'rgba(255,220,180,.25)';
    g.lineWidth = 0.02;
    g.beginPath();
    g.moveTo(-0.16, -0.36);
    g.quadraticCurveTo(0, -0.5, 0.25, -0.44);
    g.stroke();
  } else if (F.st === 'kase') {
    g.moveTo(-0.41, 0.06);
    g.bezierCurveTo(-0.47, -0.36, -0.32, -0.55, 0, -0.55);
    g.bezierCurveTo(0.32, -0.55, 0.47, -0.36, 0.41, 0.06);
    g.quadraticCurveTo(0.36, 0, 0.34, -0.12);
    g.quadraticCurveTo(0, -0.18, -0.34, -0.12);
    g.quadraticCurveTo(-0.36, 0, -0.41, 0.06);
    g.fill();
    g.strokeStyle = 'rgba(255,210,150,.35)';
    g.lineWidth = 0.035;
    g.beginPath();
    g.arc(0, -0.12, 0.33, 3.7, 5.2);
    g.stroke();
  } else if (F.st === 'orgu') {
    g.moveTo(-0.4, 0.08);
    g.bezierCurveTo(-0.45, -0.34, -0.32, -0.54, 0, -0.54);
    g.bezierCurveTo(0.32, -0.54, 0.45, -0.34, 0.4, 0.08);
    g.bezierCurveTo(0.34, -0.1, 0.2, -0.24, 0, -0.33);
    g.bezierCurveTo(-0.2, -0.24, -0.34, -0.1, -0.4, 0.08);
    g.fill();
    this.ln(g, 'rgba(255,220,180,.4)', 0.014, 0, -0.53, 0, -0.33);
  } else if (F.st === 'tutam') {
    g.globalAlpha = 0.5;
    g.moveTo(-0.38, -0.05);
    g.bezierCurveTo(-0.42, -0.4, -0.28, -0.52, 0, -0.52);
    g.bezierCurveTo(0.28, -0.52, 0.42, -0.4, 0.38, -0.05);
    g.bezierCurveTo(0.3, -0.27, 0.15, -0.32, 0, -0.32);
    g.bezierCurveTo(-0.15, -0.32, -0.3, -0.27, -0.38, -0.05);
    g.fill();
    g.globalAlpha = 1;
    g.strokeStyle = F.sac;
    g.lineWidth = 0.045;
    g.beginPath();
    g.moveTo(-0.03, -0.5);
    g.bezierCurveTo(-0.12, -0.7, 0.08, -0.74, 0.1, -0.62);
    g.moveTo(0.02, -0.5);
    g.bezierCurveTo(0.03, -0.62, 0.16, -0.6, 0.17, -0.54);
    g.stroke();
  } else if (F.st === 'ortu') {
    g.fillStyle = '#efe6f2';
    g.moveTo(-0.16, 0.6);
    g.bezierCurveTo(-0.62, 0.4, -0.55, -0.62, 0, -0.62);
    g.bezierCurveTo(0.55, -0.62, 0.62, 0.4, 0.16, 0.6);
    g.lineTo(0, 0.5);
    g.bezierCurveTo(0.42, 0.4, 0.44, -0.36, 0, -0.4);
    g.bezierCurveTo(-0.44, -0.36, -0.42, 0.4, 0, 0.5);
    g.closePath();
    g.fill('evenodd');
    this.po(g, '#e2d5e8', -0.1, 0.5, 0.12, 0.5, 0.26, 0.86, -0.02, 0.72, -0.2, 0.9);
    for (const [a, b] of [
      [-0.4, -0.2],
      [-0.44, 0.08],
      [-0.27, -0.44],
      [-0.02, -0.52],
      [0.25, -0.45],
      [0.41, -0.2],
      [0.44, 0.09],
      [-0.34, 0.34],
      [0.34, 0.34],
      [0.14, 0.66],
    ]) {
      for (let i = 0; i < 5; i++) E(g, a + Math.cos(i * 1.257) * 0.028, b + Math.sin(i * 1.257) * 0.028, 0.019, 0.019, '#9d5fb0');
      E(g, a, b, 0.015, 0.015, '#f3cd5a');
    }
  } else if (F.st === 'kasket' || F.st === 'sapka' || F.st === 'kaptan') {
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(d * 0.37, 0.05);
      g.quadraticCurveTo(d * 0.42, -0.12, d * 0.37, -0.24);
      g.lineTo(d * 0.27, -0.24);
      g.quadraticCurveTo(d * 0.33, -0.1, d * 0.33, 0.02);
      g.fill();
    }
    if (F.st === 'kasket') {
      g.fillStyle = this.gr(g, -0.5, -0.6, 0.5, -0.2, ['#8d7a5c', '#5e4f3a']);
      g.beginPath();
      g.moveTo(-0.45, -0.2);
      g.bezierCurveTo(-0.56, -0.5, -0.2, -0.68, 0.06, -0.64);
      g.bezierCurveTo(0.42, -0.62, 0.56, -0.38, 0.45, -0.2);
      g.quadraticCurveTo(0, -0.32, -0.45, -0.2);
      g.fill();
      g.fillStyle = '#4b3e2d';
      g.beginPath();
      g.moveTo(-0.42, -0.2);
      g.quadraticCurveTo(0, -0.36, 0.42, -0.2);
      g.quadraticCurveTo(0, -0.11, -0.42, -0.2);
      g.fill();
      g.strokeStyle = 'rgba(255,240,210,.16)';
      g.lineWidth = 0.012;
      for (let i = -3; i < 4; i++) {
        g.beginPath();
        g.moveTo(i * 0.12, -0.6);
        g.lineTo(i * 0.14, -0.3);
        g.stroke();
      }
    } else if (F.st === 'sapka') {
      g.fillStyle = '#d9822b';
      g.beginPath();
      g.moveTo(-0.4, -0.18);
      g.bezierCurveTo(-0.42, -0.68, 0.42, -0.68, 0.4, -0.18);
      g.quadraticCurveTo(0, -0.3, -0.4, -0.18);
      g.fill();
      g.fillStyle = '#b5651a';
      g.beginPath();
      g.moveTo(-0.36, -0.2);
      g.quadraticCurveTo(0, -0.37, 0.36, -0.2);
      g.quadraticCurveTo(0, -0.08, -0.36, -0.2);
      g.fill();
      E(g, 0, -0.42, 0.09, 0.09, '#fff4e2');
      g.save();
      g.translate(0, -0.42);
      this.ucakUst(g, 0, 0, 0.15, '#2e3338');
      g.restore();
    } else {
      // kaptan şapkası
      g.fillStyle = this.gr(g, 0, -0.75, 0, -0.35, ['#f8f6f0', '#cfcabc']);
      g.beginPath();
      g.moveTo(-0.38, -0.36);
      g.bezierCurveTo(-0.74, -0.52, -0.5, -0.76, 0, -0.76);
      g.bezierCurveTo(0.5, -0.76, 0.74, -0.52, 0.38, -0.36);
      g.fill();
      this.po(g, '#141b2c', -0.39, -0.4, 0.39, -0.4, 0.38, -0.2, -0.38, -0.2);
      this.ln(g, '#e2bd70', 0.03, -0.37, -0.25, 0.37, -0.25);
      g.fillStyle = '#0c1018';
      g.beginPath();
      g.moveTo(-0.38, -0.21);
      g.quadraticCurveTo(0, -0.32, 0.38, -0.21);
      g.quadraticCurveTo(0, -0.03, -0.38, -0.21);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.35)';
      g.lineWidth = 0.02;
      g.beginPath();
      g.moveTo(-0.24, -0.17);
      g.quadraticCurveTo(0, -0.1, 0.18, -0.16);
      g.stroke();
      E(g, 0, -0.45, 0.065, 0.075, '#e2bd70');
      this.po(g, '#e2bd70', -0.24, -0.5, 0.24, -0.5, 0.1, -0.43, -0.1, -0.43);
      E(g, 0, -0.45, 0.032, 0.038, '#a32638');
    }
  }
  if (F.gozluk) {
    g.strokeStyle = F.gozluk;
    g.lineWidth = 0.026;
    for (const d of [-1, 1]) {
      this.rr(g, d * 0.15 - 0.105, -0.045, 0.21, 0.165, 0.07);
      g.fillStyle = 'rgba(220,240,255,.16)';
      g.fill();
      g.stroke();
      this.ln(g, F.gozluk, 0.024, d * 0.255, 0.01, d * 0.35, -0.01);
    }
    this.ln(g, F.gozluk, 0.024, -0.045, 0.02, 0.045, 0.02);
  }
  if (F.kulak) {
    g.strokeStyle = '#c9a45c';
    g.lineWidth = 0.05;
    g.beginPath();
    g.arc(0, -0.03, 0.47, Math.PI + 0.08, TAU - 0.08);
    g.stroke();
    for (const d of [-1, 1]) {
      this.rr(g, d * 0.43 - 0.065, -0.1, 0.13, 0.25, 0.06);
      g.fillStyle = '#20242f';
      g.fill();
      E(g, d * 0.45, 0.025, 0.028, 0.07, '#c9a45c');
    }
  }
  g.restore();
};
// kişi ya da grup resmi: daire içine çizilir, bir kez hazırlanır
TCZ.pp = function (id) {
  if (this.yc[id]) return this.yc[id];
  const S = 132,
    c = this.tuval(S, S),
    g = c.getContext('2d');
  const G = { ailem: ['nazli', 'dede', 'defne', 'yusuf'], cihan: ['bc', 'oc', 'efe', 'kc'] }[id];
  if (G) {
    G.forEach((k, i) => {
      const x = (i % 2) * 66,
        y = (i >> 1) * 66,
        F = this.Y[k];
      g.save();
      g.beginPath();
      g.rect(x, y, 66, 66);
      g.clip();
      g.fillStyle = this.gr(g, x, y, x + 66, y + 66, F.bg);
      g.fillRect(x, y, 66, 66);
      this.yuz(g, k, x + 33 + (i % 2 ? -4 : 4), y + 37, 38);
      g.restore();
    });
    g.fillStyle = 'rgba(9,12,19,.85)';
    g.fillRect(65, 0, 2, S);
    g.fillRect(0, 65, S, 2);
  } else if (this.Y[id]) {
    const F = this.Y[id];
    g.fillStyle = this.gr(g, 0, 0, S, S, F.bg);
    g.fillRect(0, 0, S, S);
    g.fillStyle = this.rg(g, 44, 34, 90, ['rgba(255,255,255,.28)', 'rgba(255,255,255,0)']);
    g.fillRect(0, 0, S, S);
    this.yuz(g, id, 66, 74, 74);
  } else {
    const H = (TELD.IGK[id] || {}).pp || ['#23304a', '#c79a4e', 'ucak'];
    g.fillStyle = this.gr(g, 0, 0, S, S, [H[0], H[1]]);
    g.fillRect(0, 0, S, S);
    g.fillStyle = this.rg(g, 40, 26, 96, ['rgba(255,255,255,.3)', 'rgba(255,255,255,0)']);
    g.fillRect(0, 0, S, S);
    g.save();
    g.translate(66, 66);
    this.simge(g, H[2]);
    g.restore();
  }
  return (this.yc[id] = c.toDataURL('image/png'));
};
// hayali hesapların amblemleri (merkez 0,0; yaklaşık ±40)
TCZ.simge = function (g, k) {
  const E = this.el,
    F = '#fbf4e4';
  g.lineCap = g.lineJoin = 'round';
  if (k === 'bulut') {
    this.bulut(g, 0, 12, 30, F, 3);
  } else if (k === 'kule') {
    this.po(g, F, -8, 40, -6, -6, 6, -6, 8, 40);
    this.po(g, F, -20, -8, -25, -26, 25, -26, 20, -8);
    this.po(g, '#23304a', -19, -12, -22, -22, 22, -22, 19, -12);
    this.ln(g, F, 3, 0, -26, 0, -40);
    E(g, 0, -41, 4, 4, '#e0483a');
  } else if (k === 'kahve') {
    this.po(g, F, -24, -12, 18, -12, 13, 26, -19, 26);
    g.strokeStyle = F;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(18, 4, 10, -1.3, 1.5);
    g.stroke();
    g.lineWidth = 4;
    for (const x of [-12, 4]) {
      g.beginPath();
      g.moveTo(x, -20);
      g.bezierCurveTo(x - 8, -28, x + 8, -32, x, -40);
      g.stroke();
    }
  } else if (k === 'anahtar') {
    g.rotate(0.7);
    this.rr(g, -6, -16, 12, 54, 6);
    g.fillStyle = F;
    g.fill();
    g.strokeStyle = F;
    g.lineWidth = 11;
    g.beginPath();
    g.arc(0, -24, 13, 0.9 - Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.6 + 0.0);
    g.stroke();
  } else if (k === 'planor') {
    g.rotate(-0.3);
    this.po(g, F, -44, -5, 44, -9, 44, -5, 6, 3, -44, -1);
    this.po(g, F, -4, -14, 5, -14, 3, 32, -1, 32);
    this.po(g, F, -12, 28, 14, 28, 14, 33, -12, 33);
  } else if (k === 'pist') {
    this.po(g, '#2b323d', -34, 40, -7, -34, 7, -34, 34, 40);
    for (let i = 0; i < 4; i++) {
      const y = -26 + i * 18;
      this.po(g, F, -1.5 - i, y, 1.5 + i, y, 2 + i, y + 8 + i, -2 - i, y + 8 + i);
    }
  } else if (k === 'yumak') {
    E(g, 0, 4, 30, 30, F);
    g.strokeStyle = '#b3486a';
    g.lineWidth = 3;
    for (let i = -2; i < 3; i++) {
      g.beginPath();
      g.ellipse(0, 4, 29, 6 + Math.abs(i) * 9, i * 0.5, 0, TAU);
      g.stroke();
    }
  } else if (k === 'dunya') {
    E(g, 0, 0, 34, 34, F);
    g.strokeStyle = '#1f5c7a';
    g.lineWidth = 3;
    for (const a of [12, 25]) {
      g.beginPath();
      g.ellipse(0, 0, a, 33, 0, 0, TAU);
      g.stroke();
    }
    for (const y of [-15, 0, 15]) this.ln(g, '#1f5c7a', 3, -Math.sqrt(1089 - y * y), y, Math.sqrt(1089 - y * y), y);
  } else {
    g.rotate(0.6);
    this.ucakUst(g, 0, 0, 78, F);
  }
};
// ---------- uçak silüetleri
TCZ.ucakUst = function (g, x, y, L, c) {
  g.save();
  g.translate(x, y);
  g.scale(L, L);
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(0, -0.5);
  g.quadraticCurveTo(0.055, -0.42, 0.055, -0.2);
  g.lineTo(0.055, -0.1);
  g.lineTo(0.48, 0.16);
  g.lineTo(0.48, 0.23);
  g.lineTo(0.055, 0.11);
  g.lineTo(0.045, 0.34);
  g.lineTo(0.18, 0.44);
  g.lineTo(0.18, 0.49);
  g.lineTo(0, 0.45);
  g.lineTo(-0.18, 0.49);
  g.lineTo(-0.18, 0.44);
  g.lineTo(-0.045, 0.34);
  g.lineTo(-0.055, 0.11);
  g.lineTo(-0.48, 0.23);
  g.lineTo(-0.48, 0.16);
  g.lineTo(-0.055, -0.1);
  g.lineTo(-0.055, -0.2);
  g.quadraticCurveTo(-0.055, -0.42, 0, -0.5);
  g.fill();
  g.restore();
};
// yandan yolcu uçağı, burnu sağda; L boy, a açı, o: g gövde rengi, ks kuşak rengi, tk tekerlek, isik gece
TCZ.ucakYan = function (g, x, y, L, a, o) {
  const q = Object.assign({ g: '#f4f2ec', ks: '#c8202f', alt: '#b9bfc9' }, o || {});
  g.save();
  g.translate(x, y);
  g.rotate(a || 0);
  g.scale(L, L);
  // arka kanat ve kuyruk
  this.po(g, q.sil || '#aab1bd', 0.02, 0.0, -0.13, -0.13, -0.17, -0.13, -0.09, 0.0);
  g.fillStyle = q.sil || this.gr(g, -0.5, -0.24, -0.36, 0, [q.ks, q.ks, '#7d1420']);
  g.beginPath();
  g.moveTo(-0.33, -0.05);
  g.lineTo(-0.44, -0.225);
  g.lineTo(-0.5, -0.225);
  g.lineTo(-0.465, -0.03);
  g.fill();
  // gövde
  g.fillStyle = q.sil || this.gr(g, 0, -0.06, 0, 0.06, ['#fff', q.g, q.g, q.alt]);
  g.beginPath();
  g.moveTo(0.5, 0.018);
  g.bezierCurveTo(0.47, -0.035, 0.42, -0.053, 0.35, -0.055);
  g.lineTo(-0.33, -0.055);
  g.quadraticCurveTo(-0.45, -0.045, -0.5, -0.028);
  g.quadraticCurveTo(-0.42, 0.03, -0.28, 0.05);
  g.lineTo(0.35, 0.05);
  g.quadraticCurveTo(0.47, 0.05, 0.5, 0.018);
  g.fill();
  if (!q.sil) {
    g.fillStyle = q.ks;
    g.beginPath();
    g.moveTo(0.49, 0.026);
    g.lineTo(-0.36, 0.022);
    g.lineTo(-0.46, -0.004);
    g.lineTo(-0.36, 0.031);
    g.lineTo(0.47, 0.036);
    g.fill();
    g.fillStyle = q.isik ? '#ffe6a6' : '#27303d';
    for (let i = 0; i < 26; i++) g.fillRect(0.34 - i * 0.0245, -0.022, 0.011, 0.017);
    this.po(g, q.isik ? '#ffe6a6' : '#27303d', 0.43, -0.032, 0.462, -0.016, 0.405, -0.016, 0.405, -0.034);
  }
  // ön kanat, motor
  g.fillStyle = q.sil || '#8e97a5';
  g.beginPath();
  g.ellipse(0.06, 0.066, 0.055, 0.025, 0, 0, TAU);
  g.fill();
  if (!q.sil) this.el(g, 0.108, 0.066, 0.009, 0.023, '#2a323e');
  g.fillStyle = q.sil || this.gr(g, 0, 0.02, 0, 0.13, ['#dfe3ea', '#98a1af']);
  g.beginPath();
  g.moveTo(0.1, 0.02);
  g.lineTo(-0.13, 0.135);
  g.lineTo(-0.185, 0.135);
  g.lineTo(-0.08, 0.02);
  g.fill();
  this.po(g, q.sil || '#c6ccd6', -0.38, -0.025, -0.48, 0.012, -0.505, 0.012, -0.455, -0.03);
  if (q.tk)
    for (const [tx, r] of [
      [0.33, 0.017],
      [-0.06, 0.023],
      [-0.11, 0.023],
    ]) {
      this.ln(g, '#707985', 0.009, tx, 0.045, tx, 0.1);
      this.el(g, tx, 0.105, r, r, '#1a1d22');
      this.el(g, tx, 0.105, r * 0.4, r * 0.4, '#b9bfc9');
    }
  g.restore();
};
// yandan pervaneli küçük uçak
TCZ.pirpir = function (g, x, y, L, a, o) {
  const q = Object.assign({ g: '#f4f2ec', ks: '#c8202f' }, o || {});
  g.save();
  g.translate(x, y);
  g.rotate(a || 0);
  g.scale(L, L);
  this.po(g, q.ks, -0.34, -0.04, -0.46, -0.2, -0.52, -0.2, -0.47, 0);
  g.fillStyle = this.gr(g, 0, -0.1, 0, 0.1, ['#fff', q.g, '#b3b9c3']);
  g.beginPath();
  g.moveTo(0.4, -0.045);
  g.lineTo(0.2, -0.06);
  g.lineTo(0.1, -0.145);
  g.lineTo(-0.1, -0.145);
  g.lineTo(-0.24, -0.055);
  g.lineTo(-0.5, -0.02);
  g.lineTo(-0.48, 0.02);
  g.lineTo(-0.12, 0.08);
  g.lineTo(0.3, 0.08);
  g.quadraticCurveTo(0.42, 0.06, 0.4, -0.045);
  g.fill();
  this.po(g, '#31404f', 0.17, -0.06, 0.09, -0.13, 0.0, -0.13, 0.0, -0.06);
  this.po(g, '#31404f', -0.02, -0.06, -0.02, -0.13, -0.1, -0.13, -0.2, -0.06);
  this.po(g, q.ks, 0.4, 0.02, -0.46, 0.0, -0.4, 0.02, 0.38, 0.045);
  g.fillStyle = this.gr(g, 0, -0.19, 0, -0.14, ['#fff', '#aab1bd']);
  this.rr(g, -0.12, -0.18, 0.28, 0.035, 0.017);
  g.fill();
  this.ln(g, '#7c8591', 0.012, 0.03, -0.15, 0.0, 0.05);
  this.po(g, '#c6ccd6', -0.36, -0.02, -0.5, 0.0, -0.5, 0.016, -0.36, 0);
  this.po(g, '#39424e', 0.4, -0.03, 0.45, 0.0, 0.4, 0.03);
  g.fillStyle = 'rgba(60,70,84,.28)';
  g.beginPath();
  g.ellipse(0.43, 0, 0.012, 0.17, 0, 0, TAU);
  g.fill();
  for (const tx of [0.28, -0.03]) {
    this.ln(g, '#5e6773', 0.014, tx, 0.07, tx, 0.14);
    this.el(g, tx, 0.155, 0.035, 0.035, '#1a1d22');
    this.el(g, tx, 0.155, 0.014, 0.014, '#cfd4dc');
  }
  g.restore();
};
// ---------- doğa parçaları
TCZ.gok = function (g, w, h, R) {
  g.fillStyle = this.gr(g, 0, 0, 0, h, R);
  g.fillRect(0, 0, w, h);
};
TCZ.bulut = function (g, x, y, s, c, sd) {
  const r = mulberry32((sd || 1) * 97);
  g.fillStyle = c;
  g.beginPath();
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5,
      R = s * (0.34 + (1 - Math.abs(t) * 1.7) * 0.34 + r() * 0.16);
    g.moveTo(x + t * s * 2.5 + R, y - R * 0.55);
    g.arc(x + t * s * 2.5, y - R * 0.55, R, 0, TAU);
  }
  g.fill();
  g.beginPath();
  g.ellipse(x, y, s * 1.5, s * 0.24, 0, 0, TAU);
  g.fill();
};
TCZ.yildiz = function (g, w, h, n, sd) {
  const r = mulberry32(sd || 5);
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.3 + r() * 0.7;
    this.el(g, r() * w, r() * h, w * (0.0012 + r() * 0.0022), w * (0.0012 + r() * 0.0022), '#fff');
  }
  g.globalAlpha = 1;
};
TCZ.dag = function (g, w, h, y, a, c, sd, kar) {
  const r = mulberry32(sd),
    P = [];
  const n = 9;
  for (let i = 0; i <= n; i++) P.push([(i / n) * w * 1.1 - w * 0.05, y - (i % 2 ? a * (0.55 + r() * 0.45) : a * r() * 0.28)]);
  g.fillStyle = c;
  g.beginPath();
  g.moveTo(-5, h + 5);
  for (const p of P) g.lineTo(p[0], p[1]);
  g.lineTo(w + 5, h + 5);
  g.fill();
  if (kar)
    for (let i = 1; i < n; i += 2) {
      const p = P[i],
        l = P[i - 1],
        q = P[i + 1],
        t = 0.34;
      this.po(
        g,
        kar,
        p[0],
        p[1],
        lerp(p[0], q[0], t),
        lerp(p[1], q[1], t),
        lerp(p[0], q[0], t * 0.4),
        lerp(p[1], q[1], t * 0.8),
        p[0],
        p[1] + a * 0.32,
        lerp(p[0], l[0], t * 0.5),
        lerp(p[1], l[1], t * 0.75),
        lerp(p[0], l[0], t),
        lerp(p[1], l[1], t),
      );
    }
};
TCZ.sehir = function (g, w, y, s, c) {
  // İstanbul silueti: kubbeler, minareler, kule
  g.fillStyle = c;
  const kub = (x, r) => {
      g.beginPath();
      g.arc(x, y - r * 0.55, r, Math.PI, TAU);
      g.fill();
      g.fillRect(x - r * 1.25, y - r * 0.6, r * 2.5, r * 0.62);
      g.fillRect(x - r * 0.03, y - r * 1.85, r * 0.06, r * 0.35);
      for (const d of [-1, 1]) {
        g.beginPath();
        g.arc(x + d * r * 1.05, y - r * 0.35, r * 0.42, Math.PI, TAU);
        g.fill();
      }
    },
    min = (x, h) => {
      g.fillRect(x - s * 0.012, y - h, s * 0.024, h);
      g.fillRect(x - s * 0.022, y - h * 0.7, s * 0.044, s * 0.016);
      g.beginPath();
      g.moveTo(x - s * 0.015, y - h);
      g.lineTo(x, y - h - s * 0.08);
      g.lineTo(x + s * 0.015, y - h);
      g.fill();
    };
  const r = mulberry32(12);
  for (let x = -5; x < w; x += s * 0.07) g.fillRect(x, y - s * (0.05 + r() * 0.09), s * 0.071, s * 0.2);
  g.fillRect(-5, y - 1, w + 10, s * 0.05);
  kub(w * 0.24, s * 0.13);
  min(w * 0.24 - s * 0.22, s * 0.36);
  min(w * 0.24 + s * 0.22, s * 0.36);
  min(w * 0.24 - s * 0.29, s * 0.3);
  kub(w * 0.58, s * 0.1);
  min(w * 0.58 - s * 0.16, s * 0.28);
  min(w * 0.58 + s * 0.16, s * 0.28);
  const gx = w * 0.84;
  g.fillRect(gx - s * 0.045, y - s * 0.3, s * 0.09, s * 0.3);
  g.fillRect(gx - s * 0.056, y - s * 0.31, s * 0.112, s * 0.02);
  g.beginPath();
  g.moveTo(gx - s * 0.05, y - s * 0.31);
  g.lineTo(gx, y - s * 0.46);
  g.lineTo(gx + s * 0.05, y - s * 0.31);
  g.fill();
};
TCZ.parla = function (g, x, y, r, c, a) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a == null ? 1 : a;
  g.fillStyle = this.rg(g, x, y, r, [c, 'rgba(0,0,0,0)']);
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
};
// ince belli çay bardağı; s bardak boyu, eg çayın eğimi
TCZ.cay = function (g, x, y, s, eg) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  this.el(g, 0, 0.53, 0.44, 0.1, '#e9e3d6');
  this.el(g, 0, 0.515, 0.4, 0.08, '#c8202f');
  this.el(g, 0, 0.505, 0.33, 0.062, '#f5f0e6');
  const P = new Path2D('M-.24 -.5C-.25 -.25 -.13 -.12 -.15 .05C-.17 .2 -.22 .3 -.2 .42Q0 .52 .2 .42C.22 .3 .17 .2 .15 .05C.13 -.12 .25 -.25 .24 -.5Z');
  g.fillStyle = 'rgba(255,255,255,.16)';
  g.fill(P);
  g.save();
  g.clip(P);
  g.fillStyle = this.gr(g, 0, -0.35, 0, 0.45, ['#d4581a', '#b23a10', '#7a1d08']);
  g.beginPath();
  g.moveTo(-0.4, -0.33 + (eg || 0));
  g.lineTo(0.4, -0.33 - (eg || 0));
  g.lineTo(0.4, 0.6);
  g.lineTo(-0.4, 0.6);
  g.fill();
  this.ln(g, 'rgba(255,190,120,.8)', 0.025, -0.4, -0.33 + (eg || 0), 0.4, -0.33 - (eg || 0));
  this.ln(g, 'rgba(255,255,255,.35)', 0.05, -0.16, -0.4, -0.1, -0.05, -0.15, 0.35);
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.6)';
  g.lineWidth = 0.018;
  g.stroke(P);
  g.strokeStyle = '#e2bd70';
  g.lineWidth = 0.02;
  g.beginPath();
  g.ellipse(0, -0.5, 0.24, 0.035, 0, 0, TAU);
  g.stroke();
  g.restore();
};
TCZ.simit = function (g, x, y, r) {
  g.strokeStyle = this.gr(g, x, y - r, x, y + r, ['#d99241', '#a65a1c', '#7c3d10']);
  g.lineWidth = r * 0.44;
  g.beginPath();
  g.arc(x, y, r * 0.76, 0, TAU);
  g.stroke();
  const q = mulberry32(4);
  for (let i = 0; i < 70; i++) {
    const a = q() * TAU,
      d = r * (0.6 + q() * 0.32);
    this.el(g, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.036, r * 0.018, '#f7e3b4', a * 3);
  }
};
// kedi, önden; s boy
TCZ.kedi = function (g, x, y, s, o) {
  const q = o || {},
    E = this.el;
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = 'round';
  E(g, 0, 0.42, 0.3, 0.36, '#e39a4c');
  E(g, 0, 0.46, 0.16, 0.26, '#fbeedb');
  g.rotate(q.eg || 0);
  this.po(g, '#e39a4c', -0.27, -0.1, -0.25, -0.43, -0.05, -0.27);
  this.po(g, '#e39a4c', 0.27, -0.1, 0.25, -0.43, 0.05, -0.27);
  this.po(g, '#f2b9a0', -0.22, -0.18, -0.215, -0.34, -0.11, -0.25);
  this.po(g, '#f2b9a0', 0.22, -0.18, 0.215, -0.34, 0.11, -0.25);
  E(g, 0, -0.05, 0.3, 0.25, '#e8a457');
  for (const d of [-0.09, 0, 0.09]) this.ln(g, '#b86a24', 0.028, d, -0.27, d * 0.8, -0.17);
  E(g, 0, 0.05, 0.14, 0.1, '#fbeedb');
  for (const d of [-1, 1]) {
    if (q.kp) this.ln(g, '#3a2a1a', 0.02, d * 0.17, -0.07, d * 0.12, -0.055, d * 0.07, -0.07);
    else {
      E(g, d * 0.12, -0.07, 0.052, 0.058, '#cfe07a');
      E(g, d * 0.12 + (q.bx || 0) * 0.02, -0.07, 0.018, 0.048, '#15130f');
      E(g, d * 0.12 + 0.014, -0.09, 0.012, 0.012, '#fff');
    }
    for (const j of [-1, 0, 1]) this.ln(g, 'rgba(255,255,255,.75)', 0.009, d * 0.13, 0.03 + j * 0.02, d * 0.36, 0.02 + j * 0.055);
  }
  this.po(g, '#d6726a', -0.028, 0.0, 0.028, 0.0, 0, 0.03);
  g.strokeStyle = '#8b4a34';
  g.lineWidth = 0.013;
  g.beginPath();
  g.arc(-0.035, 0.035, 0.035, 0.2, Math.PI - 0.4);
  g.arc(0.035, 0.035, 0.035, 0.4, Math.PI - 0.2);
  g.stroke();
  if (q.sapka) {
    g.translate(0, 0.02);
    this.po(g, '#f3f0e8', -0.2, -0.32, -0.29, -0.43, -0.12, -0.53, 0.12, -0.53, 0.29, -0.43, 0.2, -0.32);
    this.po(g, '#141b2c', -0.2, -0.35, 0.2, -0.35, 0.2, -0.25, -0.2, -0.25);
    this.ln(g, '#e2bd70', 0.018, -0.19, -0.275, 0.19, -0.275);
    E(g, 0, -0.24, 0.2, 0.035, '#0c1018');
    E(g, 0, -0.39, 0.035, 0.04, '#e2bd70');
  }
  g.restore();
};
// Şahin'in robotu
TCZ.robot = function (g, x, y, s, o) {
  const q = o || {};
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = 'round';
  this.rr(g, -0.24, 0.02, 0.48, 0.42, 0.05);
  g.fillStyle = this.gr(g, 0, 0, 0, 0.45, ['#d8dde4', '#939cab']);
  g.fill();
  this.rr(g, -0.15, 0.1, 0.3, 0.18, 0.02);
  g.fillStyle = '#17303c';
  g.fill();
  this.ln(g, '#58e0a4', 0.016, -0.13, 0.2, -0.06, 0.2, -0.03, 0.13, 0.02, 0.25, 0.05, 0.19, 0.13, 0.19);
  for (const [i, c] of ['#e0483a', '#f2c23c', '#58d39a'].entries()) this.el(g, -0.1 + i * 0.1, 0.36, 0.026, 0.026, c);
  this.rr(g, -0.19, -0.36, 0.38, 0.3, 0.08);
  g.fillStyle = this.gr(g, 0, -0.36, 0, -0.06, ['#eef1f5', '#a9b2c0']);
  g.fill();
  this.ln(g, '#7b8494', 0.05, 0, -0.06, 0, 0.02);
  for (const d of [-1, 1]) {
    this.el(g, d * 0.085, -0.23, 0.052, 0.052, '#122028');
    this.el(g, d * 0.085, -0.23, 0.03, 0.03, q.goz || '#5fd6ff');
    this.ln(g, '#7b8494', 0.045, d * 0.25, 0.1, d * 0.37, 0.2 + (q.kol || 0) * d * 0.1, d * 0.36, 0.33 - (q.kol || 0) * 0.3);
    this.el(g, d * 0.36, 0.33 - (q.kol || 0) * 0.3, 0.05, 0.05, '#4c5666');
    this.rr(g, d * 0.13 - 0.09, 0.42, 0.18, 0.1, 0.04);
    g.fillStyle = '#3c4553';
    g.fill();
  }
  this.ln(g, '#36414f', 0.02, -0.06, -0.12, 0.06, -0.12);
  this.ln(g, '#7b8494', 0.02, 0, -0.36, 0, -0.46);
  this.el(g, 0, -0.48, 0.032, 0.032, '#e0483a');
  g.restore();
};
// roket; alttaki nokta x,y
TCZ.roketCiz = function (g, x, y, s, a, alev) {
  g.save();
  g.translate(x, y);
  g.rotate(a || 0);
  g.scale(s, s);
  if (alev) {
    const f = 0.35 + alev * 0.35;
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = this.gr(g, 0, 0, 0, f, ['rgba(255,240,190,1)', 'rgba(255,150,40,.9)', 'rgba(255,60,10,0)']);
    g.beginPath();
    g.moveTo(-0.07, 0);
    g.quadraticCurveTo(-0.1, f * 0.4, 0, f);
    g.quadraticCurveTo(0.1, f * 0.4, 0.07, 0);
    g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  this.po(g, '#8f1722', -0.08, -0.22, -0.2, 0, -0.08, -0.03);
  this.po(g, '#8f1722', 0.08, -0.22, 0.2, 0, 0.08, -0.03);
  g.fillStyle = this.gr(g, -0.1, 0, 0.1, 0, ['#cdd3dc', '#ffffff', '#f3f1ec', '#98a1af']);
  g.beginPath();
  g.moveTo(-0.085, 0);
  g.lineTo(-0.095, -0.68);
  g.quadraticCurveTo(-0.08, -0.9, 0, -1);
  g.quadraticCurveTo(0.08, -0.9, 0.095, -0.68);
  g.lineTo(0.085, 0);
  g.fill();
  g.fillStyle = '#c8202f';
  g.beginPath();
  g.moveTo(-0.082, -0.82);
  g.quadraticCurveTo(-0.055, -0.94, 0, -1);
  g.quadraticCurveTo(0.055, -0.94, 0.082, -0.82);
  g.fill();
  g.fillRect(-0.093, -0.3, 0.186, 0.05);
  this.el(g, 0, -0.62, 0.045, 0.045, '#c9a45c');
  this.el(g, 0, -0.62, 0.032, 0.032, '#1c3a52');
  this.el(g, -0.01, -0.63, 0.011, 0.011, '#cfe9ff');
  g.restore();
};
TCZ.marti = function (g, x, y, s, k, c) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.strokeStyle = c || '#f7f5f0';
  g.lineWidth = 0.09;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-0.5, -0.1 - k * 0.25);
  g.quadraticCurveTo(-0.22, -0.22 + k * 0.2, 0, 0);
  g.quadraticCurveTo(0.22, -0.22 + k * 0.2, 0.5, -0.1 - k * 0.25);
  g.stroke();
  g.restore();
};
