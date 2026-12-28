// =====================================================================
//  IŞIK SON İŞLEM: ortam gölgesi (SSAO), ışık parlaması (bloom), güneş hüzmeleri, motor sıcağı,
//  kokpit camında yağmur damlası. Sahne önce çok örnekli bir hedefe çizilir, sonra ekrana birleştirilir.
// =====================================================================
const IS = { rt: null, k: 0, z: [] };

// ---------- hazır grafik ayarları
const GPR = {
  cdusuk: { ad: 'Çok düşük', q: 'low', s: 0.6, s2: 'En hızlısı: eski telefon ve bilgisayarlar için.' },
  dusuk: { ad: 'Düşük', q: 'low', s2: 'Gölge yok, sade doğa.' },
  orta: { ad: 'Orta', q: 'medium', s2: 'Gölgeli, dengeli.' },
  yuksek: { ad: 'Yüksek', q: 'high', ao: 1, bl: 1, s2: 'Ortam gölgesi ve ışık parlaması açık.' },
  ultra: { ssr:1, mist:1, ad: 'Ultra', q: 'ultra', ao: 1, bl: 1, hz: 1, s2: 'Islak pist yansımaları, hacimsel sis ve motor sıcağı.' },
  sinema: { ssr:1, mist:1, blur:1, ad: 'Sinematik', q: 'ultra', ao: 1, bl: 1.35, hz: 1, sh: 1, cn: 1, s2: 'Tüm efektler, hareket bulanıklığı ve film rengi. Güçlü ekran kartı ister.' },
  ozel: { ad: 'Özel', s2: 'Her şeyi kendin seç.' },
};
// seçili etkiler: özel ayarda oyuncununki
IS.fx = function () {
  const s = save.set,
    p = GPR[s.gp];
  return s.gp === 'ozel' || !p ? s.fx : p;
};
IS.acik = function () {
  const f = this.fx();
  return !GX.legacy && GX.renderer && GX.renderer.capabilities.isWebGL2 !== false && !this.bozuk && !!(f.ao || f.bl || f.hz || f.sh || f.cn || f.ssr || f.mist || f.blur);
};
IS.sil = function () {
  for (const r of this.z) r.dispose();
  this.z = [];
  this.rt = null;
  this.R = null;
};
IS.kur = function () {
  const T = GX.T,
    r = GX.renderer;
  if (this.R !== r) {
    this.sil();
    this.R = r;
    const tri = new T.BufferGeometry();
    tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.S = new T.Scene();
    this.C = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.M = new T.Mesh(tri);
    this.M.frustumCulled = false;
    this.S.add(this.M);
    this.malz();
  }
  const v = r.getDrawingBufferSize(this.sz || (this.sz = new T.Vector2())),
    W = v.x,
    H = v.y;
  if (this.rt && this.rt.width === W && this.rt.height === H) return;
  for (const q of this.z) q.dispose();
  this.z = [];
  const hf = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'),
    yeni = (w, h, o) => {
      const t = new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), Object.assign({ depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }, o));
      this.z.push(t);
      return t;
    };
  this.rt = yeni(W, H, { depthBuffer: true, samples: 4, colorSpace: T.SRGBColorSpace, internalFormat: 'RGBA8' });
  this.rt.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType);
  // renk tonlaması gölgelendiricide yapılsın: ekrana çizilenle aynı renkler çıkar
  this.rt.isXRRenderTarget = true;
  this.a1 = yeni(W / 2, H / 2, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
  this.a2 = yeni(W / 2, H / 2);
  this.b = [];
  let w = W / 2,
    h = H / 2;
  for (let i = 0; i < 6 && Math.min(w, h) > 6; i++, w /= 2, h /= 2) this.b.push([yeni(w, h, hf ? { type: T.HalfFloatType } : {}), i ? yeni(w, h, hf ? { type: T.HalfFloatType } : {}) : null]);
  this.g1 = yeni(W / 3, H / 3);
};
IS.malz = function () {
  const T = GX.T,
    V = 'varying vec2 u; void main(){ u=position.xy*0.5+0.5; gl_Position=vec4(position.xy,0.0,1.0); }',
    m = (f, U) => new T.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 u;\n' + f, uniforms: U, depthTest: false, depthWrite: false, toneMapped: false }),
    v2 = () => ({ value: new T.Vector2() }),
    t = () => ({ value: null });
  // derinlik: kokpitte ön dilim kabin, arka dilim dünya
  const DR = `uniform highp sampler2D dt; uniform vec4 kk; uniform float ic;
    float lin(float d){ if(ic>0.5&&d<0.08) return 0.03*60.0/(60.0-(d/0.08)*(60.0-0.03)); float e=ic>0.5?(d-0.08)/0.92:d; return kk.x*kk.y/(kk.y-e*(kk.y-kk.x)); }`;
  this.mA = m(
    // dönüş deseni 4x4 karede bir tekrarlar; aşağıdaki 4x4 süzgeç onu tam siler (tarak izi kalmaz)
    `${DR} uniform vec2 px; uniform float ta; float b2(vec2 a){ a=floor(a); return fract(a.x*0.5+a.y*a.y*0.75); }
    vec2 sn(vec2 p){ return (floor(p*2.0/px+0.01)+0.5)*px*0.5; } // tam piksel ortası: arada kalan okuma yüzeyi oluklu gösteriyordu
    vec3 yer(vec2 q_){ vec2 p=sn(q_); float z=lin(texture2D(dt,p).r); return vec3((p*2.0-1.0)*kk.zw*z,-z); }
    void main(){ vec2 u=sn(u); float d=texture2D(dt,u).r; float z=lin(d); vec2 pk=vec2(fract(z*0.25),floor(z*0.25)/255.0); bool kab=ic>0.5&&d<0.08; float son=kab?60.0:170.0;
      if(d>0.999999||z>son){ gl_FragColor=vec4(1.0,pk,1.0); return; }
      vec3 P=vec3((u*2.0-1.0)*kk.zw*z,-z); vec3 a=yer(u+vec2(px.x,0.0))-P,b=P-yer(u-vec2(px.x,0.0)),c=yer(u+vec2(0.0,px.y))-P,e=P-yer(u-vec2(0.0,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
      float R=kab?0.11:0.55+z*0.018; float rp=clamp(R/(z*kk.w)*0.5,px.y*3.0,0.09); float bn=b2(gl_FragCoord.xy*0.5)*0.25+b2(gl_FragCoord.xy); float f=bn*6.2832; float o=0.0;
      for(int i=0;i<12;i++){ float s=(float(i)+0.25+0.6*fract(bn*5.0))/12.0; float q=f+float(i)*2.399963; vec2 p=u+vec2(cos(q)*kk.w/kk.z,sin(q))*rp*s; vec3 v=yer(p)-P; float vv=dot(v,v); float vn=dot(v,n)-0.012*z*0.12-(kab?0.002:0.02)-sqrt(vv)*(kab?0.03:0.13); o+=max(vn,0.0)/(vv+R*R*0.06)*max(0.0,1.0-vv/(R*R*1.6)); }
      float k=clamp(1.0-o*R*0.36,0.0,1.0); k=mix(k,1.0,smoothstep(son*0.5,son,z)); gl_FragColor=vec4(k,pk,1.0); }`,
    { dt: t(), kk: { value: new T.Vector4() }, ic: { value: 0 }, px: v2(), ta: { value: 0 } },
  );
  this.mB = m(
    `uniform sampler2D tx; uniform vec2 px; float z(vec4 c){ return (c.g+floor(c.b*255.0+0.5))*4.0; }
    void main(){ vec4 c=texture2D(tx,u); float d=z(c),s=0.0,w=0.0; for(int i=-2;i<2;i++) for(int j=-2;j<2;j++){ vec4 q=texture2D(tx,u+vec2(i,j)*px); float k=max(0.0,1.0-abs(z(q)-d)/(0.05*d+0.04))+0.001; s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,c.b,1.0); }`,
    { tx: t(), px: v2() },
  );
  this.mP = m(
    `uniform sampler2D tx; uniform vec2 px; uniform float es; vec3 o(vec2 p){ vec3 c=min(texture2D(tx,p).rgb,vec3(1.0)); float l=max(c.r,max(c.g,c.b)); return c*c*smoothstep(es,1.0,l); }
    void main(){ vec3 c=o(u+px*vec2(-1.0,-1.0))+o(u+px*vec2(1.0,-1.0))+o(u+px*vec2(-1.0,1.0))+o(u+px*vec2(1.0,1.0)); gl_FragColor=vec4(c*0.25,1.0); }`,
    { tx: t(), px: v2(), es: { value: 0.8 } },
  );
  this.mD = m(
    `uniform sampler2D tx; uniform vec2 px; void main(){ vec3 c=texture2D(tx,u).rgb*4.0; c+=texture2D(tx,u+px*vec2(-1.0,-1.0)).rgb+texture2D(tx,u+px*vec2(1.0,-1.0)).rgb+texture2D(tx,u+px*vec2(-1.0,1.0)).rgb+texture2D(tx,u+px*vec2(1.0,1.0)).rgb; gl_FragColor=vec4(c/8.0,1.0); }`,
    { tx: t(), px: v2() },
  );
  this.mU = m(
    `uniform sampler2D tx,ty; uniform vec2 px; void main(){ vec3 c=texture2D(tx,u+px*vec2(-1.0,0.0)).rgb+texture2D(tx,u+px*vec2(1.0,0.0)).rgb+texture2D(tx,u+px*vec2(0.0,-1.0)).rgb+texture2D(tx,u+px*vec2(0.0,1.0)).rgb; c=c*2.0+texture2D(tx,u+px*vec2(-1.0,-1.0)).rgb+texture2D(tx,u+px*vec2(1.0,-1.0)).rgb+texture2D(tx,u+px*vec2(-1.0,1.0)).rgb+texture2D(tx,u+px*vec2(1.0,1.0)).rgb; gl_FragColor=vec4(c/12.0*0.85+texture2D(ty,u).rgb,1.0); }`,
    { tx: t(), ty: t(), px: v2() },
  );
  this.mG = m(
    `uniform sampler2D tx; uniform highp sampler2D dt; uniform vec2 gs; void main(){ vec2 d=(gs-u)/22.0; float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(0.0671,0.00583)))); vec2 p=u+d*j; vec3 s=vec3(0.0); float w=1.0; for(int i=0;i<22;i++){ if(p.x>0.0&&p.x<1.0&&p.y>0.0&&p.y<1.0){ vec3 c=texture2D(tx,p).rgb; s+=c*c*step(0.99999,texture2D(dt,p).r)*smoothstep(0.55,0.05,distance(p,gs))*w; } w*=0.95; p+=d; } gl_FragColor=vec4(s/15.0,1.0); }`,
    { tx: t(), dt: t(), gs: v2() },
  );
  this.mS = m(
    `${DR} uniform sampler2D tx,ao,bl,gn; uniform vec2 px; uniform vec4 K; uniform vec3 gr; uniform vec4 is[8]; uniform float ni,t,yg,en,hv;
    float hs(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
    ${ATM_SHADER}
    // camdaki damlalar: her hücrede büyüyüp akan bir mercek
    vec2 damla(vec2 p,float n,float hz,out float g){ p*=n; float s=hs(vec2(floor(p.x),n)); p.y+=t*hz*(0.4+s)+s*7.0; vec2 i=floor(p),f=fract(p)-0.5; float r=hs(i+n),y=fract(t*(0.11+r*0.13)+r*9.0); vec2 c=vec2((hs(i+3.1)-0.5)*0.6,(hs(i+7.7)-0.5)*0.6); vec2 q=f-c; q.y*=0.8; float b=0.06+0.17*r; float l=length(q); g=(1.0-smoothstep(b*0.6,b,l))*step(r,yg)*smoothstep(1.0,0.75,y)*smoothstep(0.0,0.08,y); return -q*g*3.2/n; }
    void main(){ vec2 p=u; float d=texture2D(dt,u).r;
      if(ni>0.0){ vec2 o=vec2(0.0); float z=lin(d); for(int i=0;i<4;i++){ if(float(i)>=ni) break; vec4 a=is[i*2],b=is[i*2+1]; vec2 A=vec2(a.x*en,a.y),B=vec2(b.x*en,b.y),P=vec2(u.x*en,u.y),D=B-A; float h=clamp(dot(P-A,D)/max(dot(D,D),1e-6),0.0,1.0); float r=mix(a.z,b.z,h); float l=length(P-A-D*h); float k=(1.0-smoothstep(r*0.35,r,l))*(1.0-h*0.75)*b.w*step(a.w-1.0,z); vec2 q=u*vec2(en,1.0)/max(r,0.002)*1.5; o+=vec2(ns(q+vec2(t*3.0,-t*7.0))-0.5,ns(q+vec2(9.0-t*2.0,-t*8.0))-0.5)*k*min(r,0.04)*0.09; } p+=o; }
      float cam=0.0;
      if(yg>0.0&&ic>0.5&&d>0.08){ float g1,g2,g3; vec2 e=vec2(u.x*en,u.y); vec2 o=damla(e,9.0,hv,g1)+damla(e+3.7,17.0,hv*0.6,g2)+damla(e+8.1,31.0,hv*0.25,g3); if(texture2D(dt,p+o).r>0.08) p+=o; cam=max(g1,max(g2,g3)); }
      vec3 c=texture2D(tx,p).rgb;
      c=atmosphere(c,p,d);
      if(cam>0.0) c=c*(1.0-0.12*cam)+0.05*cam;
      if(K.x>0.0){ float a=texture2D(ao,p).r; c*=mix(1.0,a,K.x*(1.0-0.5*smoothstep(0.45,0.95,dot(c,vec3(0.3,0.59,0.11))))); }
      if(K.y>0.0){ vec3 b=sqrt(max(texture2D(bl,p).rgb,vec3(0.0)))*K.y; c=1.0-(1.0-c)*(1.0-min(b*b*(1.6-b*0.6),vec3(0.9))); }
      if(K.z>0.0){ vec3 b=texture2D(gn,u).rgb*gr*K.z; c=1.0-(1.0-c)*(1.0-min(b,vec3(0.8))); }
      if(K.w>0.0){ float l=dot(c,vec3(0.3,0.59,0.11)); c=mix(vec3(l),c,1.03); c=c*c*(3.0-2.0*c)*0.16+c*0.84; c+=mix(vec3(0.002,0.006,0.014),vec3(0.012,0.004,-0.008),l); vec2 v=u-0.5; c*=1.0-dot(v,v)*0.3; c+=(hs(u+fract(t))-0.5)*0.012; }
      c+=(hs(gl_FragCoord.xy)-0.5)/255.0; gl_FragColor=vec4(c,1.0); }`,
    {
      tx: t(),
      dt: t(),
      ao: t(),
      bl: t(),
      gn: t(),
      px: v2(),
      kk: { value: new T.Vector4() },
      ic: { value: 0 },
      K: { value: new T.Vector4() },
      gr: { value: new T.Color(1, 0.9, 0.75) },
      is: { value: Array.from({ length: 8 }, () => new T.Vector4()) },
      worldCam: {value:new T.Matrix4()}, oldClip:{value:new T.Matrix4()},
      fogTint:{value:new T.Color()}, sunDir:{value:new T.Vector3()}, weather:{value:new T.Vector3()},
      ni: { value: 0 },
      t: { value: 0 },
      yg: { value: 0 },
      hv: { value: 0 },
      en: { value: 1 },
    },
  );
};
IS.gec = function (m, hedef) {
  this.M.material = m;
  GX.renderer.setRenderTarget(hedef);
  GX.renderer.render(this.S, this.C);
};
// egzozların ekrandaki yeri: sıcak hava görüntüyü titretir
IS.sicak = function (U) {
  const O = FM.ob,
    a = FM.a,
    C = GX.cam;
  U.ni.value = 0;
  if (!O || !a || !O.exh || FM.inn || (a.eng || 0) < 0.08 || 'pe'.includes(a.rig.kind)) return;
  const v = this.v || (this.v = new GX.T.Vector3()),
    w = this.w || (this.w = new GX.T.Vector3());
  let n = 0;
  const g = Math.tan((C.fov * RAD) / 2);
  for (const e of O.exh) {
    if (n >= 4) break;
    v.copy(BV([e[0] - 0.4, e[1], e[2]]));
    O.g.localToWorld(v);
    w.copy(a.F).multiplyScalar(-(2.5 + a.eng * 4)).add(v);
    v.applyMatrix4(C.matrixWorldInverse);
    w.applyMatrix4(C.matrixWorldInverse);
    if (v.z > -1 || w.z > -1 || v.z < -260) continue;
    const p = (q, r, i, s) => {
      U.is.value[i].set((q.x / (-q.z * g * C.aspect)) * 0.5 + 0.5, (q.y / (-q.z * g)) * 0.5 + 0.5, (r / (-q.z * g)) * 0.5, s);
    };
    const r = O.S.jet ? 0.7 : 1.1;
    p(v, r, n * 2, -v.z);
    p(w, r * 2.6, n * 2 + 1, Math.min(1, 0.35 + a.eng * 0.8));
    n++;
  }
  U.ni.value = n;
};
IS.son = function () {
  const f = this.fx(),
    r = GX.renderer,
    C = GX.cam,
    U = this.mS.uniforms,
    rt = this.rt,
    W = rt.width,
    H = rt.height,
    tg = Math.tan((C.fov * RAD) / 2),
    nz = this.gec;
  r.autoClear = false;
  const ic = FM.inn ? 1 : 0;
  // ortam gölgesi
  if (f.ao) {
    const A = this.mA.uniforms;
    A.dt.value = rt.depthTexture;
    A.kk.value.set(C.near, C.far, tg * C.aspect, tg);
    A.ic.value = ic;
    A.px.value.set(2 / W, 2 / H);
    nz.call(this, this.mA, this.a1);
    this.mB.uniforms.tx.value = this.a1.texture;
    this.mB.uniforms.px.value.set(2 / W, 2 / H);
    nz.call(this, this.mB, this.a2);
  }
  // parlama: parlak yerler küçültülür, yayılarak geri büyütülür
  if (f.bl) {
    const B = this.b,
      P = this.mP.uniforms;
    P.tx.value = rt.texture;
    P.px.value.set(1 / W, 1 / H);
    P.es.value = GX.night ? 0.59 : 0.89;
    nz.call(this, this.mP, B[0][0]);
    for (let i = 1; i < B.length; i++) {
      this.mD.uniforms.tx.value = B[i - 1][0].texture;
      this.mD.uniforms.px.value.set(1 / B[i - 1][0].width, 1 / B[i - 1][0].height);
      nz.call(this, this.mD, B[i][0]);
    }
    let s = B[B.length - 1][0];
    for (let i = B.length - 2; i > 0; i--) {
      const M = this.mU.uniforms;
      M.tx.value = s.texture;
      M.ty.value = B[i][0].texture;
      M.px.value.set(1 / s.width, 1 / s.height);
      nz.call(this, this.mU, B[i][1]);
      s = B[i][1];
    }
    U.bl.value = s.texture;
  }
  // güneş hüzmeleri
  let gz = 0;
  if (f.sh && !GX.night && !ic) {
    const v = this.g || (this.g = new GX.T.Vector3());
    v.copy(TR.sd).transformDirection(C.matrixWorldInverse);
    if (v.z < -0.2) {
      const x = (v.x / (-v.z * tg * C.aspect)) * 0.5 + 0.5,
        y = (v.y / (-v.z * tg)) * 0.5 + 0.5;
      gz = 1 - sstep(0.1, 0.55, Math.max(Math.abs(x - 0.5), Math.abs(y - 0.5)) - 0.5);
      if (gz > 0.01) {
        this.mG.uniforms.tx.value = rt.texture;
        this.mG.uniforms.dt.value = rt.depthTexture;
        this.mG.uniforms.gs.value.set(x, y);
        nz.call(this, this.mG, this.g1);
        U.gr.value.copy(GX.sun.color);
      }
    }
  }
  U.tx.value = rt.texture;
  U.dt.value = rt.depthTexture;
  U.ao.value = this.a2.texture;
  U.gn.value = this.g1.texture;
  U.kk.value.set(C.near, C.far, tg * C.aspect, tg);
  U.ic.value = ic;
  U.px.value.set(1 / W, 1 / H);
  U.t.value = GX.time % 600;
  U.en.value = C.aspect;
  this.atmosphere(U,C,f);
  U.K.value.set(f.ao ? 0.92 : 0, f.bl ? (GX.night ? 0.95 : 0.5) * f.bl : 0, gz > 0.01 ? gz * 0.55 : 0, f.cn ? 1 : 0);
  // damla: yağmurda ve kokpitteyken
  const y = FM.on && ic && FM.view === 0 && FW.yag ? FW.yag : 0;
  U.yg.value = y;
  U.hv.value = y ? 0.25 + clamp((FM.a.V || 0) / 40, 0, 2.2) : 0;
  if (f.hz) this.sicak(U);
  else U.ni.value = 0;
  nz.call(this, this.mS, null);
  r.autoClear = true;
};
{
  const ciz = FM.ciz;
  FM.ciz = function () {
    if (!IS.acik()) return ciz.call(this);
    const r = GX.renderer;
    try {
      IS.kur();
    } catch (e) {
      IS.bozuk = 1;
      console.warn('son işlem kapandı', e);
      return ciz.call(this);
    }
    r.setRenderTarget(IS.rt);
    try {
      ciz.call(this);
    } finally {
      r.setRenderTarget(null);
    }
    IS.son();
  };
}

// ---------- ekran kartı bağlantısı koparsa: oyun durur, kendiliğinden toparlanır; olmazsa seçenek sunar
GX.kop = function () {
  const cv = this.cv;
  if (cv.dataset.kop) return;
  cv.dataset.kop = 1;
  cv.addEventListener(
    'webglcontextlost',
    (e) => {
      if (cv !== GX.cv || !GX.ok) return;
      e.preventDefault();
      GX.kopuk = 1;
      const k = $('#kopuk');
      k.hidden = false;
      $('#kp-t').textContent = 'Ekran kartı bağlantısı koptu, yeniden kuruluyor…';
      $('#kp-d').hidden = true;
      clearTimeout(GX.kT);
      GX.kT = setTimeout(() => {
        if (!GX.kopuk) return;
        $('#kp-t').textContent = 'Bağlantı kendiliğinden gelmedi. Genelde başka bir uygulama ekran kartını doldurunca olur. Paran ve uçakların kayıtlı.';
        $('#kp-d').hidden = false;
      }, 5000);
    },
    false,
  );
  cv.addEventListener('webglcontextrestored', () => {
    if (cv !== GX.cv) return;
    clearTimeout(GX.kT);
    // dokular yeniden yüklenmeli; en sağlamı sahneyi baştan kurmak
    setTimeout(async () => {
      try {
        IS.sil();
        IS.R = null;
        if (FM.on) UI.quitFly && UI.quitFly();
        await UI.reload(1);
      } catch (e) {
        console.warn(e);
        location.reload();
        return;
      }
      GX.kopuk = 0;
      $('#kopuk').hidden = true;
      UI.home();
      UI.toast('Görüntü geri geldi.');
    }, 60);
  });
};
// ---------- yağmurun gövdeye ve cama vuruşu
HK.on('frame', () => {
  if (!AU.ctx || !AU.noise || !AU.engBus) return;
  let y = IS.ys;
  const k = FM.on && !GM.paused ? FW.yag : 0;
  if (!y) {
    if (!k) return;
    const c = AU.ctx,
      s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      h = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = AU.noise;
    s.loop = true;
    f.type = 'lowpass';
    h.type = 'highpass';
    h.frequency.value = 420;
    g.gain.value = 0;
    s.connect(h);
    h.connect(f);
    f.connect(g);
    g.connect(AU.engBus);
    s.start();
    y = IS.ys = { g, f };
  }
  y.g.gain.setTargetAtTime(k * (FM.inn ? 0.075 : 0.045) * (1 + Math.min(1, (FM.a ? FM.a.V : 0) / 120)), AU.ctx.currentTime, 0.3);
  y.f.frequency.setTargetAtTime(FM.inn ? 2600 : 5200, AU.ctx.currentTime, 0.3);
});
