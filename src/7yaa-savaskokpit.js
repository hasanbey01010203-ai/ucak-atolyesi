// =====================================================================
//  SAVAŞ UÇAĞI KOKPİTLERİ: her uçağın kendi dönemine göre yerleşim. Pistonlularda ve eski jetlerde yuvarlak saatler,
//  ortada lövye, solda gaz kolu, camın önünde aynalı nişangâh; sonrakilerde radar ekranı ve baş üstü gösterge.
// =====================================================================
// küçük saatler: [başlık, birim, en az, en çok, rakam aralığı, çizgi aralığı, değer, yeşil bölge]
const KKD = {
  bst: ['BOOST', 'LB', -8, 24, 8, 2, (a) => -7 + a.eng * 25, [0, 12]],
  mp: ['MANIFOLD', 'IN HG', 10, 70, 10, 5, (a) => 16 + a.eng * 45, [26, 46]],
  ata: ['LADEDRUCK', 'ATA', 0.6, 1.8, 0.2, 0.1, (a) => 0.66 + a.eng * 0.76, [0.9, 1.3]],
  mm: ['BOOST', 'mm Hg', 300, 1300, 200, 100, (a) => 380 + a.eng * 700, [600, 1000]],
  su: ['COOLANT', '°C', 40, 140, 20, 10, (a) => 62 + a.eng * 44, [80, 115]],
  cht: ['CYL TEMP', '°C', 0, 300, 50, 25, (a) => 90 + a.eng * 130, [150, 240]],
  yag: ['OIL TEMP', '°C', 0, 120, 20, 10, (a) => 38 + a.eng * 42, [60, 90]],
  yab: ['OIL PRESS', 'PSI', 0, 120, 20, 10, (a) => (a.eng > 0.05 ? 42 + a.eng * 34 : 0), [55, 85]],
  yk: ['FUEL', '%', 0, 100, 20, 10, (a) => (100 * (a.fu || 0)) / (a.P.fuel || a.fu0 || 1), [20, 100]],
  g: ['ACCEL', 'G', -4, 12, 2, 1, (a) => a.g, null],
  mach: ['MACH', '', 0, 2.4, 0.4, 0.1, (a) => a.M || 0, null],
  aoa: ['ANGLE', 'AOA', -10, 30, 10, 2, (a) => (a.al || 0) / RAD, [4, 14]],
  egt: ['EXH TEMP', '°C', 0, 1000, 200, 50, (a) => 120 + a.eng * 560 + a.ab * 150, [300, 750]],
  hyd: ['HYD PRESS', 'x100', 0, 40, 10, 5, (a) => (a.on ? 30 : 0), [26, 34]],
  ok: ['OXYGEN', '%', 0, 100, 25, 5, () => 86, [30, 100]],
  hava: ['AIR PRESS', 'x10', 0, 30, 10, 5, () => 22, [15, 25]],
};
const kkR = (i) => [(i % 6) * 150, ((i / 6) | 0) * 150, 150, 150],
  KKR = [600, 150, 200, 200]; // radar ekranı

// c pano, d yan duvar, n nişangâh, k lövye, S saatler [tür, x, y, çap] (mm, panonun sol üstünden)
const KK6 = (L, x, y, d, dx = d + 10, dy = d + 10) => L.map((k, i) => [k, x + (i % 3) * dx, y + ((i / 3) | 0) * dy, d]);
const KKP = {
  spit: { c: '#1d1f20', d: '#75917a', n: 'halka', k: 'halka', kut: [228, 14, 272, 178], sag: 1, dil: 'uk',
    S: [...KK6('savhgt'.split(''), 276, 60, 76), ['r', 566, 56, 82], ['bst', 660, 56, 76], ['yab', 548, 144, 54], ['yag', 610, 144, 54], ['su', 672, 144, 54], ['yk', 610, 206, 54], ['q', 180, 56, 52], ['ok', 112, 58, 60], ['hava', 180, 122, 50]] },
  p51: { c: '#1b1c1e', d: '#59624a', n: 'halka', k: 'duz', kut: [226, 12, 276, 184], dil: 'us',
    S: [...KK6('sgahtv'.split(''), 276, 60, 78), ['mp', 566, 56, 76], ['r', 654, 56, 82], ['su', 556, 144, 58], ['yag', 624, 144, 58], ['yab', 690, 144, 54], ['yk', 590, 210, 56], ['q', 178, 56, 54], ['ok', 112, 56, 56], ['hyd', 178, 122, 50]] },
  bf109: { c: '#34373a', d: '#3d4144', n: 'revi', k: 'duz', dil: 'de',
    S: [['h', 268, 62, 78], ['a', 362, 66, 88], ['s', 268, 154, 82], ['g', 362, 160, 80], ['ata', 462, 58, 74], ['r', 462, 146, 78], ['v', 178, 60, 66], ['t', 178, 134, 62], ['su', 552, 56, 56], ['yag', 552, 122, 56], ['yk', 622, 56, 56], ['yab', 622, 122, 56], ['q', 112, 58, 50]] },
  yak3: { c: '#2a2f33', d: '#7f919a', n: 'halka', k: 'duz', dil: 'ru',
    S: [...KK6('stvhga'.split(''), 276, 60, 76), ['mm', 562, 56, 74], ['r', 650, 56, 80], ['su', 548, 142, 56], ['yag', 614, 142, 56], ['yab', 680, 142, 56], ['yk', 614, 206, 54], ['q', 180, 56, 52]] },
  a6m: { c: '#1f2322', d: '#647056', n: 'halka', k: 'duz', dil: 'jp',
    S: [...KK6('satvgh'.split(''), 276, 62, 78), ['mm', 566, 56, 76], ['r', 654, 56, 80], ['cht', 554, 144, 58], ['yag', 622, 144, 58], ['yab', 688, 144, 54], ['yk', 588, 210, 54], ['q', 180, 58, 54]] },
  f86: { c: '#24272a', d: '#6d7478', n: 'a4', k: 'jet', dil: 'us',
    S: [['a', 400, 66, 92], ['g', 400, 170, 92], ['s', 304, 62, 84], ['h', 304, 158, 84], ['mach', 214, 60, 74], ['v', 496, 62, 84], ['t', 496, 158, 84], ['g_', 214, 146, 66], ['r', 594, 60, 78], ['egt', 678, 58, 64], ['yk', 590, 148, 62], ['yab', 660, 140, 56], ['hyd', 726, 122, 50], ['q', 140, 62, 54]] },
  mig15: { c: '#5f7f82', d: '#6d9092', n: 'asp', k: 'jet', dil: 'ru', cizgi: 1,
    S: [['a', 400, 66, 90], ['g', 400, 168, 88], ['s', 304, 62, 84], ['h', 304, 158, 84], ['v', 496, 62, 84], ['mach', 496, 156, 76], ['t', 214, 60, 70], ['r', 592, 60, 80], ['egt', 680, 58, 66], ['yk', 592, 150, 62], ['yag', 664, 140, 54], ['yab', 726, 122, 50], ['q', 144, 62, 54], ['hava', 214, 140, 54]] },
  hunter: { c: '#17181a', d: '#2f3234', n: 'asp', k: 'jet', dil: 'uk', kut: [252, 14, 296, 200],
    S: [['s', 304, 62, 84], ['a', 400, 64, 90], ['v', 496, 62, 84], ['h', 304, 158, 84], ['g', 400, 164, 88], ['mach', 496, 158, 78], ['r', 602, 60, 78], ['egt', 688, 58, 66], ['yk', 600, 150, 62], ['yab', 670, 140, 56], ['ok', 214, 60, 60], ['q', 146, 62, 54], ['hyd', 214, 134, 54]] },
  f104: { c: '#262a2d', d: '#6d7478', n: 'nokta', k: 'jet', dil: 'us', radar: [400, 268, 112, 1],
    S: [['a', 400, 60, 92], ['g', 400, 160, 90], ['mach', 300, 60, 84], ['s', 300, 156, 84], ['h', 500, 60, 84], ['v', 500, 156, 84], ['aoa', 212, 60, 68], ['g_', 212, 140, 62], ['r', 596, 58, 76], ['egt', 680, 58, 68], ['yk', 594, 146, 66], ['yab', 666, 138, 54], ['hyd', 728, 122, 50], ['q', 144, 62, 52]] },
  mig21: { c: '#417e7c', d: '#4a8683', n: 'asp', k: 'jet', dil: 'ru', cizgi: 1, radar: [400, 62, 100, 1],
    S: [['a', 400, 172, 90], ['g', 400, 274, 92], ['s', 296, 62, 86], ['h', 296, 160, 86], ['mach', 206, 60, 74], ['g_', 206, 146, 66], ['v', 504, 62, 86], ['t', 504, 160, 78], ['r', 602, 60, 80], ['egt', 692, 58, 70], ['yk', 600, 152, 70], ['aoa', 682, 144, 60], ['hyd', 296, 252, 60], ['q', 136, 62, 54]] },
  f4: { c: '#2a2e31', d: '#6d7478', n: 'nokta', k: 'jet', dil: 'us', radar: [400, 58, 96, 1],
    S: [['a', 400, 166, 96], ['g', 400, 272, 96], ['mach', 300, 62, 86], ['s', 300, 160, 86], ['h', 500, 62, 86], ['v', 500, 160, 80], ['aoa', 210, 60, 70], ['g_', 210, 142, 62], ['r', 598, 60, 76], ['r', 682, 60, 70], ['egt', 598, 146, 68], ['egt', 676, 142, 62], ['yk', 598, 228, 66], ['yab', 672, 214, 54], ['hyd', 740, 214, 50], ['q', 142, 62, 52]] },
  mig29: { c: '#5a7f86', d: '#6b949a', n: 'hud', k: 'jet', dil: 'ru', cizgi: 1, radar: [604, 84, 128, 0], w: [726, 70, 74],
    S: [['a', 400, 134, 104], ['g', 400, 252, 100], ['s', 296, 118, 86], ['h', 296, 216, 86], ['aoa', 204, 96, 74], ['mach', 204, 184, 70], ['v', 500, 118, 82], ['r', 500, 212, 80], ['egt', 584, 206, 60], ['yk', 654, 206, 66], ['hyd', 724, 160, 52], ['q', 128, 74, 54]] },
  su27: { c: '#5f8792', d: '#7aa2ac', n: 'hud', k: 'jet', dil: 'ru', cizgi: 1, radar: [608, 86, 134, 0], w: [728, 70, 72],
    S: [['a', 400, 136, 106], ['g', 400, 256, 102], ['s', 294, 118, 88], ['h', 294, 218, 88], ['aoa', 200, 96, 76], ['mach', 200, 186, 70], ['v', 502, 118, 82], ['r', 502, 214, 82], ['egt', 588, 212, 60], ['yk', 660, 212, 68], ['hyd', 730, 160, 52], ['q', 124, 74, 54]] },
  f15: { c: '#2f3438', d: '#6b7276', n: 'hud', k: 'jet', dil: 'us', radar: [186, 100, 124, 0], w: [614, 96, 104],
    S: [['a', 400, 140, 104], ['g', 400, 258, 102], ['s', 298, 118, 84], ['mach', 298, 208, 72], ['h', 502, 118, 84], ['v', 502, 212, 78], ['aoa', 226, 208, 62], ['g_', 156, 208, 58], ['r', 594, 196, 60], ['r', 662, 196, 60], ['egt', 594, 262, 56], ['egt', 662, 262, 56], ['yk', 730, 170, 70], ['yab', 730, 244, 52], ['q', 84, 80, 52]] },
};
// yazılar: her ülkenin kendi dilinde
const KKY = {
  us: { gun: ['ARMAMENT', 'G MASTER ARM|T GUNS|T SAFE', 'K SELECT:OFF,GUN,MSL|T CAMERA'], isik: ['LIGHTS', 'T NAV|T LANDING|T FORM', 'k PANEL|k FLOOD|k CONSOLE'], mot: ['ENGINE', 'G MASTER|T FUEL PUMP|T IGNITION', 'G START|T AIR START|L FIRE^r'], elk: ['ELECTRICAL', 'T BATTERY|T GEN 1|T GEN 2', 'K INVERTER:OFF,MAIN,SPARE|L GEN OUT^a'], uhf: ['UHF COMMAND', 'D 243.00^a|I PRESET', 'K CHAN|K MODE:OFF,MAIN,BOTH|k VOL'], oks: ['OXYGEN', '=|D 1800^g', 'T EMERGENCY|T 100%|T SUPPLY'], isi: ['AIR COND', 'K TEMP:COLD,AUTO,HOT|K DEFROST', 'T PITOT HEAT|T RAM AIR'], nav: ['NAVIGATION', 'K TACAN:OFF,REC,T/R|D 109.5^a', 'k COURSE|T COMPASS'], trim: ['TRIM', 'W RUDDER|W ELEV|K AILERON'], cb: ['CIRCUIT BREAKERS', 'C 1:5|C 2:10|C 3:5|C 4:15|C 5:5', 'C 6:5|C 7:20|C 8:5|C 9:10|C 10:5'], eje: 'EJECTION SEAT', gd: 'LANDING GEAR' },
  uk: { gun: ['GUNS', 'G SAFE/FIRE|T CAMERA|T SIGHT', 'K SELECT:OFF,GUNS,ALL|T CINE'], isik: ['LAMPS', 'T NAV|T LANDING|T IDENT', 'k DASH|k PORT|k STBD'], mot: ['ENGINE', 'T MAGNETO 1|T MAGNETO 2|T PUMP', 'G START|G BOOST COIL|L FUEL^r'], elk: ['ELECTRICS', 'T BATTERY|T GEN|T INVERTER', 'K VOLTS:OFF,ON|L FAIL^r'], uhf: ['V.H.F.', 'B A|B B|B C|B D', 'K T-VA-R:T,VA,R|k VOLUME'], oks: ['OXYGEN', '=|D 1600^g', 'T ON|T HIGH|T NORMAL'], isi: ['CABIN AIR', 'K HEAT:COLD,HOT|K DEMIST', 'T PITOT HEAT|T FLOOD'], nav: ['COMPASS', 'K SYNC|D 090^a', 'k SET COURSE|T GYRO'], trim: ['TRIM', 'W RUDDER|W ELEVATOR|K AILERON'], cb: ['FUSES', 'C 1:5|C 2:10|C 3:5|C 4:15', 'C 5:5|C 6:20|C 7:5|C 8:10'], eje: 'EJECTION SEAT', gd: 'UNDERCARRIAGE' },
  de: { gun: ['WAFFEN', 'G SICHER|T MG 131|T MK', 'K ZÄHLER:AUS,EIN|T REVI'], isik: ['LICHT', 'T KENN|T GERÄTE|T UV', 'k HELL|k UV|k RAUM'], mot: ['MOTOR', 'K ZÜNDUNG:0,M1,M2,M1+2|T PUMPE', 'G ANLASSER|T LUFTSCHR|L TANK^r'], elk: ['BORDNETZ', 'T BATTERIE|T GENERATOR|T UMF', 'C 1:10|C 2:15|C 3:10|C 4:20'], uhf: ['FuG 16', 'K KANAL:I,II,III,IV|k LAUT', 'T EIN|T PEIL'], oks: ['SAUERSTOFF', '=|D 150^g', 'T AUF|T NOT|T ZU'], isi: ['HEIZUNG', 'K WARM:ZU,AUF|K SCHEIBE', 'T STAUROHR|T LÜFTUNG'], nav: ['KOMPASS', 'K KURS|D 090^a', 'k RICHTEN|T KREISEL'], trim: ['TRIMMUNG', 'W HÖHE|W KLAPPEN|K SEITE'], cb: ['SICHERUNGEN', 'C 1:5|C 2:10|C 3:5|C 4:15', 'C 5:5|C 6:20|C 7:5|C 8:10'], eje: 'SCHLEUDERSITZ', gd: 'FAHRWERK' },
  ru: { gun: ['ОРУЖИЕ', 'G ГЛАВНЫЙ|T ПУШКА|T РАКЕТЫ', 'K ВЫБОР:ВЫКЛ,1,2,ВСЕ|T ПРИЦЕЛ'], isik: ['СВЕТ', 'T АНО|T ФАРА|T КАБИНА', 'k ПРИБ|k ПУЛЬТ|k ЛЕВ'], mot: ['ДВИГАТЕЛЬ', 'G СТАРТЕР|T НАСОС|T ЗАЖИГ', 'G ЗАПУСК|T ВОЗДУХ|L ПОЖАР^r'], elk: ['ПИТАНИЕ', 'T АККУМ|T ГЕНЕР|T ПТ-500', 'K СЕТЬ:ВЫКЛ,ОСН,РЕЗ|L ГЕН^a'], uhf: ['РАДИО', 'D 124.00^a|I КАНАЛ', 'K КАНАЛ|K РЕЖИМ:ВЫК,ПРМ,ПРД|k ГРОМК'], oks: ['КИСЛОРОД', '=|D 150^g', 'T АВАР|T 100%|T СМЕСЬ'], isi: ['КОНДИЦ', 'K ТЕМП:ХОЛ,АВТ,ГОР|K ОБДУВ', 'T ПВД|T СТЕКЛО'], nav: ['НАВИГАЦИЯ', 'K АРК:ВЫК,КОМ,АНТ|D 625^a', 'k КУРС|T ГИРО'], trim: ['ТРИММЕР', 'W РВ|W РН|K ЭЛЕРОН'], cb: ['АЗС', 'C 1:5|C 2:10|C 3:5|C 4:15|C 5:5', 'C 6:5|C 7:20|C 8:5|C 9:10|C 10:5'], eje: 'КАТАПУЛЬТА', gd: 'ШАССИ' },
  jp: { gun: ['射撃', 'G 安全|T 機銃|T 照準', 'K 選択:切,一,二|T 写真'], isik: ['灯火', 'T 航法|T 計器|T 着陸', 'k 明|k 暗|k 室'], mot: ['発動機', 'K 点火:切,左,右,両|T 燃料', 'G 始動|T 冷却|L 火災^r'], elk: ['電源', 'T 電池|T 発電|T 無線', 'C 1:10|C 2:15|C 3:10|C 4:20'], uhf: ['無線', 'K 電話:切,受,送|k 音量', 'T 電源|T 方向'], oks: ['酸素', '=|D 150^g', 'T 開|T 閉|T 非常'], isi: ['換気', 'K 温度:冷,暖|K 風', 'T 加熱|T 換気'], nav: ['羅針', 'K 方位|D 090^a', 'k 調整|T 旋回'], trim: ['修正', 'W 昇降|W 方向|K 補助'], cb: ['開閉器', 'C 1:5|C 2:10|C 3:5|C 4:15', 'C 5:5|C 6:20|C 7:5|C 8:10'], eje: '', gd: '脚' },
};
KPK.prototype.gr = function (p, x, y, w, h, L) {
  return p.grup(x, y, w, h, L[0], L.slice(1));
};
// yuvarlak saat: vidalı plaka üstünde
KPK.prototype.saat = function (p, k, x, y, d) {
  const R = KPR[k] || FM.reg[k];
  p.op((g) => {
    g.fillStyle = 'rgba(8,9,10,.92)';
    g.beginPath();
    g.roundRect(x - d / 2 - 6, y - d / 2 - 6, d + 12, d + 12, d * 0.24);
    g.fill();
    g.fillStyle = '#8d9296';
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      g.beginPath();
      g.arc(x + i * (d * 0.43 + 1), y + j * (d * 0.43 + 1), 1.7, 0, TAU);
      g.fill();
    }
  });
  if (R && k !== 'g_') return p.ek(x, y, d, d, R, k, { yu: 1 });
  const L = this.kk || (this.kk = []);
  let i = L.indexOf(k);
  if (i < 0) i = L.push(k) - 1;
  return p.ek(x, y, d, d, kkR(i), 'kk', { yu: 1 });
};
// nişangâh: gövdesi burada, camı ve ışıklı deseni KP.kur sonrasında eklenir
KPK.prototype.nisan = function (t) {
  if (t === 'hud') return;
  const z = t === 'revi' ? 0.045 : 0,
    x = 0.6;
  this.nis = { t, x: x - 0.012, y: -0.052, z, w: t === 'halka' ? 0.074 : 0.082, h: t === 'halka' ? 0.082 : 0.092 };
  const b = KPO(x, -0.19, z);
  if (t === 'halka') {
    this.sup(b, [[0, 0, 0, 34, 40], [0, 0, 22, 34, 40], [0, 4, 30, 30, 34], [0, 4, 62, 30, 32], [0, 4, 78, 34, 34], [0, 4, 84, 33, 33], [0, 4, 85, 26, 26]], 'siyah', 20);
    this.kutu(b, 0, 40, 34, 26, 20, 58, 'koyum', { e: 4 });
  } else {
    this.kutu(b, 0, 0, 84, 92, 0, 62, 'siyah', { e: 6 });
    this.kutu(b, 0, 14, 62, 40, 62, 84, 'siyah', { e: 5 });
    this.don(b, 0, -8, [[60, 27], [85, 26], [87, 23], [85, 20]], 'koyum', { n: 22 });
    for (const s of [-1, 1]) this.don(kpB([x, -0.16, z + s * 0.042], [1, 0, 0], [0, 1, 0]), 0, 0, [[s > 0 ? -12 : 0, 9], [s > 0 ? 0 : 12, 9]], 'gri', { n: 14, d: 1, ta: 1 });
  }
  for (const s of [-1, 1]) this.cubuk(KPO(x, -0.105, z), [s * (this.nis.w * 500 + 3), 16, 0], [s * (this.nis.w * 500 + 2), -4, 84], 2.6, 2.2, 'koyum', 8);
  this.kutu(KPO(x + 0.06, -0.12, z), 0, 0, 56, 12, 0, 26, 'lastik', { e: 4 });
};
// ortadaki lövye: Spitfire'da halkalı, pistonlularda düz kabza, jetlerde düğmeli kabza
KPK.prototype.ortaLovye = function (t, x = 0.44) {
  const S = this.parca('lovye', [x, -0.95, 0]),
    o = KPO(0, 0, 0),
    H = t === 'jet' ? 372 : 400;
  S.aci = 0.13;
  this.koruk(KPO(x, -1.05, 0), 0, 0, 62, 100, 24);
  S.cubuk(o, [0, 0, 0], [0, 0, H], 13, 11.5, 'koyum', 12);
  S.don(o, 0, 0, [[H - 4, 14], [H, 17], [H + 20, 17], [H + 26, 13]], 'siyah', { n: 14 });
  if (t === 'jet') return this.lovye(S, H + 24);
  if (t === 'halka') {
    const c = H + 86,
      P = Array.from({ length: 21 }, (_, i) => [Math.cos((i / 20) * TAU) * 0.012, (c + Math.sin((i / 20) * TAU) * 62) / 1000, Math.cos((i / 20) * TAU) * 0.058]);
    S.boru(P, 0.0125, ['#1c1d1f', 0.72, 0, 0], 12, 3);
    S.cubuk(o, [0, 0, H + 20], [0, 0, H + 34], 11, 12, 'siyah', 10);
    S.don(kpB([-0.016, (c + 40) / 1000, -0.032], [0, 0, 1], [0, -1, 0]), 0, 0, [[-4, 15], [6, 15], [8, 12]], 'koyum', { n: 18 });
    S.don(kpB([-0.024, (c + 40) / 1000, -0.032], [0, 0, 1], [0, -1, 0]), 0, 0, [[0, 9], [4, 8.6], [5, 6]], 'kirmizi', { n: 16 });
    S.cubuk(o, [34, 8, c - 52], [16, 22, c + 34], 3.4, 3, 'metal', 8);
  } else {
    S.sup(o, [[0, 0, H + 20, 13, 15], [0, -2, H + 44, 16, 19], [0, -3, H + 74, 15.5, 19], [0, -3, H + 104, 17, 20], [0, -4, H + 126, 18, 21], [0, -5, H + 138, 15, 17], [0, -5, H + 143, 8, 9]], ['#1d1e20', 0.62, 0, 0], 18);
    for (let i = 0; i < 4; i++) S.kutu({ o: [0, (H + 46 + i * 17) / 1000, 0], u: [0, 0, 1], v: [0, -1, 0], n: [1, 0, 0] }, 0, 0, 24, 3, 14, 21, 'lastik', { e: 0.9 });
    S.don(kpB([-0.012, (H + 131) / 1000, 0.004], [0, 0, 1], [-0.5, -0.86, 0]), 0, 0, [[-2, 7], [5, 6.6], [6, 4.6]], 'kirmizi', { n: 14 });
    S.kutu({ o: [0, (H + 112) / 1000, 0], u: [0, 0, 1], v: [0, -1, 0], n: [1, 0, 0] }, 0, 0, 10, 26, 16, 27, 'koyum', { e: 2 });
  }
};
// pedallar
KPK.prototype.pedal = function () {
  for (const s of [-1, 1]) {
    const b = kpB([0.93, -0.8, s * 0.15 - 0.05], [0, 0, 1], [-0.35, -0.94, 0]);
    this.kutu(b, 50, 45, 100, 90, -8, 0, 'koyum', { e: 5 });
    for (let i = 0; i < 4; i++) this.kutu(b, 50, 14 + i * 20, 84, 6, 0, 4, 'lastik', { e: 1.4 });
    this.cubuk(b, [50, 90, -4], [50, 210, -60], 9, 9, 'gri', 8);
  }
};
// pistonlu uçağın sol duvarındaki gaz kolu kutusu: gaz, hatve, karışım
KPK.prototype.gazKutu = function () {
  const o = [0.36, -0.44, -0.262],
    b = { o: [0.36, -0.44, -0.3], u: [1, 0, 0], v: [0, -1, 0], n: [0, 0, 1] };
  this.kutu(b, 0, 10, 190, 92, -26, 6, ['#2a2c2e', 0.6, 0.1, 0], { e: 8 });
  this.don(b, 0, 0, [[6, 34], [10, 32], [16, 12], [20, 10]], 'koyum', { n: 26 });
  const kol = (S, z, l, c, r) => {
    const q = { o: [0, 0, 0], u: [1, 0, 0], v: [0, -1, 0], n: [0, 0, 1] };
    S.cubuk(q, [0, 0, z], [0, -l, z + 6], 5.5, 4.4, 'metal', 8);
    S.sup({ o: [0, l / 1000 - 0.014, (z + 6) / 1000], u: [0, 0, 1], v: [-1, 0, 0], n: [0, 1, 0] }, [[0, 0, 0, r * 0.5, r * 0.5], [0, 0, 8, r, r], [0, 0, 20, r * 1.12, r * 1.12], [0, 0, 31, r * 0.86, r * 0.86], [0, 0, 36, r * 0.36, r * 0.36]], c, 16, 2);
  };
  const G = this.parca('gaz', o);
  G.doner = 1;
  kol(G, 0, 152, ['#17181a', 0.35, 0, 0], 18);
  const R = this.parca('hatve', [0.36, -0.44, -0.29]);
  kol(R, 0, 112, ['#8f1f14', 0.4, 0, 0], 12);
};

KP.savas = function (Y, id) {
  const q = KKP[id],
    pr = planeById(id).P,
    D = KKY[q.dil],
    W = pr ? 730 : 800,
    p = Y.yuz(-W / 2000, -0.2, W, 392, q.c, { d: 10 });
  if (q.kut) p.op((g) => {
    g.strokeStyle = 'rgba(236,234,224,.85)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.roundRect(q.kut[0], q.kut[1] + 16, q.kut[2], q.kut[3], 10);
    g.stroke();
  });
  // Rus panolarında ortadaki beyaz çizgi: viril kurtarmada lövyenin itileceği yer
  if (q.cizgi) p.op((g) => {
    g.fillStyle = '#eeeee6';
    g.fillRect(W / 2 - 3, 300, 6, 92);
  });
  for (const [k, x, y, d] of q.S) Y.saat(p, k, x, y + 16, d);
  if (q.radar) {
    const [x, y0, d, yu] = q.radar,
      y = y0 + 16;
    if (yu) p.op((g) => { g.fillStyle = '#0b0c0d'; g.beginPath(); g.arc(x, y, d / 2 + 11, 0, TAU); g.fill(); });
    else p.op((g) => { g.fillStyle = '#121416'; g.beginPath(); g.roundRect(x - d / 2 - 13, y - d / 2 - 13, d + 26, d + 26, 7); g.fill(); });
    p.ek(x, y, d, d, KKR, 'rs', yu ? { yu: 1 } : { ce: 5 });
    if (!yu) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.B(x + (i - 1.5) * d * 0.23, y + s * (d / 2 + 9), 13, 6, '', 'w', 0, '#3a3e42');
  }
  if (q.w) p.ek(q.w[0], q.w[1] + 16, q.w[2], q.w[2], KPR.w, 'w', { yu: 1 });
  // sol: iniş takımı, silah; sağ: uyarı lambaları
  if (pr) {
    if (!q.sag) {
      p.cerceve(14, 150, 118, 92, D.gd, undefined, 5.4);
      p.ek(48, 196, 52, 30, KPR.ge, 'ge');
      Y.takimKol(p, 108, 198, 56);
    } else p.cerceve(20, 104, 74, 54, D.gd, undefined, 5).ek(57, 132, 54, 31, KPR.ge, 'ge');
    Y.gr(p, 12, 254, 164, 118, D.mot);
    Y.gr(p, 184, 254, 132, 118, D.gun);
    Y.gr(p, 412, 254, 146, 118, D.elk);
    Y.gr(p, 566, 254, 152, 118, D.isik);
  } else {
    p.cerceve(14, 118, 96, 128, D.gd, undefined, 5.4);
    p.ek(62, 146, 60, 34, KPR.ge, 'ge');
    Y.takimKol(p, 62, 206, 54);
    Y.gr(p, 12, 262, 172, 118, D.gun);
    if (!q.radar || q.radar[1] < 200) Y.gr(p, 190, 296, 130, 84, [D.elk[0], D.elk[1]]);
    p.ek(690, 350, 168, 66, KPR.u, 'u');
    p.ek(24, 24, 36, 18, KPR.mc, 'mc');
    p.ek(W - 24, 24, 36, 18, KPR.mw, 'mw');
    if (q.n !== 'hud' && id !== 'f104' && id !== 'mig21') Y.gr(p, 478, 296, 116, 84, [D.isik[0], D.isik[1]]);
  }
  // bacak arasındaki orta pano
  if (!pr) {
    const o = Y.pano([0.732, -0.615, -0.13], [0, 0, 1], [0.2, -0.98, 0], 260, 190, q.c, { d: 8 });
    Y.gr(o, 6, 4, 248, 88, D.nav);
    Y.gr(o, 6, 94, 248, 92, D.uhf);
  }
  Y.nisan(q.n);
  Y.ortaLovye(q.k);
  Y.pedal();
  if (pr) {
    Y.gazKutu();
    // sol duvar: trim tekeri; sağ duvar: telsiz, oksijen
    const l = { u: [1, 0, 0], v: [0, -1, 0] },
      r = { u: [-1, 0, 0], v: [0, -1, 0] };
    let w = Y.pano([-0.06, -0.33, -0.322], l.u, l.v, 280, 88, q.c, { d: 10 });
    Y.gr(w, 0, 0, 280, 88, D.trim);
    w = Y.pano([-0.06, -0.43, -0.322], l.u, l.v, 300, 90, q.c, { d: 10 });
    Y.gr(w, 0, 0, 150, 90, D.nav);
    Y.gr(w, 150, 0, 150, 90, D.isi);
    if (q.sag) {
      w = Y.pano([0.6, -0.33, 0.322], r.u, r.v, 130, 160, '#24282a', { d: 14 });
      w.yaz(65, 10, 7, 'CHASSIS').yaz(100, 34, 6, 'UP').yaz(100, 132, 6, 'DOWN');
      Y.takimKol(w, 65, 84, 92);
    }
    w = Y.pano([q.sag ? 0.45 : 0.56, -0.33, 0.322], r.u, r.v, 240, 92, q.c, { d: 10 });
    Y.gr(w, 0, 0, 240, 92, D.uhf);
    w = Y.pano([q.sag ? 0.45 : 0.56, -0.43, 0.322], r.u, r.v, 240, 96, q.c, { d: 10 });
    Y.gr(w, 0, 0, 120, 96, D.oks);
    Y.gr(w, 120, 0, 120, 96, D.cb);
    Y.hortum([[-0.02, -0.4, 0.3], [0.12, -0.42, 0.26], [0.16, -0.54, 0.14], [0.06, -0.64, 0.05]], 0.012);
    return;
  }
  // jetlerde iki yan konsol
  const c = q.c;
  Y.konsol([0.612, -0.321, -0.412], [0, -0.04, 0.18], [-1, 0, 0], 184, [
    [66, (z) => Y.gr(z, 0, 0, 184, 66, [D.trim[0], D.trim[1]])],
    [176, (z) => {
      z.op((g) => {
        g.fillStyle = '#040405';
        g.fillRect(70, 14, 11, 148);
        g.fillRect(100, 14, 11, 148);
        g.strokeStyle = 'rgba(236,234,223,.8)';
        g.lineWidth = 0.6;
        for (let i = 0; i < 22; i++) {
          g.beginPath();
          g.moveTo(64, 16 + i * 6.8);
          g.lineTo(i % 5 ? 60 : 55, 16 + i * 6.8);
          g.stroke();
        }
      });
      z.T(156, 40, 1).yaz(156, 24, 4.6, { ru: 'ЗАКРЫЛКИ' }[q.dil] || 'FLAPS').T(156, 92, 1).yaz(156, 76, 4.6, { ru: 'ТОРМОЗ' }[q.dil] || 'AIR BRAKE').G(156, 140, 0.9);
    }],
    [92, (z) => Y.gr(z, 0, 0, 184, 92, D.mot)],
    [84, (z) => Y.gr(z, 0, 0, 184, 84, D.uhf)],
    [92, (z) => Y.gr(z, 0, 0, 184, 92, D.oks)],
    [70, (z) => Y.gr(z, 0, 0, 184, 70, D.cb)],
  ], c);
  Y.konsol([0.612, -0.36, 0.2335], [0, 0.04, 0.18], [-1, 0, 0], 184, [
    [88, (z) => Y.gr(z, 0, 0, 184, 88, D.elk)],
    [92, (z) => Y.gr(z, 0, 0, 184, 92, D.nav)],
    [88, (z) => Y.gr(z, 0, 0, 184, 88, D.isi)],
    [88, (z) => Y.gr(z, 0, 0, 184, 88, D.isik)],
    [88, (z) => Y.gr(z, 0, 0, 184, 88, D.cb)],
    [96, (z) => Y.gr(z, 0, 0, 184, 96, D.gun)],
  ], c);
  const G = Y.parca('gaz', [0.45, -0.345, -0.316]);
  G.yol = [-0.075, 0.075];
  Y.gazSap(G);
  for (const z of [-1, 1]) for (let i = 0; i < 5; i++) Y.kutu(KPO(0.62 - i * 0.24, -0.258, z * 0.4), 0, 0, 12, 34, 14, 26, 'koyum', { e: 3 });
  Y.boru([[0.1, -0.74, -0.045], [0.115, -0.65, -0.05], [0.12, -0.62, 0], [0.115, -0.65, 0.05], [0.1, -0.74, 0.045]], 0.0085, 'sari', 10, 5);
  Y.hortum([[0.06, -0.33, 0.33], [0.14, -0.36, 0.27], [0.16, -0.49, 0.16], [0.08, -0.63, 0.06], [0, -0.61, 0]], 0.014);
};
// Eurofighter: üç büyük ekran, ortada lövye, geniş baş üstü gösterge
KP.ucak.typh = (Y) => {
  const c = '#3b3f43',
    D = KKY.uk;
  let p = Y.yuz(-0.4, -0.2, 800, 30, '#1f2124', { d: 8 });
  p.ek(26, 15, 38, 18, KPR.mc, 'mc').ek(774, 15, 38, 18, KPR.mw, 'mw');
  ['ENG L', 'ENG R', 'HYD', 'FUEL'].forEach((t, i) => p.B(80 + i * 34, 15, 30, 15, t, 'a'));
  ['CANOPY', 'OXY', 'DASS', 'FCS'].forEach((t, i) => p.B(618 + i * 34, 15, 30, 15, t, 'r'));
  p.ek(400, 15, 118, 24, KPR.d, 'd');
  p = Y.yuz(-0.4, -0.466, 270, 128, c);
  p.cerceve(4, 6, 104, 118, 'LANDING GEAR', undefined, 5);
  p.ek(38, 36, 54, 31, KPR.ge, 'ge');
  Y.takimKol(p, 86, 70, 56);
  p.X(38, 100, 50, 13, 'EMER GEAR');
  Y.gr(p, 112, 2, 154, 124, D.gun);
  p = Y.yuz(-0.125, -0.466, 250, 128, '#1f2124', { d: 14 });
  p.tus(12, 10, 150, 108, 5, ['XPDR', 'IFF', 'LINK', 'RAD 1', 'RAD 2', '1', '2', '3', 'NAV', 'AP', '4', '5', '6', 'WPT', 'HDG', '7', '8', '9', 'ALT', 'SPD', 'CLR', '0', 'ENT', 'BRT', 'DAY'], '#3b3e42');
  p.ek(206, 44, 66, 66, KPR.a, 'a', { yu: 1 });
  p.K(190, 100, 0.8, null, 'gri').K(224, 100, 0.8, null, 'gri');
  p = Y.yuz(0.13, -0.466, 270, 128, c);
  p.ek(94, 52, 160, 80, KPR.u, 'u').ek(222, 48, 72, 72, KPR.w, 'w', { yu: 1 });
  p.dol(['T STBY|T DASS|k BRT|k VOL|T LINK'], 4, 92, 262, 34);
  Y.ortaLovye('jet');
  Y.pedal();
  Y.konsol([0.612, -0.321, -0.412], [0, -0.04, 0.18], [-1, 0, 0], 184, [
    [62, (z) => Y.gr(z, 0, 0, 184, 62, [D.trim[0], D.trim[1]])],
    [176, (z) => z.op((g) => { g.fillStyle = '#040405'; g.fillRect(70, 14, 11, 148); g.fillRect(100, 14, 11, 148); }).yaz(40, 16, 5, 'REHEAT').yaz(40, 62, 5, 'MAX DRY').yaz(40, 156, 5, 'IDLE').T(156, 40, 1).yaz(156, 24, 4.6, 'FLAPS').G(156, 110, 0.9).yaz(156, 92, 4.6, 'HP COCK')],
    [92, (z) => Y.gr(z, 0, 0, 184, 92, D.uhf)],
    [92, (z) => Y.gr(z, 0, 0, 184, 92, D.oks)],
    [92, (z) => Y.gr(z, 0, 0, 184, 92, D.isik)],
  ], c);
  Y.konsol([0.612, -0.36, 0.2335], [0, 0.04, 0.18], [-1, 0, 0], 184, [
    [88, (z) => Y.gr(z, 0, 0, 184, 88, D.elk)],
    [92, (z) => Y.gr(z, 0, 0, 184, 92, D.nav)],
    [88, (z) => Y.gr(z, 0, 0, 184, 88, D.isi)],
    [96, (z) => Y.gr(z, 0, 0, 184, 96, D.cb)],
    [110, (z) => z.izgara(92, 55, 150, 84)],
  ], c);
  const G = Y.parca('gaz', [0.45, -0.345, -0.316]);
  G.yol = [-0.075, 0.075];
  Y.gazSap(G);
  Y.boru([[0.1, -0.74, -0.045], [0.115, -0.65, -0.05], [0.12, -0.62, 0], [0.115, -0.65, 0.05], [0.1, -0.74, 0.045]], 0.0085, 'sari', 10, 5);
  Y.hortum([[0.06, -0.33, 0.33], [0.14, -0.36, 0.27], [0.16, -0.49, 0.16], [0.08, -0.63, 0.06], [0, -0.61, 0]], 0.014);
};
for (const k in KKP) KP.ucak[k] = (Y) => KP.savas(Y, k);

// ---------- nişangâh camı: sonsuza odaklı görünen turuncu desen
KP.nisT = function (t) {
  const c = this.nT || (this.nT = {});
  return (
    c[t] ||
    (c[t] = GX.tex(256, 256, (g) => {
      g.fillStyle = 'rgba(150,190,200,.07)';
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = 'rgba(225,240,245,.4)';
      g.lineWidth = 3;
      g.strokeRect(1, 1, 254, 254);
      g.strokeStyle = g.fillStyle = t === 'halka' || t === 'revi' ? '#ffb545' : '#ff8a3a';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(128, 128, t === 'nokta' ? 46 : 66, 0, TAU);
      if (t === 'asp' || t === 'a4') {
        // cayrolu nişangâh: halka yerine küçük baklavalar
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU,
            x = 128 + Math.cos(a) * 66,
            y = 128 + Math.sin(a) * 66;
          g.moveTo(x, y - 7);
          g.lineTo(x + 6, y);
          g.lineTo(x, y + 7);
          g.lineTo(x - 6, y);
          g.closePath();
        }
        g.fill();
      } else {
        g.moveTo(24, 128);
        g.lineTo(82, 128);
        g.moveTo(174, 128);
        g.lineTo(232, 128);
        if (t !== 'nokta') {
          g.moveTo(128, 174);
          g.lineTo(128, 232);
        }
        g.stroke();
      }
      g.beginPath();
      g.arc(128, 128, 5, 0, TAU);
      g.fill();
    }))
  );
};
{
  const K0 = KP.kur,
    C0 = KP.ciz,
    U = KP.ucak;
  let sonY = null;
  for (const k in KKP) {
    const f = U[k];
    U[k] = (Y) => (f(Y), (sonY = Y));
  }
  KP.kur = function (O) {
    if (!O || O.kp || !U[O.id]) return;
    sonY = null;
    K0.call(this, O);
    const q = KKP[O.id];
    if (!O.kp || !(q || O.id === 'typh')) return;
    if (sonY) Object.assign(this.cep, { nis: sonY.nis, kk: sonY.kk });
    O.kk = this.cep.kk;
    const T = GX.T,
      n = this.cep.nis;
    if (n) {
      const m = new T.Mesh(
        new T.PlaneGeometry(n.w, n.h),
        this['nM' + n.t] || (this['nM' + n.t] = new T.MeshBasicMaterial({ map: this.nisT(n.t), transparent: true, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide })),
      );
      m.position.set(n.x, n.y, n.z);
      m.rotation.y = -Math.PI / 2;
      m.layers.set(1);
      m.renderOrder = 3;
      O.kp.g.add(m);
    }
    // duvarların rengi uçağın gerçek iç boyası
    if (q)
      O.ck.traverse((m) => {
        if (!m.isMesh || (m.name !== 'i_wall' && m.name !== 'i_grey' && m.name !== 'i_trim')) return;
        const k = m.name + q.d;
        if (!FM.cM) FM.cM = {};
        let M = FM.cM[k];
        if (!M) {
          const a = GX.mat(m.name);
          M = FM.cM[k] = new T.MeshStandardMaterial().copy(a);
          M.onBeforeCompile = a.onBeforeCompile;
          M.customProgramCacheKey = a.customProgramCacheKey;
          M.color.set(q.d);
          if (m.name === 'i_trim') M.color.multiplyScalar(0.72);
        }
        m.material = M;
      });
  };
  KP.ciz = function () {
    C0.call(this);
    const O = FM.ob,
      a = FM.a;
    if (!O.kk && !O.scr.includes('rs')) return;
    const g = FM.sc.getContext('2d'),
      on = FM.pw >= 1,
      F = (s) => (g.font = `700 ${s}px ${KPF}`);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    (O.kk || []).forEach((k, i) => {
      const d = KKD[k === 'g_' ? 'g' : k],
        R = kkR(i),
        [t, u, m0, m1, bu, kc, f, ye] = d,
        A = (v) => (135 + (270 * (v - m0)) / (m1 - m0)) * RAD;
      g.save();
      g.beginPath();
      g.rect(R[0], R[1], 150, 150);
      g.clip();
      g.fillStyle = '#0b0c0e';
      g.fillRect(R[0], R[1], 150, 150);
      g.translate(R[0] + 75, R[1] + 75);
      if (ye) {
        g.strokeStyle = '#3dbf62';
        g.lineWidth = 6;
        g.beginPath();
        g.arc(0, 0, 66, A(ye[0]), A(ye[1]));
        g.stroke();
        g.strokeStyle = '#e0412f';
        g.beginPath();
        g.moveTo(Math.cos(A(m1)) * 70, Math.sin(A(m1)) * 70);
        g.lineTo(Math.cos(A(m1)) * 54, Math.sin(A(m1)) * 54);
        g.stroke();
      }
      g.strokeStyle = g.fillStyle = '#ecebe3';
      F(18);
      const n = Math.round((m1 - m0) / kc),
        b = Math.round(bu / kc);
      for (let j = 0; j <= n; j++) {
        const v = m0 + j * kc,
          r = A(v),
          B = j % b === 0;
        g.lineWidth = B ? 3 : 1.4;
        g.beginPath();
        g.moveTo(Math.cos(r) * 70, Math.sin(r) * 70);
        g.lineTo(Math.cos(r) * (B ? 58 : 63), Math.sin(r) * (B ? 58 : 63));
        g.stroke();
        if (B) g.fillText(+v.toFixed(1), Math.cos(r) * 44, Math.sin(r) * 44);
      }
      g.fillStyle = '#b9bdb6';
      F(13);
      g.fillText(TL(t), 0, 50, 62);
      F(12);
      g.fillText(u, 0, 63);
      const v = clamp(f(a) || 0, m0, m1);
      g.translate(-100, -100);
      FM.hand(g, A(v), 58, 6);
      g.restore();
    });
    if (O.scr.includes('rs')) {
      // radar: süpüren çizgi, karşıdaki uçaklar
      const R = KKR,
        t = GX.time;
      g.save();
      g.beginPath();
      g.rect(R[0], R[1], 200, 200);
      g.clip();
      g.fillStyle = '#04140a';
      g.fillRect(R[0], R[1], 200, 200);
      g.translate(R[0] + 100, R[1] + 100);
      if (on) {
        g.strokeStyle = 'rgba(70,255,138,.38)';
        g.lineWidth = 1.5;
        g.beginPath();
        for (const y of [-50, 0, 50]) {
          g.moveTo(-90, y);
          g.lineTo(90, y);
        }
        for (const x of [-45, 0, 45]) {
          g.moveTo(x, -90);
          g.lineTo(x, 90);
        }
        g.stroke();
        const x = Math.sin(t * 2.2) * 84,
          G = g.createLinearGradient(x - 26, 0, x + 26, 0);
        G.addColorStop(0, 'rgba(70,255,138,0)');
        G.addColorStop(0.5, 'rgba(120,255,170,.5)');
        G.addColorStop(1, 'rgba(70,255,138,0)');
        g.fillStyle = G;
        g.fillRect(x - 26, -90, 52, 180);
        g.save();
        g.rotate(-a.bank);
        g.fillStyle = '#7dffb0';
        g.fillRect(-60, -1.5, 40, 3);
        g.fillRect(20, -1.5, 40, 3);
        g.restore();
        for (const b of (typeof SV !== 'undefined' && SV.B) || []) {
          if (b.olu || b === SV.ben || !b.p) continue;
          const v = b.p.clone().sub(a.p),
            f = v.dot(a.F),
            d = v.length(),
            s = v.dot(a.R || v.clone().crossVectors(a.F, a.U));
          if (f < 0 || d > 9000) continue;
          const h = Math.atan2(s, f) / 1.05;
          if (Math.abs(h) < 1) g.fillRect(h * 86 - 7, 86 - (d / 9000) * 172 - 3, 14, 6);
        }
      }
      g.restore();
    }
  };
}
