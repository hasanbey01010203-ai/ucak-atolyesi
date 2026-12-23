// =====================================================================
//  CANLI DÜNYA: yollar ve arabalar, tekneler, balonlar, rüzgâr türbinleri, camiler, martılar, yolcu uçakları, yağmur
// =====================================================================
const TOWNS = [
  [3900, 900, 620, 260],
  [-2600, 500, 520, 200],
  [900, -2100, 420, 130],
  [6500, -1500, 620, 240],
  [10800, -4300, 520, 170],
  [17600, -5600, 460, 130],
  [-5200, -2400, 600, 190],
  [8200, 300, 700, 260],
];
FW.coast = (x) => 1900 + (nz(x / 2600, 3.3) - 0.5) * 2200;
// yakın arazi ağının tam yüksekliği (üçgenlerle aynı), arabalar havada kalmasın
FW.mesh = function (x, z) {
  const s = GX.q === 'low' ? 74 : 48,
    i = Math.floor(x / s),
    j = Math.floor(z / s),
    u = x / s - i,
    v = z / s - j,
    a = this.h((i + 1) * s, j * s),
    b = this.h(i * s, (j + 1) * s);
  if (u + v < 1) {
    const o = this.h(i * s, j * s);
    return o + (a - o) * u + (b - o) * v;
  }
  const c = this.h((i + 1) * s, (j + 1) * s);
  return c + (b - c) * (1 - u) + (a - c) * (1 - v);
};
FW.roads = function () {
  if (this.rd) return this.rd;
  const A = [],
    R = (this.rd = []);
  for (let x = -11500; x <= 25500; x += 420) {
    let z = this.coast(x) - 430;
    if (x > -1400 && x < 4000) z = Math.max(z, 640);
    A.push([x, z]);
  }
  const near = A.reduce((a, b) => (Math.abs(b[0] - 4400) < Math.abs(a[0] - 4400) ? b : a));
  for (const P of [
    A,
    [
      near,
      [5100, -300],
      [6300, -1300],
      [7600, -2300],
      [9300, -3500],
      [10700, -4250],
      [12000, -5200],
      [13200, -6150],
      [14200, -6470],
      [15600, -6470],
      [17500, -5700],
    ],
    [
      [-2600, A.reduce((a, b) => (Math.abs(b[0] + 2600) < Math.abs(a[0] + 2600) ? b : a))[1]],
      [-2700, 300],
      [-3600, -900],
      [-5100, -2350],
    ],
  ]) {
    const V = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(0, i - 1)],
        b = P[i],
        c = P[i + 1],
        d = P[Math.min(P.length - 1, i + 2)];
      for (let k = 0; k < 8; k++) {
        const u = k / 8,
          q = u * u,
          w = q * u,
          f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * q + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * w);
        V.push([f(0), f(1)]);
      }
    }
    V.push(P[P.length - 1]);
    let L = 0;
    V.forEach((v, i) => {
      if (i) L += Math.hypot(v[0] - V[i - 1][0], v[1] - V[i - 1][1]);
      v.l = L;
    });
    V.L = L;
    R.push(V);
  }
  return R;
};
// yol haritası: her piksel en yakın yola işaretli uzaklık (yol ağı 1 kırmızı, 2 yeşil)
FW.roadMap = function () {
  const T = GX.T,
    W = 1024,
    H = 512,
    X0 = -12000,
    Z0 = -15500,
    S = 38000 / W,
    D = new Uint8Array(W * H * 4).fill(255),
    B = [new Float32Array(W * H).fill(1e9), new Float32Array(W * H).fill(1e9)];
  this.roads().forEach((V, n) => {
    const F = B[n ? 1 : 0];
    for (let i = 1; i < V.length; i++) {
      const [ax, az] = V[i - 1],
        [bx, bz] = V[i],
        dx = bx - ax,
        dz = bz - az,
        l = dx * dx + dz * dz,
        m = 170;
      for (let q = Math.max(0, Math.floor((Math.min(az, bz) - m - Z0) / S)); q <= Math.min(H - 1, (Math.max(az, bz) + m - Z0) / S); q++)
        for (let p = Math.max(0, Math.floor((Math.min(ax, bx) - m - X0) / S)); p <= Math.min(W - 1, (Math.max(ax, bx) + m - X0) / S); p++) {
          const x = X0 + (p + 0.5) * S - ax,
            z = Z0 + (q + 0.5) * S - az,
            t = clamp((x * dx + z * dz) / l, 0, 1),
            d = Math.hypot(x - dx * t, z - dz * t),
            o = q * W + p;
          if (d < Math.abs(F[o])) F[o] = d * (x * dz - z * dx < 0 ? -1 : 1);
        }
    }
  });
  for (let o = 0; o < W * H; o++) for (let c = 0; c < 2; c++) D[o * 4 + c] = Math.round(clamp(B[c][o], -127, 127) + 128);
  this.rB = B;
  this.rF = (x, z) => {
    const p = Math.floor((x - X0) / S),
      q = Math.floor((z - Z0) / S);
    return p < 0 || q < 0 || p >= W || q >= H ? 999 : Math.min(Math.abs(B[0][q * W + p]), Math.abs(B[1][q * W + p]));
  };
  const t = new T.DataTexture(D, W, H, T.RGBAFormat);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
};
// arazi boyasına eklenen yol ve sokaklar
FW.roadGL = {
  head: () => 'uniform sampler2D rm; uniform vec3 tw[' + TOWNS.length + '];\n',
  body: () => `
      { vec2 q_=texture2D(rm,(P-vec2(-12000.0,-15500.0))/vec2(38000.0,19000.0)).rg*255.0-128.0; float a1=abs(q_.x), a2=abs(q_.y), px=max(fwidth(P.x)+fwidth(P.y),0.4), wd=7.0, fade=1.0-smoothstep(5000.0,9000.0,e_);
      float st_=0.0; for(int i=0;i<${TOWNS.length};i++){ vec2 v_=P-tw[i].xy; st_=max(st_,1.0-smoothstep(tw[i].z*0.8,tw[i].z*0.86,length(v_))); } if(st_>0.0&&vwp.y>3.0){ vec2 g_=abs(mod(P+13.0,vec2(78.0,52.0))-vec2(39.0,26.0)); g_=vec2(39.0,26.0)-g_; float s_=min(g_.x,g_.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.17,0.19,0.10),st_*0.35*fade); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.10,0.098,0.095),st_*(1.0-smoothstep(3.2,3.2+px,s_))*fade*0.9); }
      if(vwp.y>1.0){ float m1=1.0-smoothstep(wd,wd+px,a1), m2=1.0-smoothstep(4.6,4.6+px,a2), sh=max(1.0-smoothstep(wd+3.0,wd+6.0+px,a1),1.0-smoothstep(7.0,9.0+px,a2)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.23,0.2,0.13),sh*0.55*fade); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.075,0.075,0.08),max(m1,m2)*fade); float ln=max((1.0-smoothstep(0.2,0.2+px,abs(a1-6.2)))*m1,max((1.0-smoothstep(0.18,0.18+px,a1))*m1,(1.0-smoothstep(0.15,0.15+px,a2))*m2)*step(0.45,fract((P.x+P.y)/16.0))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.6),ln*fade*smoothstep(1400.0,300.0,e_)*0.8); } }`,
};
FW.life = function () {
  const T = GX.T,
    r = mulberry32(77),
    lo = GX.q === 'low',
    M4 = new T.Matrix4(),
    col = new T.Color(),
    std = (o) => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.75 }, o)),
    box = (a, b, c, x, y, z) => new T.BoxGeometry(a, b, c).translate(x, y, z),
    cyl = (a, b, h, n, x, y, z) => new T.CylinderGeometry(a, b, h, n).translate(x, y, z);
  this.ob = [];
  this.lf = {};
  const inst = (g, m, n) => {
      const o = new T.InstancedMesh(g, m, n);
      o.frustumCulled = false;
      this.g.add(o);
      return o;
    },
    F = this.lf;
  // arabalar
  {
    const n = lo ? 50 : GX.q === 'medium' ? 120 : 200,
      g = TR.merge([
        [box(4.4, 0.75, 1.8, 0, 0.75, 0), '#ffffff'],
        [box(2.3, 0.62, 1.6, -0.2, 1.42, 0), '#20262c'],
        [box(4.5, 0.3, 1.5, 0, 0.35, 0), '#101214'],
      ]),
      C = ['#d8dadc', '#f2f2ef', '#1c1e22', '#8c9298', '#a81c1c', '#1f4a8a', '#c98a1c', '#2f5a3a'];
    F.car = inst(g, std({ roughness: 0.4 }), n);
    F.hl = inst(new T.SphereGeometry(0.55, 5, 4), new T.MeshBasicMaterial({ fog: false }), n * 2);
    this.lit.push(F.hl);
    F.C = [];
    for (let i = 0; i < n; i++) {
      const V = this.rd[i % 5 === 0 ? 1 : i % 11 === 0 ? 2 : 0],
        bus = r() < 0.12;
      F.C.push({ V, s: r() * V.L, d: r() < 0.5 ? 1 : -1, v: 17 + r() * 14, z: bus ? 2.4 : 1, y: bus ? 1.9 : 1 });
      F.car.setColorAt(i, col.set(bus ? '#e8e4da' : C[Math.floor(r() * 8)]));
      F.hl.setColorAt(i * 2, col.set('#fff1cc').multiplyScalar(1.6));
      F.hl.setColorAt(i * 2 + 1, col.set('#ff2010').multiplyScalar(1.4));
    }
  }
  // tekneler: yük gemisi, feribot, yelkenli
  {
    const ship = TR.merge([
        [box(120, 9, 18, 0, 1.5, 0), '#7c2a22'],
        [box(14, 9, 14, 66, 2.5, 0).scale(1, 1, 0.6), '#7c2a22'],
        [box(12, 16, 16, -48, 13, 0), '#eceae4'],
        [cyl(1.6, 2, 9, 8, -52, 24, 0), '#d8a020'],
        ...[
          [-28, '#2c6ea0'],
          [-12, '#c4542a'],
          [4, '#3a7a4a'],
          [20, '#d0a030'],
          [36, '#8a3a7a'],
          [50, '#c8ccd0'],
        ].map(([x, c], i) => [box(14, 6 + (i % 3) * 2.6, 15, x, 9 + (i % 3) * 1.3, 0), c]),
      ]),
      fer = TR.merge([
        [box(62, 6, 15, 0, 1.4, 0), '#f3f3f0'],
        [box(62.4, 1.2, 15.3, 0, 3, 0), '#c3161c'],
        [box(46, 4, 13, -2, 6.4, 0), '#f3f3f0'],
        [box(46.4, 1.3, 13.3, -2, 6.8, 0), '#26323c'],
        [box(12, 3.4, 10, 12, 10, 0), '#f3f3f0'],
        [cyl(1.6, 2, 6, 10, -10, 11, 0), '#c3161c'],
      ]),
      sail = TR.merge([
        [box(11, 1.8, 3, 0, 1.3, 0), '#fafafa'],
        [cyl(0.12, 0.12, 14, 5, 0.8, 7.5, 0), '#7a6a54'],
        [
          new T.BufferGeometry()
            .setAttribute('position', new T.Float32BufferAttribute([0.6, 2, 0, -5, 2, 0.6, 0.6, 14, 0, 1, 2, 0, 0.9, 13, 0, 5.4, 1.6, 0.5], 3))
            .setAttribute('normal', new T.Float32BufferAttribute([0, 0.2, 1, 0, 0.2, 1, 0, 0.2, 1, 0, 0.2, 1, 0, 0.2, 1, 0, 0.2, 1], 3)),
          '#ffffff',
        ],
      ]);
    F.B = [];
    const wk = GX.tex(
      64,
      256,
      (g, w, h) => {
        const q = g.createLinearGradient(0, 0, 0, h);
        q.addColorStop(0, 'rgba(255,255,255,.85)');
        q.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = q;
        g.beginPath();
        g.moveTo(w * 0.42, 0);
        g.lineTo(w * 0.58, 0);
        g.lineTo(w, h);
        g.lineTo(0, h);
        g.fill();
      },
      true,
    );
    for (const [g, n, v, len, wd, dm] of [
      [ship, 4, 6, 420, 60, 2600],
      [fer, 5, 9, 260, 46, 900],
      [sail, lo ? 8 : 18, 3, 40, 12, 350],
    ]) {
      const m = inst(g, std({ side: T.DoubleSide }), n),
        w = inst(
          new T.PlaneGeometry(wd, len)
            .rotateX(-Math.PI / 2)
            .rotateY(-Math.PI / 2)
            .translate(-len / 2 - (len > 100 ? 25 : 4), 0.6, 0),
          new T.MeshBasicMaterial({ map: wk, transparent: true, depthWrite: false, opacity: 0.5 }),
          n,
        );
      w.renderOrder = 1;
      for (let i = 0; i < n; i++)
        F.B.push({
          m,
          w,
          i,
          x: -9000 + r() * 30000,
          o: dm + r() * dm * 1.6,
          v: v * (0.7 + r() * 0.6) * (r() < 0.5 ? 1 : -1),
          p: r() * 9,
          s: len > 100 ? 0.15 : 0.5,
        });
    }
  }
  // sıcak hava balonları
  {
    const L = lo ? 5 : 10,
      seg = 16,
      prof = [
        [0.3, -9.4],
        [2.6, -7.4],
        [5.6, -3.2],
        [7.3, 0.6],
        [7.6, 3],
        [6.8, 6],
        [4.6, 8.4],
        [2, 9.6],
        [0, 9.9],
      ].map(([a, b]) => new T.Vector2(a, b));
    const g = new T.LatheGeometry(prof, seg).toNonIndexed(),
      C = new Float32Array(g.attributes.position.count * 3),
      P = g.attributes.position;
    for (let i = 0; i < P.count; i += 3) {
      const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3,
        z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3,
        k = Math.floor(((Math.atan2(z, x) + Math.PI) / TAU) * seg) % 2;
      for (let j = 0; j < 3; j++) (C.fill(k ? 1 : 0.96, (i + j) * 3, (i + j) * 3 + 3), !k && C.set([0.95, 0.9, 0.78], (i + j) * 3));
    }
    g.setAttribute('color', new T.BufferAttribute(C, 3));
    g.deleteAttribute('uv');
    const k = TR.merge([
      [box(1.7, 1.2, 1.7, 0, -13, 0), '#6a4424'],
      ...[
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => [cyl(0.05, 0.05, 4, 3, a * 0.7, -10.8, b * 0.7), '#d8d0c0']),
    ]);
    F.bal = inst(g, std({ roughness: 0.6, side: T.DoubleSide }), L);
    F.bas = inst(k, std(), L);
    F.L = [];
    const Q = ['#e23a2a', '#f0a020', '#2a7ad0', '#8a3ac0', '#2aa06a', '#e8602a', '#d02a7a', '#20a0b0', '#f0c830', '#4a5ae0'];
    for (let i = 0; i < L; i++) {
      const a = i * 2.4,
        d = 120 + i * 85,
        x = 4300 + Math.cos(a) * d,
        z = -3700 + Math.sin(a) * d * 0.8,
        y = this.ground(x, z) + 90 + r() * 150;
      F.L.push([x, y, z, r() * 9]);
      F.bal.setColorAt(i, col.set(Q[i]));
      this.ob.push([x, z, 170, y + 30]);
    }
  }
  // denizde rüzgâr türbinleri
  {
    const n = 7;
    F.pole = inst(
      TR.merge([
        [cyl(1.4, 2.6, 92, 10, 0, 46, 0), '#eef0f0'],
        [box(9, 3.6, 3.6, -1.5, 93, 0), '#eef0f0'],
        [cyl(3, 3, 6, 10, 0, 3, 0), '#e8b820'],
      ]),
      std(),
      n,
    );
    const bl = [];
    for (let k = 0; k < 3; k++)
      bl.push([new T.BoxGeometry(0.5, 44, 2.6).translate(0, 23, 0).applyMatrix4(new T.Matrix4().makeRotationX((k * TAU) / 3)), '#f6f7f7']);
    bl.push([new T.SphereGeometry(1.8, 8, 6), '#e4e6e6']);
    F.rot = inst(TR.merge(bl), std(), n);
    F.W = [];
    for (let i = 0; i < n; i++) {
      const x = 5200 + i * 420,
        z = this.coast(x) + 1500 + (i % 2) * 380;
      F.W.push([x, z, r() * 6]);
      F.pole.setMatrixAt(i, M4.makeTranslation(x, 0, z));
      this.ob.push([x, z, 150, 142]);
    }
  }
  // köy camileri: kubbe ve minare
  {
    const g = TR.merge([
        [box(20, 10, 20, 0, 5, 0), '#e6e0d2'],
        [new T.SphereGeometry(8.6, 18, 10, 0, TAU, 0, Math.PI / 2).translate(0, 10, 0), '#8d9aa2'],
        [cyl(0.15, 0.15, 3, 5, 0, 20, 0), '#d8b040'],
        [cyl(1.1, 1.4, 30, 10, 13, 15, 11), '#efe9dc'],
        [cyl(2, 1.4, 1.6, 10, 13, 23, 11), '#d8d0be'],
        [new T.ConeGeometry(1.4, 7, 10).translate(13, 33.5, 11), '#66757e'],
        [box(8, 6, 5, 0, 3, 12), '#d8d0be'],
      ]),
      L = [];
    for (const [x, z] of TOWNS) {
      const X = Math.round(x / 78) * 78 + 26,
        Z = Math.round(z / 52) * 52,
        y = this.h(X, Z);
      if (y > 3) L.push([X, y, Z]);
    }
    const m = inst(g, std({ roughness: 0.85 }), L.length);
    L.forEach((p, i) => m.setMatrixAt(i, M4.makeTranslation(p[0], p[1] - 0.6, p[2])));
  }
  // deniz feneri
  {
    const x = 2900,
      z = this.coast(x) - 25,
      y = this.ground(x, z),
      P = [];
    for (let k = 0; k < 6; k++) P.push([cyl(2.7 - k * 0.2, 2.9 - k * 0.2, 5, 14, 0, 2.5 + k * 5, 0), k % 2 ? '#c8241c' : '#f4f2ec']);
    P.push(
      [cyl(2.6, 2.6, 0.7, 14, 0, 30.3, 0), '#20262a'],
      [cyl(1.3, 1.3, 3, 10, 0, 32, 0), '#ffe9a8'],
      [new T.ConeGeometry(2, 2.4, 12).translate(0, 34.7, 0), '#c8241c'],
      [box(10, 5, 7, 8, 2.5, 0), '#f0ece0'],
    );
    const m = new T.Mesh(TR.merge(P), std());
    m.position.set(x, y, z);
    this.g.add(m);
    const bg = GX.tex(8, 128, (g, w, h) => {
        const q = g.createLinearGradient(0, 0, 0, h);
        q.addColorStop(0, '#fff2c0');
        q.addColorStop(1, '#000');
        g.fillStyle = q;
        g.fillRect(0, 0, w, h);
      }),
      b = (F.beam = new T.Mesh(
        new T.ConeGeometry(45, 900, 16, 1, true).translate(0, -450, 0).rotateZ(Math.PI / 2),
        new T.MeshBasicMaterial({
          map: bg,
          transparent: true,
          opacity: 0.16,
          blending: T.AdditiveBlending,
          depthWrite: false,
          side: T.DoubleSide,
          fog: false,
        }),
      ));
    b.position.set(x, y + 32, z);
    this.g.add(b);
    this.lit.push(b);
  }
  // martılar
  if (!lo) {
    const g = new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [0.35, 0, 0, -0.35, 0, 0, 0, 0.5, 1.1, 0.35, 0, 0, 0, 0.5, -1.1, -0.35, 0, 0, 0.7, 0, 0, -0.7, 0, 0.12, -0.7, 0, -0.12],
        3,
      ),
    );
    F.gull = inst(g, new T.MeshBasicMaterial({ color: '#e9eef0', side: T.DoubleSide }), 30);
    F.G = [];
    for (let i = 0; i < 30; i++) F.G.push([r() * TAU, 30 + r() * 90, 26 + r() * 40, r() * 9, 0.8 + r() * 0.5]);
  }
  // yüksekten geçen yolcu uçakları ve izleri
  {
    const g = TR.merge([
        [new T.CapsuleGeometry(2, 34, 4, 10).rotateZ(Math.PI / 2), '#f4f5f6'],
        [new T.BoxGeometry(5, 0.5, 17).applyMatrix4(new T.Matrix4().makeShear(0, 0, 0, 0, -0.45, 0)).translate(-4, -1, 9), '#c4c9cd'],
        [new T.BoxGeometry(5, 0.5, 17).applyMatrix4(new T.Matrix4().makeShear(0, 0, 0, 0, 0.45, 0)).translate(-4, -1, -9), '#c4c9cd'],
        [box(4, 7, 0.5, -17, 4.5, 0), '#c3161c'],
        [box(3, 0.4, 13, -18, 1, 0), '#c4c9cd'],
        [
          cyl(1.1, 1.1, 4, 10, 0, 0, 0)
            .rotateZ(Math.PI / 2)
            .translate(1, -2.6, 6),
          '#9aa2a8',
        ],
        [
          cyl(1.1, 1.1, 4, 10, 0, 0, 0)
            .rotateZ(Math.PI / 2)
            .translate(1, -2.6, -6),
          '#9aa2a8',
        ],
      ]),
      tr = GX.tex(
        256,
        32,
        (c, w, h) => {
          for (const y of [10, 22])
            for (let x = 0; x < w; x++) {
              const a = Math.min(1, x / 10) * (1 - x / w) * 0.75,
                s = 1.5 + (x / w) * 5;
              const q = c.createLinearGradient(0, y - s, 0, y + s);
              q.addColorStop(0, 'rgba(255,255,255,0)');
              q.addColorStop(0.5, 'rgba(255,255,255,' + a + ')');
              q.addColorStop(1, 'rgba(255,255,255,0)');
              c.fillStyle = q;
              c.fillRect(x, y - s, 1, s * 2);
            }
        },
        true,
      );
    F.J = [];
    for (const [z, y, h, p] of [
      [-3000, 3600, 0.25, 0],
      [-900, 3100, -2.6, 0.45],
    ]) {
      const q = new T.Group(),
        m = new T.Mesh(g, std({ roughness: 0.4 })),
        t = new T.Mesh(
          new T.PlaneGeometry(3400, 46)
            .rotateX(-Math.PI / 2)
            .rotateY(Math.PI)
            .translate(-1722, 0, 0),
          new T.MeshBasicMaterial({ map: tr, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false }),
        );
      t.renderOrder = 5;
      q.add(m, t);
      q.scale.setScalar(1.3);
      this.g.add(q);
      F.J.push({ q, z, y, h, p, t });
    }
  }
  // yağmur: kameranın çevresinde dönen kutu
  {
    const n = lo ? 500 : 1600,
      P = new Float32Array(n * 6),
      e = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const a = [r(), r(), r()];
      P.set(a, i * 6);
      P.set(a, i * 6 + 3);
      e[i * 2 + 1] = 1;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('e', new T.BufferAttribute(e, 1));
    F.rain = new T.LineSegments(
      g,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { t: { value: new T.Vector3() }, v: { value: new T.Vector3() }, c: { value: new T.Color('#cfdbe4') }, a: { value: 0 } },
        vertexShader:
          'attribute float e; uniform vec3 t,v; varying float k; void main(){ vec3 B=vec3(60.0,40.0,60.0); vec3 p=(fract(position+t/B)-0.5)*B; float d=length(p); k=(1.0-smoothstep(14.0,30.0,d))*smoothstep(1.5,4.0,d)*(1.0-e*0.7); p+=v*e; gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.0); }',
        fragmentShader: 'uniform vec3 c; uniform float a; varying float k; void main(){ gl_FragColor=vec4(c,a*k); }',
      }),
    );
    F.rain.frustumCulled = false;
    F.rain.renderOrder = 9;
    F.rain.visible = false;
    this.g.add(F.rain);
    F.rt = new T.Vector3();
  }
  for (const l of this.lit) l.visible = l.userData.day || false;
};
// her kare: sadece yakındakiler kımıldar
FW.lifeStep = function (p, wind) {
  const F = this.lf,
    T = GX.T;
  if (!F) return;
  const t = GX.time,
    dt = clamp(t - (F.t || t), 0, 0.3);
  F.t = t;
  const M = F.M || (F.M = new T.Matrix4()),
    Q = F.Q || (F.Q = new T.Quaternion()),
    E = F.E || (F.E = new T.Euler(0, 0, 0, 'YZX')),
    P = F.P || (F.P = new T.Vector3()),
    S = F.S || (F.S = new T.Vector3()),
    put = (m, i, x, y, z, ry, rz, sx, sy, sz, rx) => {
      E.set(rx || 0, ry, rz || 0);
      Q.setFromEuler(E);
      M.compose(P.set(x, y, z), Q, S.set(sx, sy, sz));
      m.setMatrixAt(i, M);
    },
    night = this.th.night;
  F.C.forEach((c, i) => {
    const V = c.V;
    c.s = (c.s + c.v * c.d * dt + V.L) % V.L;
    let k = c.k || 1;
    while (k < V.length - 1 && V[k].l < c.s) k++;
    while (k > 1 && V[k - 1].l > c.s) k--;
    c.k = k;
    const a = V[k - 1],
      b = V[k],
      L = b.l - a.l || 1,
      u = (c.s - a.l) / L,
      dx = ((b[0] - a[0]) / L) * c.d,
      dz = ((b[1] - a[1]) / L) * c.d,
      x = a[0] + (b[0] - a[0]) * u - dz * 3.1,
      z = a[1] + (b[1] - a[1]) * u + dx * 3.1;
    if (Math.abs(x - p.x) > 2600 || Math.abs(z - p.z) > 2600) {
      if (c.on !== 0) {
        c.on = 0;
        put(F.car, i, 0, -500, 0, 0, 0, 0, 0, 0);
        put(F.hl, i * 2, 0, -500, 0, 0, 0, 0, 0, 0);
        F.hl.setMatrixAt(i * 2 + 1, M);
      }
      return;
    }
    c.on = 1;
    const y = this.mesh(x, z) + 0.15,
      y2 = this.mesh(x + dx * 5, z + dz * 5) + 0.15,
      h = Math.atan2(dz, dx);
    put(F.car, i, x, y, z, -h, Math.atan2(y2 - y, 5), c.z, c.y, 1.15);
    if (night) {
      put(F.hl, i * 2, x + dx * 2.6 * c.z, y + 0.9, z + dz * 2.6 * c.z, 0, 0, 1, 1, 1);
      put(F.hl, i * 2 + 1, x - dx * 2.6 * c.z, y + 0.9, z - dz * 2.6 * c.z, 0, 0, 0.8, 0.8, 0.8);
    }
  });
  F.car.instanceMatrix.needsUpdate = true;
  if (night) F.hl.instanceMatrix.needsUpdate = true;
  for (const b of F.B) {
    b.x += b.v * dt;
    if (b.x > 24000) b.x = -11000;
    if (b.x < -11000) b.x = 24000;
    const z = this.coast(b.x) + b.o,
      sl = (this.coast(b.x + 40) - this.coast(b.x - 40)) / 80,
      h = Math.atan2(sl, 1) + (b.v < 0 ? Math.PI : 0);
    put(b.m, b.i, b.x, Math.sin(t * 0.9 + b.p) * b.s, z, -h, Math.sin(t * 0.7 + b.p) * 0.02 * b.s, 1, 1, 1, Math.sin(t * 0.8 + b.p) * 0.12 * b.s);
    put(b.w, b.i, b.x, 0, z, -h, 0, 1, 1, 1);
    b.m.instanceMatrix.needsUpdate = b.w.instanceMatrix.needsUpdate = true;
  }
  F.L.forEach((b, i) => {
    const y = b[1] + Math.sin(t * 0.12 + b[3]) * 9;
    for (const m of [F.bal, F.bas]) {
      put(m, i, b[0], y, b[2], b[3] + t * 0.03, 0, 1.5, 1.5, 1.5);
      m.instanceMatrix.needsUpdate = true;
    }
  });
  const wd = Math.atan2(-wind.z, -wind.x),
    rs = 0.6 + Math.min(1.4, wind.length() * 0.13);
  F.wr = (F.wr || 0) + dt * rs;
  F.W.forEach((w, i) => {
    put(F.rot, i, w[0] + Math.cos(wd) * 4.4, 93, w[1] + Math.sin(wd) * 4.4, -wd, 0, 1, 1, 1, F.wr + w[2]);
  });
  F.rot.instanceMatrix.needsUpdate = true;
  if (F.gull) {
    const x0 = 1500,
      z0 = this.coast(x0) - 60;
    F.G.forEach((g, i) => {
      const a = g[0] + t * 0.16 * g[4],
        R = g[1];
      put(
        F.gull,
        i,
        x0 + Math.cos(a) * R * 1.8,
        g[2] + Math.sin(t * 0.3 + g[3]) * 7,
        z0 + Math.sin(a) * R,
        -a - Math.PI / 2,
        0,
        1.3,
        Math.sin(t * 7 * g[4] + g[3]) * 1.3,
        1.3,
        0.25,
      );
    });
    F.gull.instanceMatrix.needsUpdate = true;
  }
  for (const j of F.J) {
    const s = ((((t * 210) / 60000 + j.p) % 1) - 0.5) * 60000;
    j.q.position.set(5000 + Math.cos(j.h) * s, j.y, j.z + Math.sin(j.h) * s);
    j.q.rotation.y = -j.h;
    j.t.visible = !night && !this.st;
  }
  if (F.beam && night) F.beam.rotation.y = t * 0.9;
  // fırtına: yağmur ve şimşek
  const st = this.st && FM.on ? 1 : 0,
    R = F.rain;
  R.visible = !!st && GX.cam.position.y < 1500;
  if (R.visible) {
    const v = FM.a.v,
      u = R.material.uniforms;
    P.set(wind.x * 0.6 - v.x, -13 - v.y, wind.z * 0.6 - v.z);
    F.rt.addScaledVector(P, dt);
    for (const k of ['x', 'z']) F.rt[k] %= 6000;
    F.rt.y %= 4000;
    u.t.value.copy(F.rt);
    u.v.value.copy(P).multiplyScalar(0.035).clampLength(0.3, 3.2);
    u.a.value = night ? 0.25 : 0.5;
  }
  if (st) {
    this.lt = (this.lt == null ? 6 : this.lt) - dt;
    if (this.lt < 0) {
      this.lt = 7 + Math.random() * 15;
      this.fl = 0.45;
      const s = 0.6 + Math.random() * 2.4;
      setTimeout(() => {
        if (FM.on && !GM.paused && AU.ctx) AU.noiseHit('lowpass', 150, 0.6, 0.55 / s, 2.8, 50);
      }, s * 1000);
    }
    if (this.fl > 0 || this.fl0) {
      this.fl -= dt;
      const f = this.fl > 0 && Math.sin(this.fl * 40) > -0.2 ? this.fl * 2.2 : 0;
      GX.hemi.intensity = this.th.hemi[2] * (1 + f * 3);
      this.fl0 = this.fl > 0;
    }
  }
};
// havaya göre ışık: fırtınada gök kurşuni, görüş kısa
FW.mood = function (t, w) {
  if (w < 1) return t;
  const T = GX.T,
    k = w > 1 ? 0.78 : 0.22,
    mix = (c, g) => '#' + new T.Color(c).lerp(new T.Color(g), k).getHexString(),
    N = t.night,
    o = Object.assign({}, t, {
      top: mix(t.top, N ? '#0a0d14' : '#525e69'),
      mid: mix(t.mid, N ? '#151a22' : '#7c8890'),
      hor: mix(t.hor, N ? '#232a33' : '#a3adb2'),
      sunC: mix(t.sunC, '#dfe5ea'),
      sunI: t.sunI * (1 - 0.72 * k),
      hemi: [mix(t.hemi[0], '#aab4bc'), t.hemi[1], t.hemi[2] * (1 + 0.3 * k)],
      fog: [mix(t.fog[0], N ? '#1e252e' : '#98a3a9'), t.fog[1] * (1 - 0.5 * k), t.fog[2] * (1 - 0.52 * k)],
      cloud: [mix(t.cloud[0], N ? '#3c424c' : '#a4acb2'), mix(t.cloud[1], N ? '#1c2028' : '#5d676f')],
      sea: mix(t.sea, '#3c4c54'),
    });
  return o;
};
