// =====================================================================
//  SİMGE YAPILAR: ünlü yerlerin sade, kendi elimizle kurduğumuz maketleri. Her biri ilkel biçimlerden birleştirilir, tek çizimle gelir.
//  r: taban yarıçapı, top: tepe yüksekliği, su: denizde durur, ic: kıyıdan içeri kaçma, tepe: altındaki tepenin boyu
// =====================================================================
const TS = '#d9cfba',
  TS2 = '#c3b698',
  MR = '#ece7dc',
  KR = '#8a96a0',
  KM = '#a8482e',
  CM = '#2b3a46',
  CL = '#c9ced2',
  BT = '#a9a8a2',
  AT = '#d8b040';
const Y3 = {
  // y her zaman tabandır
  kut: (w, h, d, x, y, z, ry) => {
    const g = new GX.T.BoxGeometry(w, h, d);
    if (ry) g.rotateY(ry);
    return g.translate(x || 0, (y || 0) + h / 2, z || 0);
  },
  sil: (a, b, h, n, x, y, z) => new GX.T.CylinderGeometry(a, b, h, n || 12).translate(x || 0, (y || 0) + h / 2, z || 0),
  kon: (r, h, n, x, y, z) => new GX.T.ConeGeometry(r, h, n || 12).translate(x || 0, (y || 0) + h / 2, z || 0),
  kub: (r, x, y, z, sy, n) => new GX.T.SphereGeometry(r, n || 16, 7, 0, TAU, 0, Math.PI / 2).scale(1, sy || 1, 1).translate(x || 0, y || 0, z || 0),
  tor: (r, k, x, y, z, ek, a, n) => {
    const g = new GX.T.TorusGeometry(r, k, 6, n || 32, a || TAU);
    if (ek === 'x') g.rotateY(Math.PI / 2);
    if (ek === 'y') g.rotateX(Math.PI / 2);
    return g.translate(x || 0, y || 0, z || 0);
  },
  lat: (P, n, x, y, z) =>
    new GX.T.LatheGeometry(
      P.map(([a, b]) => new GX.T.Vector2(a, b)),
      n || 16,
    ).translate(x || 0, y || 0, z || 0),
  cub: (a, b, w, h) => {
    const T = GX.T,
      A = new T.Vector3(...a),
      d = new T.Vector3(...b).sub(A),
      l = d.length();
    return new T.BoxGeometry(l, h || w, w)
      .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), d.divideScalar(l)))
      .translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  },
  // yüzey listesi: her biri üç ya da dört köşe
  yuz: (F) => {
    const P = [];
    for (const f of F) for (let i = 1; i < f.length - 1; i++) P.push(...f[0], ...f[i], ...f[i + 1]);
    const g = new GX.T.BufferGeometry();
    g.setAttribute('position', new GX.T.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    return g;
  },
};
// tek tek üçgenleri işleve göre üç kümeye ayırır (kaya, orman, çayır renkleri için)
const yuzBol = (g, f) => {
  const p = g.attributes.position,
    N = g.attributes.normal,
    C = [[], [], []];
  for (let i = 0; i < p.count; i += 3) C[f(p.getX(i), p.getY(i), p.getZ(i))].push(i);
  return C.filter((L) => L.length).map((L) => {
    const q = new GX.T.BufferGeometry(),
      P = new Float32Array(L.length * 9),
      M = new Float32Array(L.length * 9);
    L.forEach((i, k) => {
      P.set(p.array.subarray(i * 3, i * 3 + 9), k * 9);
      M.set(N.array.subarray(i * 3, i * 3 + 9), k * 9);
    });
    q.setAttribute('position', new GX.T.BufferAttribute(P, 3));
    q.setAttribute('normal', new GX.T.BufferAttribute(M, 3));
    return q;
  });
};
const minare = (x, z, h, c) => [
  [Y3.sil(1.7, 2.1, h * 0.2, 8, x, -4, z), c || MR],
  [Y3.sil(1.25, 1.45, h * 0.62, 10, x, h * 0.2 - 4, z), c || MR],
  [Y3.sil(2.1, 1.3, 1.6, 10, x, h * 0.46, z), TS2],
  [Y3.sil(2.1, 1.3, 1.6, 10, x, h * 0.7, z), TS2],
  [Y3.sil(1, 1.1, h * 0.12, 10, x, h * 0.72, z), c || MR],
  [Y3.kon(1.35, h * 0.2, 10, x, h * 0.82, z), '#6d7d88'],
];
// büyük cami: kademeli kubbeler, avlu, minareler
const cami = (n) => () => {
  const P = [
    [Y3.kut(62, 24, 58, 0, -7, 0), MR],
    [Y3.kut(46, 9, 46, 0, 17, 0), MR],
    [Y3.sil(13.5, 14, 6, 20, 0, 25, 0), MR],
    [Y3.kub(14, 0, 30.5, 0, 0.92, 24), KR],
    [Y3.sil(0.2, 0.3, 4, 5, 0, 43, 0), AT],
    [Y3.kut(60, 15, 50, 0, -7, 54), TS],
    [Y3.kut(46, 0.5, 38, 0, 8.05, 54), '#cfc6b2'],
  ];
  for (const [a, b] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    P.push([Y3.kub(11, a * 14, 24, b * 14, 0.85), KR]);
  for (const a of [-1, 1])
    for (const b of [-1, 1]) P.push([Y3.kub(5, a * 24, 17, b * 22, 0.9, 10), KR], [Y3.kub(3.4, a * 20, 25.5, b * 20, 1.2, 8), KR]);
  for (let k = -3; k <= 3; k++) P.push([Y3.kub(3.6, k * 8.2, 8, 76, 0.8, 8), KR], [Y3.kub(3.6, k * 8.2, 8, 32, 0.8, 8), KR]);
  for (let k = 0; k < 5; k++)
    for (const s of [-1, 1])
      for (const y of [3, 9.5]) P.push([Y3.kut(0.5, 3.6, 2, s * 31, y, -20 + k * 10), CM], [Y3.kut(2, 3.6, 0.5, -20 + k * 10, y, -29), CM]);
  const M = [
    [-33, -29],
    [33, -29],
    [-33, 29],
    [33, 29],
    [-32, 79],
    [32, 79],
  ].slice(0, n);
  for (const [x, z] of M) P.push(...minare(x, z, 66));
  return P;
};
const kemerler = (n, r, h, y, c, kal) => {
  // dairesel kemer dizisi (kolezyum katı)
  const P = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      x = Math.cos(a) * r[0],
      z = Math.sin(a) * r[1],
      ry = -Math.atan2(Math.sin(a) / r[1], Math.cos(a) / r[0]);
    P.push([Y3.kut(kal || 5, h, 4.4, x, y, z, ry), c]);
  }
  return P;
};
const halka = (r, k, h, y, n) => {
  const F = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      b = ((i + 1) / n) * TAU,
      p = (t, q, v) => [Math.cos(t) * (r[0] - q), v, Math.sin(t) * (r[1] - q)];
    F.push([p(a, 0, y), p(a, 0, y + h), p(b, 0, y + h), p(b, 0, y)]);
    F.push([p(a, k, y), p(b, k, y), p(b, k, y + h), p(a, k, y + h)]);
    F.push([p(a, 0, y + h), p(a, k, y + h), p(b, k, y + h), p(b, 0, y + h)]);
    F.push([p(a, 0, y), p(b, 0, y), p(b, k, y), p(a, k, y)]);
  }
  return Y3.yuz(F);
};
const mazgal = (x0, z0, x1, z1, y, c) => {
  const P = [],
    l = Math.hypot(x1 - x0, z1 - z0),
    n = Math.max(1, Math.round(l / 5)),
    ry = -Math.atan2(z1 - z0, x1 - x0);
  for (let i = 0; i < n; i++) P.push([Y3.kut(2.4, 1.8, 2.4, lerp(x0, x1, (i + 0.5) / n), y, lerp(z0, z1, (i + 0.5) / n), ry), c]);
  return P;
};
// surlu kale: köşe kuleleri, burçlar, iç kale
const kaleYap = (N, R, h, c, c2, ic) => {
  const P = [],
    K = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU + 0.2,
      q = R * (0.86 + 0.24 * nz(i * 2.7, 4));
    K.push([Math.cos(a) * q, Math.sin(a) * q * 0.72]);
  }
  K.forEach((p, i) => {
    const q = K[(i + 1) % N],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      ry = -Math.atan2(q[1] - p[1], q[0] - p[0]);
    P.push([Y3.kut(l, h + 14, 3, (p[0] + q[0]) / 2, -14, (p[1] + q[1]) / 2, ry), c]);
    P.push(...mazgal(p[0], p[1], q[0], q[1], h, c));
    P.push([Y3.kut(8, h + 20, 8, p[0], -14, p[1], ry), c2], ...mazgal(p[0] - 3, p[1], p[0] + 3, p[1], h + 6, c2));
  });
  if (ic)
    P.push(
      [Y3.kut(18, h + 22, 16, -R * 0.2, -10, 0, 0.2), c2],
      ...mazgal(-R * 0.2 - 8, -7, -R * 0.2 + 8, -7, h + 12, c2),
      ...mazgal(-R * 0.2 - 8, 7, -R * 0.2 + 8, 7, h + 12, c2),
      [Y3.kut(22, h + 6, 12, R * 0.3, -8, 4, 0.5), c],
      [Y3.sil(0.2, 0.2, 14, 5, -R * 0.2, h + 12, 0), '#d8d8d8'],
      [Y3.kut(8, 5, 0.2, -R * 0.2 + 4, h + 20.5, 0), '#c8202f'],
    );
  return P;
};
const vinc = (x, z, ry) => {
  const g = [
    ...[-1, 1].flatMap((a) => [-1, 1].map((b) => [Y3.kut(1.6, 40, 1.6, a * 8, -2, b * 11), '#c4542a'])),
    [Y3.kut(18, 2.4, 24, 0, 36, 0), '#c4542a'],
    [Y3.kut(4, 3, 78, 0, 39, -12), '#c4542a'],
    [Y3.cub([0, 58, 6], [0, 41, -48], 0.8), '#8c3c20'],
    [Y3.kut(2, 20, 2, 0, 39, 6), '#c4542a'],
    [Y3.kut(4, 3.4, 5, 0, 34, -20), '#eceae4'],
  ];
  for (const q of g) q[0].rotateY(ry || 0).translate(x, 0, z);
  return g;
};
const KAP = ['#2c6ea0', '#c4542a', '#3a7a4a', '#d0a030', '#8a3a7a', '#c8ccd0', '#a81c1c'];
const SM = {
  cami6: { r: 92, top: 70, f: cami(6) },
  cami4: { r: 80, top: 70, f: cami(4) },
  ayasofya: {
    r: 45,
    top: 44,
    f: () => [
      [Y3.kut(26, 18, 34, 0, -5, 0), TS],
      [Y3.kut(36, 14, 14, 0, -5, 0), TS],
      [Y3.sil(6, 6, 6, 12, 0, 13, 0), TS],
      [Y3.kon(7, 5, 12, 0, 19, 0), KM],
      [
        Y3.yuz([
          [
            [-14, 13, -18],
            [0, 18, -18],
            [0, 18, 18],
            [-14, 13, 18],
          ],
          [
            [14, 13, 18],
            [0, 18, 18],
            [0, 18, -18],
            [14, 13, -18],
          ],
          [
            [-14, 13, 18],
            [0, 18, 18],
            [14, 13, 18],
          ],
          [
            [14, 13, -18],
            [0, 18, -18],
            [-14, 13, -18],
          ],
        ]),
        KM,
      ],
      [Y3.kut(8, 44, 8, -30, -5, 6), TS2],
      [Y3.kon(6.5, 7, 4, -30, 39, 6), KM],
    ],
  },
  galata: {
    r: 24,
    top: 68,
    f: () => {
      const P = [
        [Y3.sil(8.2, 8.8, 56, 24, 0, -5, 0), TS],
        [Y3.sil(9.6, 8.4, 2.4, 24, 0, 45, 0), TS2],
        [Y3.sil(7.4, 7.4, 7, 24, 0, 47, 0), TS],
        [Y3.kon(9, 14, 24, 0, 54, 0), '#5b6d7b'],
        [Y3.sil(0.2, 0.2, 5, 5, 0, 67, 0), AT],
      ];
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU;
        P.push([Y3.kut(0.6, 4.4, 1.8, Math.cos(a) * 7.3, 48.4, Math.sin(a) * 7.3, -a), CM]);
        if (k % 2) for (const y of [12, 22, 32]) P.push([Y3.kut(0.6, 2.6, 1.2, Math.cos(a) * 8.4, y, Math.sin(a) * 8.4, -a), CM]);
      }
      return P;
    },
  },
  saray: {
    r: 90,
    top: 38,
    f: () => {
      const P = [
        [Y3.kut(150, 12, 24, 0, -5, -30), TS],
        [Y3.kut(150, 12, 24, 0, -5, 30), TS],
        [Y3.kut(24, 12, 60, -63, -5, 0), TS],
        [Y3.kut(8, 38, 8, 12, -5, -26), MR],
        [Y3.kon(6.5, 13, 8, 12, 33, -26), '#66757e'],
      ];
      for (let k = 0; k < 9; k++) for (const z of [-30, 30]) P.push([Y3.kub(6, -64 + k * 16, 7, z, 0.75, 10), KR]);
      for (let k = 0; k < 9; k++) P.push([Y3.kon(1.8, 13, 7, 40 + (k % 3) * 9, -1, -8 + Math.floor(k / 3) * 9), '#2f4a2a']);
      return P;
    },
  },
  kale: { r: 74, top: 34, tepe: 55, f: () => kaleYap(11, 66, 12, '#b8a27c', '#a58f6a', 1) },
  kale2: {
    r: 58,
    ic: 40,
    top: 36,
    f: () => [
      ...kaleYap(9, 50, 11, '#cdbb95', '#bda97f', 1),
      [Y3.kut(11, 34, 11, 18, -8, -8), '#c4b086'],
      ...mazgal(13, -13, 23, -13, 26, '#c4b086'),
      ...mazgal(13, -3, 23, -3, 26, '#c4b086'),
    ],
  },
  sur: {
    r: 330,
    top: 26,
    f: () => {
      const P = [],
        n = 26,
        q = (i) => {
          const a = (i / n) * TAU,
            k = 300 + 26 * Math.sin(a * 3);
          return [Math.cos(a) * k, Math.sin(a) * k * 0.8];
        };
      for (let i = 0; i < n; i++) {
        const a = q(i),
          b = q(i + 1),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        P.push([Y3.kut(l + 2, 22, 5, (a[0] + b[0]) / 2, -10, (a[1] + b[1]) / 2, -Math.atan2(b[1] - a[1], b[0] - a[0])), '#3c3936']);
        P.push(...mazgal(a[0], a[1], b[0], b[1], 12, '#45413d'));
        P.push([Y3.sil(9, 10, 28, 12, a[0], -10, a[1]), '#46423e'], [Y3.sil(9.8, 9, 2, 12, a[0], 17, a[1]), '#38352f']);
      }
      return P;
    },
  },
  atakule: {
    r: 34,
    top: 126,
    f: () => [
      [Y3.kut(52, 16, 40, 0, -5, 0), '#cfd3d4'],
      [Y3.kut(52.4, 3, 40.4, 0, 4, 0), CM],
      [Y3.sil(3.4, 4.6, 92, 14, 0, 8, 0), '#d6d3cb'],
      [
        Y3.lat(
          [
            [3.4, 88],
            [12, 97],
            [13, 101],
            [13, 106],
            [11, 109],
            [0, 113],
          ],
          24,
        ),
        '#5d7f95',
      ],
      [Y3.sil(13.3, 13.3, 1.4, 24, 0, 101, 0), '#e8e8e4'],
      [Y3.sil(0.3, 0.8, 16, 6, 0, 111, 0), '#d8dadc'],
    ],
  },
  anit: {
    r: 105,
    top: 30,
    tepe: 22,
    f: () => {
      const P = [
        [Y3.kut(190, 8, 120, 0, -8, 0), '#d2c6a6'],
        [Y3.kut(82, 4, 62, 0, 0, -18), '#dccfae'],
        [Y3.kut(46, 21, 30, 0, 4, -18), '#d9cba6'],
        [Y3.kut(64, 4, 50, 0, 21, -18), '#e2d6b6'],
        [Y3.kut(40, 5, 28, 0, 25, -18), '#d9cba6'],
        [Y3.sil(0.3, 0.4, 32, 6, 60, 0, 40), '#e8e8e8'],
        [Y3.kut(12, 7, 0.3, 66, 24.4, 40), '#c8202f'],
      ];
      for (let k = 0; k < 8; k++) for (const z of [-41, 5]) P.push([Y3.kut(2.6, 17, 2.6, -28 + k * 8, 4, z), '#e4d9bc']);
      for (let k = 1; k < 5; k++) for (const x of [-30, 30]) P.push([Y3.kut(2.6, 17, 2.6, x, 4, -41 + k * 9.2), '#e4d9bc']);
      for (let k = 0; k < 5; k++) P.push([Y3.kut(50 - k * 2, 0.8, 2, 0, k * 0.8, 22 - k * 1.6), '#e8dfc6']);
      for (const x of [-84, 84]) P.push([Y3.kut(14, 14, 14, x, -4, 44), '#dccfae'], [Y3.kon(11, 5, 4, x, 10, 44), '#a89a74']);
      return P;
    },
  },
  saat: {
    r: 34,
    ic: 34,
    top: 30,
    f: () => {
      const P = [
        [Y3.sil(24, 26, 6, 8, 0, -5, 0), '#d8d2c2'],
        [Y3.sil(6, 6.6, 7, 8, 0, 1, 0), MR],
        [Y3.sil(2.6, 3.4, 12, 8, 0, 8, 0), MR],
        [Y3.sil(3.4, 2.6, 1, 8, 0, 20, 0), TS2],
        [Y3.sil(2, 2.4, 4.6, 8, 0, 21, 0), MR],
        [Y3.kub(2.4, 0, 25.6, 0, 1.1, 10), '#5b6d7b'],
        [Y3.sil(0.1, 0.2, 2.4, 5, 0, 28, 0), AT],
      ];
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4,
          c = Math.cos(a) * 7.4,
          s = Math.sin(a) * 7.4;
        P.push([Y3.sil(1.6, 1.8, 6.4, 8, c, 1, s), MR], [Y3.kub(1.9, c, 7.4, s, 1.1, 8), '#5b6d7b']);
        P.push([Y3.kut(0.3, 2.2, 2.2, Math.cos(a - Math.PI / 4) * 2.7, 16.4, Math.sin(a - Math.PI / 4) * 2.7, -a + Math.PI / 4), '#f6f4ee']);
      }
      for (let k = 0; k < 10; k++)
        P.push(
          [Y3.sil(0.25, 0.4, 9, 5, -40 + k * 9, 0, 9 + (k % 2) * 3), '#7a5a3a'],
          [Y3.kub(3, -40 + k * 9, 8.4, 9 + (k % 2) * 3, 0.5, 7), '#3f6a34'],
        );
      return P;
    },
  },
  selale: {
    r: 40,
    ic: 0,
    su: 1,
    top: 45,
    duz: 0,
    f: (o) => {
      // falezden denize dökülen şelale: falezin yüksekliğine göre
      const h = Math.max(12, o.h),
        F = [],
        k = [];
      for (let i = 0; i < 7; i++) {
        const x = -13 + i * 4.2,
          d = 5 + 2.5 * Math.sin(i * 2.1);
        F.push([
          [x, h + 0.6, -26],
          [x, h + 0.4, d - 4],
          [x + 4, h + 0.4, d - 4],
          [x + 4, h + 0.6, -26],
        ]);
        F.push([
          [x, h + 0.4, d - 4],
          [x - 0.3, h * 0.55, d],
          [x + 4.3, h * 0.55, d],
          [x + 4, h + 0.4, d - 4],
        ]);
        F.push([
          [x - 0.3, h * 0.55, d],
          [x - 1, -1, d + 4],
          [x + 5, -1, d + 4],
          [x + 4.3, h * 0.55, d],
        ]);
      }
      for (let i = 0; i < 9; i++) k.push([Y3.kub(4 + (i % 3) * 2, -20 + i * 5, -1, 11 + (i % 2) * 4, 0.5, 8), '#eef6f6']);
      return [[Y3.yuz(F), '#f4fafa'], ...k];
    },
  },
  yivli: {
    r: 34,
    top: 42,
    f: () => {
      const P = [
        [Y3.kut(7, 11, 7, 0, -5, 0), TS],
        [Y3.sil(2.8, 3.2, 22, 8, 0, 6, 0), '#a5583c'],
        [Y3.sil(3.6, 2.6, 1.6, 12, 0, 28, 0), TS2],
        [Y3.sil(1.7, 1.9, 6, 10, 0, 29, 0), '#a5583c'],
        [Y3.kon(2.1, 6, 10, 0, 35, 0), '#66757e'],
        [Y3.kut(26, 13, 18, 20, -5, 4), TS],
      ];
      for (let k = 0; k < 8; k++) P.push([Y3.sil(0.95, 1.1, 22, 6, Math.cos((k / 8) * TAU) * 2.7, 6, Math.sin((k / 8) * TAU) * 2.7), '#b4654a']);
      for (let k = 0; k < 6; k++) P.push([Y3.kub(4, 12 + (k % 3) * 8, 8, k < 3 ? 0 : 8.4, 0.7, 10), KR]);
      return P;
    },
  },
  // yük limanı: rıhtım, vinçler, konteynerler, dalgakıran
  liman: {
    r: 150,
    ic: 10,
    su: 1,
    duz: 0,
    top: 60,
    f: () => {
      const P = [
          [Y3.kut(300, 12, 90, 0, -9.4, -30), BT],
          [Y3.kut(300, 0.4, 88, 0, 2.6, -30), '#8e8d88'],
          [Y3.kut(24, 9, 300, 170, -6, 110), '#7a756c'],
          [Y3.kut(180, 9, 24, 90, -6, 250), '#7a756c'],
          [Y3.sil(2, 2.6, 12, 8, 4, 2, 250), '#c8241c'],
          [Y3.kut(60, 14, 26, -100, 2, -52), '#c9ced2'],
          [Y3.kut(60.4, 2, 26.4, -100, 13, -52), '#2c6ea0'],
        ],
        r = mulberry32(5);
      for (let i = 0; i < 11; i++)
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 1 + Math.floor(r() * 3); k++)
            P.push([Y3.kut(12, 2.5, 2.6, -40 + i * 14, 3 + k * 2.6, -58 + j * 5), KAP[Math.floor(r() * 7)]]);
      for (const x of [-90, -20, 60]) P.push(...vinc(x, 4, Math.PI));
      return P;
    },
  },
  // küçük yat limanı
  liman2: {
    r: 90,
    ic: 0,
    su: 1,
    duz: 0,
    top: 18,
    f: () => {
      const P = [
          [Y3.kut(150, 7, 16, 0, -5, -6), TS2],
          [Y3.kut(9, 7, 110, -76, -5, 48), '#8d8678'],
          [Y3.kut(90, 7, 9, -36, -5, 104), '#8d8678'],
          [Y3.sil(1.6, 2, 9, 8, 8, 1, 104), '#f4f2ec'],
          [Y3.kon(2.2, 2.4, 8, 8, 10, 104), '#3a7a4a'],
        ],
        r = mulberry32(8);
      for (const x of [-40, 0, 40]) P.push([Y3.kut(3, 1, 62, x, 0.3, 32), '#9a7a54']);
      for (const x of [-40, 0, 40])
        for (let k = 0; k < 6; k++)
          for (const s of [-1, 1]) {
            const l = 9 + r() * 9,
              cx = x + s * (3 + l / 2),
              z = 10 + k * 9.4;
            P.push([Y3.kut(l, 2.2, 3.4, cx, -0.2, z), '#fafafa'], [Y3.kut(l * 0.4, 1.7, 2.6, cx, 2, z), r() < 0.5 ? '#26323c' : '#f3f3f0']);
            if (r() < 0.6) P.push([Y3.sil(0.1, 0.14, 13 + r() * 5, 4, cx, 2, z), '#d8d8d4']);
          }
      return P;
    },
  },
  cifte: {
    r: 46,
    top: 34,
    f: () => [
      [Y3.kut(42, 15, 56, 0, -5, 0), '#a08a68'],
      [Y3.kut(26, 0.6, 40, 0, 9.8, 0), '#7d6c50'],
      [Y3.kut(16, 24, 6, 0, -5, -29), '#8f7a5a'],
      [Y3.kut(6, 13, 0.6, 0, 0, -32.2), '#2a241c'],
      ...[-6, 6].flatMap((x) => [
        [Y3.sil(2.1, 2.3, 13, 12, x, 18, -28), '#a5583c'],
        [Y3.sil(2.7, 2.1, 1.2, 12, x, 30, -28), '#3f7f86'],
        [Y3.sil(1.6, 1.6, 2, 10, x, 31, -28), '#a5583c'],
      ]),
      [Y3.sil(8, 8.4, 14, 12, 0, 3, 33), '#a08a68'],
      [Y3.kon(9, 10, 12, 0, 17, 33), '#7f6d50'],
    ],
  },
  kayak: {
    r: 80,
    top: 88,
    f: () => {
      const P = [],
        rampa = (z, h, l, w) => {
          const c = (u) => [l * 0.5 - u * l, h * Math.pow(1 - u, 2.1) + 4 * u];
          for (let i = 0; i < 10; i++) {
            const a = c(i / 10),
              b = c((i + 1) / 10);
            P.push([Y3.cub([a[0], a[1], z], [b[0], b[1], z], w, 2), i % 2 ? '#eef2f4' : '#e3e9ec']);
          }
          P.push(
            [Y3.kut(9, h + 13, 12, l * 0.5 + 4, -5, z), '#c9ced2'],
            [Y3.kut(13, 7, 17, l * 0.5 + 4, h + 4, z), CM],
            [Y3.kut(13.4, 1.4, 17.4, l * 0.5 + 4, h + 11, z), '#c8202f'],
          );
          for (const u of [0.25, 0.5]) {
            const p = c(u);
            P.push([Y3.cub([p[0], -5, z], [p[0], p[1], z], 3), BT]);
          }
        };
      rampa(-18, 74, 120, 6);
      rampa(18, 52, 90, 5);
      return P;
    },
  },
  kumbet: {
    r: 26,
    top: 26,
    f: () => [
      [Y3.kut(20, 8, 20, 0, -5, 0), '#a8987a'],
      [Y3.sil(7.4, 7.6, 11, 12, 0, 3, 0), '#b8a684'],
      [Y3.sil(8.2, 7.4, 1.2, 12, 0, 13.4, 0), '#9c8b69'],
      [Y3.kon(8, 11, 12, 0, 14.6, 0), '#8f7e5e'],
      [Y3.kut(3, 6, 0.6, 0, 3, -7.6), '#2a241c'],
    ],
  },
  mevlana: {
    r: 62,
    top: 46,
    f: () => {
      const P = [
        [Y3.kut(70, 14, 44, 0, -5, 0), TS],
        [Y3.kut(26, 20, 24, -14, -5, -6), TS],
        [Y3.sil(8.6, 8.8, 14, 20, -14, 14, -6), '#1f8f86'],
        [Y3.sil(9.4, 8.6, 1.2, 20, -14, 27.4, -6), '#17706a'],
        [Y3.kon(9, 16, 20, -14, 28.6, -6), '#23a598'],
        [Y3.sil(0.2, 0.3, 4, 5, -14, 44, -6), AT],
        [Y3.kub(9, 10, 9, -4, 0.8), KR],
        [Y3.kub(9, 26, 9, -4, 0.8), KR],
      ];
      for (let k = 0; k < 8; k++) P.push([Y3.kub(3.4, -30 + k * 8.6, 9, 17, 0.8, 8), KR]);
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU;
        P.push([Y3.sil(0.8, 0.8, 13.4, 5, -14 + Math.cos(a) * 8.7, 14, -6 + Math.sin(a) * 8.7), '#28b0a4']);
      }
      P.push(...minare(-36, 24, 44));
      return P;
    },
  },
  uchisar: {
    r: 95,
    top: 74,
    tepe: 18,
    f: () => {
      const r = mulberry32(21),
        P = [],
        C = ['#cdb287', '#d9c096', '#bfa479'];
      const kaya = (x, z, R, h, n) => {
        const g = new GX.T.CylinderGeometry(R * 0.34, R, h, 9, 5).toNonIndexed(),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const k = 1 + (nz(p.getX(i) * 0.09 + x + 20, p.getZ(i) * 0.09 + p.getY(i) * 0.11 + 20) - 0.5) * 0.75;
          p.setX(i, p.getX(i) * k);
          p.setZ(i, p.getZ(i) * k);
        }
        g.computeVertexNormals();
        P.push([g.translate(x, h / 2 - 8, z), C[n % 3]]);
        for (let k = 0; k < 14; k++) {
          const a = r() * TAU,
            y = r() * h * 0.75,
            q = lerp(R, R * 0.34, (y + 8) / h) * 0.97;
          P.push([Y3.kut(2.4, 2.6, 1.8, x + Math.cos(a) * q, y, z + Math.sin(a) * q, -a), '#3a2c1c']);
        }
      };
      kaya(0, 0, 44, 82, 0);
      kaya(-34, 12, 28, 52, 1);
      kaya(36, -10, 30, 58, 2);
      kaya(18, 34, 22, 36, 1);
      kaya(-20, -34, 20, 30, 0);
      return P;
    },
  },
  degirmen: {
    r: 60,
    top: 20,
    tepe: 16,
    f: () => {
      const P = [];
      for (let k = 0; k < 5; k++) {
        const x = -46 + k * 23,
          z = (k % 2) * 14 - 7;
        P.push([Y3.sil(3.6, 4.2, 14, 14, x, -4, z), '#fbfaf6'], [Y3.kon(4.6, 4, 14, x, 10, z), '#8a6f4c']);
        for (let j = 0; j < 4; j++) {
          const a = (j / 4) * TAU + k,
            c = Math.cos(a),
            s = Math.sin(a);
          P.push([Y3.cub([x, 9.4, z - 5], [x + c * 8, 9.4 + s * 8, z - 5], 0.3), '#5a4632']);
          P.push([
            Y3.yuz([
              [
                [x + c * 2, 9.4 + s * 2, z - 5.1],
                [x + c * 8, 9.4 + s * 8, z - 5.1],
                [x + c * 8 - s * 2.2, 9.4 + s * 8 + c * 2.2, z - 5.1],
                [x + c * 2 - s * 2.2, 9.4 + s * 2 + c * 2.2, z - 5.1],
              ],
            ]),
            '#f2ece0',
          ]);
        }
      }
      return P;
    },
  },
  bigben: {
    r: 130,
    top: 98,
    f: () => {
      const c = '#b99a62',
        P = [
          [Y3.kut(210, 24, 60, 20, -5, 0), c],
          [
            Y3.yuz([
              [
                [-85, 19, -30],
                [-85, 31, 0],
                [125, 31, 0],
                [125, 19, -30],
              ],
              [
                [-85, 19, 30],
                [125, 19, 30],
                [125, 31, 0],
                [-85, 31, 0],
              ],
            ]),
            '#59636a',
          ],
          [Y3.kut(13, 62, 13, -96, -5, 0), c],
          [Y3.kut(15, 12, 15, -96, 57, 0), '#c9ab72'],
          [Y3.kut(11, 6, 11, -96, 69, 0), c],
          [Y3.kon(8.6, 21, 4, -96, 75, 0).rotateY(0), '#59636a'],
          [Y3.kut(22, 78, 22, 118, -5, -14), c],
          [Y3.sil(8, 10, 26, 8, 20, 24, 0), c],
          [Y3.kon(8, 20, 8, 20, 50, 0), '#59636a'],
        ];
      for (const [x, z, r] of [
        [-96, -7.7, 0],
        [-96, 7.7, 0],
        [-103.7, 0, 1],
        [-88.3, 0, 1],
      ])
        P.push([
          new GX.T.CylinderGeometry(5, 5, 0.6, 20)
            .rotateX(Math.PI / 2)
            .rotateY(r ? Math.PI / 2 : 0)
            .translate(x, 63, z),
          '#f6f2e2',
        ]);
      for (const a of [-9, 9]) for (const b of [-9, 9]) P.push([Y3.kon(2, 11, 4, 118 + a, 73, -14 + b), '#59636a']);
      for (let k = 0; k < 19; k++) for (const z of [-30.3, 30.3]) P.push([Y3.kut(3, 15, 0.4, -78 + k * 10.6, 1, z), CM]);
      return P;
    },
  },
  carkulu: {
    r: 80,
    ic: 20,
    top: 136,
    f: () => {
      const P = [
        [Y3.tor(60, 1.1, 0, 70, 0, 'z', TAU, 56), '#eef2f4'],
        [Y3.tor(56, 0.6, 0, 70, 0, 'z', TAU, 48), '#dfe5e8'],
        [new GX.T.CylinderGeometry(3, 3, 14, 12).rotateX(Math.PI / 2).translate(0, 70, 0), CL],
        [Y3.cub([-32, -4, 18], [0, 70, 5], 2.4), '#eef2f4'],
        [Y3.cub([32, -4, 18], [0, 70, 5], 2.4), '#eef2f4'],
        [Y3.cub([-32, -4, -18], [0, 70, -5], 2.4), '#eef2f4'],
        [Y3.cub([32, -4, -18], [0, 70, -5], 2.4), '#eef2f4'],
        [Y3.kut(90, 8, 34, 0, -7, 0), BT],
      ];
      for (let k = 0; k < 28; k++) {
        const a = (k / 28) * TAU,
          c = Math.cos(a),
          s = Math.sin(a);
        P.push(
          [Y3.cub([0, 70, 0], [c * 60, 70 + s * 60, 0], 0.35), '#cfd8dc'],
          [new GX.T.SphereGeometry(2.6, 8, 6).scale(1, 0.8, 1.5).translate(c * 63.4, 70 + s * 63.4, 0), '#4d6f86'],
        );
      }
      return P;
    },
  },
  kulekopru: {
    r: 135,
    top: 66,
    duz: 0,
    f: () => {
      const c = '#cbbf9e',
        P = [
          [Y3.kut(74, 2.4, 16, 0, 9, 0), '#5c86a8'],
          [Y3.kut(62, 3, 3, 0, 42, -5), '#5c86a8'],
          [Y3.kut(62, 3, 3, 0, 42, 5), '#5c86a8'],
          [Y3.kut(110, 2.4, 16, 88, 9, 0), '#5c86a8'],
          [Y3.kut(110, 2.4, 16, -88, 9, 0), '#5c86a8'],
        ];
      for (const s of [-1, 1]) {
        const x = s * 38;
        P.push(
          [Y3.kut(22, 20, 34, x, -12, 0), BT],
          [Y3.kut(14, 44, 18, x, 8, 0), c],
          [
            Y3.yuz(
              [
                [
                  [x - 7, 52, -9],
                  [x, 66, 0],
                  [x + 7, 52, -9],
                ],
                [
                  [x + 7, 52, -9],
                  [x, 66, 0],
                  [x + 7, 52, 9],
                ],
                [
                  [x + 7, 52, 9],
                  [x, 66, 0],
                  [x - 7, 52, 9],
                ],
                [
                  [x - 7, 52, 9],
                  [x, 66, 0],
                  [x - 7, 52, -9],
                ],
              ].map((f) => f.slice().reverse()),
            ),
            '#5b6770',
          ],
        );
        for (const a of [-7, 7])
          for (const b of [-9, 9]) P.push([Y3.sil(1.5, 1.5, 48, 6, x + a, 8, b), c], [Y3.kon(1.8, 8, 6, x + a, 56, b), '#5b6770']);
        for (const z of [-7, 7])
          for (let k = 0; k < 6; k++) {
            const u = k / 6,
              w = (k + 1) / 6,
              h = (t) => 12 + 30 * (1 - t) ** 2;
            P.push([Y3.cub([s * (45 + u * 84), h(u), z], [s * (45 + w * 84), h(w), z], 1.4), '#7fa6c4']);
          }
        P.push([Y3.kut(10, 26, 18, s * 132, -8, 0), c]);
      }
      return P;
    },
  },
  eyfel: {
    r: 78,
    top: 330,
    f: () => {
      const P = [],
        c = '#6d5640',
        w = (y) =>
          y < 57 ? lerp(62, 34, Math.pow(y / 57, 0.8)) : y < 115 ? lerp(34, 19, (y - 57) / 58) : 19 * Math.pow(1 - (y - 115) / 190, 1.7) + 2.2,
        i = (y) => (y < 57 ? w(y) - lerp(25, 15, y / 57) : y < 115 ? w(y) - lerp(15, 10, (y - 57) / 58) : 0),
        Y = [0, 14, 28, 42, 57, 72, 86, 100, 115, 132, 150, 170, 192, 216, 242, 276];
      for (let k = 0; k < Y.length - 1; k++) {
        const a = Y[k],
          b = Y[k + 1],
          A = w(a),
          B = w(b),
          q = a < 115 ? 2.4 : 1.5;
        for (const sx of [-1, 1])
          for (const sz of [-1, 1]) {
            P.push([Y3.cub([sx * A, a, sz * A], [sx * B, b, sz * B], q), c]);
            if (a < 115) {
              const C = i(a),
                D = i(b);
              P.push(
                [Y3.cub([sx * C, a, sz * A], [sx * D, b, sz * B], q * 0.8), c],
                [Y3.cub([sx * A, a, sz * C], [sx * B, b, sz * D], q * 0.8), c],
                [Y3.cub([sx * C, a, sz * C], [sx * D, b, sz * D], q * 0.8), c],
              );
              P.push(
                [Y3.cub([sx * A, a, sz * A], [sx * D, b, sz * B], 1), c],
                [Y3.cub([sx * C, a, sz * A], [sx * B, b, sz * B], 1), c],
                [Y3.cub([sx * A, a, sz * A], [sx * B, b, sz * D], 1), c],
                [Y3.cub([sx * A, a, sz * C], [sx * B, b, sz * B], 1), c],
              );
            }
          }
        if (a >= 115)
          for (const s of [-1, 1])
            P.push(
              [Y3.cub([-A, a, s * A], [B, b, s * B], 0.8), c],
              [Y3.cub([A, a, s * A], [-B, b, s * B], 0.8), c],
              [Y3.cub([s * A, a, -A], [s * B, b, B], 0.8), c],
              [Y3.cub([s * A, a, A], [s * B, b, -B], 0.8), c],
            );
      }
      P.push(
        [Y3.kut(74, 5, 74, 0, 56, 0), '#7b6249'],
        [Y3.kut(44, 4, 44, 0, 114, 0), '#7b6249'],
        [Y3.kut(10, 7, 10, 0, 276, 0), '#7b6249'],
        [Y3.sil(0.4, 1.4, 44, 6, 0, 283, 0), c],
      );
      for (const [x, z, r] of [
        [0, 58, 0],
        [0, -58, 0],
        [58, 0, 1],
        [-58, 0, 1],
      ])
        P.push([
          Y3.tor(37, 1.6, 0, 12, 0, 'z', Math.PI, 18)
            .rotateY(r ? Math.PI / 2 : 0)
            .translate(x * 0.88, 0, z * 0.88),
          c,
        ]);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push([Y3.kut(27, 8, 27, sx * 50, -7, sz * 50), TS]);
      return P;
    },
  },
  zafer: {
    r: 40,
    top: 50,
    f: () => [
      [Y3.kut(14, 33, 22, -15.5, -4, 0), TS],
      [Y3.kut(14, 33, 22, 15.5, -4, 0), TS],
      [Y3.kut(45, 17, 22, 0, 29, 0), TS],
      [Y3.kut(47, 2, 24, 0, 41, 0), TS2],
      [Y3.kut(17, 29, 0.6, 0, 0, 8), '#4a4336'],
      [Y3.sil(34, 34, 5, 24, 0, -4.4, 0), '#b9b3a4'],
    ],
  },
  notre: {
    r: 62,
    top: 74,
    f: () => {
      const c = '#c9bfa6',
        P = [
          [Y3.kut(78, 34, 26, 4, -5, 0), c],
          [Y3.kut(20, 34, 46, 14, -5, 0), c],
          [
            Y3.yuz([
              [
                [-35, 29, -13],
                [-35, 41, 0],
                [43, 41, 0],
                [43, 29, -13],
              ],
              [
                [-35, 29, 13],
                [43, 29, 13],
                [43, 41, 0],
                [-35, 41, 0],
              ],
            ]),
            '#5b6770',
          ],
          [Y3.kut(13, 58, 13, -41, -5, -10), c],
          [Y3.kut(13, 58, 13, -41, -5, 10), c],
          [Y3.kon(8, 19, 4, -41, 53, -10), '#5b6770'],
          [Y3.kon(8, 19, 4, -41, 53, 10), '#5b6770'],
          [Y3.kon(2.4, 26, 6, 14, 40, 0), '#5b6770'],
          [new GX.T.CylinderGeometry(4.4, 4.4, 0.5, 20).rotateZ(Math.PI / 2).translate(-47.8, 26, 0), '#33506a'],
        ];
      for (let k = 0; k < 7; k++)
        for (const s of [-1, 1])
          P.push([Y3.kut(1.6, 22, 5, -26 + k * 10, -5, s * 16), c], [Y3.kut(3, 14, 0.5, -21 + k * 10, 8, s * 13.2), '#33506a']);
      return P;
    },
  },
  kolezyum: {
    r: 105,
    top: 50,
    f: () => [
      [halka([92, 76], 5, 4, 0, 40), '#c8b48a'],
      ...kemerler(40, [90, 74], 11, 3, '#cdbb92', 4),
      [halka([92, 76], 6, 3, 13, 40), '#c8b48a'],
      ...kemerler(40, [90, 74], 10, 16, '#c4b086', 4),
      [halka([92, 76], 6, 3, 26, 40), '#c8b48a'],
      ...kemerler(40, [90, 74], 9, 29, '#cdbb92', 4).slice(6, 30),
      [halka([84, 68], 22, 1, 25, 40), '#b09a72'],
      [halka([62, 46], 20, 1, 12, 40), '#a48e68'],
      [Y3.sil(48, 48, 1, 32, 0, 0.6, 0).scale(1, 1, 0.72), '#c9b083'],
      [Y3.sil(96, 98, 5, 40, 0, -4.4, 0).scale(1, 1, 0.84), '#b9a883'],
    ],
  },
  kubbe: {
    r: 96,
    top: 134,
    f: () => {
      const P = [
        [Y3.kut(110, 48, 60, 0, -5, 0), TS],
        [Y3.kut(50, 48, 110, 14, -5, 0), TS],
        [Y3.sil(21, 22, 22, 24, 14, 43, 0), MR],
        [Y3.kub(21, 14, 65, 0, 1.35, 24), '#7d8f98'],
        [Y3.sil(3.4, 4, 12, 10, 14, 92, 0), MR],
        [Y3.kon(3.6, 11, 10, 14, 104, 0), '#7d8f98'],
        [Y3.kut(5, 50, 74, -55, -5, 0), MR],
      ];
      for (let k = 0; k < 16; k++) P.push([Y3.sil(1.2, 1.2, 18, 6, 14 + Math.cos((k / 16) * TAU) * 22, 45, Math.sin((k / 16) * TAU) * 22), MR]);
      for (let k = 0; k < 8; k++) P.push([Y3.sil(1.6, 1.8, 30, 8, -59, -2, -31 + k * 8.8), MR]);
      for (const s of [-1, 1])
        for (let k = 0; k < 20; k++) {
          const a = (k / 20) * Math.PI * 0.8 + 0.35;
          P.push([Y3.sil(1.3, 1.5, 14, 6, -92 - Math.sin(a) * 44 + 30, -4, s * (18 + Math.cos(a) * -44 + 40)), MR]);
        }
      for (const s of [-1, 1]) P.push([Y3.kub(8, 36, 43, s * 30, 1.2, 12), '#7d8f98']);
      return P;
    },
  },
  akropol: {
    r: 105,
    top: 24,
    tepe: 85,
    f: () => {
      const c = '#e6d8b4',
        P = [];
      const g = new GX.T.CylinderGeometry(92, 112, 60, 22, 3).scale(1, 1, 0.72).toNonIndexed(),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = p.getY(i) > 29 ? 1 : 1 + (nz(p.getX(i) * 0.05 + 30, p.getZ(i) * 0.05 + p.getY(i) * 0.08 + 30) - 0.5) * 0.3;
        p.setXYZ(i, p.getX(i) * k, p.getY(i) - 31, p.getZ(i) * k);
      }
      g.computeVertexNormals();
      P.push([g, '#a89878']);
      for (let k = 0; k < 3; k++) P.push([Y3.kut(74 - k * 2, 1, 36 - k * 2, 0, -1 + k, 0), c]);
      for (let k = 0; k < 17; k++) for (const z of [-15, 15]) P.push([Y3.sil(0.8, 1, 10.4, 8, -33.6 + k * 4.2, 2, z), c]);
      for (let k = 1; k < 7; k++) for (const x of [-33.6, 33.6]) P.push([Y3.sil(0.8, 1, 10.4, 8, x, 2, -15 + k * 4.3), c]);
      P.push([Y3.kut(46, 10, 20, 0, 2, 0), '#d8c9a2'], [Y3.kut(71, 3, 33, 0, 12.4, 0), c]);
      P.push([
        Y3.yuz([
          [
            [-35.5, 15.4, -16.5],
            [-35.5, 15.4, 16.5],
            [-35.5, 20.6, 0],
          ],
          [
            [35.5, 15.4, 16.5],
            [35.5, 15.4, -16.5],
            [35.5, 20.6, 0],
          ],
          [
            [-35.5, 15.4, -16.5],
            [-35.5, 20.6, 0],
            [-14, 20.6, 0],
            [-14, 15.4, -16.5],
          ],
          [
            [-35.5, 20.6, 0],
            [-35.5, 15.4, 16.5],
            [-14, 15.4, 16.5],
            [-14, 20.6, 0],
          ],
        ]),
        '#dccda6',
      ]);
      P.push([Y3.kut(22, 9, 13, -52, -1, 32), c], [Y3.kut(16, 9, 9, 58, -1, -30), c]);
      return P;
    },
  },
  alev: {
    r: 95,
    top: 190,
    tepe: 30,
    f: () => {
      const P = [];
      [
        [0, -46, 182, 0],
        [44, 34, 162, 2.1],
        [-44, 34, 148, 4.2],
      ].forEach(([x, z, h, a]) => {
        const g = new GX.T.SphereGeometry(1, 16, 14).toNonIndexed(),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const u = (p.getY(i) + 1) / 2,
            w = Math.sin(Math.PI * Math.pow(u * 0.92 + 0.08, 0.62)) * 21 + (u < 0.05 ? 6 : 0),
            r = Math.hypot(p.getX(i), p.getZ(i)) || 1,
            dx = u * u * 16;
          p.setXYZ(i, (p.getX(i) / r) * w * (r > 0.001 ? 1 : 0) + Math.cos(a) * dx, u * h - 4, (p.getZ(i) / r) * w * 0.66 + Math.sin(a) * dx);
        }
        g.computeVertexNormals();
        P.push([g.translate(x, 0, z), '#4f7f9c']);
        for (let k = 1; k < 9; k++) {
          const u = k / 10;
          P.push([
            Y3.sil(1, 1, 0.8, 16, 0, 0, 0)
              .scale(Math.sin(Math.PI * Math.pow(u * 0.92 + 0.08, 0.62)) * 21.2, 1, Math.sin(Math.PI * Math.pow(u * 0.92 + 0.08, 0.62)) * 14.1)
              .translate(x + Math.cos(a) * u * u * 16, u * h - 4, z + Math.sin(a) * u * u * 16),
            '#e8b060',
          ]);
        }
      });
      P.push([Y3.sil(88, 90, 7, 24, 0, -6, 0), '#c8c2b2']);
      return P;
    },
  },
  kizkule: {
    r: 22,
    top: 32,
    f: () => [
      [Y3.sil(8, 8.4, 34, 20, 0, -4, 0), '#b89a6c'],
      [Y3.kut(8, 34, 5, 10, -4, 0), '#ac8e60'],
      ...[4, 9, 14, 19, 24].map((y) => [Y3.sil(8.5, 8.5, 1, 20, 0, y, 0), '#9a7d52']),
      [Y3.sil(8.6, 8.2, 1.4, 20, 0, 29.4, 0), '#c8ac80'],
    ],
  },
  petrol: {
    r: 45,
    top: 66,
    su: 1,
    f: () => {
      const P = [
        [Y3.kut(48, 4, 40, 0, 14, 0), '#c9a020'],
        [Y3.kut(18, 12, 14, -14, 18, -10), '#eceae4'],
        [Y3.cub([14, 18, 10], [38, 42, 22], 1.6), '#c8202f'],
        [Y3.cub([38, 42, 22], [40, 48, 23], 2.6), '#ffb040'],
      ];
      for (const x of [-20, 20]) for (const z of [-16, 16]) P.push([Y3.sil(2.2, 2.2, 44, 8, x, -28, z), '#8a8f92']);
      for (const a of [-1, 1]) for (const b of [-1, 1]) P.push([Y3.cub([6 + a * 6, 18, b * 6], [6 + a * 1.4, 64, b * 1.4], 0.9), '#d8d8d4']);
      for (let k = 0; k < 6; k++) P.push([Y3.kut(11 - k * 1.5, 0.7, 11 - k * 1.5, 6, 22 + k * 7, 0), '#d8d8d4']);
      return P;
    },
  },
  burj: {
    r: 75,
    top: 560,
    f: () => {
      const P = [[Y3.sil(70, 72, 8, 24, 0, -6, 0), '#cfc8b8']],
        n = 13;
      for (let k = 0; k < n; k++) {
        const y0 = 2 + k * 34,
          w = 13 - k * 0.72;
        for (let j = 0; j < 3; j++) {
          const m = Math.floor((k + j) / 3),
            l = 46 - m * 10.5,
            a = (j / 3) * TAU + 0.3;
          if (l > 5)
            P.push(
              [Y3.kut(l, 34, w, Math.cos(a) * l * 0.5, y0, Math.sin(a) * l * 0.5, -a), k % 2 ? '#8fa7b6' : '#9db3c0'],
              [Y3.sil(w / 2, w / 2, 34, 10, Math.cos(a) * l, y0, Math.sin(a) * l), '#a9bcc7'],
            );
        }
        P.push([Y3.sil(8.4 - k * 0.3, 8.6 - k * 0.3, 34, 12, 0, y0, 0), '#b4c4cd']);
      }
      P.push([Y3.sil(2.4, 4.4, 60, 10, 0, 444, 0), '#c4d0d6'], [Y3.sil(0.4, 1.8, 56, 8, 0, 504, 0), '#dfe5e8']);
      return P;
    },
  },
  yelken: {
    r: 70,
    top: 236,
    su: 1,
    f: () => {
      const F = [],
        G = [],
        n = 14,
        c = (u) => [-34 + 62 * Math.pow(1 - u, 0.62) * 1.0, u * 190 + 6],
        P = [
          [Y3.sil(62, 66, 9, 24, 0, -4, 0), '#d8cdb4'],
          [Y3.sil(1, 2.4, 220, 8, -34, 4, 0), '#eef0f0'],
          [Y3.kut(8, 194, 24, -30, 4, 0), '#dfe5e8'],
          [Y3.sil(13, 13, 2, 20, -20, 196, 0), '#eef0f0'],
          [Y3.kut(120, 3, 10, 70, 0, 0), '#b9b3a4'],
        ];
      for (let i = 0; i < n; i++) {
        const a = c(i / n),
          b = c((i + 1) / n);
        for (const s of [-1, 1]) {
          const f = [
            [-30, a[1], s * 12],
            [a[0], a[1], s * 26 * (1 - (i / n) * 0.7)],
            [b[0], b[1], s * 26 * (1 - ((i + 1) / n) * 0.7)],
            [-30, b[1], s * 12],
          ];
          (i % 2 ? F : G).push(s > 0 ? f : f.slice().reverse());
        }
        const w = 26 * (1 - (i / n) * 0.7),
          v = 26 * (1 - ((i + 1) / n) * 0.7),
          m = [a[0] + 9 * (1 - i / n), a[1], 0],
          o = [b[0] + 9 * (1 - (i + 1) / n), b[1], 0];
        F.push([[a[0], a[1], w], m, o, [b[0], b[1], v]], [m, [a[0], a[1], -w], [b[0], b[1], -v], o]);
        P.push([Y3.cub([-34, a[1], 0], [a[0] + 9, a[1], 0], 1), '#eef0f0']);
      }
      P.push([Y3.yuz(F), '#f4f6f6'], [Y3.yuz(G), '#5f86a0']);
      return P;
    },
  },
  // palmiye biçimli yapay ada
  palmiye: {
    r: 1050,
    top: 32,
    su: 1,
    f: () => {
      const P = [],
        ks = '#e2d2aa',
        r = mulberry32(12),
        kol = (L, w) => {
          const F = [],
            K = [];
          for (let i = 0; i < L.length; i++) {
            const a = L[Math.max(0, i - 1)],
              b = L[Math.min(L.length - 1, i + 1)],
              l = Math.hypot(b[0] - a[0], b[1] - a[1]),
              n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
            K.push([
              [L[i][0] + n[0] * w, L[i][1] + n[1] * w],
              [L[i][0] - n[0] * w, L[i][1] - n[1] * w],
            ]);
          }
          for (let i = 0; i < K.length - 1; i++) {
            const [a, b] = K[i],
              [d, c] = K[i + 1],
              p = (q, y) => [q[0], y, q[1]];
            F.push(
              [p(a, 1.8), p(d, 1.8), p(c, 1.8), p(b, 1.8)],
              [p(a, -4), p(d, -4), p(d, 1.8), p(a, 1.8)],
              [p(b, 1.8), p(c, 1.8), p(c, -4), p(b, -4)],
            );
          }
          P.push([Y3.yuz(F), ks]);
        },
        ev = (x, z, ry) =>
          P.push(
            [Y3.kut(13, 7, 10, x, 1.6, z, ry), ['#f4ecd8', '#efe0c0', '#fbf6ea'][Math.floor(r() * 3)]],
            [Y3.kut(5, 0.6, 9, x + 9, 1.7, z, ry), r() < 0.5 ? '#3f7a3a' : '#5a8a44'],
          );
      kol(
        [
          [0, 1150],
          [0, 700],
          [0, 200],
          [0, -520],
        ],
        62,
      );
      for (let k = 0; k < 8; k++)
        for (const s of [-1, 1]) {
          const z0 = 420 - k * 125,
            len = 620 - Math.abs(k - 3) * 60,
            L = [];
          for (let i = 0; i <= 7; i++) {
            const u = i / 7,
              a = 0.12 + u * 1.05 - (k - 3) * 0.09;
            L.push([s * (50 + Math.cos(a) * len * u), z0 - Math.sin(a) * len * u * 0.62]);
          }
          kol(L, 26);
          for (let i = 1; i < 7; i++)
            for (const u of [0.25, 0.75])
              ev(lerp(L[i][0], L[i + 1] ? L[i + 1][0] : L[i][0], u), lerp(L[i][1], L[i + 1] ? L[i + 1][1] : L[i][1], u), r() * 3);
        }
      const H = [];
      for (let i = 0; i <= 26; i++) {
        const a = -0.35 + (i / 26) * (Math.PI + 0.7);
        H.push([Math.cos(a) * 960, 60 - Math.sin(a) * 960]);
      }
      kol(H, 38);
      for (let i = 2; i < 25; i++)
        if (i % 2) P.push([Y3.kut(46, 20 + r() * 8, 18, H[i][0], 1.6, H[i][1], Math.atan2(H[i][0], H[i][1] - 60)), '#e9d6b2']);
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) P.push([Y3.kut(24, 24 + r() * 8, 40, s * 40, 1.6, 1050 - i * 72), '#efe2c6']);
      return P;
    },
  },
  fiskiye: {
    r: 30,
    top: 262,
    su: 1,
    f: () => [
      [Y3.sil(18, 20, 6, 16, 0, -3, 0), MR],
      [Y3.sil(1.4, 2.6, 170, 10, 0, 2, 0), '#f6fbfc'],
      [
        Y3.lat(
          [
            [1.4, 150],
            [4, 180],
            [7.6, 216],
            [8.6, 238],
            [6, 252],
            [0, 258],
          ],
          14,
        ),
        '#fafdfd',
      ],
      [
        Y3.lat(
          [
            [2, 0],
            [3, 60],
            [7, 130],
            [9, 190],
            [7, 236],
            [9.6, 190],
            [12, 110],
            [10, 30],
            [8, 0],
          ],
          12,
          9,
          2,
          3,
        ),
        '#eef6f8',
      ],
    ],
  },
  saatkule: {
    r: 130,
    top: 420,
    f: () => {
      const c = '#d9c9a6',
        P = [
          [Y3.kut(230, 60, 90, 0, -6, 0), c],
          [Y3.kut(50, 230, 50, 0, 40, 0), c],
          [Y3.kut(56, 50, 56, 0, 262, 0), '#3f6f62'],
          [Y3.kut(46, 14, 46, 0, 312, 0), c],
          [
            Y3.lat(
              [
                [22, 326],
                [15, 346],
                [6, 366],
                [2.6, 392],
                [0, 398],
              ],
              16,
            ),
            '#cfae58',
          ],
          [Y3.tor(7, 1.1, 0, 408, 0, 'z', 5.2, 20).rotateY(0), AT],
        ];
      for (const [x, z, r] of [
        [0, 28.4, 0],
        [0, -28.4, 0],
        [28.4, 0, 1],
        [-28.4, 0, 1],
      ])
        P.push([
          new GX.T.CylinderGeometry(21, 21, 0.8, 28)
            .rotateX(Math.PI / 2)
            .rotateY(r ? Math.PI / 2 : 0)
            .translate(x, 287, z),
          '#f4fbf4',
        ]);
      for (const x of [-92, -52, 52, 92])
        P.push([Y3.kut(30, 170, 40, x, -6, 0), c], [Y3.kut(20, 14, 26, x, 164, 0), TS2], [Y3.kon(9, 16, 8, x, 178, 0), '#cfae58']);
      for (let k = 0; k < 17; k++) P.push([Y3.kut(51, 1.6, 51, 0, 50 + k * 12.6, 0), '#8d7f62']);
      return P;
    },
  },
  piramit: {
    r: 430,
    top: 150,
    f: () => {
      const P = [],
        pir = (x, z, w, h, c) => {
          const n = 16,
            K = [];
          for (let k = 0; k < n; k++) {
            const u = 1 - k / n;
            K.push([Y3.kut(w * u, h / n + (k ? 0 : 12), w * u, x, (k * h) / n - (k ? 0 : 12), z), k % 2 ? c : '#d3b57e']);
          }
          P.push(...K, [Y3.kon((w / n) * 0.72, h / n, 4, x, h - h / n + 0.2, z).rotateY(0), '#e4cfa0']);
        };
      pir(-150, 60, 230, 146, '#cfb077');
      pir(130, -110, 214, 136, '#c9a96f');
      pir(320, -300, 106, 65, '#cfb077');
      for (let k = 0; k < 3; k++) pir(-330 + k * 52, 250, 40, 26, '#c4a56c');
      P.push(
        [Y3.kut(56, 11, 17, 40, -3, 270), '#cdb07a'],
        [Y3.kut(30, 4, 5, 78, -3, 263), '#cdb07a'],
        [Y3.kut(30, 4, 5, 78, -3, 277), '#cdb07a'],
        [Y3.kut(10, 15, 11, 64, 6, 270), '#d6ba86'],
        [Y3.kon(10.5, 14, 4, 63, 8, 270), '#c4a46a'],
      );
      return P;
    },
  },
  renkli: {
    r: 58,
    top: 68,
    f: () => {
      const P = [[Y3.kut(60, 10, 50, 0, -5, 0), '#a83a2c']],
        K = [
          ['#2f7f5a', '#e8c040'],
          ['#2c5aa8', '#f2f2ec'],
          ['#c23a2a', '#e9c24a'],
          ['#3a8a4a', '#f0efe6'],
          ['#d06a28', '#2c5aa8'],
          ['#7a3a8a', '#e8c040'],
          ['#2f7fa0', '#c23a2a'],
          ['#b8902a', '#2f7f5a'],
        ],
        sogan = (x, z, r, y, h, a, b) => {
          P.push([Y3.sil(r * 0.8, r, h, 10, x, y, z), '#b04432'], [Y3.sil(r * 0.86, r * 0.86, 1.4, 10, x, y + h - 2, z), '#f0ece0']);
          const n = 12,
            pf = [
              [0.7, 0],
              [1.12, 0.45],
              [1.16, 0.85],
              [0.92, 1.35],
              [0.4, 1.85],
              [0.1, 2.3],
              [0, 2.6],
            ];
          for (let j = 0; j < 2; j++) {
            const F = [];
            for (let i = j; i < n; i += 2)
              for (let k = 0; k < pf.length - 1; k++) {
                const t = (i / n) * TAU,
                  u = ((i + 1) / n) * TAU,
                  q = (v, m) => [x + Math.cos(v) * pf[m][0] * r, y + h + pf[m][1] * r, z + Math.sin(v) * pf[m][0] * r];
                F.push([q(t, k), q(t, k + 1), q(u, k + 1), q(u, k)]);
              }
            P.push([Y3.yuz(F), j ? a : b]);
          }
          P.push([Y3.sil(0.15, 0.2, 4, 4, x, y + h + 2.5 * r, z), AT]);
        };
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        sogan(Math.cos(a) * 20, Math.sin(a) * 17, k % 2 ? 4 : 5.2, 5, k % 2 ? 15 : 21, ...K[k]);
      }
      P.push(
        [Y3.sil(6, 7.6, 26, 8, 0, 5, 0), '#a83a2c'],
        [Y3.kon(6.6, 22, 8, 0, 31, 0), '#8c2f24'],
        [Y3.kub(2.6, 0, 52, 0, 1.6, 10), AT],
        [Y3.sil(0.15, 0.2, 5, 4, 0, 56, 0), AT],
      );
      return P;
    },
  },
  yedikule: {
    r: 90,
    top: 196,
    f: () => {
      const c = '#d2c3a2',
        P = [
          [Y3.kut(140, 44, 40, 0, -5, 0), c],
          [Y3.kut(48, 96, 44, 0, -5, 0), c],
          [Y3.kut(36, 40, 34, 0, 91, 0), c],
          [Y3.kut(24, 22, 24, 0, 131, 0), c],
          [Y3.kon(10, 34, 8, 0, 153, 0), '#b8a67e'],
          [Y3.sil(0.3, 0.6, 14, 5, 0, 184, 0), AT],
        ];
      for (const x of [-62, 62]) P.push([Y3.kut(20, 70, 30, x, -5, 0), c], [Y3.kon(9, 18, 8, x, 65, 0), '#b8a67e']);
      for (const x of [-20, 20]) for (const z of [-18, 18]) P.push([Y3.kon(3, 14, 6, x, 91, z), '#b8a67e']);
      for (let k = 0; k < 11; k++) for (const z of [-22.3, 22.3]) P.push([Y3.kut(1.8, 76, 0.5, -20 + k * 4, 8, z), '#5c5644']);
      return P;
    },
  },
  empire: {
    r: 45,
    top: 442,
    f: () => {
      const c = '#c2b8a4',
        P = [
          [Y3.kut(78, 32, 54, 0, -5, 0), c],
          [Y3.kut(56, 90, 42, 0, 27, 0), c],
          [Y3.kut(42, 210, 34, 0, 117, 0), c],
          [Y3.kut(32, 24, 26, 0, 327, 0), c],
          [Y3.kut(20, 14, 18, 0, 351, 0), c],
          [Y3.sil(4, 6, 26, 10, 0, 365, 0), '#a9b4ba'],
          [Y3.sil(0.4, 1.6, 52, 8, 0, 390, 0), '#cfd6da'],
        ];
      for (let k = 0; k < 8; k++) for (const z of [-17.3, 17.3]) P.push([Y3.kut(2, 200, 0.6, -17.5 + k * 5, 122, z), '#59626a']);
      for (let k = 0; k < 6; k++) for (const x of [-21.3, 21.3]) P.push([Y3.kut(0.6, 200, 2, x, 122, -12.5 + k * 5), '#59626a']);
      return P;
    },
  },
  heykel: {
    r: 95,
    top: 95,
    f: () => {
      const c = '#6fa797';
      return [
        [Y3.sil(86, 92, 7, 10, 0, -5, 0), '#8f8a7c'],
        [Y3.sil(80, 80, 0.6, 10, 0, 2, 0), '#5a7a42'],
        [Y3.sil(27, 31, 10, 8, 0, 0, 0), '#b9ac90'],
        [Y3.kut(18, 34, 18, 0, 10, 0), '#c4b695'],
        [Y3.kut(21, 3, 21, 0, 38, 0), '#b9ac90'],
        [
          Y3.lat(
            [
              [7, 0],
              [6.2, 10],
              [5, 20],
              [4.4, 26],
              [2, 29.6],
              [0, 30],
            ],
            12,
            0,
            44,
            0,
          ),
          c,
        ],
        [new GX.T.SphereGeometry(2.5, 10, 8).translate(0, 75.6, 0), c],
        [Y3.sil(2.7, 2.4, 1, 10, 0, 76.6, 0), c],
        ...[-60, -30, 0, 30, 60].map((d) => [
          Y3.cub([Math.sin(d * RAD) * 2, 77 + Math.cos(d * RAD) * 2, 0], [Math.sin(d * RAD) * 5.6, 77 + Math.cos(d * RAD) * 5.6, 0], 0.4),
          c,
        ]),
        [Y3.cub([3, 69, 0], [6.4, 84, 1], 2.2), c],
        [Y3.sil(1.3, 0.8, 3, 8, 6.6, 84, 1), AT],
        [new GX.T.SphereGeometry(1.4, 8, 6).scale(1, 1.4, 1).translate(6.6, 88.4, 1), '#ffd070'],
        [Y3.cub([-3, 68, 1], [-5.4, 60, 4], 2), c],
        [Y3.kut(4, 6, 1, -5, 58, 5), c],
      ];
    },
  },
  sivri: {
    r: 34,
    top: 262,
    f: () => [
      [Y3.kon(38, 262, 4, 0, -3, 0).rotateY(Math.PI / 4), '#dcd8cc'],
      ...Array.from({ length: 14 }, (_, k) => [
        Y3.sil((1 - (k * 14 + 18) / 262) * 38 + 0.3, (1 - (k * 14 + 12) / 262) * 38 + 0.3, 5, 4, 0, 10 + k * 14, 0).rotateY(Math.PI / 4),
        '#6f7f88',
      ]),
      [Y3.kut(4, 90, 18, 14, 60, 0), '#dcd8cc'],
      [Y3.kut(4, 90, 18, -14, 60, 0), '#dcd8cc'],
    ],
  },
  sekertepe: {
    r: 300,
    top: 372,
    su: 1,
    f: () => {
      const kaya = (x, z, R, h, sz) => {
        const g = new GX.T.SphereGeometry(1, 26, 18, 0, TAU, 0, Math.PI / 2).toNonIndexed(),
          p = g.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const a = Math.atan2(p.getZ(i), p.getX(i)),
            u = p.getY(i),
            k = 1 + (nz(Math.cos(a) * 2.4 + x + 30, Math.sin(a) * 2.4 + u * 3 + 30) - 0.5) * 0.24;
          p.setXYZ(i, p.getX(i) * R * k, Math.pow(u, 0.8) * h - 14, p.getZ(i) * R * k * sz);
        }
        g.computeVertexNormals();
        const N = g.attributes.normal,
          n = p.count,
          C = [[], []];
        for (let i = 0; i < n; i += 3) C[(N.getY(i) + N.getY(i + 1) + N.getY(i + 2)) / 3 > 0.66 || p.getY(i) < 34 ? 1 : 0].push(i);
        return C.map((L, j) => {
          const q = new GX.T.BufferGeometry(),
            P = new Float32Array(L.length * 9),
            M = new Float32Array(L.length * 9);
          L.forEach((i, k) => {
            for (let m = 0; m < 9; m++) {
              P[k * 9 + m] = p.array[i * 3 + m];
              M[k * 9 + m] = N.array[i * 3 + m];
            }
          });
          q.setAttribute('position', new GX.T.BufferAttribute(P, 3));
          q.setAttribute('normal', new GX.T.BufferAttribute(M, 3));
          return [q.translate(x, 0, z), j ? '#3d6231' : '#8a7f72'];
        });
      };
      return [
        ...kaya(0, 0, 150, 386, 0.82),
        ...kaya(-230, 30, 130, 190, 1),
        [Y3.kut(26, 8, 16, 0, 366, 0), '#eceae4'],
        [Y3.kut(26, 8, 16, -230, 172, 30), '#eceae4'],
        [Y3.cub([-222, 178, 30], [-8, 371, 0], 0.7), '#2a2e32'],
        [Y3.kut(5, 4, 4, -110, 277, 14), '#c8a020'],
      ];
    },
  },
  tepeheykel: {
    r: 190,
    top: 306,
    f: () => {
      const g = new GX.T.ConeGeometry(230, 290, 34, 16).toNonIndexed(),
        p = g.attributes.position,
        c = '#e4e0d4';
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) + 145,
          k = (1 + (nz(p.getX(i) * 0.012 + 20, p.getZ(i) * 0.012 + y * 0.012 + 20) - 0.5) * 0.5) * (0.62 + 0.38 * Math.pow(y / 290, 0.6));
        // dik yamaçlarda ince kırıklar
        const e = (nz(p.getX(i) * 0.05 + 40, p.getZ(i) * 0.05 + y * 0.03 + 40) - 0.5) * 16;
        p.setXYZ(i, p.getX(i) * k + e, y - 24, p.getZ(i) * k + e);
      }
      g.computeVertexNormals();
      return [
        ...yuzBol(g, (x, y, z) => {
          const u = nz(x / 38 + 9, z / 38 + y / 30);
          return y > 232 || (y > 60 && u > 0.6) ? 2 : u > 0.42 ? 1 : 0;
        }).map((q, k) => [q, ['#234a20', '#31592a', '#6a665c'][k]]),
        [Y3.sil(16, 22, 14, 12, 0, 252, 0), '#9a958a'],
        [Y3.kut(9, 9, 9, 0, 265, 0), c],
        [
          Y3.lat(
            [
              [4.6, 0],
              [4, 10],
              [3.4, 20],
              [3.6, 25],
              [1.6, 28],
              [0, 28.4],
            ],
            10,
            0,
            273,
            0,
          ),
          c,
        ],
        [new GX.T.SphereGeometry(2.1, 10, 8).translate(0, 303, 0), c],
        [Y3.cub([-16, 296.4, 0], [16, 296.4, 0], 2.6, 2.2), c],
      ];
    },
  },
  tokyo: {
    r: 62,
    top: 336,
    f: () => {
      const P = [],
        w = (y) => 46 * Math.pow(1 - y / 262, 1.9) + 3,
        Y = Array.from({ length: 15 }, (_, i) => (i / 14) * 250);
      for (let k = 0; k < 14; k++) {
        const a = Y[k],
          b = Y[k + 1],
          A = w(a),
          B = w(b),
          c = Math.floor(k / 2) % 2 ? '#f2f0ea' : '#d8482a';
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) P.push([Y3.cub([sx * A, a, sz * A], [sx * B, b, sz * B], 2), c]);
        for (const s of [-1, 1])
          P.push(
            [Y3.cub([-A, a, s * A], [B, b, s * B], 1), c],
            [Y3.cub([A, a, s * A], [-B, b, s * B], 1), c],
            [Y3.cub([s * A, a, -A], [s * B, b, B], 1), c],
            [Y3.cub([s * A, a, A], [s * B, b, -B], 1), c],
            [Y3.cub([-B, b, s * B], [B, b, s * B], 1), c],
            [Y3.cub([s * B, b, -B], [s * B, b, B], 1), c],
          );
      }
      P.push(
        [Y3.kut(26, 14, 26, 0, 118, 0), '#f2f0ea'],
        [Y3.kut(26.4, 4, 26.4, 0, 123, 0), CM],
        [Y3.sil(8, 8, 9, 12, 0, 204, 0), '#f2f0ea'],
        [Y3.sil(1, 2.4, 50, 8, 0, 250, 0), '#f2f0ea'],
        [Y3.sil(0.4, 1, 36, 6, 0, 300, 0), '#d8482a'],
        [Y3.kut(80, 20, 60, 0, -5, 0), '#c9c4b8'],
      );
      return P;
    },
  },
  tapinak5: {
    r: 48,
    top: 54,
    f: () => {
      const P = [[Y3.kut(70, 6, 50, 0, -5, 0), '#b9b3a4']],
        cati = (x, y, z, w, d, h) =>
          P.push([
            new GX.T.CylinderGeometry(0.36, 0.7071, h, 4, 1)
              .rotateY(Math.PI / 4)
              .scale(w, 1, d)
              .translate(x, y + h / 2, z),
            '#3d4a50',
          ]);
      for (let k = 0; k < 5; k++) {
        const w = 13 - k * 1.4,
          y = 1 + k * 8;
        P.push([Y3.kut(w, 6.4, w, -20, y, 0), '#b43c2a'], [Y3.kut(w + 1.4, 0.7, w + 1.4, -20, y + 5.4, 0), '#e8dfc8']);
        cati(-20, y + 6, 0, w + 9, w + 9, 3);
      }
      P.push([Y3.sil(0.3, 0.5, 13, 6, -20, 41, 0), AT], [Y3.kut(26, 10, 18, 14, 1, 0), '#b43c2a']);
      cati(14, 10.6, 0, 36, 28, 7);
      P.push(
        [Y3.kut(1.4, 11, 1.4, 6, 0, 34), '#c8402a'],
        [Y3.kut(1.4, 11, 1.4, 20, 0, 34), '#c8402a'],
        [Y3.kut(22, 1.6, 2, 13, 11, 34), '#c8402a'],
        [Y3.kut(17, 1, 1.4, 13, 8, 34), '#c8402a'],
      );
      return P;
    },
  },
  ucgemi: {
    r: 125,
    top: 208,
    f: () => {
      const P = [[Y3.kut(230, 20, 60, 0, -6, 0), '#c9c4b8']];
      for (const x of [-74, 0, 74]) {
        P.push([Y3.cub([x, 8, 15], [x, 184, 5], 13, 40), '#e4e2da'], [Y3.cub([x, 8, -15], [x, 184, -5], 13, 40), '#7f98a8']);
        for (let k = 0; k < 15; k++) P.push([Y3.kut(40.6, 1, 14, x, 18 + k * 11, lerp(15, 5, k / 15)), '#9fb0ba']);
      }
      const F = [],
        n = 16,
        w = (u) => 19 * Math.pow(Math.sin(Math.PI * clamp(u * 0.93 + 0.05, 0, 1)), 0.5);
      for (let i = 0; i < n; i++) {
        const a = -120 + (i / n) * 250,
          b = -120 + ((i + 1) / n) * 250,
          A = w(i / n),
          B = w((i + 1) / n);
        F.push(
          [
            [a, 198, -A],
            [a, 198, A],
            [b, 198, B],
            [b, 198, -B],
          ],
          [
            [a, 187, -A * 0.6],
            [b, 187, -B * 0.6],
            [b, 187, B * 0.6],
            [a, 187, A * 0.6],
          ],
          [
            [a, 187, A * 0.6],
            [b, 187, B * 0.6],
            [b, 198, B],
            [a, 198, A],
          ],
          [
            [a, 198, -A],
            [b, 198, -B],
            [b, 187, -B * 0.6],
            [a, 187, -A * 0.6],
          ],
        );
      }
      P.push([Y3.yuz(F), '#eceae2'], [Y3.kut(130, 0.6, 9, -20, 198, 0), '#46b4c4']);
      for (let k = 0; k < 12; k++) P.push([Y3.kub(3.4, 52 + (k % 6) * 8, 200, k < 6 ? -7 : 7, 0.9, 7), '#3f6a34']);
      return P;
    },
  },
  opera: {
    r: 82,
    ic: -20,
    su: 1,
    duz: 0,
    top: 66,
    f: () => {
      const P = [
          [Y3.kut(150, 14, 110, 0, -9, 0), '#c3a88c'],
          [Y3.kut(130, 4, 92, 0, 5, 0), '#b89c80'],
        ],
        kabuk = (x, z, R, h, yon) => {
          // iki küresel üçgenin birleştiği yelken
          const F = [],
            n = 7;
          for (const s of [-1, 1])
            for (let i = 0; i < n; i++)
              for (let j = 0; j < n; j++) {
                const q = (u, v) => {
                  const y = Math.sin((u * Math.PI) / 2) * h,
                    d = R * (1 - Math.pow(u, 1.7) * 0.82);
                  return [
                    x + yon * (u * u * R * 0.95 - v * d * 1.25),
                    8 + y * (1 - v * v * 0.94),
                    z + s * Math.sin(Math.min(1, v) * Math.PI * 0.5) * d * (1 - u * 0.55),
                  ];
                };
                const a = [q(i / n, j / n), q((i + 1) / n, j / n), q((i + 1) / n, (j + 1) / n), q(i / n, (j + 1) / n)];
                F.push(a, a.slice().reverse());
              }
          P.push([Y3.yuz(F), '#f6f3ea']);
        };
      for (const [z, k] of [
        [-22, 1],
        [22, 0.84],
      ]) {
        kabuk(26, z, 26 * k, 56 * k, 1);
        kabuk(-4, z, 23 * k, 44 * k, 1);
        kabuk(-30, z, 19 * k, 32 * k, 1);
        kabuk(-44, z, 17 * k, 26 * k, -1);
      }
      return P;
    },
  },
  stupa: {
    r: 44,
    top: 40,
    f: () => {
      const P = [
          [Y3.kut(52, 6, 52, 0, -4, 0), '#efece2'],
          [Y3.kut(40, 4, 40, 0, 2, 0), '#f4f1e8'],
          [Y3.kub(17, 0, 6, 0, 0.86, 24), '#f8f6ef'],
          [Y3.kut(9, 6, 9, 0, 19.6, 0), '#e2b84a'],
          [Y3.kon(5, 13, 12, 0, 25.6, 0), '#d8a838'],
          [Y3.sil(0.2, 0.3, 3, 5, 0, 38, 0), AT],
        ],
        K = ['#2c5aa8', '#f4f4f0', '#c23a2a', '#3a8a4a', '#e8c040'];
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        for (let i = 0; i < 14; i++) {
          const u = (i + 0.5) / 14,
            d = 3 + u * 38,
            y = lerp(37, 4, Math.pow(u, 0.7));
          P.push([Y3.kut(1.7, 1.5, 0.12, Math.cos(a) * d, y, Math.sin(a) * d, -a), K[i % 5]]);
        }
      }
      for (const [x, z, r] of [
        [0, 4.6, 0],
        [0, -4.6, 0],
        [4.6, 0, 1],
        [-4.6, 0, 1],
      ])
        for (const s of [-2, 2]) P.push([Y3.kut(r ? 0.3 : 2, 1, r ? 2 : 0.3, x + (r ? 0 : s), 22.4, z + (r ? s : 0)), '#20262a']);
      return P;
    },
  },
  isklise: {
    r: 42,
    top: 76,
    f: () => {
      const P = [
        [Y3.kut(50, 22, 18, 20, -4, 0), '#d8d6ce'],
        [
          Y3.yuz([
            [
              [-5, 18, -9],
              [-5, 27, 0],
              [45, 27, 0],
              [45, 18, -9],
            ],
            [
              [-5, 18, 9],
              [45, 18, 9],
              [45, 27, 0],
              [-5, 27, 0],
            ],
          ]),
          '#8a8f92',
        ],
        [Y3.kut(10, 66, 10, -10, -4, 0), '#e2e0d8'],
        [Y3.kon(5.4, 14, 8, -10, 62, 0), '#d2d0c8'],
      ];
      for (let k = 0; k < 10; k++)
        for (const s of [-1, 1]) P.push([Y3.kut(4, 62 - k * 5.6, 3.4, -10, -4, s * (6.6 + k * 3.2)), k % 2 ? '#dad8d0' : '#cfcdc5']);
      return P;
    },
  },
  gayzer: {
    r: 40,
    top: 60,
    f: () => [
      [Y3.sil(24, 27, 5, 18, 0, -4, 0), '#8f8272'],
      [Y3.sil(12, 12, 0.6, 16, 0, 0.8, 0), '#3f9fb0'],
      // fışkıran su: yükseldikçe dağılan köpük kümeleri
      ...Array.from({ length: 34 }, (_, i) => {
        const u = i / 33,
          a = i * 2.4,
          d = u * u * 7 * (0.4 + ((i * 37) % 10) / 16);
        return [
          new GX.T.IcosahedronGeometry(1.3 + u * 3.1 + ((i * 13) % 5) * 0.3, 1).translate(Math.cos(a) * d, 2 + u * 50 - d * 0.7, Math.sin(a) * d),
          i % 3 ? '#f4f8f8' : '#dbe7ea',
        ];
      }),
      [Y3.sil(9, 9, 0.6, 14, 34, -0.3, 8), '#5ab0b8'],
    ],
  },
};
// Rize-Artvin'in çay bardağı biçimli kulesi
const cayKule = () => [
  [Y3.kut(26, 8, 20, 0, 0, 0), '#e8e4da'],
  [Y3.sil(8.5, 9, 1.4, 24, 0, 8, 0), '#d8d4c8'],
  [
    Y3.lat(
      [
        [7, 9.4],
        [8.4, 13],
        [8, 18],
        [5.6, 24],
        [5.2, 28],
        [7.4, 34],
        [8.6, 38],
      ],
      28,
    ),
    '#a8321c',
  ],
  [
    Y3.lat(
      [
        [8.7, 38],
        [9.6, 43],
      ],
      28,
    ),
    '#d8e4e8',
  ],
  [Y3.sil(9.8, 9.8, 1, 28, 0, 43, 0), '#eceae4'],
  [Y3.sil(6, 7, 4, 16, 0, 44, 0), CM],
  [Y3.sil(6.6, 6.6, 0.8, 16, 0, 48, 0), '#eceae4'],
  [Y3.sil(0.15, 0.2, 7, 5, 0, 48, 0), '#d8d8d8'],
];
// ibadet ve köy yapıları
const KY = {
  cami: () => [
    [Y3.kut(20, 14, 20, 0, -4, 0), '#e6e0d2'],
    [Y3.kub(8.6, 0, 10, 0, 1, 18), '#8d9aa2'],
    [Y3.sil(0.15, 0.15, 3, 5, 0, 18.5, 0), AT],
    [Y3.sil(1.1, 1.4, 34, 10, 13, -4, 11), '#efe9dc'],
    [Y3.sil(2, 1.4, 1.6, 10, 13, 22.2, 11), '#d8d0be'],
    [Y3.kon(1.4, 7, 10, 13, 30, 11), '#66757e'],
    [Y3.kut(8, 10, 5, 0, -4, 12), '#d8d0be'],
  ],
  kilise: () => [
    [Y3.kut(24, 13, 11, 3, -4, 0), '#e9e3d4'],
    [
      Y3.yuz([
        [
          [-9, 9, -6],
          [-9, 15, 0],
          [15.5, 15, 0],
          [15.5, 9, -6],
        ],
        [
          [-9, 9, 6],
          [15.5, 9, 6],
          [15.5, 15, 0],
          [-9, 15, 0],
        ],
        [
          [15.5, 9, 6],
          [15.5, 9, -6],
          [15.5, 15, 0],
        ],
      ]),
      '#7d4a3a',
    ],
    [Y3.kut(7, 24, 7, -12, -4, 0), '#efe9dc'],
    [Y3.kon(5.4, 13, 4, -12, 20, 0), '#59636a'],
    [Y3.kut(1.6, 4, 0.3, -12, 12, -3.6), CM],
  ],
  tapinak: () => [
    [Y3.kut(26, 6, 20, 0, -4, 0), '#b9b3a4'],
    [Y3.kut(16, 7, 11, 0, 2, 0), '#a83c2a'],
    [
      new GX.T.CylinderGeometry(0.4, 0.7071, 5, 4, 1)
        .rotateY(Math.PI / 4)
        .scale(26, 1, 20)
        .translate(0, 11, 0),
      '#3d4a50',
    ],
    [Y3.kut(9, 4, 6, 0, 13, 0), '#a83c2a'],
    [
      new GX.T.CylinderGeometry(0.3, 0.7071, 4, 4, 1)
        .rotateY(Math.PI / 4)
        .scale(16, 1, 12)
        .translate(0, 18.6, 0),
      '#3d4a50',
    ],
  ],
  stupa: () => [
    [Y3.kut(14, 6, 14, 0, -4, 0), '#efece2'],
    [Y3.kub(5.4, 0, 2, 0, 0.9, 14), '#f8f6ef'],
    [Y3.kut(3, 2, 3, 0, 6.6, 0), '#e2b84a'],
    [Y3.kon(1.7, 5, 10, 0, 8.6, 0), AT],
  ],
};
// ---------- çizim: simgeler, gökdelenler, köprüler, peribacaları
FW.simgeCiz = function () {
  const T = GX.T,
    std = (o) => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 0.82, side: T.DoubleSide }, o)),
    kir = [];
  const M = std();
  for (let i = 0; i < 2; i++) {
    const P = [];
    for (const o of this.sm) {
      if (o.i !== i) continue;
      if (o.n === 'selale') {
        const s = APT[i].s;
        o.h = this.h(o.x, o.z - s * 55);
      }
      for (const [g, c] of SM[o.n].f(o)) {
        if (o.s !== 1) g.scale(o.s, o.s, o.s);
        if (o.ry) g.rotateY(-o.ry);
        P.push([g.translate(o.x - APT[i].x, o.y, o.z - APT[i].z), c]);
      }
      const K = SM[o.n];
      if (K.top * o.s > 90) kir.push([o.x, o.y + K.top * o.s + 1, o.z]);
    }
    if (P.length) this.ekle(P, M, APT[i]);
  }
  this.kopruCiz(M, kir);
  this.gokdelen(kir);
  // yüksek yapıların tepesindeki kırmızı uyarı ışıkları
  if (kir.length) {
    const m = new T.InstancedMesh(
        new T.SphereGeometry(2.2, 6, 5),
        new T.MeshBasicMaterial({ color: new T.Color('#ff2a18').multiplyScalar(1.6), fog: false }),
        kir.length,
      ),
      W = new T.Matrix4();
    kir.forEach((p, k) => m.setMatrixAt(k, W.makeTranslation(p[0], p[1], p[2])));
    m.frustumCulled = false;
    this.g.add(m);
    this.lit.push(m);
  }
  this.periCiz();
};
FW.ekle = function (P, mat, A) {
  const g = TR.merge(P),
    m = new GX.T.Mesh(g, mat);
  for (const [q] of P) q.dispose();
  g.computeBoundingSphere();
  if (A) m.position.set(A.x, 0, A.z);
  m.receiveShadow = true;
  this.g.add(m);
  return m;
};
FW.kopruCiz = function (M, kir) {
  const V = this.rd[0];
  for (const k of V.kp) {
    const [a, b, , , , tur] = k,
      l = b - a,
      P = [],
      asma = /asma/.test(tur),
      c = tur === 'asma2' ? '#b83a22' : '#b8bec2',
      gen = 17,
      nokta = (s) => {
        const p = this.yolda(s),
          q = this.yolda(Math.min(V.L, s + 6)),
          o = this.yolda(Math.max(0, s - 6)),
          h = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
        return { x: p[0], z: p[1], y: this.kopru(V, clamp(s, a + 0.01, b - 0.01)), nx: -(q[1] - o[1]) / h, nz: (q[0] - o[0]) / h };
      },
      yan = (p, d, y) => [p.x + p.nx * d, p.y + (y || 0), p.z + p.nz * d],
      n = Math.max(2, Math.round(l / 24)),
      F = [],
      Y = [],
      K = [];
    for (let i = 0; i < n; i++) {
      const p = nokta(a + (l * i) / n),
        q = nokta(a + (l * (i + 1)) / n);
      F.push([yan(p, -gen, -0.6), yan(p, gen, -0.6), yan(q, gen, -0.6), yan(q, -gen, -0.6)].reverse());
      F.push([yan(p, -gen, -3.4), yan(p, gen, -3.4), yan(q, gen, -3.4), yan(q, -gen, -3.4)]);
      for (const s of [-1, 1]) F.push([yan(p, s * gen, 0.7), yan(p, s * gen, -3.4), yan(q, s * gen, -3.4), yan(q, s * gen, 0.7)]);
      Y.push([yan(p, -9.5, -0.35), yan(p, 9.5, -0.35), yan(q, 9.5, -0.35), yan(q, -9.5, -0.35)].reverse());
      if (i % 2) K.push([yan(p, -0.25, -0.2), yan(p, 0.25, -0.2), yan(q, 0.25, -0.2), yan(q, -0.25, -0.2)].reverse());
    }
    P.push([Y3.yuz(F), asma ? c : tur === 'kemerli' ? '#b9a888' : '#a9a8a2'], [Y3.yuz(Y), '#2c2d2f'], [Y3.yuz(K), '#d8d8d2']);
    if (asma) {
      const T1 = a + l * 0.24,
        T2 = a + l * 0.76,
        hk = Math.min(130, l * 0.12);
      for (const s of [T1, T2]) {
        const p = nokta(s);
        for (const d of [-gen - 1, gen + 1]) P.push([Y3.cub([p.x + p.nx * d, -12, p.z + p.nz * d], yan(p, d * 0.94, hk + 4), 6), c]);
        for (const y of [hk + 1, hk * 0.55, -8]) P.push([Y3.cub(yan(p, -gen, y), yan(p, gen, y), 4), c]);
        P.push([Y3.sil(16, 18, 14, 12, p.x, -11, p.z), BT]);
        kir.push([p.x, p.y + hk + 9, p.z]);
      }
      const kab = (s) =>
        s < T1
          ? hk * Math.pow((s - a) / (T1 - a), 1.25)
          : s > T2
            ? hk * Math.pow((b - s) / (b - T2), 1.25)
            : 5 + (hk - 5) * ((s - (T1 + T2) / 2) / ((T2 - T1) / 2)) ** 2;
      const m = Math.round(l / 22);
      for (const d of [-gen, gen])
        for (let i = 0; i < m; i++) {
          const s = a + (l * i) / m,
            t = a + (l * (i + 1)) / m,
            p = nokta(s),
            q = nokta(t);
          P.push([Y3.cub(yan(p, d, kab(s)), yan(q, d, kab(t)), 1.5), tur === 'asma2' ? c : '#8f979c']);
          if (i && kab(s) > 6) P.push([Y3.cub(yan(p, d, 0), yan(p, d, kab(s)), 0.4), tur === 'asma2' ? c : '#a9b0b4']);
        }
    } else if (tur === 'kemer') {
      const m = 26,
        s0 = a + l * 0.16,
        s1 = b - l * 0.16,
        hk = (s1 - s0) * 0.2,
        e = (u, d, y) => {
          const p = nokta(lerp(s0, s1, u));
          return [p.x + p.nx * d, Math.sin(u * Math.PI) * (hk + (y || 0)) + 14 + (y ? 6 + 10 * Math.abs(u - 0.5) * 2 : 0), p.z + p.nz * d];
        };
      for (const d of [-gen, gen])
        for (let i = 0; i < m; i++) {
          const u = i / m,
            v = (i + 1) / m;
          P.push(
            [Y3.cub(e(u, d), e(v, d), 2.6), '#5c6a72'],
            [Y3.cub(e(u, d, 16), e(v, d, 16), 2.6), '#5c6a72'],
            [Y3.cub(e(u, d), e(v, d, 16), 1.2), '#6d7b83'],
          );
          const p = nokta(lerp(s0, s1, u));
          P.push([Y3.cub([p.x + p.nx * d, p.y, p.z + p.nz * d], e(u, d), 0.7), '#6d7b83']);
        }
      for (const s of [s0, s1]) {
        const p = nokta(s);
        for (const d of [-gen, gen]) P.push([Y3.kut(17, p.y + 36, 13, p.x + p.nx * d, -10, p.z + p.nz * d, -Math.atan2(-p.nx, p.nz)), '#cdb48c']);
      }
    } else {
      const m = Math.max(1, Math.round(l / (tur === 'kemerli' ? 28 : 46)));
      for (let i = 0; i <= m; i++) {
        const p = nokta(a + (l * i) / m),
          ry = -Math.atan2(-p.nx, p.nz);
        P.push([Y3.kut(tur === 'kemerli' ? 7 : 3.4, p.y + 13, gen * 1.7, p.x, -14, p.z, ry), tur === 'kemerli' ? '#b9a888' : BT]);
        if (tur === 'kemerli' && i < m) {
          const q = nokta(a + (l * (i + 1)) / m);
          for (const d of [-gen, gen])
            for (let j = 0; j < 6; j++) {
              const u = j / 6,
                v = (j + 1) / 6,
                w = (t) => [lerp(p.x, q.x, t) + p.nx * d, lerp(p.y, q.y, t) - 3, lerp(p.z, q.z, t) + p.nz * d],
                A = w(u),
                B = w(v);
              P.push([Y3.yuz([[A, B, [B[0], B[1] - 11 * (2 * v - 1) ** 2, B[2]], [A[0], A[1] - 11 * (2 * u - 1) ** 2, A[2]]]]), '#ad9c7c']);
            }
        }
      }
    }
    this.ekle(P, M);
  }
};
// gökdelenler: tek örgü, cephe dokusu gerçek kat yüksekliğine göre
FW.gokdelen = function (kir) {
  const T = GX.T,
    L = this.gk;
  if (!L.length) return;
  const P = [],
    U = [],
    C = [],
    col = new T.Color(),
    RK = ['#a9c0cf', '#8fa9ba', '#d8d2c4', '#c2b8a6', '#b7c4c9', '#e2ddd0', '#7f98aa', '#9fb4b0'];
  const v = (p, u, w, c) => {
      P.push(p[0], p[1], p[2]);
      U.push(u, w);
      C.push(c.r, c.g, c.b);
    },
    prizma = (o, K, y0, y1, c, s1) => {
      const co = Math.cos(o.ry),
        si = Math.sin(o.ry),
        q = (k, y, s) => [o.x + (k[0] * co - k[1] * si) * s, y, o.z + (k[0] * si + k[1] * co) * s],
        n = K.length;
      let d = 0;
      for (let i = 0; i < n; i++) {
        const a = K[i],
          b = K[(i + 1) % n],
          l = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3.6) / 4,
          A = q(a, y0, 1),
          B = q(b, y0, 1),
          D = q(b, y1, s1 || 1),
          E = q(a, y1, s1 || 1),
          h = Math.round((y1 - y0) / 3.6) / 8;
        v(A, d, 0, c);
        v(D, d + l, h, c);
        v(B, d + l, 0, c);
        v(A, d, 0, c);
        v(E, d, h, c);
        v(D, d + l, h, c);
        d += l;
      }
      for (let i = 1; i < n - 1; i++) for (const k of [0, i + 1, i]) v(q(K[k], y1, s1 || 1), 0.03, 0.01, c);
    },
    dik = (w, d) =>
      [
        [-w / 2, -d / 2],
        [-w / 2, d / 2],
        [w / 2, d / 2],
        [w / 2, -d / 2],
      ].reverse(),
    cok = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU) * r, Math.sin((i / n) * TAU) * r]);
  for (const o of L) {
    col.set(RK[Math.floor(o.c * 7.99)]);
    const w = o.w,
      y = o.y,
      h = o.h;
    if (o.k === 0) prizma(o, dik(w, w * 0.8), y, y + h, col);
    else if (o.k === 1) {
      prizma(o, dik(w * 1.15, w), y, y + h * 0.45, col);
      prizma(o, dik(w * 0.88, w * 0.76), y + h * 0.45, y + h * 0.8, col);
      prizma(o, dik(w * 0.58, w * 0.5), y + h * 0.8, y + h, col);
    } else if (o.k === 2) prizma(o, cok(w * 0.52, 12), y, y + h, col);
    else {
      prizma(o, dik(w, w), y, y + h * 0.9, col, 0.72);
      prizma(o, dik(w * 0.3, w * 0.3), y + h * 0.9, y + h, col);
    }
    if (h > 110 && kir.length < 60) kir.push([o.x, y + h + 2, o.z]);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  const r = mulberry32(41);
  this.gkM = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.42,
    metalness: 0.15,
    map: GX.tex(
      64,
      128,
      (c) => {
        c.fillStyle = '#fff';
        c.fillRect(0, 0, 64, 128);
        for (let y = 3; y < 128; y += 16) {
          c.fillStyle = '#5d7484';
          c.fillRect(0, y, 64, 9);
          for (let x = 1; x < 64; x += 16) {
            c.fillStyle = r() < 0.3 ? '#8fa6b4' : r() < 0.5 ? '#4a6070' : '#5d7484';
            c.fillRect(x, y, 14, 9);
          }
        }
        c.fillStyle = '#fff';
        c.fillRect(0, 125, 6, 3);
      },
      true,
    ),
    emissive: '#ffd9a0',
    emissiveIntensity: 0,
    emissiveMap: GX.tex(
      64,
      128,
      (c) => {
        c.fillStyle = '#000';
        c.fillRect(0, 0, 64, 128);
        for (let y = 3; y < 128; y += 16)
          for (let x = 1; x < 64; x += 16)
            if (r() < 0.42) {
              c.fillStyle = r() < 0.7 ? '#ffd28a' : '#dfe8ff';
              c.fillRect(x, y, 14, 9);
            }
      },
      true,
    ),
  });
  const m = new T.Mesh(g, this.gkM);
  m.receiveShadow = true;
  this.g.add(m);
};
FW.periCiz = function () {
  const L = this.pb,
    T = GX.T;
  if (!L.length) return;
  const bic = (R, h, sap, n) => {
      const g = new T.LatheGeometry(
          [
            [R, 0],
            [R * 0.86, h * 0.3],
            [R * 0.6, h * 0.62],
            [R * sap, h * 0.84],
          ].map(([a, b]) => new T.Vector2(a, b)),
          9,
        ).toNonIndexed(),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const k = 1 + (nz(p.getX(i) * 0.3 + n * 9 + 20, p.getZ(i) * 0.3 + p.getY(i) * 0.2 + 20) - 0.5) * 0.5;
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
      }
      g.computeVertexNormals();
      return g;
    },
    G = [
      TR.merge([
        [bic(6.4, 24, 0.34, 1), '#dcc299'],
        [
          Y3.lat(
            [
              [0, 19.4],
              [4.2, 19.8],
              [3.9, 22.4],
              [1.6, 26],
              [0, 27.4],
            ],
            9,
          ),
          '#7d5b43',
        ],
      ]),
      TR.merge([
        [bic(8, 19, 0.3, 2), '#e4cda6'],
        [Y3.kon(3.4, 6, 8, 0, 15.6, 0), '#cbb083'],
        [Y3.kut(1.4, 2.4, 1, 0, 3, 7), '#3a2c1c'],
        [Y3.kut(1.1, 1.4, 1, 3, 8, 5), '#3a2c1c'],
      ]),
      TR.merge([
        [bic(4.4, 21, 0.36, 3), '#d3b78c'],
        [
          Y3.lat(
            [
              [0, 17],
              [3.6, 17.2],
              [3.4, 19],
              [0, 23],
            ],
            8,
          ),
          '#6d4f3b',
        ],
        [bic(5.4, 15, 0.3, 4).translate(7, 0, 2), '#dcc299'],
        [
          Y3.lat(
            [
              [0, 12],
              [3, 12.2],
              [2.6, 14],
              [0, 16.4],
            ],
            8,
            7,
            0,
            2,
          ),
          '#7d5b43',
        ],
      ]),
    ],
    M = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }),
    w = GX.world;
  GX.world = this.g;
  G.forEach((g, k) =>
    TR.inst(
      g,
      M,
      L.filter((o) => o.k === k).map((o) => ({ x: o.x, y: o.y, z: o.z, s: o.s, sy: o.sy, ry: o.ry })),
      false,
    ),
  );
  GX.world = w;
};
