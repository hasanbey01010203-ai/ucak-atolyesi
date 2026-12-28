// =====================================================================
//  ÇİZİM: Three.js sahnesi, model paketi, duman ve kıvılcım
//  Yön: h açısı; ileri = (cos h, sin h) [x, z], sağ = (-sin h, cos h).
// =====================================================================
const GX = { ok: false, err: '', T: null, D: null, u82: null, D2: null, geos: {}, bm: {}, q: 'medium', VW: 1, VH: 1, time: 0 };

GX.load = async function (prog) {
  this.err = '';
  const c = document.createElement('canvas');
  let g2 = null,
    g1 = null;
  try {
    g2 = c.getContext('webgl2');
  } catch (e) {
    /* yok */
  }
  if (!g2) {
    try {
      g1 = c.getContext('webgl') || c.getContext('experimental-webgl');
    } catch (e) {
      /* yok */
    }
  }
  const g = g2 || g1;
  if (g) {
    const L = g.getExtension('WEBGL_lose_context');
    if (L) L.loseContext();
  }
  if (!g) {
    this.sebep = window.WebGLRenderingContext ? 'kapali' : 'yok';
    this.err = this.sebep === 'yok' ? 'Bu tarayıcı 3D çizimi (WebGL) hiç desteklemiyor.' : 'Tarayıcı 3D çizime (WebGL) izin vermedi. Çoğunlukla donanım hızlandırma kapalıdır.';
    return false;
  }
  this.sebep = '';
  const old = /[?&]legacy3d/.test(location.search);
  for (const url of g2 && !old ? ['./vendor/three-bundle.min.js', './vendor/three-legacy.min.js'] : ['./vendor/three-legacy.min.js']) {
    try {
      const [T] = await Promise.all([import(url), this.D ? 0 : this.pack(prog)]);
      this.T = T;
      this.legacy = url.includes('legacy');
      this.geos = {};
      this.bm = {};
      this.init();
      this.renderer.compile(this.scene, this.cam);
      this.ok = true;
      return true;
    } catch (e) {
      console.warn('3D açılamadı', url, e);
      const ms = String((e && e.message) || e);
      this.sebep = /fetch|import|network|load|HTTP|model/i.test(ms) ? 'ag' : 'cizim';
      this.err = this.sebep === 'ag' ? 'Oyun dosyaları indirilemedi. İnternet bağlantını denetleyip yeniden dene.' : '3D sahne kurulamadı: ' + ms.slice(0, 120);
      try {
        if (this.renderer) this.renderer.dispose();
      } catch (x) {
        /* yok */
      }
      if (this.cv) this.cv.remove();
      this.renderer = this.scene = null;
    }
  }
  return false;
};
// 3D açılmazsa cihaza göre ne yapılacağı
GX.oneri = function () {
  const u = navigator.userAgent,
    L = [];
  if (this.sebep === 'ag') return ['Wi-Fi ya da mobil veriyi denetle.', 'Sayfayı yenile; indirilen parçalar yeniden inmez.'];
  if (this.sebep === 'yok') return ['Güncel Chrome, Edge, Firefox ya da Safari ile gir.', 'Uygulama içi tarayıcıdaysan bağlantıyı asıl tarayıcında aç.'];
  if (/Android|iPhone|iPad/i.test(u)) L.push('Arkada açık oyun ve uygulamaları kapat, tarayıcıyı yeniden başlat.', 'Pil tasarrufu açıksa kapat.', 'Uygulama içi tarayıcıdaysan bağlantıyı Chrome ya da Safari’de aç.');
  else if (/Firefox/i.test(u)) L.push('Ayarlar › Genel › Performans: “Donanım hızlandırmayı kullan” açık olsun.');
  else L.push('Tarayıcı ayarlarında Sistem bölümünü aç: “Kullanılabilir olduğunda grafik hızlandırmayı kullan” açık olsun, sonra tarayıcıyı yeniden başlat.');
  L.push('Ekran kartı sürücünü güncelle.', 'Olmazsa “Düşük grafikle başlat” düğmesini dene.');
  return L;
};
// model paketi: düz JSON indirilir, içindeki veri bellekte çözülür (data: adresine istek atılmaz)
GX.pack = async function (prog) {
  const n = [0, 0],
    al = (k, u) =>
      this.fetchPack(u, (v) => {
        n[k] = v;
        if (prog) prog(n[0] + n[1]);
      });
  const [[D, a], [E, b]] = await Promise.all([al(0, './models/planes-pack.json'), al(1, './models/yeni-pack.json')]);
  // iki paket tek paket olur: ikincinin adresleri birincinin bittiği yerden başlar
  const o = (a.length + 3) & ~3,
    u8 = new Uint8Array(o + b.length);
  u8.set(a);
  u8.set(b, o);
  for (const k in E.m)
    D.m[k] = E.m[k].map((q) => {
      q = q.slice();
      q[3] += o;
      q[4] += o;
      q[5] += o;
      return q;
    });
  Object.assign(D.spec, E.spec);
  for (const k in E.mats) if (!D.mats[k]) D.mats[k] = E.mats[k];
  this.D = this.D2 = D;
  this.u82 = u8;
};
GX.p2n = 22128977;
GX.fetchPack = async function (url, prog) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Modeller indirilemedi (' + r.status + ')');
  let txt;
  if (r.body && r.body.getReader) {
    const rd = r.body.getReader(),
      dec = new TextDecoder();
    let n = 0;
    txt = '';
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      n += value.length;
      txt += dec.decode(value, { stream: true });
      if (prog) prog(n);
    }
    txt += dec.decode();
  } else txt = await r.text();
  const D = JSON.parse(txt),
    raw = atob(D.b),
    u8 = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
  D.b = null;
  return [D, u8];
};
GX.geo = function (name) {
  if (this.geos[name]) return this.geos[name];
  const T = this.T,
    out = [],
    M = this.D.m[name] || [],
    u8 = M.u8 || this.u82, // sonradan inen paketlerin (savaş uçakları) kendi belleği var
    buf = u8.buffer;
  for (const [mt, nv, ni, op, on, oi, lo, s] of M) {
    const q = new Uint16Array(buf, op, nv * 3),
      P = new Float32Array(nv * 3),
      n8 = new Int8Array(buf, on, nv * 3),
      N = new Float32Array(nv * 3);
    for (let i = 0; i < nv * 3; i++) {
      P[i] = lo[i % 3] + q[i] * s[i % 3];
      N[i] = n8[i] / 127;
    }
    // kanat dibindeki iniş farı camı: modelde iri ve dışarıda kalmıştı, küçülüp kanada oturur
    const kf = mt === 'lens' && { pl_b738: [4.33, -1.46, 2.15, 0.2], pl_b744: [10.55, -2.05, 3.55, 0.33], pl_a380: [12.35, -2.42, 3.95, 0.36] }[name];
    if (kf)
      for (let i = 0; i < nv * 3; i += 3) {
        const c = Math.sign(P[i + 2]) * kf[2];
        if (Math.hypot(P[i] - kf[0], P[i + 1] - kf[1], P[i + 2] - c) > kf[3]) continue;
        P[i] = kf[0] - 0.05 + (P[i] - kf[0]) * 0.5;
        P[i + 1] = kf[1] + (P[i + 1] - kf[1]) * 0.5;
        P[i + 2] = c + (P[i + 2] - c) * 0.5;
      }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(P, 3));
    G.setAttribute('normal', new T.BufferAttribute(N, 3));
    let ix;
    if (this.D.v > 1) {
      // sıkışık dizin: en yüksek köşeden geriye fark, değişken uzunlukta sayı
      ix = new Uint16Array(ni);
      for (let i = 0, k = oi, h = 0, d, b, sh; i < ni; i++) {
        for (d = 0, sh = 0; (b = u8[k++]) > 127; sh += 7) d |= (b & 127) << sh;
        d = h - (d | (b << sh));
        ix[i] = d;
        if (d === h) h++;
      }
    } else ix = new Uint16Array(buf, oi, ni);
    G.setIndex(new T.BufferAttribute(ix, 1));
    out.push([mt, G]);
  }
  return (this.geos[name] = out);
};
GX.mat = function (n) {
  if (this.bm[n]) return this.bm[n];
  const T = this.T,
    [c, m, r, e] = this.D.mats[n] || [[0.5, 0.5, 0.5], 0, 0.8, [0, 0, 0]];
  const M = new T.MeshStandardMaterial({ color: new T.Color(c[0], c[1], c[2]), metalness: m, roughness: r, emissive: new T.Color(e[0], e[1], e[2]) });
  M.name = n;
  if (n === 'glass') {
    M.color.set('#3a4750');
    M.metalness = 1;
    M.roughness = 0.03;
    M.envMapIntensity = 1.3;
  }
  if (/^light_head/.test(n)) {
    M.emissive.set('#fff3d6');
    M.emissiveIntensity = 1.1;
  }
  if (/^light_tail/.test(n)) {
    M.color.set('#7a0f0a');
    M.emissive.set('#ff1c0c');
    M.emissiveIntensity = 0.7;
  }
  if (/^i_/.test(n)) {
    M.envMapIntensity = 0.55;
    this.grain(M, n);
  }
  if (n === 'i_light') M.emissiveIntensity = 0.7;
  if (n === 'i_door') {
    M.color.set('#cfc8ba');
    M.emissive.set('#ffe9c8');
    M.emissiveIntensity = 0.32;
  }
  if (/window_lit|lamp_glow/.test(n)) {
    M.emissive.set('#ffd89a');
    M.emissiveIntensity = 0.2;
  }
  return (this.bm[n] = M);
};
// iç mekân dokusu: krakle boya, deri, kumaş; kokpitin dibine doğru koyulaşır (orijin pilotun gözü)
GX.grain = function (M, n) {
  const T = this.T,
    k = {
      i_panel: [1, 64, 0.16],
      i_dark: [1, 60, 0.14],
      i_seat: [2, 60, 0.3],
      i_seat2: [2, 110, 0.15],
      i_wall: [1, 34, 0.14],
      i_trim: [1, 44, 0.14],
      i_floor: [3, 16, 1.2],
      i_head: [3, 24, 0.8],
      i_sheep: [3, 7, 2.4],
      i_grey: [1, 50, 0.12],
    }[n] || [1, 30, 0.2];
  this.grT =
    this.grT ||
    this.tex(
      256,
      256,
      (g, w, h) => {
        const d = g.createImageData(w, h),
          r = mulberry32(6),
          H = new Float32Array(w * h),
          P = Array.from({ length: 420 }, () => [r() * w, r() * h, r()]);
        const G = Array.from({ length: 256 }, () => []);
        P.forEach((p) => G[(p[1] >> 4) * 16 + (p[0] >> 4)].push(p));
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            let a = 1e9,
              b = 1e9;
            for (let j = -2; j <= 2; j++)
              for (let i = -2; i <= 2; i++)
                for (const p of G[(((y >> 4) + j + 16) & 15) * 16 + (((x >> 4) + i + 16) & 15)]) {
                  let u = Math.abs(p[0] - x),
                    v = Math.abs(p[1] - y);
                  u = Math.min(u, w - u);
                  v = Math.min(v, h - v);
                  const q = Math.hypot(u, v);
                  if (q < a) {
                    b = a;
                    a = q;
                  } else if (q < b) b = q;
                }
            const o = (y * w + x) * 4;
            d.data[o] = clamp((b - a) / 5, 0, 1) * 200 + r() * 55;
            d.data[o + 1] = r() * 255;
            d.data[o + 2] = (0.5 + 0.25 * Math.sin((x * TAU) / 8) + 0.25 * Math.sin((y * TAU) / 8)) * 200 + r() * 55;
            d.data[o + 3] = 255;
          }
        void H;
        g.putImageData(d, 0, 0);
      },
      true,
      true,
    );
  M.customProgramCacheKey = () => 'gr' + k[0];
  M.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { gT: { value: this.grT }, gK: { value: new T.Vector2(k[1] / 8, k[2]) } });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 oP,oN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n oP=position; oN=normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 oP,oN; uniform sampler2D gT; uniform vec2 gK; float gV;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec3 aN=abs(oN); vec2 gU=(aN.x>aN.y&&aN.x>aN.z?oP.zy:aN.y>aN.z?oP.xz:oP.xy)*gK.x; gV=texture2D(gT,gU).${{ 1: 'g', 2: 'r', 3: 'b' }[k[0]]}; float gF=smoothstep(0.6,0.1,fwidth(gU.x)+fwidth(gU.y)); gV=mix(0.6,gV,gF); diffuseColor.rgb*=0.8+gV*0.32; diffuseColor.rgb*=mix(0.34,1.0,smoothstep(-1.12,-0.28,oP.y));`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\n { vec3 dX=dFdx(vViewPosition),dY=dFdy(vViewPosition); vec3 r1=cross(dY,normal),r2=cross(normal,dX); float dt_=dot(dX,r1); vec2 dh=clamp(vec2(dFdx(gV),dFdy(gV)),-0.4,0.4)*gK.y*0.0011; vec3 gr=sign(dt_)*(dh.x*r1+dh.y*r2); normal=normalize(abs(dt_)*normal+gr); }',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor+(0.6-gV)*0.25,0.08,1.0);',
      );
  };
};
GX.model = function (name, tint) {
  const g = new this.T.Group();
  for (const [mt, G] of this.geo(name)) {
    const m = new this.T.Mesh(G, (tint && tint[mt]) || this.mat(mt));
    m.name = mt;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  return g;
};
GX.tex = function (w, h, draw, rep, data) {
  const T = this.T,
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  if (!data) t.colorSpace = T.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

GX.init = function () {
  const T = this.T;
  this.q = save.set.gfx;
  this.cv = document.createElement('canvas');
  this.cv.id = 'gl';
  this.cv.setAttribute('aria-hidden', 'true');
  document.body.prepend(this.cv);
  this.makeRenderer();
  const sc = (this.scene = new T.Scene());
  this.cam = new T.PerspectiveCamera(60, 1, 0.2, 3000);
  this.hemi = new T.HemisphereLight('#fff', '#555', 1);
  sc.add(this.hemi);
  const s = (this.sun = new T.DirectionalLight('#fff', 2.5));
  s.castShadow = true;
  s.shadow.bias = -0.0004;
  s.shadow.normalBias = 0.04;
  s.shadow.radius = this.hi ? 2.1 : 1.3;
  const k = s.shadow.camera;
  k.left = k.bottom = -26;
  k.right = k.top = 26;
  k.near = 1;
  k.far = 190;
  sc.add(s, s.target);
  sc.fog = new T.Fog('#ccc', 60, 900);
  this.skyM = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new T.Color() },
      mid: { value: new T.Color() },
      hor: { value: new T.Color() },
      sd: { value: new T.Vector3(0, 0.3, 1) },
      sc: { value: new T.Color() },
      night: { value: 0 },
      cl: { value: 0.5 },
      t: { value: 0 },
    },
    vertexShader:
      'varying vec3 d; void main(){ d=position; vec4 p=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*p; gl_Position.z=gl_Position.w*0.9999995; }',
    fragmentShader: `uniform vec3 top,mid,hor,sd,sc; uniform float night,cl,t; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.0); vec3 c=mix(hor,mid,smoothstep(0.0,0.22,y)); c=mix(c,top,smoothstep(0.15,0.75,y));
      float s=max(dot(v,normalize(sd)),0.0); 
      vec2 q=v.xz/(y+0.16)*1.6+vec2(t*0.004,0.0); float f=n(q)*0.5+n(q*2.1)*0.27+n(q*4.3)*0.15+n(q*8.7)*0.08; f=smoothstep(1.0-cl,1.25-cl*0.6,f)*smoothstep(0.02,0.16,v.y);
      c=mix(c,mix(hor*1.15,sc,0.35+0.5*pow(s,4.0)),f*0.72);
      c+=sc*(pow(s,1200.0)*3.0+pow(s,40.0)*0.35+pow(s,5.0)*0.18)*(1.0-f*0.6);
      if(night>0.5){ vec3 g=floor(v*330.0); float st=step(0.9972,fract(sin(dot(g,vec3(12.9,78.2,45.1)))*43758.5)); c+=st*smoothstep(0.05,0.4,v.y)*0.8*(1.0-f); }
      gl_FragColor=vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
  this.skyM.toneMapped = false;
  this.sky = new T.Mesh(new T.SphereGeometry(1, 32, 20), this.skyM);
  this.sky.scale.setScalar(2400);
  this.sky.frustumCulled = false;
  this.sky.renderOrder = 99; // en son: yerin ve uçağın kapattığı gök boyanmaz
  sc.add(this.sky);
  this.world = new T.Group();
  sc.add(this.world);
  this.lampA = new T.PointLight('#ffb060', 0, 30, 1.5);
  sc.add(this.lampA);
  // sönük lamba da her noktada hesaplanır: yangın ışığı yalnız yüksek ayarda, iniş farı yalnız gece
  this.lampA.visible = this.hi;
  this.head = new T.SpotLight('#fff0d0', 0, 60, 0.5, 0.6, 1.1);
  sc.add(this.head, this.head.target);
  this.head.visible = false;
  this.initFx();
  this.resize();
};
GX.makeRenderer = function () {
  const T = this.T,
    O = [
      { antialias: this.q !== 'low' && !(typeof IS !== 'undefined' && Object.values(IS.fx()).some((x) => typeof x === 'number' && x)), powerPreference: 'high-performance' },
      { antialias: false },
      { antialias: false, precision: 'mediump', powerPreference: 'low-power' },
    ];
  let r = null,
    last;
  for (const o of O) {
    try {
      r = new T.WebGLRenderer(Object.assign({ canvas: this.cv }, o));
      break;
    } catch (e) {
      last = e;
      const n = this.cv.cloneNode();
      this.cv.replaceWith(n);
      this.cv = n;
    }
  }
  if (!r) throw last || new Error('WebGL çizici açılamadı');
  this.renderer = r;
  r.toneMapping = T.ACESFilmicToneMapping;
  r.outputColorSpace = T.SRGBColorSpace;
  r.shadowMap.enabled = this.q !== 'low';
  r.shadowMap.type = T.PCFShadowMap;
  this.kop();
};
Object.defineProperty(GX, 'hi', {
  get() {
    return this.q === 'high' || this.q === 'ultra';
  },
});
GX.CZ = { hd: 1280 * 720, fhd: 1920 * 1080, '2k': 2560 * 1440, '4k': 3840 * 2160, ekran: 0 };
// ekranda yazan gerçek çizim boyu
GX.boy = function () {
  const c = this.cv;
  return c ? c.width + ' × ' + c.height : '';
};
GX.resize = function () {
  if (!this.renderer) return;
  this.VW = innerWidth;
  this.VH = innerHeight;
  const q = this.q,
    T = this.T,
    hi = this.hi;
  // çizim boyu ekrandan bağımsız: 2K = 2560x1440 nokta. Ekran küçükse fazlası kenarları yumuşatır.
  const HD = GX.CZ[save.set.cz] || GX.CZ['2k'];
  let pr = save.set.cz === 'ekran' ? Math.min(devicePixelRatio || 1, 2) : Math.sqrt(HD / (this.VW * this.VH));
  if (!this.dk) this.dk = clamp(save.set.dk || 1, 0.42, 1);
  pr *= (save.set.dyn ? this.dk : 1) * ((GPR[save.set.gp] || 0).s || 1);
  if (save.set.cz !== 'ekran') pr = Math.min(pr, Math.max(3, devicePixelRatio || 1));
  const mx = save.set.cz === '4k' ? 8.4e6 : q === 'ultra' ? 6e6 : 3.75e6;
  if (this.VW * this.VH * pr * pr > mx) pr = Math.sqrt(mx / (this.VW * this.VH));
  this.renderer.setPixelRatio(pr);
  this.renderer.setSize(this.VW, this.VH, false);
  this.cam.aspect = this.VW / this.VH;
  this.cam.updateProjectionMatrix();
  this.sun.shadow.mapSize.setScalar(q === 'ultra' ? 4096 : hi ? 2048 : 1024);
  this.ptScale = (this.VH * pr) / 2 / Math.tan((this.cam.fov * RAD) / 2);
};
GX.render = function () {
  FM.render();
};

// ---------- duman ve kıvılcım
GX.initFx = function () {
  const T = this.T,
    sc = this.scene;
  const puff = this.tex(256, 128, (g) => {
    const r = mulberry32(8);
    for (let k = 0; k < 2; k++) {
      const cx = 64 + k * 128;
      for (let i = 0; i < 90; i++) {
        const a = r() * TAU,
          d = Math.sqrt(r()) * 34,
          R = 12 + r() * 17,
          x = cx + Math.cos(a) * d,
          y = 64 + Math.sin(a) * d,
          q = g.createRadialGradient(x, y, 0, x, y, R),
          L = (205 + r() * 50) | 0;
        q.addColorStop(0, `rgba(${L},${L},${L},.17)`);
        q.addColorStop(1, `rgba(${L},${L},${L},0)`);
        g.fillStyle = q;
        g.fillRect(x - R, y - R, R * 2, R * 2);
      }
    }
  });
  const N = (this.SN = this.hi ? 760 : this.q === 'medium' ? 460 : 220),
    G = (this.sG = new T.BufferGeometry());
  this.sP = new Float32Array(N * 3);
  this.sA = new Float32Array(N * 4);
  this.sC = new Float32Array(N * 3);
  this.sV = new Float32Array(N * 6);
  this.sI = 0;
  this.sLive = 0;
  G.setAttribute('position', new T.BufferAttribute(this.sP, 3));
  G.setAttribute('a', new T.BufferAttribute(this.sA, 4));
  G.setAttribute('c', new T.BufferAttribute(this.sC, 3));
  this.sM = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      m: { value: puff },
      k: { value: 500 },
      amb: { value: new T.Color(1, 1, 1) },
      sunc: { value: new T.Color(1, 1, 1) },
      fc: { value: new T.Color() },
      ff: { value: new T.Vector2(60, 900) },
    },
    vertexShader:
      'attribute vec4 a; attribute vec3 c; uniform float k; varying vec4 v; varying vec3 vc; varying float z; void main(){ v=a; vc=c; vec4 p=modelViewMatrix*vec4(position,1.0); z=-p.z; v.y*=smoothstep(0.7,2.8,z); gl_PointSize=min(a.x*k/max(z,0.3),900.0); gl_Position=projectionMatrix*p; p.xyz*=max(0.3,1.0-a.x*0.75/max(z,0.5)); vec4 q=projectionMatrix*p; gl_Position.z=q.z/q.w*gl_Position.w; }',
    fragmentShader: `uniform sampler2D m; uniform vec3 amb,sunc,fc; uniform vec2 ff; varying vec4 v; varying vec3 vc; varying float z; void main(){ vec2 q=gl_PointCoord-0.5; float s=sin(v.z),c=cos(v.z); vec2 r=mat2(c,-s,s,c)*q; if(dot(r,r)>0.25) discard; vec4 t=texture2D(m,vec2((r.x+0.5)*0.5+v.w*0.5,r.y+0.5));
      vec3 col=vc*(amb+sunc*(0.55-q.y*0.9)*t.r); col=mix(col,fc,smoothstep(ff.x,ff.y,z)*0.9); gl_FragColor=vec4(col,t.a*v.y);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
  });
  this.smoke = new T.Points(G, this.sM);
  this.smoke.frustumCulled = false;
  this.smoke.renderOrder = 5;
  sc.add(this.smoke);
  // kıvılcım
  const Q = (this.QN = 160);
  this.qP = new Float32Array(Q * 6);
  this.qS = new Float32Array(Q * 7);
  this.qI = 0;
  this.qG = new T.BufferGeometry();
  this.qG.setAttribute('position', new T.BufferAttribute(this.qP, 3));
  this.sparks = new T.LineSegments(
    this.qG,
    new T.LineBasicMaterial({ color: '#ffc56a', transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
  );
  this.sparks.frustumCulled = false;
  sc.add(this.sparks);
};
GX.puff = function (x, y, z, vx, vz, s, a, life, col) {
  const i = (this.sI = (this.sI + 1) % this.SN),
    V = this.sV,
    j = i * 6;
  this.sP.set([x, y, z], i * 3);
  this.sA.set([s, 0, Math.random() * TAU, Math.random() < 0.5 ? 0 : 1], i * 4);
  this.sC.set(col, i * 3);
  V[j] = vx;
  V[j + 1] = rnd(0.3, 1.0);
  V[j + 2] = vz;
  V[j + 3] = 0;
  V[j + 4] = life;
  V[j + 5] = a;
  this.sLive = 3;
};
GX.clearFx = function () {
  this.sA.fill(0);
  this.sV.fill(0);
  this.sLive = 1;
  this.qS.fill(0);
};
GX.spark = function (x, y, z, vx, vz, n) {
  for (let k = 0; k < n; k++) {
    const i = (this.qI = (this.qI + 1) % this.QN);
    this.qS.set([x, y, z, vx * rnd(0.4, 1) + rnd(-4, 4), rnd(1, 6), vz * rnd(0.4, 1) + rnd(-4, 4), rnd(0.2, 0.55)], i * 7);
  }
};
GX.updFx = function (dt) {
  if (this.sLive > 0) {
    const V = this.sV,
      P = this.sP,
      A = this.sA;
    let live = 0;
    for (let i = 0; i < this.SN; i++) {
      const j = i * 6;
      if (V[j + 4] <= 0) continue;
      V[j + 3] += dt;
      const t = V[j + 3] / V[j + 4];
      if (t >= 1) {
        V[j + 4] = 0;
        A[i * 4 + 1] = 0;
        continue;
      }
      live++;
      const f = 1 - Math.min(1, dt * 1.7);
      V[j] *= f;
      V[j + 2] *= f;
      P[i * 3] += V[j] * dt;
      P[i * 3 + 1] += V[j + 1] * dt;
      P[i * 3 + 2] += V[j + 2] * dt;
      A[i * 4] += dt * (1.9 - t * 0.9) * (0.7 + V[j + 5]);
      A[i * 4 + 2] += dt * 0.35 * (i % 2 ? 1 : -1);
      A[i * 4 + 1] = V[j + 5] * Math.min(1, t * 9) * Math.pow(1 - t, 1.35);
    }
    this.sLive = live ? 3 : this.sLive - dt;
    const a = this.sG.attributes;
    a.position.needsUpdate = a.a.needsUpdate = a.c.needsUpdate = true;
  }
  this.sM.uniforms.k.value = this.ptScale;
  const S = this.qS,
    Q = this.qP;
  let any = false;
  for (let i = 0; i < this.QN; i++) {
    const j = i * 7,
      o = i * 6;
    if (S[j + 6] <= 0) {
      if (Q[o + 1] !== -99) {
        Q.fill(-99, o, o + 6);
        any = true;
      }
      continue;
    }
    any = true;
    S[j + 6] -= dt;
    S[j + 4] -= 14 * dt;
    S[j] += S[j + 3] * dt;
    S[j + 1] += S[j + 4] * dt;
    S[j + 2] += S[j + 5] * dt;
    Q.set([S[j], S[j + 1], S[j + 2], S[j] - S[j + 3] * 0.035, S[j + 1] - S[j + 4] * 0.035, S[j + 2] - S[j + 5] * 0.035], o);
  }
  if (any) this.qG.attributes.position.needsUpdate = true;
};
