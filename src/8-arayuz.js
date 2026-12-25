// =====================================================================
//  ARAYÜZ: ekranlar, hangar, motor tezgâhı, boya, yazı, ayarlar
// =====================================================================
const YLD = 'd="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z"/>',
  STAR = '<svg viewBox="0 0 24 24"><path class="z" ' + YLD + '<path class="p" ' + YLD + '</svg>';
const IKON = (n) => '<svg class="ic"><use href="#i-' + n + '"/></svg>';
const AZ = matchMedia('(prefers-reduced-motion:reduce)'); // hareketi azalt
// uçakların üstten çizimi (burun sağda). f gövde yarı eni, k: kanat [kök başı, kök eni, uç başı, uç eni], t kuyruk, m motorlar [yana, başı, boyu, yarı eni]
const SIL = {
  c172: { f: 0.066, n: 0.02, k: [0.27, 0.2, 0.28, 0.15], t: [0.86, 0.12, 0.88, 0.09, 0.32], g: 0.4 },
  hurkus: { f: 0.05, n: 0.01, k: [0.36, 0.21, 0.41, 0.11], t: [0.84, 0.12, 0.88, 0.07, 0.36], g: 0.55 },
  b350: { f: 0.058, n: 0.02, k: [0.33, 0.17, 0.38, 0.08], t: [0.9, 0.1, 0.94, 0.06, 0.3], g: 0.72, m: [[0.29, 0.2, 0.26, 0.024]] },
  g650: { f: 0.047, n: 0.02, k: [0.4, 0.21, 0.66, 0.06], t: [0.89, 0.1, 0.98, 0.04, 0.27], g: 0.76, m: [[0.14, 0.68, 0.17, 0.026]] },
  f16: { f: 0.05, n: 0.01, k: [0.4, 0.35, 0.68, 0.09], t: [0.82, 0.16, 0.93, 0.06, 0.6], g: 0.95, u: 0.05, s: 0.2 },
  b738: { f: 0.05, n: 0.02, k: [0.35, 0.2, 0.6, 0.045], t: [0.86, 0.1, 0.96, 0.04, 0.4], g: 0.74, m: [[0.28, 0.33, 0.13, 0.03]] },
  hurjet: { f: 0.05, n: 0.01, k: [0.41, 0.24, 0.62, 0.08], t: [0.8, 0.13, 0.9, 0.06, 0.52], g: 0.93, u: 0.045, s: 0.27 },
  kaan: { f: 0.066, n: 0.01, k: [0.35, 0.38, 0.62, 0.09], t: [0.76, 0.18, 0.87, 0.08, 0.65], g: 0.93, u: 0.07, s: 0.24 },
  a380: { f: 0.05, n: 0.02, k: [0.26, 0.25, 0.66, 0.05], t: [0.84, 0.13, 0.96, 0.05, 0.38], g: 0.74, m: [[0.37, 0.37, 0.1, 0.024], [0.64, 0.49, 0.1, 0.024]] },
  b744: { f: 0.048, n: 0.02, k: [0.27, 0.24, 0.62, 0.05], t: [0.84, 0.12, 0.96, 0.04, 0.35], g: 0.76, m: [[0.36, 0.33, 0.1, 0.022], [0.65, 0.47, 0.1, 0.022]] },
};
Object.assign(SIL, SV.SIL);
// zorluk tek düğmeden seçilir; eski kayıttaki 'pro' ile uyumlu
const zorluk = (v) => {
  const F = save.fset;
  if (v) {
    F.pro = v === 'pro';
    F.arc = v === 'arc';
  }
  return F.pro ? 'pro' : F.arc ? 'arc' : 'nor';
};
const silhouette = (P) => {
  if (P.heli) {
    // helikopter: gövde, kuyruk ve pala dairesi
    const q = P.id === 'r44' ? 2 : P.id === 'gokbey' || P.id === 'atak' ? 5 : 4,
      w = { r44: 5, gokbey: 7, atak: 4 }[P.id] || 5;
    let d = `M58 31Q57 ${31 - w} 44 ${31 - w}Q35 ${31 - w} 31 29.6L9 30.2V31.800L31 32.400Q35 ${31 + w} 44 ${31 + w}Q57 ${31 + w} 58 31zM8 26.500h2.400v9H8z`;
    let b = '';
    for (let i = 0; i < q; i++) {
      const a = (i / q) * TAU + 0.5;
      b += `M42 31L${(42 + Math.cos(a) * 27).toFixed(1)} ${(31 + Math.sin(a) * 27).toFixed(1)}`;
    }
    return '<svg viewBox="0 0 78 62" fill="currentColor" stroke="currentColor" stroke-width=".8" aria-hidden="true"><path d="' + d + '"/><path d="' + b + '" stroke-width="1.8" stroke-linecap="round"/><circle cx="42" cy="31" r="28" fill="none" opacity=".35"/></svg>';
  }
  const S = SIL[P.id] || SIL.b738,
    q = 74 / Math.max(P.L, P.W * 1.18),
    L = P.L * q,
    W = (P.W * q) / 2,
    x = (v) => (39 + L / 2 - v * L).toFixed(1),
    y = (v) => (31 + v).toFixed(1),
    p = [],
    f = S.f * L;
  p.push(`M${x(0)} 31Q${x(S.n)} ${y(-f * 0.75)} ${x(0.14)} ${y(-f)}L${x(S.g)} ${y(-f)}L${x(1)} ${y(-(S.u || 0.012) * L)}V${y((S.u || 0.012) * L)}L${x(S.g)} ${y(f)}L${x(0.14)} ${y(f)}Q${x(S.n)} ${y(f * 0.75)} ${x(0)} 31z`);
  for (const s of [-1, 1]) {
    const K = S.k,
      t = S.t;
    if (S.s) p.push(`M${x(S.s)} ${y(s * f * 0.8)}L${x(K[0])} ${y(s * f * 2.1)}V${y(s * f * 0.8)}z`);
    p.push(`M${x(K[0])} ${y(s * f * 0.8)}L${x(K[2])} ${y(s * W)}H${x(K[2] + K[3])}L${x(K[0] + K[1])} ${y(s * f * 0.8)}z`);
    p.push(`M${x(t[0])} ${y(0)}L${x(t[2])} ${y(s * W * t[4])}H${x(t[2] + t[3])}L${x(t[0] + t[1])} ${y(0)}z`);
    for (const m of S.m || []) p.push(`M${x(m[1])} ${y(s * W * m[0] - m[3] * L)}H${x(m[1] + m[2])}V${y(s * W * m[0] + m[3] * L)}H${x(m[1])}z`);
  }
  return '<svg viewBox="0 0 78 62" fill="currentColor" stroke="currentColor" stroke-width=".8" stroke-linejoin="round" aria-hidden="true"><path d="' + p.join('') + '"/></svg>';
};
// rakam sayarak artar; her öğenin kendi sayacı var
const say = (e, to, tx, ms, from) => {
  const a = from == null ? num(e._v, 0) : from,
    id = (e._n = (e._n || 0) + 1);
  e._v = to;
  if (AZ.matches || a === to || document.hidden) {
    e.textContent = tx(to);
    return;
  }
  const t0 = performance.now(),
    f = (t) => {
      if (e._n !== id) return;
      const u = clamp((t - t0) / ms, 0, 1);
      e.textContent = tx(u < 1 ? a + (to - a) * (1 - (1 - u) ** 3) : to);
      if (u < 1) requestAnimationFrame(f);
    };
  e.textContent = tx(a);
  requestAnimationFrame(f);
};
// pilotun rütbesi: başarılı iniş, biten görev ve uçuş saatinden
const RUTBE = [
  [0, 'Öğrenci pilot'],
  [3, 'Özel pilot'],
  [10, 'Ticari pilot'],
  [25, 'Kaptan pilot'],
  [50, 'Öğretmen pilot'],
  [90, 'Gösteri pilotu'],
  [150, 'Solo gösteri pilotu'],
];
const rutbe = () => {
  const G = typeof GV !== 'undefined' ? GV.count() : null,
    p = num(save.fstat.land, 0) + (G ? num(G.done, 0) * 2 : 0) + num(save.fstat.time, 0) / 1800;
  let i = 0;
  while (i < RUTBE.length - 1 && p >= RUTBE[i + 1][0]) i++;
  const n = RUTBE[i + 1];
  return { ad: RUTBE[i][1], sonra: n && n[1], k: n ? (p - RUTBE[i][0]) / (n[0] - RUTBE[i][0]) : 1, puan: n ? Math.ceil(n[0] - p) : 0 };
};
const CODES = {
  se17krjvmb: { id: 'huseyin15', money: 200000 },
  '1ld8ranzk1x': { id: 'huseyin15', money: 200000 },
  am1m6bup4f: { id: 'admin' },
  '225czyhq8sh': { id: 'kiyamet', money: 10000 },
  vy4gkni7hj: { id: 'zombi', money: 5000 },
  '13n5kco04tc': { id: 'roket', money: 2500 },
  h418tj17dg: { id: 'hurda', money: 1000 },
};
const RENK = [
  ['Kar', '#f4f5f6'],
  ['Gümüş', '#a7adb4'],
  ['Kurşun', '#5b646c'],
  ['Siyah', '#15171a'],
  ['Kırmızı', '#c4231a'],
  ['Bordo', '#5e1420'],
  ['Turuncu', '#e8701a'],
  ['Sarı', '#f0cf24'],
  ['Kum', '#cdb98f'],
  ['Çimen', '#3d8a4a'],
  ['Zeytin', '#4d5338'],
  ['Turkuaz', '#1f9aa3'],
  ['Gökyüzü', '#6fb0de'],
  ['Mavi', '#1f55c0'],
  ['Lacivert', '#14306e'],
  ['Mor', '#5b2f9a'],
  ['Pembe', '#e2679f'],
  ['Altın', '#c9a03a'],
];
// kaydırıcının dolu kısmı altın görünür
const ray = (i) => {
  const f = () => i.style.setProperty('--p', ((i.value - i.min) / (i.max - i.min)) * 100 + '%');
  i.addEventListener('input', f);
  f();
};
// liste yeniden kurulunca klavye odağı aynı düğmede kalsın
const odak = (B, fn) => {
  const a = document.activeElement,
    k = a && a !== document.body && B.contains(a) && a.matches(':focus-visible') ? [...B.querySelectorAll('button,input')].indexOf(a) : -1;
  fn();
  if (k < 0) return;
  const b = B.querySelectorAll('button,input')[k];
  if (b) b.focus();
};
const kgT = (k) => (k >= 10000 ? (k / 1000).toFixed(1).replace('.', ',') + ' t' : fmt(k) + ' kg');
const tamEkran = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => UI.toast('Tam ekran burada kapalı.'));
  else UI.toast('Tam ekran burada kapalı.');
};
const UI = {
  cur: '',
  tab: 'pl',
  pv: null,
  me: null,
  ek: 'all',
  part: 'paint',
  show(id) {
    const eski = this.cur;
    for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id);
    $('#fhud').classList.toggle('on', id === 'fhud' || id === 's-fpause' || id === 's-fend');
    this.cur = id;
    document.body.classList.toggle('iyi', (GX.q === 'high' || GX.q === 'ultra') && !document.body.classList.contains('touch'));
    this.money();
    this.rot();
    this.kadraj();
    if (eski !== id && id !== 'fhud') AU.tone('sine', 520, 700, 0.012, 0.09);
  },
  // uçak, ekranda panelden boş kalan yerin ortasında durur
  KD: { x: 0, y: 0, z: 1, on: false },
  KC: null,
  kadraj() {
    const W = innerWidth,
      H = innerHeight,
      tel = W < H && W <= 760,
      B = (H * 0.92) / (W > 700 ? 1 : 1.3) / (W < H ? 1.28 : 1),
      K = this.KD,
      S = document.querySelector('.scr.on .sheet');
    let x0 = 0,
      x1 = W,
      y0 = 0,
      y1 = H;
    K.on = true;
    if (this.cur === 's-home') {
      if (tel) {
        const r = $('.h-pan').offsetHeight;
        $('#s-home').style.setProperty('--rh', r + 'px');
        y0 = 66;
        y1 = H - r - 130;
      } else {
        x0 = $('.h-pan').offsetWidth;
        y0 = H * 0.08;
        y1 = H * 0.86;
      }
    } else if (S) {
      if (S.offsetWidth < W * 0.95) {
        x0 = S.offsetWidth;
        y0 = H * (this.cur === 's-hangar' || this.cur === 's-gorev' ? 0.26 : 0.1);
        y1 = H * (FM.eo ? 0.8 : 0.95);
      } else {
        y0 = this.cur === 's-hangar' || this.cur === 's-gorev' ? 110 : 20;
        y1 = H - S.offsetHeight;
      }
    } else if (this.cur !== 's-intro') K.on = false;
    K.x = W / 2 - (x0 + x1) / 2;
    K.y = H / 2 - (y0 + y1) / 2;
    K.z = clamp(Math.min(((x1 - x0) * 0.96) / B, ((y1 - y0) * 1.02) / (B * 0.5)), 0.5, 1.25);
  },
  kare(dt) {
    const C = GX.cam,
      K = this.KD;
    if (!K.on || FM.st !== 'hangar' || FM.cmp || !C || !C.view || !C.view.enabled) {
      this.KC = null;
      return;
    }
    const c = this.KC || (this.KC = { x: K.x, y: K.y, z: K.z }),
      u = damp(4.5, dt);
    c.x += (K.x - c.x) * u;
    c.y += (K.y - c.y) * u;
    c.z += (K.z - c.z) * u;
    const w = GX.VW * c.z,
      h = GX.VH * c.z;
    C.setViewOffset(w, h, (w - GX.VW) / 2 + c.x, (h - GX.VH) / 2 + c.y, GX.VW, GX.VH);
  },
  toast(t) {
    const T = $('#toast');
    T.textContent = t;
    T.classList.add('on');
    clearTimeout(this.tt);
    this.tt = setTimeout(() => T.classList.remove('on'), 3200);
  },
  money() {
    for (const m of document.querySelectorAll('.money')) {
      if (save.admin) {
        m._n = (m._n || 0) + 1;
        m._v = null;
        m.textContent = 'Para sınırsız';
      } else say(m, save.money, (v) => fmt(v) + ' TL', 700, m._v == null || !m.offsetParent ? save.money : null);
    }
    $('#pk-n').textContent = save.nick;
  },
  // ana ekrandaki görev bileti, rota kartı ve telefon: modül yoksa gizli
  kart() {
    const g = typeof GV !== 'undefined',
      h = typeof HR !== 'undefined',
      t = typeof TEL !== 'undefined';
    $('#b-gorev').hidden = !g;
    $('#b-harita').hidden = !h;
    $('#fe-gv').hidden = !g;
    $('#b-tel').hidden = $('#fz-tel').hidden = !t;
    if (g) {
      const n = GV.next(),
        c = GV.count(),
        d = num(c && c.done, 0),
        T = num(c && c.total, 0),
        // rozet: bekleyen ödül varsa sayısı
        w = typeof GV.badge === 'function' ? num(GV.badge(), 0) : 0;
      $('#bl-t').textContent = n ? 'Sırada: ' + n.name : 'Hepsini bitirdin';
      $('#bl-n').hidden = !w;
      $('#bl-n').textContent = w || '';
      $('#bl-b').style.transform = 'scaleX(' + (T ? clamp(d / T, 0, 1) : 0) + ')';
      $('#b-gorev').setAttribute('aria-label', n ? 'Görevler, sırada: ' + n.name : 'Görevler');
    }
    if (h) {
      const a = HR.dep();
      if (a) $('#rt-t').textContent = (a.city || a.name) + ' pistindesin';
    }
    $('#sr-t').textContent = SR.ozet();
    $('#sv-t').textContent = SVE.ozet();
    $('#hn-t').textContent = PLANES.filter((p) => hasPlane(p.id)).length + ' uçağın var';
    const m = FMODES.find((x) => x.id === (this.fm || 'serbest'));
    $('#h-md').textContent = m.name + ', ' + (FTHEME[save.fset.tod] || FTHEME.gun).name.toLocaleLowerCase('tr');
    this.tel();
  },
  tel() {
    const n = typeof TEL !== 'undefined' ? num(TEL.unread(), 0) : 0;
    for (const id of ['#b-tel-r', '#fz-tel-r']) {
      $(id).hidden = !n;
      $(id).textContent = n > 9 ? '9+' : n;
    }
    FHUD.tel();
  },
  rot() {
    const p = FM.on && !this.rotX && innerHeight > innerWidth * 1.05;
    $('#rot').style.display = p ? 'flex' : 'none';
    GM.hold = p;
  },
  async scene() {
    if (this.hv0) {
      const F = save.fset;
      [F.wx, F.tod] = this.hv0;
      this.hv0 = null;
      if (FW.g && (FW.key !== F.tod || FW.wx !== F.wx)) FW.set(F.tod);
    }
    if ((!FM.active || !FW.g) && !(await FM.enter(save.fset.tod))) return false;
    if (!(await SV.hazir(save.plane))) save.plane = PLANES.find((p) => !p.sv && hasPlane(p.id)).id;
    if (this.pv && !SV.var(this.pv)) this.pv = save.plane;
    return true;
  },
  // ---- ana ekran: uçağın apronda, arkasında bütün sıra
  async home() {
    if (!(await this.scene())) return;
    FS.off();
    FM.on = false;
    GM.paused = false;
    GX.cv.style.filter = '';
    this.pv = save.plane;
    FM.cmp = false;
    FM.home = true;
    if (!FM.a || FM.a.id !== save.plane || FM.st !== 'hangar' || this.dirty) {
      this.dirty = 0;
      FM.show(save.plane);
    } else FM.engOff();
    Object.assign(FM.orb, { a: 2.5, e: 0.1, d: 1, auto: true });
    if (GX.q !== 'low') {
      FM.park();
      FM.repark();
    }
    AU.music(true);
    if (!save.hc) {
      this.show('s-intro');
      return;
    }
    this.kart();
    this.show('s-home');
    const f = fitOf(save.plane);
    $('#h-pn').textContent = planeById(save.plane).name;
    $('#h-pd').textContent = engById(f.eng).n + ' · ' + regOf(save.plane);
  },
  hc(y) {
    save.hc = y ? 1 : 2;
    if (y) save.money += BONUS;
    Store.changed();
    if (y) AU.fanfare();
    else AU.click();
    this.home();
    this.toast(y ? 'Hasan Çiçek adına teşekkürler! 10.000 TL hediyen hesabında.' : fmt(save.money) + ' TL ile başlıyorsun. İyi uçuşlar.');
  },
  buy(price, fn) {
    if (!save.admin && save.money < price) {
      AU.deny();
      this.toast('Paran yetmiyor: ' + fmt(price - save.money) + ' TL daha lazım. Uçuşlardan para kazanırsın.');
      return false;
    }
    if (!save.admin) save.money -= price;
    fn();
    AU.buy();
    Store.changed();
    this.money();
    return true;
  },
  item(name, desc, tag, cls, on, fn, ic) {
    const b = el('button', 'it' + (on ? ' eq' : ''));
    if (ic) {
      b.classList.add('pl');
      b.innerHTML = ic;
    }
    b.append(el('b', '', name), el('span', 'sm', desc), el('span', 'pr ' + cls, tag));
    b.onclick = () => {
      AU.click();
      fn();
    };
    return b;
  },
  seg(O, cur, fn) {
    const g = el('div', 'seg');
    for (const [v, n] of O) {
      const b = el('button', '', n);
      b.setAttribute('aria-pressed', v === cur);
      b.onclick = () => {
        AU.click();
        fn(v);
      };
      g.append(b);
    }
    return g;
  },
  slide(t, v, min, max, step, txt, fn, end) {
    const w = el('label', 'sl'),
      i = el('input'),
      b = el('b', '', txt(v));
    i.type = 'range';
    Object.assign(i, { min, max, step, value: v });
    ray(i);
    i.addEventListener('input', () => {
      b.textContent = txt(+i.value);
      fn(+i.value);
    });
    if (end) i.onchange = () => end(+i.value);
    w.append(el('span', '', t), b, i);
    return w;
  },
  // ---- hangar
  async hangar(tab) {
    if (!(await this.scene())) return;
    FS.off();
    FM.on = false;
    FM.home = false;
    GM.paused = false;
    GX.cv.style.filter = '';
    this.pv = this.pv || save.plane;
    FM.cmp = false;
    this.me = null;
    if (tab) this.tab = tab;
    if (!FM.a || FM.a.id !== this.pv || FM.st !== 'hangar') FM.show(this.pv);
    if (GX.q !== 'low') {
      FM.park();
      FM.repark();
    }
    Object.assign(FM.orb, { a: 2.2, e: 0.14, d: 1, auto: this.tab !== 'ek' });
    this.show('s-hangar');
    AU.music(true);
    this.han();
  },
  own() {
    return hasPlane(this.pv);
  },
  reshow() {
    const o = Object.assign({}, FM.orb);
    FM.show(this.pv);
    Object.assign(FM.orb, o);
    this.dirty = 1;
  },
  // takılı motorla performans; fabrika hâliyle karşılaştırma
  perf(id, eng) {
    const f = Object.assign({}, fitOf(id), eng ? { eng } : {});
    return FP.rig(id, f);
  },
  table(g, base) {
    const T = el('table', 'ts'),
      P = g.pf,
      B = base && base.pf,
      no = 'yok',
      row = (n, v, b, tx, inv) => {
        const r = el('tr'),
          d = B && isFinite(v) && isFinite(b) && Math.abs(v - b) > Math.abs(b) * 0.012 ? v > b !== !!inv : null;
        r.append(el('td', '', n), el('td', d === null ? '' : d ? 'u' : 'd', tx(v)));
        if (B) r.append(el('td', '', tx(b)));
        r.lastChild.style.opacity = B ? 0.6 : 1;
        T.append(r);
      };
    row('Kalkış ağırlığı', g.m, base && base.m, kgT, true);
    row(P.heli ? 'En çok kaldırma' : 'Toplam itki', P.T, B && B.T, (x) => fmt(x / 9.81) + ' kg');
    row(P.heli ? 'Kaldırma / ağırlık' : 'İtki / ağırlık', P.tw, B && B.tw, (x) => x.toFixed(2).replace('.', ','));
    row('0–100 km/sa', P.t100 || 999, B && (B.t100 || 999), (x) => (x > 900 ? no : x.toFixed(1).replace('.', ',') + ' sn'), true);
    if (P.heli) row('Asılı kalma tavanı', P.tav, B && B.tav, (x) => fmt(x) + ' m');
    else row('Kalkış mesafesi', P.to || 9999, B && (B.to || 9999), (x) => (x > 9000 ? no : fmt(x) + ' m'), true);
    row('Tırmanma', P.roc, B && B.roc, (x) => (UN.av ? fmt(x * 196.85) + ' ft/dk' : x.toFixed(1).replace('.', ',') + ' m/sn'));
    row('En yüksek hız', P.top, B && B.top, (x) => (x ? fmt(x * 3.6) + ' km/sa' : no));
    return T;
  },
  verdict(g, id) {
    const P = g.pf,
      B = planeById(id),
      q = g.m / FA[id].m,
      d = el('p', 'vd');
    let t,
      c = 'ok';
    if (P.heli) {
      if (!P.fly) {
        t = 'Çok ağır: palalar kaldıramıyor. Yakıtı ya da yükü azalt.';
        c = 'bad';
      } else t = P.tw > 1.35 ? 'Güç bol: dimdik tırmanır.' : P.tw > 1.12 ? 'Uçar, rahatça asılı kalır.' : 'Uçar ama ağır: asılı kalırken güç payı az.';
    } else if (!P.fly) {
      t = 'Bu motor ' + B.name + ' için zayıf: uçak yerden kesilemez.';
      c = 'bad';
    } else if (g.m > B.mt * 1.02 && P.tw < 0.6) {
      t = 'Azami kalkış ağırlığı aşıldı (' + kgT(B.mt) + '). Kalkış uzar, uçak ağır döner.';
      c = 'bad';
    } else if (P.to > 2450) {
      t = 'Kalkış mesafesi pistten uzun: ' + fmt(P.to) + ' m. Yakıtı ya da yükü azalt.';
      c = 'bad';
    } else if (P.tw > 1) t = 'İtki ağırlıktan fazla: uçak burnu yukarıdayken bile hızlanır.';
    else if (P.tw > 0.6) t = 'Çok güçlü: kısa pistten fırlar gibi kalkar.';
    else if (q > 1.35) {
      t = 'Motor uçağa ağır geliyor: stall hızı ' + UN.S(g.P.vs) + ' oldu.';
      c = 'bad';
    } else t = 'Uçar. Stall hızı ' + UN.S(g.P.vs) + ', kalkış ' + fmt(P.to) + ' m.';
    if (P.fly && P.tw >= 0.6 && g.m > B.mt * 1.02) t += ' Azami ağırlık (' + kgT(B.mt) + ') aşıldığı için sert dönüşlere daha az dayanır.';
    d.className = 'vd ' + c;
    d.textContent = t;
    return d;
  },
  han() {
    odak($('#s-hangar'), () => this.han2());
  },
  han2() {
    const id = this.pv,
      P = planeById(id),
      own = hasPlane(id),
      L = $('#a-list'),
      top = L.scrollTop,
      cm = !!FM.cmp,
      mot = !!FM.eo;
    if (!own || (P.heli && /^(mo|ek)$/.test(this.tab))) this.tab = 'pl';
    const G = $('#a-tabs');
    G.innerHTML = '';
    for (const [k, n, ic] of [
      ['pl', 'Uçak', 'ucak'],
      ['mo', 'Motor', 'motor'],
      ['ek', 'Ek motor', 'ekmotor'],
      ['pa', 'Parça', 'parca'],
      ['bo', 'Boya', 'boya'],
      ['ya', 'Yazı', 'yazi'],
      ['ay', 'Yük', 'yuk'],
    ]) {
      if (P.heli && (k === 'mo' || k === 'ek')) continue; // döner kanatta motor dişli kutusuna bağlı, değişmez
      const b = el('button');
      b.innerHTML = IKON(ic);
      b.append(n);
      b.setAttribute('aria-pressed', this.tab === k);
      b.style.opacity = own || k === 'pl' ? 1 : 0.5;
      b.onclick = () => {
        if (!own && k !== 'pl') {
          AU.deny();
          this.toast('Önce ' + P.name + ' uçağını satın al.');
          return;
        }
        AU.click();
        this.tab = k;
        L.scrollTop = 0;
        if (k !== 'mo' && k !== 'pa' && FM.eo) {
          this.me = null;
          FM.engOff();
        }
        if ((k === 'pa' || k === 'mo') && !FM.eo) FM.engOn(engById(fitOf(id).eng));
        if (k === 'ek') FM.orb.auto = false; // uçak dursun ki dokunması kolay olsun
        this.han();
      };
      G.append(b);
    }
    L.innerHTML = '';
    this['t_' + this.tab](L, id, P);
    L.scrollTop = top;
    if (this.hs !== id + this.tab) {
      this.hs = id + this.tab;
      const q = L.querySelector('.eq');
      if (q) q.scrollIntoView({ block: 'nearest' });
    }
    EK.isaret();
    const f = fitOf(id),
      E = this.me ? engById(this.me) : engById(f.eng),
      go = $('#a-go'),
      cb = $('#a-cmp'),
      S = $('#s-hangar');
    S.classList.toggle('cmp', cm);
    S.classList.toggle('mot', !!FM.eo);
    go.hidden = false;
    go.disabled = false;
    if (this.tab === 'mo' && this.me && this.me !== f.eng)
      go.textContent = hasEng(E.id) ? 'Bu motoru tak' : 'Satın al ve tak · ' + fmt(E.price) + ' TL';
    else if (own) go.textContent = 'Uçuş planı';
    else if (SVE.kilit(id)) go.textContent = 'Savaşarak aç';
    else go.textContent = (P.s || P.name) + ' satın al · ' + fmt(P.price) + ' TL';
    cb.hidden = this.tab !== 'pl';
    cb.textContent = cm ? 'Tek uçağa dön' : 'Boylarını karşılaştır';
    const v = !!FM.eo;
    $('#e-pan').hidden = !v;
    $('#e-inf').hidden = !v;
    this.kadraj();
    if (v) {
      const e = FM.eo.E;
      this.ad(e.n);
      $('#a-k').textContent = ekind(e);
      $('#a-d').textContent = epower(e) + ' · ' + e.mk;
      this.einf(e);
      this.stat([]);
    } else {
      this.ad(cm ? 'Gerçek boylar' : P.name);
      $('#a-k').textContent = cm ? '' : P.kind;
      this.stat(cm ? [] : this.oz(id));
      $('#a-d').textContent = cm
        ? 'En küçüğü 8,3 metre, en büyüğü 72,7 metre'
        : own
          ? (f.ana ? engById(f.eng).n + (f.ek.length ? ' + ' + f.ek.length + ' ek motor' : '') : f.ek.length + ' ek motor') + ' · ' + regOf(id) + ' · boy ' + tr1(P.L) + ' m'
          : 'Boy ' + tr1(P.L) + ' m · kanat ' + tr1(P.W) + ' m';
    }
    this.money();
  },
  // ad değişince harfler sırayla belirir
  ad(t) {
    const N = $('#a-n');
    if (N._t === t) return;
    N._t = t;
    N.setAttribute('aria-label', t);
    N.innerHTML = '';
    [...t].forEach((c, i) => {
      const s = el('span', '', c);
      s.setAttribute('aria-hidden', 'true');
      s.style.animationDelay = i * 26 + 'ms';
      N.append(s);
    });
    this.adS();
  },
  // uzun motor adı ekrana sığsın
  adS() {
    const N = $('#a-n');
    N.style.fontSize = '';
    const w = N.parentNode.clientWidth - parseFloat(getComputedStyle(N.parentNode).paddingRight) * (innerWidth < innerHeight ? 2 : 1),
      r = w / Math.max(1, N.scrollWidth);
    if (r < 1 && w > 0) N.style.fontSize = parseFloat(getComputedStyle(N).fontSize) * r * 0.985 + 'px';
  },
  oz(id) {
    const g = this.perf(id),
      R = [
        ['En yüksek hız', Math.round(g.pf.top * 3.6), 'km/sa'],
        planeById(id).heli ? ['Tavan', Math.round(g.pf.tav), 'm'] : ['Kalkış mesafesi', Math.round(g.pf.to || 0), 'm'],
        ['Kalkış ağırlığı', g.m, g.m >= 10000 ? 't' : 'kg'],
      ];
    if (typeof FM.detay === 'function') {
      const d = FM.detay(id);
      if (d && d.toplam) R.push(['Gerçek ayrıntı', d.toplam, '']);
    }
    return R.filter((r) => r[1] > 0);
  },
  // adın altındaki büyük rakamlar
  stat(R) {
    const B = $('#a-st');
    if (B.children.length !== R.length) {
      B.innerHTML = '';
      for (const r of R) {
        const d = el('div'),
          b = el('b'),
          n = el('span');
        n.style.cssText = 'display:inline;margin:0;color:inherit;font:inherit';
        b.append(n, el('em'));
        d.append(b, el('span'));
        B.append(d);
        void r;
      }
    }
    R.forEach((r, i) => {
      const d = B.children[i];
      d.firstChild.lastChild.textContent = r[2];
      d.lastChild.textContent = r[0];
      say(d.firstChild.firstChild, r[1], (v) => (r[2] === 't' ? (v / 1000).toFixed(1).replace('.', ',') : fmt(v)), 650);
    });
  },
  t_pl(L, id) {
    for (const x of PLANES) {
      const o = hasPlane(x.id),
        on = x.id === id;
      L.append(
        this.item(
          x.name,
          x.desc,
          o ? (save.plane === x.id ? 'seçili' : 'seç') : SVE.kilit(x.id) ? 'Savaşta' : fmt(x.price) + ' TL',
          on ? 'ok' : !SVE.kilit(x.id) && (o || save.admin || save.money >= x.price) ? '' : 'no',
          on,
          async () => {
            if (!(await SV.hazir(x.id)) || this.cur !== 's-hangar') return;
            FM.cmp = false;
            if (on && !FM.eo) {
              this.han();
              return;
            }
            this.pv = x.id;
            this.me = null;
            if (o) {
              save.plane = x.id;
              Store.changed();
            }
            FM.show(x.id);
            this.han();
          },
          silhouette(x),
        ),
      );
    }
    const g = this.perf(id);
    L.append(el('p', 'lab', planeById(id).name + ' verileri'), this.table(g), this.verdict(g, id));
  },
  t_ek(L, id) {
    EK.panel.call(this, L, id);
  },
  // motor sekmesi: 30 motor, kesit görüntü, fabrika motoruyla karşılaştırma
  t_mo(L, id) {
    const f = fitOf(id),
      cur = this.me || f.eng,
      g = this.perf(id, cur),
      b = FP.rig(id, factory(id));
    const h = el('div', 'sm', 'Soldaki değer ' + engById(cur).n + ' takılıyken, sağdaki fabrika çıkışı ' + engById(planeById(id).e).n + '.');
    L.append(this.table(g, b), h, this.verdict(g, id));
    h.style.margin = '0 0 10px';
    L.append(
      this.seg(
        [
          ['all', 'Hepsi'],
          ['e', 'Elektrik'],
          ['p', 'Pistonlu'],
          ['t', 'Turboprop'],
          ['j', 'Jet'],
        ],
        this.ek,
        (v) => {
          this.ek = v;
          this.han();
        },
      ),
    );
    const ok = (E) => this.ek === 'all' || (this.ek === 'p' ? 'birv'.includes(E.k) : E.k === this.ek);
    for (const E of ENG)
      if (ok(E)) {
        const o = hasEng(E.id),
          on = f.eng === E.id;
        L.append(
          this.item(
            E.n,
            ekind(E) + ', ' + epower(E) + ', ' + kgT(E.m + (E.bat || 0)) + '. ' + E.desc,
            on ? 'takılı' : o ? 'senin' : fmt(E.price) + ' TL',
            on ? 'ok' : o || save.admin || save.money >= E.price ? '' : 'no',
            cur === E.id,
            () => {
              this.me = E.id;
              FM.engOn(E);
              this.han();
            },
          ),
        );
      }
  },
  einf(E) {
    const R = [],
      n = ENG_ROW(E);
    for (const [a, b] of n) if (b) R.push([a, b]);
    const T = el('table', 'ts');
    for (const [a, b] of R) {
      const r = el('tr');
      r.append(el('td', '', a), el('td', '', b));
      T.append(r);
    }
    const I = $('#e-inf');
    I.innerHTML = '';
    I.append(T);
    $('#e-see').textContent = 'Uçağı göster';
  },
  fitEng(eid) {
    const id = this.pv;
    setFit(id, 'eng', eid);
    this.me = null;
    this.reshow();
    AU.metal(0.8);
    this.toast(engById(eid).n + ' takıldı. ' + planeById(id).name + ' yeniden tartıldı: ' + kgT(FM.a.rig.m));
    this.han();
  },
  t_pa(L, id) {
    const E = engById(fitOf(id).eng);
    L.append(
      this.slide(
        'Motor gücü',
        fitOf(id).pw,
        10,
        save.admin ? 300 : 100,
        5,
        (v) => '%' + v + ' · ' + (E.k === 'j' ? fmt(((E.ab || E.kN) * 101.97 * v) / 100) + ' kg itki' : fmt((E.kW * 1.3596 * v) / 100) + ' bg'),
        (v) => {
          setFit(id, 'pw', v);
          this.dirty = 1;
        },
        () => this.han(),
      ),
      el('p', 'lab', E.n + ' parçaları'),
    );
    for (const m of modsFor(E)) {
      const o = hasMod(E.id, m.k),
        p = modCost(E, m);
      L.append(
        this.item(
          m.name,
          m.desc + ' Güç +%' + Math.round(m.pct * 100) + '.',
          o ? 'takılı' : save.admin ? 'tak' : fmt(p) + ' TL',
          o ? 'ok' : save.admin || save.money >= p ? '' : 'no',
          o,
          () => {
            if (o) return;
            if (
              this.buy(p, () => {
                (save.mods[E.id] = obj(save.mods[E.id]))[m.k] = 1;
              })
            ) {
              AU.metal(0.5);
              this.dirty = 1;
              this.han();
            }
          },
        ),
      );
    }
    const g = this.perf(id);
    L.append(el('p', 'lab', 'Bu ayarla'), this.table(g, FP.rig(id, factory(id))), this.verdict(g, id));
  },
  // boya: canlı, uçağı yeniden kurmadan
  live() {
    const O = FM.ob,
      id = this.pv;
    O.fi = fitOf(id);
    FM.tone(id, O.fi, O.tint);
    this.dirty = 1;
  },
  t_bo(L, id, P) {
    const f = fitOf(id),
      PT = [
        ['paint', 'Gövde'],
        ['pw', 'Kanat'],
        ['pt', 'Kuyruk'],
        ['pn', 'Motor'],
        ['a', 'Desen 1'],
        ['b', 'Desen 2'],
        ['cam', 'Cam'],
      ],
      set = (v) => {
        setFit(id, 'col', Object.assign({}, f.col, { [this.part]: v }));
        this.live();
      };
    L.append(
      this.seg(PT, this.part, (v) => {
        this.part = v;
        this.han();
      }),
    );
    const W = el('div', 'sw');
    W.style.marginTop = '12px';
    for (const [n, c] of [['Fabrika rengi', '']].concat(RENK)) {
      const b = el('button');
      b.style.background = c || 'linear-gradient(135deg,' + P.c[0] + ' 50%,' + P.c[1] + ' 50%)';
      b.title = n;
      b.setAttribute('aria-label', n);
      b.setAttribute('aria-pressed', (f.col[this.part] || '') === c);
      b.onclick = () => {
        AU.click();
        set(c);
        this.han();
      };
      W.append(b);
    }
    const lb = el('label', '', 'Özel'),
      ci = el('input');
    ci.type = 'color';
    ci.value = /^#[0-9a-f]{6}$/i.test(f.col[this.part] || '') ? f.col[this.part] : '#c4231a';
    ci.oninput = () => {
      const c = Object.assign({}, fitOf(id).col, { [this.part]: ci.value });
      setFit(id, 'col', c);
      this.live();
    };
    ci.onchange = () => this.han();
    lb.append(ci);
    W.append(lb);
    L.append(W);
    L.append(el('p', 'lab', 'Desen'));
    const G = el('div', 'pats');
    PATS.forEach((n, i) => {
      const b = el('button', '', n);
      b.setAttribute('aria-pressed', f.pat === i);
      b.onclick = () => {
        AU.click();
        setFit(id, 'pat', i);
        this.live();
        this.han();
      };
      G.append(b);
    });
    L.append(G);
    L.append(
      el('p', 'lab', 'Boya bitişi'),
      this.seg(
        FINS.map((n, i) => [i, n]),
        f.fin,
        (v) => {
          setFit(id, 'fin', v);
          this.live();
          this.han();
        },
      ),
    );
    L.append(
      el('p', 'lab', 'Gösteri dumanı'),
      this.seg(
        [
          ['', 'Beyaz'],
          ['tr', 'Kırmızı beyaz'],
          ['kirmizi', 'Kırmızı'],
          ['mavi', 'Mavi'],
          ['sari', 'Sarı'],
          ['yesil', 'Yeşil'],
          ['mor', 'Mor'],
          ['siyah', 'Siyah'],
        ],
        f.smk,
        (v) => {
          setFit(id, 'smk', v);
          this.han();
        },
      ),
    );
    const r = el('button', 'btn', 'Fabrika boyasına dön');
    r.style.cssText = 'margin-top:20px;width:100%';
    r.onclick = () => {
      AU.click();
      setFit(id, 'col', {});
      setFit(id, 'pat', 0);
      setFit(id, 'fin', 0);
      this.live();
      this.han();
    };
    L.append(r);
  },
  t_ya(L, id, P) {
    const f = fitOf(id),
      set = (k, v) => {
        setFit(id, 'tx', Object.assign({}, fitOf(id).tx, { [k]: v }));
        const O = FM.ob;
        O.fi = fitOf(id);
        clearTimeout(this.mt);
        this.mt = setTimeout(() => {
          if (FM.ob === O) FM.marks(O.g, id, P, O);
        }, 160);
        this.dirty = 1;
        $('#a-d').textContent = engById(f.eng).n + ' · ' + regOf(id);
      };
    const inp = (t, k, n, ph) => {
      const w = el('label', 'tf'),
        i = el('input');
      i.type = 'text';
      i.maxLength = n;
      i.value = f.tx[k];
      i.placeholder = ph || '';
      i.autocomplete = 'off';
      i.oninput = () => set(k, k === 'reg' ? i.value.toLocaleUpperCase('tr').trim() : i.value);
      w.append(el('span', '', t), i);
      L.append(w);
    };
    inp('Tescil', 'reg', 8, regOf(id));
    inp('Gövde yazısı', 'body', 22, 'Havayolu ya da adın');
    inp('Kuyruk yazısı', 'tail', 10);
    inp('Burun yazısı', 'nose', 16, 'Uçağına bir isim ver');
    L.append(
      el('p', 'lab', 'Yazı tipi'),
      this.seg(
        FONTS.map((x, i) => [i, x[0]]),
        f.tx.font,
        (v) => {
          set('font', v);
          this.han();
        },
      ),
    );
    L.append(
      el('p', 'lab', 'Boyut'),
      this.seg(
        [
          [0.7, 'Küçük'],
          [1, 'Normal'],
          [1.35, 'Büyük'],
        ],
        f.tx.size,
        (v) => {
          set('size', v);
          this.han();
        },
      ),
    );
    L.append(el('p', 'lab', 'Yazı rengi'));
    const W = el('div', 'sw');
    for (const [n, c] of [['Fabrika', '']].concat(RENK)) {
      const b = el('button', '', c ? '' : 'Oto');
      b.style.background = c || 'transparent';
      b.setAttribute('aria-label', n);
      b.setAttribute('aria-pressed', f.tx.c === c);
      b.onclick = () => {
        AU.click();
        set('c', c);
        this.han();
      };
      W.append(b);
    }
    L.append(W);
    L.append(
      el('p', 'lab', 'Türk bayrağı'),
      this.seg(
        [
          [true, 'Var'],
          [false, 'Yok'],
        ],
        f.tx.flag,
        (v) => {
          set('flag', v);
          this.han();
        },
      ),
    );
  },
  t_ay(L, id, P) {
    const f = fitOf(id),
      e = !FP.rig(id, f).fu, // bütün motorlar elektrikli
      up = () => {
        this.reshow();
        this.han();
      };
    if (!e)
      L.append(
        this.slide(
          'Yakıt',
          f.fuel,
          5,
          100,
          5,
          (v) => '%' + v + ' · ' + kgT((capOf(P, f) * v) / 100),
          (v) => setFit(id, 'fuel', v),
          up,
        ),
      );
    L.append(
      this.slide(
        P.pax > 5 ? 'Yolcu ve kargo' : 'Yük',
        f.load,
        0,
        100,
        5,
        (v) => '%' + v + ' · ' + kgT((P.pl * v) / 100),
        (v) => setFit(id, 'load', v),
        up,
      ),
      this.slide(
        'Kumanda hassasiyeti',
        f.sens,
        50,
        150,
        5,
        (v) => '%' + v,
        (v) => setFit(id, 'sens', v),
      ),
    );
    if (!e) {
      // satın alınan ek yakıt depoları
      const own = clamp(num(save.dep[id], 0) | 0, 0, DEPO.length);
      L.append(el('p', 'lab', 'Ek yakıt deposu'));
      DEPO.forEach((d, i) => {
        const n = i + 1,
          o = save.admin || own >= n,
          on = f.dep === n,
          c = depoP(P, i);
        L.append(
          this.item(
            d.n,
            d.d + ' +' + kgT(P.cap * d.k) + ' yakıt.',
            on ? 'takılı' : o ? 'tak' : fmt(c) + ' TL',
            on ? 'ok' : o || save.money >= c ? '' : 'no',
            on,
            () => {
              const tak = (v) => {
                setFit(id, 'dep', v);
                AU.metal(0.5);
                up();
              };
              if (on) return tak(0);
              if (o) return tak(n);
              if (own < i) {
                AU.deny();
                this.toast('Önce ' + DEPO[i - 1].n.toLowerCase() + ' alınmalı.');
                return;
              }
              if (this.buy(c, () => (save.dep[id] = n))) {
                tak(n);
                this.toast(d.n + ' takıldı. Toplam yakıt ' + kgT(capOf(P, fitOf(id))));
              }
            },
          ),
        );
      });
      if (f.dep) L.append(el('p', 'sm', 'Takılı depoya dokunursan sökülür.'));
    }
    const g = this.perf(id),
      E = g.E,
      T = el('table', 'ts');
    for (const [a, b] of [
      ['Boş ağırlık (motorsuz)', kgT(P.oew - engById(P.e).m * P.ne)],
      [g.nt + ' motor' + (E.bat ? ' ve pil' : ''), kgT([g, ...g.gr].reduce((s, q) => s + q.em, 0))],
      ...(g.bal > 1 ? [['Denge ağırlığı', kgT(g.bal)]] : []),
      ['Yakıt', kgT(g.fu)],
      ...(f.dep ? [['Ek depolar', kgT(depoM(P, f))]] : []),
      ['Yük', kgT((P.pl * f.load) / 100)],
      ['Kalkış ağırlığı', kgT(g.m)],
      ['Azami kalkış ağırlığı', kgT(P.mt)],
      ['Stall hızı, flap kapalı', UN.S(g.P.vs)],
      ['Yaklaşma hızı (Vref)', UN.S(g.P.vs0 * 1.3)],
      ['Dayanabileceği G', '+' + g.P.n.toFixed(1).replace('.', ',') + ' G'],
    ]) {
      const r = el('tr');
      r.append(el('td', '', a), el('td', '', b));
      T.append(r);
    }
    L.append(el('p', 'lab', 'Ağırlık ve denge formu'), T, this.verdict(g, id));
  },
  act() {
    // hangardaki ana düğme
    const id = this.pv,
      P = planeById(id);
    if (this.tab === 'mo' && this.me && this.me !== fitOf(id).eng) {
      const E = engById(this.me);
      if (hasEng(E.id)) this.fitEng(E.id);
      else if (
        this.buy(E.price, () => {
          save.eng[E.id] = 1;
        })
      )
        this.fitEng(E.id);
      return;
    }
    if (hasPlane(id)) {
      save.plane = id;
      Store.changed();
      this.plan();
      return;
    }
    if (SVE.kilit(id)) {
      const u = SV.S().u;
      this.toast(
        u && SULKE[u].y.includes(id)
          ? P.name + ' savaşarak açılır.'
          : P.name + ' şu ülkelerin savaş uçağı: ' + Object.values(SULKE).filter((q) => q.y.includes(id)).map((q) => q.n).join(', ') + '. O ülkeye katıl ve savaşarak aç.',
      );
      SVE.ac(u ? 'uc' : 'ul');
      return;
    }
    if (
      this.buy(P.price, () => {
        save.planes[id] = true;
        save.plane = id;
      })
    ) {
      AU.fanfare();
      this.toast(P.name + ' artık senin. Motorunu ve boyasını değiştirebilirsin.');
      this.han();
    }
  },
  go() {
    if (!hasPlane(this.pv)) {
      this.act();
      return;
    }
    save.plane = this.pv;
    Store.changed();
    if (!this.fm) this.fm = 'serbest';
    if (this.fm !== 'okul' && !this.perf(save.plane).pf.fly) {
      AU.deny();
      this.toast('Bu motorla uçak yerden kesilemez. Daha güçlü bir motor tak.');
      return;
    }
    this.fly();
  },
  // ---- uçuş planı
  plan() {
    if (this.cur === 's-hangar') this.pg = 'hangar';
    else if (this.cur === 's-home') this.pg = 'home';
    if (!this.fm) this.fm = save.seen.okul ? 'serbest' : 'okul';
    this.show('s-ucus');
    odak($('#s-ucus'), () => this.plan2());
  },
  plan2() {
    const G = $('#u-md');
    G.innerHTML = '';
    for (const m of FMODES) {
      if (m.gizli) continue;
      const b = el('button', 'opt');
      b.innerHTML = IKON({ okul: 'okul', serbest: 'serbest', halka: 'halka', inis: 'inis', sefer: 'sefer' }[m.id] || 'ucak');
      b.setAttribute('aria-pressed', m.id === this.fm);
      b.append(el('h3', '', m.name), document.createTextNode(m.desc));
      b.onclick = () => {
        AU.click();
        this.fm = m.id;
        this.plan();
      };
      G.append(b);
    }
    this.rota();
    const S = $('#u-set'),
      s = save.fset;
    S.innerHTML = '';
    for (const [t, k, O] of [
      ['Saat', 'tod', Object.entries(FTHEME).map(([a, b]) => [a, b.name])],
      ['Hava', 'wx', Object.entries(WX).map(([a, b]) => [a, b.n])],
      [
        'Rüzgâr',
        'rk',
        [
          [-1, 'Havaya göre'],
          [0, 'Yok'],
          [10, '10 kt'],
          [20, '20 kt'],
          [35, '35 kt'],
        ],
      ],
      ...(s.rk !== 0
        ? [
            [
              'Rüzgâr yönü',
              'ry',
              [
                ['oto', 'Çapraz'],
                ['on', 'Karşıdan'],
                ['arka', 'Arkadan'],
                ['sol', 'Soldan'],
                ['sag', 'Sağdan'],
              ],
            ],
          ]
        : []),
      [
        'Türbülans',
        'tb',
        [
          ['oto', 'Havaya göre'],
          ['yok', 'Yok'],
          ['az', 'Hafif'],
          ['cok', 'Şiddetli'],
        ],
      ],
      [
        'Zorluk',
        'zor',
        [
          ['arc', 'Arcade'],
          ['nor', 'Normal'],
          ['pro', 'Gerçekçi'],
        ],
      ],
    ]) {
      const f = el('div', 'fld');
      f.append(
        el('span', '', t),
        this.seg(O, k === 'zor' ? zorluk() : s[k], (v) => {
          if (k === 'zor') zorluk(v);
          else s[k] = v;
          Store.changed();
          if (k === 'tod') FW.set(v);
          if (k === 'wx') FW.set(FW.key);
          this.plan();
        }),
      );
      S.append(f);
    }
    const sch = this.fm === 'okul',
      id = sch ? 'c172' : save.plane,
      g = FP.rig(id, sch ? factory(id) : fitOf(id)),
      T = $('#u-tk');
    T.innerHTML = '';
    const K = el('div', 'sayi'),
      pist = HR.pist(this.fm);
    for (const [a, b, z] of [
      ...(g.pf.heli
        ? [
            ['Kaldırma / ağırlık', g.pf.tw.toFixed(2).replace('.', ',')],
            ['En yüksek hız', UN.S(g.pf.top)],
            ['Kalkış', g.pf.fly ? 'dikine' : 'kalkamaz'],
          ]
        : [
            ['Kaldırma hızı (Vr)', UN.S(g.P.vs * 1.12)],
            ['İniş hızı (Vref)', UN.S(g.P.vs0 * 1.3)],
            ['Kalkış mesafesi', g.pf.to ? fmt(g.pf.to) + ' m' : 'kalkamaz'],
          ]),
      ['Pist uzunluğu', fmt(HR.boy(this.fm)) + ' m'],
      ['Kalkış ağırlığı', kgT(g.m)],
      ['Pist', pist, 1],
      ['Motor', (g.ne > 1 ? g.ne + ' × ' : '') + g.E.n + (g.nt > g.ne ? ' + ' + (g.nt - g.ne) + ' motor' : ''), 1],
      ['Tescil', sch ? 'TC-UCK' : regOf(id), 1],
    ]) {
      const d = el('div');
      d.append(el('b', z ? 'uz' : '', b), el('span', '', a));
      K.append(d);
    }
    T.append(K);
    if (!g.pf.ok) T.append(this.verdict(g, id));
    $('#u-go').disabled = !g.pf.fly;
    $('#u-inf').textContent = sch ? 'Okulun Cessna 172 uçağı' : planeById(id).name;
    $('#u-oz').textContent = g.pf.fly
      ? FMODES.find((m) => m.id === this.fm).name + ', ' + FTHEME[s.tod].name.toLocaleLowerCase('tr') + ', ' + { sakin: 'sakin hava', ruzgar: 'rüzgârlı', firtina: 'fırtınalı' }[s.wx]
      : 'Bu motorla uçak yerden kesilemez.';
  },
  // uçuş planının tepesindeki rota: haritadan seçilir
  rota() {
    const B = $('#u-rota');
    B.hidden = typeof HR === 'undefined';
    if (B.hidden) return;
    const a = HR.dep(),
      v = HR.arr();
    if (!a || !v) {
      B.hidden = true;
      return;
    }
    B.innerHTML = '';
    const t = (x, c) => {
        const d = el('span', 'rt-a' + c);
        d.append(el('b', '', x.ic), el('span', '', x.city || x.name));
        return d;
      },
      y = $('#rt-y').content.firstElementChild.cloneNode(true),
      b = el('button', 'btn', 'Haritadan seç');
    y.lastElementChild.textContent = typeof HR.km === 'function' ? fmt(HR.km()) + ' km' : '';
    b.id = 'u-hr';
    b.onclick = () => {
      AU.click();
      HR.open('s-ucus');
    };
    B.append(t(a, ''), y, t(v, ' s'), b);
  },
  fly() {
    AU.music(false);
    GM.paused = false;
    this.dirty = 1;
    FM.mouse = !!save.fset.mouse;
    FM.start(this.fm || 'okul');
    this.show('fhud');
    this.ipucu();
    if (!save.seen.kam && !SV.on) {
      save.seen.fl2 = save.seen.kam = 1;
      Store.changed();
      this.toast(
        document.body.classList.contains('touch')
          ? 'Uçağı soldaki kolla yönlendir. Ekranı kaydır, kamera dönsün.'
          : keyTxt(keyOf('help')) + ' tuşu bütün tuşları gösterir. Fareyle sürükle, kamera dönsün.',
      );
    }
  },
  giz() {
    const k = $('#fhud').classList.toggle('off');
    $('#f-giz').textContent = k ? 'Göster' : 'Gizle';
  },
  // bilgisayarda en gerekli tuşlar ilk uçuşlarda altta yazar, sonra kaybolur
  ipucu() {
    const K = $('#f-ks');
    K.innerHTML = '';
    K.className = 'uo';
    if (document.body.classList.contains('touch') || SV.on || (save.seen.ks | 0) >= 12) return;
    save.seen.ks = (save.seen.ks | 0) + 1;
    const t = (id) => keyTxt(keyOf(id));
    for (const [k, n] of [
      [[t('pdn'), t('rl'), t('pup'), t('rr')].join(' '), 'uç'],
      [t('up'), 'gaz'],
      [t('dn'), 'gaz kes'],
      [t('gear'), 'takım'],
      [t('brake'), 'fren'],
      [t('ap'), 'otopilot'],
      [t('cam'), 'kamera'],
      ['Fare', 'etrafa bak'],
      [t('help'), 'bütün tuşlar'],
    ]) {
      const s = el('span');
      s.append(el('kbd', '', k), document.createTextNode(' ' + n));
      K.append(s);
    }
    void K.offsetWidth;
    K.className = 'uo on';
  },
  fpause(on) {
    if (!FM.on || FM.done || DU.dur) return;
    GM.paused = on;
    if (on) {
      FS.off();
      this.kart();
      $('#fz-d').textContent = FM.a.P.name + ', ' + FMODES.find((m) => m.id === FM.mode).name.toLocaleLowerCase('tr');
      $('#fz-hrt').hidden = !DU.acik();
      $('#fz-lab').textContent = 'Gösterge yazıları: ' + (LT() ? 'Türkçe' : 'Orijinal');
      $('#fz-inv').textContent = 'Kol yönü: ' + (save.fset.inv ? 'it, burun kalksın' : 'çek, burun kalksın');
      this.show('s-fpause');
    } else this.show('fhud');
  },
  fend(r) {
    FM.on = false;
    this.bit = r;
    FS.off();
    GX.cv.style.filter = '';
    this.kart();
    $('#s-fend').classList.toggle('kotu', !!r.bad);
    this.show('s-fend');
    $('#fe-t').textContent = r.bad || (r.L && r.L.vs < 1.1 ? 'Tereyağı gibi indi' : r.L && r.L.s >= 65 ? 'Temiz iniş' : 'İndin');
    const s = $('#fe-st'),
      ses = (f, ms) => setTimeout(() => this.cur === 's-fend' && f(), AZ.matches ? 0 : ms);
    s.innerHTML = r.bad ? '' : STAR.repeat(3);
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', r.bad ? '' : r.st + ' yıldız');
    [...s.children].forEach((x, i) => {
      if (i >= r.st) return;
      x.classList.add('y');
      ses(() => AU.coin(i * 2 + 1), 560 + i * 450);
    });
    $('#fe-n').textContent = r.bad
      ? r.L
        ? 'Uçak sağlam. Bir dahakine pistin üstüne koy.'
        : 'Kimse zarar görmedi, uçağın hangarda yenisi hazır.'
      : r.st === 3
        ? 'Kusursuz uçuş.'
        : 'Üç yıldız için: yavaş dokun, orta hatta kal, pistin başındaki geniş işaretlere in.';
    $('#fe-p').hidden = all() || !(r.pay > 0);
    $('#s-fend').classList.toggle('tek', !r.K.length);
    $('#fe-pn').textContent = '+0 TL';
    ses(() => say($('#fe-pn'), r.pay, (v) => '+' + fmt(v) + ' TL', 1300, 0), r.bad ? 350 : 500 + r.st * 450);
    const K = $('#fe-kv');
    K.innerHTML = '';
    for (const [a, b] of r.K) K.append(el('span', '', a), el('b', '', b));
    KARNE.ciz(r);
  },
  help(on) {
    const L = $('#hl-l');
    if (on) {
      L.innerHTML = '';
      for (const [t, K] of KEYS) {
        const c = el('div'),
          k = el('div', 'kv');
        c.append(el('h3', '', t), k);
        for (const [id, n] of K) k.append(el('span', '', n), el('b', '', keyTxt(keyOf(id))));
        L.append(c);
      }
    }
    $('#hlp').classList.toggle('on', on);
    if (FM.on && this.cur === 'fhud') {
      GM.paused = on;
      if (on) FS.off();
    }
  },
  // ---- pilot, rekorlar, kod
  prof(sec) {
    this.show('s-prof');
    $('#p-nick').value = save.nick;
    $('#cd-msg').textContent = '';
    this.offT = 0;
    const o = $('#cd-admoff');
    o.hidden = !save.admin;
    o.textContent = 'Admin modunu kapat';
    const K = $('#p-kv'),
      s = save.fstat,
      q = rutbe();
    $('#p-rut').textContent = q.ad;
    $('#p-rb').style.transform = 'scaleX(' + clamp(q.k, 0, 1) + ')';
    $('#p-rn').textContent = q.sonra ? q.sonra + ' için ' + q.puan + ' puan daha: iniş 1, görev 2 puan' : 'En yüksek rütbedesin.';
    K.innerHTML = '';
    for (const [a, b] of [
      ['Uçuş süresi', mmss(s.time)],
      ['Mesafe', fmt(s.km) + ' km'],
      ['Başarılı iniş', fmt(s.land)],
      ['En iyi iniş puanı', Math.round(s.best)],
      ['En yüksek hız', fmt(s.top) + ' km/sa'],
      ['En yüksek Mach', s.mach.toFixed(2).replace('.', ',')],
      ['En yüksek irtifa', fmt(s.alt) + ' m'],
      ['En yüksek G', s.gmax.toFixed(1).replace('.', ',') + ' G'],
      ['Takla', fmt(num(s.takla, 0))],
      ['Lup', fmt(num(s.loop, 0))],
      ['Uçaklar', PLANES.filter((p) => hasPlane(p.id)).length + ' / ' + PLANES.length],
      ['Motorlar', ENG.filter((e) => hasEng(e.id)).length + ' / ' + ENG.length],
    ]) {
      const d = el('div');
      d.append(el('b', '', b), el('span', '', a));
      K.append(d);
    }
    this.board(this.bt || 'top');
    const B = $('#s-prof .bd');
    B.scrollTop = sec ? $(sec).offsetTop - B.offsetTop : 0;
    if (sec === '#codebox' && !document.body.classList.contains('touch')) $('#cd-inp').focus();
  },
  async board(k) {
    this.bt = k;
    const S = $('#br-t'),
      T = $('#br'),
      M = $('#br-m');
    S.replaceWith(
      Object.assign(
        this.seg(
          [
            ['top', 'Hız'],
            ['alt', 'İrtifa'],
            ['land', 'İniş'],
          ],
          k,
          (v) => this.board(v),
        ),
        { id: 'br-t' },
      ),
    );
    T.innerHTML = '';
    M.textContent = 'Yükleniyor…';
    let R = null;
    try {
      R = await Store.board();
    } catch (e) {
      R = null;
    }
    if (this.bt !== k) return;
    const F = save.fstat,
      mine = { nick: save.nick, top: F.top, topN: F.topN, alt: F.alt, altN: F.altN, land: F.best, me: true };
    R = (R || [])
      .filter((r) => !r.me)
      .concat(mine)
      .map((r) => ({ n: cleanNick(r.nick || ''), p: num(r[k], 0), w: String(r[k + 'N'] || '').slice(0, 40), me: r.me }))
      .filter((r) => r.p > 0)
      .sort((a, b) => b.p - a.p)
      .slice(0, 20);
    T.innerHTML = '';
    R.forEach((r, i) => {
      const w = el('tr', r.me ? 'me' : ''),
        c = el('td', '', r.n);
      if (r.w) c.append(el('div', 'sm', r.w));
      w.append(el('td', '', i + 1), c, el('td', '', fmt(r.p) + { top: ' km/sa', alt: ' m', land: '' }[k]));
      T.append(w);
    });
    M.textContent = R.length ? '' : 'Henüz rekor yok. İlk uçuşu sen yap.';
  },
  code(raw) {
    const M = $('#cd-msg'),
      t = String(raw || '')
        .replace(/İ/g, 'I')
        .replace(/ı/g, 'i')
        .normalize('NFC')
        .toUpperCase()
        .replace(/\s+/g, ''),
      c = CODES[cyrb53('ky|' + t, 7)];
    if (!t) {
      M.textContent = 'Önce bir kod yaz.';
      return;
    }
    if (!c) {
      M.textContent = 'Bu kod geçerli değil.';
      AU.deny();
      return;
    }
    if (c.id === 'admin') {
      save.admin = true;
      M.textContent = "Admin modu açık: bütün uçaklar ve motorlar senin, para sınırsız, motor gücü %300'e kadar.";
      AU.fanfare();
    } else if (save.codes.includes(c.id)) {
      M.textContent = 'Bu kodu zaten kullandın.';
      AU.deny();
      return;
    } else {
      save.codes.push(c.id);
      save.money += c.money;
      M.textContent = '+' + fmt(c.money) + ' TL geldi.';
      this.toast('Kod kabul edildi: +' + fmt(c.money) + ' TL');
      AU.fanfare();
    }
    $('#cd-inp').value = '';
    $('#cd-admoff').hidden = !save.admin;
    Store.changed();
    this.money();
  },
  admOff() {
    const b = $('#cd-admoff');
    if (!this.offT || Date.now() - this.offT > 5000) {
      this.offT = Date.now();
      b.textContent = 'Emin misin? Her şey sıfırlanacak';
      $('#cd-msg').textContent =
        'Admin kapanınca oyun sıfırdan başlar: uçaklar, motorlar, boyalar, para ve rekorlar silinir. Adın ve ayarların kalır.';
      AU.deny();
      return;
    }
    const k = { nick: save.nick, set: save.set, keys: save.keys, codes: save.codes };
    save = Object.assign(defaultSave(), k);
    this.offT = 0;
    this.pv = 'c172';
    this.dirty = 1;
    Store.changed();
    this.prof();
    $('#cd-msg').textContent = 'Admin kapandı, oyun sıfırdan başladı. Hangarda Cessna 172 seni bekliyor.';
  },
  // ---- ayarlar
  setGfx(v) {
    const s = save.set,
      o = GPR[s.gp];
    if (v === 'ozel' && s.gp !== 'ozel' && o) for (const k in s.fx) s.fx[k] = o[k] ? 1 : 0;
    s.gp = v;
    if (GPR[v].q) s.gfx = GPR[v].q;
    Store.changed();
    if (GX.ok) this.reload();
  },
  async reload() {
    GX.ok = false;
    IS.sil();
    IS.R = null;
    IS.bozuk = 0;
    FM.on = false;
    FM.engOff();
    try {
      GX.renderer.dispose();
    } catch (e) {
      /* yok */
    }
    GX.cv.remove();
    GX.dk = 0;
    FW.g = FW.tr = null;
    FW.lit = [];
    FW.key = '';
    FM.ob = FM.sM = FM.sT = FM.hT = FM.discM = FM.glow = FM.pk = FM.pks = FM.a = FM.rb = FM.vc = FM.tubM = FM.cabL = FM.c2 = FM.cb = null;
    for (const k in FM) if (/^lab\d/.test(k)) FM[k] = null;
    RB.tx = null;
    MO.m = null;
    FM.active = false;
    await boot3D();
    if (GX.ok) {
      await this.scene();
      FM.show(save.plane);
      this.sets('home');
    }
  },
  sets(from) {
    if (from) this.sb = from;
    this.show('s-set');
    if (this.sb === 'fly') $('#fhud').classList.remove('on');
    odak($('#s-set'), () => this.sets2());
  },
  sets2() {
    const R = $('#set'),
      sc = R.parentNode.scrollTop,
      G = $('#st-t');
    R.innerHTML = G.innerHTML = '';
    this.stab = this.stab || 'Görüntü';
    for (const [t, ic] of [
      ['Görüntü', 'goz'],
      ['Uçuş', 'ucak'],
      ['Ses', 'ses'],
      ['Tuşlar', 'tus'],
    ]) {
      const b = el('button');
      b.innerHTML = IKON(ic);
      b.append(t);
      b.setAttribute('aria-pressed', this.stab === t);
      b.onclick = () => {
        AU.click();
        this.stab = t;
        this.kw = null;
        R.parentNode.scrollTop = 0;
        this.sets();
      };
      G.append(b);
    }
    const s = save.set,
      F = save.fset;
    const card = (t) => {
        const c = el('div', 'card');
        if (t === this.stab) R.append(c); // yalnız seçili bölüm ekranda
        return c;
      },
      fld = (c, t, o, k, O, fn) => {
        const f = el('div', 'fld');
        f.append(
          el('span', '', t),
          this.seg(O, o[k], (v) => {
            o[k] = v;
            Store.changed();
            if (fn) fn(v);
            this.sets();
          }),
        );
        c.append(f);
      },
      rng = (c, t, k, a, b) => {
        const f = el('div', 'fld'),
          i = el('input'),
          l = el('label', '', t);
        i.type = 'range';
        i.min = a;
        i.max = b;
        i.step = 0.05;
        i.value = s[k];
        i.id = 'r-' + k;
        l.htmlFor = i.id;
        ray(i);
        i.addEventListener('input', () => {
          s[k] = +i.value;
          AU.applyVol();
          Store.changed();
        });
        f.append(l, i);
        c.append(f);
      },
      AK = [
        [true, 'Açık'],
        [false, 'Kapalı'],
      ];
    const C = card('Görüntü');
    fld(
      C,
      'Dil · Language',
      s,
      'dil',
      [
        ['tr', 'Türkçe'],
        ['en', 'English'],
      ],
      (v) => DIL.sec(v),
    );
    if (this.sb !== 'fly') {
      const f = el('div', 'fld');
      f.append(
        el('span', '', 'Grafik'),
        this.seg(
          Object.entries(GPR).map(([a, b]) => [a, b.ad]),
          s.gp,
          (v) => this.setGfx(v),
        ),
      );
      C.append(f, el('p', 'sm', GPR[s.gp].s2));
      if (s.gp === 'ozel') {
        fld(
          C,
          'Doğa ve doku',
          s,
          'gfx',
          [
            ['low', 'Düşük'],
            ['medium', 'Orta'],
            ['high', 'Yüksek'],
            ['ultra', 'Ultra'],
          ],
          () => this.setGfx('ozel'),
        );
        for (const [k, n] of [
          ['ao', 'Ortam gölgesi'],
          ['bl', 'Işık parlaması'],
          ['hz', 'Motor sıcağı'],
          ['sh', 'Güneş hüzmeleri'],
          ['cn', 'Film rengi'],
        ])
          fld(C, n, s.fx, k, [
            [1, 'Açık'],
            [0, 'Kapalı'],
          ]);
      }
    }
    else C.append(el('p', 'sm', 'Grafik kalitesi hangardan değiştirilir.'));
    fld(
      C,
      'Çözünürlük',
      s,
      'cz',
      [
        ['hd', 'HD'],
        ['fhd', 'Full HD'],
        ['2k', '2K'],
        ['4k', '4K'],
        ['ekran', 'Ekran'],
      ],
      () => {
        GX.dk = 1;
        GX.resize();
        this.sets();
      },
    );
    if (GX.boy()) C.append(el('p', 'sm', 'Şu an çizilen: ' + GX.boy() + ' nokta. Cihaz zorlanırsa geçici olarak iner.'));
    fld(C, 'Kendiliğinden hızlandır', s, 'dyn', AK, () => {
      GX.dk = 1;
      GX.resize();
    });
    fld(C, 'Kare sınırı', s, 'cap', [
      [0, 'Yok'],
      [30, '30'],
      [60, '60'],
    ]);
    fld(C, 'FPS göster', s, 'fps', AK, (v) => {
      $('#fps').hidden = !v;
    });
    if (GX.legacy) C.append(el('p', 'sm', '3D uyumlu modda çalışıyor.'));
    const A = card('Uçuş');
    fld(
      A,
      'Gösterge ve düğme yazıları',
      s,
      'lab',
      [
        ['or', 'Orijinal'],
        ['tr', 'Türkçe'],
      ],
      () => {
        if (FM.on) FHUD.reset();
      },
    );
    A.append(
      el(
        'p',
        'sm',
        s.lab === 'tr'
          ? 'Her düğmede ne işe yaradığı Türkçe yazar: Hava freni, Tekerlekler, Kanat flabı…'
          : 'Gerçek kokpitteki yazılar: BRAKE, GEAR, FLAPS…',
      ),
    );
    fld(A, 'Otopilotla iniş', F, 'al', [
      [true, 'Kendisi insin'],
      [false, 'Son 60 m bende'],
    ]);
    fld(
      A,
      'Uçuş ekranı',
      F,
      'sade',
      [
        [true, 'Sade'],
        [false, 'Bütün göstergeler'],
      ],
      () => {
        if (FM.on) FHUD.reset();
      },
    );
    if (!F.pro) {
      fld(
        A,
        'Otomatik işler',
        F,
        'oto',
        [
          [true, 'Uçak yapsın'],
          [false, 'Ben yapayım'],
        ],
        () => {
          if (FM.on) FHUD.reset();
        },
      );
      A.append(el('p', 'sm', 'Motoru çalıştırma, park freni, tekerlekler, flaplar ve ters itki. Sen sadece lövyeyi ve gazı kullanırsın.'));
    }
    {
      const f = el('div', 'fld');
      f.append(
        el('span', '', 'Zorluk'),
        this.seg(
          [
            ['arc', 'Arcade'],
            ['nor', 'Normal'],
            ['pro', 'Gerçekçi'],
          ],
          zorluk(),
          (v) => {
            zorluk(v);
            Store.changed();
            this.sets();
          },
        ),
      );
      A.append(
        f,
        el(
          'p',
          'sm',
          { arc: 'Sert inişi affeder, hava hafif sarsar, yakıt yavaş biter.', nor: 'Uçak kendini dengede tutar, fizik gerçek.', pro: 'Kumanda yüzeyleri doğrudan sende. Stall, girdap ve yan rüzgâr affetmez; kazanç %30 fazla.' }[zorluk()],
        ),
      );
    }
    rng(A, 'Kamera hassasiyeti', 'ksens', 0.4, 2.5);
    fld(A, 'Kol yönü', F, 'inv', [
      [false, 'Çek, kalk'],
      [true, 'İt, kalk'],
    ]);
    fld(
      A,
      'Birimler',
      s,
      'unit',
      [
        ['av', 'kt, ft'],
        ['km', 'km/sa, m'],
      ],
      () => {
        if (FM.on) FHUD.reset();
      },
    );
    fld(A, 'G kuvveti etkisi', F, 'gfx', AK);
    fld(A, 'Sarsıntı', s, 'shake', AK);
    fld(A, 'Fareyle uçuş', F, 'mouse', AK, (v) => {
      FM.mouse = v;
    });
    rng(A, 'Fare hassasiyeti', 'msens', 0.4, 2);
    const B = card('Ses');
    rng(B, 'Motor', 'vEng', 0, 1);
    rng(B, 'Efekt', 'vSfx', 0, 1);
    rng(B, 'Müzik', 'vMus', 0, 1);
    fld(B, 'Bütün sesler', s, 'sound', AK, (v) => {
      s.music = v;
      AU.applyVol();
    });
    fld(B, 'Telsiz ve kokpit uyarıları', s, 'radio', [
      [true, 'Sesli'],
      [false, 'Yazılı'],
    ]);
    const D = card('Tuşlar');
    D.append(el('p', 'sm', 'Değiştirmek için tuşa tıkla, sonra yeni tuşa bas. Esc vazgeçer. Ok tuşları da uçağı yönlendirir.'));
    D.append(el('p', 'sm', TAKLA_IPUCU));
    const rs = el('button', 'btn', 'Hepsini varsayılana döndür');
    rs.onclick = () => {
      AU.click();
      save.keys = {};
      Store.changed();
      this.sets();
    };
    D.append(rs);
    for (const [t, K] of KEYS) {
      D.append(el('p', 'lab', t));
      for (const [id, n] of K) {
        const f = el('div', 'fld tus'),
          b = el('button', 'kb', this.kw === id ? 'Tuşa bas…' : keyTxt(keyOf(id)));
        if (this.kw === id) b.classList.add('w');
        b.onclick = () => {
          AU.click();
          this.kw = this.kw === id ? null : id;
          this.sets();
        };
        b.setAttribute('aria-label', n + ' tuşunu değiştir');
        f.append(el('span', '', n), b);
        D.append(f);
      }
    }
    R.parentNode.scrollTop = sc;
  },
  bind(code) {
    const id = this.kw;
    this.kw = null;
    if (code !== 'Escape') {
      for (const k in KDEF)
        if (k !== id && keyOf(k) === code) {
          save.keys[k] = '';
          this.toast(keyTxt(code) + ' artık "' + KNAME[id] + '". "' + KNAME[k] + '" tuşsuz kaldı.');
        }
      save.keys[id] = code;
      Store.changed();
    }
    this.sets();
  },
  // uçuşu ya da son görevi baştan başlat
  tekrar() {
    const m = typeof GV !== 'undefined' && GV.start && ((FM.on && GV.cur && GV.cur.id) || (!FM.on && this.gvS));
    if (m) GV.start(m);
    else this.fly();
  },
  async gecUcak(d) {
    const i = PLANES.findIndex((p) => p.id === this.pv),
      x = PLANES[(i + (d > 0 ? 1 : PLANES.length - 1)) % PLANES.length];
    if (!(await SV.hazir(x.id)) || this.cur !== 's-hangar') return;
    this.pv = x.id;
    this.me = null;
    if (hasPlane(x.id)) {
      save.plane = x.id;
      Store.changed();
    }
    FM.cmp = false;
    FM.show(x.id);
    this.hs = '';
    this.han();
  },
  back() {
    if (this.cur === 's-set' && this.sb === 'fly') {
      this.kw = null;
      $('#fhud').classList.add('on');
      this.fpause(true);
      return;
    }
    this.kw = null;
    if (this.cur === 's-gorev') {
      if ($('#gv-dt').classList.contains('on')) GV.ayrinti(false);
      else GV.kapat();
      return;
    }
    if (this.cur === 's-ucus' && this.pg === 'hangar') this.hangar();
    else this.home();
  },
};
const ENG_ROW = (E) => [
  ['Güç', epower(E)],
  ['Kuru ağırlık', kgT(E.m)],
  ['Dayanıklılık', '%' + Math.round(engDay(E) * 100)],
  ['Pil', E.bat ? kgT(E.bat) : ''],
  [
    'Ağırlık başına',
    E.k === 'j'
      ? (((E.ab || E.kN) * 101.97) / E.m).toFixed(1).replace('.', ',') + ' kg/kg'
      : ((E.kW * 1.3596) / E.m).toFixed(1).replace('.', ',') + ' bg/kg',
  ],
  ['Silindir hacmi', E.cc ? tr1(E.cc) + ' L' : ''],
  ['Çap × boy', tr1(E.d) + ' × ' + tr1(E.l) + ' m'],
  ['Pervane', E.D ? tr1(E.D) + ' m, ' + E.nb + ' pala' : ''],
  ['Baypas oranı', E.k === 'j' && E.bpr ? tr1(E.bpr) : ''],
  ['Kompresör', E.st && E.st.length ? E.st[1] + E.st[2] + ' kademe' : ''],
];

// ---------- olaylar
{
  const on = (id, f) => {
    $(id).onclick = () => {
      AU.init();
      AU.click();
      f();
    };
  };
  for (const b of document.querySelectorAll('.back')) {
    b.innerHTML = IKON(b.id === 'hl-x' || b.id === 'gv-dx' ? 'kapat' : 'geri');
    b.onclick = () => {
      AU.click();
      UI.back();
    };
  }
  on('#b-gorev', () => GV.open());
  on('#fe-gv', () => GV.open());
  on('#b-harita', () => HR.open('s-home'));
  on('#b-tel', () => TEL.open());
  on('#f-tel', () => TEL.open());
  on('#fz-tel', () => TEL.open());
  on('#f-rk', () => {
    const k = FHUD.rocket();
    if (k === 'jato') RK.jato();
    else if (k === 'ates') RK.fire();
  });
  on('#a-pv', () => UI.gecUcak(-1));
  on('#a-nx', () => UI.gecUcak(1));
  HK.on('frame', (dt) => UI.kare(dt));
  HK.on('rota', () => {
    UI.kart();
    if (UI.cur === 's-ucus') UI.rota();
  });
  HK.on('tel', () => UI.tel());
  HK.on('start', () => {
    UI.gvS = null;
  });
  HK.on('gorevBitti', (m) => {
    UI.gvS = m && m.id;
    UI.kart();
  });
  on('#in-y', () => UI.hc(true));
  on('#in-n', () => UI.hc(false));
  on('#b-han', () => UI.hangar('pl'));
  on('#b-plan', () => UI.plan());
  on('#b-sir', () => SR.ac());
  on('#b-mot', () => {
    UI.pv = planeById(save.plane).heli ? 'c172' : save.plane;
    UI.hangar('mo');
  });
  on('#b-okul', () => {
    UI.fm = 'okul';
    UI.fly();
  });
  on('#b-bas', () => {
    GV.open();
    $('#gv-rk').click();
  });
  on('#b-prof', () => UI.prof());
  on('#b-set', () => UI.sets('home'));
  on('#b-kod', () => UI.prof('#codebox'));
  on('#h-start', () => {
    UI.pv = save.plane;
    if (UI.fm === 'okul') UI.fm = 'serbest';
    UI.go();
  });
  on('#a-cmp', () => {
    FM.engOff();
    FM.cmp = !FM.cmp;
    if (FM.cmp) {
      FM.park();
      FM.repark();
    }
    FM.orb.a0 = 0;
    FM.orb.auto = true;
    UI.han();
  });
  on('#a-go', () => UI.act());
  on('#a-start', () => UI.go());
  on('#e-see', () => {
    UI.me = null;
    FM.engOff();
    UI.han();
  });
  {
    const g = $('#e-gas'),
      bar = g.firstElementChild,
      dn = (e) => {
        if (e) {
          e.preventDefault();
          try {
            g.setPointerCapture(e.pointerId);
          } catch (x) {
            /* yok */
          }
        }
        AU.init();
        AU.music(false);
        if (FM.eo) FM.eo.tg = 1;
        bar.style.transition = 'transform 1.6s';
        bar.style.transform = 'scaleX(1)';
      },
      up = () => {
        if (FM.eo) FM.eo.tg = 0;
        bar.style.transition = 'transform .8s';
        bar.style.transform = 'scaleX(0)';
      };
    g.onpointerdown = dn;
    g.onpointerup = g.onpointercancel = g.onlostpointercapture = up;
    UI.gas = (v) => (v ? dn() : up());
  }
  on('#u-go', () => UI.fly());
  on('#f-pz', () => UI.fpause(true));
  for (const b of document.querySelectorAll('#f-gor button'))
    b.onclick = () => {
      const v = +b.dataset.v;
      if (SV.on && v > 1) return;
      AU.click();
      SN.setView ? SN.setView(v) : (FM.view = v);
      FM.lk = { x: 0, y: 0 };
    };
  on('#f-ses', () => {
    save.set.sound = !save.set.sound;
    AU.applyVol();
    FHUD.ses();
    Store.changed();
  });
  on('#f-giz', () => UI.giz());
  on('#f-tam', tamEkran);
  on('#f-dm', () => FM.act('smoke'));
  on('#f-prs', () => FM.act('prs'));
  on('#f-syb', () => FM.act('sys'));
  on('#f-skip', () => FM.skip());
  on('#f-ap', () => FM.act('ap'));
  on('#f-tw', () => FM.act('tw'));
  on('#f-fl-b', () => FM.act('flap'));
  on('#f-ge-b', () => FM.act('gear'));
  on('#f-au', () => FM.act('auto'));
  on('#f-tx', () => FM.taxi());
  on('#fz-go', () => UI.fpause(false));
  on('#fz-hrt', () => {
    UI.fpause(false);
    DU.harita();
  });
  on('#f-nv', () => DU.acik() && DU.harita());
  on('#fz-re', () => UI.tekrar());
  on('#fz-inv', () => {
    save.fset.inv = !save.fset.inv;
    Store.changed();
    UI.fpause(true);
  });
  on('#fz-lab', () => {
    save.set.lab = LT() ? 'or' : 'tr';
    Store.changed();
    FHUD.reset();
    UI.fpause(true);
  });
  on('#fz-set', () => UI.sets('fly'));
  on('#fz-out', () => (SV.on ? SVE.cik() : UI.hangar('pl')));
  on('#fe-re', () => UI.tekrar());
  on('#fe-pl', () => {
    FM.show(save.plane);
    UI.plan();
  });
  on('#fe-ha', () => UI.hangar('pl'));
  on('#hl-x', () => UI.help(false));
  {
    // uçuş kolu, gaz, fren, etrafa bakma
    const K = $('#f-stick'),
      st = FM.stick;
    // PUBG'deki gibi kol: parmağın değdiği yer kolun ortası olur, parmak taşarsa kol parmağın peşinden gelir
    let kl = null;
    const kbas = (e) => {
        const r = K.getBoundingClientRect(),
          s = K.offsetWidth ? r.width / K.offsetWidth : 1; // gösterge boyutu ayarı ekranı ölçekliyorsa
        kl = { id: e.pointerId, x: e.clientX, y: e.clientY, R: clamp(r.width * 0.38, 44, 78), cx: r.left + r.width / 2, cy: r.top + r.height / 2, s };
        st.on = true;
        st.x = st.y = 0;
        K.classList.add('tut');
        kcek(e);
      },
      kcek = (e) => {
        const R = kl.R;
        let x = (e.clientX - kl.x) / R,
          y = (e.clientY - kl.y) / R,
          l = Math.hypot(x, y);
        if (l > 1.2) {
          const f = 1 - 1.2 / l;
          kl.x += x * R * f;
          kl.y += y * R * f;
          x *= 1 - f;
          y *= 1 - f;
          l = 1.2;
        }
        if (l > 1) {
          x /= l;
          y /= l;
          l = 1;
        }
        K.style.transform = `translate(${(kl.x - kl.cx) / kl.s}px,${(kl.y - kl.cy) / kl.s}px)`;
        // yana iterken burun, burnu çekerken kanat oynamasın
        const ay = (u) => (l ? sstep(0.1, 0.36, Math.abs(u) / l) : 0),
          q = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.05) ** 1.35 * 1.07;
        x *= ay(x);
        y *= ay(y);
        st.x = save.fset.pro ? q(x) : clamp(Math.sign(x) * Math.max(0, Math.abs(x) - 0.05) * 1.18, -1, 1);
        st.y = q(y);
      },
      kbirak = () => {
        kl = null;
        st.on = false;
        st.x = st.y = 0;
        K.classList.remove('tut');
        K.style.transform = '';
      };
    const H = $('#f-thr');
    let on2 = false;
    const th = (e) => {
      const r = H.getBoundingClientRect();
      let v = clamp((r.bottom - 14 - e.clientY) / (r.height - 28), 0, 1);
      if (v > 0.95) v = 1;
      if (v < 0.04) v = 0;
      if (FM.a) FM.a.thr = v;
      // inişten sonra kol yeniden itilirse pas geçilir; parmağın kolda kalması sayılmaz
      if (FM.gazLo == null || v < FM.gazLo) FM.gazLo = v;
      FM.gazEl = (e.type === 'pointerdown' && v > 0.5) || v > FM.gazLo + 0.3 ? 1 : 0;
    };
    H.onpointerdown = (e) => {
      e.preventDefault();
      try {
        H.setPointerCapture(e.pointerId);
      } catch (x) {
        /* yok */
      }
      on2 = true;
      th(e);
    };
    H.onpointermove = (e) => {
      if (on2) th(e);
    };
    H.onpointerup =
      H.onpointercancel =
      H.onlostpointercapture =
        () => {
          on2 = false;
          FM.gazEl = 0;
        };
    const hold = (id, key) => {
      const F = $(id);
      F.onclick = null;
      F.onpointerdown = (e) => {
        e.preventDefault();
        FM[key] = 1;
        F.classList.add('dn');
      };
      F.onpointerup =
        F.onpointercancel =
        F.onpointerleave =
          () => {
            FM[key] = 0;
            F.classList.remove('dn');
          };
    };
    hold('#f-br', 'tb');
    hold('#f-hf', 'tb');
    SV.baglaHud();
    hold('#f-rv', 'trv');
    let lk = null;
    const fh = () => FM.active && (FM.on || FM.st === 'hangar');
    // ekranın solu kol (uçağın bütün yönleri), geri kalanı kamera
    const uc = () => FM.on && FM.st === 'uc' && UI.cur === 'fhud' && !SN.C;
    // iki parmak: açınca yakınlaşır, kapatınca uzaklaşır; iki parmak birlikte kayarsa görüş de döner
    let cf = null;
    const cimdik = (p, e) => {
        lk = null;
        EK.pd = null;
        cf = { a: { id: p.id, x: p.x, y: p.y }, b: { id: e.pointerId, x: e.clientX, y: e.clientY } };
        cf.d = Math.max(24, Math.hypot(cf.a.x - cf.b.x, cf.a.y - cf.b.y));
        FM.lt = true;
      },
      yon = (dx, dy) => {
        if (FM.st === 'hangar') {
          const o = FM.eo ? FM.eorb : FM.orb;
          o.a += dx * 0.008;
          o.e = clamp(o.e + dy * 0.005, FM.eo || UI.tab === 'ek' ? -0.12 : 0.02, 1.35);
        } else FM.bak(dx, dy);
      };
    const birak = () => {
      if (kl) kbirak();
      cf = null;
      lk = null;
      FM.lt = false;
    };
    addEventListener('blur', birak);
    addEventListener('pointerdown', (e) => {
      const T = e.target,
        dok = e.pointerType !== 'mouse',
        t = performance.now();
      if (cf) return;
      if (SV.bas(e, 1)) return;
      if (uc() && (T.id === 'gl' || K.contains(T))) {
        const sol = dok && document.body.classList.contains('touch') && e.clientX < innerWidth * (innerWidth > innerHeight ? 0.4 : 0.5) && e.clientY > innerHeight * 0.3;
        // iki parmak birbirine yakın ve aynı anda değdiyse bu kol değil, yakınlaştırma hareketidir
        const cift = (p) => dok && (T.id === 'gl' || p === kl) && p && p.t && t - p.t < 260 && Math.hypot(p.x - e.clientX, p.y - e.clientY) < Math.max(innerWidth, innerHeight) * 0.45;
        if (cift(kl) && Math.abs(st.x) + Math.abs(st.y) < 0.5) {
          const p = kl;
          kbirak();
          return cimdik(p, e);
        }
        if (sol && cift(lk)) return cimdik(lk, e);
        if (K.contains(T) || sol) {
          if (e.cancelable) e.preventDefault();
          if (!kl) {
            kbas(e);
            if (T.id === 'gl') kl.t = t;
          }
          return;
        }
      }
      if (T.id === 'gl' && !lk && EK.bas(e)) {
        EK.pd.tut = 1; // seçili motor parmakla taşınıyor, kamera durur
        return;
      }
      if (fh() && T.id === 'gl') {
        if (lk) return dok && lk.t ? cimdik(lk, e) : undefined;
        lk = { id: e.pointerId, x: e.clientX, y: e.clientY, t: dok ? t : 0 };
        FM.lt = true;
        if (FM.orb) FM.orb.auto = false;
        if (FM.eo) FM.eorb.auto = false;
      }
    });
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') {
        const q = Math.min(innerWidth, innerHeight) * 0.42;
        IN.mx = clamp((e.clientX - innerWidth / 2) / q, -1.5, 1.5);
        IN.my = clamp((e.clientY - innerHeight / 2) / q, -1.5, 1.5);
      }
      if (kl && kl.id === e.pointerId) {
        if (uc()) kcek(e);
        else kbirak();
        return;
      }
      if (cf) {
        const p = cf.a.id === e.pointerId ? cf.a : cf.b.id === e.pointerId ? cf.b : null;
        if (!p) return;
        yon((e.clientX - p.x) / 2, (e.clientY - p.y) / 2);
        p.x = e.clientX;
        p.y = e.clientY;
        const d = Math.max(24, Math.hypot(cf.a.x - cf.b.x, cf.a.y - cf.b.y));
        FM.yakin(cf.d / d);
        cf.d = d;
        return;
      }
      EK.cek(e);
      if (!lk || lk.id !== e.pointerId) return;
      const dx = e.clientX - lk.x,
        dy = e.clientY - lk.y;
      lk.x = e.clientX;
      lk.y = e.clientY;
      yon(dx, dy);
    });
    const end = (e) => {
      SV.bas(e, 0);
      if (e.type === 'pointerup') EK.birak(e);
      else EK.pd = null;
      if (kl && kl.id === e.pointerId) kbirak();
      if (cf && (cf.a.id === e.pointerId || cf.b.id === e.pointerId)) {
        const p = cf.a.id === e.pointerId ? cf.b : cf.a; // kalan parmak kamerayı çevirmeye devam eder
        cf = null;
        lk = { id: p.id, x: p.x, y: p.y, t: 1 };
        return;
      }
      if (lk && lk.id === e.pointerId) {
        lk = null;
        FM.lt = false;
      }
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
    addEventListener(
      'wheel',
      (e) => {
        if (e.target.id !== 'gl') return;
        if (SV.on && !SV.ol) {
          // savaşta tekerlek gaz koludur
          FM.a.thr = clamp(FM.a.thr - Math.sign(e.deltaY) * 0.08, 0, 1);
          return;
        }
        if (e.ctrlKey) e.preventDefault(); // dokunmatik yüzeyde iki parmak: sayfa değil oyun yakınlaşır
        FM.yakin(Math.exp(clamp(e.deltaY, -240, 240) * (e.ctrlKey ? 0.01 : 0.0011)));
      },
      { passive: false },
    );
  }
  on('#cd-go', () => UI.code($('#cd-inp').value));
  $('#cd-inp').onkeydown = (e) => {
    if (e.key === 'Enter') UI.code(e.target.value);
  };
  on('#cd-admoff', () => UI.admOff());
  $('#p-nick').onchange = (e) => {
    save.nick = cleanNick(e.target.value);
    e.target.value = save.nick;
    UI.dirty = 1;
    Store.changed();
    UI.money();
  };
  on('#rot-x', () => {
    UI.rotX = true;
    UI.rot();
  });
  const HELD = new Set(['pdn', 'pup', 'rl', 'rr', 'yl', 'yr', 'tdn', 'tup', 'up', 'dn', 'rev', 'brake']);
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') {
      if (e.code !== 'Escape') return;
      e.target.blur();
      if (e.target.type !== 'range') return;
    }
    if (UI.kw) {
      e.preventDefault();
      UI.bind(e.code);
      return;
    }
    if (e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    if (typeof TEL !== 'undefined' && TEL.on) {
      if (e.code === 'Escape') TEL.close();
      return;
    }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.code) && FM.on)
      e.preventDefault();
    if (e.repeat) return;
    IN.k[e.code] = 1;
    const c = e.code;
    let act = null;
    for (const k in KDEF) if (keyOf(k) === c) act = k;
    if ($('#hlp').classList.contains('on')) {
      if (c === 'Escape' || act === 'help') UI.help(false);
      return;
    }
    if (act === 'full') {
      tamEkran();
      return;
    }
    if (act === 'help') {
      UI.help(true);
      return;
    }
    if (FM.on) {
      if (c === 'Escape' || act === 'pause') {
        if (UI.cur === 's-set') UI.back();
        else UI.fpause(!GM.paused);
        return;
      }
      if (GM.paused) return;
      if (SV.tus(c)) return;
      if (act === 'hud') {
        UI.giz();
        return;
      }
      if (c === 'Space' || c === 'Enter') {
        if (FM.st === 'board' || FM.st === 'taksi') {
          FM.skip();
          return;
        }
        if (FM.st === 'kontak') {
          if (SY.i >= SY.L.length) FM.taxi();
          else SY.press(SY.i);
          return;
        }
      }
      if (act && !HELD.has(act)) FM.act(act);
      return;
    }
    if (c === 'Escape') {
      // yeni ekranlar (görev, harita) kendi geri düğmesine basılmış gibi kapanır
      if (['s-hangar', 's-ucus', 's-prof', 's-set', 's-sir'].includes(UI.cur)) UI.back();
      else if (!['', 's-home', 's-intro', 's-fend', 's-fpause', 'fhud'].includes(UI.cur)) {
        const g = document.querySelector('.scr.on .back');
        if (g) g.click();
        else UI.back();
      }
      return;
    }
    if (c === 'Enter' && document.activeElement === document.body) {
      if (UI.cur === 's-home') $('#h-start').click();
      else if (UI.cur === 's-hangar') UI.go();
      else if (UI.cur === 's-ucus') $('#u-go').click();
      else if (UI.cur === 's-fend') UI.tekrar();
      else if (UI.cur === 's-svs') $('#sn-re').click();
      else if (UI.cur === 's-sav' && !$('#sv-ay').hidden) $('#sv-go').click();
    }
    if (UI.cur === 's-hangar') {
      if (FM.eo && act === 'up') UI.gas(true);
      if (!FM.eo && (c === 'ArrowLeft' || c === 'ArrowRight')) {
        UI.gecUcak(c === 'ArrowRight' ? 1 : -1);
      }
    }
  });
  addEventListener('keyup', (e) => {
    IN.k[e.code] = 0;
    if (FM.eo && e.code === keyOf('up')) UI.gas(false);
  });
  addEventListener('blur', () => {
    IN.k = {};
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && FM.on && !GM.paused) UI.fpause(true);
    if (AU.ctx) document.hidden ? AU.ctx.suspend() : AU.ctx.resume();
  });
  addEventListener('resize', () => {
    GX.resize();
    GM.drawn = false;
    UI.rot();
    UI.kadraj();
    if (UI.cur === 's-hangar') UI.adS();
  });
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener(
    'pointerdown',
    (e) => {
      AU.init();
      if (e.pointerType === 'touch') document.body.classList.add('touch');
    },
    true,
  );
  if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
}
