// =====================================================================
//  MOTORLAR: gerçek ölçülerden üretilen 3B motorlar. Tezgâhta yarısı kesik (içi görünür), uçakta kaportalı.
//  Yerel eksen: x ileri (hava önden girer), y yukarı, z sağ. Metre.
// =====================================================================
const MO = { m: null };
// ---------- geometri takımı: hepsi dizinli, konum + normal
const mk = {
  geo(P, N, I) {
    const T = GX.T,
      G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    G.setAttribute('normal', new T.BufferAttribute(new Float32Array(N), 3)); // üçgen yönü normale uysun
    for (let i = 0; i < I.length; i += 3) {
      const [a, b, c] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3],
        ux = P[b] - P[a],
        uy = P[b + 1] - P[a + 1],
        uz = P[b + 2] - P[a + 2],
        vx = P[c] - P[a],
        vy = P[c + 1] - P[a + 1],
        vz = P[c + 2] - P[a + 2];
      if (
        (uy * vz - uz * vy) * (N[a] + N[b] + N[c]) +
          (uz * vx - ux * vz) * (N[a + 1] + N[b + 1] + N[c + 1]) +
          (ux * vy - uy * vx) * (N[a + 2] + N[b + 2] + N[c + 2]) <
        0
      ) {
        const t = I[i + 1];
        I[i + 1] = I[i + 2];
        I[i + 2] = t;
      }
    }
    G.setIndex(new T.BufferAttribute(new Uint32Array(I), 1));
    return G;
  },
  // x ekseni çevresinde dönel yüzey. Önden arkaya yazılan kesit dışa bakar.
  az: 1, // çok motor varken her biri daha az köşeyle örülür
  lathe(L, n = 28, a0 = 0, a1 = TAU) {
    if (mk.az < 1) n = Math.max(8, Math.round(n * mk.az));
    const P = [],
      N = [],
      I = [],
      S = [];
    for (let i = 0; i < L.length - 1; i++) {
      const dx = L[i + 1][0] - L[i][0],
        dr = L[i + 1][1] - L[i][1],
        h = Math.hypot(dx, dr) || 1;
      S.push([dr / h, -dx / h]);
    }
    const av = (a, b) => {
      if (!b || a[0] * b[0] + a[1] * b[1] < 0.72) return a;
      const x = a[0] + b[0],
        y = a[1] + b[1],
        h = Math.hypot(x, y);
      return [x / h, y / h];
    };
    for (let i = 0; i < S.length; i++) {
      const o = P.length / 3,
        na = av(S[i], S[i - 1]),
        nb = av(S[i], S[i + 1]);
      for (let k = 0; k <= n; k++) {
        const a = a0 + ((a1 - a0) * k) / n,
          c = Math.cos(a),
          s = Math.sin(a);
        P.push(L[i][0], L[i][1] * c, L[i][1] * s, L[i + 1][0], L[i + 1][1] * c, L[i + 1][1] * s);
        N.push(na[0], na[1] * c, na[1] * s, nb[0], nb[1] * c, nb[1] * s);
        if (k < n) {
          const q = o + k * 2;
          I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
        }
      }
    }
    return mk.geo(P, N, I);
  },
  // kapalı kesitin kesik yüzü (yarım kabukların kırmızı kenarı): dış ve iç eğri arası şerit
  cap(O, J, a) {
    const P = [],
      N = [],
      I = [],
      c = Math.cos(a),
      s = Math.sin(a),
      n = O.length;
    for (let i = 0; i < n; i++) {
      P.push(O[i][0], O[i][1] * c, O[i][1] * s, J[i][0], J[i][1] * c, J[i][1] * s);
      for (let k = 0; k < 2; k++) N.push(0, s * -1, c);
      if (i < n - 1) {
        const q = i * 2;
        I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2);
      }
    }
    return mk.geo(P, N, I);
  },
  // pala sırası
  row(x, r0, r1, n, ch, t0, t1, o = {}) {
    const P = [],
      N = [],
      I = [],
      S = o.s || 3,
      a0 = o.a0 || 0,
      a1 = o.a1 == null ? TAU : o.a1;
    for (let k = 0; k < n; k++) {
      const A = a0 + ((a1 - a0) * (k + 0.5)) / n,
        b = P.length / 3;
      for (let j = 0; j <= S; j++) {
        const t = j / S,
          r = lerp(r0, r1, t),
          tw = lerp(t0, t1, t),
          c = ch * (1 + (o.fl || 0) * t),
          sw = (o.sw || 0) * t * t,
          ca = Math.cos(A),
          sa = Math.sin(A);
        for (const u of [-0.5, 0, 0.5]) {
          const bow = (0.25 - u * u) * c * 0.3,
            ax = u * c * Math.cos(tw) + bow * Math.sin(tw) - sw,
            tg = u * c * Math.sin(tw) - bow * Math.cos(tw);
          P.push(x + ax, r * ca - tg * sa, r * sa + tg * ca);
          const nx = -Math.sin(tw),
            nt = Math.cos(tw);
          N.push(nx, -nt * sa, nt * ca);
        }
      }
      for (let j = 0; j < S; j++)
        for (let u = 0; u < 2; u++) {
          const q = b + j * 3 + u;
          I.push(q, q + 1, q + 3, q + 1, q + 4, q + 3);
        }
    }
    return mk.geo(P, N, I);
  },
  tube(L, r, n = 8) {
    const T = GX.T,
      G = new T.TubeGeometry(
        new T.CatmullRomCurve3(
          L.map((p) => new T.Vector3(...p)),
          false,
          'centripetal',
        ),
        Math.max(4, L.length * 5),
        r,
        n,
        false,
      );
    G.deleteAttribute('uv');
    return G;
  },
  box(x, y, z, a, b, c) {
    const G = new GX.T.BoxGeometry(a, b, c).translate(x, y, z);
    G.deleteAttribute('uv');
    return G;
  },
  // x ekseni dir'e, yerel y open'a çevrilir
  at(G, p, dir, open) {
    const T = GX.T,
      X = new T.Vector3(...dir).normalize(),
      Y = new T.Vector3(...(open || [0, 1, 0]));
    Y.addScaledVector(X, -Y.dot(X));
    if (Y.lengthSq() < 1e-4) Y.set(1, 0, 0).addScaledVector(X, -X.x);
    Y.normalize();
    return G.applyMatrix4(new T.Matrix4().makeBasis(X, Y, X.clone().cross(Y)).setPosition(...p));
  },
  merge(L) {
    const T = GX.T;
    let n = 0,
      m = 0;
    for (const g of L) {
      n += g.attributes.position.count;
      m += g.index.count;
    }
    const P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      I = new Uint32Array(m);
    let o = 0,
      k = 0;
    for (const g of L) {
      P.set(g.attributes.position.array, o * 3);
      N.set(g.attributes.normal.array, o * 3);
      const J = g.index.array;
      for (let i = 0; i < J.length; i++) I[k++] = J[i] + o;
      o += g.attributes.position.count;
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(P, 3));
    G.setAttribute('normal', new T.BufferAttribute(N, 3));
    G.setIndex(new T.BufferAttribute(I, 1));
    return G;
  },
};
MO.mats = function () {
  if (this.m && this.mT === GX.T) return this.m;
  const T = GX.T,
    M = (c, m, r, o) => new T.MeshStandardMaterial(Object.assign({ color: c, metalness: m, roughness: r, side: T.DoubleSide }, o));
  this.mT = T;
  return (this.m = Object.assign(
    {
      steel: M('#c9ced2', 0.9, 0.28),
      dark: M('#4a4f55', 0.8, 0.42),
      alu: M('#a9adb1', 0.75, 0.46),
      cast: M('#80858a', 0.45, 0.62),
      ti: M('#a08f7c', 0.85, 0.34),
      hot: M('#8d6a52', 0.8, 0.42),
      black: M('#1b1d20', 0.2, 0.55),
      cut: M('#c3271c', 0.1, 0.5),
      blue: M('#2f62a8', 0.25, 0.45),
      gold: M('#c49a4a', 0.85, 0.36),
      cu: M('#b8683a', 0.85, 0.35),
      lip: M('#dfe3e6', 0.95, 0.16),
      tip: M('#e8b92a', 0, 0.5),
      blade: M('#1f2124', 0.15, 0.42),
      bmet: M('#b4b9bd', 0.9, 0.3),
      mag: M('#6d747c', 0.6, 0.35),
    },
    this.glw(),
  ));
};
// yanma odası gömleği: delik sıraları, içeriden vuran alev, titreşen sıcaklık
MO.glw = function () {
  const m = new GX.T.MeshStandardMaterial({
      color: '#7a5f4e',
      metalness: 0.55,
      roughness: 0.5,
      side: GX.T.DoubleSide,
      emissive: '#ffffff',
      emissiveIntensity: 0,
    }),
    U = (this.gU = { t: { value: 0 }, c: { value: new GX.T.Vector3(0, 1, 1) } });
  m.onBeforeCompile = (q) => {
    q.uniforms.gT = U.t;
    q.uniforms.gC = U.c;
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 gP;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n gP=position;');
    q.fragmentShader = q.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 gP; uniform float gT; uniform vec3 gC;')
      .replace(
        '#include <emissivemap_fragment>',
        `float gu=(gC.x-gP.x)/gC.y, ga=atan(gP.z,gP.y); vec2 gq=vec2(gu*4.0,ga*6.4+0.5*mod(floor(gu*4.0),2.0)); vec2 gf=fract(gq)-0.5; float gh=1.0-smoothstep(0.16,0.26,length(gf)); float gn=0.6+0.4*sin(ga*17.0+gT*23.0+gu*9.0)*sin(ga*7.0-gT*17.0+gu*5.0); float ge=smoothstep(0.0,0.35,gu)*(1.0-0.45*gu); totalEmissiveRadiance*=mix(vec3(0.85,0.16,0.03)*ge*gn*0.55,vec3(1.0,0.78,0.42)*(0.5+ge*gn),gh); if(gh>0.5) diffuseColor.rgb*=0.25;`,
      );
  };
  return { glow: m };
};
// parça toplayıcı: malzeme başına tek çizim
MO.kit = function () {
  const B = new Map();
  return {
    put(m, ...g) {
      if (!B.has(m)) B.set(m, []);
      B.get(m).push(...g);
      return this;
    },
    group(tint) {
      const T = GX.T,
        M = MO.mats(),
        g = new T.Group();
      for (const [m, L] of B) {
        const q = new T.Mesh(mk.merge(L), typeof m === 'string' ? M[m] : m);
        q.castShadow = q.receiveShadow = GX.q !== 'low';
        q.name = 'mo';
        g.add(q);
      }
      return g;
    },
  };
};
const HF = [Math.PI, TAU]; // kesik kabuk: sağ yarı açık
// yarım kabuk: O dış kesit (önden arkaya), J aynı sayıda noktayla iç kesit
MO.shell = function (K, mat, O, J, inn) {
  K.put(mat, mk.lathe(O, 30, ...HF));
  K.put(inn || 'alu', mk.lathe(J.slice().reverse(), 30, ...HF));
  K.put('cut', mk.cap(O, J, HF[0]), mk.cap(O, J, HF[1]));
};
MO.hub = function (K, E, x, rr, cut) {
  // pervane göbeği ve palalar; cut: tezgâhta palalar kısa kesilir
  const R = E.D / 2,
    h = Math.max(0.07, R * 0.075),
    L = cut ? Math.min(R, rr * 1.5 + 0.12) : R,
    mod = E.nb > 4;
  K.put(
    'steel',
    mk.lathe(
      [
        [x + h * 1.4, 0],
        [x + h * 1.3, h * 0.5],
        [x + h * 0.7, h],
        [x - h * 0.9, h],
        [x - h, 0],
      ],
      20,
    ),
  );
  for (let k = 0; k < E.nb; k++) {
    const a = (k / E.nb) * TAU,
      g = MO.blade(R, h * 0.85, L, mod, E.nb);
    K.put(E.k === 'r' || E.nb === 2 ? 'bmet' : 'blade', g.b.rotateX(a).translate(x, 0, 0));
    if (g.t) K.put(cut && L < R ? 'cut' : 'tip', g.t.rotateX(a).translate(x, 0, 0));
  }
};
MO.blade = function (R, r0, r1, mod, nb) {
  const P = [],
    N = [],
    I = [],
    S = 10,
    pr = [
      [-0.5, 0],
      [-0.3, 0.8],
      [0, 1],
      [0.5, 0],
      [0, -0.35],
      [-0.3, -0.3],
    ],
    f = (t) => {
      const c =
          R *
          (nb > 5 ? 0.15 : nb > 2 ? 0.135 : 0.11) *
          (0.42 + 0.58 * Math.sin(clamp(t * 1.12 + 0.08, 0, 1) * Math.PI) ** 0.6) *
          (t > 0.96 ? 0.75 : 1),
        tw = (62 - 44 * t) * RAD,
        th = R * 0.02 * (1.5 - t),
        sw = mod ? R * 0.16 * (t * t * t - 0.35 * t) : 0;
      return [c, tw, th, sw];
    };
  for (let j = 0; j <= S; j++) {
    const r = lerp(r0, r1, j / S),
      t = r / R,
      [c, tw, th, sw] = f(t);
    for (const [u, v] of pr) {
      P.push(u * c * Math.sin(tw) + v * th * Math.cos(tw), r, -(u * c + sw) * Math.cos(tw) + v * th * Math.sin(tw));
      N.push(v * Math.cos(tw) + 0.001, 0, v * Math.sin(tw) - u * 0.6);
    }
  }
  for (let j = 0; j < S; j++)
    for (let k = 0; k < 6; k++) {
      const a = j * 6 + k,
        b = j * 6 + ((k + 1) % 6);
      I.push(a, b, a + 6, b, b + 6, a + 6);
    }
  const b = mk.geo(P, N, I);
  let t = null;
  {
    const o = S * 6,
      Q = [],
      M = [],
      J = [];
    for (let k = 0; k < 6; k++) {
      Q.push(P[(o + k) * 3], P[(o + k) * 3 + 1] + 0.002, P[(o + k) * 3 + 2]);
      M.push(0, 1, 0);
    }
    for (let k = 1; k < 5; k++) J.push(0, k, k + 1);
    t = mk.geo(Q, M, J);
  }
  return { b, t };
};

// ---------- tezgâhtaki kesit motor. Dönen gruplar ve pistonlar MO.spin ile oynar.
MO.cut = function (E) {
  const T = GX.T,
    o = { E, g: new T.Group(), rot: [], R: E.d / 2, L: E.l, pis: null, th: 0, rv: 0, tg: 0 };
  if (E.k === 'j' || E.k === 't') this.turbine(E, o);
  else if (E.k === 'e') this.electric(E, o);
  else this.piston(E, o);
  // sehpa
  const K = this.kit(),
    R0 = o.R,
    y = -R0 * 1.35 - 0.25,
    h = o.L * (E.ab ? 0.3 : 0.27),
    t = 0.025 + R0 * 0.045,
    yt = -R0 * 1.16,
    zz = R0 * 0.92,
    fan = E.bpr > 1;
  o.by = y;
  for (const s of [1, -1]) {
    const x = s * h;
    for (const q of [1, -1]) {
      K.put(
        'blue',
        mk.tube(
          [
            [x, y + t, q * zz],
            [x, yt, q * zz * 0.86],
          ],
          t,
          8,
        ),
      );
      K.put(
        'black',
        mk
          .lathe(
            [
              [t * 1.1, 0],
              [t * 1.1, t * 1.7],
              [-t * 1.1, t * 1.7],
              [-t * 1.1, 0],
            ],
            14,
          )
          .rotateY(Math.PI / 2)
          .translate(x, y + t * 1.7, q * zz),
      );
    }
    K.put('blue', mk.box(x, yt, 0, t * 2, t * 2, zz * 1.9), mk.box(x, y + t * 3.4, 0, t * 1.5, t * 1.5, zz * 2));
    for (const z of fan ? [-R0 * 0.3] : [-R0 * 0.35, R0 * 0.35])
      K.put(
        'steel',
        mk.tube(
          [
            [x, yt, z],
            [x, fan ? (s > 0 ? -R0 * 0.62 : -R0 * 0.58) : -R0 * (E.k === 'b' || E.k === 'i' || E.k === 'v' ? 0.5 : 0.93), z],
          ],
          t * 0.55,
          8,
        ),
      );
  }
  for (const q of [1, -1])
    K.put('blue', mk.box(0, yt, q * zz * 0.86, h * 2, t * 1.8, t * 1.8), mk.box(0, y + t * 3.4, q * zz, h * 2, t * 1.4, t * 1.4));
  o.g.add(K.group());
  return o;
};
MO.turbine = function (E, o) {
  const R = E.d / 2,
    l = E.l,
    tp = E.k === 't',
    big = E.bpr > 1,
    rev = tp && E.cen === 1,
    X0 = l / 2,
    gb = tp ? l * (rev ? 0.24 : 0.26) : 0,
    Lt = (l - gb) * (E.ab ? 0.6 : 0.9),
    [nf, nl, nh, ht, lt] = E.st;
  const Rc = tp ? R * 0.88 : big ? R * (E.bpr > 6 ? 0.47 : 0.56) : R * 0.9,
    seq = [];
  for (let i = 0; i < nf; i++) seq.push(['f', big ? 2.4 : 1.5, i, nf]);
  if (big) seq.push(['g', 0.7]);
  for (let i = 0; i < nl; i++) seq.push(['l', 0.85, i, nl]);
  if (!big && nl) seq.push(['g', 0.5]);
  for (let i = 0; i < nh; i++) seq.push(['h', 0.8, i, nh]);
  if (E.cen) seq.push(['c', 2.6]);
  seq.push(['b', Math.max(3, (nh + nl) * 0.33)]);
  for (let i = 0; i < ht; i++) seq.push(['H', 1.15, i, ht]);
  for (let i = 0; i < lt; i++) seq.push(['L', 1.05, i, lt]);
  seq.push(['x', 1.6]);
  if (rev) seq.reverse();
  const W = seq.reduce((a, q) => a + q[1], 0),
    k = Lt / W;
  let x = X0 - gb;
  const LP = this.kit(),
    HP = this.kit(),
    ST = this.kit(),
    one = !lt,
    lp = one ? HP : LP,
    tipO = [],
    tipI = [],
    cmpT = nl + nh;
  let ci = 0,
    xb = 0,
    xb2 = 0,
    xe = 0,
    fx = 0,
    hubs = [];
  // halka kesiti: kompresör daralır, türbin açılır
  const rad = (q) => {
    const [a, , i, n] = q;
    if (a === 'f') return big ? [R * 0.3, R * 0.965] : [R * (0.42 + 0.1 * i), R * (0.96 - 0.04 * i)];
    if (a === 'l' || a === 'h') {
      const t = cmpT > 1 ? ci++ / (cmpT - 1) : 0.4;
      return [Rc * (0.46 + 0.2 * t), Rc * (0.93 - 0.17 * t)];
    }
    if (a === 'H') return [Rc * 0.52, Rc * (0.8 + 0.03 * i)];
    if (a === 'L') {
      const t = n > 1 ? i / (n - 1) : 0;
      return [Rc * (0.5 - 0.04 * t), Rc * (0.86 + (big ? 0.24 : 0.06) * t)];
    }
    return null;
  };
  if (rev) ci = 0;
  const R2 = new Map();
  (rev ? seq.slice().reverse() : seq).forEach((q) => R2.set(q, rad(q)));
  for (const q of seq) {
    const w = q[1] * k,
      m = x - w / 2,
      r = R2.get(q),
      a = q[0],
      cw = rev ? -1 : 1;
    if (a === 'f') {
      fx = m;
      lp.put(
        big && E.bpr > 6 ? 'black' : 'ti',
        mk.row(m, r[0], r[1], big ? (E.bpr > 6 ? 22 : 24) : 30, w * (big ? 0.55 : 0.6), 0.55, 1.05, { s: 5, fl: 0.25, sw: big ? w * 0.18 : 0 }),
      );
      if (big) lp.put('lip', mk.row(m + w * 0.02, r[0], r[1], 0.001, 0, 0, 0));
      lp.put(
        'dark',
        mk.lathe(
          [
            [m + w * 0.4, r[0]],
            [m - w * 0.5, r[0] * 1.02],
            [m - w * 0.5, R * 0.1],
          ],
          28,
        ),
      );
      if (!big || q[2] === nf - 1)
        ST.put('alu', mk.row(m - w * 0.62, big ? Rc : r[0] * 1.03, r[1], big ? 20 : 22, w * 0.3, -0.35, -0.2, { a0: HF[0], a1: HF[1] }));
    }
    if (a === 'l' || a === 'h') {
      const S = a === 'l' ? lp : HP;
      S.put('steel', mk.row(m + w * 0.2 * cw, r[0], r[1] * 0.985, 34, w * 0.42, 0.7, 1.0, { s: 2 }));
      S.put(
        'dark',
        mk.lathe(
          [
            [m + w * 0.5, r[0]],
            [m - w * 0.5, r[0]],
          ],
          26,
        ),
        mk.lathe(
          [
            [m + w * 0.32, r[0]],
            [m + w * 0.3, Rc * 0.18],
            [m + w * 0.1, Rc * 0.18],
            [m + w * 0.08, r[0]],
          ],
          22,
        ),
      );
      ST.put('alu', mk.row(m - w * 0.27 * cw, r[0] * 1.02, r[1], 20, w * 0.36, -0.6, -0.5, { s: 1, a0: HF[0], a1: HF[1] }));
    }
    if (a === 'c') {
      const f = x - (rev ? w : 0),
        e = x - (rev ? 0 : w),
        d = e - f;
      HP.put(
        'steel',
        mk.lathe(
          [
            [f + d * 0.05, Rc * 0.3],
            [f + d * 0.35, Rc * 0.38],
            [f + d * 0.6, Rc * 0.58],
            [f + d * 0.72, Rc * 0.82],
            [f + d * 0.8, Rc * 0.82],
            [f + d * 0.82, Rc * 0.2],
          ],
          30,
        ),
      );
      const V = [];
      for (let i = 0; i < 18; i++) {
        const A = (i / 18) * TAU,
          P = [],
          N = [],
          I = [];
        [
          [0.05, 0.3, 0.62],
          [0.35, 0.38, 0.68],
          [0.6, 0.58, 0.76],
          [0.7, 0.8, 0.84],
        ].forEach(([t, a1, b1], j) => {
          const an = A + (j - 1.5) * 0.12,
            c = Math.cos(an),
            s = Math.sin(an);
          P.push(f + d * t, Rc * a1 * c, Rc * a1 * s, f + d * (t - (j > 1 ? 0.18 * (j - 1) : 0)), Rc * b1 * c, Rc * b1 * s);
          N.push(0, -s, c, 0, -s, c);
          if (j) {
            const q0 = j * 2 - 2;
            I.push(q0, q0 + 1, q0 + 2, q0 + 1, q0 + 3, q0 + 2);
          }
        });
        V.push(mk.geo(P, N, I));
      }
      HP.put('steel', ...V);
      ST.put('alu', mk.row(f + d * 0.72, Rc * 0.84, Rc * 0.95, 14, Math.abs(d) * 0.2, 1.2, 1.2, { s: 1, a0: HF[0], a1: HF[1] }));
    }
    if (a === 'b') {
      xb = x;
      xb2 = x - w;
      o.gc = rev ? [x - w, -w] : [x, w];
      const s = [
          [x - w * 0.12, Rc * 0.62],
          [x - w * 0.3, Rc * 0.55],
          [x - w * 0.95, Rc * 0.56],
        ],
        t = [
          [x - w * 0.12, Rc * 0.72],
          [x - w * 0.25, Rc * 0.85],
          [x - w * 0.8, Rc * 0.83],
          [x - w * 0.97, Rc * 0.74],
        ];
      ST.put('glow', mk.lathe(s, 30, ...HF), mk.lathe(t, 30, ...HF));
      for (let i = 0; i < 9; i++) {
        const A = HF[0] + ((i + 0.5) / 9) * Math.PI,
          c = Math.cos(A),
          z = Math.sin(A),
          e = rev ? x - w * 0.95 : x - w * 0.1;
        ST.put(
          'gold',
          mk.tube(
            [
              [e, Rc * 0.67 * c, Rc * 0.67 * z],
              [e + 0.04 * l * cw, Rc * 0.7 * c, Rc * 0.7 * z],
              [e + 0.05 * l * cw, Rc * 1.02 * c, Rc * 1.02 * z],
            ],
            Rc * 0.018,
            6,
          ),
        );
      }
      HP.put(
        'dark',
        mk.lathe(
          [
            [x, Rc * 0.36],
            [x - w, Rc * 0.36],
          ],
          24,
        ),
      );
    }
    if (a === 'H' || a === 'L') {
      const S = a === 'H' ? HP : lp;
      S.put(a === 'H' ? 'hot' : 'ti', mk.row(m - w * 0.2 * cw, r[0], r[1] * 0.985, 44, w * 0.4, -0.5, -0.95, { s: 2 }));
      S.put(
        'dark',
        mk.lathe(
          [
            [m, r[0]],
            [m - w * 0.42 * cw, r[0]],
          ].sort((p, z) => z[0] - p[0]),
          26,
        ),
        mk.lathe(
          [
            [m - w * 0.02, r[0]],
            [m - w * 0.05, Rc * 0.16],
            [m - w * 0.34, Rc * 0.16],
            [m - w * 0.38, r[0]],
          ],
          22,
        ),
      );
      ST.put('hot', mk.row(m + w * 0.25 * cw, r[0] * 1.02, r[1], 24, w * 0.36, 0.6, 0.5, { s: 1, a0: HF[0], a1: HF[1] }));
    }
    if (a === 'x') xe = x;
    const rr = r
      ? r[1]
      : a === 'c'
        ? Rc * 0.97
        : a === 'b'
          ? Rc * 0.9
          : a === 'x'
            ? Rc * (big ? 0.95 : 0.88)
            : tipI.length
              ? tipI[tipI.length - 1][1]
              : Rc;
    if (a !== 'f' && a !== 'g') {
      tipI.push([x - w * 0.02, rr * 1.01], [x - w * 0.98, rr * 1.01]);
      tipO.push([x - w * 0.02, Math.max(rr * 1.05, a === 'b' ? Rc * 1.02 : 0)], [x - w * 0.98, Math.max(rr * 1.05, a === 'b' ? Rc * 1.02 : 0)]);
    }
    x -= w;
  }
  const xr = x,
    sh = R * (big ? 0.075 : 0.1);
  lp.put(
    'steel',
    mk.lathe(
      [
        [X0 - gb + 0.02 * l, 0],
        [X0 - gb, sh],
        [xr + 0.1 * k, sh],
        [xr, 0],
      ],
      16,
    ),
  );
  this.shell(ST, 'cast', tipO, tipI, 'dark');
  // egzoz konisi
  if (!rev)
    ST.put(
      'ti',
      mk.lathe(
        [
          [xr + 1.6 * k, Rc * 0.45],
          [xr + 0.6 * k, Rc * 0.36],
          [xr - 0.05 * l, Rc * 0.06],
          [xr - 0.055 * l, 0],
        ],
        26,
      ),
    );
  if (big) {
    const q = X0 - 0.02 * l,
      e = fx - 3.2 * k;
    this.shell(
      ST,
      'cast',
      [
        [q, R * 1.0],
        [q - 0.02 * l, R * 1.05],
        [e, R * 1.05],
      ],
      [
        [q, R * 0.99],
        [q - 0.02 * l, R * 0.975],
        [e, R * 0.975],
      ],
      'black',
    );
    lp.put(
      'dark',
      mk.lathe(
        [
          [fx + 2.9 * k, 0],
          [fx + 2.6 * k, R * 0.1],
          [fx + 1.7 * k, R * 0.22],
          [fx + 0.9 * k, R * 0.3],
        ],
        28,
      ),
    );
    lp.put(
      'lip',
      mk.tube(
        Array.from({ length: 14 }, (_, i) => {
          const t = i / 13,
            A = t * 4.6,
            r = R * (0.03 + 0.235 * t) + 0.004;
          return [fx + (2.86 - 1.75 * t * t * 0.95) * k, r * Math.cos(A), r * Math.sin(A)];
        }),
        R * 0.009,
        5,
      ),
    );
    this.shell(
      ST,
      'cast',
      [
        [fx - 1.9 * k, Rc * 0.98],
        [fx - 2.6 * k, Rc * 1.04],
        [fx - 4 * k, Rc * 1.06],
      ],
      [
        [fx - 1.9 * k, Rc * 0.96],
        [fx - 2.6 * k, Rc * 0.98],
        [fx - 4 * k, Rc * 1.0],
      ],
    );
  } else if (!tp) {
    if (nf)
      lp.put(
        'dark',
        mk.lathe(
          [
            [X0 + 0.02 * l, 0],
            [X0 - 0.02 * l, R * 0.22],
            [X0 - 0.05 * l, R * 0.4],
          ],
          24,
        ),
      );
    else
      lp.put(
        'dark',
        mk.lathe(
          [
            [X0 + 0.03 * l, 0],
            [X0 - 0.01 * l, R * 0.25],
            [X0 - 0.03 * l, R * 0.42],
          ],
          24,
        ),
      );
    this.shell(
      ST,
      'cast',
      [
        [X0 + 0.02 * l, R],
        [X0 - 0.03 * l, R * 1.02],
        [E.ab || nf ? xr : X0 - 0.1 * l, R * 1.0],
      ],
      [
        [X0 + 0.02 * l, R * 0.985],
        [X0 - 0.03 * l, R * 0.975],
        [E.ab || nf ? xr : X0 - 0.1 * l, R * 0.965],
      ],
    );
  }
  if (E.ab) {
    const e = -l / 2,
      n0 = e + l * 0.13;
    this.shell(
      ST,
      'ti',
      [
        [xr, R * 1.0],
        [xr - 0.04 * l, R * 1.0],
        [n0, R * 0.98],
      ],
      [
        [xr, R * 0.965],
        [xr - 0.04 * l, R * 0.955],
        [n0, R * 0.94],
      ],
      'hot',
    );
    for (const r of [0.35, 0.58, 0.8])
      ST.put(
        'gold',
        mk.lathe(
          [
            [xr - 0.05 * l, R * r],
            [xr - 0.053 * l, R * (r + 0.02)],
            [xr - 0.06 * l, R * r],
            [xr - 0.053 * l, R * (r - 0.02)],
            [xr - 0.05 * l, R * r],
          ],
          40,
        ),
      );
    for (let i = 0; i < 8; i++) {
      const A = (i / 8) * TAU;
      ST.put(
        'dark',
        mk
          .box(0, 0, 0, 0.01 * l, R * 0.62, R * 0.03)
          .translate(0, R * 0.6, 0)
          .rotateX(A)
          .translate(xr - 0.07 * l, 0, 0),
      );
    }
    for (let i = 0; i < 14; i++) {
      const A = HF[0] + ((i + 0.5) / 14) * Math.PI,
        w = (Math.PI / 14) * 0.46;
      ST.put(
        i % 2 ? 'hot' : 'ti',
        mk.lathe(
          [
            [n0, R * 0.99],
            [e, R * 0.72],
            [e, R * 0.7],
            [n0, R * 0.95],
          ],
          3,
          A - w,
          A + w,
        ),
      );
    }
    o.fl = [xr - 0.09 * l, R * 0.75, e - n0];
  }
  // dişli kutusu ve pervane
  if (tp) {
    const g0 = X0 - gb * 0.12,
      g1 = X0 - gb * 0.95,
      Rg = R * (rev ? 0.8 : 0.72);
    this.shell(
      ST,
      'cast',
      [
        [g0, Rg * 0.32],
        [g0 - gb * 0.12, Rg * 0.7],
        [g0 - gb * 0.28, Rg],
        [g1, Rg * 1.02],
        [X0 - gb, Rc],
      ],
      [
        [g0, Rg * 0.27],
        [g0 - gb * 0.12, Rg * 0.64],
        [g0 - gb * 0.28, Rg * 0.94],
        [g1, Rg * 0.96],
        [X0 - gb, Rc * 0.95],
      ],
    );
    const gx = g0 - gb * 0.5,
      gw = gb * 0.2,
      gear = (r, n) => [
        mk.lathe(
          [
            [gw / 2, r * 0.25],
            [gw / 2, r * 0.9],
            [-gw / 2, r * 0.9],
            [-gw / 2, r * 0.25],
          ],
          22,
        ),
        ...[0.3, -0.3].map((u) => mk.row(u * gw * 0.6, r * 0.88, r, n, gw * 0.45, 0, 0, { s: 1 })),
        mk.row(0, r * 0.88, r, n, gw, 0, 0, { s: 1 }),
      ];
    const P = (o.P = this.kit()),
      rs = Rg * 0.22,
      rp = Rg * 0.31;
    for (const q of gear(rs, 16)) lp.put('gold', q.translate(gx, 0, 0));
    lp.put(
      'steel',
      mk.lathe(
        [
          [gx, sh * 0.8],
          [X0 - gb, sh * 0.8],
        ],
        14,
      ),
    );
    o.pl = [];
    const pg = new GX.T.Group();
    for (let i = 0; i < 4; i++) {
      const k2 = this.kit();
      k2.put('steel', ...gear(rp, 22));
      const q = k2.group();
      const A = (i / 4) * TAU;
      q.position.set(gx, Math.cos(A) * (rs + rp), Math.sin(A) * (rs + rp));
      pg.add(q);
      o.pl.push(q);
    }
    P.put(
      'dark',
      mk.lathe(
        [
          [gx + gw * 0.9, 0],
          [gx + gw * 0.8, Rg * 0.62],
          [gx + gw * 0.62, Rg * 0.62],
          [gx + gw * 0.6, 0],
        ],
        26,
      ),
    );
    P.put(
      'steel',
      mk.lathe(
        [
          [X0 + gb * 0.05, 0],
          [X0 + gb * 0.04, R * 0.16],
          [gx, R * 0.16],
        ],
        18,
      ),
    );
    this.hub(P, E, X0 + E.D * 0.045, R, true);
    const pr = P.group();
    pr.add(pg);
    o.g.add(pr);
    o.rot.push([pr, 0.16]);
    if (E.cr) {
      const Q = this.kit();
      this.hub(Q, E, X0 - E.D * 0.035, R, true);
      const q = Q.group();
      o.g.add(q);
      o.rot.push([q, -0.16]);
    }
    o.ps = [pr, rs / rp];
    if (rev)
      for (const s of [1, -1])
        ST.put(
          'hot',
          mk.tube(
            [
              [X0 - gb - 0.05 * l, R * 0.3, s * R * 0.8],
              [X0 - gb - 0.05 * l, R * 0.45, s * R * 1.25],
              [X0 - gb - 0.16 * l, R * 0.5, s * R * 1.55],
            ],
            R * 0.2,
            14,
          ),
        );
    else
      ST.put(
        'ti',
        mk.lathe(
          [
            [xr, Rc * 0.92],
            [xr - 0.06 * l, Rc * 0.86],
          ],
          26,
          ...HF,
        ),
      );
  }
  // yardımcı donanım: alt dişli kutusu, borular
  const yb = -(big ? R * 1.05 : Rc * 1.06);
  ST.put(
    'cast',
    mk.box(X0 - gb - Lt * 0.35, yb - R * 0.09, -R * 0.12, Lt * 0.24, R * 0.17, R * 0.34),
    mk
      .lathe(
        [
          [Lt * 0.06, 0],
          [Lt * 0.06, R * 0.09],
          [-Lt * 0.06, R * 0.09],
          [-Lt * 0.06, 0],
        ],
        14,
      )
      .translate(X0 - gb - Lt * 0.4, yb - R * 0.12, -R * 0.3),
  );
  for (let i = 0; i < 5; i++) {
    const A = HF[0] + 0.35 + i * 0.5,
      r = Rc * 1.09,
      c = Math.cos(A),
      s = Math.sin(A),
      x0 = X0 - gb - Lt * (big ? 0.4 : 0.14);
    ST.put(
      i % 2 ? 'steel' : 'cu',
      mk.tube(
        [
          [x0, r * c, r * s],
          [x0 - Lt * 0.2, r * 1.03 * Math.cos(A + 0.1), r * 1.03 * Math.sin(A + 0.1)],
          [xr + Lt * 0.14, r * Math.cos(A + 0.05), r * Math.sin(A + 0.05)],
        ],
        R * 0.017,
        6,
      ),
    );
  }
  const a = LP.group(),
    b = HP.group();
  o.g.add(a, b, ST.group());
  o.rot.push([a, one ? 1 : 0.62], [b, 1]);
  o.comb = (xb + xb2) / 2;
  void xe;
  void hubs;
};
MO.electric = function (E, o) {
  const R = E.d / 2,
    l = E.l,
    S = this.kit(),
    M = this.kit(),
    r = R * 0.72;
  this.shell(
    S,
    'cast',
    [
      [l / 2, R * 0.5],
      [l * 0.45, R],
      [-l * 0.45, R],
      [-l / 2, R * 0.5],
    ],
    [
      [l / 2, R * 0.46],
      [l * 0.42, R * 0.93],
      [-l * 0.42, R * 0.93],
      [-l / 2, R * 0.46],
    ],
  );
  for (let i = 0; i < 18; i++) {
    const x = l * (0.4 - (0.8 * i) / 17);
    S.put(
      'cast',
      mk.lathe(
        [
          [x + 0.004, R],
          [x + 0.004, R * 1.07],
          [x - 0.004, R * 1.07],
          [x - 0.004, R],
        ],
        24,
        ...HF,
      ),
    );
  }
  for (let i = 0; i < 12; i++) {
    const A = HF[0] + ((i + 0.5) / 12) * Math.PI;
    S.put('dark', mk.box(0, R * 0.83, 0, l * 0.62, R * 0.2, R * 0.13).rotateX(A));
    S.put(
      'cu',
      mk.box(l * 0.34, R * 0.84, 0, l * 0.1, R * 0.16, R * 0.2).rotateX(A),
      mk.box(-l * 0.34, R * 0.84, 0, l * 0.1, R * 0.16, R * 0.2).rotateX(A),
    );
  }
  M.put(
    'steel',
    mk.lathe(
      [
        [l * 0.3, 0],
        [l * 0.3, r * 0.93],
        [-l * 0.3, r * 0.93],
        [-l * 0.3, 0],
      ],
      32,
    ),
    mk.lathe(
      [
        [l * 0.62, 0],
        [l * 0.62, R * 0.16],
        [-l * 0.5, R * 0.16],
        [-l * 0.5, 0],
      ],
      18,
    ),
  );
  for (let i = 0; i < 20; i++) M.put(i % 2 ? 'cut' : 'blue', mk.box(0, r * 0.95, 0, l * 0.56, r * 0.07, r * 0.24).rotateX((i / 20) * TAU));
  this.hub(M, E, l * 0.62 + 0.02, R, true);
  S.put('blue', mk.box(-l * 0.05, -R * 1.02, -R * 0.1, l * 0.8, R * 0.36, R * 0.9));
  for (let i = 0; i < 3; i++)
    S.put(
      'gold',
      mk.tube(
        [
          [l * (0.2 - i * 0.18), -R * 1.0, -R * 0.55],
          [l * (0.2 - i * 0.18), -R * 0.7, -R * 0.95],
          [l * (0.2 - i * 0.18), -R * 0.35, -R * 0.96],
        ],
        R * 0.045,
        8,
      ),
    );
  const g = M.group();
  o.g.add(g, S.group());
  o.rot.push([g, 0.35]);
};
MO.piston = function (E, o) {
  const T = GX.T,
    S = this.kit(),
    C = this.kit(),
    k = E.k,
    b = Math.cbrt(((E.cc / E.cyl) * 4) / Math.PI / 1.05) * 0.1,
    st = b * 1.05,
    rc = st / 2,
    RL = st * (k === 'r' ? 1.75 : 1.65),
    n = E.cyl,
    cy = [],
    top = rc + RL + b * 0.42,
    dk = top + b * 0.06,
    pit = b * 1.32;
  o.L = Math.max(E.l, 0.4);
  const rows = E.rows || 0,
    per = rows ? n / rows : k === 'i' ? n : n / 2,
    px = (i) => ((per - 1) * pit) / 2 - i * pit;
  let len;
  if (k === 'r') {
    const rp = b * 1.35;
    len = rows * rp;
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < per; i++) {
        const a = (i / per) * TAU + (rows > 1 ? ((r * TAU) / per / rows) * (rows === 2 ? 1 : 1) : 0);
        cy.push({ x: ((rows - 1) * rp) / 2 - r * rp, a, ph: r * Math.PI * (rows > 2 ? 0.5 : 1), f: i % 2 ? TAU : 0, op: [1, 0, 0] });
      }
  } else {
    len = per * pit;
    const TH = { 2: [0, 1], 3: [0, 2 / 3, 4 / 3], 4: [0, 1, 1, 0], 6: [0, 4 / 3, 2 / 3, 2 / 3, 4 / 3, 0] }[per];
    for (let i = 0; i < n; i++) {
      const j = k === 'i' ? i : i >> 1,
        s = i % 2 ? -1 : 1,
        a = k === 'i' ? 0 : k === 'v' ? s * 30 * RAD : s * 90 * RAD;
      cy.push({
        x: px(j) + (k === 'b' ? s * b * 0.18 : 0),
        a,
        ph: TH[j] * Math.PI + (k === 'b' && s < 0 ? Math.PI : 0),
        f: ((j * (k === 'i' ? 1 : 2) + (s < 0 ? 1 : 0)) % 2) * TAU,
        op: k === 'b' ? [0, 1, 0] : [0, 0, 1],
      });
    }
  }
  const fin = 'rb'.includes(k),
    seen = new Set();
  for (const c of cy) {
    const d = (c.d = [0, Math.cos(c.a), Math.sin(c.a)]),
      p = [c.x, 0, 0],
      B = [Math.PI / 2, Math.PI * 1.5],
      y0 = rc + b * 0.75,
      put = (m, g) => S.put(m, mk.at(g, p, d, c.op)),
      Ro = b * 0.57,
      prof = [[dk, b * 0.5]];
    put(
      'steel',
      mk.lathe(
        [
          [y0, b * 0.5],
          [dk, b * 0.5],
        ].reverse(),
        18,
        ...B,
      ),
    );
    if (fin) {
      const q = [[dk, Ro]],
        N = 13;
      for (let i = 0; i < N; i++) {
        const y = lerp(dk, y0 + b * 0.2, i / N),
          h = (dk - y0) / N;
        q.push([y, b * 0.74], [y - h * 0.35, b * 0.74], [y - h * 0.36, Ro], [y - h, Ro]);
      }
      q.push([y0, Ro]);
      put('dark', mk.lathe(q, 18, ...B));
    } else
      put(
        'cast',
        mk.lathe(
          [
            [dk, b * 0.62],
            [y0, b * 0.62],
          ],
          18,
          ...B,
        ),
      );
    void prof;
    const cp = (a) =>
      mk.cap(
        [
          [dk, b * (fin ? 0.6 : 0.62)],
          [y0, b * (fin ? 0.6 : 0.62)],
        ],
        [
          [dk, b * 0.5],
          [y0, b * 0.5],
        ],
        a,
      );
    put('cut', cp(B[0]));
    put('cut', cp(B[1]));
    const h = b * 0.55,
      hO = fin
        ? [
            [dk + h * 1.05, 0],
            [dk + h, b * 0.32],
            [dk + h * 0.75, b * 0.52],
            [dk + h * 0.72, b * 0.76],
            [dk + h * 0.62, b * 0.76],
            [dk + h * 0.6, b * 0.6],
            [dk + h * 0.45, b * 0.6],
            [dk + h * 0.43, b * 0.78],
            [dk + h * 0.33, b * 0.78],
            [dk + h * 0.3, b * 0.62],
            [dk, b * 0.62],
          ]
        : [
            [dk + h * 1.2, 0],
            [dk + h * 1.2, b * 0.6],
            [dk, b * 0.64],
          ];
    put(k === 'v' ? 'black' : 'cast', mk.lathe(hO, 18, ...B));
    put(
      'hot',
      mk.lathe(
        [
          [dk, b * 0.5],
          [dk + h * 0.3, b * 0.38],
          [dk + h * 0.42, 0],
        ].reverse(),
        16,
        ...B,
      ),
    );
    for (const s of [1, -1]) {
      const v = mk.merge([
        mk.lathe(
          [
            [b * 0.95, 0],
            [b * 0.95, b * 0.05],
            [b * 0.12, b * 0.045],
            [0, b * 0.19],
            [-b * 0.03, b * 0.19],
            [-b * 0.03, 0],
          ],
          10,
        ),
        mk.lathe(
          [
            [b * 0.92, b * 0.11],
            [b * 0.6, b * 0.11],
          ],
          10,
        ),
      ]);
      put(s > 0 ? 'steel' : 'gold', v.translate(dk + h * 0.24, -b * 0.06, s * b * 0.23));
    }
    put(
      'lip',
      mk.tube(
        [
          [dk + h * 0.5, -b * 0.3, 0],
          [dk + h * 1.1, -b * 0.72, 0],
        ],
        b * 0.05,
        6,
      ),
    );
    const key = c.x.toFixed(3) + (k === 'b' || k === 'r' ? c.ph.toFixed(2) : c.ph.toFixed(2));
    if (!seen.has(key)) {
      seen.add(key);
      const w = b * (k === 'r' ? 0.3 : 0.17),
        rot = (g) => g.rotateX(c.ph);
      C.put(
        'steel',
        rot(
          mk
            .lathe(
              [
                [w * 1.4, 0],
                [w * 1.4, b * 0.2],
                [-w * 1.4, b * 0.2],
                [-w * 1.4, 0],
              ],
              14,
            )
            .translate(c.x, rc, 0),
        ),
      );
      for (const s of [1, -1])
        C.put(
          'dark',
          rot(mk.box(c.x + s * w * 1.35, -rc * 0.1, 0, w * 0.7, rc * 2.4 + b * 0.2, b * 0.52)),
          rot(
            mk
              .lathe(
                [
                  [w * 0.35, 0],
                  [w * 0.35, b * 0.55],
                  [-w * 0.35, b * 0.55],
                  [-w * 0.35, 0],
                ],
                14,
                Math.PI * 0.5,
                Math.PI * 1.5,
              )
              .translate(c.x + s * w * 1.35, -rc * 0.55, 0),
          ),
        );
    }
  }
  const X = len / 2 + b * 0.4;
  C.put(
    'steel',
    mk.lathe(
      [
        [X + b * 1.5, 0],
        [X + b * 1.5, b * 0.22],
        [X, b * 0.24],
        [X - b * 0.3, b * 0.24],
        [X - b * 0.3, 0],
      ],
      16,
    ),
    mk.lathe(
      [
        [-X + b * 0.3, 0],
        [-X + b * 0.3, b * 0.24],
        [-X - b * 0.4, b * 0.24],
        [-X - b * 0.4, 0],
      ],
      16,
    ),
  );
  const rk = rc + b * 0.8;
  if (k === 'r') {
    S.put(
      'cast',
      mk.lathe(
        [
          [-X + b * 0.2, rk],
          [-X - b * 0.2, rk],
          [-X - b * 0.35, b * 0.3],
        ],
        32,
      ),
      mk.lathe(
        [
          [X + b * 0.1, rk],
          [X - b * 0.1, rk],
        ],
        32,
      ),
    );
    for (let r = 0; r < rows; r++)
      S.put(
        'cast',
        mk.lathe(
          [
            [X - b * 0.1 - (r * len) / rows, rk * 1.0],
            [X - b * 0.24 - (r * len) / rows, rk],
          ],
          32,
        ),
      );
    S.put(
      'alu',
      mk.lathe(
        [
          [-X - b * 0.3, rk * 0.9],
          [-X - b * 0.6, rk * 1.25],
          [-X - b * 1.2, rk * 1.3],
          [-X - b * 1.7, rk * 0.8],
          [-X - b * 1.75, 0],
        ],
        32,
      ),
    );
    const Re = dk * 0.86;
    for (const c of cy) {
      if (c.x > cy[0].x - 0.001) {
        S.put(
          'hot',
          mk.tube(
            [
              [c.x - b * 0.4, (dk + b * 0.2) * c.d[1], (dk + b * 0.2) * c.d[2]],
              [c.x - b * 1.0, dk * 1.0 * c.d[1], dk * 1.0 * c.d[2]],
              [-X - b * 0.8, Re * c.d[1], Re * c.d[2]],
            ],
            b * 0.15,
            8,
          ),
        );
      }
      S.put(
        'alu',
        mk.tube(
          [
            [c.x - b * 0.55, dk * Math.cos(c.a + 0.16), dk * Math.sin(c.a + 0.16)],
            [-X - b * 0.4, rk * 1.5 * Math.cos(c.a + 0.18), rk * 1.5 * Math.sin(c.a + 0.18)],
            [-X - b * 0.9, rk * 1.15 * Math.cos(c.a + 0.18), rk * 1.15 * Math.sin(c.a + 0.18)],
          ],
          b * 0.13,
          8,
        ),
      );
      if (c.x > cy[0].x - 0.001)
        for (const s of [1, -1])
          S.put(
            'black',
            mk.tube(
              [
                [X + b * 0.05, rk * 0.92 * Math.cos(c.a + s * 0.07), rk * 0.92 * Math.sin(c.a + s * 0.07)],
                [c.x + b * 0.45, (dk + b * 0.3) * Math.cos(c.a + s * 0.07), (dk + b * 0.3) * Math.sin(c.a + s * 0.07)],
              ],
              b * 0.045,
              6,
            ),
          );
    }
    S.put(
      'gold',
      mk.lathe(
        [
          [-X - b * 0.72, Re + b * 0.16],
          [-X - b * 0.62, Re],
          [-X - b * 0.8, Re - b * 0.16],
          [-X - b * 0.98, Re],
          [-X - b * 0.8, Re + b * 0.16],
        ],
        40,
      ),
    );
  } else {
    const A = k === 'b' ? [Math.PI / 2, Math.PI * 1.5] : HF,
      O = [
        [X, rk],
        [-X, rk],
      ],
      J = [
        [X, rk * 0.93],
        [-X, rk * 0.93],
      ];
    S.put('cast', mk.lathe(O, 24, ...A));
    S.put('dark', mk.lathe(J.slice().reverse(), 24, ...A));
    S.put('cut', mk.cap(O, J, A[0]), mk.cap(O, J, A[1]));
    S.put(
      'cast',
      mk.lathe(
        [
          [X, rk],
          [X, b * 0.24],
        ],
        24,
        ...A,
      ),
      mk.lathe(
        [
          [-X, b * 0.24],
          [-X, rk],
        ],
        24,
        ...A,
      ),
    );
    S.put('black', mk.box(0, -rk - b * 0.2, k === 'b' ? 0 : -rk * 0.3, len * 0.8, b * 0.6, rk * 1.1));
    for (const c of cy) {
      const s = c.a > 0 ? 1 : c.a < 0 ? -1 : -1,
        y = dk + b * 0.3,
        Q = (r, a) => [r * Math.cos(a), r * Math.sin(a)],
        e =
          k === 'b'
            ? [
                [c.x, ...Q(y, c.a + s * 0.12)],
                [c.x, ...Q(y * 0.98, c.a + s * 0.32)],
                [c.x - b * 0.6, ...Q(y * 0.75, c.a + s * 0.6)],
              ]
            : [
                [c.x, ...Q(y, c.a + s * 0.12)],
                [c.x - b * 0.1, ...Q(y * 1.0, c.a + s * 0.3)],
                [c.x - b * 0.5, ...Q(y * 1.02, c.a + s * 0.4)],
              ];
      S.put('hot', mk.tube(e, b * 0.16, 8));
    }
    if (k === 'v')
      S.put(
        'alu',
        mk
          .lathe(
            [
              [0, b * 0.32],
              [-len * 0.98, b * 0.32],
              [-len, 0],
            ].map(([x, r]) => [x + len / 2, r]),
            16,
          )
          .translate(0, top * 0.98, 0),
        mk.lathe(
          [
            [-X - b * 0.1, rk * 0.8],
            [-X - b * 0.5, rk * 1.35],
            [-X - b * 1.5, rk * 1.3],
            [-X - b * 1.8, rk * 0.5],
            [-X - b * 1.8, 0],
          ],
          28,
        ),
      );
    if (k === 'i')
      S.put(
        'alu',
        mk
          .lathe(
            [
              [X * 0.8, b * 0.28],
              [-X * 0.8, b * 0.28],
            ],
            14,
          )
          .translate(0, dk * 0.95, -b * 1.05),
        mk
          .lathe(
            [
              [b * 0.5, b * 0.2],
              [b * 0.4, b * 0.6],
              [-b * 0.2, b * 0.62],
              [-b * 0.5, b * 0.3],
              [-b * 0.5, 0],
            ],
            20,
          )
          .translate(-X * 0.3, dk * 0.6, -b * 1.9),
      );
    if (k === 'b')
      S.put(
        'alu',
        mk
          .lathe(
            [
              [len * 0.35, b * 0.24],
              [-len * 0.45, b * 0.24],
            ],
            14,
          )
          .translate(0, -rk - b * 0.75, 0),
      );
  }
  o.R = k === 'r' ? dk + b * 0.5 : k === 'b' ? (dk + b) * 0.62 : (dk + b) * 0.8;
  if (k === 'i' || k === 'v') o.up = -(dk * 0.42);
  o.L = len + b * 3.4;
  {
    const Gx = X + b * 0.2,
      gr = E.red > E.rpm * 1.05;
    if (gr)
      S.put(
        'cast',
        mk.lathe(
          [
            [Gx + b * 1.1, b * 0.3],
            [Gx + b * 0.9, rk * 0.75],
            [Gx, rk * 0.95],
          ],
          26,
          ...(k === 'b' ? [Math.PI / 2, Math.PI * 1.5] : k === 'r' ? [Math.PI, TAU] : HF),
        ),
      );
    const H = this.kit();
    this.hub(H, E, Gx + b * (gr ? 1.5 : 1.0), o.R * 0.8, true);
    if (gr)
      H.put(
        'gold',
        mk.lathe(
          [
            [Gx + b * 0.75, 0],
            [Gx + b * 0.75, rk * 0.62],
            [Gx + b * 0.35, rk * 0.62],
            [Gx + b * 0.35, 0],
          ],
          26,
        ),
        mk.row(Gx + b * 0.55, rk * 0.6, rk * 0.68, 36, b * 0.4, 0, 0, { s: 1 }),
      );
    const h = H.group();
    o.g.add(h);
    o.rot.push([h, E.rpm / E.red]);
  }
  const cg = C.group();
  o.g.add(S.group(), cg);
  o.rot.push([cg, 1]);
  // pistonlar, biyeller, yanma ışığı: çoğaltılmış nesne
  const M = this.mats(),
    PG = mk.merge([
      mk.lathe(
        [
          [b * 0.42, 0],
          [b * 0.42, b * 0.485],
          [b * 0.32, b * 0.485],
          [b * 0.32, b * 0.455],
          [b * 0.28, b * 0.455],
          [b * 0.28, b * 0.485],
          [b * 0.2, b * 0.485],
          [b * 0.2, b * 0.455],
          [b * 0.16, b * 0.455],
          [b * 0.16, b * 0.485],
          [-b * 0.4, b * 0.485],
          [-b * 0.4, b * 0.43],
          [b * 0.1, b * 0.43],
          [b * 0.1, 0],
        ],
        22,
      ),
    ]),
    RG = mk.merge([
      mk.box(RL / 2, 0, 0, RL * 0.8, b * 0.09, b * 0.2),
      mk
        .lathe(
          [
            [b * 0.12, b * 0.14],
            [b * 0.12, b * 0.27],
            [-b * 0.12, b * 0.27],
            [-b * 0.12, b * 0.14],
          ],
          14,
        )
        .rotateY(Math.PI / 2)
        .rotateZ(Math.PI / 2),
      mk
        .lathe(
          [
            [b * 0.12, b * 0.06],
            [b * 0.12, b * 0.15],
            [-b * 0.12, b * 0.15],
            [-b * 0.12, b * 0.06],
          ],
          12,
        )
        .rotateY(Math.PI / 2)
        .rotateZ(Math.PI / 2)
        .translate(RL, 0, 0),
    ]),
    IM = (G, m) => {
      const q = new T.InstancedMesh(G, m, n);
      q.frustumCulled = false;
      q.castShadow = false;
      q.receiveShadow = true;
      o.g.add(q);
      return q;
    };
  o.pis = {
    cy,
    rc,
    RL,
    p: IM(PG, M.alu),
    r: IM(RG, M.steel),
    f: IM(
      mk.lathe(
        [
          [b * 0.3, 0],
          [b * 0.22, b * 0.3],
          [0, b * 0.46],
          [-b * 0.22, b * 0.3],
          [-b * 0.3, 0],
        ],
        14,
      ),
      new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    ),
    y: dk,
    dz: !!E.dz,
  };
  const w = new T.Color(0, 0, 0);
  for (let i = 0; i < n; i++) o.pis.f.setColorAt(i, w);
};
MO.spin = function (o, dt) {
  const E = o.E,
    T = GX.T;
  o.rv += (o.tg - o.rv) * damp(o.tg > o.rv ? (E.k === 'j' || E.k === 't' ? 0.9 : 2.6) : 1.1, dt);
  const rv = o.rv,
    sp = E.k === 'j' || E.k === 't' ? 2.5 + rv * 26 : E.k === 'e' ? 6 + rv * 40 : 5 + rv * 24;
  o.th += sp * dt;
  for (const [g, k] of o.rot) g.rotation.x = -o.th * k;
  if (o.pl) for (const p of o.pl) p.rotation.x = o.th * 0.6;
  const M = this.mats();
  M.glow.emissiveIntensity = 0.7 + rv * 2.4;
  this.gU.t.value = GX.time;
  if (o.gc) this.gU.c.value.set(o.gc[0], o.gc[1], 1);
  if (o.pis) {
    const q = o.pis,
      m = this.M4 || (this.M4 = new T.Matrix4()),
      X = this.vX || (this.vX = new T.Vector3()),
      Y = this.vY || (this.vY = new T.Vector3()),
      Z = this.vZ || (this.vZ = new T.Vector3()),
      c = this.vC || (this.vC = new T.Color());
    q.cy.forEach((s, i) => {
      const th = o.th,
        py = q.rc * Math.cos(-th + s.ph),
        pz = q.rc * Math.sin(-th + s.ph),
        al = py * s.d[1] + pz * s.d[2],
        bx = pz * s.d[1] - py * s.d[2],
        h = al + Math.sqrt(q.RL * q.RL - bx * bx);
      X.set(0, s.d[1], s.d[2]);
      Y.set(...s.op);
      Z.crossVectors(X, Y);
      m.makeBasis(X, Y, Z).setPosition(s.x, h * s.d[1], h * s.d[2]);
      q.p.setMatrixAt(i, m);
      X.set(0, h * s.d[1] - py, h * s.d[2] - pz).normalize();
      Y.set(1, 0, 0);
      Z.crossVectors(X, Y);
      m.makeBasis(X, Z, Y).setPosition(s.x, py, pz);
      q.r.setMatrixAt(i, m);
      // ateşleme: iki turda bir, üst ölü noktadan hemen sonra
      const ph = (((th - s.ph + s.a + s.f) % (TAU * 2)) + TAU * 2) % (TAU * 2),
        f = ph < 1.7 ? Math.exp(-ph * 2.1) * (0.5 + rv * 0.9) : 0,
        sz = clamp(0.5 + ph * 0.7, 0.5, 1.5);
      X.set(0, s.d[1] * sz, s.d[2] * sz);
      Y.set(...s.op);
      Z.crossVectors(X, Y).normalize();
      m.makeBasis(X, Y, Z).setPosition(s.x, (q.y - sz * 0.02) * s.d[1], (q.y - sz * 0.02) * s.d[2]);
      q.f.setMatrixAt(i, m);
      q.f.setColorAt(i, c.setRGB(f * 2.4, f * (q.dz ? 1.5 : 1.0), f * (q.dz ? 0.7 : 0.35)));
    });
    q.p.instanceMatrix.needsUpdate = q.r.instanceMatrix.needsUpdate = q.f.instanceMatrix.needsUpdate = true;
    q.f.instanceColor.needsUpdate = true;
  }
};
MO.free = function (g) {
  g.traverse((m) => {
    if ((m.isMesh && m.name === 'mo') || m.isInstancedMesh) {
      m.geometry.dispose();
      if (m.dispose) m.dispose();
    }
  });
};

// ---------- uçağa takılan motor: kaporta, askı, pervane. Ölçüler gerçek; yere değmeyecek yere konur.
const MNT = {
  tek: { tek: 1 }, // ek motor: tek başına, burnu orijinde
  // y,z: motor ekseni; f: gövde yarı genişliği; w: kanat üst/alt yüzeyi; r0: fabrika kaporta yarıçapı
  c172: { nose: [2.05, -0.17], nr: 0.44, cap: 0.56, top: [1.4, -3.7, 0.95, 0.95] },
  hurkus: { nose: [3.62, -0.13], nr: 0.46, cap: 0.68, top: [-2.0, -4.6, 0.72, 1.62] },
  b350: { nose: [2.86, -0.11, 2.6], nr: 0.42, cap: 0.64 },
  g650: { x: -3.0, y: 2.32, z: 0.66, f: 1.36, r0: 0.9, L0: 5, aft: 1 },
  f16: { top: [1.1, -1.9, 0.8, 1.5] },
  b738: { x: 5.75, y: [4.83], z: -1.86, f: 1.88, r0: 1.05, L0: 4.7, wz: [-1.0], le: [3.0] },
  b744: { x: [8.3, 0.3], y: [11.75, 20.9], z: [-2.62, -1.55], f: 3.25, r0: 1.42, L0: 6.1, wz: [-1.1, -0.1], le: [3.4, -4.6] },
};
MO.nac = function (E) {
  const b = clamp((E.d - 1.5) / 1.7, 0, 1);
  return E.bpr > 1
    ? { R: (E.d / 2) * (1.35 - 0.15 * b), L: E.d * (3 - 0.75 * b) }
    : { R: (E.d / 2) * 1.14 + 0.03, L: Math.max(E.l * 1.12, E.d * 2.4) };
};
MO.pod = function (E, pm, O) {
  // jet kaportası, burnu orijinde, arkaya uzanır
  const { R, L } = this.nac(E),
    K = this.kit(),
    F = this.kit(),
    T = GX.T,
    g = new T.Group();
  if (E.bpr > 1) {
    const Q = [
      [0.037, 0.945],
      [0.08, 0.972],
      [0.16, 0.995],
      [0.28, 1],
      [0.42, 0.985],
      [0.55, 0.945],
      [0.66, 0.885],
      [0.74, 0.825],
      [0.745, 0.8],
    ].map(([a, r]) => [-a * L, r * R]);
    K.put(pm, mk.lathe(Q, 44));
    K.put(
      'lip',
      mk.lathe(
        [
          [-0.1 * L, R * 0.8],
          [-0.04 * L, R * 0.795],
          [-0.012 * L, R * 0.815],
          [0, R * 0.85],
          [-0.004 * L, R * 0.885],
          [-0.016 * L, R * 0.915],
          [-0.037 * L, R * 0.945],
        ].map((p) => p),
        44,
      ),
    );
    K.put(
      'black',
      mk.lathe(
        [
          [-0.27 * L, R * 0.8],
          [-0.1 * L, R * 0.8],
        ],
        36,
      ),
      mk.lathe(
        [
          [-0.262 * L, R * 0.8],
          [-0.263 * L, 0],
        ].reverse(),
        30,
      ),
      mk.lathe(
        [
          [-0.58 * L, R * 0.5],
          [-0.6 * L, R * 0.84],
          [-0.745 * L, R * 0.8],
        ].reverse(),
        32,
      ),
    );
    K.put(
      'ti',
      mk.lathe(
        [
          [-0.58 * L, R * 0.62],
          [-0.72 * L, R * 0.59],
          [-0.82 * L, R * 0.5],
          [-0.9 * L, R * 0.415],
          [-0.905 * L, R * 0.39],
          [-0.86 * L, R * 0.36],
        ],
        32,
      ),
      mk.lathe(
        [
          [-0.84 * L, R * 0.27],
          [-0.92 * L, R * 0.235],
          [-L, R * 0.13],
          [-1.05 * L, 0],
        ],
        24,
      ),
    );
    const n = E.bpr > 6 ? 20 : 24;
    F.put(E.bpr > 6 ? 'black' : 'ti', mk.row(-0.2 * L, R * 0.22, R * 0.785, n, L * 0.08, 0.5, 1.05, { s: 4, fl: 0.4, sw: L * 0.02 }));
    F.put(
      'black',
      mk.lathe(
        [
          [-0.1 * L, 0],
          [-0.12 * L, R * 0.1],
          [-0.17 * L, R * 0.21],
          [-0.22 * L, R * 0.24],
        ],
        24,
      ),
    );
    F.put(
      'lip',
      mk.tube(
        Array.from({ length: 12 }, (_, i) => {
          const t = i / 11,
            A = t * 4.4,
            r = R * (0.02 + 0.2 * t) + 0.005;
          return [-(0.1 + 0.07 * t * t) * L + 0.004, r * Math.cos(A), r * Math.sin(A)];
        }),
        R * 0.012,
        5,
      ),
    );
  } else {
    K.put(
      pm,
      mk.lathe(
        [
          [-0.02 * L, R * 0.8],
          [-0.1 * L, R * 0.95],
          [-0.25 * L, R],
          [-0.6 * L, R],
          [-0.8 * L, R * 0.93],
          [-0.86 * L, R * 0.88],
        ],
        36,
      ),
    );
    K.put(
      'lip',
      mk.lathe(
        [
          [-0.04 * L, R * 0.7],
          [-0.008 * L, R * 0.73],
          [0, R * 0.76],
          [-0.02 * L, R * 0.8],
        ],
        36,
      ),
    );
    K.put(
      'black',
      mk.lathe(
        [
          [-0.16 * L, R * 0.76],
          [-0.04 * L, R * 0.7],
        ],
        30,
      ),
      mk.lathe(
        [
          [-0.161 * L, 0],
          [-0.16 * L, R * 0.76],
        ],
        24,
      ),
      mk.lathe(
        [
          [-0.9 * L, 0],
          [-0.9 * L, R * 0.7],
          [-0.99 * L, R * 0.64],
        ],
        24,
      ),
    );
    K.put(
      E.ab ? 'dark' : 'ti',
      mk.lathe(
        [
          [-0.85 * L, R * 0.89],
          [-L, R * (E.ab ? 0.7 : 0.62)],
          [-L, R * (E.ab ? 0.66 : 0.58)],
          [-0.9 * L, R * 0.72],
        ],
        30,
      ),
    );
    if (!E.ab)
      K.put(
        'ti',
        mk.lathe(
          [
            [-0.9 * L, R * 0.3],
            [-1.03 * L, 0],
          ],
          18,
        ),
      );
    F.put('ti', mk.row(-0.14 * L, R * 0.25, R * 0.74, 22, R * 0.2, 0.5, 1, { s: 2 }));
    F.put(
      'dark',
      mk.lathe(
        [
          [-0.06 * L, 0],
          [-0.09 * L, R * 0.16],
          [-0.15 * L, R * 0.28],
        ],
        20,
      ),
    );
  }
  const f = F.group();
  g.add(K.group(), f);
  return { g, f, R, L, jx: E.bpr > 1 ? -0.9 * L : -L, jr: E.bpr > 1 ? R * 0.4 : R * 0.62 };
};
MO.mount = function (O, rig, lite) {
  const E = rig.E,
    id = O.id,
    m = MNT[id],
    S = O.S,
    T = GX.T,
    pm = O.tint.pod,
    G = O.g,
    K = this.kit();
  O.fan2 = [];
  O.jet = [];
  O.exh = [];
  const strut = (x0, x1, y, z0, z1, w, sl = 0.5) => {
    const g = mk.lathe(
      [
        [0, 0],
        [-0.12, 0.45],
        [-0.35, 0.5],
        [-0.8, 0.26],
        [-1, 0.02],
      ].map(([a, r]) => [a, r]),
      12,
    );
    void g;
    const P = [],
      N = [],
      I = [],
      n = 9;
    for (const e of [0, 1])
      for (let i = 0; i < n * 2; i++) {
        const t = i < n ? i / (n - 1) : 1 - (i - n) / (n - 1),
          s = i < n ? 1 : -1,
          h = (Math.sin(Math.PI * Math.pow(t, 0.7)) * w) / 2 + 0.004;
        P.push(lerp(x0, x1, t) - e * sl, e ? z1 : z0, -y + s * h);
        N.push(0, 0, s);
      }
    for (let i = 0; i < n * 2 - 1; i++) I.push(i, i + 1, i + n * 2, i + 1, i + 1 + n * 2, i + n * 2);
    K.put(pm, mk.geo(P, N, I));
  };
  const jet = (x, y, z) => {
    const p = this.pod(E, pm);
    p.g.position.set(x, z, -y);
    G.add(p.g);
    O.fan2.push(p.f);
    O.jet.push([x + p.jx, y, z, p.jr]);
    O.exh.push([x + p.jx, y, z]);
  };
  const prop = (x, y, z, sp, dir) => {
    const q = new T.Group(),
      H = this.kit(),
      R = rig.R,
      D = E.D;
    E.D = R * 2;
    this.hub(H, E, 0, 0, false);
    H.put(
      O.tint.stripe,
      mk.lathe(
        [
          [sp * 1.7, 0],
          [sp * 1.6, sp * 0.3],
          [sp * 1.1, sp * 0.72],
          [sp * 0.3, sp * 0.98],
          [-sp * 0.35, sp],
          [-sp * 0.4, 0],
        ].map(([a, r]) => [dir < 0 ? a : a, r]),
        24,
      ),
    );
    E.D = D;
    q.add(H.group());
    q.position.set(x, z, -y);
    if (dir < 0) q.rotation.y = Math.PI;
    const w = new T.Group();
    w.add(q);
    G.add(w);
    q.rotation.order = 'YXZ';
    O.pr.push(q);
    if (!lite) {
      const d = new T.Mesh(new T.CircleGeometry(R, 40), FM.discM);
      d.rotation.y = Math.PI / 2;
      d.position.set(x + 0.03, z, -y);
      d.visible = false;
      G.add(d);
      O.disc.push(d);
    }
  };
  const twin = (x, y, z, sp, dir = 1) => {
    prop(x, y, z, sp, dir);
    if (E.cr) {
      prop(x - dir * rig.R * 0.2, y, z, sp * 0.9, dir);
      O.pr[O.pr.length - 1].userData.cr = 1;
    }
  };
  // pervaneli motor kaportası: xf ön yüz, xb arka
  const cowl = (xf, xb, y, z, r, hr) => {
    const L = xf - xb,
      put = (mt, g) => K.put(mt, g.translate(xf, z, -y));
    if (E.k === 'r') {
      put(
        pm,
        mk.lathe(
          [
            [-0.02, r * 0.86],
            [0, r * 0.9],
            [-0.05 * L - 0.02, r * 0.98],
            [-0.3 * L, r],
            [-0.75 * L, r * 0.98],
            [-L, r * 0.86],
          ],
          40,
        ),
      );
      put(
        'black',
        mk.lathe(
          [
            [-0.7 * L, r * 0.93],
            [-0.02, r * 0.86],
          ],
          32,
        ),
        mk.lathe(
          [
            [-0.45 * L - 0.02, 0],
            [-0.45 * L, r * 0.95],
          ],
          24,
        ),
      );
      const n = Math.min(9, E.cyl / (E.rows || 1)),
        b = r * 0.24;
      for (let i = 0; i < n; i++) {
        const A = (i / n) * TAU,
          Q = [];
        for (let j = 0; j < 7; j++)
          Q.push([r * (0.88 - j * 0.07), b * 0.62], [r * (0.88 - j * 0.07), b], [r * (0.86 - j * 0.07), b], [r * (0.86 - j * 0.07), b * 0.62]);
        put('dark', mk.at(mk.lathe(Q, 10), [-0.3 * L, 0, 0], [0, Math.cos(A), Math.sin(A)], [1, 0, 0]));
      }
      put(
        'cast',
        mk.lathe(
          [
            [0.02, 0],
            [0.02, r * 0.16],
            [-0.1 * L, r * 0.33],
            [-0.3 * L, r * 0.36],
          ],
          22,
        ),
      );
      O.exh.push([xb, y, z - r]);
      put(
        'hot',
        mk.tube(
          [
            [-0.8 * L, -r * 0.8, 0],
            [-L * 1.02, -r * 1.02, 0],
            [-L * 1.15 - 0.05, -r * 1.05, 0],
          ],
          r * 0.11,
          10,
        ),
      );
    } else {
      const q = E.k === 't' || E.k === 'e' ? 0.62 : 0.7;
      put(
        pm,
        mk.lathe(
          [
            [0, hr],
            [-0.08 * L, lerp(hr, r, 0.55)],
            [-0.22 * L, r * 0.94],
            [-0.45 * L, r],
            [-0.8 * L, r * 0.97],
            [-L, r * q],
          ],
          36,
        ),
      );
      if (E.k === 't' || E.k === 'v') {
        put(
          'black',
          mk
            .lathe(
              [
                [-0.1 * L, 0],
                [-0.1 * L, r * 0.26],
              ].reverse(),
              18,
            )
            .translate(0, -r * 0.98, 0),
        );
        put(
          pm,
          mk
            .lathe(
              [
                [-0.08 * L, r * 0.27],
                [-0.12 * L, r * 0.33],
                [-0.4 * L, r * 0.33],
                [-0.62 * L, r * 0.1],
              ],
              20,
            )
            .translate(0, -r * 0.92, 0),
        );
      }
      if (E.k === 't') {
        for (const s of [1, -1]) {
          put(
            'hot',
            mk.tube(
              [
                [-0.42 * L, r * 0.25, s * r * 0.85],
                [-0.45 * L, r * 0.3, s * r * 1.12],
                [-0.6 * L, r * 0.32, s * r * 1.25],
              ],
              r * 0.17,
              12,
            ),
          );
          O.exh.push([xf - 0.62 * L, y - s * r * 1.25, z + r * 0.32]);
        }
      }
      if (E.k === 'v')
        for (let i = 0; i < 6; i++)
          for (const s of [1, -1]) {
            put(
              'hot',
              mk.tube(
                [
                  [-(0.25 + i * 0.09) * L, r * 0.45, s * r * 0.82],
                  [-(0.26 + i * 0.09) * L, r * 0.5, s * r * 1.02],
                  [-(0.29 + i * 0.09) * L, r * 0.5, s * r * 1.1],
                ],
                r * 0.06,
                8,
              ),
            );
          }
      if ('bi'.includes(E.k)) {
        for (const s of [1, -1])
          put(
            'black',
            mk
              .lathe(
                [
                  [-0.055 * L, 0],
                  [-0.055 * L, r * 0.2],
                ].reverse(),
                16,
              )
              .translate(0, r * 0.12, s * r * 0.45),
          );
        put(
          'hot',
          mk.tube(
            [
              [-0.6 * L, -r * 0.85, r * 0.2],
              [-0.7 * L, -r * 1.12, r * 0.2],
              [-0.78 * L, -r * 1.18, r * 0.2],
            ],
            r * 0.08,
            8,
          ),
        );
      }
      if (!O.exh.length || 'bv'.includes(E.k)) O.exh.push([xf - 0.7 * L, y, z - r * 0.8]);
    }
  };
  const J = E.k === 'j',
    gh = S.gh;
  if (m.tek) {
    if (J) jet(0, 0, 0);
    else {
      const rn = FP.kap(E);
      cowl(0, -Math.max(E.l * 1.25, rn * 2.6), 0, 0, rn, rn * 0.42);
      twin(0.05 + rn * 0.12 + (E.cr ? rig.R * 0.2 : 0), 0, 0, rn * 0.42);
    }
  } else if (m.nose && !J) {
    const [nx, nz0, ny] = m.nose;
    for (const s of ny ? [1, -1] : [1]) {
      const y = (ny || 0) * s,
        z = Math.max(nz0, -gh + rig.R + 0.1),
        r = clamp((E.d / 2) * 1.08, m.nr, m.cap),
        ext = clamp((E.l - 1) * 0.35, 0.05, 1.1),
        need = E.k === 'r' || r > m.nr + 0.02 || z > nz0 + 0.03 || ext > 0.2,
        xf = nx + (need ? ext : 0.02),
        hr = Math.max(0.15, m.nr * 0.42);
      if (need) cowl(xf, nx - 0.75, y, z, r, hr);
      else if (!lite) O.exh.push([nx - 0.6, y, nz0 - 0.45]);
      twin(xf + 0.12 + (E.cr ? rig.R * 0.2 : 0), y, z, hr);
    }
  } else if (id === 'b350') {
    const { R, L } = this.nac(E),
      y = Math.max(2.6, 0.82 + R + 0.25),
      z = 0.2 + R + 0.1;
    for (const s of [1, -1]) {
      jet(Math.max(1.7, L * 0.55), y * s, z);
      strut(1.2, -1.4, 2.6 * s, 0.0, z - R * 0.75, 0.3);
      this.nose(K, 2.9, 2.6 * s, -0.11, 0.24, pm);
    }
  } else if (m.top) {
    const [xf, xr, z0, zc] = m.top;
    if (JET(id) && J && E.d <= (id === 'hurjet' ? 1.1 : 1.36)) {
      for (const [x, y, z, r] of S.jet) {
        O.jet.push([x, y, z, r * clamp(E.d / engById(planeById(id).e).d, 0.4, 1.1)]);
        O.exh.push([x - 0.05, y, z]);
      }
    } else if (JET(id) && !J) {
      twin(S.jet[0][0] - 0.1, 0, 0.02, 0.5, -1);
      O.exh.push([S.jet[0][0] + 0.3, 0.3, 0.3]);
    } else {
      const { R, L } = this.nac(E),
        x = Math.max(xf, xr + L),
        z = (x > xf + 0.05 ? zc : z0) + R + 0.14;
      if (JET(id))
        for (const [jx, jy] of S.jet)
        K.put(
          'black',
          mk
            .lathe(
              [
                [0, 0.45],
                [-0.25, 0.4],
                [-0.6, 0.2],
                [-0.7, 0],
              ],
              24,
            )
            .translate(jx, 0, -jy),
        );
      jet(x, 0, z);
      strut(Math.min(x - L * 0.25, xf - 0.1), Math.max(x - L * 0.75, xr + 0.3), 0, z0 - 0.12, z - R * 0.8, clamp(R * 0.3, 0.1, 0.5), 0.1);
    }
    if (m.nose && J) this.nose(K, m.nose[0] + 0.04, 0, m.nose[1], m.nr * 0.55, pm);
  } else if (m.aft) {
    const J2 = J ? this.nac(E) : null,
      R = J ? J2.R : rig.R,
      rn = J ? R : clamp((E.d / 2) * 1.15, 0.35, 1),
      y = m.f + R + (J ? 0.42 : 0.4),
      z = Math.max(m.z, -gh + R + 0.4),
      L = J ? J2.L : Math.max(2.4, E.l * 1.35),
      x = J ? m.x + (L - m.L0) * 0.4 : m.x + 0.4;
    for (const s of [1, -1]) {
      if (J) jet(x, y * s, z);
      else {
        cowl(x, x - L, y * s, z, rn, rn * 0.42);
        twin(x + 0.15 + (E.cr ? R * 0.2 : 0), y * s, z, rn * 0.44);
      }
      const P = [],
        N = [],
        I = [],
        xa = x - L * 0.25,
        xb = x - L * 0.8,
        yi = 0.9,
        yo = y - rn * 0.75;
      for (const [px, th] of [
        [xa, 0.02],
        [lerp(xa, xb, 0.3), 0.16],
        [lerp(xa, xb, 0.7), 0.12],
        [xb, 0.01],
      ])
        for (const u of [1, -1])
          for (const yy of [yi, yo]) {
            P.push(px, lerp(0.72, z, yy === yo ? 1 : 0) + u * th, -s * yy);
            N.push(0, u, 0);
          }
      for (let i = 0; i < 3; i++)
        for (const o of [0, 2]) {
          const a = i * 4 + o;
          I.push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
        }
      K.put(pm, mk.geo(P, N, I));
    }
  } else {
    const ar = (v) => (Array.isArray(v) ? v : [v]),
      n = ar(m.y).length;
    for (let i = 0; i < n; i++)
      for (const s of [1, -1]) {
        const x0 = ar(m.x)[i],
          y0 = ar(m.y)[i],
          z0 = ar(m.z)[i],
          wz = m.wz[i],
          le = m.le[i];
        if (J) {
          const { R, L } = this.nac(E),
            z = Math.max(R > m.r0 ? z0 - (R - m.r0) * 0.45 : z0 + (m.r0 - R) * 0.75, -gh + 0.45 + R),
            y = Math.max(y0, m.f + R + 0.35),
            hi = z + R * 0.55 > wz - 0.1,
            x = hi ? Math.max(x0, le + L * 0.8) : Math.min(x0, le + L * 0.75);
          jet(x, y * s, z);
          strut(
            x - L * 0.22,
            Math.min(x - L * 0.9, le - 2.2),
            y * s,
            Math.min(z + R * 0.7, wz - 0.1),
            Math.max(wz + 0.25, z + R * 0.96),
            clamp(R * 0.24, 0.12, 0.45),
            0.6,
          );
        } else {
          const R = rig.R,
            rn = clamp((E.d / 2) * 1.18, 0.4, 0.95),
            y = Math.max(y0, m.f + R + 0.35),
            z = Math.max(wz - 0.15, -gh + R + 0.4),
            L = Math.max(3.4, E.l * 1.5),
            x = le + L * 0.55;
          cowl(x, x - L, y * s, z, rn, rn * 0.42);
          twin(x + 0.15 + (E.cr ? R * 0.2 : 0), y * s, z, rn * 0.44);
          if (z - rn > wz) strut(le + 0.6, le - 3, y * s, wz - 0.1, z - rn * 0.6, 0.4);
        }
      }
  }
  G.add(K.group());
};
// sökülen fabrika motorunun yeri kapatılır
MO.kapat = function (O) {
  const m = MNT[O.id],
    K = this.kit();
  O.jet = [];
  O.exh = [];
  if (m.nose) for (const s of m.nose[2] ? [1, -1] : [1]) this.nose(K, m.nose[0] + 0.04, (m.nose[2] || 0) * s, m.nose[1], m.nr * 0.55, O.tint.pod);
  else if (JET(O.id))
    for (const [jx, jy] of O.S.jet)
    K.put(
      'black',
      mk
        .lathe(
          [
            [0, 0.45],
            [-0.25, 0.4],
            [-0.6, 0.2],
            [-0.7, 0],
          ],
          24,
        )
        .translate(jx, 0, -jy),
    );
  else return;
  O.g.add(K.group());
};
MO.nose = function (K, x, y, z, r, pm) {
  K.put(
    pm,
    mk
      .lathe(
        [
          [r * 1.5, 0],
          [r * 1.35, r * 0.35],
          [r * 0.8, r * 0.8],
          [0, r],
          [-0.1, r],
        ],
        24,
      )
      .translate(x, z, -y),
  );
};
