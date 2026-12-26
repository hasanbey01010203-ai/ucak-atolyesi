// =====================================================================
//  HARİTA EKRANI: altta harita (kaydırınca çizilir), üstte rota ve işaretler (her karede)
// =====================================================================
const HM = {
  x: 0.58, // görüntünün ortası, dünya genişliği 1 birim (Mercator)
  y: 0.37,
  w: 6000, // dünyanın ekrandaki genişliği (piksel)
  fl: 'tr',
  q: '',
  kir: true,
  P: new Map(),
};
// Mercator: enlem → y
const mcY = (la) => 0.5 - Math.log(Math.tan(Math.PI / 4 + (la * RAD) / 2)) / TAU,
  mcX = (lo) => lo / 360 + 0.5,
  ULKE = [
    ['TÜRKİYE', 35.2, 38.95, 1],
    ['Yunanistan', 22, 39.6, 3],
    ['Bulgaristan', 25.2, 42.7, 3],
    ['Romanya', 25, 45.9, 3],
    ['Ukrayna', 31, 49, 2],
    ['Gürcistan', 43.6, 42.1, 3],
    ['Ermenistan', 44.8, 40.45, 4],
    ['Azerbaycan', 47.8, 40.5, 3],
    ['İran', 54, 32.5, 2],
    ['Irak', 43.5, 33, 2],
    ['Suriye', 38.6, 35, 3],
    ['Kıbrıs', 33.2, 35.02, 4],
    ['Mısır', 29, 26.6, 2],
    ['Libya', 17.5, 27, 2],
    ['Cezayir', 2.6, 28, 2],
    ['Fas', -6.4, 31.8, 3],
    ['Tunus', 9.5, 34, 4],
    ['Suudi Arabistan', 45, 23.6, 2],
    ['Yemen', 47.6, 15.7, 3],
    ['Umman', 56.6, 20.6, 3],
    ['Rusya', 95, 62, 1],
    ['Kazakistan', 67, 48, 2],
    ['Türkmenistan', 59.5, 39.2, 3],
    ['Özbekistan', 63.8, 41.8, 3],
    ['Kırgızistan', 74.6, 41.4, 4],
    ['Afganistan', 66, 33.8, 3],
    ['Pakistan', 69.3, 29.6, 3],
    ['Hindistan', 79, 22.5, 1],
    ['Nepal', 84, 28.35, 4],
    ['Moğolistan', 103.5, 46.8, 2],
    ['Çin', 103, 35, 1],
    ['Japonya', 138.4, 36.6, 2],
    ['Güney Kore', 127.9, 36.4, 4],
    ['Tayland', 101, 15.6, 3],
    ['Vietnam', 107.8, 14.4, 4],
    ['Malezya', 102.3, 4.1, 4],
    ['Endonezya', 114, -1.2, 2],
    ['Filipinler', 122.6, 12.6, 3],
    ['Avustralya', 134, -25, 1],
    ['Yeni Zelanda', 172, -42.6, 3],
    ['İtalya', 12.6, 43, 3],
    ['Fransa', 2.4, 46.7, 2],
    ['İspanya', -3.8, 39.6, 2],
    ['Portekiz', -8.1, 39.6, 4],
    ['Almanya', 10.3, 51.3, 2],
    ['Polonya', 19.4, 52.1, 3],
    ['Avusturya', 14.4, 47.5, 4],
    ['İsviçre', 8.2, 46.8, 4],
    ['Birleşik Krallık', -1.7, 52.8, 3],
    ['İrlanda', -8, 53.2, 4],
    ['Norveç', 9, 61.4, 3],
    ['İsveç', 15.4, 62.2, 3],
    ['Finlandiya', 26.3, 63.5, 3],
    ['İzlanda', -18.6, 64.95, 3],
    ['Sırbistan', 20.8, 44.1, 4],
    ['Macaristan', 19.3, 47.1, 4],
    ['Sudan', 30, 15.8, 2],
    ['Etiyopya', 39.6, 8.6, 3],
    ['Kenya', 37.9, 0.6, 3],
    ['Nijerya', 8, 9.6, 3],
    ['Çad', 18.6, 15.4, 3],
    ['Nijer', 9.4, 17.4, 3],
    ['Mali', -2.6, 18.6, 3],
    ['Kongo DC', 23.4, -2.8, 2],
    ['Tanzanya', 34.8, -6.4, 3],
    ['Angola', 17.6, -12.3, 3],
    ['Namibya', 17.2, -21.6, 3],
    ['Güney Afrika', 23.8, -30.2, 2],
    ['Madagaskar', 46.6, -19.6, 3],
    ['Kanada', -105, 58, 1],
    ['ABD', -99, 39.5, 1],
    ['Alaska', -152, 65, 3],
    ['Meksika', -102.4, 24, 2],
    ['Küba', -78.6, 21.9, 4],
    ['Kolombiya', -73.2, 3.8, 3],
    ['Venezuela', -66, 7.4, 3],
    ['Peru', -75.2, -9.6, 3],
    ['Brezilya', -53, -9.6, 1],
    ['Bolivya', -64.6, -16.8, 3],
    ['Şili', -70.9, -27, 4],
    ['Arjantin', -65.4, -35, 2],
    ['Grönland', -41, 73, 2],
  ],
  DENIZ = [
    ['Karadeniz', 34.4, 43.2, 2],
    ['Akdeniz', 18.4, 34.6, 2],
    ['Ege Denizi', 25.1, 38.6, 4],
    ['Marmara', 28.1, 40.7, 5],
    ['Hazar Denizi', 50.9, 41.7, 3],
    ['Kızıldeniz', 37.9, 20.6, 3],
    ['Basra Körfezi', 51.2, 27, 4],
    ['Kuzey Denizi', 3.4, 56.2, 3],
    ['Atlas Okyanusu', -38, 32, 1],
    ['Güney Atlantik', -16, -24, 2],
    ['Hint Okyanusu', 76, -16, 1],
    ['Büyük Okyanus', -150, 12, 1],
    ['Büyük Okyanus', 168, 22, 2],
    ['Karayip Denizi', -75, 15, 3],
    ['Umman Denizi', 63, 15.5, 3],
    ['Norveç Denizi', 2, 67, 3],
    ['Güney Çin Denizi', 113.6, 13.6, 3],
    ['Van Gölü', 42.95, 38.62, 7],
  ],
  // yalnız yakında görünen, havaalanı olmayan şehirler
  SEHIR = [
    ['Bursa', 29.06, 40.19],
    ['Eskişehir', 30.52, 39.78],
    ['Edirne', 26.56, 41.68],
    ['Çanakkale', 26.41, 40.15],
    ['Balıkesir', 27.89, 39.65],
    ['Denizli', 29.09, 37.78],
    ['Isparta', 30.55, 37.76],
    ['Afyonkarahisar', 30.54, 38.76],
    ['Kastamonu', 33.78, 41.38],
    ['Sinop', 35.15, 42.03],
    ['Çorum', 34.95, 40.55],
    ['Sivas', 37.02, 39.75],
    ['Malatya', 38.31, 38.35],
    ['Elazığ', 39.22, 38.68],
    ['Şanlıurfa', 38.79, 37.16],
    ['Mardin', 40.74, 37.31],
    ['Hatay', 36.16, 36.2],
    ['Kahramanmaraş', 36.93, 37.58],
    ['Giresun', 38.39, 40.91],
    ['Ordu', 37.88, 40.98],
    ['Artvin', 41.82, 41.18],
    ['Erzincan', 39.49, 39.75],
    ['Hakkâri', 43.74, 37.57],
    ['Zonguldak', 31.79, 41.45],
    ['Lefkoşa', 33.36, 35.17],
    ['Selanik', 22.94, 40.64],
    ['Sofya', 23.32, 42.7],
    ['Tiflis', 44.8, 41.72],
    ['Halep', 37.16, 36.2],
    ['Beyrut', 35.5, 33.89],
  ];
// kıyı verisi → yaylar (KA) ve ülke halkaları (KR); çizimden bağımsız, dünya kurulurken de kullanılır
HM.oku = function () {
  if (this.KA) return;
  this.KA = KIYI.a.split('~').map((s) => {
    const o = [];
    let x = 0,
      y = 0,
      i = 0;
    const n = () => {
      let v = 0,
        k = 0,
        c;
      do {
        c = s.charCodeAt(i++) - 59;
        v |= (c & 31) << k;
        k += 5;
      } while (c & 32);
      return v & 1 ? ~(v >> 1) : v >> 1;
    };
    while (i < s.length) {
      x += n();
      y += n();
      o.push(x / KIYI.q / 360, mcY(clamp(90 - y / KIYI.q, -85, 85.05)));
    }
    return o;
  });
  this.KR = KIYI.r.split('|').map((u) => u.split(';').map((r) => r.split(',').map((v) => (v[0] === '~' ? ~+v.slice(1) : +v))));
};
HM.coz = function () {
  // ülke yolları: kaba (uzak) ve ince (yakın)
  this.oku();
  const A = this.KA,
    say = new Uint8Array(A.length),
    kaba = (a, t) => {
      const o = [a[0], a[1]];
      let X = a[0],
        Y = a[1];
      for (let i = 2; i < a.length - 2; i += 2)
        if (Math.abs(a[i] - X) + Math.abs(a[i + 1] - Y) > t) {
          X = a[i];
          Y = a[i + 1];
          o.push(X, Y);
        }
      if (a.length > 2) o.push(a[a.length - 2], a[a.length - 1]);
      return o;
    },
    S = [A.map((a) => kaba(a, 0.0011)), A];
  this.U = this.KR.map((R, ui) => {
    const b = [9, 9, -9, -9],
      p = S.map((D, l) => {
        const P = new Path2D();
        for (const r of R) {
          let f = 1,
            X = 0;
          for (const k of r) {
            const a = D[k < 0 ? ~k : k],
              n = a.length;
            for (let j = 0; j < n; j += 2) {
              const q = k < 0 ? n - 2 - j : j,
                // tarih çizgisini aşan kıyılar kesintisiz sürsün
                x = f ? a[q] : a[q] - Math.round(a[q] - X),
                y = a[q + 1];
              X = x;
              if (f) P.moveTo(x, y);
              else if (j) P.lineTo(x, y);
              f = 0;
              if (l) {
                b[0] = Math.min(b[0], x);
                b[1] = Math.min(b[1], y);
                b[2] = Math.max(b[2], x);
                b[3] = Math.max(b[3], y);
              }
            }
          }
          P.closePath();
        }
        return P;
      });
    for (const r of R) for (const k of r) say[k < 0 ? ~k : k]++;
    return { p, b, tr: ui === KIYI.tr };
  });
  // kıyı tek ülkeye değer, sınır iki ülkeye
  this.C = S.map((D) => {
    const k = new Path2D(),
      s = new Path2D();
    D.forEach((a, i) => {
      if (KIYI.gizli.includes(i)) return;
      const P = say[i] > 1 ? s : k;
      P.moveTo(a[0], a[1]);
      for (let j = 2; j < a.length; j += 2) {
        const p = a[j - 2],
          q = a[j],
          e = (v) => v < 2e-4 || v > 1 - 2e-4;
        if (Math.abs(q - p) > 0.5 || (e(p) && e(q))) P.moveTo(q, a[j + 1]);
        else P.lineTo(q, a[j + 1]);
      }
    });
    return [k, s];
  });
  for (const a of HR.L) {
    a.mx = mcX(a.lon);
    a.my = mcY(a.lat);
  }
};
HM.boyut = function () {
  const r = $('#s-harita').getBoundingClientRect();
  this.W = r.width || innerWidth;
  this.H = r.height || innerHeight;
  this.pr = Math.min(devicePixelRatio || 1, 2);
  for (const c of [this.c0, this.c1]) {
    c.width = Math.round(this.W * this.pr);
    c.height = Math.round(this.H * this.pr);
  }
  $('#s-harita').style.setProperty('--rh', $('#hr-rota').offsetHeight + 'px');
  $('#s-harita').style.setProperty('--uh', $('#hr-ust').offsetHeight + 'px');
  this.sinir();
  this.kir = true;
};
const MY0 = mcY(80),
  MY1 = mcY(-58);
HM.sinir = function () {
  this.w = clamp(this.w, Math.max(this.H / (MY1 - MY0), Math.min(this.W, 700)), 60000);
  const h = this.H / 2 / this.w;
  this.y = clamp(this.y, MY0 + h, Math.max(MY0 + h, MY1 - h));
  this.x -= Math.floor(this.x);
};
// dünya → ekran (en yakın tekrar)
HM.sx = function (mx) {
  let d = mx - this.x;
  d -= Math.round(d);
  return this.W / 2 + d * this.w;
};
HM.sy = function (my) {
  return this.H / 2 + (my - this.y) * this.w;
};
// ---------- alt katman
HM.ciz0 = function () {
  const g = this.g0,
    { W, H, w, pr } = this,
    l = w > 3600 ? 1 : 0;
  g.setTransform(pr, 0, 0, pr, 0, 0);
  const s = g.createLinearGradient(0, 0, 0, H);
  s.addColorStop(0, '#0a1734');
  s.addColorStop(0.55, '#0b1a3a');
  s.addColorStop(1, '#0d1f45');
  g.fillStyle = s;
  g.fillRect(0, 0, W, H);
  // enlem ve boylam çizgileri
  const ad = w > 14000 ? 2 : w > 5000 ? 5 : 15;
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(150,182,238,.07)';
  g.beginPath();
  for (let a = -180; a < 180; a += ad) {
    const x = this.sx(mcX(a));
    if (x > 0 && x < W) {
      g.moveTo(x, 0);
      g.lineTo(x, H);
    }
  }
  for (let a = -75; a < 85; a += ad) {
    const y = this.sy(mcY(a));
    if (y > 0 && y < H) {
      g.moveTo(0, y);
      g.lineTo(W, y);
    }
  }
  g.stroke();
  const x0 = this.x - W / 2 / w,
    x1 = this.x + W / 2 / w,
    y0 = this.y - H / 2 / w,
    y1 = this.y + H / 2 / w;
  g.lineJoin = 'round';
  for (let k = Math.floor(x0) - 1; k <= Math.floor(x1) + 1; k++) {
    const e = pr * w;
    g.setTransform(e, 0, 0, e, pr * (W / 2 + (k - this.x) * w), pr * (H / 2 - this.y * w));
    // sığ su parıltısı
    for (const [q, c] of [
      [15, 'rgba(70,120,210,.10)'],
      [7, 'rgba(70,120,210,.16)'],
    ]) {
      g.lineWidth = q / w;
      g.strokeStyle = c;
      g.stroke(this.C[l][0]);
    }
    for (const u of this.U) {
      const b = u.b;
      if (b[2] + k < x0 || b[0] + k > x1 || b[3] < y0 || b[1] > y1) continue;
      g.fillStyle = u.tr ? '#2a4a86' : '#1b3263';
      g.fill(u.p[l], 'evenodd');
    }
    g.lineWidth = 0.8 / w;
    g.strokeStyle = 'rgba(150,182,238,.3)';
    g.stroke(this.C[l][1]);
    g.lineWidth = 1 / w;
    g.strokeStyle = 'rgba(150,182,238,.5)';
    g.stroke(this.C[l][0]);
    const t = this.U[KIYI.tr];
    if (t) {
      g.lineWidth = 1.5 / w;
      g.strokeStyle = 'rgba(225,236,255,.9)';
      g.stroke(t.p[l]);
    }
  }
  g.setTransform(pr, 0, 0, pr, 0, 0);
  this.yazi(g);
};
HM.yazi = function (g) {
  const { W, H, w } = this,
    z = Math.log2(w / 256),
    B = (this.kutu = []);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  // seçili ve büyük havaalanlarının adları için yer ayrılır
  for (const a of this.gor()) {
    const x = this.sx(a.mx),
      y = this.sy(a.my);
    if (x > -20 && x < W + 20 && y > -20 && y < H + 20) B.push([x - 12, y - 14, x + 12, y + 28]);
  }
  const yaz = (t, lo, la, f, r, h, sp) => {
    const x = this.sx(mcX(lo)),
      y = this.sy(mcY(la));
    if (x < -60 || x > W + 60 || y < 0 || y > H) return;
    g.font = f;
    if ('letterSpacing' in g) g.letterSpacing = (sp || 0) + 'px';
    const m = g.measureText(t).width / 2 + 3;
    if (B.some((b) => b[0] < x + m && b[2] > x - m && b[1] < y + h && b[3] > y - h)) return;
    B.push([x - m, y - h, x + m, y + h]);
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(20,48,104,.9)';
    g.strokeText(t, x, y);
    g.fillStyle = r;
    g.fillText(t, x, y);
  };
  for (const [t, lo, la, k] of DENIZ)
    if (z > k + 0.7) yaz(t, lo, la, 'italic 600 ' + (k < 2 ? 16 : 14) + 'px "Sofia Sans",sans-serif', 'rgba(120,150,205,.9)', 9, 1.5);
  for (const [t, lo, la, k] of ULKE)
    if (z > k + (k > 1 ? 1.3 : 0.6) && (k > 1 || z < 7.6))
      yaz(
        t,
        lo,
        la,
        '700 ' + (k === 1 ? 15 : 13) + 'px "Sofia Sans",sans-serif',
        t === 'TÜRKİYE' ? 'rgba(238,244,255,.95)' : 'rgba(163,180,208,.9)',
        9,
        k === 1 ? 2 : 0.5,
      );
  if (z > 5.9) {
    for (const [t, lo, la] of SEHIR) {
      const n = B.length;
      yaz(t, lo, la - 26 / w / 0.0036 / 1.2, '600 12.5px "Sofia Sans",sans-serif', 'rgba(163,180,208,.95)', 8, 0);
      if (B.length > n) {
        g.beginPath();
        g.arc(this.sx(mcX(lo)), this.sy(mcY(la)), 1.8, 0, TAU);
        g.fillStyle = 'rgba(163,180,208,.95)';
        g.fill();
      }
    }
  }
  if ('letterSpacing' in g) g.letterSpacing = '0px';
};
// ---------- rota: büyük daire
HM.rota = function () {
  const [d, a] = this.uclar(1),
    v = (p) => [Math.cos(p.lat * RAD) * Math.cos(p.lon * RAD), Math.cos(p.lat * RAD) * Math.sin(p.lon * RAD), Math.sin(p.lat * RAD)],
    A = v(d),
    B = v(a),
    o = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) || 1e-6,
    N = 96,
    R = (this.R = new Float64Array((N + 1) * 2));
  let px = 0;
  for (let i = 0; i <= N; i++) {
    const s = Math.sin((1 - i / N) * o) / Math.sin(o),
      t = Math.sin((i / N) * o) / Math.sin(o),
      x = A[0] * s + B[0] * t,
      y = A[1] * s + B[1] * t,
      z = A[2] * s + B[2] * t;
    let X = Math.atan2(y, x) / TAU + 0.5;
    if (i) X -= Math.round(X - px);
    px = X;
    R[i * 2] = X;
    R[i * 2 + 1] = mcY(Math.asin(z) / RAD);
  }
};
// rotayı panellerin arasında kalan boşluğa sığdır
HM.sigdir = function (hemen) {
  const R = this.R,
    b = [9, 9, -9, -9];
  for (let i = 0; i < R.length; i += 2) {
    b[0] = Math.min(b[0], R[i]);
    b[1] = Math.min(b[1], R[i + 1]);
    b[2] = Math.max(b[2], R[i]);
    b[3] = Math.max(b[3], R[i + 1]);
  }
  const f = this.bos(),
    w = clamp(Math.min((f[2] - f[0] - (this.W < 901 ? 120 : 210)) / (b[2] - b[0] + 1e-5), (f[3] - f[1] - 90) / (b[3] - b[1] + 1e-5)), 300, 14000);
  this.git((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, w, hemen);
};
// panellerin örtmediği alan
HM.bos = function () {
  const dik = this.W < 901 && this.H > this.W,
    kis = this.H < 561,
    s = $('#hr-sol').getBoundingClientRect(),
    u = $('#hr-ust').getBoundingClientRect(),
    r = $('#hr-rota').getBoundingClientRect();
  if (dik) return [0, u.bottom, this.W, r.top || this.H];
  return [s.right, 0, kis || this.W < 1500 ? r.left || this.W : this.W, this.H];
};
// ortası boş alana denk gelecek biçimde uç
HM.git = function (x, y, w, hemen) {
  const f = this.bos(),
    m = Math.max(this.H / (MY1 - MY0), Math.min(this.W, 700));
  w = clamp(w, m, 60000);
  x += (this.W / 2 - (f[0] + f[2]) / 2) / w;
  y += (this.H / 2 - (f[1] + f[3]) / 2) / w;
  this.vx = this.vy = 0;
  if (hemen || this.az) {
    this.an = null;
    this.x = x;
    this.y = y;
    this.w = w;
    this.sinir();
    this.kir = true;
    return;
  }
  let dx = x - this.x;
  dx -= Math.round(dx);
  const h = this.H / 2 / w;
  y = clamp(y, MY0 + h, Math.max(MY0 + h, MY1 - h));
  this.an = {
    t: 0,
    x: this.x,
    y: this.y,
    w: this.w,
    dx,
    Y: y,
    W: w,
    up: Math.max(0, Math.log((Math.hypot(dx, y - this.y) * Math.min(w, this.w)) / this.W || 1e-9)) * 0.9,
  };
};
// rotanın iki ucu; uçuşta: uçağın yeri ve seçilen hedef
HM.uclar = function (yol) {
  if (!this.ucus) return [HR.dep(), HR.arr()];
  const [lat, lon] = DU.ll(DU.yer(FM.a.p.x, FM.a.p.z)),
    T = DU.hed;
  if (!yol) return [null, T];
  return [{ lat, lon }, T || { lat: lat + 0.01, lon }];
};
HM.gor = function () {
  const [d, a] = this.uclar();
  return HR.L.filter((p) => this.fl !== 'tr' || p.tr || p === d || p === a || p === this.se);
};
// ---------- üst katman
HM.ciz1 = function (t) {
  const g = this.g1,
    { W, H, w, pr, R } = this,
    z = Math.log2(w / 256),
    [d, a] = this.uclar(),
    cz = this.ucus ? !!a : HM.md !== 'serbest';
  g.setTransform(pr, 0, 0, pr, 0, 0);
  g.clearRect(0, 0, W, H);
  g.lineCap = g.lineJoin = 'round';
  const N = R.length / 2,
    X0 = this.sx(R[0]),
    X = (i) => X0 + (R[i * 2] - R[0]) * w,
    Y = (i) => this.sy(R[i * 2 + 1]);
  const yol = () => {
    g.beginPath();
    // tarih çizgisini aşan rotalar iki yanda da görünsün
    for (const k of w < W * 1.6 ? [-w, 0, w] : [0]) for (let i = 0; i < N; i++) i ? g.lineTo(X(i) + k, Y(i)) : g.moveTo(X(i) + k, Y(i));
  };
  if (cz) {
    yol();
    g.lineWidth = 9;
    g.strokeStyle = 'rgba(150,182,238,.2)';
    g.stroke();
    g.lineWidth = 2.4;
    g.strokeStyle = '#e6efff';
    g.stroke();
    if (!this.az) {
      g.setLineDash([3, 26]);
      g.lineDashOffset = -t * 34;
      g.lineWidth = 3;
      g.strokeStyle = '#ffffff';
      g.stroke();
      g.setLineDash([]);
    }
  }
  // havaalanları: önce noktalar, sonra adlar
  const L = this.gor(),
    ON = [];
  this.nk = this.nk || [];
  this.nk.length = 0;
  for (const p of L) {
    const x = this.sx(p.mx),
      y = this.sy(p.my);
    if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue;
    const o = p === d || p === a || p === this.se || p === this.uz;
    this.nk.push(p);
    p.px = x;
    p.py = y;
    if (o) ON.unshift(p);
    else ON.push(p);
    if (o) continue;
    const r = z < 3.2 ? 3.2 : 4.4;
    g.beginPath();
    g.arc(x, y, r + 2.6, 0, TAU);
    g.fillStyle = 'rgba(10,23,50,.9)';
    g.fill();
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fillStyle = p.sz > 2 ? '#eef4ff' : '#a3b4d0';
    g.fill();
  }
  const B = [],
    sg = this.bos()[2];
  g.textBaseline = 'middle';
  for (const p of ON.sort((q, r) => (r === d || r === a ? 9 : r === this.se ? 8 : r.sz) - (q === d || q === a ? 9 : q === this.se ? 8 : q.sz))) {
    const x = p.px,
      y = p.py,
      o = p === d || p === a;
    if (o || p === this.se || p === this.uz) {
      const n = o ? 9 : 7;
      if (!this.az) {
        const u = (t * 0.55 + (p === a ? 0.5 : 0)) % 1;
        g.beginPath();
        g.arc(x, y, n + u * 17, 0, TAU);
        g.lineWidth = 2;
        g.strokeStyle = 'rgba(230,239,255,' + (0.55 * (1 - u)).toFixed(3) + ')';
        g.stroke();
      }
      g.beginPath();
      g.arc(x, y, n, 0, TAU);
      g.fillStyle = p === a ? '#0a1732' : '#e6efff';
      g.fill();
      g.lineWidth = 3;
      g.strokeStyle = p === a ? '#e6efff' : '#0a1732';
      g.stroke();
      if (p === a) {
        g.beginPath();
        g.arc(x, y, 3, 0, TAU);
        g.fillStyle = '#e6efff';
        g.fill();
      }
    }
    if (!o && p !== this.se && p !== this.uz && z < (p.sz > 2 ? 2.9 : p.tr ? 4.6 : 3.4)) continue;
    g.font = (o ? '900 22px' : '900 17px') + ' "Sofia Sans Extra Condensed","Arial Narrow",sans-serif';
    const ad = p.city,
      m = g.measureText(ad).width + 6,
      h = o ? 11 : 9;
    // sağ, sol, alt, üst: ilk boş yer
    let k = null;
    for (const [lx, ly] of [
      [x + 12, y],
      [x - 12 - m, y],
      [x - m / 2, y + 21],
      [x - m / 2, y - 21],
    ])
      if (lx + m < sg && !B.some((b) => b[0] < lx + m && b[2] > lx && b[1] < ly + h && b[3] > ly - h)) {
        k = [lx, ly];
        break;
      }
    if (!k) {
      if (!o) continue;
      k = [x + 12, y];
    }
    B.push([k[0], k[1] - h, k[0] + m, k[1] + h]);
    g.textAlign = 'left';
    g.lineWidth = 4;
    g.strokeStyle = 'rgba(8,20,46,.92)';
    g.strokeText(ad, k[0] + 3, k[1]);
    g.fillStyle = o ? '#ffffff' : '#c9d7f2';
    g.fillText(ad, k[0] + 3, k[1]);
  }
  // rotada uçan küçük uçak; uçuşta uçağın gerçek yeri ve yönü
  if (this.ucus) {
    const F = FM.a.F,
      q = Math.hypot(F.x, F.z) || 1,
      [la, lo] = DU.ll(DU.yer(FM.a.p.x + (F.x / q) * 150, FM.a.p.z + (F.z / q) * 150));
    let dx = mcX(lo) - R[0];
    dx -= Math.round(dx);
    this.ucakCiz(g, X(0), Y(0), Math.atan2(mcY(la) - R[1], dx), 1, 1.7);
  } else if (cz) {
    const u = this.az ? 0.5 : (t / 9) % 1,
      e = 0.04 + 0.92 * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u)),
      i = Math.min(N - 2, Math.floor(e * (N - 1))),
      f = e * (N - 1) - i,
      x = lerp(X(i), X(i + 1), f),
      y = lerp(Y(i), Y(i + 1), f);
    this.ucakCiz(g, x, y, Math.atan2(Y(i + 1) - Y(i), X(i + 1) - X(i)), this.az ? 1 : Math.min(1, u * 14, (1 - u) * 14), 1.25);
  }
};
HM.ucakCiz = function (g, x, y, yon, al, b) {
  g.save();
  g.translate(x, y);
  g.rotate(yon + Math.PI / 2);
  g.globalAlpha = al;
  g.scale(b, b);
  g.translate(-12, -12);
  g.lineWidth = 3;
  g.strokeStyle = 'rgba(8,20,46,.95)';
  g.stroke(this.uc);
  g.fillStyle = '#e50f24';
  g.fill(this.uc);
  g.restore();
};
HM.kare = function (t) {
  if (UI.cur !== 's-harita') {
    this.don = 0;
    return;
  }
  requestAnimationFrame((q) => this.kare(q));
  const dt = Math.min(0.05, (t - (this.t || t)) / 1000);
  this.t = t;
  const A = this.an;
  if (A) {
    A.t = Math.min(1, A.t + dt / (0.75 + A.up * 0.25));
    const u = A.t * A.t * (3 - 2 * A.t);
    this.w = Math.exp(lerp(Math.log(A.w), Math.log(A.W), u) - A.up * Math.sin(Math.PI * u) * 0.8);
    this.x = A.x + A.dx * u;
    this.y = lerp(A.y, A.Y, u);
    if (A.t >= 1) this.an = null;
    this.sinir();
    this.kir = true;
  } else if (!this.P.size && (this.vx || this.vy)) {
    this.x -= (this.vx * dt) / this.w;
    this.y -= (this.vy * dt) / this.w;
    const k = Math.exp(-4.2 * dt);
    this.vx *= k;
    this.vy *= k;
    if (Math.hypot(this.vx, this.vy) < 8) this.vx = this.vy = 0;
    this.sinir();
    this.kir = true;
  }
  if (this.kir) {
    this.kir = false;
    this.ciz0();
    this.kartYer();
  }
  this.ciz1(t / 1000);
};
// ---------- kart ve paneller
HM.sec = function (p, git) {
  const K = $('#hr-kart');
  this.se = p;
  K.hidden = !p;
  $('#s-harita').classList.remove('ara');
  this.liste();
  if (!p) return;
  K.style.animation = 'none';
  void K.offsetWidth;
  K.style.animation = '';
  $('#hr-kn').textContent = p.city;
  $('#hr-kd').textContent = p.name + ', ' + p.country;
  const C = $('#hr-kc');
  C.innerHTML = '';
  for (const t of [p.ic + ' / ' + p.ia, 'Rakım ' + UN.H(p.el), 'Pist ' + fmt(p.rw) + ' m']) C.append(el('span', 'lx-chip', t));
  $('#hr-kt').textContent = (HR.T[p.ic] || '') + (p.rw < 2600 ? ' Oyunda pist ' + fmt(HR.pl(p)) + ' metreye uzatıldı.' : '');
  const [kd, ka] = this.uclar(),
    d = p === kd,
    a = p === ka;
  $('#hr-kk').disabled = d;
  $('#hr-kk').textContent = d ? 'Kalkış burası' : 'Buradan kalk';
  $('#hr-kv').disabled = a;
  $('#hr-kv').textContent = this.ucus ? (a ? 'Hedefin burası' : 'Buraya uç') : a ? 'Varış burası' : 'Buraya in';
  if (git) this.git(p.mx, p.my, Math.max(this.w, p.tr ? 9000 : 3600));
  this.kartYer();
};
HM.kartYer = function () {
  const K = $('#hr-kart'),
    p = this.se;
  if (!p || (this.W < 901 && this.H > this.W) || this.H < 561) return;
  const x = this.sx(p.mx),
    y = this.sy(p.my),
    h = K.offsetHeight || 260,
    f = this.bos(),
    sag = x + 24 + 304 < (this.W > 1000 ? this.W - 76 : f[2]);
  let L = sag ? x + 24 : x - 24 - 304,
    T = clamp(y - h / 2, 14, this.H - h - 14);
  L = clamp(L, f[0] + 10, this.W - 304 - 74);
  const r = $('#hr-rota').getBoundingClientRect();
  if (L + 304 > r.left - 8 && T + h > r.top - 10) {
    if (r.top - 10 - h >= 14) T = r.top - 10 - h;
    else L = r.left - 314;
  }
  K.style.left = L + 'px';
  K.style.top = T + 'px';
};
const duz = (t) =>
  t
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüâîéã]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', é: 'e', ã: 'a' })[c])
    .replace(/[^a-z0-9]+/g, ' ');
HM.liste = function () {
  const G = $('#hr-list'),
    q = duz(this.q).trim(),
    s = G.scrollTop,
    [d, a] = this.uclar(),
    // arama bütün dünyada yapılır; kelime başı eşleşenler önde
    L = q
      ? HR.L.map((p) => {
          const t = ' ' + duz([p.city, p.ic, p.ia, p.name, p.country].join(' '));
          return [p, t.startsWith(' ' + q) ? 0 : t.includes(' ' + q) ? 1 : t.includes(q) ? 2 : 9];
        })
          .filter((r) => r[1] < 9)
          .sort((x, y) => x[1] - y[1])
          .map((r) => r[0])
      : HR.L.filter((p) => p.tr === (this.fl === 'tr')).sort((x, y) => x.city.localeCompare(y.city, 'tr'));
  G.innerHTML = '';
  for (const p of L) {
    const b = el('button', 'hr-s' + (p === this.se ? ' on' : ''));
    b.append(el('b', '', p.city), el('span', '', p.tr ? p.name : p.country));
    const i = el('i', '', p.ia);
    if (p === d || p === a) i.append(el('em', '', p === d ? 'Kalkış' : this.ucus ? 'Hedef' : 'Varış'));
    b.append(i);
    b.onclick = () => {
      AU.click();
      $('#hr-q').blur();
      this.sec(p, 1);
    };
    G.append(b);
  }
  if (!L.length) G.append(el('p', 'hr-yok', 'Bu adla bir havalimanı yok. Şehir adını ya da IST gibi üç harfli kodu dene.'));
  G.scrollTop = s;
};
const HMOD = [
  ['sefer', 'Yolculuk', (d, a) => d.city + ' pistinden kalkıp ' + a.city + ' pistine inersin. Oyunda yol kısadır: iki pist arası yaklaşık 16 km.'],
  ['serbest', 'Serbest uçuş', (d) => d.city + ' pistinden kalkarsın. Havadayken üstteki mavi oka dokun, istediğin ülkeyi seç.'],
  ['inis', 'Sadece iniş', (d, a) => a.city + ' pistine 5 km kala havada başlarsın. Gerisi sende.'],
];
HM.panel = function () {
  if (this.ucus) {
    DU.panel();
    for (const [i, k] of ['tr', 'dunya'].entries()) $('#hr-fl').children[i].setAttribute('aria-pressed', k === this.fl);
    this.rota();
    this.liste();
    $('#s-harita').style.setProperty('--rh', $('#hr-rota').offsetHeight + 'px');
    this.kir = true;
    return;
  }
  $('#hr-go span').textContent = 'Uç';
  const d = HR.dep(),
    a = HR.arr(),
    km = HR.km(),
    u = HR.sure(save.plane, km),
    kk = (id, p) => {
      const b = $(id);
      b.children[1].textContent = p.city;
      b.children[2].textContent = p.ic + ' · ' + p.country;
    };
  kk('#hr-d', d);
  kk('#hr-a', a);
  const K = $('#hr-km');
  K.innerHTML = '';
  K.append(
    el('b', '', UN.av ? fmt(Math.round(km / 1.852)) + ' NM' : fmt(Math.round(km)) + ' km'),
    document.createTextNode(
      'Gerçekte ' +
        planeById(save.plane).name +
        ' ile yaklaşık ' +
        u.t.replace(/ /g, '\u00a0') +
        (u.mola > 0 ? ', ' + u.mola + ' yakıt molasıyla.' : '.'),
    ),
  );
  for (const [i, m] of HMOD.entries()) $('#hr-md').children[i].setAttribute('aria-pressed', m[0] === this.md);
  $('#hr-ac').textContent = HMOD.find((m) => m[0] === this.md)[2](d, a);
  for (const [i, k] of ['tr', 'dunya'].entries()) $('#hr-fl').children[i].setAttribute('aria-pressed', k === this.fl);
  this.rota();
  this.liste();
  const S = $('#s-harita').style;
  S.setProperty('--rh', $('#hr-rota').offsetHeight + 'px');
  this.kir = true;
};
HM.kur = function () {
  // ilk açılışta bir kez
  this.c0 = $('#hr-c0');
  this.c1 = $('#hr-c1');
  this.g0 = this.c0.getContext('2d');
  this.g1 = this.c1.getContext('2d');
  this.uc = new Path2D('M21.5 15.2v-1.9l-8-5V3.6a1.5 1.5 0 0 0-3 0v4.7l-8 5v1.9l8-2.5v4.6l-2 1.5V20l3.5-1 3.5 1v-1.2l-2-1.5v-4.6z');
  this.coz();
  const tik = (id, f) => {
    $(id).onclick = () => {
      AU.init();
      AU.click();
      f();
    };
  };
  tik('#hr-bk', () => this.geri());
  tik('#hr-zp', () => this.yak(this.W / 2, this.H / 2, 1.8, 1));
  tik('#hr-zn', () => this.yak(this.W / 2, this.H / 2, 1 / 1.8, 1));
  tik('#hr-zr', () => this.sigdir());
  tik('#hr-kx', () => this.sec(null));
  tik('#hr-d', () => this.sec(HR.dep(), 1));
  tik('#hr-a', () => this.sec(HR.arr(), 1));
  const sec = (d, a) => {
    HR.set(d, a);
    this.sec(null);
    this.panel();
    this.sigdir();
  };
  tik('#hr-dg', () => sec(HR.arr().ic, HR.dep().ic));
  tik('#hr-kk', () => {
    const p = this.se;
    sec(p.ic, p === HR.arr() ? HR.dep().ic : HR.arr().ic);
  });
  tik('#hr-kv', () => {
    const p = this.se;
    if (this.ucus) {
      DU.sec(p);
      save.seen.ulke = 1;
      Store.changed();
      this.sec(null);
      this.panel();
      this.sigdir();
      return;
    }
    if (this.md === 'serbest') this.md = 'sefer';
    sec(p === HR.dep() ? HR.arr().ic : HR.dep().ic, p.ic);
  });
  tik('#hr-go', () => {
    if (this.ucus) return this.geri();
    UI.fm = this.md;
    UI.pv = save.plane;
    UI.go();
  });
  for (const [k, n] of [
    ['tr', 'Türkiye'],
    ['dunya', 'Dünya'],
  ]) {
    const b = el('button', '', n);
    b.onclick = () => {
      AU.click();
      this.fl = k;
      this.sec(null);
      this.panel();
      if (k === 'tr') this.git(mcX(35.3), mcY(39), this.trw());
      else this.git(mcX(22), mcY(28), this.W);
    };
    $('#hr-fl').append(b);
  }
  for (const [k, n] of HMOD) {
    const b = el('button', '', n);
    b.onclick = () => {
      AU.click();
      this.md = k;
      this.panel();
    };
    $('#hr-md').append(b);
  }
  const q = $('#hr-q'),
    S = $('#s-harita');
  q.onfocus = () => S.classList.add('ara');
  q.oninput = () => {
    this.q = q.value;
    $('#hr-qx').hidden = !q.value;
    S.classList.add('ara');
    $('#hr-list').scrollTop = 0;
    this.liste();
  };
  tik('#hr-qx', () => {
    q.value = this.q = '';
    $('#hr-qx').hidden = true;
    this.liste();
    q.focus();
  });
  q.onkeydown = (e) => {
    if (e.key === 'Enter' && $('#hr-list button')) $('#hr-list button').click();
  };
  // sürükleme, iki parmakla ve tekerlekle yakınlaştırma
  const c = this.c1,
    P = this.P;
  c.onpointerdown = (e) => {
    try {
      c.setPointerCapture(e.pointerId);
    } catch (x) {
      /* yok */
    }
    q.blur();
    S.classList.remove('ara');
    P.set(e.pointerId, [e.clientX, e.clientY]);
    this.an = null;
    this.vx = this.vy = 0;
    if (P.size === 1) this.bs = [e.clientX, e.clientY, 0];
    else if (this.bs) this.bs[2] = 99;
    c.classList.add('tut');
    this.pt = e.timeStamp;
  };
  c.onpointermove = (e) => {
    const p = P.get(e.pointerId);
    if (!p) {
      const u = e.pointerType === 'mouse' ? this.vur(e.clientX, e.clientY, 18) : null;
      if (u !== this.uz) {
        this.uz = u;
        c.classList.toggle('el', !!u);
      }
      return;
    }
    const x = e.clientX,
      y = e.clientY;
    if (P.size === 1) {
      const dx = x - p[0],
        dy = y - p[1];
      this.bs[2] = Math.max(this.bs[2], Math.hypot(x - this.bs[0], y - this.bs[1]));
      if (this.bs[2] > 6) {
        this.x -= dx / this.w;
        this.y -= dy / this.w;
        const t = Math.max(4, e.timeStamp - this.pt) / 1000;
        this.vx = lerp(this.vx, dx / t, 0.4);
        this.vy = lerp(this.vy, dy / t, 0.4);
        this.sinir();
        this.kir = true;
      }
      this.pt = e.timeStamp;
    } else {
      const o = [...P.values()].find((r) => r !== p),
        a = Math.hypot(p[0] - o[0], p[1] - o[1]),
        b = Math.hypot(x - o[0], y - o[1]);
      this.x -= (x - p[0]) / 2 / this.w;
      this.y -= (y - p[1]) / 2 / this.w;
      if (a > 10 && b > 10) this.yak((x + o[0]) / 2, (y + o[1]) / 2, b / a);
    }
    p[0] = x;
    p[1] = y;
  };
  c.onpointerup = c.onpointercancel = (e) => {
    if (!P.delete(e.pointerId)) return;
    if (P.size) {
      this.vx = this.vy = 0;
      return;
    }
    c.classList.remove('tut');
    if (e.timeStamp - this.pt > 90) this.vx = this.vy = 0;
    const h = Math.hypot(this.vx, this.vy);
    if (h > 2600) {
      this.vx *= 2600 / h;
      this.vy *= 2600 / h;
    }
    if (e.type === 'pointerup' && this.bs[2] <= 6) {
      this.vx = this.vy = 0;
      const u = this.vur(e.clientX, e.clientY, e.pointerType === 'mouse' ? 20 : 30);
      if (u) AU.click();
      this.sec(u);
    }
  };
  c.onwheel = (e) => {
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
    this.an = null;
    this.yak(e.clientX, e.clientY, Math.exp(-clamp(d, -200, 200) * 0.0022));
  };
  addEventListener('resize', () => {
    if (UI.cur === 's-harita') {
      this.boyut();
      this.kartYer();
    }
  });
  addEventListener(
    'keydown',
    (e) => {
      if (UI.cur !== 's-harita') return;
      const yz = document.activeElement === q,
        K = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (e.key === 'Escape') {
        if (yz || S.classList.contains('ara')) {
          q.blur();
          S.classList.remove('ara');
        } else if (this.se) this.sec(null);
        else this.geri();
      } else if (yz) return;
      else if (K) {
        this.an = null;
        this.x += (K[0] * 80) / this.w;
        this.y += (K[1] * 80) / this.w;
        this.sinir();
        this.kir = true;
      } else if (e.key === '+' || e.key === '-') this.yak(this.W / 2, this.H / 2, e.key === '+' ? 1.5 : 1 / 1.5);
      else return;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
};
HM.trw = function () {
  const f = this.bos();
  return Math.min((f[2] - f[0] - 30) / 0.054, ((f[3] - f[1]) / 0.032) * 0.92);
};
HM.vur = function (x, y, r) {
  let b = null;
  for (const p of this.nk || []) {
    const d = Math.hypot(p.px - x, p.py - y);
    if (d < r) {
      r = d;
      b = p;
    }
  }
  return b;
};
HM.yak = function (x, y, k, yum) {
  if (yum && !this.az) {
    const w = clamp(this.w * k, this.H / (MY1 - MY0), 60000);
    this.an = { t: 0, x: this.x, y: this.y, w: this.w, dx: 0, Y: this.y, W: w, up: 0 };
    return;
  }
  const w = this.w,
    mx = this.x + (x - this.W / 2) / w,
    my = this.y + (y - this.H / 2) / w;
  this.w = w * k;
  this.sinir();
  this.x = mx - (x - this.W / 2) / this.w;
  this.y = my - (y - this.H / 2) / this.w;
  this.sinir();
  this.kir = true;
};
HM.geri = function () {
  this.sec(null);
  const b = HR.back;
  HR.back = null;
  if (typeof b === 'function') b();
  else UI.back();
};
// haritayı aç; back: geri tuşunun götüreceği yer (yoksa ana ekran)
HR.open = function (back, ucus) {
  this.back = back || (() => UI.home());
  HM.ucus = ucus ? 1 : 0;
  $('#s-harita').classList.toggle('ucus', !!ucus);
  HM.az = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (!HM.c0) HM.kur();
  if (!HM.md) HM.md = 'sefer';
  if (ucus || !HR.dep().tr || !HR.arr().tr) HM.fl = 'dunya';
  UI.show('s-harita');
  HM.se = null;
  $('#hr-kart').hidden = true;
  HM.boyut();
  HM.panel();
  HM.boyut();
  HM.sigdir(1);
  if (!HM.don) {
    HM.don = 1;
    HM.t = 0;
    requestAnimationFrame((t) => HM.kare(t));
  }
};
