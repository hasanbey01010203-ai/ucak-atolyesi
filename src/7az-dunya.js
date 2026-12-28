// =====================================================================
//  CANLI DÜNYA: yollar ve arabalar, tekneler, balonlar, rüzgâr türbinleri, camiler, martılar, yolcu uçakları, yağmur
// =====================================================================
// yol haritası dokusu: her piksel en yakın yola işaretli uzaklık (ana yol kırmızı, yan yollar yeşil)
FW.yolDoku = function () {
  const T = GX.T,
    W = 1024,
    H = 512,
    B = this.rB,
    D = new Uint8Array(W * H * 4).fill(255);
  for (let o = 0; o < W * H; o++)
    for (let c = 0; c < 2; c++) {
      D[o * 4 + c] = Math.round(clamp(B[c][o], -127, 127) + 128);
      D[o * 4 + 2 + c] = Math.min(255, Math.abs(B[c][o])); // işaretsiz uzaklık: iki yolun ortasında oluşan sahte çizgiyi eler
    }
  const t = new T.DataTexture(D, W, H, T.RGBAFormat);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
};
// kıyıya uzaklık dokusu: kırmızı ince (metre), yeşil kaba (16 metre)
FW.kiyiDoku = function () {
  const T = GX.T,
    N = GX.q === 'low' ? 256 : 512,
    S = 61440,
    x0 = APT[1].x / 2 - S / 2,
    z0 = APT[1].z / 2 - S / 2,
    D = new Uint8Array(N * N * 4).fill(255);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = x0 + ((i + 0.5) * S) / N,
        z = z0 + ((j + 0.5) * S) / N,
        o = (j * N + i) * 4;
      let d = this.shore(x, z);
      for (const g of this.R.gol) d = Math.min(d, -golIc(g, x, z));
      d = -d;
      // doku bitince kenarındaki değer sürer: köpük çizgisi uzamasın
      if (!i || !j || i === N - 1 || j === N - 1) continue;
      D[o] = Math.round(clamp(d, -127, 127) + 128);
      D[o + 1] = Math.round(clamp(d / 16, -127, 127) + 128);
    }
  const t = new T.DataTexture(D, N, N, T.RGBAFormat);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return { t, r: [x0, z0, S] };
};
// arazi boyasına eklenen yol ve sokaklar
FW.roadGL = {
  head: () => 'uniform sampler2D rm; uniform vec4 rr; uniform vec3 tw[' + TOWNS.length + '];\n',
  body: () => `
      if(e_<9000.0){ vec4 q_=texture2D(rm,(P-rr.xy)/rr.zw)*255.0; float a1=abs(q_.x-128.0)+step(72.0,q_.z)*999.0, a2=abs(q_.y-128.0)+step(72.0,q_.w)*999.0, px=max(fwidth(P.x)+fwidth(P.y),0.4), wd=7.0, fade=1.0-smoothstep(5000.0,9000.0,e_);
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
      const V = this.rd[i % 4 === 0 ? 1 + (Math.floor(i / 4) % (this.rd.length - 1)) : 0],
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
    // büyük gemi açıktan, yelkenli kıyıdan gider; boğaz ve nehirde feribot
    const ac = this.tk.filter((t) => !t.su),
      ic = this.tk.filter((t) => t.su),
      sec = (L, a, b) => L.filter((t) => t.o >= a && t.o <= b);
    for (const [g, n, v, len, wd, Y] of [
      [ship, 5, 6, 420, 60, sec(ac, 1300, 9999)],
      [fer, 6, 8, 260, 46, sec(ic, 300, 999).concat(sec(ic, 300, 999), sec(ac, 700, 700))],
      [sail, lo ? 9 : 22, 3, 40, 12, sec(ac, 0, 400).concat(sec(ic, 0, 200))],
    ]) {
      if (!Y.length) continue;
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
      for (let i = 0; i < n; i++) {
        const y = Y[i % Y.length];
        F.B.push({ m, w, i, y, x: r() * y.T, k: 1, v: v * (0.7 + r() * 0.6), d: r() < 0.5 ? 1 : -1, h: null, p: r() * 9, s: len > 100 ? 0.15 : 0.5 });
      }
    }
  }
  // sıcak hava balonları
  if (this.bl.length) {
    const L = this.bl.length,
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
    this.bl.forEach((b, i) => {
      F.L.push(b);
      F.bal.setColorAt(i, col.set(Q[i % 10]));
    });
  }
  // rüzgâr türbinleri: kıyı varsa açık denizde, yoksa tepelerde
  if (this.tb.length) {
    const n = this.tb.length;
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
    F.W = this.tb;
    this.tb.forEach((t, i) => F.pole.setMatrixAt(i, M4.makeTranslation(t[0], t[3], t[1])));
  }
  // köylerin ortasındaki yapı: cami, kilise, tapınak ya da stupa
  for (const t of new Set(this.ky.map((k) => k[3]))) {
    const L = this.ky.filter((k) => k[3] === t),
      m = inst(TR.merge((KY[t] || KY.cami)()), std({ roughness: 0.85, side: T.DoubleSide }), L.length);
    L.forEach((p, i) => m.setMatrixAt(i, M4.makeTranslation(p[0], p[1] - 0.6, p[2])));
  }
  // deniz feneri
  if (this.fn) {
    const [x, y, z] = this.fn,
      P = [[cyl(5, 5.6, 9, 14, 0, -4, 0), '#b9b2a2']];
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
  if (!lo && this.kA) {
    const g = new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [0.35, 0, 0, -0.35, 0, 0, 0, 0.5, 1.1, 0.35, 0, 0, 0, 0.5, -1.1, -0.35, 0, 0, 0.7, 0, 0, -0.7, 0, 0.12, -0.7, 0, -0.12],
        3,
      ),
    );
    F.gull = inst(g, new T.MeshBasicMaterial({ color: '#e9eef0', side: T.DoubleSide }), 30);
    F.G = [];
    F.g0 = [this.kA.x + 1500, this.coast(this.kA.x + 1500) - this.kA.s * 60];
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
    const n = lo ? 500 : GX.hi ? 2600 : 1600,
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
          'attribute float e; uniform vec3 t,v; varying float k; void main(){ vec3 B=vec3(60.0,40.0,60.0); vec3 p=(fract(position+t/B)-0.5)*B; float d=length(p); k=(1.0-smoothstep(14.0,30.0,d))*smoothstep(1.5,4.0,d)*(1.0-e*0.85)*(0.45+0.55*position.y); p+=v*e*(0.45+0.75*position.x); gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.0); }',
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
    if (Math.abs(x - p.x) > 2600 || Math.abs(z - p.z) > 2600 || KT.yakin(x, z, 0)) {
      if (c.on !== 0) {
        c.on = 0;
        put(F.car, i, 0, -500, 0, 0, 0, 0, 0, 0);
        put(F.hl, i * 2, 0, -500, 0, 0, 0, 0, 0, 0);
        F.hl.setMatrixAt(i * 2 + 1, M);
      }
      return;
    }
    c.on = 1;
    let y = V.kp.length ? this.kopru(V, c.s) : null,
      y2 = y;
    if (y == null) {
      y = this.mesh(x, z) + 0.15;
      y2 = this.mesh(x + dx * 5, z + dz * 5) + 0.15;
    }
    const h = Math.atan2(dz, dx);
    put(F.car, i, x, y, z, -h, Math.atan2(y2 - y, 5), c.z, c.y, 1.15);
    if (night) {
      put(F.hl, i * 2, x + dx * 2.6 * c.z, y + 0.9, z + dz * 2.6 * c.z, 0, 0, 1, 1, 1);
      put(F.hl, i * 2 + 1, x - dx * 2.6 * c.z, y + 0.9, z - dz * 2.6 * c.z, 0, 0, 0.8, 0.8, 0.8);
    }
  });
  F.car.instanceMatrix.needsUpdate = true;
  if (night) F.hl.instanceMatrix.needsUpdate = true;
  for (const b of F.B) {
    const Y = b.y,
      N = Y.L.length;
    b.x += b.v * b.d * dt;
    if (b.x > Y.T || b.x < 0) {
      b.x = clamp(b.x, 0, Y.T);
      b.d = -b.d;
    }
    while (b.k < N - 1 && Y.L[b.k].l < b.x) b.k++;
    while (b.k > 1 && Y.L[b.k - 1].l > b.x) b.k--;
    const q0 = Y.L[b.k - 1],
      q1 = Y.L[b.k],
      u = (b.x - q0.l) / (q1.l - q0.l || 1),
      bx = q0[0] + (q1[0] - q0[0]) * u,
      z = q0[1] + (q1[1] - q0[1]) * u,
      hh = Math.atan2((q1[1] - q0[1]) * b.d, (q1[0] - q0[0]) * b.d),
      h = (b.h = b.h == null ? hh : b.h + wrap(hh - b.h) * damp(0.5, dt));
    put(b.m, b.i, bx, Math.sin(t * 0.9 + b.p) * b.s, z, -h, Math.sin(t * 0.7 + b.p) * 0.02 * b.s, 1, 1, 1, Math.sin(t * 0.8 + b.p) * 0.12 * b.s);
    put(b.w, b.i, bx, 0, z, -h, 0, 1, 1, 1);
    b.m.instanceMatrix.needsUpdate = b.w.instanceMatrix.needsUpdate = true;
  }
  (F.L || []).forEach((b, i) => {
    const y = b[1] + Math.sin(t * 0.12 + b[3]) * 9;
    for (const m of [F.bal, F.bas]) {
      put(m, i, b[0], y, b[2], b[3] + t * 0.03, 0, 1.5, 1.5, 1.5);
      m.instanceMatrix.needsUpdate = true;
    }
  });
  const wd = Math.atan2(-wind.z, -wind.x),
    rs = 0.6 + Math.min(1.4, wind.length() * 0.13);
  F.wr = (F.wr || 0) + dt * rs;
  (F.W || []).forEach((w, i) => {
    put(F.rot, i, w[0] + Math.cos(wd) * 4.4, w[3] + 93, w[1] + Math.sin(wd) * 4.4, -wd, 0, 1, 1, 1, F.wr + w[2]);
  });
  if (F.rot) F.rot.instanceMatrix.needsUpdate = true;
  if (F.gull) {
    const [x0, z0] = F.g0;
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
    j.q.position.set(7000 + Math.cos(j.h) * s, j.y, j.z + Math.sin(j.h) * s);
    j.q.rotation.y = -j.h;
    j.t.visible = !night && !this.st;
  }
  if (F.beam && night) F.beam.rotation.y = t * 0.9;
  // fırtına: yağmur ve şimşek
  const st = this.st && FM.on ? 1 : 0,
    R = F.rain,
    W = this.W,
    al = GX.cam.position.y < 1500 + APT[0].y,
    ys = FM.on && al && !TN.k ? W.yg || W.kar || 0 : 0;
  // yağış yavaşça başlar, bulutun üstüne çıkınca kesilir
  this.yag = lerp(this.yag, W.yg ? ys : 0, damp(1, dt));
  R.visible = ys > 0;
  if (R.visible) {
    const v = FM.a.v,
      u = R.material.uniforms;
    const ka = W.kar ? 1 : 0;
    P.set(wind.x * 0.6 - v.x, (ka ? -1.7 : -13) - v.y, wind.z * 0.6 - v.z);
    F.rt.addScaledVector(P, dt);
    for (const k of ['x', 'z']) F.rt[k] %= 6000;
    F.rt.y %= 4000;
    u.t.value.copy(F.rt);
    u.v.value.copy(P).multiplyScalar(ka ? 0.02 : 0.035).clampLength(ka ? 0.07 : 0.3, ka ? 1.4 : 3.2);
    u.c.value.set(ka ? '#ffffff' : '#cfdbe4');
    u.a.value = (night ? 0.25 : 0.5) * (ka ? 1.7 : this.yag);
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
FW.mood = function (t, W) {
  if (!W.k) return W.sis === 1 ? t : Object.assign({}, t, { fog: [t.fog[0], t.fog[1], t.fog[2] * W.sis] });
  const T = GX.T,
    k = W.k,
    A = W.ak ? 0.5 : 0, // karda gök açık gri
    al = (c) => (A ? '#' + new T.Color(c).lerp(new T.Color('#d8dee3'), A).getHexString() : c),
    mix = (c, g) => '#' + new T.Color(c).lerp(new T.Color(g), k).getHexString(),
    N = t.night,
    o = Object.assign({}, t, {
      top: mix(t.top, N ? '#0a0d14' : al('#525e69')),
      mid: mix(t.mid, N ? '#151a22' : al('#7c8890')),
      hor: mix(t.hor, N ? '#232a33' : al('#a3adb2')),
      sunC: mix(t.sunC, '#dfe5ea'),
      sunI: t.sunI * (1 - 0.72 * k),
      hemi: [mix(t.hemi[0], '#aab4bc'), t.hemi[1], t.hemi[2] * (1 + 0.3 * k)],
      fog: [mix(t.fog[0], N ? '#1e252e' : al('#98a3a9')), t.fog[1] * Math.min(1, W.sis), t.fog[2] * W.sis],
      cloud: [mix(t.cloud[0], N ? '#3c424c' : '#a4acb2'), mix(t.cloud[1], N ? '#1c2028' : '#5d676f')],
      sea: mix(t.sea, '#3c4c54'),
    });
  return o;
};
