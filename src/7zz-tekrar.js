// =====================================================================
//  EK KAMERALAR, TEKRAR İZLEME, İNİŞ KARNESİ
// =====================================================================
const KAM = {
  // görünüş sırası: olmayan görünüş (yolcu koltuğu, motor) atlanır
  liste() {
    const S = FM.ob.S;
    return [0, 1, 2, S.cb ? 4 : -1, FM.ob.exh && FM.ob.exh.length ? 6 : -1, 7, 3, 8, 5].filter((x) => x >= 0);
  },
};
KAM.ek = function (v, dt, C, L, up) {
  const a = FM.a,
    O = FM.ob,
    S = O.S,
    T = GX.T,
    t = this.t || (this.t = new T.Vector3()),
    q = this.q || (this.q = new T.Vector3()),
    lk = FM.lk;
  if (v === 8) {
    // serbest: uçak nereye dönerse dönsün kamera yerini değiştirmez, sen döndürürsün
    const d = Math.max(S.len * 1.5, S.span) * FM.zd,
      h = lk.x + 0.7,
      e = clamp(0.2 - lk.y, -1.3, 1.45);
    C.position.set(a.p.x - Math.cos(h) * Math.cos(e) * d, a.p.y + Math.sin(e) * d, a.p.z - Math.sin(h) * Math.cos(e) * d);
    C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 1);
    L.copy(a.p);
    up.set(0, 1, 0);
    return 52;
  }
  if (v === 6) {
    // motor: en sağdaki motorun yanından, biraz önden
    let m = O.exh[0] || [0, 0, 0];
    for (const x of O.exh) if (x[1] < m[1]) m = x;
    const r = clamp(S.len * 0.09, 1.1, 4.2),
      yn = Math.abs(m[1]) > 1 ? 1 : 0;
    t.set(m[0] + r * (yn ? 3.4 : 1.2), m[2] + r * (yn ? 0.9 : 1.6), -m[1] + r * (yn ? 1.9 : 3.1));
    q.set(m[0] - r * 0.5, m[2], -m[1]);
  } else {
    // iniş takımı: gövdenin altından ana dikmelere
    const g = S.gear[1] || S.gear[0],
      r = Math.max(2, S.gh * 1.5);
    t.set(g[1][0] + r * 1.9, -S.gh + Math.max(0.45, S.gh * 0.13), Math.max(0.6, Math.abs(g[1][1]) * 0.25));
    q.set(g[1][0] - r * 0.4, -S.gh * 0.72, S.gear[1] ? Math.abs(g[1][1]) : 0);
  }
  {
    const x = q.x - t.x,
      z = q.z - t.z,
      c = Math.cos(lk.x),
      s = Math.sin(lk.x),
      h = Math.hypot(x, z);
    q.set(t.x + x * c - z * s, q.y + h * Math.tan(clamp(lk.y, -1.1, 1.1)), t.z + x * s + z * c);
  }
  C.position.copy(t).applyQuaternion(a.q).add(a.p);
  L.copy(q).applyQuaternion(a.q).add(a.p);
  up.copy(a.U);
  C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 0.25);
  return 60 * FM.zm;
};

// ---------- tekrar: son iki dakika saniyede 12 kez yazılır, izlerken aradaki kareler hesaplanır
const TKR = { on: false, H: 12, S: 120, N: 0, L: [], K: ['da', 'de', 'dr', 'gear', 'flap', 'thr', 'eng', 'ab', 'V', 'spd', 'agl', 'g', 'bank', 'pitch', 'hdg', 'rr', 'sx', 'sy', 'st', 'rev', 'brake', 'stall', 'al', 'ax'] };
HK.on('start', () => {
  TKR.L = [];
  TKR.z = 0;
  FM.frM = 0;
  FM.fu0 = FM.a ? FM.a.fu : 0;
});
HK.on('step', (dt) => {
  const T = TKR,
    a = FM.a;
  if (a.gnd && FM.tdA && a.spd > 3 && a.wow > 0.4) FM.frM = Math.max(FM.frM || 0, -(a.ax || 0));
  if ((T.z -= dt * (FM.ap ? FM.tw || 1 : 1)) > 0 || a.crash) return;
  T.z = 1 / T.H;
  T.L.push([a.p.x, a.p.y, a.p.z, a.q.x, a.q.y, a.q.z, a.q.w, a.v.x, a.v.y, a.v.z, a.gnd ? 1 : 0, a.on ? 1 : 0, ...T.K.map((k) => +a[k] || 0)]);
  if (T.L.length > T.H * T.S) T.L.shift();
});
TKR.var = () => TKR.L.length > 24;
TKR.ac = function (geri) {
  if (!this.var()) {
    AU.deny();
    UI.toast('Kayıt için biraz uçman gerekiyor.');
    return;
  }
  const a = FM.a;
  AU.click();
  this.geri = geri;
  this.eski = { st: FM.st, view: FM.view, on: FM.on, crash: a.crash, L: this.L[this.L.length - 1].slice(), s: { gnd: a.gnd, on: a.on } };
  this.son = { p: a.p.clone(), q: a.q.clone(), v: a.v.clone(), k: this.K.map((k) => a[k]) };
  if (a.crash) {
    // kazadan sonra uçak parçalanmış olabilir: sağlam hâli yeniden kurulur
    SN.clean();
    FM.drop();
    FM.ob = FM.build(a.id, false);
    GX.scene.add(FM.ob.g);
  }
  if (FM.ob.g) FM.ob.g.visible = true;
  FM.slow = 1;
  a.crash = null;
  this.on = true;
  this.oy = 1;
  this.hz = 1;
  this.t = Math.max(0, this.L.length / this.H - 25);
  FM.st = 'uc';
  FM.view = 5;
  SN.shot.k = '';
  SN.v0 = null;
  GM.paused = false;
  UI.show('s-tekrar');
  this.yaz();
};
TKR.kapat = function () {
  const a = FM.a,
    e = this.eski;
  this.on = false;
  a.p.copy(this.son.p);
  a.q.copy(this.son.q);
  a.v.copy(this.son.v);
  this.K.forEach((k, i) => (a[k] = this.son.k[i]));
  a.gnd = e.s.gnd;
  a.on = e.s.on;
  a.crash = e.crash;
  FP.axes(a);
  FM.st = e.st;
  FM.view = e.view;
  SN.v0 = null;
  SN.shot.k = '';
  FS.off();
  FM.apply(0);
  if (this.geri === 's-fpause') {
    FM.on = true;
    GM.paused = true;
    GM.drawn = false;
    UI.show('s-fpause');
  } else UI.show('s-fend');
};
TKR.yaz = function () {
  $('#tk-o').textContent = this.oy ? 'Durdur' : 'Oynat';
  $('#tk-h').textContent = '×' + String(this.hz).replace('.', ',');
  $('#tk-k').textContent = FM.vname();
};
TKR.adim = function (dt) {
  const a = FM.a,
    L = this.L,
    n = L.length - 1;
  if (this.oy) this.t += dt * this.hz;
  if (this.t * this.H >= n) {
    this.t = n / this.H;
    if (this.oy) {
      this.oy = 0;
      this.yaz();
    }
  }
  const f = clamp(this.t * this.H, 0, n),
    i = Math.min(n - 1, Math.floor(f)),
    k = f - i,
    A = L[i],
    B = L[i + 1],
    m = (j) => A[j] + (B[j] - A[j]) * k,
    q2 = this.q2 || (this.q2 = new GX.T.Quaternion()),
    dq = this.oy ? dt * this.hz : 0;
  a.p.set(m(0), m(1), m(2));
  a.q.set(A[3], A[4], A[5], A[6]).slerp(q2.set(B[3], B[4], B[5], B[6]), k);
  a.v.set(m(7), m(8), m(9));
  a.gnd = !!A[10];
  a.on = !!A[11];
  this.K.forEach((x, j) => (a[x] = x === 'hdg' ? A[12 + j] + wrap(B[12 + j] - A[12 + j]) * k : m(12 + j)));
  FP.axes(a);
  a.gearT = a.gear;
  a.w.set(0, 0, 0);
  a.ias = a.V;
  FM.I = { x: a.sx, y: a.sy, rud: 0 };
  FM.apply(dq);
  if (this.oy) FM.fxStep(dq);
  FW.frame(a.p, FM.wind);
  GX.updFx(dq);
  FM.camera(dt);
  const inn = FM.view === 0 || FM.view === 4;
  FS.run(a, inn, this.oy && this.hz === 1);
  if (inn) FM.draw();
  HK.run('frame', dt);
  const s = $('#tk-s');
  if (!this.sr) s.value = (f / n) * 1000;
  $('#tk-t').textContent = 'Tekrar  ' + mmss(this.t) + ' / ' + mmss(n / this.H);
};
{
  const u = FM.update;
  FM.update = function (dt) {
    if (TKR.on) {
      GX.time += dt;
      return TKR.adim(dt);
    }
    return u.call(this, dt);
  };
}
TKR.bag = function () {
  const on = (q, f) => $(q).addEventListener('click', f);
  on('#tk-x', () => {
    AU.click();
    TKR.kapat();
  });
  on('#tk-o', () => {
    AU.click();
    if (!TKR.oy && TKR.t * TKR.H >= TKR.L.length - 2) TKR.t = 0;
    TKR.oy = TKR.oy ? 0 : 1;
    TKR.yaz();
  });
  on('#tk-h', () => {
    AU.click();
    const H = [1, 2, 4, 0.25, 0.5];
    TKR.hz = H[(H.indexOf(TKR.hz) + 1) % H.length];
    TKR.yaz();
  });
  on('#tk-k', () => {
    AU.click();
    const L = KAM.liste();
    FM.view = L[(L.indexOf(FM.view) + 1) % L.length];
    FM.lk.x = FM.lk.y = 0;
    SN.shot.k = '';
    TKR.yaz();
  });
  const s = $('#tk-s');
  s.addEventListener('pointerdown', () => (TKR.sr = 1));
  addEventListener('pointerup', () => (TKR.sr = 0));
  s.addEventListener('input', () => {
    TKR.t = ((s.value / 1000) * (TKR.L.length - 1)) / TKR.H;
  });
  on('#fe-tk', () => TKR.ac('s-fend'));
  on('#fz-tk', () => TKR.ac('s-fpause'));
};
TKR.bag();

// ---------- iniş karnesi: 100 puan, her kalemin karşılığı ve nasıl düzeleceği
const KARNE = {};
KARNE.oneri = function (L, r) {
  const n = L.not,
    P = planeById(r.ucak),
    V = UN.S(P.vs0 * 1.2),
    Q = [
      [n.vs, 'Sert dokundun (' + Math.round(L.vs * 197) + ' ft/dk). Yere ' + UN.H(10) + ' kala gazı kes, burnu hafifçe kaldırıp bekle.'],
      [n.cl, 'Orta hattan ' + L.cl.toFixed(0) + ' m kaçtın. Son kilometrede küçük yatışlarla ortala, dümenle hizala.'],
      [n.zn, L.rx > 420 ? 'Geç dokundun, pistin çoğu arkada kaldı. Eşiği daha alçak ve yavaş geç.' : 'Erken dokundun. Alçalmayı biraz geç başlat, geniş işaretleri hedefle.'],
      [n.bk, 'Yatık indin. Dokunmadan önce kanatları düzle.'],
      [n.hz, L.vr > 1 ? 'Çok hızlı geldin. İniş hızını ' + V + ' dolayında tut, flapları tam aç.' : 'Çok yavaş geldin, stall payın azaldı. ' + V + ' altına inme.'],
      [n.fr, 'Sert fren yaptın. Önce ters itki ve hava freni, sonra yumuşak fren.'],
    ];
  return Q.filter((x) => x[0] < 0.8)
    .sort((a, b) => a[0] - b[0])
    .slice(0, 2)
    .map((x) => x[1]);
};
KARNE.ciz = function (r) {
  const D = $('#krn'),
    L = r.L,
    ok = !!(L && L.not && !(r.m === 'gorev'));
  D.innerHTML = '';
  D.hidden = !ok;
  $('#s-fend').classList.toggle('krn', ok);
  $('#fe-tk').hidden = !TKR.var();
  if (!ok) return;
  const n = L.not,
    y = el('div', 'kr-p');
  y.innerHTML =
    '<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="d" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="' + L.s + ' 100"/></svg>';
  y.append(el('b', '', L.s), el('span', '', '/ 100'));
  const K = el('div', 'kr-k'),
    s = (a, b, q) => {
      const x = el('div');
      x.append(el('span', '', a), el('b', '', b));
      if (q != null) {
        const i = el('i');
        i.style.setProperty('--q', q);
        i.className = q > 0.8 ? 'iy' : q > 0.45 ? 'or' : 'ko';
        x.append(i);
      }
      K.append(x);
    };
  const v = (x) => x.toFixed(1).replace('.', ',');
  s('Dikey hız', '−' + Math.round(L.vs * 197) + ' FPM', n.vs);
  s('İniş hızı', UN.S(L.spd), n.hz);
  s('Orta hattan sapma', v(L.cl) + ' m', n.cl);
  s('İniş açısı', v(L.aci) + '°', n.vs);
  s('Dokunma noktası', fmt(Math.max(0, L.rx)) + ' m', n.zn);
  s('Frenleme', v((FM.frM || 0) / 9.81) + ' G', n.fr);
  s('Yolcu konforu', '%' + Math.round(r.comp), r.comp / 100);
  s('Uçuş süresi', mmss(r.sure));
  s('Yakıt', kgT(r.yakit));
  s('Deneyim', '+' + r.xp + ' XP');
  D.append(y, K);
  const O = this.oneri(L, r);
  if (O.length) {
    const u = el('ul', 'kr-o');
    for (const t of O) u.append(el('li', '', t));
    D.append(u);
  } else D.append(el('p', 'kr-o', 'Düzeltilecek bir şey yok, örnek bir iniş.'));
};
