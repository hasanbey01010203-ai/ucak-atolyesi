// =====================================================================
//  SAVAŞ UÇAKLARI: beş pervaneli, on jet. Uçuş verileri, ülke boyaları, işaretler ve gerektikçe inen modeller.
// =====================================================================
// ---------- ülkeler: k renk, y ağaç sırası (önce gelen ilk uçak), as pilotların adı
const SULKE = {
  tr: { n: 'Türkiye', hk: 'Türk Hava Kuvvetleri', kd: 'ŞAHİN', y: ['spit', 'f86', 'f104', 'f4', 'f16', 'hurjet', 'kaan'], r: '#d8141c' },
  us: { n: 'ABD', hk: 'ABD Hava Kuvvetleri', kd: 'EAGLE', y: ['p51', 'f86', 'f104', 'f4', 'f16', 'f15'], r: '#2a4a8c' },
  gb: { n: 'İngiltere', hk: 'Kraliyet Hava Kuvvetleri', kd: 'LION', y: ['spit', 'hunter', 'f4', 'typh'], r: '#1b3a7a' },
  de: { n: 'Almanya', hk: 'Alman Hava Kuvvetleri', kd: 'ADLER', y: ['bf109', 'f86', 'f104', 'f4', 'mig29', 'typh'], r: '#4a4d52' },
  ru: { n: 'Sovyetler Birliği', hk: 'Sovyet Hava Kuvvetleri', kd: 'SOKOL', y: ['yak3', 'mig15', 'mig21', 'mig29', 'su27'], r: '#b3141b' },
  jp: { n: 'Japonya', hk: 'Japon Hava Kuvvetleri', kd: 'HAYABUSA', y: ['a6m', 'f86', 'f104', 'f4', 'f15'], r: '#c8102e' },
};
const SV = { on: false, D: {}, P: {} }; // savaş modu ve uçak deposu
const SVU = ['p51', 'spit', 'bf109', 'yak3', 'a6m', 'f86', 'mig15', 'hunter', 'f104', 'mig21', 'f4', 'mig29', 'f15', 'typh', 'su27'];
const SAVASCI = [...SVU, 'f16', 'hurjet', 'kaan'];
// uçağın hangi ülkenin boyasıyla uçtuğu: seçtiğin ülkede varsa o, yoksa kendi ülkesi
const ANAU = { p51: 'us', spit: 'gb', bf109: 'de', yak3: 'ru', a6m: 'jp', f86: 'us', mig15: 'ru', hunter: 'gb', f104: 'us', mig21: 'ru', f4: 'us', mig29: 'ru', f15: 'us', typh: 'gb', su27: 'ru', f16: 'tr', hurjet: 'tr', kaan: 'tr' };
const ulkeOf = (id) => {
  if (SV.zor && SV.zor[id]) return SV.zor[id]; // görüntü denemesi
  const u = save.sv && save.sv.u;
  return u && SULKE[u] && SULKE[u].y.includes(id) ? u : ANAU[id] || 'tr';
};
{
  const M = (id, n, mk, k, o, price, desc) => Object.assign({ id, n, mk, k, price, desc }, o),
    V12 = { k: 'v', cyl: 12, red: 2800 };
  ENG.push(
    M('db605', 'Daimler-Benz DB 605A', 'Almanya', 'v', { ...V12, kW: 1085, m: 756, d: 0.77, l: 2.3, D: 3.0, nb: 3, rpm: 1660, cc: 35.7, tc: 0.62 }, 18500, "Bf 109'un ters V12 motoru. Yakıtı silindire doğrudan püskürtür."),
    M('vk105', 'Klimov VK-105PF2', 'Sovyetler Birliği', 'v', { ...V12, kW: 926, m: 620, d: 0.78, l: 2.03, D: 3.0, nb: 3, rpm: 1650, red: 2700, cc: 35.1, tc: 0.78 }, 16500, "Yak-3'ün motoru. Alçakta çok güçlü, bakımı kolay."),
    M('sakae', 'Nakajima Sakae 21', 'Japonya', 'r', { kW: 831, m: 590, d: 1.15, l: 1.6, D: 3.05, nb: 3, rpm: 1590, red: 2750, cyl: 14, cc: 27.9, tc: 0.72 }, 15000, "Zero'nun 14 silindirli yıldız motoru. Az yakar, uzağa götürür."),
    M('j47', 'GE J47-GE-27', 'ABD', 'j', { kN: 26.3, m: 1160, d: 0.99, l: 3.7, bpr: 0, smk: 0.4, st: [0, 0, 12, 1, 0] }, 24000, "F-86 Sabre'nin motoru. Dünyada en çok üretilen turbojetlerden."),
    M('vk1', 'Klimov VK-1', 'Sovyetler Birliği', 'j', { kN: 26.5, m: 872, d: 1.27, l: 2.6, bpr: 0, smk: 0.5, st: [0, 0, 1, 1, 0] }, 23000, "MiG-15'in motoru. Kısa, şişman ve çok sağlam."),
    M('avon', 'Rolls-Royce Avon 203', 'İngiltere', 'j', { kN: 45.2, m: 1310, d: 1.07, l: 3.2, bpr: 0, smk: 0.4, st: [0, 0, 15, 2, 0] }, 36000, "Hunter'ın motoru. Comet yolcu uçağını da uçurdu."),
    M('r25', 'Tumanski R-25', 'Sovyetler Birliği', 'j', { kN: 40.2, ab: 69.6, m: 1212, d: 0.91, l: 4.6, bpr: 0, smk: 0.6, st: [0, 3, 5, 1, 1] }, 47000, "MiG-21bis'in motoru. Art yakıcısı kısa süre daha da sert iter."),
    M('rd33', 'Klimov RD-33', 'Sovyetler Birliği', 'j', { kN: 49.4, ab: 81.3, m: 1055, d: 1.04, l: 4.23, bpr: 0.49, smk: 0.5, st: [4, 0, 9, 1, 1] }, 66000, "MiG-29'un motoru. Dumanıyla uzaktan tanınır."),
    M('al31', 'Satürn AL-31F', 'Sovyetler Birliği', 'j', { kN: 74.5, ab: 122.6, m: 1530, d: 1.28, l: 4.99, bpr: 0.57, st: [4, 0, 9, 1, 1] }, 91000, "Su-27'nin motoru. Dik tırmanışta bile hızlandırır."),
    M('f100', 'P&W F100-PW-220', 'ABD', 'j', { kN: 64.9, ab: 105.7, m: 1467, d: 1.18, l: 4.9, bpr: 0.6, st: [3, 0, 10, 2, 2] }, 86000, "F-15 Eagle'ın motoru. İki tanesi uçağı füze gibi tırmandırır."),
  );
  // id, motor, adet, ad, kısa ad, tür, fiyat, boy, kanat, yükseklik, kütle, yakıt, faydalı yük, vs, vs0, deniz seviyesi hızı m/sn, en yüksek km/sa, itki, art yakıcı, pervane gücü, yatış, G, açıklama
  const U = [
    ['p51', 'merlin', 1, 'P-51D Mustang', 'P-51D', 'Pervaneli savaş uçağı · 1944', 20000, 9.83, 11.28, 4.08, 4175, 730, 900, 44.7, 41, 164, 703, 0, 0, 231, 1.8, 7.5, 'Altı ağır makineli, uzun menzil, yüksek hız. Dalışta kimse yetişemez.'],
    ['spit', 'merlin', 1, 'Spitfire Mk IX', 'Spitfire', 'Pervaneli savaş uçağı · 1942', 20000, 9.47, 11.23, 3.86, 3350, 300, 450, 40, 36, 150, 656, 0, 0, 288, 1.8, 7.5, 'Elips kanatlı efsane. Dar dönüşte en iyisi; Türkiye de uçurdu.'],
    ['bf109', 'db605', 1, 'Messerschmitt Bf 109 G-6', 'Bf 109 G-6', 'Pervaneli savaş uçağı · 1943', 19000, 8.95, 9.92, 3.4, 3150, 300, 400, 43, 39, 147, 640, 0, 0, 282, 1.7, 7.5, 'Küçük, sert ve iyi tırmanır. Topu burnunun tam ortasından ateş eder.'],
    ['yak3', 'vk105', 1, 'Yakovlev Yak-3', 'Yak-3', 'Pervaneli savaş uçağı · 1944', 18500, 8.5, 9.2, 2.42, 2690, 270, 200, 42, 38, 157, 655, 0, 0, 278, 2.0, 7.5, 'Savaşın en hafif avcısı. Alçakta çok çevik.'],
    ['a6m', 'sakae', 1, 'Mitsubishi A6M5 Zero', 'A6M5 Zero', 'Pervaneli savaş uçağı · 1943', 18000, 9.12, 11, 3.5, 2740, 430, 250, 33, 29, 130, 565, 0, 0, 249, 1.6, 7, 'Tüy gibi hafif. Dönüşte yakalanmaz ama zırhı yoktur.'],
    ['f86', 'j47', 1, 'F-86F Sabre', 'F-86F', 'İlk jetler · 1951', 40000, 11.44, 11.31, 4.47, 6900, 1300, 900, 56, 50, 307, 1106, 3.81, 0, 0, 2.8, 7.5, "Ok kanatlı ilk büyük avcı. 1954'ten sonra Türk göklerinde de uçtu."],
    ['mig15', 'vk1', 1, 'MiG-15bis', 'MiG-15', 'İlk jetler · 1950', 39000, 10.1, 10.08, 3.7, 5044, 1170, 200, 54, 48, 299, 1076, 5.25, 0, 0, 2.3, 8, 'Küçük, hafif ve iyi tırmanır. 37 mm topu tek vuruşta yıkar.'],
    ['hunter', 'avon', 1, 'Hawker Hunter F.6', 'Hunter', 'İlk jetler · 1956', 44000, 13.98, 10.26, 4.01, 8050, 1500, 1300, 57, 50, 318, 1150, 5.6, 0, 0, 2.7, 7.5, 'Dört 30 mm topu olan zarif jet. Sesin hemen altında uçar.'],
    ['f104', 'j79', 1, 'F-104G Starfighter', 'F-104G', 'Ses üstü · 1960', 62000, 16.66, 6.63, 4.09, 9800, 2650, 1800, 88, 80, 408, 2330, 5.39, 2.73, 0, 3.4, 7, 'İnsanlı füze. Kanadı bıçak gibi ince; hızlı ama zor döner.'],
    ['mig21', 'r25', 1, 'MiG-21bis', 'MiG-21', 'Ses üstü · 1972', 60000, 14.1, 7.15, 4.13, 8700, 2250, 1300, 75, 70, 361, 2175, 4.62, 3.38, 0, 3.3, 8, 'Üçgen kanatlı hafif avcı. Dünyada en çok üretilen ses üstü jet.'],
    ['f4', 'j79', 2, 'F-4E Phantom II', 'F-4E', 'Ses üstü · 1968', 72000, 19.2, 11.71, 5.0, 18800, 5000, 4000, 77, 69, 405, 2370, 5.62, 2.85, 0, 2.7, 7.5, 'İki motorlu, iki kişilik dev. Güçlü, sağlam ve bol füzeli.'],
    ['mig29', 'rd33', 2, 'MiG-29', 'MiG-29', 'Dördüncü nesil · 1983', 98000, 17.32, 11.36, 4.73, 14900, 3400, 2000, 63, 57, 416, 2400, 6.63, 4.28, 0, 3.8, 9, 'Yakın dövüş ustası. Burnunu herkesten çabuk çevirir.'],
    ['f15', 'f100', 2, 'F-15C Eagle', 'F-15C', 'Dördüncü nesil · 1979', 110000, 19.43, 13.05, 5.63, 19400, 5200, 4000, 62, 57, 411, 2650, 6.69, 4.2, 0, 3.8, 9, 'Yüzden fazla hava zaferi, sıfır kayıp. Göğün kartalı.'],
    ['typh', 'ej200', 2, 'Eurofighter Typhoon', 'Typhoon', 'Dördüncü nesil · 2003', 125000, 15.96, 10.95, 5.28, 15500, 4500, 3000, 58, 52, 425, 2495, 7.74, 3.87, 0, 4.1, 9, "Avrupa'nın üçgen kanatlı avcısı. Ön kanadı onu çok çevik yapar."],
    ['su27', 'al31', 2, 'Suhoy Su-27', 'Su-27', 'Dördüncü nesil · 1985', 115000, 21.9, 14.7, 5.93, 23000, 5600, 4000, 61, 55, 389, 2500, 6.48, 4.18, 0, 3.7, 9, 'Büyük ama akıl almaz çevik. Havada durur gibi dönebilir.'],
  ];
  // id: CL, stall açısı, titreşen Mach, elle dönüş: yatış hızı, gecikme, burun uyumu
  const Q = {
    p51: [1.45, 16, 0.76, 2.9, 0.12, 10, 7],
    spit: [1.5, 17, 0.8, 2.7, 0.12, 11.5, 7],
    bf109: [1.5, 16, 0.75, 2.5, 0.12, 10.5, 7],
    yak3: [1.45, 16, 0.74, 3.2, 0.1, 11.5, 7],
    a6m: [1.5, 17, 0.68, 2.3, 0.12, 12.5, 7],
    f86: [1.4, 18, 0.91, 3.9, 0.09, 11, 7],
    mig15: [1.4, 18, 0.9, 3.1, 0.1, 11, 7],
    hunter: [1.35, 18, 0.92, 3.8, 0.09, 11, 7],
    f104: [1.2, 17, 0.95, 4.6, 0.08, 9.5, 7],
    mig21: [1.25, 22, 0.95, 4.2, 0.08, 10.5, 7],
    f4: [1.3, 20, 0.93, 3.6, 0.1, 10, 6.6],
    mig29: [1.6, 28, 0.95, 4.8, 0.08, 14, 7.8],
    f15: [1.6, 26, 0.95, 4.8, 0.08, 13, 7.6],
    typh: [1.6, 27, 0.95, 5.3, 0.07, 14.5, 8],
    su27: [1.65, 30, 0.95, 4.7, 0.08, 14, 7.6],
  };
  for (const [id, e, ne, name, s, kind, price, L, W, H, m, cap, pl, vs, vs0, vmax, top, T, ab, P, roll, n, desc] of U) {
    const v = P > 0,
      q = Q[id];
    PLANES.push({ id, sv: 1, mil: 1, fi: 1, jt: v ? 0 : 1, e, ne, cap, pl, mt: m + pl, f0: 100, p0: 0, ty: s.replace(/[ -]/g, ''), oew: m - cap, tx: '', name, s, kind, price, L, W, H, kg: m, vs, vs0, vmax, top, T, ...(ab ? { ab } : {}), ...(v ? { P } : {}), roll, n, bank: 80, snd: v ? 'p' : 'f', pax: 0, c: ['#8f979c', '#4c545c', '#8f979c'], desc });
    FA[id] = { m, CL: q[0], as: q[1], a0: v ? -2 : -1, Gm: v ? 0.05 : 0.04, iz: id === 'f104' ? 1.25 : 0, Cma: v ? -0.5 : -0.2, Md: q[2], sp: v ? 2.4 : 0, fbw: 1, kr: q[6], pr: q[3], pt: q[4], yt: q[5], ng: -2, ya: 1 };
  }
}
Object.assign(RMAX, { p51: 1.7, spit: 1.63, bf109: 1.5, yak3: 1.5, a6m: 1.52, f86: 1.3, mig15: 1.2, hunter: 1.2, f104: 1.2, mig21: 1.2, f4: 1.5, mig29: 1.5, f15: 1.6, typh: 1.5, su27: 1.7 });
Object.assign(FP.KU, {
  p51: [-4.55, -0.39, 14.5],
  spit: [-4.7, -0.32, 14.9],
  bf109: [-4.35, -0.36, 14.4],
  yak3: [-4.1, -0.36, 15.1],
  a6m: [-4.85, -0.41, 12.4],
  f86: [-5.6, -0.27, 14],
  mig15: [-4.3, -0.33, 14],
  hunter: [-7.15, -0.19, 12.5],
  f104: [-7.31, -0.34, 10.7],
  mig21: [-6.9, -0.33, 11.6],
  f4: [-6.35, -0.53, 13],
  mig29: [-7.27, -0.45, 12.7],
  su27: [-8.75, -0.52, 12.7],
  f15: [-8.03, -0.47, 13],
  typh: [-7.35, -0.32, 13],
});
Object.assign(HR.hiz, { p51: [580, 2650], spit: [520, 700], bf109: [520, 850], yak3: [520, 640], a6m: [370, 1900], f86: [830, 2450], mig15: [850, 1240], hunter: [850, 2900], f104: [940, 2600], mig21: [940, 1210], f4: [940, 2600], mig29: [950, 1430], f15: [950, 3900], typh: [960, 2900], su27: [950, 3500] });
Object.assign(KOP, { p51: [1.8, -2.6], spit: [0.85, -2.5], bf109: [0.8, -2.3], yak3: [1.25, -2.2], a6m: [1.75, -2.5], f86: [1.35, -3], mig15: [1.85, -2.4], hunter: [2.1, -3.9], f104: [0.66, -4.4], mig21: [1.25, -3.8], f4: [2.55, -5.1], mig29: [1.62, -4.7], su27: [2.15, -6.1], f15: [1.38, -5.1], typh: [1.75, -4.4] });
Object.assign(MNT, {
  p51: { nose: [2.78, -0.06], nr: 0.34, cap: 0.7, top: [-2.6, -4.2, 0.5, 1.1] },
  spit: { nose: [2.68, -0.06], nr: 0.33, cap: 0.66, top: [-2.1, -4.2, 0.6, 1.05] },
  bf109: { nose: [2.44, -0.07], nr: 0.33, cap: 0.66, top: [-2, -3.8, 0.55, 0.98] },
  yak3: { nose: [2.4, -0.06], nr: 0.32, cap: 0.62, top: [-2.45, -3.6, 0.5, 1] },
  a6m: { nose: [2.56, -0.04], nr: 0.44, cap: 0.72, top: [-2.8, -4.6, 0.46, 1.1] },
  f86: { top: [0.4, -2.2, 0.8, 1.35] },
  mig15: { top: [0.2, -1.4, 0.78, 1.3] },
  hunter: { top: [1.4, -3.2, 0.74, 1.3] },
  f104: { top: [1.8, -2.8, 0.72, 1.2] },
  mig21: { top: [1.4, -1.6, 0.92, 1.2] },
  f4: { top: [1.2, -2.6, 1.05, 1.5] },
  mig29: { top: [1, -2.6, 0.9, 1.5] },
  f15: { top: [2, -2.8, 1.05, 1.85] },
  typh: { top: [1.5, -0.9, 0.82, 1.55] },
  su27: { top: [2, -3.4, 1.05, 1.85] },
});
SV.SIL = {
  p51: { f: 0.049, n: 0.01, k: [0.15, 0.33, 0.26, 0.14], t: [0.8, 0.14, 0.83, 0.09, 0.35], g: 0.5 },
  spit: { f: 0.048, n: 0.01, k: [0.19, 0.29, 0.25, 0.09], t: [0.77, 0.16, 0.79, 0.09, 0.33], g: 0.5 },
  bf109: { f: 0.051, n: 0.01, k: [0.17, 0.26, 0.26, 0.1], t: [0.82, 0.13, 0.84, 0.1, 0.3], g: 0.5 },
  yak3: { f: 0.052, n: 0.01, k: [0.17, 0.31, 0.3, 0.09], t: [0.83, 0.15, 0.87, 0.1, 0.37], g: 0.5 },
  a6m: { f: 0.066, n: 0.01, k: [0.18, 0.29, 0.26, 0.1], t: [0.79, 0.15, 0.82, 0.1, 0.4], g: 0.45 },
  f86: { f: 0.071, n: 0.01, k: [0.27, 0.29, 0.62, 0.15], t: [0.84, 0.14, 0.96, 0.07, 0.37], g: 0.7, u: 0.04 },
  mig15: { f: 0.08, n: 0.01, k: [0.29, 0.35, 0.74, 0.19], t: [0.87, 0.16, 1.03, 0.08, 0.37], g: 0.7, u: 0.05 },
  hunter: { f: 0.05, n: 0.01, k: [0.28, 0.36, 0.62, 0.13], t: [0.86, 0.11, 0.95, 0.06, 0.35], g: 0.75, u: 0.026 },
  f104: { f: 0.043, n: 0.01, k: [0.5, 0.26, 0.6, 0.11], t: [0.88, 0.12, 0.9, 0.08, 0.55], g: 0.9, u: 0.033 },
  mig21: { f: 0.047, n: 0.01, k: [0.32, 0.41, 0.69, 0.07], t: [0.79, 0.16, 0.92, 0.06, 0.53], g: 0.9, u: 0.035 },
  f4: { f: 0.066, n: 0.01, k: [0.33, 0.41, 0.68, 0.11], t: [0.84, 0.15, 0.96, 0.05, 0.46], g: 0.8, u: 0.02 },
  mig29: { f: 0.075, n: 0.01, k: [0.39, 0.36, 0.67, 0.1], t: [0.8, 0.19, 0.93, 0.07, 0.68], g: 0.92, u: 0.05, s: 0.2 },
  f15: { f: 0.075, n: 0.01, k: [0.42, 0.41, 0.73, 0.12], t: [0.84, 0.17, 0.96, 0.06, 0.66], g: 0.92, u: 0.06 },
  typh: { f: 0.067, n: 0.01, k: [0.33, 0.5, 0.76, 0.11], t: [0.14, 0.09, 0.2, 0.04, 0.36], g: 0.93, u: 0.06 },
  su27: { f: 0.07, n: 0.01, k: [0.39, 0.35, 0.67, 0.1], t: [0.78, 0.17, 0.92, 0.06, 0.67], g: 0.92, u: 0.05, s: 0.19 },
};
for (const k of SVU) KP.ucak[k] = (Y, K) => (planeById(k).P ? KP.ucak.hurkus(Y, K) : KP.ucak.f16(Y, K));
// pistonluların egzozu yanda, jetlerin ısısı kuyrukta iz bırakır
for (const [k, x, y] of [['p51', 1.4, 0.08], ['spit', 1.3, 0.06], ['bf109', 1.1, -0.12], ['yak3', 1.1, 0]])
  KIR[k] = { 0: `is=max(is,smoothstep(${(x + 0.1).toFixed(2)},${(x - 0.4).toFixed(2)},P.x)*smoothstep(-2.0,${(x - 0.3).toFixed(2)},P.x)*smoothstep(0.15,0.02,abs(P.y-(${y.toFixed(2)})-0.03*(P.x-${x.toFixed(1)})))*step(0.2,abs(oN.z))*0.8);` };
for (const [k, x0, x1] of [['f86', -3.6, -5.4], ['mig15', -2.6, -4.1], ['hunter', -5.2, -6.9], ['f104', -4.2, -6.2], ['mig21', -4, -6], ['f4', -4.2, -7], ['mig29', -4.6, -6.6], ['f15', -4.8, -7], ['typh', -4.6, -6.5], ['su27', -6, -8]])
  KIR[k] = { 0: `is=max(is,smoothstep(${x0.toFixed(1)},${x1.toFixed(1)},P.x)*0.34);` };

// ---------- boya düzenleri. kamo(ölçek, alt çizgi): üstü iki renk lekeli, altı düz. A ile B aynıysa düz metal kalır.
{
  const kamo = (s, yl, sert = 2.4) => `
    { vec2 q=(K==1?P.xz:vec2(P.x,P.y*1.15+P.z*0.5))*${s.toFixed(3)}+0.13; float m=texture2D(kD,q*0.8).g*0.7+texture2D(kD,q*1.9+0.4).g*0.3; vec3 u=mix(A,B,st((m-0.57)*${sert.toFixed(1)}));
      float up=K==1?step(0.0,n.y):K==0?smoothstep(-0.03,0.03,P.y-(${yl.toFixed(2)})-0.05*sin(P.x*1.7)-0.03*sin(P.x*4.1)):1.0; c=mix(c,u,up); }`,
    burun = (x, r) => `if(K==0) c=mix(c,vec3(${r}),st(P.x-(${x.toFixed(2)})));`, // radar konisi
    cam = (x0, x1, w, y) => `if(K==0) c=mix(c,vec3(0.030,0.034,0.036),st(P.x-(${x0.toFixed(2)}))*st(${x1.toFixed(2)}-P.x)*st(${w.toFixed(2)}-abs(P.z))*st(P.y-(${y.toFixed(2)})));`, // camın önündeki mat siyah
    bant = (K, e, a, b, r) => `if(K==${K}) c=mix(c,vec3(${r}),st(${e}-(${a.toFixed(2)}))*st((${b.toFixed(2)})-${e}));`;
  const L = (id, u, c, a, b, g, o) => {
    LV[u ? id + '_' + u : id] = Object.assign({ p: 0.8, k: 0.34, d: 0.34, a, b, c: typeof c === 'string' ? [c, c, c] : c, g, t: '#23272c' }, o);
  };
  const MET = { f: 2, k: 0.3, d: 0.2 },
    AL = '#b9bfc4';
  // İkinci Dünya Savaşı
  L('p51', '', AL, AL, AL, cam(0.1, 2.62, 0.3, 0.16) + bant(0, 'P.x', 2.18, 2.9, '0.62,0.03,0.03') + `if(K==1&&n.y<0.0){ float e=abs(P.z)-1.95; float s=fract(e/0.92); c=mix(c,s<0.5?vec3(0.02):vec3(0.86),st(e)*st(2.3-e)); } if(K==2) c=mix(c,vec3(0.62,0.03,0.03),st(P.y-1.45));`, MET);
  const SP = kamo(0.115, -0.1, 3) + `if(K==0) c=mix(c,vec3(0.62,0.70,0.66),st(P.x+4.05)*st(-3.62-P.x)); if(K==1) c=mix(c,vec3(0.72,0.55,0.05),st(abs(P.z)-2.9)*(1.0-smoothstep(0.0,0.02,hu_(P)))*0.0);`.replace('*(1.0-smoothstep(0.0,0.02,hu_(P)))*0.0', '*0.0');
  L('spit', '', '#8d979b', '#4e5a4a', '#5f686d', SP, { t: '#a5b4ae', nr: '#9db3ac' });
  L('spit', 'tr', '#8f9a9e', '#55604c', '#5b6469', kamo(0.115, -0.1, 3), { t: '#f1f1ee', nr: '#f1f1ee' });
  L('bf109', '', '#93a3ad', '#5a6269', '#6e7a80', kamo(0.17, 0.12, 2) + `if(K==0){ float m=texture2D(kD,vec2(P.x*0.42,P.y*0.6)).g; c=mix(c,A,smoothstep(0.55,0.75,m)*0.5*st(0.12-P.y)*st(1.4-P.x)); c=mix(c,vec3(0.82,0.58,0.02),st(P.x-1.0)*st(-0.36-P.y)); } if(K==2) c=mix(c,vec3(0.82,0.58,0.02),st(-4.9-P.x)*st(P.y-0.42)*st(1.2-P.y));`, { t: '#e9b40c', nr: '#e9b40c' });
  L('yak3', '', '#93aebf', '#59636c', '#77828a', kamo(0.12, -0.08, 2.2) + bant(0, 'P.x', 2.2, 3, '0.55,0.03,0.03') + `if(K==2) c=mix(c,vec3(0.85),st(P.y-1.12));`, { t: '#f1f1ee', nr: '#f1f1ee' });
  L('a6m', '', '#9ba39a', '#2f4433', '#2f4433', kamo(0.1, -0.04) + bant(0, 'P.x', 1.56, 3, '0.016,0.017,0.020') + `if(K==1){ float le=P.x-(1.03-0.115*abs(P.z)); c=mix(c,vec3(0.80,0.50,0.03),st(le+0.12)*st(2.9-abs(P.z))*st(abs(P.z)-0.7)*step(0.0,P.x)); }`, { t: '#e8e8e2', nr: '#e8e8e2' });
  // ilk jetler
  const f86m = cam(3.72, 5.14, 0.17, 0.05);
  L('f86', '', AL, AL, AL, f86m + bant(1, 'abs(P.z)', 3.05, 3.95, '0.86,0.62,0.02') + bant(1, 'abs(P.z)', 3.0, 3.06, '0.02') + bant(1, 'abs(P.z)', 3.94, 4.0, '0.02') + bant(0, 'P.x', -2.0, -1.2, '0.86,0.62,0.02') + bant(0, 'P.x', -2.06, -1.99, '0.02') + bant(0, 'P.x', -1.21, -1.14, '0.02') + bant(2, 'P.y', 1.15, 1.42, '0.86,0.62,0.02'), { ...MET, w0: 1 });
  L('f86', 'tr', AL, AL, AL, f86m + bant(0, 'P.x', 4.86, 5.4, '0.70,0.04,0.04') + bant(2, 'P.y', 2.38, 3, '0.70,0.04,0.04'), MET);
  L('f86', 'de', '#9aa3a6', '#565c50', '#6c7175', kamo(0.1, -0.05) + f86m);
  L('f86', 'jp', AL, AL, AL, f86m + `if(K==2&&P.y>2.15){ float k=0.17; c=mix(vec3(0.75,0.08,0.05),vec3(0.9),st(sin(P.x*3.1416/k)*sin(P.y*3.1416/k)*k*0.3)); }`, MET);
  L('mig15', '', AL, AL, AL, cam(3.42, 4.64, 0.18, 0.36) + bant(0, 'P.x', 4.62, 5.2, '0.62,0.03,0.03'), { ...MET, t: '#c0141c', nr: '#c0141c' });
  L('hunter', '', '#a9b0b3', '#3c4a3b', '#52595e', kamo(0.085, -0.12, 3));
  L('f104', '', AL, AL, AL, burun(6.95, '0.62,0.64,0.65') + cam(6.45, 6.95, 0.16, 0.08) + `if(K==1&&n.y>0.0&&P.x>-4.5) c=vec3(0.80);`, MET);
  L('f104', 'tr', '#a9afb2', '#5f6b52', '#7b6f56', kamo(0.075, -0.2, 3) + burun(6.95, '0.045,0.048,0.05') + cam(6.45, 7.0, 0.16, 0.08), { t: '#f1f1ee' });
  L('f104', 'de', '#a4abaf', '#565b4b', '#5d6469', kamo(0.07, -0.2, 3) + burun(6.95, '0.045,0.048,0.05') + cam(6.45, 7.0, 0.16, 0.08), { t: '#f1f1ee' });
  L('f104', 'jp', '#a8b0b6', '#a8b0b6', '#a8b0b6', burun(6.95, '0.05,0.053,0.056') + cam(6.45, 7.0, 0.16, 0.08));
  L('mig21', '', '#aeb7ba', '#aeb7ba', '#aeb7ba', `if(K==0) c=mix(c,vec3(0.045,0.13,0.085),st(P.x-5.6)*st(0.30-length(vec2(P.y+0.03,P.z)))); if(K==2) c=mix(c,vec3(0.10,0.24,0.16),st(P.y-2.2));` + cam(4.12, 6.3, 0.2, 0.32), { t: '#1f4fa0', nr: '#1f4fa0' });
  const f4b = burun(7.75, '0.035,0.037,0.04') + cam(5.55, 7.8, 0.2, 0.05) + `if(K==1) c=mix(c,vec3(0.45,0.44,0.42),st(-6.0-P.x)*st(1.25-abs(P.z)));`;
  L('f4', '', '#c4c6c0', '#4d5539', '#8d7454', kamo(0.055, -0.45, 3) + `{ vec2 q=(K==1?P.xz:vec2(P.x,P.y*1.15+P.z*0.5))*0.06+0.61; if(K==1?n.y>0.0:(K==2||P.y>-0.45)) c=mix(c,vec3(0.055,0.085,0.045),st((texture2D(kD,q).g-0.62)*3.0)); }` + f4b, { t: '#16191c' });
  L('f4', 'tr', '#9aa4ab', '#66727b', '#7f8b93', kamo(0.055, -0.4, 1.4) + f4b, { t: '#23272c' });
  L('f4', 'gb', '#a7aeb2', '#4a5747', '#5a6166', kamo(0.055, -0.45, 3) + f4b);
  L('f4', 'de', '#a9afb0', '#5e6a63', '#7d8789', kamo(0.05, -0.3, 3) + f4b);
  L('f4', 'jp', '#d6d8d6', '#a6aeb2', '#a6aeb2', kamo(0.05, -0.45) + f4b);
  // dördüncü nesil
  L('mig29', '', '#a9b7b9', '#7d8c84', '#5f7168', kamo(0.055, -0.1, 3) + burun(7.1, '0.62,0.66,0.67') + `if(K==2) c=mix(c,vec3(0.05,0.055,0.06),st(P.y-2.55));`, { t: '#c0141c', nr: '#1f4fa0' });
  L('mig29', 'de', '#8f9aa2', '#6c7880', '#77838b', kamo(0.05, 0.1, 1.2) + burun(7.1, '0.36,0.40,0.43'));
  L('f15', '', '#8b979f', '#6b777f', '#8b979f', kamo(0.045, 0.0, 1.8) + burun(8.75, '0.33,0.37,0.40'), { t: '#2a2f35' });
  L('f15', 'jp', '#98a3aa', '#7d8992', '#98a3aa', kamo(0.045, 0.0, 1.8) + burun(8.75, '0.40,0.44,0.47'));
  L('typh', '', '#97a0a6', '#97a0a6', '#97a0a6', burun(6.55, '0.42,0.45,0.48') + `if(K==2) c=mix(c,vec3(0.36,0.39,0.42),st(P.y-2.95));`);
  L('su27', '', '#9fb9cb', '#5f86a3', '#87a7bd', kamo(0.05, 0.0, 3) + burun(9.2, '0.74,0.77,0.78') + `if(K==2) c=mix(c,vec3(0.74,0.77,0.78),st(P.y-3.0));`, { t: '#c0141c', nr: '#c0141c' });
  LV.f16_us = Object.assign({}, LV.f16, { a: '#6a747c', b: '#a8b0b6' });
}
// uçağın o anki boya düzeni
const lvOf = (id) => LV[id + '_' + ulkeOf(id)] || LV[id];

// ---------- işaretlerin yeri: r gövde işareti [x,y,boy], w kanat işareti [x,z,boy], s kuyruk numarası, b hava kuvveti yazısı, n büyük numara, f kuyruk bayrağı [x,y,en,boy]
const SVY = {
  p51: { r: [-2.95, 0.08, 0.6], w: [-0.05, 3.9, 1], s: [-5.2, 1.05, 0.9, 0.2], b: [-1.7, 0.16, 0.7, 0.44], n: [-3.9, 0.14, 0.36, 0.4] },
  spit: { r: [-3.02, 0.12, 0.6], w: [0.05, 3.6, 1.1], s: [-4.42, 0.2, 0.62, 0.12], b: [-2.18, 0.12, 0.72, 0.4], n: [-3.72, 0.16, 0.3, 0.36], f: [-4.78, 0.98, 0.46, 0.4] },
  bf109: { r: [-2.65, 0.06, 0.58], w: [0.1, 3.3, 0.9], s: [-4.62, 0.95, 0.42, 0.08], n: [-1.82, 0.12, 0.34, 0.44] },
  yak3: { r: [-2.75, 0.08, 0.6], w: [0.12, 3.05, 0.85], n: [-1.8, 0.08, 0.6, 0.44], f: [-4.35, 0.85, 0.52, 0.52] },
  a6m: { r: [-3.1, 0.06, 0.6], w: [0.12, 3.85, 1.15], s: [-4.75, 0.95, 0.85, 0.2] },
  f86: { r: [-2.75, 0.1, 0.72], w: [-1.25, 4.35, 0.85], s: [-4.45, 1.55, 0.8, 0.18], b: [0.6, 0.3, 2.3, 0.22], n: [-3.9, 0.14, 1, 0.26], f: [-4.62, 1.92, 0.5, 0.33] },
  mig15: { r: [-2.35, 0.1, 0.72], w: [-1.95, 4.1, 0.8], n: [3.05, 0.0, 0.85, 0.42], f: [-3.35, 1.35, 0.72, 0.72] },
  hunter: { r: [-3.4, 0.12, 0.72], w: [-1.75, 4, 0.8], s: [-4.75, 0.14, 0.9, 0.24], b: [0.6, 0.36, 2.2, 0.2], n: [4.8, -0.08, 0.5, 0.28], f: [-5.55, 1.55, 0.5, 0.42] },
  f104: { r: [2.3, 0.1, 0.5], w: [-0.35, 1.95, 0.8], s: [-4.95, 1.4, 0.95, 0.22], b: [-3.6, 0.3, 2.2, 0.2], n: [4.7, -0.08, 1.2, 0.28], f: [-5.15, 1.86, 0.55, 0.36] },
  mig21: { w: [-2.2, 2.55, 0.8], n: [4.5, 0.02, 0.95, 0.42], f: [-4.7, 1.5, 0.75, 0.75] },
  f4: { r: [1.3, 0.0, 0.7], w: [-3.3, 4.75, 1], s: [-6.4, 1.75, 1.05, 0.24], b: [-1.4, 0.36, 3.2, 0.28], n: [6.75, -0.18, 0.8, 0.24], f: [-6.55, 2.25, 0.6, 0.4] },
  mig29: { r: [2.6, -0.56, 0.5], w: [-1.9, 3.6, 0.95], s: [-5.7, 1.0, 0.9, 0.2], n: [5.55, 0.02, 0.8, 0.42], f: [-5.95, 1.6, 0.8, 0.8] },
  f15: { r: [3.0, 0.0, 0.7], w: [-2.95, 4.9, 1.1], s: [-6.17, 1.75, 1.1, 0.22], n: [7.55, -0.2, 0.7, 0.2], b: [-6.47, 2.2, 0.85, 0.42], f: [-6.82, 2.75, 0.5, 0.25] },
  typh: { r: [2.6, 0.12, 0.5], w: [-3.1, 3.9, 0.95], s: [-5.1, 0.2, 0.95, 0.2], n: [-5.45, 1.5, 0.8, 0.24], f: [-5.7, 2.15, 0.62, 0.42] },
  su27: { w: [-3.3, 5.95, 1.1], s: [-6.6, 1.1, 1, 0.22], n: [7.35, 0.02, 1.05, 0.46], f: [-7.0, 1.9, 1.05, 1.05] },
  f16: { r: [2.1, -0.62, 0.42], w: [-0.6, 3.1, 0.8], f: [-5.6, 2.2, 0.75, 0.5], b: [-1.6, 0.5, 2, 0.2] },
  hurjet: { r: [-2.95, -0.28, 0.4], f: [-4.75, 1.72, 0.6, 0.4] },
  kaan: { r: [4.4, 0.05, 0.5], f: [-5.6, 2.3, 0.8, 0.53] },
};
for (const k of SVU) {
  const Y = SVY[k],
    z = [0, 0, 0.5, 0.15];
  TXP[k] = { reg: Y.s || Y.n || z, body: Y.b || [-1.6, 0.12, 1.4, 0.18], nose: Y.n || z, tail: Y.f ? [Y.f[0], Y.f[1] - 0.5, 0.8, 0.2] : Y.s || z };
}
// uçağın üstündeki yazılar: [kuyruk numarası, hava kuvveti ya da filo harfleri, büyük numara]
const SVT = {
  p51: { us: ['472218', 'HC', 'N'] },
  spit: { gb: ['MK356', 'JH', 'C'], tr: ['6521', '', '21'] },
  bf109: { de: ['W.Nr. 163824', '', '7'] },
  yak3: { ru: ['', '', '27'] },
  a6m: { jp: ['61-120', '', ''] },
  f86: { us: ['24584', 'U.S. AIR FORCE', 'FU-584'], tr: ['19268', '', ''], de: ['', '', 'JA-111'], jp: ['62-7527', '', '527'] },
  mig15: { ru: ['', '', '27'] },
  hunter: { gb: ['XF418', 'ROYAL AIR FORCE', '18'] },
  f104: { us: ['56-914', 'U.S. AIR FORCE', 'FG-914'], tr: ['', '', '9-622'], de: ['', '', '26+23'], jp: ['46-8579', '', '579'] },
  mig21: { ru: ['', '', '34'] },
  f4: { us: ['67-0327', 'U.S. AIR FORCE', '327'], tr: ['77-0296', '', ''], gb: ['XV571', 'ROYAL AIR FORCE', 'A'], de: ['', '', '37+01'], jp: ['37-8319', '', '319'] },
  mig29: { ru: ['', '', '09'], de: ['29+03', '', ''] },
  f15: { us: ['83-010', 'FF', '010'], jp: ['42-8838', '', '838'] },
  typh: { gb: ['ZK356', '', 'JH'], de: ['30+26', '', ''] },
  su27: { ru: ['', '', '27'] },
  f16: { us: ['88-0512', '', ''], tr: ['94-0088', '', ''] },
  hurjet: { tr: ['24-001', '', ''] },
};
// ülke işareti çizimi: g gövde, k kanat, f kuyruk; e uçağın çağı (1 pervaneli, 2 ilk jet, 3 sonrası)
const CAG = { p51: 1, spit: 1, bf109: 1, yak3: 1, a6m: 1, f86: 2, mig15: 2, hunter: 2 };
const yildiz = (x, cx, cy, r, c, w) => {
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.382 : r;
    x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q, cy + Math.sin(a) * q);
  }
  x.closePath();
  if (w) {
    x.lineWidth = w;
    x.lineJoin = 'miter';
    x.strokeStyle = c;
    x.stroke();
  } else {
    x.fillStyle = c;
    x.fill();
  }
};
// 256 birimlik kareye çizer (ABD işareti iki kat geniştir)
const ISRT = (x, u, e, yer) => {
  const d = (r, c) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(128, 128, r, 0, TAU);
      x.fill();
    },
    q = (a, c) => {
      x.fillStyle = c;
      x.fillRect(128 - a, 128 - a, a * 2, a * 2);
    };
  if (u === 'tr') {
    if (e < 3) {
      // 1972'ye kadar kare işaret
      q(112, '#f4f4f1');
      q(92, '#d8141c');
    } else {
      d(124, '#d8141c');
      d(82, '#f4f4f1');
      d(42, '#d8141c');
    }
  } else if (u === 'us') {
    x.save();
    x.translate(128, 0);
    const b = '#1b2c55';
    x.fillStyle = b;
    x.fillRect(-122, 76, 500, 104);
    x.fillStyle = '#f4f4f1';
    x.fillRect(-108, 90, 472, 76);
    if (e > 1) {
      x.fillStyle = '#b01f2e';
      x.fillRect(-108, 117, 472, 22);
    }
    d(124, b);
    yildiz(x, 128, 132, 112, '#f4f4f1');
    x.restore();
  } else if (u === 'gb') {
    if (e === 1 && yer === 'k') {
      d(124, '#1d2f5f');
      d(52, '#a3222b');
    } else if (e === 1) {
      d(126, '#e0b21c');
      d(112, '#1d2f5f');
      d(74, '#f1f1ee');
      d(58, '#a3222b');
    } else if (e < 3) {
      d(124, '#1d2f5f');
      d(84, '#f1f1ee');
      d(44, '#b5202c');
    } else {
      d(124, '#5b6f94');
      d(56, '#a8707a');
    }
  } else if (u === 'de') {
    if (e === 1) {
      const h = (a, b, c) => {
        x.fillStyle = c;
        x.fillRect(128 - a, 128 - b, a * 2, b * 2);
        x.fillRect(128 - b, 128 - a, b * 2, a * 2);
      };
      h(118, 48, '#f1f1ee');
      h(118, 30, '#15171a');
    } else {
      for (const [k, c] of [[1, '#f1f1ee'], [0.84, '#15171a']]) {
        x.fillStyle = c;
        for (let i = 0; i < 4; i++) {
          x.save();
          x.translate(128, 128);
          x.rotate((i * Math.PI) / 2);
          x.beginPath();
          x.moveTo(-16 * k - (1 - k) * 30, 0);
          x.quadraticCurveTo(-24 * k, -70, -58 * k, -118 * k);
          x.lineTo(58 * k, -118 * k);
          x.quadraticCurveTo(24 * k, -70, 16 * k + (1 - k) * 30, 0);
          x.fill();
          x.restore();
        }
      }
    }
  } else if (u === 'ru') {
    yildiz(x, 128, 136, 122, '#c0141c');
    yildiz(x, 128, 136, 108, '#f4f4f1', 9);
    yildiz(x, 128, 136, 100, '#c0141c');
  } else if (u === 'jp') {
    if (e === 1) d(124, '#f1f1ee');
    d(e === 1 ? 106 : 118, '#c8142c');
  }
};
const FLASH = (x, u, w, h, id) => {
  const s = (L, d) => L.forEach((c, i) => {
    x.fillStyle = c;
    d ? x.fillRect(0, (h * i) / L.length, w, h / L.length + 1) : x.fillRect((w * i) / L.length, 0, w / L.length + 1, h);
  });
  if (u === 'gb') s(CAG[id] ? ['#a3222b', '#f1f1ee', '#1d2f5f'] : ['#a8707a', '#5b6f94']);
  else if (u === 'de') s(['#16181b', '#b5202c', '#e3b50f'], 1);
  else if (u === 'us') s(['#1b2c55']);
};
// yazı ve işaretleri uçağa oturtur. add(malzeme, x, y, en, boy, yön çevir, nx, ny)
SV.isaret = function (g, id, O, hit, add, put, flag) {
  const u = ulkeOf(id),
    Y = SVY[id] || {},
    V = lvOf(id),
    e = CAG[id] || 3,
    t = (SVT[id] || {})[u] || ['', '', ''],
    tx = O.fi.tx,
    A = (w, h, f) => FM.decM(w, h, f),
    us = u === 'us' ? 2 : 1;
  if (Y.r && u !== 'ru') add(A(256 * us, 256, (x) => ISRT(x, u, e, 'g')), Y.r[0], Y.r[1], Y.r[2] * us, Y.r[2], u === 'us', 6, 6);
  else if (Y.r && e < 3) add(A(256, 256, (x) => ISRT(x, u, e, 'g')), Y.r[0], Y.r[1], Y.r[2], Y.r[2], false, 6, 6);
  if (tx.flag && Y.f) {
    const [x0, y0, w0, h0] = Y.f;
    if (u === 'tr') add(A(384, 256, flag), x0, y0, Math.min(w0, h0 * 1.5), Math.min(h0, w0 / 1.5), true, 4, 3);
    else if (u === 'ru') add(A(256, 256, (x) => ISRT(x, u, e, 'f')), x0, y0, h0, h0, false, 4, 4);
    else if (u !== 'jp' && !(u === 'us' && id !== 'f15')) add(A(192, 128, (x, w, h) => FLASH(x, u, w, h, id)), x0, y0, Math.min(w0, h0 * 1.4), Math.min(h0, w0 / 1.4), u === 'gb', 4, 3);
  }
  const c = tx.c || V.t || '#23272c';
  const Z = YAZ[id] || {};
  put('reg', tx.reg || (SVT[id] ? t[0] : regOf(id)), c);
  put('body', tx.body || t[1] || Z.b, c);
  put('nose', tx.nose || t[2] || Z.n, tx.c || V.nr || c);
  put('tail', tx.tail || Z.t, tx.c || (Z.t ? '#e9ebec' : c));
  // kanat işaretleri: üstte ve altta
  if (Y.w) {
    const [x, z, s] = Y.w,
      m = A(256 * us, 256, (q) => ISRT(q, u, e, 'k')),
      L = u === 'us' ? [[1, -1], [-1, 1]] : u === 'ru' && e === 1 ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1], [-1, -1], [-1, 1]];
    O.dec.push(m);
    for (const [ust, sg] of L) for (const k of [1, 0.8, 0.62, 0.45]) if (this.ustDecal(g, hit, m, x, z * sg, s * us * k, s * k, ust)) break;
  }
};
SV.ustDecal = function (g, hit, mt, cx, cz, w, h, ust) {
  const T = GX.T,
    G = new T.PlaneGeometry(w, h, 8, 6),
    p = G.attributes.position,
    rc = this.rc || (this.rc = new T.Raycaster()),
    o = new T.Vector3(),
    d = new T.Vector3(0, -ust, 0);
  let y0 = null;
  for (let i = 0; i < p.count; i++) {
    // yazı üst yüzde uçağın önüne bakar: çizimin üst kenarı ileri
    const x = cx + p.getY(i),
      z = cz + p.getX(i) * ust;
    rc.set(o.set(x, ust * 9, z), d);
    const q = rc.intersectObjects(hit, false).find((k) => k.object.name === 'pw');
    if (!q || Math.abs(q.point.y) > 2.2 || (y0 != null && Math.abs(q.point.y - y0) > 0.09)) {
      G.dispose();
      return 0;
    }
    y0 = q.point.y;
    p.setXYZ(i, x, q.point.y + ust * 0.012, z);
  }
  G.computeVertexNormals();
  const m = new T.Mesh(G, mt);
  m.receiveShadow = true;
  m.name = 'dec';
  g.add(m);
  return 1;
};

// ---------- gerçek uçakların üstündeki yazılar. b gövde, n burun, t kuyruk; e ek küçük yazılar [yazı, x, y, en, boy, renk]
const YAZ = {
  c172: { n: 'Skyhawk SP', t: '172S' },
  hurkus: { n: 'HÜRKUŞ', t: 'TUSAŞ' },
  b350: { t: '350', n: 'King Air 350' },
  g650: { t: 'G650' },
  f16: { e: [['TEHLİKE', 2.6, -0.42, 0.42, 0.09, '#a8161c']] },
  b738: { n: '737-800' },
  b744: { n: '747-400' },
  a380: { n: 'A380-800' },
  hurjet: { n: 'HÜRJET', t: 'TUSAŞ', e: [['TEHLİKE', 2.1, -0.1, 0.4, 0.09, '#a8161c']] },
  kaan: { n: 'KAAN', t: 'TUSAŞ', e: [['TEHLİKE', 3.6, -0.25, 0.5, 0.1, '#a8161c']] },
  r44: { b: 'Raven II', n: 'R44' },
  gokbey: { b: 'GÖKBEY', n: 'T625', t: 'TUSAŞ' },
  atak: { n: 'T129 ATAK' },
  f86: { e: [['RESCUE', 2.15, 0.44, 0.42, 0.09, '#a8161c']] },
  f104: { e: [['DANGER', 3.0, 0.22, 0.4, 0.09, '#a8161c'], ['RESCUE', 5.0, 0.3, 0.36, 0.08, '#c79a14']] },
  f4: { e: [['DANGER', 2.35, 0.28, 0.5, 0.1, '#a8161c'], ['RESCUE', 4.7, 0.36, 0.42, 0.09, '#c79a14']] },
  f15: { e: [['DANGER', 2.95, -0.62, 0.5, 0.1, '#a8161c'], ['RESCUE', 5.7, 0.55, 0.42, 0.09, '#3a4046']] },
  typh: { e: [['DANGER', 2.75, -0.3, 0.45, 0.09, '#a8161c'], ['RESCUE', 4.2, 0.32, 0.36, 0.08, '#3a4046']] },
  hunter: { e: [['RESCUE', 3.7, 0.16, 0.36, 0.08, '#c79a14']] },
};
const yazM = (t, c, W = 256) =>
  FM.decM(W, 64, (q) => {
    q.fillStyle = c;
    q.font = '900 60px "Sofia Sans Extra Condensed","Arial Narrow",Arial';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    q.fillText(t, W / 2, 34, W * 0.98);
  });
// kanattaki basma uyarısı ve gövdedeki küçük uyarılar
SV.uyari = function (g, id, O, hit, add) {
  for (const [t, x, y, w, h, c] of (YAZ[id] || {}).e || []) add(yazM(t, c), x, y, w, h, false, 4, 2);
  const kw = O.S.yp && O.S.yp.kw && O.S.yp.kw.st;
  if (!kw || HELI(id)) return;
  const z = O.S.span * 0.29,
    i = Math.max(1, kw.findIndex((q) => q[0] >= z)),
    [a, b] = [kw[i - 1], kw[i]],
    k = (z - a[0]) / (b[0] - a[0]),
    x = lerp(a[1], b[1], k) - lerp(a[2], b[2], k) * 0.62,
    s = clamp(O.S.span * 0.06, 0.5, 2.2),
    m = yazM(ulkeOf(id) === 'tr' && !planeById(id).sv && 'hurjet kaan hurkus'.includes(id) ? 'BASMAYIN' : 'NO STEP', '#a8161c');
  O.dec.push(m);
  for (const sg of [1, -1]) this.ustDecal(g, hit, m, x, z * sg, s, s * 0.25, 1);
};

// ---------- modeller gerektikçe iner: oyuncunun uçağı (sv-<ad>), rakiplerin sade modelleri (svl)
SV.ekle = function (D, u8) {
  const K = GX.D2;
  for (const k in D.m) {
    K.m[k] = D.m[k];
    K.m[k].u8 = u8;
  }
  for (const k in D.spec) if (!K.spec[k] || !K.spec[k].len) K.spec[k] = D.spec[k];
  for (const k in D.mats) if (!K.mats[k]) K.mats[k] = D.mats[k];
};
SV.indir = function (ad, prog) {
  if (!this.P[ad])
    this.P[ad] = GX.fetchPack('./models/' + ad + '-pack.json', prog)
      .then(([D, u8]) => {
        this.ekle(D, u8);
        this.D[ad] = 1;
      })
      .catch((e) => {
        delete this.P[ad];
        throw e;
      });
  return this.P[ad];
};
// dışarıdan bakınca kokpitin yan duvarları gövde ağzından taşmasın: ağız çizgisinin üstünde kalan duvar ve arka perde çizilmez
// [göz hizasında ağız yüksekliği, metrede eğim]
const ESIK = { f15: [-0.611, -0.043], su27: [-0.679, -0.13], mig29: [-0.517, -0.134], typh: [-0.523, -0.07], f4: [-0.425, -0.14], kaan: [-0.696, -0.155], f104: [-0.452, -0.165], mig21: [-0.315, -0.095], hunter: [-0.558, -0.12], mig15: [-0.438, -0.093], f86: [-0.417, -0.085], f16: [-0.55, -0.1] };
// dıştan bakarken iç parçalar gövde kesitinin dışına taşmasın: taşan köşe kabuğun biraz içine çekilir
SV.sigdir = function (O, m, G, sec) {
  const T = GX.T,
    A = G.attributes.position,
    M = new T.Matrix4(),
    v = new T.Vector3(),
    N = new Float32Array(A.count * 3),
    c = O.ck.position,
    s = O.ck.scale,
    kn = O.S.kn,
    ara = (L, x) => {
      let j = 1;
      while (j < L.length - 1 && L[j][0] < x) j++;
      const a = L[j - 1],
        b = L[j],
        t = clamp((x - a[0]) / (b[0] - a[0]), 0, 1);
      return (k) => a[k] + (b[k] - a[k]) * t;
    };
  for (let q = m; q && q !== O.ck; q = q.parent) {
    q.updateMatrix();
    M.premultiply(q.matrix);
  }
  const I = M.clone().invert();
  let n = 0;
  for (let i = 0; i < A.count; i++) {
    v.fromBufferAttribute(A, i).applyMatrix4(M);
    const x = v.x * s.x + c.x,
      y = v.y * s.y + c.y,
      z = v.z * s.z + c.z;
    const f = ara(sec, x),
      e = f(4),
      w = f(1) * 0.93,
      h = ((f(3) - f(2)) / 2) * 0.93,
      m0 = (f(3) + f(2)) / 2,
      d = (y - m0) / h;
    let y1 = y,
      z1 = z;
    const k = kn && x > kn[0][0] && x < kn[kn.length - 1][0] ? ara(kn, x) : null;
    if (k && y > k(2)) {
      // camın altında: iç parça camın içinde kalır
      const H = Math.max(0.02, (k(3) - k(2)) / 2 - 0.02),
        c0 = (k(3) + k(2)) / 2;
      y1 = Math.min(y, c0 + H * 0.98);
      const L = k(1) * 0.95 * Math.pow(1 - Math.pow(Math.max(0, y1 - c0) / H, k(4)), 1 / k(4));
      z1 = clamp(z, -L, L);
    } else {
      const r = Math.pow(Math.pow(Math.abs(z) / w, e) + Math.pow(Math.abs(d), e), 1 / e);
      if (r > 1) {
        z1 = z / r;
        y1 = m0 + (y - m0) / r;
      }
    }
    if (y1 !== y || z1 !== z) n++;
    v.set(v.x, (y1 - c.y) / s.y, (z1 - c.z) / s.z).applyMatrix4(I);
    v.toArray(N, i * 3);
  }
  if (!n) return G;
  const Q = new T.BufferGeometry();
  for (const k in G.attributes) Q.setAttribute(k, k === 'position' ? new T.BufferAttribute(N, 3) : G.attributes[k]);
  Q.setIndex(G.index);
  Q.computeBoundingSphere();
  return Q;
};
SV.esik = function (O, id, inn) {
  const E = ESIK[id],
    sec = O.S.sec;
  if ((!E && !sec) || O.esk === inn) return;
  O.esk = inn;
  O.ck.traverse((m) => {
    if (!m.isMesh || !m.geometry || !m.geometry.attributes.position) return;
    const U = m.userData,
      ky = id + m.geometry.uuid,
      ES = SV.es || (SV.es = new Map());
    if (!U.ic && ES.has(ky)) {
      U.ic = m.geometry;
      U.dis = ES.get(ky);
    }
    if (!U.ic) {
      U.ic = m.geometry;
      const G = m.geometry,
        P = G.attributes.position,
        I = G.index,
        n = I ? I.count : P.count,
        K = [],
        c = O.ck.position,
        s = O.ck.scale,
        e = O.eyeP;
      for (let i = 0; i < n; i += 3) {
        const q = [0, 1, 2].map((k) => (I ? I.getX(i + k) : i + k)),
          y = Math.max(...q.map((k) => P.getY(k))) * s.y + c.y - e[2],
          x = (P.getX(q[0]) + P.getX(q[1]) + P.getX(q[2])) / 3,
          z = Math.min(...q.map((k) => Math.abs(P.getZ(k)))),
          z1 = Math.max(...q.map((k) => Math.abs(P.getZ(k))));
        if (E && y > E[0] + E[1] * x * s.x - 0.02 && (z > 0.3 || z1 > 0.41 || x < -0.98)) continue;
        K.push(...q);
      }
      U.dis = K.length === n ? G : new GX.T.BufferGeometry();
      if (U.dis !== G) {
        for (const k in G.attributes) U.dis.setAttribute(k, G.attributes[k]);
        U.dis.setIndex(K);
        U.dis.boundingSphere = G.boundingSphere;
      }
      if (sec) U.dis = SV.sigdir(O, m, U.dis, sec);
      ES.set(ky, U.dis);
    }
    m.geometry = inn ? U.ic : U.dis;
  });
};
SV.var = (id) => !SVU.includes(id) || !!SV.D['sv-' + id];
// uçak hazır değilse indirir; başarısızsa false
SV.hazir = async function (id, sessiz) {
  if (this.var(id) || !GX.D2) return true;
  const L = $('#sv-yuk');
  if (!sessiz && L) {
    L.querySelector('b').textContent = planeById(id).name;
    L.hidden = false;
  }
  try {
    await this.indir('sv-' + id, (n) => {
      if (!sessiz && L) L.querySelector('i').style.transform = 'scaleX(' + clamp(n / 1050000, 0.04, 1) + ')';
    });
    return true;
  } catch (e) {
    console.warn(e);
    UI.toast('Uçak modeli indirilemedi. İnternetini kontrol edip yeniden dene.');
    return false;
  } finally {
    if (L) L.hidden = true;
  }
};
