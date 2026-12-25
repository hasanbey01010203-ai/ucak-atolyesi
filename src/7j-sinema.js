// =====================================================================
//  SİNEMA: parçacıklar, alev, halka, paraşüt, insan; televizyon kamerası, kamera geçişleri
// =====================================================================
const SN = { on: false, sc: null, C: null, W: null };
const V3 = (x, y, z) => new GX.T.Vector3(x || 0, y || 0, z || 0);

// ---------- parçacık: hareketi ekran kartı hesaplar, işlemci sadece doğuş bilgisini yazar
// tür: 0 duman, 1 ateş (söndükçe dumana döner), 2 buhar/toz, 3 kıvılcım çizgisi, 4 su damlası, 5 parıltı, 6 konfeti
const PX = { N: 0, i: 0, end: 0, k: 1, lo: 1e9, hi: -1, b: null };
PX.atlas = function () {
  const T = GX.T,
    H = GX.hi ? 256 : 128,
    W = H * 2,
    D = new Uint8Array(W * W * 4),
    r = mulberry32(21);
  for (let c = 0; c < 4; c++) {
    const X = new Float32Array(H * H * 4),
      n = 74;
    for (let k = 0; k < n; k++) {
      const a = r() * TAU,
        d = Math.sqrt(r()) * 0.62,
        R = (0.16 + r() * r() * 0.3) * (1.2 - d * 0.6),
        cx = (Math.cos(a) * d * 0.5 + 0.5) * H,
        cy = (Math.sin(a) * d * 0.5 + 0.5) * H,
        q = R * 0.5 * H * 1.35,
        x0 = Math.max(0, Math.floor(cx - q)),
        x1 = Math.min(H - 1, Math.ceil(cx + q)),
        y0 = Math.max(0, Math.floor(cy - q)),
        y1 = Math.min(H - 1, Math.ceil(cy + q));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const u = (x - cx) / q,
            v = (y - cy) / q,
            e = 1 - u * u - v * v;
          if (e <= 0) continue;
          const w = e * e * 0.4,
            o = (y * H + x) * 4,
            f = 1 - w * 0.8; // öne gelen topak arkadakini örter
          X[o] = X[o] * f + u * w;
          X[o + 1] = X[o + 1] * f + v * w;
          X[o + 2] = X[o + 2] * f + w;
          X[o + 3] = 1 - (1 - X[o + 3]) * (1 - w);
        }
    }
    for (let y = 0; y < H; y++)
      for (let x = 0; x < H; x++) {
        const o = (y * H + x) * 4,
          p = ((y + (c >> 1) * H) * W + x + (c & 1) * H) * 4,
          u = (x / H) * 2 - 1,
          v = (y / H) * 2 - 1,
          f = nz(x / (H / 5) + c * 31, y / (H / 5) + 7) * 0.5 + nz(x / (H / 12) + c * 17, y / (H / 12)) * 0.3 + nz(x / (H / 30), y / (H / 30) + c * 9) * 0.2 - 0.5,
          e = 1 - sstep(0.3, 0.95, Math.hypot(u, v) - f * 1.15 + 0.06),
          lim = 1 - sstep(0.86, 0.98, Math.hypot(u, v)),
          t = X[o + 2] || 1;
        D[p] = clamp(((X[o] / t) * 0.9 + u * 0.55) * 0.5 + 0.5, 0, 1) * 255;
        D[p + 1] = clamp(((X[o + 1] / t) * 0.9 + v * 0.55) * 0.5 + 0.5, 0, 1) * 255;
        D[p + 2] = clamp(0.55 + f * 1.5 + (X[o + 3] - 0.7) * 0.5, 0, 1) * 255;
        D[p + 3] = clamp((X[o + 3] * 1.1 + f * 0.6) * e * lim, 0, 1) * 255;
      }
  }
  const t = new T.DataTexture(D, W, W, T.RGBAFormat);
  t.minFilter = T.LinearMipmapLinearFilter;
  t.magFilter = T.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
};
PX.init = function () {
  const T = GX.T,
    q = GX.q,
    N = (this.N = q === 'ultra' ? 3600 : q === 'high' ? 2400 : q === 'medium' ? 1300 : 520);
  this.k = q === 'ultra' ? 1.35 : q === 'high' ? 1 : q === 'medium' ? 0.6 : 0.26;
  this.i = 0;
  this.end = 0;
  this.lo = 1e9;
  this.hi = -1;
  this.tx = this.atlas();
  const G = new T.InstancedBufferGeometry(),
    b = new T.PlaneGeometry(2, 2),
    B = (this.b = new T.InstancedInterleavedBuffer((this.d = new Float32Array(N * 18)), 18));
  B.setUsage(T.DynamicDrawUsage);
  B.onUpload(() => {
    this.lo = 1e9;
    this.hi = -1;
  });
  G.index = b.index;
  G.setAttribute('position', b.attributes.position);
  ['a0', 'a1', 'a2', 'a3', 'a4'].forEach((n, i) => G.setAttribute(n, new T.InterleavedBufferAttribute(B, i < 4 ? 4 : 2, i * 4)));
  G.instanceCount = N;
  this.M = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    blendEquation: T.AddEquation,
    uniforms: Object.assign(
      {
        m: { value: this.tx },
        t: { value: 0 },
        wd: { value: new T.Vector3() },
        am: { value: new T.Color() },
        sc: { value: new T.Color() },
        fp: { value: new T.Vector3(0, -1e5, 0) },
        fi: { value: 0 },
        fr: { value: 60 },
      },
      FW.U,
    ),
    vertexShader: `attribute vec4 a0,a1,a2,a3; attribute vec2 a4; uniform float t; uniform vec3 wd,aD; varying vec2 u,q; varying vec4 c; varying vec3 w,sl,f; varying vec2 rt;
      void main(){ float g=t-a0.w, l=g/max(a1.w,0.001); if(g<0.0||l>=1.0||a1.w<=0.0){ gl_Position=vec4(2.0,2.0,2.0,1.0); return; }
      float K=floor(a2.w+0.001), sd=fract(a2.w), d=max(a4.x,0.02), ex=exp(-d*g), e=(1.0-ex)/d; vec3 v=(a1.xyz-wd)*ex+wd; v.y+=a4.y*e;
      vec3 p=a0.xyz+a1.xyz*e+wd*(g-e); p.y+=a4.y*(g-e)/d;
      float s=mix(a2.x,a2.y,1.0-(1.0-l)*(1.0-l)); vec4 P=viewMatrix*vec4(p,1.0); vec2 b=position.xy; float an=a2.z+(sd-0.5)*g*(K==6.0?14.0:0.9)*(K<3.0?1.0-0.5*l:1.0); vec2 cs=vec2(cos(an),sin(an)); rt=cs; vec2 o=mat2(cs.x,cs.y,-cs.y,cs.x)*b;
      if(K==3.0||K==4.0){ vec3 V=(viewMatrix*vec4(v,0.0)).xyz; float L=length(V.xy)+0.001; vec2 h=V.xy/L; float sp=length(v); float ln=1.0+min(sp*0.035/max(s,0.01),K==3.0?16.0:5.0)*L/max(sp,0.01); o=h*b.x*ln+vec2(-h.y,h.x)*b.y; }
      if(K==6.0) o.y*=cos(g*9.0+sd*6.0);
      P.xy+=o*s; vec4 C=projectionMatrix*P; vec4 Q=projectionMatrix*vec4(P.xy,min(P.z+s*(K<3.0?0.9:0.1),-0.2),1.0); C.z=Q.z/Q.w*C.w; gl_Position=C;
      u=b; float n=floor(sd*3.999); q=(vec2(mod(n,2.0),floor(n/2.0))+clamp(b*0.5+0.5,0.01,0.99))*0.5; w=p; sl=(viewMatrix*vec4(aD,0.0)).xyz; c=a3; f=vec3(l,K,g); c.a*=K<3.0?smoothstep(s*0.3,s*1.3,-P.z):1.0; }`,
    fragmentShader:
      FW.aer +
      `uniform sampler2D m; uniform vec3 am,sc,fp; uniform float fi,fr; varying vec2 u,q; varying vec4 c; varying vec3 w,sl,f; varying vec2 rt;
      void main(){ float l=f.x,K=f.y,r2=dot(u,u); vec3 o; float a,ad=0.0;
      if(K<2.5){ vec4 x=texture2D(m,q); float er=K<0.5?l*0.3:l*0.22; a=smoothstep(er,er+0.72,x.a)*c.a*min(1.0,f.z*6.0)*(1.0-smoothstep(0.35,1.0,l)); if(a<0.004) discard;
        vec2 n=x.rg*2.0-1.0; n=mat2(rt.x,rt.y,-rt.y,rt.x)*n; vec3 N=vec3(n,sqrt(max(0.04,1.0-dot(n,n)))); float d=max(0.0,dot(N,sl)*0.62+0.38); float bk=pow(max(0.0,-sl.z),3.0)*(1.0-x.a)*0.9;
        o=c.rgb*(am*(0.5+0.5*x.b+N.y*0.18)+sc*(d*d*1.25+bk)*(0.55+0.45*x.b)); float fd=distance(w,fp)/fr; o+=c.rgb*vec3(1.0,0.46,0.16)*fi/(1.0+fd*fd*fd);
        if(K>0.5&&K<1.5){ float h=(x.a*0.25+x.b*1.05-0.12)*(1.3-l*2.0)+0.06*(1.0-l); vec3 e=mix(vec3(0.3,0.022,0.004),vec3(1.05,0.24,0.025),smoothstep(0.08,0.45,h)); e=mix(e,vec3(1.6,0.7,0.13),smoothstep(0.5,0.95,h)); e=mix(e,vec3(2.1,1.45,0.6),smoothstep(0.95,1.3,h)); float g=smoothstep(0.03,0.32,h); o=mix(o,e*(0.6+0.6*x.b),g); ad=g*0.16; }
        o=aer(o,w,cameraPosition); }
      else if(K<3.5){ a=pow(max(0.0,1.0-r2),1.5)*c.a*(1.0-l*l); o=c.rgb*(1.0+1.5*(1.0-r2)); ad=1.0; }
      else if(K<4.5){ a=pow(max(0.0,1.0-r2),1.2)*c.a*(1.0-l); o=c.rgb*(am+sc*0.8); }
      else if(K<5.5){ a=pow(max(0.0,1.0-r2),2.4)*c.a*(1.0-l)*(1.0-l); o=c.rgb; ad=1.0; }
      else { if(abs(u.x)>0.7||abs(u.y)>0.7) discard; a=c.a*(1.0-smoothstep(0.7,1.0,l)); o=c.rgb*(am*1.1+sc*0.8); }
      gl_FragColor=vec4(o,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n gl_FragColor=vec4(gl_FragColor.rgb*a,a*(1.0-ad)); }`,
  });
  this.O = new T.Mesh(G, this.M);
  this.O.frustumCulled = false;
  this.O.renderOrder = 7;
  this.O.visible = false;
  GX.scene.add(this.O);
};
// bir parçacık: konum, hız, ilk ve son yarıçap, ömür, renk, opaklık, tür, sürtünme, düşey ivme
PX.e = function (x, y, z, vx, vy, vz, s0, s1, life, r, g, b, al, kind, drag, acc) {
  const d = this.d,
    i = (this.i = (this.i + 1) % this.N),
    o = i * 18;
  d[o] = x;
  d[o + 1] = y;
  d[o + 2] = z;
  d[o + 3] = GX.time;
  d[o + 4] = vx;
  d[o + 5] = vy;
  d[o + 6] = vz;
  d[o + 7] = life;
  d[o + 8] = s0;
  d[o + 9] = s1;
  d[o + 10] = Math.random() * TAU;
  d[o + 11] = kind + Math.random() * 0.98;
  d[o + 12] = r;
  d[o + 13] = g;
  d[o + 14] = b;
  d[o + 15] = al;
  d[o + 16] = drag;
  d[o + 17] = acc;
  if (i < this.lo) this.lo = i;
  if (i > this.hi) this.hi = i;
  if (GX.time + life > this.end) this.end = GX.time + life;
};
// kaliteye göre adet: kesirler rastgele yuvarlanır
PX.n = function (x) {
  return Math.floor(x * this.k + Math.random());
};
PX.clear = function () {
  if (!this.d) return;
  this.d.fill(0);
  this.lo = 0;
  this.hi = this.N - 1;
  this.end = 0;
};
PX.sync = function () {
  const U = this.M.uniforms,
    s = GX.sM.uniforms,
    th = FW.th,
    b = this.b;
  this.O.visible = GX.time < this.end;
  if (this.hi >= 0) {
    b.clearUpdateRanges();
    b.addUpdateRange(this.lo * 18, (this.hi - this.lo + 1) * 18);
    b.needsUpdate = true;
  }
  U.t.value = GX.time;
  if (FM.wind) U.wd.value.copy(FM.wind).multiplyScalar(0.7);
  U.am.value.copy(s.amb.value).multiplyScalar(th && th.night ? 0.55 : 0.85);
  if (th) U.sc.value.set(th.sunC).multiplyScalar(th.night ? 0.22 : 1.25);
};

// ---------- motor alevi: eksen boyunca uzanan, hep kameraya dönük şerit; içinde şok elmasları
SN.flame = function (o) {
  const T = GX.T,
    G = SN.fG || (SN.fG = new T.PlaneGeometry(1, 2, 14, 1).translate(0.5, 0, 0)),
    M = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneFactor,
      blendEquation: T.AddEquation,
      uniforms: {
        m: { value: PX.tx },
        t: { value: 0 },
        p: { value: 1 },
        L: { value: o.L },
        R: { value: o.r },
        sp: { value: o.sp || 0.12 },
        nd: { value: o.nd == null ? 6 : o.nd },
        c0: { value: new T.Color(o.c0 || '#fff2d0') },
        c1: { value: new T.Color(o.c1 || '#ff7a22') },
        g: { value: o.g || 1.6 },
      },
      vertexShader: `uniform float L,R,sp,p; varying vec2 u; varying float ed; void main(){ vec3 a=normalize((modelMatrix*vec4(1.0,0.0,0.0,0.0)).xyz), o=(modelMatrix*vec4(0.0,0.0,0.0,1.0)).xyz; float x=position.x*L*(0.25+0.75*p); vec3 c=o+a*x, v=normalize(cameraPosition-c), s=cross(a,v); float sl=length(s); s/=max(sl,0.05); ed=smoothstep(0.02,0.3,sl); float k=R*(1.35+position.x*L/R*sp); u=vec2(position.x,position.y); gl_Position=projectionMatrix*viewMatrix*vec4(c+s*position.y*k*1.6,1.0); }`,
      fragmentShader: `uniform sampler2D m; uniform float t,p,nd,g; uniform vec3 c0,c1; varying vec2 u; varying float ed; void main(){ float x=u.x,y=abs(u.y); float n=texture2D(m,vec2(x*0.45-t*1.9,u.y*0.22+0.25)).a, n2=texture2D(m,vec2(x*0.8-t*2.7+0.4,u.y*0.4+0.7)).b; float f=max(0.0,1.0-x); float w=0.62*(0.55+0.45*smoothstep(0.0,0.25,x)); float b=exp(-pow(y/w,2.0)*3.0)*pow(f,1.25)*(0.55+0.75*n); float cr=exp(-pow(y/(w*0.42*(1.0-x*0.5)),2.0)*3.0)*pow(f,2.2)*1.6; float dm=nd>0.0?pow(abs(cos(x*nd*3.1416*1.35)),9.0)*exp(-pow(y/(w*0.34),2.0)*2.6)*pow(max(0.0,1.0-x*1.25),1.2)*1.7:0.0; b*=0.8+0.4*n2; vec3 c=c1*b*1.25+c0*(cr+dm); float a=smoothstep(0.0,0.02,x)*(1.0-smoothstep(0.86,1.0,x))*p*ed*g*(1.0-smoothstep(0.85,1.0,y)); gl_FragColor=vec4(c*a,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n gl_FragColor.a=0.0; }`,
    }),
    m = new T.Mesh(G, M);
  m.frustumCulled = false;
  m.renderOrder = 8;
  m.castShadow = false;
  m.name = 'alev';
  return m;
};
SN.glowTx = function () {
  return (
    FM.glow ||
    (FM.glow = GX.tex(64, 64, (q) => {
      const h = q.createRadialGradient(32, 32, 0, 32, 32, 32);
      h.addColorStop(0, 'rgba(255,255,255,1)');
      h.addColorStop(0.2, 'rgba(255,255,255,.55)');
      h.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = h;
      q.fillRect(0, 0, 64, 64);
    }))
  );
};
SN.glow = function (c, s) {
  const T = GX.T,
    m = new T.Sprite(new T.SpriteMaterial({ map: this.glowTx(), color: c, blending: T.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  m.scale.setScalar(s);
  m.renderOrder = 9;
  return m;
};
// ---------- yapı taşları: renkli kutu, silindir, külah; hepsi tek örgüde birleşir
SN.bx = (w, h, d, x, y, z, c, ry) => {
  const g = new GX.T.BoxGeometry(w, h, d);
  if (ry) g.rotateY(ry);
  return [g.translate(x, y, z), c];
};
SN.cy = (r0, r1, h, n, x, y, z, c, ax, open) => {
  const g = new GX.T.CylinderGeometry(r0, r1, h, n, 1, !!open);
  if (ax === 'x') g.rotateZ(-Math.PI / 2);
  if (ax === 'z') g.rotateX(Math.PI / 2);
  return [g.translate(x, y, z), c];
};
SN.sp = (r, x, y, z, c, sy) => [new GX.T.SphereGeometry(r, 14, 10).scale(1, sy || 1, 1).translate(x, y, z), c];
// iki nokta arası çubuk
SN.rod = (a, b, r, c, n) => {
  const T = GX.T,
    A = new T.Vector3(a[0], a[1], a[2]),
    B = new T.Vector3(b[0], b[1], b[2]),
    L = A.distanceTo(B),
    q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return [new T.CylinderGeometry(r, r, L, n || 5).applyQuaternion(q).translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2), c];
};
SN.vm = function (k) {
  const M = this.vM || (this.vM = {}),
    n = k || 'a';
  if (!M[n]) {
    const T = GX.T;
    M[n] = new T.MeshStandardMaterial({ vertexColors: true, roughness: { a: 0.62, m: 0.32, d: 0.75 }[n], metalness: n === 'm' ? 0.5 : 0, side: n === 'd' ? T.DoubleSide : T.FrontSide });
  }
  return M[n];
};
SN.mesh = function (L, k) {
  const m = new GX.T.Mesh(TR.merge(L), this.vm(k));
  m.castShadow = m.receiveShadow = true;
  return m;
};
// ön bellekte tek örgü, çok kopya
SN.kit = function (n, f, k) {
  const G = this.kG || (this.kG = {}),
    g = G[n] || (G[n] = TR.merge(f())),
    m = new GX.T.Mesh(g, this.vm(k));
  m.castShadow = m.receiveShadow = true;
  return m;
};
// eklemli insan: gövde, iki kol, iki bacak ayrı döner (yüzü +x)
const KISI = {
  yer: ['#e8c81e', '#1f2a3c', '#f0641e', '#d8a37c'],
  pilot: ['#4a5636', '#4a5636', '#e8eaec', '#d8a37c'],
  kurtar: ['#f0641e', '#26303a', '#f0641e', '#d8a37c'],
  itfaiye: ['#c8a018', '#3a3220', '#c8202f', '#d8a37c'],
  teknik: ['#2b5a9a', '#2b5a9a', '#22303e', '#d8a37c'],
};
SN.man = function (k) {
  const { sp, cy, bx } = this,
    P = KISI[k],
    T = GX.T,
    g = new T.Group(),
    b = this.kit('ib' + k, () => [
      [new T.CapsuleGeometry(0.17, 0.4, 4, 10).scale(1, 1, 1.3).translate(0, 1.2, 0), P[0]],
      cy(0.175, 0.175, 0.045, 12, 0, 1.12, 0, '#f4f4ea'),
      cy(0.06, 0.07, 0.1, 8, 0, 1.52, 0, P[3]),
      sp(0.115, 0, 1.64, 0, P[3], 1.15),
      [new T.SphereGeometry(0.135, 14, 8, 0, TAU, 0, Math.PI * 0.56).translate(0, 1.665, 0), P[2]],
      bx(0.05, 0.05, 0.2, 0.09, 1.66, 0, '#1c2228'),
      cy(0.16, 0.17, 0.14, 10, 0, 0.92, 0, P[1]),
    ]),
    arm = () => [
      [new T.CapsuleGeometry(0.052, 0.26, 3, 8).translate(0, -0.16, 0), P[0]],
      [new T.CapsuleGeometry(0.044, 0.24, 3, 8).translate(0.02, -0.43, 0), P[0]],
      sp(0.052, 0.03, -0.62, 0, P[3]),
    ],
    leg = () => [
      [new T.CapsuleGeometry(0.075, 0.32, 3, 8).translate(0, -0.2, 0), P[1]],
      [new T.CapsuleGeometry(0.06, 0.32, 3, 8).translate(0, -0.58, 0), P[1]],
      bx(0.26, 0.09, 0.1, 0.05, -0.85, 0, '#16181b'),
    ];
  g.add(b);
  const put = (n, f, y, z) => {
    const m = this.kit(n + k, f);
    m.position.set(0, y, z);
    g.add(m);
    return m;
  };
  g.userData = { aL: put('ia', arm, 1.42, -0.25), aR: put('ia', arm, 1.42, 0.25), lL: put('il', leg, 0.9, -0.095), lR: put('il', leg, 0.9, 0.095), t: Math.random() * 9 };
  return g;
};
// duruşlar: yürü, el salla, selam, gel gel (iki kol), dur
SN.pose = function (m, k, t, v) {
  const u = m.userData,
    s = Math.sin;
  let l = 0,
    aLz = 0,
    aRz = 0,
    aLx = 0.08,
    aRx = 0.08;
  if (k === 'yuru') {
    l = s(t * (v || 1) * 5.2) * 0.62;
    aLz = -l * 0.8;
    aRz = l * 0.8;
  } else if (k === 'salla') aRx = 2.55 + s(t * 7) * 0.35;
  else if (k === 'ikisalla') {
    aRx = 2.5 + s(t * 7) * 0.4;
    aLx = 2.5 - s(t * 7) * 0.4;
  } else if (k === 'selam') {
    aRz = 2.25;
    aRx = 0.55;
  } else if (k === 'gel') aRx = aLx = 1.55 + s(t * 3.4) * 1.15;
  else if (k === 'dur') aRx = aLx = 2.75;
  else if (k === 'as') {
    aRx = aLx = 2.6;
    l = s(t * 1.7) * 0.22;
  } else if (k === 'calis') {
    aRz = 1.5 + s(t * 5) * 0.3;
    aLz = 1.3 + s(t * 5 + 1) * 0.2;
  }
  u.lL.rotation.z = l;
  u.lR.rotation.z = -l;
  u.aL.rotation.set(aLx, 0, aLz);
  u.aR.rotation.set(-aRx, 0, aRz);
};
// paraşüt: dilimli kubbe ve ipler, bağlantı noktası orijinde
SN.chute = function (c1, c2, r) {
  const T = GX.T,
    f = () => {
      const g = new T.SphereGeometry(1, 28, 10, 0, TAU, 0, Math.PI * 0.42).toNonIndexed(),
        p = g.attributes.position,
        L = [],
        Q = [[], []];
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i),
          w = 1 - 0.05 * Math.pow(Math.abs(Math.sin(Math.atan2(z, x) * 7)), 0.7) * (1.1 - y);
        p.setXYZ(i, x * w, 1.35 + y * 0.72 + (1 - w) * 0.8, z * w);
      }
      for (let i = 0; i < p.count; i += 3) {
        const x = p.getX(i) + p.getX(i + 1) + p.getX(i + 2),
          z = p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2),
          q = Q[Math.floor(((Math.atan2(z, x) + Math.PI) / TAU) * 14) % 2];
        for (let j = 0; j < 3; j++) q.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j));
      }
      Q.forEach((P, i) => {
        const o = new T.BufferGeometry();
        o.setAttribute('position', new T.Float32BufferAttribute(P, 3));
        o.computeVertexNormals();
        L.push([o, i ? c2 : c1]);
      });
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        L.push(this.rod([0, 0, 0], [Math.cos(a) * 0.95, 1.53, Math.sin(a) * 0.95], 0.006, '#d8d8d0', 3));
      }
      for (const [o] of L) if (o.attributes.uv) o.deleteAttribute('uv');
      return L;
    },
    m = this.kit('ps' + c1 + c2, f, 'd');
  m.scale.setScalar(r);
  m.userData.r = r;
  return m;
};
// ---------- yere yatık halka: şok dalgası (0), köpük (1), yanık izi (2)
SN.ringM = function () {
  return new GX.T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -8,
    polygonOffsetUnits: -400,
    side: GX.T.DoubleSide,
    uniforms: { m: { value: PX.tx }, c: { value: new GX.T.Color() }, a: { value: 0 }, w: { value: 0.12 }, k: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:
      'uniform sampler2D m; uniform vec3 c; uniform float a,w,k; varying vec2 u; void main(){ float r=length(u); if(r>1.0) discard; float n=texture2D(m,u*0.5+0.5).a*0.6+texture2D(m,u*1.7+0.3).b*0.6; float o=k<0.5?exp(-pow((r-0.9)/w,2.0))+0.45*exp(-pow((r-0.62)/w,2.0)):k<1.5?(1.0-smoothstep(0.55,1.0,r+(n-0.5)*0.35))*(0.3+1.5*n):1.0-smoothstep(0.2,1.0,r+(n-0.5)*0.5); gl_FragColor=vec4(c,o*a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}',
  });
};
SN.ring = function (x, y, z, r0, r1, life, c, al, k, w) {
  const R = this.rg[(this.ri = (this.ri + 1) % this.rg.length)],
    U = R.m.material.uniforms;
  R.t = 0;
  R.r0 = r0;
  R.r1 = r1;
  R.l = life;
  R.al = al;
  R.m.position.set(x, y, z);
  U.c.value.set(c);
  U.k.value = k || 0;
  U.w.value = w || 0.1;
  R.m.visible = true;
  return R;
};
SN.ringStep = function (dt) {
  for (const R of this.rg) {
    if (!R.m.visible) continue;
    R.t += dt;
    const u = R.t / R.l;
    if (u >= 1) {
      R.m.visible = false;
      continue;
    }
    const s = R.r0 + (R.r1 - R.r0) * (1 - Math.pow(1 - u, 2.2));
    R.m.scale.set(s, 1, s);
    R.m.material.uniforms.a.value = R.al * Math.min(1, R.t * 9) * Math.pow(1 - u, R.l > 2 ? 0.8 : 1.4);
  }
};
// ---------- küçük enkaz: sekerek duran parçalar
SN.DN = 72;
SN.debris = function (x, y, z, vx, vy, vz, n, sp, s, c, water) {
  const D = this.db,
    A = D.a;
  n = Math.min(this.DN, Math.max(3, Math.round(n * (PX.k < 0.5 ? 0.5 : 1))));
  for (let k = 0; k < n; k++) {
    const i = (D.i = (D.i + 1) % this.DN),
      o = i * 14,
      a = Math.random() * TAU,
      q = Math.random();
    A[o] = x + rnd(-1, 1) * s * 3;
    A[o + 1] = y + rnd(0, 1) * s * 2;
    A[o + 2] = z + rnd(-1, 1) * s * 3;
    A[o + 3] = vx * rnd(0.2, 0.9) + Math.cos(a) * sp * q;
    A[o + 4] = vy * 0.3 + rnd(0.3, 1.1) * sp;
    A[o + 5] = vz * rnd(0.2, 0.9) + Math.sin(a) * sp * q;
    for (let j = 6; j < 9; j++) A[o + j] = Math.random() * 6;
    A[o + 9] = rnd(-9, 9);
    A[o + 10] = rnd(-9, 9);
    A[o + 11] = s * rnd(0.3, 1);
    A[o + 12] = 9 + Math.random() * 6;
    A[o + 13] = water ? 1 : 0;
    D.m.setColorAt(i, this.tc.set(q < 0.35 ? '#23262a' : q < 0.55 ? '#9aa0a5' : c));
  }
  D.m.instanceColor.needsUpdate = true;
  D.on = 1;
};
SN.debStep = function (dt) {
  const D = this.db,
    A = D.a;
  if (!D.on) return;
  let live = 0;
  for (let i = 0; i < this.DN; i++) {
    const o = i * 14;
    let s = A[o + 11];
    if (A[o + 12] <= 0) {
      if (s) A[o + 11] = 0;
      this.m4.makeScale(0, 0, 0);
      D.m.setMatrixAt(i, this.m4);
      continue;
    }
    live++;
    A[o + 12] -= dt;
    if (A[o + 12] < 1) s *= Math.max(0, A[o + 12]);
    const wt = A[o + 13];
    if (!wt || A[o + 1] > 0.1) A[o + 4] -= 9.81 * dt;
    A[o] += A[o + 3] * dt;
    A[o + 1] += A[o + 4] * dt;
    A[o + 2] += A[o + 5] * dt;
    const g = FW.ground(A[o], A[o + 2]) + 0.08;
    if (A[o + 1] < g) {
      A[o + 1] = g;
      const f = wt ? 0.9 : 0.62;
      A[o + 4] = !wt && Math.abs(A[o + 4]) > 1 ? -A[o + 4] * rnd(0.25, 0.5) : 0;
      A[o + 3] *= f;
      A[o + 5] *= f;
      A[o + 9] *= f;
      A[o + 10] *= f;
    }
    A[o + 6] += A[o + 9] * dt;
    A[o + 7] += A[o + 10] * dt;
    this.e.set(A[o + 6], A[o + 7], A[o + 8]);
    this.q.setFromEuler(this.e);
    this.m4.compose(this.a1.set(A[o], A[o + 1], A[o + 2]), this.q, this.a2.set(s, s, s));
    D.m.setMatrixAt(i, this.m4);
  }
  D.m.instanceMatrix.needsUpdate = true;
  D.m.visible = live > 0;
  D.on = live;
};
// ---------- ortak nesneler: sahne yenilenince baştan kurulur
SN.init = function () {
  if (this.sc === GX.scene) return;
  const T = GX.T;
  this.sc = GX.scene;
  this.vM = this.kG = this.fG = null;
  this.C = this.W = null;
  this.on = false;
  this.film(false, '');
  this.Q.length = 0;
  this.g = new T.Group();
  GX.scene.add(this.g);
  for (const k of ['a1', 'a2', 'a3', 'a4', 'a5', 'cp', 'cl', 'cu', 'bp', 'bl', 'bu']) this[k] = new T.Vector3();
  this.m4 = new T.Matrix4();
  this.q = new T.Quaternion();
  this.q2 = new T.Quaternion();
  this.e = new T.Euler();
  this.tc = new T.Color();
  this.ret = { fov: 55, near: 0.5 };
  PX.init();
  const rg = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  this.ri = 0;
  this.rg = Array.from({ length: 6 }, () => {
    const m = new T.Mesh(rg, this.ringM());
    m.visible = false;
    m.renderOrder = 6;
    this.g.add(m);
    return { m, t: 9, l: 1, r0: 0, r1: 0, al: 0 };
  });
  const G = TR.merge([
      [new T.BoxGeometry(1, 0.08, 0.6), '#ffffff'],
      [new T.BoxGeometry(0.3, 0.2, 0.5).translate(0.3, 0.1, 0), '#d8dadc'],
    ]),
    m = new T.InstancedMesh(G, this.vm('m'), this.DN);
  m.frustumCulled = false;
  m.castShadow = true;
  m.visible = false;
  for (let i = 0; i < this.DN; i++) m.setColorAt(i, this.tc.set('#fff'));
  this.db = { m, a: new Float32Array(this.DN * 14), i: 0, on: 0 };
  this.g.add(m);
  this.shot = { k: '', t: 0, d: 0, p: new T.Vector3(), s: 1, n: 0, w: 0 };
  this.v0 = null;
  this.bt = 9;
};
// ---------- ses: uzaklığa göre gecikmeli patlama, süren gürültü kanalları
SN.dist = (p) => GX.cam.position.distanceTo(p);
SN.boom = function (p, k) {
  const d = this.dist(p),
    v = (k * 1.1) / (1 + d / 260),
    f = Math.max(180, 1500 / (1 + d / 500));
  if (v < 0.01) return;
  this.later(d / 340, () => {
    AU.noiseHit('lowpass', f, 0.8, Math.min(1.2, v), 1.2 + k * 0.5, 70);
    AU.tone('sine', 66, 26, Math.min(1, v), 1 + k * 0.3);
    GM.shake = Math.max(GM.shake, Math.min(2.4, v * 2));
  });
};
// oyun saatine bağlı gecikmeli iş: duraklayınca o da durur, temizlikte silinir
SN.Q = [];
SN.later = function (s, f) {
  this.Q.push({ t: s, f });
};
SN.qStep = function (dt) {
  const Q = this.Q;
  for (let i = Q.length - 1; i >= 0; i--)
    if (Q[i] && (Q[i].t -= dt) <= 0) {
      const f = Q[i].f;
      Q.splice(i, 1);
      f();
    }
};
SN.loop = function (n, type, f, q) {
  const c = AU.ctx,
    L = this.Lp || (this.Lp = {});
  if (!c || !AU.noise) return null;
  if (L[n]) return L[n];
  const s = c.createBufferSource(),
    b = c.createBiquadFilter(),
    g = c.createGain();
  s.buffer = AU.noise;
  s.loop = true;
  b.type = type;
  b.frequency.value = f;
  b.Q.value = q;
  g.gain.value = 0;
  s.connect(b);
  b.connect(g);
  g.connect(AU.sfx);
  s.start();
  return (L[n] = { g: g.gain, f: b.frequency, v: 0 });
};
SN.vol = function (n, type, f, q, v, f2) {
  if (v < 0.001 && !(this.Lp && this.Lp[n] && this.Lp[n].v)) return;
  const l = this.loop(n, type, f, q);
  if (!l) return;
  const t = AU.ctx.currentTime;
  l.v = v < 0.001 ? 0 : v;
  l.g.setTargetAtTime(l.v, t, 0.08);
  if (f2) l.f.setTargetAtTime(f2, t, 0.1);
};
SN.hush = function () {
  for (const k in this.Lp || {}) this.vol(k, '', 0, 0, 0);
};

// ---------- sinema perdesi: üst alt bantlar, alt yazı, geç düğmesi
SN.film = function (on, txt, skip) {
  const E = $('#sn-film');
  if (!!this.fl !== !!on) {
    this.fl = !!on;
    E.classList.toggle('on', !!on);
    $('#fhud').classList.toggle('film', !!on);
  }
  if (txt != null) this.cap(txt);
  $('#sn-skip').hidden = !skip;
};
SN.cap = function (t) {
  if (this.ct === t) return;
  this.ct = t;
  this.cT = 4.5;
  const e = $('#sn-cap');
  e.classList.remove('on');
  if (!t) return;
  e.textContent = t;
  e.classList.toggle('sayi', t.length < 3);
  requestAnimationFrame(() => e.classList.toggle('on', !!this.ct));
};
SN.skip = function () {
  if (this.C && !this.C.end) {
    if (this.C.tr > 0.9) this.finish();
  } else if (this.W) this.watch(false);
};

// ---------- televizyon kamerası: kesmeler uçağın evresine göre seçilir
const SHOTS = {
  taksi: ['drone', 'teker', 'kenar', 'motor', 'kule', 'burun'],
  kosu: ['kenar', 'teker', 'takip', 'motor', 'kenar', 'kuyruk'],
  tirman: ['kenar', 'kanat', 'gecis', 'teker', 'takip', 'kule'],
  seyir: ['gecis', 'kanat', 'drone', 'kuyruk', 'gecis', 'takip', 'motor'],
  yaklasma: ['esik', 'teker', 'takip', 'burun', 'kule'],
  inis: ['kenar', 'teker', 'motor', 'kenar'],
};
SN.apt = (a) => APT.reduce((x, y) => (Math.hypot(x.x + 560 - a.p.x, x.z - a.p.z) < Math.hypot(y.x + 560 - a.p.x, y.z - a.p.z) ? x : y));
SN.phase = function (a) {
  if (FM.st !== 'uc' && FM.st !== 'son') return 'taksi';
  if (a.gnd) return FM.tdA && a.spd > 3 ? 'inis' : a.thr > 0.3 || a.spd > 14 ? 'kosu' : 'taksi';
  const A = FM.dest || APT[0],
    d = Math.hypot(A.x + 380 - a.p.x, A.z - a.p.z);
  if (a.agl < 320 && a.gear > 0.5 && a.v.y < -0.5 && d < 7000) return 'yaklasma';
  return a.agl < 260 && a.air < 40 ? 'tirman' : 'seyir';
};
SN.see = function (p, q) {
  for (let i = 1; i < 5; i++) {
    const u = i / 5;
    if (FW.ground(p.x + (q.x - p.x) * u, p.z + (q.z - p.z) * u) > p.y + (q.y - p.y) * u - 0.4) return false;
  }
  return true;
};
SN.cutTo = function (a) {
  const s = this.shot,
    L = SHOTS[this.phase(a)],
    S = FM.ob.S,
    B = Math.max(S.len, S.span),
    p = s.p,
    A = FM.dest || APT[0];
  let k = L[s.n++ % L.length];
  if (k === 'kule') {
    const Q = this.apt(a);
    if (Math.hypot(Q.x + 560 - a.p.x, Q.z - a.p.z) > 3200) k = 'takip';
  }
  if (k === 'esik' && (a.p.x > A.x - 60 || a.p.x < A.x - 2600 || Math.abs(a.p.z - A.z) > 500)) k = 'gecis';
  if (k === 'teker' && a.gear < 0.5) k = 'kanat';
  s.s = Math.random() < 0.5 ? -1 : 1;
  const V = Math.max(a.spd, a.gnd ? 6 : 30),
    hx = a.spd > 3 ? a.v.x / a.spd : a.F.x,
    hz = a.spd > 3 ? a.v.z / a.spd : a.F.z;
  s.d = rnd(5, 7);
  if (k === 'kenar') {
    const d = clamp(V * (2 + (a.ax || 0) * 0.25) + B * 0.6, 30, 620),
      w = S.span * 0.5 + rnd(9, 16);
    p.set(a.p.x + hx * d - hz * w * s.s, 0, a.p.z + hz * d + hx * w * s.s);
    p.y = FW.ground(p.x, p.z) + rnd(1.2, 2.4);
    s.d = 9;
  } else if (k === 'esik') {
    p.set(A.x + 210, A.y + 2.2, A.z + s.s * (S.span * 0.5 + 22));
    s.d = 11;
  } else if (k === 'gecis') {
    const d = V * 2.6 + B,
      w = B * rnd(0.6, 1);
    p.copy(a.p).addScaledVector(a.v, d / Math.max(1, a.spd));
    p.x += -hz * w * s.s;
    p.z += hx * w * s.s;
    p.y = Math.max(p.y + rnd(-0.25, 0.4) * B, FW.ground(p.x, p.z) + 3);
    s.d = 7;
  }
  s.k = k;
  s.t = 0;
  s.w = 0;
};
SN.onPlane = function (v, x, y, z) {
  return v.set(x, y, z).applyQuaternion(FM.a.q).add(FM.a.p);
};
SN.tv = function (dt, C, L, U) {
  const s = this.shot,
    a = FM.a,
    S = FM.ob.S,
    B = Math.max(S.len, S.span),
    R = this.ret,
    v = this.a1;
  s.t += dt;
  if (!s.k || s.t > s.d) this.cutTo(a);
  let fix = s.k === 'kenar' || s.k === 'gecis' || s.k === 'esik';
  if (fix) {
    v.copy(a.p).sub(s.p);
    const ah = v.dot(a.v),
      D = v.length();
    if ((ah > 0 && D > B * 2.4 + a.spd * 1.1) || D > 2400 || (s.t > 0.4 && D > B * 1.5 && !this.see(s.p, a.p))) {
      this.cutTo(a);
      fix = s.k === 'kenar' || s.k === 'gecis' || s.k === 'esik';
    } else if (!s.w && ah > 0) {
      s.w = 1;
      if (a.spd > 25) AU.noiseHit('bandpass', 900, 0.7, clamp(a.spd / 160, 0.1, 0.5) * clamp(30 / D, 0.2, 1), 0.9, 240);
    }
  }
  const k = s.k,
    t = s.t;
  let low = 0;
  U.set(0, 1, 0);
  R.near = 0.5;
  R.fov = 60;
  if (fix) {
    C.position.copy(s.p);
    const D = Math.max(4, C.position.distanceTo(a.p));
    L.copy(a.p);
    R.fov = clamp((2 * Math.atan((B * (k === 'gecis' ? 0.95 : 0.8)) / D)) / RAD, 7, 74);
  } else if (k === 'kule') {
    const A = this.apt(a);
    C.position.set(A.x + 560, A.y + 43, A.z + 344);
    L.copy(a.p);
    R.fov = clamp((2 * Math.atan((B * 1.3) / Math.max(20, C.position.distanceTo(a.p)))) / RAD, 4, 60);
  } else if (k === 'teker') {
    const m = S.pg[1][1],
      az = Math.abs(m[1]);
    this.onPlane(C.position, m[0] - S.len * 0.2 - 1.1, m[2] - S.gh * 0.1, s.s * (az + S.span * 0.06 + 0.9));
    low = 0.45;
    this.onPlane(L, m[0] + S.len * 0.3, m[2] - S.gh * 0.12, s.s * az * 0.7);
    U.copy(a.U);
    R.fov = 62;
    R.near = 0.15;
  } else if (k === 'kuyruk') {
    this.onPlane(C.position, S.gl[0] * 0.98, S.hg - S.gh + S.len * 0.035, s.s * S.len * 0.02);
    this.onPlane(L, S.len * 0.7, 0, 0);
    U.copy(a.U);
    R.fov = 64;
  } else if (k === 'kanat') {
    this.onPlane(C.position, S.len * 0.16, S.len * 0.07 + 0.7, s.s * S.span * (0.52 + 0.03 * Math.sin(t * 0.5)));
    this.onPlane(L, -S.len * 0.06, 0, -s.s * S.span * 0.06);
    U.copy(a.U);
    R.fov = 58;
  } else if (k === 'motor') {
    const X = FM.ob.exh[0] || [-S.len * 0.4, 0, 0],
      z = -X[1] || 0;
    this.onPlane(C.position, X[0] + S.len * 0.1, X[2] + S.len * 0.08 + 0.7, z + Math.sign(z || s.s) * (S.len * 0.13 + 2.2));
    this.onPlane(L, X[0] + S.len * 0.02, X[2], z);
    U.copy(a.U);
    R.fov = 56;
    R.near = 0.2;
  } else if (k === 'burun') {
    this.onPlane(C.position, S.gl[1] + S.len * 0.2 + 2, S.gh * 0.15, s.s * S.len * 0.13);
    low = 0.7;
    this.onPlane(L, -S.len * 0.1, S.gh * 0.1, 0);
  } else {
    // drone ve takip
    const dr = k === 'drone',
      h = a.hdg + (dr ? 2.2 * s.s + t * 0.13 * s.s : Math.PI + 0.42 * s.s - t * 0.05 * s.s),
      D = B * (dr ? 1.25 : 1.05) + 3,
      e = dr ? 0.22 + t * 0.02 : 0.1;
    C.position.set(a.p.x + Math.cos(h) * D, a.p.y + Math.sin(e) * D + S.hg * 0.1, a.p.z + Math.sin(h) * D);
    low = 1.2;
    L.copy(a.p);
    R.fov = 52;
  }
  if (low) C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + low);
  if (GX.VW < GX.VH) R.fov = Math.min(80, R.fov * 1.2);
  return R;
};
// kamera kancası: önce kaza, sonra roket izleme, sonra televizyon görüntüsü
HK.on('cam', (dt, C, L, U) => {
  if (!SN.g || FM.st === 'hangar') return;
  if (SN.C) return SN.crCam(dt, C, L, U);
  if (SN.W) return SN.W(dt, C, L, U);
  if (FM.view === 5 && FM.st !== 'board') return SN.tv(dt, C, L, U);
});
// görünüşler arası yumuşak geçiş: eski yerden yenisine süzülür
SN.blend = function (dt, C, L, U, fov, inn) {
  if (!this.g) return fov;
  const k = FM.st === 'hangar' || FM.st === 'board' ? 'h' : this.C ? 'k' : this.W ? 'w' : FM.view === 5 ? 'tv' : 'v' + FM.view,
    P = FM.a.p;
  if (this.v0 !== k) {
    const o = this.v0;
    this.v0 = k;
    this.bt = 9;
    if (!inn && !this.iw && /^v[123]$/.test(o) && /^v[123]$/.test(k)) {
      this.bt = 0;
      this.bp.copy(this.cp);
      this.bl.copy(this.cl);
      this.bu.copy(this.cu);
      this.bf = this.lf;
    } else if (o === 'v0' && k === 'v1') {
      // kokpitten dışarı: kanopinin üstünden geriye açılır
      const S = FM.ob.S;
      this.bt = 0;
      this.bp.set(S.eye[0], S.eye[2] + S.hg * 0.3 + 0.9, -S.eye[1]).applyQuaternion(FM.a.q);
      this.bl.copy(FM.a.F).multiplyScalar(60);
      this.bu.copy(FM.a.U);
      this.bf = fov;
    }
  }
  this.iw = inn;
  if (this.bt < 0.75) {
    this.bt += dt / (FM.slow || 1);
    const u = sstep(0, 0.75, this.bt);
    this.a1.copy(this.bp).add(P);
    C.position.lerpVectors(this.a1, C.position, u);
    this.a1.copy(this.bl).add(P);
    L.lerpVectors(this.a1, L, u);
    U.lerpVectors(this.bu, U, u);
    if (U.lengthSq() < 0.01) U.set(0, 1, 0);
    U.normalize();
    fov = lerp(this.bf, fov, u);
    C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 0.6);
  }
  this.cp.copy(C.position).sub(P);
  this.cl.copy(L).sub(P);
  this.cu.copy(U);
  this.lf = fov;
  return fov;
};
// ---------- görünüş sırası: Sinema da listeye girer
SN.setView = function (n) {
  FM.view = n;
  FM.lk.x = FM.lk.y = 0;
  this.shot.k = '';
  if (n === 5 && !save.seen.sinema) UI.toast('Sinema kamerası: çekimler kendi değişir. Çıkmak için: ' + FHUD.key('cam', 'kamera düğmesi'));
  else FM.gorYaz();
  save.seen.sinema = n === 5 ? 1 : 0;
};
HK.on('act', (k) => {
  if (!SN.g || !FM.ob || SV.on) return;
  if (SN.C) {
    SN.skip();
    return true;
  }
  const cam = k === 'cam' || /^v\d$/.test(k);
  if (SN.W && cam) {
    SN.watch(false);
    return true;
  }
  if (k === 'cam') {
    const L = KAM.liste();
    SN.setView(L[(L.indexOf(FM.view) + 1) % L.length]);
    return true;
  }
  if (k === 'v7' || k === 'v8' || k === 'v9') {
    SN.setView(+k[1] - 1);
    return true;
  }
  if (k === 'v6') {
    SN.setView(FM.view === 5 ? 0 : 5);
    return true;
  }
  if (cam && save.seen.sinema) save.seen.sinema = 0;
});
// ---------- temizlik ve kare
SN.F = []; // her kare çalışacak parçalar (kaza, yer ekibi, roket)
SN.X = []; // yeni uçuşta temizlenecek parçalar
SN.clean = function () {
  this.Q.length = 0;
  this.hush();
  if (!this.g) return;
  for (const f of this.X) f();
  this.C = this.W = null;
  this.on = false;
  this.v0 = null;
  this.bt = 9;
  this.shot.k = '';
  this.shot.n = 0;
  this.film(false, '');
  for (const R of this.rg) R.m.visible = false;
  this.db.a.fill(0);
  this.db.m.visible = false;
  this.db.on = 0;
  PX.clear();
  FM.slow = 1;
};
HK.on('show', () => {
  SN.init();
  SN.clean();
});
HK.on('dunya', () => SN.init());
HK.on('frame', (dt) => {
  if (!SN.g || SN.sc !== GX.scene) return;
  SN.qStep(dt);
  if (SN.W && SN.ct && (SN.cT -= dt) < 0) SN.cap('');
  for (const f of SN.F) f(dt);
  SN.ringStep(dt);
  SN.debStep(dt);
  PX.sync();
});
addEventListener(
  'keydown',
  (e) => {
    if (e.repeat || !SN.C || SN.C.end || UI.cur !== 'fhud') return;
    // uçuş kumandasına asılı kalan parmak sahneyi yanlışlıkla geçmesin
    if (/^Arrow/.test(e.code) || ['pdn', 'pup', 'rl', 'rr', 'yl', 'yr', 'tdn', 'tup', 'up', 'dn', 'rev'].some((k) => keyOf(k) === e.code)) return;
    if (SN.C.tr < 0.9) return;
    SN.skip();
    e.stopImmediatePropagation();
    e.preventDefault();
  },
  true,
);
addEventListener('pointerdown', (e) => {
  if (e.target.id === 'sn-skip' || (e.target.id === 'gl' && SN.C)) SN.skip();
});
