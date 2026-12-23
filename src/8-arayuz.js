// =====================================================================
//  ARAYÜZ: ekranlar, hangar, motor tezgâhı, boya, yazı, ayarlar
// =====================================================================
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3 1.8 9.3l7.1-.9z"/></svg>';
const CODES = {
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
const kgT = (k) => (k >= 10000 ? (k / 1000).toFixed(1).replace('.', ',') + ' t' : fmt(k) + ' kg');
const UI = {
  cur: '',
  tab: 'pl',
  pv: null,
  me: null,
  ek: 'all',
  part: 'paint',
  show(id) {
    for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id);
    $('#fhud').classList.toggle('on', id === 'fhud' || id === 's-fpause' || id === 's-fend');
    this.cur = id;
    this.money();
    this.rot();
  },
  toast(t) {
    const T = $('#toast');
    T.textContent = t;
    T.classList.add('on');
    clearTimeout(this.tt);
    this.tt = setTimeout(() => T.classList.remove('on'), 3200);
  },
  money() {
    const t = save.admin ? 'Para sınırsız' : fmt(save.money) + ' TL';
    for (const m of document.querySelectorAll('.money')) m.textContent = t;
    $('#b-prof').textContent = save.nick;
  },
  rot() {
    const p = FM.on && !this.rotX && innerHeight > innerWidth * 1.05;
    $('#rot').style.display = p ? 'flex' : 'none';
    GM.hold = p;
  },
  async scene() {
    if (!FM.active || !FW.g) return await FM.enter(save.fset.tod);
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
    this.show('s-home');
    const f = fitOf(save.plane);
    $('#h-pl').textContent = planeById(save.plane).name + ', ' + engById(f.eng).n + ' · ' + regOf(save.plane);
  },
  hc(y) {
    save.hc = y ? 1 : 2;
    if (y) save.money += BONUS;
    Store.changed();
    if (y) AU.fanfare();
    else AU.click();
    this.home();
    this.toast(y ? 'Hasan Çiçek adına teşekkürler! 5.000 TL hediyen hesabında.' : fmt(save.money) + ' TL ile başlıyorsun. İyi uçuşlar.');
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
  item(name, desc, tag, cls, on, fn) {
    const b = el('button', 'it' + (on ? ' eq' : ''));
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
    i.oninput = () => {
      b.textContent = txt(+i.value);
      fn(+i.value);
    };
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
    Object.assign(FM.orb, { a: 2.2, e: 0.14, d: 1, auto: true });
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
    row('Toplam itki', P.T, B && B.T, (x) => fmt(x / 9.81) + ' kg');
    row('İtki / ağırlık', P.tw, B && B.tw, (x) => x.toFixed(2).replace('.', ','));
    row('0–100 km/sa', P.t100 || 999, B && (B.t100 || 999), (x) => (x > 900 ? no : x.toFixed(1).replace('.', ',') + ' sn'), true);
    row('Kalkış mesafesi', P.to || 9999, B && (B.to || 9999), (x) => (x > 9000 ? no : fmt(x) + ' m'), true);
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
    if (!P.fly) {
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
    const id = this.pv,
      P = planeById(id),
      own = hasPlane(id),
      L = $('#a-list'),
      top = L.scrollTop,
      cm = !!FM.cmp,
      mot = !!FM.eo;
    if (!own) this.tab = 'pl';
    const G = $('#a-tabs');
    G.innerHTML = '';
    for (const [k, n] of [
      ['pl', 'Uçak'],
      ['mo', 'Motor'],
      ['pa', 'Parça'],
      ['bo', 'Boya'],
      ['ya', 'Yazı'],
      ['ay', 'Yük'],
    ]) {
      const b = el('button', '', n);
      b.setAttribute('aria-pressed', this.tab === k);
      b.style.opacity = own || k === 'pl' ? 1 : 0.4;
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
    else go.textContent = (P.s || P.name) + ' satın al · ' + fmt(P.price) + ' TL';
    cb.hidden = this.tab !== 'pl';
    cb.textContent = cm ? 'Tek uçağa dön' : 'Boylarını karşılaştır';
    const v = !!FM.eo;
    $('#e-pan').hidden = !v;
    $('#e-inf').hidden = !v;
    if (v) {
      const e = FM.eo.E;
      $('#a-n').textContent = e.n;
      $('#a-d').textContent = ekind(e) + ' · ' + epower(e);
      this.einf(e);
    } else {
      $('#a-n').textContent = cm ? 'Gerçek boylar' : P.name;
      $('#a-d').textContent = cm
        ? 'En küçüğü 8,3 metre, en büyüğü 70,7 metre'
        : own
          ? engById(f.eng).n + ' · ' + regOf(id)
          : 'Boy ' + tr1(P.L) + ' m · kanat ' + tr1(P.W) + ' m';
    }
    this.money();
  },
  t_pl(L, id) {
    for (const x of PLANES) {
      const o = hasPlane(x.id),
        on = x.id === id;
      L.append(
        this.item(
          x.name,
          x.kind + ', boy ' + tr1(x.L) + ' m, kanat ' + tr1(x.W) + ' m. ' + x.desc,
          o ? (save.plane === x.id ? 'seçili' : 'seç') : fmt(x.price) + ' TL',
          on ? 'ok' : o || save.admin || save.money >= x.price ? '' : 'no',
          on,
          () => {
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
        ),
      );
    }
    const g = this.perf(id);
    L.append(el('p', 'lab', planeById(id).name + ' verileri'), this.table(g), this.verdict(g, id));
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
    W.style.marginTop = '10px';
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
    r.style.cssText = 'margin-top:16px;width:100%';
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
      e = engById(f.eng).k === 'e',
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
          (v) => '%' + v + ' · ' + kgT((P.cap * v) / 100),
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
    const g = this.perf(id),
      E = g.E,
      T = el('table', 'ts');
    for (const [a, b] of [
      ['Boş ağırlık (motorsuz)', kgT(P.oew - engById(P.e).m * P.ne)],
      [P.ne + ' motor' + (E.bat ? ' ve pil' : ''), kgT(g.em)],
      ['Yakıt', kgT(e ? 0 : g.fu)],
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
    if (!this.fm) this.fm = save.seen.okul ? 'serbest' : 'okul';
    this.show('s-ucus');
    const G = $('#u-md');
    G.innerHTML = '';
    for (const m of FMODES) {
      const b = el('button', 'opt');
      b.setAttribute('aria-pressed', m.id === this.fm);
      b.append(el('h3', '', m.name), document.createTextNode(m.desc));
      b.onclick = () => {
        AU.click();
        this.fm = m.id;
        this.plan();
      };
      G.append(b);
    }
    const S = $('#u-set'),
      s = save.fset;
    S.innerHTML = '';
    for (const [t, k, O] of [
      ['Saat', 'tod', Object.entries(FTHEME).map(([a, b]) => [a, b.name])],
      [
        'Hava',
        'wx',
        [
          ['sakin', 'Sakin'],
          ['ruzgar', 'Rüzgârlı'],
          ['firtina', 'Fırtınalı'],
        ],
      ],
      [
        'Kumanda',
        'pro',
        [
          [false, 'Kolay'],
          [true, 'Gerçekçi'],
        ],
      ],
    ]) {
      const f = el('div', 'fld');
      f.append(
        el('span', '', t),
        this.seg(O, s[k], (v) => {
          s[k] = v;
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
    const K = el('div', 'kv');
    for (const [a, b] of [
      ['Uçak', planeById(id).name + ' · ' + (sch ? 'TC-UCK' : regOf(id))],
      ['Motor', (g.ne > 1 ? g.ne + ' × ' : '') + g.E.n],
      ['Kalkış ağırlığı', kgT(g.m)],
      ['Vr (kaldırma) / Vref (iniş)', UN.S(g.P.vs * 1.12) + ' / ' + UN.S(g.P.vs0 * 1.3)],
      ['Kalkış mesafesi / pist', (g.pf.to ? fmt(g.pf.to) + ' m' : 'kalkamaz') + ' / 2.600 m'],
      ['Pist', 'LTMR 09' + (this.fm === 'sefer' ? ' → LTYL 09' : '')],
    ])
      K.append(el('span', '', a), el('b', '', b));
    T.append(K);
    if (!g.pf.ok) T.append(this.verdict(g, id));
    $('#u-go').disabled = !g.pf.fly;
    $('#u-inf').textContent = sch ? 'Okulun Cessna 172 uçağı' : '';
  },
  fly() {
    AU.music(false);
    GM.paused = false;
    this.dirty = 1;
    FM.mouse = !!save.fset.mouse;
    FM.start(this.fm || 'okul');
    this.show('fhud');
    if (!save.seen.fl2) {
      save.seen.fl2 = 1;
      Store.changed();
      this.toast(
        document.body.classList.contains('touch')
          ? 'Ekranı sürükleyerek etrafına bakabilirsin.'
          : keyTxt(keyOf('help')) + ' tuşu bütün tuşları gösterir. Fareyle sürükleyip etrafa bak.',
      );
    }
  },
  fpause(on) {
    if (!FM.on || FM.done) return;
    GM.paused = on;
    if (on) {
      FS.off();
      $('#fz-d').textContent = FM.a.P.name + ', ' + FMODES.find((m) => m.id === FM.mode).name.toLocaleLowerCase('tr');
      $('#fz-lab').textContent = 'Yazılar: ' + (LT() ? 'Türkçe' : 'Orijinal');
      $('#fz-inv').textContent = 'Kol yönü: ' + (save.fset.inv ? 'yukarı it, burun kalksın' : 'kendine çek, burun kalksın');
      this.show('s-fpause');
    } else this.show('fhud');
  },
  fend(r) {
    FM.on = false;
    FS.off();
    GX.cv.style.filter = '';
    this.show('s-fend');
    $('#fe-t').textContent = r.bad || (r.L.vs < 1.1 ? 'Tereyağı gibi indi' : r.L.s >= 65 ? 'Temiz iniş' : 'İndin');
    const s = $('#fe-st');
    s.innerHTML = r.bad ? '' : STAR.repeat(3);
    [...s.children].forEach((x, i) => {
      if (i < r.st) x.classList.add('y');
    });
    $('#fe-n').textContent = r.bad
      ? r.L
        ? 'Uçak sağlam. Bir dahakine pistin üstüne koy.'
        : 'Kimse zarar görmedi, uçağın hangarda yenisi hazır.'
      : r.st === 3
        ? 'Kusursuz uçuş.'
        : 'Üç yıldız için: yavaş dokun, orta hatta kal, pistin başındaki geniş işaretlere in.';
    const K = $('#fe-kv');
    K.innerHTML = '';
    for (const [a, b] of (all() ? [] : [['Kazandığın para', fmt(r.pay) + ' TL']]).concat(r.K)) K.append(el('span', '', a), el('b', '', b));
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
      s = save.fstat;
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
      ['Uçaklar', PLANES.filter((p) => hasPlane(p.id)).length + ' / ' + PLANES.length],
      ['Motorlar', ENG.filter((e) => hasEng(e.id)).length + ' / ' + ENG.length],
    ])
      K.append(el('span', '', a), el('b', '', b));
    this.board(this.bt || 'top');
    if (sec) $(sec).scrollIntoView({ block: 'start' });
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
      AU.buy();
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
    save.set.gfx = v;
    Store.changed();
    if (GX.ok) this.reload();
  },
  async reload() {
    GX.ok = false;
    FM.on = false;
    FM.engOff();
    try {
      GX.renderer.dispose();
    } catch (e) {
      /* yok */
    }
    GX.cv.remove();
    GX.composer = null;
    GX.dk = 1;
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
    const R = $('#set'),
      sc = R.parentNode.scrollTop;
    R.innerHTML = '';
    const s = save.set,
      F = save.fset,
      cols = [el('div'), el('div')];
    R.append(...cols);
    const card = (i, t) => {
        const c = el('div', 'card');
        c.append(el('h3', '', t));
        cols[i].append(c);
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
        i.oninput = () => {
          s[k] = +i.value;
          AU.applyVol();
          Store.changed();
        };
        f.append(l, i);
        c.append(f);
      },
      AK = [
        [true, 'Açık'],
        [false, 'Kapalı'],
      ];
    const C = card(0, 'Görüntü');
    if (this.sb !== 'fly')
      fld(
        C,
        'Grafik',
        s,
        'gfx',
        [
          ['low', 'Düşük'],
          ['medium', 'Orta'],
          ['high', 'Yüksek'],
          ['ultra', 'Ultra'],
        ],
        (v) => this.setGfx(v),
      );
    else C.append(el('p', 'sm', 'Grafik kalitesi hangardan değiştirilir.'));
    fld(
      C,
      'Çözünürlük',
      s,
      'res',
      [
        [0.6, '%60'],
        [0.8, '%80'],
        [1, '%100'],
      ],
      () => GX.resize(),
    );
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
    const A = card(0, 'Uçuş');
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
    fld(A, 'Kumanda', F, 'pro', [
      [false, 'Kolay'],
      [true, 'Gerçekçi'],
    ]);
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
    const B = card(0, 'Ses');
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
    const D = card(1, 'Tuşlar');
    D.append(el('p', 'sm', 'Değiştirmek için tuşa tıkla, sonra yeni tuşa bas. Esc vazgeçer. Ok tuşları da uçağı yönlendirir.'));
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
        const f = el('div', 'fld'),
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
  back() {
    if (this.cur === 's-set' && this.sb === 'fly') {
      this.kw = null;
      $('#fhud').classList.add('on');
      this.fpause(true);
      return;
    }
    this.kw = null;
    this.home();
  },
};
const ENG_ROW = (E) => [
  ['Güç', epower(E)],
  ['Kuru ağırlık', kgT(E.m)],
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
    b.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg>';
    b.onclick = () => {
      AU.click();
      UI.back();
    };
  }
  on('#in-y', () => UI.hc(true));
  on('#in-n', () => UI.hc(false));
  on('#b-han', () => UI.hangar('pl'));
  on('#b-sch', () => {
    UI.fm = 'okul';
    UI.fly();
  });
  on('#b-plan', () => UI.plan());
  on('#b-brd', () => UI.prof('#brdbox'));
  on('#b-code', () => UI.prof('#codebox'));
  on('#b-prof', () => UI.prof());
  on('#b-set', () => UI.sets('home'));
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
  $('#u-bk').onclick = () => {
    AU.click();
    UI.hangar();
  };
  on('#u-go', () => UI.fly());
  on('#f-pz', () => UI.fpause(true));
  on('#f-cam', () => FM.act('cam'));
  on('#f-syb', () => FM.act('sys'));
  on('#f-skip', () => FM.skip());
  on('#f-ap', () => FM.act('ap'));
  on('#f-tw', () => FM.act('tw'));
  on('#f-fl-b', () => FM.act('flap'));
  on('#f-ge-b', () => FM.act('gear'));
  on('#f-pk', () => FM.act('park'));
  on('#f-au', () => FM.act('auto'));
  on('#f-tx', () => FM.taxi());
  on('#fz-go', () => UI.fpause(false));
  on('#fz-re', () => UI.fly());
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
  on('#fz-out', () => UI.hangar('pl'));
  on('#fe-re', () => UI.fly());
  on('#fe-pl', () => {
    FM.show(save.plane);
    UI.plan();
  });
  on('#fe-ha', () => UI.hangar('pl'));
  on('#hl-x', () => UI.help(false));
  {
    // uçuş kolu, gaz, fren, etrafa bakma
    const K = $('#f-stick'),
      k = K.firstElementChild,
      st = FM.stick,
      mv = (e) => {
        const r = K.getBoundingClientRect(),
          R = r.width * 0.4;
        let x = (e.clientX - r.left - r.width / 2) / R,
          y = (e.clientY - r.top - r.height / 2) / R;
        const l = Math.hypot(x, y);
        if (l > 1) {
          x /= l;
          y /= l;
        }
        k.style.left = 29 + x * 34 + '%';
        k.style.top = 29 + y * 34 + '%';
        const q = (v) => Math.sign(v) * Math.max(0, Math.abs(v) - 0.06) ** 1.35 * 1.09;
        st.x = save.fset.pro ? q(x) : clamp(Math.sign(x) * Math.max(0, Math.abs(x) - 0.06) * 1.2, -1, 1);
        st.y = q(y);
      },
      up = () => {
        st.on = false;
        st.x = st.y = 0;
        k.style.left = k.style.top = '29%';
      };
    K.onpointerdown = (e) => {
      e.preventDefault();
      try {
        K.setPointerCapture(e.pointerId);
      } catch (x) {
        /* yok */
      }
      st.on = true;
      mv(e);
    };
    K.onpointermove = (e) => {
      if (st.on) mv(e);
    };
    K.onpointerup = K.onpointercancel = K.onlostpointercapture = up;
    const H = $('#f-thr');
    let on2 = false;
    const th = (e) => {
      const r = H.getBoundingClientRect();
      let v = clamp((r.bottom - 8 - e.clientY) / (r.height - 24), 0, 1);
      if (v > 0.95) v = 1;
      if (v < 0.04) v = 0;
      if (FM.a) FM.a.thr = v;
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
    hold('#f-rv', 'trv');
    let lk = null;
    const fh = () => FM.active && (FM.on || FM.st === 'hangar');
    addEventListener('pointerdown', (e) => {
      if (fh() && e.target.id === 'gl') {
        lk = { id: e.pointerId, x: e.clientX, y: e.clientY };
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
      if (!lk || lk.id !== e.pointerId) return;
      const dx = e.clientX - lk.x,
        dy = e.clientY - lk.y;
      lk.x = e.clientX;
      lk.y = e.clientY;
      if (FM.st === 'hangar') {
        const o = FM.eo ? FM.eorb : FM.orb;
        o.a += dx * 0.008;
        o.e = clamp(o.e + dy * 0.005, FM.eo ? -0.1 : 0.02, 1.35);
      } else {
        FM.lk.x = clamp(FM.lk.x - dx * 0.005, -2.9, 2.9);
        FM.lk.y = clamp(FM.lk.y + dy * 0.004, -1.1, 1);
      }
    });
    const end = (e) => {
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
        if (FM.st === 'hangar') {
          const o = FM.eo ? FM.eorb : FM.orb;
          o.d = clamp(o.d + e.deltaY * 0.0008, 0.45, 1.8);
        } else FM.zm = clamp((FM.zm || 1) + e.deltaY * 0.0007, 0.4, 1.35);
      },
      { passive: true },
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
    if (e.target.tagName === 'INPUT') return;
    if (UI.kw) {
      e.preventDefault();
      UI.bind(e.code);
      return;
    }
    if (e.ctrlKey || e.metaKey) return;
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
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen)
        document.documentElement.requestFullscreen().catch(() => UI.toast('Tam ekran burada kapalı.'));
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
      if (act === 'hud') {
        $('#fhud').classList.toggle('off');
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
      if (UI.cur === 's-ucus') UI.hangar();
      else if (['s-hangar', 's-prof', 's-set'].includes(UI.cur)) UI.back();
      return;
    }
    if (c === 'Enter' && document.activeElement === document.body) {
      if (UI.cur === 's-home') $('#h-start').click();
      else if (UI.cur === 's-hangar') UI.go();
      else if (UI.cur === 's-ucus') $('#u-go').click();
      else if (UI.cur === 's-fend') UI.fly();
    }
    if (UI.cur === 's-hangar') {
      if (FM.eo && act === 'up') UI.gas(true);
      if (!FM.eo && (c === 'ArrowLeft' || c === 'ArrowRight')) {
        const i = PLANES.findIndex((p) => p.id === UI.pv),
          x = PLANES[(i + (c === 'ArrowRight' ? 1 : PLANES.length - 1)) % PLANES.length];
        UI.pv = x.id;
        UI.me = null;
        if (hasPlane(x.id)) {
          save.plane = x.id;
          Store.changed();
        }
        FM.cmp = false;
        FM.show(x.id);
        UI.han();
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
