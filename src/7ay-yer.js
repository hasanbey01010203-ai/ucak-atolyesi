// =====================================================================
//  YER PLANI: iki havaalanının karakterinden arazi, kıyı, kasaba, yol ve engeller. Burada çizim yok, sadece hesap var.
//  Yerel ölçüler havaalanına göredir: x doğu (pist boyunca), z güney, metre.
// =====================================================================
// yer: toprak rengi, tar: tarla tonu, orm: orman rengi, kaya, kum; ff tarla payı, fo orman payı, tp tepe boyu, kar: kar çizgisi (tabandan yukarı m)
// ag: [geniş yapraklı, çam, palmiye, servi] payı, ay: ağaç sıklığı, ev: cephe renkleri, ca: çatı rengi ('' düz dam), dz: denizin derin ve sığ rengi
const BY = {
  yesil: {
    yer: [0.145, 0.225, 0.07],
    tar: [1, 1, 1],
    orm: [0.055, 0.105, 0.04],
    kaya: [0.18, 0.17, 0.155],
    kum: [0.52, 0.44, 0.3],
    ff: 1,
    fo: 0.5,
    tp: 60,
    kar: 970,
    ag: [6, 3, 0, 1],
    ay: 1,
    ev: ['#efe6d6', '#e8d3b4', '#f4efe6', '#dcc4a4', '#e6dcd0'],
    ca: '#a8482e',
    dz: ['#17506a', '#3f9a9a'],
  },
  kara: {
    yer: [0.085, 0.225, 0.05],
    tar: [0.62, 1.1, 0.6],
    orm: [0.03, 0.098, 0.033],
    kaya: [0.15, 0.16, 0.14],
    kum: [0.27, 0.26, 0.24],
    ff: 0.55,
    fo: 0.92,
    tp: 120,
    kar: 1050,
    ag: [6, 5, 0, 0],
    ay: 1.25,
    ev: ['#efe9dc', '#e9dcc4', '#d8c8a8', '#f3f0ea', '#e2c9a0'],
    ca: '#9c4630',
    dz: ['#123b4c', '#2f7a78'],
  },
  akdeniz: {
    yer: [0.25, 0.245, 0.11],
    tar: [1.15, 1.08, 0.85],
    orm: [0.075, 0.115, 0.045],
    kaya: [0.33, 0.3, 0.255],
    kum: [0.66, 0.58, 0.43],
    ff: 0.8,
    fo: 0.5,
    tp: 75,
    kar: 1050,
    ag: [3, 4, 1, 4],
    ay: 0.8,
    ev: ['#f6f3ec', '#fbf9f4', '#efe3cc', '#f7efe0', '#ead9bd'],
    ca: '#b4553a',
    dz: ['#0c5a86', '#35c2bd'],
  },
  bozkir: {
    yer: [0.34, 0.285, 0.145],
    tar: [1.45, 1.2, 0.8],
    orm: [0.12, 0.135, 0.06],
    kaya: [0.27, 0.225, 0.17],
    kum: [0.42, 0.36, 0.25],
    ff: 0.95,
    fo: 0.16,
    tp: 62,
    kar: 860,
    ag: [6, 3, 0, 1],
    ay: 0.3,
    ev: ['#e8dcc4', '#efe6d6', '#d9c6a2', '#e3d2b8', '#f0e8da'],
    ca: '#a5503a',
    dz: ['#17506a', '#3f9a9a'],
  },
  dogu: {
    yer: [0.27, 0.255, 0.125],
    tar: [1.25, 1.15, 0.75],
    orm: [0.1, 0.125, 0.055],
    kaya: [0.23, 0.205, 0.175],
    kum: [0.4, 0.37, 0.29],
    ff: 0.6,
    fo: 0.1,
    tp: 95,
    kar: 470,
    ag: [5, 3, 0, 0],
    ay: 0.22,
    ev: ['#e3d8c6', '#d8c8ac', '#ece4d6', '#cfbf9f', '#e6d6bc'],
    ca: '#8c4a3a',
    dz: ['#0f5a80', '#43b6b8'],
  },
  kar: {
    yer: [0.36, 0.34, 0.27],
    tar: [1.4, 1.3, 1.2],
    orm: [0.06, 0.085, 0.06],
    kaya: [0.2, 0.19, 0.18],
    kum: [0.5, 0.48, 0.44],
    ff: 0.4,
    fo: 0.34,
    tp: 80,
    kar: -150,
    ag: [1, 9, 0, 0],
    ay: 0.5,
    ev: ['#d9cdb8', '#c9b794', '#e4dac8', '#b99f7c', '#dccab0'],
    ca: '#7d4236',
    dz: ['#123b4c', '#2f7a78'],
  },
  kanyon: {
    yer: [0.47, 0.365, 0.235],
    tar: [1.6, 1.25, 0.85],
    orm: [0.17, 0.16, 0.075],
    kaya: [0.56, 0.43, 0.31],
    kum: [0.55, 0.45, 0.32],
    ff: 0.42,
    fo: 0.08,
    tp: 60,
    kar: 1200,
    kn: 1,
    ag: [5, 1, 0, 2],
    ay: 0.26,
    ev: ['#e6d2aa', '#dcc394', '#efe0c0', '#d3b887', '#ead8b6'],
    ca: '',
    dz: ['#17506a', '#3f9a9a'],
  },
  col: {
    yer: [0.57, 0.435, 0.265],
    tar: [1.8, 1.4, 0.95],
    orm: [0.2, 0.19, 0.08],
    kaya: [0.42, 0.33, 0.23],
    kum: [0.72, 0.61, 0.44],
    ff: 0,
    fo: 0.02,
    tp: 26,
    kar: 3000,
    dn: 1,
    ag: [1, 0, 9, 0],
    ay: 0.12,
    ev: ['#e9d9b8', '#f2e8d2', '#dcc79e', '#f7f1e2', '#e2cfa8'],
    ca: '',
    dz: ['#0f6886', '#46cfc4'],
  },
  tropik: {
    yer: [0.095, 0.215, 0.05],
    tar: [0.7, 1.15, 0.6],
    orm: [0.032, 0.098, 0.026],
    kaya: [0.16, 0.15, 0.13],
    kum: [0.8, 0.73, 0.57],
    ff: 0.3,
    fo: 0.85,
    tp: 70,
    kar: 3000,
    ag: [5, 0, 7, 0],
    ay: 1.1,
    ev: ['#fbf6ec', '#f3dcc0', '#f7efd8', '#e9c8b0', '#dfe8e4'],
    ca: '#a9553c',
    dz: ['#0a6f92', '#4fdccb'],
  },
  avrupa: {
    yer: [0.125, 0.24, 0.065],
    tar: [0.85, 1.08, 0.85],
    orm: [0.045, 0.1, 0.035],
    kaya: [0.18, 0.18, 0.17],
    kum: [0.45, 0.4, 0.3],
    ff: 1,
    fo: 0.52,
    tp: 34,
    kar: 1000,
    ag: [8, 2, 0, 0],
    ay: 1,
    ev: ['#e9e2d4', '#d8c9b2', '#f0ece2', '#cdbb9e', '#ddd3c4'],
    ca: '#7c5346',
    dz: ['#1b4a5e', '#4a8f8e'],
  },
  kuzey: {
    yer: [0.12, 0.185, 0.075],
    tar: [0.9, 1, 0.8],
    orm: [0.038, 0.072, 0.036],
    kaya: [0.17, 0.17, 0.165],
    kum: [0.42, 0.38, 0.3],
    ff: 0.55,
    fo: 0.88,
    tp: 26,
    kar: 1000,
    ag: [3, 8, 0, 0],
    ay: 1.2,
    ev: ['#ddd6c8', '#c9bda6', '#e8dfcc', '#b8c4bd', '#d6c8a8'],
    ca: '#5f6b63',
    dz: ['#1b4a5e', '#4a8f8e'],
  },
  lav: {
    yer: [0.125, 0.135, 0.075],
    tar: [1, 1, 1],
    orm: [0.1, 0.13, 0.05],
    kaya: [0.075, 0.07, 0.068],
    kum: [0.07, 0.068, 0.07],
    ff: 0,
    fo: 0.42,
    tp: 46,
    kar: 260,
    ag: [1, 1, 0, 0],
    ay: 0.015,
    ev: ['#f2f0ea', '#dfe6e8', '#e9d9c6', '#c9d6d8', '#f4efe2'],
    ca: '#9c2f28',
    dz: ['#143f55', '#3d8290'],
  },
  alp: {
    yer: [0.105, 0.25, 0.05],
    tar: [0.7, 1.2, 0.6],
    orm: [0.03, 0.075, 0.03],
    kaya: [0.25, 0.245, 0.24],
    kum: [0.36, 0.34, 0.3],
    ff: 0.6,
    fo: 0.8,
    tp: 60,
    kar: 640,
    ag: [2, 9, 0, 0],
    ay: 1.3,
    ev: ['#f3ece0', '#e6d6bc', '#cda77c', '#efe6d8', '#d9b98e'],
    ca: '#5e4334',
    dz: ['#1b5a6e', '#4a9f9e'],
  },
  himalaya: {
    yer: [0.2, 0.2, 0.095],
    tar: [1.1, 1.1, 0.7],
    orm: [0.045, 0.085, 0.036],
    kaya: [0.2, 0.19, 0.185],
    kum: [0.35, 0.33, 0.3],
    ff: 0.3,
    fo: 0.55,
    tp: 100,
    kar: 520,
    ag: [1, 9, 0, 0],
    ay: 0.8,
    ev: ['#e9e4d8', '#d8d0c0', '#c9beaa', '#f2eee4', '#ddd2bc'],
    ca: '#2f6f8c',
    dz: ['#1b5a6e', '#4a9f9e'],
  },
  kuru: {
    yer: [0.27, 0.25, 0.115],
    tar: [1.2, 1.12, 0.8],
    orm: [0.085, 0.115, 0.045],
    kaya: [0.28, 0.24, 0.195],
    kum: [0.74, 0.65, 0.48],
    ff: 0.35,
    fo: 0.42,
    tp: 80,
    kar: 1400,
    ag: [4, 2, 2, 1],
    ay: 0.65,
    ev: ['#f4eee2', '#ead9c0', '#dfe2de', '#f3e2c8', '#e6d3c0'],
    ca: '#a86248',
    dz: ['#12557a', '#46b4b4'],
  },
};
// s deniz yönü (+1 güney, −1 kuzey), c kıyının pist ortasına uzaklığı, w kıyının kıvrımı, u falez payı, dg dağ [boy, yön (±1, 2 iki yan, 3 her yan), başlangıç, bitiş]
// su: nehir ve boğaz [x0,z0,x1,z1,yarı en], ada: [x,z,r,boy], dag: tek dağ [x,z,yarıçap,boy,tür], gol: [x,z,rx,rz], kent: gökdelenler [x,z,r,adet,boy]
// sm: simgeler [ad,x,z,dönüş,ölçek], kp: köprü türü, tr: ağaç/ev biçimi ibadet yapısı, bal: balon sayısı
const YER = {
  LTFM: {
    b: 'yesil',
    s: -1,
    c: 2100,
    w: 1500,
    ko: 'cami',
    su: [
      [7700, -9500, 7500, -1400, 430],
      [7500, -1400, 6950, 1500, 380],
      [6950, 1500, 7500, 5600, 400],
      [-6500, 8300, 6200, 7900, 2300],
      [6900, 4000, 5000, 3300, 150],
    ],
    fr: [0, 1, 2],
    kent: [
      [5450, 1750, 520, 22, 235],
      [8900, 2300, 480, 14, 180],
    ],
    sm: [
      ['cami6', 5350, 4950, 0.3],
      ['cami4', 4700, 4850, 0.3],
      ['galata', 5900, 2750, 0],
      ['saray', 5950, 4550, 0],
    ],
    kp: 'asma',
    tw: [
      [4400, 4500, 620, 250],
      [9000, 3500, 560, 200],
    ],
  },
  LTFJ: {
    b: 'yesil',
    s: 1,
    c: 2100,
    dg: [0.35, -1],
    ko: 'cami',
    ada: [
      [1400, 4900, 520, 70],
      [2700, 5300, 420, 55],
      [3700, 4800, 300, 45],
      [4700, 5200, 240, 30],
    ],
    kent: [
      [5400, -2100, 480, 18, 190],
      [-2800, 1500, 340, 8, 120],
    ],
    sm: [['cami4', 4100, -2300, 0]],
  },
  LTAC: {
    b: 'bozkir',
    dg: [0.42, -1],
    ko: 'cami',
    kent: [[6500, 2300, 480, 16, 170]],
    sm: [
      ['kale', 4300, 2700, 0.2],
      ['atakule', 5400, 3500, 0],
      ['anit', 3300, 3900, 0],
      ['cami4', 5300, 1900, 0.4],
    ],
  },
  LTBJ: {
    b: 'akdeniz',
    s: 1,
    c: 2000,
    dg: [0.7, -1],
    ko: 'cami',
    ada: [[8800, 4300, 700, 120]],
    kent: [[5300, 1500, 420, 14, 190]],
    sm: [
      ['saat', 3900, 1, 0, 1, 'kiyi'],
      ['cami4', 4600, -2200, 0],
    ],
  },
  LTAI: {
    b: 'akdeniz',
    s: 1,
    c: 1700,
    w: 1300,
    u: 0.95,
    dg: [1.2, -1, 2800, 8800],
    ko: 'cami',
    tk: 1,
    sm: [
      ['selale', 2400, 1, 0, 1, 'kiyi'],
      ['yivli', 4200, -1800, 0.4],
      ['liman2', 5700, 1, 0, 1, 'kiyi'],
    ],
    kent: [[7600, 1150, 420, 14, 62]],
  },
  LTCG: {
    b: 'kara',
    s: -1,
    c: 640,
    w: 900,
    u: 0.5,
    dg: [1.15, 1, 1500, 7000],
    ko: 'cami',
    sm: [
      ['liman', 5200, -1, 0, 1, 'kiyi'],
      ['ayasofya', 3900, 2080, 0.2],
    ],
  },
  LTFO: {
    b: 'kara',
    s: -1,
    c: 420,
    w: 700,
    dg: [1.2, 1, 1400, 6200],
    ko: 'cami',
    kule: 'cay',
    cay: 1,
    sm: [['liman', 5600, -1, 0, 1, 'kiyi']],
  },
  LTCE: {
    b: 'dogu',
    dg: [1.25, 1, 2600, 8200],
    kar: 330,
    ko: 'cami',
    sm: [
      ['cifte', 4300, -1900, 0.2],
      ['kayak', 5200, 2700, 2.4],
    ],
  },
  LTCI: {
    b: 'dogu',
    dg: [0.75, -1],
    ko: 'cami',
    gol: [[2800, 4900, 6900, 3500]],
    ada: [],
    dag: [[1500, 13200, 5600, 1500, 0]],
    sm: [['kale', 6300, -1800, 0]],
  },
  LTCF: { b: 'kar', dg: [0.55, 2, 3000, 9500], ko: 'cami', sm: [['kale', 4400, -2300, 0.4]] },
  LTCT: {
    b: 'dogu',
    kar: 900,
    tp: 22,
    ko: 'cami',
    dag: [
      [4300, 9600, 7300, 1950, 0],
      [11000, 9900, 4200, 1150, 0],
    ],
    sm: [['cami4', 4500, -1900, 0]],
  },
  LTCC: {
    b: 'bozkir',
    tp: 40,
    ko: 'cami',
    su: [
      [5600, -9500, 5900, -2500, 130],
      [5900, -2500, 5300, 3500, 140],
      [5300, 3500, 7000, 9500, 130],
    ],
    kp: 'kemerli',
    sm: [
      ['sur', 3900, 2300, 0],
      ['cifte', 3900, 2300, 0, 0.7, 'ust'],
    ],
  },
  LTAJ: {
    b: 'bozkir',
    ko: 'cami',
    dg: [0.3, 2],
    sm: [
      ['kale', 4300, -2100, 0],
      ['cami4', 5200, -2700, 0.2],
    ],
  },
  LTDB: {
    b: 'yesil',
    tp: 10,
    s: 1,
    c: 4600,
    tar: [1.05, 1.15, 0.8],
    ko: 'cami',
    ag: [5, 1, 3, 2],
    su: [
      [6100, -9500, 5700, -1200, 190],
      [5700, -1200, 6300, 7000, 200],
    ],
    kp: 'kemerli',
    sm: [['cami6', 5000, -2100, 0]],
    kent: [[4300, 2300, 420, 10, 90]],
  },
  LTAU: {
    b: 'bozkir',
    ko: 'cami',
    dag: [[2600, 9800, 6900, 1950, 0]],
    sm: [
      ['kumbet', 4100, -1900, 0],
      ['cami4', 5000, -2300, 0],
    ],
  },
  LTAZ: { b: 'kanyon', ko: 'cami', bal: 34, peri: 1, sm: [['uchisar', 4100, 2200, 0.4]] },
  LTFE: {
    b: 'akdeniz',
    s: 1,
    c: 1500,
    w: 1700,
    dg: [0.42, -1],
    ko: 'cami',
    duz: 1,
    ada: [
      [900, 4600, 700, 110],
      [3300, 5400, 480, 70],
      [6300, 4300, 620, 95],
    ],
    ev: ['#ffffff', '#fbfaf6', '#f6f4ee', '#ffffff', '#f3f6f7'],
    sm: [
      ['kale2', 4300, 1, 0, 1, 'kiyi'],
      ['liman2', 5300, 1, 0, 1, 'kiyi'],
      ['degirmen', 5600, -1700, 0],
    ],
    yat: 1,
  },
  LTBS: {
    b: 'akdeniz',
    s: 1,
    c: 1300,
    w: 1900,
    fo: 0.9,
    dg: [0.95, 2, 2600, 7600],
    ko: 'cami',
    ada: [
      [1500, 3900, 560, 120],
      [3000, 4700, 420, 90],
      [4300, 3900, 300, 60],
      [5600, 4700, 700, 170],
    ],
    yat: 1,
    sm: [['liman2', 4700, 1, 0, 1, 'kiyi']],
  },
  LTAN: {
    b: 'bozkir',
    tp: 9,
    ko: 'cami',
    sm: [
      ['mevlana', 4300, 2100, 0],
      ['cami4', 5000, 2700, 0.2],
    ],
    kent: [[5600, 1800, 300, 5, 150]],
  },
  LTFH: { b: 'kara', tp: 22, fo: 0.6, s: -1, c: 1500, dg: [0.6, 1, 3500, 9500], ko: 'cami', sm: [['liman', 5400, -1, 0, 1, 'kiyi']] },
  EGLL: {
    b: 'avrupa',
    ko: 'kilise',
    su: [
      [1500, 3400, 4600, 2300, 110],
      [4600, 2300, 6300, 3300, 120],
      [6300, 3300, 9500, 2300, 150],
      [9500, 2300, 13500, 3600, 260],
      [-6500, 2500, 1500, 3400, 90],
    ],
    fr: [2, 3],
    kent: [[8300, 1500, 420, 13, 260]],
    sm: [
      ['bigben', 5000, 1950, 0.5],
      ['carkulu', 5600, 2430, 0.4],
      ['kulekopru', 7300, 2990, 1.27, 1, 'nehir'],
    ],
  },
  LFPG: {
    b: 'avrupa',
    ko: 'kilise',
    su: [
      [-1000, 5200, 3600, 3400, 90],
      [3600, 3400, 5600, 2100, 90],
      [5600, 2100, 8200, 3900, 90],
      [8200, 3900, 13000, 3300, 90],
    ],
    fr: [1, 2],
    sm: [
      ['eyfel', 4300, 2050, 0.6],
      ['zafer', 5000, 1500, 0.5],
      ['notre', 7000, 2350, 0],
    ],
    kent: [[2900, 2100, 330, 9, 190]],
    tw: [
      [4700, 1500, 520, 200],
      [7400, 2400, 560, 220],
    ],
    ca: '#6d7478',
  },
  EDDF: {
    b: 'avrupa',
    fo: 0.8,
    ko: 'kilise',
    dg: [0.3, -1],
    su: [
      [-6500, 2500, 5000, 2900, 100],
      [5000, 2900, 14000, 2200, 110],
    ],
    kent: [[5000, 1950, 460, 18, 270]],
    sm: [['notre', 6500, 3500, 0]],
  },
  LIRF: {
    b: 'akdeniz',
    s: 1,
    c: 2200,
    ko: 'kilise',
    dg: [0.4, -1],
    su: [[5600, -9000, 6300, 4500, 90]],
    kp: 'kemerli',
    sm: [
      ['kolezyum', 4500, -2100, 0.3],
      ['kubbe', 7400, -1900, 0],
    ],
    tw: [[4600, -2900, 560, 230]],
  },
  LEMD: {
    b: 'bozkir',
    ko: 'kilise',
    dg: [0.7, -1],
    sm: [
      ['zafer', 4300, 2300, 0],
      ['notre', 5700, 2900, 0],
    ],
    kent: [[5200, 1700, 260, 5, 250]],
  },
  LGAV: {
    b: 'akdeniz',
    s: 1,
    c: 2300,
    dg: [0.6, 2],
    ko: 'kilise',
    duz: 1,
    ada: [
      [6800, 5200, 800, 170],
      [900, 5600, 600, 90],
    ],
    sm: [['akropol', 4400, -2000, 0.2]],
    tw: [[5200, -2500, 600, 260]],
  },
  UBBB: {
    b: 'col',
    dn: 0.2,
    ff: 0.3,
    yer: [0.4, 0.33, 0.19],
    s: 1,
    c: 1500,
    ko: 'cami',
    sm: [
      ['alev', 4500, -1900, 0],
      ['kizkule', 5500, 900, 0],
      ['petrol', 1900, 3300, 0, 1, 'su'],
      ['petrol', 2900, 4100, 0.5, 1, 'su'],
      ['petrol', 4200, 3500, 1, 1, 'su'],
    ],
    kent: [[5900, -2100, 400, 12, 160]],
    dz: ['#1d4a5a', '#4a8d8c'],
  },
  OMDB: {
    b: 'col',
    s: -1,
    c: 1500,
    w: 900,
    ko: 'cami',
    kent: [
      [5300, 1700, 520, 26, 300],
      [6600, 1500, 480, 20, 260],
      [-2600, 1700, 420, 12, 170],
    ],
    sm: [
      ['burj', 5950, 2350, 0],
      ['yelken', 3300, -1, 0, 1, 'acik'],
      ['palmiye', 1200, -3300, 0, 1, 'su'],
    ],
    yat: 1,
  },
  OEJN: {
    b: 'col',
    s: 1,
    c: 1500,
    ko: 'cami',
    dg: [0.5, -1, 4000, 10000],
    kent: [[4700, -1900, 460, 16, 230]],
    sm: [
      ['fiskiye', 3300, 1, 0, 1, 'acik'],
      ['saatkule', 6100, -2300, 0],
      ['cami4', 3500, -1700, 0],
    ],
  },
  HECA: {
    b: 'col',
    ko: 'cami',
    su: [
      [5600, -9800, 6100, -1800, 230],
      [6100, -1800, 5400, 4000, 240],
      [5400, 4000, 6200, 9800, 230],
    ],
    nil: 1,
    fr: [0, 1],
    sm: [
      ['piramit', 3700, 2700, 0.1],
      ['cami4', 7300, -1800, 0],
    ],
    kent: [[7000, 1900, 380, 10, 130]],
  },
  UUEE: {
    b: 'kuzey',
    ko: 'kilise',
    su: [
      [-6500, 3800, 3800, 3300, 110],
      [3800, 3300, 5600, 2200, 110],
      [5600, 2200, 9000, 4200, 120],
    ],
    fr: [1, 2],
    sm: [
      ['renkli', 4400, 2050, 0],
      ['yedikule', 6800, 2100, 0],
    ],
    kent: [[7900, 1700, 380, 11, 290]],
  },
  KJFK: {
    b: 'avrupa',
    s: 1,
    c: 1500,
    w: 900,
    su: [
      [4300, -8800, 4350, 1400, 330],
      [6150, -5400, 6000, 1400, 230],
    ],
    ada: [[4700, 2650, 170, 3]],
    fr: [0, 1],
    kp: 'asma',
    kent: [
      [5170, -1550, 430, 30, 250],
      [5190, -2700, 430, 26, 330],
      [5200, -3900, 400, 16, 200],
    ],
    sm: [
      ['empire', 5190, -2150, 0],
      ['heykel', 4700, 2650, 2.4, 1, 'ada'],
    ],
    ko: 'kilise',
    ca: '#6a5a50',
  },
  KLAX: {
    b: 'kuru',
    s: 1,
    c: 1600,
    dg: [0.75, -1],
    ag: [2, 1, 6, 1],
    ko: 'kilise',
    kent: [[5200, -1800, 420, 18, 260]],
    sm: [
      ['carkulu', 3500, 1, 0, 0.55, 'acik'],
      ['liman2', 5600, 1, 0, 1, 'kiyi'],
    ],
  },
  KSFO: {
    b: 'kuru',
    s: 1,
    c: 1700,
    dg: [0.4, -1],
    fo: 0.6,
    ag: [3, 6, 0, 1],
    su: [
      [6900, -9200, 6700, -2500, 700],
      [6700, -2500, 6500, 2600, 430],
    ],
    fr: [0, 1],
    kp: 'asma2',
    kent: [[5200, -1750, 420, 18, 220]],
    sm: [['sivri', 5450, -1250, 0]],
    ko: 'kilise',
  },
  SBGL: {
    b: 'tropik',
    s: 1,
    c: 1500,
    dg: [0.62, 2, 2800, 8000],
    ada: [
      [3400, 3300, 330, 14],
      [900, 4600, 600, 150],
      [6300, 4600, 500, 110],
    ],
    ko: 'kilise',
    sm: [
      ['sekertepe', 3400, 3300, 0, 1, 'ada'],
      ['tepeheykel', 5300, -2500, 0],
      ['liman2', 5000, 1, 0, 1, 'kiyi'],
    ],
    kent: [[6700, 900, 420, 14, 110]],
    yat: 1,
  },
  RJTT: {
    b: 'avrupa',
    s: 1,
    c: 900,
    w: 800,
    dg: [0.4, -1, 3500, 9500],
    dag: [[-1200, -10500, 7600, 2050, 0]],
    ko: 'tapinak',
    kent: [
      [4900, -1700, 520, 26, 230],
      [6300, -2000, 460, 20, 200],
    ],
    sm: [
      ['tokyo', 5600, -2700, 0],
      ['tapinak5', 3700, -2300, 0],
    ],
    ca: '#4a5058',
  },
  VHHH: {
    b: 'tropik',
    s: 1,
    c: 760,
    w: 700,
    dg: [0.62, -1, 2100, 5800],
    ada: [
      [4300, 3300, 900, 260],
      [6900, 3500, 1100, 330],
      [1000, 4500, 800, 210],
      [-2600, 3700, 700, 180],
    ],
    kent: [
      [5300, -1700, 420, 26, 330],
      [6500, -1700, 380, 20, 260],
    ],
    ko: 'tapinak',
    sm: [['liman', 3400, 1, 0, 1, 'kiyi']],
  },
  WSSS: {
    b: 'tropik',
    tp: 14,
    s: 1,
    c: 950,
    w: 700,
    ada: [
      [1300, 4300, 600, 20],
      [6500, 4000, 700, 30],
    ],
    kent: [[5000, -1800, 440, 24, 240]],
    sm: [
      ['ucgemi', 4300, -1050, 0],
      ['carkulu', 3500, 1, 0, 1, 'acik'],
      ['liman', 5900, 1, 0, 1, 'kiyi'],
    ],
    ko: 'tapinak',
  },
  YSSY: {
    b: 'kuru',
    s: 1,
    c: 1100,
    w: 900,
    fo: 0.6,
    su: [
      [5600, -9000, 5500, -1500, 330],
      [5500, -1500, 5200, 1900, 300],
    ],
    fr: [0, 1],
    kp: 'kemer',
    kent: [[4300, -1700, 400, 16, 220]],
    sm: [['opera', 4700, 1, 0, 1, 'kiyi']],
    ko: 'kilise',
    yat: 1,
  },
  FACT: {
    b: 'kuru',
    s: 1,
    c: 1900,
    dag: [
      [300, -6900, 3600, 950, 1],
      [-3300, -5600, 1500, 520, 0],
    ],
    dg: [0.3, -1, 5000, 11000],
    ko: 'kilise',
    kent: [[4900, -1700, 340, 9, 130]],
    sm: [['liman', 4700, 1, 0, 1, 'kiyi']],
  },
  VNLK: {
    b: 'himalaya',
    dg: [1.45, 3, 1900, 6800],
    sm: [
      ['stupa', 3900, 1500, 0.4],
      ['stupa', 4700, -1500, 0, 0.6],
    ],
    ko: 'stupa',
    bal: 0,
  },
  TFFJ: {
    b: 'tropik',
    s: 1,
    c: 1000,
    w: 900,
    tp: 130,
    ko: 'kilise',
    ca: '#c2452f',
    su: [[-6500, -5400, 3400, -5400, 2700]],
    ada: [
      [5200, 3300, 420, 90],
      [900, 3900, 330, 70],
    ],
    yat: 1,
    sm: [['liman2', 3900, 1, 0, 1, 'kiyi']],
  },
  BIKF: {
    b: 'lav',
    s: 1,
    c: 1300,
    ko: 'kilise',
    dag: [[2200, -8200, 4700, 900, 0]],
    sm: [
      ['isklise', 4300, -1700, 0],
      ['gayzer', 5600, -1900, 0],
    ],
    bal: 0,
  },
  LOWI: {
    b: 'alp',
    dg: [1.25, 2, 1700, 6000],
    ko: 'kilise',
    su: [
      [-9000, 1500, 4000, 1650, 70],
      [4000, 1650, 14000, 1100, 70],
    ],
    kp: 'kemerli',
    sm: [['kayak', 4300, 2500, 2.4]],
    kar: 560,
  },
};
const KUTU = [-500, 500, -230, 470]; // pist çevresindeki düz alan
const kutu = (A, x, z) => {
  const a = x - A.x,
    b = z - A.z,
    p = Math.max(KUTU[0] - a, a - A.L - KUTU[1], 0),
    q = Math.max(KUTU[2] - b, b - KUTU[3], 0);
  return p || q ? Math.hypot(p, q) : 0;
};
const kapsul = (x, z, f) => {
  const dx = f[2] - f[0],
    dz = f[3] - f[1],
    u = clamp(((x - f[0]) * dx + (z - f[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  return Math.hypot(x - f[0] - dx * u, z - f[1] - dz * u);
};
const TOWNS = [];
// gerçek rakım oyunda bastırılır: sıralama korunur, hava yoğunluğu ve bulutlar bozulmaz
FW.rakim = (e) => (e < 120 ? Math.max(5, e) : 120 + (e - 120) * 0.2);
FW.plan = function (ea, eb) {
  const k = ea.ic + '>' + eb.ic + (GX.q === 'low' ? '-' : '+');
  if (this.rk === k) return false;
  this.rk = k;
  [ea, eb].forEach((e, i) => {
    const Y = YER[e.ic] || { b: 'yesil' },
      b = BY[Y.b],
      g = (n, d) => (Y[n] != null ? Y[n] : b[n] != null ? b[n] : d),
      A = APT[i];
    A.ic = e.ic;
    A.name = e.name;
    A.city = e.city;
    A.sz = e.sz;
    A.el = e.el;
    A.L = HR.pl(e);
    A.y = Math.round(this.rakim(e.el));
    A.x = A.z = 0;
    A.Y = Y;
    A.b = b;
    A.s = Y.s || 0;
    A.g = null;
    A.sd = (e.ic.charCodeAt(2) * 7 + e.ic.charCodeAt(3) * 3) % 50;
    // [taban, kıyı eğim boyu, falez, tepe, kumul, kanyon] ve renkler
    A.p = new Float64Array([A.y, 260 + A.y * 6, Y.u || 0, g('tp', 60), g('dn', 0), g('kn', 0)]);
    A.c = new Float64Array([...g('yer'), ...g('orm'), ...g('kaya'), ...g('kum'), g('ff', 1), g('fo', 0.5), g('kar', 970)]);
    A.tar = g('tar');
    A.ag = g('ag');
    A.ay = g('ay', 1);
    A.ev = g('ev');
    A.ca = g('ca', '');
    A.dz = g('dz');
  });
  const [A, B] = APT,
    zs = A.s ? -A.s : B.s || -1,
    km = HR.dist(ea, eb),
    u = clamp((km - 250) / 7000, 0, 1);
  B.x = Math.round(13800 + u * 2600 + (A.L - 2600) * 0.7);
  B.z = zs * Math.round(7000 + ((A.sd * 13 + B.sd * 7) % 10) * 70);
  // denizsiz yörelerin bütün parçaları rotanın öbür yanına aynalanır
  A.m = A.s ? 1 : -zs;
  B.m = B.s ? 1 : zs;
  for (const K of APT) K.dg = K.Y.dg ? [K.Y.dg[0], K.Y.dg[1] < 2 ? K.Y.dg[1] * K.m : K.Y.dg[1], K.Y.dg[2], K.Y.dg[3]] : null;
  const dx = B.x,
    dz = B.z,
    loc = (i, n) => (APT[i].Y[n] || []).map((f) => ({ i, f: f.map((v, k) => (k === 1 || (k === 3 && n === 'su') ? v * APT[i].m : v)) })),
    both = (n) => loc(0, n).concat(loc(1, n));
  this.R = {
    dx,
    dz,
    i: 1 / (dx * dx + dz * dz),
    zs,
    // vadi: rotanın altında dağlar alçalır
    va: [A.L + 1500, 0, B.x - 5500, B.z],
    su: both('su').map(({ i, f }) => [f[0] + APT[i].x, f[1] + APT[i].z, f[2] + APT[i].x, f[3] + APT[i].z, f[4]]),
    ada: both('ada').map(({ i, f }) => [f[0] + APT[i].x, f[1] + APT[i].z, f[2], f[3]]),
    dag: both('dag').map(({ i, f }) => [f[0] + APT[i].x, f[1] + APT[i].z, f[2], f[3], f[4] || 0]),
    gol: both('gol').map(({ i, f }) => [f[0] + APT[i].x, f[1] + APT[i].z, f[2], f[3], APT[i].y - 7]),
    duz: [],
  };
  DU.plan(ea, eb);
  for (const n of ['su', 'ada', 'dag', 'gol']) this.R[n] = this.R[n].filter((f) => !this.sorun(n, f));
  this.ob = [];
  this.rd = this.anP = null;
  TOWNS.length = 0;
  this.kentYeri();
  this.simge();
  this.kentler();
  TN.plan();
  this.kasaba();
  this.roads();
  this.yolUzak();
  this.evler();
  this.canli();
  return true;
};
// bir havaalanının parçası öbürünün pistine ya da son yaklaşmasına denk gelirse kullanılmaz
FW.sorun = function (n, f) {
  if (n === 'su') return false; // pistin altı her zaman kara kalır
  const r = n === 'gol' ? Math.max(f[2], f[3]) : f[2];
  return APT.some((A) => {
    const e = kutu(A, f[0], f[1]);
    if (n === 'gol') return Math.hypot((clamp(f[0], A.x - 500, A.x + A.L + 500) - f[0]) / f[2], (A.z - f[1]) / f[3]) < 1.08;
    if (n === 'dag') return e < r * 0.55 + 700 || (Math.abs(f[1] - A.z) < r * 0.6 + 900 && f[0] > A.x - 9000 - r * 0.5 && f[0] < A.x + A.L + 6000);
    return e < r + 420;
  });
};
// kalkış (0) ile varış (1) yöresi arasındaki geçiş
FW.mx = function (x, z) {
  const R = this.R;
  let k = ((x - 1300) * R.dx + z * R.dz) * R.i;
  if (k <= 0.14) return 0;
  if (k >= 0.86) return 1;
  k += (nz(x / 3100 + 9, z / 3100) - 0.5) * 0.12;
  return sstep(0.2, 0.8, k);
};
// kıyıya uzaklık: + kara, − deniz (m). ih: adanın boyu
FW.ih = 0;
const kiyi1 = (A, x, z) => {
  if (!A.s) return 9000;
  const w = A.Y.w || 1700;
  return A.Y.c + (nz((x - A.x) / 2600 + A.sd, 3.3) - 0.5) * w + (nz((x - A.x) / 720 + A.sd, (z - A.z) / 720 + 40) - 0.5) * w * 0.3 - A.s * (z - A.z);
};
FW.shore = function (x, z, t, e) {
  const R = this.R,
    A = APT[0],
    B = APT[1];
  if (t == null) t = this.mx(x, z);
  if (e == null) e = Math.min(kutu(A, x, z), kutu(B, x, z));
  let D = t <= 0 ? kiyi1(A, x, z) : t >= 1 ? kiyi1(B, x, z) : lerp(kiyi1(A, x, z), kiyi1(B, x, z), t);
  // iki yörenin dışında kara ile deniz gerçek kıyılardan gelir
  if (e > DU.E0) D = DU.kiyi(x, z, D, e);
  this.ih = 0;
  if (R.su.length) {
    let n = 0;
    for (const f of R.su) {
      const r = f[4];
      if (
        x < Math.min(f[0], f[2]) - r - 2600 ||
        x > Math.max(f[0], f[2]) + r + 2600 ||
        z < Math.min(f[1], f[3]) - r - 2600 ||
        z > Math.max(f[1], f[3]) + r + 2600
      )
        continue;
      if (!n) n = (nz(x / 380 + 7, z / 380) - 0.5) * 2;
      D = Math.min(D, kapsul(x, z, f) - r - n * Math.min(150, r * 0.4));
    }
  }
  for (const f of R.ada) {
    const d = Math.hypot(x - f[0], z - f[1]);
    if (d > f[2] * 1.4) continue;
    const q = f[2] - d + (nz(x / 210 + 3, z / 210) - 0.5) * f[2] * 0.5;
    if (q > D) {
      D = q;
      this.ih = f[3] * sstep(0, f[2] * 0.95, q);
    }
  }
  return e < 340 - D ? 340 - e : D;
};
const golIc = (g, x, z) => (1 - Math.hypot((x - g[0]) / g[2], (z - g[1]) / g[3]) - (nz(x / 900, z / 900) - 0.5) * 0.1) * Math.min(g[2], g[3]);
const dagMaske = (A, x, z, wo) => {
  const g = A.dg;
  if (!g) return 0;
  const a = g[2] || 2200,
    b = g[3] || 9500,
    q = g[1] === 3 ? kutu(A, x, z) : g[1] === 2 ? Math.abs(z - A.z) : g[1] * (z - A.z);
  return g[0] * sstep(a, b, q + wo * (b - a) * 0.7);
};
const HP = new Float64Array(6);
FW.h = function (x, z) {
  const A = APT[0],
    B = APT[1],
    R = this.R,
    t = this.mx(x, z),
    eA = kutu(A, x, z),
    eB = kutu(B, x, z),
    D = this.shore(x, z, t, Math.min(eA, eB)),
    ih = this.ih;
  if (D <= 0) return D < -900 ? -40 : D * 0.045;
  let P = t <= 0 ? A.p : t >= 1 ? B.p : HP;
  if (P === HP) for (let i = 0; i < 6; i++) HP[i] = A.p[i] + (B.p[i] - A.p[i]) * t;
  const inl = Math.min(1, D / 2600),
    tp = P[3];
  let y = P[0] * lerp(sstep(0, P[1], D), sstep(0, 46, D), P[2]);
  if (ih) y += ih * (0.6 + 0.8 * nz(x / 330, z / 330));
  y += inl * (nz(x / 900 + A.sd, z / 900) * tp + nz(x / 330, z / 330) * tp * 0.23);
  if (P[4]) {
    const q = 1 - Math.abs(nz(x / 640 + z / 1500, z / 1900 + 3) * 2 - 1);
    y += P[4] * inl * q * q * 24;
  }
  if (P[5]) {
    // kanyon: düz tüf yaylası, içine oyulmuş dik vadiler
    const v = Math.abs(nz(x / 1150 + 2, z / 1150 + 5) * 2 - 1),
      w = Math.abs(nz(x / 420, z / 420 + 9) * 2 - 1);
    y += P[5] * inl * (38 * sstep(0.1, 0.24, v) + 16 * sstep(0.08, 0.3, w) - 30);
  }
  // sıradağlar
  if (A.dg || B.dg) {
    const wo = nz(x / 5200, 9.1) - 0.5;
    let m = t <= 0 ? dagMaske(A, x, z, wo) : t >= 1 ? dagMaske(B, x, z, wo) : lerp(dagMaske(A, x, z, wo), dagMaske(B, x, z, wo), t);
    if (m > 0) {
      m *= sstep(0, 1500, D) * (0.06 + 0.94 * sstep(1000, 4300, kapsul(x, z, R.va)));
      const r = 1 - Math.abs(nz(x / 2900 + 5, z / 2900) * 2 - 1),
        q = 1 - Math.abs(nz(x / 1150, z / 1150 + 8) * 2 - 1);
      y += m * (r * r * 980 + q * q * r * 420 + nz(x / 420, z / 420) * 90 * Math.min(1, m) + nz(x / 160, z / 160) * 26);
    }
  }
  // tek dağlar: 0 yanardağ konisi, 1 masa dağ
  for (const f of R.dag) {
    const dx = x - f[0],
      dz = z - f[1],
      d = Math.hypot(dx, dz);
    if (d >= f[2]) continue;
    const u = 1 - d / f[2];
    if (f[4]) y += f[3] * (sstep(0.18, 0.5, u + (nz(x / 520, z / 520) - 0.5) * 0.22) * 0.94 + nz(x / 300, z / 300) * 0.06) * sstep(0, 0.12, u);
    else {
      const g = 1 - Math.abs(nz(x / (300 + d * 0.16) + 11, z / (300 + d * 0.16)) * 2 - 1);
      y += f[3] * (Math.pow(Math.min(u, 0.955), 1.75) * 1.08 + (g - 0.5) * 0.11 * u * (1 - u) * 2.6);
    }
  }
  for (const f of R.duz) {
    const d = Math.hypot(x - f[0], z - f[1]);
    if (d < f[3]) y = lerp(f[4] < 9 ? f[4] : f[4] * sstep(0, 80, D), y, sstep(f[2], f[3], d));
  }
  for (const g of R.gol) {
    const d = golIc(g, x, z);
    if (d > -700) y = d > 0 ? g[4] - Math.min(26, 0.5 + d * 0.05) : lerp(g[4] + 0.4, Math.max(y, g[4] + 1), sstep(0, 700, -d));
  }
  if (TN.L.length) y = TN.yer(x, z, y);
  for (let i = 0; i < 2; i++) {
    const K = APT[i],
      e = i ? eB : eA,
      ax = x - K.x,
      az = z - K.z;
    if (e < 1500) y = lerp((K.y - 0.12) * sstep(0, 100, D), y, sstep(0, 1500, e));
    if ((ax < 0 && ax > -13000) || (ax > K.L && ax < K.L + 13000)) {
      const s = ax < 0 ? -ax : ax - K.L,
        hw = 500 + Math.max(0, s - 1200) * 0.42,
        w = 1 - sstep(hw, hw + 1000 + s * 0.06, Math.abs(az));
      if (w > 0) y = Math.min(y, K.y + 4 + s * 0.028 + Math.max(0, s - 9000) * 0.36 + (1 - w) * 900);
    }
  }
  return y;
};
// deniz yüzeyi 0, gölün yüzeyi kendi seviyesinde
// pist, taksi yolu ve apronun üst yüzü: tekerler çimene değil kaplamaya basar
FW.kapla = function (x, z) {
  for (const A of APT) {
    const u = x - A.x,
      v = z - A.z,
      L = A.L;
    if (u < -60 || u > L + 60 || v < -30 || v > 330) continue;
    if (v <= 30) return A.y + 0.02;
    if (v >= 98 && v <= 122 && u >= 20 && u <= L - 20) return A.y + 0.01;
    if (v >= 150 && u >= 20 && u <= 980) return A.y;
    if (v <= 152 && [60, 900, 1750, L - 60].some((k) => Math.abs(u - k) <= 13)) return A.y + 0.01;
  }
  return null;
};
FW.ground = function (x, z) {
  if (TN.k) {
    const t = TN.zemin(x, z);
    if (t != null) return t;
  }
  const k = this.kapla(x, z);
  if (k != null) return k;
  const y = this.h(x, z);
  if (y <= 0) return 0;
  for (const g of this.R.gol) if (y < g[4] && golIc(g, x, z) > 0) return g[4];
  return y;
};
FW.taban = function (x, z) {
  const t = this.mx(x, z);
  return lerp(APT[0].y, APT[1].y, t);
};
// kıyı çizgisinin z'si: verilen x'te denize doğru ilk su. Deniz yoksa null
FW.kiyiZ = function (A, x, o) {
  if (!A.s) return null;
  let p = 0;
  for (let q = 0; q < 14000; q += 90) {
    const D = this.shore(x, A.z + A.s * q);
    if (D < -(o || 0)) {
      let a = p,
        b = q;
      for (let i = 0; i < 7; i++) {
        const m = (a + b) / 2;
        if (this.shore(x, A.z + A.s * m) < -(o || 0)) b = m;
        else a = m;
      }
      return A.z + A.s * b;
    }
    p = q;
  }
  return null;
};
FW.coast = function (x) {
  const A = APT[0].s ? APT[0] : APT[1],
    z = this.kiyiZ(A, x);
  return z == null ? A.z + 9000 : z;
};
// yakın arazi ağının tam yüksekliği (üçgenlerle aynı), nesneler havada kalmasın
FW.mesh = function (x, z) {
  const s = GX.q === 'low' ? 74 : 48,
    i = Math.floor(x / s),
    j = Math.floor(z / s),
    u = x / s - i,
    v = z / s - j,
    a = this.h((i + 1) * s, j * s),
    b = this.h(i * s, (j + 1) * s);
  if (u + v < 1) {
    const o = this.h(i * s, j * s);
    return o + (a - o) * u + (b - o) * v;
  }
  const c = this.h((i + 1) * s, (j + 1) * s);
  return c + (b - c) * (1 - u) + (a - c) * (1 - v);
};
// yapı koymaya uygun mu: pist, yaklaşma yolu ve su dışında
FW.bos = function (x, z, r) {
  for (const A of APT) {
    const lx = x - A.x,
      lz = z - A.z;
    if (lx > -1500 - r && lx < A.L + 1500 + r && lz > -430 - r && lz < 620 + r) return false;
    if (Math.abs(lz) < 420 + r && lx > -7500 && lx < A.L + 7000) return false;
  }
  return this.shore(x, z) > r * 0.6 + 40;
};
FW.duzle = function (x, z, r0, r1, dy) {
  const y = Math.max(4, this.h(x, z)) + (dy || 0);
  this.R.duz.push([x, z, r0, r1, y]);
  return y;
};
// simge yapıların yeri ve yüksekliği (çizimi 7ax-simge.js)
FW.simge = function () {
  this.sm = [];
  APT.forEach((A, i) => {
    for (const [n, lx, lz0, ry, sc, tur] of A.Y.sm || []) {
      const K = SM[n],
        s = sc || 1,
        lz = lz0 * A.m,
        x = A.x + lx,
        o = { n, i, x, z: A.z + lz, ry: ry || 0, s, r: K.r * s };
      if (tur === 'kiyi' || tur === 'acik') {
        const z = this.kiyiZ(A, x, tur === 'acik' ? 130 + K.r * s : 0);
        if (z == null || Math.abs(z - A.z) > 6000 || Math.abs(z - A.z) < 430) continue;
        o.z = z;
        o.ry = A.s > 0 ? 0 : Math.PI;
        o.y = 0;
        if (tur === 'kiyi') {
          o.z = z - A.s * (K.ic == null ? K.r * 0.7 : K.ic) * s;
          if (!K.su) {
            o.y = Math.max(3, Math.min(this.h(x, o.z), 60));
            if (K.duz !== 0) this.R.duz.push([x, o.z, K.r * s, K.r * s + 90, o.y]);
          }
        }
      } else if (tur === 'su') {
        o.y = 0;
        if (this.shore(x, o.z) > -20) continue;
      } else if (tur === 'nehir') {
        o.y = 0;
        if (this.shore(x, o.z) > 0 || APT.some((Q) => kutu(Q, x, o.z) < 500 || (Math.abs(o.z - Q.z) < 700 && x > Q.x - 8000 && x < Q.x + Q.L + 7000)))
          continue;
      } else if (tur === 'ada') o.y = this.duzle(x, o.z, o.r, o.r + 40);
      else if (tur === 'ust') {
        const d = this.R.duz[this.R.duz.length - 1];
        o.y = d ? d[4] : this.h(x, o.z);
      } else {
        if (
          APT.some((Q) => kutu(Q, x, o.z) < o.r + 350 || (Math.abs(o.z - Q.z) < o.r + 500 && x > Q.x - 8000 && x < Q.x + Q.L + 7000)) ||
          this.shore(x, o.z) < o.r
        )
          continue;
        o.y = this.duzle(x, o.z, o.r, o.r * 1.4 + 160 + (K.tepe || 0) * 2.6, K.tepe || 0);
      }
      this.sm.push(o);
      this.ob.push([x, o.z, o.r * 0.9 + 70, o.y + K.top * s]);
    }
  });
};
FW.kasaba = function () {
  const r = mulberry32(31 + APT[0].sd * 7 + APT[1].sd),
    ok = (x, z, R) => {
      if (APT.some((A) => kutu(A, x, z) < R * 0.8 + 500 || (Math.abs(z - A.z) < R * 0.8 + 380 && x > A.x - 7000 && x < A.x + A.L + 6500)))
        return false;
      if (TOWNS.some((t) => Math.hypot(t[0] - x, t[1] - z) < t[2] + R + 350) || TN.yakin(x, z, R + 60)) return false;
      if (this.R.dag.some((d) => Math.hypot(d[0] - x, d[1] - z) < d[2] * 0.75 + R)) return false;
      if (this.R.gol.some((g) => golIc(g, x, z) > -R)) return false;
      if (this.shore(x, z) < R * 0.55) return false;
      const y = this.h(x, z);
      let n = 0;
      for (let k = 0; k < 8; k++) {
        const q = this.h(x + Math.cos(k * 0.785) * R * 0.7, z + Math.sin(k * 0.785) * R * 0.7);
        if (q < 1 || Math.abs(q - y) > 90) n++;
      }
      return n < 3 && y - this.taban(x, z) < 260;
    };
  APT.forEach((A, i) => {
    let n = 0;
    for (const [lx, lz0, R, k] of A.Y.tw || []) {
      const lz = lz0 * A.m;
      if (this.shore(A.x + lx, A.z + lz) > 60 && n < 4 && !TN.yakin(A.x + lx, A.z + lz, R + 40) && !APT.some((Q) => kutu(Q, A.x + lx, A.z + lz) < R * 0.6 + 300)) {
        TOWNS.push([A.x + lx, A.z + lz, R, k, i]);
        n++;
      }
    }
    for (let k = 0; k < 160 && n < 4; k++) {
      const a = r() * TAU,
        d = 1500 + k * 42 + r() * 1500,
        x = A.x + A.L / 2 + Math.cos(a) * d * 1.35,
        z = A.z + Math.sin(a) * d,
        R = 380 + r() * 260;
      if (x < A.x - 5600 || !ok(x, z, R)) continue;
      TOWNS.push([x, z, R, Math.round(R * 0.36), i]);
      n++;
    }
    while (n++ < 4) TOWNS.push([A.x, A.z - 40000, 1, 0, i]);
  });
};
// ana yolun kırık çizgisi; yn: suya denk gelen orta noktaların kaçacağı yan (0 en yakın kara)
FW.anaYol = function (yn) {
  const [A, B] = APT,
    P = [],
    // kalkış yöresinin son akarsuyundan sonrası: yol burada kıyıya göre kayabilir
    es = Math.max(
      A.L + 1300,
      ...(A.Y.su || []).filter((f) => Math.abs(f[2] - f[0]) < Math.abs(f[3] - f[1])).map((f) => Math.max(f[0], f[2]) + f[4] + 380),
    ),
    // en yakın kara: önce istenen yan, sonra iki yan
    kay = (x, z, m) => {
      const or = x > es && x < B.x;
      if (or && yn) for (let q = 80; q < 7000; q += 80) if (this.shore(x, z + q * yn) > m) return z + q * yn;
      for (let q = 80; q < (or ? 6400 : 2600); q += 80) {
        if (this.shore(x, z - q) > m) return z - q;
        if (this.shore(x, z + q) > m) return z + q;
      }
      return z;
    };
  for (let x = -11500; x <= 25500; x += 420) {
    const u = sstep(/asma|kemer$/.test(A.Y.kp || '') ? 8300 : A.L + 900, B.x - 900, x),
      far = Math.min(1, Math.min(kutu(A, x, A.z), kutu(B, x, B.z)) / 2500),
      z =
        lerp(A.z, B.z, u) +
        690 +
        520 * Math.max(sstep(A.L + 500, A.L + 1900, x) * (1 - sstep(0, 0.5, u)), sstep(B.x + B.L + 500, B.x + B.L + 1900, x)) +
        (nz(x / 2300 + 4, 6.5) - 0.5) * 900 * far;
    P.push([x, this.shore(x, z) < 330 ? kay(x, z, 340) : z]);
  }
  const duz = (n) => {
    for (let k = 0; k < n; k++) for (let i = 1; i < P.length - 1; i++) P[i][1] = P[i][1] * 0.5 + (P[i - 1][1] + P[i + 1][1]) * 0.25;
    for (const p of P)
      for (const K of APT) {
        const a = p[0] - K.x,
          b = p[1] - K.z;
        if (a > -900 && a < K.L + 900 && b > -420 && b < 660) p[1] = K.z + 660;
      }
  };
  duz(3);
  // yumuşatırken yeniden suya kayan orta noktalar karaya çekilir
  for (let k = 0; k < 3; k++) {
    for (const p of P) if (p[0] > es && p[0] < B.x - 900 && this.shore(p[0], p[1]) < 170) p[1] = kay(p[0], p[1], 170);
    if (k < 2) duz(1);
  }
  // koy kıyısını kesmesin: kara tarafına erken döner
  if (yn)
    for (let k = 0; k < 12; k++)
      for (let i = 1; i < P.length - 1; i++)
        if (P[i][0] > es && P[i][0] < B.x - 900) P[i][1] = -yn * Math.min(-yn * P[i][1], -yn * P[i - 1][1] + 330, -yn * P[i + 1][1] + 330);
  // simgelerin içinden geçmesin
  for (const p of P)
    for (const o of this.sm) {
      const d = p[1] - o.z;
      if (Math.abs(p[0] - o.x) < o.r + 230 && Math.abs(d) < o.r + 60) p[1] = o.z + (d < 0 ? -1 : 1) * (o.r + 70);
    }
  duz(1);
  P.su = 0;
  for (let i = 1; i < P.length; i++)
    for (let k = 0; k < 6; k++) if (this.shore(lerp(P[i - 1][0], P[i][0], k / 6), lerp(P[i - 1][1], P[i][1], k / 6)) < 12) P.su++;
  return P;
};
// iki havaalanının terminal tarafından geçer, boğaz ve nehri köprüyle aşar; denize en az giren çizgi seçilir
FW.anaSec = function () {
  if (this.anP) return this.anP;
  let P = null;
  for (const yn of APT[0].s || APT[1].s ? [0, -1, 1] : [0]) {
    const Q = this.anaYol(yn);
    if (!P || Q.su < P.su) P = Q;
  }
  return (this.anP = P);
};
FW.roads = function () {
  if (this.rd) return this.rd;
  const R = (this.rd = []),
    P = this.anaSec(),
    LL = [P];
  // yan yollar: ana yola uzak kasabalar
  const kes = (a, b) =>
      APT.some((K) => {
        for (let k = 0; k <= 20; k++) if (kutu(K, lerp(a[0], b[0], k / 20), lerp(a[1], b[1], k / 20)) < 60) return true;
        return false;
      }),
    su = (a, b) => {
      let n = 0;
      for (let k = 0; k <= 20; k++) if (this.shore(lerp(a[0], b[0], k / 20), lerp(a[1], b[1], k / 20)) < 60) n++;
      return n;
    };
  TOWNS.filter((t) => t[3])
    .map((t) => [t, Math.min(...P.map((p) => Math.hypot(p[0] - t[0], p[1] - t[1])))])
    .filter((q) => q[1] > 500)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .forEach(([t]) => {
      let best = null,
        bd = 1e9;
      for (const p of P) {
        const d = Math.hypot(p[0] - t[0], p[1] - t[1]);
        if (d < bd && !kes(p, t) && !su(p, t)) {
          bd = d;
          best = p;
        }
      }
      if (!best) return;
      const n = Math.max(2, Math.round(bd / 900)),
        L = [best.slice()];
      for (let k = 1; k < n; k++) {
        const u = k / n,
          w = (nz(k * 1.7 + t[0] / 900, t[1] / 900) - 0.5) * Math.min(420, bd * 0.25),
          x = lerp(best[0], t[0], u) - ((t[1] - best[1]) / bd) * w,
          z = lerp(best[1], t[1], u) + ((t[0] - best[0]) / bd) * w;
        L.push(this.shore(x, z) > 90 && !APT.some((K) => kutu(K, x, z) < 60) ? [x, z] : [lerp(best[0], t[0], u), lerp(best[1], t[1], u)]);
      }
      L.push([Math.round(t[0] / 78) * 78 - 13 + 78, t[1]]);
      LL.push(L);
    });
  // tünel yolları: iki ağızdan ana yola ya da en yakın kasabaya
  for (const t of TN.L)
    for (const f of [-1, 1]) {
      const w = (u) => TN.dunya(t, f * u, 0),
        o = w(TN.HL + 620),
        dag = (a, b) => {
          for (let k = 0; k <= 24; k++) {
            const [u, v] = TN.yerel(t, lerp(a[0], b[0], k / 24), lerp(a[1], b[1], k / 24), [0, 0]);
            if (Math.abs(u) < TN.HL + 260 && Math.abs(v) < t.VL) return true;
          }
          return false;
        };
      let best = null,
        bd = 1e9;
      for (const p of P.concat(TOWNS.filter((q) => q[3]).map((q) => [Math.round(q[0] / 78) * 78 - 13 + 78, q[1]]))) {
        const h = Math.hypot(p[0] - o[0], p[1] - o[1]),
          // ağızdan geri dönen keskin virajlar yerine öne açılan yol
          d = h * (1.7 - 0.7 * ((p[0] - o[0]) * t.co * f + (p[1] - o[1]) * t.si * f) / (h || 1));
        if (d < bd && h > 700 && !kes(p, o) && !su(p, o) && !dag(p, o)) {
          bd = d;
          best = p;
        }
      }
      const L = [w(TN.HL + 60), w(TN.HL + 330), o, w(TN.HL + 900)];
      if (best) {
        const e = L[3],
          n = Math.max(1, Math.round(Math.hypot(best[0] - e[0], best[1] - e[1]) / 1100));
        for (let k = 1; k < n; k++) L.push([lerp(e[0], best[0], k / n) + (nz(k * 2.3, t.sd) - 0.5) * 240, lerp(e[1], best[1], k / n) + (nz(t.sd, k * 2.3) - 0.5) * 240]);
        L.push(best.slice(0, 2));
      }
      LL.push(L);
    }
  while (LL.length < 3) LL.push([P[P.length >> 1].slice(), P[(P.length >> 1) + 1].slice()]);
  for (const Q of LL) {
    const V = [];
    for (let i = 0; i < Q.length - 1; i++) {
      const a = Q[Math.max(0, i - 1)],
        b = Q[i],
        c = Q[i + 1],
        d = Q[Math.min(Q.length - 1, i + 2)];
      for (let k = 0; k < 8; k++) {
        const u = k / 8,
          q = u * u,
          w = q * u,
          f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * q + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w);
        V.push([f(0), f(1)]);
      }
    }
    V.push(Q[Q.length - 1].slice());
    let L = 0;
    V.forEach((v, i) => {
      if (i) L += Math.hypot(v[0] - V[i - 1][0], v[1] - V[i - 1][1]);
      v.l = L;
    });
    V.L = L;
    V.kp = [];
    R.push(V);
  }
  // ana yolun su geçişleri: köprüler [başlangıç, bitiş (yol boyu), uç yükseklikleri, kemer payı, tür]
  const V = R[0],
    at = (l) => {
      let k = 1;
      while (k < V.length - 1 && V[k].l < l) k++;
      const a = V[k - 1],
        b = V[k],
        u = clamp((l - a.l) / (b.l - a.l || 1), 0, 1);
      return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    };
  this.yolda = at;
  let s0 = -1;
  for (let l = 0; l <= V.L; l += 20) {
    const [x, z] = at(l),
      w = this.shore(x, z) < 12;
    if (w && s0 < 0) s0 = l;
    if (!w && s0 >= 0) {
      const tur = this.kpTur(x, z),
        ex = /asma|kemer$/.test(tur) ? 300 : 45;
      if (l - s0 < 2400 && l - s0 > 30) {
        const a = Math.max(0, s0 - ex),
          b = Math.min(V.L, l + ex),
          p = at(a),
          q = at(b);
        V.kp.push([a, b, this.h(p[0], p[1]), this.h(q[0], q[1]), ex > 100 ? 34 : 7, tur, p, q]);
        const y = Math.max(this.h(p[0], p[1]), this.h(q[0], q[1]));
        if (ex > 100)
          for (const u of [0.24, 0.5, 0.76])
            this.ob.push([lerp(p[0], q[0], u), lerp(p[1], q[1], u), 130, y + 44 + (/asma/.test(tur) ? (u === 0.5 ? 20 : 135) : (b - a) * 0.2)]);
      }
      s0 = -1;
    }
  }
  return R;
};
FW.kpTur = function (x, z) {
  return APT[this.mx(x, z) > 0.5 ? 1 : 0].Y.kp || 'duz';
};
// köprünün üstündeki yol yüksekliği; köprüde değilse null
FW.kopru = function (V, s) {
  for (const k of V.kp)
    if (s > k[0] && s < k[1]) {
      const u = (s - k[0]) / (k[1] - k[0]);
      return lerp(k[2], k[3], u) + Math.sin(u * Math.PI) * k[4] + 0.3;
    }
  return null;
};
// yola uzaklık alanı: 0 ana yol, 1 yan yollar (işaretli)
FW.yolUzak = function () {
  const W = 1024,
    H = 512,
    S = 40,
    X0 = -13000,
    Z0 = Math.round(APT[1].z / 2 - 10240),
    B = [new Float32Array(W * H).fill(1e9), new Float32Array(W * H).fill(1e9)];
  this.rr = [X0, Z0, W * S, H * S];
  this.rd.forEach((V, n) => {
    const F = B[n ? 1 : 0];
    for (let i = 1; i < V.length; i++) {
      const [ax, az] = V[i - 1],
        [bx, bz] = V[i],
        dx = bx - ax,
        dz = bz - az,
        l = dx * dx + dz * dz || 1,
        m = 170;
      for (let q = Math.max(0, Math.floor((Math.min(az, bz) - m - Z0) / S)); q <= Math.min(H - 1, (Math.max(az, bz) + m - Z0) / S); q++)
        for (let p = Math.max(0, Math.floor((Math.min(ax, bx) - m - X0) / S)); p <= Math.min(W - 1, (Math.max(ax, bx) + m - X0) / S); p++) {
          const x = X0 + (p + 0.5) * S - ax,
            z = Z0 + (q + 0.5) * S - az,
            t = clamp((x * dx + z * dz) / l, 0, 1),
            d = Math.hypot(x - dx * t, z - dz * t),
            o = q * W + p;
          if (d < Math.abs(F[o])) F[o] = d * (x * dz - z * dx < 0 ? -1 : 1);
        }
    }
  });
  this.rB = B;
  this.rF = (x, z) => {
    const p = Math.floor((x - X0) / S),
      q = Math.floor((z - Z0) / S);
    return p < 0 || q < 0 || p >= W || q >= H ? 999 : Math.min(Math.abs(B[0][q * W + p]), Math.abs(B[1][q * W + p]));
  };
};
FW.dolu = function (x, z, m) {
  for (const o of this.sm) if (Math.hypot(o.x - x, o.z - z) < o.r + m) return true;
  if (KT.yakin(x, z, m + 6) || TN.yakin(x, z, m)) return true;
  return false;
};
// kasaba evleri ve apartmanlar
FW.evler = function () {
  const r = mulberry32(31);
  this.eH = [[], []];
  this.eB = [];
  // şehirlerin çevresinde seyrelen mahalleler
  const SE = KT.L.map((c) => [c.x, c.z, c.R + 330, GX.q === 'low' ? 130 : 230, c.i, 1]);
  for (const [cx, cz, R, n, i, hk] of TOWNS.concat(SE)) {
    const A = APT[i],
      dolu = new Set();
    for (let k = 0; k < n * (GX.q === 'low' ? 0.5 : 1.7); k++) {
      const a = r() * TAU,
        d = hk ? R * Math.sqrt(0.42 + 0.58 * r()) : Math.pow(r(), 0.7) * R,
        gx = Math.round((cx + Math.cos(a) * d - 13) / 26) * 26 + 13,
        gz = Math.round((cz + Math.sin(a) * d) / 26) * 26 + 13,
        q1 = r(),
        q2 = r(),
        q3 = r(),
        q4 = r(),
        q5 = r(),
        q6 = r();
      if (dolu.has(gx + ',' + gz) || !this.bos(gx, gz, 0) || this.rF(gx, gz) < 34 || this.dolu(gx, gz, 14)) continue;
      if (Math.hypot(gx - Math.round(cx / 78) * 78 - 26, gz - Math.round(cz / 52) * 52) < 34) continue;
      const y = this.mesh(gx, gz);
      if (y < 2.2 || y - this.taban(gx, gz) > 320) continue;
      if (Math.max(Math.abs(this.h(gx + 9, gz) - this.h(gx - 9, gz)), Math.abs(this.h(gx, gz + 9) - this.h(gx, gz - 9))) > 6) continue;
      dolu.add(gx + ',' + gz);
      const o = { x: gx + q1 * 5, z: gz + q2 * 5, ry: q3 < 0.5 ? 0 : Math.PI / 2, c: A.ev[Math.floor(q4 * 5)] };
      o.y = this.mesh(o.x, o.z) - 1.5;
      if (q5 < 0.24 * (1 - d / R) + 0.06) this.eB.push(Object.assign(o, { sx: 1 + q6 * 0.5, sy: 0.6 + r() * 1.7 * (1 - d / R) }));
      else this.eH[i].push(Object.assign(o, { s: 0.8 + q6 * 0.5 }));
    }
  }
};
// balonlar, türbinler, köy yapıları, fener, teknelerin yolları, peribacaları
FW.canli = function () {
  const r = mulberry32(77 + APT[0].sd),
    lo = GX.q === 'low',
    [A, B] = APT;
  this.bl = [];
  APT.forEach((K, i) => {
    let n = K.Y.bal != null ? K.Y.bal : i ? 0 : 7;
    if (lo) n = Math.ceil(n / 2);
    for (let k = 0, g = 0; k < n && g < n * 30; g++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * (n > 12 ? 2100 : 700),
        x = K.x + (n > 12 ? 3900 : 4300) + Math.cos(a) * d * 1.25,
        z = K.z + (n > 12 ? 3000 * K.m : this.R.zs * 3700) + Math.sin(a) * d,
        gy = this.ground(x, z);
      if (Math.abs(z - K.z) < 1250 || this.ob.some((o) => Math.abs(o[0] - x) < o[2] + 120 && Math.abs(o[1] - z) < o[2] + 120 && o[3] > gy + 60))
        continue;
      const y = gy + 70 + r() * (n > 12 ? 190 : 150);
      this.bl.push([x, y, z, r() * 9]);
      this.ob.push([x, z, 170, y + 30]);
      k++;
    }
  });
  const kiyili = (this.kA = A.s ? A : B.s ? B : null);
  // açık denizde türbinler
  this.tb = [];
  if (kiyili && !kiyili.Y.yat)
    for (let i = 0; i < 7; i++) {
      const x = kiyili.x - 4200 + i * 430,
        z = this.kiyiZ(kiyili, x, 1200 + (i % 2) * 380);
      if (z == null || Math.abs(z - kiyili.z) < 1500 || this.shore(x, z) > -400) continue;
      this.tb.push([x, z, r() * 6, 0]);
    }
  if (!kiyili)
    for (let i = 0; i < 9; i++) {
      const x = A.x - 3600 + i * 390,
        z = A.z - this.R.zs * (2600 + (i % 3) * 260),
        y = this.h(x, z);
      if (y > 1 && !this.ob.some((o) => Math.hypot(o[0] - x, o[1] - z) < o[2] + 200)) this.tb.push([x, z, r() * 6, y - 1]);
    }
  for (const t of this.tb) this.ob.push([t[0], t[1], 150, t[3] + 142]);
  // köy yapıları
  this.ky = [];
  for (const [x, z, , n, i] of TOWNS) {
    if (!n) continue;
    const X = Math.round(x / 78) * 78 + 26,
      Z = Math.round(z / 52) * 52,
      y = Math.min(this.mesh(X, Z), this.mesh(X + 12, Z + 12), this.mesh(X - 10, Z - 10));
    if (y > 2.5 && !this.dolu(X, Z, 16)) this.ky.push([X, y, Z, APT[i].Y.ko || 'cami']);
  }
  // deniz feneri: ucu denize bakan burun
  this.fn = null;
  if (kiyili) {
    for (const lx of [2900, 3500, 2300, 1700, 4300]) {
      const x = kiyili.x + lx,
        z = this.kiyiZ(kiyili, x, 0);
      if (z == null || Math.abs(z - kiyili.z) < 640) continue;
      const zz = z - kiyili.s * 34;
      if (this.dolu(x, zz, 30)) continue;
      this.fn = [x, this.mesh(x, zz), zz];
      this.ob.push([x, zz, 60, this.fn[1] + 38]);
      break;
    }
  }
  // tekne yolları: kıyıya koşut çizgiler ve boğaz/nehir boyları
  this.tk = [];
  for (const K of APT) {
    if (K.s)
      for (const o of [260, 380, 700, 1300, 2300]) {
        let L = [];
        const son = () => {
          if (L.length > 6) this.tk.push({ L, o });
          L = [];
        };
        for (let x = K.x - 8000; x < K.x + 9000; x += 500) {
          const z = this.kiyiZ(K, x, o);
          if (z == null || (L.length && Math.abs(z - L[L.length - 1][1]) > 700)) son();
          if (z != null) L.push([x, z]);
        }
        son();
      }
    const su = K.Y.su || [];
    for (const j of K.Y.fr || []) {
      const f = su[j];
      for (const s of [-1, 1]) {
        const l = Math.hypot(f[2] - f[0], f[3] - f[1]),
          nx = (-(f[3] - f[1]) / l) * f[4] * 0.35 * s,
          nzz = ((f[2] - f[0]) / l) * f[4] * 0.35 * s,
          L = [];
        for (let u = 0.04; u < 0.97; u += 0.08) {
          const x = K.x + lerp(f[0], f[2], u) + nx,
            z = K.z + (lerp(f[1], f[3], u) + nzz) * K.m;
          if (this.shore(x, z) < -25) L.push([x, z]);
          else if (L.length) break;
        }
        if (L.length > 3) this.tk.push({ L, o: f[4] > 180 ? 380 : 100, su: 1 });
      }
    }
  }
  for (const t of this.tk) {
    let l = 0;
    t.L.forEach((p, i) => {
      if (i) l += Math.hypot(p[0] - t.L[i - 1][0], p[1] - t.L[i - 1][1]);
      p.l = l;
    });
    t.T = l;
  }
  // peribacaları
  this.pb = [];
  for (const K of APT) {
    if (!K.Y.peri) continue;
    const n = lo ? 130 : 320,
      C = [
        [2300, 1500],
        [3100, 2700],
        [5000, 1700],
        [4700, 3100],
        [1200, 2500],
        [5400, -1700],
        [3700, -2300],
        [-1500, 1900],
      ];
    for (let k = 0, g = 0; k < n && g < n * 8; g++) {
      const c = C[Math.floor(r() * C.length)],
        a = r() * TAU,
        d = Math.pow(r(), 0.8) * 430,
        x = K.x + c[0] + Math.cos(a) * d,
        z = K.z + c[1] * K.m + Math.sin(a) * d;
      if (!this.bos(x, z, 20) || this.rF(x, z) < 45 || this.dolu(x, z, 25)) continue;
      this.pb.push({ x, z, y: this.mesh(x, z) - 2, s: 0.7 + r() * r() * 1.5, sy: 0.85 + r() * 0.5, ry: r() * TAU, k: Math.floor(r() * 3) });
      k++;
    }
  }
};
