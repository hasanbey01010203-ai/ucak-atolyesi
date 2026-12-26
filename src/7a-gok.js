// =====================================================================
//  GÖKYÜZÜ DÜNYASI: arazi, deniz, havaalanları, bulutlar.  Kuzey = -z, doğu = +x, metre.
// =====================================================================
// T, P, ab, vmax: fabrika motoruyla ölçülen değerler; sürtünme bunlardan çıkar. Uçuşta itkiyi takılı motor verir.
const PLANES = [
  // L boy, W kanat açıklığı, H yükseklik (m), kg uçuş ağırlığı, top en yüksek hız (km/sa, uygun irtifada)
  {
    id: 'c172',
    e: 'io360',
    ne: 1,
    cap: 144,
    pl: 200,
    mt: 1111,
    f0: 100,
    p0: 100,
    ty: 'C172',
    oew: 767,
    tx: '',
    name: 'Cessna 172',
    kind: 'Eğitim uçağı',
    price: 0,
    L: 8.28,
    W: 11,
    H: 2.72,
    kg: 1111,
    vs: 27,
    vs0: 23.5,
    vmax: 64.5,
    T: 2.7,
    P: 92,
    roll: 1.4,
    n: 2.4,
    bank: 50,
    snd: 'p',
    pax: 3,
    c: ['#f1f1ee', '#8f1d1a'],
    fix: 1,
    desc: 'Dünyanın en çok üretilen uçağı. Uçmayı bununla öğrenirsin.',
  },
  {
    id: 'hurkus',
    e: 'pt6a68',
    ne: 1,
    cap: 550,
    pl: 550,
    mt: 3700,
    f0: 100,
    p0: 100,
    ty: 'HRKS',
    oew: 2200,
    tx: '',
    name: 'TUSAŞ Hürkuş',
    kind: 'Türk eğitim uçağı',
    price: 20000,
    L: 11.17,
    W: 9.96,
    H: 3.7,
    kg: 3300,
    vs: 43,
    vs0: 37,
    vmax: 159,
    T: 5.6,
    P: 296,
    roll: 2.7,
    n: 5.5,
    bank: 75,
    snd: 'tp',
    pax: 1,
    c: ['#eef0f1', '#b5121b'],
    desc: '1.600 beygir turboprop, balon kanopi. Takla ve tonoya bayılır.',
  },
  {
    id: 'b350',
    e: 'pt6a60',
    ne: 2,
    cap: 1638,
    pl: 900,
    mt: 6804,
    f0: 85,
    p0: 79,
    ty: 'B350',
    oew: 4200,
    tx: '',
    name: 'King Air 350',
    kind: 'Çift turboprop',
    price: 35000,
    L: 14.22,
    W: 17.65,
    H: 4.37,
    kg: 6300,
    vs: 49,
    vs0: 41,
    vmax: 161,
    T: 3.7,
    P: 204,
    roll: 1.05,
    n: 2.3,
    bank: 42,
    snd: 'tp',
    pax: 8,
    c: ['#f4f5f5', '#123b5e'],
    desc: 'Kısa pistlerin iş uçağı. Kabinin penceresinden pervaneyi izlersin.',
  },
  {
    id: 'g650',
    e: 'br725',
    ne: 2,
    cap: 20000,
    pl: 2948,
    mt: 45178,
    f0: 52,
    p0: 37,
    ty: 'GLF6',
    oew: 24500,
    tx: '',
    name: 'Gulfstream G650',
    kind: 'İş jeti',
    price: 60000,
    L: 30.41,
    W: 30.36,
    H: 7.82,
    kg: 36000,
    vs: 59,
    vs0: 49,
    vmax: 262,
    top: 982,
    T: 4.0,
    roll: 0.95,
    n: 2.4,
    bank: 40,
    snd: 'j',
    pax: 18,
    c: ['#f5f6f7', '#101c33', '#d3d7da'],
    desc: 'Deri koltuklar, dev oval pencereler, neredeyse ses hızı.',
  },
  {
    id: 'f16',
    e: 'f110',
    ne: 1,
    cap: 3100,
    pl: 5400,
    mt: 19187,
    f0: 100,
    p0: 0,
    ty: 'F16',
    oew: 8900,
    tx: '',
    fi: 1,
    name: 'F-16 Savaşan Şahin',
    s: 'F-16',
    kind: 'Savaş uçağı',
    price: 90000,
    L: 15.06,
    W: 9.96,
    H: 5.09,
    kg: 12000,
    vs: 61,
    vs0: 54,
    vmax: 405,
    top: 2120,
    mil: 1,
    T: 6.3,
    ab: 4.4,
    roll: 4.7,
    n: 8.5,
    bank: 80,
    snd: 'f',
    pax: 0,
    c: ['#98a1a8', '#5d666e', '#98a1a8'],
    desc: 'Küçük ama ses hızının iki katı. Gaz sonuna gelince art yakıcı yanar.',
  },
  {
    id: 'b738',
    e: 'cfm56',
    ne: 2,
    cap: 20800,
    pl: 20500,
    mt: 79010,
    f0: 43,
    p0: 71,
    ty: 'B738',
    oew: 41400,
    tx: 'ÇİÇEK HAVA',
    name: 'Boeing 737-800',
    kind: 'Yolcu uçağı',
    price: 110000,
    L: 39.5,
    W: 35.8,
    H: 12.5,
    kg: 65000,
    vs: 70,
    vs0: 54,
    vmax: 245,
    top: 876,
    T: 3.65,
    roll: 0.6,
    n: 2.0,
    bank: 33,
    snd: 'j',
    pax: 189,
    c: ['#f6f7f8', '#c3161c', '#bcc2c7'],
    desc: 'Tatile giderken bindiğin uçak. Merdivenden çık, kaptan koltuğuna otur.',
  },
  {
    id: 'b744',
    e: 'cf6',
    ne: 4,
    cap: 173000,
    pl: 70000,
    mt: 396890,
    f0: 38,
    p0: 56,
    ty: 'B744',
    oew: 180000,
    tx: 'ÇİÇEK HAVA',
    name: 'Boeing 747-400',
    kind: 'Dev yolcu uçağı',
    price: 160000,
    L: 70.66,
    W: 64.44,
    H: 19.4,
    kg: 285000,
    vs: 81,
    vs0: 62,
    vmax: 255,
    top: 939,
    T: 3.75,
    roll: 0.38,
    n: 1.9,
    bank: 28,
    snd: 'j',
    pax: 416,
    c: ['#f6f7f8', '#132a55', '#bcc2c7'],
    desc: 'Göklerin kraliçesi. Dört motor, iki kat, 18 tekerlek; kokpit üst katta.',
  },
  {
    id: 'hurjet',
    e: 'f404',
    ne: 1,
    cap: 2300,
    pl: 2700,
    mt: 11000,
    f0: 80,
    p0: 0,
    ty: 'HRJT',
    oew: 6400,
    tx: '',
    fi: 1,
    mil: 1,
    name: 'TUSAŞ Hürjet',
    kind: 'Türk jet eğitim uçağı',
    price: 55000,
    L: 13.6,
    W: 9.8,
    H: 4.1,
    kg: 8300,
    vs: 57,
    vs0: 50,
    vmax: 330,
    top: 1500,
    T: 5.9,
    ab: 3.6,
    roll: 4.2,
    n: 8,
    bank: 80,
    snd: 'f',
    pax: 1,
    c: ['#e9ebec', '#c0141c', '#e9ebec'],
    desc: 'Yerli jet eğitim uçağı. İki kişilik, çevik, ses hızını geçer.',
  },
  {
    id: 'kaan',
    e: 'f110',
    ne: 2,
    cap: 8000,
    pl: 7000,
    mt: 34750,
    f0: 70,
    p0: 0,
    ty: 'KAAN',
    oew: 15500,
    tx: '',
    fi: 1,
    mil: 1,
    name: 'TUSAŞ KAAN',
    kind: 'Beşinci nesil savaş uçağı',
    price: 130000,
    L: 21,
    W: 14,
    H: 6,
    kg: 21100,
    vs: 62,
    vs0: 55,
    vmax: 400,
    top: 1910,
    T: 7.2,
    ab: 5.2,
    roll: 4.4,
    n: 9,
    bank: 80,
    snd: 'f',
    pax: 0,
    c: ['#6d767e', '#434a51', '#6d767e'],
    desc: 'Millî muharip uçak. İki motor, dışa yatık iki kuyruk, gizli hatlar.',
  },
  {
    id: 'a380',
    e: 'trent900',
    ne: 4,
    cap: 253000,
    pl: 84000,
    mt: 575000,
    f0: 32,
    p0: 52,
    ty: 'A388',
    oew: 277000,
    tx: 'ÇİÇEK HAVA',
    name: 'Airbus A380-800',
    s: 'Airbus A380',
    kind: 'Dünyanın en büyük yolcu uçağı',
    price: 220000,
    L: 72.72,
    W: 79.75,
    H: 24.1,
    kg: 401000,
    vs: 77,
    vs0: 59,
    vmax: 255,
    top: 945,
    T: 3.4,
    roll: 0.36,
    n: 1.9,
    bank: 28,
    snd: 'j',
    pax: 525,
    c: ['#f7f8f9', '#0e4a86', '#bcc2c7'],
    desc: 'Baştan sona iki kat, 22 tekerlek, 525 yolcu. Göğe kalkan bir gemi.',
  },
  {
    id: 'r44',
    heli: 1,
    e: 'io550',
    ne: 1,
    cap: 135,
    pl: 300,
    mt: 1134,
    f0: 80,
    p0: 40,
    ty: 'R44',
    oew: 660,
    tx: '',
    name: 'Robinson R44',
    kind: 'Eğitim helikopteri',
    price: 12000,
    L: 8.9,
    W: 10.06,
    H: 3.28,
    kg: 888,
    vs: 16,
    vs0: 12,
    vmax: 62,
    top: 223,
    T: 0,
    P: 200,
    roll: 1.5,
    n: 2,
    bank: 38,
    snd: 'p',
    pax: 3,
    c: ['#b3121d', '#f2f2ef', '#b3121d'],
    fix: 1,
    desc: 'Helikopter uçmayı öğrenmek için. İki pala, dört koltuk, kızaklı.',
  },
  {
    id: 'gokbey',
    heli: 1,
    e: 'ts1400',
    ne: 2,
    cap: 900,
    pl: 1600,
    mt: 6050,
    f0: 70,
    p0: 40,
    ty: 'T625',
    oew: 3650,
    tx: '',
    name: 'TUSAŞ Gökbey',
    kind: 'Türk genel maksat helikopteri',
    price: 45000,
    L: 13.4,
    W: 13.2,
    H: 4.35,
    kg: 4920,
    vs: 18,
    vs0: 14,
    vmax: 85,
    top: 306,
    T: 0,
    P: 425,
    roll: 1.3,
    n: 2.4,
    bank: 40,
    snd: 'tp',
    pax: 12,
    c: ['#f4f5f5', '#b5121b', '#f4f5f5'],
    desc: 'Yerli helikopter: iki yerli motor, beş pala, 12 yolcu.',
  },
  {
    id: 'atak',
    heli: 1,
    mil: 1,
    e: 'ts1400',
    ne: 2,
    cap: 750,
    pl: 1200,
    mt: 5000,
    f0: 80,
    p0: 0,
    ty: 'T129',
    oew: 2900,
    tx: '',
    name: 'TUSAŞ T129 ATAK',
    s: 'T129 ATAK',
    kind: 'Türk taarruz helikopteri',
    price: 70000,
    L: 12.6,
    W: 11.9,
    H: 3.75,
    kg: 3500,
    vs: 18,
    vs0: 14,
    vmax: 80,
    top: 281,
    T: 0,
    P: 590,
    roll: 2.2,
    n: 3,
    bank: 55,
    snd: 'tp',
    pax: 1,
    c: ['#5d6448', '#3d4231', '#5d6448'],
    fix: 1,
    desc: 'İnce gövde, arka arkaya iki koltuk. Gösteri uçuşlarının en çevik helikopteri.',
  },
];
// savaş uçağı sınıfı (mat boya, kuyruk numarası, tek kişilik burun)
const MIL = (id) => id === 'f16' || !!(PLANES.find((p) => p.id === id) || {}).mil,
  JET = (id) => id === 'f16' || id === 'hurjet' || id === 'kaan' || !!(PLANES.find((p) => p.id === id) || {}).jt,
  HELI = (id) => !!(PLANES.find((p) => p.id === id) || {}).heli;
const FTHEME = {
  gun: {
    name: 'Gündüz',
    top: '#2f6db4',
    mid: '#7fb2dd',
    hor: '#d5e4ec',
    sun: [0.35, 0.72, 0.45],
    sunC: '#fff4e2',
    sunI: 4.1,
    hemi: ['#dfe8f2', '#9c9686', 1.3],
    fog: ['#c3d5e2', 1500, 27000],
    cl: 0.5,
    exp: 0.8,
    ground: ['#7f9a55', '#74756a'],
    smoke: [0.75, 0.76, 0.78],
    env: 0.5,
    cloud: ['#ffffff', '#9fb2c6'],
    sea: '#1f5c7c',
  },
  safak: {
    name: 'Gün doğumu',
    al: 1,
    top: '#4a6aa6',
    mid: '#c59aa6',
    hor: '#ffd2a0',
    sun: [0.88, 0.15, 0.36],
    sunC: '#ffc48a',
    sunI: 3.1,
    hemi: ['#c6c2de', '#66584e', 0.95],
    fog: ['#e6c0ac', 1700, 21000],
    cl: 0.45,
    exp: 0.92,
    ground: ['#77804f', '#6a665c'],
    smoke: [0.72, 0.64, 0.6],
    env: 0.7,
    cloud: ['#ffe2cc', '#8c86a6'],
    sea: '#4c6080',
  },
  aksam: {
    name: 'Gün batımı',
    al: 1,
    top: '#38508c',
    mid: '#d98a78',
    hor: '#ffc488',
    sun: [-0.86, 0.17, 0.42],
    sunC: '#ffb06a',
    sunI: 3.4,
    hemi: ['#c9b4d6', '#6a5548', 0.95],
    fog: ['#eab491', 2200, 24000],
    cl: 0.5,
    exp: 0.92,
    ground: ['#7d7a4c', '#6e6458'],
    smoke: [0.7, 0.58, 0.52],
    env: 0.7,
    cloud: ['#ffd9b0', '#8d6f8c'],
    sea: '#4a5878',
  },
  gece: {
    name: 'Gece',
    top: '#0a1026',
    mid: '#18243f',
    hor: '#33415f',
    sun: [0.4, 0.6, -0.5],
    sunC: '#9fb4e6',
    sunI: 0.9,
    hemi: ['#5a6c9c', '#2a2f3a', 0.9],
    fog: ['#26314a', 1800, 20000],
    cl: 0.15,
    exp: 1.2,
    ground: ['#4b5640', '#3c3e44'],
    smoke: [0.3, 0.32, 0.38],
    night: 1,
    env: 0.45,
    cloud: ['#565c68', '#2b2e36'],
    sea: '#12203a',
  },
};
// hava türleri. k: grileşme, sis: görüş payı, bu: bulut bolluğu, rz: rüzgâr m/sn, tb: türbülans,
// yg: yağmur, kar: kar, is: ıslak zemin, bz: karlı zemin, sm: şimşek, mu: frene kalan tutunma
const WX = {
  acik: { n: 'Açık', k: 0, sis: 1.15, bu: 0.22, rz: 1, tb: 0 },
  sakin: { n: 'Parçalı bulutlu', k: 0, sis: 1, bu: 0.8, rz: 1.5, tb: 0 },
  kapali: { n: 'Kapalı', k: 0.82, sis: 0.62, bu: 1, by: 2.5, rz: 4, tb: 0.35 },
  yagmur: { n: 'Yağmurlu', k: 0.88, sis: 0.36, bu: 1, by: 2.7, rz: 5, tb: 0.7, yg: 0.65, is: 0.85, mu: 0.78, p: 1.3 },
  kar: { n: 'Karlı', k: 0.85, sis: 0.22, bu: 1, by: 2.4, rz: 3, tb: 0.35, kar: 1, bz: 1, mu: 0.5, ak: 1, p: 1.4 },
  sis: { n: 'Sisli', k: 0.8, sis: 0.085, bu: 0.5, rz: 0.6, tb: 0, is: 0.35, p: 1.4 },
  ruzgar: { n: 'Kuvvetli rüzgâr', k: 0.22, sis: 0.9, bu: 0.8, rz: 9, tb: 1.1, p: 1.25 },
  firtina: { n: 'Fırtına', k: 0.92, sis: 0.45, bu: 1, by: 2.9, rz: 11, tb: 2, yg: 1, is: 1, sm: 1, mu: 0.72, p: 1.6 },
};
const FW = { g: null, key: '', fc: 0, W: WX.sakin, yag: 0 };
// hava perspektifi: uzak yer önce mavileşir, sonra ufkun rengine karışır; güneş yönünde ışıldar
FW.U = {
  aF: { value: null },
  aB: { value: null },
  aS: { value: null },
  aD: { value: null },
  aR: { value: 16000 },
  aT: { value: 0 },
  aC: { value: 1 },
  aW: { value: null }, // x: ıslaklık, y: kar örtüsü
};
FW.aer = `uniform vec3 aF,aB,aS,aD; uniform float aR,aT,aC; uniform vec2 aW; vec3 aer(vec3 c,vec3 p,vec3 e){ vec3 v=p-e; float d=length(v); v/=max(d,0.001); float f=1.0-exp(-pow(d/aR,1.65)); vec3 k=mix(aB,aF,smoothstep(0.1,0.75,f)); k+=aS*(0.28*pow(max(dot(v,aD),0.0),6.0)); return mix(c,k,f*0.985); }`;
const nzT = (() => {
  const r = mulberry32(77),
    a = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) a[i] = r();
  return a;
})();
const nz = (x, z) => {
  const i = Math.floor(x),
    j = Math.floor(z),
    f = x - i,
    g = z - j,
    u = f * f * (3 - 2 * f),
    v = g * g * (3 - 2 * g),
    a = (j & 255) << 8,
    b = ((j + 1) & 255) << 8,
    c = i & 255,
    d = (i + 1) & 255;
  return (nzT[a | c] * (1 - u) + nzT[a | d] * u) * (1 - v) + (nzT[b | c] * (1 - u) + nzT[b | d] * u) * v;
};
// kalkış ve varış; ayrıntıları FW.plan (7ay-yer.js) seçilen havaalanlarından doldurur
const APT = [
  { id: 'A', ic: 'LTFM', name: 'İstanbul Havalimanı', city: 'İstanbul', x: 0, z: 0, y: 99, L: 3800 },
  { id: 'B', ic: 'LTAC', name: 'Esenboğa Havalimanı', city: 'Ankara', x: 14000, z: 7000, y: 286, L: 3750 },
];
FW.build = async function (key) {
  const T = GX.T;
  if (!this.g) {
    const ld = $('#ld-b'),
      ara = async (u) => {
        ld.style.transform = 'scaleX(' + u + ')';
        await new Promise((r) => setTimeout(r, 12));
      };
    this.plan(...HR.pair());
    CRP.temiz();
    const g = new T.Group();
    this.g = g;
    this.lit = [];
    GX.scene.add(g);
    await ara(0.15);
    this.terrain();
    await ara(0.4);
    this.sea();
    const G = {};
    APT.forEach((a) => this.airport(a, G));
    await ara(0.6);
    this.town();
    await this.simgeCiz(ara);
    TN.kur();
    await ara(0.8);
    this.clouds();
    this.life();
    CRP.kur();
    await ara(1);
  }
  this.set(key || 'gun');
  if (this.hk !== this.g) {
    this.hk = this.g;
    HK.run('dunya');
  }
};
// eski dünyayı bellekten sil; model kütüphanesinin ortak parçaları kalır, park sırası yeni dünyaya taşınır
FW.sil = function () {
  const g = this.g;
  if (!g) return;
  const ort = new Set(Object.values(GX.bm));
  for (const k in GX.geos) for (const [, q] of GX.geos[k]) ort.add(q);
  const pk = FM.pk;
  if (pk) g.remove(pk);
  const at = (x) => {
      if (x && x.isTexture && !ort.has(x)) x.dispose();
    },
    mat = (m) => {
      if (!m || ort.has(m)) return;
      for (const k in m) at(m[k]);
      for (const U of [m.uniforms, m.userData && m.userData.u]) for (const k in U || {}) at(U[k] && U[k].value);
      m.dispose();
    };
  g.traverse((o) => {
    if (o.geometry && !ort.has(o.geometry)) o.geometry.dispose();
    if (o.isInstancedMesh && o.dispose) o.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(mat);
  });
  GX.scene.remove(g);
  DG.g = null;
  DG.ok = 0;
  for (const k of ['rt', 'tg']) if (DG[k]) DG[k].dispose();
  DG.rt = DG.tg = null;
  KT.sil();
  this.g = this.tr = this.lf = this.near = this.far = null;
  this.lit = [];
  FM.map = null;
  FM.rings = FM.ringG = null;
};
// ufuk rengi: gökyüzü renk eğrisinden geçmeden çizilir, yer geçer. Yerin sonu göğe dikişsiz karışsın diye eğrinin tersi alınır.
FW.ufuk = function (t) {
  const C = this.uC || (this.uC = new GX.T.Color()),
    k = t.hor + t.fog[0] + t.exp;
  if (this.uK === k) return C;
  this.uK = k;
  C.set(t.hor).lerp(new GX.T.Color(t.fog[0]), 0.3);
  // ACES eğrisi (üç renk karışmadan): hedefe yaklaşa yaklaşa tersi bulunur
  const e = t.exp / 0.6,
    ac = (x) => ((x *= e), (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081));
  for (const c of ['r', 'g', 'b']) {
    const h = Math.min(0.93, C[c]);
    let x = h;
    for (let i = 0; i < 24; i++) x *= Math.sqrt(h / Math.max(1e-4, ac(x)));
    C[c] = x;
  }
  return C;
};
FW.set = function (k) {
  this.key = k;
  const W = (this.W = WX[save.fset.wx] || WX.sakin);
  this.st = !!W.sm;
  const t = (this.th = this.mood(FTHEME[k], W));
  this.wx = save.fset.wx;
  const T = GX.T;
  TR.light(t);
  GX.skyM.uniforms.cl.value = 0;
  if (W.k > 0.4) GX.skyM.uniforms.night.value = 0; // kapalı gökte yıldız görünmez
  const U = this.U;
  if (!U.aF.value) for (const n of ['aF', 'aB', 'aS']) U[n].value = new T.Color();
  U.aD.value = TR.sd;
  if (!U.aW.value) U.aW.value = new T.Vector2();
  U.aW.value.set(W.is || 0, W.bz || 0);
  U.aC.value = W.k > 0.4 ? 0.15 : 1; // kapalı havada yerde bulut gölgesi seçilmez
  this.bulut();
  U.aF.value.copy(this.ufuk(t));
  U.aB.value.set(t.mid).lerp(new T.Color(t.top), 0.25).multiplyScalar(0.85);
  U.aS.value.set(t.sunC).multiplyScalar(t.night ? 0.3 : 0.9);
  const q = this.seaM.uniforms;
  const dk = t.night ? 0.08 : t.al ? 0.3 : 0.62,
    D0 = (APT[0].s || APT[0].Y.su || APT[0].Y.gol ? APT[0] : APT[1]).dz,
    D1 = (APT[1].s || APT[1].Y.su || APT[1].Y.gol ? APT[1] : APT[0]).dz;
  q.deep.value.set(t.sea).lerp(new T.Color(D0[0]), dk);
  q.shal.value.set(t.sea).lerp(new T.Color(D0[1]), dk);
  q.dee2.value.set(t.sea).lerp(new T.Color(D1[0]), dk);
  q.sha2.value.set(t.sea).lerp(new T.Color(D1[1]), dk);
  q.top.value.set(t.top);
  q.mid.value.set(t.mid);
  q.hor.value.set(t.hor);
  q.sc.value.set(t.sunC).multiplyScalar(t.night ? 0.25 : 1);
  const u = this.clM.uniforms;
  u.a.value.set(t.cloud[0]);
  u.b.value.set(t.cloud[1]);
  u.dim.value = t.night ? 1.5 : 1;
  for (const l of this.lit) l.visible = !!(t.night || l.userData.day);
  DG.boya();
  this.winM.emissiveIntensity = t.night ? 1.1 : t.al || W.k > 0.5 ? 0.35 : 0;
  KT.boya();
  TN.boya();
  if (this.adM) this.adM.color.setScalar(t.night ? 1.25 : 0.82);
};
// ---------- arazi: uçağı izleyen ince ağ + sabit uzak ağ
const CP = new Float64Array(15);
FW.color = function (x, z, y, sl, C, F, i) {
  const n = nz(x / 260, z / 260),
    n2 = nz(x / 70, z / 70),
    t = this.mx(x, z),
    a = APT[0],
    b_ = APT[1],
    P = t <= 0 ? a.c : t >= 1 ? b_.c : CP,
    rel = y - lerp(a.y, b_.y, t);
  if (P === CP) for (let k = 0; k < 15; k++) CP[k] = a.c[k] + (b_.c[k] - a.c[k]) * t;
  const br = 0.88 + n * 0.24 + n2 * 0.08,
    kar = P[14];
  let r = P[0] * br,
    g = P[1] * br,
    b = P[2] * br,
    f = P[12] * (1 - sstep(60, 190, rel));
  const th = 0.82 - 0.6 * P[13],
    fo = sstep(th, th + 0.1, nz(x / 1500 + 3, z / 1500)) * (1 - sstep(Math.min(700, kar - 150), Math.min(900, kar + 60), rel));
  if (fo > 0 && kar > 0) {
    r = lerp(r, P[3], fo);
    g = lerp(g, P[4], fo);
    b = lerp(b, P[5], fo);
    f = -fo;
  }
  const kx = Math.min(kar, 1000),
    rk = clamp(sstep(0.36, 0.66, sl) + (kar > 0 ? sstep(kx - 350, kx - 70, rel + n * 160) * 0.7 : 0), 0, 1);
  if (rk > 0) {
    const q = 0.8 + n2 * 0.5;
    r = lerp(r, P[6] * q, rk);
    g = lerp(g, P[7] * q, rk);
    b = lerp(b, P[8] * q, rk);
    f *= 1 - rk;
  }
  const be = 1 - sstep(0.7, 2.6, y);
  if (be > 0) {
    r = lerp(r, P[9], be);
    g = lerp(g, P[10], be);
    b = lerp(b, P[11], be);
    f *= 1 - be;
  }
  for (const A of APT) {
    const ax = x - A.x,
      az = z - A.z;
    if (ax > -700 && ax < A.L + 700 && az > -330 && az < 620) {
      f = 0;
      r = lerp(r, A.c[0] * 0.95, 0.7);
      g = lerp(g, A.c[1] * 0.95, 0.7);
      b = lerp(b, A.c[2] * 0.95, 0.7);
    }
  }
  const sn = kar < 2000 ? sstep(kar - 90, kar + 90, rel + n2 * 130 - sl * 220) : 0;
  if (sn > 0) {
    r = lerp(r, 0.8, sn);
    g = lerp(g, 0.83, sn);
    b = lerp(b, 0.88, sn);
    f *= 1 - sn;
  }
  C[i * 3] = r;
  C[i * 3 + 1] = g;
  C[i * 3 + 2] = b;
  F[i] = f;
};
FW.terrain = function () {
  const T = GX.T,
    lo = GX.q === 'low',
    r = mulberry32(5);
  // tarlalar: rastgele bölünmüş parseller
  const ft = GX.tex(
    1024,
    1024,
    (g, w) => {
      const col = ['#6f7d45', '#a3955f', '#566c38', '#8a7a4e', '#64793f', '#b5a470', '#4d6233', '#7c6a45', '#87905a'];
      const cut = (x, y, a, b, k) => {
        if ((k > 0 && (a > 90 || b > 90)) || k > 3) {
          const q = 0.32 + r() * 0.36;
          if (a > b) {
            cut(x, y, a * q, b, k - 1);
            cut(x + a * q, y, a * (1 - q), b, k - 1);
          } else {
            cut(x, y, a, b * q, k - 1);
            cut(x, y + b * q, a, b * (1 - q), k - 1);
          }
          return;
        }
        g.fillStyle = col[Math.floor(r() * 9)];
        g.fillRect(x, y, a, b);
        g.save();
        g.beginPath();
        g.rect(x, y, a, b);
        g.clip();
        g.globalAlpha = 0.09;
        g.strokeStyle = r() < 0.5 ? '#2a3312' : '#e8dca0';
        g.lineWidth = 1.2;
        const v = r() < 0.5;
        for (let i = 0; i < Math.max(a, b); i += 4) {
          g.beginPath();
          if (v) {
            g.moveTo(x + i, y);
            g.lineTo(x + i, y + b);
          } else {
            g.moveTo(x, y + i);
            g.lineTo(x + a, y + i);
          }
          g.stroke();
        }
        g.restore();
        g.strokeStyle = 'rgba(38,52,20,.75)';
        g.lineWidth = 2.2;
        g.strokeRect(x, y, a, b);
      };
      cut(0, 0, w, w, 9);
    },
    true,
  );
  const dt = GX.tex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = '#808080';
      g.fillRect(0, 0, w, h);
      for (let k = 0; k < 9000; k++) {
        const s = 1 + r() * r() * 26,
          x = r() * w,
          y = r() * h;
        g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.1})` : `rgba(0,0,0,${0.05 + r() * 0.12})`;
        for (const ox of [0, -w]) for (const oy of [0, -h]) g.fillRect(x + ox, y + oy, s, s * (0.5 + r()));
      }
    },
    true,
    true,
  );
  // gürültü dokusunda yüksek süzme farkı seçilmez ama telefonda pahalıdır
  dt.anisotropy = 2;
  ft.anisotropy = 4;
  this.dtT = dt;
  const rm = lo ? null : this.yolDoku(),
    zt = lo ? null : DG.zemin(),
    [A, B] = APT,
    R = this.R,
    // iki yörenin tarla tonu ve rota izdüşümü
    BT_ = {
      fA: { value: new T.Vector3(...A.tar) },
      fB: { value: new T.Vector3(...B.tar) },
      bt: { value: new T.Vector3(R.dx * R.i, R.dz * R.i, 1300 * R.dx * R.i) },
    };
  const tw = TOWNS.map(([x, z, R]) => new T.Vector3(x, z, R)),
    RG = this.roadGL,
    mk = (far, tn) => {
      const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
        U = (m.userData.u = Object.assign(
          {
            ft: { value: ft },
            dt: { value: dt },
            zt: { value: zt },
            cen: { value: new T.Vector3(1e9, 0, 0) },
            rm: { value: rm },
            tw: { value: tw },
            rr: { value: new T.Vector4(...this.rr) },
          },
          BT_,
          tn ? TN.glU() : null,
        ));
      m.customProgramCacheKey = () => 'fw7' + far + lo + (tn ? TN.L.length : 0);
      m.onBeforeCompile = (s) => {
        Object.assign(s.uniforms, U, FW.U);
        s.vertexShader = s.vertexShader
          .replace('#include <common>', '#include <common>\nattribute float fk; varying float vfk; varying vec3 vwp; varying float vNkar; uniform vec3 cen;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>\n vfk=fk; vwp=position; vNkar=normal.y; ${far ? 'vec2 q=abs(position.xz-cen.xy); if(max(q.x,q.y)<cen.z) transformed.y-=460.0;' : ''}`,
          );
        s.fragmentShader = s.fragmentShader
          .replace(
            '#include <common>',
            '#include <common>\nvarying float vfk; varying vec3 vwp; varying float vNkar; uniform sampler2D ft,dt,zt; uniform vec3 fA,fB,bt;\n' +
              (lo ? '' : RG.head()) +
              (tn ? TN.glBas() : '') +
              FW.aer +
              ' float D_(vec2 p){ return texture2D(dt,p).g; }',
          )
          // deniz altında kalan dip hiç hesaplanmaz, üstünü deniz örter
          .replace('#include <clipping_planes_fragment>', (tn ? TN.gl() : '') + 'if(vwp.y<-6.0){ gl_FragColor=vec4(aF,1.0); return; }\n#include <clipping_planes_fragment>')
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
      vec2 P=vwp.xz; float e_=distance(vwp,cameraPosition), n1=smoothstep(2600.0,500.0,e_), n0=smoothstep(420.0,60.0,e_); vec2 so=normalize(aD.xz+vec2(0.001))*vec2(1.0);
      // okunan her doku telefonda süre yer: yalnız o uzaklıkta gerçekten görünen ayrıntı okunur
      float w1=D_(P/1700.0), w2=D_(P/420.0+0.3), w3=0.5, w4=0.5, nk=smoothstep(7000.0,4500.0,e_); if(nk>0.0) w3=mix(0.5,D_(P/118.0),nk); if(n0>0.0) w4=D_(P/23.0); float fo=clamp(-vfk,0.0,1.0), fi=clamp(vfk,0.0,1.0);
      if(fi>0.004){ vec3 f_=texture2D(ft,(P+(w2-0.5)*22.0)/2300.0).rgb; f_=mix(vec3(dot(f_,vec3(0.33))),f_,0.8); f_*=mix(fA,fB,smoothstep(0.2,0.8,dot(P,bt.xy)-bt.z)); diffuseColor.rgb=mix(diffuseColor.rgb,f_*0.62,fi*0.88); }
      // orman örtüsü: taç taç kabarık, güneş tarafı açık
      if(fo>0.004){ float t0=1.0,t1=1.0; if(nk>0.0){ t0=mix(1.0,D_(P/64.0)+D_(P/29.0+0.4),nk); t1=mix(1.0,D_((P+so*5.0)/64.0)+D_((P+so*3.0)/29.0+0.4),nk); } diffuseColor.rgb*=mix(1.0,clamp(0.55+(t0-t1)*3.4+t0*0.42,0.22,1.7),fo*(0.35+0.65*n1)); }
      float rl=0.0; if(n1>0.0) rl=(w3-D_((P+so*7.0)/118.0))*(0.75+0.95*fo)*n1; if(n0>0.0){ rl+=(w4-D_((P+so*1.6)/23.0))*1.3*n0; diffuseColor.rgb*=1.0+(D_(P/3.1)-0.5)*0.7*n0; } diffuseColor.rgb*=(0.52+w1*0.42+w2*0.3+w3*0.24)*(1.0+rl);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.24,1.03,0.74),smoothstep(0.40,0.60,w1)*0.75); diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(0.3,0.59,0.11))),diffuseColor.rgb,0.80)*vec3(1.05,1.0,0.95);
      ${lo || far ? '' : 'if(e_<260.0){ float zz=texture2D(zt,P/2.6).g*0.66+texture2D(zt,P.yx/11.7+0.37).g*0.34, zy=smoothstep(260.0,30.0,e_); diffuseColor.rgb*=mix(1.0,0.12+zz*1.75,zy*0.9); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.28,1.02,0.74),smoothstep(0.50,0.30,zz)*zy*0.55)*(1.0-0.2*smoothstep(60.0,15.0,e_)); }'}
      ${lo ? '' : RG.body()}
      if(aW.x>0.0) diffuseColor.rgb*=1.0-0.28*aW.x;
      if(aW.y>0.0){ float ky=smoothstep(0.55,0.8,vNkar)*(0.72+0.28*smoothstep(0.3,0.6,w2+w3*0.3)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.80,0.84,0.90)*(0.9+w4*0.12+rl*0.12),ky*aW.y*(1.0-fo*0.45)*0.94); }
      if(aC>0.0){ float cs=smoothstep(0.5,0.6,D_(P/9000.0+aT*0.0004)*0.7+D_(P/2700.0+aT*0.0009)*0.3); diffuseColor.rgb*=1.0-0.42*cs*aC; }`,
          )
          .replace('#include <opaque_fragment>', 'outgoingLight=aer(outgoingLight,vwp,cameraPosition);\n#include <opaque_fragment>')
          .replace('#include <output_fragment>', 'outgoingLight=aer(outgoingLight,vwp,cameraPosition);\n#include <output_fragment>')
          .replace('#include <fog_fragment>', '');
      };
      return m;
    };
  // ağ kare kare bölünür: ekranda olmayan parça çizilmez. Önce yakın arazi, sonra uzak: arkada kalan boyanmaz.
  const grid = (n, st, mat, dyn, kk) => {
    const G = new T.BufferGeometry(),
      N = n + 1,
      P = new Float32Array(N * N * 3);
    for (const [nm, s, a] of [
      ['position', 3, P],
      ['normal', 3, new Float32Array(N * N * 3)],
      ['color', 3, new Float32Array(N * N * 3)],
      ['fk', 1, new Float32Array(N * N)],
    ])
      G.setAttribute(nm, new T.BufferAttribute(a, s));
    const L = [];
    for (let v = 0; v < kk; v++)
      for (let u = 0; u < kk; u++) {
        const i0 = Math.round((u * n) / kk),
          i1 = Math.round(((u + 1) * n) / kk),
          j0 = Math.round((v * n) / kk),
          j1 = Math.round(((v + 1) * n) / kk),
          I = new Uint32Array((i1 - i0) * (j1 - j0) * 6),
          g = new T.BufferGeometry();
        let k = 0;
        for (let j = j0; j < j1; j++)
          for (let i = i0; i < i1; i++) {
            const o = j * N + i;
            I[k++] = o;
            I[k++] = o + N;
            I[k++] = o + 1;
            I[k++] = o + 1;
            I[k++] = o + N;
            I[k++] = o + N + 1;
          }
        for (const a in G.attributes) g.setAttribute(a, G.attributes[a]);
        g.setIndex(new T.BufferAttribute(I, 1));
        g.boundingSphere = new T.Sphere();
        const m = new T.Mesh(g, mat);
        m.name = dyn ? 'arazi' : 'arazi uzak';
        m.receiveShadow = true;
        m.renderOrder = dyn ? 95 : 96;
        m.kr = [i0, i1, j0, j1];
        this.g.add(m);
        L.push(m);
      }
    return { M: { geometry: G, material: mat }, L, n, N, st, cx: 0, cz: 0, dyn };
  };
  this.far = grid(lo ? 150 : 210, lo ? 360 : 260, mk(true), false, lo ? 4 : 6);
  this.far.cx = Math.round(APT[1].x * 0.37);
  this.far.cz = Math.round(APT[1].z * 0.6);
  this.fill(this.far, 0, this.far.N);
  this.swap(this.far);
  this.near = grid(lo ? 90 : 150, lo ? 74 : 48, mk(false), true, 3);
  this.near.job = null;
  this.near.mT = TN.L.length ? mk(false, 1) : null;
  this.follow(0, 0, true);
};
FW.fill = function (g, a, b) {
  const { N, st, n } = g,
    at = g.M.geometry.attributes,
    W =
      g.buf ||
      (g.buf = {
        p: new Float32Array(N * N * 3),
        n: new Float32Array(N * N * 3),
        c: new Float32Array(N * N * 3),
        f: new Float32Array(N * N),
        h: new Float32Array((N + 2) * (N + 2)),
      }),
    x0 = g.cx - (n * st) / 2,
    z0 = g.cz - (n * st) / 2,
    H = W.h,
    Q = N + 2;
  void at;
  for (let j = a === 0 ? 0 : a + 2; j < Math.min(Q, b + 2); j++)
    for (let i = 0; i < Q; i++) H[j * Q + i] = this.h(x0 + (i - 1) * st, z0 + (j - 1) * st);
  const kl = KT.L.length;
  for (let j = a; j < Math.min(b, N); j++)
    for (let i = 0; i < N; i++) {
      const o = j * N + i,
        q = (j + 1) * Q + i + 1,
        y = H[q],
        nx = H[q - 1] - H[q + 1],
        nz_ = H[q - Q] - H[q + Q],
        l = 1 / Math.hypot(nx, 2 * st, nz_),
        ed = g.dyn && (i === 0 || j === 0 || i === n || j === n);
      W.p[o * 3] = x0 + i * st;
      W.p[o * 3 + 1] = ed ? y - 60 : y;
      W.p[o * 3 + 2] = z0 + j * st;
      W.n[o * 3] = nx * l;
      W.n[o * 3 + 1] = 2 * st * l;
      W.n[o * 3 + 2] = nz_ * l;
      this.color(W.p[o * 3], W.p[o * 3 + 2], y, Math.hypot(nx, nz_) / (2 * st), W.c, W.f, o);
      // şehir döşemesinin altında kalan toprak alçalır
      if (kl) W.p[o * 3 + 1] -= KT.oyuk(W.p[o * 3], W.p[o * 3 + 2], y, st, g.dyn);
    }
};
FW.swap = function (g) {
  const a = g.M.geometry.attributes;
  a.position.array.set(g.buf.p);
  a.normal.array.set(g.buf.n);
  a.color.array.set(g.buf.c);
  a.fk.array.set(g.buf.f);
  for (const k in a) a[k].needsUpdate = true;
  const P = a.position.array;
  for (const m of g.L) {
    const [i0, i1, j0, j1] = m.kr;
    let lo = 1e9,
      hi = -1e9;
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const y = P[(j * g.N + i) * 3 + 1];
        if (y < lo) lo = y;
        if (y > hi) hi = y;
      }
    if (!g.dyn) lo -= 460;
    const p = (j0 * g.N + i0) * 3,
      q = (j1 * g.N + i1) * 3,
      tn = g.mT && TN.deger(P[p], P[q], P[p + 2], P[q + 2]),
      S = m.geometry.boundingSphere;
    S.center.set((P[p] + P[q]) / 2, (lo + hi) / 2, (P[p + 2] + P[q + 2]) / 2);
    S.radius = Math.hypot(P[q] - P[p], hi - lo, P[q + 2] - P[p + 2]) / 2 + 1;
    if (g.mT) m.material = tn ? g.mT : g.M.material;
  }
  if (!g.dyn) g.buf = null;
};
FW.follow = function (x, z, now) {
  const g = this.near,
    S = g.st * 10;
  if (g.job == null && (now || Math.abs(x - g.ox) > S * 0.6 || Math.abs(z - g.oz) > S * 0.6)) {
    g.cx = Math.round(x / S) * S;
    g.cz = Math.round(z / S) * S;
    g.job = 0;
  }
  if (g.job == null) return;
  const k = now ? g.N : 7;
  do {
    this.fill(g, g.job, g.job + k);
    g.job += k;
  } while (now && g.job < g.N);
  if (g.job >= g.N) {
    this.swap(g);
    g.job = null;
    g.ox = g.cx;
    g.oz = g.cz;
    this.far.M.material.userData.u.cen.value.set(g.cx, g.cz, (g.n * g.st) / 2 - this.far.st * 1.02);
    this.trees(g.cx, g.cz);
  }
};
// uzak ağ: uçak ortasından iyice uzaklaşınca parça parça yeniden kurulur
FW.uzak = function (x, z, now) {
  const g = this.far;
  if (g.job == null) {
    if (Math.max(Math.abs(x - g.cx), Math.abs(z - g.cz)) < 13000) return;
    const S = g.st * 4;
    g.cx = Math.round(x / S) * S;
    g.cz = Math.round(z / S) * S;
    g.job = 0;
  }
  if (!now && this.near.job != null) return;
  do {
    this.fill(g, g.job, g.job + 5);
    g.job += 5;
  } while (now && g.job < g.N);
  if (g.job < g.N) return;
  this.swap(g);
  g.job = null;
};
// ağaç türü: yörenin payına göre, kümeler halinde; yükseklerde çam
FW.agac = function (K, x, z, y, u) {
  const w = K.ag,
    up = w[1] && y - K.y > 200 ? 8 : 0,
    s = w[0] + w[1] + up + w[2] + w[3];
  let q = ((nz(x / 600 + 50, z / 600) * 1.7 + u * 0.55 - 0.4 + 1) % 1) * s;
  if ((q -= w[0]) < 0) return 0;
  if ((q -= w[1] + up) < 0) return 1;
  return (q -= w[2]) < 0 ? 2 : 3;
};
FW.trees = function (cx, cz) {
  if (DG.var()) {
    DG.ek(cx, cz);
    DG.agOku();
    return;
  }
  const T = GX.T,
    S = 30,
    R = GX.q === 'ultra' ? 1500 : GX.hi ? 1150 : GX.q === 'medium' ? 1000 : 620,
    max = GX.q === 'ultra' ? 4200 : GX.hi ? 2600 : GX.q === 'medium' ? 1700 : 420;
  if (!this.tr) {
    const rr = mulberry32(3),
      blob = (R, x, y, z, sy) => {
        const g = new T.IcosahedronGeometry(R, 1).scale(1, sy, 1),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const k = 1 + (nz(p.getX(i) * 1.7 + x * 9 + 40, p.getZ(i) * 1.7 + p.getY(i) * 2.3 + 40) - 0.5) * 0.55;
          p.setXYZ(i, p.getX(i) * k + x, p.getY(i) * k + y, p.getZ(i) * k + z);
        }
        return g;
      };
    void rr;
    const shade = (g, lo, hi) => {
      g.computeBoundingBox();
      const b = g.boundingBox,
        p = g.attributes.position,
        c = g.attributes.color,
        N = g.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const y = (p.getY(i) - b.min.y) / (b.max.y - b.min.y);
        if (y > 0.2) {
          const k = lerp(lo, hi, y) * (0.85 + 0.3 * nz(p.getX(i) * 3 + 9, p.getZ(i) * 3 + p.getY(i)));
          c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k);
          const l = Math.hypot(p.getX(i), (y - 0.45) * 9, p.getZ(i)) || 1;
          N.setXYZ(i, lerp(N.getX(i), p.getX(i) / l, 0.6), lerp(N.getY(i), ((y - 0.45) * 9) / l, 0.6), lerp(N.getZ(i), p.getZ(i) / l, 0.6));
        }
      }
      return g;
    };
    const a = shade(
        TR.merge([
          [blob(3.6, 0, 4.0, 0, 0.92), '#4a5f30'],
          [blob(2.8, 2.0, 3.3, 1.0, 0.95), '#43562c'],
          [new T.CylinderGeometry(0.3, 0.45, 2.4, 5).translate(0, 0.8, 0), '#4a3a2a'],
        ]),
        0.6,
        1.45,
      ),
      pine = shade(
        TR.merge([
          [new T.ConeGeometry(3.0, 5.4, 9, 2).translate(0, 4.6, 0), '#34502f'],
          [new T.ConeGeometry(2.3, 4.8, 9, 2).translate(0.1, 7.6, 0), '#385731'],
          [new T.ConeGeometry(1.45, 4.4, 8, 2).translate(0, 10.6, 0.1), '#3d5e35'],
          [new T.CylinderGeometry(0.25, 0.4, 3, 5).translate(0, 1, 0), '#46362a'],
        ]),
        0.5,
        1.3,
      ),
      palm = (() => {
        // palmiye: hafif eğik gövde, sarkan yapraklar
        const F = [];
        for (let k = 0; k < 9; k++) {
          const q = (k / 9) * TAU + 0.2,
            c = Math.cos(q),
            d = Math.sin(q),
            L = [
              [0, 9.2, 0.25],
              [1.8, 9.9 + (k % 2) * 0.5, 0.75],
              [3.4, 9.2 + (k % 2) * 0.6, 0.6],
              [4.6, 7.5 + (k % 2) * 0.7, 0.1],
            ],
            v = (p, s) => [0.6 + c * p[0] - d * p[2] * s, p[1] - Math.abs(s) * 0.25, d * p[0] + c * p[2] * s];
          for (let j = 0; j < 3; j++) {
            const e = [v(L[j], -1), v(L[j], 1), v(L[j + 1], 1), v(L[j + 1], -1)];
            F.push(e, e.slice().reverse());
          }
        }
        return TR.merge([
          [Y3.yuz(F), '#5d7a34'],
          [Y3.cub([0, -0.5, 0], [0.25, 5, 0], 0.5), '#7a684e'],
          [Y3.cub([0.25, 4.8, 0], [0.6, 9.4, 0], 0.4), '#84725a'],
        ]);
      })(),
      servi = shade(
        TR.merge([
          [blob(1.5, 0, 6.6, 0, 3.7), '#2f4a28'],
          [new T.CylinderGeometry(0.2, 0.3, 2, 5).translate(0, 0.6, 0), '#46362a'],
        ]),
        0.55,
        1.3,
      );
    this.tr = [a, pine, palm, servi].map((g, k) => {
      if (!APT.some((A) => A.ag[k])) {
        g.dispose();
        return null;
      }
      const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.4 }), max);
      m.setColorAt(0, new T.Color());
      m.frustumCulled = false;
      this.g.add(m);
      return m;
    });
  }
  const n = [0, 0, 0, 0],
    P0 = APT[0],
    P1 = APT[1];
  const nn = () => n[0] + n[1] + n[2] + n[3],
    Cc = new T.Color(),
    M = new T.Matrix4(),
    i0 = Math.floor((cx - R) / S),
    i1 = Math.floor((cx + R) / S),
    j0 = Math.floor((cz - R) / S),
    j1 = Math.floor((cz + R) / S),
    pf = (x, z) => {
      const t = this.mx(x, z),
        fo = nz(x / 1500 + 3, z / 1500),
        gr = nz(x / 170 + 7, z / 170),
        th = 0.85 - 0.6 * lerp(P0.c[13], P1.c[13], t);
      return lerp(P0.ay, P1.ay, t) * (fo > th ? 0.15 + 0.85 * sstep(0.4, 0.62, gr) : gr > 0.66 ? 0.5 : gr > 0.52 ? 0.16 : 0.07);
    };
  let sum = 0;
  for (let j = j0; j <= j1; j++)
    for (let i = i0; i <= i1; i++) if ((i * S - cx) ** 2 + (j * S - cz) ** 2 < R * R) sum += pf((i + 0.5) * S, (j + 0.5) * S);
  const keep = Math.min(1.6, (max * 0.96) / Math.max(1, sum));
  for (let j = j0; j <= j1 && nn() < max; j++)
    for (let i = i0; i <= i1 && nn() < max; i++) {
      const a = nzT[((j & 255) << 8) | (i & 255)],
        b = nzT[(((j + 91) & 255) << 8) | ((i + 37) & 255)];
      const x = (i + a) * S,
        z = (j + b) * S;
      if ((x - cx) ** 2 + (z - cz) ** 2 > R * R) continue;
      if (nzT[(((j + 13) & 255) << 8) | ((i + 71) & 255)] > pf(x, z) * keep) continue;
      const y = this.h(x, z);
      if (y < 3.2 || this.rF(x, z) < 32) continue;
      const mt = this.mx(x, z),
        K = nzT[(((j + 57) & 255) << 8) | ((i + 5) & 255)] < mt ? P1 : P0;
      if (y - lerp(P0.y, P1.y, mt) > Math.min(820, Math.abs(K.c[14]) + 130) || this.dolu(x, z, 14) || this.R.gol.some((g) => golIc(g, x, z) > -12))
        continue;
      if (
        APT.some(
          (A) =>
            (x > A.x - 420 && x < A.x + A.L + 420 && z > A.z - 200 && z < A.z + 460) ||
            (Math.abs(z - A.z) < 260 && x > A.x - 3600 && x < A.x + A.L + 3600),
        )
      )
        continue;
      const s = 0.7 + b * 0.8,
        k = this.agac(K, x, z, y, b),
        c = Math.cos(a * 40) * s,
        d = Math.sin(a * 40) * s;
      M.set(c, 0, d, x, 0, s * (0.85 + a * 0.35), 0, y - 0.4, -d, 0, c, z, 0, 0, 0, 1);
      this.tr[k].setMatrixAt(n[k], M);
      this.tr[k].setColorAt(n[k]++, Cc.setRGB(0.8 + a * 0.45, 0.85 + b * 0.3, 0.75 + a * 0.3));
    }
  this.tr.forEach((m, k) => {
    if (!m) return;
    m.count = n[k];
    m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
  });
};
FW.sea = function () {
  const T = GX.T,
    r = mulberry32(9),
    nm = GX.tex(
      256,
      256,
      (g, w, h) => {
        const H = new Float32Array(w * h),
          W = Array.from({ length: 26 }, () => [Math.round((r() - 0.5) * 22), Math.round((r() - 0.5) * 22), r() * TAU, r()]);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            let s = 0;
            for (const [a, b, p, k] of W) s += Math.sin(((a * x + b * y) / w) * TAU + p) * k;
            H[y * w + x] = s;
          }
        const d = g.createImageData(w, h);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const o = (y * w + x) * 4,
              a = H[y * w + ((x + 1) % w)] - H[y * w + ((x + w - 1) % w)],
              b = H[((y + 1) % h) * w + x] - H[((y + h - 1) % h) * w + x];
            d.data[o] = 128 - a * 26;
            d.data[o + 1] = 128 - b * 26;
            d.data[o + 2] = 255;
            d.data[o + 3] = 255;
          }
        g.putImageData(d, 0, 0);
      },
      true,
      true,
    );
  const V = () => ({ value: new T.Color() });
  const G = new T.PlaneGeometry(110000, 110000, 24, 24).rotateX(-Math.PI / 2),
    R = this.R,
    kd = this.kiyiDoku();
  this.seaM = new T.ShaderMaterial({
    uniforms: Object.assign(
      {
        nm: { value: nm },
        kd: { value: kd.t },
        kr: { value: new T.Vector3(...kd.r) },
        bt: { value: new T.Vector3(R.dx * R.i, R.dz * R.i, 1300 * R.dx * R.i) },
        deep: V(),
        shal: V(),
        dee2: V(),
        sha2: V(),
        top: V(),
        mid: V(),
        hor: V(),
        sc: V(),
      },
      this.U,
    ),
    vertexShader: 'varying vec3 w; void main(){ w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.0); }',
    fragmentShader:
      this.aer +
      `uniform sampler2D nm,kd; uniform vec3 kr,bt,deep,shal,dee2,sha2,top,mid,hor,sc; varying vec3 w; vec2 N_(vec2 p){ return texture2D(nm,p).rg*2.0-1.0; }
      void main(){ vec3 v=cameraPosition-w; float d=length(v); v/=d; vec2 p=w.xz; float t=aT; vec2 kq=texture2D(kd,(p-kr.xy)/kr.z).rg*255.0-128.0; float s=abs(kq.x)<110.0?kq.x:kq.y*16.0; float bk=smoothstep(0.2,0.8,dot(p,bt.xy)-bt.z);
      vec2 n=(N_(p/19.0+vec2(t*0.05,t*0.03))+N_(p/31.0-vec2(t*0.03,t*0.045)))*0.55*exp(-d/260.0)+(N_(p/97.0+vec2(t*0.018,-t*0.012))+N_(p/173.0+vec2(-t*0.008,t*0.011)))*0.5*exp(-d/1700.0)+(N_(p.yx/690.0+t*0.0022)+N_(p/1310.0-t*0.0016))*0.2*(0.25+0.75*texture2D(nm,p/7300.0).g)*exp(-d/7000.0);
      vec3 N=normalize(vec3(n.x*0.42,1.0,n.y*0.42)); float c=max(dot(N,v),0.0), fr=0.02+0.98*pow(1.0-c,5.0)*mix(0.95,0.62,smoothstep(300.0,6000.0,d)); vec3 R=reflect(-v,N); R.y=abs(R.y); vec3 sk=mix(hor,mid,smoothstep(0.0,0.24,R.y)); sk=mix(sk,top,smoothstep(0.15,0.75,R.y));
      float gu=texture2D(nm,p/5200.0+t*0.0006).r; vec3 b=mix(mix(shal,sha2,bk),mix(deep,dee2,bk),smoothstep(-20.0,420.0,s+gu*120.0))*(0.75+gu*0.4); b=mix(b,vec3(0.62,0.58,0.44)*sc*0.7,smoothstep(26.0,-14.0,s)*0.7);
      vec3 o=mix(b,sk*0.92,fr); float g=max(dot(R,aD),0.0), sp=pow(g,mix(700.0,70.0,smoothstep(100.0,9000.0,d)))*mix(9.0,1.1,smoothstep(100.0,9000.0,d)); o+=sc*(sp+pow(g,14.0)*0.1);
      float br=texture2D(nm,p/53.0+vec2(0.0,-t*0.02)).g, wv=sin(s*0.16+t*0.9+br*5.0+texture2D(nm,p/260.0).r*6.0); o=mix(o,vec3(0.85)*(0.25+sc*0.7),smoothstep(0.55,0.95,wv+br*0.35)*smoothstep(75.0,5.0,s)*0.7*exp(-d/650.0)+smoothstep(9.0,0.0,s+br*8.0)*(0.12+0.5*exp(-d/1500.0)));
      float wc=smoothstep(0.80,0.9,texture2D(nm,p/71.0+t*0.004).r*0.6+texture2D(nm,p/530.0).g*0.55); o=mix(o,vec3(0.8)*sc,wc*0.5*exp(-d/2500.0));
      gl_FragColor=vec4(aer(o,w,cameraPosition),1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
  const m = new T.Mesh(G, this.seaM);
  m.frustumCulled = false;
  m.renderOrder = 97;
  this.g.add(m);
  for (const f of R.gol) {
    const l = new T.Mesh(
      new T.CircleGeometry(1, 72)
        .rotateX(-Math.PI / 2)
        .scale(f[2] * 1.07, 1, f[3] * 1.07)
        .translate(f[0], f[4], f[1]),
      this.seaM,
    );
    l.frustumCulled = false;
    this.g.add(l);
  }
};
// ---------- havaalanı
FW.lit = [];
FW.airport = function (A, ort) {
  const T = GX.T,
    G = new T.Group();
  G.position.set(A.x, A.y, A.z);
  this.g.add(G);
  A.g = G;
  const r = mulberry32(4),
    L = A.L;
  // iki havaalanı aynı asfalt ve beton dokusunu paylaşır
  const yn = GX.q !== 'low',
    as = (ort.as =
      ort.as ||
      (yn && DG.asfalt()) ||
      GX.tex(
        256,
        256,
        (g, w, h) => {
          g.fillStyle = '#4c4e50';
          g.fillRect(0, 0, w, h);
          TR.speck(g, w, h, 9000, r, 0.22);
          g.fillStyle = 'rgba(0,0,0,.18)';
          g.fillRect(0, 0, w, 2);
          g.fillRect(0, 0, 2, h);
        },
        true,
      )),
    cc = (ort.cc =
      ort.cc ||
      (yn && DG.beton()) ||
      GX.tex(
        256,
        256,
        (g, w, h) => {
          g.fillStyle = '#8d8c87';
          g.fillRect(0, 0, w, h);
          TR.speck(g, w, h, 6000, r, 0.14);
          g.strokeStyle = 'rgba(0,0,0,.35)';
          g.lineWidth = 3;
          g.strokeRect(0, 0, w, h);
        },
        true,
      ));
  const pl = (x0, x1, z0, z1, y, tex, s, po) => {
    const g = new T.PlaneGeometry(x1 - x0, z1 - z0),
      u = g.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * (x1 - x0)) / s, (u.getY(i) * (z1 - z0)) / s);
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ map: tex, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -po, polygonOffsetUnits: -po * 30 }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    m.receiveShadow = true;
    m.renderOrder = po;
    if (yn) DG.kaplama(m.material, po === 3 ? 'pist' : po === 1 ? 'apr' : 'yol', L, this.dtT);
    G.add(m);
    return m;
  };
  pl(20, 980, 150, 330, 0.0, cc, yn ? 12 : 9, 1);
  pl(20, L - 20, 98, 122, 0.01, as, yn ? 9 : 14, 2);
  for (const x of [60, 900, 1750, L - 60]) pl(x - 13, x + 13, 0, 152, 0.01, as, yn ? 9 : 14, 2);
  pl(-60, L + 60, -30, 30, 0.02, as, yn ? 9 : 20, 3);
  // boyalar: tek örgü beyaz dörtgenler
  const W = [],
    Y = [],
    q = (a, x0, x1, z0, z1) => a.push([x0, x1, z0, z1]);
  for (const e of [0, 1]) {
    const f = (x) => (e ? L - x : x);
    for (let k = 0; k < 12; k++) {
      const z = (k < 6 ? -1 : 1) * (2.6 + (k % 6) * 3.3);
      q(W, f(6), f(42), z - 0.9, z + 0.9);
    }
    for (const s of [-1, 1]) {
      q(W, f(300), f(350), s * 9 - 3.5, s * 9 + 3.5);
      for (const [x, n] of [
        [150, 3],
        [450, 2],
        [600, 1],
      ])
        for (let k = 0; k < n; k++) q(W, f(x), f(x + 22), s * (8 + k * 3.2) - 1, s * (8 + k * 3.2) + 1);
    }
  }
  for (let x = 110; x < L - 110; x += 50) q(W, x, x + 30, -0.45, 0.45);
  for (const s of [-1, 1]) q(W, 0, L, s * 22 - 0.45, s * 22 + 0.45);
  q(Y, 30, L - 30, 109.8, 110.2);
  for (const x of [60, 900, 1750, L - 60]) q(Y, x - 0.2, x + 0.2, 16, 175);
  for (let x = 140; x < 900; x += 70) q(Y, x - 0.2, x + 0.2, 110, 240);
  for (const [a, c, y] of [
    [W, '#eceae4', 0.035],
    [Y, '#e2b21c', 0.03],
  ]) {
    const P = [],
      I = [];
    a.forEach(([x0, x1, z0, z1], i) => {
      if (x0 > x1) [x0, x1] = [x1, x0];
      P.push(x0, y, z0, x0, y, z1, x1, y, z1, x1, y, z0);
      I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    const m = new T.Mesh(
      g,
      new T.MeshStandardMaterial({ color: c, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -200 }),
    );
    m.renderOrder = 4;
    m.receiveShadow = true;
    G.add(m);
  }
  for (const [t, x, ry] of [
    ['09', 72, -Math.PI / 2],
    ['27', L - 72, Math.PI / 2],
  ]) {
    const m = new T.Mesh(
      new T.PlaneGeometry(16, 22),
      new T.MeshStandardMaterial({
        map: GX.tex(128, 176, (g) => {
          g.fillStyle = '#eceae4';
          g.font = '700 150px Arial,sans-serif';
          g.textAlign = 'center';
          g.fillText(t, 64, 142, 122);
        }),
        transparent: true,
        roughness: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: -6,
        polygonOffsetUnits: -220,
      }),
    );
    m.geometry.rotateX(-Math.PI / 2);
    m.rotation.y = ry;
    m.position.set(x, 0.04, 0);
    m.renderOrder = 5;
    G.add(m);
  }
  // ışıklar
  const pt = (L_, c, s, day) => {
    const g = new T.SphereGeometry(s, 6, 4),
      m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(day ? 1 : 1.6), fog: false }), L_.length),
      M = new T.Matrix4();
    L_.forEach((p, i) => {
      M.makeTranslation(p[0], p[1], p[2]);
      m.setMatrixAt(i, M);
    });
    m.userData.day = day;
    G.add(m);
    this.lit.push(m);
    return m;
  };
  const e1 = [],
    e2 = [],
    e3 = [],
    ap = [];
  for (let x = 0; x <= L; x += 60) e1.push([x, 0.35, -24], [x, 0.35, 24]);
  for (let z = -21; z <= 21; z += 3) {
    e2.push([-2, 0.3, z], [L + 2, 0.3, z]);
  }
  for (let x = 60; x < L; x += 40) e3.push([x, 0.25, 98], [x, 0.25, 122]);
  for (let k = 1; k <= 14; k++)
    for (const s of [-1, 1]) for (let j = -2; j <= 2; j++) ap.push([s < 0 ? -k * 45 : L + k * 45, 1.2, j * (k === 6 ? 5 : 1.4)]);
  pt(e1, '#fff2cc', 0.42);
  pt(e2, '#38ff7a', 0.45);
  pt(e3, '#3a6aff', 0.32);
  pt(ap, '#fff0d8', 0.5);
  A.papi = [0, 1, 2, 3].map((k) => {
    const m = new T.Mesh(new T.SphereGeometry(0.75, 8, 6), new T.MeshBasicMaterial({ color: '#fff', fog: false }));
    m.position.set(320, 0.9, -36 - k * 7);
    G.add(m);
    return m;
  });
  // binalar: terminalin boyu havaalanının büyüklüğüne göre; hepsi malzemesine göre tek örgüde birleşir
  const H = new T.Group(),
    put = (n, x, z, ry, s) => {
      const o = GX.model(n);
      o.position.set(x, 0, z);
      o.rotation.y = ry;
      o.scale.setScalar(s || 1);
      H.add(o);
      if (/term|hangar|tower/.test(n)) kt.push(o);
      return o;
    },
    kt = [],
    N = Math.PI / 2,
    nT = [3, 3, 5, 8, 11][A.sz || 2];
  for (let k = 0; k < nT; k++) put('ap_term', 260 + k * 24, 352, N);
  if (A.sz > 1) for (let k = 0; k < Math.floor((nT * 24) / 62); k++) put('ap_bridge', 300 + k * 62, 334, N);
  if (A.Y.kule !== 'cay') put('ap_tower', 560, 372, N, A.sz > 2 ? 1.25 : 1);
  const nH = [1, 1, 2, 3, 3][A.sz || 2];
  for (let k = 0; k < nH; k++) put('ap_hangar', 700 + k * 52, 372, N);
  if (A.sz > 3) for (let k = 0; k < 5; k++) put('ap_term', 1010 + k * 24, 372, N);
  put('ap_truck', 222, 322, 2.2);
  put('ap_truck', 96, 318, 0.4);
  if (A.sz > 1) put('ap_truck', 640, 300, 1.2);
  // çarpma kutuları
  for (const o of kt) {
    o.updateMatrixWorld(true);
    const b = new T.Box3().setFromObject(o);
    CRP.kutu(A.x + (b.min.x + b.max.x) / 2, A.y, A.z + (b.min.z + b.max.z) / 2, b.max.x - b.min.x, b.max.y, b.max.z - b.min.z);
  }
  const M1 = FM.merge(H);
  M1.traverse((m) => {
    if (m.isMesh) m.receiveShadow = true;
  });
  G.add(M1);
  if (A.Y.kule === 'cay') {
    const m = new T.Mesh(TR.merge(cayKule()), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }));
    m.position.set(562, 0, 366);
    G.add(m);
  }
  if (yn) {
    DG.cephe(G, 260, nT);
    if (A.sz > 3) DG.cephe(G, 1010, 5);
  }
  this.tabela(A, G, nT);
  // rüzgâr hortumu
  const wp = new T.Mesh(new T.CylinderGeometry(0.08, 0.1, 7, 6), new T.MeshStandardMaterial({ color: '#ddd' }));
  wp.position.set(260, 3.5, -52);
  G.add(wp);
  const ws = (A.sock = new T.Mesh(
    new T.CylinderGeometry(0.28, 0.6, 4.2, 10, 1, true).translate(0, -2.1, 0).rotateZ(-Math.PI / 2 - 0.25),
    new T.MeshStandardMaterial({ color: '#f0641e', side: T.DoubleSide }),
  ));
  ws.position.set(260, 6.9, -52);
  G.add(ws);
};
// terminalin çatısında şehrin adı: aprondan ve havadan okunur
FW.tabela = function (A, G, nT) {
  const T = GX.T,
    ad = A.city.toLocaleUpperCase('tr'),
    W = clamp(ad.length * 9 + 12, 56, Math.max(70, nT * 24 - 8)),
    m = new T.Mesh(
      new T.PlaneGeometry(W, 12.6),
      new T.MeshBasicMaterial({
        map: GX.tex(1024, 128, (g) => {
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.font = '900 118px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';
          const w = Math.min(980, g.measureText(ad).width * ((1024 / 128) * (12.6 / W)));
          g.save();
          g.translate(512, 70);
          g.scale(w / g.measureText(ad).width, 1);
          g.lineJoin = 'round';
          g.lineWidth = 12;
          g.strokeStyle = 'rgba(14,18,24,.9)';
          g.strokeText(ad, 0, 0);
          g.fillStyle = '#fff8e6';
          g.fillText(ad, 0, 0);
          g.restore();
        }),
        transparent: true,
        alphaTest: 0.3,
        side: T.DoubleSide,
        fog: false,
      }),
    ),
    x = 260 + ((nT - 1) * 24) / 2;
  this.adM = m.material;
  m.position.set(x, 20.4, 339);
  m.rotation.y = Math.PI;
  G.add(m);
  const P = [];
  for (let k = 0; k < 5; k++) P.push([Y3.kut(0.35, 6, 0.35, x - W * 0.44 + (k * W * 0.88) / 4, 12, 339.6), '#8d9499']);
  const d = new T.Mesh(TR.merge(P), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }));
  G.add(d);
};
FW.town = function () {
  const T = GX.T,
    r = mulberry32(31);
  this.winM = new T.MeshStandardMaterial({
    color: '#d8d2c6',
    roughness: 0.8,
    map: GX.tex(64, 128, (g) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, 64, 128);
      g.fillStyle = '#46525c';
      for (let y = 6; y < 128; y += 16) for (let x = 5; x < 64; x += 15) g.fillRect(x, y, 9, 9);
    }),
    emissive: '#ffd08a',
    emissiveIntensity: 0,
    emissiveMap: GX.tex(64, 128, (g) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, 64, 128);
      for (let y = 6; y < 128; y += 16)
        for (let x = 5; x < 64; x += 15)
          if (r() < 0.45) {
            g.fillStyle = r() < 0.7 ? '#ffd28a' : '#dfe8ff';
            g.fillRect(x, y, 9, 9);
          }
    }),
  });
  const w = GX.world;
  GX.world = this.g;
  const em = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true });
  APT.forEach((A, i) => {
    if (!this.eH[i].length) return;
    const P = [[new T.BoxGeometry(11, 9.5, 8.8).translate(0, 2, 0), '#ffffff']];
    if (A.ca)
      P.push([
        new T.CylinderGeometry(0.01, 8.4, 4, 4, 1)
          .rotateY(Math.PI / 4)
          .scale(1, 1, 0.8)
          .translate(0, 8.4, 0),
        A.ca,
      ]);
    else
      P.push(
        [new T.BoxGeometry(11.5, 0.9, 9.3).translate(0, 6.9, 0), '#d9cdb4'],
        [new T.BoxGeometry(4.4, 2.6, 4).translate(2.4, 8.4, 1.4), '#f2ece0'],
      );
    // pencere, kapı, kepenk, saçak, baca
    const cam = (x, y, z, w, h, a, c) => P.push([new T.PlaneGeometry(w, h).rotateY(a).translate(x, y, z), c]),
      oy = (x, y, z, w, h, d, c) => P.push([new T.BoxGeometry(w, h, d).translate(x, y, z), c]);
    for (const [z, a] of [
      [4.43, 0],
      [-4.43, Math.PI],
    ])
      for (const x of [-3.7, 0, 3.7])
        for (const y of [2.9, 5.35]) {
          if (y < 3 && !x && !a) continue;
          cam(x, y, z, 1.75, 1.6, a, '#fbfaf6');
          cam(x, y, z * 1.004, 1.35, 1.25, a, '#33434f');
        }
    for (const [x, a] of [
      [5.53, Math.PI / 2],
      [-5.53, -Math.PI / 2],
    ])
      for (const z of [-2.2, 2.2])
        for (const y of [2.9, 5.35]) {
          cam(x, y, z, 1.65, 1.6, a, '#fbfaf6');
          cam(x * 1.003, y, z, 1.25, 1.25, a, '#33434f');
        }
    cam(0, 2.55, 4.44, 1.5, 2.3, 0, '#5b3b26');
    oy(0, 3.95, 5, 2.6, 0.18, 1.3, A.ca || '#b9ab92');
    oy(0, 1.35, 5.1, 2.6, 0.5, 1.5, '#a39c90');
    oy(0, 0.9, 0, 11.3, 1.4, 9.1, '#9b9284');
    if (A.ca) {
      oy(0, 6.55, 0, 12.3, 0.22, 10, '#e9e3d6');
      oy(2.9, 9, 1.2, 0.95, 2.6, 0.95, '#a98d76');
      oy(2.9, 10.4, 1.2, 1.2, 0.25, 1.2, '#7c6b5e');
    }
    TR.inst(TR.merge(P), em, this.eH[i], false);
  });
  const bg = new T.BoxGeometry(17, 26, 14).translate(0, 13, 0);
  for (let i = 8; i < 16; i++) bg.attributes.uv.setXY(i, 0.03, 0.01);
  TR.inst(bg, this.winM, this.eB, false);
  for (const o of this.eB) CRP.kutu(o.x, o.y, o.z, 17 * o.sx, 26 * o.sy, 14 * o.sx, o.ry);
  for (const L of this.eH) for (const o of L) CRP.kutu(o.x, o.y - 2, o.z, 11 * o.s, 11 * o.s, 8.8 * o.s, o.ry);
  GX.world = w;
  const H = this.eH[0].concat(this.eH[1]);
  if (!H.length) return;
  const lt = new T.InstancedMesh(
      new T.SphereGeometry(1.5, 5, 4),
      new T.MeshBasicMaterial({ color: new T.Color('#ffbe6a').multiplyScalar(1.3), fog: false }),
      H.length,
    ),
    M = new T.Matrix4();
  H.forEach((h, i) => {
    M.makeTranslation(h.x + 8, h.y + 6, h.z + 8);
    lt.setMatrixAt(i, M);
  });
  lt.frustumCulled = false;
  this.g.add(lt);
  this.lit.push(lt);
};
// ---------- bulutlar: Blender klasöründeki hacim hesabından çıkan kümülüsler; ışık altı yönden ayrı kayıtlı, güneşe göre karışır
FW.clouds = function () {
  const T = GX.T,
    r = mulberry32(14),
    nC = GX.hi ? 74 : GX.q === 'medium' ? 54 : 30,
    L = (this.clL = []),
    tb = Math.max(0, Math.max(APT[0].y, APT[1].y) - 120); // yaylada bulut tabanı da yükselir
  let ku = null;
  this.cl = [];
  this.D = 26000;
  const tx = (n) => {
    const t = new T.TextureLoader().load('models/' + n + '.webp');
    t.generateMipmaps = true;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.anisotropy = 4;
    return t;
  };
  for (let c = 0; c < nC; c++) {
    // kümeler: üçü bir arada, araları açık; taban ve boy her kümede başka
    const kb = c % 3 && ku,
      gx = kb ? ku[0] + (r() - 0.5) * 4200 : r() * this.D,
      gz = kb ? ku[1] + (r() - 0.5) * 3000 : r() * this.D,
      y = (kb ? ku[2] : 1000 + tb + r() * 420) + r() * 90,
      s = kb ? 0.28 + r() * 0.6 : 0.6 + r() * r() * 1.9;
    if (!kb) ku = [gx, gz, y];
    this.cl.push([gx, y + 160 * s, gz, 460 * s]);
    const k = Math.min(GX.hi ? 9 : 6, s > 1.4 ? 9 : s > 0.9 ? 6 : s > 0.6 ? 4 : 2),
      en = r() * TAU;
    for (let j = 0; j < k; j++) {
      const q = j ? 0.45 + r() * 0.5 : 1,
        a = r() < 0.7 ? en + (j % 2) * Math.PI + (r() - 0.5) * 0.7 : r() * TAU,
        d = j ? (0.3 + r() * 0.95) * 700 * s : 0,
        w = 860 * s * q;
      L.push({ x: gx + Math.cos(a) * d, y: y + w * 0.6, z: gz + Math.sin(a) * d, w, v: Math.floor(r() * 8), f: r() < 0.5 ? 1 : -1, d: 0, c });
    }
  }
  const n = L.length,
    G = new T.InstancedBufferGeometry(),
    b = new T.PlaneGeometry(2, 2);
  G.index = b.index;
  G.setAttribute('position', b.attributes.position);
  G.setAttribute('a', (this.cA = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)));
  G.setAttribute('b', (this.cB = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2)));
  G.instanceCount = n;
  this.clM = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: Object.assign(
      {
        m1: { value: tx('bulut-a') },
        m2: { value: tx('bulut-b') },
        D: { value: this.D },
        a: { value: new T.Color() },
        b: { value: new T.Color() },
        dim: { value: 1 },
      },
      this.U,
    ),
    vertexShader:
      'attribute vec4 a; attribute vec2 b; uniform vec3 aD; uniform float D; varying vec2 u; varying vec3 l; varying vec3 w; varying float k; varying float f; void main(){ vec3 e=a.xyz-cameraPosition; float z=length(e); vec3 n=e/z, r=normalize(cross(n,vec3(0.0,1.0,0.0))+vec3(0.00001)), t=cross(r,n); w=a.xyz+(r*position.x+t*position.y)*a.w; f=b.y; vec2 q=vec2(position.x*b.y,position.y)*0.5+0.5; q=q*0.984+0.008; u=vec2((mod(b.x,4.0)+q.x)/4.0,1.0-(floor(b.x/4.0)+1.0-q.y)/2.0); l=vec3(dot(aD,r)*b.y,dot(aD,t),dot(aD,n)); k=smoothstep(a.w*0.25,a.w*1.1,z)*(1.0-smoothstep(D*0.38,D*0.5,length(e.xz))); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }',
    fragmentShader:
      this.aer +
      `uniform sampler2D m1,m2; uniform vec3 a,b; uniform float dim; varying vec2 u; varying vec3 l; varying vec3 w; varying float k; void main(){ vec3 p=texture2D(m1,u).rgb,q=texture2D(m2,u).rgb; float al=smoothstep(0.06,0.94,p.b)*k; if(al<0.004) discard; vec3 g=max(l,0.0),h=max(-l,0.0); float s=p.r*g.x+q.r*h.x+p.g*g.y+q.g*h.y+q.b*g.z*0.9+h.z*(0.55+0.45*p.g); s/=(g.x+h.x+g.y+h.y+g.z+h.z)*0.72; vec3 v=normalize(w-cameraPosition); float am=0.55+0.5*p.g; vec3 c=b*am*0.98+a*aS*pow(s,0.8)*1.14; c+=aS*pow(max(dot(v,aD),0.0),10.0)*q.b*(1.0-p.b*0.6)*0.8; gl_FragColor=vec4(aer(c*dim,w,cameraPosition),al);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
  this.clO = new T.Mesh(G, this.clM);
  this.clO.frustumCulled = false;
  this.clO.renderOrder = 6;
  this.g.add(this.clO);
  this.clT = { L: this.clL, cl: this.cl, n: nC };
  this.cn = 0;
};
FW.sortClouds = function (e) {
  const D = this.D,
    L = this.clL,
    A = this.cA.array,
    B = this.cB.array,
    w = (v, c) => c + ((((v - c + D * 0.5) % D) + D) % D) - D * 0.5;
  const by = this.W.by || 1;
  for (const o of L) {
    o.X = w(o.x, e.x);
    o.Z = w(o.z, e.z);
    o.d = (o.X - e.x) ** 2 + (o.y - e.y) ** 2 + (o.Z - e.z) ** 2;
  }
  L.sort((a, b) => b.d - a.d);
  L.forEach((o, i) => {
    A[i * 4] = o.X;
    A[i * 4 + 1] = o.y;
    A[i * 4 + 2] = o.Z;
    A[i * 4 + 3] = o.w * by;
    B[i * 2] = o.v;
    B[i * 2 + 1] = o.f;
  });
  this.cA.needsUpdate = this.cB.needsUpdate = true;
};
// havaya göre bulut sayısı ve genişliği
FW.bulut = function () {
  if (!this.clT) return;
  const n = Math.ceil(this.clT.n * this.W.bu),
    b = this.W.by || 1;
  this.clL = this.clT.L.filter((o) => o.c < n);
  this.cl = this.clT.cl.slice(0, n).map((c) => [c[0], c[1], c[2], c[3] * b]);
  this.clO.geometry.instanceCount = this.clL.length;
  this.cn = 0;
};
FW.inCloud = function (p) {
  let m = 0;
  const D = this.D;
  for (const [x, y, z, r] of this.cl) {
    let dx = x - p.x,
      dz = z - p.z;
    dx -= Math.round(dx / D) * D;
    dz -= Math.round(dz / D) * D;
    const d = Math.hypot(dx, (p.y - y - r * 0.2) * 2.2, dz * 1.3) / r;
    if (d < 1.25) m = Math.max(m, 1 - sstep(0.55, 1.25, d));
  }
  return m;
};
FW.frame = function (p, wind) {
  this.follow(p.x, p.z);
  this.uzak(p.x, p.z);
  this.U.aT.value = GX.time;
  if (--this.cn <= 0 || (this.cp && Math.hypot(this.cp.x - p.x, this.cp.z - p.z) > 300)) {
    this.cn = 12;
    this.sortClouds(GX.cam.position);
    this.cp = { x: p.x, z: p.z };
  }
  const f = (this.fc = lerp(this.fc || 0, this.inCloud(p), 0.08)),
    t = this.th;
  GX.scene.fog.near = lerp(t.fog[1], 5, f);
  GX.scene.fog.far = lerp(t.fog[2], 700, f);
  this.U.aR.value = lerp(t.fog[2] * 0.62, 260, Math.sqrt(f));
  this.tc || (this.tc = new GX.T.Color());
  GX.scene.fog.color.copy(this.ufuk(t));
  if (f > 0.01) GX.scene.fog.color.lerp(this.tc.set(t.cloud[0]).multiplyScalar(t.night ? 0.6 : 0.85), f * 0.8);
  this.U.aF.value.copy(GX.scene.fog.color);
  for (const A of APT) {
    const dx = A.x + 320 - p.x,
      ang = Math.atan2(p.y - A.y, Math.max(1, Math.hypot(dx, p.z - A.z))) / RAD;
    A.papi.forEach((m, k) => {
      m.material.color.set(ang > 3.5 - k * 0.33 ? '#ffffff' : '#ff2414').multiplyScalar(1.5);
      const s = clamp(Math.hypot(dx, p.z - A.z) / 900, 1, 4);
      m.scale.setScalar(s);
    });
    A.sock.rotation.y = -Math.atan2(wind.z, wind.x);
  }
  this.lifeStep(p, wind);
  KT.kare();
};
