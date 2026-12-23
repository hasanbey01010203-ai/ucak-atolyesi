// =====================================================================
//  IŞIK ve ORTAK ÇİZİM: gökyüzü ışığı, çoğaltılmış nesneler, birleştirme
// =====================================================================
const TR = {};
TR.light = function (th) {
  const T = GX.T,
    t = th || this.th,
    u = GX.skyM.uniforms,
    sd = new T.Vector3(...t.sun).normalize();
  this.sd = sd;
  u.top.value.set(t.top);
  u.mid.value.set(t.mid);
  u.hor.value.set(t.hor);
  u.sc.value.set(t.sunC).multiplyScalar(t.night ? 0.5 : 1);
  u.sd.value.copy(sd);
  u.night.value = t.night ? 1 : 0;
  u.cl.value = t.cl;
  GX.sun.color.set(t.sunC);
  GX.sun.intensity = t.sunI;
  GX.hemi.color.set(t.hemi[0]);
  GX.hemi.groundColor.set(t.hemi[1]);
  GX.hemi.intensity = t.hemi[2];
  GX.scene.fog.color.set(t.fog[0]);
  GX.scene.fog.near = t.fog[1];
  GX.scene.fog.far = t.fog[2];
  GX.renderer.toneMappingExposure = t.exp;
  const f = GX.sM.uniforms;
  f.amb.value.setRGB(...t.smoke).multiplyScalar(0.75);
  f.sunc.value.set(t.sunC).multiplyScalar(t.night ? 0.12 : 0.5);
  f.fc.value.set(t.fog[0]);
  f.ff.value.set(t.fog[1], t.fog[2]);
  // yansıma haritası gökyüzünden üretilir
  const pm = new T.PMREMGenerator(GX.renderer),
    es = new T.Scene(),
    sk = new T.Mesh(GX.sky.geometry, GX.skyM);
  sk.scale.setScalar(50);
  es.add(sk);
  const gr = new T.Mesh(
    new T.CircleGeometry(48, 24),
    new T.MeshBasicMaterial({ color: new T.Color(t.ground[1]).multiplyScalar(t.night ? 0.5 : 0.6) }),
  );
  gr.rotation.x = -Math.PI / 2;
  gr.position.y = -2;
  es.add(gr);
  if (t.night)
    for (let k = 0; k < 7; k++) {
      const b = new T.Mesh(
        new T.PlaneGeometry(5, 1.6),
        new T.MeshBasicMaterial({ color: new T.Color('#ffc078').multiplyScalar(4), side: T.DoubleSide }),
      );
      const a = (k / 7) * TAU;
      b.position.set(Math.cos(a) * 16, 9, Math.sin(a) * 16);
      b.lookAt(0, 0, 0);
      es.add(b);
    }
  if (this.env) this.env.dispose();
  this.env = pm.fromScene(es, 0.02, 0.1, 100);
  GX.scene.environment = this.env.texture;
  GX.scene.environmentIntensity = t.env;
  pm.dispose();
  for (const m of es.children)
    if (m !== sk) {
      m.geometry.dispose();
      m.material.dispose();
    }
  GX.lampA.intensity = 0;
  GX.night = !!t.night;
  GX.head.visible = GX.night;
  for (const n of ['window_lit', 'lamp_glow']) if (GX.D.mats[n]) GX.mat(n).emissiveIntensity = t.night ? 1.6 : 0.15;
};
TR.speck = function (g, w, h, n, r, a) {
  for (let k = 0; k < n; k++) {
    g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * a * 0.6})` : `rgba(0,0,0,${r() * a})`;
    g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
  }
};
TR.inst = function (G, mat, L, shadow) {
  if (!L.length) return null;
  const T = GX.T,
    m = new T.InstancedMesh(G, mat, L.length),
    M = new T.Matrix4(),
    q = new T.Quaternion(),
    e = new T.Euler(),
    p = new T.Vector3(),
    s = new T.Vector3(),
    c = new T.Color();
  L.forEach((o, i) => {
    e.set(0, o.ry || 0, o.rz || 0);
    q.setFromEuler(e);
    p.set(o.x, o.y, o.z);
    const k = o.s || 1;
    s.set(k * (o.sx || 1), k * (o.sy || 1), k * (o.sx || 1));
    M.compose(p, q, s);
    m.setMatrixAt(i, M);
    if (o.c) m.setColorAt(i, c.set(o.c));
  });
  m.castShadow = shadow !== false && GX.hi;
  m.receiveShadow = true;
  m.computeBoundingSphere && m.computeBoundingSphere();
  GX.world.add(m);
  return m;
};
TR.merge = function (P) {
  const T = GX.T;
  return T.mergeGeometries(
    P.map(([g, c]) => {
      const G = g.index ? g.toNonIndexed() : g,
        n = G.attributes.position.count,
        C = new Float32Array(n * 3),
        k = new T.Color(c);
      for (let i = 0; i < n; i++) k.toArray(C, i * 3);
      G.setAttribute('color', new T.BufferAttribute(C, 3));
      G.deleteAttribute('uv');
      return G;
    }),
  );
};
