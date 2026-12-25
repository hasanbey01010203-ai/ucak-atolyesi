// =====================================================================
//  SAVAŞ EKRANI: ülke seçimi, savaş pilotluğu, uçak ağacı, geliştirme parçaları, ülke savaşı haritası, savaş sonucu
// =====================================================================
// haritadaki renkler: bayraktakiler birbirine çok benzediği için ayrı seçildi
const SVN = { tr: '#cf3340', us: '#3a78d4', gb: '#7f63cc', de: '#77859a', ru: '#bd7031', jp: '#36997f' };
const SVRT = [
  [0, 'Teğmen'],
  [1200, 'Üsteğmen'],
  [4000, 'Yüzbaşı'],
  [9000, 'Binbaşı'],
  [18000, 'Yarbay'],
  [32000, 'Albay'],
  [55000, 'Tuğgeneral'],
  [85000, 'Tümgeneral'],
  [125000, 'Korgeneral'],
  [180000, 'Orgeneral'],
];
const SVA = [0, 800, 1800, 3000, 4500, 6500, 9000]; // ağaçtaki sıraya göre araştırma puanı
const SVM = [120, 220, 360, 560]; // parça kademesine göre puan
// id, ad, koşul açıklaması, koşul (s: kayıt, r: son savaş)
const SVD = [
  ['ilk', 'İlk zafer', 'Bir rakip düşür', (s) => s.st.k >= 1],
  ['as', 'As pilot', 'Toplam 5 rakip düşür', (s) => s.st.k >= 5],
  ['uc', 'Üçlü', 'Tek savaşta 3 rakip düşür', (s) => s.st.en >= 3],
  ['bes', 'Gökyüzü hâkimi', 'Tek savaşta 6 rakip düşür', (s) => s.st.en >= 6],
  ['fuz', 'Füze ustası', 'Füzeyle 10 rakip düşür', (s) => s.st.fz >= 10],
  ['dal', 'Yılmaz', '6. dalgaya ulaş', (s) => s.st.dl >= 6],
  ['saha', 'Fatih', 'Haritada 5 bölge al', (s) => s.st.sk >= 5],
  ['usta', 'Kanat komutanı', '20 savaş kazan', (s) => s.st.w >= 20],
];
const SVB = 'Merkez Ada,Kuzey Geçidi,Demir Burun,Turna Gölü,Bozkır,Mercan Adası,Batı Boğazı,Kartal Yuvası,Çelik Liman,Şafak Ovası,Fırtına Tepesi,Uzun Köprü,Gümüş Körfez,Karaçam,Kutup Üssü,Taş Kule,Rüzgâr Vadisi,Derin Sahil,Beyaz Fener'.split(',');
const SVE = {
  t: 'sv',
  md: 'takim',
  rk: '',
  rz: {},
  // ülke işareti: bir kez çizilir, her yerde resim olarak kullanılır
  im(u) {
    if (!this.rz[u]) {
      const w = u === 'us' ? 512 : 256,
        c = document.createElement('canvas');
      c.width = w;
      c.height = 256;
      ISRT(c.getContext('2d'), u, u === 'gb' ? 2 : 4, 'k');
      this.rz[u] = c.toDataURL();
    }
    return this.rz[u];
  },
  isaret(u, c) {
    const i = el('img', c || 'sv-im');
    i.src = this.im(u);
    i.alt = '';
    return i;
  },
  ap: (n) => fmt(Math.round(n)) + ' AP',
  // ---- savaş pilotu rütbesi
  rut(xp) {
    let i = 0;
    while (i < SVRT.length - 1 && xp >= SVRT[i + 1][0]) i++;
    const n = SVRT[i + 1];
    return { i, ad: SVRT[i][1], k: n ? (xp - SVRT[i][0]) / (n[0] - SVRT[i][0]) : 1, kal: n ? n[0] - xp : 0, son: n ? n[1] : '' };
  },
  ozet() {
    const s = SV.S();
    return s.u ? this.rut(s.xp).ad + ', ' + SULKE[s.u].n : 'Ülkeni seç, savaş pilotu ol';
  },
  Y: () => SULKE[SV.S().u].y,
  // hangarda satılmayan, savaşarak açılan uçak
  kilit(id) {
    return SVU.includes(id) && !this.acik(id);
  },
  // araştırıldı mı: sahip olunan ya da puanı ödenmiş uçak
  acik(id) {
    return hasPlane(id) || !!SV.S().ac[id];
  },
  apB(id) {
    return SVA[this.Y().indexOf(id)] || 0;
  },
  // ülkeye katıl: ilk uçak hediye
  async katil(u) {
    const s = SV.S(),
      ilk = !s.u,
      id = SULKE[u].y[0],
      yeni = !save.planes[id];
    s.u = u;
    s.ac[id] = 1;
    save.planes[id] = true;
    this.hKur();
    Store.changed();
    AU.fanfare();
    this.sec = '';
    if (!SULKE[u].y.includes(save.plane) || ilk) save.plane = id;
    UI.toast(yeni ? SULKE[u].hk + ' sana ' + planeById(id).name + ' verdi.' : SULKE[u].hk + ' saflarındasın.');
    await this.ac('sv');
  },
  // savaşta uçulacak uçak: seçili uçak ağaçta yoksa ağaçtaki en iyi uçağın
  ucak() {
    const Y = this.Y();
    if (Y.includes(save.plane) && hasPlane(save.plane)) return save.plane;
    return [...Y].reverse().find((id) => hasPlane(id)) || Y[0];
  },
  // ---- ekranı aç
  async ac(t) {
    const s = SV.S();
    if (t) this.t = t;
    if (!s.u) this.t = 'ul';
    else this.hKur();
    if (!(await UI.scene())) return;
    const id = s.u ? this.ucak() : save.plane;
    if (s.u && !hasPlane(id)) save.planes[id] = true;
    if (!(await SV.hazir(id))) return;
    save.plane = UI.pv = id;
    if (UI.fm === 'savas') UI.fm = SV.fm0 || 'serbest';
    this.gor(id);
    UI.show('s-sav');
    this.ciz();
    UI.kadraj();
  },
  // uçağı sahnede göster; aynı uçak zaten duruyorsa yeniden kurma
  gor(id) {
    const k = id + ulkeOf(id);
    if (this.gk === k && FM.st === 'hangar' && FM.a && FM.a.id === id && !FM.on) return;
    this.gk = k;
    FM.show(id);
  },
  ciz() {
    odak($('#s-sav'), () => this.ciz2());
  },
  ciz2() {
    const s = SV.S(),
      G = $('#sv-tb'),
      L = $('#sv-l'),
      A = $('#sv-ay'),
      ul = this.t === 'ul';
    G.innerHTML = L.innerHTML = '';
    G.hidden = ul;
    A.hidden = true;
    $('#sv-h').textContent = ul ? (s.u ? 'Ülke değiştir' : 'Savaş pilotu ol') : 'Savaş';
    $('#sv-ap').hidden = !s.u;
    $('#sv-ap').textContent = this.ap(s.ap);
    if (!ul)
      for (const [k, n, ic] of [
        ['sv', 'Savaş', 'ucak'],
        ['hr', 'Cephe', 'harita'],
        ['uc', 'Uçaklar', 'hangar'],
        ['ge', 'Geliştir', 'parca'],
        ['pi', 'Pilot', 'pilot'],
      ]) {
        const b = el('button');
        b.innerHTML = IKON(ic);
        b.append(n);
        b.setAttribute('aria-pressed', this.t === k);
        b.onclick = () => {
          AU.click();
          this.t = k;
          L.scrollTop = 0;
          this.ciz();
        };
        G.append(b);
      }
    this['t_' + this.t](L, s);
    UI.money();
  },
  ayak(yazi, dugme, fn, ok) {
    $('#sv-ay').hidden = false;
    $('#sv-oz').textContent = yazi;
    const b = $('#sv-go');
    b.textContent = dugme;
    b.disabled = ok === false;
    b.onclick = fn;
  },
  // ---- ülke seçimi
  t_ul(L, s) {
    const sec = this.sec || s.u || 'tr',
      G = el('div', 'sv-ul');
    L.append(el('p', 'sm', s.u ? 'Her ülkenin ilk uçağı hediye. Rütben ve puanların seninle gelir.' : 'Katıldığın ülke sana ilk savaş uçağını verir. Savaştıkça yeni uçaklar açılır.'), G);
    for (const u in SULKE) {
      const q = SULKE[u],
        b = el('button'),
        t = el('span');
      b.setAttribute('aria-pressed', sec === u);
      t.append(el('b', '', q.n), el('em', '', 'İlk uçak: ' + planeById(q.y[0]).s), el('em', '', q.y.length + ' uçaklık ağaç'));
      b.append(this.isaret(u), t);
      b.onclick = () => {
        AU.click();
        this.sec = u;
        this.ciz();
      };
      G.append(b);
    }
    this.ayak(SULKE[sec].hk, s.u === sec ? 'Vazgeç' : 'Katıl', () => {
      if (s.u === sec) {
        AU.click();
        this.sec = '';
        this.ac('pi');
      } else this.katil(sec);
    });
  },
  // ---- savaş seçimi
  kart(id) {
    const P = planeById(id),
      g = SVG[id],
      c = el('div', 'sv-uk'),
      t = el('div');
    c.innerHTML = silhouette(P);
    t.append(el('b', '', P.name), el('span', '', g.s + (g.f ? ', ' + (g.f[1] + SV.etki(id).f) + ' × ' + g.f[0] : '')));
    c.append(t);
    return c;
  },
  bas(s) {
    const B = el('div', 'sv-bs'),
      r = this.rut(s.xp),
      t = el('div'),
      i = el('i');
    i.style.setProperty('--q', r.k);
    t.append(el('b', '', r.ad + ' ' + (save.nick || 'Pilot')), el('span', '', r.son ? r.son + ' için ' + fmt(Math.ceil(r.kal)) + ' puan daha' : 'En yüksek rütbedesin'), i);
    B.append(this.isaret(s.u), t);
    return B;
  },
  t_sv(L, s) {
    const id = this.ucak(),
      B = this.bas(s),
      K = this.kart(id),
      d = el('button', 'btn', 'Değiştir');
    d.onclick = () => {
      AU.click();
      this.t = 'uc';
      this.ciz();
    };
    K.append(d);
    L.append(B, K);
    const M = el('div', 'ops sv-md');
    for (const [k, n, a, ic] of [
      ['takim', 'Takım savaşı', 'Takımınla rakip filoya karşı. Üç uçağın var, çok düşüren takım kazanır.', 'pilot'],
      ['duello', 'Düello', 'Teke tek. Üç kez düşüren kazanır.', 'ucak'],
      ['dalga', 'Dalga', 'İki arkadaşınla art arda gelen filolara dayan. Her dalga daha kalabalık.', 'halka'],
      ['cephe', 'Ülke savaşı', 'Haritadan bölge seç, savaş, ülkenin topraklarını büyüt.', 'harita'],
    ]) {
      const b = el('button', 'opt');
      b.innerHTML = IKON(ic);
      b.setAttribute('aria-pressed', this.md === k);
      b.append(el('h3', '', n), document.createTextNode(a));
      b.onclick = () => {
        AU.click();
        if (k === 'cephe') this.t = 'hr';
        else this.md = k;
        this.ciz();
      };
      M.append(b);
    }
    L.append(M);
    const F = el('div', 'fld'),
      R = el('div', 'fld');
    F.append(
      el('span', '', 'Zorluk'),
      UI.seg(
        SVZ.map((z, i) => [i, z.n]),
        s.z,
        (v) => {
          s.z = v;
          Store.changed();
          this.ciz();
        },
      ),
    );
    if (this.rk === s.u) this.rk = '';
    R.append(
      el('span', '', 'Rakip'),
      UI.seg([['', 'Rastgele'], ...Object.keys(SULKE).filter((u) => u !== s.u).map((u) => [u, SULKE[u].n.split(' ')[0]])], this.rk, (v) => {
        this.rk = v;
        this.ciz();
      }),
    );
    L.append(F, R);
    this.ayak(planeById(id).name + ' ile ' + { takim: 'takım savaşı', duello: 'düello', dalga: 'dalga' }[this.md], 'Savaşa gir', () => {
      const O = Object.keys(SULKE).filter((u) => u !== s.u);
      this.gir({ m: this.md, u: this.rk || O[Math.floor(Math.random() * O.length)] });
    });
  },
  async gir(c) {
    const b = $('#sv-go');
    if (b.disabled) return;
    b.disabled = true;
    AU.click();
    this.gk = '';
    try {
      await SV.basla(Object.assign({ id: this.ucak() }, c));
    } finally {
      b.disabled = false;
    }
  },
  // ---- uçak ağacı
  t_uc(L, s) {
    const Y = this.Y(),
      id = this.ucak();
    let kd = 0;
    Y.forEach((x, i) => {
      const P = planeById(x),
        t = SVK[x],
        var_ = hasPlane(x),
        ac = this.acik(x),
        once = i ? Y[i - 1] : '',
        sira = !once || this.acik(once),
        b = el('button', 'it sv-u' + (x === id ? ' eq' : '') + (ac || sira ? '' : ' kl'));
      if (t !== kd) L.append(el('h3', 'lab', ['Pervaneliler', 'İlk jetler', 'Ses üstü jetler', 'Dördüncü nesil ve ötesi'][t - 1]));
      kd = t;
      b.innerHTML = silhouette(P);
      b.append(
        el('b', '', P.name),
        el('span', 'sm', SVG[x].s + (SVG[x].f ? ', ' + SVG[x].f[1] + ' füze' : '') + ', ' + fmt(P.top) + ' km/sa'),
        el('span', 'pr' + (x === id ? ' ok' : var_ || sira ? '' : ' no'), x === id ? 'Seçili' : var_ ? 'Seç' : ac ? fmt(P.price) + ' TL' : this.ap(this.apB(x))),
      );
      b.onclick = async () => {
        AU.click();
        if (var_) {
          if (!(await SV.hazir(x)) || UI.cur !== 's-sav') return;
          save.plane = UI.pv = x;
          UI.dirty = 1;
          Store.changed();
          this.gor(x);
          this.ciz();
        } else if (ac) {
          UI.buy(P.price, () => {
            save.planes[x] = true;
            save.plane = UI.pv = x;
            UI.dirty = 1;
            AU.fanfare();
            UI.toast(P.name + ' artık senin.');
            SV.hazir(x).then((ok) => {
              if (!ok || UI.cur !== 's-sav') return;
              this.gor(x);
              this.ciz();
            });
          });
        } else if (!sira) {
          AU.deny();
          UI.toast('Önce ' + planeById(once).name + ' uçağını araştır.');
        } else if (s.ap < this.apB(x)) {
          AU.deny();
          UI.toast(this.ap(this.apB(x) - s.ap) + ' daha lazım. Savaşlarda araştırma puanı kazanırsın.');
        } else {
          s.ap -= this.apB(x);
          s.ac[x] = 1;
          Store.changed();
          AU.buy();
          UI.toast(P.name + ' araştırıldı. Şimdi ' + fmt(P.price) + ' TL ile alabilirsin.');
          this.ciz();
        }
      };
      L.append(b);
    });
    L.append(el('p', 'sm', 'Önce araştırma puanıyla (AP) açılır, sonra parayla alınır. İkisini de savaşta kazanırsın.'));
  },
  // ---- uçak geliştirme
  veri(id, e) {
    const P = planeById(id),
      g = SVG[id],
      T = P.jt === 0 || P.P ? P.P / 9 : (P.ab || 0) + P.T,
      n = P.n * e.n,
      vc = P.vs * Math.sqrt(n) * 1.05;
    return [
      Math.round(P.top * Math.cbrt(e.k / e.cd)),
      T * e.k,
      ((9.81 * Math.sqrt(n * n - 1)) / vc / RAD) * Math.sqrt(e.cl),
      g.n * g.d * e.d,
      g.c / e.h,
    ];
  },
  t_ge(L, s) {
    const id = this.ucak(),
      t = SVK[id],
      e = SV.etki(id),
      m = obj(s.m[id]),
      bos = { cd: 1, k: 1, h: 1, d: 1, n: 1, cl: 1 },
      A = this.veri(id, bos),
      N = this.veri(id, e),
      X = SAVASCI.filter((x) => SVK[x] === t).map((x) => this.veri(x, { cd: 0.92, k: 1.28, h: 0.74, d: 1.29, n: 1.1, cl: 1.05 })),
      B = el('div', 'sv-vr');
    L.append(this.kart(id));
    ['Hız', 'Tırmanış', 'Dönüş', 'Ateş gücü', 'Dayanıklılık'].forEach((n, i) => {
      const M = Math.max(...X.map((x) => x[i])),
        w = el('div'),
        u = el('u'),
        a = N[i] / A[i] - 1;
      u.style.setProperty('--a', A[i] / M);
      u.style.setProperty('--b', N[i] / M);
      w.append(el('span', '', n), u, el('b', '', a > 0.004 ? '+%' + Math.round(a * 100) : '–'));
      B.append(w);
    });
    L.append(B);
    for (let k = 1; k <= 4; k++) {
      const O = SVP.filter((p) => p[1] === k),
        on = k === 1 || SVP.filter((p) => p[1] === k - 1 && m[p[0]]).length >= 2,
        G = el('div', 'sv-pr');
      L.append(el('h3', 'lab', k + '. kademe' + (on ? '' : ': önce ' + (k - 1) + '. kademeden iki parça tak')), G);
      for (const [q, , n, a] of O) {
        const f = Math.round((SVM[k - 1] * (0.55 + 0.45 * t)) / 10) * 10,
          tk = !!m[q],
          b = el('button', (tk ? 'tk' : '') + (on ? '' : ' kl'));
        b.append(el('b', '', n), el('span', '', a), el('em', '', tk ? 'Takılı' : this.ap(f)));
        b.setAttribute('aria-pressed', tk);
        b.onclick = () => {
          if (tk) return;
          if (!on) {
            AU.deny();
            return UI.toast('Önce ' + (k - 1) + '. kademeden iki parça tak.');
          }
          if (!all() && s.ap < f) {
            AU.deny();
            return UI.toast(this.ap(f - s.ap) + ' daha lazım. Savaşlarda araştırma puanı kazanırsın.');
          }
          if (!all()) s.ap -= f;
          (s.m[id] = obj(s.m[id]))[q] = 1;
          UI.dirty = 1;
          Store.changed();
          AU.buy();
          this.ciz();
        };
        G.append(b);
      }
    }
  },
  // ---- pilot
  t_pi(L, s) {
    const T = s.st,
      K = el('div', 'sayi');
    L.append(this.bas(s));
    for (const [a, b] of [
      [fmt(T.k), 'Düşürülen rakip'],
      [T.d ? (T.k / T.d).toFixed(1).replace('.', ',') : fmt(T.k), 'Kayıp başına düşürme'],
      [fmt(T.w) + ' / ' + fmt(T.w + T.l), 'Kazanılan savaş'],
      [fmt(T.en), 'Tek savaşta en çok'],
      [fmt(T.fz), 'Füzeyle düşürme'],
      [T.dl ? T.dl + '. dalga' : '–', 'En uzun direniş'],
    ]) {
      const d = el('div');
      d.append(el('b', '', a), el('span', '', b));
      K.append(d);
    }
    L.append(K, el('h3', 'lab', 'Madalyalar'));
    const M = el('div', 'sv-ml');
    for (const [k, n, a] of SVD) {
      const d = el('div', s.md[k] ? 'on' : '');
      d.innerHTML = '<svg viewBox="0 0 40 52" aria-hidden="true"><path d="M9 1h22l-6 20H15z"/><circle cx="20" cy="35" r="14"/><path class="y" d="m20 26 2.700 5.700 6.200.8-4.500 4.300 1.100 6.200-5.500-3-5.500 3 1.100-6.200-4.500-4.300 6.200-.8z"/></svg>';
      const t = el('span');
      t.append(el('b', '', n), el('em', '', a));
      d.append(t);
      M.append(d);
    }
    L.append(M, el('h3', 'lab', 'Kumanda'));
    for (const [n, k, O] of [
      ['Bilgisayarda uçuş', 'fare', [[1, 'Fareyle nişan'], [0, 'W A S D']]],
      ['Telefonda nişan yardımı', 'yrd', [[1, 'Açık'], [0, 'Kapalı']]],
    ]) {
      const f = el('div', 'fld');
      f.append(
        el('span', '', n),
        UI.seg(O, s[k] === 0 ? 0 : 1, (v) => {
          s[k] = v;
          Store.changed();
          this.ciz();
        }),
      );
      L.append(f);
    }
    const d = el('button', 'btn', 'Ülke değiştir');
    d.style.cssText = 'width:100%;margin-top:18px';
    d.onclick = () => {
      AU.click();
      this.t = 'ul';
      this.ciz();
    };
    L.append(d);
  },
  // =========================== ülke savaşı haritası
  HX: (() => {
    const D = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]],
      L = [[0, 0], ...D];
    D.forEach((d, i) => {
      const e = D[(i + 1) % 6];
      L.push([d[0] * 2, d[1] * 2], [d[0] + e[0], d[1] + e[1]]);
    });
    return L; // 0 merkez, 1-6 iç halka, 7-18 dış halka
  })(),
  HU: ['tr', 'gb', 'de', 'ru', 'us', 'jp'],
  kom(a, b) {
    const p = this.HX[a],
      q = this.HX[b],
      x = p[0] - q[0],
      y = p[1] - q[1];
    return Math.max(Math.abs(x), Math.abs(y), Math.abs(x + y)) === 1;
  },
  baskent(u) {
    return 7 + this.HU.indexOf(u) * 2;
  },
  hKur(zor) {
    const s = SV.S(),
      h = s.hr;
    if (zor || !Array.isArray(h.o) || h.o.length !== 19 || h.o.some((u) => u && !SULKE[u])) {
      const o = [''];
      for (let i = 0; i < 6; i++) {
        o[1 + i] = this.HU[i];
        o[7 + i * 2] = o[8 + i * 2] = this.HU[i];
      }
      s.hr = { n: Math.max(1, num(h.n, 1) | 0), o, sl: null, g: [] };
    }
    const q = s.hr;
    if (!Array.isArray(q.g)) q.g = [];
    if (s.u && !q.o.includes(s.u)) q.o[this.baskent(s.u)] = s.u;
    if (q.sl && (!SULKE[q.sl.u] || q.o[q.sl.h] !== s.u)) q.sl = null;
    return q;
  },
  // o ülkenin saldırabileceği bölgeler
  sinir(o, u, f) {
    const L = [];
    o.forEach((x, i) => {
      if (x !== u && f(x) && o.some((y, j) => y === u && this.kom(i, j))) L.push(i);
    });
    return L;
  },
  // savaştan sonra öteki ülkeler oynar
  tur() {
    const s = SV.S(),
      h = s.hr,
      o = h.o,
      r = (L) => L[Math.floor(Math.random() * L.length)],
      A = this.HU.filter((u) => u !== s.u);
    for (let i = 0; i < 2; i++) {
      const u = r(A.filter((x) => o.includes(x))),
        L = u ? this.sinir(o, u, (x) => x !== s.u) : [];
      if (L.length && Math.random() < 0.55) {
        const k = r(L);
        h.g.unshift(SULKE[u].n + ', ' + SVB[k] + ' bölgesini aldı.');
        o[k] = u;
      }
    }
    if (h.sl) {
      if (--h.sl.t <= 0) {
        if (o.filter((x) => x === s.u).length > 1) {
          o[h.sl.h] = h.sl.u;
          h.g.unshift(SVB[h.sl.h] + ' savunulmadı, ' + SULKE[h.sl.u].n + ' aldı.');
        }
        h.sl = null;
      }
    } else if (Math.random() < [0.25, 0.4, 0.55][s.z]) {
      const u = r(A.filter((x) => this.sinir(o, x, (y) => y === s.u).length));
      if (u) {
        h.sl = { h: r(this.sinir(o, u, (y) => y === s.u)), u, t: 2 };
        h.g.unshift(SULKE[u].n + ', ' + SVB[h.sl.h] + ' bölgene saldırıyor!');
      }
    }
    h.g.length = Math.min(4, h.g.length);
    // sezon sonu
    for (const u of this.HU)
      if (o.filter((x) => x === u).length >= 12) {
        const n = h.n;
        if (u === s.u) {
          s.ap += 2500;
          save.money += 60000;
        }
        this.hKur(1);
        s.hr.n = n + 1;
        s.hr.g = [n + '. sezonu ' + SULKE[u].n + ' kazandı. Harita yeniden kuruldu.'];
        return u === s.u ? n + '. sezonu ülken kazandı: 60.000 TL ve 2.500 AP ödül' : n + '. sezonu ' + SULKE[u].n + ' kazandı.';
      }
    return '';
  },
  t_hr(L, s) {
    const h = this.hKur(),
      o = h.o,
      H = this.sinir(o, s.u, () => true),
      S = 58,
      N = (t, a) => {
        const e = document.createElementNS('http://www.w3.org/2000/svg', t);
        for (const k in a) e.setAttribute(k, a[k]);
        return e;
      },
      W = N('svg', { viewBox: '-262 -238 524 476', class: 'sv-hr', role: 'group', 'aria-label': 'Cephe haritası' });
    if (this.hs == null || !(H.includes(this.hs) || (h.sl && h.sl.h === this.hs))) this.hs = h.sl ? h.sl.h : H.length ? H[0] : null;
    const say = o.filter((x) => x === s.u).length,
      B = el('div', 'sv-cp');
    B.append(el('b', '', h.n + '. sezon'), el('span', '', SULKE[s.u].n + ' ' + say + ' bölge, zafer için 12'));
    const kpt = (r) => Array.from({ length: 6 }, (_, i) => [Math.sin((i * TAU) / 6) * r, Math.cos((i * TAU) / 6) * r].map((v) => v.toFixed(1)).join()).join(' ');
    o.forEach((u, i) => {
      const [q, r] = this.HX[i],
        x = S * Math.sqrt(3) * (q + r / 2),
        y = S * 1.5 * r,
        sal = H.includes(i),
        sv = h.sl && h.sl.h === i,
        g = N('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})`, class: (u === s.u ? 'biz ' : '') + (sal ? 'sal ' : '') + (sv ? 'sv ' : '') + (this.hs === i ? 'sec' : '') });
      g.append(N('polygon', { points: kpt(S - 2), fill: u ? SVN[u] : '#24344f', class: 'z' }));
      if (u) {
        const im = N('image', { href: this.im(u), x: u === 'us' ? -34 : -17, y: -35, width: u === 'us' ? 68 : 34, height: 34 });
        g.append(im);
      }
      const T = SVB[i].split(' ');
      T.forEach((w, k) => {
        const t = N('text', { x: 0, y: (T.length > 1 ? 15 : 22) + k * 14 + (u ? 0 : -14) });
        t.textContent = SV.ad(w);
        g.append(t);
      });
      if (this.baskent(u || 'tr') === i && u) g.append(N('path', { d: 'M-9-49 0-55l9 6v4H-9z', fill: '#fff' }));
      if (sal || sv) {
        g.append(N('polygon', { points: kpt(S - 6), class: 'k' }));
        g.setAttribute('role', 'button');
        g.setAttribute('tabindex', '0');
        g.setAttribute('aria-label', SV.ad(SVB[i]) + ', ' + (u ? SV.ad(SULKE[u].n) : SV.ad('boş bölge')));
        const f = () => {
          AU.click();
          this.hs = i;
          this.ciz();
        };
        g.addEventListener('click', f);
        g.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), f()));
      }
      W.append(g);
    });
    // seçili bölge en üstte dursun, çerçevesi kapanmasın
    const c = W.querySelector('.sec');
    if (c) W.append(c);
    L.append(B, W);
    if (c && innerHeight < 500) L.scrollTop = Math.max(0, c.getBoundingClientRect().top - L.getBoundingClientRect().top + L.scrollTop - 40);
    if (h.g.length) {
      const G = el('div', 'sv-hb');
      for (const g of h.g.slice(0, 3)) G.append(el('p', '', g));
      L.append(G);
    }
    const i = this.hs;
    if (i == null) return this.ayak('Saldırılacak bölge yok', 'Bekle', () => 0, false);
    const sv = h.sl && h.sl.h === i,
      u = sv ? h.sl.u : o[i] || this.HU.filter((x) => x !== s.u)[(i + h.n) % 5];
    this.ayak(SVB[i] + (sv ? ' saldırı altında' : ', rakip ' + SULKE[u].n), sv ? 'Savun' : 'Saldır', () => this.gir({ m: 'takim', u, hx: i, sv: sv ? 1 : 0, hf: 10 + (this.baskent(o[i] || 'xx') === i ? 3 : 0) }));
  },
  // =========================== savaş sonucu
  odul(k, yarim) {
    const s = SV.S(),
      R = SV.ri,
      c = SV.cfg,
      b = SV.ben,
      T = s.st,
      t = SVK[b.id],
      r0 = this.rut(s.xp);
    if (!yarim) R.ap += (c.m === 'dalga' ? 40 : k > 0 ? (c.m === 'duello' ? 170 : 240) : k < 0 ? 60 : 110) * (0.7 + 0.3 * t) * SV.z.o;
    const ap = Math.round(R.ap),
      hx = c.hx != null && !yarim,
      gl = hx ? s.hr.o.filter((x) => x === s.u).length * 300 : 0,
      para = Math.round((ap * 9) / 50) * 50 + gl;
    s.ap += ap;
    s.xp += ap;
    T.k += R.k;
    T.d += R.ol;
    T.as += R.as;
    T.fz += R.fz;
    T.en = Math.max(T.en, R.k);
    if (c.m === 'dalga') T.dl = Math.max(T.dl, SV.dg);
    else if (!yarim && k) T[k > 0 ? 'w' : 'l']++;
    save.money += para;
    const o = { k, ap, para, r0, r1: this.rut(s.xp), md: [], not: '' };
    if (hx) {
      const h = s.hr,
        n = SVB[c.hx];
      if (k > 0) {
        T.sk++;
        if (c.sv) h.sl = null;
        else h.o[c.hx] = s.u;
        o.not = n + (c.sv ? ' bölgesini savundun.' : ' artık ülkenin.');
      } else if (c.sv) {
        h.sl.t = 0;
        o.not = n + ' savunması çöktü.';
      } else o.not = n + ' alınamadı.';
      o.not = this.tur() || o.not;
    }
    if (o.r1.i > o.r0.i) {
      o.rp = o.r1.i * 5000;
      save.money += o.rp;
    }
    for (const [m, n, , f] of SVD)
      if (!s.md[m] && f(s)) {
        s.md[m] = 1;
        o.md.push(n);
      }
    Store.changed();
    return o;
  },
  sonuc() {
    const k = SV.kz,
      c = SV.cfg,
      R = SV.ri,
      dg = SV.dg,
      o = this.odul(k),
      dal = c.m === 'dalga';
    FM.on = false;
    FM.done = true;
    FS.off();
    GX.cv.style.filter = '';
    document.body.classList.remove('nisan');
    UI.kart();
    UI.show('s-svs');
    const S = $('#s-svs');
    S.classList.toggle('kotu', k < 0 && !dal);
    $('#sn-t').textContent = dal ? dg + '. dalgaya ulaştın' : k > 0 ? 'Zafer' : k < 0 ? 'Yenilgi' : 'Berabere';
    $('#sn-n').textContent = o.not || (dal ? 'Bir dahakine daha ileri.' : SULKE[SV.ben.u].n + ' ' + SV.sk[0] + ', ' + SULKE[c.u].n + ' ' + SV.sk[1]);
    const P = $('#sn-p');
    P.innerHTML = '';
    for (const [n, v, f] of [
      ['Araştırma puanı', o.ap, (x) => '+' + fmt(x) + ' AP'],
      ['Para', o.para, (x) => '+' + fmt(x) + ' TL'],
    ]) {
      const d = el('div'),
        b = el('b', '', f(0));
      d.append(el('span', '', n), b);
      P.append(d);
      setTimeout(() => UI.cur === 's-svs' && say(b, v, f, 1100, 0), AZ.matches ? 0 : 350);
    }
    const K = $('#sn-k');
    K.innerHTML = '';
    for (const [a, b] of [
      ['Düşürdüğün', R.k],
      ['Asist', R.as],
      ['Füzeyle', R.fz],
      ['Kaybettiğin uçak', R.ol],
      ['Verdiğin hasar', fmt(Math.round(R.dl))],
    ])
      if (a !== 'Füzeyle' || SVG[SV.ben.id].f) K.append(el('span', '', a), el('b', '', String(b)));
    const r = $('#sn-r');
    r.innerHTML = '';
    const i = el('i');
    i.style.setProperty('--q', o.r1.i > o.r0.i ? 0 : o.r0.k);
    r.append(el('b', '', o.r1.ad), el('span', '', o.r1.son ? o.r1.son + ' için ' + fmt(Math.ceil(o.r1.kal)) + ' puan' : 'En yüksek rütbe'), i);
    setTimeout(() => i.style.setProperty('--q', o.r1.k), 500);
    if (o.rp) r.prepend(el('em', '', 'Terfi ettin: ' + o.r1.ad + ', +' + fmt(o.rp) + ' TL'));
    if (o.md.length) r.append(el('em', '', 'Yeni madalya: ' + o.md.join(', ')));
    if (o.rp || o.md.length) setTimeout(() => UI.cur === 's-svs' && AU.fanfare(), 900);
    $('#sn-re').textContent = c.hx != null ? 'Haritaya dön' : 'Tekrar savaş';
    UI.money();
  },
  // savaşın ortasında çıkış: kazanılan puan yanmaz
  cik() {
    if (SV.on && !SV.bit && (SV.ri.ap > 0 || SV.ri.ol)) {
      const o = this.odul(0, 1);
      if (o.ap) UI.toast('Savaştan çıktın: +' + fmt(o.ap) + ' AP, +' + fmt(o.para) + ' TL');
    }
    const c = SV.cfg;
    this.ac(c && c.hx != null ? 'hr' : 'sv');
  },
};
SV.sonuc = () => SVE.sonuc();
{
  const t = UI.tekrar,
    f = UI.fpause,
    y = UI.help;
  // savaştayken tuş listesi savaşın tuşlarını gösterir
  UI.help = function (on) {
    y.call(this, on);
    for (const m of document.querySelectorAll('#hlp .ipk, #hlp .sm')) m.hidden = SV.on;
    if (!on || !SV.on) return;
    const L = $('#hl-l'),
      c = el('div'),
      k = el('div', 'kv sv-kv');
    for (const [a, b] of [...SV.tuslar(), ['Ok tuşları', 'elle uçuş'], ['Tekerlek', 'gaz'], ['P', 'duraklat']]) k.append(el('span', '', b[0].toLocaleUpperCase('tr') + b.slice(1)), el('b', '', a));
    c.append(el('h3', '', 'Savaş tuşları'), k);
    L.innerHTML = '';
    L.append(c);
  };
  UI.tekrar = function () {
    if (FM.mode === 'savas' && SV.cfg) SV.basla(Object.assign({}, SV.cfg));
    else t.call(this);
  };
  UI.fpause = function (on) {
    f.call(this, on);
    const s = SV.on;
    $('#fz-tk').hidden = s;
    $('#fz-re').hidden = s && SV.cfg.hx != null;
    $('#fz-out').lastChild.textContent = s ? 'Savaştan çık' : 'Hangara dön';
    if (s) $('#fz-tel').hidden = true;
  };
}
SVE.bagla = () => {
  const on = (q, f) =>
    $(q).addEventListener('click', () => {
      AU.click();
      f();
    });
  on('#b-sav', () => SVE.ac('sv'));
  on('#sn-re', () => (SV.cfg.hx != null ? SVE.ac('hr') : SV.basla(Object.assign({}, SV.cfg))));
  on('#sn-ge', () => SVE.ac('ge'));
  on('#sn-sv', () => SVE.ac(SV.cfg.hx != null ? 'hr' : 'sv'));
  on('#sn-ha', () => UI.hangar('pl'));
};
SVE.bagla();
