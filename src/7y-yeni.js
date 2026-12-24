// =====================================================================
//  YENİ UÇAKLAR: Hürjet, KAAN, A380 ve helikopterler. Ortak tablolara eklenen satırlar.
// =====================================================================
Object.assign(FP.KU, {
  hurjet: [-6.59, -0.47, 11.5],
  kaan: [-9.14, -0.51, 12],
  a380: [-17.4, -3.26, 8.6],
  r44: [-6.55, -0.47, 7],
  gokbey: [-7.6, -0.05, 14],
  atak: [-7, -0.42, 8],
});
CBN.a380 = { hw: 3.3, h: 2.42, r: 0.5, up: 27.9 };
Object.assign(LV, {
  hurjet: {
    p: 0.7,
    k: 0.24,
    d: 0.32,
    a: '#c0141c',
    b: '#1c2126',
    g: `
    if(K==0){ float t=(7.4-P.x), y0=-0.30+0.0046*t*t; c=mix(c,A,st(y0-P.y)*st(P.x+5.6)); c=mix(c,B,st(P.y-y0)*st(y0+0.035-P.y)); c=mix(c,vec3(0.02,0.022,0.025),st(P.x-3.9)*st(P.y-0.02-0.035*(6.6-P.x))*st(0.34-abs(P.z))); c*=1.0-0.4*smoothstep(-4.6,-6.4,P.x); }
    if(K==1){ c=mix(c,A,st(abs(P.z)-3.9)); c=mix(c,A,st(abs(P.z)-1.1-0.9*(0.9-P.x))*st(1.45+0.9*(0.9-P.x)-abs(P.z))*step(P.x,1.2)*step(-1.4,P.x)*step(0.2,n.y)); }
    if(K==2){ float d=P.y-0.95-0.62*(P.x+4.6); c=mix(c,A,st(d)); c=mix(c,B,st(d+0.12)*st(-0.05-d)); }`,
  },
  kaan: {
    p: 0.9,
    k: 0.42,
    d: 0.4,
    a: '#434a51',
    b: '#8d969d',
    g: `
    float w=0.16*sin(P.x*0.9+0.6)+0.10*sin(P.x*2.1+P.z*1.3);
    if(K==0){ c=mix(c,A,smoothstep(-0.10,0.10,P.y-0.18-0.12*sin(P.x*0.45)-w*0.3)); c=mix(c,B,smoothstep(0.08,-0.08,P.y+0.52+w*0.15)*0.6); c=mix(c,B*0.9,st(P.x-8.75)); float z=abs(fract((P.x+P.z*0.0)*0.5)-0.5); c*=1.0-0.35*smoothstep(-6.8,-8.6,P.x); }
    if(K==1){ if(n.y>0.0){ c=mix(c,A,smoothstep(0.10,-0.10,abs(P.z)-3.7-0.7*sin(P.x*0.8)-w)); c=mix(c,B*0.95,st(abs(P.z)-6.5)); } else c=mix(c,B,0.5); }
    if(K==2){ c=mix(c,A,smoothstep(0.10,-0.10,P.y-1.6-0.25*(P.x+6.0)-w*0.5)); c=mix(c,B,st(P.y-2.95)*0.8); }`,
  },
  a380: {
    p: 3.6,
    k: 0.12,
    d: 0.24,
    a: '#0e4a86',
    b: '#c3161c',
    g: `
    if(K==0||K==2){ float q=P.y+1.0, xb=-20.5+q*1.15+0.05*q*q, d=xb-P.x; c=mix(c,A,st(d)); c=mix(c,B,st(d+1.9)*st(-0.6-d)); c=mix(c,vec3(0.50,0.53,0.56),(K==0?1.0:0.0)*st(-2.35-P.y+0.05*max(0.0,-12.0-P.x))*st(-d)); }
    if(K==2){ float e=P.y-9.6-0.72*(P.x+26.6); c=mix(c,vec3(0.90),st(e)*st(1.5-e)); c=mix(c,B,st(e-1.9)*st(2.5-e)); }
    if(K==3){ c=mix(c,A,st(-0.55-P.y-(abs(P.z)>20.0?1.5:3.0))); }`,
    w: [
      [25.4, 9, 0.56, 0.5, 0.125, 0.185, 0.1],
      [19.2, 14, 0.56, 0.5, 0.125, 0.185, 0.1],
      [10.0, 26, 0.56, 0.5, 0.125, 0.185, 0.1],
      [-6.2, 20, 0.56, 0.5, 0.125, 0.185, 0.1],
      [24.0, 10, 0.56, 2.95, 0.125, 0.185, 0.1],
      [17.0, 26, 0.56, 2.95, 0.125, 0.185, 0.1],
      [1.0, 26, 0.56, 2.95, 0.125, 0.185, 0.1],
    ],
    kc: [
      [0, 26.6, 0.45, 0.54, 1.0, 0.18],
      [0, 20.2, 0.45, 0.54, 1.0, 0.18],
      [0, 11.0, 0.45, 0.54, 1.0, 0.18],
      [0, -5.2, 0.45, 0.54, 1.0, 0.18],
      [0, -17.6, 0.5, 0.54, 1.0, 0.18],
      [0, 18.0, 2.85, 0.5, 0.92, 0.16],
      [0, 2.0, 2.85, 0.5, 0.92, 0.16],
      [0, -14.0, 2.85, 0.5, 0.92, 0.16],
      [-1, 15.5, -2.1, 1.4, 0.9, 0.12],
      [-1, -13.5, -1.9, 1.3, 0.85, 0.12],
    ],
    n: '#ffe9c8',
  },
  r44: {
    p: 0.7,
    k: 0.16,
    d: 0.2,
    a: '#f2f2ef',
    b: '#1b1e22',
    g: `
    if(K==0){ float t=(2.5-P.x), y0=-0.30+0.010*t*t+0.02*t; c=mix(c,A,st(P.y-y0)*st(y0+0.10-P.y)*st(P.x+1.75)); c=mix(c,B,st(P.y-y0-0.12)*st(y0+0.15-P.y)*st(P.x+1.75)); if(P.x<-1.7){ float d=-2.5-P.x; c=mix(c,A,st(d)*st(0.5-d)); c=mix(c,B,st(d-0.6)*st(0.72-d)); } }
    if(K==1) c=mix(c,A,st(abs(P.z)-0.5));
    if(K==2){ float d=P.y-0.38-0.4*(P.x+5.9); c=mix(c,A,st(d)*st(0.22-d)); }`,
  },
  gokbey: {
    p: 1.0,
    k: 0.18,
    d: 0.22,
    a: '#b5121b',
    b: '#1d2a3a',
    g: `
    if(K==0){ float t=max(0.0,4.6-P.x), y0=-0.62+0.0175*t*t; c=mix(c,A,st(y0-P.y)); c=mix(c,B,st(P.y-y0-0.05)*st(y0+0.12-P.y)); c=mix(c,vec3(0.03,0.033,0.036),st(P.x-3.55)*st(P.y-0.12-0.05*(5.0-P.x))*st(0.62-abs(P.z))); }
    if(K==1){ c=mix(c,A,st(abs(P.z)-1.25)); }
    if(K==2){ float d=P.y-1.35-0.45*(P.x+6.3); c=mix(c,A,st(d)); c=mix(c,vec3(0.92),st(d-0.16)*st(0.26-d)); }`,
  },
  atak: {
    p: 0.9,
    k: 0.45,
    d: 0.55,
    a: '#3d4231',
    b: '#7a7350',
    g: `
    vec2 q=(K==1?P.xz:vec2(P.x,P.y*1.2+P.z*0.6))*0.14+0.13; float m1=texture2D(kD,q*0.8).g*0.65+texture2D(kD,q*1.7+0.4).g*0.35, m2=texture2D(kD,q*0.7+0.37).g*0.65+texture2D(kD,q*1.5+0.1).g*0.35;
    c=mix(c,A,st((m1-0.50)*2.4)); c=mix(c,B,st((m2-0.62)*2.4)); if(K==0) c=mix(c,vec3(0.03,0.032,0.03),st(P.x-3.2)*st(P.y-0.02)*st(0.32-abs(P.z)));`,
  },
});
Object.assign(KIR, {
  hurjet: { 0: 'is=max(is,smoothstep(-3.4,-5.4,P.x)*0.4);' },
  kaan: { 0: 'is=max(is,smoothstep(-5.6,-8.0,P.x)*0.42);' },
  a380: { 1: 'is=max(is,max(smoothstep(1.3,0.25,abs(abs(P.z)-14.9)),smoothstep(1.3,0.25,abs(abs(P.z)-25.7)))*smoothstep(0.5,1.0,hu)*step(oN.y,0.0)*0.7);', 0: 'is=max(is,smoothstep(-2.0,-4.5,P.x)*smoothstep(-15.0,-4.0,P.x)*smoothstep(-0.5,-0.95,oN.y)*0.45);' },
  r44: { 0: 'is=max(is,smoothstep(-0.9,-1.5,P.x)*smoothstep(-3.0,-1.5,P.x)*smoothstep(0.2,-0.9,oN.y)*0.45);' },
  gokbey: { 0: 'is=max(is,smoothstep(-1.4,-2.0,P.x)*smoothstep(-5.0,-2.2,P.x)*smoothstep(0.62,1.0,P.y)*0.5);' },
  atak: { 0: 'is=max(is,smoothstep(-1.0,-1.8,P.x)*smoothstep(-4.6,-2.0,P.x)*smoothstep(0.35,0.75,P.y)*0.6);' },
});
FLX.a380 = 18;
Object.assign(TXP, {
  hurjet: { body: [-2.3, 0.18, 1.6, 0.2], reg: [-4.6, 0.12, 0.95, 0.19], nose: [4.5, -0.12, 1.2, 0.18], tail: [-4.6, 1.25, 0.7, 0.2] },
  kaan: { body: [-1.2, 0.35, 2.4, 0.26], reg: [-6.2, 0.1, 1.2, 0.24], nose: [7.1, 0.02, 1.5, 0.22], tail: [-5.6, 1.7, 1, 0.3] },
  a380: { body: [15.4, 1.72, 13, 1.35], reg: [-24.6, 2.3, 3.8, 0.74], nose: [29.2, 0.2, 2.6, 0.55], tail: [-30.6, 9.2, 4.6, 1.8] },
  r44: { body: [-0.55, -0.15, 1, 0.16], reg: [-3.5, 0.2, 1.1, 0.13], nose: [1.75, -0.38, 0.7, 0.13], tail: [-5.95, 0.5, 0.3, 0.1] },
  gokbey: { body: [-0.9, 0.1, 1.9, 0.26], reg: [-4.4, 0.72, 1.5, 0.22], nose: [4.35, -0.45, 0.8, 0.16], tail: [-6.35, 1.62, 0.7, 0.2] },
  atak: { body: [-1.4, 0.1, 1.3, 0.2], reg: [-4.2, 0.35, 1.2, 0.19], nose: [3.3, -0.35, 0.9, 0.16], tail: [-6.2, 1.2, 0.5, 0.16] },
});
Object.assign(HR.hiz, { hurjet: [1010, 2220], kaan: [1100, 4600], a380: [907, 14800], r44: [200, 560], gokbey: [285, 740], atak: [265, 560] });
Object.assign(KOP, { hurjet: [1.1, -3.6], kaan: [2.2, -5], a380: [3.9, -21], r44: [0.7, -1.8], gokbey: [1.2, -3], atak: [0.6, -2.4] });
Object.assign(MNT, {
  hurjet: { top: [0.6, -2.6, 0.72, 1.35] },
  kaan: { top: [0.4, -2.8, 1.05, 1.7] },
  a380: { x: [8.7, 0.1], y: [14.9, 25.7], z: [-3.05, -1.52], f: 3.6, r0: 1.72, L0: 6.4, wz: [-1.2, -0.05], le: [2.4, -5.6] },
  r44: { top: [0.6, -1.6, 0.9, 1.3] },
  gokbey: { top: [1, -2.4, 1.1, 1.7] },
  atak: { top: [0.6, -2.4, 0.9, 1.5] },
});
Object.assign(TELD.IGY, {
  hurjet: [['kanat', 'Hürjet yakışmış kaptan. Yerli ve jet!'], ['efe', 'Kalkarken masadaki bardak titredi, gerçekten.']],
  kaan: [['kc', 'BU GERÇEK Mİ YOKSA UZAY GEMİSİ Mİ'], ['kanat', 'KAAN. Başka söze gerek yok.']],
  a380: [['dede', 'BUNA MAHALLE SIĞAR'], ['oc', '525 yolcu = 525 yemek. bayılacağım']],
  r44: [['nazli', 'Çatıya inersen kızarım.'], ['bc', 'baba beni okula bununla bırak']],
  gokbey: [['kanat', 'Gökbey! Motoru da bizden, palası da.'], ['kemal', 'Pala bakımı bende, merak etme.']],
  atak: [['kc', 'HELİKOPTERİN GÖZLÜĞÜ VAR'], ['motor', 'Pala sesi mahalleden duyuldu.']],
});
KP.ucak.hurjet = KP.ucak.kaan = KP.ucak.atak = (Y, K) => KP.ucak.f16(Y, K);
KP.ucak.a380 = (Y, K) => KP.jet(Y, K, { c: '#4b5a68', ck: '#46545f', yb: '#5a6b78', mcp: 0.66, rf: 0.5, kol: [-42, -14, 14, 42], ak: 1, ad: 'A380', kart: ['FLAPS .......... 2', 'STAB TRIM ..... SET', 'BODY GEAR STEER', 'V1 · VR · V2 .... SET', 'CABIN ....... READY'] });
