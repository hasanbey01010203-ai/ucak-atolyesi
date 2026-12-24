// =====================================================================
//  HELİKOPTER: döner kanat fiziği, otopilotu, sesi ve pala görüntüsü
//  Gaz kolu toplu hatvedir: ortada tutunca havada asılı kalır, yukarı iter çıkarsın, aşağı çeker inersin.
//  Lövye burnu eğer: ileri it hızlan, geri çek yavaşla; yana yatır, o yöne dön.
// =====================================================================
const HELV = {
  // Pd pala ucu hızı m/sn, wh teker 1 kızak 0, vsU çıkış, vsD iniş, yaw yerinde dönüş hızı
  r44: { tip: 215, wh: 0, vsU: 6, vsD: -6, yaw: 1.05, k: 6, pt: 0.3 },
  gokbey: { tip: 220, wh: 1, vsU: 9, vsD: -7, yaw: 0.85, k: 4.6, pt: 0.28 },
  atak: { tip: 218, wh: 1, vsU: 11, vsD: -8, yaw: 1.2, k: 6.5, pt: 0.36 },
};
// asılı kalmak için gereken güç (momentum kuramı, verim 0,72) ve eldeki en çok kaldırma
FP.hguc = function (g, sg) {
  const W = g.m * 9.81,
    S = GX.D2.spec[g.id],
    A = Math.PI * S.rotor[3] ** 2,
    P = [g, ...g.gr].reduce((t, s) => t + (s.E.k === 'j' ? s.E.kN * 90 : s.E.kW * 1000) * (s.E.k === 'e' ? 1 : Math.min(1, sg / s.tc)) * s.k * s.ne * (s.bos ? 0 : 1), 0),
    Ph = Math.pow(W, 1.5) / Math.sqrt(2 * 1.225 * sg * A) / 0.72;
  return { P, Ph, tw: Math.min(3, Math.pow((P * 0.88) / Ph, 2 / 3)) };
};
FP.hperf = function (g) {
  const B = planeById(g.id),
    h = this.hguc(g, 1),
    k = Math.cbrt(clamp((h.P / g.m) * (B.kg / (engById(B.e).kW * 1000 * B.ne)), 0.2, 2)),
    o = { heli: 1, t100: 0, to: 0, v0: B.vmax * k, topH: 0, T: h.tw * g.m * 9.81, tw: h.tw };
  o.top = (B.top / 3.6) * k;
  o.roc = Math.max(0, Math.min(14, ((h.P * 0.88 - h.Ph * 0.62) / (g.m * 9.81)) * 0.8));
  let v = 0;
  for (let t = 0; t < 60; t += 0.1) {
    v += 9.81 * 0.32 * Math.min(1, h.tw - 0.95) * 0.1 * (1 - (v / Math.max(30, o.v0)) ** 2);
    if (v >= 27.78) {
      o.t100 = t;
      break;
    }
  }
  // tavan: asılı kalabildiği en yüksek irtifa
  o.tav = 0;
  for (let y = 0; y < 7000; y += 250) if (this.hguc(g, Math.pow(1 - 2.2558e-5 * y, 4.256)).tw > 1.02) o.tav = y;
  o.tav = Math.min(o.tav, { r44: 4270, gokbey: 6100, atak: 4570 }[g.id]);
  o.fly = h.tw > 1.03;
  o.ok = o.fly;
  return o;
};
FP.heli = function (a, dt, I, wind, easy, gust) {
  const { P, S, F, U, R } = a,
    g = 9.81,
    T = GX.T,
    H = HELV[a.id],
    Z = a.rig,
    A = FA[a.id];
  this.axes(a);
  const t1 = this.t1 || (this.t1 = new T.Vector3()),
    acc = this.acc || (this.acc = new T.Vector3());
  if (!a.amo) a.amo = 0.055 + 0.017 * S.gh;
  a.sx += (I.x - a.sx) * damp(9, dt);
  a.sy += (I.y - a.sy) * damp(8, dt);
  a.flap = a.flapT = a.ab = a.rev = a.stall = 0;
  a.gear += clamp(a.gearT - a.gear, -dt * 0.22, dt * 0.22);
  // motor sabit devirde döner; güç hatveye göre artar
  a.eng += ((a.on ? 0.62 + a.thr * 0.38 : 0) - a.eng) * damp(a.on ? 0.55 : 0.9, dt);
  const alt = Math.max(0, a.p.y),
    sg = Math.pow(Math.max(0.05, 1 - 2.2558e-5 * alt), 4.256);
  // rotor devri: motor çevirir; motor durunca alttan gelen hava çevirir (otorotasyon)
  if (a.rr == null) a.rr = a.gnd ? (a.on ? 1 : 0) : 1;
  if (a.on) a.rr += (Math.min(1, a.eng / 0.6) - a.rr) * damp(0.8, dt);
  else a.rr = clamp(a.rr + (a.gnd ? -0.06 : 0.12 * clamp(-a.v.y / 9, 0, 1.25) - 0.11 * Math.pow(Math.max(0, a.hT || 1), 1.5)) * dt, 0, 1.05);
  t1.copy(a.v).sub(wind);
  if (gust) t1.addScaledVector(U, gust.y * 0.4).addScaledVector(R, gust.z * 0.6);
  const V = (a.V = Math.max(0.01, t1.length())),
    vx = t1.dot(F),
    vy = t1.dot(U),
    vz = t1.dot(R),
    ch = Math.cos(a.hdg),
    sh = Math.sin(a.hdg);
  a.spd = a.v.length();
  a.M = V / (340.3 - 0.0041 * alt);
  a.al = 0;
  a.be = V > 5 ? Math.asin(clamp(vz / V, -1, 1)) : 0;
  a.gam = Math.asin(clamp(a.v.y / Math.max(3, a.spd), -1, 1));
  // yere göre ileri ve yana hız (burnun baktığı yöne göre)
  const vf = a.v.x * ch + a.v.z * sh,
    vl = -a.v.x * sh + a.v.z * ch,
    gy = FW.ground(a.p.x, a.p.z),
    pen = gy + S.gh - a.p.y,
    was = a.gnd;
  a.agl = a.p.y - gy - S.gh;
  if (!a.hp || Z.m !== a.hm) {
    a.hm = Z.m;
    a.hp = this.hguc(Z, 1).tw;
  }
  // güç payı: yükseldikçe azalır; yere yakınken ve ileri uçarken pala daha az güç ister
  const ge = 1 + 0.14 * Math.exp((-Math.max(0, a.agl) * 1.6) / S.rotor[3]),
    tl = 1 + 0.16 * sstep(6, 24, Math.abs(vx)),
    Tm = g * a.hp * Math.pow(sg, 0.8) * ge * tl * (a.on ? a.rr ** 2 : Math.min(1.6, a.rr ** 2 * 1.5)),
    vM = Math.min(Z.pf.v0, P.vmax),
    hv = I.hv;
  // ---- istenen duruş ve kaldırma
  let pT, bT, yr, Tn, vs;
  const thr = a.on ? a.thr : a.thr * 0.9;
  if (easy) {
    const x = Math.abs(I.x) > 0.04 ? I.x : 0;
    if (hv) {
      a.vH = hv.vf;
      vs = hv.vs;
    } else {
      const o = thr - 0.5;
      vs = Math.abs(o) < 0.05 ? 0 : o > 0 ? ((o - 0.05) / 0.45) * H.vsU : ((o + 0.05) / 0.45) * -H.vsD;
      if (vs < 0) vs = Math.max(vs, -Math.max(1.1, 0.8 + a.agl * 0.32)); // yere yaklaşınca kendiliğinden yumuşar
      if (Math.abs(a.sy) > 0.06) {
        // lövye ileri: hedef hız artar, geri: azalır; bırakınca o hız korunur
        const e = -a.sy;
        a.vH = clamp((a.vH == null ? vf : a.vH) + e * (vM * 0.2) * dt, -9, vM);
        a.vH = clamp(a.vH, vf - 9, vf + 9);
        // geri çekince önce tam durur; geri gitmek için lövyeyi bırakıp yeniden çek
        if (e < 0 && vf > 0.6) a.hs0 = 1;
        if (a.hs0 && e < 0) a.vH = Math.max(0, a.vH);
      } else if (a.vH == null) a.vH = vf;
      else {
        a.hs0 = 0;
        if (Math.abs(a.vH) < 2.2) a.vH = 0;
      }
      if (I.brake) a.vH = Math.abs(vf) < 1.5 ? 0 : Math.max(0, vf - 7);
    }
    if (!a.on && !a.gnd) {
      // motorsuz: hızla alçalıp yere yakın palanın kalan gücüyle yumuşat
      vs = a.agl > 22 ? Math.min(vs, -9.5) : -Math.max(1.2, a.agl * 0.4);
      a.vH = a.agl > 40 ? clamp(a.vH, 18, 30) : clamp(a.vH, 0, a.agl * 0.5);
    }
    const e = a.vH - vf,
      cr = -0.12 * (vf / P.vmax) * Math.abs(vf / P.vmax); // seyirde burun hafif aşağıda
    pT = clamp(cr - clamp(e * 0.055, -H.pt, H.pt), -0.42, 0.36);
    if (a.gnd) pT = clamp(pT, -0.05, 0.05);
    const cx = hv ? clamp(hv.yr, -1, 1) : x,
      w = cx * lerp(H.yaw, (g * Math.tan(P.bank * RAD)) / Math.max(18, Math.abs(vf)), sstep(4, 20, Math.abs(vf))) + (I.rud || 0) * H.yaw * (1 - 0.7 * sstep(8, 25, V));
    yr = w;
    bT = a.gnd ? 0 : clamp(Math.atan((Math.max(0, vf) * w) / g), -P.bank * RAD, P.bank * RAD) - clamp(vl * 0.05, -0.2, 0.2);
    Tn = (g + clamp((vs - a.v.y) * 1.9, -8, 9)) / clamp(U.y, 0.55, 1);
    if (a.gnd && vs <= 0.05) Tn = g * 0.55 * a.rr;
    Tn = clamp(Tn, 0.15 * g, Tm);
    a.vsT = vs;
  } else {
    // gerçekçi: hatve doğrudan kaldırma, lövye doğrudan duruş; hız ve yükseklik pilotun işi
    a.vH = null;
    const e = clamp(vy / 14, -0.6, 0.6);
    Tn = clamp(Tm * Math.pow(thr, 0.75) * (1 - e * 0.55), 0, Tm * 1.05);
    // girdap halkası: kendi rüzgârının içine düşen pala kaldırmaz
    const vr = sstep(4.5, 9, -a.v.y) * sstep(11, 5, Math.hypot(vf, vl)) * (a.agl > 6 ? 1 : 0);
    a.vr = lerp(a.vr || 0, vr, damp(1.5, dt));
    Tn *= 1 - 0.45 * a.vr;
    a.stall = a.vr * 0.8;
    a.hb = clamp((a.hb || 0) + a.sx * P.roll * 0.8 * dt, -1, 1);
    a.hq = clamp((a.hq == null ? a.pitch : a.hq) + a.sy * 0.9 * dt, -0.6, 0.6);
    if (a.gnd) a.hb = a.hq = 0;
    pT = a.hq;
    bT = a.hb;
    yr = (I.rud || 0) * H.yaw + (g * Math.tan(clamp(a.bank, -1, 1)) * sstep(6, 22, vf)) / Math.max(18, V) + a.be * -1.2 * sstep(8, 25, V);
    yr -= (thr - 0.55) * 0.16 * (1 - sstep(5, 25, V)); // hatve artınca burun döner, pedalla tutulur
  }
  a.hT = Tn / g;
  // hız sınırı: geri giden pala havayı tutamaz
  const ov = sstep(P.vmax * 1.03, P.vmax * 1.2, V);
  if (ov) {
    a.stall = Math.max(a.stall, ov);
    bT -= ov * 0.25;
    pT += ov * 0.3;
  }
  // ---- kuvvetler
  const kd = (g * 0.12) / (P.vmax * P.vmax),
    cg = (a.gearT && !P.fix ? 1.12 : 1) * sg;
  acc.copy(U).multiplyScalar(Tn);
  acc.addScaledVector(F, -kd * cg * vx * Math.abs(vx) - 0.02 * vx);
  acc.addScaledVector(R, -kd * 5 * cg * vz * Math.abs(vz) - 0.12 * vz * (0.4 + V / 40));
  acc.addScaledVector(U, -0.035 * sg * vy * Math.abs(vy) * 0.6);
  acc.y -= g;
  if (a.jt) acc.addScaledVector(F, a.jt * 0.4);
  a.lf = Tn / g;
  // ---- duruş: gövde palanın altında sarkaç gibi, ikinci mertebeden yumuşak
  const sn = gust && !a.gnd ? 1 : 0,
    pd = clamp((pT - a.pitch) * 2.4, -0.9, 0.9),
    bd = clamp(wrap(bT - a.bank) * 2.6, -P.roll, P.roll),
    wx = bd - yr * F.y + (sn ? gust.x * 0.02 : 0),
    wy = yr * U.y - pd * Math.sin(a.bank),
    wz = pd * Math.cos(a.bank) - yr * R.y + (sn ? gust.y * 0.006 : 0),
    k = damp(H.k * Math.max(0.15, a.rr), dt);
  a.da = clamp(a.sx, -1, 1);
  a.de = clamp(a.sy, -1, 1);
  a.dr = clamp(yr / H.yaw, -1, 1);
  if (!a.gnd || a.rr > 0.5) {
    a.w.x += (wx - a.w.x) * k;
    a.w.y += ((a.gnd ? yr * 0.7 * (H.wh ? clamp(a.spd / 3, 0, 1) : 0) : wy) - a.w.y) * k;
    a.w.z += (wz - a.w.z) * k;
  }
  // ---- yer
  a.gnd = false;
  if (pen > -0.03) {
    const vsd = -a.v.y,
      hs = Math.hypot(a.v.x, a.v.z),
      e = 2.2,
      nx = (FW.ground(a.p.x - e, a.p.z) - FW.ground(a.p.x + e, a.p.z)) / (2 * e),
      nz_ = (FW.ground(a.p.x, a.p.z - e) - FW.ground(a.p.x, a.p.z + e)) / (2 * e),
      sl = Math.hypot(nx, nz_);
    if (FW.h(a.p.x, a.p.z) < 0.5 && gy < 0.8) this.crash(a, 'Denize indin');
    else if (sl > 0.42) this.crash(a, 'Yamaca çarptın');
    else if (a.air > 0.4 && (vsd > (a.zk === 0 ? 9 : 5.6) || Math.abs(a.bank) > 0.5 || Math.abs(a.pitch) > 0.55 || hs > (H.wh ? 32 : 16))) this.crash(a, vsd > 5.6 ? 'Çok sert indin' : hs > 16 ? 'Çok hızlı indin' : 'Yatık indin, pala yere değdi');
    if (Tn * U.y <= g * 1.004 || pen > 0) {
      a.gnd = true;
      if (a.air > 1.5) {
        a.td = { vs: Math.max(0, vsd), x: a.p.x, z: a.p.z, bank: a.bank, spd: hs, hs };
        a.ev.push(['td', Math.max(0, vsd)]);
      } else if (a.air > 0.25) a.ev.push(['bump', vsd]);
      a.air = 0;
      a.wow += dt;
      a.hb = 0;
      if (pen > 0) a.p.y += pen * Math.min(1, dt * 14);
      if (a.v.y < 0) a.v.y *= 1 - Math.min(1, dt * 26);
      if (acc.y < 0) acc.y = 0;
      // gövde yerin eğimine oturur
      const pn = -(nx * ch + nz_ * sh),
        bn = -(-nx * sh + nz_ * ch);
      a.w.z += (clamp((Math.atan(pn) - a.pitch) * 4, -1, 1) - a.w.z) * damp(10, dt);
      a.w.x += (clamp((-Math.atan(bn) - a.bank) * 4, -1, 1) - a.w.x) * damp(10, dt);
      // kızak sürter, teker yuvarlanır
      const N = clamp(1 - (Tn * U.y) / g, 0.05, 1),
        mu = (H.wh ? (a.park || I.brake ? 0.6 : 0.06) : 0.55) * g * N * dt,
        ml = 0.8 * g * N * dt,
        f1 = Math.max(0, 1 - mu / Math.max(0.01, Math.abs(vf))),
        f2 = Math.max(0, 1 - ml / Math.max(0.01, Math.abs(vl)));
      a.v.x = vf * f1 * ch - vl * f2 * sh;
      a.v.z = vf * f1 * sh + vl * f2 * ch;
      if (a.spd < 0.4 && thr < 0.45) {
        acc.x = acc.z = 0;
        a.w.y *= 0.8;
      }
      if (easy && was && vs <= 0.05) a.vH = 0;
    }
  }
  if (!a.gnd) {
    a.air += dt;
    a.wow = 0;
    // pala yamaca ya da ağaca değmesin: uçtaki arazi yüksekliği
    if (a.agl < 25 && a.spd > 3) {
      const r = S.rotor[3],
        q = FW.ground(a.p.x + (a.v.x / a.spd) * r, a.p.z + (a.v.z / a.spd) * r);
      if (q > a.p.y + S.rotor[2] - 0.3) this.crash(a, 'Pala yamaca çarptı');
    }
  }
  a.st = clamp(I.x, -1, 1) * 0.4;
  a.w.set(clamp(a.w.x, -4, 4), clamp(a.w.y, -3, 3), clamp(a.w.z, -3, 3));
  const gU = acc.dot(U) + g * U.y;
  a.g = lerp(a.g, gU / g, damp(8, dt));
  if (!a.gnd && a.air > 1) {
    a.gp = Math.max(a.gp, a.g);
    a.gn = Math.min(a.gn, a.g);
  }
  a.v.addScaledVector(acc, dt);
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
  }
  if (!a.crash && CRP.ucak(a)) {
    const n = CRP.n,
      vn = a.v.dot(n);
    if (a.gnd && a.spd < 6) {
      if (vn < 0) a.v.addScaledVector(n, -vn * 1.4).multiplyScalar(0.6);
      a.p.x += n.x * 0.06;
      a.p.z += n.z * 0.06;
    } else {
      a.bn = { p: CRP.h.clone(), n: n.clone() };
      this.crash(a, TN.yakin(CRP.h.x, CRP.h.z, 60) || TN.k ? 'Tünele çarptın' : CRP.h.y > 0 && FW.h(CRP.h.x, CRP.h.z) < 0.5 ? 'Köprüye çarptın' : 'Binaya çarptın');
    }
  }
  a.comp = Math.max(0, a.comp - Math.max(0, Math.abs(a.g - 1) - 0.2) * dt * 5 - Math.max(0, Math.abs(a.bank) - 0.6) * dt * 7);
  void A;
};
// helikopter pisti: meydanın içinde H işaretli yuvarlak
const HPAD = { x: 300, z: -78, r: 13 };
FP.hpad = (A) => ({ x: A.x + HPAD.x, z: A.z + HPAD.z });
// ---------- otopilot: dik kalk, araziyi aşarak git, yavaşla, H işaretine dikey in
FP.hauto = function (a, o, dt) {
  const B = o.to,
    H = this.hpad(B),
    I = { x: 0, y: 0, rud: 0, brake: 0, as: 1 },
    dx = H.x - a.p.x,
    dz = H.z - a.p.z,
    D = Math.hypot(dx, dz),
    py = FW.ground(H.x, H.z) + a.S.gh,
    vM = Math.min(a.rig.pf.v0, a.P.vmax) * 0.86,
    hv = (I.hv = { vf: 0, vs: 0, yr: 0 });
  if (!o.st) o.st = a.gnd ? 'kalk' : 'seyir';
  a.gearT = a.P.fix || o.st === 'pal' || a.agl < 60 || D < 700 ? 1 : 0;
  a.thr = 0.5;
  a.park = false;
  const hd = Math.atan2(dz, dx),
    e = wrap(hd - a.hdg),
    don = (k) => (hv.yr = clamp(e * k, -1, 1));
  if (o.st === 'kalk') {
    hv.vs = 5;
    if (a.agl > 45) {
      don(1.6);
      if (Math.abs(e) < 0.5) o.st = 'seyir';
    }
    return I;
  }
  if (o.st === 'seyir') {
    // önündeki en yüksek yer: iki yandan da bakılır
    o.sT = (o.sT || 0) - dt;
    if (o.sT <= 0) {
      o.sT = 0.4;
      let m = -9,
        yk = 0;
      const V = Math.max(20, a.spd);
      for (let t = 0; t < 40; t += t < 10 ? 1 : 2.5) {
        const d = Math.min(D, V * t);
        for (const s of [0, -1, 1]) {
          const x = a.p.x + Math.cos(hd + s * 0.12) * d,
            z = a.p.z + Math.sin(hd + s * 0.12) * d;
          let y = FW.ground(x, z) + 70 + (CRP.L && CRP.L.length ? 40 : 0);
          for (const q of FW.ob || []) if (Math.abs(x - q[0]) < q[2] + 20 && Math.abs(z - q[1]) < q[2] + 20) y = Math.max(y, q[3] + 40);
          if (D < 1200 && d > D - 250) y = Math.min(y, py + 60);
          yk = Math.max(yk, y);
          m = Math.max(m, (y - a.p.y) / Math.max(4, d / V));
        }
      }
      o.m = m;
      o.yk = yk;
    }
    const uz = D > 2500 ? Math.max(o.yk, py + Math.min(400, D * 0.09)) : Math.max(o.yk, py + 50 + D * 0.05);
    hv.vs = clamp((uz - a.p.y) * 0.25, -5.5, HELV[a.id].vsU);
    hv.vf = Math.min(vM, 12 + D * 0.055);
    if (o.m > 5) hv.vf = Math.min(hv.vf, vM * clamp(5 / o.m, 0.12, 1)); // dik yamaç: yavaşla, yüksel
    if (Math.abs(e) > 0.6) hv.vf = Math.min(hv.vf, 22);
    don(1.8);
    if (D < 160) o.st = 'son';
    if (!o.full && D < 420 && a.agl < 90) o.done = 1;
    return I;
  }
  if (o.st === 'son') {
    // yaklaşma: ileri hız uzaklıkla azalır, alçalma sürer
    hv.vf = clamp(D * 0.13, 0, 16) * Math.max(0, Math.cos(e));
    if (D > 7) don(1.6);
    hv.vs = clamp((py + 7 + D * 0.12 - a.p.y) * 0.4, -3.2, 3);
    if (D < 5) o.st = 'pal';
    if (D > 400) o.st = 'seyir';
    return I;
  }
  hv.vf = clamp((dx * Math.cos(a.hdg) + dz * Math.sin(a.hdg)) * 0.35, -1.5, 1.5);
  hv.vs = a.agl > 5 ? -1.7 : -0.7;
  if (a.gnd) {
    a.thr = 0;
    hv.vs = -1;
    if (a.wow > 0.6) o.done = 1;
  }
  return I;
};
// ---------- ses: palaların havayı dövmesi, türbin ıslığı, kuyruk rotoru vızıltısı
FS.pervane = function (a, N, S, on, e, run, pist) {
  if (!N.hm) {
    N.hm = AU.ctx.createGain();
    N.hm.gain.value = 0;
    N.a.o.connect(N.hm);
    N.hm.connect(N.lo.g.gain);
  }
  const Sp = a.S,
    rr = a.rr || 0,
    f = Math.max(3, ((HELV[a.id].tip / Sp.rotor[3] / TAU) * Sp.rotor[4] || 10) * rr),
    yk = clamp((a.hT || 0.6) * (0.75 + Math.min(0.6, Math.abs(a.g - 1))) + a.V / 260, 0.4, 1.5),
    b = Sp.rotor[4] < 3 ? 1.35 : 1;
  S(N.a.o.frequency, f);
  S(N.a.g.gain, rr * 0.13 * yk * b);
  S(N.hm.gain, rr * 0.34 * yk * b);
  S(N.b.o.frequency, f * 2);
  S(N.b.g.gain, rr * 0.1 * yk);
  S(N.c.o.frequency, f * 5.3);
  S(N.c.g.gain, rr * 0.028);
  S(N.lo.g.gain, rr * 0.26 * yk);
  S(N.lo.b.frequency, 150 + yk * 130);
  S(N.mid.g.gain, rr * (0.05 + 0.05 * yk) * (pist ? 0.6 : 1));
  S(N.mid.b.frequency, 620);
  S(N.hi.g.gain, pist ? 0 : run * 0.02);
  S(N.w1.o.frequency, 2100 + e * 1500);
  S(N.w1.g.gain, pist ? 0 : run * 0.018);
  S(N.w2.o.frequency, 5200 + e * 2500);
  S(N.w2.g.gain, pist ? 0 : run * 0.006);
};
// ---------- görüntü: palalar gerçek devirde döner, hızlanınca üstüne bulanık bir disk gelir
FM.hrotor = function (O, add) {
  const T = GX.T,
    S = O.S,
    disk = (nb) =>
      GX.tex(256, 256, (x) => {
        // her pala arkasında silikleşen bir iz bırakır
        x.translate(128, 128);
        for (let k = 0; k < 72; k++) {
          const u = 1 - ((k / 72) * nb) % 1;
          x.fillStyle = `rgba(22,24,28,${0.05 + 0.16 * u * u})`;
          x.beginPath();
          x.moveTo(0, 0);
          x.arc(0, 0, 126, (k / 72) * TAU, ((k + 1.1) / 72) * TAU);
          x.fill();
        }
      }),
    dm = (nb) => new T.MeshBasicMaterial({ map: disk(nb), transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }),
    [x, y, z, r, nb] = S.rotor,
    [tx, ty, tz, tr, tn] = S.tail,
    G = new T.Group(),
    K = new T.Group();
  G.position.copy(BV([x, y, z]));
  K.position.copy(BV([tx, ty, tz]));
  O.g.add(G, K);
  const m = add('rt_' + O.id, null, G),
    k = add('rk_' + O.id, null, K),
    d1 = new T.Mesh(new T.CircleGeometry(r, 48).rotateX(-Math.PI / 2), dm(nb)),
    d2 = new T.Mesh(new T.CircleGeometry(tr, 32), dm(tn));
  d1.position.y = 0.1;
  G.add(d1);
  K.add(d2);
  O.tint['d1'] = d1.material;
  O.tint['d2'] = d2.material;
  O.hr = { G, K, m, k, d1, d2, a: 0, b: 0 };
};
FM.hdon = function (O, a, dt) {
  const h = O.hr,
    r = a.rr == null ? 0 : a.rr,
    w = (HELV[O.id].tip / O.S.rotor[3]) * r;
  // çok hızlı dönüş ekranda ters dönüyor gibi görünmesin
  h.a += Math.min(w, 30) * dt;
  h.b += Math.min(w * 5, 41) * dt;
  h.m.rotation.y = h.a;
  h.k.rotation.z = h.b;
  const u = sstep(0.3, 0.9, r);
  h.d1.visible = h.d2.visible = u > 0.02;
  h.d1.material.opacity = u * 0.55;
  h.d2.material.opacity = u * 0.9;
  h.d1.rotation.y = h.a;
  h.d2.rotation.z = h.b;
  // disk komutla eğilir, yük binince palalar yukarı kalkar
  h.G.rotation.z = lerp(h.G.rotation.z, clamp(a.sy || 0, -1, 1) * 0.07 * r, damp(6, dt));
  h.G.rotation.x = lerp(h.G.rotation.x, clamp(a.sx || 0, -1, 1) * 0.07 * r, damp(6, dt));
};
// yerde toz, suda serpinti: palanın rüzgârı
FM.htoz = function (dt) {
  const a = this.a;
  if (a.agl > 14 || !a.rr || a.rr < 0.7 || (a.hT || 0) < 0.5) return;
  const R = a.S.rotor[3],
    k = (1 - a.agl / 14) * (a.gnd ? 0.35 : 1);
  if (Math.random() > dt * 34 * k * PX.k) return;
  const q = Math.random() * TAU,
    d = R * rnd(0.7, 1.25),
    x = a.p.x + Math.cos(q) * d,
    z = a.p.z + Math.sin(q) * d,
    su = FW.h(x, z) < 0.3,
    ka = !su && FW.kapla(x, z) != null,
    y = su ? 0.3 : FW.ground(x, z) + 0.2,
    v = rnd(5, 9);
  if (su) PX.e(x, y, z, Math.cos(q) * v, rnd(0.6, 1.8), Math.sin(q) * v, 0.5, 2.6, rnd(0.6, 1.2), 0.85, 0.92, 0.96, 0.32, 0, 1.6, 0.6);
  else PX.e(x, y, z, Math.cos(q) * v, rnd(0.2, 1), Math.sin(q) * v, 0.4, ka ? 2.2 : 3.4, rnd(0.8, 1.7), 0.62, 0.57, 0.48, ka ? 0.07 : 0.22, 0, 1.5, 0.6);
};
// iniş puanı: yumuşaklık, savrulma, düzlük ve H işaretine yakınlık
FM.hskor = function () {
  const t = this.tdA,
    A = APT.find((A) => t.x > A.x - 500 && t.x < A.x + A.L + 500 && Math.abs(t.z - A.z) < 700);
  if (!A) return { s: 10, A: null, vs: t.vs, cl: 0, rx: 0 };
  const H = FP.hpad(A),
    d = Math.hypot(t.x - H.x, t.z - H.z),
    vs = clamp(1 - (t.vs - 0.5) / 3.2, 0, 1),
    hs = clamp(1 - ((t.hs || 0) - 0.5) / 7, 0, 1),
    bk = clamp(1 - Math.abs(t.bank) / 0.2, 0, 1),
    yk = clamp(1 - (d - 4) / 60, 0, 1);
  return { s: Math.round(vs * 45 + hs * 20 + bk * 10 + yk * 25), A, vs: t.vs, cl: d, rx: 420, h: 1 };
};
// H işareti: iki meydana da konur
FM.hpist = function () {
  const T = GX.T;
  if (!this.hpT)
    this.hpT = GX.tex(512, 512, (x) => {
      x.fillStyle = '#6d7072';
      x.beginPath();
      x.arc(256, 256, 254, 0, TAU);
      x.fill();
      for (let i = 0; i < 900; i++) {
        x.fillStyle = `rgba(${i % 2 ? '30,32,34' : '190,192,194'},.06)`;
        x.fillRect(Math.random() * 512, Math.random() * 512, rnd(2, 26), rnd(2, 20));
      }
      x.lineWidth = 16;
      x.strokeStyle = '#eceeed';
      x.beginPath();
      x.arc(256, 256, 226, 0, TAU);
      x.stroke();
      x.strokeStyle = '#e0a21a';
      x.lineWidth = 12;
      x.beginPath();
      x.arc(256, 256, 150, 0, TAU);
      x.stroke();
      x.fillStyle = '#eceeed';
      x.fillRect(182, 160, 36, 192);
      x.fillRect(294, 160, 36, 192);
      x.fillRect(210, 238, 92, 36);
    });
  if (this.hpG) FW.g.remove(this.hpG);
  const g = (this.hpG = new T.Group()),
    m = (this.hpM = this.hpM || new T.MeshStandardMaterial({ map: this.hpT, roughness: 0.95, transparent: true, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60 }));
  for (const A of APT) {
    const H = FP.hpad(A),
      G = new T.CircleGeometry(HPAD.r, 40, 0, TAU).rotateX(-Math.PI / 2),
      p = new T.Mesh(G, m);
    p.position.set(H.x, FW.ground(H.x, H.z) + 0.05, H.z);
    p.rotation.y = -Math.PI / 2;
    p.receiveShadow = true;
    p.renderOrder = 3;
    g.add(p);
  }
  FW.g.add(g);
};
HK.on('dunya', () => FM.hpist());
HK.on('step', (dt) => {
  if (FM.a && FM.a.P.heli) FM.htoz(dt);
});
