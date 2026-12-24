// =====================================================================
//  ÜLKELER ARASI SERBEST UÇUŞ
//  Her havaalanının çevresi bire bir; uzaklaştıkça yeryüzü sıkışır, böylece okyanus da birkaç dakikada aşılır.
//  Kara ile deniz gerçek kıyı verisinden gelir. Hedefe yaklaşınca buluta girilir, o ülkenin dünyası kurulur.
// =====================================================================
const DU = {
  R0: 7000, // bire bir alanın yarıçapı (m)
  B: 1900, // sıkışmanın hızı
  N: 320,
  S: 300,
  K: null, // kıyıya uzaklık (+ kara, − deniz)
  V: null, // her karenin yeryüzündeki birim vektörü
  A: null, // iki havaalanının yeryüzü çerçevesi
  hed: null, // seçilen hedef (HR kaydı)
  dur: 0, // yeni dünya kurulurken oyun bekler
  pd: 0, // bulut perdesi 0..1
  st: '',
  L: {
    // harita etiketi olmayan ülkeler (KIYI sırasıyla)
    2: 'Şili', 6: 'Kıbrıs', 10: 'Filistin', 11: 'İsrail', 12: 'Lübnan', 14: 'Güney Sudan', 15: 'Somali', 18: 'Malavi', 21: 'Somali', 23: 'Surinam', 24: 'Guyana',
    26: 'Kuzey Kore', 28: 'Batı Sahra', 29: 'Kosta Rika', 30: 'Nikaragua', 31: 'Kongo', 33: 'Butan', 35: 'Belarus', 41: 'Tacikistan', 42: 'Litvanya', 44: 'Uruguay',
    47: 'Çekya', 49: 'Estonya', 50: 'Letonya', 55: 'Kamboçya', 56: 'Lüksemburg', 57: 'Birleşik Arap Emirlikleri', 58: 'Belçika', 60: 'Kuzey Makedonya', 61: 'Arnavutluk',
    63: 'Kosova', 66: 'Laos', 69: 'Danimarka', 74: 'Slovakya', 79: 'Zambiya', 80: 'Sierra Leone', 81: 'Gine', 82: 'Liberya', 83: 'Orta Afrika', 85: 'Cibuti', 86: 'Eritre',
    92: 'Hollanda', 93: 'Lihtenştayn', 94: 'Fildişi Sahili', 97: 'Senegal', 99: 'Benin', 101: 'Hırvatistan', 102: 'Slovenya', 103: 'Katar', 105: 'Botsvana', 106: 'Zimbabve',
    109: 'Haiti', 110: 'Dominik Cumhuriyeti', 112: 'Kuveyt', 113: 'El Salvador', 114: 'Guatemala', 115: 'Doğu Timor', 116: 'Brunei', 118: 'Mozambik', 119: 'Esvatini',
    120: 'Burundi', 121: 'Ruanda', 122: 'Myanmar', 123: 'Bangladeş', 124: 'Andorra', 126: 'Karadağ', 127: 'Bosna-Hersek', 128: 'Uganda', 130: 'Honduras', 131: 'Ekvador',
    133: 'Paraguay', 135: 'Moldova', 137: 'Ürdün', 139: 'Lesotho', 140: 'Kamerun', 141: 'Gabon', 143: 'Burkina Faso', 144: 'Togo', 145: 'Gana', 146: 'Gine-Bissau', 150: 'Belize',
    151: 'Panama', 153: 'Papua Yeni Gine', 156: 'Moritanya', 157: 'Ekvator Ginesi', 158: 'Gambiya', 159: 'Hong Kong', 160: 'Kuzey Kıbrıs', 161: 'Kıbrıs', 162: 'Pakistan',
    163: 'Kazakistan', 164: 'Kıbrıs', 167: 'Fiji', 169: 'Yeni Kaledonya', 171: 'Filipinler', 172: 'Sri Lanka', 173: 'Curaçao', 174: 'Aruba', 175: 'Bahamalar', 176: 'Turks ve Caicos',
    177: 'Tayvan', 179: 'Saint Pierre', 181: 'Fransız Polinezyası', 182: 'Fransız Güney Adaları', 183: 'Seyşeller', 184: 'Kiribati', 185: 'Trinidad ve Tobago', 186: 'Grenada',
    187: 'Saint Vincent', 188: 'Barbados', 189: 'Saint Lucia', 190: 'Dominika', 191: 'Antigua', 192: 'Saint Kitts', 193: 'Virjin Adaları', 194: 'Porto Riko', 195: 'Jamaika',
    196: 'Cayman Adaları', 197: 'Heard Adası', 198: 'Saint Helena', 199: 'Mauritius', 200: 'Komorlar', 201: 'São Tomé', 202: 'Yeşil Burun Adaları', 203: 'Malta', 204: 'Man Adası',
    205: 'Finlandiya', 206: 'Faroe Adaları', 207: 'Singapur', 208: 'Tonga', 209: 'Samoa', 210: 'Solomon Adaları', 211: 'Mikronezya', 212: 'Güney Georgia', 213: 'Falkland Adaları',
    214: 'Vanuatu', 215: 'Niue', 216: 'Samoa', 217: 'Palau', 218: 'Guam', 219: 'Mariana Adaları', 220: 'Bahreyn',
  },
  // denizler: en yakın noktanın adı
  D: [
    ['Karadeniz', 34.4, 43.2], ['Karadeniz', 30, 43.6], ['Karadeniz', 38.6, 42.6], ['Marmara Denizi', 28.1, 40.7], ['Ege Denizi', 25.1, 38.6], ['Ege Denizi', 25.4, 37], ['Akdeniz', 18.4, 34.6],
    ['Akdeniz', 32, 34], ['Akdeniz', 27, 34], ['Akdeniz', 5, 39.6], ['Akdeniz', 0, 37], ['Adriyatik Denizi', 15.6, 43], ['İyon Denizi', 19, 38], ['Tiren Denizi', 12, 40], ['Hazar Denizi', 50.9, 41.7],
    ['Hazar Denizi', 51, 38.6], ['Hazar Denizi', 50, 45], ['Kızıldeniz', 37.9, 20.6], ['Kızıldeniz', 35, 25.6], ['Kızıldeniz', 41, 16], ['Basra Körfezi', 51.2, 27], ['Umman Denizi', 63, 15.5],
    ['Umman Denizi', 60, 23.6], ['Kuzey Denizi', 3.4, 56.2], ['Manş Denizi', -2, 50], ['Baltık Denizi', 19, 57], ['Baltık Denizi', 20, 62.6], ['Norveç Denizi', 2, 67], ['Barents Denizi', 40, 73],
    ['Kuzey Buz Denizi', 0, 82], ['Kuzey Buz Denizi', 90, 80], ['Kuzey Buz Denizi', 180, 78], ['Kuzey Buz Denizi', -120, 78], ['Labrador Denizi', -54, 58], ['Hudson Körfezi', -85, 60],
    ['Atlas Okyanusu', -38, 32], ['Atlas Okyanusu', -20, 48], ['Atlas Okyanusu', -45, 46], ['Atlas Okyanusu', -60, 36], ['Atlas Okyanusu', -28, 10], ['Atlas Okyanusu', -20, 26], ['Biskay Körfezi', -4.6, 45.4],
    ['Güney Atlas Okyanusu', -16, -24], ['Güney Atlas Okyanusu', 0, -10], ['Güney Atlas Okyanusu', -34, -34], ['Güney Atlas Okyanusu', 4, -36], ['Karayip Denizi', -75, 15], ['Karayip Denizi', -66, 15],
    ['Meksika Körfezi', -90, 25], ['Hint Okyanusu', 76, -16], ['Hint Okyanusu', 58, -4], ['Hint Okyanusu', 40, -36], ['Hint Okyanusu', 100, -26], ['Bengal Körfezi', 88, 15], ['Andaman Denizi', 96, 10],
    ['Güney Çin Denizi', 113.6, 13.6], ['Doğu Çin Denizi', 125, 29], ['Sarı Deniz', 123, 36], ['Japon Denizi', 135, 40], ['Ohotsk Denizi', 150, 54], ['Bering Denizi', -178, 58], ['Mercan Denizi', 154, -16],
    ['Tasman Denizi', 160, -38], ['Filipin Denizi', 133, 20], ['Büyük Okyanus', -150, 12], ['Büyük Okyanus', 168, 22], ['Büyük Okyanus', 165, 42], ['Büyük Okyanus', -150, 42], ['Büyük Okyanus', -126, 30],
    ['Büyük Okyanus', -112, 0], ['Büyük Okyanus', -130, -30], ['Büyük Okyanus', -90, -30], ['Büyük Okyanus', 170, 0], ['Büyük Okyanus', -170, -30], ['Güney Okyanusu', 0, -62], ['Güney Okyanusu', 120, -60],
    ['Güney Okyanusu', -120, -62], ['Van Gölü', 42.95, 38.62],
  ],
};
// oyundaki uzaklık (m) → yeryüzündeki uzaklık (m) ve tersi
DU.f = (r) => (r < DU.R0 ? r : Math.min(1.5e7, DU.R0 + DU.B * (Math.exp((r - DU.R0) / DU.B) - 1)));
DU.g = (d) => (d < DU.R0 ? d : DU.R0 + DU.B * Math.log(1 + (d - DU.R0) / DU.B));
// bir yerin yeryüzü çerçevesi: konum, doğu, kuzey
DU.cer = function (lat, lon) {
  const f = lat * RAD,
    l = lon * RAD,
    c = Math.cos(f),
    s = Math.sin(f),
    a = Math.cos(l),
    b = Math.sin(l);
  return { n: [c * a, c * b, s], e: [-b, a, 0], k: [-s * a, -s * b, c] };
};
DU.km = (a, b) => 6371 * 2 * Math.asin(Math.min(1, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / 2));
DU.ll = (v) => [Math.asin(clamp(v[2], -1, 1)) / RAD, Math.atan2(v[1], v[0]) / RAD];
const duP = [0, 0, 0],
  duQ = [0, 0, 0];
DU.bir = function (C, dx, dz, r, o) {
  const q = this.f(r) / 6371e3,
    c = Math.cos(q),
    s = r > 1 ? Math.sin(q) / r : 0;
  for (let i = 0; i < 3; i++) o[i] = C.n[i] * c + (C.e[i] * dx - C.k[i] * dz) * s;
  return o;
};
// oyundaki nokta yeryüzünde nereye düşer (birim vektör)
DU.yer = function (x, z, o) {
  const [A, B] = this.A,
    ax = x - A.x,
    az = z - A.z,
    bx = x - B.x,
    bz = z - B.z,
    ra = Math.hypot(ax, az),
    rb = Math.hypot(bx, bz),
    w = sstep(0.15, 0.85, 0.5 + (0.5 * (ra - rb)) / this.AB);
  o = o || [0, 0, 0];
  if (w <= 0) return this.bir(A, ax, az, ra, o);
  if (w >= 1) return this.bir(B, bx, bz, rb, o);
  this.bir(A, ax, az, ra, duP);
  this.bir(B, bx, bz, rb, duQ);
  let l = 0;
  for (let i = 0; i < 3; i++) l += (o[i] = duP[i] * (1 - w) + duQ[i] * w) * o[i];
  l = 1 / (Math.sqrt(l) || 1);
  for (let i = 0; i < 3; i++) o[i] *= l;
  return o;
};
// yeryüzündeki yerin oyundaki noktası: karelerin en yakını
DU.nokta = function (v) {
  const V = this.V,
    N = this.N;
  let b = -9,
    k = 0;
  for (let i = 0, j = 0; i < V.length; i += 3, j++) {
    const d = V[i] * v[0] + V[i + 1] * v[1] + V[i + 2] * v[2];
    if (d > b) {
      b = d;
      k = j;
    }
  }
  return [this.x0 + (k % N) * this.S, this.z0 + Math.floor(k / N) * this.S];
};
// ---------- ülkeler: sınır halkaları (Mercator, tarih çizgisini kesintisiz aşar)
DU.ulkeler = function () {
  if (this.U) return this.U;
  HM.oku();
  this.U = HM.KR.map((R) => {
    const b = [9, 9, -9, -9],
      r = R.map((q) => {
        const o = [];
        let X = 0,
          f = 1;
        for (const k of q) {
          const a = HM.KA[k < 0 ? ~k : k],
            n = a.length;
          for (let j = 0; j < n; j += 2) {
            const i = k < 0 ? n - 2 - j : j,
              x = f ? a[i] : a[i] - Math.round(a[i] - X),
              y = a[i + 1];
            X = x;
            f = 0;
            o.push(x, y);
            if (x < b[0]) b[0] = x;
            if (x > b[2]) b[2] = x;
            if (y < b[1]) b[1] = y;
            if (y > b[3]) b[3] = y;
          }
        }
        return new Float32Array(o);
      });
    return { b, r };
  });
  this.ad = this.U.map((u, i) => this.L[i] || '');
  for (const [n, lo, la] of ULKE) {
    const i = this.hangi(mcX(lo), mcY(la));
    if (i >= 0) this.ad[i] = n === 'TÜRKİYE' ? 'Türkiye' : n === 'Alaska' ? 'ABD' : n;
  }
  return this.U;
};
DU.hangi = function (x, y) {
  const U = this.ulkeler();
  for (let u = 0; u < U.length; u++) {
    const { b, r } = U[u];
    if (y < b[1] || y > b[3]) continue;
    let s = 0;
    for (const p of r)
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const c = p[j + 1],
          d = p[i + 1];
        if (c > y === d > y) continue;
        const X = p[j] + ((y - c) / (d - c)) * (p[i] - p[j]);
        if (X > x) s ^= 1;
        if (X - 1 > x) s ^= 1;
        if (X + 1 > x) s ^= 1;
      }
    if (s) return u;
  }
  return -1;
};
// kara/deniz resmi: sol üst köşe (x0,y0), kenar g, N×N. Çift sayıda geçiş dışarıda demektir.
DU.resim = function (x0, y0, g, N) {
  const D = new Uint8Array(N * N),
    k = N / g;
  for (const { b, r } of this.ulkeler()) {
    if (b[3] < y0 || b[1] > y0 + g) continue;
    if (b[2] - b[0] < 0.9 && ![-1, 0, 1].some((q) => b[2] - q > x0 && b[0] - q < x0 + g)) continue;
    for (const p of r)
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        let y1 = (p[j + 1] - y0) * k - 0.5,
          y2 = (p[i + 1] - y0) * k - 0.5,
          x1 = p[j],
          x2 = p[i];
        if (y1 > y2) [y1, y2, x1, x2] = [y2, y1, x2, x1];
        const a = Math.max(0, Math.ceil(y1)),
          e = Math.min(N, Math.ceil(y2));
        for (let v = a; v < e; v++) {
          const X = (x1 + ((v - y1) / (y2 - y1)) * (x2 - x1) - x0) * k - 0.5;
          for (const s of [-1, 0, 1]) {
            const c = Math.max(0, Math.ceil(X - s * k));
            if (c < N) D[v * N + c] ^= 1;
          }
        }
      }
  }
  for (let v = 0; v < N; v++) {
    let s = 0;
    for (let i = v * N, e = i + N; i < e; i++) D[i] = s ^= D[i];
  }
  return { x0, y0, g, N, k, D };
};
// ---------- dünya kurulurken: yeryüzü eşlemesi ve kıyı alanı
DU.plan = function (ea, eb) {
  const { N, S } = this,
    [A, B] = APT;
  this.A = [ea, eb].map((e, i) => Object.assign(this.cer(e.lat, e.lon), { x: APT[i].x + APT[i].L / 2, z: APT[i].z }));
  this.AB = Math.hypot(this.A[0].x - this.A[1].x, this.A[0].z - this.A[1].z);
  this.x0 = Math.round((A.x + B.x) / 2 - (N * S) / 2);
  this.z0 = Math.round((A.z + B.z) / 2 - (N * S) / 2);
  const V = (this.V = this.V || new Float32Array(N * N * 3)),
    K = (this.K = this.K || new Float32Array(N * N)),
    G = 1 / 20;
  this.W = this.W || this.resim(0, 0, 1, 1440);
  const Y = [ea, eb].map((e) => this.resim(mcX(e.lon) - G / 2, mcY(e.lat) - G / 2, G, 640)),
    o = [0, 0, 0],
    W = this.W;
  for (let j = 0, i = 0; j < N; j++)
    for (let u = 0; u < N; u++, i++) {
      this.yer(this.x0 + u * S, this.z0 + j * S, o);
      V[i * 3] = o[0];
      V[i * 3 + 1] = o[1];
      V[i * 3 + 2] = o[2];
      const mx = Math.atan2(o[1], o[0]) / TAU + 0.5,
        my = 0.5 - Math.log((1 + o[2]) / Math.max(1e-6, 1 - o[2])) / (2 * TAU);
      let R = W,
        px = mx,
        py = my;
      for (const q of Y) {
        let dx = mx - q.x0;
        dx -= Math.floor(dx);
        if (dx < G && my > q.y0 && my < q.y0 + G) {
          R = q;
          px = dx;
          py = my - q.y0;
          break;
        }
      }
      const cx = Math.min(R.N - 1, Math.floor(px * R.k)),
        cy = clamp(Math.floor(py * R.k), 0, R.N - 1);
      K[i] = R.D[cy * R.N + cx] ? 1 : -1;
    }
  this.uzaklik(K, N, S);
};
// işaretli uzaklık: iki geçişte komşudan komşuya
DU.uzaklik = function (K, N, S) {
  const D = new Float32Array(N * N).fill(1e9),
    c = S * Math.SQRT2;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const o = j * N + i;
      if ((i < N - 1 && K[o] !== K[o + 1]) || (j < N - 1 && K[o] !== K[o + N]) || (i && K[o] !== K[o - 1]) || (j && K[o] !== K[o - N])) D[o] = S / 2;
    }
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const o = j * N + i;
      let d = D[o];
      if (i) d = Math.min(d, D[o - 1] + S);
      if (j) d = Math.min(d, D[o - N] + S);
      if (i && j) d = Math.min(d, D[o - N - 1] + c);
      if (j && i < N - 1) d = Math.min(d, D[o - N + 1] + c);
      D[o] = d;
    }
  for (let j = N - 1; j >= 0; j--)
    for (let i = N - 1; i >= 0; i--) {
      const o = j * N + i;
      let d = D[o];
      if (i < N - 1) d = Math.min(d, D[o + 1] + S);
      if (j < N - 1) d = Math.min(d, D[o + N] + S);
      if (i < N - 1 && j < N - 1) d = Math.min(d, D[o + N + 1] + c);
      if (i && j < N - 1) d = Math.min(d, D[o + N - 1] + c);
      D[o] = d;
    }
  for (let i = 0; i < K.length; i++) K[i] *= Math.min(9000, D[i]);
};
// yerel kıyı → gerçek kıyı geçişi (FW.shore çağırır). e: piste uzaklık
DU.E0 = 9000;
DU.kiyi = function (x, z, D, e) {
  const { N, S, K } = this,
    u = clamp((x - this.x0) / S, 0, N - 1.001),
    v = clamp((z - this.z0) / S, 0, N - 1.001),
    i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    o = j * N + i,
    d = (K[o] * (1 - a) + K[o + 1] * a) * (1 - b) + (K[o + N] * (1 - a) + K[o + N + 1] * a) * b,
    k = d + (nz(x / 1500 + 21, z / 1500) - 0.5) * 700 + (nz(x / 380, z / 380 + 17) - 0.5) * 220;
  return lerp(D, k, sstep(this.E0, 12500, e));
};
// ---------- uçuş
DU.acik = () => FM.on && FM.mode === 'serbest' && !!DU.A;
DU.ici = (T) => APT.findIndex((A) => A.ic === T.ic); // hedef kurulu dünyanın içinde mi
DU.su = function (v) {
  let b = -9,
    n = '';
  for (const [ad, lo, la] of this.D) {
    const c = Math.cos(la * RAD),
      d = v[0] * c * Math.cos(lo * RAD) + v[1] * c * Math.sin(lo * RAD) + v[2] * Math.sin(la * RAD);
    if (d > b) {
      b = d;
      n = ad;
    }
  }
  return n;
};
// uçağın altındaki yer: {u: ülke adı ya da '', d: deniz adı}
DU.alt = function (v) {
  const [la, lo] = this.ll(v),
    i = this.hangi(mcX(lo), mcY(clamp(la, -84.9, 85)));
  return i >= 0 ? { u: this.ad[i], d: '' } : { u: '', d: this.su(v) };
};
DU.hedefKur = function () {
  // FM.dest: kurulu dünyada gerçek pist, uzaktaysa o yönde bir nokta
  const T = this.hed;
  if (!T) return (FM.dest = APT[0]);
  const i = this.ici(T);
  if (i >= 0) return (FM.dest = APT[i]);
  const p = this.nokta(this.cer(T.lat, T.lon).n);
  return (FM.dest = { id: 'U', ic: T.ic, name: T.name, city: T.city, x: p[0] - 380, z: p[1], y: Math.round(FW.rakim(T.el)), L: HR.pl(T) });
};
DU.apKur = function () {
  const o = FM.ap;
  if (o && !o.lock) FM.ap = { to: FM.dest, alt: FP.seyir(FM.dest), rz: 0, full: o.full, st: FM.a.gnd ? 'kalk' : 'seyir', hiz: 1 };
};
DU.sec = function (T) {
  this.hed = T;
  this.hedefKur();
  this.apKur();
};
// yerin yeryüzündeki uzaklığı (m): göstergede bu yazar
DU.uzak = function (D) {
  const T = HR.bul(D.ic),
    a = FM.a,
    r = Math.hypot(D.x + 380 - a.p.x, D.z - a.p.z);
  if (!T || (D.id !== 'U' && r < 5000)) return r;
  const d = this.km(this.yer(a.p.x, a.p.z, this.p1 || (this.p1 = [0, 0, 0])), this.cer(T.lat, T.lon).n) * 1000;
  return D.id === 'U' ? d : lerp(r, d, sstep(5000, 7000, r));
};
// yaklaşık kalan süre (sn)
DU.sure = function (T) {
  const a = FM.a,
    P = this.yer(a.p.x, a.p.z),
    i = this.ici(T),
    v = Math.max(a.V, a.P.vs * 1.6) * (FM.ap ? FM.tw : 1);
  if (i >= 0) return Math.hypot(APT[i].x + 380 - a.p.x, APT[i].z - a.p.z) / v;
  const n = this.cer(T.lat, T.lon).n,
    k = this.A.reduce((x, y) => (this.km(P, x.n) < this.km(P, y.n) ? x : y)),
    m = (this.km(k.n, n) * 1000) / 2,
    r = Math.hypot(a.p.x - k.x, a.p.z - k.z);
  return (Math.max(0, this.g(m) - r) + this.g(m)) / v;
};
// yanına kurulacak ikinci havaalanı: oyunda hep doğuda durur, o yüzden gerçekten doğuda olan yeğlenir
DU.yakin = function (T) {
  const C = this.cer(T.lat, T.lon),
    p = (q) => {
      const n = this.cer(q.lat, q.lon).n,
        s = (i) => n[0] * i[0] + n[1] * i[1] + n[2] * i[2],
        e = s(C.e),
        k = s(C.k);
      return this.km(C.n, n) * (e > Math.abs(k) * 0.35 ? 1 : 3);
    };
  return HR.L.filter((q) => q !== T).reduce((x, y) => (p(x) < p(y) ? x : y));
};
DU.bak = function () {
  const a = FM.a,
    P = this.yer(a.p.x, a.p.z, this.P || (this.P = [0, 0, 0])),
    y = this.alt(P),
    k = y.u || y.d;
  // hava sahası: iki bakışta da aynı yerdeyse haber ver
  if (k !== this.yk) this.yk = k;
  else if (k !== this.ys && FM.t - (this.yT || -99) > 7) {
    const ilk = this.ys == null;
    this.ys = k;
    if (!ilk && !this.gc && !a.gnd && !(FM.ap && FM.ap.pl) && (this.ip || this.hed || save.seen.ulke)) {
      this.yT = FM.t;
      FHUD.hint(k.toLocaleUpperCase('tr'), y.u ? 'hava sahasına girdin' : 'üzerinden geçiyorsun', 4);
      if (y.u) this.karsila(y.u);
    }
  }
  if (a.gnd || a.crash || FM.done || FM.st !== 'uc' || this.gc || a.agl < 30) return;
  const r = Math.min(...this.A.map((q) => Math.hypot(a.p.x - q.x, a.p.z - q.z)));
  if (r < 9000) return;
  const d0 = Math.min(this.km(P, this.A[0].n), this.km(P, this.A[1].n)),
    H = this.hed && this.ici(this.hed) < 0 ? this.hed : null;
  if (H && this.km(P, this.cer(H.lat, H.lon).n) < d0) return this.gir(H);
  // hedef yoksa ya da başka yöne gidiliyorsa: yol üstündeki yakın havaalanı
  if (FM.t - (this.sonT || -99) < 40) return;
  const yon = (T) => {
    const p = this.nokta(this.cer(T.lat, T.lon).n);
    return Math.abs(wrap(Math.atan2(p[1] - a.p.z, p[0] - a.p.x) - Math.atan2(a.v.z, a.v.x)));
  };
  if (H && yon(H) < 1.3) return;
  // haritanın ucuna gelindiyse en yakın havaalanının yöresine geçilir
  const uc = r > 24000;
  let b = null,
    bd = uc ? 1e9 : d0 * 0.6;
  for (const T of HR.L) {
    if (this.ici(T) >= 0) continue;
    const d = this.km(P, this.cer(T.lat, T.lon).n);
    if (d < bd) {
      bd = d;
      b = T;
    }
  }
  if (b && (uc || yon(b) < (bd < d0 * 0.35 ? 2 : 1.4))) this.gir(b);
};
DU.karsila = function (u) {
  if (FM.t - (this.rT || -99) < 25) return;
  this.rT = FM.t;
  const T = HR.L.filter((q) => q.country === u || (u === 'ABD' && /ABD|Amerika/.test(q.country)));
  if (T.length && this.P) {
    const c = T.reduce((x, y) => (this.km(this.P, this.cer(x.lat, x.lon).n) < this.km(this.P, this.cer(y.lat, y.lon).n) ? x : y));
    FM.radio(c.city + ' Kontrol', FM.cs() + ', radar temasındasın. ' + u + ' hava sahasına hoş geldin.');
  }
};
// ---------- buluta girip öbür ülkenin dünyasına geçiş
DU.gir = function (T) {
  this.gc = { T, y: 1 };
  FHUD.hint(T.city.toLocaleUpperCase('tr'), 'bulutların arasından geçiyorsun', 6);
};
DU.perde = function () {
  const T = GX.T;
  if (this.m && this.m.parent === GX.scene) return this.m;
  const g = new T.SphereGeometry(1, 24, 16),
    p = g.attributes.position,
    c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = 0.86 + 0.14 * sstep(-0.5, 0.8, p.getY(i)) + (nz(p.getX(i) * 2 + 9, p.getZ(i) * 2 + p.getY(i) * 3) - 0.5) * 0.1;
    c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k;
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  const m = (this.m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false })));
  m.frustumCulled = false;
  m.renderOrder = 120;
  m.visible = false;
  GX.scene.add(m);
  return m;
};
DU.perdeCiz = function () {
  const m = this.perde();
  m.visible = this.pd > 0.002;
  if (!m.visible) return;
  const S = FM.ob.S,
    C = GX.cam.position,
    t = FW.th;
  m.position.copy(C);
  m.scale.setScalar(Math.max(60, C.distanceTo(FM.a.p) + Math.max(S.len, S.span) * 0.8 + 25));
  m.material.opacity = sstep(0, 1, this.pd);
  m.material.color.set(t.cloud[0]).multiplyScalar(t.night ? 0.5 : 0.92);
};
DU.kare = function (dt) {
  const G = this.gc;
  if (!G) return;
  // bulutta düşen ya da biten uçuş: geçiş olmaz
  if (G.y > 0 && (FM.done || FM.a.crash || FM.st !== 'uc')) G.y = -1;
  if (G.y > 0) {
    this.pd = Math.min(1, this.pd + dt / 1.1);
    GM.shake = Math.max(GM.shake, 0.18 * this.pd);
    this.perdeCiz();
    if (this.pd >= 1) {
      G.y = 0;
      this.gec(G.T);
    }
  } else if (G.y < 0) {
    this.pd = Math.max(0, this.pd - dt / 1.6);
    this.perdeCiz();
    if (!this.pd) this.gc = null;
  }
};
DU.gec = async function (T) {
  const a = FM.a,
    P = this.yer(a.p.x, a.p.z),
    C = this.cer(T.lat, T.lon),
    H = this.hed === T,
    D = FM.dest,
    y0 = Math.atan2(D.z - a.p.z, D.x + 380 - a.p.x);
  this.dur = 1;
  GM.drawn = false;
  // bu karenin perdesi ekrana gelsin, sonra iş başlasın
  await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
  try {
    HR.set(T.ic, this.yakin(T).ic);
    FW.sil();
    await FW.build(FW.key);
  } catch (e) {
    console.error(e);
    this.dur = 0;
    this.gc = null;
    this.pd = 0;
    this.perdeCiz();
    FM.on = false;
    FW.sil();
    await HR.apply();
    UI.hangar('pl');
    return;
  }
  if (FM.a !== a) return (this.dur = 0);
  if (FM.pk) {
    FM.pk.position.set(APT[0].x, APT[0].y, APT[0].z);
    FW.g.add(FM.pk);
  }
  // uçak, yeni havaalanına gerçek yönünden ve sıkışmış uzaklığından gelir
  const Q = this.A[0],
    r = Math.max(9500, this.g(this.km(P, C.n) * 1000)),
    s = (i) => P[0] * i[0] + P[1] * i[1] + P[2] * i[2],
    e = s(C.e),
    k = s(C.k),
    l = Math.hypot(e, k) || 1,
    x = Q.x + (e / l) * r,
    z = Q.z - (k / l) * r,
    don = H ? wrap(Math.atan2(APT[0].z - z, APT[0].x + 380 - x) - y0) : 0;
  let g = 0;
  for (let i = 0; i < 14; i++) for (const j of [-0.5, 0, 0.5]) g = Math.max(g, FW.ground(x + Math.cos(a.hdg + don + j) * i * 260, z + Math.sin(a.hdg + don + j) * i * 260));
  a.p.set(x, Math.max(a.p.y, g + 320), z);
  if (don) {
    const q = this.q || (this.q = new GX.T.Quaternion()),
      Y = this.Y || (this.Y = new GX.T.Vector3(0, 1, 0)),
      c = Math.cos(don),
      n = Math.sin(don),
      { x: vx, z: vz } = a.v;
    a.q.premultiply(q.setFromAxisAngle(Y, -don));
    a.v.x = vx * c - vz * n;
    a.v.z = vx * n + vz * c;
  }
  FP.axes(a);
  this.hedefKur();
  this.apKur();
  if (FM.rb)
    for (const b of FM.rb) {
      b.n = 0;
      b.m.visible = false;
    }
  GX.clearFx();
  FW.follow(x, z, true);
  FW.uzak(x, z, true);
  if (FM.view === 5 && SN.shot) SN.cutTo(a);
  FM.apply(0);
  FW.frame(a.p, FM.wind);
  FM.camera(0);
  this.perdeCiz();
  // gölgelendiriciler ve dokular perde kapalıyken hazırlansın
  GX.render();
  await new Promise((q) => setTimeout(q, 20));
  GX.render();
  this.sonT = FM.t;
  this.dur = 0;
  this.gc = { T, y: -1 };
  this.P = null;
  const v = this.alt(this.yer(x, z));
  this.ys = this.yk = v.u || v.d;
  FHUD.hint(T.country.toLocaleUpperCase('tr'), T.city + ' ' + UN.D(this.uzak(APT[0])) + ' ileride', 5);
  this.P = this.yer(x, z);
  this.rT = -99;
  this.karsila(T.country);
  if (document.hidden) UI.fpause(true);
};
// ---------- uçarken harita
DU.harita = function () {
  if (!this.acik() || this.dur || this.gc || FM.done) return;
  FS.off();
  FHUD.hint('');
  HR.open(() => {
    HM.ucus = 0;
    $('#s-harita').classList.remove('ucus');
    UI.show('fhud');
  }, 1);
  // hedef yokken çevre ülkeler de görünsün
  if (!this.hed) HM.git(HM.R[0], HM.R[1], Math.max(HM.W, HM.H * 1.7) * 2.1, 1);
};
DU.panel = function () {
  const y = this.alt(this.yer(FM.a.p.x, FM.a.p.z)),
    T = this.hed,
    K = $('#hr-km');
  K.innerHTML = '';
  if (T) {
    const s = this.sure(T),
      m = Math.max(1, Math.round(s / 60));
    K.append(el('b', '', T.city), document.createTextNode(UN.D(this.uzak(FM.dest)) + ', oyunda yaklaşık ' + m + ' dakika.'));
  } else K.append(el('b', '', 'Hedef seç'), document.createTextNode('Bir şehre dokun, ok seni oraya götürsün.'));
  $('#hr-ac').textContent = 'Şu an ' + (y.u ? y.u + ' üzerindesin.' : y.d + ' üzerindesin.');
  $('#hr-go span').textContent = 'Uçuşa dön';
};

HK.on('start', (m) => {
  DU.hed = DU.gc = DU.ys = DU.yk = null;
  DU.pd = DU.dur = DU.bt = DU.ip = 0;
  DU.sonT = DU.rT = DU.yT = -99;
  if (DU.m) DU.m.visible = false;
  $('#f-nv').classList.toggle('sec', m === 'serbest');
});
HK.on('show', () => {
  DU.gc = null;
  DU.pd = 0;
  if (DU.m) DU.m.visible = false;
});
HK.on('step', (dt) => {
  if (FM.mode !== 'serbest' || !DU.A) return;
  if ((DU.bt -= dt) <= 0) {
    DU.bt = 0.5;
    DU.bak();
  }
  // ilk serbest uçuşta bir kez: hedef seçilebildiğini söyle
  if (!DU.ip && !DU.hed && !FM.a.gnd && FM.a.agl > 220 && (FM.ft > 32 || (FM.ft > 14 && !FHUD.l.h))) {
    DU.ip = 1;
    if (!save.seen.ulke) FHUD.hint('İSTEDİĞİN ÜLKEYE UÇ', matchMedia('(pointer:coarse)').matches ? 'Sağ üstteki oka dokun, haritadan seç' : 'Sağ üstteki oka tıkla ya da ' + keyTxt(keyOf('hrt')) + ' tuşuna bas', 9);
  }
});
HK.on('frame', (dt) => DU.kare(dt));
HK.on('act', (k) => {
  if (k !== 'hrt') return;
  if (DU.acik()) DU.harita();
  else UI.toast('Harita serbest uçuşta açılır.');
  return true;
});
// yeni bir ülkeye ilk iniş ödül getirir
HK.on('finish', (r, o) => {
  if (FM.mode !== 'serbest' || r.bad || !r.L || !r.L.A) return;
  const T = HR.bul(r.L.A.ic),
    k = T && 'ulke:' + T.country;
  if (!T || save.seen[k]) return;
  save.seen[k] = 1;
  if (T.country !== 'Türkiye') o.pay += 6000;
  const n = new Set(HR.L.map((q) => q.country)).size,
    v = Object.keys(save.seen).filter((q) => q.startsWith('ulke:')).length;
  o.K.push([T.country !== 'Türkiye' ? 'Yeni ülke: ' + T.country + ' (+6.000 TL)' : 'Gezilen ülke', v + '/' + n]);
});
