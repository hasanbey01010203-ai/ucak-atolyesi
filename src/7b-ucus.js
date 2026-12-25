// =====================================================================
//  UÇUŞ FİZİĞİ + OTOPİLOT + SES
//  Gövde eksenleri: x ileri, y yukarı, z sağ. Hızlar m/sn.
// =====================================================================
const FP = {};
FP.make = function (id, fit) {
  const rig = FP.rig(id, fit || fitOf(id)),
    P = rig.P,
    S = GX.D2.spec[id],
    T = GX.T;
  if (!S.pg)
    S.pg = P.heli
      ? [[1.6, 0], [-0.9, 1.1], [-0.9, -1.1]].map(([x, y]) => ['', [x, y, -S.gh * 0.5]])
      : S.tw
        ? // kuyruk tekerlekli: fizik düz duruşta üç nokta sayar, burnun havada duruşu FM.apply'da verilir
          [
            ['', [S.tw[0] + 1.7, 0, 0]],
            ['', [-0.35, S.gear[0][1][1], 0]],
            ['', [-0.35, S.gear[1][1][1], 0]],
          ]
        : S.gear.slice(0, 3).map((g) => (S.gear.length > 4 && g[1][1] ? [g[0], [id === 'a380' ? -2.3 : -1.5, g[1][1], g[1][2]]] : g));
  const V = () => new T.Vector3();
  return {
    P,
    S,
    id,
    rig,
    p: V(),
    v: V(),
    q: new T.Quaternion(),
    w: V(),
    sx: 0,
    sy: 0,
    rud: 0,
    thr: 0,
    eng: 0,
    on: false,
    flap: 0,
    flapT: 0,
    gear: 1,
    gearT: 1,
    brake: 0,
    F: V(),
    U: V(),
    R: V(),
    al: 0,
    be: 0,
    V: 0,
    bank: 0,
    pitch: 0,
    gam: 0,
    hdg: 0,
    agl: 0,
    g: 1,
    gnd: false,
    wow: 0,
    air: 0,
    td: null,
    crash: 0,
    stall: 0,
    ev: [],
    hx: 0,
    comp: 100,
    da: 0,
    de: 0,
    dr: 0,
    trim: 0.1,
    spd: 0,
    ab: 0,
    fu: rig.fu,
    ff: 0,
    park: false,
    rev: 0,
    revT: 0,
    gp: 1,
    gn: 1,
  };
};
FP.place = function (a, x, z, hd, alt, spd) {
  const T = GX.T;
  a.q.setFromAxisAngle(new T.Vector3(0, 1, 0), -hd);
  a.p.set(x, alt == null ? FW.ground(x, z) + a.S.gh - 0.05 : alt, z);
  a.v.set(Math.cos(hd) * (spd || 0), 0, Math.sin(hd) * (spd || 0));
  a.w.set(0, 0, 0);
  a.gnd = alt == null;
  a.air = 0;
  this.axes(a);
};
FP.axes = function (a) {
  a.F.set(1, 0, 0).applyQuaternion(a.q);
  a.U.set(0, 1, 0).applyQuaternion(a.q);
  a.R.set(0, 0, 1).applyQuaternion(a.q);
  a.pitch = Math.asin(clamp(a.F.y, -1, 1));
  a.bank = Math.atan2(-a.R.y, a.U.y);
  a.hdg = Math.atan2(a.F.z, a.F.x);
};
// ---------- gerçek uçak verileri: m kütle kg, CL azami taşıma katsayısı, as stall açısı, a0 sıfır taşıma açısı, Gm V-açısı etkisi
const FA = {
  c172: { m: 1111, CL: 1.55, as: 15, a0: -3, Gm: 0.11, iz: 1.27, Cma: -0.9, sp: 2.2, kr: 5, R: 0.965 },
  hurkus: { m: 3300, CL: 1.5, as: 16, a0: -2, Gm: 0.05, Cma: -0.6, sp: 1.6, kr: 7, R: 1.2 },
  b350: { m: 6300, CL: 1.5, as: 15, a0: -3, Gm: 0.1, Cma: -1.0, sp: 1.3, kr: 4 },
  g650: { m: 36000, CL: 1.45, as: 15, a0: -2.5, Gm: 0.08, Cma: -1.0, Md: 0.85, kr: 3.6 },
  f16: { m: 12000, CL: 1.6, as: 25, a0: -1, Gm: 0.05, iz: 1.18, Cma: -0.12, fbw: 1, kr: 8 },
  b738: { m: 65000, CL: 1.5, as: 15, a0: -3, Gm: 0.1, Cma: -1.1, Md: 0.745, fbw: 1, kr: 2.6 },
  b744: { m: 285000, CL: 1.5, as: 15, a0: -3, Gm: 0.1, Cma: -1.1, Md: 0.825, fbw: 1, kr: 1.9 },
  a380: { m: 401000, CL: 1.55, as: 15, a0: -3, Gm: 0.1, Cma: -1.1, Md: 0.835, fbw: 1, kr: 1.8 },
  hurjet: { m: 8300, CL: 1.55, as: 24, a0: -1, Gm: 0.05, iz: 1.2, Cma: -0.14, fbw: 1, kr: 7.6 },
  kaan: { m: 21100, CL: 1.6, as: 26, a0: -1, Gm: 0.05, Cma: -0.12, fbw: 1, kr: 7.4 },
  r44: { m: 888, CL: 1.5, as: 15, a0: 0, Gm: 0, Cma: -1, Md: 0.6, kr: 5 },
  gokbey: { m: 4920, CL: 1.5, as: 15, a0: 0, Gm: 0, Cma: -1, Md: 0.6, kr: 4 },
  atak: { m: 3500, CL: 1.5, as: 15, a0: 0, Gm: 0, Cma: -1, Md: 0.6, kr: 5 },
};
for (const [k, v] of [
  ['c172', 0.6],
  ['hurkus', 0.72],
  ['b350', 0.66],
])
  FA[k].Md = v; // sürüklenme burada fırlar
// elle uçuş hissi, her uçakta gerçeğine göre:
// pr tam kolda yatış hızı (rad/sn), pt o hıza ulaşma gecikmesi (sn), yt burnun kola uyma çabukluğu,
// ng ters uçarken dayanabildiği eksi G, ya ters uçuşta düşmeyi önleyen yardımın payı
for (const [k, pr, pt, yt, ng, ya] of [
  ['c172', 1.0, 0.22, 7.5, -1.1, 0.7],
  ['hurkus', 2.6, 0.13, 11, -1.7, 1],
  ['b350', 0.72, 0.42, 5.5, -0.75, 0.45],
  ['g650', 0.66, 0.5, 5, -0.7, 0.4],
  ['f16', 5.4, 0.07, 14, -2, 1],
  ['b738', 0.48, 0.7, 3.8, -0.5, 0.25],
  ['b744', 0.29, 1.1, 2.6, -0.5, 0.22],
  ['a380', 0.27, 1.2, 2.4, -0.5, 0.2],
  ['hurjet', 4.6, 0.08, 13, -2, 1],
  ['kaan', 4.8, 0.09, 13, -2.2, 1],
  ['r44', 1.5, 0.3, 6, -0.5, 0],
  ['gokbey', 1.3, 0.4, 5, -0.5, 0],
  ['atak', 2.2, 0.25, 7, -1, 0],
])
  Object.assign(FA[k], { pr, pt, yt, ng, ya });
// kuyruğun yere en yakın noktası [x, y] ve kuyruk değmeden çıkılabilecek burun açısı (derece). Sayılar modelden ölçüldü.
FP.KU = {
  c172: [-5.42, -0.07, 11.8],
  hurkus: [-5.55, -0.42, 11],
  b350: [-5.2, -0.72, 10.8],
  g650: [-9, -1.1, 9],
  f16: [-4.75, -1.14, 10],
  b738: [-10.38, -1.73, 8.4],
  b744: [-18.39, -2.83, 7.2],
};
// o anki yükseklikte izin verilen burun açısı: yerdeyken kuyruk sınırı, tırmandıkça serbest
FP.burun = function (a) {
  const k = this.KU[a.id];
  return k[2] * RAD + Math.max(0, a.p.y - a.S.gh + 0.05 - FW.ground(a.p.x, a.p.z)) / Math.abs(k[0]);
};
// ---------- takılı motor: uçağın ağırlığı, itkisi ve hızları gerçek sayılardan yeniden hesaplanır
// pervane yarıçapı yere ve gövdeye çarpmayacak kadar olabilir
const RMAX = { c172: 1.05, hurkus: 1.35, b350: 1.45, g650: 2.3, f16: 1.6, b738: 2.75, b744: 3, a380: 3.2, hurjet: 1.4, kaan: 1.7, r44: 5.03, gokbey: 6.6, atak: 5.95 };
// aynı motordan n tane: güç, pervane, ses ve toparlanma sayıları
FP.grup = function (id, E, n, fit) {
  const md = fit.stock ? {} : modsOf(E.id),
    M = modsFor(E).filter((m) => md[m.k]);
  let k = (fit.pw / 100) * (fit.stock ? 1 : SR.guc(id)),
    bat = E.bat || 0,
    tc = E.tc || (E.k === 't' ? 0.85 : 1);
  for (const m of M) {
    k *= 1 + m.pct;
    if (m.bat) bat *= m.bat;
    if (m.k === 'turbo') tc *= 0.6;
  }
  const prop = E.k !== 'j',
    R = prop ? Math.min(E.D / 2, RMAX[id]) : 0,
    fx = E.id === 'io360' || E.id === 'rotax';
  return {
    E,
    ne: n,
    em: (E.m + bat) * n,
    k,
    tc,
    prop,
    R,
    disc: Math.PI * R * R,
    kind: E.k === 'j' ? (E.ab ? 'f' : 'j') : E.k === 't' ? 'tp' : E.k === 'e' ? 'e' : 'p',
    eta: fx ? 0.765 : 0.82,
    st: fx ? 0.6 : 0.74,
    tip: prop ? (Math.PI * R * E.rpm) / 30 : 0,
    lap: prop ? 0 : E.bpr > 6 ? 0.42 : clamp(0.15 + 0.2 * E.bpr, 0.15, 0.32),
    ab: E.ab ? (E.ab - E.kN) * 1000 * n * k : 0,
    egz: !!md.egz,
    sp: prop ? { e: 5, t: 1.5 }[E.k] || clamp(2.6 - E.m / 900, 1.2, 2.4) : 0,
    s0: E.bpr < 1 ? 0.5 : E.m > 5000 ? 0.17 : 0.22,
    s1: E.bpr < 1 ? 1.5 : E.m > 5000 ? 0.75 : 0.9,
  };
};
FP.rig = function (id, fit) {
  const B = planeById(id),
    A = FA[id],
    S = GX.D2.spec[id],
    F = engById(B.e),
    ana = fit.ana !== false,
    G = new Map();
  for (const e of fit.ek || []) G.has(e[0]) ? G.get(e[0]).push(e) : G.set(e[0], [e]);
  // her motor türü bir grup: itkisi ortalama yerinden geçer. r: [ileri, yukarı, sağa]
  const L = [...G].map(([eid, P]) => {
      const s = this.grup(id, engById(eid), P.length, fit);
      s.em *= 1.1; // askı ve bağlantılar
      s.r = [0, 0, 0];
      s.d2 = [0, 0, 0];
      for (const [, x, y, z] of P) {
        s.r[0] += x / P.length;
        s.r[1] += z / P.length;
        s.r[2] -= y / P.length;
        s.d2[0] += y * y + z * z;
        s.d2[1] += x * x + y * y;
        s.d2[2] += x * x + z * z;
      }
      return s;
    }),
    m0 = this.grup(id, engById(fit.eng), ana || !L.length ? B.ne : 0, fit);
  let g = m0;
  // fabrika motoru söküldüyse en ağır ek grup ana motor sayılır: göstergeler, ses ve çalıştırma ondan okunur
  if (!m0.ne) g = L.splice(L.indexOf(L.reduce((a, b) => (b.em > a.em ? b : a))), 1)[0];
  const gr = L,
    all_ = [g, ...gr],
    ex = all_.filter((s) => s.r);
  g.id = id;
  g.gr = gr;
  g.nt = all_.reduce((n, s) => n + s.ne, 0);
  g.abT = all_.reduce((n, s) => n + s.ab, 0);
  g.fu = all_.some((s) => s.E.k !== 'e') ? (capOf(B, fit) * fit.fuel) / 100 : 0;
  let m = B.oew + depoM(B, fit) - F.m * B.ne + g.fu + (B.pl * fit.load) / 100;
  for (const s of all_) m += s.em;
  // ağırlık merkezi: ek motorlar ve sökülen fabrika motoru uçağı o yana ağırlaştırır
  const w = [0, 0, 0];
  for (const s of ex) for (let i = 0; i < 3; i++) w[i] += s.em * s.r[i];
  if (!m0.ne) {
    const Q = S.prop.length ? S.prop.map((p) => [p[0] - 0.6, p[2]]) : S.jet.map((p) => [p[0] + F.l * 0.5, p[2]]);
    w[0] -= F.m * B.ne * (Q.reduce((a, q) => a + q[0], 0) / Math.max(1, Q.length));
    w[1] -= F.m * B.ne * (Q.reduce((a, q) => a + q[1], 0) / Math.max(1, Q.length));
  }
  g.bal = 0;
  g.d = null;
  if (ex.length) {
    if (fit.den !== false) {
      // otomatik denge: karşı uca ağırlık konur, bilgisayar motorların gücünü yana çekmeyecek biçimde paylaştırır
      g.bal = Math.abs(w[0]) / (0.42 * S.len) + Math.abs(w[2]) / (0.3 * S.span);
      m += g.bal;
    } else g.d = w.map((v) => v / m);
    g.tm = ex;
    g.dI = [0, 1, 2].map((i) => ex.reduce((a, s) => a + ((s.em / s.ne) * s.d2[i]) / m, 0));
  }
  const q = m / A.m,
    E = g.E;
  g.m = m;
  g.q = q;
  g.kP = !gr.length && !g.r && g.ne === 1 && g.prop && !E.cr && !JET(id) && !B.heli ? (E.k === 'p' || id === 'c172' ? 1 : 0.5) : 0;
  g.cd = ((((B.P ? B.P / B.vmax : B.T * 0.68 + (B.ab || 0)) / B.vmax ** 2) * 0.94) / (B.ab ? 1.9 : 1)) * A.m * (B.fi && g.prop ? 1.15 : 1);
  for (const s of ex) g.cd += 0.6125 * 0.12 * Math.PI * this.kap(s.E) ** 2 * s.ne; // kaporta ve askı sürüklemesi
  g.P = Object.assign({}, B, {
    vs: B.vs * Math.sqrt(q),
    vs0: B.vs0 * Math.sqrt(q),
    snd: g.kind,
    ab: g.abT,
    T: g.prop ? 0 : 1,
    P: g.prop ? 1 : 0,
    kg: Math.round(m),
    n: q > 1 ? Math.max(1.8, B.n / Math.sqrt(q)) : B.n,
  });
  g.pf = this.perf(g);
  g.P.vmax = clamp(g.pf.v0, g.P.vs * 1.5, 700);
  return g;
};
// ek motor kaportasının yarıçapı
FP.kap = (E) => (E.k === 'j' ? MO.nac(E).R : clamp((E.d / 2) * 1.12, 0.16, 0.95));
// denge kapalıyken uçağın kendi kendine dönme isteği / kumandanın gücü. 1 üstü: kol sonuna kadar basılsa da yetmez.
FP.denge = function (g) {
  const o = { x: 0, y: 0, r: 0, max: 0 };
  if (!g.tm || !g.d) return o;
  const A = FA[g.id],
    S = GX.D2.spec[g.id],
    B = planeById(g.id),
    b = S.span,
    c = (A.m * 9.81) / (0.6125 * B.vs * B.vs * A.CL) / b,
    V = g.P.vs * 1.35,
    mm = (9.81 * 1.35 ** 2) / A.CL,
    d = this.dkel(g),
    T = this.thrust(g, V, 1, V / 340, 1, g.abT ? 1 : 0) / g.m;
  let p = -d[0] * 9.81 + d[1] * T,
    y = d[2] * T;
  for (const s of g.tm) {
    p -= (s.r[1] * s.F) / g.m;
    y -= (s.r[2] * s.F) / g.m;
  }
  o.x = p / (mm * c * 0.6);
  o.y = y / (mm * b * 0.055);
  o.r = (d[2] * 9.81) / (mm * b * ((B.roll * b) / (1.4 * B.vmax)) * 0.45 * 3);
  o.max = Math.max(Math.abs(o.x), Math.abs(o.y), Math.abs(o.r));
  return o;
};
// ağırlık merkezi kayması; uçak yerde devrilmesin diye tekerlerin arasında tutulur
FP.dkel = function (g) {
  const S = GX.D2.spec[g.id],
    xn = S.pg[0][1][0],
    xm = S.pg[1][1][0],
    y = Math.abs(S.pg[1][1][1]) * 0.8;
  return [clamp(g.d[0], xm + (xn - xm) * 0.05, xn - (xn - xm) * 0.12), clamp(g.d[1], -2, 3), clamp(g.d[2], -y, y)];
};
// toplam itki (N): V hız, sg hava yoğunluğu oranı, M mach, thr 0–1, ab art yakıcı 0–1
FP.thrust = function (g, V, sg, M, thr, ab) {
  let T = (g.F = this.itki(g, V, sg, M, thr, ab));
  for (const s of g.gr) T += s.F = this.itki(s, V, sg, M, thr, ab);
  return T;
};
FP.itki = function (g, V, sg, M, thr, ab) {
  const E = g.E;
  if (!g.ne || g.bos) return 0; // yakıtı ya da pili biten motor
  if (!g.prop)
    return (
      E.kN * 1000 * g.ne * g.k * Math.pow(sg, 0.75) * (1 - g.lap * Math.min(1, M / 0.8)) * thr * (M > 1.6 ? Math.max(0.2, 1 - (M - 1.6) * 0.9) : 1) +
      g.ab * ab * Math.pow(sg, 0.7) * (M > 2 ? Math.max(0, 1 - (M - 2) * 1.5) : 1)
    );
  const pw = E.kW * 1000 * g.k * (E.k === 'e' ? 1 : Math.min(1, sg / g.tc)) * Math.pow(Math.max(0, thr), 1.15);
  if (pw < 1) return 0;
  // durgun itki momentum kuramından, hızlanınca güç / hız; pala ucu ses hızını geçince verim düşer
  const T0 = g.st * Math.cbrt(2 * 1.225 * sg * g.disc * pw * pw),
    Tv = (g.eta * pw) / Math.max(V, 1),
    tm = Math.hypot(g.tip * 0.97, V) / 335,
    ls = 1 - (E.cr ? 0.25 : 0.5) * sstep(0.95, 1.3, tm),
    hs = 1 - 0.9 * sstep(0.68, 0.95, M);
  return g.ne * Math.min(7000 * g.disc * sg, T0 / Math.pow(1 + (T0 / Tv) ** 4, 0.25)) * ls * hs;
};
// ses duvarında sürtünme sıçrar; ses üstünde şok dalgaları geriye yatınca katsayı yeniden düşer (gerçek F-16 yüksekte Mach 2'ye böyle çıkar)
const SUPER = { f16: 0.52, kaan: 0.58, f104: 0.5, mig21: 0.68, f4: 0.52, mig29: 0.52, f15: 0.6, typh: 0.44, su27: 0.62 };
FP.wave = (id, M) => (planeById(id).ab ? (1 + 0.9 * sstep(0.92, 1.04, M)) * (1 - (SUPER[id] || 0) * sstep(1.2, 2, M)) : 1 + Math.min(60, 550 * Math.max(0, M - FA[id].Md) ** 2));
// yakıt akışı (kg/sn): pistonlu 0,28, turboprop 0,33 kg/kWh; jette özgül tüketim baypasla düşer
FP.flow = function (g, thr, ab) {
  let q = 0;
  for (const s of [g, ...g.gr]) q += this.akis(s, thr, ab);
  return q;
};
FP.akis = function (g, thr, ab) {
  const E = g.E,
    t = 0.12 + 0.88 * thr;
  if (E.k === 'e' || g.bos || !g.ne) return 0;
  if (g.prop) return ((E.kW * g.k * g.ne * (E.k === 't' ? 0.33 : 0.28)) / 3600) * t;
  return E.kN * g.k * g.ne * (E.bpr > 6 ? 0.0088 : E.bpr > 1 ? 0.0105 : E.bpr ? 0.019 : 0.025) * t + (g.ab / 1000) * ab * 0.055;
};
// uçarken yakıt azaldıkça uçak hafifler; elektrikli motorda pilin yüzdesi düşer, ağırlık değişmez
FP.burn = function (a, dt) {
  if (a.zk === 0) dt *= 0.4;
  dt *= a.yak || 1;
  const g = a.rig,
    A = FA[a.id],
    B = planeById(a.id),
    thr = Math.max(0, (a.eng - 0.12) / 0.88);
  if (!a.on) {
    a.ff = 0;
    return;
  }
  const G = g.gr.length ? [g, ...g.gr] : g.L1 || (g.L1 = [g]);
  let el = 0,
    bat = 0;
  for (const s of G)
    if (s.E.k === 'e' && !s.bos) {
      el += s.E.kW * s.k * s.ne;
      bat += (s.E.bat || 1) * s.ne;
    }
  if (el) {
    a.chg = Math.max(0, (a.chg == null ? 1 : a.chg) - ((el * (0.03 + thr)) / 3600 / (bat * 0.2)) * dt);
    if (a.chg <= 0) this.sus(a, G, 1);
  }
  if (!g.fu) {
    a.ff = 0;
    return;
  }
  a.ff = this.flow(g, thr, a.ab);
  const u = Math.min(a.fu, a.ff * dt);
  a.fu -= u;
  g.m -= u;
  a.mt = (a.mt || 0) + dt;
  if (a.mt > 2) {
    a.mt = 0;
    g.q = g.m / A.m;
    const k = Math.sqrt(g.q);
    g.P.vs = B.vs * k;
    g.P.vs0 = B.vs0 * k;
    g.P.kg = Math.round(g.m);
  }
  if (a.fu <= 0) this.sus(a, G, 0);
};
// pil ya da yakıt bitti: o tür motorlar susar, başka çalışan kalmadıysa uçak süzülür
FP.sus = function (a, G, e) {
  for (const s of G) if ((s.E.k === 'e') === !!e) s.bos = 1;
  if (G.every((s) => s.bos)) this.dry(a);
};
FP.dry = function (a) {
  if (!a.on) return;
  a.on = false;
  a.ev.push(['dry']);
};
// performans: aynı formüllerle küçük bir benzetim
FP.perf = function (g) {
  if (g.P.heli) return this.hperf(g);
  const P = g.P,
    A = FA[g.id],
    S = GX.D2.spec[g.id],
    b = S.span,
    B = planeById(g.id),
    AR = (b * b) / ((A.m * 9.81) / (0.6125 * B.vs * B.vs * A.CL)),
    G = 9.81,
    o = {};
  const drag = (V, sg, fl) => {
    const M = V / 335,
      Q = (sg * V * V) / (P.vs * P.vs),
      cl = 1 / Math.max(1, Q);
    return (
      g.cd * sg * V * V * (FP.wave(g.id, M) + (fl ? (P.fix ? 0 : 0.9) + 0.5 : 0)) +
      (g.m * G * Math.max(0.2, Q) * cl * cl * A.CL) / (Math.PI * AR * 0.78)
    );
  };
  let V = 0,
    x = 0,
    t = 0;
  o.t100 = 0;
  o.to = 0;
  const Vr = P.vs * 1.1;
  for (; t < 150; t += 0.05) {
    const a = (FP.thrust(g, V, 1, V / 340, 1, g.abT ? 1 : 0) - g.cd * V * V * 1.6) / g.m - 0.022 * G;
    if (a < 0.03) break;
    V += a * 0.05;
    x += V * 0.05;
    if (!o.t100 && V >= 27.78) o.t100 = t;
    if (V >= Vr) {
      o.to = x * 1.12;
      break;
    }
  }
  if (!o.t100 && V > 10)
    for (let u = t; u < 150; u += 0.05) {
      const a = (FP.thrust(g, V, 1, V / 340, 1, g.abT ? 1 : 0) - drag(V, 1)) / g.m;
      if (a < 0.03) break;
      V += a * 0.05;
      if (V >= 27.78) {
        o.t100 = u;
        break;
      }
    }
  o.v0 = 0;
  o.top = 0;
  for (const h of [0, 3000, 6000, 9000, 12000]) {
    const sg = Math.pow(1 - 2.2558e-5 * h, 4.256),
      c = 340.3 - 0.0041 * h;
    let v = 0;
    for (let u = (P.vs / Math.sqrt(sg)) * 1.05; u < 800; u += 2)
      if (FP.thrust(g, u, sg, u / c, 1, g.abT ? 1 : 0) > drag(u, sg)) v = u;
      else if (v) break;
    if (!h) o.v0 = v;
    if (v > o.top) {
      o.top = v;
      o.topH = h;
    }
  }
  o.roc = 0;
  for (let u = P.vs * 1.15; u < 340; u += 3)
    o.roc = Math.max(o.roc, Math.min(u * 0.98, (u * (FP.thrust(g, u, 1, u / 340, 1, g.abT ? 1 : 0) - drag(u, 1))) / (g.m * G)));
  o.T = FP.thrust(g, 0, 1, 0, 1, g.abT ? 1 : 0);
  o.tw = o.T / (g.m * G);
  o.fly = o.to > 0 && o.roc > 0.4;
  o.ok = o.fly && o.to < 2450;
  return o;
};
// kanat kesiti: taşıma / azami taşıma. Stall'dan sonra düşer, çok büyük açıda düz levha gibi davranır.
FP.cl = function (al, A) {
  const as = A.as * RAD,
    a0 = A.a0 * RAD,
    an = a0 - 14 * RAD,
    fp = (1.05 * Math.sin(2 * al)) / A.CL;
  if (al > as) return lerp(Math.max(0.6, 1 - (al - as) * 3.4), fp, sstep(as + 0.12, as + 0.5, al));
  if (al < an) return lerp(-0.72, fp, sstep(0.05, 0.5, an - al));
  const x = (al - a0) / (as - a0);
  return x > 0.86 ? 0.86 + 0.14 * Math.sin((((x - 0.86) / 0.14) * Math.PI) / 2) : x;
};
// I: {x, y, rud, brake}; wind: Vector3; easy: kolay uçuş (bilgisayar aynı kumanda yüzeylerini kullanır, gücü yetmezse uçak da dönemez)
FP.step = function (a, dt, I, wind, easy, gust) {
  if (a.P.heli) return this.heli(a, dt, I, wind, easy, gust);
  const { P, S, F, U, R } = a,
    g = 9.81,
    T = GX.T,
    A = FA[a.id],
    Z0 = a.rig,
    B0 = planeById(a.id);
  this.axes(a);
  const t1 = this.t1 || (this.t1 = new T.Vector3()),
    t2 = this.t2 || (this.t2 = new T.Vector3()),
    acc = this.acc || (this.acc = new T.Vector3());
  const C =
    a.C ||
    (a.C = (() => {
      const b = S.span,
        Sw = (A.m * g) / (0.6125 * B0.vs * B0.vs * A.CL),
        c = Sw / b,
        xn = S.pg[0][1][0],
        xm = S.pg[1][1][0],
        dc = Z0.d ? FP.dkel(Z0) : [0, 0, 0], // ağırlık merkezinin kayması: ileri, yukarı, sağa
        dI = Z0.dI || dc,
        nn = (dc[0] - xm) / (xn - xm),
        ya = clamp(dc[2] / (2 * (A.iz || Math.abs(S.pg[1][1][1]))), -0.45, 0.45),
        Ix = (0.1 * b) ** 2 + (Z0.dI ? dI[0] : 0),
        Iz = (0.18 * S.len) ** 2 + (Z0.dI ? dI[2] : 0),
        Iy = (0.085 * (b + S.len)) ** 2 + (Z0.dI ? dI[1] : 0);
      return {
        b,
        c,
        AR: b / c,
        y: 0.212 * b,
        Ix,
        Iz,
        Iy,
        dc: Z0.d ? dc : null,
        O: [0, 0, 0],
        sh: [nn, ...[1, 2].map((i) => (1 - nn) * (0.5 + (S.pg[i][1][1] < 0 ? ya : -ya)))],
        Cda: ((P.roll * b) / (1.4 * B0.vmax)) * 0.45,
        disc: Z0.kP ? Z0.m / Z0.disc / (0.6125 * P.vs * P.vs) : 0,
      };
    })());
  if (!a.amo) {
    // amortisör: büyük uçakta daha uzun yol; durgun halde uçak hep aynı yükseklikte
    a.amo = 0.055 + 0.017 * S.gh;
    a.som = 17 * Math.sqrt(0.05 / a.amo);
  }
  const dq0 = this.dq0 || (this.dq0 = new T.Quaternion()),
    AZ = this.AZ || (this.AZ = new T.Vector3(0, 0, 1));
  a.sx += (I.x - a.sx) * damp(12, dt);
  a.sy += (I.y - a.sy) * damp(I.as ? A.yt : 9, dt);
  a.flap += clamp(a.flapT - a.flap, -dt * 0.16, dt * 0.16);
  a.gear += clamp(a.gearT - a.gear, -dt * 0.22, dt * 0.22);
  // motor: jet rölantiden ağır toparlar, pervane çabuk cevap verir
  a.eng += ((a.on ? 0.12 + a.thr * 0.88 : 0) - a.eng) * damp(Z0.sp || Z0.s0 + a.eng * Z0.s1, dt);
  a.ab = P.ab && a.on && a.thr > 0.93 && a.eng > 0.85 ? Math.min(1, a.ab + dt * 1.6) : Math.max(0, a.ab - dt * 3);
  a.rev += clamp((a.gnd && a.revT ? 1 : 0) - a.rev, -dt * 1.4, dt * 1.1);
  // hava: standart atmosfer
  const alt = Math.max(0, a.p.y),
    sg = Math.pow(Math.max(0.05, 1 - 2.2558e-5 * alt), 4.256),
    snd = 340.3 - 0.0041 * alt;
  t1.copy(a.v).sub(wind);
  if (gust) t1.addScaledVector(U, gust.y).addScaledVector(R, gust.z);
  const V = (a.V = Math.max(0.01, t1.length())),
    vx = t1.dot(F),
    vy = t1.dot(U),
    vz = t1.dot(R),
    Q = (sg * (vx * vx + vy * vy + 0.15 * vz * vz)) / (P.vs * P.vs),
    M = (a.M = V / snd),
    Vq = Math.max(V, 6);
  a.spd = a.v.length();
  const al = (a.al = V > 3 ? Math.atan2(-vy, vx) : 0),
    be = (a.be = V > 3 ? Math.asin(clamp(vz / V, -1, 1)) : 0);
  a.gam = Math.asin(clamp(a.v.y / Math.max(3, a.spd), -1, 1));
  const a0 = A.a0 * RAD,
    as = A.as * RAD,
    dcl = ((P.vs / P.vs0) ** 2 - 1) * a.flap;
  // sağ ve sol kanat ayrı: yatış, sapma ve kayma her kanadın hücum açısını değiştirir. Biri önce stall olursa uçak o yana düşer, viril başlar.
  const [p, r, q] = [a.w.x, a.w.y, a.w.z],
    tw = (s) => al + clamp((p * s * C.y) / Vq, -0.6, 0.6) + A.Gm * be * s,
    qw = (s) => clamp(1 - (r * s * C.y) / Vq, 0.3, 1.7) ** 2;
  const aR = tw(1) + 0.006 * sstep(as - 0.06, as, al),
    aL = tw(-1),
    cR = FP.cl(aR, A) + dcl,
    cL = FP.cl(aL, A) + dcl,
    cl = ((cR * qw(1) + cL * qw(-1)) / 2) * (a.oturt && a.agl < 3 ? 0.45 : 1); // inişte hava frenleri taşımayı keser, uçak tekerlerine oturur
  a.stall = Math.max(sstep(as - 0.045, as + 0.01, Math.max(aR, aL)), 0) * (a.gnd ? 0 : 1) * sstep(6, 12, V);
  const deep = sstep(as, as + 0.1, al);
  // yer etkisi: kanat yere yaklaşınca uçak yastık üstünde gibi süzülür
  const hb = Math.max(0.03, (a.agl + S.gh) / C.b),
    ge = (16 * hb) ** 2 / (1 + (16 * hb) ** 2),
    Lm = g * Q * cl * (1 + 0.1 * Math.exp(-hb * 6)),
    Lc = clamp(Lm, -g * P.n * 1.7, g * P.n * 1.7);
  // itki: pervanede güç/hız, jette yoğunlukla azalır
  const thr = Math.max(0, (a.eng - 0.12) / 0.88) + (a.on ? 0.03 : 0),
    th = (this.thrust(Z0, V, sg, M, thr, a.ab) / Z0.m) * (1 - 1.45 * a.rev),
    wav = this.wave(a.id, M),
    cd0 = Z0.cd / Z0.m,
    sb = I.brake && !a.gnd && !P.fix ? 1.8 : a.gnd && I.brake && !P.fix ? 2.5 : 0;
  const D =
    cd0 * sg * V * V * (wav + (P.fix ? 0 : a.gear * 0.9) + a.flap * 1.7 + sb) +
    g * Q * (((cl * cl * A.CL) / (Math.PI * C.AR * 0.78)) * ge + (deep * 1.6 * Math.sin(al) ** 2) / A.CL + 0.55 * be * be);
  t2.copy(t1).multiplyScalar(-D / V);
  acc.copy(t2).addScaledVector(F, th);
  t2.copy(R)
    .cross(t1)
    .multiplyScalar(Lc / V);
  acc.add(t2);
  acc.addScaledVector(R, -clamp((be * g * Q * 0.55) / A.CL, -g * 2, g * 2));
  a.lf = (Lc * Math.cos(al) + D * Math.sin(al)) / g;
  const dc = C.dc || C.O,
    f1 = C.dc ? acc.dot(F) : 0,
    f2 = C.dc ? acc.dot(U) : 0,
    f3 = C.dc ? acc.dot(R) : 0;
  if (I.as && easy && !a.gnd && a.gH != null && !a.lp && Math.abs(a.sy) < 0.3) {
    // kolay uçuş yardımı: dik yatışta, ters uçuşta ve takla atarken uçak yere doğru kaymaz
    acc.y += A.ya * clamp((a.gH - a.gam) * V * 1.4, 0, 13) * sstep(0.9, 1.3, Math.abs(a.bank)) * sstep(0.75, 1.1, V / P.vs);
  }
  acc.y -= g;
  // ---- momentler (birim atalet başına): mm = q·S / m
  const mm = (g * Q) / A.CL,
    c2 = C.c / (2 * Vq),
    b2 = C.b / (2 * Vq),
    wash = C.disc ? th * C.disc * 0.55 * clamp(1 - V / (B0.vmax * 0.8), 0, 1) : 0,
    mt = (g * (Q + wash)) / A.CL,
    fs = 1 - 0.55 * deep;
  let Mx = ((mm * A.CL * (cL * qw(-1) - cR * qw(1))) / 2) * C.y - mm * C.b * 0.045 * be,
    Mz = mm * C.c * ((A.Cma - 0.25 * deep) * (al - (a0 + 0.045)) - 0.05 * a.flap) - mt * C.c * 13 * q * c2,
    My = mm * C.b * (0.085 * be * (1 - 0.5 * deep) - 0.24 * r * b2 - 0.03 * p * b2 * cl);
  const kP = Z0.kP;
  if (kP) {
    const tq = Math.min(6, th) * kP;
    Mx -= tq * 0.055 * clamp(40 / Vq - 0.75, 0, 1.3);
    My -= tq * (0.035 + 0.35 * clamp(al, 0, 0.3)) * S.len * 0.35 * clamp(1.3 - V / B0.vmax, 0, 1);
  } // pervane torku ve sola çekiş
  if (C.dc) {
    // denge kapalı: her motor takıldığı yerden iter, ağırlık merkezi kaydığı için taşıma da uçağı döndürür
    const h = (1 - 1.45 * a.rev) / Z0.m;
    for (const s of Z0.tm) {
      Mz -= s.r[1] * s.F * h;
      My -= s.r[2] * s.F * h;
    }
    Mx -= dc[1] * f3 - dc[2] * f2;
    Mz -= dc[0] * f2 - dc[1] * f1;
    My += dc[2] * f1 - dc[0] * f3;
  }
  if (gust) {
    Mx += gust.x * 0.35 * Math.min(1, Q);
    Mz += gust.y * 0.02;
  }
  const kx = mm * C.b * C.Cda * fs * (I.as && easy ? 3 : 1),
    kz = mt * C.c * 0.6,
    ky = mt * C.b * 0.055,
    act = damp(16, dt),
    set = (k, v) => {
      a[k] += (clamp(v, -1, 1) - a[k]) * act;
    };
  // ---- kumanda
  const cg = Math.cos(a.gam),
    tr = Math.abs(a.bank) < 1.4,
    stick = !easy && !A.fbw;
  let wx, wy, wz;
  if (stick) {
    // gerçekçi: kol doğrudan yüzeyleri oynatır; trim, bıraktığın hızı yavaşça tutar
    a.trim += (clamp(a.sy * 0.5, -1, 1) * 0.09 + (I.trim || 0) * 0.16) * dt;
    a.trim = clamp(a.trim, -0.5, 0.75);
    if (a.gnd) a.trim += (0.1 - a.trim) * damp(1, dt);
    const ped = I.rud || (a.gnd ? I.x : 0);
    set('de', a.sy * (0.5 + 0.5 * Math.abs(a.sy)) * 0.9 + a.trim);
    set('da', a.sx);
    set('dr', ped);
  } else {
    if (easy) {
      const bM = P.bank * RAD,
        k = 2,
        rM = P.roll,
        x = clamp(I.x, -1, 1);
      const bT = a.gnd && a.wow > 0.3 ? 0 : x * bM;
      // I.as: oyuncu uçuruyor
      if (I.wx != null) {
        // savaşta nişana kendiliğinden dönüş: yatış hızı ve G doğrudan istenir
        wx = a.rw = I.wx;
        a.bH = null;
        a.lp = 0;
      } else if (I.as) wx = this.roll(a, clamp(x + (I.rud || 0) * 0.45, -1, 1), dt, V);
      else wx = clamp(wrap(bT - a.bank) * k, -rM, rM);
    } else {
      a.rw = (a.rw || 0) + (a.sx * A.pr * clamp((V / P.vs) * 0.45, 0.3, 1) - (a.rw || 0)) * damp(1 / A.pt, dt);
      wx = a.gnd ? -a.bank * 2 : a.rw - (Math.abs(a.sx) < 0.03 && Math.abs(a.bank) < 0.06 ? a.bank : 0);
    }
    const pl = I.as && easy && I.gn == null;
    if (pl && !a.gnd) {
      if (Math.abs(a.sy) > 0.06 || a.gH == null || Math.abs(F.y) > 0.82) a.gH = clamp(a.gam, -0.5, 0.5);
    } else a.gH = null; // kolu bırakınca tırmanış açısı korunur
    const cb = Math.cos(a.bank),
      // iç döngü (dümen) dış döngüden hep hızlı olsun: yoksa ağır uçak elsizken burnunu sallar
      hf = P.kg < 9000 || P.n > 5, // hafif uçak burnunu çabuk kaldırır
      ki = Math.max(A.kr * 0.8, hf ? 5.6 : 3.4),
      ko = Math.min(3.2, ki * (hf ? 0.56 : 0.5)),
      gk = a.gH != null ? clamp(((a.gH - a.gam) * Math.min(2.2, ko * 0.42) * V) / g, -0.5, 0.5) : 0;
    let n;
    if (pl && !a.gnd) {
      // düz ve yatık uçuşta dönüşü taşıyan G; bıçak sırtından sonra ters uçuş için eksi G'ye geçer
      const b1 = Math.min(1.22, Math.acos(clamp(1 / Math.max(1.02, Math.min(P.n * 0.92, Q * 0.66)), 0.2, 0.97)));
      n = lerp(cg / Math.max(Math.cos(b1), cb) + gk, (cg + gk) * cb, sstep(1.3, 1.85, Math.abs(a.bank)));
    } else n = tr ? cg / Math.max(0.42, cb) : easy ? 1 : cg * cb;
    n += a.sy * (P.n - 1) * (a.sy < 0 ? 0.75 : easy ? 0.62 : 0.95);
    if (a.lp) n = U.y * 0.6 + a.sy * (P.n - 1) * 0.66;
    if (I.gn != null) n = I.gn;
    // kolay modda yere dalarken kol çekiliyorsa ve yükseklik yetmiyorsa uçağın sınırına kadar G verilir
    if (pl && !a.gnd && a.sy > 0.45 && a.gam < -0.08 && Math.abs(a.bank) < 1.2) {
      const kay = ((V * V) / (g * Math.max(1, n - 1))) * (1 - Math.cos(a.gam));
      n = Math.max(n, lerp(n, 1 + (P.n - 1) * 0.94, sstep(0.45, 0.8, kay / Math.max(20, a.agl - 40))));
    }
    n = clamp(n, easy ? (I.as ? A.ng : -1.4) : -2.6, P.n);
    let aT = a0 + (n / Math.max(0.05, Q) - dcl) * (as - a0);
    aT = clamp(aT, -9 * RAD, as - (I.as && easy && Math.abs(a.bank) > 0.15 ? 3.6 : 1.8) * RAD);
    const bn = a.agl < 40 ? FP.burun(a) : 9;
    if (a.gnd) aT = a.sy > 0.05 ? Math.min(1, a.sy * 1.25) * (bn - 0.012) + a.gam : Math.min(0, al);
    else if (bn < 0.6) aT = Math.min(aT, bn - 0.012 - a.gam); // havalanırken kuyruk piste sürtmesin
    wz = (aT - al) * ko + (a.gnd ? 0 : (Lc - g * cg * Math.cos(a.bank)) / Math.max(V, 8));
    if (P.n < 5) {
      {
        const gm = Z0.pf.tw > 0.8 ? 1.25 : 0.9;
        if (a.gam > gm) wz -= (a.gam - gm) * 2;
      }
      if (a.gam < -0.75) wz += (-0.75 - a.gam) * 2;
    }
    wy = be * 2.6 + (I.rud || 0) * 0.35 + (tr && !a.gnd ? (g / Math.max(V, 15)) * Math.sin(a.bank) * 0.9 : 0);
    if (easy && !a.gnd && a.agl < 5 && Math.abs(a.bank) < 0.2)
      wy = clamp(wrap(Math.atan2(a.v.z, a.v.x) - a.hdg), -0.3, 0.3) * 1.8 + (I.rud || 0) * 0.35;
    if (a.gnd) wy = r;
    const inv = (k, w, wd, kk, I_, M_) => set(k, ((wd - w) * kk * I_ - M_) / Math.max(k === 'da' ? kx : k === 'de' ? kz : ky, 1e-3));
    inv('da', p, wx, A.kr, C.Ix, Mx);
    inv('de', q, wz, ki, C.Iz, Mz);
    if (a.gnd) set('dr', I.x + (I.rud || 0) - r * 1.5);
    else inv('dr', r, wy, Math.min(4, A.kr), C.Iy, My);
    if (Q < 0.02) a.da = a.de = a.dr = 0;
  }
  Mx += kx * a.da;
  Mz += kz * a.de;
  My += ky * a.dr - mm * C.b * 0.012 * a.da * Math.max(0, cl); // kanatçık ters sapması
  // ---- tekerlekler: yay, amortisör, lastik sürtünmesi; her biri kendi noktasından kuvvet uygular
  let nC = 0;
  const gnear = a.p.y - FW.ground(a.p.x, a.p.z);
  a.agl = gnear - S.gh;
  a.gnd = false;
  const gc = a.gc || (a.gc = [0, 0, 0]);
  if (gnear < S.gh + 14) {
    let hard = 0;
    gc[0] = gc[1] = gc[2] = 0;
    const fd = this.fd || (this.fd = new T.Vector3()),
      ld = this.ld || (this.ld = new T.Vector3()),
      sF = this.sF || (this.sF = new T.Vector3()),
      hd = a.hdg,
      st =
        clamp(I.x * (easy || Math.abs(I.rud || 0) < 0.05 ? 1 : 0) + (I.rud || 0), -1, 1) *
        Math.min(0.6, Math.atan((1.5 * (S.pg[0][1][0] - S.pg[1][1][0])) / Math.max(1, a.v.dot(F)) ** 2)),
      ka = FW.kapla(a.p.x, a.p.z) != null,
      rr = ka ? 0.022 : 0.05, // çimende teker zor döner
      sk = a.amo;
    a.st = st;
    if (a.gear > 0.95)
      for (let i = 0; i < 3; i++) {
        const [lx, ly] = S.pg[i][1],
          X = lx,
          Y = -S.gh - (sk - 0.05),
          Z = i && A.iz ? -Math.sign(ly) * A.iz : -ly;
        t1.set(X, Y, Z).applyQuaternion(a.q).add(a.p);
        const y = FW.ground(t1.x, t1.z),
          pen = y - t1.y;
        if (pen <= 0) continue;
        nC++;
        gc[i] = Math.min(pen, 0.6);
        t2.set(-r * Z - q * Y, q * X - p * Z, p * Y + r * X)
          .applyQuaternion(a.q)
          .add(a.v);
        hard = Math.max(hard, -t2.y);
        const N = clamp(((C.sh[i] * g) / sk) * pen * (1 + pen * 1.5) - C.sh[i] * a.som * t2.y, 0, 9 * g * C.sh[i] * 3);
        const h = hd + (i ? 0 : st),
          ch = Math.cos(h),
          sh = Math.sin(h),
          vf = t2.x * ch + t2.z * sh,
          vl = -t2.x * sh + t2.z * ch,
          mu = 0.55 * (0.4 + 0.6 * (a.mu || 1)),
          fl = -N * mu * clamp(vl / (0.4 + 0.05 * Math.abs(vf)), -1, 1),
          ff = -N * clamp(vf / 0.3, -1, 1) * (rr + (i ? (a.park ? 0.75 : I.brake * 0.42 * (a.mu || 1)) : 0));
        fd.set(ch * ff - sh * fl, N, sh * ff + ch * fl);
        acc.add(fd);
        sF.copy(fd).applyQuaternion((this.qi || (this.qi = new T.Quaternion())).copy(a.q).invert());
        Mx += (Y - dc[1]) * sF.z - (Z - dc[2]) * sF.y;
        My -= (Z - dc[2]) * sF.x - (X - dc[0]) * sF.z;
        Mz += (X - dc[0]) * sF.y - (Y - dc[1]) * sF.x;
        if (pen > 0.65) a.p.y += pen - 0.65;
      }
    // kuyruk: yere değerse kızak gibi sürter, hiçbir zaman içine girmez
    const ku = FP.KU[a.id];
    t1.set(ku[0], ku[1], 0).applyQuaternion(a.q).add(a.p);
    const kp = FW.ground(t1.x, t1.z) + 0.04 - t1.y;
    if (kp > 0 && a.U.y > 0.5) {
      a.w.z = Math.min(a.w.z, -Math.min(1.2, kp * 6));
      if (nC) {
        // ana tekerlerin çevresinde geri yatır
        dq0.setFromAxisAngle(AZ, -kp / Math.abs(ku[0]));
        a.q.multiply(dq0);
      } else {
        a.p.y += kp;
        if (a.v.y < 0) a.v.y *= 0.5;
      }
      if (a.spd > 12 && a.F.y > 0.05) a.ev.push(['kuyruk', kp]);
    }
    if (nC) {
      a.gnd = true;
      if (a.air > 1.5) {
        const vs = -a.v.y;
        a.td = { vs, x: a.p.x, z: a.p.z, bank: a.bank, spd: a.spd };
        a.ev.push(['td', vs]);
        if (vs > (a.zk === 0 ? 10 : 5.6) || Math.abs(a.bank) > 0.42) this.crash(a, 'Çok sert indin');
      } else if (a.air > 0.25) a.ev.push(['bump', hard]);
      a.air = 0;
      a.wow += dt;
    } else {
      a.air += dt;
      a.wow = 0;
    }
    if (gnear < S.gh * (a.gear > 0.5 ? 0.5 : 0.42)) {
      if (a.p.y - S.gh * 0.42 < 0.5 && FW.h(a.p.x, a.p.z) < 0.5) this.crash(a, 'Denize indin');
      else if (a.v.y < -3.2 || Math.abs(a.bank) > 0.5 || a.pitch < -0.2) this.crash(a, a.gear < 0.5 ? 'Takım kapalı yere çarptın' : 'Yere çarptın');
      a.gnd = true;
      const y = FW.ground(a.p.x, a.p.z) + S.gh * 0.42;
      if (a.p.y < y) a.p.y = y;
      if (a.v.y < 0) a.v.y = 0;
      acc.y = Math.max(0, acc.y);
      acc.addScaledVector(a.v, -5 / Math.max(3, a.spd));
      a.w.multiplyScalar(0.96);
      if (a.spd > 2) a.ev.push(['belly']);
      if (!a.td && a.air > 1) a.td = { vs: -a.v.y, x: a.p.x, z: a.p.z, bank: a.bank, spd: a.spd, belly: 1 };
      a.air = 0;
    }
    if (!nC && gnear < S.gh * 1.2 && a.gear > 0.95) {
      const e = FW.ground(a.p.x + 30 * F.x, a.p.z + 30 * F.z);
      if (e - a.p.y > 12) this.crash(a, 'Yamaca çarptın');
    }
    if (gnear < S.gh * 1.1 && a.spd > 18) {
      // dik yamaca hızla girince tırmanıp kaymaz, çarpar
      const nx = (FW.ground(a.p.x - 6, a.p.z) - FW.ground(a.p.x + 6, a.p.z)) / 12,
        nz_ = (FW.ground(a.p.x, a.p.z - 6) - FW.ground(a.p.x, a.p.z + 6)) / 12;
      if (Math.hypot(nx, nz_) > 0.12 && -(a.v.x * nx + a.v.y + a.v.z * nz_) / Math.hypot(nx, 1, nz_) > 9) this.crash(a, 'Yamaca çarptın');
    }
  } else {
    a.air += dt;
    a.wow = 0;
  }
  // ---- Euler dönme denklemleri (jiroskopik terimlerle)
  a.w.x += ((Mx + (C.Iz - C.Iy) * r * q) / C.Ix) * dt;
  a.w.z += ((Mz + (C.Iy - C.Ix) * p * r) / C.Iz) * dt;
  a.w.y += ((My + (C.Ix - C.Iz) * p * q) / C.Iy) * dt;
  a.w.set(clamp(a.w.x, -9, 9), clamp(a.w.y, -4, 4), clamp(a.w.z, -4, 4));
  // tam dönüş sayacı (iki kumanda düzeninde de)
  if (a.gnd || Math.abs(a.w.x) < Math.min(0.3, A.pr * 0.35)) a.rA = 0;
  else {
    a.rA = (a.rA || 0) + a.w.x * dt;
    if (Math.abs(a.rA) >= TAU) {
      a.ev.push(['takla', Math.sign(a.rA)]);
      a.rA -= Math.sign(a.rA) * TAU;
    }
  }
  const gU = acc.dot(U) + g * U.y;
  a.g = lerp(a.g, gU / g, damp(10, dt));
  if (!a.gnd && a.air > 1) {
    a.gp = Math.max(a.gp, a.g);
    a.gn = Math.min(a.gn, a.g);
  }
  a.v.addScaledVector(acc, dt);
  if (a.gnd && a.spd < 0.25 && (a.thr < 0.08 || (a.park && th < 6))) {
    a.v.x *= 0.9;
    a.v.z *= 0.9;
    a.w.multiplyScalar(0.9);
  }
  a.p.addScaledVector(a.v, dt);
  a.ax = lerp(a.ax || 0, acc.dot(F) + g * F.y, damp(6, dt));
  const dq = this.dq || (this.dq = new T.Quaternion()),
    wl = Math.hypot(a.w.x, a.w.y, a.w.z),
    h = (wl * dt) / 2,
    s = wl > 1e-6 ? Math.sin(h) / wl : 0;
  dq.set(a.w.x * s, -a.w.y * s, a.w.z * s, Math.cos(h));
  a.q.multiply(dq).normalize();
  if (!isFinite(a.p.x + a.v.x + a.q.x)) {
    a.v.set(0, 0, 0);
    a.w.set(0, 0, 0);
    a.q.identity();
    a.p.set(0, 400, 0);
    a.da = a.de = a.dr = 0;
  }
  if (a.g > P.n * 1.55 && a.air > 1.5 && P.n < 5) this.crash(a, 'Kanat fazla yüke dayanamadı');
  // binalar, köprüler, simge yapılar
  if (!a.crash && a.spd > 2 && CRP.ucak(a)) {
    const n = CRP.n,
      vn = a.v.dot(n);
    if (a.gnd && a.spd < 12) {
      // yerde yavaşça dokunursa durur, içinden geçmez
      if (vn < 0) a.v.addScaledVector(n, -vn * 1.4).multiplyScalar(0.6);
      a.p.x += n.x * 0.06;
      a.p.z += n.z * 0.06;
      a.w.multiplyScalar(0.7);
    } else {
      a.bn = { p: CRP.h.clone(), n: n.clone() };
      this.crash(a, TN.yakin(CRP.h.x, CRP.h.z, 60) || TN.k ? 'Tünele çarptın' : CRP.h.y > 0 && FW.h(CRP.h.x, CRP.h.z) < 0.5 ? 'Köprüye çarptın' : 'Binaya çarptın');
    }
  }
  a.comp = Math.max(
    0,
    a.comp -
      Math.max(0, Math.abs(a.g - (I.as ? 1 / Math.max(0.4, Math.cos(a.bank)) : 1)) - 0.32) * dt * 5 -
      Math.max(0, Math.abs(a.bank) - (I.as ? 1.1 : 0.62)) * dt * 9 -
      (a.stall > 0.5 ? dt * 4 : 0),
  );
};
// kolay kumandada yatış: kol ne kadar basılırsa uçak o kadar döner, bırakılınca o açıda kalır (ters ve bıçak sırtı dahil).
// Kısa dokunuş yavaş, basılı tutmak hızlı döndürür. Burnu dikip kolu çekmeye devam edersen güçlü uçak lup atar.
FP.roll = function (a, x, dt, V) {
  const P = a.P,
    A = FA[a.id],
    dik = Math.abs(a.F.y) > 0.82;
  if (a.gnd || a.crash) {
    a.lp = a.tT = a.rw = 0;
    a.bH = null;
    return clamp(-a.bank * 2.1, -1, 1);
  }
  if (a.lp) {
    a.lR += a.w.z * dt;
    if (a.sy < 0.45 || Math.abs(x) > 0.3 || V < P.vs * 0.55 || (a.agl < 60 && a.F.y < -0.3 && a.U.y > 0.3)) a.lp = 0;
    else if (a.lR > TAU - 0.95) {
      a.lp = 0;
      a.ev.push(['loop']);
    }
  } else if (a.sy > 0.85 && P.n >= 5 && a.gam > 0.9 && Math.abs(a.bank) < 0.4 && V > P.vs * 1.15) {
    a.lp = 1;
    a.lR = 0;
  }
  if (a.lp) {
    a.bH = null;
    return clamp(Math.sign(a.U.y) * a.R.y * 2.4, -1.2, 1.2);
  }
  if (Math.abs(x) > 0.04) {
    a.tT = Math.min(1, (a.tT || 0) + dt);
    a.bH = null;
    // hız düşükken kanatçık az tutar; ağır uçak istenen hıza geç ulaşır, ters yöne de geç döner
    const w = x * (0.5 + 0.5 * Math.abs(x)) * A.pr * clamp(V / (P.vs * 2), 0.55, 1) * (0.7 + 0.3 * sstep(0.05, 0.4, a.tT));
    a.rw = (a.rw || 0) + (w - (a.rw || 0)) * damp(1 / A.pt, dt);
    // teker boyunda kanat ucu yere değmesin
    if (a.agl < 18 && a.U.y > 0 && a.bank * a.rw > 0) a.rw *= clamp((0.42 - Math.abs(a.bank)) * 6, 0, 1);
    return a.rw;
  }
  a.tT = 0;
  // kol bırakılınca hafif uçak hemen durur, ağır uçak birkaç derece daha süzülüp durur
  a.rw = (a.rw || 0) * Math.exp(-dt / Math.max(0.008, A.pt * 0.36 - 0.03));
  if (a.bH == null) a.w.x += (a.rw - a.w.x) * damp(clamp(6 / A.pt, 5, 80), dt);
  if (dik) a.bH = null;
  else if (a.bH == null && Math.abs(a.rw) < 0.03 && Math.abs(a.w.x) < 0.12) a.bH = Math.abs(a.bank) < 0.07 ? 0 : a.bank;
  return a.bH == null ? a.rw : clamp(wrap(a.bH - a.bank) * 2.6, -0.6, 0.6);
};
FP.crash = function (a, why) {
  if (a.crash) return;
  a.crash = 1;
  a.why = why;
  a.ev.push(['crash', why]);
};
// ---------- otopilot: kalkış, seyir, süzülüş; en son 60 metrede sana bırakır (tam: inişi de yapar)
// arazi gözü: önündeki yolu (dönüş yayı dahil) ağaç tepeleriyle birlikte tarar; tırmanarak aşamıyorsa yanından dolaşır
FP.scan = function (a, o, hd, fin) {
  const son = fin && Math.abs(a.p.z - o.to.z) < 300,
    V = Math.max(25, a.spd),
    trk = Math.atan2(a.v.z, a.v.x),
    b0 = clamp(a.bank, -1, 1),
    w = (9.81 * Math.tan(Math.min(27, a.P.bank * 0.85) * RAD)) / V,
    roc = a.rig.pf ? a.rig.pf.roc : 6,
    gr = clamp((roc * 0.62) / V, 0.035, 0.27),
    od = o.pl;
  let B = null;
  const run = (hh, dir, c0) => {
    // hh yönüne, dir tarafından dönerek uç: en dik gereken tırmanış ve maliyet
    let h = trk,
      x = a.p.x,
      z = a.p.z,
      d = 0,
      s = -9,
      left = wrap(hh - trk);
    if (dir > 0 && left < -0.2) left += TAU;
    if (dir < 0 && left > 0.2) left -= TAU;
    const lag = Math.min(2.6, 0.7 + Math.abs(b0 - Math.sign(left) * Math.min(0.45, Math.abs(left) * 2)) * 1.6),
      b1 = ((Math.tan(b0) * 9.81) / V) * 0.5,
      lim = B ? (B.k - c0) / 9 + gr * 0.8 : 99;
    for (let t = 0, st; t < 64;) {
      st = t < 13 ? 0.65 : t < 30 ? 1.3 : 2.6;
      t += st;
      if (t <= lag) {
        h += b1 * st;
        left -= b1 * st;
      } else if (left) {
        const q = clamp(left, -w * st, w * st);
        h += q;
        left -= q;
      }
      const C = Math.cos(h),
        S = Math.sin(h);
      x += C * V * st;
      z += S * V * st;
      d += V * st;
      if (fin && x > o.to.x - 2600 && Math.abs(z - o.to.z) < 300) break;
      let y = FW.ground(x, z) + (son ? 38 : 52 + Math.min(1, t / 26) * 125);
      if (!son) {
        const r = t < 6 ? 45 : 80;
        for (const q of FW.ob || []) if (Math.abs(x - q[0]) < q[2] && Math.abs(z - q[1]) < q[2]) y = Math.max(y, q[3] + 25);
        y = Math.max(y, FW.ground(x - S * r, z + C * r) + 50, FW.ground(x + S * r, z - C * r) + 50);
      }
      s = Math.max(s, (y - a.p.y) / d);
      if (s > lim) return;
    }
    const k = c0 + Math.max(0, s - gr * 0.8) * 9 + Math.max(0, s) * 0.12;
    if (!B || k < B.k) B = { k, h: hh, dir, s, gr };
  };
  run(hd, 0, od ? 0.04 : 0);
  if (fin || B.s < gr * (od ? 0.6 : 0.8)) {
    o.pl = null;
  } else {
    if (od) run(od.h, od.dir, Math.min(0.12, Math.abs(wrap(od.h - hd)) * 0.05));
    for (let i = 0; i < 12; i++)
      for (const q of [1, -1]) {
        const hh = -Math.PI + (i * TAU) / 12;
        run(hh, q, Math.abs(wrap(hh - hd)) * 0.05 + (od ? 0.35 : 0.04));
      }
    o.pl = B.dir ? B : null;
  }
  o.sl = B.s;
  o.gr = gr;
};
// seyir yüksekliği: iki pistin yükseğine göre
FP.seyir = (D) => (D.id !== 'A' ? Math.max(APT[0].y, APT[1].y) + 950 : D.y + 620);
FP.auto = function (a, o, dt) {
  if (a.P.heli) return this.hauto(a, o, dt);
  const P = a.P,
    B = o.to,
    I = { x: 0, y: 0, rud: 0, brake: 0 },
    tx = B.x + 380 - a.p.x,
    dz = a.p.z - B.z,
    dist = Math.hypot(tx, dz),
    gs = Math.tan(3 * RAD),
    vA = P.vs0 * 1.34,
    Lf = clamp(vA * 85, 2600, 6200),
    kf = Lf / 6200,
    h0 = Lf * gs;
  if (!o.st) o.st = a.gnd ? 'kalk' : 'seyir';
  let hd = 0,
    alt = o.alt,
    vT = Math.min(P.vmax * 0.8, o.hiz && dist > 9500 ? 250 : 145), // ülkeler arasında daha hızlı seyir
    fl = 0,
    ge = 0,
    vsMax = 0.17;
  if (o.st === 'kalk') {
    hd = 0;
    a.thr = 1;
    a.park = 0;
    fl = 0.3;
    ge = 1;
    if (a.gnd) {
      I.y = a.V > P.vs * 1.12 ? 0.55 : 0;
      I.x = clamp(wrap(0 - a.hdg) * 3 - (a.p.z - o.rz) * 0.03 - a.v.z * 0.12, -1, 1);
      a.flapT = 0.35;
      return I;
    }
    if (a.agl > 25) ge = 0;
    if (a.agl > 180) o.st = 'seyir';
    alt = 9999;
    vsMax = 0.14;
    vT = 9999;
  } else {
    const fx = B.x + 380 - Lf,
      fd = Math.hypot(fx - a.p.x, dz),
      beh = a.p.x > fx - 200 && o.st === 'seyir';
    if (o.st === 'seyir') {
      let gx = fx,
        gz = B.z;
      if ((o.beh = o.beh ? a.p.x > fx - 2600 * kf : beh || (Math.abs(dz) < 900 && a.p.x > fx - 1500 && Math.abs(wrap(a.hdg)) > 1.5))) {
        gx = fx - 3200 * kf;
        gz = B.z + 3400 * kf;
        if (a.p.x < fx - 600 * kf) gz = B.z + 1500 * kf;
      }
      hd = Math.atan2(gz - a.p.z, gx - a.p.x);
      const dd = fd;
      alt = Math.max(B.y + h0, Math.min(o.alt, B.y + h0 + Math.max(0, dd - 1800) * 0.075));
      if (o.pl) {
        o.hi = Math.max(o.hi || 0, Math.min(2300, a.p.y + 260));
        o.hT = 14;
      } else if (o.hT > 0) o.hT -= dt;
      else o.hi = 0;
      if (o.hi) alt = Math.max(alt, o.hi);
      if (dd < 9000 * kf) vT = Math.min(vT, lerp(vA * 1.3, vT, clamp((dd - 3000 * kf) / (6000 * kf), 0, 1)));
      const Rt = (a.V * a.V) / 5.2;
      if (
        Math.abs(dz) < 250 + Rt * (1 - Math.cos(a.hdg)) &&
        a.p.x < fx + 1200 &&
        a.p.x > Math.max(fx - 5500, B.x - 7600) &&
        Math.abs(wrap(a.hdg)) < 1.4 &&
        !o.pl
      ) {
        o.st = 'son';
        o.pl = null;
      }
    }
    if (o.st === 'son') {
      hd = clamp(-dz * 0.0021, -0.5, 0.5);
      alt = B.y + Math.max(0, tx) * gs;
      vT = tx > 4500 * kf ? vA * 1.2 : vA;
      fl = tx < 5600 * kf ? (tx < 4200 * kf ? 1 : 0.5) : 0;
      ge = tx < 5200 * kf ? 1 : 0;
      vsMax = 0.11;
      if (tx > 700 && tx < 2200 * kf && a.p.y > alt + 70) {
        o.st = 'seyir';
        o.beh = 1;
        a.gearT = P.fix ? 1 : 0;
        a.flapT = 0;
      }
      if (tx < -300 || (a.agl < 60 && tx < 2200 && !o.full)) {
        if (!o.full) {
          o.done = 1;
          return I;
        }
        if (a.agl > 25) {
          o.st = 'seyir';
          o.beh = 1;
        }
      }
      if (o.full && a.agl < 11 && tx < 1500) {
        o.st = 'pal';
      }
    }
    if (o.st === 'pal') {
      a.thr = 0;
      I.x = clamp(clamp((clamp(-dz * 0.004, -0.1, 0.1) - Math.atan2(a.v.z, a.v.x)) * 2.2, -0.12, 0.12) / (P.bank * RAD), -1, 1);
      if (a.agl < 4) I.rud = clamp(-a.hdg * 4, -1, 1);
      const tg = a.gnd ? 0 : -Math.max(0.6, a.agl * 0.24) / Math.max(20, a.V);
      I.y = a.gnd ? 0 : clamp(((tg - a.gam) * 11) / (P.n - 1), -0.3, 0.9);
      if (a.gnd) {
        I.brake = 0.7;
        I.x = clamp(wrap(0 - a.hdg) * 3 - (a.p.z - B.z) * 0.03 - a.v.z * 0.12, -1, 1);
        if (a.spd < 1) o.done = 1;
      }
      a.flapT = 1;
      return I;
    }
  }
  let ter = -9;
  if (o.st === 'seyir' || (o.st === 'son' && (tx > 3000 || Math.abs(dz) > 300))) {
    o.sT = (o.sT || 0) - dt;
    if (o.sT <= 0) {
      o.sT = 0.35;
      this.scan(a, o, hd, o.st === 'son');
    }
    if (o.st === 'seyir') {
      if (o.pl) hd = o.pl.h;
    }
    ter = o.sl * 1.15 + (o.sl > 0 ? 0.03 : 0);
    if (o.pl) ter = Math.max(ter, o.gr * 0.85);
    if (o.st === 'son' && o.sl > o.gr) {
      o.st = 'seyir';
      o.beh = 1;
      o.sT = 0;
      a.gearT = P.fix ? 1 : 0;
    }
    if (o.sl > o.gr * 0.45) {
      vT = Math.max(vT, P.vs * 1.55);
      vsMax = 0.3;
      fl = 0;
      a.thr = Math.min(1, a.thr + dt * 0.8);
    }
  }
  a.flapT = fl;
  if (!P.fix) a.gearT = ge;
  const trk = a.spd > 5 ? Math.atan2(a.v.z, a.v.x) : a.hdg,
    e = wrap(hd - trk);
  const tr = o.pl && o.st === 'seyir' && Math.abs(e) > 0.25 ? o.pl.dir * 2 : e;
  I.x = clamp((tr * 1.6) / (30 * RAD), -1, 1) * Math.min(1, 30 / P.bank);
  let gT = clamp((alt - a.p.y) / (a.V * 5), -vsMax, vsMax);
  if (o.st === 'seyir' && gT < -0.015 && a.agl < 300 && a.p.y > B.y + h0 + 220) gT = -0.015;
  if (o.st === 'son') gT = clamp(-gs * (tx > 0 ? 1 : 0) + (alt - a.p.y) / (a.V * 4), a.p.y > alt + 50 ? -0.19 : -0.14, 0.05);
  if (ter > gT) gT = Math.min(ter, clamp((a.V / P.vs - 1.12) * 0.9, 0.1, 0.45));
  if (o.st !== 'kalk' && a.V < P.vs * (a.flap > 0.5 ? 0.95 : 1.12)) gT = Math.min(gT, -0.02);
  {
    const lm = (ter > 0.12 ? 0.45 : 0.26) / ((P.n - 1) * 0.62);
    I.y = clamp(((((gT - a.gam) * a.V) / 9.81) * 0.5) / (P.n - 1), -lm, lm);
  }
  if (vT < 9000)
    a.thr = clamp(a.thr + clamp((vT - a.V) * 0.03 - (a.lv != null ? ((a.V - a.lv) / dt) * 0.09 : 0), -0.5, 0.5) * dt * 1.6, 0, P.ab ? 0.9 : 1);
  a.lv = a.V;
  if (o.st !== 'kalk' && a.V > vT + 9) {
    I.brake = 1;
    a.thr = Math.min(a.thr, 0.05);
  }
  return I;
};

// ---------- ses: pervane / jet / art yakıcı, rüzgâr, uyarılar, telsiz
const FS = {
  init() {
    const c = AU.ctx;
    if (!c || this.n) return;
    const N = (this.n = {}),
      G = (v) => {
        const g = c.createGain();
        g.gain.value = v;
        return g;
      },
      bus = (N.bus = G(0)),
      cab = (N.cab = c.createBiquadFilter());
    cab.type = 'lowpass';
    cab.frequency.value = 900;
    bus.connect(cab);
    cab.connect(AU.engBus);
    const ns = (t, f, q) => {
        const s = c.createBufferSource();
        s.buffer = AU.noise;
        s.loop = true;
        const b = c.createBiquadFilter();
        b.type = t;
        b.frequency.value = f;
        b.Q.value = q;
        const g = G(0);
        s.connect(b);
        b.connect(g);
        g.connect(bus);
        s.start();
        return { b, g };
      },
      os = (t, f) => {
        const o = c.createOscillator();
        o.type = t;
        o.frequency.value = f;
        const g = G(0);
        o.connect(g);
        g.connect(bus);
        o.start();
        return { o, g };
      };
    N.a = os('sawtooth', 40);
    N.b = os('triangle', 80);
    N.c = os('sawtooth', 41);
    N.w1 = os('sine', 900);
    N.w2 = os('sine', 2300);
    N.lo = ns('lowpass', 180, 0.8);
    N.mid = ns('bandpass', 700, 0.6);
    N.hi = ns('bandpass', 2600, 0.8);
    N.air = ns('lowpass', 700, 0.4);
    N.roll = ns('lowpass', 120, 1.2);
    N.st = os('square', 420);
  },
  // her motor kendi sayılarıyla konuşur: pala geçişi, silindir ateşlemesi, fan ve kompresör ıslığı, egzoz gürlemesi
  run(a, inside, on) {
    this.init();
    const N = this.n;
    if (!N) return;
    const t = AU.ctx.currentTime,
      S = (p, v) => p.setTargetAtTime(v, t, 0.06),
      g = a.rig,
      E = g.E,
      e = a.eng,
      run = Math.min(1, e / 0.12),
      rv = clamp((e - 0.12) / 0.88, 0, 1),
      V = Math.min(1.4, a.V / Math.max(60, a.P.vmax));
    S(N.bus.gain, on ? 1 : 0);
    S(N.cab.frequency, inside ? (a.P.pax > 1 && g.kind !== 'p' ? 520 : 950) : 7000);
    const pist = 'birv'.includes(E.k);
    AU.piston(on && pist && e > 0.02, E, rv * 0.96, run * rv, Math.min(4, g.ne), g.egz);
    if (AU.eng) S(AU.eng.lp.Q, 0.8);
    if (a.P.heli) this.pervane(a, N, S, on, e, run, pist);
    else if (g.prop) {
      // pala geçiş sesi: palalar × devir. Uçlar ses hızına yaklaşınca testere gibi vızlar
      const rps = (E.rpm / 60) * (E.k === 't' ? 0.62 + 0.38 * Math.sqrt(rv) : 0.24 + 0.76 * rv) * run,
        f = Math.max(8, rps * E.nb),
        tip = clamp(((g.tip * rps * 60) / E.rpm / 340 - 0.6) / 0.4, 0, 1),
        big = clamp(Math.log10(E.kW / 60) / 2.2, 0.15, 1),
        q = pist ? 0.55 : 1;
      S(N.a.o.frequency, f);
      S(N.a.g.gain, run * q * (0.05 + 0.13 * tip + 0.05 * rv) * (0.6 + big * 0.6));
      S(N.b.o.frequency, f * 2);
      S(N.b.g.gain, run * q * (0.06 + e * 0.08));
      S(N.c.o.frequency, f * (E.cr ? 1.035 : g.ne > 1 ? 1.012 : 1.004));
      S(N.c.g.gain, run * q * (E.cr ? 0.16 : 0.05));
      S(N.lo.g.gain, run * (0.1 + e * 0.4) * big * q);
      S(N.lo.b.frequency, 120 + e * 150);
      S(N.mid.g.gain, run * e * 0.14 * big * (pist ? 0.5 : 1));
      S(N.hi.g.gain, E.k === 't' ? run * 0.012 : 0);
      if (E.k === 'e') {
        S(N.w1.o.frequency, 260 + rv * 1500);
        S(N.w1.g.gain, run * (0.012 + rv * 0.028));
        S(N.w2.o.frequency, 780 + rv * 4500);
        S(N.w2.g.gain, run * 0.007);
      } else {
        const w = 5200 / Math.pow(E.m || 200, 0.22);
        S(N.w1.o.frequency, w * (0.62 + e * 0.42));
        S(N.w1.g.gain, E.k === 't' ? run * (0.022 - rv * 0.008) : 0);
        S(N.w2.o.frequency, w * (1.5 + e));
        S(N.w2.g.gain, E.k === 't' ? run * 0.006 : 0);
      }
    } else {
      // küçük motor tiz, büyük motor kalın. Düşük baypas: yırtılan bir gürültü; yüksek baypas: uğultu ve fan testeresi
      const sz = Math.pow(E.kN / 76, -0.3),
        hb = clamp(E.bpr / 5, 0, 1.6),
        raw = 1 - Math.min(1, hb),
        ld = clamp(0.75 + Math.log10(E.kN * g.nt) * 0.16, 0.7, 1.25);
      S(N.lo.g.gain, run * (0.16 + e * 0.75 + a.ab * 0.95) * ld);
      S(N.lo.b.frequency, clamp((130 + e * 260 + a.ab * 130) * Math.pow(sz, 0.6), 70, 900));
      S(N.mid.g.gain, run * (0.03 + e * (0.16 + 0.34 * raw) + a.ab * 0.42) * ld);
      S(N.mid.b.frequency, clamp((340 + e * 720) * sz, 160, 3600));
      S(N.hi.g.gain, run * (0.012 + e * (0.03 + 0.09 * raw)));
      S(N.w1.o.frequency, clamp((420 + e * 1500) * sz, 200, 5200));
      S(N.w1.g.gain, run * (0.026 - e * 0.012) * (E.smk ? 1.8 : 1));
      S(N.w2.o.frequency, clamp((1250 + e * 3700) * sz, 700, 9500));
      S(N.w2.g.gain, run * (0.017 - e * 0.009) * (E.smk ? 1.6 : 1));
      const buzz = hb > 0.5 ? run * sstep(0.7, 1, e) * 0.055 : 0;
      S(N.a.o.frequency, clamp((55 + e * 60) * sz * 1.4, 28, 200));
      S(N.a.g.gain, buzz);
      S(N.b.g.gain, 0);
      S(N.c.o.frequency, clamp((56 + e * 61) * sz * 1.4, 28, 200));
      S(N.c.g.gain, buzz * 0.7);
    }
    if (N.hm && !a.P.heli) S(N.hm.gain, 0);
    S(N.air.g.gain, clamp(V * V * 0.55 + (a.flap + (a.P.fix ? 0 : a.gear)) * V * 0.18, 0, 0.8));
    S(N.air.b.frequency, 350 + V * 900);
    S(N.roll.g.gain, a.gnd ? Math.min(1, a.spd / 30) * 0.8 : 0);
    S(N.st.g.gain, a.stall > 0.35 ? 0.05 : 0);
  },
  off() {
    AU.piston(false);
    if (this.n) this.n.bus.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.1);
    if (window.speechSynthesis) {
      try {
        speechSynthesis.cancel();
      } catch (e) {
        /* yok */
      }
    }
  },
  ding(n) {
    AU.tone('sine', 660, 0, 0.16, 0.7);
    if (n) AU.tone('sine', 523, 0, 0.16, 0.9, 0.35);
  },
  step(metal) {
    AU.noiseHit(metal ? 'bandpass' : 'lowpass', metal ? 1300 : 260, metal ? 3 : 1, metal ? 0.16 : 0.22, 0.09);
    if (metal) AU.tone('triangle', 180 + Math.random() * 60, 0, 0.05, 0.12);
  },
  chirp() {
    AU.noiseHit('bandpass', 1500, 5, 0.6, 0.3, 700);
    AU.thud(0.7);
  },
  clunk() {
    AU.thud(0.5);
    AU.noiseHit('lowpass', 500, 1, 0.25, 0.4);
  },
  motor() {
    AU.tone('sawtooth', 160, 190, 0.035, 1.6);
  },
  say(t, kind) {
    if (!save.set.sound) return;
    if (kind !== 'co') AU.noiseHit('bandpass', 1900, 2, 0.12, 0.12);
    if (!save.set.radio || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(kind === 'co' ? TL(t) : t);
      u.lang = kind === 'co' && !LT() ? 'en-US' : 'tr-TR';
      u.rate = kind === 'co' ? 1.12 : 1.08;
      u.pitch = kind === 'co' ? 0.7 : 0.95;
      u.volume = 0.9 * save.set.vSfx;
      if (kind === 'co') speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) {
      /* tarayıcı desteklemiyor */
    }
  },
};
