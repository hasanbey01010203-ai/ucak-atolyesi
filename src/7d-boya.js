// =====================================================================
//  GERÇEK UÇAK GÖRÜNÜMÜ: boya düzeni, pencere sırası, kapı çizgileri, sac ekleri; hepsi gölgelendiricide, her uzaklıkta keskin
//  P: uçak koordinatı (x ileri, y yukarı, z sağ). part: 0 gövde, 1 kanat, 2 dikey kuyruk, 3 motor kaportası
// =====================================================================
const CBN = {
  b350: { hw: 0.68, h: 1.44, r: 0.33 },
  g650: { hw: 1.22, h: 1.92, r: 0.44 },
  b738: { hw: 1.78, h: 2.2, r: 0.46 },
  b744: { hw: 3.02, h: 2.45, r: 0.5, up: 1 },
};
const LV = {
  c172: {
    p: 0.62,
    k: 0.22,
    d: 0.28,
    a: '#8f1d1a',
    b: '#a8adb3',
    g: `
    if(K==0){ float t=(2.2-P.x), y0=-0.30+0.0088*t*t; c=mix(c,A,st(P.y-y0)*st(y0+0.125*(1.0-t*0.07)-P.y)); float y1=y0+0.155-0.006*t; c=mix(c,B,st(P.y-y1)*st(y1+0.045-P.y)); }
    if(K==2){ float d=P.y-0.62-0.62*(P.x+5.2); c=mix(c,A,st(d)); c=mix(c,B,st(d+0.17)*st(-0.09-d)); }
    if(K==1) c=mix(c,A,st(abs(P.z)-5.18)*st(P.y-0.6));`,
  },
  hurkus: {
    p: 0.7,
    k: 0.24,
    d: 0.35,
    a: '#b5121b',
    b: '#23272c',
    g: `
    if(K==0){ float t=(4.0-P.x), y0=-0.40+0.0092*t*t; c=mix(c,A,st(y0-P.y)); c=mix(c,B,st(P.y-y0)*st(y0+0.035-P.y)); c=mix(c,vec3(0.018,0.02,0.022),st(P.x-1.75)*st(P.y-0.17-0.02*(3.7-P.x))*st(0.25-abs(P.z))); }
    if(K==1){ c=mix(c,A,st(abs(P.z)-3.75)); c=mix(c,vec3(0.02),st(abs(P.z)-0.5)*st(0.95-abs(P.z))*step(0.3,n.y)*st(P.x+0.6)*step(-3.0,P.x)); }
    if(K==2) c=mix(c,A,st(0.52-P.y+0.10*(P.x+4.0)));`,
  },
  b350: {
    p: 1.05,
    k: 0.2,
    d: 0.26,
    a: '#123b5e',
    b: '#b08d43',
    g: `
    if(K==0){ float t=max(0.0,4.9-P.x), y0=-0.36+0.0066*t*t; c=mix(c,A,st(P.y-y0)*st(y0+0.17-0.006*t-P.y)); float y1=y0+0.20-0.004*t; c=mix(c,B,st(P.y-y1)*st(y1+0.036-P.y)); c=mix(c,A,st(y0-0.27-0.02*t-P.y)); }
    if(K==3){ float y0=-0.30+0.03*(3.0-P.x); c=mix(c,A,st(P.y-y0)*st(y0+0.12-P.y)); }
    if(K==2){ float d=P.y-1.05-0.55*(P.x+6.2); c=mix(c,A,st(d)); c=mix(c,B,st(d+0.14)*st(-0.06-d)); }`,
    w: [[1.78, 6, 0.72, 0.28, 0.165, 0.205, 0.16]],
    n: '#ffe2b0',
  },
  g650: {
    p: 1.9,
    k: 0.16,
    d: 0.2,
    a: '#101c33',
    b: '#a98a4b',
    g: `
    if(K==0){ float t=max(0.0,13.6-P.x), y0=-0.62+0.0026*t*t; c=mix(c,A,st(P.y-y0)*st(y0+0.24-0.006*t-P.y)); float y1=y0+0.30-0.0052*t; c=mix(c,B,st(P.y-y1)*st(y1+0.05-P.y)); float y2=y0-0.10-0.012*t; c=mix(c,B,st(P.y-y2)*st(y2+0.03-P.y)*st(10.0-t)); }
    if(K==3) { c=mix(c,A,st(-0.02-(P.y-0.66)-0.05*(P.x+5.0))); }
    if(K==2){ float d=P.y-1.9-0.75*(P.x+9.6); c=mix(c,A,st(d)); c=mix(c,B,st(d+0.36)*st(-0.20-d)); }`,
    w: [[8.75, 8, 1.42, 0.42, 0.335, 0.25, 0.25]],
    kc: [[1, 10.35, -0.1, 0.49, 0.92, 0.12]],
    n: '#ffe6bd',
  },
  f16: {
    p: 0.92,
    k: 0.5,
    d: 0.62,
    a: '#5d666e',
    b: '#aeb5ba',
    g: `
    float w=0.16*sin(P.x*1.3+0.6)+0.10*sin(P.x*2.9+P.z*1.7);
    if(K==0){ float s=0.20+0.13*sin(P.x*0.75+0.6)+w*0.45; c=mix(c,A,smoothstep(-0.025,0.025,P.y-s)); c=mix(c,B,smoothstep(0.05,-0.05,P.y+0.40+w*0.2)*0.8); c=mix(c,vec3(0.26,0.28,0.30),st(P.x-5.98)*st(8.0-P.x)); c=mix(c,vec3(0.07,0.076,0.083),st(P.x-5.2)*st(5.96-P.x)*st(P.y-0.10)*st(0.20+0.05*(6.0-P.x)-abs(P.z))); c*=1.0-0.5*smoothstep(-4.2,-6.2,P.x); }
    if(K==1){ if(n.y>0.0) c=mix(c,A,smoothstep(0.03,-0.03,abs(P.z)-2.6-0.6*sin(P.x*1.1)-w)); else c=B; }
    if(K==2){ c=mix(c,A,smoothstep(0.03,-0.03,P.y-1.45-0.30*(P.x+4.0)-w*0.8)); }`,
  },
  b738: {
    p: 2.54,
    k: 0.13,
    d: 0.26,
    a: '#c3161c',
    b: '#1b2f5c',
    g: `
    if(K==0){ c=mix(c,vec3(0.50,0.53,0.56),st(-1.02-P.y+0.05*max(0.0,-6.0-P.x))); }
    if(K==0||K==2){ float q=P.y+2.0, xb=-17.6+q*1.35+0.10*q*q, d=xb-P.x; c=mix(c,A,st(d)); c=mix(c,B,st(d+1.15)*st(-0.45-d)); if(K==2){ float e=P.y-6.1-0.62*(P.x+16.6); c=mix(c,vec3(0.86),st(e)*st(0.30-e)*0.95); } }
    if(K==3){ c=mix(c,A,st(-7.0*(P.x-3.35)-(P.y+1.86)*2.4)); }`,
    w: [
      [12.44, 50, 0.508, 0.42, 0.118, 0.178, 0.1],
      [-14.6, 1, 1, 0.52, 0.075, 0.12, 0.07],
    ],
    kc: [
      [0, 13.3, 0.13, 0.46, 0.95, 0.14],
      [0, -14.6, 0.13, 0.4, 0.88, 0.14],
      [0, 2.1, 0.36, 0.28, 0.46, 0.09],
      [0, 0.95, 0.36, 0.28, 0.46, 0.09],
      [-1, 8.7, -1.15, 0.62, 0.44, 0.08],
      [-1, -8.3, -1.05, 0.6, 0.42, 0.08],
    ],
    n: '#ffe9c8',
  },
  b744: {
    p: 3.1,
    k: 0.12,
    d: 0.26,
    a: '#132a55',
    b: '#c9a227',
    g: `
    if(K==0||K==2){ float t=max(0.0,30.0-P.x), yb=-2.15+0.00020*t*t+0.0000022*t*t*t*t*0.36, d=yb-P.y; if(K==2) d=yb+0.0-P.y+1.5; d+=0.0; c=mix(c,A,st(d)); c=mix(c,B,st(-0.10-d)*st(d+0.34)); }
    if(K==2){ c=A; float e=P.y-7.4-0.72*(P.x+27.8); c=mix(c,B,st(e)*st(0.36-e)); c=mix(c,vec3(0.86),st(e-0.75)*st(1.95-e)); }
    if(K==3){ c=mix(c,A,st(-0.35-P.y-(abs(P.z)>16.0?1.55:2.62))); }`,
    w: [
      [28.95, 11, 0.508, 0.76, 0.125, 0.185, 0.1],
      [21.6, 5, 0.508, 0.76, 0.125, 0.185, 0.1],
      [17.7, 13, 0.508, 0.76, 0.125, 0.185, 0.1],
      [9.4, 24, 0.508, 0.76, 0.125, 0.185, 0.1],
      [-4.7, 24, 0.508, 0.76, 0.125, 0.185, 0.1],
      [24.6, 14, 0.508, 3.22, 0.125, 0.185, 0.1],
      [15.4, 11, 0.508, 3.22, 0.125, 0.185, 0.1],
      [18.65, 1, 1, 1.12, 0.085, 0.14, 0.08],
      [10.35, 1, 1, 1.12, 0.085, 0.14, 0.08],
      [-3.75, 1, 1, 1.12, 0.085, 0.14, 0.08],
      [-17.9, 1, 1, 1.2, 0.085, 0.14, 0.08],
      [16.4, 1, 1, 3.42, 0.085, 0.14, 0.08],
    ],
    kc: [
      [0, 22.6, 0.7, 0.56, 1.0, 0.18],
      [0, 18.65, 0.7, 0.53, 0.97, 0.18],
      [0, 10.35, 0.7, 0.53, 0.97, 0.18],
      [0, -3.75, 0.7, 0.53, 0.97, 0.18],
      [0, -17.9, 0.78, 0.53, 0.97, 0.18],
      [0, 16.4, 3.05, 0.5, 0.9, 0.16],
      [-1, 13.5, -1.75, 1.3, 0.85, 0.12],
      [-1, -12.5, -1.7, 1.3, 0.85, 0.12],
    ],
    n: '#ffe9c8',
  },
};
FM.nU = { value: 0 };
// hazır desenler: hepsi gölgelendiricide çizilir, uçağın boyuna göre ölçeklenir. A ve B seçilen renkler.
const PATS = ['Fabrika', 'Düz', 'Yarış şeridi', 'Kamuflaj', 'İki renk', 'Çapraz bant', 'Dama', 'Alev', 'Kaplan', 'Yan şerit', 'Yıldızlar'];
FM.patG = (id) => {
  const S = GX.D2.spec[id],
    F = GX.D2.spec[id].gl,
    L = S.len.toFixed(3),
    X = F[1].toFixed(3),
    H = ((S.hg - S.gh) * 0.5).toFixed(3),
    sp = (S.span / 2).toFixed(3),
    y = ({ c172: 0.1, hurkus: 0.05, b350: 0.05, g650: 0.05, f16: 0.05, b738: 0, b744: 0.2, a380: 0.3, r44: 0, gokbey: 0, atak: 0 }[id] || 0.05).toFixed(2);
  return `
  float hs(vec2 p){ return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5); }
  vec3 pat(int Q,vec3 c,vec3 P,vec3 n,vec3 A,vec3 B,int K){ float L=${L}, u=(${X}-P.x)/L, hy=P.y-(${y}), az=abs(P.z), sp=${sp};
    if(Q==2){ float w=L*0.011; if(K==0||K==1){ if(K==1&&az>L*0.06) return mix(c,A,st(az-sp*0.86)); float d=abs(az-w*1.6)-w; if(n.y>0.15) c=mix(c,A,st(-d)); } if(K==2) c=mix(c,A,st(sin((P.y+P.x*0.45)*TAU/(L*0.11))-0.2)); if(K==3) c=mix(c,A,st(w*0.8-az+floor(az/(w*0.01))*0.0)*0.0); return c; }
    if(Q==3){ vec2 q=(K==1?P.xz:vec2(P.x,P.y*1.2+P.z*0.6))*1.9/L+0.13; float a=texture2D(kD,q*0.55).g*0.65+texture2D(kD,q*1.2+0.4).g*0.35, b=texture2D(kD,q*0.5+0.37).g*0.65+texture2D(kD,q*1.1+0.1).g*0.35; c=mix(c,A,st((a-0.52)*L*0.2)); c=mix(c,B,st((b-0.60)*L*0.2)); return c; }
    if(Q==4){ float y0=-0.012*L+0.10*L*u*u-0.02*L*u; if(K==0){ c=mix(c,A,st(y0-hy)); c=mix(c,B,st(hy-y0)*st(y0+L*0.008-hy)); } if(K==1&&n.y<0.0) c=A; if(K==2) c=mix(c,A,st(L*0.02-hy+0.10*L)); if(K==3) c=mix(c,A,st(-n.y)); return c; }
    if(Q==5){ float d=u+hy/L*0.9; if(K==0||K==2){ c=mix(c,A,st((d-0.62)*L)*st((0.74-d)*L)); c=mix(c,B,st((d-0.76)*L)*st((0.80-d)*L)); c=mix(c,A,st((d-0.86)*L)); } if(K==1){ float e=az-(P.x*0.0); c=mix(c,A,st(e-sp*0.62)*st(sp*0.78-e)); c=mix(c,B,st(e-sp*0.80)*st(sp*0.84-e)); } if(K==3) c=mix(c,A,st((fract(u*9.0)-0.5)*L*0.1)); return c; }
    if(Q==6){ float k=L*0.024; vec2 q=K==1?P.xz:P.xy; float f=st(sin(q.x*3.1416/k)*sin(q.y*3.1416/k)*k*0.3); vec3 h=mix(A,B,f); if(K==2) return h; if(K==1) return mix(c,h,st(az-sp*0.74)); if(K==0) return mix(c,h,st(k*1.0-abs(hy+k*0.0))*st((u-0.06)*L)); return h; }
    if(Q==7){ float v=K==1?P.z:P.y+P.z*0.5, f=texture2D(kD,vec2(u*0.8,v*1.4/L)).g, w=0.5+0.5*sin(v*70.0/L+f*5.0); float t=(K==1?clamp((P.x+0.16*L*0.0)/L,-1.0,1.0)*0.0+u-0.30:u); float e=0.16+0.20*w*w+0.16*(f-0.5); if(K==2) return c; if(K==3) e+=0.25; c=mix(c,B,st((e+0.05-t)*L*0.6)); c=mix(c,A,st((e-0.015-t)*L*0.6)); return c; }
    if(Q==8){ vec2 q=K==1?P.xz:vec2(P.x,P.y+P.z*0.4); float f=texture2D(kD,q*1.1/L).g; float w=sin(q.x*120.0/L+f*7.0+sin(q.y*30.0/L)*1.2); c=mix(c,A,st((w-0.35-0.5*f)*L*0.02)); return c; }
    if(Q==9){ if(K==0){ float y0=0.004*L*sin(u*4.0)-0.01*L; c=mix(c,A,st(hy-y0)*st(y0+0.028*L-hy)); c=mix(c,B,st(hy-y0-0.034*L)*st(y0+0.043*L-hy)); } if(K==2) c=mix(c,A,st(hy-0.075*L)); if(K==1) c=mix(c,A,st(az-sp*0.88)); if(K==3) c=mix(c,A,st(0.012*L-abs(n.y)*0.02*L)); return c; }
    if(Q==10){ float k=L*0.05; vec2 q=(K==1?P.xz:P.xy)/k, g=floor(q), f=fract(q)-0.5; float r=hs(g+float(K)*7.0); f-=(vec2(hs(g+3.1),hs(g+5.7))-0.5)*0.35; float an=atan(f.y,f.x)+r*6.28, R=(0.13+0.13*r)*(0.72+0.28*cos(an*5.0)); c=mix(c,r>0.75?B:A,st((R-length(f))*k)*step(0.35,r)); return c; }
    return c; }`;
};
// panel çizgileri perçinlerle aynı yapıdan gelir: çerçeve, kuşak, lonjeron, sinir (spec.yp)
FM.yapiG = function (id, K) {
  const Y = GX.D2.spec[id].yp,
    f = (v) => Number(v).toFixed(4),
    zin = (L, x, v, i, j) => `${v}=${f(L[0][i])}; ` + L.slice(1).map((b, k) => (b[j] - L[k][j] ? `${v}=mix(${v},${f(b[i])},clamp((${x}-(${f(L[k][j])}))/(${f(b[j] - L[k][j])}),0.0,1.0)); ` : '')).join('');
  if (K === 0) {
    return `float zc; ${zin(Y.ax, 'P.x', 'zc', 1, 0)} { float R=length(vec2(P.y-zc,P.z)), a=atan(P.y-zc,abs(P.z));
      g_=ln_(P.x,${f(Y.fr * Y.jn)},0.0022); float dl=9.0; ${Y.lon.map((d) => `dl=min(dl,abs(a-(${f((d * Math.PI) / 180)})));`).join('')} dl*=R; g_=max(g_,(1.0-smoothstep(0.0018,0.0018+fwidth(P.y)+fwidth(P.z),dl))*clamp(0.004/(fwidth(P.y)+fwidth(P.z)+1e-5),0.0,1.0)*0.85);
      yk=vec2(P.x/${f(Y.fr)},a*R/${f(Math.max(0.12, Y.fr * 0.62))}); }`;
  }
  if (K === 3) {
    if (!Y.nc.length) return `g_=max(ln_(P.x,${f(Y.fr * 2)},0.0022),ln_(P.y+0.07,0.42,0.0018)); yk=vec2(P.x/${f(Y.fr)},P.y/0.3);`;
    const [x, y, z, L, , rs] = Y.nc[0];
    return `float nd=9.0,nx=0.0,ny=0.0,nz=0.0; ${Y.nc.map(([X, YY, Z]) => `if(abs(P.z+(${f(YY)}))<nd){ nd=abs(P.z+(${f(YY)})); nx=${f(X)}; ny=${f(Z)}; nz=P.z+(${f(YY)}); }`).join(' ')}
      { float u=(nx-P.x)/${f(L)}, w=0.0035/${f(L)}, fu=max(fwidth(u),1e-5); float d=min(min(abs(u-0.048),abs(u-0.155)),min(abs(u-${f(rs)}),abs(u-0.60))); g_=1.3*(1.0-smoothstep(w,w+fu*1.4,d))*clamp(w*2.2/fu,0.0,1.0); if(abs(oN.y)>0.6&&u>0.05) g_=max(g_,(1.0-smoothstep(0.003,0.003+fwidth(P.z)*1.4,abs(nz)))*clamp(0.006/(fwidth(P.z)+1e-5),0.0,1.0)); yk=vec2(u*9.0,P.y*2.0); is=smoothstep(0.55,1.0,u)*smoothstep(0.2,-0.9,oN.y); }`;
  }
  const G = (q, w, S, r, ex) =>
    `float v=${w},xl,ch; ${zin(q.st, 'v', 'xl', 1, 0)} ${zin(q.st, 'v', 'ch', 2, 0)} float u=(xl-P.x)/ch, fu=(fwidth(P.x)+fwidth(v))*0.8+1e-5, dl=9.0; ${S.map((e) => `dl=min(dl,abs(u-${f(e)}));`).join('')} dl*=ch; g_=(1.0-smoothstep(0.0018,0.0018+fu*1.3,dl))*clamp(0.0045/fu,0.0,1.0); if(u<${f(q.hc)}) g_=max(g_,0.7*ln_(v,${f(r)},0.0016)); yk=vec2(v/${f(r)},u*ch/${f(Math.max(0.16, r * 0.5))}); hu=u; ${ex || ''}`;
  if (K === 2) return `{ ${G(Y.kv, 'P.y', Y.hsp, Y.hrp * 2)} }`;
  const w0 = Y.kh.st[0],
    xs = w0[1] + 0.35;
  return `if(P.x>${f(xs)}){ ${G(Y.kw, 'abs(P.z)', Y.sp, Y.rp * (Y.rp < 0.4 ? 3 : 2))} } else { ${G(Y.kh, 'abs(P.z)', Y.hsp, Y.hrp * 3)} }`;
};
// egzoz isi, hidrolik ve yağmur akıntısı: uçağa göre yerleri
const KIR = {
  c172: { 0: 'is=max(is,smoothstep(1.15,0.7,P.x)*smoothstep(-2.6,0.6,P.x)*smoothstep(0.24,0.02,abs(P.z-0.12))*step(oN.y,-0.2)*0.8);' },
  hurkus: { 0: 'is=max(is,smoothstep(2.55,2.2,P.x)*smoothstep(-1.6,2.2,P.x)*smoothstep(0.17+(2.4-P.x)*0.03,0.02,abs(P.y+0.10+0.03*(2.4-P.x)))*step(0.2,abs(oN.z))*0.95);' },
  b350: { 3: 'is=max(is,smoothstep(2.45,1.7,P.x)*smoothstep(-1.4,1.8,P.x)*smoothstep(0.24,0.03,abs(P.y+0.03))*step(0.25,abs(oN.z))*0.9);', 1: 'is=max(is,smoothstep(0.42,0.12,abs(abs(P.z)-2.6))*smoothstep(0.55,0.95,hu)*0.5);' },
  g650: { 0: 'is=max(is,smoothstep(-8.6,-11.5,P.x)*smoothstep(0.7,0.05,abs(P.y-0.7))*0.35);' },
  f16: { 0: 'is=max(is,smoothstep(3.55,3.4,P.x)*smoothstep(1.2,3.4,P.x)*smoothstep(0.16,0.02,abs(P.y-0.33))*step(P.z,-0.2)*0.8); is=max(is,smoothstep(-3.6,-5.6,P.x)*0.45);' },
  b738: { 1: 'is=max(is,smoothstep(0.9,0.2,abs(abs(P.z)-4.83))*smoothstep(0.5,1.0,hu)*step(oN.y,0.0)*0.7);', 0: 'is=max(is,smoothstep(-0.2,-1.6,P.x)*smoothstep(-7.5,-1.5,P.x)*smoothstep(-0.5,-0.95,oN.y)*0.55);' },
  b744: { 1: 'is=max(is,max(smoothstep(1.2,0.25,abs(abs(P.z)-11.7)),smoothstep(1.2,0.25,abs(abs(P.z)-21.2)))*smoothstep(0.5,1.0,hu)*step(oN.y,0.0)*0.7);', 0: 'is=max(is,smoothstep(-2.0,-4.5,P.x)*smoothstep(-15.0,-4.0,P.x)*smoothstep(-0.5,-0.95,oN.y)*0.5);' },
};
const FLX = { b350: 3.7, g650: 5.6, b738: 7.3, b744: 22.5 };
// kanatla birlikte esneyen ya da ısıdan renk alan metal malzemeler
FM.metal = function (t, id) {
  const y0 = FLX[id],
    S = GX.D2.spec[id],
    kop = (n, v, fr) => {
      if (!GX.D2.mats[n]) return;
      const m = (t[n] = GX.mat(n).clone()),
        key = 'mt' + id + n;
      m.name = n;
      m.customProgramCacheKey = () => key;
      m.onBeforeCompile = (s) => {
        s.uniforms.uF = t.uF;
        s.uniforms.uZ = AY.nz;
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uF,uZ; varying vec3 oP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n oP=position; ' + v);
        if (fr) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 oP;').replace('#include <color_fragment>', '#include <color_fragment>\n' + fr);
      };
    },
    fx = y0 ? `{ float t=max(0.0,(abs(position.z)-${y0.toFixed(4)})/${(S.span / 2 - y0).toFixed(4)}); transformed.y+=uF*t*t; }` : '';
  if (y0) {
    const N = new Set((GX.D2.m['pl_' + id] || []).map((q) => q[0]));
    for (const q of S.surf) for (const p of GX.D2.m[q[0]] || []) N.add(p[0]);
    for (const n of N) if (!t[n] && n !== 'ti' && n !== 'cglass') kop(n, fx);
  }
  const isi = 'vec3 h_=0.5+0.5*cos(6.2832*(oP.x*1.6+0.25*sin(atan(oP.y,oP.z)*7.0)+vec3(0.0,0.30,0.62))); diffuseColor.rgb*=mix(vec3(1.0),0.65+0.75*h_,0.34);';
  if (JET(id)) {
    // lüle: ekseni çevresinde açılıp kapanır (çift motorluda her iki yanda)
    const j = S.jet[0],
      n = (v) => v.toFixed(3),
      cz = Math.abs(j[1]);
    kop(
      'nozz',
      `{ float k=clamp((${n(j[0] + 0.84)}-position.x)/0.86,0.0,1.0); vec2 c=vec2(${n(j[2])},position.z>0.0?${n(cz)}:${n(-cz)}); transformed.yz=c+(transformed.yz-c)*(1.0+uZ*0.36*k); }`,
      `float k_=smoothstep(${n(j[0] + 0.9)},${n(j[0] - 0.05)},oP.x); diffuseColor.rgb*=mix(vec3(0.75,0.78,0.86),vec3(1.35,1.12,0.92),k_)*(0.82+0.18*sin(atan(oP.y-(${n(j[2])}),abs(oP.z)-${n(cz)})*15.0));`,
    );
  }
  kop('ti', '', isi);
};
FM.skin = function (m, id, K) {
  const T = GX.T,
    V = lvOf(id),
    S = GX.D2.spec[id],
    f = (v) => Number(v).toFixed(4),
    dt =
      this.kirT ||
      (this.kirT = GX.tex(
        256,
        256,
        (g, w, h) => {
          const d = g.createImageData(w, h),
            n = (x, y, c) => {
              const i = Math.floor(x),
                j = Math.floor(y),
                f = x - i,
                k = y - j,
                q = (a, b) => nzT[((b % c) << 8) | (a % c)];
              const u = f * f * (3 - 2 * f),
                v = k * k * (3 - 2 * k);
              return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
            };
          for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++) {
              let s = 0,
                a = 0.5;
              for (let c = 8; c <= 128; c *= 2) {
                s += n((x / w) * c, (y / h) * c, c) * a;
                a *= 0.55;
              }
              const o = (y * w + x) * 4;
              d.data[o] = d.data[o + 1] = d.data[o + 2] = clamp((s - 0.25) * 1.9, 0, 1) * 255;
              d.data[o + 3] = 255;
            }
          g.putImageData(d, 0, 0);
        },
        true,
        true,
      ));
  // cam boşlukları (saydam camlı uçaklar) ve pencere sırası
  const poly = (P, u, v) =>
    `{ bool q=false; ${P.map((a, i) => {
      const b = P[(i + 1) % P.length];
      return `if((${f(a[1])}>${v})!=(${f(b[1])}>${v})&&${u}<(${f(b[0] - a[0])})*(${v}-(${f(a[1])}))/(${f(b[1] - a[1] || 1e-4)})+(${f(a[0])})) q=!q;`;
    }).join('')} if(q) discard; }`;
  const cut =
    K === 0 && S.cut
      ? S.cut
          .map(([ax, P]) => (ax === 'y' ? `if(abs(oN.z)>0.3) ${poly(P, 'oP.x', 'oP.y')}` : `if(oN.x>0.12&&oP.x>0.0) ${poly(P, P.every((q) => q[0] >= 0) ? 'abs(oP.z)' : '(-oP.z)', 'oP.y')}`))
          .join('\n')
      : '';
  const win =
    K === 0 && V.w
      ? V.w
          .map(
            ([x0, n, p, y, hw, hh, r]) =>
              `{ float i=clamp(floor((${f(x0)}-P.x)/${f(p)}+0.5),0.0,${f(n - 1)}); vec2 q=abs(vec2(P.x-(${f(x0)})+i*${f(p)},P.y-(${f(y)})))-vec2(${f(hw)},${f(hh)})+${f(r)}; float d=length(max(q,0.0))+min(max(q.x,q.y),0.0)-${f(r)}; if(d<wd){ wd=d; wi=i+${f(x0)}; wy=(P.y-(${f(y)}))/${f(hh)}; } }`,
          )
          .join('')
      : '';
  const kp = S.yp.kap,
    kut = (z, [, x, y, hw, hh, r]) => `{ vec2 q=abs(vec2(P.x,${z})-vec2(${f(x)},${f(y)}))-vec2(${f(hw)},${f(hh)})+${f(r)}; dd=min(dd,abs(length(max(q,0.0))+min(max(q.x,q.y),0.0)-${f(r)})); }`,
    gr = (k, z) =>
      kp
        .filter((q) => q[0] === k)
        .map((q) => kut(z, q))
        .join(''),
    kap = `if(abs(oN.z)>0.35){ ${gr('B', 'P.y')} if(P.z<0.0){ ${gr('L', 'P.y')} } else { ${gr('R', 'P.y')} } } if(oN.y>0.4){ ${gr('T', '(-P.z)')} } else if(oN.y<-0.4){ ${gr('U', '(-P.z)')} }`,
    kc =
      K === 0 && V.kc
        ? `if(abs(oN.z)>0.35){ float dk=9.0; ${V.kc.map(([sd, x, y, hw, hh, r]) => `${sd ? `if(P.z*${f(-sd)}>0.0)` : ''}{ vec2 q=abs(vec2(P.x,P.y)-vec2(${f(x)},${f(y)}))-vec2(${f(hw)},${f(hh)})+${f(r)}; dk=min(dk,abs(length(max(q,0.0))+min(max(q.x,q.y),0.0)-${f(r)})); }`).join('')} float fk=fwidth(P.x)+fwidth(P.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.17,0.18,0.20),(1.0-smoothstep(0.012,0.012+fk,dk))*clamp(0.03/(fk+1e-5),0.0,1.0)*0.72); }`
        : '',
    key = 'sk' + id + K + (V === LV[id] ? '' : ulkeOf(id)) + (GX.hi ? 'h' : GX.q === 'low' ? 'l' : '');
  m.defaultAttributeValues = { airOcclusion: [0] };
  m.customProgramCacheKey = () => key;
  const uA = (m.userData.uA = { value: new T.Color(V.a) }),
    uB = (m.userData.uB = { value: new T.Color(V.b) });
  m.userData.kQ = { value: 0 };
  m.userData.uF = { value: 0 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      uF: m.userData.uF,
      kQ: m.userData.kQ,
      kD: { value: dt },
      ...(GX.hi ? {skinTex:{value:FM.panelMap()}} : {}),
      kA: uA,
      kB: uB,
      kN: FM.nU,
      kW: { value: new T.Color(V.n || '#ffe9c8') },
    });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float airOcclusion; varying float cavity; varying vec3 oP,oN,oX; uniform float uF;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\n cavity=airOcclusion; oP=position; oN=normal; oX=normalize(normalMatrix*vec3(1.0,0.0,0.0)); ${FLX[id] ? `{ float t=max(0.0,(abs(position.z)-${f(FLX[id])})/${f(S.span / 2 - FLX[id])}); transformed.y+=uF*t*t; }` : ''}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      ${GX.hi ? 'uniform sampler2D skinTex; vec2 grainRG;' : ''}
      varying float cavity; varying vec3 oP,oN,oX; vec2 yk=vec2(0.0); uniform sampler2D kD; uniform vec3 kA,kB,kW; uniform float kN; uniform int kQ; float kR=0.0,kG=0.0,kE=0.0;
      float st(float d){ float f=max(fwidth(d),1e-5); return smoothstep(-f*0.7,f*0.7,d); }
      float ln_(float v,float p,float w){ float f=max(fwidth(v),1e-5); float d=abs(fract(v/p+0.5)-0.5)*p; return (1.0-smoothstep(w,w+f*1.4,d))*clamp(w*2.2/f,0.0,1.0); }
      vec3 lv(vec3 c,vec3 P,vec3 n,vec3 A,vec3 B){ const int K=${K}; ${V.g} return c; }\n#define TAU 6.2831853\n${FM.patG(id)}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      ${cut}
      vec3 P=oP; diffuseColor.rgb=kQ==0?lv(diffuseColor.rgb,P,normalize(oN),kA,kB):pat(kQ,diffuseColor.rgb,P,normalize(oN),kA,kB,${K});
      float q_=abs(oN.z)>abs(oN.y)?P.y:P.z, g_=0.0, is=0.0, hu=0.0; ${this.yapiG(id, K)} ${(KIR[id] || {})[K] || ''}
      ${K === 0 ? `float dd=9.0; ${kap}` : 'float dd=9.0;'} g_=max(g_,${f(Math.min(1.5, 0.3 / V.k))}*(1.0-smoothstep(0.004,0.007+fwidth(P.x)*1.2,dd))*clamp(0.02/(fwidth(P.x)+1e-5),0.0,1.0));
      float a_=texture2D(kD,vec2(P.x*0.035,q_*0.45)).g, b_=texture2D(kD,vec2(P.x,q_)*0.17).g, un=smoothstep(0.1,-0.9,oN.y); float di=${f(V.d * (MIL(id) ? 0.8 : 0.55))}*(smoothstep(0.5,1.0,a_)*0.35+smoothstep(0.55,0.95,b_)*0.18+un*0.4);
      diffuseColor.rgb*=1.0-${f(V.k)}*min(g_,2.5); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.62,0.59,0.54),di); kR=di*0.2+(b_-0.5)*0.05;
      { float n_=texture2D(kD,vec2(P.x*0.11,q_*1.7)).g; is*=0.45+0.75*n_; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.030,0.028,0.026),clamp(is,0.0,1.0)*0.72); kR+=is*0.35; ${K === 0 ? 'float y_=smoothstep(0.62,0.95,texture2D(kD,vec2(P.x*1.3,P.y*0.06)).g)*step(0.5,abs(oN.z)); diffuseColor.rgb*=1.0-y_*' + (MIL(id) ? '0.010' : '0.0') + ';' : ''} ${K === 1 || K === 2 ? (id === 'b350' ? 'if(hu<0.085&&hu>-0.05){ float b=st(0.075-hu); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.016),b); kR+=b*0.25; }' : 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*0.86+0.035,smoothstep(0.05,0.0,hu)*0.6);') : ''} }
      // Güneş gölgelerinden bağımsız birleşim kararması. Panel sıraları uzakta sönümlenir.
      float seamAO=smoothstep(.035,.93,cavity);
      diffuseColor.rgb*=1.-.32*seamAO;
      kR+=.14*seamAO;
      ${GX.hi ? `{
        vec2 joint=abs(fract(yk+.5)-.5), px=max(fwidth(yk),vec2(.0001));
        float dl=min(joint.x,joint.y);
        vec2 seam=vec2(abs(dl-.033),abs(fract((joint.x<joint.y?yk.y:yk.x)*8.)-.5)*.125);
        float fw=max(px.x,px.y);
        float rivet=(1.-smoothstep(.006,.011+fw,length(seam)))*(1.-smoothstep(.008,.046,fw));
        float plate=fract(dot(floor(yk),vec2(.381,.618)))-.5;
        diffuseColor.rgb*=1.+.046*plate*(1.-smoothstep(.15,.38,fw))-.55*rivet;
        kR+=.052*plate*(1.-smoothstep(.12,.36,fw))-.12*rivet;
      }` : ''}
      ${GX.hi ? `vec3 coating=texture2D(skinTex,vec2(P.x+.25*P.z,q_)*.52).rgb;
      grainRG=coating.rg*2.-1.; kR+=(coating.b-.5)*.32;` : ''}
      ${kc}
      ${win ? `if(abs(oN.z)>0.3){ float wd=9.0,wi=0.0,wy=0.0; ${win} float w0=1.0-st(wd), fr=(1.0-st(wd-0.035))-w0; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.42,0.44,0.46),fr*0.75); float h=fract(sin(wi*12.99+sign(P.z)*3.1)*43758.5), bl=step(0.70,h)*step(1.0-2.0*fract(h*7.3),wy); vec3 gl=mix(vec3(0.012,0.016,0.021),vec3(0.40,0.41,0.41),bl*0.8); diffuseColor.rgb=mix(diffuseColor.rgb,gl,w0); kG=w0; kE=w0*(0.35+0.65*fract(h*3.7))*(1.0-bl*0.75); }` : ''}`,
      )
      .replace(
        '#include <aomap_fragment>',
        '#include <aomap_fragment>\n reflectedLight.indirectDiffuse*=1.-.77*seamAO; reflectedLight.indirectSpecular*=1.-.64*seamAO;',
      )
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${GX.hi ? `vec3 axis=oX-normal*dot(normal,oX);
        axis/=max(length(axis),0.15);
        normal=normalize(normal+(axis*grainRG.x+cross(normal,axis)*grainRG.y)*.145*(1.-kG));` : ''}`)
      .replace('#include <opaque_fragment>', `${GX.hi ? `
        float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
        outgoingLight+=vec3(.64,.84,1.)*edge*(.024+.08*min(1.,length(outgoingLight)))*(1.-.8*seamAO);
        ` : ''}
        #include <opaque_fragment>`)
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n roughnessFactor=clamp(mix(roughnessFactor+kR,0.07,kG),0.04,1.0);',
      )
      .replace(
        '#include <clearcoat_normal_fragment_begin>',
        GX.hi
          ? `{ vec2 w_=6.2832*yk; float fd=1.0-smoothstep(0.10,0.32,max(fwidth(yk.x),fwidth(yk.y))); vec3 t_=cross(normal,oX); t_/=max(length(t_),0.02); vec2 a_=${f({ f16: 0.0028, c172: 0.006, hurkus: 0.0045, b350: 0.0035, g650: 0.0014, b738: 0.0018, b744: 0.002, a380: 0.0018, kaan: 0.002, hurjet: 0.003 }[id] || 0.004)}*fd*vec2(sin(w_.x)*(0.6+0.4*cos(w_.y)),sin(w_.y)*(0.6-0.4*cos(w_.x))); normal=normalize(normal+${K === 1 || K === 2 ? 't_*a_.x+oX*a_.y' : 'oX*a_.x+t_*a_.y'}); }\n#include <clearcoat_normal_fragment_begin>\n#ifdef USE_CLEARCOAT\n clearcoatNormal=normal;\n#endif`
          : '#include <clearcoat_normal_fragment_begin>',
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=kW*kE*kN;');
  };
  return m;
};
// boyanan malzemeler. Bitiş: 0 parlak, 1 mat, 2 metalik, 3 krom
const FINS = ['Parlak', 'Mat', 'Metalik', 'Krom', 'Altın'];
FM.finish_ = function (m, fin, mil) {
  const q = [
    [0, GX.q !== 'low' ? (mil ? 0.34 : 0.24) : mil ? 0.27 : 0.19, mil ? 0.7 : 1], // verniklenmiş, hafif parlak
    [0, 0.82, 0],
    [0.78, 0.25, 0.9],
    [1, 0.09, 0.4],
    [0.6, 0.2, 0.9], // altın: yalnız TL puanla
  ][fin];
  m.metalness = q[0];
  m.roughness = q[1];
  if ('clearcoat' in m) m.clearcoat = q[2];
};
FM.paints = function (id, P, fi) {
  const T = GX.T,
    hi = GX.hi,
    mil = MIL(id),
    mk = (K) => {
      const m = GX.q !== 'low' ? new T.MeshPhysicalMaterial({ clearcoat: 0.7, clearcoatRoughness: mil ? 0.13 : 0.06 }) : new T.MeshStandardMaterial();
      m.envMapIntensity = hi ? 1.35 : 1.5;
      return K < 0 ? m : FM.skin(m, id, K);
    };
  const t = { paint: mk(0), pw: mk(1), pt: mk(2), pn: mk(3), pod: mk(-1), stripe: new T.MeshStandardMaterial({ roughness: 0.35 }) };
  t.uF = { value: 0, dispose() {} };
  for (const k of ['paint', 'pw', 'pt', 'pn']) t[k].userData.uF = t.uF;
  this.metal(t, id);
  t.cglass = hi
    ? new T.MeshPhysicalMaterial({
        color: '#8398a2',
        metalness: 0,
        roughness: 0.03,
        transparent: true,
        opacity: 0.27,
        side: T.DoubleSide,
        depthWrite: false,
        envMapIntensity: 2.4,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
      })
    : new T.MeshStandardMaterial({
        color: '#8fa6b0',
        metalness: 0.4,
        roughness: 0.05,
        transparent: true,
        opacity: 0.3,
        side: T.DoubleSide,
        depthWrite: false,
        envMapIntensity: 2,
      });
  if (JET(id)) {
    // füme cam: F-16'nınki hafif altın renkli
    t.cglass.color.set(id === 'f16' ? '#75683f' : id === 'kaan' ? '#5a5a52' : '#6f838c');
    t.cglass.opacity = id === 'f16' ? 0.3 : id === 'kaan' ? 0.3 : 0.2;
  }
  // kanopi: kenara doğru ayna gibi parlar, ortası saydam
  t.cglass.customProgramCacheKey = () => 'cgl';
  t.cglass.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      '#include <opaque_fragment>\n { float nv=abs(dot(normalize(vViewPosition),normal)); float fr=pow(1.0-nv,2.6); gl_FragColor.a=clamp(gl_FragColor.a+0.72*fr+0.35*smoothstep(0.6,2.0,dot(outgoingLight,vec3(0.33))),0.0,0.95); }',
    );
  };
  this.tone(id, fi, t);
  return t;
};
// renkleri canlı değiştir (yeniden kurmadan)
FM.tone = function (id, fi, t) {
  const P = planeById(id),
    c = fi.col,
    V = lvOf(id),
    pc = V.c || P.c,
    base = c.paint || pc[0],
    mil = MIL(id);
  t.paint.color.set(base);
  t.pt.color.set(c.pt || base);
  t.pn.color.set(c.pn || base);
  t.pod.color.set(c.pn || base);
  t.pw.color.set(c.pw || (c.paint ? base : pc[2] || base));
  t.stripe.color.set(c.a || (id === 'c172' ? base : V.a));
  for (const k of ['paint', 'pt', 'pn', 'pw']) {
    const u = t[k].userData;
    u.uA.value.set(c.a || V.a);
    u.uB.value.set(c.b || V.b);
    u.kQ.value = fi.pat;
  }
  for (const k of ['paint', 'pt', 'pn', 'pw', 'pod']) FM.finish_(t[k], fi.fin || (c.paint ? 0 : V.f || 0), mil && !fi.fin);
  if (fi.fin === 4) for (const k of ['paint', 'pt', 'pn', 'pw', 'pod']) {
    t[k].color.set(k === 'pw' ? '#f7b32b' : '#ffc53d');
    if (t[k].userData.uA) {
      t[k].userData.uA.value.set('#ffe9a8');
      t[k].userData.uB.value.set('#9a6a14');
    }
  }
  if (c.cam) t.cglass.color.set(c.cam);
};
// yüzeye ışınla oturan yazı ve bayrak
FM.decal = function (g, hit, mt, cx, cy, w, h, flip, nx = 14, ny = 4) {
  for (const k of [1, 0.85, 0.7, 0.55, 0.42]) if (this.decal1(g, hit, mt, cx, cy, w * k, h * k, flip, nx, ny)) return true;
  return false;
};
FM.decal1 = function (g, hit, mt, cx, cy, w, h, flip, nx, ny) {
  let n = 0;
  const T = GX.T,
    rc = new T.Raycaster();
  for (const sd of [1, -1]) {
    const G = new T.PlaneGeometry(w, h, nx, ny),
      p = G.attributes.position,
      u = G.attributes.uv;
    let ok = true;
    for (let i = 0; i < p.count; i++) {
      const x = cx - sd * p.getX(i),
        y = cy + p.getY(i);
      rc.set(new T.Vector3(x, y, -sd * 9), new T.Vector3(0, 0, sd));
      const q = rc.intersectObjects(hit, false).find((o) => /^p[tan]/.test(o.object.name));
      if (!q || Math.abs(q.point.z) > 4) {
        ok = false;
        break;
      }
      // yüzey bir anda uzaklaşıyorsa (kanat ucu, depo) işaret oraya şerit gibi uzamasın
      const z = q.point.z - sd * 0.012,
        c = i % (nx + 1);
      if ((c && Math.abs(z - p.getZ(i - 1)) > (3.2 * w) / nx + 0.05) || (i > nx && Math.abs(z - p.getZ(i - nx - 1)) > (4 * h) / ny + 0.05)) {
        ok = false;
        break;
      }
      if (flip && sd < 0) u.setX(i, 1 - u.getX(i));
      p.setXYZ(i, x, y, z);
    }
    if (!ok) continue;
    G.computeVertexNormals();
    const m = new T.Mesh(G, mt);
    m.castShadow = false;
    m.receiveShadow = true;
    m.name = 'dec';
    g.add(m);
    n++;
  }
  return n;
};
FM.decM = (w, h, draw) =>
  new GX.T.MeshStandardMaterial({
    map: GX.tex(w, h, draw),
    transparent: true,
    roughness: 0.4,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -8,
  });
// yazı tipleri ve yazı yerleri: [x, y, genişlik, yükseklik] metre
const FONTS = [
  ['Dar italik', 'italic 900', '"Sofia Sans Extra Condensed","Arial Narrow",Arial'],
  ['Dar kalın', '900', '"Sofia Sans Extra Condensed","Arial Narrow",Arial'],
  ['Düz', '700', '"Sofia Sans",Arial'],
  ['Klasik', '700', 'Georgia,"Times New Roman",serif'],
  ['El yazısı', 'italic 700', '"Brush Script MT","Segoe Script","Snell Roundhand",cursive'],
  ['Daktilo', '700', '"Courier New",monospace'],
];
const TXP = {
  c172: { body: [-1.55, 0.03, 2.1, 0.26], reg: [-3.35, 0.2, 1.35, 0.27], nose: [1.35, -0.08, 0.9, 0.2], tail: [-5.15, 1.15, 0.6, 0.2] },
  hurkus: { body: [-1.9, 0.1, 1.9, 0.26], reg: [-3.75, 0.18, 1.2, 0.24], nose: [1.05, 0.12, 1.2, 0.22], tail: [-5.35, 0.95, 0.7, 0.2] },
  b350: { body: [0.0, -0.22, 3.4, 0.28], reg: [-4.15, 0.55, 1.25, 0.2], nose: [4.35, 0.12, 0.9, 0.17], tail: [-6.4, 1.7, 0.9, 0.28] },
  g650: { body: [3.4, -0.28, 6, 0.5], reg: [-6.6, 0.98, 1.75, 0.31], nose: [12.4, -0.15, 1.6, 0.34], tail: [-11.3, 3.2, 1.7, 0.6] },
  f16: { body: [-1.6, 0.5, 1.8, 0.2], reg: [-5.0, 1.3, 0.95, 0.2], nose: [5.3, 0.06, 1.2, 0.2], tail: [-4.9, 1.75, 0.8, 0.26] },
  b738: { body: [7.6, 1.17, 6.4, 0.8], reg: [-14.1, 1.35, 2.3, 0.44], nose: [12.3, -0.98, 1.9, 0.42], tail: [-17.0, 4.8, 2.3, 0.9] },
  b744: { body: [14.6, 2.02, 11.5, 1.44], reg: [-23.2, 2.55, 3.6, 0.7], nose: [24.4, -0.95, 3.2, 0.62], tail: [-30.4, 7.6, 4.2, 1.6] },
};
// tescil: oyuncu yazmadıysa adından türetilir (TC-XXX, askeri uçakta kuyruk numarası)
const regOf = (id) => {
  const t = fitOf(id).tx.reg;
  if (t) return t;
  let h = 0;
  for (const c of save.nick) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  if (SVT[id]) return SVT[id][ulkeOf(id)].find((x) => /\d/.test(x)) || '27';
  if (MIL(id)) return { f16: '93-0', hurjet: '24-0', kaan: '23-0', atak: '18-1' }[id] + (657 + (h % 30));
  const L = save.nick
    .toLocaleUpperCase('tr')
    .replace(/Ç/g, 'C')
    .replace(/Ğ/g, 'G')
    .replace(/[İI]/g, 'I')
    .replace(/Ö/g, 'O')
    .replace(/Ş/g, 'S')
    .replace(/Ü/g, 'U')
    .replace(/[^A-Z]/g, '');
  return 'TC-' + (L.length > 5 || !L ? 'H' + (L || 'CK').slice(0, 2) : (L + 'HCK').slice(0, 3));
};
FM.marks = function (g, id, P, O) {
  if (O.mk) {
    O.mk.traverse((m) => {
      if (m.isMesh) m.geometry.dispose();
    });
    g.remove(O.mk);
    for (const m of O.dec) {
      m.map.dispose();
      m.dispose();
    }
  }
  const root = g;
  g = O.mk = new GX.T.Group();
  const pr = [root.position.clone(), root.quaternion.clone()];
  root.position.set(0, 0, 0);
  root.quaternion.identity();
  root.updateMatrixWorld(true);
  const hit = [],
    L = (O.dec = []),
    add = (m, ...a) => {
      L.push(m);
      this.decal(g, hit, m, ...a);
    },
    tx = O.fi.tx,
    V = lvOf(id),
    F = TXP[id];
  root.children[0].traverse((m) => {
    if (m.isMesh) hit.push(m);
  });
  const put = (k, txt, col) => {
    if (!txt) return;
    const [x, y, w, h] = F[k],
      z = k === 'reg' ? 1 : tx.size,
      W = Math.min(2048, Math.round((128 * w) / h)),
      f = FONTS[k === 'reg' ? 2 : tx.font] || FONTS[0];
    add(
      this.decM(W, 128, (q) => {
        q.fillStyle = col;
        q.font = f[1] + ' 116px ' + f[2];
        q.textAlign = 'center';
        q.textBaseline = 'middle';
        const m = q.measureText(txt).width;
        if (m > W * 0.98) {
          q.translate(W / 2, 68);
          q.scale((W * 0.98) / m, 1);
          q.fillText(txt, 0, 0);
        } else q.fillText(txt, W / 2, 68);
      }),
      x,
      y,
      w * z,
      h * z,
    );
  };
  const flag = (x, w, h) => {
    x.fillStyle = '#e30a17';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(h * 0.5, h / 2, h * 0.25, 0, TAU);
    x.fill();
    x.fillStyle = '#e30a17';
    x.beginPath();
    x.arc(h * 0.5625, h / 2, h * 0.2, 0, TAU);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = Math.PI + (k * 2 * TAU) / 5;
      x[k ? 'lineTo' : 'moveTo'](h * 0.8208 + Math.cos(a) * h * 0.125, h / 2 + Math.sin(a) * h * 0.125);
    }
    x.fill();
  };
  const YZ = YAZ[id] || {};
  SV.uyari(g, id, O, hit, add);
  if (SVY[id]) SV.isaret(g, id, O, hit, add, put, flag);
  else {
  const dark = MIL(id) ? '#23272c' : HELI(id) ? '#20242a' : id === 'hurkus' ? '#20242a' : id === 'b738' ? '#1b2f5c' : V.a,
    reg = O.fi.stock && id === 'c172' ? 'TC-UCK' : regOf(id);
  put('reg', reg, tx.c || (id === 'b738' ? V.a : dark));
  put('body', tx.body || YZ.b, tx.c || dark);
  put('nose', tx.nose || YZ.n, tx.c || dark);
  put(
    'tail',
    tx.tail || YZ.t,
    tx.c ||
      (O.fi.pat
        ? new GX.T.Color(O.fi.col.pt || O.fi.col.paint || P.c[0]).getHSL({}).l > 0.4
          ? dark
          : '#ffffff'
        : id === 'c172' || id === 'g650' || id === 'b350' || id[0] === 'b'
          ? '#ffffff'
          : id === 'hurkus'
            ? V.a
            : id === 'atak' || id === 'kaan'
              ? '#aab0b4'
            : '#ffffff'),
  );
  const FL = {
    c172: [-5.35, 0.8, 0.36, 0.24],
    hurkus: [-5.52, 1.42, 0.69, 0.46],
    b350: [-6.1, 1.25, 0.6, 0.4],
    g650: [-7.9, 0.98, 0.6, 0.4],
    f16: [-5.12, 2.2, 0.75, 0.5],
    b738: [-12.2, 1.35, 0.8, 0.53],
    b744: [-19.9, 2.6, 1.4, 0.93],
    hurjet: [-4.75, 1.72, 0.6, 0.4],
    kaan: [-5.6, 2.3, 0.8, 0.53],
    a380: [-20.4, 2.5, 1.5, 1],
    r44: [-2.2, 0.17, 0.2, 0.13],
    gokbey: [-3.2, 0.62, 0.5, 0.33],
    atak: [-3.1, 0.4, 0.5, 0.33],
  }[id];
  if (FL && tx.flag) add(this.decM(384, 256, flag), ...FL, true, 4, 3);
  if (MIL(id))
    add(
      this.decM(256, 256, (x) => {
        for (const [r, c] of [
          [124, '#d8141c'],
          [82, '#f2f2f0'],
          [42, '#d8141c'],
        ]) {
          x.fillStyle = c;
          x.beginPath();
          x.arc(128, 128, r, 0, TAU);
          x.fill();
        }
      }),
      ...({ hurjet: [-2.95, -0.28, 0.4, 0.4], kaan: [4.4, 0.05, 0.5, 0.5], atak: [-0.4, 0.45, 0.4, 0.4] }[id] || [2.4, -0.62, 0.42, 0.42]),
      false,
      6,
      6,
    );
  }
  root.add(g);
  root.position.copy(pr[0]);
  root.quaternion.copy(pr[1]);
};

// ---------- aprondaki sıra: bütün uçaklar gerçek boylarında yan yana. Parçalar malzemeye göre birleştirilir.
FM.merge = function (g) {
  const T = GX.T,
    B = new Map(),
    v = new T.Vector3(),
    n = new T.Vector3();
  g.updateMatrixWorld(true);
  g.traverse((m) => {
    if (!m.isMesh || !m.visible) return;
    let a = B.get(m.material);
    if (!a) B.set(m.material, (a = { L: [], nv: 0, ni: 0, uv: false }));
    const G = m.geometry;
    a.L.push(m);
    a.nv += G.attributes.position.count;
    a.ni += G.index.count;
    if (m.material.map) a.uv = true;
  });
  const R = new T.Group();
  for (const [mt, a] of B) {
    const P = new Float32Array(a.nv * 3),
      N = new Float32Array(a.nv * 3),
      U = a.uv ? new Float32Array(a.nv * 2) : null,
      I = new Uint32Array(a.ni);
    let o = 0,
      k = 0;
    for (const m of a.L) {
      const G = m.geometry,
        p = G.attributes.position,
        q = G.attributes.normal,
        M = m.matrixWorld,
        J = G.index;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i)
          .applyMatrix4(M)
          .toArray(P, (o + i) * 3);
        n.fromBufferAttribute(q, i)
          .transformDirection(M)
          .toArray(N, (o + i) * 3);
        if (U) {
          U[(o + i) * 2] = G.attributes.uv.getX(i);
          U[(o + i) * 2 + 1] = G.attributes.uv.getY(i);
        }
      }
      for (let i = 0; i < J.count; i++) I[k++] = J.getX(i) + o;
      o += p.count;
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(P, 3));
    G.setAttribute('normal', new T.BufferAttribute(N, 3));
    if (U) G.setAttribute('uv', new T.BufferAttribute(U, 2));
    G.setIndex(new T.BufferAttribute(I, 1));
    const m = new T.Mesh(G, mt);
    m.name = mt.name;
    R.add(m);
  }
  return R;
};
FM.shadowOf = function (g, S) {
  // üstten bakılan gölge: gövde ve kanat yere izdüşürülür
  const T = GX.T,
    R = Math.max(S.len, S.span) * 0.62,
    px = 256,
    t = GX.tex(px, px, (x) => {
      x.filter = 'blur(2px)';
      x.fillStyle = '#000';
      x.beginPath();
      const c = [0, 1, 2].map(() => new T.Vector3()),
        q = (v) => [px / 2 + ((v.x / R) * px) / 2, px / 2 + ((v.z / R) * px) / 2];
      g.traverse((m) => {
        if (!m.isMesh || m.material.transparent) return;
        const p = m.geometry.attributes.position,
          J = m.geometry.index;
        for (let i = 0; i < J.count; i += 3) {
          c.forEach((w, k) => w.fromBufferAttribute(p, J.getX(i + k)));
          if ((c[1].x - c[0].x) * (c[2].z - c[0].z) - (c[1].z - c[0].z) * (c[2].x - c[0].x) > 0) continue;
          const [a, b] = q(c[0]),
            [d, e] = q(c[1]),
            [f, h] = q(c[2]);
          x.moveTo(a, b);
          x.lineTo(d, e);
          x.lineTo(f, h);
        }
      });
      x.fill();
    });
  const m = new T.Mesh(
    new T.PlaneGeometry(R * 2, R * 2).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      map: t,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -8,
      polygonOffsetUnits: -260,
    }),
  );
  m.renderOrder = 6;
  m.userData.sh = 1;
  return m;
};
const PARK = [
    ['b738', 238],
    ['f16', 267],
    ['g650', 292],
    ['hurkus', 317],
    ['b350', 335],
    ['c172', 354],
    ['b744', 396],
    ['a380', 484],
    ['kaan', 214],
    ['hurjet', 197],
    ['gokbey', 178],
    ['atak', 162],
    ['r44', 147],
  ],
  PARKZ = 236;
FM.park = function () {
  if (this.pk) return;
  const T = GX.T,
    A = APT[0],
    G = (this.pk = new T.Group());
  G.position.set(A.x, A.y, A.z);
  FW.g.add(G);
  this.pks = [];
  for (const [id, x] of PARK) this.slot(id, x);
  this.crew(G);
};
FM.slot = function (id, x) {
  const T = GX.T,
    G = this.pk;
  {
    const O = this.build(id, true),
      M = this.merge(O.g),
      S = O.S,
      q = new T.Group(),
      sh = this.shadowOf(M, S);
    q.add(M);
    sh.position.y = -S.gh + 0.06;
    q.add(sh);
    q.position.set(x, S.gh, PARKZ + S.gl[1]);
    q.rotation.y = Math.PI / 2;
    q.traverse((m) => {
      if (m.isMesh) m.receiveShadow = !m.userData.sh;
    });
    G.add(q);
    this.pks.push({ id, q, sh, x });
    const P = O.P,
      W = 512,
      lb = new T.Sprite(
        new T.SpriteMaterial({
          map: GX.tex(W, 150, (c) => {
            c.textAlign = 'center';
            c.lineJoin = 'round';
            c.strokeStyle = 'rgba(8,12,18,.85)';
            c.lineWidth = 9;
            c.fillStyle = '#fff';
            c.font = 'italic 900 62px "Sofia Sans Extra Condensed","Arial Narrow",Arial,sans-serif';
            c.strokeText(P.s || P.name, 256, 62, 500);
            c.fillText(P.s || P.name, 256, 62, 500);
            c.font = '700 40px "Sofia Sans",Arial,sans-serif';
            const t = tr1(S.len) + ' m';
            c.strokeText(t, 256, 118);
            c.fillText(t, 256, 118);
          }),
          depthTest: false,
          transparent: true,
          fog: false,
          toneMapped: false,
        }),
      );
    lb.center.set(0.5, 0);
    lb.position.set(x, S.gh + Math.max(3.5, S.hg - S.gh) + 1.5, PARKZ + 4);
    lb.renderOrder = 50;
    lb.visible = false;
    G.add(lb);
    const K = this.pks[this.pks.length - 1];
    K.lb = lb;
    K.key = JSON.stringify(fitOf(id));
    for (const k in O.tint) if (!q.children[0].children.some((m) => m.material === O.tint[k])) O.tint[k].dispose();
  }
};
// değişen uçağı sırada yenile
FM.repark = function () {
  if (!this.pks) return;
  for (const K of this.pks.slice())
    if (K.key !== JSON.stringify(fitOf(K.id))) {
      this.pk.remove(K.q, K.lb);
      K.q.traverse((m) => {
        if (m.isMesh) m.geometry.dispose();
      });
      this.pks.splice(this.pks.indexOf(K), 1);
      this.slot(K.id, K.x);
    }
};
FM.crew = function (G) {
  // yer ekibi ve koniler: ölçek hissi
  const put = (n, x, z, r) => {
    const m = GX.model(n);
    m.position.set(x, 0, z);
    m.rotation.y = r;
    m.traverse((k) => {
      k.castShadow = true;
    });
    G.add(m);
    return m;
  };
  this.men = [put('ap_adam', 0, 0, 0), put('ap_adam', 0, 0, 0)];
  for (const [id, x] of PARK) {
    const S = GX.D2.spec[id];
    if (S.len > 12) for (const s of [-1, 1]) put('ap_koni', x + s * (S.span / 2 - 0.6), PARKZ + S.gl[1] + 3, 0);
    put('ap_koni', x, PARKZ - 1.6, 0);
  }
  put('ap_adam', 259, 233, -1.9);
  put('ap_adam', 347, 231, 2.4);
  put('ap_adam', 384, 231, -1.2);
};
const tr1 = (v) => v.toFixed(1).replace('.', ',');
