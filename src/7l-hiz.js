// =====================================================================
//  HIZ: görüntüyü bozmadan daha az çizim. Kokpitte önce kabin çizilir, arkasında kalan dünya boyanmaz;
//  uzaktaki park alanı tek parçaya iner; gölgelendiriciler hangarda önceden hazırlanır.
// =====================================================================
const HZ = { n: 0, L: [], sp: null };

// ---------- kokpit çizimi: 1) kabinin katı parçaları 2) dünya 3) kabinin camları
HZ.isik = function () {
  const s = GX.sun,
    T = GX.T;
  if (s.layers.isEnabled(1)) return;
  for (const o of [s, s.target, GX.hemi]) {
    o.layers.enable(1);
    o.layers.enable(2);
  }
  const l = (FM.cabL = new T.PointLight('#ffdfb0', 0, 9, 1.3));
  l.layers.set(1);
  l.layers.enable(2);
  GX.scene.add(l);
};
// camlar ayrı katmanda durur: dünyadan sonra çizilmeleri gerekir
HZ.katman = function () {
  const O = FM.ob;
  if (!O || (this.kO === O && ++this.n % 40)) return;
  this.kO = O;
  O.g.traverse((m) => {
    if (m.material && !Array.isArray(m.material) && m.layers.isEnabled(1) && m.material.transparent) m.layers.set(2);
    else if (m.material && m.layers.mask === 4 && !m.material.transparent) m.layers.set(1);
  });
};
// derinlik aralığı: kabin hep öndeki dilimde. Gölge haritası çizilirken aralık tam olmalı.
HZ.dilim = function (a, b) {
  const r = GX.renderer,
    g = r.getContext(),
    S = r.shadowMap;
  if (!S.hz) {
    const f = S.render;
    S.hz = [0, 1];
    S.render = function (...q) {
      g.depthRange(0, 1);
      f.apply(S, q);
      g.depthRange(S.hz[0], S.hz[1]);
    };
  }
  S.hz[0] = a;
  S.hz[1] = b;
  g.depthRange(a, b);
};
HZ.kokpit = function () {
  const r = GX.renderer,
    C = GX.cam,
    T = GX.T,
    s = GX.sun,
    k = s.shadow.camera,
    R = k.right,
    a = FM.a,
    c = FM.c2 || (FM.c2 = new T.PerspectiveCamera());
  this.katman();
  this.isik();
  c.copy(C);
  c.near = 0.03;
  c.far = 60;
  c.updateProjectionMatrix();
  c.updateMatrixWorld();
  const ckp = FM.view === 0 && FM.st !== 'board',
    L = FM.cabL;
  L.position
    .copy(C.position)
    .addScaledVector(a.U, ckp ? 0.16 : 0.35)
    .addScaledVector(a.F, ckp ? 0.12 : -0.2);
  L.intensity = FM.pw >= 1 || FM.st === 'board' ? (GX.night ? 0.9 : ckp ? 1.5 : 0.7) : 0.6;
  const sp = (this.v1 || (this.v1 = new T.Vector3())).copy(s.position),
    st = (this.v2 || (this.v2 = new T.Vector3())).copy(s.target.position),
    sc = GX.scene,
    f = sc.fog,
    gc = GX.hemi.groundColor.getHex(),
    kutu = (w) => {
      k.left = k.bottom = -w;
      k.right = k.top = w;
      k.updateProjectionMatrix();
    },
    ic = () => {
      s.target.position.copy(C.position);
      s.position.copy(C.position).addScaledVector(TR.sd, 12);
      s.updateMatrixWorld();
      s.target.updateMatrixWorld();
      sc.fog = null;
      GX.hemi.groundColor.set(GX.night ? '#2a2622' : '#96897a');
    },
    dis = () => {
      s.position.copy(sp);
      s.target.position.copy(st);
      s.updateMatrixWorld();
      s.target.updateMatrixWorld();
      sc.fog = f;
      GX.hemi.groundColor.setHex(gc);
    },
    SM = r.shadowMap,
    hava = a.agl > 60;
  r.autoClear = false;
  this.dilim(0, 1);
  r.clear();
  // 1
  ic();
  kutu(2.6);
  c.layers.set(1);
  this.dilim(0, 0.08);
  r.render(sc, c);
  kutu(R);
  // 2: havada dışarıya gölge düşecek yer yok, o geçiş atlanır
  dis();
  this.dilim(0.08, 1);
  if (hava) {
    SM.autoUpdate = false;
    s.shadow.intensity = 0;
  }
  C.layers.set(0);
  r.render(sc, C);
  s.shadow.intensity = 1;
  // 3
  ic();
  SM.autoUpdate = false;
  c.layers.set(2);
  this.dilim(0, 0.08);
  r.render(sc, c);
  SM.autoUpdate = true;
  dis();
  this.dilim(0, 1);
  r.autoClear = true;
};
// kokpitin gölgelendiricileri hangarda, arka planda hazırlanır: uçuşa girince takılma olmaz
HZ.hazirla = function () {
  const r = GX.renderer,
    O = FM.ob,
    T = GX.T;
  if (!r || !r.compileAsync || GX.legacy || !O || this.hO === O.id + GX.q + FW.key) return;
  this.hO = O.id + GX.q + FW.key;
  this.isik();
  this.kO = null;
  this.katman();
  const c = new T.PerspectiveCamera(),
    f = GX.scene.fog;
  c.layers.set(1);
  c.layers.enable(2);
  GX.scene.fog = null;
  try {
    const q = KP.on(O);
    r.compileAsync(O.inn, c, GX.scene).catch(() => 0);
    q && O.inn.remove(q);
  } catch (e) {
    /* hazırlanamazsa ilk karede derlenir */
  }
  GX.scene.fog = f;
};

// ---------- uzaktaki park alanı: yakında ayrıntılı uçaklar, uzakta tek parça, çok uzakta hiç
HZ.renk = function (m) {
  // boyalı gövdenin ortalama rengi
  const T = GX.T,
    c = m.color ? m.color.clone() : new T.Color('#ccc'),
    I = m.map && m.map.image;
  if (I)
    try {
      const k = document.createElement('canvas');
      k.width = k.height = 1;
      const g = k.getContext('2d', { willReadFrequently: true });
      g.drawImage(I, 0, 0, 1, 1);
      const d = g.getImageData(0, 0, 1, 1).data;
      c.multiply(new T.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, T.SRGBColorSpace));
    } catch (e) {
      /* okunamazsa malzeme rengi yeter */
    }
  return c;
};
HZ.vekil = function () {
  const T = GX.T,
    pk = FM.pk,
    L = [];
  let nv = 0,
    ni = 0;
  pk.updateMatrixWorld(true);
  const inv = pk.matrixWorld.clone().invert();
  for (const K of FM.pks) {
    const S = GX.D2.spec[K.id];
    K.q.children[0].traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || !m.geometry.index || m.material.transparent) return;
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      if (m.geometry.boundingSphere.radius < S.len * 0.3) return;
      L.push(m);
      nv += m.geometry.attributes.position.count;
      ni += m.geometry.index.count;
    });
  }
  const P = new Float32Array(nv * 3),
    N = new Int8Array(nv * 3),
    C = new Uint8Array(nv * 3),
    I = new Uint32Array(ni),
    v = new T.Vector3(),
    M = new T.Matrix4();
  let o = 0,
    k = 0;
  for (const m of L) {
    const G = m.geometry,
      p = G.attributes.position,
      n = G.attributes.normal,
      c = this.renk(m.material);
    M.multiplyMatrices(inv, m.matrixWorld);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(M).toArray(P, (o + i) * 3);
      v.fromBufferAttribute(n, i).transformDirection(M);
      N[(o + i) * 3] = v.x * 127;
      N[(o + i) * 3 + 1] = v.y * 127;
      N[(o + i) * 3 + 2] = v.z * 127;
      C[(o + i) * 3] = clamp(c.r, 0, 1) * 255;
      C[(o + i) * 3 + 1] = clamp(c.g, 0, 1) * 255;
      C[(o + i) * 3 + 2] = clamp(c.b, 0, 1) * 255;
    }
    for (let i = 0; i < G.index.count; i++) I[k++] = G.index.getX(i) + o;
    o += p.count;
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(P, 3));
  G.setAttribute('normal', new T.BufferAttribute(N, 3, true));
  G.setAttribute('color', new T.BufferAttribute(C, 3, true));
  G.setIndex(new T.BufferAttribute(I, 1));
  const m = new T.Mesh(G, this.vM && this.vR === GX.renderer ? this.vM : (this.vM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.1 })));
  this.vR = GX.renderer;
  m.name = 'vekil';
  m.visible = false;
  pk.add(m);
  return m;
};
HZ.park = function () {
  const pk = FM.pk,
    C = GX.cam.position;
  if (!pk || !FM.pks) return;
  const d = FM.st === 'hangar' ? 0 : Math.hypot(C.x - pk.position.x - 320, C.y - pk.position.y, C.z - pk.position.z - PARKZ),
    y = d < 750 ? 0 : d < 7000 ? 1 : 2;
  if (y === 1) {
    const a = FM.pks.map((K) => K.key).join();
    if (!this.vk || this.vk.parent !== pk || this.va !== a) {
      if (this.vk) {
        this.vk.removeFromParent();
        this.vk.geometry.dispose();
      }
      this.va = a;
      this.vk = this.vekil();
      this.py = -1;
    }
  }
  if (this.py === y && this.pk === pk && this.pn === pk.children.length) return;
  this.py = y;
  this.pk = pk;
  this.pn = pk.children.length;
  for (const m of pk.children) {
    if (m === this.vk) m.visible = y === 1;
    else if (!m.isSprite && !FM.men.includes(m)) m.visible = !y;
  }
};
// uçak uzaktayken havaalanındaki küçük nesneler çizilmez
HZ.meydan = function () {
  const T = GX.T,
    g = FW.g;
  if (!g) return;
  if (this.mg !== g || this.mc !== g.children.length) {
    this.mg = g;
    this.mc = g.children.length;
    for (const [m] of this.L) if (m.hzg) m.visible = !(m.hzg = 0);
    this.L = [];
    const B = new T.Box3(),
      S = new T.Sphere();
    for (const G of g.children) {
      if (!G.isGroup || G === FM.pk || G.children.length < 6) continue;
      for (const m of G.children) {
        if (!m.isMesh || m.isInstancedMesh || !m.frustumCulled || !m.visible || (m.material && m.material.isMeshBasicMaterial)) continue;
        B.setFromObject(m).getBoundingSphere(S);
        // 1 pikselden küçük kalınan uzaklık
        if (S.radius > 0 && S.radius < 30) this.L.push([m, S.center.clone(), S.radius * 420 + 400]);
      }
    }
  }
  const C = GX.cam.position;
  for (const [m, c, r] of this.L) {
    const u = c.distanceTo(C) > r;
    if (u && m.visible) {
      m.visible = false;
      m.hzg = 1;
    } else if (!u && m.hzg) {
      m.visible = true;
      m.hzg = 0;
    }
  }
};
// büyük uçakta avuç içi kadar parçanın gölgesi seçilmez, gölge haritasına çizilmez
HZ.golge = function () {
  const O = FM.ob;
  if (!O || (this.gO === O && this.gn === O.g.children.length)) return;
  this.gO = O;
  this.gn = O.g.children.length;
  const v = new GX.T.Vector3();
  O.g.updateMatrixWorld(true);
  O.g.traverse((m) => {
    if (!m.isMesh || !m.castShadow || !m.layers.isEnabled(0)) return;
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    if (m.geometry.boundingSphere.radius * m.getWorldScale(v).x < O.S.len * 0.011) m.castShadow = false;
  });
};
HK.on('frame', (dt) => {
  if (GX.legacy || !GX.ok || !FM.ob) return;
  HZ.t = (HZ.t || 0) - dt;
  if (HZ.t > 0) return;
  HZ.t = 0.35;
  HZ.park();
  HZ.meydan();
  if (GX.q !== 'low') HZ.golge();
  if (FM.st === 'hangar') {
    HZ.hs = HZ.ho === FM.ob ? HZ.hs + 0.35 : 0;
    HZ.ho = FM.ob;
    if (HZ.hs > 1.5) HZ.hazirla();
  }
});
