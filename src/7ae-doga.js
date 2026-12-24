// =====================================================================
//  DOĞA: yapraklı ağaçlar (yakında dal dal, uzakta aynı ağacın resmi), çalılar, çimen, kaplama dokuları
//  Ağaç ve çimen yüksekliği arazinin çizilen ağından okunur; hiçbiri havada durmaz.
// =====================================================================
const DG = { ok: 0 };
DG.var = () => !GX.legacy;
// nitelik: [uzak ağaç sayısı, yarıçap, ızgara, yakın ağaç yarıçapı, yakın sayı, çimen öbeği, çimen yarıçapı]
DG.N = {
  low: [1500, 900, 24, 0, 0, 0, 0],
  medium: [5200, 1400, 20, 90, 70, 14000, 28],
  high: [11500, 1900, 18, 140, 170, 44000, 44],
  ultra: [19000, 2500, 17, 210, 340, 80000, 58],
};
// ---------- yaprak dokusu: 2x2 göz — geniş yaprak kümesi, çam dalı, palmiye yaprağı, (servi | kabuk)
DG.doku = function () {
  if (this.tx && this.txR === GX.renderer) return this.tx;
  this.txR = GX.renderer;
  const r = mulberry32(41),
    H = 512;
  const t = GX.tex(1024, 1024, (g) => {
    g.clearRect(0, 0, 1024, 1024);
    const ton = (h, s, l) => `hsl(${h + (r() - 0.5) * 16} ${s + (r() - 0.5) * 12}% ${l + (r() - 0.5) * 15}%)`,
      yap = (x, y, a, L, w, c) => {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(0, 0);
        g.quadraticCurveTo(L * 0.45, -w, L, 0);
        g.quadraticCurveTo(L * 0.45, w, 0, 0);
        g.fill();
        g.strokeStyle = 'rgba(255,255,220,.22)';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(L * 0.9, 0);
        g.stroke();
        g.restore();
      };
    // 0: geniş yaprak kümesi
    g.save();
    g.beginPath();
    g.rect(0, 0, H, H);
    g.clip();
    g.strokeStyle = '#4b3a28';
    for (let k = 0; k < 9; k++) {
      g.lineWidth = 3 + r() * 3;
      const a = (k / 9) * TAU + r() * 0.5;
      g.beginPath();
      g.moveTo(256, 256);
      g.quadraticCurveTo(256 + Math.cos(a) * 90, 256 + Math.sin(a) * 90, 256 + Math.cos(a + 0.3) * 190, 256 + Math.sin(a + 0.3) * 190);
      g.stroke();
    }
    for (let k = 0; k < 520; k++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 205 * (0.86 + 0.14 * Math.sin(a * 5 + 1)),
        L = 26 + r() * 22;
      yap(256 + Math.cos(a) * d, 256 + Math.sin(a) * d, a + (r() - 0.5) * 2.4, L, L * 0.34, ton(86, 33, 25 + (k / 520) * 21));
    }
    g.restore();
    // 1: çam dalı — sol kenardan sağa, iğneler
    g.save();
    g.translate(H, 0);
    g.beginPath();
    g.rect(0, 0, H, H);
    g.clip();
    const dal = (x, y, a, L, w) => {
      g.strokeStyle = '#54402c';
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L);
      g.stroke();
      for (let k = 0; k < L * 0.95; k++) {
        const u = r(),
          s = r() < 0.5 ? 1 : -1,
          px = x + Math.cos(a) * L * u,
          py = y + Math.sin(a) * L * u,
          n = 20 + r() * 16,
          b = a + s * (0.5 + r() * 0.5);
        g.strokeStyle = ton(104, 27, 30 + r() * 18);
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + Math.cos(b) * n, py + Math.sin(b) * n);
        g.stroke();
      }
    };
    dal(4, 256, 0, 480, 9);
    for (let k = 0; k < 13; k++) {
      const x = 30 + k * 33,
        L = 205 * (1 - k / 15) + 18;
      dal(x, 256, 0.75, L, 4);
      dal(x + 14, 256, -0.75, L, 4);
    }
    g.restore();
    // 2: palmiye yaprağı
    g.save();
    g.translate(0, H);
    g.beginPath();
    g.rect(0, 0, H, H);
    g.clip();
    for (let k = 0; k < 74; k++)
      for (const s of [-1, 1]) {
        const u = k / 74,
          x = 10 + u * 470,
          L = 225 * Math.pow(Math.sin(Math.PI * (0.12 + u * 0.86)), 0.6);
        yap(x, 256, s * (1.02 - u * 0.5), L, 8, ton(82, 30, 27 + r() * 13));
      }
    g.strokeStyle = '#8d8a4e';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(0, 256);
    g.lineTo(500, 256);
    g.stroke();
    g.restore();
    // 3a: servi pulları
    g.save();
    g.translate(H, H);
    g.beginPath();
    g.rect(0, 0, 256, H);
    g.clip();
    for (let k = 0; k < 900; k++) {
      const u = r(),
        w = 108 * Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.88)),
        x = 128 + (r() - 0.5) * 2 * w,
        y = 500 - u * 480;
      yap(x, y, -Math.PI / 2 + (x - 128) * 0.006 + (r() - 0.5) * 0.5, 26 + r() * 18, 6, ton(104, 25, 23 + r() * 15));
    }
    g.restore();
    // 3b: kabuk
    g.save();
    g.translate(H + 256, H);
    g.beginPath();
    g.rect(0, 0, 256, H);
    g.clip();
    g.fillStyle = '#6b6156';
    g.fillRect(0, 0, 256, H);
    for (let k = 0; k < 900; k++) {
      const x = r() * 256,
        y = r() * H,
        L = 20 + r() * 70;
      g.strokeStyle = r() < 0.55 ? `rgba(30,20,12,${0.2 + r() * 0.5})` : `rgba(190,170,140,${0.1 + r() * 0.25})`;
      g.lineWidth = 1 + r() * 4;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(x + (r() - 0.5) * 14, y + L * 0.3, x + (r() - 0.5) * 14, y + L * 0.6, x + (r() - 0.5) * 8, y + L);
      g.stroke();
    }
    g.restore();
  });
  // saydam noktaların rengi yeşil kalsın: uzakta kara kenar oluşmaz
  const c = t.image.getContext('2d'),
    d = c.getImageData(0, 0, 1024, 1024),
    D = d.data;
  for (let i = 0; i < D.length; i += 4)
    if (D[i + 3] < 8) {
      D[i] = 70;
      D[i + 1] = 90;
      D[i + 2] = 42;
      D[i + 3] = 1;
    }
  c.putImageData(d, 0, 0);
  t.premultiplyAlpha = false;
  t.needsUpdate = true;
  return (this.tx = t);
};
// ---------- geometri kurucu
DG.K = function () {
  const P = [],
    N = [],
    C = [],
    U = [],
    I = [],
    k = {
      P,
      // kabuklu dal: noktalar boyunca incelen boru
      boru(L, R, sg, c) {
        const b = P.length / 3,
          n = L.length;
        for (let i = 0; i < n; i++) {
          const a = L[Math.max(0, i - 1)],
            e = L[Math.min(n - 1, i + 1)],
            d = [e[0] - a[0], e[1] - a[1], e[2] - a[2]],
            l = Math.hypot(...d) || 1,
            t = d.map((v) => v / l),
            u = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
            x = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]],
            m = Math.hypot(...x) || 1,
            X = x.map((v) => v / m),
            Y = [t[1] * X[2] - t[2] * X[1], t[2] * X[0] - t[0] * X[2], t[0] * X[1] - t[1] * X[0]];
          for (let j = 0; j <= sg; j++) {
            const q = (j / sg) * TAU,
              cs = Math.cos(q),
              sn = Math.sin(q),
              v = [0, 1, 2].map((h) => X[h] * cs + Y[h] * sn);
            P.push(L[i][0] + v[0] * R[i], L[i][1] + v[1] * R[i], L[i][2] + v[2] * R[i]);
            N.push(...v);
            C.push(c, c, c);
            U.push(0.755 + (j / sg) * 0.24, 0.01 + ((i / (n - 1)) * 0.47));
          }
        }
        for (let i = 0; i < n - 1; i++)
          for (let j = 0; j < sg; j++) {
            const o = b + i * (sg + 1) + j;
            I.push(o, o + sg + 1, o + 1, o + 1, o + sg + 1, o + sg + 2);
          }
      },
      // yaprak kartı: merkez, iki yarım eksen, normal, gölge, atlas gözü [u0,v0,u1,v1]
      kart(c, x, y, n, ao, uv) {
        const b = P.length / 3;
        for (const [i, j] of [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ]) {
          P.push(c[0] + x[0] * i + y[0] * j, c[1] + x[1] * i + y[1] * j, c[2] + x[2] * i + y[2] * j);
          N.push(...n);
          const a = ao * (j > 0 ? 1.06 : 0.94);
          C.push(a, a, a);
          U.push(i < 0 ? uv[0] : uv[2], j < 0 ? uv[1] : uv[3]);
        }
        I.push(b, b + 1, b + 2, b, b + 2, b + 3);
      },
      son() {
        const T = GX.T,
          G = new T.BufferGeometry();
        G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        G.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
        G.setAttribute('ao', new T.Float32BufferAttribute(C.filter((v, i) => i % 3 === 0), 1));
        G.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
        G.setIndex(I);
        return G;
      },
    };
  return k;
};
const DGU = { yap: [0.003, 0.503, 0.497, 0.997], cam: [0.503, 0.503, 0.997, 0.997], palm: [0.003, 0.003, 0.497, 0.497], serv: [0.503, 0.003, 0.747, 0.497] };
const nrm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((q) => q / l);
};
DG.genis = function (sd, h) {
  const r = mulberry32(sd),
    k = this.K(),
    R = (a, b) => a + r() * (b - a),
    lob = [],
    e = R(-0.3, 0.3),
    f = R(-0.3, 0.3);
  k.boru(
    [
      [0, -0.6, 0],
      [0.03, 0.25, 0],
      [e * 0.4, h * 0.22, f * 0.4],
      [e, h * 0.42, f],
      [e * 1.5, h * 0.66, f * 1.5],
      [e * 1.2, h * 0.86, f],
    ],
    [0.46, 0.28, 0.21, 0.17, 0.1, 0.04],
    9,
    0.75,
  );
  const n = 13;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU * 2.62 + R(-0.3, 0.3),
      y0 = h * R(0.2, 0.55),
      L = h * R(0.24, 0.44) * (1 - (y0 / h - 0.2) * 0.75),
      y1 = y0 + h * R(0.12, 0.28),
      p = [e + Math.cos(a) * L, y1, f + Math.sin(a) * L];
    k.boru([[e * 0.8, y0, f * 0.8], [e + Math.cos(a) * L * 0.5, y0 + (y1 - y0) * 0.62, f + Math.sin(a) * L * 0.5], p], [0.14, 0.08, 0.03], 5, 0.62);
    lob.push([p[0], p[1] + 0.2, p[2], h * R(0.11, 0.21)]);
  }
  lob.push([e, h * 0.84, f, h * 0.17], [e + h * 0.09, h * 0.7, f - h * 0.08, h * 0.2], [e - h * 0.1, h * 0.66, f + h * 0.08, h * 0.2]);
  const cy = h * 0.6;
  for (const [x, y, z, q] of lob) {
    const m = Math.round(13 + q * 7);
    for (let i = 0; i < m; i++) {
      const u = R(-1, 1),
        a = r() * TAU,
        s = Math.sqrt(1 - u * u),
        d = [Math.cos(a) * s, u, Math.sin(a) * s],
        t = q * (0.55 + 0.5 * Math.cbrt(r())),
        c = [x + d[0] * t, y + d[1] * t * 0.8, z + d[2] * t],
        w = R(0.42, 0.85) * (h / 9),
        o = nrm([d[0] + R(-0.6, 0.6), d[1] + R(-0.5, 0.7), d[2] + R(-0.6, 0.6)]),
        X = nrm([o[2] + 0.001, R(-0.3, 0.3), -o[0]]),
        Y = nrm([o[1] * X[2] - o[2] * X[1], o[2] * X[0] - o[0] * X[2], o[0] * X[1] - o[1] * X[0]]),
        nn = nrm([c[0] - e, (c[1] - cy) * 1.1 + 0.9, c[2] - f]),
        // içteki ve alttaki yapraklar gölgede
        ic = clamp(Math.hypot(c[0] - e, (c[1] - cy) * 1.15, c[2] - f) / (h * 0.44), 0, 1),
        ao = lerp(0.34, 1, ic * ic) * lerp(0.62, 1.05, clamp((c[1] - h * 0.32) / (h * 0.6), 0, 1)) * R(0.86, 1.12);
      k.kart(c, X.map((v) => v * w), Y.map((v) => v * w), nn, ao, DGU.yap);
    }
  }
  return k.son();
};
DG.cam = function (sd, h) {
  const r = mulberry32(sd),
    k = this.K(),
    R = (a, b) => a + r() * (b - a);
  k.boru([[0, -0.6, 0], [0, 0.4, 0], [0.05, h * 0.5, 0], [0, h * 0.97, 0]], [0.46, 0.32, 0.17, 0.02], 8, 0.7);
  const n = Math.round(h * 1.55);
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1),
      y = h * lerp(0.13, 0.965, Math.pow(u, 0.9)),
      L = h * 0.27 * Math.pow(1 - u, 0.72) + 0.28,
      m = Math.round(lerp(8, 4, u));
    for (let j = 0; j < m; j++) {
      const a = (j / m) * TAU + i * 1.1 + R(-0.25, 0.25),
        l = L * R(0.78, 1.12),
        d = [Math.cos(a), 0, Math.sin(a)],
        dr = lerp(-0.38, 0.35, u) + R(-0.08, 0.08),
        X = nrm([d[0], dr, d[2]]).map((v) => (v * l) / 2),
        c = [X[0], y + X[1], X[2]],
        s = [-d[2], 0, d[0]],
        tl = R(-0.35, 0.35),
        w = l * 0.36,
        Y = nrm([s[0], tl, s[2]]).map((v) => v * w);
      const nn = nrm([d[0] * 0.75, 0.75, d[2] * 0.75]),
        ao = lerp(0.5, 1.05, u) * R(0.85, 1.12);
      k.kart(c, X, Y, nn, ao, DGU.cam);
      // dikey kart: yandan bakınca dal ince görünmesin
      k.kart([c[0], c[1] - w * 0.15, c[2]], X, [0, w * 0.62, 0], nn, ao * 0.8, DGU.cam);
    }
  }
  k.kart([0, h * 0.965, 0], [0.32, 0, 0], [0, 0.75, 0], [0, 1, 0], 1.05, [0.62, 0.55, 0.86, 0.95]);
  return k.son();
};
DG.palmiye = function (sd, h) {
  const r = mulberry32(sd),
    k = this.K(),
    R = (a, b) => a + r() * (b - a),
    L = [],
    Q = [];
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    L.push([0.7 * u * u, -0.5 + (h + 0.5) * u, 0.2 * u * u]);
    Q.push(lerp(0.32, 0.17, Math.min(1, u * 1.6)) * (i % 2 ? 1.1 : 1) + (i === 0 ? 0.12 : 0));
  }
  k.boru(L, Q, 9, 0.95);
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = i * 2.399 + R(-0.1, 0.1),
      u = i / n,
      d = [Math.cos(a), Math.sin(a)],
      l = R(3.2, 4.1),
      e0 = lerp(1.25, -0.25, u),
      sg = 5,
      w = 0.62;
    let p = [0.7, h, 0.2],
      e = e0;
    for (let j = 0; j < sg; j++) {
      const dl = l / sg,
        q = [p[0] + d[0] * Math.cos(e) * dl, p[1] + Math.sin(e) * dl, p[2] + d[1] * Math.cos(e) * dl],
        X = [0, 1, 2].map((t) => (q[t] - p[t]) / 2),
        c = [0, 1, 2].map((t) => (q[t] + p[t]) / 2),
        nn = nrm([-d[0] * Math.sin(e) + d[0] * 0.4, Math.cos(e) + 0.3, -d[1] * Math.sin(e) + d[1] * 0.4]);
      for (const s of [-1, 1]) {
        // her yarı aşağı sarkar: V kesit
        const Y = [-d[1] * s * w * 0.5, -0.2 * w, d[0] * s * w * 0.5];
        k.kart([c[0] + Y[0], c[1] + Y[1], c[2] + Y[2]], X, Y, nn, lerp(1, 0.62, u) * R(0.9, 1.1), [0.003 + (j / sg) * 0.49, s > 0 ? 0.25 : 0.25, 0.003 + ((j + 1) / sg) * 0.49, s > 0 ? 0.497 : 0.003]);
      }
      p = q;
      e -= lerp(0.32, 0.42, u);
    }
  }
  return k.son();
};
DG.servi = function (sd, h) {
  const r = mulberry32(sd),
    k = this.K(),
    R = (a, b) => a + r() * (b - a);
  k.boru([[0, -0.6, 0], [0, 1.2, 0], [0, h * 0.8, 0]], [0.3, 0.2, 0.05], 7, 0.7);
  for (let i = 0; i < 150; i++) {
    const u = Math.pow(r(), 0.9),
      y = h * lerp(0.07, 0.93, u),
      q = 1.12 * Math.pow(Math.sin(Math.PI * clamp(0.1 + u * 0.88, 0, 1)), 0.7) * (h / 12),
      a = r() * TAU,
      t = q * R(0.55, 1),
      c = [Math.cos(a) * t, y, Math.sin(a) * t],
      s = R(0.5, 0.85) * (h / 12),
      X = nrm([-Math.sin(a) + R(-0.5, 0.5), 0, Math.cos(a) + R(-0.5, 0.5)]).map((v) => v * s * 0.62),
      Y = nrm([-Math.cos(a) * 0.14, 1, -Math.sin(a) * 0.14]).map((v) => v * s * 1.35),
      nn = nrm([Math.cos(a), 0.45, Math.sin(a)]);
    k.kart(c, X, Y, nn, lerp(0.42, 1.05, clamp(t / q, 0, 1) ** 2) * lerp(0.7, 1.05, u), DGU.serv);
  }
  return k.son();
};
// ---------- ortak ışık: yakın ağaç ile uzak resmi aynı boyanır
DG.isik = `uniform vec3 uG,uK,uY; // güneş, gök, yer
  vec3 bitki(vec3 a,vec3 n,float ao,vec3 v){ if(aW.y>0.0) a=mix(a,vec3(0.78,0.82,0.88),aW.y*smoothstep(-0.1,0.65,n.y)*(0.4+0.45*ao)); float d=clamp(dot(n,aD)*0.72+0.28,0.0,1.0); float tl=pow(max(-dot(v,aD),0.0),3.0)*0.55; vec3 c=a*(uG*(d*mix(0.45,1.0,ao)+tl*ao*vec3(0.95,1.0,0.35))+mix(uY,uK,n.y*0.5+0.5)*mix(0.35,1.0,ao)); return c; }`;
DG.kur = function () {
  const T = GX.T,
    q = (this.q = this.N[GX.q] || this.N.high),
    V = [
      [() => this.genis(11, 8.6), 8.6, 0],
      [() => this.genis(29, 10.4), 10.4, 0],
      [() => this.cam(5, 13), 13, 1],
      [() => this.cam(17, 10), 10, 1],
      [() => this.palmiye(3, 9), 12, 2],
      [() => this.servi(7, 12.5), 12.5, 3],
    ];
  const tx = this.doku();
  this.uG = { value: new T.Color() };
  this.uK = { value: new T.Color() };
  this.uY = { value: new T.Color() };
  this.uR = { value: q[3] };
  this.rz = { value: new T.Vector2(1, 0) };
  const U = { ...FW.U, uG: this.uG, uK: this.uK, uY: this.uY, uR: this.uR, rz: this.rz, map: { value: tx } };
  // uzak resimler: her tür iki bakıştan, aynı modelden çizilir
  const Z = 256,
    n = V.length,
    rt = new T.WebGLRenderTarget(Z * n, Z * 2, { minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: true, anisotropy: 4 }),
    bm = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { map: { value: tx } },
      vertexShader: 'attribute float ao; varying vec2 u; varying float a; void main(){ u=uv; a=ao; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform sampler2D map; varying vec2 u; varying float a; void main(){ vec4 c=texture2D(map,u); if(c.a<0.45) discard; gl_FragColor=vec4(sqrt(c.rgb*clamp(a,0.0,1.3)),1.0); }',
    }),
    sc = new T.Scene(),
    cm = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100),
    R = GX.renderer,
    oc = R.getClearColor(new T.Color()),
    oa = R.getClearAlpha(),
    ort = R.getRenderTarget(),
    ac = R.autoClear;
  // ağaç biçimleri bir kez üretilir, her haritada yeniden kullanılır
  if (this.GR !== R) {
    this.G = [];
    this.GR = R;
  }
  R.setRenderTarget(rt);
  R.setClearColor(new T.Color(0.27, 0.34, 0.18), 0);
  R.autoClear = false;
  R.clear();
  this.bil = V.map(([f, h, tr], i) => {
    const g = this.G[i] || (this.G[i] = f());
    g.computeBoundingBox();
    const b = g.boundingBox,
      cy = (Math.max(0, b.min.y) + b.max.y) / 2,
      r = Math.max(b.max.y - cy, Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z)) * 1.04;
    const m = new T.Mesh(g, bm);
    m.frustumCulled = false;
    sc.add(m);
    for (let e = 0; e < 2; e++) {
      const w = e ? 0.95 : 0.12;
      cm.left = cm.bottom = -r;
      cm.right = cm.top = r;
      cm.position.set(0, cy + Math.sin(w) * 40, Math.cos(w) * 40);
      cm.up.set(0, 1, 0);
      cm.lookAt(0, cy, 0);
      cm.updateProjectionMatrix();
      rt.viewport.set(i * Z, e * Z, Z, Z);
      rt.scissor.set(i * Z, e * Z, Z, Z);
      rt.scissorTest = true;
      R.setRenderTarget(rt);
      R.render(sc, cm);
    }
    sc.remove(m);
    return { cy, r, h, tr };
  });
  rt.viewport.set(0, 0, Z * n, Z * 2);
  rt.scissorTest = false;
  R.setRenderTarget(ort);
  R.setClearColor(oc, oa);
  R.autoClear = ac;
  bm.dispose();
  this.rt = rt;
  // uzak ağaçlar: kameraya dönen tek dörtgen
  const Q = new T.InstancedBufferGeometry();
  Q.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  Q.setIndex([0, 1, 2, 0, 2, 3]);
  this.F = { a: new Float32Array(q[0] * 4), b: new Float32Array(q[0] * 4) };
  this.B = { a: new Float32Array(q[0] * 4), b: new Float32Array(q[0] * 4) };
  this.iA = new T.InstancedBufferAttribute(this.F.a, 4); // x y z ölçek
  this.iB = new T.InstancedBufferAttribute(this.F.b, 4); // tür, ton, dönüş, ayna
  this.iA.setUsage(T.DynamicDrawUsage);
  this.iB.setUsage(T.DynamicDrawUsage);
  Q.setAttribute('A', this.iA);
  Q.setAttribute('B', this.iB);
  Q.instanceCount = 0;
  const bl = this.bil.map((b) => new T.Vector2(b.cy, b.r));
  const ton = 'vec3 ton(vec3 c,float t){ return c*mix(vec3(0.84,0.94,0.86),vec3(1.24,1.06,0.80),fract(t*7.13))*(0.78+0.42*fract(t*3.7)); }';
  this.fm = new T.ShaderMaterial({
    uniforms: { ...U, im: { value: rt.texture }, bl: { value: bl }, uE: { value: q[1] } },
    vertexShader: `attribute vec4 A,B; uniform vec2 bl[${n}]; uniform float uR,uE; varying vec2 u,s; varying vec3 w,X,Y,Z; varying float t;
      void main(){ int k=int(B.x+0.5); vec2 b=bl[k]; float sc=A.w; vec3 c=A.xyz+vec3(0.0,b.x*sc,0.0), v=cameraPosition-c; float d=length(v); Z=v/d; X=normalize(cross(vec3(0.0,1.0,0.0),Z)); Y=cross(Z,X);
      sc*=1.0-smoothstep(uE*0.86,uE,distance(cameraPosition.xz,A.xz)); float el=step(0.52,Z.y); s=position.xy; vec2 q=position.xy; q.x*=B.w; w=c+(X*position.x+Y*position.y)*b.y*sc; u=vec2((B.x+0.5+q.x*0.496)/${n}.0,(el+0.5+q.y*0.496)*0.5); t=B.y;
      gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); if(d<uR||sc<0.01) gl_Position=vec4(2.0,2.0,2.0,1.0); }`,
    fragmentShader: `${FW.aer}${this.isik}${ton} uniform sampler2D im; varying vec2 u,s; varying vec3 w,X,Y,Z; varying float t;
      void main(){ vec4 c=texture2D(im,u); float a=c.a*1.35; if(a<0.42) discard; vec2 q=vec2(s.x,s.y*1.05-0.1); vec3 n=normalize(X*q.x+Y*q.y+Z*sqrt(max(0.05,1.0-dot(q,q)))+vec3(0.0,0.25,0.0));
      vec3 al=ton(c.rgb*c.rgb,t); float ao=clamp(dot(c.rgb,vec3(0.33))*3.2,0.62,1.0); vec3 o=bitki(al,n,ao,normalize(cameraPosition-w)); gl_FragColor=vec4(aer(o,w,cameraPosition),clamp((a-0.42)/max(fwidth(a),0.02)+0.5,0.0,1.0));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
    alphaToCoverage: GX.q !== 'low',
  });
  this.fr = new T.Mesh(Q, this.fm);
  this.fr.frustumCulled = false;
  FW.g.add(this.fr);
  // yakın ağaçlar: gerçek dal ve yaprak
  this.nm = null;
  this.ne = [];
  if (q[4]) {
    this.nm = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: U,
      vertexShader: `attribute float ao; attribute vec4 A,B; uniform float uR; uniform vec2 rz; varying vec2 u; varying vec3 w,n; varying float t,a_;
      void main(){ float c=cos(B.z),s=sin(B.z); vec3 p=position*A.w; float yk=step(uv.x,0.752); float k=position.y*0.016*rz.x; p.xz+=vec2(sin(aT*1.3+A.x*0.3+position.y*0.22),cos(aT*1.1+A.z*0.3))*k*k*1.6; p+=yk*0.035*rz.x*vec3(sin(aT*5.1+position.x*7.0+position.y*3.0),sin(aT*6.3+position.z*8.0),cos(aT*4.7+position.x*6.0));
      p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z); n=vec3(c*normal.x+s*normal.z,normal.y,-s*normal.x+c*normal.z); w=p+A.xyz; u=uv; t=B.y; a_=ao; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);
      if(distance(cameraPosition,A.xyz+vec3(0.0,BLC*A.w,0.0))>=uR) gl_Position=vec4(2.0,2.0,2.0,1.0); }`.replace('attribute float ao;', 'attribute float ao; uniform float BLC; uniform float aT;'),
      fragmentShader: `${FW.aer}${this.isik}${ton} uniform sampler2D map; varying vec2 u; varying vec3 w,n; varying float t,a_;
      void main(){ vec4 c=texture2D(map,u); float a=c.a; if(a<0.25) discard; vec3 N=normalize(n); vec3 al=ton(c.rgb,t); vec3 o=bitki(al*min(a_,1.2),N,clamp(a_,0.0,1.0),normalize(cameraPosition-w)); gl_FragColor=vec4(aer(o,w,cameraPosition),clamp((a-0.42)/max(fwidth(a),0.05)+0.5,0.0,1.0));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
      alphaToCoverage: true,
    });
    this.ne = this.G.map((g, i) => {
      if (!APT.some((A) => A.ag[this.bil[i].tr])) return null;
      const I = new T.InstancedBufferGeometry();
      for (const k in g.attributes) I.setAttribute(k, g.attributes[k]);
      I.setIndex(g.index);
      const a = new T.InstancedBufferAttribute(new Float32Array(q[4] * 4), 4),
        b = new T.InstancedBufferAttribute(new Float32Array(q[4] * 4), 4);
      a.setUsage(T.DynamicDrawUsage);
      b.setUsage(T.DynamicDrawUsage);
      I.setAttribute('A', a);
      I.setAttribute('B', b);
      I.instanceCount = 0;
      const mt = this.nm.clone();
      for (const k in U) mt.uniforms[k] = U[k];
      mt.uniforms.BLC = { value: this.bil[i].cy };
      const m = new T.Mesh(I, mt);
      m.frustumCulled = false;
      m.visible = false;
      FW.g.add(m);
      return { m, a, b, n: 0 };
    });
  }
  this.golgeKur(U);
  this.cimenKur(U);
  this.g = FW.g;
  this.n = 0;
  this.ok = 1;
  this.agOku();
  this.boya();
};
// saat ve hava değişince ışık renkleri
DG.boya = function () {
  const t = FW.th;
  if (t && this.cp) this.cp.emissiveIntensity = t.night ? 0.9 : t.al ? 0.4 : 0.03;
  if (!t || !this.uG) return;
  if (this.gm) this.gm.material.uniforms.uN.value = (t.night ? 0.35 : 1) * (1 - FW.W.k * 0.75);
  this.uG.value.set(t.sunC).multiplyScalar((t.sunI / Math.PI) * 1.05);
  this.uK.value.set(t.hemi[0]).multiplyScalar((t.hemi[2] / Math.PI) * 1.5);
  this.uY.value.set(t.hemi[1]).multiplyScalar((t.hemi[2] / Math.PI) * 0.95);
};
// ---------- arazinin çizilen ağından yükseklik
DG.yer = function (x, z) {
  const g = FW.near,
    P = g && g.M.geometry.attributes.position.array;
  if (!g || g.ox == null) return FW.h(x, z);
  const h = (g.n * g.st) / 2,
    u = (x - g.ox + h) / g.st,
    v = (z - g.oz + h) / g.st;
  if (u < 1 || v < 1 || u >= g.n - 1 || v >= g.n - 1) return FW.h(x, z);
  const i = Math.floor(u),
    j = Math.floor(v),
    a = u - i,
    b = v - j,
    o = (j * g.N + i) * 3 + 1,
    H = (k) => P[k];
  const p = H(o + 3),
    q = H(o + g.N * 3);
  return a + b < 1 ? H(o) + (p - H(o)) * a + (q - H(o)) * b : H(o + g.N * 3 + 3) + (q - H(o + g.N * 3 + 3)) * (1 - a) + (p - H(o + g.N * 3 + 3)) * (1 - b);
};
// ---------- ekim: ızgara satır satır, kareye yayılarak taranır; bitince bir kerede görünür
DG.ek = function (cx, cz, now) {
  if (this.g !== FW.g) this.kur();
  this.is = { cx, cz, j: null, n: 0 };
  if (now || !this.n) while (this.is) this.adim(9999);
};
DG.adim = function (bt) {
  const w = this.is;
  if (!w) return;
  const [max, R, S] = this.q,
    { cx, cz } = w,
    i0 = Math.floor((cx - R) / S),
    i1 = Math.floor((cx + R) / S),
    j1 = Math.floor((cz + R) / S),
    P0 = APT[0],
    P1 = APT[1],
    { a: A, b: B } = this.B,
    hs = (i, j) => nzT[((j & 255) << 8) | (i & 255)],
    pf = (x, z) => {
      const t = FW.mx(x, z),
        fo = nz(x / 1500 + 3, z / 1500),
        gr = nz(x / 170 + 7, z / 170),
        th = 0.85 - 0.6 * lerp(P0.c[13], P1.c[13], t);
      return lerp(P0.ay, P1.ay, t) * (fo > th - 0.03 ? 0.5 + 0.5 * sstep(0.3, 0.55, gr) : gr > 0.66 ? 0.42 : gr > 0.52 ? 0.13 : 0.05);
    };
  if (w.j == null) {
    w.j = Math.floor((cz - R) / S);
    let s = 0;
    for (let j = w.j; j <= j1; j += 3) for (let i = i0; i <= i1; i += 3) if ((i * S - cx) ** 2 + (j * S - cz) ** 2 < R * R) s += Math.min(1, pf((i + 0.5) * S, (j + 0.5) * S));
    w.k = Math.min(1.5, (max * 0.95) / Math.max(1, s * 9));
    // şehrin ağaçları önce dizilir
    for (const c of KT.L)
      for (const t of c.ag || []) {
        if (w.n >= max * 0.6 || (t[0] - cx) ** 2 + (t[2] - cz) ** 2 > R * R) continue;
        const o = w.n++ * 4;
        A[o] = t[0];
        A[o + 1] = t[1];
        A[o + 2] = t[2];
        A[o + 3] = t[3];
        B[o] = t[4];
        B[o + 1] = t[5];
        B[o + 2] = t[6] * TAU;
        B[o + 3] = t[5] < 0.5 ? -1 : 1;
      }
  }
  for (let e = 0; e < bt && w.j <= j1 && w.n < max; e++, w.j++) {
    const j = w.j;
    for (let i = i0; i <= i1 && w.n < max; i++) {
      const a = hs(i, j),
        b = hs(i + 37, j + 91),
        x = (i + a) * S,
        z = (j + b) * S,
        d2 = (x - cx) ** 2 + (z - cz) ** 2;
      if (d2 > R * R || hs(i + 71, j + 13) > pf(x, z) * w.k) continue;
      let hv = 0;
      for (const Q of APT)
        if ((x > Q.x - 420 && x < Q.x + Q.L + 420 && z > Q.z - 170 && z < Q.z + 440) || (Math.abs(z - Q.z) < 230 && x > Q.x - 3600 && x < Q.x + Q.L + 3600)) hv = 1;
      if (hv) continue;
      const y = this.yer(x, z);
      if (y < 3.2 || FW.rF(x, z) < 26) continue;
      const mt = FW.mx(x, z),
        K = hs(i + 5, j + 57) < mt ? P1 : P0;
      if (y - lerp(P0.y, P1.y, mt) > Math.min(820, Math.abs(K.c[14]) + 130) || FW.dolu(x, z, 14) || FW.R.gol.some((g) => golIc(g, x, z) > -12)) continue;
      const tr = FW.agac(K, x, z, y, b),
        v = tr === 0 ? (a < 0.5 ? 0 : 1) : tr === 1 ? (b < 0.6 ? 2 : 3) : tr + 2,
        o = w.n++ * 4,
        cl = hs(i + 19, j + 3) < 0.16 && tr !== 2; // çalı ve fidan
      A[o] = x;
      A[o + 1] = y - 0.15;
      A[o + 2] = z;
      A[o + 3] = cl ? 0.24 + b * 0.22 : 0.68 + b * 0.68;
      B[o] = v;
      B[o + 1] = a;
      B[o + 2] = b * TAU;
      B[o + 3] = a * 13 - Math.floor(a * 13) < 0.5 ? -1 : 1;
    }
  }
  if (w.j > j1 || w.n >= max) {
    const F = this.F;
    F.a.set(this.B.a);
    F.b.set(this.B.b);
    this.iA.needsUpdate = this.iB.needsUpdate = true;
    this.n = this.fr.geometry.instanceCount = w.n;
    if (this.gm) this.gm.geometry.instanceCount = w.n;
    this.is = null;
    this.yk = null;
  }
};
DG.yakin = function (c) {
  const Rn = this.q[3] + 22,
    { a, b } = this.F;
  for (const e of this.ne) if (e) e.n = 0;
  for (let i = 0; i < this.n; i++) {
    const o = i * 4,
      dx = a[o] - c.x,
      dz = a[o + 2] - c.z;
    if (dx * dx + dz * dz > Rn * Rn) continue;
    const e = this.ne[b[o]];
    if (!e || e.n >= this.q[4]) continue;
    const k = e.n++ * 4;
    for (let j = 0; j < 4; j++) {
      e.a.array[k + j] = a[o + j];
      e.b.array[k + j] = b[o + j];
    }
  }
  for (const e of this.ne)
    if (e) {
      e.m.visible = e.n > 0;
      e.m.geometry.instanceCount = e.n;
      e.a.needsUpdate = e.b.needsUpdate = true;
    }
  this.yk = { x: c.x, z: c.z };
};
// ---------- çimen: kamerayla gezen ızgara, tamamı ekran kartında dizilir; yükseklik ve renk arazi ağından
DG.cimenDoku = function () {
  if (this.cx && this.cxR === GX.renderer) return this.cx;
  this.cxR = GX.renderer;
  const r = mulberry32(77);
  return (this.cx = GX.tex(1024, 256, (g) => {
    g.clearRect(0, 0, 1024, 256);
    for (let v = 0; v < 4; v++)
      for (let k = 0; k < 74; k++) {
        const x0 = v * 256 + 128 + (r() - 0.5) * 196,
          h = ((v === 1 ? 150 : 95) + r() * 95) * (1 - Math.abs(x0 - v * 256 - 128) / 260),
          b = (r() - 0.5) * 70,
          w = 2 + r() * 2.6,
          l = 62 + (k / 74) * 70 + r() * 42;
        const y0 = 256 - r() * r() * 60; // kökler ayrı boyda: kartın alt kenarı düz çizgi görünmesin
        g.fillStyle = `rgb(${l * 1.02},${l * 1.08},${l * 0.8})`;
        g.beginPath();
        g.moveTo(x0 - w * 0.4, y0);
        g.quadraticCurveTo(x0 + b * 0.2 - w, 256 - h * 0.6, x0 + b, 256 - h);
        g.quadraticCurveTo(x0 + b * 0.2 + w, 256 - h * 0.6, x0 + w * 0.4, y0);
        g.fill();
        if (v === 1 && k % 5 === 0) {
          g.fillStyle = `rgb(${l * 1.5},${l * 1.35},${l * 0.85})`;
          g.beginPath();
          g.ellipse(x0 + b, 256 - h, 4, 13, b * 0.004, 0, TAU);
          g.fill();
        }
        if (v > 1 && k % 9 === 0) {
          const y = 256 - h * 0.95;
          g.fillStyle = v === 2 ? '#fffdf6' : '#ffd92a';
          for (let q = 0; q < 7; q++) {
            g.beginPath();
            g.ellipse(x0 + b + Math.cos((q / 7) * TAU) * 6, y + Math.sin((q / 7) * TAU) * 6, 5, 3.4, (q / 7) * TAU, 0, TAU);
            g.fill();
          }
          g.fillStyle = v === 2 ? '#f0b81c' : '#c98a10';
          g.beginPath();
          g.arc(x0 + b, y, 4, 0, TAU);
          g.fill();
        }
      }
  }));
};
DG.yuk = 'uniform highp sampler2D tg; uniform vec4 go; vec4 yuk(vec2 p){ vec2 g=(p-go.xy)/go.z; if(g.x<1.0||g.y<1.0||g.x>go.w-3.0||g.y>go.w-3.0) return vec4(0.0,0.0,0.0,-999.0); ivec2 i=ivec2(floor(g)); vec2 k=fract(g); vec4 b=texelFetch(tg,i+ivec2(1,0),0), c=texelFetch(tg,i+ivec2(0,1),0), a=k.x+k.y<1.0?texelFetch(tg,i,0):texelFetch(tg,i+ivec2(1,1),0); return k.x+k.y<1.0?a+(b-a)*k.x+(c-a)*k.y:a+(c-a)*(1.0-k.x)+(b-a)*(1.0-k.y); }';
// ağaçların yerdeki gölgesi: güneşin tersine uzayan yumuşak leke
DG.golgeKur = function (U) {
  const T = GX.T,
    N = FW.near.N;
  this.gm = null;
  if (GX.q === 'low') return;
  this.tg = new T.DataTexture(new Float32Array(N * N * 4), N, N, T.RGBAFormat, T.FloatType);
  this.tg.minFilter = this.tg.magFilter = T.NearestFilter;
  this.cu = { tg: { value: this.tg }, go: { value: new T.Vector4(0, 0, FW.near.st, N) } };
  const G = new T.InstancedBufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute([-1, 0, -1, -1, 0, 1, 1, 0, 1, 1, 0, -1], 3));
  G.setIndex([0, 1, 2, 0, 2, 3]);
  G.setAttribute('A', this.iA);
  G.setAttribute('B', this.iB);
  G.instanceCount = 0;
  this.gm = new T.Mesh(
    G,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -40,
      uniforms: { ...U, ...this.cu, bl: { value: this.bil.map((b) => new T.Vector2(b.cy, b.r)) }, uN: { value: 1 } },
      vertexShader: `attribute vec4 A,B; uniform vec2 bl[${this.bil.length}]; uniform vec3 aD; ${DG.yuk} varying vec2 s; varying float f;
        void main(){ gl_Position=vec4(2.0,2.0,2.0,1.0); f=0.0; s=position.xz; float d=distance(cameraPosition,A.xyz); if(d>1100.0) return; vec2 b=bl[int(B.x+0.5)]*A.w; vec2 L=-normalize(aD.xz+1e-4); float k=min(2.6,length(aD.xz)/max(aD.y,0.12)); float r=b.y*0.62; vec2 c=A.xz+L*b.x*k*0.62; vec2 p=c+L*position.x*(r+b.x*k*0.55)+vec2(-L.y,L.x)*position.z*r;
        vec4 v=yuk(p); if(v.a<0.5) return; f=1.0-smoothstep(700.0,1100.0,d); gl_Position=projectionMatrix*viewMatrix*vec4(p.x,v.a+0.05+d*0.0004,p.y,1.0); }`,
      fragmentShader: 'uniform float uN; varying vec2 s; varying float f; void main(){ float r=length(s); float a=(1.0-smoothstep(0.35,1.0,r))*0.62*f*uN; if(a<0.01) discard; gl_FragColor=vec4(0.012,0.018,0.012,a); }',
    }),
  );
  this.gm.frustumCulled = false;
  this.gm.renderOrder = 1;
  FW.g.add(this.gm);
};
DG.cimenKur = function (U) {
  const T = GX.T,
    [, , , , , sayi, R] = this.q;
  this.cm = null;
  if (!sayi) return;
  const n = Math.floor(Math.sqrt(sayi)),
    cs = (R * 2) / n,
    G = new T.InstancedBufferGeometry(),
    P = [],
    V = [],
    I = [];
  for (let k = 0; k < 2; k++) {
    const a = k * 1.57 + 0.4,
      c = Math.cos(a) * 0.5,
      s = Math.sin(a) * 0.5,
      b = P.length / 3;
    P.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s);
    V.push(0, 0, 1, 0, 1, 1, 0, 1);
    I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  G.setAttribute('uv', new T.Float32BufferAttribute(V, 2));
  G.setIndex(I);
  G.instanceCount = n * n;
  Object.assign(this.cu, { ap: { value: APT.map((A) => new T.Vector3(A.x, A.z, A.L)) }, cg: { value: this.cimenDoku() } });
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { ...U, ...this.cu },
    vertexShader: `${DG.yuk} uniform vec3 ap[2]; uniform float aT; uniform vec2 rz; varying vec2 u; varying vec3 w,gc; varying float h_;
      float hs(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      bool kap(vec2 p){ for(int k=0;k<2;k++){ vec2 q=p-ap[k].xy; float L=ap[k].z; if(distance(q,vec2(${HPAD.x.toFixed(1)},${HPAD.z.toFixed(1)}))<${(HPAD.r + 0.3).toFixed(1)}) return true; if(q.x<-60.4||q.x>L+60.4||q.y<-30.4||q.y>330.4) continue; if(q.y<30.4) return true; if(q.y>97.7&&q.y<122.3&&q.x>19.7&&q.x<L-19.7) return true; if(q.y>149.7&&q.x>19.7&&q.x<980.3) return true; if(q.y<152.3&&(abs(q.x-60.0)<13.3||abs(q.x-900.0)<13.3||abs(q.x-1750.0)<13.3||abs(q.x-L+60.0)<13.3)) return true; } return false; }
      void main(){ gl_Position=vec4(2.0,2.0,2.0,1.0); const int n=${n}; const float cs=${cs.toFixed(5)}; vec2 ce=floor(cameraPosition.xz/cs)+vec2(float(gl_InstanceID%n),float(gl_InstanceID/n))-float(n/2); vec2 id=mod(ce,4096.0); float r1=hs(id),r2=hs(id+17.3),r3=hs(id+41.7); vec2 p=(ce+vec2(r1,r2))*cs;
      float d=distance(p,cameraPosition.xz), f=1.0-smoothstep(${(R * 0.62).toFixed(1)},${(R * 0.98).toFixed(1)},d); u=vec2(0.0); w=gc=vec3(0.0); h_=0.0; if(f<=r3*0.55||kap(p)) return;
      vec4 v=yuk(p); if(v.a<1.2||v.r>0.5) return; gc=v.rgb;
      float pt=hs(floor(p/3.7)), H=(0.12+0.13*r3+0.26*step(0.88,pt)*r1)*f, W=0.6+0.35*r2; float q=r3*6.283; vec3 o=position; o.xz=mat2(cos(q),sin(q),-sin(q),cos(q))*o.xz*W; o.y*=H; float ru=sin(aT*2.1+p.x*0.35+p.y*0.2)*0.6+sin(aT*5.3+p.x*1.7)*0.25; o.xz+=vec2(1.0,0.6)*uv.y*uv.y*H*0.32*rz.x*(ru+0.5);
      w=vec3(p.x,v.a-0.035,p.y)+o; float ti=pt>0.95?2.0+floor(r1*2.0):step(0.7,r2); u=vec2((ti+uv.x*0.98+0.01)*0.25,uv.y); h_=uv.y; gc*=mix(vec3(0.72,0.8,0.7),vec3(1.12,1.02,0.86),r1); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0); }`,
    fragmentShader: `${FW.aer}${this.isik} uniform sampler2D cg; varying vec2 u; varying vec3 w,gc; varying float h_;
      void main(){ vec4 c=texture2D(cg,u); if(c.a<0.3) discard; float l=dot(c.rgb,vec3(0.33)), sy=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)); vec3 al=gc*(0.46+l*3.0)*mix(0.95,1.2,h_); al=mix(al,c.rgb*0.8,smoothstep(0.62,0.8,max(l,sy))); vec3 v=normalize(cameraPosition-w); vec3 o=bitki(al,normalize(vec3(0.0,1.0,0.0)+v*0.25),mix(0.42,1.0,h_),v); gl_FragColor=vec4(aer(o,w,cameraPosition),clamp((c.a-0.42)/max(fwidth(c.a),0.05)+0.5,0.0,1.0));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
    alphaToCoverage: true,
  });
  this.cm = new T.Mesh(G, m);
  this.cm.frustumCulled = false;
  this.cm.visible = false;
  FW.g.add(this.cm);
};
// yakın arazi ağı değişince: renk ve yükseklik ekran kartına
DG.agOku = function () {
  const g = FW.near;
  if (!this.gm || !g || g.ox == null) return;
  const D = this.tg.image.data,
    P = g.M.geometry.attributes.position.array,
    C = g.M.geometry.attributes.color.array;
  for (let i = 0, n = g.N * g.N; i < n; i++) {
    D[i * 4] = C[i * 3];
    D[i * 4 + 1] = C[i * 3 + 1];
    D[i * 4 + 2] = C[i * 3 + 2];
    D[i * 4 + 3] = P[i * 3 + 1];
  }
  this.tg.needsUpdate = true;
  this.cu.go.value.set(g.ox - (g.n * g.st) / 2, g.oz - (g.n * g.st) / 2, g.st, g.N);
};
HK.on('frame', () => {
  if (!DG.ok || DG.g !== FW.g) return;
  const c = GX.cam.position;
  if (DG.is) DG.adim(5);
  if (DG.ne.length && (!DG.yk || Math.hypot(DG.yk.x - c.x, DG.yk.z - c.z) > 12)) DG.yakin(c);
  if (DG.cm) DG.cm.visible = !TN.agiz(c) && c.y - DG.yer(c.x, c.z) < 34;
  DG.rz.value.x = 1 + Math.min(1.8, FW.W.rz * 0.13);
});

// ---------- kaplama dokuları: agregalı asfalt ve derzli beton (1 cm'lik nokta), zeminde çimen ve toprak
DG.asfalt = function () {
  const r = mulberry32(14);
  return GX.tex(
    1024,
    1024,
    (g, w) => {
      g.fillStyle = '#4b4c4d';
      g.fillRect(0, 0, w, w);
      for (let k = 0; k < 60; k++) {
        const x = r() * w,
          y = r() * w,
          q = 60 + r() * 190,
          e = r() < 0.5;
        for (const ox of [-w, 0, w])
          for (const oy of [-w, 0, w]) {
            const h = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q);
            h.addColorStop(0, e ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)');
            h.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = h;
            g.fillRect(x + ox - q, y + oy - q, q * 2, q * 2);
          }
      }
      for (let k = 0; k < 74000; k++) {
        const s = 0.8 + r() * r() * 3.4,
          v = r();
        g.fillStyle = v < 0.5 ? `rgba(18,18,20,${0.16 + r() * 0.34})` : v < 0.93 ? `rgba(176,174,168,${0.08 + r() * 0.26})` : `rgba(150,120,92,${0.1 + r() * 0.24})`;
        g.beginPath();
        g.ellipse(r() * w, r() * w, s, s * (0.55 + r() * 0.45), r() * 3, 0, TAU);
        g.fill();
      }
      // kılcal çatlak ve üstünden çekilen zift
      for (let k = 0; k < 2; k++) {
        let x = r() * w,
          y = r() * w,
          a = r() * TAU;
        const z = k < 1;
        g.strokeStyle = z ? 'rgba(20,20,22,.34)' : 'rgba(16,16,18,.36)';
        g.lineWidth = z ? 6 : 1.4;
        g.lineCap = g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(x, y);
        for (let i = 0; i < 26; i++) {
          a += (r() - 0.5) * 0.5;
          x += Math.cos(a) * 17;
          y += Math.sin(a) * 17;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    },
    true,
  );
};
DG.beton = function () {
  const r = mulberry32(15);
  return GX.tex(
    1024,
    1024,
    (g, w) => {
      const h = w / 2;
      for (let a = 0; a < 2; a++)
        for (let b = 0; b < 2; b++) {
          const l = 134 + (r() - 0.5) * 12;
          g.fillStyle = `rgb(${l + 3},${l + 1},${l - 6})`;
          g.fillRect(a * h, b * h, h, h);
        }
      for (let k = 0; k < 46; k++) {
        const x = r() * w,
          y = r() * w,
          q = 40 + r() * 150,
          G = g.createRadialGradient(x, y, 0, x, y, q);
        G.addColorStop(0, r() < 0.45 ? 'rgba(255,255,250,.07)' : 'rgba(52,46,36,.09)');
        G.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = G;
        g.fillRect(x - q, y - q, q * 2, q * 2);
      }
      // süpürge izi ve ince agrega
      for (let k = 0; k < 9000; k++) {
        g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * 0.07})` : `rgba(30,28,22,${r() * 0.08})`;
        g.fillRect(r() * w, r() * w, 12 + r() * 60, 1);
      }
      for (let k = 0; k < 26000; k++) {
        const s = 0.7 + r() * 1.5;
        g.fillStyle = r() < 0.55 ? `rgba(60,56,48,${0.08 + r() * 0.26})` : `rgba(240,238,228,${0.06 + r() * 0.22})`;
        g.fillRect(r() * w, r() * w, s, s);
      }
      // yağ lekeleri: silik; doku yinelendiği için belirgin olursa desen gibi görünür
      for (let k = 0; k < 4; k++) {
        const x = r() * w,
          y = r() * w,
          q = 20 + r() * 60,
          G = g.createRadialGradient(x, y, 0, x, y, q);
        G.addColorStop(0, 'rgba(30,26,20,.10)');
        G.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = G;
        g.fillRect(x - q, y - q, q * 2, q * 2);
      }
      // derzler: ziftli dolgu, kenarında açık pah
      for (const p of [0, h]) {
        g.fillStyle = 'rgba(236,232,220,.35)';
        g.fillRect(p + 5, 0, 2, w);
        g.fillRect(0, p + 5, w, 2);
        g.fillStyle = 'rgba(28,26,24,.85)';
        g.fillRect(p, 0, 5, w);
        g.fillRect(0, p, w, 5);
      }
    },
    true,
  );
};
// yakından bakınca görünen zemin: çimen tutamları, toprak, taş (gri: arazi rengiyle çarpılır)
DG.zemin = function () {
  const r = mulberry32(16);
  return GX.tex(
    1024,
    1024,
    (g, w) => {
      g.fillStyle = '#2e2e2e';
      g.fillRect(0, 0, w, w);
      for (let k = 0; k < 300; k++) {
        const x = r() * w,
          y = r() * w,
          q = 10 + r() * 60;
        g.fillStyle = r() < 0.5 ? 'rgba(30,30,30,.10)' : 'rgba(210,210,210,.06)';
        g.beginPath();
        g.ellipse(x, y, q, q * 0.6, r() * 3, 0, TAU);
        g.fill();
      }
      g.lineCap = 'round';
      for (let k = 0; k < 26000; k++) {
        const x = r() * w,
          y = r() * w,
          a = r() * TAU,
          L = 10 + r() * 30,
          l = 24 + (k / 26000) * 130 + r() * 90;
        g.strokeStyle = `rgba(${l},${l},${l},.95)`;
        g.lineWidth = 1.4 + r() * 2.6;
        for (const ox of x < 40 ? [0, w] : x > w - 40 ? [0, -w] : [0])
          for (const oy of y < 40 ? [0, w] : y > w - 40 ? [0, -w] : [0]) {
            g.beginPath();
            g.moveTo(x + ox, y + oy);
            g.quadraticCurveTo(x + ox + Math.cos(a) * L * 0.6, y + oy + Math.sin(a) * L * 0.6, x + ox + Math.cos(a + 0.5) * L, y + oy + Math.sin(a + 0.5) * L);
            g.stroke();
          }
      }
    },
    true,
    true,
  );
};
// kaplamada büyük ölçekli yıpranma: teker lastiği izleri, yama tonları, yağ yolu
DG.kaplama = function (m, k, L, dt) {
  m.customProgramCacheKey = () => 'kpl2' + k;
  m.onBeforeCompile = (s) => {
    s.uniforms.kd = { value: dt };
    s.uniforms.kL = { value: L };
    s.uniforms.aW = FW.U.aW;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 kp; uniform float kL;').replace('#include <begin_vertex>', '#include <begin_vertex>\n { vec4 q=modelMatrix*vec4(position,1.0); kp=q.xz; }');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 kp; uniform sampler2D kd; uniform float kL; uniform vec2 aW; float kR_=0.0; float kS_=0.0;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float k1=texture2D(kd,kp/173.0).g, k2=texture2D(kd,kp/41.0+0.3).g, k3=texture2D(kd,kp/9.7).g; diffuseColor.rgb*=0.80+k1*0.22+k2*0.16+(k3-0.5)*0.14;
        ${
          k === 'pist'
            ? `{ vec2 q=vPst; float e=min(q.x,kL-q.x); float bt=smoothstep(150.0,330.0,e)*(1.0-smoothstep(520.0,980.0,e)); float y=abs(q.y); float sr=texture2D(kd,vec2(q.x/260.0,q.y/3.1)).g*0.6+texture2D(kd,vec2(q.x/90.0,q.y/0.9)).g*0.4;
               float iz=(exp(-pow((y-3.0)/1.5,2.0))+0.8*exp(-pow((y-5.6)/1.2,2.0)))*smoothstep(0.34,0.62,sr); float yol=exp(-pow(y/7.5,2.0))*0.18; diffuseColor.rgb*=1.0-clamp(iz*bt*0.78+yol*smoothstep(0.3,0.6,sr),0.0,0.8); kR_=-iz*bt*0.2;
               float ek=abs(fract(q.y/7.5+0.5)-0.5)*7.5; diffuseColor.rgb*=1.0-0.35*(1.0-smoothstep(0.03,0.03+fwidth(q.y)*1.5,ek))*clamp(0.06/(fwidth(q.y)+1e-4),0.0,1.0); }`
            : k==='apr' ? `{ float y1=smoothstep(0.60,0.74,texture2D(kd,kp/31.0+0.61).g)*smoothstep(0.45,0.6,texture2D(kd,kp/7.3).g); diffuseColor.rgb*=1.0-0.34*y1; vec2 ka=floor(kp/6.0); diffuseColor.rgb*=0.94+0.12*fract(sin(dot(ka,vec2(12.98,78.23)))*43758.5); }` : ''
        }
        if(aW.x>0.0){ float su=smoothstep(0.50,0.62,k2*0.6+k1*0.4); kS_=aW.x*(0.62+0.38*su); diffuseColor.rgb*=1.0-0.42*kS_; }
        if(aW.y>0.0){ float ks=smoothstep(0.42,0.66,k2*0.55+k3*0.25+k1*0.2); diffuseColor.rgb=mix(diffuseColor.rgb*0.8,vec3(0.78,0.82,0.88),aW.y*(0.16+0.66*ks)); }`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(clamp(roughnessFactor+kR_,0.3,1.0),0.09,kS_*0.92);');
    if (k === 'pist') {
      s.vertexShader = s.vertexShader.replace('varying vec2 kp;', 'varying vec2 kp,vPst;').replace('kp=q.xz; }', 'kp=q.xz; vPst=vec2(position.x+kL*0.5,position.y); }');
      s.fragmentShader = s.fragmentShader.replace('varying vec2 kp;', 'varying vec2 kp,vPst;');
    }
  };
};

// terminalin cam cephesi: doğramalar, iki kat, içeride ışık ve bekleyenler; gece içi aydınlık
DG.cephe = function (G, x0, n) {
  const T = GX.T;
  if (!this.cp || this.cpR !== GX.renderer) {
    this.cpR = GX.renderer;
    const ciz = (gece) => (g, w, h) => {
      const r = mulberry32(9),
        H = g.createLinearGradient(0, 0, 0, h);
      H.addColorStop(0, gece ? '#0b0f14' : '#8fb0c8');
      H.addColorStop(0.5, gece ? '#0b0f14' : '#5d7d94');
      H.addColorStop(1, gece ? '#0b0f14' : '#33454f');
      g.fillStyle = H;
      g.fillRect(0, 0, w, h);
      for (const [y, a] of [[h * 0.1, h * 0.36], [h * 0.56, h * 0.38]]) {
        const q = g.createLinearGradient(0, y, 0, y + a);
        q.addColorStop(0, gece ? 'rgba(255,226,170,.95)' : 'rgba(255,240,205,.42)');
        q.addColorStop(1, gece ? 'rgba(170,130,84,.8)' : 'rgba(40,50,56,.5)');
        g.fillStyle = q;
        g.fillRect(0, y, w, a);
        for (let x = 20; x < w; x += 46) {
          g.fillStyle = gece ? '#fff6de' : 'rgba(255,252,238,.75)';
          g.fillRect(x, y + 6, 26, 4);
        }
        for (let k = 0; k < 26; k++) {
          const x = r() * w,
            b = a * (0.36 + r() * 0.1),
            e = y + a - 4;
          g.fillStyle = `rgba(${20 + r() * 70},${22 + r() * 40},${30 + r() * 60},.8)`;
          g.fillRect(x - 5, e - b * 0.78, 10, b * 0.78);
          g.beginPath();
          g.arc(x, e - b * 0.88, 5, 0, TAU);
          g.fill();
        }
      }
      if (!gece)
        for (let k = 0; k < 9; k++) {
          const x = r() * w;
          g.fillStyle = `rgba(230,242,252,${0.05 + r() * 0.09})`;
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x + 40 + r() * 90, 0);
          g.lineTo(x - 60, h);
          g.lineTo(x - 110, h);
          g.fill();
        }
      g.fillStyle = gece ? '#05070a' : '#c9ced1';
      g.fillRect(0, h * 0.47, w, h * 0.075);
      g.fillStyle = gece ? '#05070a' : '#2c3338';
      for (let x = 0; x < w; x += w / 16) g.fillRect(x, 0, 5, h);
      for (const y of [0, 0.25, 0.75, 0.985]) g.fillRect(0, h * y, w, 5);
    };
    this.cp = new T.MeshStandardMaterial({ map: GX.tex(1024, 512, ciz(false), true), emissiveMap: GX.tex(1024, 512, ciz(true), true), emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.16, metalness: 0.25, side: T.DoubleSide });
  }
  const q = [],
    u = [],
    I = [];
  for (let k = 0; k < n; k++) {
    const x = x0 + k * 24,
      b = k * 4;
    q.push(x - 12, 0.4, 337.75, x + 12, 0.4, 337.75, x + 12, 10.15, 334.72, x - 12, 10.15, 334.72);
    u.push(1, 0, 0, 0, 0, 1, 1, 1);
    I.push(b, b + 2, b + 1, b, b + 3, b + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(q, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(I);
  g.computeVertexNormals();
  const m = new T.Mesh(g, this.cp);
  m.receiveShadow = true;
  G.add(m);
};
