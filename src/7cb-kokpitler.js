// =====================================================================
//  KOKPİT YERLEŞİMLERİ: Hürkuş, Cessna ve yolcu uçakları; telsiz, otopilot ve uçuş bilgisayarı ekranları.
// =====================================================================

// ---------- Hürkuş: iki yan konsol, ortada uzun lövye
KP.ucak.hurkus = (Y) => {
  const c = '#34373b';
  // siperlik altı uyarı kutuları
  let p = Y.pano([0.708, -0.2, -0.36], [0, 0, 1], [0, -1, 0], 150, 21, '#17181a', { d: 14, vida: 0 });
  p.ek(24, 10.5, 34, 14, KPR.mc, 'mc').B(62, 10.5, 30, 14, 'CANOPY', 'r').B(97, 10.5, 30, 14, 'OBOGS', 'a').B(130, 10.5, 28, 14, 'LAMP/TEST', 'w');
  p = Y.pano([0.708, -0.2, 0.21], [0, 0, 1], [0, -1, 0], 150, 21, '#17181a', { d: 14, vida: 0 });
  p.ek(126, 10.5, 34, 14, KPR.mw, 'mw').B(88, 10.5, 30, 14, 'OIL/PRESS', 'r').B(53, 10.5, 30, 14, 'FUEL/PRESS', 'a').B(20, 10.5, 28, 14, 'AP', 'g');
  // yan şeritler
  p = Y.yuz(-0.408, -0.226, 98, 212, c);
  p.grup(0, 2, 98, 96, 'MASTER', ['G BATT^b|T GEN', 'T AVIONICS|T STBY BATT']);
  p.grup(0, 98, 98, 112, 'ENGINE', ['K IGNITION:AUTO,ON', 'G START|T FUEL/PUMP']);
  p = Y.yuz(0.31, -0.226, 98, 212, c);
  p.ek(49, 46, 66, 66, KPR.q, 'q', { yu: 1 });
  p.grup(0, 90, 98, 120, 'LIGHTS', ['k PANEL|k FLOOD', 'T NAV|T STROBE', 'T LAND|T TAXI']);
  // ekranların altı: orta tuş takımı, iniş takımı, uyarılar
  p = Y.yuz(-0.1, -0.462, 200, 132, '#1f2124', { d: 22 });
  p.ek(100, 17, 170, 24, KPR.d, 'd');
  p.tus(10, 33, 128, 80, 5, ['1', '2|ABC', '3|DEF', 'COM', 'NAV', '4|GHI', '5|JKL', '6|MNO', 'XPDR', 'FPL', '7|PQRS', '8|TUV', '9|WXYZ', 'BARO', 'HDG', 'CLR', '0', 'ENT', 'BRT', 'ALT'], '#3b3e42');
  p.K(168, 58, 1, null, 'gri').yaz(168, 40, 4.6, 'VOL').K(168, 98, 1, null, 'gri').yaz(168, 80, 4.6, 'CURSOR');
  p = Y.yuz(-0.408, -0.446, 300, 146, c);
  p.cerceve(3, 6, 112, 136, 'LANDING GEAR', undefined, 5);
  p.ek(36, 28, 52, 30, KPR.ge, 'ge');
  p.X(36, 112, 50, 13, 'EMER GEAR').T(36, 78, 1, -1).yaz(36, 62, 5, 'ANTI SKID');
  Y.takimKol(p, 88, 74);
  p.grup(116, 3, 184, 139, 'TRIM', ['K AILERON|K RUDDER|T TRIM/DISC', 'T PITOT|T PROBE|G PROP/FEATHER', 'L FEATHER^a|L BETA^g|L IGN^g']);
  p = Y.yuz(0.108, -0.446, 300, 146, c);
  p.ek(38, 40, 58, 58, KPR.a, 'a', { yu: 1 });
  p.ek(106, 40, 58, 58, KPR.r, 'r', { yu: 1 });
  p.ek(214, 48, 136, 88, KPR.u, 'u');
  p.dol(['C PFD:5|C MFD:5|C COM:3|C NAV:3|C ADC:2|C EFIS:7|C AP:5|C TRIM:10'], 4, 98, 292, 44);
  // yan konsollar
  for (const z of [-0.336, 0.336]) Y.kutu(KPO(0.14, -0.44, z), 0, 0, 150, 960, -560, -8, ['#26282b', 0.7, 0.05, 0], { e: 6 });
  Y.konsol([0.6, -0.436, -0.408], [0, 0, 1], [-1, 0, 0], 144, [
    [60, (q) => q.grup(0, 0, 144, 60, 'ELT / LIGHTS', ['T ELT|T ANTI/COLL|G EMER/LT^a'])],
    [200, (q) => q.yaz(30, 14, 5.4, 'MAX').yaz(30, 104, 5.4, 'IDLE').yaz(30, 150, 5.4, 'BETA').yaz(30, 184, 5.4, 'CUT OFF', { c: '#ff6a55' }).op((g) => { g.fillStyle = '#040405'; g.fillRect(56, 12, 10, 172); g.fillRect(82, 12, 10, 172); g.strokeStyle = 'rgba(236,234,223,.8)'; g.lineWidth = 0.6; for (let i = 0; i < 25; i++) { g.beginPath(); g.moveTo(50, 14 + i * 6.8); g.lineTo(i % 5 ? 46 : 41, 14 + i * 6.8); g.stroke(); } }).T(122, 40, 0.9).yaz(122, 24, 4.6, 'FLAPS').G(122, 100, 0.85).yaz(122, 80, 4.6, 'PMU').T(122, 160, 0.9).yaz(122, 144, 4.6, 'BRAKE')],
    [70, (q) => q.grup(0, 0, 144, 70, 'AUDIO', ['k COM 1|k COM 2|k NAV|k ICS'])],
    [70, (q) => q.grup(0, 0, 144, 70, 'G-SUIT / OXY', ['T TEST|K FLOW:LO,MED,HI|L OK^g*'])],
    [90, (q) => q.grup(0, 0, 144, 90, 'CIRCUIT', ['C 1:5|C 2:5|C 3:3|C 4:7|C 5:2', 'C 6:10|C 7:5|C 8:15|C 9:5|C 10:3'])],
  ], c);
  Y.konsol([0.6, -0.436, 0.264], [0, 0, 1], [-1, 0, 0], 144, [
    [84, (q) => q.grup(0, 0, 144, 84, 'ENVIRONMENT', ['K TEMP:COLD,AUTO,HOT|K FAN:OFF,LO,HI|T RAM AIR'])],
    [66, (q) => q.grup(0, 0, 144, 66, 'ANTI ICE', ['T PITOT|T W/SHLD|T INERT/SEP|L HEAT^g*'])],
    [90, (q) => q.grup(0, 0, 144, 90, 'OXYGEN', ['=|D 1850^g', 'T 100%|T NORM|G EMER'])],
    [70, (q) => q.grup(0, 0, 144, 70, 'DATA', ['D USB 1^c|D USB 2^c', 'T LOAD|T ERASE'])],
    [120, (q) => q.grup(0, 0, 144, 120, 'CIRCUIT', ['C 11:5|C 12:5|C 13:3|C 14:7|C 15:2', 'C 16:10|C 17:5|C 18:15|C 19:5|C 20:3', 'C 21:2|C 22:5|C 23:1|C 24:5|C 25:3'])],
  ], c);
  // uzun lövye
  const S = Y.parca('lovye', [0.5, -0.95, 0]);
  S.aci = 0.13;
  Y.koruk(KPO(0.5, -1.05, 0), 0, 0, 70, 90, 26);
  S.cubuk(KPO(0, 0, 0), [0, 0, 0], [0, 0, 470], 13, 12, 'koyum', 12);
  S.don(KPO(0, 0, 0), 0, 0, [[470, 15], [474, 18], [500, 18], [508, 15], [524, 14]], 'siyah', { n: 14 });
  Y.lovye(S, 520);
  const G = Y.parca('gaz', [0.45, -0.447, -0.334]);
  G.yol = [-0.06, 0.07];
  Y.gazSap(G);
  // kasnak: pusula, aynalar, tutamak
  p = Y.pano([0.655, 0.212, -0.03], [0, 0, 1], [0, -1, 0], 60, 46, '#17181a', { d: 46, vida: 0 });
  p.D_(30, 24, 46, 22, '9  ·  E  ·  12', '#f0ead8');
  for (const z of [-1, 1]) {
    const b = kpB([0.64, 0.115, z * 0.3 - 0.045], [z * 0.25, 0, 1], [0, -1, 0]);
    Y.kutu(b, 45, 18, 90, 36, -10, 0, 'siyah', { e: 3 });
    Y.kutu(b, 45, 18, 82, 28, 0, 0.6, ['#c9d2da', 0.04, 1, 0], { e: 0 });
  }
  // fırlatma kolu, hortum
  Y.boru([[0.27, -0.64, -0.045], [0.28, -0.55, -0.05], [0.285, -0.52, 0], [0.28, -0.55, 0.05], [0.27, -0.64, 0.045]], 0.0085, 'sari', 10, 5);
  Y.hortum([[-0.05, -0.43, 0.33], [0.1, -0.4, 0.28], [0.14, -0.52, 0.16], [0.05, -0.62, 0.06], [-0.05, -0.6, 0]], 0.013);
  Y.pano([0.5, -0.31, -0.384], [-1, 0, 0], [0, -1, 0], 120, 34, '#b3190f', { d: 4 }).yaz(60, 12, 9, 'CANOPY JETTISON').yaz(60, 24, 5.4, 'PULL HANDLE · PUSH UP');
};

// ---------- Cessna: iki lövye, telsiz rafı, itmeli çekmeli kollar
KP.ucak.c172 = (Y, K) => {
  const c = '#2f3236';
  let p = Y.yuz(-0.243, -0.224, 58, 262, c);
  p.K(29, 44, 1.15, ['OFF', 'R', 'L', 'BOTH', 'START'], 'metal').yaz(29, 13, 5.4, 'MAGNETOS');
  p.op((g) => { g.fillStyle = '#b3190f'; g.fillRect(9, 78, 40, 34); });
  p.kutuTus(19, 95, 15, 30, 'BAT', '#b3190f').kutuTus(39, 95, 15, 30, 'ALT', '#b3190f').yaz(29, 73, 5, 'MASTER');
  p.kutuTus(29, 138, 34, 26, 'AVIONICS', '#e8e6dc', '#111');
  p.dol(['L LOW/VOLTS^r', 'C ALT:60|C BAT:60', 'C AVN 1:15|C AVN 2:15'], 3, 158, 52, 102);
  // telsiz rafı
  p = Y.yuz(0.222, -0.424, 276, 92, '#1d1f22', { d: 16 });
  for (let i = 0; i < 2; i++) {
    const y = 23 + i * 32;
    p.cerceve(3, y - 15, 270, 29.5, 0);
    p.ek(62, y, 58, 14, KPRi('x', i * 2, 6), 'x', { ce: 1.6 }).ek(130, y, 58, 14, KPRi('x', i * 2 + 1, 6), 'x', { ce: 1.6 });
    p.B(96, y, 7, 10, '↔', 'w').K(178, y + 1, 0.8, null, 'gri').K(206, y + 1, 0.62, null, 'gri').K(17, y + 1, 0.6, null, 'gri');
    p.yaz(62, y - 11.6, 4.2, 'COM ' + (i + 1)).yaz(130, y - 11.6, 4.2, 'STANDBY').tus(222, y - 9, 46, 20, 3, ['25', 'ID', 'MON', 'NAV', 'TX', 'RX'], '#3b3e42');
  }
  p.ek(62, 81, 58, 13, KPRi('x', 4, 6), 'x', { ce: 1.4 }).yaz(20, 81, 4.8, 'XPDR').tus(96, 73, 172, 16, 8, ['0', '1', '2', '3', '4', '5', '6', '7'], '#3b3e42');
  // torpido gözü
  p = Y.yuz(0.512, -0.424, 270, 172, '#3a3c3f', { d: 10 });
  p.cerceve(8, 8, 254, 156, 0, 'rgba(0,0,0,.65)').yaz(135, 42, 8, 'MAP COMPARTMENT').yaz(135, 58, 6, 'MAX LOAD 5 LBS');
  p.don2(135, 92, 13, 'metal');
  // gaz, karışım, karbüratör ısısı
  p = Y.yuz(-0.176, -0.494, 316, 88, c);
  ['BEACON', 'LAND', 'TAXI', 'NAV', 'STROBE', 'PITOT'].forEach((t, i) => p.kutuTus(26 + i * 31, 28, 25, 30, t, '#e8e6dc', '#15171a'));
  p.dol(['k PANEL|k RADIO|k PEDESTAL'], 198, 6, 116, 44).dol(['C INSTR:5|C BCN:10|C LAND:15|C TAXI:10|C NAV:10|C STRB:5|C PIT:10|C FLAP:10|C FUEL:15|C STALL:5'], 4, 50, 308, 36);
  p = Y.yuz(0.146, -0.52, 244, 78, c, { d: 22 });
  p.yaz(82, 8, 5.4, 'THROTTLE/PUSH OPEN').yaz(150, 8, 5.4, 'MIXTURE/PULL LEAN', { c: '#ff7a66' }).yaz(24, 10, 5, 'CARB/HEAT').yaz(208, 8, 5, 'WING FLAPS');
  const it = (Q, b, x, y, r, k, l) => {
    Q.don(b, x, y, [[0, 9], [5, 8.6], [6, 6]], 'metal', { n: 6, d: 1 });
    Q.don(b, x, y, [[5, 3.4], [l, 3.4]], 'metal', { n: 10 });
    Q.don(b, x, y, [[l, r * 0.7], [l + 4, r], [l + 16, r], [l + 20, r * 0.8]], k, { n: 20 });
  };
  it(Y, p.b, 24, 40, 8, 'acik', 14);
  it(Y, p.b, 150, 38, 13, ['#c0261a', 0.35, 0, 0], 20);
  const g0 = kpP(p.b, 82, 38, 0),
    G = Y.parca('gaz', g0);
  G.yol = [-0.05, 0.02];
  G.duz = 1;
  it(G, { ...p.b, o: [0, 0, 0] }, 0, 0, 15, ['#101113', 0.4, 0, 0], 24);
  p.op((g) => { g.fillStyle = '#050506'; g.fillRect(203, 16, 8, 44); });
  ['0°', '10°', '20°', '30°'].forEach((t, i) => p.yaz(224, 20 + i * 12, 4.6, t));
  const f = Y.parca('flap', kpP(p.b, 207, 21, 0));
  f.kay = kpV(p.b, 0, 1, 0).map((q) => q * 0.035);
  f.kutu({ ...p.b, o: [0, 0, 0] }, 0, 0, 17, 8, 2, 16, 'beyaz', { e: 2 });
  // sol kapı: kol, cam mandalı, cep
  const sol = kpB([0.44, -0.33, -0.224], [-1, 0, 0], [0, -1, 0.05]);
  Y.kutu(sol, 90, 40, 120, 30, 0, 26, ['#22242a', 0.7, 0, 0], { e: 6 });
  Y.cubuk(sol, [60, 100, 0], [60, 100, 22], 8, 7, 'metal', 10);
  Y.cubuk(sol, [60, 100, 20], [140, 108, 24], 5, 6.5, 'metal', 10);
  Y.pano([0.2, -0.285, -0.231], [-1, 0, 0], [0, -1, 0.03], 100, 34, '#1a1b1d', { d: 2 }).yaz(50, 10, 6, 'DOOR LATCH').yaz(50, 22, 5, 'CLOSE · OPEN · LOCK');
  Y.pano([0.3, -0.6, -0.236], [-1, 0, 0], [0, -1, 0], 260, 150, '#4a4640', { d: 12, vida: 0 }).cerceve(6, 6, 248, 138, 0, 'rgba(20,18,14,.9)').yaz(130, 22, 7, 'PILOT OPERATING HANDBOOK');
  // tavan: hoparlör, ışık, havalandırma
  p = Y.pano([-0.12, 0.372, 0.19], [0, 0, 1], [1, 0, 0], 160, 120, '#c4beb0', { d: 14 });
  p.izgara(80, 42, 110, 50).L(40, 96, 'w', 0, 1.6).L(120, 96, 'w', 0, 1.6).T(80, 96, 0.9);
  for (const z of [-0.2, 0.74]) Y.don(kpB([0.2, 0.33, z], [0, 0, 1], [0, -1, 0]), 0, 0, [[0, 26], [10, 26], [14, 22], [14, 16], [6, 12]], 'siyah', { n: 20 });
  p = Y.pano([0.3, 0.34, 0.24], [0, 0, 1], [0, -1, 0], 62, 62, '#1a1b1d', { d: 12, vida: 0 });
  p.op((g) => { g.fillStyle = '#efeee6'; g.beginPath(); g.arc(31, 31, 26, 0, TAU); g.fill(); g.fillStyle = '#111'; for (let i = -2; i <= 5; i++) { const q = (-200 + (i + 2) * 32) * RAD; g.font = `700 7px ${KPF}`; g.textAlign = 'center'; g.fillText(i * 10, 31 + Math.cos(q) * 19, 34 + Math.sin(q) * 19); } g.strokeStyle = '#c22'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(31, 31); g.lineTo(31 + Math.cos(-1.4) * 17, 31 + Math.sin(-1.4) * 17); g.stroke(); });
  Y.kart(K, 'C172S', ['VR 55 KIAS', 'VX 62 · VY 74', 'GLIDE 68', 'FLAPS 110/85', 'FUEL BOTH']);
};
// tuş yüzlü büyük anahtar (Cessna kontağı)
KPP.prototype.kutuTus = function (x, y, w, h, t, c, f = '#fff') {
  this.golge(x, y + 2, w * 0.7, h * 0.75, 0.8);
  this.op((g) => { g.fillStyle = c; g.fillRect(x - w / 2, y - h / 2, w, h); });
  this.yaz(x, y, Math.min(7, w * 0.42), t, { c: f, m: w * 0.9 });
  this.Y.kutu(this.b, x, y, w, h, 0, 7, ['#ffffff', 0.4, 0, 0], { t: 1, e: 1.6, ey: -1, yc: c });
  return this;
};
KPP.prototype.don2 = function (x, y, r, k) {
  this.golge(x, y + 2, r * 1.6, r * 1.7, 0.7);
  this.Y.don(this.b, x, y, [[0, r], [5, r * 0.96], [7, r * 0.7]], k, { n: 20 });
  this.Y.kutu(this.b, x, y, r * 0.24, r * 1.1, 7, 9, 'siyah', { e: 0.4 });
  return this;
};
// lövye göbeğindeki kontrol kartı
KPK.prototype.kart = function (K, t, L) {
  const q = this.parca('kart', [0, 0, 0]),
    b = kpB([-0.031, 0.034, -0.052], [0, 0, 1], [-0.1, -1, 0]);
  q.yk = 1;
  b.id = this.L.length + 1;
  const D = { w: 104, h: 62, c: '#efece0', ops: [], vida: 0, yip: 0.3 };
  this.L.push(D);
  const p = new KPP(q, b, D);
  q.kutu(b, 52, 31, 104, 62, -1.2, 0, ['#ffffff', 0.7, 0, 0], { t: 1, e: 0, yc: '#efece0' });
  p.yaz(52, 8, 8, t, { c: '#14171a', b: 800 });
  L.forEach((s, i) => p.yaz(8, 19 + i * 8.6, 6.4, s, { c: '#22262a', al: 'left' }).op((g) => { g.strokeStyle = '#8a8a80'; g.lineWidth = 0.3; g.strokeRect(90, 16.4 + i * 8.6, 5, 5); }));
  q.kutu(b, 52, -2, 46, 9, -2, 5, 'metal', { e: 1.4 });
  for (const x of [-34, 138]) {
    // boynuz düğmeleri
    q.don(b, x < 0 ? -78 : 182, -60, [[-6, 5], [3, 4.6], [4, 3]], 'acik', { n: 10 });
  }
};

// ---------- yolcu uçakları ve özel jet
KP.jet = (Y, K, o) => {
  const px = Y.pxx,
    zc = K.cy,
    L = zc - K.hw,
    R = zc + K.hw,
    X = px - 0.108,
    c = o.c,
    ck = o.ck || c,
    S = K.scr.map((s) => ({ k: s[0], z: -s[2], w: s[4], h: s[5] })),
    sol = S[0].z - S[0].w / 2 - 0.024,
    e = S.find((s) => s.k === 'e'),
    n1 = S[1],
    n2 = S[3],
    d = '#1b1c1e';
  let p;
  // siperlik kutusu: ikaz ışıkları, ekran seçiciler, otopilot paneli
  const gy = -0.13,
    gv = [-0.14, -0.99, 0],
    gu = [0, 0, 1],
    mw = o.mcp * 1000,
    m0 = zc - o.mcp / 2;
  Y.kutu(kpB([X + 0.006, gy + 0.004, -0.17], gu, gv), (zc * 2 + 0.34) * 500, 36, (zc * 2 + 0.34) * 1000, 74, -76, -3, ['#1d1e20', 0.75, 0.02, 0], { e: 8 });
  p = Y.pano([X, gy, m0], gu, gv, mw, 68, ck, { d: 8 });
  const T = ['COURSE', 'IAS / MACH', 'HEADING', 'ALTITUDE', 'VERT SPEED', 'COURSE'];
  T.forEach((t, i) => {
    const x = (mw / 6) * (i + 0.5);
    p.yaz(x, 5.6, 5, t).ek(x, 16, Math.min(58, mw / 6 - 16), 13, KPRi('k', i, 7), 'k', { ce: 1.6 });
    p.K(x, 38, 0.72, null, i === 1 || i === 3 ? 'gri' : 'siyah');
  });
  const B = ['F/D', 'N1', 'SPEED', 'LVL CHG', 'VNAV', 'HDG SEL', 'LNAV', 'VOR LOC', 'APP', 'ALT HLD', 'V/S'];
  B.forEach((t, i) => p.B(((mw - 44) / B.length) * (i + 0.5) + 2, 58, ((mw - 44) / B.length) * 0.78, 11, t, 'g', i === 2 || i === 6));
  p.ek(mw - 23, 58, 34, 11, KPRi('k', 6, 7), 'k', { ce: 1.4 });
  for (const s of [0, 1]) {
    // ekran seçici ve ana ikaz: her pilotun önünde
    const ef = Math.min(0.15, m0 - 0.012 + 0.1),
      z0 = s ? 2 * zc - (m0 - 0.006) : m0 - 0.006 - ef;
    if (o.efis !== 0) {
      p = Y.pano([X, gy, z0], gu, gv, ef * 1000, 68, ck, { d: 8 });
      p.K(ef * 260, 26, 0.86, ['APP', 'VOR', 'MAP', 'PLN']).K(ef * 740, 26, 0.86, ['10', '20', '40', '80', '160']);
      p.tus(4, 45, ef * 1000 - 8, 20, 7, ['WXR', 'STA', 'WPT', 'ARPT', 'DATA', 'POS', 'TERR'], '#2a2c2e', { d: 0.86, z: 4 });
    }
    const wz = s ? 2 * zc - m0 + ef + 0.012 : m0 - ef - 0.012 - 0.104;
    if (o.ikaz !== 0) {
      p = Y.pano([X, gy, wz], gu, gv, 104, 68, d, { d: 8 });
      p.ek(27, 16, 42, 20, KPR.mw, 'mw', { ce: 1.6 }).ek(77, 16, 42, 20, KPR.mc, 'mc', { ce: 1.6 });
      p.tus(4, 32, 96, 32, 3, s ? ['ANTI ICE', 'HYD', 'DOORS', 'ENG', 'OVHD', 'AIR COND'] : ['FLT CONT', 'IRS', 'FUEL', 'ELEC', 'APU', 'OVHT/DET'], '#121210', { z: 2, d: 0.92, c: '#6b6652' });
    }
  }
  // ekran aralarında: yedek ufuk ve iniş takımı kolu
  const g1 = [n1.z + n1.w / 2 + 0.024, e.z - e.w / 2 - 0.024],
    g2 = [e.z + e.w / 2 + 0.024, n2.z - n2.w / 2 - 0.024];
  let tak = 0;
  const takim = (q, w, y0) => {
    q.cerceve(3, y0, w - 6, 170, 'LANDING GEAR', undefined, 5);
    q.ek(w / 2, y0 + 26, Math.min(58, w - 24), Math.min(33, (w - 24) * 0.57), KPR.ge, 'ge');
    Y.takimKol(q, w / 2 + 8, y0 + 104, 70);
    q.yaz(w / 2, y0 + 158, 4.6, 'OVERRIDE');
    tak = 1;
  };
  if (g1[1] - g1[0] > 0.07) {
    const w = (g1[1] - g1[0]) * 1000;
    p = Y.yuz(g1[0], -0.226, w, 272, c);
    p.ek(w / 2, 44, w - 26, w - 26, KPR.a, 'a').yaz(w / 2, 9, 4.6, 'STANDBY');
    p.K(w / 2, 122, 1, ['RTO', 'OFF', '1', '2', '3', 'MAX']).yaz(w / 2, 96, 5, 'AUTO BRAKE');
    p.B(w / 2, 158, w * 0.6, 14, 'AUTO BRAKE/DISARM', 'a').B(w / 2, 180, w * 0.6, 14, 'ANTISKID/INOP', 'a');
    p.dol(['K N1 SET:1,AUTO,2', 'k SPD REF'], 2, 192, w - 4, 78);
  }
  if (g2[1] - g2[0] > 0.07) {
    const w = (g2[1] - g2[0]) * 1000;
    p = Y.yuz(g2[0], -0.226, w, 272, c);
    p.B(w * 0.3, 14, w * 0.36, 14, 'BELOW G/S', 'a').B(w * 0.7, 14, w * 0.36, 14, 'TERR/INHIB', 'w');
    p.B(w * 0.3, 32, w * 0.36, 14, 'FLAP/TRANSIT', 'a').B(w * 0.7, 32, w * 0.36, 14, 'FLAP/EXT', 'g', 1);
    takim(p, w, 46);
    p.dol(['T GRD PROX|T NOSE/STEER'], 2, 220, w - 4, 50);
  }
  // dış şeritler
  const sw = (sol - L - 0.014) * 1000;
  const yan = (z, w, s) => {
    const q = Y.yuz(z, -0.226, w, 272, c),
      ic = s ? 0 : Math.max(0, w - 110);
    if (!tak) takim(q, w, 4), q.dol(['T TAXI|T LAND', 'L CAB/ALT^a|L DOOR^r'], 2, 178, w - 4, 92);
    else if (w > 200) {
      q.ek(ic + 55, 52, 74, 74, KPR.q, 'q', { yu: 1 }).yaz(ic + 55, 8, 5, 'CLOCK').dol(['k PFD|k ND', 'k MAP|k FLOOD', 'T CHR|T DATE'], ic, 100, 110, 170);
      const x0 = s ? 112 : 2,
        W = w - 116;
      q.cerceve(x0 + 2, 6, W - 6, 124, 'OXYGEN', undefined, 6);
      q.D_(x0 + W / 2, 34, 70, 22, 'PRESS TO TEST', '#ffd9a0').B(x0 + W / 2, 66, 52, 18, 'N   100%', 'w').K(x0 + W / 2, 102, 1, null, 'gri');
      Y.don(q.b, x0 + W * 0.5, 184, [[0, 44], [8, 44], [12, 38], [12, 30], [4, 24], [4, 10], [10, 8]], 'siyah', { n: 28 });
      q.golge(x0 + W / 2, 188, 60, 60, 0.6).dol(['T FOOT AIR|T WSHLD AIR'], x0, 230, W, 40);
      if (W > 210) q.dol(['k MAIN PNL|k BACKGND|k AFDS'], x0, 132, W, 0.1);
    } else q.ek(w / 2, 46, Math.min(66, w - 24), Math.min(66, w - 24), KPR.q, 'q', { yu: 1 }).dol(['k PFD|k ND', 'k MAP|k CDU', 'T CHR|T TEST'], 0, 92, w, 176);
  };
  if (sw > 60) yan(L + 0.012, sw, 0);
  const sz = S[4].z + S[4].w / 2 + 0.024;
  if (R - sz - 0.014 > 0.06) {
    const w = (R - sz - 0.014) * 1000,
      t = tak;
    tak = 1;
    yan(sz, w, 1);
    tak = t;
  }
  // --- orta konsol
  const x0 = px - 0.105,
    kv = kpN([-0.35 - x0, -0.09, 0]),
    kp = (x) => [x0 + kv[0] * x * 0.001, -0.538 + kv[1] * x * 0.001, zc - 0.166];
  p = Y.pano(kp(0), gu, kv, 332, 200, ck, { d: 40 });
  Y.fms.call(Y, p, 6, 5, 154, 190);
  Y.fms.call(Y, p, 172, 5, 154, 190);
  p = Y.pano(kp(203), gu, kv, 332, 214, ck, { d: 40 });
  p.op((g) => {
    g.fillStyle = '#050506';
    for (const x of o.kol) g.fillRect(166 + x - 3, 40, 6, 104);
    g.fillRect(70, 30, 7, 120);
    g.fillRect(258, 24, 7, 150);
  });
  p.yaz(73, 22, 5, 'SPEED BRAKE').yaz(52, 44, 4.6, 'DOWN').yaz(52, 60, 4.6, 'ARMED').yaz(50, 104, 4.6, 'FLIGHT/DETENT').yaz(56, 146, 4.6, 'UP');
  ['UP', '1', '2', '5', '10', '15', '25', '30', '40'].forEach((t, i) => p.yaz(280, 28 + i * 17.4, 6, t));
  p.yaz(261, 16, 5, 'FLAP').yaz(166, 32, 5, 'REVERSE  ·  THRUST');
  // motor kolları
  const gz = Y.parca('gaz', kpP(p.b, 166, 96, -120));
  gz.doner = 1;
  o.kol.forEach((x, i) => {
    const b = KPO(0, 0, x / 1000);
    gz.kutu(b, 0, 0, 5, 24, 96, 196, 'metal', { e: 1 });
    gz.sup({ o: [0, 0.2, x / 1000 - 0.0125], u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, [[0, 0, 0, 9, 11], [0, 0, 2, 13, 14], [0, 0, 23, 13, 14], [0, 0, 25, 9, 11]], o.ak ? ['#cfcdc4', 0.45, 0, 0] : ['#1e2023', 0.45, 0, 0], 16);
    gz.kutu(b, 0, -20, 5, 7, 130, 200, 'koyum', { e: 1 });
    gz.kutu(b, 0, -24, 20, 9, 196, 206, 'siyah', { e: 2 });
  });
  // hız freni, flap, kompanse tekerleri
  const fr = Y.parca('fren', kpP(p.b, 73, 88, -90));
  fr.kutu(KPO(0, 0, 0), 0, 0, 5, 16, 60, 150, 'metal', { e: 1 });
  fr.sup({ o: [0, 0.156, -0.02], u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, [[0, 0, 0, 7, 7], [0, 0, 2, 9, 9], [0, 0, 38, 9, 9], [0, 0, 40, 6, 6]], ['#d9d7cf', 0.4, 0, 0], 14);
  const fl = Y.parca('flap', kpP(p.b, 261, 92, -90));
  fl.doner = 1;
  fl.kutu(KPO(0, 0, 0), 0, 0, 5, 14, 60, 138, 'metal', { e: 1 });
  fl.sup({ o: [0, 0.143, -0.017], u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, [[0, 0, 0, 5, 9], [0, 0, 2, 7, 12], [0, 0, 32, 7, 12], [0, 0, 34, 5, 9]], ['#d9d7cf', 0.4, 0, 0], 14);
  if (o.teker) {
    const t = Y.parca('trim', kpP(p.b, 166, 118, -62));
    for (const s of [-1, 1]) {
      const b = { o: [0, 0, s * 0.093 - 0.009], u: [-1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
      t.don(b, 0, 0, [[0, 60], [0, 108], [3, 112], [15, 112], [18, 108], [18, 60]], ['#17181a', 0.5, 0, 0], { n: 40 });
      for (let i = 0; i < 24; i++) t.kutu({ o: [Math.cos((i / 24) * TAU) * 0.1122, Math.sin((i / 24) * TAU) * 0.1122, s * 0.093], u: [0, 0, 1], v: [-Math.sin((i / 24) * TAU), Math.cos((i / 24) * TAU), 0], n: [Math.cos((i / 24) * TAU), Math.sin((i / 24) * TAU), 0] }, 0, 0, 16, i % 12 ? 4 : 14, 0, 1.2, i % 12 ? 'gri' : 'beyaz', { e: 0.3 });
    }
  }
  for (const x of o.kol.length > 2 ? [-24, -8, 8, 24] : [-15, 15]) {
    Y.kutu(p.b, 166 + x, 178, 11, 22, 0, 26, 'koyum', { e: 2 });
    Y.kutu(p.b, 166 + x, 176, 13, 14, 24, 36, 'beyaz', { e: 3 });
  }
  p.yaz(166, 204, 5, o.kol.length > 2 ? 'FUEL CONTROL  1  2  3  4' : 'ENGINE START LEVERS').T(306, 190, 0.8).yaz(306, 178, 4.4, 'STAB TRIM').T(26, 190, 0.8).yaz(26, 178, 4.4, 'PARK BRK').L(26, 160, 'r', 0, 0.8);
  // telsizler, yangın kolları
  const rad = (q, t, i, x = 0, w = 166) => {
    q.cerceve(x + 3, 4, w - 6, 56, t, undefined, 5);
    q.ek(x + w * 0.27, 20, 58, 14, KPRi('x', i, 6), 'x', { ce: 1.6 }).ek(x + w * 0.73, 20, 58, 14, KPRi('x', i + 1, 6), 'x', { ce: 1.6 });
    q.B(x + w / 2, 20, 12, 10, 'TFR', 'w').K(x + w * 0.22, 44, 0.78, null, 'gri').K(x + w * 0.78, 44, 0.78, null, 'gri').tus(x + w * 0.35, 34, w * 0.3, 20, 3, ['V1', 'V2', 'HF', 'AM', 'TST', 'OFF'], '#2d2f31');
  };
  Y.konsol(kp(420), gu, kv, 332, [
    [66, (q) => { q.cerceve(3, 4, 326, 58, 'ENGINE AND APU FIRE', '#d8503c', 6); q.X(70, 36, 56, 15, '1', 'k').X(166, 36, 56, 15, 'APU', 'k').X(262, 36, 56, 15, '2', 'k').L(118, 30, 'a').L(214, 30, 'a').yaz(118, 48, 4.4, 'WHEEL WELL').yaz(214, 48, 4.4, 'BELL CUTOUT'); }],
    [64, (q) => { rad(q, 'VHF 1', 0); rad(q, 'NAV 1', 2, 166); }],
    [64, (q) => { rad(q, 'VHF 2', 4); rad(q, 'NAV 2', 2, 166); }],
    [58, (q) => q.grup(0, 0, 332, 58, 'AUDIO CONTROL', ['k VHF1|k VHF2|k HF|k NAV1|k NAV2|k MKR|k SPKR|T V B R'])],
    [70, (q) => { q.ek(56, 26, 62, 15, KPRi('x', 4, 6), 'x').yaz(56, 9, 5, 'ATC').tus(100, 12, 120, 30, 4, ['1', '2', '3', '4', '5', '6', '7', '0'], '#2d2f31').K(268, 32, 1, ['STBY', 'ALT', 'TA', 'TA/RA']).yaz(268, 8, 5, 'TRANSPONDER').dol(['L ATC/FAIL^a|B IDENT^w|T ALT RPTG'], 90, 42, 130, 28); }],
    [80, (q) => q.grup(0, 0, 332, 80, 'TRIM', ['T AILERON|T AILERON|K RUDDER:L 2,L 1,0,R 1,R 2|D 0.0 UNITS|K CAB DOOR:UNLKD,AUTO,DENY'])],
  ], ck);
  // --- tepe paneli
  if (o.tepe !== 0) {
    const ry = o.rf - 0.052,
      w = 159,
      U = (i) => [-0.6, ry, zc - 0.24 + i * 0.1605];
    const ko = [
      [
        [118, 'FLT CONTROL', ['G FLT CONT A|G FLT CONT B|L LOW/PRESS^a', 'G ALT/FLAPS|T SPOILER A|T SPOILER B']],
        [110, 'NAVIGATION', ['K VHF NAV:1,NORM,2|K IRS:L,NORM,R', 'K FMC:L,NORM,R|K DISPLAYS:1,AUTO,2']],
        [142, 'FUEL', ['B VALVE/OPEN^b|B FILTER/BYPASS^a|B VALVE/OPEN^b', 'K CROSSFEED:SHUT,OPEN|L OPEN^b', 'T AFT 1|T FWD 1|T CTR L|T CTR R']],
        [150, 'ELECTRICAL', ['D 27.8 V^g|D 115 A^g|D 400 HZ^g', 'K DC:STBY,BAT,TR1,TR2|K AC:STBY,GRD,G1,G2', 'G BAT^b|T CAB/UTIL|T GALLEY']],
        [118, 'APU', ['K APU:OFF,ON,START|D 640 EGT^a', 'L MAINT^b|L LOW/OIL^a|L FAULT^a|L OVER/SPEED^a']],
        [110, 'GENERATORS', ['B XFER/BUS^b|B SOURCE/OFF^a|B GEN OFF/BUS^b', 'T GEN 1|T APU 1|T APU 2|T GEN 2']],
      ],
      [
        [96, 'CIRCUIT', ['C 1:5|C 2:5|C 3:3|C 4:7|C 5:2', 'C 6:10|C 7:5|C 8:15|C 9:5|C 10:3']],
        [106, 'EMER / SIGNS', ['G EMER/EXIT^b|T NO/SMOKING|T FASTEN/BELTS', 'B ATTEND^b|B GRD CALL^b|L CALL^b']],
        [126, 'WINDOW HEAT', ['L OVHT^a|L ON^g*|L ON^g*|L OVHT^a', 'T L SIDE|T L FWD|T R FWD|T R SIDE', 'T PROBE A|T PROBE B|B TEST^w']],
        [110, 'ANTI ICE', ['L VALVE^b|L VALVE^b|L VALVE^b', 'T WING|T ENG 1|T ENG 2']],
        [118, 'HYDRAULIC', ['L LOW/PRESS^a|L OVHT^a|L OVHT^a|L LOW/PRESS^a', 'T ENG 1|T ELEC 2|T ELEC 1|T ENG 2']],
        [190, 'LIGHTS', ['T RETRACT L|T RETRACT R|T FIXED L|T FIXED R', 'T TURNOFF L|T TURNOFF R|T TAXI|T LOGO', 'T POSITION|T STROBE|T BEACON|T WING']],
      ],
      [
        [110, 'CVR / COCKPIT', ['=|L TEST^g', 'B ERASE^w|k PANEL|k FLOOD']],
        [130, 'TEMPERATURE', ['K AIR TEMP:SUP,PASS,PACK|D 22 C^g', 'K CONT CAB:C,AUTO,W|K FWD CAB:C,AUTO,W']],
        [150, 'BLEED AIR', ['D 34 PSI^g|T RECIRC|B OVHT/TEST^w', 'K L PACK:OFF,AUTO,HI|K R PACK:OFF,AUTO,HI', 'T BLEED 1|T APU|T BLEED 2|T ISOLAT']],
        [150, 'CABIN PRESSURE', ['D 37000^g|D 7.8 PSI^g', 'K FLT ALT|K LAND ALT', 'K MODE:AUTO,ALTN,MAN|T VALVE']],
        [110, 'ENGINE START', ['K ENG 1:GRD,OFF,CONT,FLT|K ENG 2:GRD,OFF,CONT,FLT', 'T IGN L|T BOTH|T IGN R']],
        [98, 'WIPER', ['K L WIPER:PARK,INT,LOW,HI|K R WIPER:PARK,INT,LOW,HI']],
      ],
    ];
    ko.forEach((q, i) => {
      const s = 930 / q.reduce((t, r) => t + r[0] + 1.6, 0);
      Y.konsol(U(i), gu, [1, 0.012, 0], w, q.map(([h, t, r]) => [h * s - 1.6, (v) => v.grup(0, 0, w, h * s - 1.6, t, r)]), ck);
    });
  }
  // --- yan tablalar: tiller, bardak, tablet
  const yw = Math.min(o.yw || 0.16, sol - L + 0.03),
    yb = o.yw ? 0.09 : yw / 2;
  if (yw > 0.07) {
    for (const s of [0, 1]) {
      const z = s ? R - 0.012 - yw : L + 0.012;
      Y.kutu(KPO(0.13, -0.42, z + yw / 2), 0, 0, yw * 1000, 960, -540, -6, [o.yb || '#4b4944', 0.75, 0, 0], { e: 7 });
      Y.konsol([0.6, -0.419, z], gu, [-1, 0, 0], yw * 1000, [
        [92, (q) => q.grup(0, 0, yw * 1000, 92, 'OXY MASK', ['=', 'L FLOW^g|T RESET'])],
        [190, (q) => q.yaz(yw * 500, 10, 5, 'NOSE WHEEL STEERING').yaz(yw * 500, 182, 5, 'PARK STRAIGHT')],
        [80, (q) => q.grup(0, 0, yw * 1000, 80, 'LIGHTING', ['k MAP|k CHART', 'T DOME|T FLOOD'])],
        [90, 0],
        [120, (q) => q.grup(0, 0, yw * 1000, 120, 'HEADSET', ['L JACK^w|L MIC^w', '=', 'k VOL|T INT'])],
      ], ck);
      // kahve
      const f = KPO(0.17, -0.418, s ? z + yw - yb : z + yb);
      Y.don(f, 0, 0, [[0, 34], [6, 33], [6, 30]], 'siyah', { n: 20 });
      Y.don(f, 0, 0, [[1, 25], [74, 33], [76, 34.4], [78, 33], [76, 31.6], [40, 27]], ['#eeeae0', 0.6, 0, 0], { n: 22, ac: 1 });
      Y.don(f, 0, 0, [[22, 28.2], [50, 31.4]], ['#a33a24', 0.6, 0, 0], { n: 22, ac: 1, ta: 1 });
      Y.don(f, 0, 0, [[62, 30.6], [61.9, 0.1]], ['#2a160a', 0.12, 0, 0], { n: 22, ac: 1, ta: 1 });
    }
    // yan lövyenin yuvası ve kolçağı
    if (K.ykl) for (const y of K.ykl) {
      Y.koruk(KPO(0.34, -0.421, -y), 0, 0, 40, 34, 17);
      Y.sup(KPO(0.12, -0.42, -y), [[0, 0, 0, 40, 95], [0, 0, 42, 42, 98], [0, 0, 58, 38, 94], [0, 0, 64, 26, 80]], 'kumas', 20, 4);
    }
    const t = Y.parca('tiller', [0.42, -0.412, L + 0.012 + yb]);
    t.don(KPO(0, 0, 0), 0, 0, [[0, 16], [22, 13], [24, 26], [34, 26], [38, 20]], 'siyah', { n: 24 });
    const r = 0.052;
    t.boru(Array.from({ length: 13 }, (_, i) => [Math.cos((-0.8 + (i / 12) * 4.7)) * r, 0.03, Math.sin((-0.8 + (i / 12) * 4.7)) * r]), 0.0085, ['#1a1b1d', 0.4, 0, 0], 10, 4);
    for (const q of [0.4, 2.7]) t.cubuk(KPO(0, 0.03, 0), [0, 0, 0], [Math.sin(q) * 50, -Math.cos(q) * 50, 0], 6, 6, 'siyah');
    // tablet: canlı harita
    if (o.tablet !== 0) {
      const tz = L + 0.035,
        b = [0.6, -0.17, tz];
      p = Y.pano(b, [0.42, 0, 0.91], [-0.2, -0.95, 0.1], 168, 218, '#0c0d0e', { d: 9, vida: 0 });
      p.op((g) => { g.fillStyle = '#e9ecef'; g.fillRect(9, 9, 150, 22); });
      p.yaz(84, 20, 9, 'MOVING MAP', { c: '#14181c' });
      p.ek(84, 121, 150, 180, FM.reg.n, 'n', { ce: 0, z: 0.4 });
      Y.cubuk(KPO(0.58, -0.42, tz + 0.05), [0, 0, 0], [0, -20, 60], 7, 6, 'koyum');
    }
  }
  // tavan ortası: pusula, tutamaklar
  const cx = 0.5;
  p = Y.pano([cx, o.rf - 0.07, zc - 0.04], gu, [0, -1, 0], 80, 52, '#141517', { d: 50, vida: 0 });
  p.D_(40, 26, 62, 26, '6 · 9 · 12 · 15', '#f0ead8');
  Y.kutu(KPO(cx + 0.02, o.rf - 0.075, zc), 0, 0, 20, 20, 0, 60, 'siyah');
  for (const s of [-1, 1]) Y.boru([[0.36, o.rf - 0.05, zc + s * K.hw * 0.52], [0.3, o.rf - 0.1, zc + s * K.hw * 0.54], [0.12, o.rf - 0.1, zc + s * K.hw * 0.56], [0.06, o.rf - 0.05, zc + s * K.hw * 0.57]], 0.011, ['#1d1f21', 0.55, 0, 0], 10, 8);
  Y.kart(K, o.ad, o.kart);
};
KP.ucak.b738 = (Y, K) => KP.jet(Y, K, { c: '#5b5851', ck: '#57544d', yb: '#6a655b', mcp: 0.62, rf: 0.46, kol: [-19, 19], teker: 1, ak: 1, ad: '737-800', kart: ['FLAPS ........ SET', 'STAB TRIM .. SET', 'AUTOBRAKE . RTO', 'V1 · VR · V2 .. SET', 'TRANSPONDER TA/RA'] });
KP.ucak.b744 = (Y, K) => KP.jet(Y, K, { c: '#6a6051', ck: '#665c4d', yb: '#7a6f5d', mcp: 0.66, rf: 0.5, kol: [-42, -14, 14, 42], ak: 1, ad: '747-400', kart: ['FLAPS ...... 10 / 20', 'STAB TRIM ..... SET', 'BODY GEAR STEER', 'V1 · VR · V2 .... SET', 'CABIN ....... READY'] });
KP.ucak.g650 = (Y, K) => KP.jet(Y, K, { c: '#2a2c2f', ck: '#2e3034', yb: '#3d2f24', mcp: 0.5, rf: 0.44, kol: [-19, 19], ad: 'G650ER', kart: ['FLAPS ...... 10 / 20', 'T/O CONFIG . CHECK', 'AUTOBRAKE .. RTO', 'V SPEEDS ..... SET', 'CABIN ...... SECURE'] });
KP.ucak.b350 = (Y, K) => KP.jet(Y, K, { c: '#33363a', ck: '#33363a', yb: '#4b4944', mcp: 0.42, efis: 0, rf: 0.33, kol: [-19, 19], teker: 0, ad: 'KING AIR 350', kart: ['AUTOFEATHER .. ARM', 'FLAPS ........ APP', 'PROPS ..... FULL FWD', 'V1 · VR · V2 .... SET', 'ICE PROTECT . CHECK'] });

// ---------- telsiz, otopilot, uçuş bilgisayarı, saat
KP.cizJet = function (g, V, on, F, kut, H) {
  const a = FM.a,
    y2 = (t) => String(t).padStart(2, '0'),
    D = FM.dest || APT[0];
  if (V('x')) {
    ['121.500', '118.100', '109.50', '113.25', '2417', '122.800'].forEach((t, i) => {
      kut(KPRi('x', i, 6), '#050403');
      if (on) {
        g.fillStyle = i === 1 || i === 3 ? '#e9e4d6' : '#ffb43a';
        F(34);
        g.fillText(t, 64, 24, 112);
      }
      g.restore();
    });
  }
  if (V('k')) {
    const A = FM.ap,
      vs = Math.round((a.v.y * 196.85) / 100) * 100;
    [
      y2(Math.round(H / 10) * 10 % 360).padStart(3, '0'),
      Math.round(UN.spd(a.ias || 0) / 5) * 5,
      String(H).padStart(3, '0'),
      A && A.alt ? Math.round(UN.alt(A.alt) / 100) * 100 : Math.round(UN.alt(a.p.y) / 500 + 1) * 500,
      (vs > 0 ? '+' : '') + vs,
      '090',
      'CMD A',
    ].forEach((t, i) => {
      const l = i === 6;
      kut(KPRi('k', i, 7), l ? (on && A ? '#0c3a1c' : '#15140f') : '#040404');
      if (on || l) {
        g.fillStyle = l ? (on && A ? '#3dff7e' : '#5a5646') : '#fff1d2';
        F(l ? 30 : 36);
        g.fillText(t, 55, 24, 100);
      }
      g.restore();
    });
  }
  if (V('c')) {
    kut(KPR.c, '#04100c');
    if (on) {
      const dk = Math.hypot(D.x + 380 - a.p.x, D.z - a.p.z) / 1852,
        v = Math.max(60, a.spd * 1.944),
        w = '#eef4ee',
        m = '#5dff9a';
      F(21);
      g.fillStyle = '#4ff0ff';
      g.fillText('ACT RTE LEGS     1/3', 125, 14);
      [
        [APT[0].ic, 'DEP', ''],
        ['TOC', UN.F ? '' : '', Math.round(UN.alt(a.p.y) / 100) * 100],
        [D.ic, dk.toFixed(1) + 'NM', Math.round((dk / v) * 60) + 'MIN'],
        ['RW09', '---', Math.round(UN.alt(D.y || 0))],
      ].forEach(([p, q, r], i) => {
        const y = 42 + i * 40;
        F(14);
        g.fillStyle = '#9fb0a8';
        g.textAlign = 'left';
        g.fillText(String((H + i * 7) % 360).padStart(3, '0') + '°', 8, y - 6);
        F(24);
        g.fillStyle = i === 2 ? '#ff7ae0' : m;
        g.fillText(p, 8, y + 13);
        g.fillStyle = w;
        g.textAlign = 'center';
        g.fillText(q, 130, y + 13);
        g.textAlign = 'right';
        g.fillText(r, 242, y + 13);
      });
      g.textAlign = 'center';
      F(17);
      g.fillStyle = '#9fb0a8';
      g.fillText('- - - - - - - - - - - - - - - - -', 125, 197);
      g.fillStyle = w;
      g.fillText('<RTE 1            ACTIVATE>', 125, 213);
    }
    g.restore();
  }
  if (V('q')) {
    kut(KPR.q, '#0b0c0e');
    const t = new Date();
    g.translate(66, 66);
    g.strokeStyle = g.fillStyle = '#e8e8e2';
    for (let i = 0; i < 60; i++) {
      const q = i * 6 * RAD;
      g.lineWidth = i % 5 ? 1 : 2.6;
      g.beginPath();
      g.moveTo(Math.cos(q) * 62, Math.sin(q) * 62);
      g.lineTo(Math.cos(q) * (i % 5 ? 58 : 53), Math.sin(q) * (i % 5 ? 58 : 53));
      g.stroke();
    }
    F(17);
    for (let i = 1; i <= 12; i++) g.fillText(i, Math.cos((i * 30 - 90) * RAD) * 43, Math.sin((i * 30 - 90) * RAD) * 43 + 1);
    const el = (q, l, w, c) => {
      g.save();
      g.rotate((q - 90) * RAD);
      g.fillStyle = c;
      g.fillRect(-8, -w / 2, l + 8, w);
      g.restore();
    };
    el((t.getHours() % 12) * 30 + t.getMinutes() / 2, 30, 5, '#fff');
    el(t.getMinutes() * 6, 46, 3.4, '#fff');
    el(t.getSeconds() * 6, 50, 1.4, '#ff8a3a');
    g.restore();
  }
};
