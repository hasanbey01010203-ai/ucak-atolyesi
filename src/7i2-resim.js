// =====================================================================
//  TELEFON FOTOĞRAFLARI: akış, hikâye ve sohbet resimleri
//  TCZ.S[ad](g, w, h, o): fotoğraf gibi sahneler. TCZ.P[ad]: çocukların boya kalemi resimleri.
// =====================================================================
TCZ.S = {
  gunbatimi(g, w, h) {
    TCZ.gok(g, w, h * 0.66, ['#2a2350', '#a2425f', '#f08a4b', '#ffd98a']);
    TCZ.parla(g, w * 0.36, h * 0.6, w * 0.6, 'rgba(255,190,90,.85)');
    TCZ.el(g, w * 0.36, h * 0.6, w * 0.1, w * 0.1, '#fff1c4');
    for (const [x, y, s, a, d] of [
      [0.8, 0.26, 0.13, 0.35, 2],
      [0.2, 0.36, 0.1, 0.3, 5],
      [0.62, 0.5, 0.08, 0.4, 9],
    ]) {
      g.globalAlpha = a;
      TCZ.bulut(g, w * x, h * y, w * s, '#ffc9a0', d);
    }
    g.globalAlpha = 1;
    g.fillStyle = TCZ.gr(g, 0, h * 0.66, 0, h, ['#b9533f', '#4a2a55', '#191838']);
    g.fillRect(0, h * 0.66, w, h);
    const r = mulberry32(3);
    for (let i = 0; i < 60; i++) {
      const t = r();
      g.globalAlpha = 0.25 + r() * 0.5;
      TCZ.el(g, w * 0.36 + (r() - 0.5) * w * (0.16 + t * 0.6), h * (0.67 + t * 0.3), w * (0.01 + t * 0.05), h * 0.0022, '#ffdf9c');
    }
    g.globalAlpha = 1;
    TCZ.ucakYan(g, w * 0.56, h * 0.3, w * 0.56, -0.2, { sil: '#20132c' });
  },
  pencere(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, w, h, ['#e9e4da', '#c9c2b4']);
    g.fillRect(0, 0, w, h);
    g.save();
    TCZ.rr(g, w * 0.13, h * 0.09, w * 0.74, h * 0.78, w * 0.3);
    g.fillStyle = '#a9a294';
    g.fill();
    TCZ.rr(g, w * 0.17, h * 0.12, w * 0.66, h * 0.72, w * 0.27);
    g.clip();
    TCZ.gok(g, w, h, ['#1d4f98', '#5fa3dc', '#d8ecf7', '#ffffff']);
    const r = mulberry32(8);
    for (let i = 0; i < 16; i++) TCZ.bulut(g, r() * w, h * (0.6 + r() * 0.34), w * (0.1 + r() * 0.1), i % 3 ? '#fff' : '#dfeaf5', i + 1);
    TCZ.po(g, '#c3cad4', w * 0.95, h * 0.62, w * 0.36, h * 0.43, w * 0.29, h * 0.435, w * 0.95, h * 0.84);
    TCZ.po(g, '#eef1f5', w * 0.95, h * 0.62, w * 0.36, h * 0.43, w * 0.33, h * 0.437, w * 0.95, h * 0.72);
    TCZ.po(g, '#c8202f', w * 0.375, h * 0.435, w * 0.29, h * 0.435, w * 0.24, h * 0.33, w * 0.275, h * 0.33);
    TCZ.parla(g, w * 0.3, h * 0.2, w * 0.4, 'rgba(255,240,200,.6)');
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.75)';
    g.lineWidth = w * 0.012;
    TCZ.rr(g, w * 0.13, h * 0.09, w * 0.74, h * 0.78, w * 0.3);
    g.stroke();
  },
  pistgece(g, w, h) {
    TCZ.gok(g, w, h * 0.5, ['#070a17', '#152347', '#5a4a72']);
    TCZ.yildiz(g, w, h * 0.4, 60, 4);
    g.fillStyle = TCZ.gr(g, 0, h * 0.48, 0, h, ['#141a26', '#0a0d13']);
    g.fillRect(0, h * 0.48, w, h);
    TCZ.dag(g, w, h * 0.5, h * 0.485, h * 0.06, '#0e1424', 5);
    TCZ.po(g, '#1b2029', w * 0.47, h * 0.49, w * 0.53, h * 0.49, w * 1.02, h, -w * 0.02, h);
    for (let i = 0; i < 15; i++) {
      const t = Math.pow(i / 14, 2.1),
        y = h * (0.49 + t * 0.51),
        d = w * (0.035 + t * 0.5);
      for (const s of [-1, 1]) {
        TCZ.parla(g, w / 2 + s * d, y, w * (0.012 + t * 0.09), 'rgba(255,220,130,.95)');
        TCZ.el(g, w / 2 + s * d, y, w * (0.0022 + t * 0.008), w * (0.0022 + t * 0.008), '#fffbe6');
      }
      if (i > 2) TCZ.po(g, 'rgba(245,240,228,.85)', w / 2 - w * 0.012 * t, y, w / 2 + w * 0.012 * t, y, w / 2 + w * 0.015 * t, y + h * 0.05 * t, w / 2 - w * 0.015 * t, y + h * 0.05 * t);
    }
    TCZ.ucakUst(g, w / 2, h * 0.3, 0.001, '#000');
    for (const [x, c] of [
      [-0.1, 'rgba(255,60,50,.9)'],
      [0.1, 'rgba(60,255,120,.9)'],
      [0, 'rgba(255,250,230,1)'],
    ])
      TCZ.parla(g, w * (0.5 + x), h * 0.32, w * (x ? 0.03 : 0.13), c);
    g.fillStyle = '#05070d';
    TCZ.el(g, w / 2, h * 0.32, w * 0.018, w * 0.018, '#0b0e18');
    TCZ.po(g, '#0b0e18', w * 0.39, h * 0.318, w * 0.61, h * 0.318, w * 0.61, h * 0.322, w * 0.5, h * 0.33, w * 0.39, h * 0.322);
  },
  kuleaksam(g, w, h) {
    TCZ.gok(g, w, h, ['#1a2550', '#6a4f86', '#e88a62', '#ffd08a']);
    g.globalAlpha = 0.4;
    TCZ.bulut(g, w * 0.24, h * 0.3, w * 0.12, '#ffb59a', 4);
    TCZ.bulut(g, w * 0.86, h * 0.44, w * 0.09, '#ffcf9e', 7);
    g.globalAlpha = 1;
    TCZ.dag(g, w, h, h * 0.84, h * 0.09, '#3f2f52', 3);
    g.fillStyle = '#1a1626';
    g.fillRect(0, h * 0.86, w, h);
    const x = w * 0.6;
    TCZ.po(g, TCZ.gr(g, x - w * 0.09, 0, x + w * 0.09, 0, ['#d9cdbf', '#8a7d80']), x - w * 0.055, h * 0.88, x - w * 0.045, h * 0.4, x + w * 0.045, h * 0.4, x + w * 0.055, h * 0.88);
    TCZ.po(g, '#c9bcb0', x - w * 0.12, h * 0.4, x - w * 0.15, h * 0.35, x + w * 0.15, h * 0.35, x + w * 0.12, h * 0.4);
    TCZ.po(g, TCZ.gr(g, 0, h * 0.27, 0, h * 0.35, ['#ffe9b0', '#f2b45a']), x - w * 0.15, h * 0.35, x - w * 0.175, h * 0.265, x + w * 0.175, h * 0.265, x + w * 0.15, h * 0.35);
    for (let i = -3; i < 4; i++) TCZ.ln(g, '#4a3c44', w * 0.006, x + i * w * 0.043, h * 0.35, x + i * w * 0.05, h * 0.265);
    TCZ.po(g, '#5b4a55', x - w * 0.19, h * 0.265, x - w * 0.15, h * 0.235, x + w * 0.15, h * 0.235, x + w * 0.19, h * 0.265);
    TCZ.ln(g, '#5b4a55', w * 0.008, x, h * 0.235, x, h * 0.14);
    TCZ.parla(g, x, h * 0.14, w * 0.06, 'rgba(255,60,40,1)');
    TCZ.parla(g, x, h * 0.31, w * 0.34, 'rgba(255,190,90,.35)');
    for (const i of [0, 1, 2]) TCZ.po(g, '#ffdf9a', x - w * 0.012, h * (0.5 + i * 0.11), x + w * 0.012, h * (0.5 + i * 0.11), x + w * 0.012, h * (0.53 + i * 0.11), x - w * 0.012, h * (0.53 + i * 0.11));
    TCZ.ucakYan(g, w * 0.24, h * 0.2, w * 0.24, -0.25, { sil: '#241c38' });
  },
  cay(g, w, h) {
    TCZ.gok(g, w, h, ['#24406b', '#4f7fb2', '#cfe2ee', '#f3e2c4']);
    for (let i = 0; i < 8; i++) TCZ.bulut(g, w * (i * 0.15), h * (0.5 + (i % 3) * 0.04), w * 0.12, i % 2 ? '#fff' : '#e4edf4', i + 2);
    g.fillStyle = TCZ.gr(g, 0, h * 0.66, 0, h, ['#8a5a34', '#5b351c']);
    g.fillRect(0, h * 0.66, w, h);
    g.globalAlpha = 0.2;
    for (let i = 0; i < 9; i++) TCZ.ln(g, '#2e1809', 1.5, 0, h * (0.69 + i * 0.036), w, h * (0.685 + i * 0.037));
    g.globalAlpha = 1;
    TCZ.el(g, w * 0.5, h * 0.86, w * 0.26, h * 0.035, 'rgba(20,8,2,.4)');
    TCZ.cay(g, w * 0.48, h * 0.63, h * 0.42, 0);
    g.strokeStyle = 'rgba(255,255,255,.5)';
    g.lineWidth = w * 0.012;
    g.lineCap = 'round';
    for (const d of [-0.05, 0.04]) {
      g.beginPath();
      g.moveTo(w * (0.48 + d), h * 0.38);
      g.bezierCurveTo(w * (0.42 + d), h * 0.32, w * (0.54 + d), h * 0.28, w * (0.48 + d), h * 0.2);
      g.stroke();
    }
    g.save();
    g.translate(w * 0.8, h * 0.84);
    g.rotate(-0.2);
    TCZ.rr(g, -w * 0.06, -w * 0.04, w * 0.075, w * 0.075, w * 0.01);
    g.fillStyle = '#fdfbf4';
    g.fill();
    TCZ.rr(g, w * 0.03, -w * 0.02, w * 0.075, w * 0.075, w * 0.01);
    g.fillStyle = '#eee9dc';
    g.fill();
    g.restore();
  },
  simit(g, w, h) {
    TCZ.gok(g, w, h, ['#79b2dc', '#cfe5f0', '#f7e3c0']);
    TCZ.sehir(g, w, h * 0.52, w * 0.62, '#7f94ab');
    g.fillStyle = TCZ.gr(g, 0, h * 0.52, 0, h, ['#4d86ab', '#1f4f77']);
    g.fillRect(0, h * 0.52, w, h);
    const r = mulberry32(6);
    for (let i = 0; i < 40; i++) TCZ.el(g, r() * w, h * (0.54 + r() * 0.25), w * 0.03, h * 0.0018, 'rgba(255,255,255,.45)');
    TCZ.po(g, '#6d4527', 0, h * 0.8, w, h * 0.75, w, h, 0, h);
    TCZ.po(g, '#8a5a34', 0, h * 0.8, w, h * 0.75, w, h * 0.775, 0, h * 0.825);
    TCZ.simit(g, w * 0.36, h * 0.66, w * 0.25);
    TCZ.cay(g, w * 0.77, h * 0.67, h * 0.27, 0);
    TCZ.marti(g, w * 0.68, h * 0.17, w * 0.2, 0.7);
    TCZ.marti(g, w * 0.26, h * 0.13, w * 0.11, 0.1);
    TCZ.marti(g, w * 0.9, h * 0.32, w * 0.08, 0.9);
  },
  istanbul(g, w, h) {
    TCZ.gok(g, w, h * 0.72, ['#31245c', '#b2496a', '#ff9a56', '#ffdf9a']);
    TCZ.parla(g, w * 0.7, h * 0.6, w * 0.6, 'rgba(255,180,80,.8)');
    TCZ.el(g, w * 0.7, h * 0.58, w * 0.085, w * 0.085, '#fff0bf');
    TCZ.sehir(g, w, h * 0.7, w * 0.85, '#3b2448');
    g.fillStyle = TCZ.gr(g, 0, h * 0.7, 0, h, ['#d1694e', '#5b3263', '#241b42']);
    g.fillRect(0, h * 0.7, w, h);
    const r = mulberry32(16);
    for (let i = 0; i < 70; i++) {
      const t = r();
      TCZ.el(g, w * 0.7 + (r() - 0.5) * w * (0.2 + t), h * (0.71 + t * 0.28), w * 0.03, h * 0.002, 'rgba(255,220,150,.5)');
    }
    TCZ.po(g, '#1b1330', w * 0.1, h * 0.86, w * 0.44, h * 0.86, w * 0.4, h * 0.9, w * 0.15, h * 0.9);
    TCZ.po(g, '#1b1330', w * 0.16, h * 0.86, w * 0.18, h * 0.82, w * 0.36, h * 0.82, w * 0.38, h * 0.86);
    TCZ.po(g, '#1b1330', w * 0.25, h * 0.82, w * 0.26, h * 0.77, w * 0.29, h * 0.77, w * 0.29, h * 0.82);
    for (const [x, y, s, k] of [
      [0.2, 0.32, 0.08, 0.2],
      [0.3, 0.28, 0.06, 0.8],
      [0.14, 0.24, 0.05, 0.5],
    ])
      TCZ.marti(g, w * x, h * y, w * s, k, '#2a1a3a');
    TCZ.ucakYan(g, w * 0.56, h * 0.2, w * 0.4, -0.13, { sil: '#2a1a3a' });
  },
  balon(g, w, h) {
    TCZ.gok(g, w, h, ['#5f7fc4', '#e8a8b0', '#ffdcae', '#ffeecb']);
    TCZ.parla(g, w * 0.2, h * 0.62, w * 0.5, 'rgba(255,210,130,.7)');
    TCZ.dag(g, w, h, h * 0.72, h * 0.06, '#d9a184', 9);
    const r = mulberry32(2);
    for (let i = 0; i < 10; i++) {
      const x = w * (i * 0.11 + r() * 0.05),
        s = w * (0.05 + r() * 0.05),
        y = h * (0.82 + r() * 0.12);
      TCZ.po(g, i % 2 ? '#c98d6b' : '#b87b5c', x - s, y + h * 0.2, x - s * 0.2, y - s * 1.7, x + s * 0.25, y - s * 1.6, x + s, y + h * 0.2);
      TCZ.po(g, '#7c5140', x - s * 0.36, y - s * 1.45, x, y - s * 2, x + s * 0.4, y - s * 1.4);
    }
    TCZ.po(g, '#a86d50', 0, h, 0, h * 0.93, w, h * 0.9, w, h);
    const b = (x, y, s, C) => {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = C[i % C.length];
        g.beginPath();
        const a = 1 - i / 3,
          e = 1 - (i + 1) / 3;
        g.moveTo(x, y - s);
        g.bezierCurveTo(x + a * s * 1.25, y - s, x + a * s * 1.2, y + s * 0.3, x + a * s * 0.2, y + s * 0.95);
        g.lineTo(x + e * s * 0.2, y + s * 0.95);
        g.bezierCurveTo(x + e * s * 1.2, y + s * 0.3, x + e * s * 1.25, y - s, x, y - s);
        g.fill();
      }
      TCZ.rr(g, x - s * 0.13, y + s * 1.14, s * 0.26, s * 0.2, s * 0.04);
      g.fillStyle = '#6b4226';
      g.fill();
      TCZ.ln(g, '#6b4226', s * 0.018, x - s * 0.18, y + s * 0.95, x - s * 0.12, y + s * 1.15);
      TCZ.ln(g, '#6b4226', s * 0.018, x + s * 0.18, y + s * 0.95, x + s * 0.12, y + s * 1.15);
    };
    b(w * 0.72, h * 0.27, w * 0.17, ['#c8202f', '#f7e7c8']);
    b(w * 0.25, h * 0.4, w * 0.1, ['#1f6f9a', '#ffd27a']);
    b(w * 0.48, h * 0.56, w * 0.06, ['#7a4aa0', '#f3a6bc']);
    b(w * 0.9, h * 0.6, w * 0.045, ['#3d8a4a', '#f6e8b0']);
    TCZ.pirpir(g, w * 0.3, h * 0.14, w * 0.27, -0.12);
  },
  orgu(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, w, h, ['#5d3b52', '#2e1d2f']);
    g.fillRect(0, 0, w, h);
    const R = w * 0.028,
      M = [
        '......r.......',
        '......r.......',
        '.....rrr......',
        '.....rrr......',
        'r...rrrrr...r.',
        'rrrrrrrrrrrrr.',
        '.rrrrrrrrrrr..',
        '.....rrr......',
        '.....rrr......',
        '....rrrrr.....',
        '....r.r.r.....',
      ];
    TCZ.rr(g, w * 0.16, h * 0.14, w * 0.68, h * 0.74, w * 0.05);
    g.save();
    g.clip();
    g.fillStyle = '#e6d6bd';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < 40; y++)
      for (let x = -14; x < 14; x++) {
        const px = w / 2 + x * R,
          py = h * 0.15 + y * R * 0.92,
          c = (M[y - 7] || '')[x + 7] === 'r' ? '#b3202f' : y % 9 === 3 && y > 20 ? '#27486e' : (y > 25 && (x + y) % 6 === 0) || (y < 5 && y % 2) ? '#27486e' : '#f1e6d2';
        TCZ.ln(g, 'rgba(60,30,20,.22)', R * 0.46, px - R * 0.36, py - R * 0.3, px, py + R * 0.4, px + R * 0.36, py - R * 0.3);
        TCZ.ln(g, c, R * 0.34, px - R * 0.36, py - R * 0.36, px, py + R * 0.3, px + R * 0.36, py - R * 0.36);
      }
    g.restore();
    g.lineCap = 'round';
    TCZ.ln(g, '#d9dee6', w * 0.016, w * 0.05, h * 0.3, w * 0.62, h * 0.12);
    TCZ.ln(g, '#aab2bf', w * 0.016, w * 0.95, h * 0.3, w * 0.36, h * 0.11);
    TCZ.el(g, w * 0.05, h * 0.3, w * 0.022, w * 0.022, '#c9a45c');
    TCZ.el(g, w * 0.95, h * 0.3, w * 0.022, w * 0.022, '#c9a45c');
    g.save();
    g.translate(w * 0.83, h * 0.87);
    g.scale(w * 0.0036, w * 0.0036);
    TCZ.simge(g, 'yumak');
    g.restore();
  },
  robot(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, 0, h, ['#21485a', '#12303d']);
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,220,240,.12)';
    g.lineWidth = 1;
    for (let i = 0; i < 20; i++) {
      TCZ.ln(g, 'rgba(120,220,240,.12)', 1, (i * w) / 14, 0, (i * w) / 14, h * 0.74);
      TCZ.ln(g, 'rgba(120,220,240,.12)', 1, 0, (i * w) / 14, w, (i * w) / 14);
    }
    TCZ.po(g, '#9c6a3f', 0, h * 0.74, w, h * 0.74, w, h, 0, h);
    TCZ.po(g, '#b98352', 0, h * 0.74, w, h * 0.74, w, h * 0.76, 0, h * 0.76);
    TCZ.parla(g, w * 0.5, h * 0.42, w * 0.55, 'rgba(90,210,255,.25)');
    TCZ.robot(g, w * 0.5, h * 0.5, w * 0.85, { kol: 1 });
    for (const [x, y, c, a] of [
      [0.12, 0.85, '#e0483a', 0.3],
      [0.24, 0.92, '#d9b36a', -0.5],
      [0.86, 0.86, '#58d39a', 0.9],
      [0.75, 0.93, '#d8dde4', 0.1],
    ]) {
      g.save();
      g.translate(w * x, h * y);
      g.rotate(a);
      TCZ.rr(g, -w * 0.05, -w * 0.012, w * 0.1, w * 0.024, w * 0.01);
      g.fillStyle = c;
      g.fill();
      g.restore();
    }
  },
  kedi(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, 0, h, ['#1a2130', '#2d3646']);
    g.fillRect(0, 0, w, h);
    TCZ.po(g, TCZ.gr(g, 0, 0, 0, h * 0.44, ['#4f93d0', '#cfe6f3']), w * 0.04, h * 0.06, w * 0.47, h * 0.06, w * 0.47, h * 0.42, w * 0.0, h * 0.42);
    TCZ.po(g, TCZ.gr(g, 0, 0, 0, h * 0.44, ['#4f93d0', '#cfe6f3']), w * 0.53, h * 0.06, w * 0.96, h * 0.06, w, h * 0.42, w * 0.53, h * 0.42);
    TCZ.bulut(g, w * 0.2, h * 0.36, w * 0.09, '#fff', 2);
    TCZ.bulut(g, w * 0.83, h * 0.28, w * 0.08, '#fff', 5);
    TCZ.po(g, '#121722', 0, h * 0.62, w, h * 0.62, w, h, 0, h);
    TCZ.kedi(g, w * 0.5, h * 0.52, w * 0.86, { sapka: 1 });
    for (let i = 0; i < 5; i++) {
      const x = w * (0.1 + i * 0.2);
      TCZ.el(g, x, h * 0.88, w * 0.075, w * 0.075, '#0a0d14');
      g.strokeStyle = '#d9b36a';
      g.lineWidth = w * 0.007;
      g.beginPath();
      g.arc(x, h * 0.88, w * 0.066, 2.4, 2.4 + 1 + i * 0.8);
      g.stroke();
      TCZ.ln(g, '#fff', w * 0.006, x, h * 0.88, x + Math.cos(i * 1.7) * w * 0.045, h * 0.88 + Math.sin(i * 1.7) * w * 0.045);
    }
  },
  sofra(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, w, h, ['#a53040', '#7c1d2c']);
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.16;
    for (let i = 0; i < 12; i++) {
      g.fillStyle = '#fff';
      g.fillRect((i * w) / 6, 0, w / 12, h);
      g.fillRect(0, (i * w) / 6, w, w / 12);
    }
    g.globalAlpha = 1;
    const tb = (x, y, r, f) => {
      TCZ.el(g, x + r * 0.05, y + r * 0.1, r * 1.03, r * 1.03, 'rgba(30,0,5,.35)');
      TCZ.el(g, x, y, r, r, '#fbf8f0');
      TCZ.el(g, x, y, r * 0.76, r * 0.76, '#ece6d8');
      f(x, y, r * 0.7);
    };
    tb(w * 0.5, h * 0.5, w * 0.29, (x, y, r) => {
      for (const a of [-0.5, 0.35]) {
        TCZ.el(g, x, y + a * r * 0.9, r * 0.82, r * 0.36, '#4a2140', -0.15);
        TCZ.el(g, x, y + a * r * 0.9, r * 0.66, r * 0.24, '#9a4a24', -0.15);
        const q = mulberry32(5);
        for (let i = 0; i < 26; i++) TCZ.el(g, x + (q() - 0.5) * r * 1.1, y + a * r * 0.9 + (q() - 0.5) * r * 0.3, r * 0.05, r * 0.04, i % 4 ? '#7a3516' : '#5da04a');
        TCZ.el(g, x + r * 0.05, y + a * r * 0.9, r * 0.17, r * 0.15, '#d8352a');
      }
    });
    tb(w * 0.2, h * 0.2, w * 0.17, (x, y, r) => {
      const q = mulberry32(9);
      for (let i = 0; i < 90; i++) TCZ.el(g, x + (q() - 0.5) * r * 1.6, y + (q() - 0.5) * r * 1.6, r * 0.09, r * 0.045, '#fffdf4', q() * 3);
    });
    tb(w * 0.81, h * 0.21, w * 0.15, (x, y, r) => {
      const q = mulberry32(11);
      for (let i = 0; i < 26; i++) TCZ.el(g, x + (q() - 0.5) * r * 1.5, y + (q() - 0.5) * r * 1.5, r * 0.18, r * 0.16, ['#d8352a', '#7cc25a', '#fbf4e0', '#3d8a4a'][i % 4]);
    });
    tb(w * 0.82, h * 0.8, w * 0.14, (x, y, r) => {
      TCZ.el(g, x, y, r, r, '#fdfcf6');
      TCZ.el(g, x + r * 0.2, y - r * 0.1, r * 0.3, r * 0.2, 'rgba(140,190,110,.6)');
    });
    TCZ.cay(g, w * 0.2, h * 0.79, w * 0.26, 0);
  },
  pasta(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, 0, h, ['#2b1734', '#5c2a50']);
    g.fillRect(0, 0, w, h);
    const r = mulberry32(21);
    for (let i = 0; i < 26; i++) TCZ.parla(g, r() * w, r() * h * 0.6, w * (0.03 + r() * 0.06), ['rgba(255,200,90,.4)', 'rgba(255,110,150,.35)', 'rgba(120,190,255,.3)'][i % 3]);
    TCZ.el(g, w * 0.5, h * 0.88, w * 0.42, h * 0.05, '#e8dfcd');
    const kat = (y, rw, hh, c) => {
      TCZ.el(g, w / 2, y + hh, rw, rw * 0.17, c);
      g.fillStyle = TCZ.gr(g, w / 2 - rw, 0, w / 2 + rw, 0, [c, '#fff6ec', c]);
      g.fillRect(w / 2 - rw, y, rw * 2, hh);
      TCZ.el(g, w / 2, y, rw, rw * 0.17, '#fffaf2');
      for (let i = 0; i < 9; i++) {
        const x = w / 2 - rw + (i + 0.5) * ((rw * 2) / 9);
        TCZ.rr(g, x - rw * 0.08, y + rw * 0.1 * Math.sin((i / 8) * Math.PI) - rw * 0.02, rw * 0.16, hh * (0.32 + (i % 3) * 0.13), rw * 0.08);
        g.fillStyle = '#c8304a';
        g.fill();
      }
    };
    kat(h * 0.62, w * 0.34, h * 0.24, '#e9c9b4');
    kat(h * 0.45, w * 0.22, h * 0.17, '#f0d6c0');
    for (let i = -2; i < 3; i++) {
      const x = w * (0.5 + i * 0.075),
        y = h * 0.45 - (2 - Math.abs(i)) * h * 0.004;
      g.fillStyle = ['#5fb0e0', '#f2c23c', '#58d39a', '#f2c23c', '#5fb0e0'][i + 2];
      g.fillRect(x - w * 0.009, y - h * 0.1, w * 0.018, h * 0.1);
      TCZ.parla(g, x, y - h * 0.125, w * 0.09, 'rgba(255,190,80,.9)');
      TCZ.el(g, x, y - h * 0.122, w * 0.009, h * 0.018, '#fff3c0');
    }
    TCZ.pirpir(g, w * 0.5, h * 0.74, w * 0.3, -0.08);
  },
  roket(g, w, h) {
    TCZ.gok(g, w, h, ['#050817', '#182a58', '#8a4a58', '#ffb45e']);
    TCZ.yildiz(g, w, h * 0.55, 80, 9);
    TCZ.parla(g, w * 0.5, h * 0.82, w * 0.9, 'rgba(255,160,60,.75)');
    g.fillStyle = TCZ.gr(g, 0, h * 0.42, 0, h * 0.9, ['rgba(255,240,210,.95)', 'rgba(255,220,180,.6)']);
    const r = mulberry32(14);
    for (let i = 0; i < 34; i++) {
      const t = i / 34;
      TCZ.el(g, w * 0.5 + (r() - 0.5) * w * 0.09 * (1 + t * 1.5), h * (0.48 + t * 0.4), w * (0.02 + t * 0.045), w * (0.02 + t * 0.045), `rgba(255,${225 - t * 40},${190 - t * 60},.55)`);
    }
    for (let i = 0; i < 44; i++) {
      const a = r() * 2 - 1;
      TCZ.el(g, w * (0.5 + a * 0.62), h * (0.93 - (1 - Math.abs(a)) * r() * 0.12), w * (0.07 + r() * 0.07), w * (0.05 + r() * 0.05), `rgba(${215 + r() * 30},${170 + r() * 40},${140 + r() * 40},.6)`);
    }
    TCZ.roketCiz(g, w * 0.5, h * 0.46, w * 0.5, 0, 1);
    g.fillStyle = '#0c0d16';
    g.fillRect(0, h * 0.95, w, h);
    for (const x of [0.08, 0.15, 0.88]) TCZ.ln(g, '#0c0d16', w * 0.012, w * x, h, w * x, h * 0.78);
  },
  motor(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, w, h, ['#c9cfd8', '#59626f']);
    g.fillRect(0, 0, w, h);
    const x = w * 0.5,
      y = h * 0.5,
      R = Math.min(w, h) * 0.46;
    TCZ.el(g, x, y, R * 1.02, R * 1.02, '#39414d');
    g.fillStyle = TCZ.gr(g, x - R, y - R, x + R, y + R, ['#fbfcfe', '#8b95a4', '#e6eaf0']);
    g.beginPath();
    g.arc(x, y, R, 0, TAU);
    g.fill();
    TCZ.el(g, x, y, R * 0.86, R * 0.86, '#0d1118');
    for (let i = 0; i < 24; i++) {
      g.save();
      g.translate(x, y);
      g.rotate((i / 24) * TAU);
      g.fillStyle = TCZ.gr(g, -R * 0.1, 0, R * 0.12, 0, ['#39434f', '#b6c0cd', '#525e6c']);
      g.beginPath();
      g.moveTo(-R * 0.03, -R * 0.2);
      g.quadraticCurveTo(-R * 0.16, -R * 0.55, -R * 0.02, -R * 0.84);
      g.lineTo(R * 0.12, -R * 0.83);
      g.quadraticCurveTo(0, -R * 0.5, R * 0.05, -R * 0.2);
      g.fill();
      g.restore();
    }
    TCZ.el(g, x, y, R * 0.24, R * 0.24, TCZ.rg(g, x - R * 0.08, y - R * 0.08, R * 0.3, ['#e8ecf2', '#5d6875']));
    g.strokeStyle = '#f7f4ec';
    g.lineWidth = R * 0.035;
    g.beginPath();
    for (let i = 0; i < 40; i++) {
      const a = i * 0.2,
        q = R * 0.02 + i * R * 0.0052;
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.stroke();
  },
  karli(g, w, h) {
    TCZ.gok(g, w, h, ['#1d5aa6', '#7bb6e4', '#e8f3fa']);
    TCZ.dag(g, w, h, h * 0.66, h * 0.36, '#6d86a6', 4, '#fff');
    TCZ.dag(g, w, h, h * 0.82, h * 0.3, '#4a6485', 12, '#eef5fb');
    for (let i = 0; i < 9; i++) TCZ.bulut(g, w * (i * 0.13), h * (0.9 + (i % 3) * 0.03), w * 0.13, '#fff', i + 20);
    TCZ.pirpir(g, w * 0.52, h * 0.24, w * 0.52, -0.1);
  },
  firtina(g, w, h) {
    TCZ.gok(g, w, h, ['#12161f', '#2b3547', '#55637a']);
    for (let i = 0; i < 12; i++) TCZ.bulut(g, w * ((i * 0.37) % 1.1), h * (0.12 + (i % 4) * 0.1), w * 0.2, ['#1c222e', '#27303f', '#343f50'][i % 3], i + 3);
    TCZ.parla(g, w * 0.7, h * 0.4, w * 0.7, 'rgba(170,190,255,.55)');
    g.lineJoin = 'round';
    const P = [0.72, 0.28, 0.64, 0.42, 0.71, 0.43, 0.6, 0.6, 0.67, 0.61, 0.55, 0.84].map((v, i) => v * (i % 2 ? h : w));
    TCZ.ln(g, 'rgba(180,200,255,.5)', w * 0.03, ...P);
    TCZ.ln(g, '#fdfdff', w * 0.011, ...P);
    g.globalAlpha = 0.25;
    const r = mulberry32(2);
    for (let i = 0; i < 80; i++) {
      const x = r() * w,
        y = r() * h;
      TCZ.ln(g, '#cfdcf0', 1.4, x, y, x - w * 0.02, y + h * 0.05);
    }
    g.globalAlpha = 1;
    TCZ.ucakYan(g, w * 0.36, h * 0.6, w * 0.5, 0.05, { isik: 1, g: '#d5dae3' });
    g.fillStyle = '#0d1118';
    g.fillRect(0, h * 0.93, w, h);
  },
  harita(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, w, h, ['#e8d6ac', '#cdb27c']);
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#9cb9b4';
    g.beginPath();
    g.moveTo(0, h * 0.1);
    g.bezierCurveTo(w * 0.3, h * 0.25, w * 0.5, h * 0.12, w, h * 0.27);
    g.lineTo(w, 0);
    g.lineTo(0, 0);
    g.fill();
    g.beginPath();
    g.moveTo(0, h * 0.86);
    g.bezierCurveTo(w * 0.24, h * 0.72, w * 0.5, h * 0.92, w, h * 0.78);
    g.lineTo(w, h);
    g.lineTo(0, h);
    g.fill();
    g.globalAlpha = 0.18;
    for (let i = 1; i < 6; i++) {
      TCZ.ln(g, '#5b431c', 1.5, (w * i) / 6, 0, (w * i) / 6, h);
      TCZ.ln(g, '#5b431c', 1.5, 0, (h * i) / 6, w, (h * i) / 6);
    }
    g.globalAlpha = 1;
    g.setLineDash([w * 0.025, w * 0.02]);
    g.strokeStyle = '#b3202f';
    g.lineWidth = w * 0.011;
    g.beginPath();
    g.moveTo(w * 0.17, h * 0.34);
    g.quadraticCurveTo(w * 0.5, h * 0.2, w * 0.82, h * 0.64);
    g.stroke();
    g.setLineDash([]);
    for (const [x, y] of [
      [0.17, 0.34],
      [0.82, 0.64],
    ]) {
      TCZ.el(g, w * x, h * y, w * 0.034, w * 0.034, '#b3202f');
      TCZ.el(g, w * x, h * y, w * 0.013, w * 0.013, '#fff');
    }
    g.save();
    g.translate(w * 0.52, h * 0.335);
    g.rotate(1.95);
    TCZ.ucakUst(g, 0, 0, w * 0.2, '#3a2c17');
    g.restore();
    g.save();
    g.translate(w * 0.22, h * 0.63);
    for (let i = 0; i < 8; i++) {
      g.rotate(Math.PI / 4);
      TCZ.po(g, i % 2 ? '#8a6a34' : '#4b3717', 0, -w * (i % 2 ? 0.07 : 0.12), w * 0.018, -w * 0.018, 0, 0);
    }
    g.restore();
  },
  top(g, w, h) {
    TCZ.gok(g, w, h * 0.55, ['#3d86c6', '#a9d3ec', '#e9f4ee']);
    TCZ.dag(g, w, h, h * 0.5, h * 0.1, '#4f7a58', 8);
    for (let i = 0; i < 7; i++) {
      const y = h * 0.5 + Math.pow(i / 7, 1.6) * h * 0.5;
      g.fillStyle = i % 2 ? '#3f9a4f' : '#4aac5b';
      g.fillRect(0, y, w, h * 0.2);
    }
    TCZ.ln(g, '#fff', w * 0.012, w * 0.16, h * 0.6, w * 0.16, h * 0.34, w * 0.84, h * 0.34, w * 0.84, h * 0.6);
    g.globalAlpha = 0.5;
    for (let i = 0; i < 13; i++) TCZ.ln(g, '#fff', 1.2, w * (0.16 + i * 0.0567), h * 0.34, w * (0.16 + i * 0.0567), h * 0.6);
    for (let i = 0; i < 7; i++) TCZ.ln(g, '#fff', 1.2, w * 0.16, h * (0.34 + i * 0.043), w * 0.84, h * (0.34 + i * 0.043));
    g.globalAlpha = 1;
    const x = w * 0.5,
      y = h * 0.8,
      R = w * 0.14;
    TCZ.el(g, x, y + R, R * 1.1, R * 0.18, 'rgba(10,40,15,.4)');
    TCZ.el(g, x, y, R, R, TCZ.rg(g, x - R * 0.35, y - R * 0.4, R * 1.6, ['#fff', '#aeb6c0']));
    g.save();
    g.beginPath();
    g.arc(x, y, R, 0, TAU);
    g.clip();
    const pn = (cx, cy, r, a) => {
      const P = [];
      for (let i = 0; i < 5; i++) P.push(cx + Math.cos(a + i * 1.2566) * r, cy + Math.sin(a + i * 1.2566) * r);
      TCZ.po(g, '#1c2028', ...P);
    };
    pn(x, y, R * 0.34, -1.57);
    for (let i = 0; i < 5; i++) {
      const a = -1.57 + i * 1.2566;
      TCZ.ln(g, '#1c2028', R * 0.035, x + Math.cos(a) * R * 0.34, y + Math.sin(a) * R * 0.34, x + Math.cos(a) * R * 0.75, y + Math.sin(a) * R * 0.75);
      pn(x + Math.cos(a) * R * 0.98, y + Math.sin(a) * R * 0.98, R * 0.3, a + 3.14);
    }
    g.restore();
  },
  gitar(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, w, h, ['#2a2140', '#0f0d1c']);
    g.fillRect(0, 0, w, h);
    TCZ.parla(g, w * 0.2, h * 0.1, w * 0.8, 'rgba(255,80,130,.35)');
    TCZ.parla(g, w * 0.9, h * 0.8, w * 0.7, 'rgba(70,140,255,.35)');
    g.save();
    g.translate(w * 0.42, h * 0.62);
    g.rotate(0.55);
    g.scale(w, w);
    g.fillStyle = TCZ.gr(g, -0.2, -0.1, 0.2, 0.3, ['#ffb45a', '#c0561a', '#5c1f0b']);
    g.beginPath();
    g.moveTo(-0.05, -0.14);
    g.bezierCurveTo(-0.24, -0.22, -0.22, 0.02, -0.15, 0.05);
    g.bezierCurveTo(-0.3, 0.14, -0.22, 0.36, 0, 0.36);
    g.bezierCurveTo(0.22, 0.36, 0.3, 0.14, 0.15, 0.05);
    g.bezierCurveTo(0.22, 0.02, 0.24, -0.22, 0.05, -0.14);
    g.fill();
    TCZ.el(g, 0, 0.05, 0.07, 0.07, '#160a06');
    TCZ.rr(g, -0.09, 0.2, 0.18, 0.025, 0.01);
    g.fillStyle = '#2a120a';
    g.fill();
    TCZ.po(g, '#3a2213', -0.026, 0.02, -0.022, -0.62, 0.022, -0.62, 0.026, 0.02);
    for (let i = 0; i < 11; i++) TCZ.ln(g, '#c9a45c', 0.004, -0.024, -0.05 - i * 0.05, 0.024, -0.05 - i * 0.05);
    TCZ.po(g, '#27160c', -0.03, -0.61, -0.045, -0.76, 0.045, -0.76, 0.03, -0.61);
    for (let i = 0; i < 6; i++) TCZ.ln(g, 'rgba(255,240,210,.8)', 0.0022, -0.017 + i * 0.0068, -0.7, -0.026 + i * 0.0104, 0.21);
    g.restore();
  },
  bavul(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, 0, h, ['#cfd6df', '#8c97a6']);
    g.fillRect(0, 0, w, h);
    TCZ.po(g, '#6d7786', 0, h * 0.72, w, h * 0.72, w, h, 0, h);
    TCZ.po(g, TCZ.gr(g, 0, h * 0.06, 0, h * 0.5, ['#3f7fc0', '#cfe6f3']), w * 0.06, h * 0.07, w * 0.94, h * 0.07, w * 0.94, h * 0.5, w * 0.06, h * 0.5);
    TCZ.ucakYan(g, w * 0.46, h * 0.36, w * 0.7, 0, { tk: 1 });
    for (const x of [0.35, 0.65]) TCZ.ln(g, '#b9c1cc', w * 0.014, w * x, h * 0.07, w * x, h * 0.5);
    const bv = (x, y, W, H, c, d) => {
      TCZ.el(g, x, y + H, W * 0.6, h * 0.012, 'rgba(20,25,35,.45)');
      TCZ.ln(g, '#2a303a', w * 0.013, x - W * 0.24, y, x - W * 0.24, y - H * 0.34, x + W * 0.24, y - H * 0.34, x + W * 0.24, y);
      TCZ.rr(g, x - W / 2, y, W, H, W * 0.12);
      g.fillStyle = TCZ.gr(g, x - W / 2, 0, x + W / 2, 0, [c, d]);
      g.fill();
      for (let i = 1; i < 5; i++) TCZ.ln(g, 'rgba(0,0,0,.18)', w * 0.006, x - W / 2 + (W * i) / 5, y + H * 0.08, x - W / 2 + (W * i) / 5, y + H * 0.92);
    };
    bv(w * 0.34, h * 0.56, w * 0.32, h * 0.34, '#d0303c', '#7c1420');
    bv(w * 0.69, h * 0.66, w * 0.24, h * 0.24, '#e8bb52', '#a87a1c');
    g.save();
    g.translate(w * 0.34, h * 0.73);
    g.rotate(0.6);
    TCZ.ucakUst(g, 0, 0, w * 0.17, '#fff4e2');
    g.restore();
  },
  yildizlar(g, w, h) {
    TCZ.gok(g, w, h, ['#04060f', '#0b1738', '#2b3a66', '#b07a6a']);
    g.lineCap = 'round';
    const r = mulberry32(31),
      cx = w * 0.62,
      cy = h * 0.3;
    for (let i = 0; i < 90; i++) {
      const d = Math.sqrt(r()) * w * 1.05,
        a = r() * TAU;
      g.strokeStyle = `rgba(${220 + r() * 35},${220 + r() * 30},255,${0.25 + r() * 0.6})`;
      g.lineWidth = w * (0.001 + r() * 0.003);
      g.beginPath();
      g.arc(cx, cy, d, a, a + 0.3 + r() * 0.35);
      g.stroke();
    }
    TCZ.dag(g, w, h, h * 0.9, h * 0.13, '#0a0e1c', 6);
    TCZ.ln(g, 'rgba(255,120,90,.9)', w * 0.004, 0, h * 0.66, w, h * 0.5);
    for (let i = 0; i < 12; i++) TCZ.parla(g, (w * i) / 11, h * (0.66 - i * 0.0145), w * 0.02, 'rgba(255,255,255,.9)');
  },
  dortlu(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, w, h, ['#dba24a', '#9a4d1e']);
    g.fillRect(0, 0, w, h);
    TCZ.parla(g, w * 0.3, h * 0.2, w * 0.8, 'rgba(255,240,190,.5)');
    TCZ.yuz(g, 'bc', w * 0.3, h * 0.38, w * 0.3, { eg: -0.1, mut: 0.5 });
    TCZ.yuz(g, 'oc', w * 0.7, h * 0.42, w * 0.28, { eg: 0.12, mut: 1 });
    TCZ.yuz(g, 'efe', w * 0.24, h * 0.76, w * 0.28, { eg: 0.06 });
    TCZ.yuz(g, 'kc', w * 0.68, h * 0.8, w * 0.32, { eg: -0.12, ag: 0.8 });
  },
  aile(g, w, h) {
    TCZ.gok(g, w, h, ['#5c9fd6', '#cfe7f3', '#f7e8c8']);
    TCZ.ucakYan(g, w * 0.5, h * 0.2, w * 0.82, 0, { tk: 1 });
    TCZ.po(g, '#8d949e', 0, h * 0.42, w, h * 0.42, w, h, 0, h);
    TCZ.yuz(g, 'dede', w * 0.17, h * 0.48, w * 0.15);
    TCZ.yuz(g, 'anne', w * 0.38, h * 0.47, w * 0.15);
    TCZ.yuz(g, 'bc', w * 0.62, h * 0.46, w * 0.15);
    TCZ.yuz(g, 'kemal', w * 0.84, h * 0.48, w * 0.15);
    TCZ.yuz(g, 'nazli', w * 0.28, h * 0.67, w * 0.18);
    TCZ.yuz(g, 'hasan', w * 0.52, h * 0.66, w * 0.19);
    TCZ.yuz(g, 'oc', w * 0.76, h * 0.68, w * 0.165);
    TCZ.yuz(g, 'efe', w * 0.14, h * 0.86, w * 0.155);
    TCZ.yuz(g, 'defne', w * 0.38, h * 0.88, w * 0.155);
    TCZ.yuz(g, 'yusuf', w * 0.62, h * 0.89, w * 0.155);
    TCZ.yuz(g, 'kc', w * 0.86, h * 0.88, w * 0.155, { ag: 0.7 });
  },
  oda(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, 0, h, ['#ecd9b0', '#d9bb86']);
    g.fillRect(0, 0, w, h);
    TCZ.po(g, '#a9743f', 0, h * 0.66, w, h * 0.66, w, h, 0, h);
    TCZ.rr(g, w * 0.08, h * 0.1, w * 0.34, h * 0.28, w * 0.02);
    g.fillStyle = TCZ.gr(g, 0, h * 0.1, 0, h * 0.38, ['#4f93d0', '#cfe6f3']);
    g.fill();
    g.strokeStyle = '#fff';
    g.lineWidth = w * 0.018;
    g.stroke();
    TCZ.po(g, '#7b4a8a', w * 0.52, h * 0.46, w * 0.98, h * 0.46, w * 0.98, h * 0.7, w * 0.52, h * 0.7);
    TCZ.po(g, '#fff', w * 0.52, h * 0.43, w * 0.7, h * 0.43, w * 0.7, h * 0.5, w * 0.52, h * 0.5);
    const r = mulberry32(44);
    for (let i = 0; i < 30; i++) {
      g.save();
      g.translate(r() * w, h * (0.68 + r() * 0.3));
      g.rotate(r() * 6);
      const s = w * (0.03 + r() * 0.04);
      g.fillStyle = ['#c8202f', '#1f55c0', '#f2c23c', '#3d8a4a', '#fff', '#e2679f'][i % 6];
      if (i % 3) g.fillRect(-s, -s * 0.7, s * 2, s * 1.4);
      else TCZ.ucakUst(g, 0, 0, s * 4, g.fillStyle);
      g.restore();
    }
    g.save();
    g.translate(w * 0.72, h * 0.22);
    g.rotate(-0.3);
    TCZ.ln(g, '#8a6a34', 1.5, 0, 0, w * 0.06, -h * 0.25);
    TCZ.pirpir(g, 0, 0, w * 0.3, 0);
    g.restore();
  },
  karne(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, w, h, ['#3b6a4c', '#1f3f2d']);
    g.fillRect(0, 0, w, h);
    g.save();
    g.translate(w / 2, h / 2);
    g.rotate(-0.06);
    g.fillStyle = '#fdf9ee';
    g.fillRect(-w * 0.37, -h * 0.4, w * 0.74, h * 0.8);
    g.fillStyle = '#b3202f';
    g.fillRect(-w * 0.37, -h * 0.4, w * 0.74, h * 0.09);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.font = `800 ${w * 0.065}px "Sofia Sans",sans-serif`;
    g.fillText('KARNE', 0, -h * 0.335);
    g.font = `600 ${w * 0.043}px "Sofia Sans",sans-serif`;
    [
      ['Türkçe', '95'],
      ['Fen', '100'],
      ['Resim', '90'],
      ['Matematik', '58'],
      ['Beden', '100'],
      ['Uçak çizme', '1000'],
    ].forEach(([a, b], i) => {
      g.textAlign = 'left';
      g.fillStyle = '#39424e';
      g.fillText(a, -w * 0.31, -h * 0.23 + i * h * 0.085);
      g.textAlign = 'right';
      g.fillStyle = b === '58' ? '#c8202f' : '#1d6f45';
      g.fillText(b, w * 0.31, -h * 0.23 + i * h * 0.085);
      TCZ.ln(g, '#dcd3bd', 1, -w * 0.31, -h * 0.205 + i * h * 0.085, w * 0.31, -h * 0.205 + i * h * 0.085);
    });
    g.restore();
  },
  kabin(g, w, h) {
    g.fillStyle = TCZ.gr(g, 0, 0, 0, h, ['#f4efe4', '#cbbfa9']);
    g.fillRect(0, 0, w, h);
    for (const d of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const t = Math.pow(0.72, i),
          x = w * (0.5 + d * 0.5 * t);
        TCZ.rr(g, x - w * 0.045 * t, h * (0.44 - 0.1 * t), w * 0.09 * t, h * 0.14 * t, w * 0.04 * t);
        g.fillStyle = '#8fc4ea';
        g.fill();
      }
    TCZ.po(g, '#4b5a78', w * 0.4, h * 0.56, w * 0.6, h * 0.56, w * 0.86, h, w * 0.14, h);
    for (let i = 5; i >= 0; i--) {
      const t = Math.pow(0.72, i);
      for (const d of [-1, 1]) {
        const x = w * (0.5 + d * 0.33 * t);
        TCZ.rr(g, x - w * 0.16 * t, h * (0.5 + 0.02 * t), w * 0.32 * t, h * 0.48 * t, w * 0.05 * t);
        g.fillStyle = TCZ.gr(g, 0, h * 0.5, 0, h * (0.5 + 0.4 * t), ['#7c1d2c', '#4a0f1b']);
        g.fill();
        TCZ.rr(g, x - w * 0.1 * t, h * (0.5 + 0.05 * t), w * 0.2 * t, h * 0.1 * t, w * 0.03 * t);
        g.fillStyle = '#d9b36a';
        g.fill();
      }
    }
    for (const d of [-1, 1]) TCZ.po(g, d < 0 ? '#d8cfbd' : '#cfc5b1', w * (0.5 + d * 0.5), h * 0.1, w * (0.5 + d * 0.09), h * 0.335, w * (0.5 + d * 0.09), h * 0.37, w * (0.5 + d * 0.5), h * 0.3);
    TCZ.po(g, '#b7ab95', w * 0.43, h * 0.33, w * 0.57, h * 0.33, w * 0.57, h * 0.56, w * 0.43, h * 0.56);
    TCZ.po(g, 'rgba(255,214,140,.55)', w * 0.3, 0, w * 0.7, 0, w * 0.53, h * 0.32, w * 0.47, h * 0.32);
  },
  sahin(g, w, h) {
    // ses hızını geçen savaş uçağı, bulut konisi
    TCZ.gok(g, w, h, ['#14427e', '#5c9ed4', '#cde4f1']);
    for (let i = 0; i < 7; i++) TCZ.bulut(g, w * (i * 0.17), h * (0.88 + (i % 2) * 0.05), w * 0.15, '#fff', i + 40);
    g.save();
    g.translate(w * 0.5, h * 0.42);
    g.rotate(-0.42);
    TCZ.parla(g, -w * 0.08, 0, w * 0.32, 'rgba(255,255,255,.6)');
    g.fillStyle = 'rgba(255,255,255,.6)';
    g.beginPath();
    g.moveTo(w * 0.1, 0);
    g.quadraticCurveTo(-w * 0.03, -h * 0.05, -w * 0.12, -h * 0.17);
    g.quadraticCurveTo(-w * 0.17, 0, -w * 0.12, h * 0.17);
    g.quadraticCurveTo(-w * 0.03, h * 0.05, w * 0.1, 0);
    g.fill();
    g.fillStyle = TCZ.gr(g, 0, -h * 0.05, 0, h * 0.05, ['#aeb8c6', '#66717f']);
    g.beginPath();
    g.moveTo(w * 0.36, 0);
    g.quadraticCurveTo(w * 0.2, -h * 0.03, w * 0.1, -h * 0.03);
    g.lineTo(-w * 0.28, -h * 0.024);
    g.lineTo(-w * 0.28, h * 0.024);
    g.lineTo(w * 0.1, h * 0.022);
    g.quadraticCurveTo(w * 0.24, h * 0.014, w * 0.36, 0);
    g.fill();
    TCZ.po(g, '#8792a1', -w * 0.12, -h * 0.022, -w * 0.24, -h * 0.12, -w * 0.31, -h * 0.12, -w * 0.27, -h * 0.02);
    TCZ.po(g, '#7a8594', w * 0.06, h * 0.01, -w * 0.16, h * 0.075, -w * 0.2, h * 0.075, -w * 0.14, h * 0.01);
    g.fillStyle = '#d9a85a';
    g.beginPath();
    g.ellipse(w * 0.16, -h * 0.03, w * 0.075, h * 0.018, 0.05, 0, TAU);
    g.fill();
    g.fillStyle = TCZ.gr(g, -w * 0.28, 0, -w * 0.5, 0, ['rgba(255,230,170,.95)', 'rgba(255,120,40,.6)', 'rgba(255,80,20,0)']);
    TCZ.po(g, g.fillStyle, -w * 0.28, -h * 0.018, -w * 0.5, 0, -w * 0.28, h * 0.018);
    g.restore();
  },
};
// ---------- boya kalemi resimleri: titrek çizgi, taşan boya
TCZ.kalem = function (g, w, sd) {
  const r = mulberry32(sd),
    j = () => (r() - 0.5) * w * 0.012;
  return {
    r,
    c(c, k, ...P) {
      g.lineCap = g.lineJoin = 'round';
      for (let n = 0; n < 2; n++) {
        g.strokeStyle = c;
        g.globalAlpha = n ? 0.45 : 0.9;
        g.lineWidth = w * k * (n ? 1.3 : 1);
        g.beginPath();
        for (let i = 0; i < P.length; i += 2) g.lineTo(P[i] * w + j(), P[i + 1] * w + j());
        g.stroke();
      }
      g.globalAlpha = 1;
    },
    o(c, k, x, y, a, b) {
      const P = [];
      for (let i = 0; i <= 18; i++) P.push(x + Math.cos((i / 18) * TAU + 0.3) * a, y + Math.sin((i / 18) * TAU + 0.3) * (b || a));
      this.c(c, k, ...P);
    },
    // karalama: dikdörtgen içini zikzakla boyar
    k(c, x, y, a, b, k) {
      const P = [],
        n = Math.round(b / 0.018);
      for (let i = 0; i <= n; i++) P.push(x + (i % 2 ? a : 0) + r() * 0.012, y + (i / n) * b);
      g.globalAlpha = 0.6;
      g.strokeStyle = c;
      g.lineWidth = w * (k || 0.014);
      g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i < P.length; i += 2) g.lineTo(P[i] * w, P[i + 1] * w);
      g.stroke();
      g.globalAlpha = 1;
    },
    yazi(t, x, y, s, c, a) {
      g.save();
      g.translate(x * w, y * w);
      g.rotate(a || 0);
      g.fillStyle = c;
      g.textAlign = 'center';
      g.font = `700 ${w * s}px "Comic Sans MS","Chalkboard SE","Sofia Sans",cursive`;
      let q = (-g.measureText(t).width / 2) * 1.06;
      g.textAlign = 'left';
      for (const h of t) {
        g.save();
        g.translate(q, j());
        g.rotate((r() - 0.5) * 0.22);
        g.fillText(h, 0, 0);
        g.restore();
        q += g.measureText(h).width * 1.06;
      }
      g.restore();
    },
    adam(x, y, s, c, sac, boy) {
      this.o('#f0b98a', 0.012, x, y, 0.045 * s);
      this.k('#f6cda4', x - 0.03 * s, y - 0.03 * s, 0.06 * s, 0.06 * s);
      this.c('#222', 0.008, x - 0.016 * s, y - 0.006, x - 0.015 * s, y);
      this.c('#222', 0.008, x + 0.016 * s, y - 0.006, x + 0.016 * s, y);
      this.c('#c8202f', 0.007, x - 0.02 * s, y + 0.014 * s, x, y + 0.026 * s, x + 0.02 * s, y + 0.014 * s);
      this.k(sac, x - 0.045 * s, y - 0.065 * s, 0.09 * s, 0.03 * s);
      const b = boy || 0.13;
      this.k(c, x - 0.04 * s, y + 0.05 * s, 0.08 * s, b * s);
      this.c(c, 0.012, x - 0.04 * s, y + 0.07 * s, x - 0.1 * s, y + 0.03 * s);
      this.c(c, 0.012, x + 0.04 * s, y + 0.07 * s, x + 0.1 * s, y + 0.02 * s);
      this.c('#333', 0.012, x - 0.02 * s, y + (b + 0.05) * s, x - 0.025 * s, y + (b + 0.13) * s);
      this.c('#333', 0.012, x + 0.02 * s, y + (b + 0.05) * s, x + 0.028 * s, y + (b + 0.13) * s);
    },
    ucak(x, y, s, c) {
      this.k(c, x - 0.24 * s, y - 0.045 * s, 0.48 * s, 0.09 * s, 0.012);
      this.c('#333', 0.01, x - 0.26 * s, y - 0.05 * s, x + 0.22 * s, y - 0.055 * s, x + 0.31 * s, y, x + 0.22 * s, y + 0.055 * s, x - 0.24 * s, y + 0.05 * s, x - 0.26 * s, y - 0.05 * s);
      this.c('#333', 0.01, x - 0.26 * s, y - 0.05 * s, x - 0.32 * s, y - 0.18 * s, x - 0.24 * s, y - 0.17 * s, x - 0.16 * s, y - 0.05 * s);
      this.k('#f2c23c', x - 0.29 * s, y - 0.15 * s, 0.07 * s, 0.09 * s, 0.012);
      this.c('#333', 0.01, x + 0.04 * s, y + 0.02 * s, x - 0.12 * s, y + 0.19 * s, x - 0.04 * s, y + 0.19 * s, x + 0.13 * s, y + 0.03 * s);
      for (let i = 0; i < 5; i++) this.o('#1f55c0', 0.007, x - 0.13 * s + i * 0.07 * s, y - 0.015 * s, 0.017 * s);
    },
    gunes(x, y, s) {
      this.k('#f7b81e', x - 0.05 * s, y - 0.05 * s, 0.1 * s, 0.1 * s);
      this.o('#f09a12', 0.012, x, y, 0.065 * s);
      for (let i = 0; i < 9; i++) this.c('#f7b81e', 0.011, x + Math.cos(i * 0.7) * 0.085 * s, y + Math.sin(i * 0.7) * 0.085 * s, x + Math.cos(i * 0.7) * 0.13 * s, y + Math.sin(i * 0.7) * 0.13 * s);
    },
  };
};
TCZ.kagit = function (g, w, h) {
  g.fillStyle = '#fbf7ec';
  g.fillRect(0, 0, w, h);
  const r = mulberry32(3);
  for (let i = 0; i < 160; i++) TCZ.el(g, r() * w, r() * h, w * 0.003, w * 0.0018, 'rgba(150,130,90,.12)');
};
// resimler 1 x 0,8 oranında tasarlandı; y de genişlik birimiyle
TCZ.P = {
  c_baba(g, w, h) {
    TCZ.kagit(g, w, h);
    const K = TCZ.kalem(g, w, 5);
    K.k('#8fc7ee', 0.02, 0.02, 0.95, 0.12, 0.02);
    K.gunes(0.86, 0.13, 1);
    K.ucak(0.4, 0.27, 1.1, '#d8352a');
    K.k('#58b05c', 0.0, 0.7, 1, 0.09, 0.02);
    K.adam(0.12, 0.55, 0.8, '#3f9a57', '#5a2d1b');
    K.adam(0.27, 0.57, 0.72, '#c8202f', '#4a2a17');
    K.adam(0.82, 0.5, 1, '#a32638', '#5a2d1b');
    K.yazi('CANIM BABAM', 0.57, 0.63, 0.055, '#1f55c0', -0.04);
  },
  c_aile(g, w, h) {
    TCZ.kagit(g, w, h);
    const K = TCZ.kalem(g, w, 12);
    K.k('#58b05c', 0.0, 0.7, 1, 0.09, 0.02);
    [
      ['#17223a', '#2a1d16', 1.25],
      ['#a32638', '#5a2d1b', 1.15],
      ['#2b2f3b', '#1d1714', 1.05],
      ['#c8202f', '#4a2a17', 0.95],
      ['#6fa8c9', '#33231a', 0.88],
      ['#e07ba0', '#6d3b1f', 0.82],
      ['#3f9a57', '#3b2417', 0.72],
      ['#6fb0de', '#7a4a28', 0.56],
    ].forEach(([c, s, k], i) => K.adam(0.085 + i * 0.119, 0.7 - 0.27 * k, k, c, s));
    K.yazi('BABA', 0.09, 0.27, 0.036, '#333');
    K.yazi('ANNE', 0.21, 0.31, 0.033, '#a32638');
    K.yazi('CİHANGİR ×4', 0.46, 0.35, 0.034, '#1f55c0', 0.05);
    K.yazi('BEN', 0.68, 0.4, 0.034, '#e2679f');
    K.yazi('BİZİM EV KALABALIK', 0.5, 0.13, 0.062, '#8a3aa0', -0.02);
  },
  c_kedi(g, w, h) {
    TCZ.kagit(g, w, h);
    const K = TCZ.kalem(g, w, 9);
    K.k('#e39a4c', 0.34, 0.42, 0.3, 0.22, 0.02);
    K.o('#b86a24', 0.012, 0.49, 0.53, 0.18, 0.14);
    K.k('#e8a457', 0.38, 0.2, 0.22, 0.17, 0.02);
    K.o('#b86a24', 0.012, 0.49, 0.29, 0.13, 0.11);
    K.c('#b86a24', 0.012, 0.39, 0.22, 0.37, 0.1, 0.46, 0.18);
    K.c('#b86a24', 0.012, 0.52, 0.18, 0.61, 0.1, 0.59, 0.22);
    K.o('#3d8a4a', 0.012, 0.45, 0.27, 0.018);
    K.o('#3d8a4a', 0.012, 0.53, 0.27, 0.018);
    for (const d of [-1, 1]) for (const q of [-0.02, 0.01, 0.04]) K.c('#555', 0.006, 0.49 + d * 0.05, 0.32, 0.49 + d * 0.2, 0.31 + q);
    K.c('#b86a24', 0.02, 0.66, 0.58, 0.78, 0.56, 0.8, 0.44);
    K.c('#c8202f', 0.008, 0.46, 0.34, 0.49, 0.355, 0.52, 0.34);
    K.c('#2e6fd0', 0.012, 0.67, 0.5, 0.95, 0.36);
    K.c('#2e6fd0', 0.012, 0.32, 0.5, 0.05, 0.36);
    K.yazi('UÇAN KEDİ', 0.5, 0.74, 0.07, '#c8202f', -0.02);
  },
  c_robot(g, w, h) {
    TCZ.kagit(g, w, h);
    g.globalAlpha = 0.5;
    for (let i = 0; i < 24; i++) {
      TCZ.ln(g, '#a9cfe0', 1, (i * w) / 22, 0, (i * w) / 22, h);
      TCZ.ln(g, '#a9cfe0', 1, 0, (i * w) / 22, w, (i * w) / 22);
    }
    g.globalAlpha = 1;
    const K = TCZ.kalem(g, w, 15);
    K.c('#22436b', 0.009, 0.3, 0.3, 0.6, 0.3, 0.6, 0.56, 0.3, 0.56, 0.3, 0.3);
    K.c('#22436b', 0.009, 0.36, 0.12, 0.54, 0.12, 0.54, 0.26, 0.36, 0.26, 0.36, 0.12);
    K.o('#22436b', 0.009, 0.41, 0.19, 0.02);
    K.o('#22436b', 0.009, 0.49, 0.19, 0.02);
    K.c('#22436b', 0.009, 0.3, 0.36, 0.14, 0.42, 0.1, 0.35);
    K.c('#22436b', 0.009, 0.6, 0.36, 0.72, 0.28);
    K.c('#22436b', 0.009, 0.38, 0.56, 0.38, 0.66, 0.32, 0.66);
    K.c('#22436b', 0.009, 0.52, 0.56, 0.52, 0.66, 0.58, 0.66);
    K.ucak(0.8, 0.24, 0.5, '#8fb0d0');
    K.c('#c8202f', 0.007, 0.6, 0.46, 0.74, 0.48);
    K.yazi('otopilot beyni', 0.84, 0.5, 0.036, '#c8202f');
    K.c('#c8202f', 0.007, 0.2, 0.4, 0.16, 0.54);
    K.yazi('çay tutan kol', 0.15, 0.585, 0.034, '#c8202f');
    K.yazi('KAPTAN-ROBOT v3', 0.5, 0.76, 0.05, '#22436b');
  },
  c_yusuf(g, w, h) {
    TCZ.kagit(g, w, h);
    const r = mulberry32(77);
    g.lineCap = 'round';
    for (const [c, n] of [
      ['#d8352a', 26],
      ['#1f55c0', 22],
      ['#f2c23c', 20],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w * 0.014;
      g.globalAlpha = 0.8;
      g.beginPath();
      let x = w * (0.3 + r() * 0.3),
        y = h * (0.35 + r() * 0.2);
      g.moveTo(x, y);
      for (let i = 0; i < n; i++) {
        const X = w * (0.18 + r() * 0.62),
          Y = h * (0.18 + r() * 0.55);
        g.bezierCurveTo(x + (r() - 0.5) * w * 0.3, y + h * 0.1, X, Y - h * 0.2, X, Y);
        x = X;
        y = Y;
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    const K = TCZ.kalem(g, w, 2);
    K.yazi('(bu bir uçakmış)', 0.52, 0.76, 0.045, '#666');
  },
  c_roket(g, w, h) {
    TCZ.kagit(g, w, h);
    const K = TCZ.kalem(g, w, 23);
    K.k('#2b3a7a', 0.02, 0.02, 0.96, 0.3, 0.022);
    for (let i = 0; i < 14; i++) K.o('#f7d34a', 0.008, 0.05 + K.r() * 0.9, 0.03 + K.r() * 0.26, 0.008);
    K.o('#f3e7b0', 0.016, 0.82, 0.13, 0.07);
    K.k('#f3e7b0', 0.77, 0.08, 0.1, 0.1, 0.02);
    K.k('#f4f4f4', 0.4, 0.2, 0.14, 0.32, 0.03);
    K.c('#333', 0.011, 0.4, 0.52, 0.4, 0.22, 0.47, 0.08, 0.54, 0.22, 0.54, 0.52, 0.4, 0.52);
    K.k('#d8352a', 0.42, 0.13, 0.1, 0.08);
    K.c('#d8352a', 0.014, 0.4, 0.4, 0.31, 0.54, 0.4, 0.5);
    K.c('#d8352a', 0.014, 0.54, 0.4, 0.63, 0.54, 0.54, 0.5);
    K.o('#1f55c0', 0.012, 0.47, 0.31, 0.035);
    for (let i = 0; i < 9; i++) K.c(i % 2 ? '#f7b81e' : '#ef6a1c', 0.018, 0.41 + i * 0.015, 0.54, 0.38 + i * 0.023, 0.62 + K.r() * 0.07);
    K.yazi('BABAM UZAYA GİDİYOR', 0.5, 0.75, 0.056, '#d8352a', 0.015);
  },
  c_kalp(g, w, h) {
    TCZ.kagit(g, w, h);
    const K = TCZ.kalem(g, w, 31),
      P = [];
    for (let n = 0; n < 9; n++) {
      const k = 0.0165 - n * 0.0017;
      const Q = [];
      for (let i = 0; i <= 30; i++) {
        const t = (i / 30) * TAU;
        Q.push(0.5 + 16 * Math.pow(Math.sin(t), 3) * k, 0.36 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * k);
      }
      if (!n) P.push(...Q);
      K.c(n ? '#ea6a80' : '#c8202f', n ? 0.013 : 0.016, ...Q);
    }
    K.ucak(0.17, 0.14, 0.42, '#8fc7ee');
    K.ucak(0.84, 0.62, 0.42, '#f2c23c');
    K.yazi('İYİ Kİ BABAMSIN', 0.5, 0.75, 0.066, '#8a3aa0');
  },
};
// hazır resim: { c tuval }, en son kullanılan 26 tanesi bellekte
TCZ.resim = function (ad, w, h, o) {
  w = Math.round(w || 480);
  h = Math.round(h || (this.P[ad] ? w * 0.8 : w * 1.25));
  const k = ad + w + 'x' + h + (o ? JSON.stringify(o) : '');
  let c = this.sc.get(k);
  if (c) {
    this.sc.delete(k);
    this.sc.set(k, c);
    return c;
  }
  c = this.tuval(w, h);
  const g = c.getContext('2d'),
    f = this.S[ad] || this.P[ad] || this.S.gunbatimi;
  try {
    f(g, w, h, o || {});
  } catch (e) {
    console.warn('resim', ad, e);
  }
  this.sc.set(k, c);
  if (this.sc.size > 26) this.sc.delete(this.sc.keys().next().value);
  return c;
};
