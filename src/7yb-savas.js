// =====================================================================
//  UÇAK SAVAŞI: toplar, füzeler, hasar, yapay zekâ pilotlar, savaş göstergeleri. Rakipler tek çizimlik sade modellerdir.
// =====================================================================
// s ad, n saniyede mermi, v çıkış hızı, d mermi başına hasar, a cephane, r etkili menzil, y namlular [ileri, yukarı, sağa], k izli mermi rengi
// f füze [ad, adet, menzil, dönüş °/sn], t ısı tuzağı, c can
const SVG = {
  p51: { s: '6 × 12,7 mm', n: 78, v: 880, d: 2.7, a: 1880, r: 620, y: [[1, -0.3, 2.1], [1, -0.3, -2.1], [1, -0.28, 2.4], [1, -0.28, -2.4]], c: 100 },
  spit: { s: '2 × 20 mm, 4 × 7,7 mm', n: 50, v: 860, d: 4.2, a: 1000, r: 600, y: [[1.1, -0.25, 2.2], [1.1, -0.25, -2.2], [0.9, -0.15, 3.3], [0.9, -0.15, -3.3]], c: 94 },
  bf109: { s: '20 mm, 2 × 13 mm', n: 42, v: 790, d: 4.6, a: 800, r: 560, y: [[2.9, -0.05, 0], [2.1, 0.42, 0.2], [2.1, 0.42, -0.2]], c: 90 },
  yak3: { s: '20 mm, 2 × 12,7 mm', n: 46, v: 815, d: 4.2, a: 720, r: 560, y: [[2.8, -0.05, 0], [2, 0.36, 0.18], [2, 0.36, -0.18]], c: 86 },
  a6m: { s: '2 × 20 mm, 2 × 7,7 mm', n: 36, v: 700, d: 5.4, a: 700, r: 520, y: [[1, -0.25, 2.3], [1, -0.25, -2.3], [2.2, 0.4, 0.2], [2.2, 0.4, -0.2]], c: 78 },
  f86: { s: '6 × 12,7 mm', n: 120, v: 890, d: 2.3, a: 1800, r: 800, y: [[4.4, 0, 0.62], [4.4, 0, -0.62], [4.3, -0.2, 0.64], [4.3, -0.2, -0.64]], c: 130 },
  mig15: { s: '37 mm, 2 × 23 mm', n: 26, v: 690, d: 10.5, a: 200, r: 700, y: [[3.6, -0.6, 0.25], [3.4, -0.6, -0.3], [3.4, -0.6, -0.45]], c: 128 },
  hunter: { s: '4 × 30 mm', n: 56, v: 800, d: 5.2, a: 600, r: 820, y: [[4.2, -0.5, 0.45], [4.2, -0.5, -0.45], [4, -0.62, 0.35], [4, -0.62, -0.35]], c: 136 },
  f104: { s: '20 mm döner top', n: 100, v: 1030, d: 3, a: 725, r: 950, y: [[4.4, -0.15, -0.5]], f: ['AIM-9 Sidewinder', 2, 3200, 24], t: 24, c: 145 },
  mig21: { s: '23 mm çift namlu', n: 52, v: 720, d: 5.8, a: 420, r: 780, y: [[2.4, -0.75, 0.12], [2.4, -0.75, -0.12]], f: ['R-13M', 4, 3200, 24], t: 24, c: 140 },
  f4: { s: '20 mm döner top', n: 100, v: 1030, d: 3, a: 640, r: 950, y: [[8.6, -0.7, 0]], f: ['AIM-9J Sidewinder', 4, 3500, 26], t: 30, c: 165 },
  mig29: { s: '30 mm top', n: 25, v: 860, d: 12.5, a: 150, r: 950, y: [[5.6, 0.12, -0.75]], f: ['R-73', 4, 4600, 40], t: 36, c: 160 },
  f15: { s: '20 mm döner top', n: 100, v: 1030, d: 3.2, a: 940, r: 1000, y: [[3.8, 0.3, 1.5]], f: ['AIM-9L Sidewinder', 4, 4500, 34], t: 40, c: 172 },
  typh: { s: '27 mm top', n: 28, v: 1025, d: 11.5, a: 150, r: 1000, y: [[4.6, 0.05, 0.8]], f: ['IRIS-T', 4, 5000, 44], t: 40, c: 162 },
  su27: { s: '30 mm top', n: 25, v: 860, d: 12.5, a: 150, r: 980, y: [[6.4, 0.3, 0.85]], f: ['R-73', 6, 4600, 40], t: 48, c: 178 },
  f16: { s: '20 mm döner top', n: 100, v: 1030, d: 3.1, a: 511, r: 1000, y: [[3.6, 0.32, -0.62]], f: ['AIM-9X Sidewinder', 4, 4800, 42], t: 36, c: 155 },
  hurjet: { s: '20 mm top podu', n: 50, v: 1000, d: 5.6, a: 400, r: 900, y: [[2.6, -0.75, 0]], f: ['AIM-9L Sidewinder', 2, 4200, 34], t: 30, c: 140 },
  kaan: { s: '20 mm döner top', n: 100, v: 1030, d: 3.3, a: 480, r: 1000, y: [[4.8, 0.3, 0.9]], f: ['Bozdoğan', 6, 5200, 46], t: 48, c: 175 },
};
// kademe: aynı kademedeki uçaklar karşı karşıya gelir
const SVK = { p51: 1, spit: 1, bf109: 1, yak3: 1, a6m: 1, f86: 2, mig15: 2, hunter: 2, f104: 3, mig21: 3, f4: 3, hurjet: 3, f16: 4, mig29: 4, f15: 4, typh: 4, su27: 4, kaan: 4 };
// zorluk: beceri, oyuncuya hasar, aynı anda peşine takılan, nişan yardımı, ödül
const SVZ = [
  { n: 'Kolay', sk: 0.22, h: 0.34, m: 1, y: 1.4, o: 0.8 },
  { n: 'Normal', sk: 0.48, h: 0.6, m: 2, y: 1, o: 1 },
  { n: 'Zor', sk: 0.78, h: 1, m: 3, y: 0.5, o: 1.35 },
];
// geliştirme parçaları: kademe, ad, ne yapar; etki oyun içinde SV.par ile uygulanır
const SVP = [
  ['cila', 1, 'Gövde cilası', 'Hava sürtünmesi azalır, hız artar.', { cd: 0.92 }],
  ['rad', 1, 'Yeni radyatör', 'Motor serin kalır, güç %5 artar.', { k: 1.05 }],
  ['zirh', 1, 'Zırh plakası', 'Aldığın hasar %14 azalır.', { h: 0.86 }],
  ['mermi', 1, 'Zırh delici mermi', 'Top hasarı %12 artar.', { d: 1.12 }],
  ['komp', 2, 'Kompresör', 'Yüksekte ve alçakta güç %6 artar.', { k: 1.06 }],
  ['kanat', 2, 'Güçlü kanat', 'Daha çok G çeker, daha dar döner.', { n: 1.1, cl: 1.05 }],
  ['kemer', 2, 'Geniş mühimmat kemeri', 'Cephane %40 artar, daha çabuk dolar.', { a: 1.4 }],
  ['sond', 2, 'Yangın söndürücü', 'Uçak yanarsa yangın kendiliğinden söner.', { s: 1 }],
  ['enj', 3, 'Motor enjeksiyonu', 'Tam gazda güç %7 artar.', { k: 1.07 }],
  ['kumanda', 3, 'Hafif kumandalar', 'Uçak %12 daha çabuk yatar.', { r: 1.12 }],
  ['top', 3, 'Yeni toplar', 'Top hasarı %15 artar, mermi az dağılır.', { d: 1.15, dg: 0.6 }],
  ['fuze', 3, 'Ek füze ve ısı tuzağı', 'İki füze ve 12 ısı tuzağı daha. Pervanelide tamir süresi yarıya iner.', { f: 2, t: 12 }],
  ['motor', 4, 'Yarış motoru', 'Güç %8 artar.', { k: 1.08 }],
  ['cam', 4, 'Zırhlı kokpit', 'Aldığın hasar %14 daha azalır.', { h: 0.86 }],
];
Object.assign(SV, {
  cfg: null,
  B: [], // uçaklar (oyuncu hariç)
  M: [], // mermiler
  F: [], // füzeler
  E: [], // düşen enkaz
  G: {}, // hazır geometriler
  S() {
    const s = (save.sv = obj(save.sv));
    if (s.u && !SULKE[s.u]) s.u = '';
    s.ap = Math.max(0, num(s.ap, 0));
    s.xp = Math.max(0, num(s.xp, 0));
    s.z = clamp(num(s.z, 0) | 0, 0, 2);
    for (const k of ['m', 'st', 'ac', 'md', 'hr']) s[k] = obj(s[k]);
    for (const k of ['k', 'd', 'as', 'w', 'l', 'en', 'dl', 'fz', 'sk']) s.st[k] = Math.max(0, num(s.st[k], 0));
    return s;
  },
  // uçağa takılı parçaların toplam etkisi
  etki(id) {
    const o = { cd: 1, k: 1, h: 1, d: 1, n: 1, cl: 1, a: 1, s: 0, r: 1, dg: 1, f: 0, t: 0 },
      m = obj(obj(obj(save.sv).m)[id]);
    for (const [k, , , , e] of SVP) if (m[k]) for (const q in e) q === 's' || q === 'f' || q === 't' ? (o[q] += e[q]) : (o[q] *= e[q]);
    return o;
  },
  tier: (id) => SVK[id] || 0,
  ad(t) {
    return DIL.on ? DIL.cev(t) : t;
  },
});
{
  // parçalar her uçuşta geçerli
  const f = FP.make;
  FP.make = function (id, fit) {
    const a = f.call(this, id, fit);
    if (SVK[id] && FM.mode !== 'okul') {
      const e = SV.etki(id);
      a.rig.k *= e.k;
      a.rig.cd *= e.cd;
      a.P.n *= e.n;
      a.svr = e.r;
    }
    return a;
  };
  const r = FP.roll;
  FP.roll = function (a, x, dt, V) {
    return r.call(this, a, x, dt, V) * (a.svr || 1);
  };
  const c = FM.crashed;
  FM.crashed = function (why) {
    if (SV.on) SV.oldum(null, why);
    else c.call(this, why);
  };
  const i = FM.input;
  FM.input = function (dt) {
    if (!SV.on) return i.call(this, dt);
    // savaşın kendi tuşları var: F füze, E ısı tuzağı; gaz R T, W S ya da fare tekerleği
    const t = this.a.thr;
    SV.gpS = 1;
    const I = i.call(this, dt);
    SV.gpS = 0;
    this.a.thr = t;
    return SV.kumanda(I, dt);
  };
}

// ---------- sade modeller: her uçak tek parça, renkleri köşelerinde
SV.govde = function (id, u, l) {
  const key = id + '_' + u + '_' + l;
  if (this.G[key]) return this.G[key];
  const T = GX.T,
    V = LV[id + '_' + u] || LV[id],
    ad = l ? 'l2_' + id : GX.D2.m['lt_' + id] ? 'lt_' + id : 'l3_' + id,
    L = GX.geo(ad),
    nv = L.reduce((n, [, g]) => n + g.attributes.position.count, 0),
    ni = L.reduce((n, [, g]) => n + g.index.count, 0),
    P = new Float32Array(nv * 3),
    N = new Float32Array(nv * 3),
    C = new Float32Array(nv * 3),
    X = new Uint16Array(ni),
    K = { paint: 0, pw: 1, pt: 2 },
    renk = (h) => new T.Color(h),
    c3 = (Array.isArray(V.c) ? V.c : [V.c, V.c, V.c]).map((h) => renk(h || planeById(id).c[0])),
    A = renk(V.a),
    B = renk(V.b),
    duz = !Array.isArray(V.c),
    c = new T.Color(),
    mat = (m) => {
      const k = (GX.D2.mats[m] || GX.D.mats[m] || [[0.3, 0.3, 0.3]])[0];
      return /glass/.test(m) ? [0.03, 0.05, 0.07] : /light_head/.test(m) ? [1, 1, 0.9] : k;
    };
  let v0 = 0,
    i0 = 0;
  for (const [m, g] of L) {
    const p = g.attributes.position.array,
      n = g.attributes.normal.array,
      k = K[m],
      s = mat(m);
    P.set(p, v0 * 3);
    N.set(n, v0 * 3);
    for (let i = 0; i < p.length; i += 3) {
      if (k == null) c.setRGB(s[0], s[1], s[2]);
      else {
        c.copy(c3[k] || c3[0]);
        const ust = k === 2 || (k === 1 ? n[i + 1] > 0 : p[i + 1] > -0.12);
        if (!duz && ust && V.a !== V.b) c.copy(nz(p[i] * 0.42 + 7, (k === 1 ? p[i + 2] : p[i + 1] * 1.3) * 0.42 + 3) > 0.5 ? B : A);
        else if (duz && k === 2) c.copy(A);
      }
      C[v0 * 3 + i] = c.r;
      C[v0 * 3 + i + 1] = c.g;
      C[v0 * 3 + i + 2] = c.b;
    }
    const x = g.index.array;
    for (let i = 0; i < x.length; i++) X[i0 + i] = x[i] + v0;
    i0 += x.length;
    v0 += p.length / 3;
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(P, 3));
  G.setAttribute('normal', new T.BufferAttribute(N, 3));
  G.setAttribute('color', new T.BufferAttribute(C, 3));
  G.setIndex(new T.BufferAttribute(X, 1));
  G.computeBoundingSphere();
  return (this.G[key] = G);
};
// ülke işaretleri: kanat üstü, altı ve gövde yanları tek geometri
SV.isg = function (id, u) {
  const key = id + '_' + u + '_i';
  if (this.G[key]) return this.G[key];
  const T = GX.T,
    Y = SVY[id] || {},
    g = this.govde(id, u, 0).attributes,
    p = g.position.array,
    n = g.normal.array,
    P = [],
    U = [],
    X = [],
    us = u === 'us' ? 2 : 1,
    q = (a, b, c, d, f) => {
      const k = P.length / 3;
      P.push(...a, ...b, ...c, ...d);
      U.push(...(f ? [1, 0, 0, 0, 0, 1, 1, 1] : [0, 0, 1, 0, 1, 1, 0, 1]));
      X.push(k, k + 1, k + 2, k, k + 2, k + 3);
    },
    bul = (x, z, s) => {
      // o noktaya en yakın yüzey köşesi
      let e = 1e9,
        y = 0;
      for (let i = 0; i < p.length; i += 3) {
        if (n[i + 1] * s < 0.4) continue;
        const d = (p[i] - x) ** 2 + (p[i + 2] - z) ** 2;
        if (d < e) {
          e = d;
          y = p[i + 1];
        }
      }
      return y;
    };
  if (Y.w) {
    const [x, z, s] = Y.w,
      h = s / 2,
      w = h * us;
    for (const sg of [1, -1]) {
      const y1 = bul(x, z * sg, 1) + 0.07,
        y2 = bul(x, z * sg, -1) - 0.07,
        c = z * sg;
      q([x - h, y1, c - w], [x - h, y1, c + w], [x + h, y1, c + w], [x + h, y1, c - w]);
      q([x - h, y2, c + w], [x - h, y2, c - w], [x + h, y2, c - w], [x + h, y2, c + w]);
    }
  }
  const R = Y.r || (Y.f && [Y.f[0], Y.f[1], Y.f[3]]);
  if (R) {
    const [x, y, s] = R,
      h = s / 2,
      w = h * us;
    let z = 0.05;
    for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i] - x) < 0.7 && Math.abs(p[i + 1] - y) < 0.35) z = Math.max(z, Math.min(1.7, Math.abs(p[i + 2])));
    if (!Y.r) z = Math.min(z, 0.14);
    z += 0.05;
    q([x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z]);
    q([x + w, y - h, -z], [x - w, y - h, -z], [x - w, y + h, -z], [x + w, y + h, -z]);
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  G.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  G.setIndex(X);
  G.computeVertexNormals();
  return (this.G[key] = G);
};
SV.mt = function () {
  if (this.gM) return;
  const T = GX.T;
  this.gM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.25 });
  this.gM.envMapIntensity = 1.1;
  this.pM = new T.MeshBasicMaterial({ color: '#20242a', transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false });
  this.pG = new T.CircleGeometry(1, 22).rotateY(Math.PI / 2);
  this.iM = {};
};
SV.isM = function (u, e) {
  const k = u + e;
  return (
    this.iM[k] ||
    (this.iM[k] = (() => {
      const w = u === 'us' ? 2 : 1,
        c = document.createElement('canvas');
      c.width = 128 * w;
      c.height = 128;
      const x = c.getContext('2d');
      x.scale(0.5, 0.5);
      ISRT(x, u, e, 'k');
      const t = new GX.T.CanvasTexture(c);
      if (GX.T.SRGBColorSpace) t.colorSpace = GX.T.SRGBColorSpace;
      else if (GX.T.sRGBEncoding) t.encoding = GX.T.sRGBEncoding;
      t.anisotropy = 4;
      return new GX.T.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    })())
  );
};
SV.model = function (id, u) {
  this.mt();
  const T = GX.T,
    S = GX.D2.spec[id] || {},
    m = new T.Mesh(this.govde(id, u, 1), this.gM);
  m.userData.ig = new T.Mesh(this.isg(id, u), this.isM(u, CAG[id] || 3));
  m.add(m.userData.ig);
  for (const p of S.prop || []) {
    const d = new T.Mesh(this.pG, this.pM);
    d.position.set(p[0] + 0.12, p[2], -p[1]);
    d.scale.setScalar(p[3] || 1.5);
    m.add(d);
  }
  if (JET(id)) {
    const g = (m.userData.al = new T.Group());
    for (const j of (S.jet || []).slice(0, 2)) {
      const s = SN.glow('#ff9a4a', 1.3);
      s.position.set(j[0] - 0.4, j[2], -j[1]);
      g.add(s);
    }
    m.add(g);
  }
  m.userData.l = 1;
  return m;
};

// ---------- izli mermiler: hareketi ekran kartında hesaplanır, hepsi tek çizim
SV.izk = function () {
  const T = GX.T,
    N = (this.iN = GX.q === 'low' ? 160 : 320),
    G = new T.InstancedBufferGeometry(),
    b = new T.PlaneGeometry(2, 2);
  G.index = b.index;
  G.setAttribute('position', b.attributes.position);
  this.iA = [4, 4, 4].map((n, i) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(N * n), n);
    a.setUsage(T.DynamicDrawUsage);
    G.setAttribute('a' + i, a);
    return a;
  });
  G.instanceCount = N;
  this.iz = new T.Mesh(
    G,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { t: { value: 0 }, px: { value: 0.001 } },
      vertexShader: `attribute vec4 a0,a1,a2; uniform float t,px; varying vec2 q; varying vec3 c;
      void main(){ float g=t-a0.w; if(g<0.0||g>a1.w){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }
      vec3 v=a1.xyz; vec3 p=a0.xyz+v*g; p.y-=4.9*g*g; v.y-=9.8*g; float s=length(v); vec3 b=p-v/s*min(abs(a2.w),g*s);
      vec4 A=viewMatrix*vec4(p,1.0),B=viewMatrix*vec4(b,1.0); if(A.z>-0.5&&B.z>-0.5){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }
      if(A.z>-0.5) A=mix(B,A,(-0.5-B.z)/(A.z-B.z)); if(B.z>-0.5) B=mix(A,B,(-0.5-A.z)/(B.z-A.z));
      vec2 d=A.xy/-A.z-B.xy/-B.z; float l=length(d); d=l>1e-6?d/l:vec2(1.0,0.0); vec4 P=position.x>0.0?A:B; float w=max(0.09,-P.z*px*1.3);
      P.xy+=vec2(-d.y,d.x)*position.y*w+d*position.x*w; gl_Position=projectionMatrix*P; q=position.xy; c=a2.rgb*smoothstep(a1.w,a1.w*0.7,g); }`,
      fragmentShader: `varying vec2 q; varying vec3 c; void main(){ float e=1.0-abs(q.y); float h=0.25+0.75*(q.x*0.5+0.5); gl_FragColor=vec4((c*e+vec3(1.0,0.95,0.85)*e*e*e*0.8)*h,1.0); }`,
    }),
  );
  this.iz.frustumCulled = false;
  this.iz.renderOrder = 8;
  this.iI = 0;
  SN.g.add(this.iz);
};
SV.izli = function (x, y, z, vx, vy, vz, l, r, g, b, boy) {
  const i = (this.iI = (this.iI + 1) % this.iN) * 4,
    [A, B, C] = this.iA.map((a) => a.array);
  A[i] = x;
  A[i + 1] = y;
  A[i + 2] = z;
  A[i + 3] = GX.time;
  B[i] = vx;
  B[i + 1] = vy;
  B[i + 2] = vz;
  B[i + 3] = l;
  C[i] = r;
  C[i + 1] = g;
  C[i + 2] = b;
  C[i + 3] = boy;
  this.iD = 1;
};

// ---------- uçak kaydı: oyuncu (ben) ve rakipler aynı biçimdedir
SV.kayit = function (id, u, tm, ad, sk) {
  const P = planeById(id),
    A = FA[id],
    G = SVG[id];
  return {
    id,
    u,
    tm,
    ad,
    sk,
    P,
    G,
    pr: Math.min(4.2, A.pr) * 0.82,
    vm: P.vmax * (P.P ? 1 : 0.86),
    aT: P.P ? 0 : P.T * 1 + (P.ab || 0) * 0.65,
    L: GX.D2.spec[id].len,
    W: GX.D2.spec[id].span,
    H: G.c,
    hp: G.c,
    p: V3(),
    v: V3(),
    q: new GX.T.Quaternion(),
    F: V3(1, 0, 0),
    U: V3(0, 1, 0),
    R: V3(0, 0, 1),
    D: V3(1, 0, 0),
    w: [0, 0],
    sp: P.vmax * 0.6,
    bk: 0,
    hd: 'av',
    tg: null,
    tK: 0,
    tH: 0,
    nT: 0,
    nx: rnd(0, 9),
    fi: rnd(0, 9),
    fz: G.f ? G.f[1] : 0,
    fK: rnd(8, 20),
    ft: G.t || 0,
    fs: 0,
    son: null,
    sonT: -9,
    ds: 0,
    agl: 999,
    olu: 0,
    k: 0,
  };
};
SV.eksen = function (b) {
  b.F.set(1, 0, 0).applyQuaternion(b.q);
  b.U.set(0, 1, 0).applyQuaternion(b.q);
  b.R.set(0, 0, 1).applyQuaternion(b.q);
};

// ---------- savaşı kur
SV.basla = async function (cfg) {
  const id = cfg.id || save.plane;
  if (!SVK[id]) return false;
  const L = $('#sv-yuk');
  if (!(await this.hazir(id))) return false;
  if (!this.D.svl) {
    L.querySelector('b').textContent = this.ad('Savaş alanı');
    L.hidden = false;
    try {
      await this.indir('svl', (n) => (L.querySelector('i').style.transform = 'scaleX(' + clamp(n / 1820000, 0.04, 1) + ')'));
    } catch (e) {
      console.warn(e);
      UI.toast('Savaş alanı indirilemedi. İnternetini kontrol edip yeniden dene.');
      return false;
    } finally {
      L.hidden = true;
    }
  }
  save.plane = UI.pv = id;
  this.cfg = cfg;
  if (UI.fm !== 'savas') this.fm0 = UI.fm;
  UI.fm = 'savas';
  if (!FMODES.some((m) => m.id === 'savas')) FMODES.push({ id: 'savas', gizli: 1, name: 'Uçak savaşı', desc: '' });
  UI.go();
  return UI.cur === 'fhud';
};
// rakip ülkenin aynı kademedeki uçakları
SV.secUcak = function (u, t) {
  const Y = SULKE[u].y;
  for (const k of [t, t - 1, t + 1, t - 2, t + 2, t - 3, t + 3]) {
    const L = Y.filter((id) => SVK[id] === k);
    if (L.length) return L;
  }
  return [Y[0]];
};
SV.kur = function () {
  const c = this.cfg,
    a = FM.a,
    id = a.id,
    z = (this.z = SVZ[c.z == null ? this.S().z : c.z]),
    t = SVK[id],
    u0 = ulkeOf(id),
    T = GX.T;
  this.temiz();
  this.on = true;
  this.jt = JET(id);
  this.e = this.etki(id);
  this.t = 0;
  this.bit = 0;
  this.sk = [0, 0];
  this.can = c.can || 3;
  this.R = this.jt ? (t > 2 ? 15000 : 11000) : 7500;
  this.uz = this.jt ? (t > 2 ? 6500 : 4800) : 3200;
  this.C = V3(APT[0].x + 2600, 0, APT[0].z + 2600);
  this.yu = this.jt ? (t > 2 ? 1900 : 1600) : 1100;
  this.ri = { k: 0, as: 0, dl: 0, fz: 0, en: 0, ap: 0, ol: 0 };
  this.akis = [];
  this.uyT = 0;
  this.v1 = V3();
  this.v2 = V3();
  this.v3 = V3();
  this.v4 = V3();
  this.dq = new T.Quaternion();
  this.e1 = new T.Euler();
  this.izk();
  const b = (this.ben = this.kayit(id, u0, 0, save.nick || 'Sen', 1));
  Object.assign(b, { ben: 1, p: a.p, v: a.v, q: a.q, F: a.F, U: a.U, R: a.R });
  b.fz = b.G.f ? b.G.f[1] + this.e.f : 0;
  b.ft = b.G.t ? b.G.t + this.e.t : 0;
  this.cep = this.cepM = Math.round(b.G.a * this.e.a);
  this.par = { mo: 100, kl: 100, kr: 100, ku: 100 };
  this.ats = 0;
  this.dol = 0;
  this.ist = 0;
  this.kil = null;
  this.yon = [];
  this.isb = 0;
  // takımlar
  const nm = c.n || (GX.q === 'low' ? 5 : GX.q === 'medium' ? 6 : 7),
    say = c.m === 'duello' ? [0, 1] : c.m === 'dalga' ? [2, 2] : [nm - 1, nm];
  this.hf = c.m === 'duello' ? 3 : c.m === 'dalga' ? 0 : c.hf || nm * 2 + 2;
  this.sr = c.m === 'dalga' ? 0 : c.m === 'duello' ? 360 : 480;
  this.dg = 1;
  this.no = [1, 0];
  for (let i = 0; i < say[0]; i++) this.ekle1(0);
  for (let i = 0; i < say[1]; i++) this.ekle1(1);
  this.dog(1);
  FM.fly();
  FM.lights = false;
  this.hudKur();
  const r = SULKE[c.u];
  FHUD.l.h = '';
  FHUD.hint(c.m === 'duello' ? 'DÜELLO: 3 KEZ DÜŞÜREN KAZANIR' : c.m === 'dalga' ? 'DALGA 1' : 'İLK ' + this.hf + ' DÜŞÜREN TAKIM KAZANIR', 'Rakip: ' + r.n, 5);
  FM.radio('Filo', this.cagri(0, 1) + ', temas on iki yönünde. Kolay gelsin.');
  AU.tone('sawtooth', 220, 440, 0.1, 0.9);
  return true;
};
SV.cagri = (tm, n) => SULKE[tm ? SV.cfg.u : SV.ben.u].kd + ' ' + n;
SV.ekle1 = function (tm, id0) {
  const c = this.cfg,
    u = tm ? c.u : this.ben.u,
    L = this.secUcak(u, SVK[this.ben.id]),
    id = id0 || (!tm && Math.random() < 0.5 ? this.ben.id : L[Math.floor(Math.random() * L.length)]),
    n = ++this.no[tm],
    sk = clamp((tm ? this.z.sk : 0.45) + rnd(-0.14, 0.14) + (c.m === 'duello' ? 0.12 : 0) + (tm ? num(c.zk, 0) : 0), 0.08, 0.95),
    b = this.kayit(id, u, tm, this.cagri(tm, tm ? n : n + 0), sk);
  b.m = this.model(id, u);
  SN.g.add(b.m);
  this.B.push(b);
  this.yer(b, tm);
  return b;
};
// başlangıç yeri: takımlar karşılıklı
SV.yer = function (b, tm, yakin) {
  const s = tm ? 1 : -1,
    n = this.B.indexOf(b) + 1,
    A = b.ben ? this.C : this.C,
    d = yakin ? this.uz * 0.75 : this.uz * 0.5;
  // yeniden doğan, rakiplerden uzak tarafta başlar
  b.p.set(A.x + s * (d + (n % 3) * 90), 0, A.z + (n % 2 ? 1 : -1) * (60 + n * 75) * (b.ben ? 0 : 1));
  if (b.ben) b.p.x -= 160;
  b.p.y = Math.max(FW.h(b.p.x, b.p.z), 0) + this.yu + (b.ben ? 0 : rnd(-140, 220));
  const h = tm ? Math.PI : 0;
  b.q.setFromAxisAngle(this.v1.set(0, 1, 0), -h);
  b.sp = b.P.vmax * (this.jt ? 0.55 : 0.68);
  this.eksen(b);
  b.v.copy(b.F).multiplyScalar(b.sp);
  b.hp = b.H;
  b.olu = 0;
  b.tg = null;
  b.hd = 'av';
  b.tK = rnd(0, 0.5);
  b.ds = 0;
  b.sm = 0;
  b.tan = 0;
  b.dog = this.t;
  b.fz = b.G.f ? b.G.f[1] : 0;
  b.ft = b.G.t || 0;
  if (b.m) {
    b.m.visible = true;
    b.m.position.copy(b.p);
  }
};
// oyuncunun doğuşu
SV.dog = function (ilk) {
  const a = FM.a,
    b = this.ben;
  a.crash = 0;
  this.yer(b, 0, !ilk);
  const y = b.p.y,
    x = b.p.x,
    z = b.p.z;
  FP.place(a, x, z, 0, y, b.sp);
  a.on = true;
  a.eng = 0.95;
  a.thr = 1;
  a.gear = a.gearT = a.P.fix ? 1 : 0;
  a.flap = a.flapT = 0;
  a.air = 5;
  a.park = false;
  a.lp = a.rw = 0;
  a.gH = a.bH = null;
  a.sx = a.sy = 0;
  a.fu = a.rig.fu * 0.6;
  a.yak = 0.0001;
  a.gp = a.gn = 1;
  FM.gk = 1;
  FM.bl = 1;
  FM.rd = 0;
  FM.pw = 3;
  this.par = { mo: 100, kl: 100, kr: 100, ku: 100 };
  this.yan = 0;
  this.ol = 0;
  this.klt = 0;
  this.kcT = 0;
  b.H = Math.round(b.G.c * 1.25);
  b.hp = b.H;
  this.cep = this.cepM;
  this.dol = 0;
  b.fz = b.G.f ? b.G.f[1] + this.e.f : 0;
  b.ft = b.G.t ? b.G.t + this.e.t : 0;
  this.kor = 3; // doğduktan sonra kısa koruma
  FW.follow(a.p.x, a.p.z, true);
  SY.airborne();
  FM.ch = null;
  if (ilk || (FM.view !== 0 && FM.view !== 1)) FM.view = 1;
  FM.lk = { x: 0, y: 0 };
  FM.cb && FM.cb.set(1, 0, 0);
};

// ---------- yapay zekâ
SV.dusman = function (b, f) {
  if (b.tm !== this.ben.tm && !this.ol) f(this.ben);
  for (const o of this.B) if (o.tm !== b.tm && !o.olu) f(o);
};
SV.karar = function (b) {
  const v = this.v1,
    pesin = this.B.reduce((n, o) => n + (o.tg === this.ben && !o.olu ? 1 : 0), 0);
  b.tK = rnd(0.35, 0.7) * (b.uzk > 5000 ? 1.6 : 1);
  b.agl = b.p.y - Math.max(0, FW.h(b.p.x, b.p.z));
  b.yer = this.dalis(b, b.sp, b.P.n * 0.8) > 0.8;
  // hedef seç: yakın olan, önünde olan; oyuncunun peşine zorluğa göre sınırlı sayıda takılır
  if (!b.tg || b.tg.olu || (b.tg.ben && this.ol) || Math.random() < 0.12) {
    let e = 1e9,
      s = null;
    this.dusman(b, (o) => {
      if (o.ben && b.tg !== o && pesin >= this.z.m && this.cfg.m === 'takim') return;
      v.copy(o.p).sub(b.p);
      const d = v.length(),
        q = d * (1.5 - v.dot(b.F) / (d + 1)) * (o === b.tg ? 0.7 : 1) * rnd(0.85, 1.2);
      if (q < e) {
        e = q;
        s = o;
      }
    });
    b.tg = s;
  }
  // arkasında biri var mı
  b.teh = null;
  if (b.hd !== 'kac')
    this.dusman(b, (o) => {
      v.copy(b.p).sub(o.p);
      const d = v.length();
      if (d < (this.jt ? 1100 : 750) && v.dot(o.F) > d * 0.965 && v.dot(b.F) > 0) b.teh = o;
    });
  if (b.teh && Math.random() < (0.25 + b.sk * 0.6) * (b.teh.ben && this.z.y >= 1 ? 0.35 : 1)) {
    b.hd = 'kac';
    b.kT = this.t + rnd(1.6, 3.4) * (0.7 + b.sk * 0.6);
    b.ky = Math.random() < 0.5 ? -1 : 1;
    b.kd = b.agl > 700 && Math.random() < 0.4 ? -0.5 : rnd(-0.05, 0.5);
  }
};
// dalıştan çıkmak için gereken yüksekliğin kalan yüksekliğe oranı; 1'i geçerse yere çarpar
SV.dalis = function (o, V, n) {
  const h = (t) => Math.max(0, FW.h(o.p.x + o.v.x * t, o.p.z + o.v.z * t)),
    g = Math.asin(clamp(o.v.y / Math.max(V, 1), -1, 1)),
    y = Math.max(h(0), h(1.6), h(3.6));
  const R = (V * V) / (9.81 * Math.max(1.2, Math.min(n, (V / o.P.vs) ** 2 * 0.9) - 1)),
    ku = o.U.y < 0.3 ? 1 : 0.45; // önce kanatları düzeltmesi gerekir
  return (R * (1 - Math.cos(Math.min(0, g))) + Math.max(0, -o.v.y) * ku + 45) / Math.max(1, o.p.y - y - 12);
};
SV.akil = function (b, dt) {
  b.tK -= dt;
  if (b.tK <= 0) this.karar(b);
  const D = b.D,
    v = this.v1,
    g = b.tg;
  b.ff = null;
  let ates = 0,
    gaz = 1;
  if (b.yer) {
    D.set(b.F.x, 0.55, b.F.z).normalize();
  } else if (Math.hypot(b.p.x - this.C.x, b.p.z - this.C.z) > this.R * 0.85) D.set(this.C.x - b.p.x, 0, this.C.z - b.p.z).normalize();
  else if (b.fg && b.fg.t < 9) {
    // füze geliyor: dik kır, ısı tuzağı at
    D.crossVectors(b.fg.d, v.set(0, 1, 0)).multiplyScalar(b.ky || 1);
    D.y += 0.25;
    D.normalize();
  } else if (b.hd === 'kac') {
    if (this.t > b.kT) b.hd = 'av';
    // sert dönüş: gövdesine göre yana ve biraz yukarı ya da aşağı
    D.copy(b.F).multiplyScalar(0.35).addScaledVector(v.crossVectors(b.F, b.U.y >= 0 ? this.v2.set(0, 1, 0) : this.v2.set(0, -1, 0)), b.ky);
    D.y = D.y * 0.3 + b.kd;
    D.normalize();
  } else if (g) {
    v.copy(g.p).sub(b.p);
    const d = v.length(),
      kap = v.dot(b.v) / (d + 1) - v.dot(g.v) / (d + 1); // yaklaşma hızı
    b.d = d;
    if (d < (this.jt ? 210 : 120) && v.dot(b.F) > 0 && kap > 25) {
      // çarpışmamak için ayrıl
      b.hd = 'kac';
      b.kT = this.t + 1.3;
      b.ky = v.dot(b.R) > 0 ? -1 : 1;
      b.kd = 0.4;
    }
    const ts = d / (b.G.v * 0.96);
    // önleme: uzaktayken hedefin gideceği yere, yakındayken namlu önüne
    const w = d > 1600 ? Math.min(4, d / (b.sp + 60)) * 0.5 : ts;
    v.addScaledVector(g.v, w);
    if (d <= 1600) v.addScaledVector(b.v, -ts * 1);
    v.y += 4.9 * ts * ts;
    // titreyen nişan: acemi pilot daha çok kaçırır
    b.nx += dt * 1.1;
    const h = (1 - b.sk) * 0.03 * Math.min(d, 1400);
    v.x += Math.sin(b.nx * 1.7) * h;
    v.y += Math.sin(b.nx * 2.3 + 1) * h * 0.7;
    v.z += Math.cos(b.nx * 1.9) * h;
    D.copy(v).normalize();
    const c = D.dot(b.F);
    if (d < b.G.r * (0.8 + b.sk * 0.35) && c > 0.9985 - (1 - b.sk) * 0.0012) ates = 1;
    if (d < 420 && kap > 45) gaz = 0.45;
    if (d < 1600) {
      b.ff = (b.fv || (b.fv = V3())).copy(g.v).sub(b.v).divideScalar(Math.max(150, d));
      if (b.ff.length() > 0.6) b.ff.setLength(0.6);
    }
    // füze
    if (b.fz > 0 && b.G.f && c > 0.97 && d > 700 && d < b.G.f[2] * 0.75) {
      b.fK -= dt;
      if (b.fK <= 0 && (!g.ben || (!this.F.some((m) => m.tg === g) && this.kor <= 0))) {
        b.fz--;
        b.fK = rnd(16, 34) * (g.ben ? 1.6 - this.z.sk * 0.8 : 1);
        this.fuzeAt(b, g);
      }
    }
  } else D.set(-Math.sign(b.p.x - this.C.x || 1), 0.02, (this.C.z - b.p.z) / 4000).normalize();
  // fazla dik tırmanıp hızı bitirme
  if (b.sp < b.P.vs * 1.5 && D.y > 0) {
    D.y = Math.min(D.y, -0.08);
    D.normalize();
  }
  // dövüş yere yakın irtifada kalsın
  if (b.p.y > this.yu + 1100) {
    D.y -= clamp((b.p.y - this.yu - 1100) / 2200, 0, 0.7);
    D.normalize();
  }
  this.uc(b, D, gaz, dt);
  // kısa atışlar
  if (ates) {
    if (this.t > b.tH) {
      if (b.tA > 0) b.tA -= dt;
      else b.tA = rnd(0.5, 1.2);
      if (b.tA <= 0) b.tH = this.t + rnd(0.5, 1.3) * (1.6 - b.sk);
      else this.atis(b, dt);
    }
  }
};
// basit uçuş: yat, çek; hız enerjiye göre değişir
SV.uc = function (b, D, gaz, dt) {
  const V = b.sp,
    P = b.P,
    sg = Math.pow(Math.max(0.1, 1 - 2.2558e-5 * b.p.y), 4.256),
    kv = b.tm && this.klt && b === this.hdf, // peşindeki kilitli hedef daha geniş döner
    nM = Math.min(P.n * (kv ? [0.34, 0.42, 0.62][SVZ.indexOf(this.z)] : b.tm ? [0.6, 0.72, 0.9][SVZ.indexOf(this.z)] : 0.9), sg * (V / P.vs) ** 2 * 0.95);
  if (kv && this.z.y >= 1) gaz *= 0.6;
  this.yasa(b, D, V, 1.5 + b.sk * 0.9, b.ff || null);
  const wx = clamp(this.yE * 3.6, -b.pr, b.pr) * clamp(V / (P.vs * 1.8), 0.4, 1),
    n = clamp(this.yG, -2, nM);
  b.w[0] += (wx - b.w[0]) * damp(8, dt);
  b.w[1] += (n - b.w[1]) * damp(6, dt);
  const wz = ((b.w[1] - b.U.y) * 9.81) / Math.max(V, 40),
    wy = (b.R.y * 9.81) / Math.max(V, 40) - clamp(D.dot(b.R), -0.08, 0.08) * 1.6,
    q = this.dq;
  q.setFromEuler(this.e1.set(b.w[0] * dt, wy * dt, wz * dt, 'XYZ'));
  b.q.multiply(q).normalize();
  this.eksen(b);
  // enerji
  const x = V / b.vm,
    T = P.P ? Math.min(6, (P.P * 0.78) / Math.max(V, 50)) : b.aT * Math.pow(sg, 0.7),
    dr = (P.P ? (P.P * 0.78) / b.vm : b.aT) * x * x,
    ind = (Math.abs(b.w[1]) / P.n) ** 2 * (P.P ? 4.6 : 8.5) * clamp(1.6 - x, 0.6, 1.6);
  b.sp += (T * gaz * (0.45 + 0.55 * (b.hp / b.H)) - dr - ind - 9.81 * b.F.y) * dt;
  b.sp = clamp(b.sp, P.vs * 0.8, b.vm * 1.25);
  b.v.copy(b.F).multiplyScalar(b.sp);
  b.p.addScaledVector(b.v, dt);
};

// ---------- toplar
SV.atis = function (b, dt) {
  const G = b.G,
    ben = b.ben,
    k = Math.min(22, G.n);
  b.ta = (b.ta || 0) + dt * k;
  while (b.ta >= 1) {
    b.ta--;
    const n = G.n / k; // bu kayıttaki mermi sayısı
    if (ben) {
      if (this.cep <= 0) return;
      this.cep = Math.max(0, this.cep - n);
      this.nAt = (this.nAt || 0) + 1;
    }
    b.ny = ((b.ny || 0) + 1) % G.y.length;
    const y = G.y[b.ny],
      o = this.v3.set(y[0], y[1], y[2]).applyQuaternion(b.q).add(b.p),
      d = this.v4;
    // namlular menzilin üçte ikisinde buluşur
    d.copy(ben ? this.nis || b.F : b.F).multiplyScalar(G.r * 0.66).add(b.p).sub(o).normalize();
    const s = (ben ? 0.0016 * this.e.dg : 0.0022 + (1 - b.sk) * 0.004) + (this.jt ? 0 : 0.0006);
    d.x += rnd(-s, s);
    d.y += rnd(-s, s);
    d.z += rnd(-s, s);
    const vx = d.x * G.v + b.v.x,
      vy = d.y * G.v + b.v.y,
      vz = d.z * G.v + b.v.z,
      l = (G.r * 1.7) / G.v;
    this.M.push({ x: o.x, y: o.y, z: o.z, vx, vy, vz, l, d: G.d * n * (ben ? this.e.d * 1.6 : 1), o: b });
    const K = b.u === 'ru' || b.u === 'jp' ? [0.35, 1, 0.35] : ben || !b.tm ? [1, 0.62, 0.2] : [1, 0.38, 0.18];
    if (ben || b.uzk < 3500) this.izli(o.x, o.y, o.z, vx, vy, vz, l, K[0], K[1], K[2], this.jt ? 17 : 12);
    // namlu alevi
    if (ben || b.uzk < 1200) PX.e(o.x + b.F.x * 0.5, o.y + b.F.y * 0.5, o.z + b.F.z * 0.5, b.v.x, b.v.y, b.v.z, ben ? 0.16 : 0.3, ben ? 0.34 : 0.55, 0.045, 1.5, 1, 0.45, 0.9, 5, 0.1, 0);
    if (ben) {
      if (!this.sgT || GX.time - this.sgT > 0.075) {
        this.sgT = GX.time;
        const h = G.n > 90;
        AU.noiseHit('lowpass', h ? 1500 : 900 + G.n * 4, 1.2, 0.34, h ? 0.09 : 0.13, 200);
        AU.tone('square', h ? 105 : 78, 48, 0.1, 0.07);
      }
      GM.shake = Math.max(GM.shake, 0.09);
    } else if (b.uzk < 700 && GX.time - (this.sg2 || 0) > 0.12) {
      this.sg2 = GX.time;
      AU.noiseHit('lowpass', 700, 1, 0.12 * (1 - b.uzk / 700), 0.12, 160);
    }
  }
};
SV.mermi = function (dt) {
  const M = this.M,
    q = this.dq,
    v = this.v1;
  for (let i = M.length - 1; i >= 0; i--) {
    const m = M[i],
      dx = m.vx * dt,
      dy = m.vy * dt - 4.9 * dt * dt,
      dz = m.vz * dt,
      L2 = dx * dx + dy * dy + dz * dz;
    let bit = (m.l -= dt) <= 0;
    const vur = (o) => {
      if (bit || o.olu || o.tm === m.o.tm) return;
      const rx = o.p.x - m.x,
        ry = o.p.y - m.y,
        rz = o.p.z - m.z;
      if (rx * rx + ry * ry + rz * rz > (Math.sqrt(L2) + 30) ** 2) return;
      // hedefin kendi hareketi de sayılır
      const ex = dx - o.v.x * dt,
        ey = dy - o.v.y * dt,
        ez = dz - o.v.z * dt,
        e2 = ex * ex + ey * ey + ez * ez || 1,
        u = clamp((rx * ex + ry * ey + rz * ez) / e2, 0, 1);
      v.set(ex * u - rx, ey * u - ry, ez * u - rz).applyQuaternion(q.copy(o.q).invert());
      const g = m.o.ben ? 2 : o.ben ? 0.25 : 0.7, // oyuncuya hoşgörü
        ax = Math.abs(v.x) / (o.L * 0.5 + g),
        kn = Math.abs(v.z) < o.W * 0.5 + g && Math.abs(v.x + o.L * 0.06) < o.L * 0.17 + g && Math.abs(v.y) < 0.35 + g,
        go = ax < 1 && Math.abs(v.z) < 0.7 + g && v.y > -0.8 - g && v.y < 1 + g;
      if (!kn && !go) return;
      bit = true;
      this.vurus(o, m, v);
    };
    if (m.o.tm !== 0 && !this.ol) vur(this.ben);
    for (const o of this.B) {
      if (bit) break;
      vur(o);
    }
    m.x += dx;
    m.y += dy;
    m.z += dz;
    m.vy -= 9.81 * dt;
    if (!bit && m.o.ben && m.y < 400) {
      const h = FW.h(m.x, m.z);
      if (m.y < Math.max(0, h)) {
        bit = true;
        if (h < 0.3) SN.splash(m.x, m.z, 0.25);
        else SN.dust(m.x, h, m.z, 1, 2);
      }
    }
    if (bit) {
      M[i] = M[M.length - 1];
      M.pop();
    }
  }
};
// isabet: l hedefin gövdesine göre yer
SV.vurus = function (o, m, l) {
  const w = m.o,
    yer = Math.abs(l.z) > o.W * 0.13 ? (l.z > 0 ? 'kr' : 'kl') : l.x < -o.L * 0.24 ? 'ku' : l.x > o.L * 0.1 ? 'mo' : 'go',
    x = this.v2.copy(l).applyQuaternion(o.q).add(o.p);
  if (o.ben || o.uzk < 2600) {
    for (let i = PX.n(o.ben ? 3 : 5); i > 0; i--) PX.e(x.x, x.y, x.z, o.v.x + rnd(-24, 24), o.v.y + rnd(-14, 24), o.v.z + rnd(-24, 24), 0.05, 0.03, rnd(0.25, 0.6), 2.4, 1.4, 0.5, 1, 3, 0.8, -9.8);
    PX.e(x.x, x.y, x.z, o.v.x, o.v.y, o.v.z, 0.4, 1.3, 0.09, 1.6, 1.2, 0.7, 0.9, 5, 0.1, 0);
    if (Math.random() < 0.4) PX.e(x.x, x.y, x.z, o.v.x * 0.9, o.v.y * 0.9, o.v.z * 0.9, 0.4, 1.6, 0.7, 0.28, 0.28, 0.29, 0.6, 0, 1.4, 0);
  }
  this.hasar(o, m.d, w, yer);
};
SV.hasar = function (o, d, w, yer, fz) {
  if (o.olu || this.bit) return;
  if (o.ben) {
    if (this.kor > 0) return;
    d *= this.z.h * this.e.h;
    if (this.cfg.m === 'duello') d *= 0.9;
  } else if (w && !w.ben) d *= w.tm === 0 ? 0.55 : 0.65; // takım arkadaşları savaşı tek başına bitirmesin
  o.hp -= d;
  o.son = w;
  o.sonT = this.t;
  if (o.ben) {
    this.vurT = this.t;
    if (this.par[yer] != null) this.par[yer] = Math.max(0, this.par[yer] - (d / o.H) * 170);
    if (w) this.yon.push({ t: 0, w, p: w.p.clone() });
    if (this.yon.length > 4) this.yon.shift();
    GM.shake = Math.max(GM.shake, fz ? 1.6 : 0.35);
    AU.metal(fz ? 1 : 0.35);
    if (!this.yan && yer === 'mo' && this.par.mo < 45 && Math.random() < 0.3) {
      this.yan = 7;
      FHUD.say('Motor yanıyor!');
    }
    if (o.hp <= 0) this.oldum(w);
    return;
  }
  if (w && w.ben) {
    o.ds += d;
    this.ri.dl += d;
    this.isb = this.t;
    this.isn = (this.isn || 0) + 1;
    AU.tone('triangle', 1500, 900, 0.05, 0.04);
  }
  if (o.hp <= 0) this.dusur(o, w, yer, fz);
  else if (o.hp < o.H * 0.28 && !o.sm) {
    o.sm = 1;
    if (w && w.ben) {
      FHUD.say(SV.ad({ mo: 'Kritik isabet: motor', kl: 'Kritik isabet: kanat', kr: 'Kritik isabet: kanat', ku: 'Kritik isabet: kuyruk', go: 'Kritik isabet: gövde' }[yer]));
      this.puan(20);
    }
  }
};
SV.puan = function (n) {
  this.ri.ap += n * (0.7 + 0.3 * SVK[this.ben.id]) * this.z.o;
};
// rakip düştü
SV.dusur = function (o, w, yer, fz) {
  o.olu = this.t || 0.01;
  o.m.visible = false;
  this.dogT = 0;
  const tm = o.tm ? 0 : 1;
  this.sk[tm]++;
  if (w) w.k++;
  const ben = w && w.ben,
    yrd = !ben && o.tm && o.ds > o.H * 0.3;
  this.akis.unshift({ a: w ? w.ad : '', b: o.ad, t: 0, s: tm === 0 ? 1 : 0, ben: ben ? 1 : 0, f: fz ? 1 : 0, ui: o.P.s });
  this.akis.length = Math.min(4, this.akis.length);
  if (ben) {
    this.ri.k++;
    if (fz) this.ri.fz++;
    this.seri = this.t - (this.seT || -99) < 14 ? (this.seri || 1) + 1 : 1;
    this.seT = this.t;
    this.puan(120);
    this.bilgi = { t: 0, a: 'DÜŞÜRÜLDÜ', b: o.ad + ' · ' + o.P.s, n: this.seri > 1 ? (this.seri === 2 ? 'İkili' : this.seri === 3 ? 'Üçlü' : this.seri + ' seri') : '' };
    AU.coin(3);
    AU.coin(6);
  } else if (yrd) {
    this.ri.as++;
    this.puan(45);
    this.bilgi = { t: 0, a: 'YARDIM', b: o.ad, n: '' };
    AU.coin(1);
  }
  this.enkaz(o, fz || Math.random() < 0.3 ? 'pat' : yer === 'kl' || yer === 'kr' ? 'kanat' : 'yan');
  if (this.ist === o) this.ist = 0;
  if (this.kil && this.kil.o === o) this.kil = null;
};
// düşen uçak: dumanla döne döne iner, yerde patlar
SV.enkaz = function (o, k) {
  const m = this.model(o.id, o.u),
    s = clamp(o.L * 0.24, 2.4, 5);
  m.position.copy(o.p);
  m.quaternion.copy(o.q);
  if (m.userData.al) m.userData.al.visible = false;
  SN.g.add(m);
  const e = { m, k, t: 0, v: o.v.clone(), w: [rnd(3, 6) * (Math.random() < 0.5 ? -1 : 1), rnd(-0.6, 0.6), rnd(-0.5, 0.1)], s, tk: 0, ben: o.ben };
  if (k !== 'yan') {
    SN.fireball(o.p.x, o.p.y, o.p.z, s, o.v.x * 0.8, o.v.z * 0.8, 1);
    SN.debris(o.p.x, o.p.y, o.p.z, o.v.x * 0.7, o.v.y * 0.5 + 4, o.v.z * 0.7, GX.q === 'low' ? 6 : 14, 14, 0.7, '#8d9398');
  } else {
    SN.boom(o.p, 0.5);
    e.w = [rnd(0.6, 1.6) * (Math.random() < 0.5 ? -1 : 1), 0, -0.14];
  }
  // pilot paraşütle iner
  if (this.prs && this.prs.length < 4 && (o.ben || o.uzk < 3000)) {
    const c = SN.chute(o.tm ? '#f1f1ee' : '#e8d9b0', o.tm ? '#c9ccd0' : '#c8202f', 3.4);
    c.visible = false;
    c.position.copy(o.p);
    SN.g.add(c);
    this.prs.push({ c, t: 0, v: o.v.clone().multiplyScalar(0.4) });
  }
  this.E.push(e);
  return e;
};
SV.enkazAdim = function (dt) {
  for (let i = this.E.length - 1; i >= 0; i--) {
    const e = this.E[i],
      p = e.m.position;
    e.t += dt;
    e.v.y -= 9.81 * dt * (e.k === 'yan' ? 0.55 : 0.95);
    e.v.multiplyScalar(1 - 0.09 * dt);
    p.addScaledVector(e.v, dt);
    e.m.quaternion.multiply(this.dq.setFromEuler(this.e1.set(e.w[0] * dt, e.w[1] * dt, e.w[2] * dt)));
    const d = SN.dist(p);
    if (d < 5000) {
      e.tk += dt * (d < 1500 ? 26 : 12) * PX.k;
      while (e.tk > 1) {
        e.tk--;
        const g = Math.random();
        PX.e(p.x + rnd(-1, 1), p.y, p.z + rnd(-1, 1), e.v.x * 0.25, e.v.y * 0.2, e.v.z * 0.25, e.s * 0.35, e.s * rnd(1, 1.8), rnd(2.4, 4.5), 0.08, 0.078, 0.075, 0.8, 0, 1.2, 1);
        if (g < 0.5) PX.e(p.x, p.y, p.z, e.v.x * 0.9, e.v.y * 0.9, e.v.z * 0.9, e.s * 0.25, e.s * 0.55, rnd(0.25, 0.5), 0.12, 0.11, 0.1, 0.9, 1, 0.8, 3);
      }
    }
    const h = Math.max(0, FW.h(p.x, p.z));
    if (p.y < h + 1 || e.t > 26) {
      if (e.t <= 26 && d < 7000) {
        if (h < 0.3) SN.splash(p.x, p.z, e.s * 1.4);
        else {
          SN.fireball(p.x, h, p.z, e.s * 1.5, e.v.x * 0.2, e.v.z * 0.2);
          SN.dust(p.x, h, p.z, e.s, 10);
        }
      }
      SN.g.remove(e.m);
      this.E.splice(i, 1);
    }
  }
  const L = this.prs || [];
  for (let i = L.length - 1; i >= 0; i--) {
    const q = L[i],
      p = q.c.position,
      o = sstep(1, 2.4, q.t);
    q.t += dt;
    q.v.y += (-5 * o - 9.81 * (1 - o) - q.v.y * 0.2) * dt * 1.2;
    q.v.x *= 1 - 0.8 * dt;
    q.v.z *= 1 - 0.8 * dt;
    if (o > 0.9) q.v.y = Math.max(q.v.y, -6);
    p.addScaledVector(q.v, dt);
    q.c.visible = q.t > 1;
    q.c.scale.set(3.4 * (0.2 + 0.8 * o), 3.4 * (0.5 + 0.5 * o), 3.4 * (0.2 + 0.8 * o));
    if (q.t > 40 || p.y < Math.max(0, FW.h(p.x, p.z))) {
      SN.g.remove(q.c);
      L.splice(i, 1);
    }
  }
};

// ---------- füzeler
SV.fuzeAt = function (b, g) {
  const m = SN.kit('svfz', () => [
      SN.cy(0.09, 0.09, 2.6, 10, 0, 0, 0, '#e9ebec', 'x'),
      [new GX.T.ConeGeometry(0.09, 0.3, 10).rotateZ(-Math.PI / 2).translate(1.45, 0, 0), '#3a4046'],
      ...[0, 1, 2, 3].flatMap((i) => [[new GX.T.BoxGeometry(0.4, 0.34, 0.02).translate(-1.05, 0.24, 0).rotateX(i * 1.571 + 0.785), '#c9cdd1'], [new GX.T.BoxGeometry(0.18, 0.18, 0.02).translate(0.95, 0.16, 0).rotateX(i * 1.571 + 0.785), '#c9cdd1']]),
    ]),
    s = (b.fs2 = b.fs2 === 1 ? -1 : 1),
    f = SN.glow('#ffb060', 1.5);
  f.position.x = -1.5;
  m.add(f);
  m.scale.setScalar(1.25);
  m.position.set(-b.L * 0.05, -0.7, s * b.W * 0.33).applyQuaternion(b.q).add(b.p);
  m.quaternion.copy(b.q);
  SN.g.add(m);
  const z = { m, p: m.position, d: b.F.clone(), sp: b.v.length(), t: 0, tg: g, o: b, sm: 0, tr: b.G.f[3] * RAD * (b.ben ? 1 : 0.72), fs: g ? g.fs : 0 };
  this.F.push(z);
  if (g) {
    if (!g.ben && !g.fg) {
      g.fg = z;
      g.ky = Math.random() < 0.5 ? -1 : 1;
      if (g.ft > 0 && Math.random() < 0.15 + g.sk * 0.5) SN.later(rnd(0.5, 2), () => this.on && !g.olu && this.isiAt(g));
    }
    if (g.ben) {
      this.uyar('FÜZE GELİYOR', 1);
      FM.radio('Filo', 'Füze, füze! Isı tuzağı at ve sert dön!');
    }
  }
  const k = b.ben ? 1 : clamp(1 - b.uzk / 1500, 0, 1);
  if (k > 0) AU.noiseHit('bandpass', 1300, 0.6, 0.7 * k, 1.2, 240);
  if (b.ben) GM.shake = Math.max(GM.shake, 0.3);
};
SV.isiAt = function (b) {
  if (b.ft <= 0) return false;
  b.ft = Math.max(0, b.ft - 6);
  b.fs++;
  for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1;
    SN.later(i * 0.09, () => {
      if (!this.on) return;
      const v = this.v1.copy(b.v).multiplyScalar(0.8).addScaledVector(b.U, -rnd(12, 24)).addScaledVector(b.R, s * rnd(14, 30));
      PX.e(b.p.x, b.p.y - 0.6, b.p.z, v.x, v.y, v.z, 1.3, 0.8, rnd(1.8, 2.8), 1.7, 1.25, 0.75, 1, 5, 0.7, -8);
      for (let k = PX.n(5); k > 0; k--) PX.e(b.p.x, b.p.y - 0.6, b.p.z, v.x * rnd(0.6, 1), v.y, v.z * rnd(0.6, 1), 0.3, rnd(1, 2), rnd(1.2, 2.4), 0.9, 0.9, 0.9, 0.6, 0, 1.1, -3);
      if (b.ben) AU.noiseHit('bandpass', 2400, 1, 0.16, 0.18, 700);
    });
  }
  // peşindeki füzeler her salvoda bir kez aldanabilir
  for (const m of this.F)
    if (m.tg === b && m.p.distanceTo(b.p) < 2600 && Math.random() < (b.ben ? 0.86 - this.z.sk * 0.3 : 0.5)) {
      m.al = b.p.clone().addScaledVector(b.v, -0.3);
      m.al.y -= 40;
      m.tg = null;
      if (b.ben) FHUD.say('Füze aldandı');
    }
  return true;
};
SV.fuzeAdim = function (dt) {
  for (let i = this.F.length - 1; i >= 0; i--) {
    const m = this.F[i],
      p = m.p,
      g = m.tg,
      v = this.v1;
    m.t += dt;
    m.sp += (m.t < 3.2 ? 210 : -65) * dt;
    m.sp = clamp(m.sp, 150, 900);
    let pat = 0;
    if (g && (g.olu || (g.ben && this.ol))) m.tg = null;
    else if (g || m.al) {
      v.copy(g ? g.p : m.al).sub(p);
      const d = v.length();
      if (g) {
        v.addScaledVector(g.v, clamp(d / m.sp, 0, 3) * 0.85);
        if (d < 11 + m.sp * dt) pat = 2;
      }
      v.normalize();
      const an = Math.acos(clamp(v.dot(m.d), -1, 1)),
        w = m.tr * sstep(0.15, 0.7, m.t) * clamp(m.sp / 500, 0.3, 1.2) * dt;
      if (an > 1.15 && m.t > 1) {
        if (g && g.ben) FHUD.say('Füzeden kurtuldun');
        m.tg = m.al = null;
      } else if (an > 1e-4) m.d.lerp(v, Math.min(1, w / an)).normalize();
    }
    p.addScaledVector(m.d, m.sp * dt);
    m.m.quaternion.setFromUnitVectors(this.v2.set(1, 0, 0), m.d);
    const gy = Math.max(0, FW.h(p.x, p.z));
    if (p.y < gy + 1) pat = Math.max(1, pat);
    if (m.t > 9.5) pat = Math.max(1, pat);
    m.sm += m.sp * dt;
    const st = (SN.dist(p) > 2500 ? 22 : 9) / clamp(PX.k, 0.35, 1);
    let n = 0;
    while (m.t < 3.6 && m.sm > st && n++ < 5) {
      m.sm -= st;
      PX.e(p.x - m.d.x * (m.sm + 3), p.y - m.d.y * (m.sm + 3), p.z - m.d.z * (m.sm + 3), rnd(-1, 1), rnd(-1, 1), rnd(-1, 1), 0.45, rnd(1.6, 2.8), rnd(3, 5), 0.93, 0.93, 0.94, 0.7, 0, 1, 0.1);
    }
    if (pat) {
      SN.fireball(p.x, p.y, p.z, 3.2, m.d.x * 40, m.d.z * 40, 1);
      if (pat === 2 && g) this.hasar(g, (g.ben ? 1 : 0.8) * 118 * rnd(0.85, 1.25) * (m.o.ben || g.ben ? 1 : 2.2), m.o, ['mo', 'ku', 'kl', 'kr'][Math.floor(Math.random() * 4)], 1);
      SN.g.remove(m.m);
      this.F.splice(i, 1);
      if (g && g.fg === m) g.fg = null;
    }
  }
  for (const b of this.B) if (b.fg && (b.fg.tg !== b || !this.F.includes(b.fg))) b.fg = null;
};

// ---------- oyuncu
SV.oldum = function (w, why) {
  if (this.ol || this.bit === 2) return;
  const a = FM.a,
    b = this.ben;
  a.crash = 1;
  a.ev.length = 0;
  this.ol = 4.6;
  this.ri.ol++;
  this.can--;
  if (w) w.k++;
  if (!w && b.son && this.t - b.sonT < 8) w = b.son; // vurulduktan sonra yere çarptıysa vuran kazanır
  if (this.cfg.m !== 'dalga') this.sk[1]++;
  this.akis.unshift({ a: w ? w.ad : '', b: b.ad, t: 0, s: 0, ben: 2, f: 0, ui: b.P.s });
  this.akis.length = Math.min(4, this.akis.length);
  this.oE = this.enkaz(b, 'pat');
  this.oK = V3().copy(a.p).addScaledVector(a.F, -34).addScaledVector(a.R, 16);
  this.oK.y += 12;
  this.oW = w || null;
  FM.view = 1;
  this.ats = 0;
  AU.boom();
  GM.shake = 2;
  FHUD.l.h = '';
  FHUD.hint(w ? w.ad + ' seni düşürdü' : why || 'Uçağın düştü', this.can > 0 ? 'Pilotun paraşütle atladı. Kalan uçak: ' + this.can : 'Pilotun paraşütle atladı.', 4.4);
  FM.gk = 1;
  FM.bl = 1;
};
SV.uyar = function (t, k) {
  const e = $('#sv-uy');
  e.textContent = t;
  e.className = 'on' + (k ? ' r' : '');
  this.uyT = 1.2;
};
// burnu D yönüne çevirmek için gereken yatış ve G. Oyuncu da rakipler de aynı kuralı kullanır.
// ff: hedefin açısal hızı (rad/sn, dünya ekseni); varsa sabit hatasız izler
SV.yasa = function (o, D, V, K, ff) {
  const F = o.F,
    N = this.yN || (this.yN = V3()),
    c = clamp(D.dot(F), -1, 1),
    an = Math.acos(c),
    s = Math.max(1e-4, Math.sqrt(1 - c * c));
  N.copy(D)
    .addScaledVector(F, -c)
    .multiplyScalar((K * lerp(0.5, 1, sstep(0.05, 0.35, an)) * Math.min(an, 1.1)) / s);
  if (ff) N.add(ff).addScaledVector(F, -ff.dot(F));
  N.multiplyScalar(V);
  N.x -= 9.81 * F.y * F.x;
  N.y += 9.81 * (1 - F.y * F.y);
  N.z -= 9.81 * F.y * F.z;
  let u = N.dot(o.U),
    r = N.dot(o.R),
    e = Math.atan2(r, u);
  const m = Math.hypot(u, r);
  // küçük düzeltmede ters dönmek yerine burnu bastırır
  if (u < 0 && m < 9) e = Math.atan2(-r, -u) * 0.6;
  this.yE = e * Math.min(1, m / 4);
  this.yG = u / 9.81;
  return an;
};
// oyuncunun uçağını D yönüne döndürür
SV.yonel = function (I, D, k, iz) {
  const a = FM.a,
    V = Math.max(a.V, 40);
  let ff = null;
  if (iz) {
    // izlenen hedefin açısal hızı
    ff = (this.yW || (this.yW = V3())).copy(iz.v).sub(a.v);
    ff.divideScalar(Math.max(120, this.v2.copy(iz.p).sub(a.p).length()));
    if (ff.length() > 0.7) ff.setLength(0.7);
  }
  const an = this.yasa(a, D, V, this.jt ? 2 : 2.4, ff),
    A = FA[a.id],
    // hız azalınca kolu yumuşatır: uçak havada asılı kalmaz
    n1 = a.P.n * 0.96 * clamp((a.V / a.P.vs - 0.9) / 1.2, 0.28, 1);
  I.wx = clamp(this.yE * 4.6 - a.w.x * 0.45, -A.pr, A.pr) * clamp(V / (a.P.vs * 2), 0.5, 1) * (a.svr || 1) * k;
  I.gn = clamp(this.yG, -2, n1);
  I.x = clamp(I.wx / A.pr, -1, 1);
  I.y = clamp((I.gn - 1) / (a.P.n - 1), -1, 1);
  // son birkaç dereceyi dümenle alır: uçak yatıp kalkmadan namlu hedefe oturur
  I.rud = clamp(D.dot(a.R) * 7, -1, 1) * (1 - sstep(0.1, 0.22, an)) * k;
  return an;
};
SV.fareAcik = function () {
  return !document.body.classList.contains('touch') && this.S().fare !== 0;
};
SV.kumanda = function (I, dt) {
  const a = FM.a,
    k = IN.k,
    st = FM.stick;
  I.brake = k.KeyX || FM.tb ? 1 : 0;
  I.as = 1;
  I.rud = 0;
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find((g) => g && g.connected && g.axes.length > 1) : null,
    gb = (i) => (gp && gp.buttons[i] ? gp.buttons[i].value : 0),
    G = this.gb || (this.gb = {});
  let gz = (k.KeyR ? 1 : 0) - (k.KeyT ? 1 : 0) + (gb(5) > 0.5 ? 1 : 0) - (gb(4) > 0.5 ? 1 : 0);
  if (gz) a.thr = clamp(a.thr + gz * dt * 0.7, 0, 1);
  if (gp) {
    const v = gb(7) > 0.3 ? 1 : 0;
    if (v !== G.f) this.ats = G.f = v;
    if (gb(6) > 0.3) I.brake = 1;
    for (const [i, f] of [[0, () => this.fuzem()], [1, () => this.isim()], [2, () => this.sonraki()], [3, () => FM.act('cam')]]) {
      const b = gb(i) > 0.5;
      if (b && !G[i]) f();
      G[i] = b;
    }
  }
  if (this.ol || this.bit) {
    I.x = I.y = 0;
    return I;
  }
  if (OTO.on() && a.agl > 60) OTO.tek(a, 0);
  const ok = clamp((k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), -1, 1),
    oy = clamp((k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0), -1, 1);
  let el = (st.on && Math.abs(st.x) + Math.abs(st.y) > 0.1) || (gp && Math.abs(I.x) + Math.abs(I.y) > 0.1);
  const kl = this.klt && this.hdf && !el && !ok && !oy && !k.KeyA && !k.KeyD && (this.fareAcik() || (!k.KeyW && !k.KeyS));
  if (kl) {
    if (this.fareAcik()) {
      const w = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0);
      if (w) a.thr = clamp(a.thr + w * dt * 0.6, 0, 1);
    }
    this.kovala(I);
    el = true;
  } else if (this.fareAcik() && FM.view < 2 && !el) {
    // fareyle nişan: uçak işaretlediğin yere döner; W S gaz, A D yatış
    const w = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0);
    if (w) a.thr = clamp(a.thr + w * dt * 0.6, 0, 1);
    if (this.fD && !(this.bakis > 0)) this.yonel(I, this.fD, 1);
    const r = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) || ok;
    if (r) {
      I.x = r;
      I.wx = null;
    }
    if (oy) {
      I.y = oy;
      I.gn = null;
    }
    el = true;
  } else if (ok || oy || k.KeyW || k.KeyS || k.KeyA || k.KeyD) el = true;
  // dokunmatikte nişan yardımı: hedef önündeyse ve kol boştaysa uçak hedefi izler
  this.yr = 0;
  if (!el && this.S().yrd !== 0 && this.nk && this.nk.an < 0.2 * this.z.y && a.agl > 150) {
    this.yr = 1;
    this.yonel(I, this.nk.D, 0.9, this.hdf);
  }
  // hasar: kanat o yana çeker, kuyruk kumandayı ağırlaştırır, motor gücü düşer
  const p = this.par;
  const kx = 0.65 + 0.35 * Math.min(p.kl, p.kr) * 0.01,
    ky = 0.6 + 0.4 * p.ku * 0.01,
    kc = ((100 - p.kr) - (100 - p.kl)) * 0.0024;
  I.x = clamp(I.x + kc, -1, 1) * kx;
  I.y *= ky;
  if (I.wx != null) I.wx = I.wx * kx + kc;
  if (I.gn != null) I.gn = Math.min(I.gn, a.P.n * ky);
  if (p.mo < 60) a.thr = Math.min(a.thr, 0.55 + p.mo * 0.0065);
  // yere çakılmaya karşı uyarı ve yardım
  const da = a.gear > 0.5 && a.agl < 200 ? 0 : this.dalis(a, a.spd, a.P.n * 0.85);
  if (da > 0.62) {
    if (a.v.y < -12) this.uyar('YUKARI ÇEK', 1);
    if ((this.z.y >= 1 || kl) && (da > 0.84 || (this.ck && da > 0.6))) {
      this.ck = 1;
      (this.vC || (this.vC = V3())).set(a.F.x, 0.45, a.F.z).normalize();
      this.yonel(I, this.vC, 1);
    }
  } else this.ck = 0;
  return I;
};
// uçağa kilitlenme: uçak seçili hedefi kendi kovalar, pilot yalnız ateş eder. Yön tuşuna basınca kumanda pilota döner
SV.kilitle = function () {
  if (this.ol || this.bit) return;
  if (this.klt) {
    this.klt = 0;
    this.ist = 0;
    AU.click();
    return;
  }
  if (!this.hdf) {
    AU.deny();
    return;
  }
  this.klt = 1;
  this.ist = this.hdf;
  AU.tone('square', 880, 1450, 0.05, 0.16);
};
SV.kovala = function (I) {
  const a = FM.a,
    g = this.hdf,
    D = this.kD || (this.kD = V3()),
    v = this.kV || (this.kV = V3());
  v.copy(g.p).sub(a.p);
  const d = Math.max(1, v.length()),
    kap = (v.dot(a.v) - v.dot(g.v)) / d; // yaklaşma hızı
  // çarpışmamak için kısa süre yukarı ayrıl
  if (d < (this.jt ? 230 : 120) + Math.max(0, kap) * 0.9 && kap > 25 && v.dot(a.F) > 0) this.kcT = this.t + 0.9;
  if (this.t < this.kcT) {
    D.copy(a.F).addScaledVector(a.U, 0.45).normalize();
    this.yonel(I, D, 1);
    return;
  }
  if (this.nk) D.copy(this.nk.D);
  else D.copy(v).divideScalar(d);
  if (a.agl < 180 && D.y < 0.05) {
    D.y = 0.05;
    D.normalize();
  }
  const an = this.yonel(I, D, 1, this.nk ? g : null);
  // dar dönmek için hızı köşe hızına indir
  if (an > 0.35 && a.V > a.P.vs * (this.jt ? 3.4 : 2.6)) I.brake = 1;
  // hedefi geçip gitmemek için yakında yavaşla
  if (d < (this.jt ? 1300 : 600) && kap > (d - (this.jt ? 260 : 130)) * 0.12 + 8 && a.V > a.P.vs * 2) I.brake = 1;
};
// en uygun hedef, önleme noktası, kilit
SV.hedefle = function (dt) {
  const a = FM.a,
    b = this.ben,
    v = this.v1;
  let e = 1e9,
    s = null;
  if (this.ist && (this.ist.olu || this.ist.p.distanceTo(a.p) > 9000)) this.ist = 0;
  for (const o of this.B) {
    if (o.olu || !o.tm) continue;
    v.copy(o.p).sub(a.p);
    const d = v.length(),
      an = Math.acos(clamp(v.dot(a.F) / d, -1, 1)),
      q = an * 2600 + d * 0.5 - (o === this.hdf ? 350 : 0) - (o === this.ist ? (this.klt ? 1e5 : 5000) : 0);
    if (q < e) {
      e = q;
      s = o;
    }
  }
  if (this.klt && s) this.ist = s; // kilitli hedef düşünce kilit sıradakine geçer
  this.hdf = s;
  this.nk = null;
  this.nis = null;
  if (s) {
    v.copy(s.p).sub(a.p);
    const d = (this.hd = v.length());
    if (d < b.G.r * 1.55) {
      const r = this.v2.copy(s.v).sub(a.v),
        G = b.G.v;
      let t = d / G;
      for (let i = 0; i < 3; i++) t = this.v3.copy(v).addScaledVector(r, t).length() / G;
      const D = this.nD || (this.nD = V3());
      D.copy(v).addScaledVector(r, t);
      D.y += 4.9 * t * t;
      this.nY = this.nY || V3();
      this.nY.copy(D).add(a.p);
      D.normalize();
      const an = Math.acos(clamp(D.dot(a.F), -1, 1));
      this.nk = { D, an, d, ic: d < b.G.r };
      // mermiler, nişan yeterince yakınsa işarete doğru toplanır
      const y = (document.body.classList.contains('touch') ? 0.05 : 0.055) * Math.max(0.8, this.z.y);
      if (an < y) (this.nis = this.nN || (this.nN = V3())).copy(a.F).lerp(D, 0.8).normalize();
    }
    // füze kilidi
    const f = b.G.f;
    if (f && b.fz > 0 && !this.fzB) {
      const an = Math.acos(clamp(v.dot(a.F) / d, -1, 1));
      if (an < 0.34 && d < f[2] && d > 250) {
        if (!this.kil || this.kil.o !== s) this.kil = { o: s, t: 0 };
        this.kil.t += dt * 1.6;
        const k = this.kil.t > 0.9;
        this.kb = (this.kb || 0) - dt;
        if (this.kb <= 0) {
          this.kb = k ? 0.12 : 0.34;
          AU.tone('square', k ? 1450 : 880, 0, 0.035, k ? 0.1 : 0.06);
        }
      } else this.kil = null;
    } else this.kil = null;
  } else this.kil = null;
};
SV.fuzem = function () {
  const b = this.ben;
  if (this.ol || this.bit) return;
  if (!b.G.f) {
    AU.deny();
    UI.toast('Bu uçakta füze yok, topunu kullan.');
    return;
  }
  if (b.fz <= 0) {
    AU.deny();
    UI.toast('Füzeler doluyor.');
    return;
  }
  if (!this.kil || this.kil.t < 0.9) {
    AU.deny();
    UI.toast('Önce kilitle: hedefi önünde tut.');
    return;
  }
  b.fz--;
  this.fzB = 0.5;
  this.fuzeAt(b, this.kil.o);
};
SV.isim = function () {
  const b = this.ben;
  if (this.ol || this.bit || (this.isB || 0) > this.t) return;
  if (!b.G.t) return;
  if (b.ft <= 0) {
    AU.deny();
    return;
  }
  this.isB = this.t + 0.9;
  this.isiAt(b);
};
SV.sonraki = function () {
  const a = FM.a,
    L = this.B.filter((o) => o.tm && !o.olu).sort((x, y) => x.p.distanceTo(a.p) - y.p.distanceTo(a.p));
  if (!L.length) return;
  this.ist = L[(L.indexOf(this.ist || this.hdf) + 1) % L.length];
  AU.click();
};

// ---------- her adım
SV.adim = function (dt) {
  const a = FM.a,
    b = this.ben;
  FM.tdA = null;
  // pilot G'ye dayanıklı: ekran yalnız kenarlardan hafif kararır
  FM.bl = Math.max(FM.bl, 0.8);
  FM.gl = 0;
  this.t += dt;
  if (this.kor > 0) this.kor -= dt;
  if (this.fzB > 0) this.fzB -= dt;
  else this.fzB = 0;
  // yapay zekâ: uzaktakiler iki karede bir
  this.kr = (this.kr || 0) + 1;
  for (let i = 0; i < this.B.length; i++) {
    const o = this.B[i];
    if (o.olu) {
      if (this.cfg.m === 'dalga' && o.tm) continue;
      if (this.t - o.olu > (this.cfg.m === 'duello' ? 5 : 7) && !this.bit) this.yer(o, o.tm, 1);
      continue;
    }
    o.uzk = SN.dist(o.p);
    if (o.uzk > 3000 && (i + this.kr) % 2) {
      o.bek = (o.bek || 0) + dt;
      o.p.addScaledVector(o.v, dt);
    } else {
      const h = Math.min(0.09, dt + (o.bek || 0));
      if (o.bek) o.p.addScaledVector(o.v, -o.bek);
      o.bek = 0;
      this.akil(o, h);
    }
    if (o.p.y < Math.max(0, FW.h(o.p.x, o.p.z)) + 2) this.dusur(o, this.t - o.sonT < 8 ? o.son : null, 'yer');
    // çarpışma
    if (!this.ol && o.p.distanceToSquared(a.p) < 90 && this.kor <= 0) {
      this.dusur(o, b, 'yer');
      this.hasar(b, b.H * 0.6 / Math.max(0.2, this.z.h * this.e.h), o, 'kl', 1);
    }
  }
  // oyuncu
  if (this.ol) {
    this.ol -= dt;
    if (this.ol <= 0 && !this.bit) {
      this.ol = 0;
      if (this.can > 0) this.dog();
      else this.bitir(this.cfg.m === 'dalga' ? 0 : -1);
    }
  } else if (!this.bit) {
    this.hedefle(dt);
    const at = this.ats || IN.k.Space;
    if (at && this.cep > 0 && !this.dol) this.atis(b, dt);
    else b.ta = 0;
    if (this.cep <= 0 && !this.dol) {
      this.dol = this.jt ? 9 : 7;
      if (this.e.a > 1) this.dol *= 0.6;
      FHUD.say('Cephane bitti, dolduruluyor');
    }
    if (this.dol) {
      this.dol -= dt;
      if (this.dol <= 0) {
        this.dol = 0;
        this.cep = this.cepM;
        AU.metal(0.3);
      }
    }
    // füze ve ısı tuzağı zamanla dolar
    if (b.G.f && b.fz <= 0) {
      this.fzD = (this.fzD || 25) - dt;
      if (this.fzD <= 0) {
        this.fzD = 25;
        b.fz = b.G.f[1] + this.e.f;
      }
    }
    if (b.G.t && b.ft <= 0) {
      this.ftD = (this.ftD || 20) - dt;
      if (this.ftD <= 0) {
        this.ftD = 20;
        b.ft = b.G.t + this.e.t;
      }
    }
    if (this.yan) {
      this.yan -= dt * (this.e.s ? 3 : 1);
      b.hp -= dt * b.H * 0.022;
      SN.burn(a.p.x + a.F.x * a.S.len * 0.2, a.p.y, a.p.z + a.F.z * a.S.len * 0.2, 0.5, dt, a.v);
      if (this.yan <= 0) {
        this.yan = 0;
        FHUD.say('Yangın söndü');
      }
      if (b.hp <= 0) this.oldum(b.son);
    }
    // dövüş dışında pilot ufak hasarı toparlar
    const sakin = this.t - (this.vurT || 0) > (this.e.f ? 5 : 10);
    if (sakin && b.hp < b.H * 0.6) {
      b.hp += dt * b.H * 0.02;
      for (const k in this.par) this.par[k] = Math.min(70, this.par[k] + dt * 3) > this.par[k] ? Math.min(70, this.par[k] + dt * 3) : this.par[k];
    }
    // piste inip durursa tamamen onarılır
    if (a.gnd && a.spd < 5 && FM.onRwy(a.p)) {
      this.on1 = (this.on1 || 0) + dt;
      if (this.on1 > 4) {
        this.on1 = 0;
        b.hp = b.H;
        this.par = { mo: 100, kl: 100, kr: 100, ku: 100 };
        this.cep = this.cepM;
        FHUD.hint('UÇAK ONARILDI', 'Cephane dolu. Yeniden kalkabilirsin', 4);
      }
    } else this.on1 = 0;
    if (this.par.mo < 70 || b.hp < b.H * 0.45) {
      this.dmT = (this.dmT || 0) + dt * 18 * PX.k;
      while (this.dmT > 1) {
        this.dmT--;
        const k = b.hp < b.H * 0.25 ? 0.08 : 0.4;
        PX.e(a.p.x - a.F.x * a.S.len * 0.3, a.p.y, a.p.z - a.F.z * a.S.len * 0.3, a.v.x * 0.3, a.v.y * 0.3, a.v.z * 0.3, 0.5, rnd(1.4, 2.4), rnd(1.2, 2.2), k, k, k, 0.55, 0, 1.2, 0.6);
      }
    }
    if (Math.hypot(a.p.x - this.C.x, a.p.z - this.C.z) > this.R * 1.15) this.uyar('SAVAŞ ALANINA DÖN', 0);
  }
  this.mermi(dt);
  this.fuzeAdim(dt);
  this.enkazAdim(dt);
  this.kural(dt);
};
SV.kural = function (dt) {
  if (this.bit) {
    this.bT -= dt;
    if (this.bT <= 0 && this.bit === 1) {
      this.bit = 2;
      this.sonuc();
    }
    return;
  }
  const c = this.cfg;
  if (c.m === 'dalga') {
    if (!this.B.some((o) => o.tm && !o.olu)) {
      this.dgB = (this.dgB || 3.5) - dt;
      if (this.dgB <= 0) {
        this.dgB = 0;
        this.puan(80 + this.dg * 15);
        this.sk[0] = this.sk[0];
        if (c.son && this.dg >= c.son) return this.bitir(1);
        this.dg++;
        const n = Math.min(GX.q === 'low' ? 6 : 9, 1 + this.dg);
        for (const o of this.B) if (o.tm) SN.g.remove(o.m);
        this.B = this.B.filter((o) => !o.tm);
        this.no[1] = 0;
        c.zk = Math.min(0.35, (this.dg - 1) * 0.035);
        for (let i = 0; i < n; i++) this.ekle1(1);
        this.ben.hp = Math.min(this.ben.H, this.ben.hp + this.ben.H * 0.35);
        FHUD.l.h = '';
        FHUD.hint('DALGA ' + this.dg, n + ' rakip geliyor', 4);
        AU.tone('sawtooth', 220, 440, 0.08, 0.7);
      }
    }
    return;
  }
  this.sr -= dt;
  if (this.sk[0] >= this.hf) this.bitir(1);
  else if (this.sk[1] >= this.hf) this.bitir(-1);
  else if (this.sr <= 0) this.bitir(Math.sign(this.sk[0] - this.sk[1]));
};
SV.bitir = function (k) {
  if (this.bit) return;
  this.bit = 1;
  this.bT = this.ol ? 1.5 : 3.4;
  this.kz = k;
  this.ats = 0;
  this.kil = null;
  if (k > 0) AU.fanfare();
  else AU.fail();
  const d = this.cfg.m === 'dalga';
  FHUD.l.h = '';
  FHUD.hint(d && k <= 0 ? this.dg + '. DALGAYA KADAR DAYANDIN' : k > 0 ? 'ZAFER' : k < 0 ? 'YENİLGİ' : 'BERABERE', '', 6);
};
SV.temiz = function () {
  this.on = false;
  this.ol = 0;
  this.M.length = 0;
  for (const b of this.B) SN.g && SN.g.remove(b.m);
  for (const m of this.F) SN.g && SN.g.remove(m.m);
  for (const e of this.E) SN.g && SN.g.remove(e.m);
  for (const q of this.prs || []) SN.g && SN.g.remove(q.c);
  this.prs = [];
  this.B = [];
  this.F = [];
  this.E = [];
  if (this.iz) {
    this.iz.parent && this.iz.parent.remove(this.iz);
    this.iz.geometry.dispose();
    this.iz.material.dispose();
    this.iz = null;
  }
  this.hdf = this.nk = this.nis = this.kil = this.ben = null;
  this.fzD = this.ftD = this.dgB = 0;
  this.vurT = 0;
  this.bilgi = null;
  $('#fhud').classList.remove('svs');
  document.body.classList.remove('nisan');
};
HK.on('show', () => {
  if (SV.on || SV.B.length) SV.temiz();
});
HK.on('dunya', () => {
  SV.gM = null;
  SV.es = null;
  SV.G = {};
});
HK.on('start', (m) => (m === 'savas' && SV.cfg ? SV.kur() : undefined));
HK.on('step', (dt) => {
  if (SV.on) SV.adim(dt);
});
// savaşta çalışmayan düğmeler
HK.on('act', (k) => {
  if (!SV.on) return;
  if (SV.gpS) return true; // oyun kolunun savaş düğmeleri kumandada okunur
  if (k === 'mouse') {
    const s = SV.S();
    s.fare = s.fare === 0 ? 1 : 0;
    Store.changed();
    SV.hudKur();
    UI.toast(s.fare ? 'Fareyle nişan açık' : 'Fareyle nişan kapalı: W A S D ile uç');
    return true;
  }
  if (/^(ap|tw|hrt|jato|firlat|park|smoke|rev|auto|flap|flapu)$/.test(k)) return true;
  if (/^v[3-9]$/.test(k)) return true;
  if (k === 'cam') {
    FM.view = FM.view === 1 ? 0 : 1;
    FM.lk.x = FM.lk.y = 0;
    return true;
  }
});
HK.on('cam', (dt, C, L, U, inn) => {
  if (!SV.on) return;
  if (SV.ol && SV.oE) {
    // düşen uçağı izle
    C.position.lerp(SV.v1.copy(SV.oE.m.position).add(SV.v2.set(-26, 14, 20)), damp(1.4, dt));
    C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 4);
    L.copy(SV.oE.m.position);
    U.set(0, 1, 0);
    return { fov: 58, near: 0.5 };
  }
  SV.zm = lerp(SV.zm || 1, SV.zmB || IN.k.ShiftLeft || IN.k.ShiftRight ? 0.4 : 1, damp(11, dt));
  if (inn) {
    FM.zT = SV.zm;
    return;
  }
  if (FM.view !== 1) return;
  // savaş kamerası: uçağın arkasında ve biraz üstünde, ufuk hep düz durur; uçak ekranın altında kalır, önü açık
  const a = FM.a,
    k = SV.kam || (SV.kam = { d: V3(1, 0, 0), u: V3(0, 1, 0), r: V3() }),
    l = a.S.len,
    v = SV.v1;
  if (!k.on || SV.t - (SV.ben.dog || 0) < 0.05) {
    k.on = 1;
    k.d.copy(a.F);
    k.u.set(0, 1, 0);
  }
  k.d.lerp(v.copy(a.F).multiplyScalar(0.8).addScaledVector(a.v, 0.2 / Math.max(20, a.spd)), damp(7, dt)).normalize();
  const w = 1 - sstep(0.72, 0.97, Math.abs(k.d.y));
  v.set(0, w, 0).addScaledVector(a.U, 1 - w * 0.86);
  k.u.lerp(v.normalize(), damp(4.5, dt));
  k.u.addScaledVector(k.d, -k.u.dot(k.d)).normalize();
  k.r.crossVectors(k.d, k.u);
  // etrafa bakış
  const x = FM.lk.x,
    y = clamp(FM.lk.y, -1, 1),
    D = SV.v2.copy(k.d).multiplyScalar(Math.cos(x) * Math.cos(y)).addScaledVector(k.r, Math.sin(x) * Math.cos(y)).addScaledVector(k.u, Math.sin(y)),
    z = clamp(FM.zd || 1, 0.6, 2);
  C.position.copy(a.p).addScaledVector(D, -(l * 1.42 + 4.5) * z).addScaledVector(k.u, (l * 0.3 + 1.6) * z);
  C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 1.5);
  L.copy(C.position).addScaledVector(D, 100);
  U.copy(k.u);
  return { fov: lerp(24, 64 + 6 * a.ab, clamp((SV.zm - 0.4) / 0.6, 0, 1)), near: 0.5 };
});
HK.on('frame', (dt) => {
  if (!SV.on) return;
  const T = GX.T,
    a = FM.a;
  if (SV.ol) FM.ob.g.visible = false;
  // rakiplerin çizimi: yakında ayrıntılı, uzakta sade; işaretler yalnız yakında
  const yk = (GX.q === 'low' ? 160 : GX.q === 'medium' ? 420 : 800) / (SV.zm || 1);
  for (const o of SV.B) {
    if (o.olu) continue;
    o.uzk = SN.dist(o.p);
    const m = o.m,
      l = o.uzk < yk ? 0 : 1,
      U = m.userData;
    m.position.copy(o.p);
    m.quaternion.copy(o.q);
    if (U.l !== l) {
      U.l = l;
      m.geometry = SV.govde(o.id, o.u, l);
    }
    U.ig.visible = o.uzk < yk * 1.8;
    if (U.al) U.al.visible = o.uzk < 2600;
    if (o.sm && o.uzk < 4000) {
      o.dm = (o.dm || 0) + dt * 14 * PX.k;
      while (o.dm > 1) {
        o.dm--;
        PX.e(o.p.x - o.F.x * o.L * 0.35, o.p.y, o.p.z - o.F.z * o.L * 0.35, o.v.x * 0.3, o.v.y * 0.3, o.v.z * 0.3, 0.6, rnd(1.8, 3), rnd(1.6, 3), 0.16, 0.16, 0.165, 0.6, 0, 1.2, 0.5);
      }
    }
  }
  if (SV.iz) {
    const u = SV.iz.material.uniforms;
    u.t.value = GX.time;
    u.px.value = (2 * Math.tan((GX.cam.fov * RAD) / 2)) / (GX.VH || 720);
    if (SV.iD) {
      for (const q of SV.iA) q.needsUpdate = true;
      SV.iD = 0;
    }
  }
  // fare işareti: uçak imlecin gösterdiği yere döner, imleç ortadaysa düz uçar
  if (SV.fareAcik() && !SV.ol && Math.abs(FM.lk.x) + Math.abs(FM.lk.y) < 0.05) {
    const v = SV.fD || (SV.fD = V3()),
      C = GX.cam;
    C.updateMatrixWorld();
    v.set(SV.fx || 0, SV.fy || 0, 0.5).unproject(C).sub(C.position).normalize();
    // imleç neredeyse uçağın önündeyse hiç kıpırdamaz: masadaki küçük titremeler uçağı oynatmaz
    SV.fs = [SV.fx || 0, SV.fy || 0];
  }
  SV.ciz(dt);
  void T;
});
