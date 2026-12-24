// =====================================================================
//  MOTOR ATÖLYESİ: uçağın istenen yerine istenen kadar motor. Dokunulan noktaya askısıyla takılır.
//  Kayıt: fit.ek = [[motor, x, y, z, bağ x, bağ y, bağ z], …]  (x ileri, y sola, z yukarı; metre)
// =====================================================================
const EK = { eng: null, sec: -1, cift: true, ger: [], pd: null };

// ---------- görüntü: aynı motorlar tek seferde çizilir
// motorun tek başına modeli: sabit parçalar, dönen parçalar, pervane diski, egzoz
EK.parca = function (E, R, tint, n, lite) {
  const T = GX.T,
    o = { id: 'tek', S: { gh: 0 }, g: new T.Group(), tint, pr: [], disc: [], jets: [] };
  mk.az = clamp(Math.sqrt((lite ? 8 : 26) / Math.max(1, n)), 0.35, 1);
  MO.mount(o, { E, R }, lite);
  mk.az = 1;
  o.g.updateMatrixWorld(true);
  const P = [],
    don = new Map();
  o.fan2.forEach((q) => don.set(q, -0.72));
  o.pr.forEach((q) => don.set(q, q.userData.cr ? -1 : 1));
  o.g.traverse((m) => {
    if (!m.isMesh) return;
    let q = m;
    while (q && !don.has(q)) q = q.parent;
    P.push({ g: m.geometry, mt: m.material, k: q ? don.get(q) : 0, d: o.disc.includes(m), M: m.matrixWorld.clone(), sh: m.castShadow });
  });
  const L = this.boy(E);
  return { P, E, L, R: FP.kap(E), jet: o.jet[0], exh: o.exh[0] };
};
EK.boy = (E) => (E.k === 'j' ? MO.nac(E).L : Math.max(E.l * 1.25, FP.kap(E) * 2.6));
// askı: 1 metre boyunda, y ekseninde uzanan damla kesitli direk. Boyu ve yönü her motorda ayrı.
EK.askiG = function () {
  const P = [],
    N = [],
    I = [],
    n = 8;
  for (const e of [0, 1])
    for (let i = 0; i < n * 2; i++) {
      const t = i < n ? i / (n - 1) : 1 - (i - n) / (n - 1),
        s = i < n ? 1 : -1;
      P.push(0.5 - t - (e ? 0 : 0.12), e, s * (Math.sin(Math.PI * Math.pow(t, 0.7)) * 0.5 + 0.02));
      N.push(0, 0, s);
    }
  for (let i = 0; i < n * 2 - 1; i++) I.push(i, i + 1, i + n * 2, i + 1, i + 1 + n * 2, i + n * 2);
  return mk.geo(P, N, I);
};
EK.sil = function (O) {
  if (!O.ek) return;
  O.g.remove(O.ek.g);
  O.ek.g.traverse((m) => {
    if (!m.isMesh) return;
    m.geometry.dispose();
    if (m.dispose) m.dispose();
  });
  O.exh = (O.exh || []).filter((e) => !e.ek);
  O.ek = null;
};
EK.kur = function (O, lite) {
  this.sil(O);
  const T = GX.T,
    L = (O.fi && O.fi.ek) || [];
  if (!L.length) return;
  const G = new Map(),
    g = new T.Group(),
    X = (O.ek = { g, D: [], A: [], disc: [] }),
    M = new T.Matrix4();
  g.name = 'ek';
  O.g.add(g);
  const inst = (geo, mt, n, sh) => {
    const m = new T.InstancedMesh(geo, mt, n);
    m.name = 'ek';
    m.frustumCulled = false;
    m.castShadow = !!sh && GX.q !== 'low';
    m.receiveShadow = GX.q !== 'low';
    g.add(m);
    return m;
  };
  for (const e of L) G.has(e[0]) ? G.get(e[0]).push(e) : G.set(e[0], [e]);
  for (const [id, P] of G) {
    const E = engById(id),
      q = this.parca(E, E.k === 'j' ? 0 : Math.min(E.D / 2, RMAX[O.id]), O.tint, L.length, lite);
    for (const p of q.P) {
      const m = inst(p.g, p.mt, P.length, p.sh && !p.d);
      P.forEach((e, i) => m.setMatrixAt(i, M.makeTranslation(e[1] + q.L / 2, e[3], -e[2]).multiply(p.M)));
      if (p.d) {
        m.visible = false;
        X.disc.push(m);
      }
      if (p.k && !lite) X.D.push({ m, k: p.k, M: p.M, B: P.map((e) => [e[1] + q.L / 2, e[3], -e[2]]) });
      if (p.k) m.userData.pal = q.E.k !== 'j' && !(Array.isArray(p.mt) ? 0 : p.mt === O.tint.stripe);
    }
    // askılar
    const a = inst(this.askiG(), O.tint.pod, P.length, true),
      Y = new T.Vector3(),
      Z = new T.Vector3(),
      F = new T.Vector3();
    P.forEach((e, i) => {
      Y.set(e[1] - e[4], e[3] - e[6], -(e[2] - e[5]));
      const h = Math.max(0.02, Y.length() - q.R * 0.7);
      Y.normalize();
      F.set(1, 0, 0).addScaledVector(Y, -Y.x).normalize();
      Z.crossVectors(F, Y);
      const c = clamp(q.L * 0.55, 0.3, 4);
      M.makeBasis(F.clone().multiplyScalar(c), Y.clone().multiplyScalar(h), Z.clone().multiplyScalar(clamp(q.R * 0.3, 0.05, 0.4))).setPosition(e[4], e[6], -e[5]);
      a.setMatrixAt(i, M);
    });
    for (const e of P.slice(0, 40)) {
      const x = e[1] + q.L / 2;
      if (q.exh && O.exh) O.exh.push(Object.assign([x + q.exh[0], e[2] + q.exh[1], e[3] + q.exh[2]], { ek: 1 }));
      if (E.ab && q.jet && !lite) X.A.push([x + q.jet[0], e[3], -e[2], q.jet[3]]);
    }
  }
  if (X.A.length) {
    // art yakıcı alevleri
    const mt =
      this.alM && this.alR === GX.renderer
        ? this.alM
        : (this.alM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false }));
    this.alR = GX.renderer;
    X.al = [
      [0.95, 0.35, 15, '#ff8a3c', '#7a3cff', 0],
      [0.62, 0.2, 10, '#bcd4ff', '#ff7a2c', 1],
    ].map(([r0, r1, len, c0, c1, k]) => {
      const G2 = new T.CylinderGeometry(r1, r0, len, 14, k ? 30 : 10, true).rotateZ(Math.PI / 2).translate(-len / 2, 0, 0),
        p = G2.attributes.position,
        C = new Float32Array(p.count * 3),
        a = new T.Color(c0),
        b = new T.Color(c1),
        q = new T.Color();
      for (let i = 0; i < p.count; i++) {
        const t = clamp(-p.getX(i) / len, 0, 1),
          s = k ? 0.6 + 0.4 * Math.abs(Math.cos(t * 15)) : 1;
        q.copy(a)
          .lerp(b, t)
          .multiplyScalar(Math.pow(1 - t, k ? 0.8 : 1.3) * (k ? 0.55 + 0.45 * Math.cos(t * 30) : 1));
        p.setY(i, p.getY(i) * s);
        p.setZ(i, p.getZ(i) * s);
        q.toArray(C, i * 3);
      }
      G2.setAttribute('color', new T.BufferAttribute(C, 3));
      const m = inst(G2, mt, X.A.length, false);
      m.receiveShadow = false;
      m.visible = false;
      return m;
    });
  }
};
// her karede: palalar ve fanlar döner, alev titrer
EK.tik = function (O, a) {
  const X = O.ek,
    T = GX.T,
    M = this.m1 || (this.m1 = new T.Matrix4()),
    N = this.m2 || (this.m2 = new T.Matrix4()),
    sp = a.eng > 0.1;
  for (const m of X.disc) m.visible = sp;
  for (const d of X.D) {
    if (d.m.userData.pal && (d.m.visible = !sp) === false) continue;
    if (a.eng < 0.001 && X.th === O.prp && d.ok) continue;
    d.ok = 1;
    N.makeRotationX(d.k * O.prp).multiply(d.M);
    d.B.forEach((b, i) => {
      M.makeTranslation(b[0], b[1], b[2]).multiply(N);
      d.m.setMatrixAt(i, M);
    });
    d.m.instanceMatrix.needsUpdate = true;
  }
  X.th = O.prp;
  if (X.al)
    for (const m of X.al) {
      m.visible = a.ab > 0.05 && !(a.rig.gr.concat(a.rig).every((s) => s.bos));
      if (!m.visible) continue;
      X.A.forEach((j, i) => {
        const w = j[3] * (0.75 + a.ab * 0.3);
        M.makeScale(j[3] * a.ab * rnd(0.88, 1.08), w, w).setPosition(j[0], j[1], j[2]);
        m.setMatrixAt(i, M);
      });
      m.instanceMatrix.needsUpdate = true;
    }
};

// ---------- yer bulma
// ışının uçak gövdesine değdiği yer (uçağın kendi eksenlerinde)
EK.vur = function (o, d) {
  const O = FM.ob,
    T = GX.T,
    rc = this.rc || (this.rc = new T.Raycaster());
  rc.set(o, d);
  rc.layers.set(0);
  const H = [];
  for (const c of O.g.children) if (c !== O.inn && c !== (O.ek && O.ek.g) && c !== O.tub && c !== this.hl && !c.isSprite && c.visible) H.push(c);
  for (const h of rc.intersectObjects(H, true)) {
    const m = h.object;
    if (!h.face || (m.material && m.material.transparent && m.material.opacity < 0.2)) continue;
    let q = m,
      gz = false;
    for (; q && q !== O.g; q = q.parent) if (!q.visible) gz = true;
    if (gz) continue;
    const n = h.face.normal.clone().transformDirection(m.matrixWorld);
    if (n.dot(d) > 0) n.negate();
    const I = (this.iq || (this.iq = new T.Quaternion())).copy(O.g.quaternion).invert();
    return { t: h.distance, p: O.g.worldToLocal(h.point.clone()), n: n.applyQuaternion(I) };
  }
  return null;
};
EK.isin = function (x, y) {
  const T = GX.T,
    rc = this.rs || (this.rs = new T.Raycaster());
  rc.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), GX.cam);
  return rc.ray;
};
// dokunulan ek motor
EK.bul = function (ray) {
  const O = FM.ob,
    T = GX.T,
    c = new T.Vector3(),
    L = O.fi.ek || [];
  let b = -1,
    bt = 1e9;
  L.forEach((e, i) => {
    const E = engById(e[0]),
      r = Math.max(0.22, FP.kap(E) * 1.15),
      l = this.boy(E) / 2;
    for (const k of [-0.7, 0, 0.7]) {
      c.set(e[1] + l * k, e[3], -e[2]);
      O.g.localToWorld(c);
      const t = c.clone().sub(ray.origin).dot(ray.direction);
      if (t > 0 && t < bt && ray.distanceToPoint(c) < r) {
        bt = t;
        b = i;
      }
    }
  });
  return { i: b, t: bt };
};
// değme noktasından motorun duracağı yer: kaporta yüzeyden ayrık, pervane hiçbir yere sürtmez
EK.yer = function (E, h) {
  const O = FM.ob,
    T = GX.T,
    S = O.S,
    R = FP.kap(E),
    L = this.boy(E),
    pr = E.k === 'j' ? 0 : Math.min(E.D / 2, RMAX[O.id]),
    n = h.n.clone();
  n.x *= 0.25; // askı öne arkaya yatmasın
  if (n.length() < 0.2) n.set(0, 1, 0);
  n.normalize();
  const c = new T.Vector3(),
    v = new T.Vector3(),
    w = new T.Vector3(),
    zmin = -S.gh + Math.max(R, pr) + 0.16;
  let d = R + 0.05 + R * 0.12;
  const bos = () => {
    if (!pr) return true;
    // pala dairesi gövdeye ya da kanada giriyor mu
    for (const ox of [L / 2 + 0.05, L / 2 + 0.16])
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU;
        v.set(0, Math.cos(a), Math.sin(a));
        w.set(c.x + ox, c.y, c.z).addScaledVector(v, pr + 0.06);
        const H = this.vur(O.g.localToWorld(w.clone()), v.clone().negate().applyQuaternion(O.g.quaternion));
        if (H && H.t < pr + 0.06) return false;
      }
    return true;
  };
  for (let k = 0; k < 14; k++) {
    c.copy(h.p).addScaledVector(n, d);
    if (bos()) break;
    d += pr * 0.12;
  }
  if (c.y < zmin) {
    if (n.y < -0.35) return null; // altında yer yok
    c.y = zmin;
  }
  const y2 = (v) => Math.round(v * 1000) / 1000;
  return [E.id, y2(c.x), y2(-c.z), y2(c.y), y2(h.p.x), y2(-h.p.z), y2(h.p.y)];
};

// ---------- düzenleme
EK.L = () => fitOf(UI.pv).ek.map((e) => e.slice());
EK.es = function (L, i) {
  // karşı kanattaki eşi
  const e = L[i];
  return e ? L.findIndex((q, k) => k !== i && q[0] === e[0] && Math.abs(q[1] - e[1]) < 0.02 && Math.abs(q[2] + e[2]) < 0.02 && Math.abs(q[3] - e[3]) < 0.02) : -1;
};
EK.yaz = function (L, geri) {
  const id = UI.pv;
  if (geri !== false) {
    this.ger.push({ id, L: this.L(), ana: fitOf(id).ana });
    if (this.ger.length > 40) this.ger.shift();
  }
  setFit(id, 'ek', L);
  if (!L.length) setFit(id, 'ana', true);
  this.tazele();
};
// yalnız ek motorlar yeniden kurulur, uçak yerinde kalır
EK.tazele = function () {
  const O = FM.ob,
    id = UI.pv,
    f = fitOf(id);
  if (this.sec >= f.ek.length) this.sec = -1;
  if (O.id !== id || (O.fi.ana !== false) !== f.ana) UI.reshow();
  else {
    O.fi = f;
    O.rig = FP.rig(id, f);
    this.kur(O);
    FM.a.rig = O.rig;
  }
  UI.dirty = 1;
  this.isaret();
};
EK.ayna = (e) => [e[0], e[1], -e[2], e[3], e[4], -e[5], e[6]];
// uca yakın mı: ortadaki motorun eşi olmaz
EK.orta = (e) => Math.abs(e[2]) < FP.kap(engById(e[0])) * 1.05;
EK.koy = function (h) {
  const E = engById(this.eng),
    L = this.L();
  if (!hasEng(E.id)) {
    AU.deny();
    UI.toast('Önce ' + E.n + ' motorunu satın al. Bir kere alınca istediğin kadar takarsın.');
    return false;
  }
  const e = this.yer(E, h);
  if (!e) {
    AU.deny();
    UI.toast('Orada yere değer. Daha dışa ya da kanadın üstüne koy.');
    return false;
  }
  if (this.orta(e)) e[2] = Math.abs(e[2]) < 0.25 ? 0 : e[2];
  const ci = this.cift && !this.orta(e);
  if (L.length + (ci ? 2 : 1) > EKN) {
    AU.deny();
    UI.toast('Uçakta ' + EKN + ' ek motor var. Yer kalmadı!');
    return false;
  }
  L.push(e);
  this.sec = L.length - 1;
  if (ci) L.push(this.ayna(e));
  this.yaz(L);
  AU.metal(0.6);
  UI.han();
  return true;
};
// seçili motoru (çift takılıysa eşiyle) değiştir
EK.degis = function (f, geri) {
  const L = this.L(),
    i = this.sec;
  if (!L[i]) return;
  const j = this.cift ? this.es(L, i) : -1,
    e = f(L[i].slice());
  if (!e) return;
  if (this.orta(e) && Math.abs(e[2]) < 0.25) e[2] = 0; // gövdenin ortasına oturur
  L[i] = e;
  if (j >= 0) L[j] = this.ayna(e);
  this.yaz(L, geri);
};
EK.it = function (dx, dy, dz) {
  const O = FM.ob,
    S = O.S;
  this.degis((e) => {
    const E = engById(e[0]),
      s = Math.sign(e[2]) || 1,
      pr = E.k === 'j' ? 0 : Math.min(E.D / 2, RMAX[O.id]);
    e[1] = clamp(e[1] + dx, -S.len * 0.62, S.len * 0.62);
    e[4] = clamp(e[4] + dx, -S.len * 0.62, S.len * 0.62);
    e[2] = clamp(e[2] + dy * s, -S.span * 0.56, S.span * 0.56);
    e[5] = clamp(e[5] + dy * s, -S.span * 0.56, S.span * 0.56);
    if (Math.sign(e[2]) !== s && e[2]) e[2] = 0;
    e[3] = clamp(e[3] + dz, -S.gh + Math.max(FP.kap(E), pr) + 0.16, 12);
    return e.map((v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
  });
  UI.han();
};
EK.cikar = function () {
  const L = this.L(),
    i = this.sec;
  if (!L[i]) return;
  const j = this.cift ? this.es(L, i) : -1;
  this.sec = -1;
  this.yaz(L.filter((_, k) => k !== i && k !== j));
  AU.metal(0.4);
  UI.han();
};
EK.geriAl = function () {
  const q = this.ger.pop();
  if (!q || q.id !== UI.pv) return AU.deny();
  AU.click();
  setFit(q.id, 'ek', q.L);
  setFit(q.id, 'ana', q.ana);
  this.sec = -1;
  this.tazele();
  UI.han();
};
// seçili motorun çevresinde halka
EK.isaret = function () {
  const O = FM.ob,
    T = GX.T;
  if (!this.hl || this.hlR !== GX.renderer) {
    this.hlR = GX.renderer;
    this.hl = new T.Group();
    const mt = new T.MeshBasicMaterial({ color: '#ff2a1a', fog: false, toneMapped: false });
    for (const k of [-1, 1]) {
      const t = new T.Mesh(new T.TorusGeometry(1, 0.03, 8, 48).rotateY(Math.PI / 2), mt);
      t.userData.k = k;
      this.hl.add(t);
    }
  }
  const e = UI.cur === 's-hangar' && UI.tab === 'ek' && O && O.id === UI.pv && (O.fi.ek || [])[this.sec];
  this.hl.removeFromParent();
  if (!e) return;
  const E = engById(e[0]),
    r = FP.kap(E) * 1.12 + 0.03,
    l = this.boy(E) / 2;
  O.g.add(this.hl);
  this.hl.position.set(e[1], e[3], -e[2]);
  for (const t of this.hl.children) {
    t.scale.setScalar(r);
    t.position.x = t.userData.k * l * 0.62;
  }
};

// ---------- dokunma: boş yere dokun → tak, motora dokun → seç, motoru sürükle → taşı
EK.acik = () => UI.cur === 's-hangar' && UI.tab === 'ek' && FM.st === 'hangar' && !FM.eo && !FM.cmp && hasPlane(UI.pv);
EK.bas = function (e) {
  this.pd = null;
  if (!this.acik()) return false;
  const q = this.bul(this.isin(e.clientX, e.clientY)),
    h = q.i >= 0 ? this.vur(this.isin(e.clientX, e.clientY).origin, this.isin(e.clientX, e.clientY).direction) : null;
  this.pd = { x: e.clientX, y: e.clientY, i: q.i >= 0 && (!h || h.t > q.t - 0.4) ? q.i : -1, t: e.timeStamp, id: e.pointerId, s: 0 };
  // önceden seçili motorun üstünden başlayan sürükleme onu taşır
  return this.pd.i >= 0 && (this.pd.i === this.sec || (this.cift && this.es(this.L(), this.sec) === this.pd.i));
};
EK.cek = function (e) {
  const p = this.pd;
  if (!p || p.id !== e.pointerId) return;
  if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) p.s = 1;
  if (!p.s || !p.tut) return;
  if (p.f) return;
  p.f = requestAnimationFrame(() => {
    p.f = 0;
    if (this.pd !== p || !this.acik()) return;
    const r = this.isin(e.clientX, e.clientY),
      h = this.vur(r.origin, r.direction);
    if (!h) return;
    if (!p.g) this.sec = p.i;
    this.degis((q) => this.yer(engById(q[0]), h), !p.g);
    p.g = 1;
  });
};
EK.birak = function (e) {
  const p = this.pd;
  if (!p || p.id !== e.pointerId) return;
  this.pd = null;
  if (p.f) cancelAnimationFrame(p.f);
  if (p.g) {
    AU.metal(0.3);
    UI.han();
    return;
  }
  if (p.s || e.timeStamp - p.t > 700 || !this.acik()) return;
  if (p.i >= 0) {
    AU.click();
    this.sec = p.i === this.sec ? -1 : p.i;
    this.isaret();
    UI.han();
    return;
  }
  // ince kanatta parmak ıskalamasın: tam altında uçak yoksa çevresine bakılır
  for (const [x, y] of [[0, 0], [0, 9], [0, -9], [9, 0], [-9, 0], [0, 18], [0, -18], [14, 14], [-14, 14], [14, -14], [-14, -14]]) {
    const r = this.isin(e.clientX + x, e.clientY + y),
      h = this.vur(r.origin, r.direction);
    if (h) return this.koy(h);
  }
};

// ---------- panel
const kn = (v) => (v >= 1000 ? tr1(v / 1000) + ' t' : Math.round(v) + ' kg');
// üstten görünüş: motorlar nokta, ağırlık merkezi halka. Buraya dokununca da motor takılır.
EK.plan = function (id) {
  const w = el('div', 'ek-pl'),
    c = el('canvas'),
    S = GX.D2.spec[id],
    P = planeById(id),
    f = fitOf(id),
    g = FP.rig(id, f),
    W = 440,
    H = 290,
    [x0, x1] = this.uzun(id),
    ox = (x0 + x1) / 2,
    q = Math.min((W - 40) / S.span, (H - 24) / (x1 - x0)),
    X = (y) => W / 2 - y * q,
    Y = (x) => H / 2 - (x - ox) * q,
    k = Math.min(2, devicePixelRatio || 1);
  c.width = W * k;
  c.height = H * k;
  c.setAttribute('role', 'img');
  const x = c.getContext('2d');
  x.scale(k, k);
  x.drawImage(this.golge(id, W, H, X, Y, q), 0, 0, W, H);
  f.ek.forEach((e, i) => {
    const E = engById(e[0]),
      r = Math.max(3, FP.kap(E) * q),
      l = Math.max(7, this.boy(E) * q);
    x.fillStyle = i === this.sec || (this.cift && i === this.es(f.ek, this.sec)) ? '#e10f1f' : '#0c0d0f';
    x.beginPath();
    x.roundRect ? x.roundRect(X(e[2]) - r, Y(e[1]) - l / 2, r * 2, l, r) : x.rect(X(e[2]) - r, Y(e[1]) - l / 2, r * 2, l);
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 1.2;
    x.stroke();
  });
  const d = g.d || [0, 0, 0],
    cx = clamp(X(-d[2]), 10, W - 10),
    cy = clamp(Y(d[0]), 10, H - 10);
  x.lineWidth = 2;
  x.strokeStyle = '#0c0d0f';
  x.fillStyle = '#fff';
  x.beginPath();
  x.arc(cx, cy, 8.5, 0, TAU);
  x.fill();
  x.stroke();
  x.fillStyle = '#0c0d0f';
  for (const a of [0, Math.PI]) {
    x.beginPath();
    x.moveTo(cx, cy);
    x.arc(cx, cy, 8.5, a, a + Math.PI / 2);
    x.fill();
  }
  const dz = FP.denge(g),
    [t, cl] = this.soz(g, dz);
  c.setAttribute('aria-label', P.name + ' üstten görünüş. ' + f.ek.length + ' ek motor. ' + t);
  c.onclick = (e) => {
    if (!hasPlane(id)) return;
    const r = c.getBoundingClientRect(),
      px = ((e.clientX - r.left) / r.width) * W,
      py = ((e.clientY - r.top) / r.height) * H;
    let b = -1,
      bd = 16;
    f.ek.forEach((q2, i) => {
      const u = Math.hypot(X(q2[2]) - px, Y(q2[1]) - py);
      if (u < bd) {
        bd = u;
        b = i;
      }
    });
    if (b >= 0) {
      AU.click();
      this.sec = this.sec === b ? -1 : b;
      this.isaret();
      UI.han();
      return;
    }
    const O = FM.ob,
      T = GX.T,
      o = O.g.localToWorld(new T.Vector3((H / 2 - py) / q + ox, 30, -(W / 2 - px) / q)),
      h = this.vur(o, new T.Vector3(0, -1, 0).applyQuaternion(O.g.quaternion));
    if (h) this.koy(h);
    else UI.toast('Uçağın üstünde bir yere dokun.');
  };
  w.append(c, el('p', 'vd ' + cl, t));
  return w;
};
EK.adi = (id) => (GX.D2.m['lt_' + id] ? 'lt_' + id : 'pl_' + id);
// gövdenin kuyruk ve burun ucu
EK.uzun = function (id) {
  let a = 1e9,
    b = -1e9;
  for (const [, G] of GX.geo(this.adi(id))) {
    if (!G.boundingBox) G.computeBoundingBox();
    a = Math.min(a, G.boundingBox.min.x);
    b = Math.max(b, G.boundingBox.max.x);
  }
  return [a, b];
};
// uçağın üstten gölgesi, bir kere çizilir
EK.golge = function (id, W, H, X, Y) {
  const N = this.gl || (this.gl = {});
  if (N[id]) return N[id];
  const c = document.createElement('canvas');
  c.width = W * 2;
  c.height = H * 2;
  const x = c.getContext('2d');
  x.scale(2, 2);
  x.fillStyle = x.strokeStyle = '#c3c7cc';
  x.lineWidth = 0.7;
  for (const [, G] of GX.geo(this.adi(id))) {
    const p = G.attributes.position,
      I = G.index;
    x.beginPath();
    for (let i = 0; i < I.count; i += 3) {
      const [a, b, d] = [I.getX(i), I.getX(i + 1), I.getX(i + 2)];
      const [ax, ay, bx, by, dx, dy] = [X(-p.getZ(a)), Y(p.getX(a)), X(-p.getZ(b)), Y(p.getX(b)), X(-p.getZ(d)), Y(p.getX(d))],
        t = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax) > 0; // hepsi aynı yöne dönsün, üst üste gelince delik açılmasın
      x.moveTo(ax, ay);
      x.lineTo(t ? bx : dx, t ? by : dy);
      x.lineTo(t ? dx : bx, t ? dy : by);
    }
    x.fill();
    x.stroke();
  }
  return (N[id] = c);
};
EK.soz = function (g, z) {
  if (!g.nt || !g.tm) return ['Dengede. Ağırlık merkezi tam yerinde.', 'ok'];
  if (!g.d) return [g.bal > 1 ? 'Otomatik denge açık: ' + kn(g.bal) + ' denge ağırlığı kondu, uçak düz uçar.' : 'Dengede. Uçak düz uçar.', 'ok'];
  const L = [
      [Math.abs(z.x), z.x < 0 ? 'burnunu aşağı bastırıyor' : 'burnunu yukarı kaldırıyor'],
      [Math.abs(z.y), z.y < 0 ? 'burnunu sola çekiyor' : 'burnunu sağa çekiyor'],
      [Math.abs(z.r), z.r < 0 ? 'sola yatıyor' : 'sağa yatıyor'],
    ].sort((a, b) => b[0] - a[0]),
    t = L.filter((q) => q[0] > 0.12).map((q) => q[1]);
  if (!t.length) return ['Dengede. Ağırlıklar birbirini karşılıyor.', 'ok'];
  if (Math.max(Math.abs(z.x), Math.abs(z.r)) > 1) return ['Uçak ' + t.slice(0, 2).join(', ') + '. Kumanda yetmez, düşersin! Karşı tarafa motor tak ya da otomatik dengeyi aç.', 'bad'];
  return ['Uçak ' + t.slice(0, 2).join(', ') + (z.max > 0.5 ? '. Zor uçar, kolu hep ters tarafa basman gerekir.' : '. Kolla düzeltilir.'), z.max > 0.5 ? 'bad' : 'ok'];
};
// hangar listesi; this = UI
EK.panel = function (L, id) {
  const f = fitOf(id);
  if (!EK.eng || !ENG.some((e) => e.id === EK.eng)) EK.eng = f.eng;
  const E = engById(EK.eng),
    g = FP.rig(id, f),
    n = f.ek.length,
    tus = (t, fn, o = {}) => {
      const b = el('button', 'btn' + (o.c ? ' ' + o.c : ''), t);
      if (o.on != null) b.setAttribute('aria-pressed', o.on);
      if (o.a) b.setAttribute('aria-label', o.a);
      b.disabled = !!o.d;
      b.onclick = fn;
      return b;
    },
    sat = (...x) => {
      const d = el('div', 'ek-s');
      d.append(...x);
      return d;
    };
  L.append(el('p', 'ek-ip', n ? n + ' ek motor takılı. Dokunduğun yere bir tane daha takılır.' : 'Uçağın neresine dokunursan motor oraya takılır.'));
  L.append(EK.plan(id));
  // seçili motor
  if (EK.sec >= 0 && f.ek[EK.sec]) {
    const e = f.ek[EK.sec],
      s = clamp(GX.D2.spec[id].len * 0.02, 0.1, 0.8),
      k = el('div', 'ek-se');
    k.append(
      el('b', '', engById(e[0]).n),
      sat(
        tus('Öne', () => EK.it(s, 0, 0)),
        tus('Arkaya', () => EK.it(-s, 0, 0)),
        tus('Yukarı', () => EK.it(0, 0, s * 0.6)),
        tus('Aşağı', () => EK.it(0, 0, -s * 0.6)),
        tus('Dışa', () => EK.it(0, s, 0), { d: !e[2] }),
        tus('İçe', () => EK.it(0, -s, 0), { d: !e[2] }),
      ),
      sat(
        tus('Çıkar', () => EK.cikar(), { c: 'kir' }),
        tus('Bırak', () => {
          AU.click();
          EK.sec = -1;
          EK.isaret();
          this.han();
        }),
      ),
    );
    L.append(k);
  }
  // takılacak motor
  const sah = hasEng(E.id),
    m = el('button', 'it ek-m');
  m.append(
    el('b', '', E.n),
    el('span', 'sm', ekind(E) + ', ' + epower(E) + ', ' + kgT(E.m + (E.bat || 0))),
    el('span', 'pr ' + (sah ? 'ok' : save.admin || save.money >= E.price ? '' : 'no'), sah ? (EK.ac ? 'kapat' : 'değiştir') : fmt(E.price) + ' TL'),
  );
  m.setAttribute('aria-expanded', !!EK.ac);
  m.onclick = () => {
    AU.click();
    EK.ac = !EK.ac;
    this.han();
  };
  L.append(el('p', 'lab', 'Takılacak motor'), m);
  if (!sah)
    L.append(
      tus('Satın al · ' + fmt(E.price) + ' TL', () => {
        if (this.buy(E.price, () => (save.eng[E.id] = 1))) this.han();
      }),
    );
  if (EK.ac)
    for (const q of ENG) {
      if (q.id === E.id) continue;
      const o = hasEng(q.id);
      L.append(
        this.item(
          q.n,
          ekind(q) + ', ' + epower(q) + ', ' + kgT(q.m + (q.bat || 0)),
          o ? 'senin' : fmt(q.price) + ' TL',
          o || save.admin || save.money >= q.price ? '' : 'no',
          false,
          () => {
            EK.eng = q.id;
            EK.ac = false;
            this.han();
          },
        ),
      );
    }
  // düzen
  const an = (t, a, on, fn, d) => {
    const b = el('button', 'ek-an');
    b.append(el('b', '', t), el('span', 'sm', a), el('i'));
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-checked', !!on);
    b.disabled = !!d;
    b.onclick = () => {
      AU.click();
      fn(!on);
      this.han();
    };
    return b;
  };
  L.append(
    el('p', 'lab', 'Düzen'),
    an('Çift tak', 'Karşı kanada da aynısı takılır.', EK.cift, (v) => (EK.cift = v)),
    an('Otomatik denge', 'Kapatırsan uçak ağır tarafa gerçekten yatar.', f.den, (v) => {
      setFit(id, 'den', v);
      EK.tazele();
    }),
    an(
      'Fabrika motoru',
      n ? 'Sökersen yalnız senin taktıkların çalışır.' : 'Önce bir ek motor tak, sonra sökebilirsin.',
      f.ana,
      (v) => {
        EK.ger.push({ id, L: EK.L(), ana: f.ana });
        setFit(id, 'ana', v);
        AU.metal(0.7);
        EK.tazele();
      },
      !n,
    ),
    sat(
      tus('Geri al', () => EK.geriAl(), { d: !EK.ger.some((q) => q.id === id) }),
      tus(
        'Hepsini sök',
        () => {
          AU.metal(0.7);
          EK.sec = -1;
          EK.yaz([]);
          this.han();
        },
        { d: !n },
      ),
    ),
  );
  // tartı
  const T = el('table', 'ts');
  for (const [a, b] of [
    ['Toplam motor', g.nt + ''],
    ['Ek motorların ağırlığı', kn((g.tm || []).reduce((s, q) => s + q.em, 0))],
    ['Denge ağırlığı', g.bal > 1 ? kn(g.bal) : 'yok'],
  ]) {
    const r = el('tr');
    r.append(el('td', '', a), el('td', '', b));
    T.append(r);
  }
  L.append(el('p', 'lab', 'Tartı'), T, el('p', 'sm', 'Soldaki değer bu hâliyle, sağdaki fabrika çıkışı.'), this.table(g, FP.rig(id, factory(id))), this.verdict(g, id));
};
