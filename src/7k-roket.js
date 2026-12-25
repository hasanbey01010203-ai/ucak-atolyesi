// =====================================================================
//  ROKET: açık deniz rampasından uzay fırlatması, JATO kalkış roketleri, eğitim roketleri ve hedef balonları
// =====================================================================
const RK = { pad: null, L: null, J: null, M: [], T: [], D: [], ap: null, sc: null };
const RSAY = ['Ateşleme!', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz', 'On'];

// ---------- rampa yeri: kıyıdan açıkta, pist uzantısından ve teknelerden uzak
RK.site = function () {
  const A = APT[0];
  let b = -1e9,
    P = [2600, FW.coast(2600) + 760];
  for (let x = 900; x <= 4400; x += 175)
    for (let o = 620; o <= 1300; o += 170) {
      const z = FW.coast(x) + o;
      if (Math.abs(z - A.z) < 1100) continue;
      let s = -Math.abs(Math.hypot(x - 1300, z) - 2700) / 700 - o / 900;
      for (let i = 0; i < 8; i++) {
        const h = FW.h(x + Math.cos(i * 0.785) * 330, z + Math.sin(i * 0.785) * 330);
        if (h > -0.5) s -= 6;
      }
      for (const q of FW.ob || []) if (Math.hypot(q[0] - x, q[1] - z) < 420 + q[2]) s -= 3;
      if (s > b) {
        b = s;
        P = [x, z];
      }
    }
  return P;
};
RK.tur = function () {
  // yan yazı: bayrak ve ad
  return GX.tex(256, 2048, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#c8102e';
    g.fillRect(18, 40, 220, 330);
    g.save();
    g.translate(128, 205);
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(0, -22, 70, 0, TAU);
    g.fill();
    g.fillStyle = '#c8102e';
    g.beginPath();
    g.arc(0, -4, 56, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 12 : 30,
        a = Math.PI / 2 + (i * Math.PI) / 5;
      g.lineTo(Math.cos(a) * r, 52 + Math.sin(a) * r);
    }
    g.fill();
    g.restore();
    g.save();
    g.translate(128, 1220);
    g.rotate(-Math.PI / 2);
    g.fillStyle = '#17233f';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '900 170px "Barlow Condensed","Arial Narrow",Arial,sans-serif';
    g.fillText('ÇİÇEK SIMULATOR', 0, 8, 1560);
    g.restore();
  });
};
RK.build = function () {
  const T = GX.T,
    { bx, cy, rod, sp } = SN,
    [px, pz] = this.site(),
    G = new T.Group(),
    dy = 15,
    W = '#e9ebe8',
    K = '#1d2126',
    S = [],
    tw = [];
  this.sc = GX.scene;
  this.L = null;
  this.G = G;
  G.position.set(px, 0, pz);
  FW.g.add(G);
  // güverte, ayaklar, alev kanalı
  S.push(bx(96, 3, 70, 0, dy - 1.6, 0, '#8f9499'), bx(98, 0.8, 72, 0, dy - 3.2, 0, '#c8702a'), bx(15, 0.3, 15, 0, dy + 0.1, 0, '#2a2c2e'));
  for (const x of [-38, 0, 38])
    for (const z of [-26, 26]) {
      S.push(cy(2.6, 3.4, 26, 14, x, 1, z, '#c9b13a'), cy(2.7, 2.7, 1.2, 14, x, 4, z, '#c8202f'));
      if (x) S.push(rod([x, 0, z], [0, dy - 4, z], 0.7, '#7d8388'));
    }
  for (let i = -46; i <= 46; i += 4) for (const z of [-34.5, 34.5]) S.push(bx(0.15, 1.2, 0.15, i, dy + 0.5, z, '#e8c81e'));
  for (const z of [-34.5, 34.5]) S.push(bx(93, 0.12, 0.12, 0, dy + 1.1, z, '#e8c81e'));
  // binalar, tanklar, su kulesi
  S.push(bx(12, 6, 14, 38, dy + 3, 18, '#d8dcdc'), bx(12.1, 1.6, 14.1, 38, dy + 4, 18, '#27435c'), bx(8, 4, 8, 40, dy + 2, -20, '#c9cdcf'));
  for (const z of [-6, 2]) S.push(cy(2.6, 2.6, 13, 18, 36, dy + 3, z, '#f0f2f2', 'x'), sp(2.6, 42.5, dy + 3, z, '#f0f2f2'), sp(2.6, 29.5, dy + 3, z, '#f0f2f2'));
  for (const [x, z] of [
    [-3, -3],
    [3, -3],
    [-3, 3],
    [3, 3],
  ])
    S.push(rod([-36 + x * 1.3, dy, -22 + z * 1.3], [-36 + x * 0.8, dy + 27, -22 + z * 0.8], 0.28, '#d8dadc'));
  S.push(sp(6, -36, dy + 31, -22, '#e9ebe8', 0.78), cy(6.05, 6.05, 1.3, 20, -36, dy + 31, -22, '#c8202f'), cy(0.7, 0.7, 28, 8, -36, dy + 14, -22, '#c9cdcf'));
  // iniş mavnaları
  this.B0 = [V3(-250, 4, -90), V3(-235, 4, 95)];
  for (const p of this.B0)
    S.push(bx(62, 5, 44, p.x, 1.4, p.z, '#4a5157'), cy(17, 17, 0.12, 32, p.x, 3.95, p.z, '#2b2f33'), cy(15, 15, 0.14, 32, p.x, 3.97, p.z, '#e9ebe8'), cy(13.4, 13.4, 0.16, 32, p.x, 3.98, p.z, '#2b2f33'), bx(11, 0.3, 2, p.x, 4, p.z, '#e2b23a'), bx(2, 0.3, 11, p.x, 4, p.z, '#e2b23a'), bx(5, 5, 5, p.x - 27, 6, p.z - 17, '#d8dcdc'));
  // hizmet kulesi
  for (const x of [-3.6, 3.6]) for (const z of [-3.6, 3.6]) tw.push(bx(0.6, 66, 0.6, -13.5 + x, dy + 33, z, '#a83a32'));
  for (let y = 0; y < 66; y += 6) {
    const Y = dy + y + 6;
    tw.push(bx(7.8, 0.35, 7.8, -13.5, Y, 0, '#8a3a34'));
    for (const z of [-3.6, 3.6]) tw.push(rod([-17.1, Y - 6, z], [-9.9, Y, z], 0.17, '#c4544a', 4));
    for (const x of [-17.1, -9.9]) tw.push(rod([x, Y - 6, -3.6], [x, Y, 3.6], 0.17, '#c4544a', 4));
  }
  tw.push(bx(2.6, 66, 2.6, -13.5, dy + 33, 0, '#d8dadc'), rod([-13.5, dy + 66, 0], [-13.5, dy + 92, 0], 0.3, '#e9ebe8'), bx(9, 1.6, 0.5, -13.5, dy + 68, 3.6, '#c8202f'));
  // aydınlatma direkleri
  const F = [
    [44, 32],
    [44, -32],
    [-45, 32],
    [-45, -8],
  ];
  for (const [x, z] of F) S.push(cy(0.3, 0.5, 26, 8, x, dy + 13, z, '#b8bcc0'), bx(3.4, 1.4, 0.6, x, dy + 26, z, '#f4f0dc', Math.atan2(x, z)));
  const m1 = SN.mesh(S),
    m2 = SN.mesh(tw, 'm');
  m1.castShadow = m2.castShadow = false;
  G.add(m1, m2);
  this.lm = F.map(([x, z]) => {
    const s = SN.glow('#fff0c8', 13);
    s.position.set(x * 0.97, dy + 26, z * 0.97);
    G.add(s);
    return s;
  });
  this.bc = SN.glow('#ff3a2a', 7);
  this.bc.position.set(-13.5, dy + 92.5, 0);
  G.add(this.bc);
  // ışıkta parlayan gövde: gece projektör etkisi
  this.arm = [17, 34, 50].map((y) => {
    const a = SN.mesh([bx(8.2, 1.1, 1.5, 4.1, 0, 0, '#d8dadc'), bx(8.2, 0.2, 1.9, 4.1, 0.7, 0, '#a83a32'), bx(1.3, 2.4, 2.6, 7.6, 0, 0, '#c9cdcf'), rod([0, 2.6, 0], [7, 0.6, 0], 0.12, '#e8c81e')], 'm');
    a.castShadow = false;
    a.position.set(-10.2, dy + y, 0);
    G.add(a);
    return a;
  });
  // roket: ana gövde, ikinci kademe, iki yan motor; tabanı kendi orijininde
  const R = (this.R = new T.Group()),
    lat = (P, c, n) => [new T.LatheGeometry(P.map(([r, y]) => new T.Vector2(r, y)), n || 26), c],
    noz = (x, z, r) => lat([[r * 0.45, 1.6], [r * 0.6, 1.1], [r * 0.85, 0.5], [r, 0]].map(([a, b]) => [a, b]), '#3a3d40', 14).map((g) => (g.translate ? g.translate(x, 0, z) : g));
  const core = SN.mesh([lat([[2.4, 1.2], [2.6, 1.6], [2.6, 33]], W), lat([[2.62, 1.6], [2.62, 5]], K), lat([[2.61, 29.5], [2.61, 33]], K), noz(0, 0, 1.15), ...[0, 1, 2, 3].map((i) => noz(Math.cos(i * 1.571 + 0.785) * 1.55, Math.sin(i * 1.571 + 0.785) * 1.55, 0.85)), bx(0.3, 28, 0.7, 0, 17, 2.65, '#c9cdcf')], 'a'),
    up = SN.mesh([lat([[0.7, 30.2], [1.2, 31.5], [2.5, 33], [2.6, 33.2], [2.6, 45]], W), lat([[2.61, 33], [2.61, 34.2]], '#c8202f'), lat([[2.61, 44], [2.61, 45]], '#c8202f')], 'a'),
    fair = [0, 1].map((i) => {
      const g = new T.LatheGeometry([[2.6, 45], [3.2, 46.6], [3.2, 53], [2.9, 55.5], [2.2, 58], [1.2, 60], [0.35, 61], [0.01, 61.2]].map(([r, y]) => new T.Vector2(r, y)), 14, i * Math.PI, Math.PI),
        b = new T.LatheGeometry([[3.22, 47], [3.22, 48]].map(([r, y]) => new T.Vector2(r, y)), 14, i * Math.PI, Math.PI);
      return SN.mesh([[g, W], [b, '#c8202f']], 'd');
    }),
    sat = SN.mesh([bx(2, 3.4, 2, 0, 48, 0, '#d9b36a'), bx(0.2, 2.6, 4, 1.2, 48, 0, '#24406a'), bx(0.2, 2.6, 4, -1.2, 48, 0, '#24406a'), cy(1.1, 0.3, 0.7, 14, 0, 50.4, 0, '#f0f2f2')]),
    bs = () => {
      const g = new T.Group(),
        m = SN.mesh([lat([[1.5, 1.2], [1.6, 1.6], [1.6, 26]], W), lat([[1.6, 26], [1.5, 28], [1.1, 30], [0.5, 31.4], [0.01, 31.8]], '#c8202f'), lat([[1.62, 1.6], [1.62, 4]], K), lat([[1.62, 13], [1.62, 14.2]], '#c8202f'), noz(0, 0, 0.7), noz(0.85, 0, 0.55), noz(-0.85, 0, 0.55), noz(0, 0.85, 0.55), noz(0, -0.85, 0.55)]),
        l = [0, 1, 2, 3].map((i) => {
          const p = new T.Group(),
            q = SN.mesh([rod([0, 0, 0], [0, 7.4, 0], 0.22, K), bx(0.9, 0.3, 0.9, 0, 7.4, 0, '#8f9499'), rod([0.1, 3.5, 0], [0.4, 0.4, 0], 0.14, '#8f9499')]);
          p.add(q);
          p.position.set(Math.cos(i * 1.571) * 1.75, 1.9, Math.sin(i * 1.571) * 1.75);
          p.rotation.y = -i * 1.571;
          g.add(p);
          return q;
        }),
        f = SN.mesh([0, 1, 2, 3].map((i) => bx(1.5, 0.2, 1.1, Math.cos(i * 1.571) * 2.2, 25, Math.sin(i * 1.571) * 2.2, '#5a6066', -i * 1.571)));
      g.add(m, f);
      g.userData = { l, f };
      return g;
    };
  const tx = this.tur(),
    de = new T.Mesh(new T.CylinderGeometry(2.66, 2.66, 23, 20, 1, true, -0.55, 1.1), new T.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.6, depthWrite: false }));
  de.position.y = 17.5;
  const d2 = de.clone();
  de.rotation.y = Math.PI / 2;
  d2.rotation.y = -Math.PI / 2;
  core.add(de, d2);
  this.core = core;
  this.up = up;
  this.sat = sat;
  up.add(sat);
  this.fair = fair;
  up.add(...fair);
  this.bo = [bs(), bs()];
  this.fl = [SN.flame({ L: 62, r: 2.3, nd: 8, g: 1.8 }), SN.flame({ L: 44, r: 1.4, nd: 6 }), SN.flame({ L: 44, r: 1.4, nd: 6 }), SN.flame({ L: 30, r: 1.7, nd: 0, c0: '#cfe0ff', c1: '#6a86ff', sp: 0.5, g: 1.2 })];
  this.gl = SN.glow('#ffb060', 90);
  this.vk = this.cone();
  R.add(core, up, this.bo[0], this.bo[1], this.gl, this.vk, ...this.fl);
  for (const f of this.fl) f.rotation.z = -Math.PI / 2;
  for (const b of this.bo) {
    b.userData.fl = SN.flame({ L: 26, r: 1.1, nd: 4 });
    b.userData.fl.rotation.z = -Math.PI / 2;
    b.add(b.userData.fl);
  }
  G.add(R);
  this.dy = dy;
  this.ty = dy + 4.6; // roketin tabanı
  G.children[0].geometry.computeBoundingSphere();
  this.pad = { x: px, y: dy, z: pz };
  const st = SN.mesh([cy(4.4, 5.2, 1.4, 20, 0, dy + 3.6, 0, '#5a6066', 'y', true), ...[0, 1, 2, 3].map((i) => bx(1.1, 4.4, 1.1, Math.cos(i * 1.571 + 0.78) * 4.6, dy + 2.2, Math.sin(i * 1.571 + 0.78) * 4.6, '#c8702a'))], 'd');
  G.add(st);
  this.reset();
  if (FW.ob) FW.ob.push((this.ob = [px, pz, 90, dy + 95]));
  this.au = rnd(40, 75);
};
// azami basınç bulutu: burnun arkasında buhar konisi
RK.cone = function () {
  const T = GX.T,
    g = new T.CylinderGeometry(3.4, 11, 13, 30, 5, true).translate(0, 42, 0),
    p = g.attributes.position,
    C = new Float32Array(p.count * 4);
  for (let i = 0; i < p.count; i++) C.set([1, 1, 1, Math.pow(Math.sin(Math.PI * clamp((48.5 - p.getY(i)) / 13, 0, 1)), 1.5)], i * 4);
  g.setAttribute('color', new T.BufferAttribute(C, 4));
  const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false }));
  m.visible = false;
  return m;
};
// roket rampada, yeni gibi
RK.reset = function () {
  const R = this.R;
  if (!R) return;
  this.L = null;
  R.visible = true;
  R.position.set(0, this.ty, 0);
  R.quaternion.identity();
  R.scale.setScalar(1);
  for (const o of [this.core, this.up, ...this.bo]) {
    if (o.parent !== R) R.add(o);
    o.visible = true;
    o.quaternion.identity();
    o.position.set(0, 0, 0);
  }
  this.bo[0].position.set(0, 0, 4.4);
  this.bo[1].position.set(0, 0, -4.4);
  this.fl[1].position.set(0, 0.2, 4.4);
  this.fl[2].position.set(0, 0.2, -4.4);
  this.fl[3].position.set(0, 30.4, 0);
  this.gl.position.set(0, -4, 0);
  this.fair.forEach((f) => {
    f.position.set(0, 0, 0);
    f.rotation.set(0, 0, 0);
    f.visible = true;
  });
  for (const f of this.fl) f.visible = false;
  for (const b of this.bo) {
    b.userData.fl.visible = false;
    for (const l of b.userData.l) l.rotation.z = 0;
  }
  this.gl.visible = this.vk.visible = false;
  for (const a of this.arm) a.rotation.y = 0;
  if (this.ob) this.ob[3] = this.dy + 95;
};
RK.launch = function (sessiz) {
  if (!this.R || !this.R.parent) return false;
  if (this.L && this.L.t < 56) return false; // zaten geri sayımda ya da havada
  this.reset();
  const V = () => V3();
  this.L = { t: -10.6, n: 11, y: 0, v: 0, th: 0, p: V(), d: V3(0, 1, 0), sm: 0, sep: 0, st: 0, f: [], B: [], sessiz, az: 1.25, lq: V(), mx: 0 };
  HK.run('roket', 'geri');
  FM.radio('Fırlatma merkezi', 'Geri sayım başlıyor.');
  return true;
};
RK.far = function () {
  return Math.hypot(GX.cam.position.x - this.pad.x, GX.cam.position.z - this.pad.z);
};
RK.step = function (dt) {
  const L = this.L,
    R = this.R;
  if (!L) return;
  L.t += dt;
  const t = L.t,
    G = this.G,
    gx = G.position.x,
    gz = G.position.z,
    d = this.far(),
    near = d < 9000;
  // geri sayım
  const n = Math.ceil(-t);
  if (n < L.n && n >= 0) {
    L.n = n;
    if (n <= 10 && (!L.sessiz || d < 6500 || SN.W)) {
      FHUD.radio('Fırlatma merkezi', n ? RSAY[n] + '…' : RSAY[0]);
      FS.say(RSAY[n], '');
      if (SN.W) SN.cap(n ? String(n) : RSAY[0]);
    }
  }
  // kollar açılır, buhar
  for (let i = 0; i < 3; i++) this.arm[i].rotation.y = sstep(-6.5 + i * 1.1, -3 + i * 1.1, t) * 1.75;
  if (t < 1 && near && Math.random() < dt * 9 * PX.k) {
    const y = Math.random() < 0.5 ? 31 : 44;
    PX.e(gx + rnd(-1, 1), this.ty + y, gz + 2.8, FM.wind.x * 0.4 + rnd(-1, 1), -1.5, 3 + rnd(0, 2), 0.8, rnd(4, 7), rnd(2.5, 4.5), 0.95, 0.96, 0.98, 0.55, 2, 0.7, -0.6);
  }
  const ig = sstep(-2.6, -0.6, t);
  // su perdesi ve buhar bulutu: iki yana yuvarlanır
  if (t > -3 && t < 9 && near) {
    const s = t < 5 ? 1 : 1 - (t - 5) / 4;
    for (let i = PX.n(dt * 46 * s); i > 0; i--) {
      const q = Math.random() < 0.5 ? 1 : -1,
        v = rnd(18, 52) * (0.4 + 0.6 * ig);
      PX.e(gx + rnd(-7, 7), rnd(3, this.dy + 2), gz + q * rnd(8, 30), rnd(-14, 14), rnd(0, 7), q * v, 5, rnd(24, 44), rnd(11, 19), 0.93, 0.92, 0.9, 0.85, 2, 0.55, 0.55);
    }
    for (let i = PX.n(dt * 20 * s * ig); i > 0; i--) {
      const A = Math.random() * TAU,
        v = rnd(12, 30);
      PX.e(gx + Math.cos(A) * 8, this.dy + 3, gz + Math.sin(A) * 8, Math.cos(A) * v, rnd(1, 6), Math.sin(A) * v, 4, rnd(16, 28), rnd(7, 13), 0.9, 0.87, 0.82, 0.8, 2, 0.8, 0.8);
    }
  }
  if (t > -2.6 && !L.ig) {
    L.ig = 1;
    SN.boom(this.w(V3(), 0, 0), 1.6);
    if (near) for (let i = 0; i < 2; i++) PX.e(gx, this.dy + 4, gz, 0, 0, 0, 40, 60, 0.35 + i * 0.2, 1.2, 0.8, 0.4, 0.5, 5, 0.1, 0);
    SN.ring(gx, 0.6, gz, 20, 330, 5, '#f4fafa', 0.8, 0, 0.05);
  }
  if (t > 0 && !L.up) {
    L.up = 1;
    HK.run('roket', 'kalkti');
    this.ob[3] = 0;
    FM.radio('Fırlatma merkezi', 'Kalkış! Çiçek Simulator göğe yükseliyor.');
    if (SN.W) SN.cap('Kalkış!');
  }
  // ana hareket
  if (t > 0) {
    const s3 = L.st ? 26 : t > 34 ? 9 : 4 + 0.35 * t;
    L.v += s3 * dt * (L.st && t < L.st + 2 ? 0.1 : 1);
    L.th = 1.08 * sstep(7, 62, t) * (t > 7 ? 1 : 0);
    const st = Math.sin(L.th);
    L.d.set(Math.cos(L.az) * st, Math.cos(L.th), Math.sin(L.az) * st);
    L.p.addScaledVector(L.d, L.v * dt);
    R.position.set(L.p.x, this.ty + L.p.y, L.p.z);
    R.quaternion.setFromUnitVectors(SN.a1.set(0, 1, 0), L.d);
    SN.q.setFromAxisAngle(SN.a1.set(0, 1, 0), t * 0.02);
    R.quaternion.multiply(SN.q);
  }
  const alt = R.position.y,
    hi = sstep(1500, 11000, alt);
  // alevler
  const on1 = !L.st && t > -2.6,
    fl = this.fl;
  fl[0].visible = on1;
  fl[1].visible = fl[2].visible = on1 && !L.sep;
  fl[3].visible = !!L.st && t > L.st + 1.6;
  for (const f of fl)
    if (f.visible) {
      f.material.uniforms.t.value = GX.time;
      f.material.uniforms.p.value = f === fl[3] ? 1 : ig * rnd(0.94, 1.03);
    }
  fl[0].material.uniforms.sp.value = 0.1 + hi * 0.4;
  fl[1].material.uniforms.sp.value = fl[2].material.uniforms.sp.value = 0.1 + hi * 0.35;
  this.gl.visible = t > -2.6;
  const ds = GX.cam.position.distanceTo(this.w(SN.a2, 0, 0));
  this.gl.position.y = L.st ? 28 : -5;
  this.gl.scale.setScalar((24 + ds * 0.045) * (L.st ? 0.6 : 1) * ig * rnd(0.92, 1.06));
  this.gl.material.color.set(L.st ? '#b8c8ff' : '#ffb060');
  // çevreyi aydınlatan ateş ışığı
  if (t > -2.6 && t < 20 && near && !SN.C) {
    (SN.fp = SN.fp || V3()).copy(this.w(SN.a2, 0, 0)).y -= 8;
    SN.fk = Math.max(SN.fk || 0, ig * (1 - sstep(12, 20, t)) * 1.3 * rnd(0.85, 1.1));
    SN.fs = 34;
  }
  // duman sütunu
  if (t > 0.2 && t < 70 && !L.st) {
    L.sm += L.v * dt;
    const s0 = lerp(6, 12, hi) * (PX.k < 0.4 ? 1.4 : 1),
      g = s0 * lerp(1.9, 0.75, clamp(PX.k, 0, 1));
    let k = 0;
    const st = Math.max(g, L.v * dt / 3);
    while (L.sm > st && k++ < 5) {
      L.sm -= st;
      const p = this.w(SN.a2, 0, 0).addScaledVector(L.d, -L.sm - 26 - hi * 20);
      PX.e(p.x + rnd(-1, 1), Math.max(p.y, 4), p.z + rnd(-1, 1), rnd(-3, 3) - L.d.x * 12, rnd(-3, 3) - L.d.y * 14, rnd(-3, 3) - L.d.z * 12, s0, rnd(20, 30) + hi * 50, rnd(32, 52), 0.93, 0.91, 0.88, 0.85 - hi * 0.25, 0, 0.35, 0);
    }
  } else if (L.st && t > L.st + 1.6 && Math.random() < dt * 12 * PX.k) {
    // yüksekte genişleyen egzoz: denizanası
    const p = this.w(SN.a2, 28, 0),
      A = Math.random() * TAU,
      e = rnd(100, 260);
    SN.a3.set(-Math.sin(L.az), 0, Math.cos(L.az));
    PX.e(p.x, p.y, p.z, SN.a3.x * Math.cos(A) * e + L.d.x * 100, Math.sin(A) * e * 0.8, SN.a3.z * Math.cos(A) * e + L.d.z * 100, 20, rnd(260, 420), rnd(8, 13), 0.75, 0.86, 1, 0.2, 2, 0.35, 0);
  }
  // azami basınç
  const mq = Math.exp(-(((t - 25) / 2.6) ** 2));
  this.vk.visible = mq > 0.05;
  this.vk.material.opacity = mq * rnd(0.4, 0.55);
  if (t > 24 && !L.mx) {
    L.mx = 1;
    if (!L.sessiz || d < 6500) FHUD.radio('Fırlatma merkezi', 'En yüksek hava basıncı geçiliyor.');
    if (SN.W) SN.cap('En yüksek hava basıncı');
  }
  // yan motorlar ayrılır ve mavnalara döner
  if (t > 34 && !L.sep) {
    L.sep = 1;
    G.updateMatrixWorld(true);
    this.bo.forEach((b, i) => {
      G.attach(b);
      L.B.push({ b, p0: b.position.clone(), q0: b.quaternion.clone(), v0: L.d.clone().multiplyScalar(L.v * 13).add(V3(0, 0, i ? -900 : 900)), T: i ? 25.5 : 27.5, t: 0, i });
    });
    for (let i = PX.n(20); i > 0; i--) {
      const p = this.w(SN.a2, 28, 0);
      PX.e(p.x, p.y, p.z, L.d.x * L.v * 0.8 + rnd(-30, 30), L.d.y * L.v * 0.8 + rnd(-30, 30), L.d.z * L.v * 0.8 + rnd(-30, 30), 3, 18, rnd(1, 2.4), 0.95, 0.95, 0.95, 0.6, 2, 0.8, 0);
    }
    if (!L.sessiz || d < 6500) FHUD.radio('Fırlatma merkezi', 'Yan motorlar ayrıldı, eve dönüyorlar.');
    if (SN.W) SN.cap('Yan motorlar ayrıldı');
  }
  for (const B of L.B) this.home(B, dt);
  // ikinci kademe
  if (t > 49 && !L.st) {
    L.st = t;
    G.updateMatrixWorld(true);
    G.attach(this.core);
    L.c = { v: L.d.clone().multiplyScalar(L.v * 0.96), t: 0 };
    if (!L.sessiz || d < 6500) FHUD.radio('Fırlatma merkezi', 'İkinci kademe çalışıyor.');
    if (SN.W) SN.cap('İkinci kademe');
  }
  if (L.c) {
    L.c.t += dt;
    L.c.v.y -= 9.8 * dt;
    this.core.position.addScaledVector(L.c.v, dt);
    this.core.rotateX(dt * 0.5);
    if (this.core.position.y < 0 || L.c.t > 25) this.core.visible = false;
  }
  if (t > 54) {
    const u = t - 54;
    this.fair.forEach((f, i) => {
      f.position.set(0, -u * u * 9, (i ? -1 : 1) * u * 9);
      f.position.x = (i ? -1 : 1) * u * 14;
      f.rotation.x = (i ? -1 : 1) * u * 0.4;
      f.visible = u < 8;
    });
  }
  if (t > 56 && !L.uz) {
    L.uz = 1;
    HK.run('roket', 'uzay');
    FM.radio('Fırlatma merkezi', 'Uydu yörüngede. Teşekkürler Çiçek Simulator!');
    if (SN.W) SN.cap('Uydu yörüngede');
  }
  if (t > 84) R.visible = false;
  if (t > 110) this.reset();
  // ses: uzaklık kadar geç gelir, uzaklaştıkça boğuklaşır
  const ts = t - ds / 340,
    v = ts > -2.6 && ts < 75 ? sstep(-2.6, -0.4, ts) * Math.min(1, 700 / (220 + ds)) * (1 - sstep(55, 75, ts)) : 0;
  SN.vol('uzay', 'lowpass', 300, 0.6, v * 0.95, clamp(900 - ds * 0.09, 120, 900));
  SN.vol('uzay2', 'bandpass', 160, 0.9, v * 0.6 * (Math.random() < 0.3 ? 1.5 : 0.6), rnd(90, 260));
  if (v > 0.08) GM.shake = Math.max(GM.shake, v * 0.75);
};
RK.w = function (v, y, z) {
  return v.set(0, y, z || 0).applyQuaternion(this.R.quaternion).add(this.R.position).add(this.G.position);
};
// yan motorun dönüşü: yay çizer, son saniyelerde motorunu yakıp dik iner
RK.home = function (B, dt) {
  const b = B.b,
    P = this.B0[B.i],
    f = b.userData.fl;
  B.t += dt;
  const u = clamp(B.t / B.T, 0, 1),
    q = u * u,
    c = q * u,
    p1y = P.y + 1.4 + 7.2 - 1.8,
    p = b.position;
  if (u < 1) {
    // Hermite: başta roketin hızı, sonda dikey ve yavaş
    const h0 = 2 * c - 3 * q + 1,
      h1 = c - 2 * q + u,
      h2 = 3 * q - 2 * c,
      h3 = c - q;
    p.set(h0 * B.p0.x + h1 * B.v0.x + h2 * P.x, h0 * B.p0.y + h1 * B.v0.y + h2 * p1y - h3 * 500, h0 * B.p0.z + h1 * B.v0.z + h2 * P.z);
    SN.e.set(Math.sin(B.t * 0.7) * 0.05, 0, (1 - sstep(0.55, 0.85, u)) * 0.5 * Math.sin(B.t * 0.35 + 0.4));
    SN.q.setFromEuler(SN.e);
    b.quaternion.copy(B.q0).slerp(SN.q, sstep(0.08, 0.5, u));
    f.visible = (B.t > 2 && B.t < 5) || u > 0.72;
    f.material.uniforms.t.value = GX.time;
    f.material.uniforms.p.value = u > 0.72 ? 1 : 0.7;
    for (const l of b.userData.l) l.rotation.z = -sstep(0.84, 0.95, u) * 2.18;
    const wy = p.y + this.G.position.y;
    if (u > 0.86 && Math.random() < dt * 60 * PX.k) {
      const A = Math.random() * TAU,
        s = rnd(14, 30) * clamp(1 - wy / 160, 0, 1);
      if (s > 2) PX.e(this.G.position.x + P.x + Math.cos(A) * 3, P.y + 1, this.G.position.z + P.z + Math.sin(A) * 3, Math.cos(A) * s, 2, Math.sin(A) * s, 2.4, rnd(9, 17), rnd(3, 6), 0.9, 0.89, 0.87, 0.6, 2, 1, 0.8);
    }
  } else if (!B.ok) {
    B.ok = 1;
    p.set(P.x, p1y, P.z);
    b.quaternion.identity();
    f.visible = false;
    SN.boom(SN.a2.copy(p).add(this.G.position), 0.5);
    if (SN.W) SN.cap(B.i ? 'Birinci motor indi' : 'İkinci motor da indi');
  }
};
// ---------- izleme kamerası
SN.watch = function (on) {
  const a = FM.a;
  if (on && !SN.W) {
    if (!RK.R || SN.C || FM.st !== 'uc' || a.crash) return false;
    if (!(a.gnd && a.spd < 3) && !FM.ap) {
      FM.act('ap');
      if (!FM.ap) {
        UI.toast('Roketi izlemek için otopilotu aç ya da uçağı durdur.');
        return false;
      }
    }
    if (a.gnd) a.park = true;
    SN.on = true;
    SN.wt = -1;
    SN.W = RK.view;
    SN.film(true, '', 1);
    $('#sn-skip').textContent = 'Uçağa dön';
  } else if (!on && SN.W) {
    SN.W = null;
    SN.on = !!SN.C;
    SN.film(false, '');
    $('#sn-skip').textContent = 'Sahneyi geç';
  }
  return !!SN.W;
};
RK.view = function (dt, C, Lk, U) {
  const L = RK.L,
    G = RK.G.position,
    R = SN.ret,
    a = FM.a;
  if (!L || (!a.gnd && !FM.ap) || L.t > 66 || FM.done) {
    SN.watch(false);
    R.fov = 60;
    return R;
  }
  const t = L.t,
    v = SN.a4,
    kes = (n) => (SN.wt === n ? 0 : ((SN.wt = n), 1));
  U.set(0, 1, 0);
  R.near = 1;
  const top = RK.w(v, 28, 0);
  if (t < -4.5) {
    kes(0);
    const A = 0.62 + t * 0.028;
    C.position.set(G.x + Math.cos(A) * 128, RK.dy + 7 + (t + 11) * 1.2, G.z + Math.sin(A) * 128);
    Lk.set(G.x - 4, RK.dy + 33, G.z);
    R.fov = 50;
  } else if (t < 2.2) {
    kes(1);
    C.position.set(G.x + 31, RK.dy + 2.6, G.z + 27);
    Lk.set(G.x, RK.dy + 9 + Math.max(0, RK.L.p.y) * 0.8, G.z);
    R.fov = 62;
  } else if (t < 12) {
    kes(2);
    C.position.set(G.x + 190, 8 + (t - 2) * 1.2, G.z - 250);
    Lk.copy(top);
    Lk.y -= 24 + t * 2;
    R.fov = 46 - (t - 2) * 0.5;
  } else if (t < 22) {
    kes(3);
    C.position.set(G.x - 620, 30, G.z - 760);
    Lk.copy(top).addScaledVector(L.d, -46);
    R.fov = clamp((2 * Math.atan(150 / C.position.distanceTo(top))) / RAD, 5, 50);
  } else if (t < 49) {
    // roketin yanında uçan kamera
    kes(4);
    const A = L.az + 2.1 - (t - 22) * 0.045;
    C.position.copy(top).add(SN.a1.set(Math.cos(A) * 122, 14 - (t - 22) * 1.1, Math.sin(A) * 122));
    Lk.copy(top).addScaledVector(L.d, 2);
    R.fov = 52;
  } else if (t < 56.5) {
    kes(5);
    const A = L.az + 0.9 + (t - 49) * 0.04;
    RK.w(v, 44, 0);
    C.position.copy(v).add(SN.a1.set(Math.cos(A) * 74, 14, Math.sin(A) * 74));
    Lk.copy(v);
    R.fov = 52;
  } else {
    kes(6);
    const P = RK.B0[0],
      Q = RK.B0[1];
    C.position.set(G.x + (P.x + Q.x) / 2 + 150, 13, G.z + (P.z + Q.z) / 2 + 20);
    const y = Math.max(16, (RK.bo[0].position.y + RK.bo[1].position.y) / 2);
    Lk.set(G.x + P.x, 13 + 0.42 * Math.min(y, 330), G.z + (P.z + Q.z) / 2);
    R.fov = 74;
  }
  if (GX.VW < GX.VH) R.fov = Math.min(86, R.fov * 1.25);
  return R;
};

// ---------- JATO: gövdeye kenetlenen kalkış roketleri
RK.jato = function () {
  const a = FM.a,
    O = FM.ob;
  if (!O || FM.st !== 'uc' || a.crash || SN.C) return false;
  const J = this.J || (this.J = { st: 0, t: 0 });
  if (J.st === 1) return false;
  if (J.st === 2) {
    AU.deny();
    UI.toast(a.gnd ? 'Yeni kalkış roketleri takılıyor, uçağı durdur.' : 'Kalkış roketleri bitti. Pistte durunca yenileri takılır.');
    return false;
  }
  const S = O.S,
    K = KOP[a.id] || [S.span * 0.05],
    E = S.len,
    n = E < 14 ? 1 : E < 25 ? 2 : 3,
    r = clamp(E * 0.011 + 0.05, 0.13, 0.62),
    h = r * 9;
  J.st = 1;
  J.t = 0;
  J.r = r;
  J.sm = 0;
  J.b = [];
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const g = new GX.T.Group(),
        m = SN.kit('jato', () => [
          SN.cy(1, 1, 7.4, 16, 0, 0, 0, '#f0f1ee', 'x'),
          SN.cy(1.02, 1.02, 0.8, 16, 2.2, 0, 0, '#c8202f', 'x'),
          SN.cy(1.02, 1.02, 0.8, 16, -2.4, 0, 0, '#c8202f', 'x'),
          [new GX.T.SphereGeometry(1, 16, 8, 0, TAU, 0, Math.PI / 2).scale(1, 1.5, 1).rotateZ(-Math.PI / 2).translate(3.7, 0, 0), '#c8202f'],
          SN.cy(0.42, 0.85, 1.4, 14, -4.3, 0, 0, '#3a3d40', 'x', true),
          SN.bx(0.7, 1.6, 0.4, 1.6, 0.4, 0.9, '#8f9499'),
          SN.bx(0.7, 1.6, 0.4, -1.6, 0.4, 0.9, '#8f9499'),
        ]),
        f = SN.flame({ L: h * 1.9, r: r * 1.25, nd: 5 });
      m.scale.setScalar(r);
      f.rotation.z = Math.PI;
      f.position.x = -r * 5;
      f.visible = false;
      g.add(m, f);
      g.userData = { s, f };
      // kenetlenme yeri: kanadın arkası, gövdenin alt yanı
      g.position.set(-E * (JET(a.id) ? 0.2 : 0.13), -S.hg * 0.06 - (i - (n - 1) / 2) * r * 2.5, s * (K[0] + r * 0.7));
      g.userData.z = g.position.z;
      O.g.add(g);
      J.b.push(g);
    }
  J.gl = SN.glow('#ffb060', r * 34);
  J.gl.position.set(-E * 0.13 - r * 9, -S.hg * 0.06, 0);
  J.gl.visible = false;
  O.g.add(J.gl);
  HK.run('jato');
  AU.metal(0.5);
  FHUD.say('Roketler hazır!');
  return true;
};
RK.jstep = function (dt) {
  const J = this.J,
    a = FM.a,
    O = FM.ob;
  if (!J) return;
  J.t += dt;
  if (J.st === 2) {
    if (a.gnd && a.spd < 1.5) {
      if ((J.w = (J.w || 0) + dt) > 3) {
        J.st = 0;
        J.w = 0;
        UI.toast('Yeni kalkış roketleri takıldı.');
      }
    }
    return;
  }
  if (J.st !== 1) return;
  const t = J.t - 0.55,
    bt = O.S.len > 25 ? 9 : 6.6;
  for (const g of J.b) g.position.z = g.userData.z + g.userData.s * (1 - sstep(0, 0.45, J.t)) * J.r * 7;
  const p = t < 0 ? 0 : t < bt ? Math.min(1, t * 5) : Math.max(0, 1 - (t - bt) / 0.7);
  a.jt = p * 6.4 * (1 - sstep(0.62, 0.88, a.V / a.P.vmax));
  if (t > 0 && !J.on) {
    J.on = 1;
    AU.boom();
    GM.shake = Math.max(GM.shake, 1.2);
  }
  J.gl.visible = p > 0.05;
  J.gl.material.opacity = p * rnd(0.75, 1);
  for (const g of J.b) {
    const f = g.userData.f;
    f.visible = p > 0.05;
    f.material.uniforms.t.value = GX.time + g.position.z;
    f.material.uniforms.p.value = p * rnd(0.92, 1.05);
  }
  SN.vol('jato', 'lowpass', 900, 0.5, p * 0.6 * (FM.inn ? 0.6 : 1), 900 + rnd(-200, 200));
  if (p > 0.1) GM.shake = Math.max(GM.shake, FM.inn ? 0.32 : 0.22);
  // kalın beyaz iz
  if (p > 0.2) {
    J.sm += Math.max(a.spd, 9) * dt;
    const st = (J.r * 3) / clamp(PX.k, 0.35, 1);
    let k = 0;
    while (J.sm > st && k++ < 5) {
      J.sm -= st;
      const g = J.b[Math.floor(Math.random() * J.b.length)],
        q = SN.onPlane(SN.a1, g.position.x - J.r * 13, g.position.y, g.position.z).addScaledVector(a.v, -J.sm / Math.max(9, a.spd)),
        gy = FW.ground(q.x, q.z) + J.r * 2;
      PX.e(q.x, Math.max(q.y, gy), q.z, a.v.x * 0.2 - a.F.x * 16 + rnd(-1.5, 1.5), a.gnd ? rnd(0, 1.5) : a.v.y * 0.2 - a.F.y * 16, a.v.z * 0.2 - a.F.z * 16 + rnd(-1.5, 1.5), J.r * 2.4, J.r * rnd(13, 22) + 0.8, rnd(7, 12), 0.94, 0.92, 0.89, 0.85, 0, 1.6, 0.25);
    }
    if (GX.night || J.t < 3) SN.fp && SN.onPlane(SN.fp, -O.S.len * 0.35, 0, 0), SN.fp && (SN.fk = Math.max(SN.fk || 0, p * 0.7)), (SN.fs = 7 + J.r * 12);
  }
  if (t > bt + 1.3) this.jdrop();
};
RK.jdrop = function () {
  const J = this.J,
    a = FM.a;
  if (!J || J.st !== 1) return;
  a.jt = 0;
  SN.vol('jato', '', 0, 0, 0);
  FM.ob.g.updateMatrixWorld(true);
  for (const g of J.b) {
    SN.g.attach(g);
    g.userData.f.material.dispose();
    g.remove(g.userData.f);
    const ch = SN.chute('#c8202f', '#f4f0e6', J.r * 11);
    ch.visible = false;
    SN.g.add(ch);
    this.D.push({ g, ch, r: J.r, t: 0, v: a.v.clone().addScaledVector(a.R, g.userData.s * 5).addScaledVector(a.U, -3), w: rnd(-1.5, 1.5) });
  }
  FM.ob.g.remove(J.gl);
  J.gl.material.dispose();
  J.b = J.gl = null;
  J.on = 0;
  J.st = 2;
  J.w = 0;
  AU.metal(0.4);
  if (!SN.C) FHUD.say('Roketler ayrıldı');
};
RK.dstep = function (dt) {
  for (let i = this.D.length - 1; i >= 0; i--) {
    const D = this.D[i],
      p = D.g.position,
      o = sstep(0.8, 1.8, D.t);
    D.t += dt;
    if (!D.land) {
      D.v.y -= 9.81 * dt * (1 - o * 0.2);
      const k = damp(1.4 * o + 0.05, dt);
      D.v.x += (FM.wind.x * 0.6 - D.v.x) * k;
      D.v.z += (FM.wind.z * 0.6 - D.v.z) * k;
      D.v.y += (-7 - D.v.y) * k;
      p.addScaledVector(D.v, dt);
      SN.e.set(0, D.w * D.t * 0.3, -1.5 * o);
      D.g.quaternion.slerp(SN.q.setFromEuler(SN.e), damp(2, dt));
      const g = FW.ground(p.x, p.z) + D.r;
      if (p.y < g) {
        p.y = g;
        D.land = 0.01;
        if (FW.h(p.x, p.z) < 0.3) SN.splash(p.x, p.z, 1.2);
        else SN.dust(p.x, g, p.z, 0.8, 5);
      }
    } else {
      D.land += dt;
      D.g.rotation.z *= 1 - damp(4, dt);
    }
    const c = D.ch,
      R = c.userData.r;
    c.visible = D.t > 0.8 && !(D.land > 3);
    c.position.copy(p);
    c.position.y += D.land ? 0 : D.r * 3;
    const u = D.land ? Math.min(1, D.land / 1.5) : 0;
    c.scale.set(R * (0.15 + 0.85 * o), R * (0.4 + 0.6 * o) * (1 - u * 0.9), R * (0.15 + 0.85 * o));
    if (D.t > 45 || p.distanceToSquared(FM.a.p) > 3.6e7) {
      SN.g.remove(D.g, c);
      this.D.splice(i, 1);
    }
  }
};

// ---------- eğitim roketleri: yalnızca balonlara, ucunda konfeti var
RK.can = () => !!FM.a && ROKETLI.includes(FM.a.id);
RK.rk = function () {
  const m = SN.kit('erk', () => [
    SN.cy(0.1, 0.1, 2.1, 12, 0, 0, 0, '#f4f2ea', 'x'),
    SN.cy(0.103, 0.103, 0.3, 12, 0.5, 0, 0, '#f0641e', 'x'),
    [new GX.T.ConeGeometry(0.1, 0.4, 12).rotateZ(-Math.PI / 2).translate(1.25, 0, 0), '#f0641e'],
    ...[0, 1, 2, 3].flatMap((i) => [
      [new GX.T.BoxGeometry(0.34, 0.26, 0.02).translate(-0.88, 0.2, 0).rotateX(i * 1.571 + 0.785), '#f0641e'],
      [new GX.T.BoxGeometry(0.16, 0.16, 0.02).translate(0.72, 0.15, 0).rotateX(i * 1.571 + 0.785), '#c9cdcf'],
    ]),
  ]);
  return m;
};
RK.arm2 = function () {
  // kanat altına ray: yer, kanadın alt yüzü aşağıdan ışınla bulunur
  this.ry = null;
  const O = FM.ob,
    S = O && O.S;
  if (!O || !this.can()) return;
  const T = GX.T,
    rc = new T.Raycaster(),
    z = S.span * (JET(FM.a.id) ? 0.36 : 0.33);
  this.ry = [];
  O.g.updateMatrixWorld(true);
  const ml = [];
  O.g.traverseVisible((m) => m.isMesh && m.layers.isEnabled(0) && ml.push(m));
  for (const s of [-1, 1]) {
    let y = -0.35,
      x = -S.len * 0.03;
    for (const q of [0.02, -0.04, -0.1]) {
      const o = SN.a1.set(S.len * q, -S.gh - 2, s * z).applyMatrix4(O.g.matrixWorld);
      rc.set(o, SN.a2.set(0, 1, 0).applyQuaternion(O.g.quaternion));
      rc.far = S.gh * 2 + 4;
      const h = rc.intersectObjects(ml, false)[0];
      if (h) {
        y = -S.gh - 2 + h.distance;
        x = S.len * q;
        break;
      }
    }
    const g = new T.Group(),
      ray = SN.kit('eray', () => [SN.bx(1.5, 0.1, 0.09, 0, -0.2, 0, '#8f9499'), SN.bx(0.7, 0.24, 0.07, 0, -0.06, 0, '#9da3a8')]),
      m = this.rk();
    g.position.set(x, y, s * z);
    m.position.y = -0.36;
    g.add(ray, m);
    g.userData.sn = 1;
    O.g.add(g);
    this.ry.push({ g, m, t: 1, s });
  }
};
RK.fire = function () {
  const a = FM.a;
  if (!FM.ob || FM.st !== 'uc' || a.crash || SN.C) return false;
  if (!this.can()) {
    AU.deny();
    UI.toast('Eğitim roketleri F-16 ve Hürkuş’ta var.');
    return false;
  }
  if (a.gnd || a.agl < 25) {
    AU.deny();
    UI.toast('Eğitim roketi havada atılır.');
    return false;
  }
  if (!this.T.some((q) => !q.hit)) {
    this.targets(5, 1);
    FM.radio('Atış sahası', 'Hedef balonları önünde. Burnunu balona çevir ve ateşle.');
    return true;
  }
  const r = (this.ry || []).find((q) => q.t >= 1);
  if (!r) {
    AU.deny();
    return false;
  }
  r.t = 0;
  r.m.visible = false;
  const m = this.rk(),
    f = SN.flame({ L: 3.6, r: 0.17, nd: 5 });
  f.rotation.z = Math.PI;
  f.position.x = -1.05;
  m.add(f);
  r.g.localToWorld(m.position.set(0, -0.36, 0));
  m.quaternion.copy(a.q);
  SN.g.add(m);
  // önündeki en uygun hedef
  let tg = null,
    b = Math.cos(35 * RAD);
  for (const q of this.T) {
    if (q.hit) continue;
    const v = SN.a1.copy(q.p).sub(a.p),
      d = v.length(),
      c = v.dot(a.F) / d;
    if (d < 5500 && c - d / 60000 > b) {
      b = c - d / 60000;
      tg = q;
    }
  }
  this.M.push({ m, f, tg, t: 0, v: a.v.clone(), d: a.F.clone(), sp: a.v.length(), sm: 0 });
  AU.noiseHit('bandpass', 1400, 0.6, 0.7, 1.1, 260);
  GM.shake = Math.max(GM.shake, 0.35);
  if (tg) AU.tone('square', 1250, 0, 0.09, 0.15);
  return true;
};
RK.targets = function (n, kar) {
  const a = FM.a,
    T = GX.T,
    L = [],
    hx = Math.cos(a.hdg),
    hz = Math.sin(a.hdg);
  for (let i = this.T.length - 1; i >= 0; i--) if (this.T[i].hit || kar) this.tdel(i);
  for (let i = 0; i < n; i++) {
    const f = 1500 + i * 620,
      s = ((i % 3) - 1) * 420 + rnd(-120, 120),
      dr = kar && i % 3 === 2,
      g = new T.Group(),
      c = [
        ['#e02a3a', '#ffffff'],
        ['#f0a01e', '#ffffff'],
        ['#2a6ae0', '#ffffff'],
      ][i % 3];
    if (dr) {
      const m = SN.kit('dron', () => [SN.cy(0.5, 0.35, 5, 12, 0, 0, 0, '#f0641e', 'x'), SN.sp(0.5, 2.5, 0, 0, '#ffffff'), SN.bx(1.2, 0.12, 7, 0.2, 0.2, 0, '#f0641e'), SN.bx(0.8, 0.1, 2.6, -2.2, 0.3, 0, '#ffffff'), SN.bx(0.9, 1.3, 0.1, -2.2, 0.8, 0, '#ffffff')]);
      m.scale.setScalar(1.9);
      g.add(m);
    } else {
      g.add(
        SN.kit('hbal' + (i % 3), () => {
          const L2 = [];
          for (let k = 0; k < 6; k++) L2.push([new T.SphereGeometry(8, 28, 4, 0, TAU, (k * Math.PI) / 6, Math.PI / 6), k % 2 ? c[1] : c[0]]);
          L2.push([new T.ConeGeometry(1.1, 1.6, 12).translate(0, -8.4, 0), c[0]], SN.rod([0, -9, 0], [0, -20, 0], 0.07, '#e8e8e0'), SN.bx(0.1, 2.4, 4, 0, -19, 2, c[0]), SN.bx(0.12, 0.8, 4, 0, -19, 2, '#ffffff'));
          return L2;
        }),
      );
    }
    const p = g.position.set(a.p.x + hx * f - hz * s, 0, a.p.z + hz * f + hx * s);
    p.y = clamp(a.p.y + rnd(-70, 90), Math.max(0, FW.h(p.x, p.z)) + 170, 9000);
    SN.g.add(g);
    const q = { p, hit: false, g, t: rnd(0, 9), dr, y: p.y, cx: p.x, cz: p.z };
    this.T.push(q);
    L.push(q);
  }
  return L;
};
RK.tdel = function (i) {
  SN.g.remove(this.T[i].g);
  this.T.splice(i, 1);
};
RK.vur = function (q) {
  const p = q.p,
    C = ['#e02a3a', '#f0a01e', '#2a6ae0', '#34b45a', '#f4f0e6', '#d9b36a'];
  q.hit = true;
  q.g.visible = false;
  for (let i = PX.n(90); i > 0; i--) {
    const A = Math.random() * TAU,
      e = rnd(-1.4, 1.5),
      v = rnd(12, 52),
      c = SN.tc.set(C[i % 6]);
    PX.e(p.x, p.y, p.z, Math.cos(A) * Math.cos(e) * v, Math.sin(e) * v, Math.sin(A) * Math.cos(e) * v, 0.55, 0.5, rnd(3, 6.5), c.r, c.g, c.b, 1, 6, 1.5, -3.6);
  }
  for (let i = PX.n(26); i > 0; i--) {
    const A = Math.random() * TAU,
      e = rnd(-1.4, 1.5),
      v = rnd(8, 26),
      c = SN.tc.set(C[i % 3]).lerp(GX.hemi.color, 0.4);
    PX.e(p.x, p.y, p.z, Math.cos(A) * Math.cos(e) * v, Math.sin(e) * v, Math.sin(A) * Math.cos(e) * v, 2, rnd(8, 14), rnd(1.6, 3.4), c.r, c.g, c.b, 0.85, 2, 1.5, 0.4);
  }
  PX.e(p.x, p.y, p.z, 0, 0, 0, 16, 26, 0.25, 1.2, 1, 0.7, 0.6, 5, 0.1, 0);
  SN.boom(p, 0.55);
  AU.coin(4);
  const k = this.T.filter((x) => !x.hit).length;
  HK.run('hedef', q, k);
  FHUD.say(k ? 'İsabet! Kalan ' + k : 'Bütün hedefler tamam!');
};
RK.mstep = function (dt) {
  const M = this.M;
  for (const q of this.T) {
    if (q.hit) continue;
    q.t += dt;
    if (q.dr) {
      const A = q.t * 0.22,
        p = q.p;
      p.set(q.cx + Math.cos(A) * 260, q.y + Math.sin(q.t * 0.5) * 14, q.cz + Math.sin(A) * 260);
      q.g.rotation.set(0.35, -A - Math.PI / 2, 0, 'YXZ');
    } else {
      q.p.y = q.y + Math.sin(q.t * 0.6) * 5;
      q.g.rotation.y = q.t * 0.25;
    }
    if (q.p.distanceToSquared(FM.a.p) < (11 + FM.a.S.span * 0.4) ** 2) this.vur(q); // kanatla da patlar
  }
  for (const r of this.ry || [])
    if (r.t < 1) {
      r.t = Math.min(1, r.t + dt / 5);
      r.m.visible = r.t > 0.7;
      r.m.position.x = -(1 - sstep(0.7, 1, r.t)) * 1.6; // yeni roket raya arkadan sürülür
    }
  for (let i = M.length - 1; i >= 0; i--) {
    const m = M[i],
      p = m.m.position;
    m.t += dt;
    m.sp = Math.min(m.sp + 190 * dt, 620);
    if (m.tg && !m.tg.hit && m.t > 0.25) {
      const v = SN.a1.copy(m.tg.p).sub(p).normalize(),
        c = clamp(v.dot(m.d), -1, 1),
        A = Math.acos(c);
      if (A > 1.75) m.tg = null;
      else if (A > 1e-4) m.d.lerp(v, Math.min(1, (2.4 * dt) / A)).normalize();
    }
    const L = m.sp * dt,
      gy = FW.ground(p.x, p.z);
    let bit = m.t > 9 || p.y < gy + 1;
    for (const q of this.T) {
      if (q.hit) continue;
      const v = SN.a1.copy(q.p).sub(p),
        u = clamp(v.dot(m.d), 0, L);
      if (v.addScaledVector(m.d, -u).lengthSq() < 130) {
        this.vur(q);
        bit = true;
        break;
      }
    }
    p.addScaledVector(m.d, L);
    m.m.quaternion.setFromUnitVectors(SN.a2.set(1, 0, 0), m.d);
    m.m.rotateX(m.t * 5);
    m.f.material.uniforms.t.value = GX.time;
    m.sm += L;
    const st = 5 / clamp(PX.k, 0.3, 1);
    let k = 0;
    while (m.sm > st && k++ < 6) {
      m.sm -= st;
      PX.e(p.x - m.d.x * (m.sm + 3), p.y - m.d.y * (m.sm + 3), p.z - m.d.z * (m.sm + 3), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), 0.5, rnd(1.8, 3), rnd(3.5, 6), 0.95, 0.95, 0.95, 0.75, 0, 1, 0.1);
    }
    if (bit) {
      if (p.y < gy + 3) SN.dust(p.x, gy, p.z, 3, 10);
      m.f.material.dispose();
      SN.g.remove(m.m);
      M.splice(i, 1);
    }
  }
};
RK.clear = function () {
  if (!SN.g) return;
  for (const m of this.M) {
    m.f.material.dispose();
    SN.g.remove(m.m);
  }
  this.M.length = 0;
  while (this.T.length) this.tdel(0);
};
SN.X.push(() => {
  const J = RK.J;
  RK.clear();
  for (const D of RK.D) SN.g.remove(D.g, D.ch);
  RK.D.length = 0;
  if (J && J.b) {
    for (const g of J.b) g.userData.f.material.dispose();
    J.gl.material.dispose();
  }
  RK.J = null;
  RK.ry = null;
  if (RK.L) RK.reset();
  RK.au = rnd(40, 75);
});
HK.on('dunya', () => RK.build());
HK.on('start', () => RK.arm2());
HK.on('crash', () => RK.jdrop());
HK.on('act', (k) => {
  if (SV.on) return;
  if (k === 'jato') return RK.jato(), true;
  if (k === 'roket') return RK.fire(), true;
  if (k === 'firlat') {
    if (!RK.R || FM.st !== 'uc') return true;
    const uc = RK.L && RK.L.t < 60;
    if (!uc && !RK.launch()) return true;
    if (uc || (FM.a.gnd && FM.a.spd < 3) || FM.ap) SN.watch(true);
    else UI.toast('Geri sayım başladı. Bir daha basarsan kameradan izlersin.');
    return true;
  }
});
HK.on('step', (dt) => {
  RK.jstep(dt);
  RK.dstep(dt);
  RK.mstep(dt);
  const a = FM.a,
    P = RK.pad;
  if (!P || a.crash) return;
  // rampaya çarpma
  if (a.p.y < RK.dy + 88 && Math.abs(a.p.x - P.x) < 52 && Math.abs(a.p.z - P.z) < 38) {
    const x = a.p.x - P.x,
      z = a.p.z - P.z;
    if (a.p.y < RK.dy + 3 || (x > -19 && x < 5 && Math.abs(z) < 8)) FP.crash(a, 'Roket rampasına çarptın');
  }
  if (FM.mode !== 'okul' && FM.mode !== 'gorev' && FM.mode !== 'savas' && !RK.L && (RK.au -= dt) < 0) {
    RK.au = 300;
    RK.launch(1);
  }
});
SN.F.push((dt) => {
  if (!RK.R) return;
  RK.step(dt);
  const n = GX.night || !!(FTHEME[FW.key] || 0).al;
  for (const s of RK.lm) s.visible = n;
  RK.bc.visible = GX.time % 1.6 < 0.5;
  RK.but();
});
// ekrandaki düğmeler
RK.but = function () {
  const B = this.bt || (this.bt = ['b', 'jt', 'rk', 'fz', 'rn', 'ft'].map((k) => $('#sn-' + k))),
    a = FM.a,
    on = FM.st === 'uc' && FM.on && !SV.on && !SN.C && !SN.W && UI.cur === 'fhud' && !$('#fhud').classList.contains('off');
  const set = (i, k, v) => {
    const c = B[i].sc || (B[i].sc = {});
    if (c[k] === v) return;
    c[k] = v;
    if (k === 'txt') B[i].textContent = v;
    else if (k === 'hid') B[i].hidden = v;
    else B[i].classList.toggle(k, v);
  };
  set(0, 'on', on);
  if (!on) return;
  const J = this.J,
    js = J ? J.st : 0;
  set(1, 'hid', !(a.gnd || js === 1));
  set(1, 'on', js === 1);
  set(1, 'dim', js === 2);
  set(2, 'hid', !this.can() || a.gnd);
  if (this.can()) set(4, 'txt', this.T.some((q) => !q.hit) ? 'Roket ' + (this.ry || []).filter((q) => q.t >= 1).length : 'Hedef');
  const uc = this.L && this.L.t < 60;
  set(3, 'hid', FM.mode === 'okul' || (FM.mode === 'gorev' && !uc));
  set(3, 'on', !!uc);
  set(5, 'txt', uc ? 'İzle' : 'Fırlat');
};
for (const [i, k] of [
  ['jt', 'jato'],
  ['rk', 'roket'],
  ['fz', 'firlat'],
])
  $('#sn-' + i).addEventListener('click', () => FM.act(k));
