// =====================================================================
//  UÇAK OYUNU: model kurma, canlı göstergeler, biniş, kameralar, görevler
// =====================================================================
const FM = { active: false, on: false, st: '', ob: null, a: null, view: 0, lk: { x: 0, y: 0 }, t: 0, map: null, stick: { x: 0, y: 0, on: false } };
const BV = (p) => new GX.T.Vector3(p[0], p[2], -p[1]);
const FMODES = [
  { id: 'okul', name: 'Uçuş okulu', desc: 'Okulun Cessna 172 uçağıyla kalkış, tırmanış ve iniş adım adım.', plane: 'c172' },
  { id: 'serbest', name: 'Serbest uçuş', desc: 'Ülkeden ülkeye uç. Hedefi havadayken haritadan seç.' },
  { id: 'halka', name: 'Halka rotası', desc: '14 halkadan sırayla ve hızla geç.' },
  { id: 'inis', name: 'İniş denemesi', desc: 'Varış pistinin 5 km önünde, havada başlarsın. Yumuşak koy.' },
  {
    id: 'sefer',
    name: 'Yolcu seferi',
    get desc() {
      return HR.dep().city + ' – ' + HR.arr().city + '. Yolcu rahatlığına ve inişe puan verilir.';
    },
  },
];
FM.build = function (id, lite, fit) {
  const T = GX.T,
    S = GX.D2.spec[id],
    fi = fit || fitOf(id),
    rig = FP.rig(id, fi),
    P = rig.P,
    g = new T.Group(),
    tint = this.paints(id, P, fi),
    ana = fi.ana !== false || !(fi.ek || []).length, // fabrika yerinde motor var mı
    fab = ana && fi.eng === P.e;
  tint.i_door = new T.MeshStandardMaterial({ color: S.cut ? '#17191c' : '#3b372f', roughness: 0.95 });
  const O = { id, S, P, rig, fi, fab, g, tint, sf: [], gr: [], pr: [], disc: [], jets: [] };
  const add = (n, p, t) => {
    const m = GX.model(n, tint);
    if (p) m.position.copy(BV(p));
    (t || g).add(m);
    return m;
  };
  if (lite && lite !== 2 && GX.D2.m['lt_' + id]) {
    // aprondaki sıra: sadeleştirilmiş tek parça model
    add('lt_' + id);
    if (!ana) MO.kapat(O);
    else if (!fab) MO.mount(O, rig, lite);
    else if (GX.D2.m['ln_' + id]) add('ln_' + id);
    EK.kur(O, lite);
    if (S.canopy)
      g.traverse((m) => {
        if (m.isMesh && m.material === tint.cglass)
          m.material = new T.MeshStandardMaterial({ color: JET(id) ? '#4a4326' : '#2c3438', roughness: 0.05, metalness: 0.7, envMapIntensity: 1.6 });
      });
    this.marks(g, id, P, O);
    return O;
  }
  add('pl_' + id);
  const hinge = (n, p) => {
    const h = new T.Group(),
      m = GX.model(n, tint);
    h.position.copy(BV(p));
    m.position.copy(h.position).negate();
    h.add(m);
    g.add(h);
    return h;
  };
  for (const [n, k, sg, p, ax, c] of S.surf) {
    if (k === 'rv' && !fab) continue; // başka motor takılıysa fabrika kovanı yok
    const m = hinge(n, p);
    O.sf.push({ m, n, k, sg, ax: BV(ax).normalize(), s: p[0], y: p[1], z: p[2], c });
  }
  for (const [n, p, ax, r, sg] of S.gear) O.gr.push({ m: add(n, p), ax, sg, f: p[0] > S.len * 0.1 });
  O.jet = S.jet.slice();
  O.exh = S.jet.map((j) => j.slice(0, 3));
  if (fab) {
    if (GX.D2.m['nc_' + id]) add('nc_' + id);
    for (const p of S.fan || []) (O.fn || (O.fn = [])).push(add('fn_' + id, p));
  }
  this.discM =
    this.discM ||
    new T.MeshBasicMaterial({
      map: GX.tex(128, 128, (x) => {
        for (let k = 0; k < 40; k++) {
          x.strokeStyle = `rgba(30,32,36,${0.05 + (k % 5) * 0.03})`;
          x.lineWidth = 2;
          x.beginPath();
          x.arc(64, 64, 8 + k * 1.38, 0, TAU);
          x.stroke();
        }
      }),
      transparent: true,
      opacity: 0.6,
      side: T.DoubleSide,
      depthWrite: false,
    });
  if (!ana) MO.kapat(O);
  else if (!fab) MO.mount(O, rig, lite);
  else if (S.prop.length) O.exh = S.prop.map(([x, y, z]) => [x - 0.9, y, z - 0.45]);
  for (const [x, y, z, R] of fab ? S.prop : []) {
    const m = add('pr_' + id, [x, y, z]),
      d = new T.Mesh(new T.CircleGeometry(R, 32), this.discM);
    d.rotation.y = Math.PI / 2;
    d.position.copy(BV([x + 0.03, y, z]));
    d.visible = false;
    if (!lite) g.add(d);
    O.pr.push(m);
    O.disc.push(d);
  }
  EK.kur(O, lite);
  if (S.door) O.door = hinge('dr_' + id, S.door.p);
  if (S.canopy) O.can = add('cn_' + id, S.canopy);
  if (lite) {
    this.marks(g, id, P, O);
    if (S.canopy)
      O.can.traverse((m) => {
        if (m.isMesh && m.material === tint.cglass)
          m.material = new T.MeshStandardMaterial({
            color: JET(id) ? '#4a4326' : '#2c3438',
            roughness: 0.05,
            metalness: 0.7,
            envMapIntensity: 1.6,
          });
      });
    return O;
  }
  if (S.canopy) {
    const q = GX.geo('pl_' + id).find((x) => x[0] === 'paint');
    O.tub = new T.Mesh(q[1], this.tubM || (this.tubM = new T.MeshStandardMaterial({ color: '#25282b', roughness: 0.9, side: T.BackSide })));
    g.add(O.tub);
  }
  if (S.rotor) this.hrotor(O, add);
  if (S.canopy || S.cut) {
    const L = S.canopy ? [[0, 0, 0]].concat(S.men || (id === 'hurkus' ? [[-1.45, 0.16, 0]] : [])) : id === 'gokbey' ? [[0, 0, 0], [0, 0, 0.92]] : [[0, 0, 0]];
    O.men = L.map(([x, y, z]) => {
      const m = add(S.canopy || !GX.D2.m.ap_sivil ? 'ap_pilot' : 'ap_sivil', [S.eye[0] + x, S.eye[1] + z, S.eye[2] + y]);
      return m;
    });
  }
  // art yakıcı
  if (ana && rig.ab) {
    // dış alev turuncu mor, içinde mavi beyaz şok elmasları
    const G2 = (r0, r1, L, c0, c1, n) => {
        const G = new T.CylinderGeometry(r1, r0, L, 20, n || 12, true).rotateZ(Math.PI / 2).translate(-L / 2, 0, 0),
          p = G.attributes.position,
          C = new Float32Array(p.count * 3),
          a = new T.Color(c0),
          b = new T.Color(c1),
          q = new T.Color();
        for (let i = 0; i < p.count; i++) {
          const t = clamp(-p.getX(i) / L, 0, 1),
            d = n ? 0.55 + 0.45 * Math.cos(t * 30) : 1,
            s = n ? 0.6 + 0.4 * Math.abs(Math.cos(t * 15)) : 1;
          q.copy(a)
            .lerp(b, t)
            .multiplyScalar(Math.pow(1 - t, n ? 0.8 : 1.3) * d);
          p.setY(i, p.getY(i) * s);
          p.setZ(i, p.getZ(i) * s);
          q.toArray(C, i * 3);
        }
        G.setAttribute('color', new T.BufferAttribute(C, 3));
        return G;
      },
      fm = new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
        toneMapped: false,
        fog: false,
      });
    for (const j of O.jet) {
      const f = new T.Group(),
        r = j[3];
      f.add(
        new T.Mesh(G2(r * 0.95, r * 0.35, r * 15, '#ff8a3c', '#7a3cff'), fm),
        new T.Mesh(G2(r * 0.62, r * 0.2, r * 10, '#bcd4ff', '#ff7a2c', 40), fm),
      );
      f.position.copy(BV(j));
      f.visible = false;
      g.add(f);
      O.jets.push(f);
    }
  }
  // seyir ışıkları
  O.li = S.lights.map(([k, x, y, z]) => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map:
          this.glow ||
          (this.glow = GX.tex(64, 64, (q) => {
            const h = q.createRadialGradient(32, 32, 0, 32, 32, 32);
            h.addColorStop(0, 'rgba(255,255,255,1)');
            h.addColorStop(0.2, 'rgba(255,255,255,.55)');
            h.addColorStop(1, 'rgba(255,255,255,0)');
            q.fillStyle = h;
            q.fillRect(0, 0, 64, 64);
          })),
        color: { r: '#ff2a1a', g: '#2aff6a', s: '#ffffff', l: '#fff2d0' }[k],
        blending: T.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    s.position.copy(BV([x, y, z]));
    s.userData.k = k;
    g.add(s);
    return s;
  });
  {
    const rc = new T.Raycaster(
        new T.Vector3({ c172: -5.4, hurkus: -5.3, b350: -1, g650: 1, f16: -5.2, b738: 1.5, b744: 6, hurjet: -3.2, kaan: -3, a380: 6, r44: -3, gokbey: -4.4, atak: -4 }[id] || -S.len * 0.12, 40, 0.02),
        new T.Vector3(0, -1, 0),
      ),
      H = [];
    g.updateMatrixWorld(true);
    g.children[0].traverse((m) => {
      if (m.isMesh) H.push(m);
    });
    const h = rc.intersectObjects(H, false)[0];
    if (h) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: this.glow, color: '#ff1a10', blending: T.AdditiveBlending, depthWrite: false, fog: false }));
      s.position.copy(h.point);
      s.position.y += 0.08;
      s.userData.k = 'b';
      g.add(s);
      O.li.push(s);
    }
  }
  this.marks(g, id, P, O);
  // iç mekân: ayrı katmanda, ikinci geçişte çizilir
  const I = (O.inn = new T.Group()),
    ck = (O.ck = add('ck_' + id, S.eye, I)),
    cf = (O.cf = S.canopy ? add('cf_' + id, S.eye, I) : null),
    K = S.ck;
  g.add(I);
  O.scr = [];
  const sm = this.scrM();
  for (const [k, x, y, z, w, h] of K.scr) {
    const R = this.reg[k];
    const pg = new T.PlaneGeometry(w, h),
      u = pg.attributes.uv;
    for (let i = 0; i < 4; i++) u.setXY(i, (R[0] + u.getX(i) * R[2]) / 1024, 1 - (R[1] + (1 - u.getY(i)) * R[3]) / 1024);
    const m = new T.Mesh(pg, sm);
    m.position.copy(BV([x, y, z]));
    m.rotation.set(-0.242, -Math.PI / 2, 0, 'YXZ');
    ck.add(m);
    O.scr.push(k);
  }
  if (K.lab) {
    const [x, y0, n, st, z] = K.lab,
      W = Math.min(2048, n * 96),
      lk = 'lab' + n + (LT() ? 't' : ''),
      t =
        this[lk] ||
        (this[lk] = GX.tex(W, 32, (q) => {
          q.fillStyle = '#f1f1ea';
          q.font = '700 21px "Sofia Sans",Arial,sans-serif';
          q.textAlign = 'center';
          for (let i = 0; i < n; i++)
            q.fillText(
              [
                'BATT',
                'GEN 1',
                'GEN 2',
                'APU GEN',
                'AVIONICS',
                'BEACON',
                'NAV',
                'STROBE',
                'LANDING',
                'TAXI',
                'PITOT HT',
                'ANTI ICE',
                'FUEL 1',
                'FUEL 2',
                'HYD',
                'PACK 1',
                'PACK 2',
                'SEAT BELT',
              ].map((s, i) =>
                LT()
                  ? [
                      'BATARYA',
                      'ÜRETEÇ 1',
                      'ÜRETEÇ 2',
                      'YRD. MOTOR',
                      'EKRANLAR',
                      'UYARI',
                      'SEYİR',
                      'ÇAKAR',
                      'İNİŞ FARI',
                      'TAKSİ',
                      'HIZ ISITMA',
                      'BUZ ÇÖZ',
                      'YAKIT 1',
                      'YAKIT 2',
                      'HİDROLİK',
                      'KLİMA 1',
                      'KLİMA 2',
                      'KEMER',
                    ][i]
                  : s,
              )[i % 18],
              ((i + 0.5) * W) / n,
              23,
              W / n - 8,
            );
        })),
      m = new T.Mesh(
        new T.PlaneGeometry(n * st, 0.0125 * 1.25),
        new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.85, fog: false, depthWrite: false }),
      );
    m.position.copy(BV([x, y0 - (n * st) / 2, z]));
    m.rotation.set(-0.242, -Math.PI / 2, 0, 'YXZ');
    ck.add(m);
  }
  O.yk = [];
  for (const y of K.ykl || [0].concat(K.yc != null ? [K.yc] : [])) {
    const m = add(K.yt === 'y' ? 'cp_yoke' : 'cp_stick', [K.yoke[0], K.yoke[1] + y, K.yoke[2]], ck);
    O.yk.push(m);
  }
  O.lv = [];
  if (K.lev) {
    const [x, y, z] = K.lev;
    if (K.st === 'ga') O.lv.push(add('cp_push', K.lev, ck));
    else for (let i = 0; i < K.nl; i++) O.lv.push(add('cp_lever', [x, y + (i - (K.nl - 1) / 2) * 0.065, z], ck));
  }
  if (K.st === 'fi' && K.hud !== 0) {
    const h = (O.hud = new T.Mesh(
      new T.PlaneGeometry(0.25, 0.2),
      new T.MeshBasicMaterial({ map: this.hudT(), transparent: true, depthWrite: false, toneMapped: false }),
    ));
    h.position.copy(BV([0.72, 0, -0.075]));
    h.rotation.y = -Math.PI / 2;
    ck.add(h);
  }
  if (S.cb) {
    const C = S.cb,
      inst = (n, L) => {
        for (const [mt, G] of GX.geo(n)) {
          const m = new T.InstancedMesh(G, this.cab(mt), L.length),
            M = new T.Matrix4();
          L.forEach(([x, k], i) => {
            M.makeScale(k, 1, 1);
            M.setPosition(x, C.fl, 0);
            m.setMatrixAt(i, M);
          });
          m.receiveShadow = m.castShadow = true;
          m.frustumCulled = false;
          I.add(m);
        }
      };
    inst(
      'cb_' + id,
      Array.from({ length: C.n }, (_, i) => [C.x0 - i * C.pitch, 1]),
    );
    const B = CBN[id],
      a = C.x0 + C.pitch / 2,
      b = B.up ? (B.up > 1 ? B.up : 25.2) : S.eye[0] - 1.3,
      aft = S.door.c[0] < C.x0,
      z0 = C.x0 - (C.n - 0.5) * C.pitch,
      z1 = aft ? S.door.c[0] - 0.75 : z0;
    inst('cb_' + id + '0', [[(a + b) / 2, (b - a) / C.pitch]].concat(aft ? [[(z0 + z1) / 2, (z0 - z1) / C.pitch]] : []));
    const e = new T.Mesh(new T.PlaneGeometry(B.hw * 2.1, 3), this.cab('i_wall'));
    e.position.set(z1, C.fl + 1, 0);
    if (B.up) {
      const u = new T.Mesh(new T.PlaneGeometry(4, 3), GX.mat('i_wall'));
      u.position.set(S.eye[0] - 2.6, S.eye[2], 0);
      u.rotation.y = Math.PI / 2;
      I.add(u);
    }
    e.rotation.y = Math.PI / 2;
    I.add(e);
    // ön perde: kabin kesitini kokpit kapısının çevresinde kapatır
    const { hw, h } = B,
      pr = [
        [0.95, 0],
        [1, 0.3],
        [1, 0.62],
        [0.9, 0.8],
        [0.62, 0.95],
        [0.3, 1],
      ],
      sh = new T.Shape(),
      dh = B.up ? 0 : Math.min(h * 0.95, S.eye[2] + B.r - C.fl - 0.06),
      ho = new T.Path();
    pr.forEach(([y, z], i) => sh[i ? 'lineTo' : 'moveTo'](y * hw, z * h));
    for (const [y, z] of pr.slice().reverse()) sh.lineTo(-y * hw, z * h);
    ho.moveTo(-0.34, 0.01);
    ho.lineTo(0.34, 0.01);
    ho.lineTo(0.34, dh);
    ho.lineTo(-0.34, dh);
    ho.closePath();
    if (dh) sh.holes.push(ho);
    const w = new T.Mesh(new T.ShapeGeometry(sh), this.cab('i_wall'));
    w.position.set(b - 0.02, C.fl, 0);
    w.rotation.y = -Math.PI / 2;
    w.receiveShadow = true;
    I.add(w);
  }
  I.traverse((m) => {
    m.layers.set(1);
  });
  I.visible = false;
  // yolcu merdiveni
  if (S.cb) {
    O.stair = add('sr_' + id, [S.door.c[0], S.door.c[1], S.door.fl]);
  }
  g.traverse((m) => {
    if (m.isMesh && m.material.transparent) m.castShadow = false;
  });
  O.fidelityReady = AIR.attach(O);
  return O;
};
// kabin malzemesi: tavan ışıkları açıkmış gibi aydınlık
FM.cab = function (n) {
  const C = this.cM || (this.cM = {});
  if (C[n]) return C[n];
  const a = GX.mat(n),
    k = { i_wall: 0.34, i_head: 0.3, i_seat: 0.1, i_seat2: 0.14, i_trim: 0.12, i_floor: 0.08 }[n];
  if (!k) return (C[n] = a);
  const m = new GX.T.MeshStandardMaterial().copy(a);
  m.onBeforeCompile = a.onBeforeCompile;
  m.customProgramCacheKey = a.customProgramCacheKey;
  if (n === 'i_wall') m.color.set('#e4e2dc');
  if (n === 'i_seat2') m.color.set('#c6b89e');
  m.emissive.copy(m.color);
  m.emissiveIntensity = k;
  return (C[n] = m);
};
FM.drop = function () {
  const O = this.ob;
  if (!O) return;
  AIR.drop(O);
  GX.scene.remove(O.g);
  MO.free(O.g);
  SN.free(O.g);
  for (const k in O.tint) O.tint[k].dispose();
  for (const m of O.dec || []) {
    m.map.dispose();
    m.dispose();
  }
  for (const s of O.li) s.material.dispose();
  this.ob = null;
};

// ---------- canlı göstergeler
FM.reg = {
  p: [0, 0, 300, 360],
  n: [300, 0, 300, 360],
  m: [300, 0, 300, 360],
  e: [600, 0, 300, 360],
  s: [0, 380, 200, 200],
  a: [200, 380, 200, 200],
  h: [400, 380, 200, 200],
  t: [600, 380, 200, 200],
  g: [800, 380, 200, 200],
  v: [0, 590, 200, 200],
  r: [200, 590, 200, 200],
};
FM.scrM = function () {
  if (this.sM) return this.sM;
  const T = GX.T,
    c = (this.sc = document.createElement('canvas'));
  c.width = c.height = 1024;
  const t = (this.sT = new T.CanvasTexture(c));
  t.colorSpace = T.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = T.LinearFilter;
  this.sM = new T.MeshBasicMaterial({ map: t, toneMapped: false, fog: false });
  return this.sM;
};
FM.hudT = function () {
  if (this.hT) return this.hT;
  const c = (this.hc = document.createElement('canvas'));
  c.width = 320;
  c.height = 256;
  const t = (this.hT = new GX.T.CanvasTexture(c));
  t.colorSpace = GX.T.SRGBColorSpace;
  t.generateMipmaps = false;
  t.minFilter = GX.T.LinearFilter;
  return t;
};
const hdgN = (h) => (((h / RAD + 90) % 360) + 360) % 360;
FM.draw = function () {
  const a = this.a,
    g = this.sc.getContext('2d'),
    K = new Set(this.ob.scr),
    on = this.pw >= 1,
    av = UN.av,
    V = UN.spd(a.ias || 0),
    alt = UN.alt(a.p.y),
    B = a.bank,
    Pt = a.pitch / RAD,
    F = (s) => {
      g.font = '700 ' + s + 'px "Sofia Sans",Arial,sans-serif';
    },
    H = hdgN(a.hdg);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const box = (k) => {
    const [x, y, w, h] = this.reg[k];
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    g.translate(x, y);
    g.fillStyle = '#050608';
    g.fillRect(0, 0, w, h);
    return [w, h];
  };
  const hor = (cx, cy, k, w) => {
    g.save();
    g.translate(cx, cy);
    g.rotate(-B);
    g.translate(0, Pt * k);
    g.fillStyle = '#2f7fd0';
    g.fillRect(-w, -900, w * 2, 900);
    g.fillStyle = '#7a4c22';
    g.fillRect(-w, 0, w * 2, 900);
    g.fillStyle = '#fff';
    g.fillRect(-w, -1.2, w * 2, 2.4);
    F(12);
    for (let d = -60; d <= 60; d += 5) {
      if (!d) continue;
      const l = d % 10 ? 14 : 32;
      g.fillRect(-l, -d * k - 0.8, l * 2, 1.6);
      if (d % 10 === 0) {
        g.fillText(Math.abs(d), -l - 13, -d * k);
        g.fillText(Math.abs(d), l + 13, -d * k);
      }
    }
    g.restore();
  };
  if (K.has('p')) {
    const [w, h] = box('p');
    if (on) {
      const cy = 150;
      hor(150, cy, 4.6, 300);
      g.strokeStyle = '#ffd23a';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(88, cy);
      g.lineTo(122, cy);
      g.lineTo(122, cy + 9);
      g.moveTo(212, cy);
      g.lineTo(178, cy);
      g.lineTo(178, cy + 9);
      g.stroke();
      g.fillStyle = '#ffd23a';
      g.fillRect(147, cy - 3, 6, 6);
      g.save();
      g.translate(150, cy);
      g.strokeStyle = '#fff';
      g.lineWidth = 2;
      for (const d of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) {
        const r = (d - 90) * RAD,
          l = d % 30 ? 8 : 14;
        g.beginPath();
        g.moveTo(Math.cos(r) * 112, Math.sin(r) * 112);
        g.lineTo(Math.cos(r) * (112 + l), Math.sin(r) * (112 + l));
        g.stroke();
      }
      g.rotate(-B);
      g.fillStyle = '#ffd23a';
      g.beginPath();
      g.moveTo(0, -110);
      g.lineTo(-8, -96);
      g.lineTo(8, -96);
      g.fill();
      g.restore();
      const tape = (x, v, st, s, L) => {
        g.fillStyle = 'rgba(10,12,16,.72)';
        g.fillRect(x, 20, 56, 262);
        g.fillStyle = '#e8ecef';
        F(14);
        const b = Math.round(v / st) * st;
        for (let i = -6; i <= 6; i++) {
          const q = b + i * st,
            y = cy - (q - v) * s;
          if (y < 26 || y > 278 || q < 0) continue;
          g.fillText(q, x + 28, y);
          g.fillRect(L ? x + 50 : x, y - 0.8, 6, 1.6);
        }
        g.fillStyle = '#000';
        g.fillRect(x - 1, cy - 15, 58, 30);
        g.strokeStyle = '#fff';
        g.lineWidth = 2;
        g.strokeRect(x - 1, cy - 15, 58, 30);
        g.fillStyle = '#fff';
        F(20);
        g.fillText(Math.round(v), x + 28, cy + 1);
      };
      tape(4, V, 20, 1.25, true);
      tape(240, alt, av ? 100 : 20, av ? 0.24 : 1.1, false);
      if (a.M > 0.4) {
        g.fillStyle = '#fff';
        F(16);
        g.fillText('M ' + a.M.toFixed(2).slice(a.M < 1 ? 1 : 0), 32, 272);
      }
      g.fillStyle = '#46e07a';
      F(14);
      if (!LT()) g.fillText('QNH 1013', 266, 272);
      const vs = clamp(a.v.y, -15, 15);
      g.fillStyle = '#46e07a';
      g.fillRect(234, cy - Math.max(0, vs) * 7, 5, Math.abs(vs) * 7);
      g.fillStyle = '#0c0e12';
      g.fillRect(0, 290, w, h - 290);
      g.fillStyle = '#fff';
      F(13);
      for (let d = -50; d <= 50; d += 10) {
        const q = Math.round((H + d) / 10) * 10,
          x = 150 + (q - H) * 2.7;
        g.fillRect(x - 0.8, 292, 1.6, 8);
        g.fillText(((((q % 360) + 360) % 360) / 10) | 0, x, 312);
      }
      g.fillStyle = '#ffd23a';
      F(22);
      g.fillText(String(Math.round(H) % 360).padStart(3, '0') + '°', 150, 340);
      if (a.stall > 0.35) {
        g.fillStyle = '#ff3a2a';
        F(26);
        g.fillText(LT() ? 'ÇOK YAVAŞ' : 'STALL', 150, 90);
      }
      if (this.ap) {
        g.fillStyle = '#46e07a';
        F(16);
        g.fillText(TL('AP  HDG  ALT'), 150, 34);
      }
    }
    g.restore();
  }
  if (K.has('n') || K.has('m')) {
    const [w, h] = box('n');
    if (on) this.nav(g, w, h, H);
    g.restore();
  }
  if (K.has('e')) {
    const [w] = box('e');
    if (on) {
      const N = a.rig.ne,
        n1 = a.eng * 100;
      for (let i = 0; i < Math.min(2, N); i++) {
        const cx = N > 1 ? 80 + i * 140 : 150,
          cy = 84;
        g.strokeStyle = '#39424c';
        g.lineWidth = 11;
        g.beginPath();
        g.arc(cx, cy, 52, 2.3, 7.1);
        g.stroke();
        g.strokeStyle = n1 > 97 ? '#ff5a3a' : '#46e07a';
        g.beginPath();
        g.arc(cx, cy, 52, 2.3, 2.3 + 4.8 * clamp(n1 / 105 + Math.sin(GX.time * 3 + i) * 0.003, 0, 1));
        g.stroke();
        g.fillStyle = '#fff';
        F(27);
        g.fillText(n1.toFixed(1).replace('.', ','), cx, cy + 4);
        F(13);
        g.fillStyle = '#9fb0bc';
        g.fillText(TL(a.rig.prop ? (a.rig.kind === 'tp' ? 'TRQ %' : 'PWR %') : 'N1 %'), cx, cy + 34);
      }
      const rows = [
        ...(a.rig.E.k === 'e'
          ? [
              ['INV', Math.round(22 + a.eng * 58) + '°'],
              ['BATT', Math.round((a.chg == null ? 1 : a.chg) * 100) + ' %'],
            ]
          : [
              ['EGT', Math.round(120 + a.eng * 690 + a.ab * 160) + '°'],
              ['FF kg/h', fmt(a.ff * 3600)],
            ]),
        ['FUEL kg', fmt(a.fu)],
        ['OIL', a.eng > 0.05 ? Math.round(38 + a.eng * 24) + ' psi' : '0'],
        ['FLAP', Math.round(a.flap * 100) + ' %'],
      ];
      F(17);
      rows.forEach(([k, v], i) => {
        g.textAlign = 'left';
        g.fillStyle = '#9fb0bc';
        g.fillText(TL(k), 34, 164 + i * 26);
        g.textAlign = 'right';
        g.fillStyle = '#fff';
        g.fillText(v, w - 34, 164 + i * 26);
      });
      g.textAlign = 'center';
      if (!a.P.fix)
        for (let i = 0; i < 3; i++) {
          g.fillStyle = a.gear > 0.97 ? '#2fd06a' : a.gear < 0.03 ? '#2a3138' : '#ffb02a';
          g.fillRect(84 + i * 48, 300, 36, 26);
        }
      g.fillStyle = '#9fb0bc';
      F(13);
      g.fillText(TL('GEAR'), 150, 342);
    }
    g.restore();
  }
  // yuvarlak saatler
  const dial = (k, title, unit, val, max, st, step, a0, a1, txt) => {
    if (!K.has(k)) return;
    box(k);
    g.fillStyle = '#0b0c0e';
    g.beginPath();
    g.arc(100, 100, 98, 0, TAU);
    g.fill();
    g.strokeStyle = '#e8e8e2';
    g.fillStyle = '#e8e8e2';
    F(17);
    for (let q = 0; q <= max + 0.01; q += step) {
      const r = a0 + ((a1 - a0) * q) / max,
        big = Math.abs(q / st - Math.round(q / st)) < 0.01,
        l = big ? 16 : 9;
      g.lineWidth = big ? 3.4 : 1.8;
      g.beginPath();
      g.moveTo(100 + Math.cos(r) * 92, 100 + Math.sin(r) * 92);
      g.lineTo(100 + Math.cos(r) * (92 - l), 100 + Math.sin(r) * (92 - l));
      g.stroke();
      if (big) g.fillText(txt ? txt(q) : q, 100 + Math.cos(r) * 62, 100 + Math.sin(r) * 62);
    }
    F(13);
    g.fillStyle = '#a8aca8';
    g.fillText(TL(title), 100, 72);
    g.fillText(TL(unit), 100, 132);
    const r = a0 + (a1 - a0) * clamp(val / max, -0.02, 1.02);
    this.hand(g, r, 78, 7);
    g.restore();
  };
  const vm = Math.max(av ? 160 : 300, Math.ceil(UN.spd(a.P.vmax) / 50) * 50),
    rm = a.rig.prop ? a.rig.E.rpm / 100 : 100;
  dial('s', 'AIRSPEED', av ? 'KNOTS' : 'km/sa', V, vm, vm > 300 ? 100 : 20, vm > 300 ? 20 : 10, -Math.PI / 2, Math.PI * 1.35);
  dial(
    'r',
    a.rig.prop ? 'RPM' : 'N1',
    a.rig.prop ? 'x100' : '%',
    a.on || a.eng > 0.03 ? (0.24 + 0.76 * clamp((a.eng - 0.12) / 0.88, 0, 1)) * rm * Math.min(1, a.eng / 0.12) : 0,
    rm > 40 ? 110 : 35,
    rm > 40 ? 20 : 5,
    rm > 40 ? 5 : 1,
    Math.PI * 0.75,
    Math.PI * 2.25,
  );
  dial(
    'v',
    'VERTICAL SPEED',
    av ? 'x100 FPM' : 'm/sn',
    clamp(av ? a.v.y * 1.97 : a.v.y, -20, 20) + 20,
    40,
    5,
    1,
    Math.PI * 0 + Math.PI * 0.18,
    Math.PI * 1.82,
    (q) => Math.abs(q - 20),
  );
  if (K.has('h')) {
    dial('h', 'ALTIMETER', av ? 'x100 FT' : 'x100 m', (alt / 100) % 10, 10, 1, 0.2, -Math.PI / 2, Math.PI * 1.5, (q) => (q > 9.9 ? '' : Math.round(q)));
    const [x, y] = this.reg.h;
    g.save();
    g.translate(x, y);
    this.hand(g, -Math.PI / 2 + TAU * (alt / 10000), 46, 10);
    g.fillStyle = '#000';
    g.fillRect(74, 108, 52, 20);
    g.fillStyle = '#fff';
    F(15);
    g.fillText(Math.round(alt), 100, 119);
    g.restore();
  }
  if (K.has('a')) {
    box('a');
    g.beginPath();
    g.arc(100, 100, 96, 0, TAU);
    g.clip();
    hor(100, 100, 2.4, 140);
    g.strokeStyle = '#ff9a2a';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(44, 100);
    g.lineTo(80, 100);
    g.lineTo(80, 108);
    g.moveTo(156, 100);
    g.lineTo(120, 100);
    g.lineTo(120, 108);
    g.stroke();
    g.fillStyle = '#ff9a2a';
    g.fillRect(96, 96, 8, 8);
    g.restore();
  }
  if (K.has('g')) {
    box('g');
    g.translate(100, 100);
    g.save();
    g.rotate(-H * RAD);
    g.strokeStyle = g.fillStyle = '#e8e8e2';
    F(20);
    for (let d = 0; d < 360; d += 10) {
      g.save();
      g.rotate(d * RAD);
      g.fillRect(-1.2, -92, 2.4, d % 30 ? 8 : 15);
      if (d % 30 === 0) g.fillText({ 0: 'K', 90: 'D', 180: 'G', 270: 'B' }[d] || d / 10, 0, -62);
      g.restore();
    }
    g.restore();
    g.fillStyle = '#ff9a2a';
    g.fillRect(-2.5, -46, 5, 84);
    g.fillRect(-34, -8, 68, 6);
    g.fillRect(-13, 28, 26, 5);
    g.restore();
  }
  if (K.has('t')) {
    box('t');
    g.fillStyle = '#e8e8e2';
    F(13);
    g.fillText(TL('TURN COORDINATOR'), 100, 34);
    g.fillRect(14, 97, 18, 6);
    g.fillRect(168, 97, 18, 6);
    g.save();
    g.translate(100, 100);
    g.rotate(clamp(a.bank * 0.6, -0.6, 0.6));
    g.fillStyle = '#fff';
    g.fillRect(-58, -3, 116, 6);
    g.fillRect(-3, -20, 6, 24);
    g.beginPath();
    g.arc(0, 0, 9, 0, TAU);
    g.fill();
    g.restore();
    g.fillStyle = '#cfd2cc';
    g.fillRect(52, 146, 96, 20);
    g.fillStyle = '#111';
    g.beginPath();
    g.arc(100 + clamp(a.be * 260, -38, 38), 156, 9, 0, TAU);
    g.fill();
    g.fillRect(86, 146, 2, 20);
    g.fillRect(112, 146, 2, 20);
    g.restore();
  }
  this.sT.needsUpdate = true;
  if (this.ob.hud) {
    const q = this.hc.getContext('2d'),
      G = '#18f06c';
    q.clearRect(0, 0, 320, 256);
    q.fillStyle = q.strokeStyle = G;
    q.lineWidth = 2;
    q.font = '700 19px "Sofia Sans",Arial,sans-serif';
    q.textAlign = 'center';
    q.textBaseline = 'middle';
    if (on) {
      const k = 11.4;
      q.save();
      q.beginPath();
      q.rect(62, 22, 196, 205);
      q.clip();
      q.translate(160, 150);
      q.rotate(-B);
      for (let d = -90; d <= 90; d += 5) {
        const y = (Pt - d) * k;
        if (Math.abs(y) > 200) continue;
        q.beginPath();
        if (d === 0) {
          q.moveTo(-160, y);
          q.lineTo(-26, y);
          q.moveTo(26, y);
          q.lineTo(160, y);
        } else {
          q.setLineDash(d < 0 ? [7, 5] : []);
          q.moveTo(-68, y);
          q.lineTo(-28, y);
          q.moveTo(28, y);
          q.lineTo(68, y);
        }
        q.stroke();
        q.setLineDash([]);
        if (d) q.fillText(Math.abs(d), 84, y);
      }
      q.restore();
      q.beginPath();
      q.arc(160 + clamp((a.be / RAD) * k, -80, 80), 150 + clamp((a.al / RAD) * k, -110, 70), 7, 0, TAU);
      q.moveTo(142, 150);
      q.stroke();
      q.font = '700 24px "Sofia Sans",Arial,sans-serif';
      q.fillText(Math.round(V), 32, 128);
      q.fillText(Math.round(alt), 290, 128);
      q.strokeRect(4, 112, 56, 32);
      q.strokeRect(258, 112, 60, 32);
      q.fillText(String(Math.round(H) % 360).padStart(3, '0'), 160, 12);
      q.font = '700 16px "Sofia Sans",Arial,sans-serif';
      q.fillText('G ' + a.g.toFixed(1).replace('.', ','), 32, 178);
      q.fillText('%' + Math.round(a.thr * 100), 290, 178);
      if (a.ab > 0.3) q.fillText('AB', 290, 200);
      q.fillText('M ' + (a.M || 0).toFixed(2), 32, 200);
      q.fillText('GMAX ' + (a.gp || 1).toFixed(1), 36, 222);
    }
    this.hT.needsUpdate = true;
  }
};
FM.hand = function (g, r, l, w) {
  g.save();
  g.translate(100, 100);
  g.rotate(r);
  g.fillStyle = '#f4f4ee';
  g.beginPath();
  g.moveTo(-18, -w / 2);
  g.lineTo(l * 0.7, -w / 2);
  g.lineTo(l, 0);
  g.lineTo(l * 0.7, w / 2);
  g.lineTo(-18, w / 2);
  g.fill();
  g.fillStyle = '#222';
  g.beginPath();
  g.arc(0, 0, 9, 0, TAU);
  g.fill();
  g.restore();
};
FM.nav = function (g, w, h, H) {
  // uçak haritanın kenarına yaklaşınca yenisi kare kare çizilir
  let M = this.map;
  if (!M || (!M.y && Math.max(Math.abs(this.a.p.x - M.X0 - 17000), Math.abs(this.a.p.z - M.Z0 - 17000)) > 8000)) {
    const c = document.createElement('canvas');
    c.width = c.height = 200;
    c.g = c.getContext('2d');
    c.d = c.g.createImageData(200, 200);
    c.j = 0;
    c.X0 = M ? Math.round(this.a.p.x) - 17000 : -10000;
    c.Z0 = M ? Math.round(this.a.p.z) - 17000 : Math.round(APT[1].z / 2) - 17000;
    if (M) M.y = c;
    else M = this.map = c;
  }
  const Y = M.y || (M.j < 200 ? M : null);
  if (Y) {
    const n = 200,
      { X0, Z0, d } = Y,
      s = Y.j;
    Y.j = Y === M ? n : Math.min(n, s + 8);
    for (let j = s; j < Y.j; j++)
      for (let i = 0; i < n; i++) {
        const x = X0 + (i / n) * 34000,
          z = Z0 + (j / n) * 34000,
          h = FW.ground(x, z),
          y = h > 0 ? Math.max(1, h - FW.taban(x, z)) : -1,
          o = (j * n + i) * 4,
          v = y < 0 || FW.R.gol.some((q) => h === q[4]) ? [12, 44, 78] : y < 120 ? [22, 62, 34] : y < 400 ? [70, 72, 30] : y < 800 ? [96, 62, 28] : [130, 120, 112];
        d.data.set([...v, 255], o);
      }
    if (Y.j >= n) {
      Y.g.putImageData(d, 0, 0);
      Y.d = null;
      M = this.map = Y;
    }
  }
  const { X0, Z0 } = M;
  const a = this.a,
    R = 9000,
    cx = w / 2,
    cy = h * 0.62,
    k = 200 / R;
  g.save();
  g.translate(cx, cy);
  g.rotate(-H * RAD);
  const s = 34000 * k;
  g.drawImage(this.map, (X0 - a.p.x) * k, (Z0 - a.p.z) * k, s, s);
  for (const A of APT) {
    g.fillStyle = '#fff';
    g.fillRect((A.x - a.p.x) * k, (A.z - a.p.z) * k - 2, A.L * k, 4);
    g.strokeStyle = 'rgba(120,220,255,.8)';
    g.setLineDash([5, 4]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo((A.x - a.p.x) * k, (A.z - a.p.z) * k);
    g.lineTo((A.x - 8000 - a.p.x) * k, (A.z - a.p.z) * k);
    g.stroke();
    g.setLineDash([]);
  }
  if (this.rings) {
    g.strokeStyle = '#ff5ad0';
    g.lineWidth = 2.5;
    g.beginPath();
    for (let i = this.ri; i < this.rings.length; i++) g.lineTo((this.rings[i].p.x - a.p.x) * k, (this.rings[i].p.z - a.p.z) * k);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,.6)';
  g.lineWidth = 1.5;
  for (const r of [66, 133]) {
    g.beginPath();
    g.arc(cx, cy, r, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#ffd23a';
  g.beginPath();
  g.moveTo(cx, cy - 13);
  g.lineTo(cx - 9, cy + 9);
  g.lineTo(cx, cy + 4);
  g.lineTo(cx + 9, cy + 9);
  g.fill();
  g.fillStyle = 'rgba(5,6,8,.75)';
  g.fillRect(0, 0, w, 30);
  g.fillRect(0, h - 34, w, 34);
  g.fillStyle = '#fff';
  g.font = '700 17px "Sofia Sans",Arial,sans-serif';
  g.fillText(String(Math.round(H) % 360).padStart(3, '0') + '°', cx, 16);
  const D = this.dest || APT[0];
  g.fillText(D.ic + '  ' + UN.D(DU.acik() ? DU.uzak(D) : Math.hypot(D.x + 380 - a.p.x, D.z - a.p.z)), cx, h - 17);
};

// ---------- hangar ekranı ve başlatma
FM.enter = async function (key) {
  // dünyayı aç
  const L = $('#load');
  if (!GX.D2 || !FW.g) {
    L.style.display = 'flex';
    $('#ld-r').hidden = true;
    $('#ld-t').textContent = 'Uçaklar apronda diziliyor…';
    $('#ld-b').style.transform = 'scaleX(0)';
  }
  try {
    await new Promise((r) => setTimeout(r, 30));
    await FW.build(key || this.key || save.fset.tod || 'gun');
  } catch (e) {
    console.warn(e);
    $('#ld-t').textContent = 'Dünya kurulamadı: ' + ((e && e.message) || e);
    return false;
  }
  L.style.display = 'none';
  FW.g.visible = true;
  this.active = true;
  GX.clearFx();
  AU.scrape(0);
  return true;
};
FM.wind = null;
FM.show = function (id, fit) {
  FM.nU.value = FW.key === 'gece' ? 1 : (FTHEME[FW.key] || 0).al ? 0.35 : 0;
  this.engOff();
  this.drop();
  this.ob = this.build(id, false, fit);
  GX.scene.add(this.ob.g);
  this.a = FP.make(id, fit);
  this.fxReset();
  FP.place(this.a, 175, 262, -Math.PI / 2);
  this.a.gear = this.a.gearT = 1;
  this.st = 'hangar';
  this.on = false;
  this.pw = 0;
  this.wind = this.wind || new GX.T.Vector3();
  FW.follow(175, 262, true);
  this.orb = this.orb && this.st0 === 'hangar' ? this.orb : { a: 2.2, e: 0.14, d: 1, auto: true };
  this.st0 = 'hangar';
  this.slow = 1;
  this.apply(0);
  HK.run('show', id);
};
FM.start = function (mode) {
  // dünya seçilen rotaya uymuyorsa önce o kurulur, sonra uçuş başlar
  HR.okul(mode === 'okul');
  if (!HR.uygun()) {
    HR.apply().then((ok) => ok && this.start(mode));
    return;
  }
  const T = GX.T,
    id = mode === 'okul' ? 'c172' : save.plane;
  this.mode = mode;
  this.cmp = false;
  if (FW.wx !== save.fset.wx) FW.set(FW.key);
  this.home = false;
  this.show(id, mode === 'okul' ? factory(id) : null);
  this.st0 = '';
  SY.reset(this.a);
  OTO.reset();
  this.fuW = {};
  if (GX.q !== 'low') this.park();
  else if (this.pk) this.pk.visible = false;
  const a = this.a,
    A = APT[mode === 'inis' ? 1 : 0];
  this.on = true;
  this.t = 0;
  this.ft = 0;
  this.pay = 0;
  this.tw = 1;
  this.view = 0;
  this.lk = { x: 0, y: 0 };
  this.ap = null;
  FM.nU.value = FW.key === 'gece' ? 1 : (FTHEME[FW.key] || 0).al ? 0.35 : 0;
  this.rings = null;
  this.dest = mode === 'sefer' || mode === 'inis' ? APT[1] : APT[0];
  this.done = false;
  this.ringG && FW.g.remove(this.ringG);
  this.ringG = null;
  // rüzgâr ve sarsıntı: havanın kendisinden gelir, uçuş planından elle de verilebilir
  const W = FW.W,
    fs = save.fset,
    gv = mode === 'gorev' || mode === 'okul',
    w = gv || fs.rk < 0 ? W.rz : fs.rk / 1.944,
    yn = { on: [-1, 0], arka: [1, 0], sol: [0, 1], sag: [0, -1] }[gv ? '' : fs.ry];
  this.wp = W.tb;
  if (!gv && fs.tb !== 'oto') this.wp = { yok: 0, az: 0.6, cok: 2 }[fs.tb] || 0;
  this.zk = gv ? (fs.pro ? 2 : 1) : fs.pro ? 2 : fs.arc ? 0 : 1; // 0 arcade, 1 normal, 2 gerçekçi
  if (!this.zk) this.wp *= 0.25;
  if (yn) this.wind.set(yn[0] * w, 0, yn[1] * w);
  else this.wind.set(-w * 0.75, 0, w * (w > 2 ? 0.62 : 0.2));
  this.a.mu = gv ? 1 : W.mu || 1;
  this.a.zk = this.zk;
  this.gu = new T.Vector3();
  this.tut = 0;
  this.msgT = 0;
  this.co = 9999;
  this.landed = 0;
  this.said = {};
  if (mode === 'halka') this.mkRings();
  this.lights = true;
  IN.k = {};
  this.stick.x = this.stick.y = this.lk.x = this.lk.y = 0;
  FHUD.reset();
  this.tkN = 0;
  if (HK.run('start', mode)) return; // görev kendi başlangıcını kurduysa true döner
  if (mode === 'inis') {
    a.on = true;
    a.eng = 0.5;
    a.thr = 0.45;
    this.pw = 3;
    FP.place(a, A.x + 380 - 5000, A.z + 60, 0, A.y + 5000 * Math.tan(3 * RAD) + a.S.gh, a.P.vs0 * 1.45);
    a.flap = a.flapT = 0.5;
    a.air = 5;
    a.gearT = a.gear = 1;
    FW.follow(a.p.x, a.p.z, true);
    this.fly();
    SY.airborne();
    this.radio('Kule', this.cs() + ', ' + A.city + ' Kule, rüzgâr ' + this.wtxt() + ', pist 09, iniş serbest.');
    return;
  }
  this.board();
};
FM.mkRings = function () {
  const T = GX.T,
    P = [
      [4600, 150, 0],
      [6000, 260, -500],
      [7300, 380, -1700],
      [8200, 420, -3200],
      [8000, 300, -4800],
      [6800, 260, -6000],
      [5200, 240, -6500],
      [3400, 220, -6200],
      [2000, 210, -5000],
      [700, 200, -3900],
      [-900, 190, -3200],
      [-2500, 180, -2300],
      [-3700, 170, -1200],
      [-4300, 160, -200],
    ];
  // halkalar arazinin ve engellerin üstünde, tırmanılabilir eğimde kalır; dağ varsa parkur öbür yana kurulur
  const y0 = APT[0].y,
    kur = (s) => {
      const H = P.map(([x, h, z], i) => {
        const q = P[Math.min(P.length - 1, i + 1)];
        let g = 0;
        for (let k = 0; k < 1; k += 0.1) {
          const X = lerp(x, q[0], k),
            Z = lerp(z, q[2], k) * s;
          g = Math.max(g, FW.ground(X, Z) + 70);
          for (const o of FW.ob) if (Math.abs(X - o[0]) < o[2] + 40 && Math.abs(Z - o[1]) < o[2] + 40) g = Math.max(g, o[3] + 60);
        }
        return Math.max(FW.ground(x, z * s) + h * 0.8, y0 + 164, g);
      });
      for (let k = 0; k < 2; k++)
        for (let i = P.length - 2; i >= 0; i--) H[i] = Math.max(H[i], H[i + 1] - Math.hypot(P[i][0] - P[i + 1][0], P[i][2] - P[i + 1][2]) * 0.085);
      return { s, H };
    };
  let K = kur(-FW.R.zs);
  if (K.H[0] - y0 > 260) {
    const o = kur(FW.R.zs);
    if (o.H[0] < K.H[0]) K = o;
  }
  this.rings = P.map(([x, , z], i) => ({ p: new T.Vector3(x, K.H[i], z * K.s), ok: 0 }));
  this.ri = 0;
  const g = (this.ringG = new T.Group()),
    G = new T.TorusGeometry(46, 3.2, 10, 40);
  this.rings.forEach((r, i) => {
    const n = this.rings[Math.min(i + 1, P.length - 1)].p,
      b = this.rings[Math.max(0, i - 1)].p;
    r.d = n.clone().sub(b).setY(0).normalize();
    r.m = new T.Mesh(G, new T.MeshBasicMaterial({ color: '#ff8a1e', fog: false, transparent: true, opacity: 0.9 }));
    r.m.position.copy(r.p);
    r.m.lookAt(r.p.clone().add(r.d));
    g.add(r.m);
  });
  FW.g.add(g);
};

// ---------- biniş: aprondan yürü, merdiveni çık, kabine bak, koltuğa otur
FM.board = function () {
  const S = this.ob.S,
    T = GX.T,
    e = BV(S.eye),
    V = (x, y, z) => new T.Vector3(x, y, z),
    gy = -S.gh + 1.68,
    K = [];
  this.st = 'board';
  this.inside = false; // ikinci uçuşta biniş yine dışarıda başlasın
  this.bt = 0;
  this.pw = 0;
  if (this.ob.stair) this.ob.stair.visible = true;
  const k = (t, p, l, o) => K.push(Object.assign({ t, p, l }, o));
  const L = S.len;
  if (S.cb) {
    const D = S.door,
      C = S.cb,
      dx = D.c[0],
      fl = D.fl,
      dz = -D.c[1],
      H = S.gh + fl,
      n = Math.max(3, Math.round(H / 0.21)),
      sl = 0.55 + (n - 1) * 0.27 + 0.7,
      B = CBN[this.a.id],
      hd = fl + Math.min(1.66, B.h - 0.1),
      aft = dx < C.x0,
      up = !!B.up,
      df = Math.max(9, L * 0.42);
    k(0, V(dx + (up ? 16 : L * 0.42), gy, dz - sl - L * (up ? 0.16 : 0.22)), V(-L * 0.1, 0.3, 0));
    void df;
    k(3.4, V(dx + L * 0.12, gy, dz - sl - 3.2), V(dx - 2, 0.4, 0));
    k(5.6, V(dx, gy, dz - sl), V(dx, fl + 1.2, 0), { step: 1 });
    const u = 1.2 + H * 0.95;
    const hq = Math.min(hd, fl + D.h - 0.24),
      T1 = 1.3 * Math.max(1, -dz / 1.85);
    k(5.6 + u, V(dx, hq, dz - 0.5), V(dx, hq - 0.15, 3), { step: 2 });
    const t = 5.6 + u + T1 - 1.3;
    k(t + 1.3, V(dx, hd - 0.06, 0), V(dx - 1.5, hd - 0.12, 2), { inn: 1, led: T1 * (1 - 0.42 / (0.5 - dz)) });
    const w = aft ? 1 : -1;
    k(t + 2.7, V(dx + w * 0.7, hd - 0.06, 0), V(dx + w * 9, hd - 0.4, 0.1));
    if (aft) {
      k(t + 4.2, V(dx + 1.5, hd - 0.04, 0), V(dx + 9, hd - 0.3, -0.1), { ding: 1 });
      k(t + 6.6, V(e.x - 1.9, hd - 0.04, 0), V(e.x + 2, e.y - 0.1, 0.05));
    } else {
      k(t + 4.5, V(dx - 1.3, hd - 0.06, 0), V(dx - 9, hd - 0.45, -0.2), { ding: 1 });
      if (up) {
        k(t + 6, V(dx - 2.4, hd - 0.04, 0.1), V(dx - 9, hd - 0.3, 0.6));
        k(t + 6.01, V(e.x - 1.7, e.y + 0.32, 0), V(e.x + 2, e.y - 0.12, 0.05), { cut: 1 });
        this.radio('Kabin', 'Kokpit üst katta kaptan, merdivenden yukarı.');
      } else k(t + 6, V(dx - 0.6, hd - 0.06, 0), V(dx + 2.5, hd - 0.2, 0.3));
    }
    k(t + 7.4, V(e.x - 1.15, Math.min(up ? 99 : hd - 0.1, e.y + 0.32), 0), V(e.x + 2, e.y - 0.15, 0.1));
    k(t + 8.6, V(e.x - 0.42, e.y + 0.2, 0), V(e.x + 1.5, e.y - 0.45, 0));
    k(t + 9.8, e.clone(), V(e.x + 2, e.y - 0.34, e.z + 0.25), { belt: 1 });
    this.dT = [4.2, 5.8];
  } else if (S.canopy) {
    const yl = L > 14,
      z0 = yl ? -2.5 : -1.55;
    k(0, V(L * 0.75, gy, -L * 0.6), V(0, 0.2, 0));
    k(3, V(e.x + 2.8, gy, yl ? -5.2 : -3.4), V(e.x, e.y - 0.3, 0));
    k(4.6, V(e.x + 0.1, gy, z0 - 0.5), V(e.x + 0.4, e.y - 0.6, 0), { step: 1 });
    const u = 1 + Math.max(0, e.y + 0.7 - gy) * 0.8;
    k(4.6 + u, V(e.x, e.y + (yl ? 1 : 0.75), z0 + (yl ? 1 : 0.45)), V(e.x + 0.5, e.y - 0.7, 0), { step: 2, inn: 0.2 });
    k(6 + u, V(e.x - 0.05, e.y + 0.55, -0.1), V(e.x + 1.2, e.y - 0.7, 0), {});
    k(7.4 + u, e.clone(), V(e.x + 2, e.y - 0.38, 0), { belt: 1 });
    this.dT = [2.6, 4.4];
    this.dC = 7.0 + u;
  } else {
    const D = S.door,
      dz = -D.c[1];
    k(0, V(L * 0.75, gy, -L * 0.72), V(0, 0.2, 0));
    k(2.8, V(1.9, gy, -3.6), V(0, 0, 0));
    k(4.6, V(D.c[0] - 0.15, gy, dz - 1.25), V(D.c[0] + 0.3, e.y - 0.2, 0));
    k(6.0, V(D.c[0] - 0.05, Math.max(gy, e.y + 0.05), dz - 0.42), V(e.x + 0.8, e.y - 0.45, 0.2), { inn: 1 });
    k(7.4, e.clone(), V(e.x + 2, e.y - 0.34, 0.15), { belt: 1 });
    this.dT = [3.0, 4.4];
    this.dC = 6.4;
  }
  this.K = K;
  this.fl2 = 0;
  this.stp = 0;
  for (const q of K) q.f = 0;
  this.radio('Yer', 'Kaptan, dış kontrol tamam. Takozlar takılı, yakıt ' + fmt(this.a.fu) + ' kilo.');
  FHUD.mode('board');
};
FM.boardStep = function (dt) {
  const K = this.K,
    t = (this.bt += dt),
    n = K.length;
  let i = 0;
  while (i < n - 2 && K[i + 1].t < t) i++;
  {
    const c = K.find((q) => q.cut),
      f = $('#f-fade');
    f.style.opacity = c ? clamp(1.25 - Math.abs(t - c.t) * 2.2, 0, 1) : 0;
  }
  const A = K[i],
    B = K[i + 1],
    u = clamp((t - A.t) / (B.t - A.t), 0, 1),
    P0 = A.cut ? A : K[Math.max(0, i - 1)],
    P3 = B.cut || (K[i + 2] || {}).cut ? B : K[Math.min(n - 1, i + 2)],
    cr = (a, b, c, d) => {
      const q = u * u,
        w = q * u;
      return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * q + (3 * b - a - 3 * c + d) * w);
    },
    f = (k, x) => cr(P0[k][x], A[k][x], B[k][x], P3[k][x]),
    straight = B.step === 2;
  if (!this.cp) {
    this.cp = new GX.T.Vector3();
    this.cl = new GX.T.Vector3();
  }
  for (const x of ['x', 'y', 'z']) {
    this.cp[x] = straight ? lerp(A.p[x], B.p[x], u) : f('p', x);
    this.cl[x] = f('l', x);
  }
  const mv = A.p.distanceTo(B.p) / (B.t - A.t),
    wk = clamp(mv / 1.2, 0, 1) * (i < n - 2 ? 1 : 0);
  this.stp += dt * (1.5 + mv * 0.35);
  this.cp.y += Math.abs(Math.sin(this.stp * Math.PI)) * 0.045 * wk;
  if (Math.floor(this.stp) !== this.fl2) {
    this.fl2 = Math.floor(this.stp);
    if (wk > 0.25) FS.step(B.step === 2);
  }
  for (const q of K)
    if (!q.f && t >= q.t - (q.led || (q.inn ? (q.inn < 1 ? q.inn : 0.75) : 0))) {
      q.f = 1;
      if (q.inn) this.inside = true;
      if (q.ding) {
        FS.ding(true);
        this.radio('Kabin', 'Kabin hazır, ' + this.a.P.pax + ' yolcu. Boarding completed.');
      }
      if (q.belt) {
        AU.click();
        AU.metal(0.2);
      }
    }
  const O = this.ob,
    op = sstep(this.dT[0], this.dT[1], t) * (this.dC ? 1 - sstep(this.dC, this.dC + 1.2, t) : 1);
  if (O.can) O.can.rotation.z = op * 0.55;
  else if (O.door) O.door.rotation.y = -op * (O.S.cb ? (O.S.door.c[0] < O.S.cb.x0 ? 2.2 : 2.6) : 1.25) * -1;
  if (!this.dS && t > this.dT[0]) {
    this.dS = 1;
    FS.clunk();
  }
  if (t >= K[n - 1].t + 0.4) this.seat();
};
FM.seat = function () {
  this.st = 'kontak';
  $('#f-fade').style.opacity = 0;
  this.dS = 0;
  this.inside = true;
  this.view = 0;
  const O = this.ob;
  if (O.can) O.can.rotation.z = 0;
  if (O.door) O.door.rotation.y = 0;
  if (O.stair) O.stair.visible = false;
  FHUD.mode('kontak');
  SY.begin();
};
FM.taxi = function () {
  if (this.a.P.heli) return this.lineup(); // helikopter pist aramaz, H işaretinden kalkar
  this.st = 'taksi';
  this.a.flapT = this.a.P.id === 'f16' ? 0 : 0.35;
  const P = [
    [175, 262],
    [175, 200],
    [172, 140],
    [150, 113],
    [110, 110],
    [78, 109],
    [61, 98],
    [60, 70],
    [62, 26],
    [74, 7],
    [100, 1],
    [130, 0],
  ];
  this.tp = new GX.T.CatmullRomCurve3(
    P.map(([x, z]) => new GX.T.Vector3(x, 0, z)),
    false,
    'centripetal',
  );
  this.tL = this.tp.getLength();
  this.ts = 0;
  this.tv = 0;
  FHUD.mode('taksi');
  this.a.park = false;
  this.radio('Yer', this.cs() + ', ' + APT[0].city + ' Yer, pist 09 bekleme noktasına taksi Alfa, QNH 1013.');
};
FM.taxiStep = function (dt) {
  const a = this.a,
    end = this.tL - this.ts,
    i = this.ts / this.tL,
    p = this.tp.getPointAt(clamp(i, 0, 1)),
    q = this.tp.getPointAt(clamp(i + 3 / this.tL, 0, 1)),
    h0 = a.hdg,
    h = i > 0.985 ? 0 : Math.atan2(q.z - p.z, q.x - p.x),
    tv = Math.min(12, Math.sqrt(2 * 1.6 * Math.max(0, end)), 4.5 + 8 / (1 + Math.abs(wrap(h - h0)) * 30));
  this.tv += clamp(tv - this.tv, -2.2 * dt, 1.7 * dt);
  this.ts += Math.max(this.tv, 0.3) * dt;
  const nh = h0 + wrap(h - h0) * damp(3.2, dt);
  FP.place(a, p.x, p.z, nh);
  a.v.multiplyScalar(0);
  a.v.set(Math.cos(nh) * this.tv, 0, Math.sin(nh) * this.tv);
  a.spd = a.V = this.tv;
  a.gnd = true;
  a.thr = 0.1;
  a.flap += clamp(a.flapT - a.flap, -dt * 0.28, dt * 0.28);
  a.sx = clamp(wrap(h - h0) * 2, -1, 1);
  a.eng = lerp(a.eng, 0.24, damp(1, dt));
  a.p.y += (Math.sin(GX.time * 7) * 0.006 * this.tv) / 10;
  if (this.ts >= this.tL - 0.4) this.lineup();
};
FM.lineup = function () {
  const a = this.a;
  if (a.P.heli) {
    const H = FP.hpad(APT[0]);
    FP.place(a, H.x, H.z, 0);
  } else FP.place(a, 130, 0, 0);
  a.v.set(0, 0, 0);
  a.thr = 0;
  a.sx = 0;
  a.on = true;
  a.flap = a.flapT = a.P.id === 'f16' ? 0 : 0.35;
  this.pw = 3;
  a.park = true;
  SY.airborne();
  this.fly();
  this.radio('Kule', this.cs() + ', ' + APT[0].city + ' Kule, rüzgâr ' + this.wtxt() + (a.P.heli ? ', H noktasından kalkış serbest.' : ', pist 09, kalkış serbest.'));
};
// çağrı adı: tescilin son üç harfi; rüzgâr: yön / knot
FM.cs = function () {
  const r = regOf(this.mode === 'okul' ? 'c172' : this.a.id);
  return r.replace('-', ' ');
};
FM.wtxt = function () {
  const w = this.wind,
    d = Math.round(((((Math.atan2(-w.x, w.z) / RAD) % 360) + 360) % 360) / 10) * 10 || 360;
  return String(d).padStart(3, '0') + ' dereceden ' + Math.round(w.length() * 1.944) + ' knot';
};
FM.fly = function () {
  this.st = 'uc';
  this.inside = true;
  const O = this.ob;
  if (O.stair) O.stair.visible = false;
  if (O.can) O.can.rotation.z = 0;
  if (O.door) O.door.rotation.y = 0;
  FHUD.mode('uc');
  this.gs = 0;
  if (save.seen.sinema) this.view = 5;
};
FM.radio = function (w, t) {
  FHUD.radio(w, t);
  FS.say(t, w === 'Uçak' ? 'co' : '');
};
FM.skip = function () {
  if (this.st === 'board') {
    this.seat();
  } else if (this.st === 'kontak') {
    SY.all();
    this.a.on = true;
    this.a.eng = 0.12;
    this.pw = 3;
    this.lineup();
  } else if (this.st === 'taksi') this.lineup();
};

// ---------- her kare
FM.input = function (dt) {
  const K = (n) => (IN.k[keyOf(n)] ? 1 : 0),
    k = IN.k,
    a = this.a,
    s = this.stick,
    inv = save.fset.inv ? -1 : 1,
    I = {
      x: 0,
      y: 0,
      as: save.fset.pro ? 0 : 1,
      rud: K('yr') - K('yl'),
      brake: K('brake') || this.tb ? 1 : 0,
      trim: K('tup') - K('tdn') + (this.tt || 0),
    };
  const kx = clamp(K('rr') + (k.ArrowRight ? 1 : 0) - K('rl') - (k.ArrowLeft ? 1 : 0), -1, 1),
    ky = clamp(K('pup') + (k.ArrowDown ? 1 : 0) - K('pdn') - (k.ArrowUp ? 1 : 0), -1, 1);
  if (s.on) {
    I.x = s.x;
    I.y = s.y * inv;
  } else {
    this.kx = lerp(this.kx || 0, kx, damp(kx ? (save.fset.pro ? 3.5 : 7) : 9, dt));
    this.ky = lerp(this.ky || 0, ky * inv, damp(ky ? 3.5 : 8, dt));
    if (Math.abs(this.kx) < 0.01) this.kx = 0;
    if (Math.abs(this.ky) < 0.01) this.ky = 0;
    I.x = this.kx;
    I.y = this.ky;
    if (this.mouse && !kx && !ky) {
      const q = (v) => Math.sign(v) * Math.pow(Math.max(0, Math.abs(v) - 0.04) / 0.96, 1.5);
      I.x = save.fset.pro ? q(clamp(IN.mx * save.set.msens, -1, 1)) : clamp(IN.mx * save.set.msens * 1.15, -1, 1);
      I.y = q(clamp(IN.my * save.set.msens, -1, 1)) * inv;
    }
  }
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected && g.axes.length > 1) : null;
  if (gp) {
    const d = (v) => (Math.abs(v) > 0.1 ? v : 0),
      b = (i) => (gp.buttons[i] ? gp.buttons[i].value : 0);
    if (d(gp.axes[0]) || d(gp.axes[1])) {
      I.x = d(gp.axes[0]);
      I.y = d(gp.axes[1]) * inv;
    }
    if (gp.axes.length > 3 && !this.lt) {
      const lx = d(gp.axes[2]),
        ly = d(gp.axes[3]);
      if (lx || ly || this.lg) {
        this.lk.x = clamp(lx * 2, -2.6, 2.6);
        this.lk.y = clamp(-ly, -1, 1);
      }
      this.lg = lx || ly ? 1 : 0;
    }
    a.thr = clamp(a.thr + (b(7) - b(6)) * dt * 0.6, 0, 1);
    if (b(0) > 0.5) I.brake = 1;
    I.rud += b(5) - b(4);
    const e = (i, f) => {
      const v = b(i) > 0.5;
      if (v && !(this.gb || (this.gb = {}))[i]) f();
      (this.gb || (this.gb = {}))[i] = v;
    };
    e(2, () => this.act('gear'));
    e(3, () => this.act('flap'));
    e(1, () => this.act('cam'));
    e(12, () => this.act('ap'));
    e(13, () => this.act('park'));
    e(9, () => UI.fpause(!GM.paused));
  }
  const sn = this.ob.fi.sens / 100;
  I.x = clamp(I.x * sn, -1, 1);
  I.y = clamp(I.y * sn, -1, 1);
  // Pistte dururken W "ileri" demektir: yeni oyuncu gaz tuşunu aramasın (pro ayarında ve havada W burun indirir)
  if (!a.gnd) this.kalkti = 1;
  else if (a.spd < 3) this.kalkti = 0;
  const wgaz = a.gnd && !a.P.heli && !this.kalkti && !save.fset.pro && (K('pdn') || k.ArrowUp) && !this.ap;
  if (wgaz) I.y = 0;
  if (this.st === 'uc' && a.gnd && !a.P.heli && !this.kalkti && !this.ap && this.mode !== 'okul') {
    this.gzT = a.thr < 0.15 && a.spd < 3 ? (this.gzT || 0) + dt : 0;
    if (this.gzT > 3) {
      this.gzT = -7;
      FHUD.hint('GAZ VER', document.body.classList.contains('touch') ? 'Sağdaki gaz kolunu yukarı it' : 'Bu tuşu basılı tut: ' + FHUD.key('pdn'), 5);
    }
    const v = a.P.vs;
    if (a.spd > v * 0.95 && a.thr > 0.5) {
      if (!this.kkT) FHUD.hint('KALK', document.body.classList.contains('touch') ? 'Çubuğu yavaşça aşağı çek' : 'Burnu kaldır, bu tuşu basılı tut: ' + FHUD.key('pup'), 5);
      this.kkT = 1;
    } else if (a.spd < 3) this.kkT = 0;
  }
  if (K('up') || wgaz) a.thr = Math.min(1, a.thr + dt * 0.55);
  if (K('dn')) a.thr = Math.max(0, a.thr - dt * 0.7);
  a.revT = a.gnd && a.rig.E.k !== 'e' && !(a.rig.E.k === 'b') && (K('rev') || this.trv || this.otR) && !a.P.heli ? 1 : 0;
  if (a.P.heli) {
    if (a.park && a.thr > 0.3) a.park = false;
    if (OTO.on() && !this.ap && !a.P.fix) {
      // tekerleri hız ve yüksekliğe göre kendisi toplar
      if (a.agl > 35 && a.spd > 24) OTO.tek(a, 0);
      else if (a.agl < 30 || a.spd < 18) OTO.tek(a, 1);
    }
    return I;
  }
  this.inisModu(dt, I, K('up') || (gp && gp.buttons[7] && gp.buttons[7].value > 0.5 ? 1 : 0));
  if (a.revT) {
    this.rvOn = 1;
    a.thr = Math.max(a.thr, 0.7);
    if (a.spd < 14) {
      a.revT = this.otR = 0;
      a.thr = 0;
    }
  } else if (this.rvOn) {
    this.rvOn = 0;
    if (!(this.im && this.im.by)) a.thr = 0;
  }
  if (this.st === 'uc' && !this.ap) OTO.step(I);
  if (a.park && a.thr > 0.6 && a.gnd && !this.pkw) {
    this.pkw = 1;
    this.radio('Uçak', 'Parking brake');
    FHUD.hint(TL('PARKING BRAKE SET'), 'Park frenini bırak: ' + FHUD.key('park', TL('P.BRK')), 4);
  }
  if (a.thr < 0.4) this.pkw = 0;
  return I;
};
// yakınlaştırma: f < 1 yaklaşır. Dışarıdan bakışta kamera uçağa yaklaşır ya da uzaklaşır, içeride göz odaklanır.
FM.yakin = function (f) {
  if (this.st === 'hangar') {
    const o = this.eo ? this.eorb : this.orb;
    o.auto = false;
    o.d = clamp(o.d * f, 0.45, 1.8);
    return;
  }
  if (this.st === 'board') return;
  if (this.view === 1 || this.view === 8) this.zdT = clamp((this.zdT || 1) * f, 0.45, 3.5);
  else this.zT = clamp((this.zT || 1) * f, 0.2, 1.3);
  const e = $('#f-zm');
  e.textContent = (1 / (this.view === 1 || this.view === 8 ? this.zdT : this.zT)).toFixed(1).replace('.', ',') + '×';
  e.classList.add('on');
  clearTimeout(this.zmt);
  this.zmt = setTimeout(() => e.classList.remove('on'), 900);
};
// kamera, normal oyunlardaki gibi: parmak ya da fare hangi yöne giderse görüş o yöne döner. Dışarıdan bakışta tam tur atar.
FM.bak = function (dx, dy) {
  const k = (save.set.ksens || 1) * 0.0062 * (420 / clamp(Math.min(innerWidth, innerHeight), 320, 900)) * (this.view === 1 || this.view === 8 ? 1 : Math.min(1, this.zm || 1)),
    ic = this.st !== 'board' && (this.view === 0 || this.view === 4);
  this.lk.x += dx * k;
  this.lk.x = ic ? clamp(this.lk.x, -2.7, 2.7) : wrap(this.lk.x);
  this.lk.y = clamp(this.lk.y - dy * k * 0.8, -1.2, 1.2);
};
// bırakılan görüş olduğu yerde kalır; uçağı yeniden yönlendirmeye başlayınca yumuşakça öne döner
FM.bakDon = function (dt) {
  const l = this.lk;
  if (this.lt) {
    this.lkt = this.lkr = 0;
    return;
  }
  this.lkt = (this.lkt || 0) + dt;
  const s = this.stick,
    yon = Math.abs(s.x) + Math.abs(s.y) > 0.2 || Math.abs(this.kx || 0) + Math.abs(this.ky || 0) > 0.3;
  if (!l.x && !l.y) this.lkr = 0;
  else if (this.lkr || (yon && this.lkt > 1)) {
    this.lkr = 1;
    const k = 1 - damp(3.5, dt);
    l.x *= k;
    l.y *= k;
    if (Math.abs(l.x) + Math.abs(l.y) < 0.01) l.x = l.y = this.lkr = 0;
  }
};
// ---------- otomatik işler: park freni, tekerlekler, flaplar, ters itki. Oyuncu lövye ve gazla ilgilenir.
// Elle basılan şeye bir süre karışmaz (el[k]: oyun saatiyle ne zamana kadar).
const OTO = {
  el: {},
  on: () => save.fset.oto && !save.fset.pro,
  elle(k) {
    this.el[k] = FM.t + 40;
  },
  bos(k) {
    return !(this.el[k] > FM.t);
  },
  reset() {
    this.el = {};
    this.in = 0;
    FM.otR = 0;
    FM.im = null; // önceki uçuşun inişi yeni kalkışa karışmasın
  },
  tek(a, v, z) {
    if (a.P.fix || a.gearT === v || (!z && !this.bos('gear'))) return;
    a.gearT = v;
    FS.motor();
    setTimeout(() => FS.clunk(), 2800);
  },
  flap(a, v, z) {
    if (Math.abs(a.flapT - v) < 0.01 || (!z && !this.bos('flap'))) return;
    a.flapT = v;
    FS.motor();
  },
  step(I) {
    const a = FM.a,
      vs = a.P.vs,
      r = a.V / vs;
    if (!this.on() || a.crash) {
      FM.otR = 0;
      return;
    }
    // görevin istediği konum her şeyden önce gelir
    const M = typeof GV !== 'undefined' && GV.M && !GV.M.bit ? GV.M : null,
      g = M && M.G[M.i] && M.G[M.i].oto;
    if (g) {
      if ('g' in g) this.tek(a, g.g, 1);
      if ('f' in g) this.flap(a, g.f, 1);
      if (!a.gnd) return;
    }
    if (a.gnd) {
      if (a.park && a.thr > 0.12 && this.bos('park')) {
        a.park = false;
        AU.metal(0.15);
      }
      const im = FM.im;
      FM.otR = FM.tdA && im && !im.by && im.t > 0.7 && a.spd > 24 && !JET(a.id) && 'jt'.includes(a.rig.E.k) ? 1 : 0;
      if (a.spd < 4 && !(a.thr > 0.5)) {
        this.in = 0;
        if (a.id !== 'f16') this.flap(a, 0.35); // bir sonraki kalkış
      }
      return;
    }
    FM.otR = 0;
    const A = APT.reduce((x, y) => (Math.hypot(x.x + 600 - a.p.x, x.z - a.p.z) < Math.hypot(y.x + 600 - a.p.x, y.z - a.p.z) ? x : y)),
      D = Math.hypot(A.x + 600 - a.p.x, A.z - a.p.z),
      h = a.p.y - A.y,
      sak = a.thr < 0.8 && a.v.y < 1.5;
    // yaklaşma: meydana yakın, alçak, yavaş ve tırmanmıyor (ya da nerede olursa olsun yere iyice yaklaşmış)
    if (!this.in) {
      if (a.air > 6 && sak && ((D < 7500 && h < 620 && r < 2.05 && a.v.y < -0.5) || (a.agl < 110 && r < 1.7 && a.v.y < -1 && a.thr < 0.5))) this.in = 1;
    } else if ((a.thr > 0.85 && a.v.y > 2.5 && a.agl > 25) || r > 2.35) this.in = 0;
    if (this.in) {
      if (r < 2 || D < 4500 || a.agl < 120) this.tek(a, 1);
      if (r > 2.25) this.flap(a, 0);
      else if (r < 1.6) this.flap(a, 1);
      else if (r < 1.85 && a.flapT < 0.6) this.flap(a, 0.65);
      else if (r < 2.1 && a.flapT < 0.3) this.flap(a, 0.35);
      // gaz kesik ama uçak hâlâ hızlıysa hava freni yardım eder
      if (!a.P.fix && a.thr < 0.08 && r > 1.62 && a.agl > 25) I.brake = 1;
    } else {
      if (a.agl > 22 && a.v.y > 1) this.tek(a, 0);
      if (a.agl > 80 && r > 1.4) this.flap(a, 0);
      else if (a.agl > 60 && r > 1.22 && a.flapT > 0.4) this.flap(a, 0.35);
    }
  },
};
// tekerler piste değince iniş başlar: gaz açık kalsa da kendiliğinden kesilir, frenler tutar, uçak durur.
// Yeniden kalkmak isteyen gaza tekrar basar (tuşu bırakıp yeniden basmak ya da gaz kolunu yeniden itmek).
FM.inisModu = function (dt, I, up) {
  const a = this.a;
  a.oturt = 0;
  if (!a.gnd) {
    if (a.air > 1.2 || !this.im || this.im.by) {
      this.im = null;
      return;
    }
    // kısa sekme: gaz kesik kalsın
    a.thr = Math.max(0, Math.min(a.thr, this.im.th) - dt * 1.5);
    this.im.th = a.thr;
    a.oturt = this.im.t > 0.15 ? 1 : 0;
    return;
  }
  if (!this.tdA || this.st !== 'uc' || this.ap || a.crash) return;
  if (GV.M && !GV.M.bit && GV.M.m.id === 'dokun' && GV.M.n.d < 3) return; // dokun-kalk görevi
  if (!this.im) {
    this.im = { t: 0, up, th: a.thr, k: 0, by: 0 };
    this.gazEl = 0;
    this.gazLo = null;
  }
  const m = this.im;
  if (m.by) return;
  m.t += dt;
  if (!up) m.up = 0;
  // bilinçli yeni gaz: pas geç
  if ((up && !m.up) || this.gazEl) {
    m.g = (m.g || 0) + dt;
    if (m.g > 0.35 && a.spd > a.P.vs * 0.45) {
      m.by = 1;
      a.thr = 1;
      FHUD.hint('PAS GEÇ', 'Tam gaz, yeniden havalan', 3);
      return;
    }
  } else m.g = 0;
  if (m.t > 1 && a.spd < 3) {
    m.by = 1; // durdu: ara duraklı görevlerde yeniden kalkılabilir
    a.thr = 0;
    return;
  }
  if (m.t < 0.15) return;
  a.thr = Math.max(0, Math.min(a.thr, m.th) - dt * 2.4 * m.t);
  m.th = a.thr;
  a.oturt = 1;
  if (a.revT && !this.otR) return;
  I.brake = Math.max(I.brake, sstep(0.3, 1.6, m.t) * (a.spd < 14 ? 1 : 0.75));
  if (!m.k) {
    m.k = 1;
    FHUD.hint('TEKERLER YERDE', 'Gaz kesildi, frenler tutuyor', 3);
  }
  // burun pistin ortasına bakar: araba gibi gezilmez
  const A = this.onRwy(a.p);
  if (A && !save.fset.pro) {
    const h = a.F.x > 0 ? 0 : Math.PI,
      s = a.F.x > 0 ? 1 : -1;
    I.x = clamp(I.x * 0.35 + clamp(wrap(h - a.hdg) * 2.4 - (a.p.z - A.z) * s * 0.012 - a.v.z * s * 0.1, -0.8, 0.8), -1, 1);
  } else I.x *= clamp(a.spd / 25, 0.2, 1);
};
FM.act = function (k) {
  const a = this.a;
  if (!a || !this.on) return;
  if (HK.run('act', k)) return;
  if (k === 'cam') {
    const n = this.ob.S.cb ? 5 : 4;
    this.view = (this.view + 1) % n;
    this.lk = { x: 0, y: 0 };
    this.gorYaz();
    return;
  }
  if (/^v\d/.test(k)) {
    const n = +k[1] - 1;
    if (n < 4 || this.ob.S.cb) {
      this.view = n;
      this.lk = { x: 0, y: 0 };
    }
    return;
  }
  if (a.P.heli && /^(flap|flapu|rev)$/.test(k)) {
    AU.deny();
    return;
  }
  if (k === 'gear' || k === 'park') OTO.elle(k);
  if (k === 'flap' || k === 'flapu') OTO.elle('flap');
  if (SY.act(k)) return;
  if (this.st !== 'uc') return;
  if (k === 'max') {
    a.thr = 1;
    if (this.im && a.gnd && a.spd > a.P.vs * 0.45) this.im.by = 1; // TOGA: pas geç
    return;
  }
  if (k === 'idle') {
    a.thr = 0;
    return;
  }
  if (k === 'flapu') {
    const L = [0, 0.35, 0.65, 1],
      i = L.findIndex((v) => v >= a.flapT - 0.01);
    a.flapT = L[Math.max(0, i - 1)];
    FS.motor();
    return;
  }
  if (k === 'gear' && !a.P.fix) {
    if (a.gnd && a.gearT) {
      AU.deny();
      return;
    }
    a.gearT = a.gearT ? 0 : 1;
    FS.motor();
    setTimeout(() => FS.clunk(), 2800);
  }
  if (k === 'flap') {
    a.flapT = a.flapT < 0.2 ? 0.35 : a.flapT < 0.6 ? 0.65 : a.flapT < 0.9 ? 1 : 0;
    FS.motor();
  }
  if (k === 'tw') {
    this.tw = this.tw > 1 ? 1 : 4;
    UI.toast(this.tw > 1 ? 'Zaman ×4' : 'Zaman normal');
  }
  if (k === 'ap') {
    this.tw = 1;
    if (this.ap) {
      this.ap = null;
      this.radio('Uçak', 'Autopilot disconnect');
      AU.tone('square', 740, 0, 0.05, 0.5);
    } else if (a.agl > (a.P.heli ? 3 : 60)) {
      this.ap = { to: this.dest, alt: FP.seyir(this.dest), rz: 0, full: save.fset.al && this.mode !== 'okul' ? 1 : 0, hiz: this.mode === 'serbest' ? 1 : 0 };
      AU.click();
      UI.toast('Otopilot: ' + this.dest.ic + ' ' + this.dest.name + (this.ap.full ? ', inişi de yapacak' : ', son 60 metrede sana bırakacak'));
    } else {
      AU.deny();
      UI.toast('Otopilot ' + UN.H(60) + ' üstünde açılır.');
    }
  }
};
// görünüşün adı kısa bir yazıyla çıkar
FM.gorYaz = function () {
  UI.toast(this.vname());
};
FM.vname = function () {
  return ['Kokpit', 'Arkadan', 'Kanat', 'Kule', 'Yolcu koltuğu', 'Sinema', 'Motor', 'İniş takımı', 'Serbest kamera'][this.view];
};
FM.update = function (dt) {
  dt *= this.slow || 1; // ağır çekim (sinema sahneleri)
  GX.time += dt;
  const a = this.a,
    T = GX.T;
  if (!a) return;
  if (this.eo) {
    MO.spin(this.eo, dt);
    const e = this.ea;
    e.eng = this.eo.rv > 0.01 || this.eo.tg ? 0.12 + this.eo.rv * 0.88 : Math.max(0, e.eng - dt * 0.1);
    e.ab = e.rig.ab && this.eo.rv > 0.9 ? 1 : 0;
    FS.run(e, false, UI.cur === 's-hangar' && (this.eo.tg > 0 || this.eo.rv > 0.02));
  }
  if (this.st === 'hangar') {
    this.apply(dt);
    FW.frame(a.p, this.wind);
    this.camera(dt);
    GX.updFx(dt);
    HK.run('frame', dt);
    return;
  }
  this.t += dt;
  if (this.st === 'board') this.boardStep(dt);
  if (this.st === 'kontak') SY.step(dt);
  if (this.st === 'taksi') this.taxiStep(dt);
  if (this.st === 'uc' || this.st === 'son') {
    let I = this.input(dt);
    const gu0 = this.gu,
      man = Math.abs(I.x) + Math.abs(I.y) > 0.25;
    if (this.ap) {
      if (man && !this.ap.lock) this.act('ap');
      else {
        for (let k = 1; k < this.tw && !this.ap.done && !a.crash; k++) {
          I = FP.auto(a, this.ap, dt);
          this.step(dt, I, gu0);
          this.ft += dt;
        }
        I = FP.auto(a, this.ap, dt);
        if (this.ap && !a.on && !a.gnd) {
          this.ap = null;
          this.radio('Uçak', 'Autopilot disconnect');
          FHUD.hint('KUMANDA SENDE', 'Motor durdu, süzülerek düz bir yere in', 6);
        }
        if (this.ap && this.ap.pl && !this.ap.pw) {
          this.ap.pw = 1;
          FHUD.hint('ÖNDE DAĞ VAR', 'Otopilot yükselip yanından dolaşıyor', 4);
        }
        if (this.ap && !this.ap.pl) this.ap.pw = 0;
        if (this.ap && this.ap.done && this.ap.full) this.ap = null;
        else if (this.ap && this.ap.done) {
          this.ap = null;
          this.radio('Uçak', 'Autopilot disconnect');
          FHUD.hint('KUMANDA SENDE', 'Pisti ortala, eşikte gazı kes', 5);
        }
      }
    }
    if (this.st === 'son') {
      I = { x: 0, y: a.gnd ? 0 : -0.1, rud: 0, brake: 1 };
      a.thr = 0;
    }
    const tb = this.wp * (0.35 + 0.65 * (1 - sstep(300, 2500, a.agl))) + FW.fc * 1.6;
    const gu = this.gu;
    gu.x += (rnd(-1, 1) * 7 * tb - gu.x) * damp(1.6, dt);
    gu.y += (rnd(-1, 1) * 9 * tb - gu.y) * damp(1.8, dt);
    gu.z += (rnd(-1, 1) * 7 * tb - gu.z) * damp(1.5, dt);
    this.gfx(dt, I);
    this.step(dt, I, gu);
    this.I = I;
    if (!a.gnd) this.ft += dt;
    this.events(dt);
    this.task(dt);
    HK.run('step', dt);
  }
  a.ias = a.V * Math.sqrt(Math.pow(Math.max(0.05, 1 - 2.2558e-5 * Math.max(0, a.p.y)), 4.256));
  FP.burn(a, dt * (this.ap ? this.tw : 1));
  this.apply(dt);
  this.fxStep(dt);
  FW.frame(a.p, this.wind);
  GX.updFx(dt);
  this.camera(dt);
  const inn = (this.st !== 'board' && (this.view === 0 || this.view === 4)) || (this.inside && this.st === 'board');
  FS.run(a, inn, true);
  this.dr = (this.dr || 0) - dt;
  if (this.dr <= 0 && inn) {
    this.dr = GX.q === 'low' ? 0.09 : 0.05;
    this.draw();
  }
  FHUD.frame(dt);
  HK.run('frame', dt);
};
// yaşayan hava: rüzgâr yere yakın yavaşlar, yamaca çarpınca yükselir, güneşin ısıttığı karanın üstünde sıcak hava kabarcıkları olur
FM.hava = function (dt) {
  const a = this.a,
    w = this.wind,
    H = this.hv || (this.hv = { v: new GX.T.Vector3(), y: 0, t: 0 }),
    f = save.fset;
  if (this.mode === 'gorev' || this.mode === 'okul' || !this.zk || SV.on || f.tb === 'yok' || a.gnd) {
    H.y = 0;
    return H.v.copy(w);
  }
  if ((H.t -= dt) <= 0) {
    H.t = 0.1;
    const { x, z } = a.p,
      e = 60,
      h = FW.h(x, z),
      ex = (FW.h(x + e, z) - FW.h(x - e, z)) / (2 * e),
      ez = (FW.h(x, z + e) - FW.h(x, z - e)) / (2 * e),
      yam = clamp(w.x * ex + w.z * ez, -5, 6) * Math.exp(-Math.max(0, a.agl) / 260),
      gunes = h > 2 && !FTHEME[FW.key].night && FW.W.k < 0.4 ? (FTHEME[FW.key].al ? 0.5 : 1) : 0,
      n = nz(x / 420 + GX.time * 0.004, z / 420),
      isi = gunes * (4.2 * sstep(0.62, 0.9, n) - 0.5) * sstep(30, 250, a.agl) * (1 - sstep(1100, 1900, a.agl));
    H.h = yam + isi;
  }
  H.y += ((H.h || 0) - H.y) * damp(1.6, dt);
  H.v.copy(w).multiplyScalar(0.6 + 0.4 * sstep(0, 70, a.agl) + 0.25 * sstep(300, 1800, a.agl));
  H.v.y = w.y + H.y;
  return H.v;
};
FM.step = function (dt, I, gu) {
  const a = this.a;
  const W_ = this.hava(dt);
  let r = dt;
  while (r > 1e-5 && !a.crash) {
    const q = Math.min(r, 1 / 120);
    FP.step(a, q, I, a.gnd && a.spd < 6 ? this.w0 || (this.w0 = new GX.T.Vector3()) : W_, !save.fset.pro || !!this.ap || SV.on, a.gnd ? null : gu);
    r -= q;
  }
};
FM.events = function (dt) {
  const a = this.a;
  for (const [k, v] of a.ev) {
    if (k === 'td') {
      FS.chirp();
      GM.shake = clamp(v * 0.35, 0.2, 2);
      SN.touch(v); // teker dumanı ve iz (7jz-yer.js)
      this.tdA = { vs: v, x: a.p.x, z: a.p.z, bank: a.bank, spd: a.spd, V: a.V, hs: a.spd, gam: Math.atan2(v, Math.max(1, a.spd)) };
      if (v < 1.1) UI.toast('Tereyağı gibi: ' + (UN.av ? Math.round(v * 197) + ' ft/dk' : v.toFixed(1).replace('.', ',') + ' m/sn'));
    }
    if (k === 'kuyruk') {
      const p = SN.onPlane(this.kuP || (this.kuP = new GX.T.Vector3()), FP.KU[a.id][0], FP.KU[a.id][1], 0);
      GX.spark(p.x, p.y, p.z, a.v.x, a.v.z, 3);
      GM.shake = Math.max(GM.shake, 0.4);
      if (!(this.kuT > GX.time)) {
        this.kuT = GX.time + 4;
        AU.scrape(0.25);
        FHUD.hint('KUYRUK PİSTE DEĞDİ', 'Burnu biraz indir', 3);
      }
    }
    if (k === 'bump') {
      AU.thud(0.3);
      GM.shake = 0.3;
    }
    if (k === 'belly') {
      GX.spark(a.p.x, a.p.y - a.S.gh * 0.4, a.p.z, a.v.x, a.v.z, 6);
      GM.shake = 0.7;
      AU.scrape(0.3);
    }
    if (k === 'dry') {
      this.radio('Uçak', 'Engine fail');
      UI.toast(a.rig.E.k === 'e' ? 'Pil bitti. Motorsuz süzülüyorsun.' : 'Yakıt bitti, motor sustu. Süzülerek in.');
    }
    if (k === 'takla') {
      save.fstat.takla++;
      this.tkN = (this.tkN || 0) + 1;
      FHUD.say((v > 0 ? 'Sağa' : 'Sola') + ' takla' + (this.tkN > 1 ? ' ×' + this.tkN : '') + '!');
      AU.coin(this.tkN % 8);
    }
    if (k === 'loop') {
      save.fstat.loop++;
      FHUD.say('Tam lup!');
      AU.coin(5);
    }
    HK.run(k, v);
    if (k === 'crash') this.crashed(v);
  }
  a.ev.length = 0;
  if (!a.gnd || a.spd < 2) AU.scrape(0);
  if (a.stall > 0.6) GM.shake = Math.max(GM.shake, 0.3);
  GM.shake = Math.max(0, GM.shake - dt * 1.6);
  SY.warn(dt);
};
FM.crashed = function (why) {
  SN.crash(why); // sahneli düşme (7jy-kaza.js); bitiş ekranını sahne sonunda FM.finish açar
};
FM.onRwy = function (p) {
  return APT.find((A) => p.x > A.x - 40 && p.x < A.x + A.L + 40 && Math.abs(p.z - A.z) < 32);
};
FM.landScore = function () {
  if (this.a.P.heli) return this.hskor();
  const t = this.tdA,
    A = this.onRwy(t);
  if (!A) return { s: 10, A: null };
  const vs = clamp(1 - (t.vs - 0.6) / 3.6, 0, 1),
    cl = clamp(1 - (Math.abs(t.z - A.z) - 1.5) / 18, 0, 1),
    rx = this.a.F.x > 0 ? t.x - A.x : A.x + A.L - t.x,
    zn = clamp(1 - Math.max(0, Math.abs(rx - 420) - 180) / 900, 0, 1),
    bk = clamp(1 - Math.abs(t.bank) / 0.2, 0, 1);
  const P = this.a.P,
    vr = (t.V || P.vs0 * 1.2) / (P.vs0 * 1.2),
    hz = clamp(1 - Math.max(0, Math.abs(vr - 1) - 0.12) / 0.45, 0, 1),
    fr = clamp(1 - ((this.frM || 0) - 4.2) / 4.5, 0, 1);
  return {
    s: Math.round(vs * 42 + cl * 18 + zn * 17 + bk * 9 + hz * 8 + fr * 6),
    A,
    vs: t.vs,
    cl: Math.abs(t.z - A.z),
    rx,
    spd: t.V || 0,
    aci: (t.gam || 0) / RAD,
    not: { vs, cl, zn, bk, hz, fr },
    vr,
  };
};
FM.task = function (dt) {
  const a = this.a,
    m = this.mode;
  if (this.done) return;
  if (this.rings && this.ri < this.rings.length) {
    const r = this.rings[this.ri],
      T1 = this.tv1 || (this.tv1 = new GX.T.Vector3());
    T1.copy(a.p).sub(r.p);
    const al = T1.dot(r.d);
    if (al > 0 && T1.length() < 900) {
      const d = Math.sqrt(Math.max(0, T1.lengthSq() - al * al));
      if (al < 260) {
        if (d < 50) {
          r.ok = 1;
          AU.coin(this.ri % 8);
          this.pay += 350;
          FHUD.say('Halka ' + (this.ri + 1) + '/' + this.rings.length);
        } else {
          AU.deny();
          FHUD.say('Halkayı kaçırdın');
        }
        r.m.visible = false;
        this.ri++;
        if (this.ri === this.rings.length) {
          const n = this.rings.filter((x) => x.ok).length;
          this.pay += n === 14 ? 5000 : 0;
          this.pay += Math.max(0, Math.round((420 - this.ft) * 8));
          this.radio('Kule', 'Rota tamam, ' + n + ' halka. ' + APT[0].city + ' pist sıfır dokuza inebilirsin.');
        }
      }
    }
    this.rings.forEach((x, i) => {
      if (i >= this.ri) (x.m.material.color.set(i === this.ri ? '#ff8a1e' : '#fff'), (x.m.material.opacity = i === this.ri ? 1 : 0.35));
    });
  }
  if (m === 'okul') this.school();
  // indi ve durdu
  if (this.tdA && a.gnd && a.wow > 0.5 && a.spd < 4 && this.ft > 8 && !(a.P.heli && a.thr > 0.44)) {
    const L = this.landScore();
    if (a.P.heli && !L.A && (m === 'serbest' || (m === 'gorev' && GV.M && GV.M.G[GV.M.i] && !GV.M.G[GV.M.i].land))) {
      // helikopter her düzlüğe inebilir; uçuş bitmez
      this.tdA = null;
      FHUD.hint('ARAZİYE İNDİN', 'Yeniden kalkmak için gazı ortanın üstüne it', 5);
      return;
    }
    this.done = true;
    this.st = 'son';
    if (!L.A) return this.finish({ bad: 'Pist dışına indin', soft: 1, L });
    if (m === 'sefer' && L.A.id !== this.dest.id) return this.finish({ bad: 'Yanlış havaalanı', soft: 1, L });
    this.finish({ L });
  }
};
FM.school = function () {
  const a = this.a,
    k = (n, t) => FHUD.key(n, t),
    S = [
      [() => !a.park, 'Park frenini bırak', k('park', TL('P.BRK') + ' düğmesi')],
      [() => a.V > 27, 'Gazı sonuna kadar aç: TOGA', k('up', 'sağdaki gaz kolu') + ' · pist orta hattında kal'],
      [() => !a.gnd && a.agl > 8, 'ROTATE: lövyeyi kendine çek', (LT() ? 'Hız ' : 'Vr ') + UN.S(28)],
      [() => a.agl > 150, 'POSITIVE CLIMB: tırman', UN.H(150) + ' yüksekliğe çık'],
      [() => a.flapT <= 0.1, 'FLAPS UP', k('flapu', TL('FLAPS') + ' düğmesi') + ' ile kapat'],
      [() => a.agl > 280, UN.H(300) + ' yüksekliğe çık', 'gaz tam açık kalsın'],
      [() => this.ap, 'AUTOPILOT ENGAGE', k('ap', TL('A/P') + ' düğmesi') + ' · seni piste götürür'],
      [() => !this.ap && a.agl < 70, 'ILS 09 yaklaşması', k('tw', 'Zaman düğmesi') + ' ile hızlandırabilirsin. Son 60 metrede kumanda sana geçer'],
      [() => a.gnd, 'FLARE: gazı kes, burnu hafifçe kaldır', 'tekerler yavaşça değsin'],
      [() => a.spd < 4, 'Frene bas', k('brake', 'Fren düğmesi')],
    ];
  if (OTO.on()) S.splice(4, 1), S.splice(0, 1); // park freni ve flap kendiliğinden
  while (this.tut < S.length && S[this.tut][0]()) {
    this.tut++;
    if (this.tut < S.length) AU.tone('sine', 880, 0, 0.08, 0.15);
  }
  if (this.tut < S.length) FHUD.hint(TL(S[this.tut][1]), S[this.tut][2]);
};
FM.finish = function (r) {
  this.done = true;
  FHUD.hint('');
  const m = this.mode,
    a = this.a,
    P = a.P,
    K = [],
    L = r.L;
  let pay = 0,
    st = 0;
  this.ap = null;
  if (!r.bad) {
    const q = L.s / 100;
    pay = 1500 + Math.round(q * 2500) + Math.round(Math.min(600, (this.dst || 0) / 1000) * 45); // iniş ve yol parası
    if (m === 'okul') {
      pay += save.seen.okul ? 0 : 6000;
      save.seen.okul = 1;
    }
    if (m === 'inis') pay = Math.round(q * q * 5500) + Math.round((FW.W.p || 1) * 1200 - 1200);
    if (m === 'halka') pay += this.pay;
    if (m === 'sefer') pay = Math.round((3500 + P.pax * 120) * (0.35 + (0.35 * a.comp) / 100 + 0.3 * q) * (FW.W.p || 1));
    st = L.s >= 85 ? 3 : L.s >= 65 ? 2 : L.s >= 40 ? 1 : 0;
    if (m === 'halka') {
      const n = this.rings.filter((x) => x.ok).length;
      st = Math.min(st, n >= 14 ? 3 : n >= 11 ? 2 : n >= 7 ? 1 : 0);
      K.push(['Halka', n + '/14']);
    }
    K.push(
      ['Dokunuş hızı', UN.av ? '−' + Math.round(L.vs * 197) + ' ft/dk' : L.vs.toFixed(1).replace('.', ',') + ' m/sn'],
      [L.h ? 'H işaretine uzaklık' : 'Orta hattan sapma', Math.round(L.cl) + ' m'],
      ['En yüksek G', (a.gp || 1).toFixed(1).replace('.', ',') + ' G'],
      ['Yakıt tüketimi', fmt(a.rig.fu - a.fu) + ' kg'],
      ['İniş puanı', L.s],
    );
    if (m === 'sefer') K.push(['Yolcu rahatlığı', '%' + Math.round(a.comp)]);
  } else if (r.soft) {
    pay = 600;
    K.push(['Dokunuş hızı', this.tdA.vs.toFixed(1).replace('.', ',') + ' m/sn']);
  } else if (m === 'halka') pay = Math.round(this.pay * 0.4);
  {
    const o = { pay, st, K };
    o.L = L;
    HK.run('finish', r, o); // görevler parayı, yıldızı ve satırları değiştirebilir
    pay = Math.round(o.pay * (m === 'okul' ? 1 : [0.85, 1, 1.3][this.zk]));
    st = o.st;
  }
  if (!save.admin) save.money += pay;
  const F = save.fstat;
  F.time += this.ft;
  if (this.mode !== 'okul') {
    const pn = (P.s || P.name) + ' · ' + a.rig.E.n;
    if ((this.tMax || 0) * 3.6 > F.top) {
      F.top = this.tMax * 3.6;
      F.topN = pn;
    }
    if ((this.hMax || 0) > F.alt) {
      F.alt = this.hMax;
      F.altN = pn;
    }
    F.gmax = Math.max(F.gmax, a.gp);
    F.mach = Math.max(F.mach, this.mMax || 0);
  }
  F.km += (this.dst || 0) / 1000;
  const xp = r.bad ? 10 : Math.round(L.s + Math.min(120, (this.dst || 0) / 500) + (this.zk === 2 ? 25 : 0));
  F.xp = (F.xp || 0) + xp;
  if (!r.bad) {
    F.land++;
    F.best = Math.max(F.best, L.s);
  }
  Store.changed();
  const mode = m;
  setTimeout(
    () => {
      if (this.st !== 'son' || this.a !== a) return;
      AU[r.bad ? 'fail' : 'fanfare']();
      UI.fend({ bad: r.bad, soft: r.soft, st, pay, K, m: mode, L, xp, sure: this.ft, comp: a.comp, yakit: Math.max(0, (this.fu0 || a.fu) - a.fu), ucak: a.id });
    },
    r.fast ? 350 : r.bad && !r.soft ? 2600 : 1300,
  );
};
FM.apply = function (dt) {
  const O = this.ob,
    a = this.a,
    S = O.S;
  O.g.position.copy(a.p);
  O.g.quaternion.copy(a.q);
  if (S.tw) {
    // kuyruk tekerlekli uçak yerde kuyruğunun üstünde oturur, hızlanınca kuyruğunu kaldırır
    const k = a.crash ? 0 : a.gnd || this.st !== 'uc' ? 1 - sstep(a.P.vs * 0.32, a.P.vs * 0.62, a.spd) : 0;
    a.kk = this.st === 'hangar' ? k : lerp(a.kk == null ? k : a.kk, k, damp(a.gnd ? 3 : 2, dt));
    const e = Math.max(0, S.tw[1] * RAD * a.kk - Math.max(0, a.pitch));
    if (e > 1e-4) {
      const q = this.tq || (this.tq = new GX.T.Quaternion()),
        c = Math.cos(e),
        s = Math.sin(e),
        x = S.tw[0],
        y = -S.gh;
      // ana tekerlerin yere bastığı nokta yerinde kalır
      O.g.position.add((this.tv || (this.tv = new GX.T.Vector3())).set(x - (x * c - y * s), y - (x * s + y * c), 0).applyQuaternion(a.q));
      O.g.quaternion.multiply(q.setFromAxisAngle(this.tz || (this.tz = new GX.T.Vector3(0, 0, 1)), e));
    }
  }
  const I = this.I || { x: 0, y: 0, rud: 0 },
    ex = this.st === 'uc' ? 1 : 0;
  this.d1 = lerp(this.d1 || 0, clamp(I.x - (0 ? (a.bank / (a.P.bank * RAD)) * 0.9 : 0), -1, 1) * ex, damp(9, dt));
  this.d2 = lerp(this.d2 || 0, I.y * ex, damp(9, dt));
  const da = a.da * ex,
    de = a.de * ex,
    dr = a.dr * ex,
    lerpS = damp(18, dt);
  for (const s of O.sf) {
    let r = 0;
    if (s.k === 'ai') r = da * -s.sg * 0.36;
    if (s.k === 'fl') r = -a.flap * 0.62 + (a.P.id === 'f16' ? da * -s.sg * 0.2 : 0);
    if (s.k === 'el') r = de * 0.42;
    if (s.k === 'ru') r = dr * 0.45 + (this.st === 'taksi' ? a.sx * 0.4 : 0) + (ex && a.gnd ? I.x * 0.3 : 0);
    if (a.P.id === 'f16' && s.k === 'ai') r += de * 0.12;
    if (s.c != null || s.k === 'sp') r = AY.kumanda(s, a, S, da, dt);
    s.r = lerp(s.r || 0, r, s.k === 'gk' || s.k === 'sl' ? 1 : lerpS);
    s.m.quaternion.setFromAxisAngle(s.ax, s.r);
    if (s.k === 'fl' && S.cb) {
      s.m.position.x = s.s - a.flap * 0.28;
      s.m.position.y = s.z - a.flap * 0.05;
    }
  }
  if (JET(O.id)) AY.lule(a, dt);
  if (O.hr) {
    if (this.st === 'kontak') a.rr = clamp(a.eng / 0.12, 0, 1) * 0.4;
    this.hdon(O, a, dt);
  }
  for (const [gi, g] of O.gr.entries()) {
    g.y0 = g.y0 == null ? g.m.position.y : g.y0;
    // teker tam yere basar: amortisör yük binince kısalır, havada sarkar
    {
      const sr = (a.amo || 0.08) - 0.05 + 0.02 * S.gh,
        P = this.tkP || (this.tkP = new GX.T.Vector3());
      let n = -9;
      for (const w of YR.aks(O, gi)) {
        P.set(w[0], w[1], w[2]).applyQuaternion(O.g.quaternion).add(O.g.position);
        n = Math.max(n, (FW.ground(P.x, P.z) + w[3] - P.y) / Math.max(0.5, a.U.y));
      }
      n = clamp(n, -sr, S.gh * 0.3);
      if (a.U.y < 0.3) n = -sr;
      g.cp = g.cp == null || n > g.cp ? n : lerp(g.cp, n, damp(12, dt));
      if (a.gear > 0.9) g.m.position.y = g.y0 + g.cp;
      else g.m.position.y = g.y0 + g.cp * clamp(a.gear * 2 - 0.8, 0, 1);
    }
    const u = 1 - a.gear,
      r = sstep(0, 1, u) * 1.52;
    g.m.visible = u < 0.985;
    if (g.ax === 'x') g.m.rotation.x = r * (g.sg > 0 ? -1 : 1) * -1;
    else g.m.rotation.z = (g.f ? 1 : -1) * r;
  }
  {
    const n0 = S.cb ? { b350: 0.12, g650: 0.45, b738: 0.75, b744: 1.5, a380: 1.7 }[O.id] : 0;
    if (n0) {
      const L = a.gnd || this.st !== 'uc' ? -0.25 : clamp((a.lf || 1) - 0.25, -1, 2.6);
      O.fx = lerp(O.fx == null ? L : O.fx, L, damp(3.2, dt));
      O.tint.uF.value = O.fx * n0;
      for (const q of O.li)
        if ('rg'.includes(q.userData.k)) q.position.y = (q.userData.y == null ? (q.userData.y = q.position.y) : q.userData.y) + O.fx * n0 * 0.9;
    }
  }
  O.prp = (O.prp || 0) + a.eng * dt * 46;
  for (const f of O.fan2 || []) f.rotation.x = -O.prp * 0.72;
  if (O.fn) for (const f of O.fn) f.rotation.x = O.prp * 0.72;
  if (O.men) for (const m of O.men) m.visible = !this.inn && (this.st === 'uc' || this.st === 'taksi' || this.st === 'son');
  const sp = a.eng > 0.1;
  O.pr.forEach((m, i) => {
    // dönerken palalar diske dönüşür, pervane göbeği yerinde kalır
    const h = m.userData.h == null ? (m.userData.h = O.fab && m.children.some((c) => c.name === 'stripe')) : m.userData.h;
    m.visible = h || !sp;
    if (h) for (const c of m.children) if (c.name !== 'stripe' && c.name[0] !== 'a') c.visible = !sp;
    m.rotation.x = (m.userData.cr ? -1 : 1) * O.prp + i;
    if (O.disc[i]) O.disc[i].visible = sp;
  });
  if (O.ek) EK.tik(O, a, dt);
  O.jets.forEach((j) => {
    j.visible = a.ab > 0.05;
    j.scale.set(a.ab * rnd(0.88, 1.08), 0.75 + a.ab * 0.3, 0.75 + a.ab * 0.3);
  });
  const bl = GX.time % 1.2 < 0.07,
    nt = FW.key === 'gece';
  for (const s of O.li) {
    const k = s.userData.k,
      on = this.pw >= 1;
    s.visible =
      on &&
      (k === 'l' ? SY.s.land : k === 's' ? bl && SY.s.strobe : k === 'b' ? GX.time % 1.1 < 0.14 && SY.s.bcn : SY.s.nav) &&
      !(this.view === 0 && k === 'l');
    s.scale.setScalar((k === 'l' ? 1.6 : k === 's' ? 2 : k === 'b' ? 1.7 : 0.8) * (S.len > 30 ? 1.7 : 1) * (nt ? 1 : k === 's' ? 0.55 : 0.42));
  }
};
FM.camera = function (dt) {
  this.bakDon(dt);
  this.zm = lerp(this.zm || 1, this.zT || 1, damp(16, dt));
  this.zd = lerp(this.zd || 1, this.zdT || 1, damp(12, dt));
  const C = GX.cam,
    O = this.ob,
    a = this.a,
    S = O.S,
    T = GX.T,
    v1 = this.v1 || (this.v1 = new T.Vector3()),
    v2 = this.v2 || (this.v2 = new T.Vector3()),
    up = this.up || (this.up = new T.Vector3());
  let near = 0.5,
    fov = 60,
    inn = false,
    off = false;
  const sh = save.set.shake ? GM.shake : 0;
  up.set(0, 1, 0);
  const L = S.len,
    wide = GX.VW > 700;
  if (this.eo) {
    const E = this.eo,
      o = this.eorb,
      w = GX.VW > 700,
      h = a.hdg + o.a,
      D = Math.max(E.L * 0.6, E.R * (E.E.D ? 2 : 1.55), 0.36) * 4.1 * o.d * (w ? 1 : 1.35);
    if (o.auto) {
      o.t += dt;
      o.a = o.a0 + Math.sin(o.t * 0.22) * 0.5;
    }
    const y = a.p.y - S.gh + 0.02 - E.by,
      tx = a.p.x,
      tz = a.p.z;
    C.position.set(tx + Math.cos(h) * Math.cos(o.e) * D, y + Math.sin(o.e) * D, tz + Math.sin(h) * Math.cos(o.e) * D);
    v2.set(tx, y - E.R * 0.22, tz);
    if (this.men) {
      this.men[1].visible = false;
      const w = Math.max(E.R * 1.3, 0.9) + 0.4,
        c = Math.cos(a.hdg + 1.57),
        n = Math.sin(a.hdg + 1.57),
        m = this.men[0];
      m.position.set(tx - APT[0].x - c * w - n * E.L * 0.22, 0, tz - APT[0].z - n * w + c * E.L * 0.22);
      m.rotation.y = -a.hdg - 1.57;
      m.visible = E.L > 2;
    }
    fov = 30;
    off = true;
    near = 0.06;
  } else if (this.st === 'hangar') {
    const o = this.orb;
    if (o.auto) o.a += dt * (this.home ? 0.05 : 0.12);
    const d = (7 + Math.pow(Math.max(L, S.span * 0.85), 0.94) * 1.42) * o.d * (wide ? 1 : 1.3),
      h = a.hdg + o.a;
    if (this.pk) {
      this.pk.visible = true;
      const w = S.span / 2;
      this.men[0].position.set(a.p.x - APT[0].x + 1.2, 0, a.p.z - APT[0].z - S.gl[1] - 2.2);
      this.men[0].rotation.y = -2.2;
      this.men[1].position.set(a.p.x - APT[0].x + Math.min(w * 0.55, 9), 0, a.p.z - APT[0].z + 1);
      this.men[1].rotation.y = 2.9;
      this.men[0].visible = this.men[1].visible = true;
    }
    C.position.set(
      a.p.x + Math.cos(h) * Math.cos(o.e) * d,
      Math.max(FW.ground(a.p.x, a.p.z) + 0.8, a.p.y - S.gh * 0.3 + Math.sin(o.e) * d),
      a.p.z + Math.sin(h) * Math.cos(o.e) * d,
    );
    v2.set(a.p.x, a.p.y + (S.hg - S.gh) * 0.22, a.p.z);
    fov = 36;
    off = true;
    if (this.cmp) {
      o.a0 = (o.a0 || 0) + dt * (o.auto ? 0.12 : 0);
      const s0 = Math.sin(o.a0) * 24 - (o.auto ? 0 : (o.a - 2.2) * 40),
        P0 = APT[0],
        w = wide ? 1 : 1.75;
      off = false;
      C.position.set(P0.x + 322 + s0 * 2.4, P0.y + 19 * w, P0.z + PARKZ - 116 * w);
      v2.set(P0.x + 322 + s0 * 0.7, P0.y + 7, P0.z + PARKZ + 14);
      fov = 50;
    }
    if (this.pks) for (const q of this.pks) q.lb.visible = !!this.cmp;
    if (this.pks && this.cmp)
      for (const q of this.pks) {
        const D = C.position.distanceTo(q.lb.getWorldPosition(v1));
        q.lb.scale.set(D * 0.17, D * 0.05, 1);
      }
  } else if (this.st === 'board') {
    if (this.pks) for (const q of this.pks) q.lb.visible = false;
    v1.copy(this.cp).applyQuaternion(O.g.quaternion).add(O.g.position);
    v2.copy(this.cl).applyQuaternion(O.g.quaternion).add(O.g.position);
    C.position.copy(v1);
    const e = BV(S.eye),
      d = this.cp.distanceTo(e);
    inn = !!this.inside;
    near = inn ? 0.25 : 0.3;
    void d;
  } else if (this.view === 0 || this.view === 4) {
    // kokpit ya da yolcu koltuğu: baş, ivmeye göre hafif oynar
    inn = true;
    near = this.view ? 1.0 : 1.3;
    const hx = this.hd || (this.hd = new T.Vector3());
    hx.x = lerp(hx.x, clamp(-(a.ax || 0) * 0.006, -0.05, 0.05), damp(5, dt));
    hx.y = lerp(hx.y, clamp((1 - a.g) * 0.022, -0.06, 0.05), damp(6, dt));
    hx.z = lerp(hx.z, clamp(-a.w.x * 0.02, -0.03, 0.03), damp(5, dt));
    const vib = (a.gnd ? Math.min(1, a.spd / 45) * 0.0035 : 0.0008 + a.stall * 0.006) + sh * 0.012;
    let yaw = this.lk.x,
      pit = this.lk.y;
    if (this.view === 0) {
      v1.copy(BV(S.eye)).add(hx);
      v1.y -= 0.05;
      v1.x += 0.03;
      pit -= GX.VW / GX.VH > 1.9 ? 0.15 : 0.18;
    } else {
      const c = S.cb;
      v1.set(c.x0 - c.seat[2] * c.pitch - 0.08, c.fl + c.seat[1] + 0.02, -c.seat[0] * 0.93).add(hx);
      yaw += -1.05;
      pit -= 0.14;
    }
    v1.x += rnd(-vib, vib);
    v1.y += rnd(-vib, vib);
    v1.z += rnd(-vib, vib);
    v2.set(Math.cos(yaw) * Math.cos(pit), Math.sin(pit), Math.sin(yaw) * Math.cos(pit)).applyQuaternion(O.g.quaternion);
    C.position.copy(v1).applyQuaternion(O.g.quaternion).add(O.g.position);
    v2.add(C.position);
    if (S.tw) up.set(0, 1, 0).applyQuaternion(O.g.quaternion);
    else up.copy(a.U);
    fov = (this.view ? 66 : GX.VW / GX.VH > 1.9 ? 58 : 64) * (this.zm || 1);
  } else if (this.view === 1) {
    const d = Math.max(L * 1.45, S.span * 0.95) * this.zd,
      b = this.cb || (this.cb = new T.Vector3(1, 0, 0));
    v1.copy(a.F);
    if (a.spd > 8) v1.lerp(v2.copy(a.v).normalize(), 0.5);
    b.lerp(v1, damp(4.2, dt)).normalize();
    // yön, dik uçuşta savrulmasın: yatay bileşen küçüldükçe eski yönünde kalır
    const hz = Math.hypot(b.x, b.z),
      ht = Math.atan2(b.z, b.x);
    if (this.ch == null || SN.v0 !== 'v1') this.ch = ht;
    this.ch += wrap(ht - this.ch) * damp(8 * sstep(0.12, 0.6, hz), dt);
    this.rk = lerp(this.rk || 0, Math.min(1, Math.abs(a.w.x) / 3) * (a.gnd ? 0 : 1), damp(3, dt)); // takla atarken görüş açılır
    const yw = this.lk.x,
      h = this.ch + yw,
      e = clamp(0.16 - this.lk.y - Math.asin(clamp(b.y, -1, 1)) * 0.75, -1.2, 1.4);
    C.position.set(a.p.x - Math.cos(h) * Math.cos(e) * d, a.p.y + Math.sin(e) * d, a.p.z - Math.sin(h) * Math.cos(e) * d);
    C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 1.2);
    v2.copy(a.p).addScaledVector(a.F, L * 0.25 * Math.max(0, Math.cos(yw)) ** 3); // yandan bakınca uçak ortada kalsın
    const us = this.us || (this.us = new T.Vector3(0, 1, 0));
    us.lerp(a.U, damp(5, dt));
    up.lerp(us, 0.25).normalize();
    fov = (58 + clamp(a.V / a.P.vmax, 0, 1) * 12 + a.ab * 6 + this.rk * 7);
  } else if (this.view === 2) {
    v1.set(-L * 0.3, L * 0.1 + 0.6, S.span * 0.42)
      .applyQuaternion(a.q)
      .add(a.p);
    C.position.copy(v1);
    v2.set(L * 0.8, -L * 0.1 - 0.6, -S.span * 0.47);
    {
      const c = Math.cos(this.lk.x),
        s = Math.sin(this.lk.x),
        x = v2.x,
        z = v2.z;
      v2.set(x * c - z * s, v2.y + Math.hypot(x, z) * Math.tan(clamp(this.lk.y, -1.1, 1.1)), x * s + z * c);
    }
    v2.applyQuaternion(a.q).add(C.position);
    up.copy(a.U);
    fov = 62 * this.zm;
  } else if (this.view > 5) fov = KAM.ek(this.view, dt, C, v2, up);
  else {
    const A = APT.reduce((x, y) => (Math.hypot(x.x + 560 - a.p.x, x.z - a.p.z) < Math.hypot(y.x + 560 - a.p.x, y.z - a.p.z) ? x : y));
    C.position.set(A.x + 560, A.y + 43, A.z + 344);
    v2.copy(a.p);
    fov = clamp((2 * Math.atan((L * 2.6) / Math.max(20, C.position.distanceTo(a.p)))) / RAD, 4, 60) * this.zm;
  }
  {
    const c = HK.run('cam', dt, C, v2, up, inn); // sinema kamerası: C.position, v2 (bakılan nokta), up değiştirir, {fov, near} döndürür
    if (c) {
      inn = off = false;
      fov = (c.fov || 55) * (this.view === 5 && this.st === 'uc' && !SN.C ? this.zm : 1);
      near = c.near || 0.5;
    }
  }
  if (!off) fov = SN.blend(dt, C, v2, up, fov, inn); // görünüşler arası yumuşak geçiş
  if (sh && !inn) {
    C.position.x += rnd(-1, 1) * sh * 0.2;
    C.position.y += rnd(-1, 1) * sh * 0.2;
  }
  C.up.copy(up);
  C.lookAt(v2);
  const op = !inn && !!(S.canopy || S.cut) && C.position.distanceToSquared(a.p) < 3600;
  O.inn.visible = inn || op;
  {
    const e = S.eye;
    O.g.visible = !(this.st === 'hangar' && this.cmp) && !this.eo;
    const cu = inn || (S.cut && S.sec);
    O.ck.scale.set(cu ? 1 : 0.86, cu ? 1 : 0.9, cu ? 1 : 0.78);
    O.ck.position.set(e[0], e[2] - (cu ? 0 : 0.23), -e[1]);
    if (op || inn) {
      O.eyeP = e;
      SV.esik(O, this.a.id, inn);
    }
    if (O.cf) {
      O.cf.visible = inn;
      O.tub.visible = !inn;
      for (const y of O.yk) y.visible = inn && !(O.kp && O.kp.par.lovye);
    }
  }
  this.inn = inn;
  this.opn = op;
  if (off)
    C.setViewOffset(GX.VW, GX.VH, wide ? -GX.VW * (this.home ? 0.12 : 0.2) : 0, wide ? 0 : this.home ? -GX.VH * 0.05 : GX.VH * 0.24, GX.VW, GX.VH);
  else if (C.view && C.view.enabled) C.clearViewOffset();
  if (GX.VW < GX.VH) fov = Math.min(88, fov * 1.25);
  C.fov = fov;
  C.near = near;
  C.far = 60000;
  C.updateProjectionMatrix();
  GX.ptScale = (GX.VH * GX.renderer.getPixelRatio()) / 2 / Math.tan((fov * RAD) / 2);
  // güneş gölgesi kutusu uçağa göre
  const s = GX.sun,
    k = s.shadow.camera,
    R = this.eo ? Math.max(this.eo.L, this.eo.R * 2) * 1.1 : Math.max(L, S.span) * 0.72,
    sd = TR.sd;
  s.position.copy(a.p).addScaledVector(sd, 90);
  s.target.position.copy(a.p);
  if (k.right !== R) {
    k.left = k.bottom = -R;
    k.right = k.top = R;
    k.updateProjectionMatrix();
  }
  if (GX.night) {
    GX.head.intensity = this.pw >= 1 && a.agl < 160 ? 1700 : 0;
    GX.head.distance = 260;
    GX.head.angle = 0.42;
    GX.head.position
      .copy(a.p)
      .addScaledVector(a.F, L * 0.45)
      .addScaledVector(a.U, -S.gh * 0.35);
    GX.head.target.position
      .copy(a.p)
      .addScaledVector(a.F, L * 0.45 + 60)
      .addScaledVector(a.U, -S.gh - 3);
  } else GX.head.intensity = 0;
  GX.lampA.intensity = 0;
};
FM.render = function () {
  TN.karart(() => this.ciz());
};
FM.ciz = function () {
  const r = GX.renderer,
    C = GX.cam,
    T = GX.T;
  GX.sky.position.copy(C.position);
  GX.skyM.uniforms.t.value = GX.time;
  if (this.inn && !GX.legacy) return HZ.kokpit();
  r.autoClear = true;
  C.layers.set(0);
  if (this.opn) {
    C.layers.enable(1);
    C.layers.enable(2);
  }
  r.render(GX.scene, C);
  C.layers.set(0);
  if (!this.inn) return;
  // ikinci geçiş: kokpit ve kabin, kendi yakın mesafesi ve keskin gölgesiyle
  const c = this.c2 || (this.c2 = new T.PerspectiveCamera());
  c.copy(C);
  c.near = 0.03;
  c.far = 60;
  c.layers.set(1);
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  const s = GX.sun,
    k = s.shadow.camera,
    R = k.right;
  if (!s.layers.isEnabled(1)) {
    s.layers.enable(1);
    s.target.layers.enable(1);
    GX.hemi.layers.enable(1);
    const l = (this.cabL = new T.PointLight('#ffdfb0', 0, 9, 1.3));
    l.layers.set(1);
    GX.scene.add(l);
  }
  const ckp = this.view === 0 && this.st !== 'board';
  this.cabL.position
    .copy(C.position)
    .addScaledVector(this.a.U, ckp ? 0.16 : 0.35)
    .addScaledVector(this.a.F, ckp ? 0.12 : -0.2);
  this.cabL.intensity = this.pw >= 1 || this.st === 'board' ? (GX.night ? 0.9 : ckp ? 1.5 : 0.7) : 0.6;
  const sp = s.position.clone(),
    st = s.target.position.clone();
  s.target.position.copy(C.position);
  s.position.copy(C.position).addScaledVector(TR.sd, 12);
  k.left = k.bottom = -2.6;
  k.right = k.top = 2.6;
  k.updateProjectionMatrix();
  const f = GX.scene.fog;
  GX.scene.fog = null;
  const gc = GX.hemi.groundColor.getHex();
  GX.hemi.groundColor.set(GX.night ? '#2a2622' : '#96897a');
  s.updateMatrixWorld();
  s.target.updateMatrixWorld();
  r.autoClear = false;
  r.clearDepth();
  r.render(GX.scene, c);
  r.autoClear = true;
  GX.scene.fog = f;
  GX.hemi.groundColor.setHex(gc);
  s.position.copy(sp);
  s.target.position.copy(st);
  k.left = k.bottom = -R;
  k.right = k.top = R;
  k.updateProjectionMatrix();
};
