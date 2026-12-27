// =====================================================================
//  AYRINTI: perçinler, vidalar, küçük parçalar ve oynar donanım (slat, spoiler, yuva kapağı, ters itki kovanı, lüle)
//  Konumlar Blender'da gerçek yapı çizgileri boyunca üretilir: models/ayrinti-<uçak>.json, uçak gösterilince indirilir.
// =====================================================================
const AY = { D: {}, nz: { value: 0 }, u: null, son: '' };
AY.kumanda = function (s, a, S, da, dt) {
  const u = FM.st === 'uc' || FM.st === 'son',
    I = FM.I;
  if (s.k === 'gk') return sstep(0.02, 0.35, a.gear) * s.c;
  if (s.k === 'sp') {
    const br = u && I && I.brake && a.spd > 4,
      td = u && a.gnd && a.spd > 22 && a.thr < 0.15 && a.air0;
    if (u && !a.gnd) a.air0 = 1;
    const t = a.gnd ? (br || td || a.rev > 0.2 ? 0.95 : 0) : br ? 0.5 : u ? Math.max(0, da * s.sg * -1) * 0.35 : 0;
    s.e = lerp(s.e || 0, t, damp(6, dt || 0.02));
    return s.e;
  }
  if (s.k === 'sl') {
    const e = clamp(a.flap * 2.2, 0, 1);
    s.m.position.x = s.s + e * s.c * 0.045;
    s.m.position.y = s.z - e * s.c * 0.022;
    return e * 0.42;
  }
  if (s.k === 'lf') return u && !a.gnd ? clamp(0.05 + (1 - clamp((a.V - 70) / 110, 0, 1)) * 0.3, 0, 0.4) : a.flap * 0.3;
  if (s.k === 'rv') s.m.position.x = s.s - (a.rev || 0) * s.c;
  return 0;
};
// F-16 lülesi: rölantide açık, tam güçte dar, art yakıcıda sonuna dek açık
AY.lule = function (a, dt) {
  const t = a.ab > 0.05 ? 1 : a.eng < 0.05 ? 0.75 : 0.62 * (1 - sstep(0.15, 0.85, a.thr));
  AY.nz.value = lerp(AY.nz.value, t, damp(3, dt || 0.02));
};

// ---------- veri
AY.getir = function (id) {
  if (this.D[id]) return this.D[id].p;
  if (!GX.D2.spec[id]?.ay) return Promise.resolve(null); // perçin verisi yok
  const K = (this.D[id] = { d: null, u: null, p: null });
  K.p = fetch('./models/ayrinti-' + id + '.json')
    .then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    })
    .then((d) => {
      const raw = atob(d.b),
        u = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) u[i] = raw.charCodeAt(i);
      d.b = null;
      K.d = d;
      K.u = u.buffer;
      // bellek: yalnız son iki uçağın ayrıntısı tutulur
      const L = Object.keys(this.D).filter((k) => this.D[k].d && k !== id && !(FM.ob && FM.ob.id === k));
      while (L.length > 1) delete this.D[L.shift()];
      return K;
    })
    .catch(() => {
      delete this.D[id]; // sonraki gösterimde yeniden dener; oyun ayrıntısız da çalışır
      return null;
    });
  return K.p;
};
// gerçek sayılar: perçin/vida ve küçük parça veriden, üçgen modelin kendisinden
FM.detay = function (id) {
  const S = GX.D2 && GX.D2.spec[id];
  if (!S) return null;
  const a = S.ay || [0, 0, 0],
    n = (k) => (GX.D2.m[k] || []).reduce((t, p) => t + p[2] / 3, 0);
  let u = a[2] + n('pl_' + id) + n('nc_' + id) + n('dr_' + id) + n('cn_' + id) + n('ck_' + id) + n('pr_' + id) * S.prop.length + n('fn_' + id) * (S.fan || []).length;
  for (const q of S.surf) u += n(q[0]);
  for (const q of S.gear) u += n(q[0]);
  return { percin: a[0], parca: a[1], ucgen: Math.round(u), toplam: a[0] + a[1], eklenen: a[0] + a[1] };
};

// ---------- perçin gölgelendiricisi: her nokta yüzeye yatık küçük bir baş. Siyah/beyaz örtü olduğundan her boyada çalışır.
AY.mat = function () {
  const T = GX.T;
  if (this.m && this.mT === GX.renderer) return this.m;
  this.mT = GX.renderer;
  this.u = { uP: { value: 800 }, uS: { value: new T.Vector3(0, 1, 0) }, uL: { value: 1 }, uE: { value: 0 } };
  const mk = (pay, y0, yb) =>
    new T.ShaderMaterial({
      uniforms: { ...this.u, uF: pay },
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute vec3 nr; attribute vec2 td; uniform float uP,uF,uE; varying vec3 vN,vA; varying vec4 vK;
      void main(){ vA=normalize(normalMatrix*vec3(-1.0,0.0,0.0)); vec3 p=position; ${yb ? `{ float t=max(0.0,(abs(p.z)-${y0.toFixed(3)})/${yb.toFixed(3)}); p.y+=uF*t*t; }` : ''}
        vec4 m=modelViewMatrix*vec4(p,1.0); vN=normalize(normalMatrix*nr); float d=-m.z, px=td.y*uP/max(d,0.02), nz=dot(vN,normalize(-m.xyz));
        float s=max(px,1.7), a=min(1.0,pow(px/s,1.25))*smoothstep(0.16,0.42,px)*smoothstep(0.05,0.3,nz);
        vK=vec4(td.x,a,s,px); m.xyz*=1.0-0.0012-0.002/max(d,0.1); gl_Position=projectionMatrix*m; gl_PointSize=s+1.0; if(a<0.02||d<0.02) gl_Position=vec4(2.0,2.0,2.0,1.0); }`,
      fragmentShader: `precision highp float; uniform vec3 uS; uniform float uL; varying vec3 vN,vA; varying vec4 vK;
      void main(){ float S=vK.z, w=1.6/S; vec2 q=(gl_PointCoord*2.0-1.0)*(S+1.0)/S; q.y=-q.y; float nz=max(vN.z,0.22); vec3 e=vec3(q,-(vN.x*q.x+vN.y*q.y)/nz); float r=length(e);
        if(r>1.0+w) discard; float in_=1.0-smoothstep(1.0-w,1.0+w,r), k=vK.x, fl=dot(vN,uS), sh=0.0; float ay=smoothstep(2.2,6.0,S);
        vec3 tx=normalize(cross(vN,abs(vN.y)<0.9?vec3(0.0,1.0,0.0):vec3(1.0,0.0,0.0))), ty=cross(vN,tx); vec2 L=vec2(dot(e,tx),dot(e,ty));
        float hl=clamp(dot(normalize(vN+e*0.9),uS)-max(fl,0.0),-1.0,1.0);
        if(k<0.5){ sh=hl*0.75*smoothstep(0.1,0.7,r)-0.30*smoothstep(0.80,1.0,r); }
        else if(k<1.5){ sh=-0.42*smoothstep(0.62-w,0.90,r)+hl*0.10; }
        else if(k<2.5){ float c=min(max(abs(L.x)*3.4,abs(L.y)),max(abs(L.y)*3.4,abs(L.x))); sh=-0.50*smoothstep(0.72-w,0.95,r)-0.62*(1.0-smoothstep(0.52,0.66+w,c))+hl*0.12; }
        else if(k<3.5){ float c=max(abs(L.x)*4.2,abs(L.y)); sh=-0.60*smoothstep(0.80-w,0.95,r)-0.65*(1.0-smoothstep(0.66,0.80+w,c))+0.16*(1.0-smoothstep(0.7,0.8,r)); }
        else if(k>6.5){ ay=1.0; sh=0.62*(1.0-smoothstep(0.42,0.66+w,r))-0.45*smoothstep(0.55,0.8,r)*(1.0-smoothstep(0.85,1.0,r)); }
        else if(k>5.5){ ay=1.0; float a=dot(e,vA), c=dot(e,cross(vN,vA)); sh=-0.34*exp(-c*c*mix(60.0,16.0,smoothstep(-1.0,0.6,a)))*smoothstep(-1.0,-0.86,a)*(1.0-smoothstep(-0.7,0.95,a)); }
        else if(k>4.5){ ay=1.0; float g=atan(L.y,L.x), R=0.62+0.16*sin(g*3.0+fl*40.0)+0.10*sin(g*7.0); sh=-0.52*(1.0-smoothstep(R-w,R+w,r))+0.30*smoothstep(R,R+0.1,r)*(1.0-smoothstep(R+0.1,R+0.3,r)); }
        else { vec2 h=abs(L); float x=max(h.x*0.866+h.y*0.5,h.y)*1.35; sh=(0.35+hl*0.5)*(1.0-smoothstep(0.9,1.0+w,x))-0.55*smoothstep(0.88,1.05,x); }
        sh=mix(-0.34,sh,ay); if(k>1.1&&k<1.3) sh*=0.58; float al=clamp(abs(sh),0.0,0.85)*in_*vK.y; if(sh>0.0) al*=uL; gl_FragColor=vec4(sh>0.0?vec3(1.0):vec3(0.0),al); }`,
    });
  const Y = FLX;
  return (this.m = { mk, Y });
};
AY.par = function () {
  const T = GX.T;
  if (this.pm && this.pT === GX.renderer) return this.pm;
  this.pT = GX.renderer;
  const Y = [
    'BASMA YERİ DEĞİL',
    'NO STEP',
    'YAKIT JET A-1',
    'STATİK DELİK · KAPATMA',
    'TOPRAKLAMA NOKTASI',
    'HİDROLİK SERVİS',
    'ÇEK · ÇEVİR · AÇ',
    'KALDIRMA NOKTASI',
  ];
  const map = GX.tex(512, 1024, (c) => {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    Y.forEach((t, i) => {
      const y = i * 128,
        r = i === 1 || i === 2;
      c.fillStyle = r ? '#a3171c' : i === 4 ? '#e2b81d' : '#eceeef';
      c.fillRect(0, y, 512, 128);
      c.strokeStyle = c.fillStyle = r ? '#f4f4f4' : '#15181c';
      c.lineWidth = 6;
      c.strokeRect(8, y + 8, 496, 112);
      c.font = '700 46px "Sofia Sans",Arial,sans-serif';
      c.fillText(t, 256, y + 48, 460);
      c.font = '600 24px "Sofia Sans",Arial,sans-serif';
      c.fillText('BAKIM EL KİTABI ' + (12 + i * 3) + '-' + (10 + i * 7), 256, y + 92, 440);
    });
  });
  return (this.pm = {
    m: new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.42 }),
    e: new T.MeshStandardMaterial({ map, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  });
};

AY.nok = function (P, R, Z) {
  const T = GX.T,
    G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(P, 3));
  G.setAttribute('nr', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(R, 4), 3, 0, true));
  G.setAttribute('td', new T.BufferAttribute(Z, 2));
  G.computeBoundingSphere();
  return G;
};
// iniş takımındaki ayrıntının teker üstünde kalanı tekerle birlikte döner
AY.takim = function (O, gi, P, R, Z, lv) {
  const g = O.gr[gi];
  if (YR.wo2 !== O) YR.wheels();
  const B = YR.ayir(O.S.gear[gi][0], g.m),
    n = P.length / 3,
    K = [-1, ...g.ml.keys()].map(() => []);
  for (let i = 0; i < n; i++) K[B.icinde(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], 0, 0.56) + 1].push(i);
  const out = [];
  K.forEach((L, k) => {
    if (!L.length) return;
    const w = g.ml[k - 1],
      c = L.length,
      p = new Float32Array(c * 3),
      r = new Int8Array(c * 4),
      z = new Float32Array(c * 2);
    L.forEach((i, j) => {
      p[j * 3] = P[i * 3] - (w ? w.c[0] : 0);
      p[j * 3 + 1] = P[i * 3 + 1] - (w ? w.c[1] : 0);
      p[j * 3 + 2] = P[i * 3 + 2] - (w ? w.z0 : 0);
      r.set(R.subarray(i * 4, i * 4 + 4), j * 4);
      z.set(Z.subarray(i * 2, i * 2 + 2), j * 2);
    });
    out.push([this.nok(p, r, z), w ? w.p : g.m, lv.map((v) => L.filter((i) => i < v).length)]);
  });
  return out;
};
AY.takimP = function (O, gi, f, t) {
  const g = O.gr[gi];
  if (YR.wo2 !== O) YR.wheels();
  const B = YR.ayir(O.S.gear[gi][0], g.m),
    K = [-1, ...g.ml.keys()].map(() => []);
  for (let i = 0; i < t.length; i++) K[B.icinde(f[i * 11], f[i * 11 + 2], -f[i * 11 + 1], 0, 0.56) + 1].push(i);
  const out = [];
  K.forEach((L, k) => {
    if (!L.length) return;
    const w = g.ml[k - 1],
      F = new Float32Array(L.length * 11),
      t2 = new Uint8Array(L.length);
    L.forEach((i, j) => {
      F.set(f.subarray(i * 11, i * 11 + 11), j * 11);
      if (w) {
        F[j * 11] -= w.c[0];
        F[j * 11 + 1] += w.z0;
        F[j * 11 + 2] -= w.c[1];
      }
      t2[j] = t[i];
    });
    out.push([w ? w.p : g.m, F, t2]);
  });
  return out;
};

// ---------- uçağa takma: düğüm başına uzamsal öbekler; yalnız yakındaki öbek çizilir
AY.tak = function (O, K) {
  const T = GX.T,
    { d, u } = K,
    { mk, Y } = this.mat(),
    y0 = Y[O.id] || 0,
    A = (O.ay = { c: [], p: [], m: [] }),
    tur = new Float32Array(d.t.flat()),
    kan = (y) => {
      const m = mk(O.tint.uF, y0, y ? O.S.span / 2 - y0 : 0);
      A.m.push(m);
      return m;
    },
    M0 = kan(0),
    M1 = y0 ? kan(1) : M0,
    N = {};
  const yer = (n) => {
    if (N[n]) return N[n];
    let L = [];
    const k = n.slice(0, 3),
      s = O.sf.find((q) => q.n === n);
    if (s) L = [s.m.children[0]];
    else if (k === 'pl_' || k === 'nc_') L = k === 'pl_' || O.fab ? [O.g] : [];
    else if (k === 'dr_') L = O.door ? [O.door.children[0]] : [];
    else if (k === 'cn_') L = O.can ? [O.can] : [];
    else if (k === 'ck_') L = O.ck ? [O.ck] : [];
    else if (k === 'pr_') L = O.fab ? O.pr : [];
    else if (k === 'fn_') L = O.fn || [];
    else {
      const i = O.S.gear.findIndex((q) => q[0] === n);
      if (i >= 0) L = [O.gr[i].m];
    }
    return (N[n] = L);
  };
  for (const [n, lv, op, on, lo, s] of d.c) {
    const L = yer(n);
    if (!L.length) continue;
    const c = lv[2],
      q = new Uint16Array(u, op, c * 3),
      w = new Int8Array(u, on, c * 4),
      P = new Float32Array(c * 3),
      R = new Int8Array(c * 4),
      Z = new Float32Array(c * 2);
    for (let i = 0; i < c; i++) {
      const j = i * 3;
      // Blender (x ileri, y sol, z üst) -> oyun (x, z, -y)
      P[j] = lo[0] + q[j] * s[0];
      P[j + 1] = lo[2] + q[j + 2] * s[2];
      P[j + 2] = -(lo[1] + q[j + 1] * s[1]);
      R[i * 4] = w[i * 4];
      R[i * 4 + 1] = w[i * 4 + 2];
      R[i * 4 + 2] = -w[i * 4 + 1];
      const t = w[i * 4 + 3] * 2;
      Z[i * 2] = tur[t];
      Z[i * 2 + 1] = tur[t + 1];
    }
    const gi = n[0] === 'g' ? O.S.gear.findIndex((q) => q[0] === n) : -1;
    for (const [G, h, lv_] of gi < 0 ? L.map((h, i) => [i ? L.G : (L.G = this.nok(P, R, Z)), h, lv]) : this.takim(O, gi, P, R, Z, lv)) {
      const m = new T.Points(G, n[0] === 'g' || !y0 || 'cpf'.includes(n[0]) && n !== 'pl_' + O.id ? M0 : M1);
      m.renderOrder = 3;
      m.name = 'ay';
      if (n[0] === 'c' && n[1] === 'k') m.layers.set(1);
      m.visible = false;
      h.add(m);
      A.c.push({ m, lv: lv_, r: G.boundingSphere.radius, c: G.boundingSphere.center });
    }
  }
  for (const [n, b, c_, of_, ot] of d.p) {
    const L = yer(n),
      gi = n[0] === 'g' ? O.S.gear.findIndex((q) => q[0] === n) : -1,
      f_ = new Float32Array(u, of_, c_ * 11),
      t_ = new Uint8Array(u, ot, c_);
    for (const [h, f, t] of gi < 0 ? L.map((h) => [h, f_, t_]) : this.takimP(O, gi, f_, t_)) {
      const c = t.length;
      let x0 = 1e9, y1 = 1e9, z0 = 1e9, X0 = -1e9, Y0 = -1e9, Z0 = -1e9;
      for (let i = 0; i < c; i++) {
        const j = i * 11;
        x0 = Math.min(x0, f[j]);
        X0 = Math.max(X0, f[j]);
        y1 = Math.min(y1, f[j + 2]);
        Y0 = Math.max(Y0, f[j + 2]);
        z0 = Math.min(z0, -f[j + 1]);
        Z0 = Math.max(Z0, -f[j + 1]);
      }
      A.p.push({ h, b, n: c, f, t, c: new T.Vector3((x0 + X0) / 2, (y1 + Y0) / 2, (z0 + Z0) / 2), r: Math.hypot(X0 - x0, Y0 - y1, Z0 - z0) / 2 + 0.2, g: null });
    }
  }
  A.k = d.k;
  // küçük parçalar da kanatla esner
  const pm = this.par();
  A.pm = {};
  for (const k of ['m', 'e']) {
    const m = (A.pm[k] = pm[k].clone());
    A.m.push(m);
    if (!y0) continue;
    m.customProgramCacheKey = () => 'ayp' + O.id + k;
    m.onBeforeCompile = (s) => {
      s.uniforms.uF = O.tint.uF;
      s.vertexShader = s.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uF;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n { float t=max(0.0,(abs(position.z)-${y0.toFixed(3)})/${(O.S.span / 2 - y0).toFixed(3)}); transformed.y+=uF*t*t; }`);
    };
  }
};
// küçük parçalar: öbek ilk kez yaklaşınca tek geometride birleştirilir (boyalı, metal, etiket)
AY.ordu = function (O, q) {
  const T = GX.T,
    K = O.ay.k,
    J = [
      [0, null],
      [0, null],
      [0, null],
    ],
    tp = (k) => (k.u ? 2 : k.c ? 1 : 0),
    col = new T.Color(),
    pm = O.ay.pm;
  for (let i = 0; i < q.n; i++) J[tp(K[q.t[i]])][0] += K[q.t[i]].v.length / 3;
  q.g = [];
  J.forEach(([n], b) => {
    if (!n) return;
    const P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      C = b ? new Float32Array(n * (b === 2 ? 2 : 3)) : null;
    let o = 0;
    for (let i = 0; i < q.n; i++) {
      const k = K[q.t[i]];
      if (tp(k) !== b) continue;
      const f = q.f,
        j = i * 11,
        z = [f[j + 3], f[j + 4], f[j + 5]],
        x = [f[j + 6], f[j + 7], f[j + 8]],
        y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]],
        s = f[j + 9],
        sx = f[j + 10];
      if (b === 1) col.set(k.c);
      for (let v = 0; v < k.v.length; v += 3, o++) {
        const a = k.v[v] * sx, c = k.v[v + 1] * s, e = k.v[v + 2] * s;
        P[o * 3] = f[j] + x[0] * a + y[0] * c + z[0] * e;
        P[o * 3 + 1] = f[j + 2] + x[2] * a + y[2] * c + z[2] * e;
        P[o * 3 + 2] = -(f[j + 1] + x[1] * a + y[1] * c + z[1] * e);
        if (b === 1) col.toArray(C, o * 3);
        if (b === 2) {
          C[o * 2] = k.u[(v / 3) * 2];
          C[o * 2 + 1] = 1 - (2 * +k.n.slice(6) + 1 - k.u[(v / 3) * 2 + 1]) / 8;
        }
      }
    }
    // yüz normalleri
    for (let i = 0; i < n * 3; i += 9) {
      const a = P[i + 3] - P[i], b1 = P[i + 4] - P[i + 1], c = P[i + 5] - P[i + 2], d = P[i + 6] - P[i], e = P[i + 7] - P[i + 1], g = P[i + 8] - P[i + 2];
      let nx = b1 * g - c * e, ny = c * d - a * g, nz = a * e - b1 * d;
      const l = Math.hypot(nx, ny, nz) || 1;
      for (let k = 0; k < 9; k += 3) {
        N[i + k] = nx / l;
        N[i + k + 1] = ny / l;
        N[i + k + 2] = nz / l;
      }
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(P, 3));
    G.setAttribute('normal', new T.BufferAttribute(N, 3));
    if (C) G.setAttribute(b === 2 ? 'uv' : 'color', new T.BufferAttribute(C, b === 2 ? 2 : 3));
    const m = new T.Mesh(G, b === 2 ? pm.e : b === 1 ? pm.m : O.tint[['paint', 'pw', 'pt', 'pn'][q.b]]);
    m.receiveShadow = true;
    m.name = 'ayp';
    q.h.add(m);
    q.g.push(m);
  });
  q.f = q.t = null;
};
// uzaklığa ve niteliğe göre seyreltme
AY.lod = function () {
  const O = FM.ob;
  if (!O || !GX.D2) return;
  if (O.ayI == null) {
    O.ayI = 1;
    const id = O.id;
    this.getir(id).then((K) => {
      if (K && FM.ob === O) this.tak(O, K);
    });
  }
  // dışarıdan bakınca iç mekân dar burunlardan taşmasın
  if (!FM.inn && O.ck) {
    if (O.id === 'hurkus') O.ck.scale.set(0.8, 0.88, 0.64);
    if (O.id === 'c172') O.ck.scale.x = 0.7;
  }
  const A = O.ay;
  if (!A) return;
  const C = GX.cam,
    T = GX.T,
    v = this.v || (this.v = new T.Vector3()),
    px = GX.ptScale || 800,
    q = GX.q,
    L = q === 'low' ? -1 : q === 'medium' ? 1 : 2,
    U = this.u,
    ick = FM.view === 0 && FM.inn;
  U.uP.value = px;
  // güneş yönü kamera uzayında
  U.uS.value.copy(TR.sd).transformDirection(C.matrixWorldInverse);
  U.uL.value = GX.night ? 0.12 : 0.62;
  for (const c of A.c) {
    v.copy(c.c);
    c.m.parent.localToWorld(v);
    const d = Math.max(0.3, v.distanceTo(C.position) - c.r),
      p = (0.012 * px) / d,
      l = p < 0.24 ? -1 : Math.min(L, p < 0.5 ? 0 : p < 0.95 ? 1 : 2);
    c.m.visible = l >= 0 && (!ick || c.m.layers.mask !== 1 || d < 9);
    if (l >= 0) c.m.geometry.setDrawRange(0, c.lv[l]);
  }
  const e = (q === 'low' ? 0.035 : q === 'medium' ? 0.06 : 0.09) * px;
  let kur = 0;
  for (const c of A.p) {
    v.copy(c.c);
    c.h.localToWorld(v);
    const d = v.distanceTo(C.position) - c.r,
      g = d < e;
    if (g && !c.g && kur < 3) {
      this.ordu(O, c);
      kur++;
    }
    if (c.g) for (const m of c.g) m.visible = g;
  }
};
{
  const r = FM.render,
    d = FM.drop;
  FM.render = function () {
    AY.lod();
    r.call(this);
  };
  FM.drop = function () {
    const A = this.ob && this.ob.ay;
    if (A) {
      const G = new Set();
      for (const c of A.c) G.add(c.m.geometry);
      for (const c of A.p) if (c.g) for (const m of c.g) G.add(m.geometry);
      G.forEach((g) => g.dispose());
      A.m.forEach((m) => m.dispose());
      this.ob.ay = null;
    }
    d.call(this);
  };
}
