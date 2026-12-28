'use strict';
// =====================================================================
//  ÇİÇEK SIMULATOR — çekirdek: yardımcılar, veriler, kayıt
// =====================================================================
const $ = (s) => document.querySelector(s);
const TAU = Math.PI * 2,
  RAD = Math.PI / 180;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const damp = (k, dt) => 1 - Math.exp(-k * dt);
const sstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const wrap = (a) => {
  a = (a + Math.PI) % TAU;
  return a < 0 ? a + Math.PI : a - Math.PI;
};
const fmt = (n) => Math.round(n).toLocaleString('tr-TR');
const mmss = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}
// ---------- kancalar: modüller birbirine dokunmadan olaylara bağlanır. HK.on('olay', fn); HK.run('olay', ...) son boş olmayan cevabı döndürür
const HK = {
  L: {},
  on(k, f) {
    (this.L[k] || (this.L[k] = [])).push(f);
  },
  run(k, ...a) {
    let r;
    for (const f of this.L[k] || []) {
      try {
        const v = f(...a);
        if (v !== undefined) r = v;
      } catch (e) {
        console.error('kanca ' + k, e);
      }
    }
    return r;
  },
};
function cyrb53(str, seed) {
  let h1 = 0xdeadbeef ^ seed,
    h2 = 0x41c6ce57 ^ seed;
  for (let i = 0, ch; i < str.length; i++) {
    ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
// ---------- uçak motorları: gerçek motorlar, gerçek güç ve ağırlık
// k: e elektrik, b boxer, i sıra, r yıldız, v V tipi, t turboprop, j jet. kW mil gücü, kN itki, ab art yakıcıyla itki
// m kuru ağırlık kg, d çap, l boy (m), D pervane çapı, nb pala, rpm pervane devri, red motor devri, tc: gücünü koruduğu hava yoğunluğu
// bpr baypas oranı, st: [fan, alçak basınç, yüksek basınç, yüksek türbin, alçak türbin] kademe
const ENG = [
  {
    id: 'rotax',
    n: 'Rotax 912 ULS',
    mk: 'Avusturya',
    k: 'b',
    kW: 73.5,
    m: 64,
    d: 0.58,
    l: 0.6,
    D: 1.75,
    nb: 3,
    rpm: 2390,
    red: 5800,
    cyl: 4,
    cc: 1.35,
    price: 1000,
    desc: 'Hafif spor uçakların gözdesi. Küçücük ama 5.800 devir çevirir.',
  },
  {
    id: 'e811',
    n: 'Pipistrel E-811',
    mk: 'Slovenya',
    k: 'e',
    kW: 57.6,
    m: 23,
    bat: 142,
    d: 0.27,
    l: 0.2,
    D: 1.64,
    nb: 3,
    rpm: 2500,
    red: 2500,
    price: 2000,
    desc: 'Sertifika almış ilk elektrikli uçak motoru. Sessiz, ama pili kendinden ağır.',
  },
  {
    id: 'io360',
    n: 'Lycoming IO-360',
    mk: 'ABD',
    k: 'b',
    kW: 134,
    m: 136,
    d: 0.85,
    l: 0.8,
    D: 1.93,
    nb: 2,
    rpm: 2700,
    red: 2700,
    cyl: 4,
    cc: 5.9,
    price: 2000,
    desc: "Cessna 172'nin kendi motoru. Yıllarca bozulmadan çalışmasıyla ünlü.",
  },
  {
    id: 'pd170',
    n: 'TEI-PD170',
    mk: 'Türkiye',
    k: 'i',
    kW: 127,
    m: 162,
    d: 0.7,
    l: 0.9,
    D: 2.1,
    nb: 3,
    rpm: 2300,
    red: 3900,
    cyl: 4,
    cc: 2.1,
    tc: 0.53,
    dz: 1,
    price: 3000,
    desc: "Yerli turbo dizel. ANKA ve AKSUNGUR'da uçar, 6.000 metrede bile gücünü korur.",
  },
  {
    id: 'io550',
    n: 'Continental IO-550',
    mk: 'ABD',
    k: 'b',
    kW: 231,
    m: 195,
    d: 0.86,
    l: 1.05,
    D: 1.98,
    nb: 3,
    rpm: 2700,
    red: 2700,
    cyl: 6,
    cc: 9.0,
    price: 4000,
    desc: 'Altı silindirli boxer. Hızlı küçük uçakların motoru.',
  },
  {
    id: 'm14p',
    n: 'Vedeneyev M-14P',
    mk: 'Rusya',
    k: 'r',
    kW: 265,
    m: 214,
    d: 0.985,
    l: 0.92,
    D: 2.4,
    nb: 3,
    rpm: 1900,
    red: 2900,
    cyl: 9,
    rows: 1,
    cc: 10.2,
    price: 4500,
    desc: 'Gösteri uçaklarının yıldız motoru. Basınçlı havayla patlayarak çalışır.',
  },
  {
    id: 'r985',
    n: 'P&W R-985 Wasp Junior',
    mk: 'ABD',
    k: 'r',
    kW: 336,
    m: 296,
    d: 1.17,
    l: 1.06,
    D: 2.6,
    nb: 2,
    rpm: 2300,
    red: 2300,
    cyl: 9,
    rows: 1,
    cc: 16.1,
    tc: 0.86,
    price: 6000,
    desc: 'Dokuz silindirli klasik yıldız. Rölantide pıt pıt atar.',
  },
  {
    id: 'merlin',
    n: 'Rolls-Royce Merlin 66',
    mk: 'İngiltere',
    k: 'v',
    kW: 1178,
    m: 744,
    d: 0.78,
    l: 2.25,
    D: 3.27,
    nb: 4,
    rpm: 1430,
    red: 3000,
    cyl: 12,
    cc: 27,
    tc: 0.6,
    price: 19000,
    desc: "Spitfire'ın V12 motoru. Sesi bir kere duyan unutmaz.",
  },
  {
    id: 'r2800',
    n: 'P&W R-2800 Double Wasp',
    mk: 'ABD',
    k: 'r',
    kW: 1566,
    m: 1073,
    d: 1.34,
    l: 2.06,
    D: 4.0,
    nb: 4,
    rpm: 1350,
    red: 2800,
    cyl: 18,
    rows: 2,
    cc: 46,
    tc: 0.7,
    price: 26000,
    desc: "İki sıra, 18 silindir. Corsair ve Thunderbolt'un canavarı.",
  },
  {
    id: 'r4360',
    n: 'P&W R-4360 Wasp Major',
    mk: 'ABD',
    k: 'r',
    kW: 2610,
    m: 1755,
    d: 1.4,
    l: 2.45,
    D: 4.6,
    nb: 4,
    rpm: 1020,
    red: 2700,
    cyl: 28,
    rows: 4,
    cc: 71.5,
    tc: 0.75,
    price: 42500,
    desc: 'Seri üretilen en büyük pistonlu uçak motoru: dört sıra, 28 silindir, 56 buji.',
  },
  {
    id: 'magni',
    n: 'magniX magni650',
    mk: 'ABD',
    k: 'e',
    kW: 640,
    m: 200,
    bat: 900,
    d: 0.65,
    l: 0.72,
    D: 2.7,
    nb: 4,
    rpm: 2000,
    red: 2300,
    price: 14000,
    desc: 'Yolcu uçağı uçuran elektrik motoru. Motor hafif, piller 900 kilo.',
  },
  {
    id: 'pt6a60',
    n: 'P&W PT6A-60A',
    mk: 'Kanada',
    k: 't',
    kW: 783,
    m: 216,
    d: 0.48,
    l: 1.84,
    D: 2.67,
    nb: 4,
    rpm: 1700,
    red: 1700,
    cen: 1,
    st: [0, 0, 4, 1, 2],
    price: 15000,
    desc: "King Air 350'nin motoru. Havayı arkadan alır, egzozu önden atar.",
  },
  {
    id: 'pt6a68',
    n: 'P&W PT6A-68T',
    mk: 'Kanada',
    k: 't',
    kW: 1193,
    m: 260,
    d: 0.48,
    l: 1.83,
    D: 2.4,
    nb: 5,
    rpm: 2000,
    red: 2000,
    cen: 1,
    st: [0, 0, 4, 1, 2],
    price: 21000,
    desc: "Hürkuş'un motoru. 1.600 beygir, 260 kilo.",
  },
  {
    id: 'ts1400',
    n: 'TEI-TS1400',
    mk: 'Türkiye',
    k: 't',
    kW: 1044,
    m: 180,
    d: 0.404,
    l: 1.105,
    D: 2.6,
    nb: 5,
    rpm: 1900,
    red: 1900,
    cen: 2,
    st: [0, 0, 0, 2, 2],
    price: 22500,
    desc: 'Gökbey helikopteri için yapılan yerli türbin. Burada pervane çeviriyor.',
  },
  {
    id: 'ae2100',
    n: 'Rolls-Royce AE 2100D3',
    mk: 'ABD',
    k: 't',
    kW: 3458,
    m: 873,
    d: 0.73,
    l: 2.74,
    D: 4.11,
    nb: 6,
    rpm: 1020,
    red: 1020,
    st: [0, 0, 14, 2, 2],
    price: 47500,
    desc: "C-130J Super Hercules'ün motoru. Altı eğri palası var.",
  },
  {
    id: 'tp400',
    n: 'Europrop TP400-D6',
    mk: 'Avrupa',
    k: 't',
    kW: 8203,
    m: 1890,
    d: 0.92,
    l: 3.5,
    D: 5.33,
    nb: 8,
    rpm: 842,
    red: 842,
    st: [0, 5, 6, 1, 4],
    price: 80000,
    desc: "A400M'in motoru: 11.000 beygir, sekiz pala. Batı'nın en güçlü turbopropu.",
  },
  {
    id: 'nk12',
    n: 'Kuznetsov NK-12MV',
    mk: 'Rusya',
    k: 't',
    kW: 11033,
    m: 2900,
    d: 1.15,
    l: 4.8,
    D: 5.6,
    nb: 4,
    cr: 1,
    rpm: 735,
    red: 735,
    st: [0, 0, 14, 2, 3],
    price: 105000,
    desc: 'Dünyanın en güçlü turbopropu. Ters dönen iki pervane, uçları sesten hızlı.',
  },
  {
    id: 'tj100',
    n: 'PBS TJ100',
    mk: 'Çekya',
    k: 'j',
    kN: 1.3,
    m: 19.5,
    d: 0.272,
    l: 0.625,
    bpr: 0,
    cen: 1,
    st: [0, 0, 0, 1, 0],
    price: 4000,
    desc: 'Kucağına alabileceğin jet motoru: 19,5 kilo. Planörlere takılır.',
  },
  {
    id: 'fj44',
    n: 'Williams FJ44-4A',
    mk: 'ABD',
    k: 'j',
    kN: 16,
    m: 304,
    d: 0.65,
    l: 1.74,
    bpr: 3.2,
    st: [1, 3, 0, 1, 2],
    cen: 1,
    price: 17000,
    desc: 'Küçük iş jetlerinin sessiz turbofanı.',
  },
  {
    id: 'j85',
    n: 'GE J85-21',
    mk: 'ABD',
    k: 'j',
    kN: 15.6,
    ab: 22.2,
    m: 310,
    d: 0.53,
    l: 2.9,
    bpr: 0,
    st: [0, 0, 9, 2, 0],
    price: 20000,
    desc: "Türk Yıldızları'nın F-5'leri bu aileyle uçar. Kendi ağırlığının yedi katı iter.",
  },
  {
    id: 'br725',
    n: 'Rolls-Royce BR725',
    mk: 'Almanya',
    k: 'j',
    kN: 75.2,
    m: 1635,
    d: 1.27,
    l: 3.3,
    bpr: 4.4,
    st: [1, 0, 10, 2, 3],
    price: 55000,
    desc: "Gulfstream G650'nin motoru. 24 titanyum palalı fan.",
  },
  {
    id: 'j79',
    n: 'GE J79-17',
    mk: 'ABD',
    k: 'j',
    kN: 52.8,
    ab: 79.6,
    m: 1750,
    d: 0.99,
    l: 5.3,
    bpr: 0,
    smk: 1,
    st: [0, 0, 17, 3, 0],
    price: 45000,
    desc: "F-4 Phantom'un motoru. Uluyarak çalışır, arkasında kara duman bırakır.",
  },
  {
    id: 'cfm56',
    n: 'CFM56-7B27',
    mk: 'Fransa ve ABD',
    k: 'j',
    kN: 121.4,
    m: 2386,
    d: 1.55,
    l: 2.5,
    bpr: 5.1,
    st: [1, 3, 9, 1, 4],
    price: 70000,
    desc: "Boeing 737-800'ün motoru. Dünyanın en çok uçan jet motoru ailesi.",
  },
  {
    id: 'oly',
    n: 'Olympus 593',
    mk: 'İngiltere ve Fransa',
    k: 'j',
    kN: 139,
    ab: 169,
    m: 3175,
    d: 1.21,
    l: 4.04,
    bpr: 0,
    smk: 0.6,
    st: [0, 7, 7, 1, 1],
    price: 85000,
    desc: "Concorde'u ses hızının iki katına çıkaran motor.",
  },
  {
    id: 'f110',
    n: 'GE F110-129',
    mk: 'ABD',
    k: 'j',
    kN: 76.3,
    ab: 131,
    m: 1805,
    d: 1.18,
    l: 4.62,
    bpr: 0.76,
    st: [3, 0, 9, 1, 2],
    price: 92500,
    desc: "F-16'nın motoru; Eskişehir'de TEI de üretti. Art yakıcısı gece mavi mor yanar.",
  },
  {
    id: 'f404',
    n: 'GE F404-102',
    mk: 'ABD',
    k: 'j',
    kN: 48.9,
    ab: 78.7,
    m: 1036,
    d: 0.89,
    l: 3.91,
    bpr: 0.34,
    st: [3, 0, 7, 1, 1],
    price: 60000,
    desc: "Hürjet'in motoru. Küçük, hafif, art yakıcılı.",
  },
  {
    id: 'ej200',
    n: 'Eurojet EJ200',
    mk: 'Avrupa',
    k: 'j',
    kN: 60,
    ab: 90,
    m: 988,
    d: 0.74,
    l: 3.99,
    bpr: 0.4,
    st: [3, 0, 5, 1, 1],
    price: 95000,
    desc: "Eurofighter Typhoon'un motoru. Hafifliğine göre çok sert iter.",
  },
  {
    id: 'cf6',
    n: 'GE CF6-80C2',
    mk: 'ABD',
    k: 'j',
    kN: 258,
    m: 4386,
    d: 2.36,
    l: 4.09,
    bpr: 5.1,
    st: [1, 4, 14, 2, 5],
    price: 100000,
    desc: "Boeing 747-400'ün motoru. Uçak dört tanesiyle kalkar.",
  },
  {
    id: 'f119',
    n: 'P&W F119-100',
    mk: 'ABD',
    k: 'j',
    kN: 116,
    ab: 156,
    m: 1770,
    d: 1.17,
    l: 5.16,
    bpr: 0.3,
    st: [3, 0, 6, 1, 1],
    price: 130000,
    desc: "F-22 Raptor'un motoru. Art yakıcı açmadan ses hızını geçirir.",
  },
  {
    id: 'trent900',
    n: 'Rolls-Royce Trent 900',
    mk: 'İngiltere',
    k: 'j',
    kN: 340,
    m: 6246,
    d: 2.95,
    l: 5.48,
    bpr: 8.6,
    st: [1, 8, 6, 1, 5],
    price: 120000,
    desc: "Airbus A380'in motoru. Dört tanesi 570 tonu kaldırır.",
  },
  {
    id: 'xwb',
    n: 'Rolls-Royce Trent XWB-97',
    mk: 'İngiltere',
    k: 'j',
    kN: 431,
    m: 7550,
    d: 3.0,
    l: 5.81,
    bpr: 9.6,
    st: [1, 8, 6, 1, 8],
    price: 150000,
    desc: "Airbus A350-1000'in motoru. Fanı üç metre.",
  },
  {
    id: 'ge90',
    n: 'GE90-115B',
    mk: 'ABD',
    k: 'j',
    kN: 514,
    m: 8762,
    d: 3.25,
    l: 7.29,
    bpr: 9,
    st: [1, 4, 9, 2, 6],
    price: 190000,
    desc: "Boeing 777'nin motoru: 52 ton itki. Tek başına bir Cessna sürüsünü kaldırır.",
  },
];
const engById = (id) => ENG.find((e) => e.id === id) || ENG[2];
const KIND = { e: 'Elektrikli', b: 'Boxer', i: 'Sıra dizel', r: 'Yıldız', v: 'V12', t: 'Turboprop', j: 'Jet' };
const ekind = (E) =>
  E.k === 'j'
    ? E.bpr > 1
      ? 'Turbofan'
      : E.ab
        ? 'Art yakıcılı jet'
        : 'Turbojet'
    : E.k === 't'
      ? 'Turboprop' + (E.cr ? ', çift pervane' : '')
      : E.k === 'e'
        ? 'Elektrik motoru'
        : { b: 'Boxer', i: 'Sıra tipi dizel', r: 'Yıldız', v: 'V tipi' }[E.k] + ', ' + E.cyl + ' silindir';
const epower = (E) => (E.k === 'j' ? fmt((E.ab || E.kN) * 101.97) + ' kg itki' : fmt(E.kW * 1.3596) + ' bg');
// motor parçaları: her motora ayrı alınır, o motorun takılı olduğu her uçakta çalışır
const MODS = {
  p: [
    { k: 'filtre', name: 'Büyük hava filtresi', desc: 'Motor daha rahat nefes alır.', pct: 0.04, mul: 0.12 },
    { k: 'emme', name: 'Emme manifoldu', desc: 'Geniş ve kısa emme yolları.', pct: 0.06, mul: 0.2 },
    { k: 'turbo', name: 'Turbo', desc: 'Yüksekte incelen havayı bastırır, güç düşmez.', pct: 0.12, mul: 0.4 },
    { k: 'egz', name: 'Düz egzoz', desc: 'Daha çok güç, daha çok ses.', pct: 0.05, mul: 0.15 },
  ],
  t: [
    { k: 'filtre', name: 'Geniş hava alığı', desc: 'Kompresöre daha çok hava girer.', pct: 0.04, mul: 0.12 },
    { k: 'kanat', name: 'Tek kristal türbin palaları', desc: 'Daha sıcak yanmaya dayanır.', pct: 0.1, mul: 0.35 },
    { k: 'yanma', name: 'Yeni yanma odası', desc: 'Yakıt daha düzgün yanar.', pct: 0.06, mul: 0.2 },
    { k: 'fadec', name: 'FADEC bilgisayarı', desc: 'Motoru saniyede yüzlerce kez ayarlar.', pct: 0.05, mul: 0.15 },
  ],
  e: [
    { k: 'sogutma', name: 'Sıvı soğutma', desc: 'Isınmadan sürekli tam güç.', pct: 0.05, mul: 0.15 },
    { k: 'hucre', name: 'Yeni nesil pil', desc: 'Aynı enerji, üçte bir hafif pil.', pct: 0.03, mul: 0.4, bat: 0.67 },
    { k: 'inverter', name: 'Silisyum karbür inverter', desc: 'Daha az kayıp, daha çok güç.', pct: 0.08, mul: 0.25 },
  ],
};
const modsFor = (E) => MODS[E.k === 'e' ? 'e' : 'tj'.includes(E.k) ? 't' : 'p'];
const modCost = (E, m) => Math.round((400 + E.price * m.mul) / 50) * 50;
const modsOf = (id) => obj(save.mods[id]);

// ---------- kayıt
const SAVE_KEY = 'yanik-lastik-v1'; // eski anahtar korunur, kayıtlar kaybolmaz
const START = 25000,
  BONUS = 10000;
function defaultSave() {
  return {
    v: 2,
    t: 0,
    v7: 1,
    v8: 1,
    hc: 0,
    money: START,
    nick: 'Pilot ' + (100 + Math.floor(Math.random() * 900)),
    codes: [],
    admin: false,
    seen: {},
    set: defaultSet(),
    planes: { c172: true },
    plane: 'c172',
    eng: {},
    mods: {},
    fits: {},
    tlz: {}, // TL puanla alınanlar
    dep: {},
    keys: {},
    fset: { inv: false, pro: false, sade: true, oto: true, arc: false, rk: -1, ry: 'oto', tb: 'oto', gfx: true, wx: 'sakin', tod: 'gun', mouse: false, al: true, dep: '', arr: '' },
    gorev: {},
    tel: {},
    sir: {},
    sv: {}, // savaş pilotu: ülke, puan, parçalar, sefer
    fstat: { time: 0, land: 0, best: 0, top: 0, topN: '', alt: 0, altN: '', gmax: 0, mach: 0, km: 0, takla: 0, loop: 0, xp: 0 },
  };
}
function defaultSet() {
  const touch = window.matchMedia && matchMedia('(pointer:coarse)').matches;
  return {
    gp: touch ? 'orta' : 'yuksek',
    gfx: touch ? 'medium' : 'high',
    fx: { ao: 0, bl: 0, hz: 0, sh: 0, cn: 0, ssr: 0, mist: 0, blur: 0 },
    cz: '2k',
    dyn: true,
    fps: false,
    cap: 0,
    unit: 'av',
    dil: 'tr',
    lab: 'or',
    msens: 1,
    ksens: 1,
    dk: 1,
    shake: true,
    vEng: 0.9,
    vSfx: 0.9,
    vMus: 0.5,
    sound: true,
    music: true,
    radio: true,
  };
}
const all = () => save.admin;
const OLDP = { serce: 'c172', zipkin: 'hurkus', turna: 'b350', doruk: 'g650', yildirim: 'f16', albatros: 'b738' };
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const num = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
function normalizeSave(r) {
  const s = defaultSave();
  r = obj(r);
  const old = !r.v8;
  s.t = num(r.t, 0);
  s.admin = r.admin === true;
  s.money = Math.max(old ? START : 0, num(r.money, START));
  s.hc = old ? 0 : clamp(num(r.hc, 0) | 0, 0, 2);
  if (typeof r.nick === 'string' && r.nick.trim()) s.nick = cleanNick(r.nick).replace(/^Sürücü/, 'Pilot');
  for (const k of ['seen', 'planes'].concat(old ? [] : ['eng', 'mods', 'fits', 'tlz', 'dep', 'keys', 'gorev', 'tel', 'sir', 'sv'])) s[k] = Object.assign(s[k], obj(r[k]));
  s.planes.c172 = true;
  if (Array.isArray(r.codes)) s.codes = r.codes.filter((x) => typeof x === 'string').slice(0, 40);
  for (const k in s.fstat) {
    const v = obj(r.fstat)[k];
    if (typeof v === typeof s.fstat[k]) s.fstat[k] = v;
  }
  for (const k in s.fset) if (typeof obj(r.fset)[k] === typeof s.fset[k]) s.fset[k] = r.fset[k];
  // oyun her açılışta gündüz ve açık havada başlar
  s.fset.tod = 'gun';
  if (!['acik', 'sakin'].includes(s.fset.wx)) s.fset.wx = 'sakin';
  for (const o in OLDP)
    if (s.planes[o] != null) {
      s.planes[OLDP[o]] = s.planes[o];
      delete s.planes[o];
    }
  if (old)
    for (const id in obj(r.fpaint)) if (r.fpaint[id]) s.fits[OLDP[id] || id] = { col: { paint: r.fpaint[id], pt: r.fpaint[id], pn: r.fpaint[id] } };
  {
    const p = OLDP[r.plane] || r.plane;
    if (PLANES.some((x) => x.id === p) && (s.admin || s.planes[p])) s.plane = p;
  }
  const q = obj(r.set),
    t = s.set;
  for (const k in t) if (typeof q[k] === typeof t[k]) t[k] = q[k];
  if (!['ultra', 'high', 'medium', 'low'].includes(t.gfx)) t.gfx = 'medium';
  // eski kayıtta yalnız dört ayar vardı; adı yeni listeye çevrilir
  if (typeof q.gp !== 'string' || !GPR[t.gp]) t.gp = { low: 'dusuk', medium: 'orta', high: 'yuksek', ultra: 'ultra' }[t.gfx];
  for (const k of ['ao', 'bl', 'hz', 'sh', 'cn', 'ssr', 'mist', 'blur']) t.fx[k] = num(obj(q.fx)[k], 0) ? 1 : 0;
  return s;
}
function cleanNick(s) {
  return (
    String(s)
      .replace(/[\u0000-\u001f<>]/g, '')
      .trim()
      .slice(0, 16) || 'Pilot'
  );
}
let save = defaultSave();
const planeById = (id) => PLANES.find((p) => p.id === id) || PLANES[0];
const hasPlane = (id) => all() || !!save.planes[id];
const hasEng = (id) => all() || !!save.eng[id] || PLANES.some((p) => p.e === id && save.planes[p.id]);
const hasMod = (eid, k) => !!modsOf(eid)[k];
// oyuncunun ek motorları: [motor, x, y, z, bağ x, bağ y, bağ z] (x ileri, y sola, z yukarı; metre). Bozuk kayıt atılır.
const EKN = 100;
const ekTemiz = (L) =>
  Array.isArray(L)
    ? L.filter((e) => Array.isArray(e) && e.length === 7 && ENG.some((q) => q.id === e[0]) && e.slice(1).every((v) => typeof v === 'number' && Math.abs(v) < 60)).slice(0, EKN)
    : [];
// uçağın ayarları: motor, güç, yük, renk, desen, yazı, ek motorlar
const tavan = () => (save.admin ? 300 : save.tlz.guc ? 130 : 100); // en çok motor gücü
function fitOf(id) {
  const P = planeById(id),
    f = obj(save.fits[id]),
    tx = obj(f.tx),
    ek = ekTemiz(f.ek);
  return {
    ek,
    ana: f.ana !== false || !ek.length, // fabrika yerindeki motor; başka motor yoksa sökülemez
    den: f.den !== false, // otomatik denge
    eng: ENG.some((e) => e.id === f.eng) ? f.eng : P.e,
    pw: clamp(num(f.pw, save.tlz.guc ? 130 : 100), 10, tavan()),
    fuel: clamp(num(f.fuel, P.f0), 5, 100),
    dep: clamp(num(f.dep, 0) | 0, 0, save.admin ? DEPO.length : clamp(num(save.dep[id], 0) | 0, 0, DEPO.length)),
    load: clamp(num(f.load, P.p0), 0, 100),
    sens: clamp(num(f.sens, 100), 50, 150),
    col: obj(f.col),
    pat: num(f.pat, 0) | 0,
    fin: f.fin === 4 && !save.tlz.altin ? 0 : num(f.fin, 0) | 0,
    smk: f.smk === 'kusak' && !save.tlz.duman ? '' : f.smk || '',
    tx: Object.assign({ body: P.tx || '', tail: '', nose: '', reg: '', font: 0, size: 1, c: '', flag: true }, tx),
  };
}
function setFit(id, k, v) {
  const f = (save.fits[id] = obj(save.fits[id]));
  f[k] = v;
  Store.changed();
}
// ek yakıt depoları: k fabrika deposuna oranla ek yakıt
const DEPO = [
  { n: 'Küçük ek depo', d: 'Menzil yaklaşık üçte bir uzar.', k: 0.35, p: 0.1 },
  { n: 'Orta ek depo', d: 'Uzun yol için ideal.', k: 0.7, p: 0.16 },
  { n: 'Büyük ek depo', d: 'Yakıtı iki katından fazlaya çıkarır, kıtalar arası uçulur.', k: 1.2, p: 0.24 },
];
const depoP = (P, i) => Math.round((800 + P.price * DEPO[i].p) / 100) * 100;
const capOf = (P, f) => P.cap * (1 + (f.dep ? DEPO[f.dep - 1].k : 0));
const depoM = (P, f) => (f.dep ? P.cap * DEPO[f.dep - 1].k * 0.055 : 0); // boş deponun ağırlığı
const factory = (id) => ({
  eng: planeById(id).e,
  pw: 100,
  fuel: planeById(id).f0,
  load: planeById(id).p0,
  sens: 100,
  col: {},
  pat: 0,
  fin: 0,
  smk: '',
  ek: [],
  ana: true,
  den: true,
  tx: { body: planeById(id).tx || '', tail: '', nose: '', reg: '', font: 0, size: 1, c: '', flag: true },
  stock: 1,
});

// ---------- birimler: havacılık (knot, feet, feet/dakika) ya da metrik
const UN = {
  get av() {
    return save.set.unit !== 'km';
  },
  spd(v) {
    return v * (this.av ? 1.94384 : 3.6);
  },
  alt(m) {
    return m * (this.av ? 3.28084 : 1);
  },
  vs(v) {
    return v * (this.av ? 196.85 : 1);
  },
  get s() {
    return this.av ? 'kt' : 'km/sa';
  },
  get h() {
    return this.av ? 'ft' : 'm';
  },
  get v() {
    return this.av ? 'ft/dk' : 'm/sn';
  },
  S(v) {
    return fmt(this.spd(v)) + ' ' + this.s;
  },
  H(m) {
    return fmt(this.av ? Math.round(this.alt(m) / 10) * 10 : m) + ' ' + this.h;
  },
  D(m) {
    return this.av
      ? (m / 1852).toFixed(1).replace('.', ',') + ' NM'
      : m > 950
        ? (m / 1000).toFixed(1).replace('.', ',') + ' km'
        : Math.round(m) + ' m';
  },
};
// ---------- tuşlar: hepsi Ayarlar'dan değiştirilebilir
const KEYS = [
  [
    'Uçuş kumandaları',
    [
      ['pdn', 'Burun aşağı', 'KeyW'],
      ['pup', 'Burun yukarı', 'KeyS'],
      ['rl', 'Sola yatış', 'KeyA'],
      ['rr', 'Sağa yatış', 'KeyD'],
      ['yl', 'Sol pedal (rudder)', 'KeyQ'],
      ['yr', 'Sağ pedal (rudder)', 'KeyE'],
      ['tdn', 'Trim burun aşağı', 'Home'],
      ['tup', 'Trim burun yukarı', 'End'],
      ['mouse', 'Fareyle uçuş aç/kapat', 'KeyM'],
    ],
  ],
  [
    'Motor',
    [
      ['up', 'Gaz artır', 'KeyR'],
      ['dn', 'Gaz azalt', 'KeyF'],
      ['max', 'TOGA (tam güç)', 'Digit0'],
      ['idle', 'Gaz rölanti', 'Digit9'],
      ['rev', 'Ters itki (reverse)', 'KeyZ'],
      ['auto', 'Otomatik start', 'KeyI'],
    ],
  ],
  [
    'Sistemler',
    [
      ['gear', 'İniş takımı', 'KeyG'],
      ['flap', 'Flap bir kademe aç', 'KeyV'],
      ['flapu', 'Flap bir kademe kapat', 'KeyB'],
      ['brake', 'Fren / spoiler', 'Space'],
      ['park', 'Park freni', 'KeyN'],
      ['ap', 'Otopilot', 'KeyT'],
      ['land', 'İniş ışıkları', 'KeyL'],
      ['smoke', 'Gösteri dumanı', 'KeyJ'],
      ['prs', 'Fren paraşütü (jet)', 'Backspace'],
      ['sys', 'Sistem paneli', 'KeyO'],
    ],
  ],
  [
    'Görüş ve oyun',
    [
      ['cam', 'Kamera değiştir', 'KeyC'],
      ['v6', 'Sinema kamerası', 'Digit6'],
      ['v1', 'Kokpit', 'Digit1'],
      ['v2', 'Dış kamera', 'Digit2'],
      ['v3', 'Kanat', 'Digit3'],
      ['v4', 'Kule', 'Digit4'],
      ['v5', 'Yolcu koltuğu', 'Digit5'],
      ['v7', 'Motor kamerası', 'Numpad7'],
      ['v8', 'İniş takımı kamerası', 'Numpad8'],
      ['v9', 'Serbest kamera', 'Numpad9'],
      ['tw', 'Zamanı hızlandır', 'KeyX'],
      ['hrt', 'Dünya haritası (serbest uçuş)', 'Enter'],
      ['help', 'Tuş listesi', 'KeyH'],
      ['hud', 'Göstergeleri gizle', 'KeyU'],
      ['pause', 'Duraklat', 'KeyP'],
      ['full', 'Tam ekran', 'KeyK'],
    ],
  ],
];
const KDEF = {},
  KNAME = {};
for (const [, L] of KEYS)
  for (const [k, n, c] of L) {
    KDEF[k] = c;
    KNAME[k] = n;
  }
const keyOf = (k) => (typeof save.keys[k] === 'string' ? save.keys[k] : KDEF[k]);
const keyTxt = (c) =>
  ({
    Space: 'Boşluk',
    ShiftLeft: 'Sol Shift',
    ShiftRight: 'Sağ Shift',
    ControlLeft: 'Sol Ctrl',
    ControlRight: 'Sağ Ctrl',
    AltLeft: 'Alt',
    Enter: 'Enter',
    Tab: 'Tab',
    Backspace: 'Sil',
    Home: 'Home',
    End: 'End',
    PageUp: 'PgUp',
    PageDown: 'PgDn',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ArrowLeft: '←',
    ArrowRight: '→',
    '': '—',
  })[c] ||
  String(c)
    .replace(/^Key|^Digit/, '')
    .replace(/^Numpad/, 'Num ');

const Store = {
  ref: null,
  ok: false,
  busy: false,
  again: false,
  timer: 0,
  db: null,
  uid: null,
  boardLast: '',
  fresh: false,
  local() {
    try {
      const r = localStorage.getItem(SAVE_KEY);
      return r ? JSON.parse(r) : null;
    } catch (e) {
      return null;
    }
  },
  changed() {
    save.t = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch (e) {
      /* yok */
    }
    if (!this.ok) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), 700);
  },
  async flush() {
    if (!this.ok || !this.ref) return;
    if (this.busy) {
      this.again = true;
      return;
    }
    this.busy = true;
    try {
      await this.ref.set(JSON.parse(JSON.stringify(save)));
    } catch (e) {
      /* bulut yok: cihazda kalır */
    }
    const F = save.fstat,
      row = {
        game: 'ucus',
        nick: save.nick,
        top: Math.round(F.top),
        topN: F.topN,
        alt: Math.round(F.alt),
        altN: F.altN,
        land: Math.round(F.best),
        admin: !!save.admin,
      },
      k = JSON.stringify(row);
    if (k !== this.boardLast) {
      try {
        await this.db.doc('board/' + this.uid).set(Object.assign({ t: Date.now() }, row));
        this.boardLast = k;
      } catch (e) {
        /* yok */
      }
    }
    this.busy = false;
    if (this.again) {
      this.again = false;
      this.flush();
    }
  },
  async board() {
    if (!this.db) return null;
    const col = this.db.collection('board'),
      q = typeof col.limit === 'function' ? col.limit(300) : col;
    const sn = await Promise.race([q.get(), new Promise((_, j) => setTimeout(() => j(new Error('zaman aşımı')), 9000))]);
    return sn.docs.map((d) => Object.assign({ id: d.id, me: d.id === this.uid }, d.data())).filter((r) => r.game === 'ucus');
  },
  async connect(adopt) {
    const C = window.claude;
    if (!C || typeof C.use !== 'function') return;
    try {
      const [db, user] = await Promise.all([C.use('db'), C.use('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      this.db = db;
      this.uid = id;
      this.ref = db.doc('data/users/' + id + '/drift');
    } catch (e) {
      return;
    }
    for (let k = 0; k < 4; k++) {
      let sn = null;
      try {
        sn = await Promise.race([this.ref.get(), new Promise((_, j) => setTimeout(() => j(new Error('z')), 9000))]);
      } catch (e) {
        sn = null;
      }
      if (sn && (sn.exists || !(sn.metadata && sn.metadata.fromCache))) {
        this.ok = true;
        if (sn.exists) {
          const r = normalizeSave(sn.data());
          if (this.fresh || r.t > save.t) adopt(r);
          else if (save.t > r.t) this.flush();
        } else if (save.t) this.flush();
        return;
      }
      await new Promise((r) => setTimeout(r, 4000 * (k + 1)));
    }
  },
};
