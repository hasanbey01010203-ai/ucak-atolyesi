// =====================================================================
//  KARİYER: kendi havayolun; yolcu ve kargo işleri, filo, bakım, hangar, itibar, uçuş defteri
// =====================================================================
// motorun dayanıklılığı: art yakıcı yıpratır, türboprop ve elektrik uzun ömürlüdür
function engDay(E) {
  const t = E.k === 'e' ? 1.25 : E.k === 't' ? 1.15 : E.k === 'j' ? (E.ab ? 0.75 : 1 + Math.min(0.2, (E.bpr || 0) * 0.02)) : 0.9,
    y = E.k === 'j' ? (E.ab || E.kN) / E.m : E.kW / E.m; // hafifliğe göre çok güçlü motor çabuk yorulur
  return clamp(t * (1 - clamp(y / (E.k === 'j' ? 0.09 : 6) - 0.7, 0, 0.6) * 0.25), 0.55, 1.3);
}
const SRL = [
  '<path d="M4 34 24 6l20 28-20-9z"/>',
  '<circle cx="24" cy="24" r="17" fill="none" stroke-width="5"/><path d="M8 30c12 2 22-4 30-18-2 16-14 24-30 18z"/>',
  '<path d="M24 4l6 14 15 1-12 10 4 15-13-8-13 8 4-15L3 19l15-1z"/>',
  '<path d="M5 14h26l12 10-12 10H5l9-10z"/>',
  '<path d="M24 44C10 34 6 22 10 6c8 4 12 9 14 17C26 15 30 10 38 6c4 16 0 28-14 38z"/>',
  '<path d="M4 12h40L28 24l16 12H4l16-12z"/>',
];
const SRK = ['#e50f24', '#1f6fe5', '#0fa3a3', '#2f9e55', '#e8701a', '#7a3fd1', '#111a2e', '#dfe5ee'];
const SR = {
  t: 'is',
  akt: null,
  S() {
    const s = (save.sir = obj(save.sir));
    s.ad = typeof s.ad === 'string' ? s.ad.replace(/[\u0000-\u001f<>]/g, '').slice(0, 18) : '';
    s.logo = clamp(num(s.logo, 0) | 0, 0, SRL.length - 1);
    s.renk = clamp(num(s.renk, 0) | 0, 0, SRK.length - 1);
    s.itb = clamp(num(s.itb, 10), 0, 100);
    s.hl = clamp(num(s.hl, 0) | 0, 0, 3);
    s.is = Math.max(0, num(s.is, 0) | 0);
    s.kz = Math.max(0, num(s.kz, 0));
    s.d = obj(s.d);
    if (!Array.isArray(s.uc)) s.uc = [];
    s.uc = s.uc.filter((x) => x && typeof x === 'object').slice(0, 25);
    s.no = num(s.no, 1) | 0;
    return s;
  },
  dur(id) {
    return clamp(num(obj(obj(save.sir).d)[id], 100), 0, 100);
  },
  // bakımsız uçağın gücü %15'e kadar düşer
  guc(id) {
    return 1 - Math.max(0, 70 - this.dur(id)) * 0.00215;
  },
  tamir(id) {
    return Math.round((((100 - this.dur(id)) / 100) * (800 + planeById(id).price * 0.02) * (1 - 0.15 * this.S().hl)) / 10) * 10;
  },
  hangarP: (l) => [25000, 90000, 260000][l],
  ozet() {
    const s = this.S();
    return s.ad ? s.ad + ', itibar ' + Math.round(s.itb) : 'Kendi havayolunu kur';
  },
  logo(c) {
    const s = this.S();
    return '<svg class="' + (c || 'sr-lg') + '" viewBox="0 0 48 48" aria-hidden="true" style="fill:' + SRK[s.renk] + ';stroke:' + SRK[s.renk] + '">' + SRL[s.logo] + '</svg>';
  },
  // ---- iş panosu: seçili uçağın menziline ve itibara göre; her uçuştan sonra yenilenir, istenirse hemen
  isler() {
    const s = this.S(),
      P = planeById(save.plane),
      d = HR.dep(),
      k = [s.no, save.plane, d.ic, s.hl].join();
    if (this.ik === k) return this.il;
    let h = 7;
    for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const r = mulberry32(h),
      m = P.heli ? 700 : (HR.hiz[save.plane] || [800, 5000])[1] * 0.95,
      Y = HR.L.filter((a) => a !== d && HR.dist(d, a) < m && (a.sz > 0 || P.L < 16)),
      hv = ['acik', 'sakin', 'sakin', 'kapali', 'yagmur', 'ruzgar', 'sis', 'kar', 'firtina'],
      st = ['safak', 'gun', 'gun', 'aksam', 'gece'],
      L = [];
    for (let i = 0; i < 4 + s.hl && Y.length; i++) {
      const a = Y.splice(Math.floor(r() * Y.length), 1)[0],
        yolcu = P.pax > 1 && !MIL(P.id) && r() < 0.6,
        o = 45 + Math.round(r() * 11) * 5,
        w = hv[Math.floor(r() * (s.itb > 25 ? 9 : 6))],
        km = HR.dist(d, a),
        n = Math.max(1, Math.round((P.pax * o) / 100)),
        kg = Math.round((P.pl * o) / 100 / 10) * 10,
        itb = i < 2 ? 0 : Math.round((i - 1) * 12 + r() * 10);
      L.push({
        tip: yolcu ? 'y' : 'k',
        a,
        o,
        n,
        kg,
        wx: WX[w] ? w : 'sakin',
        tod: st[Math.floor(r() * 5)],
        km,
        itb,
        en: yolcu ? 60 : 55,
        pay: Math.round(((2600 + (yolcu ? n * 75 : Math.min(26000, kg * 0.7)) + Math.sqrt(km) * 75) * (1 + itb / 90) * (WX[w] ? WX[w].p || 1 : 1)) / 50) * 50,
      });
    }
    this.ik = k;
    return (this.il = L);
  },
  basla(j) {
    const id = save.plane;
    if (this.dur(id) < 25) {
      AU.deny();
      UI.toast('Uçak çok yıpranmış. Önce Filo bölümünde bakım yaptır.');
      return;
    }
    HR.set(HR.dep().ic, j.a.ic);
    if (!UI.hv0) UI.hv0 = [save.fset.wx, save.fset.tod]; // iş bitince menü yine oyuncunun havasına döner
    save.fset.wx = j.wx;
    save.fset.tod = j.tod;
    setFit(id, 'load', j.o);
    this.bek = j;
    UI.pv = id;
    UI.fm = 'sefer';
    UI.go();
    if (UI.cur !== 'fhud') this.bek = null;
  },
  // ---- uçuş sonu
  bitti(r, o) {
    const s = this.S(),
      id = FM.a.id,
      ok = !r.bad,
      L = r.L,
      j = this.akt;
    if (FM.mode === 'okul') return;
    if (s.ad || j) {
      const y =
        ((ok ? 2.5 + FM.ft / 240 : r.soft ? 8 : 26) + Math.max(0, ((L && L.vs) || 0) - 1.6) * 5 + Math.max(0, (FM.a.gp || 1) - (MIL(id) ? 7 : 2.5)) * 1.5) /
        engDay(FM.a.rig.E);
      s.d[id] = Math.round(clamp(this.dur(id) - y * (1 - 0.15 * s.hl), 5, 100) * 10) / 10;
    }
    this.akt = null;
    if (!j) return;
    if (ok && L && L.s >= j.en) {
      const f = PLANES.filter((p) => p.id !== id && save.planes[p.id] && this.dur(p.id) > 30),
        g = f.reduce((q, p) => q + Math.min(5000, 400 + p.price * 0.0035), 0),
        w = Math.round(j.pay * (0.75 + L.s / 400) * (1 + s.itb / 250));
      o.pay += w + Math.round(g);
      o.K.push([j.tip === 'y' ? 'Yolcu taşıma işi' : 'Kargo işi', '+' + fmt(w) + ' TL']);
      if (g) o.K.push(['Filodaki öteki uçakların kazancı', '+' + fmt(Math.round(g)) + ' TL']);
      s.itb = clamp(s.itb + 2 + (L.s - 60) / 15 + (j.tip === 'y' ? (FM.a.comp - 70) / 30 : 0), 0, 100);
      s.is++;
      s.kz += w + g;
      this.not = 'İş tamam: +' + fmt(w + Math.round(g)) + ' TL, itibar ' + Math.round(s.itb);
    } else {
      s.itb = clamp(s.itb - (r.bad && !r.soft ? 8 : 3), 0, 100);
      this.not = r.bad ? 'İş yarım kaldı, itibar ' + Math.round(s.itb) : 'Müşteri en az ' + j.en + ' puanlık iniş istiyordu. İtibar ' + Math.round(s.itb);
    }
    s.no++;
  },
  defter(r) {
    const s = this.S(),
      m = r.m;
    s.uc.unshift({ t: Date.now(), u: r.ucak, r: m === 'sefer' ? HR.dep().ia + ' → ' + HR.arr().ia : (FMODES.find((x) => x.id === m) || { name: 'Görev' }).name, p: r.bad ? -1 : r.L ? r.L.s : 0, w: r.pay | 0, f: Math.round(r.sure) });
    s.uc.length = Math.min(25, s.uc.length);
    Store.changed();
  },
  // ---- ekran
  ac(t) {
    if (t) this.t = t;
    if (!this.S().ad) this.t = 'kim';
    UI.show('s-sir');
    this.ciz();
  },
  ciz() {
    odak($('#s-sir'), () => this.ciz2());
  },
  ciz2() {
    const s = this.S(),
      G = $('#sr-tb'),
      L = $('#sr-l');
    $('#sr-h').textContent = s.ad || 'Kariyer';
    G.innerHTML = L.innerHTML = '';
    for (const [k, n, ic] of [
      ['is', 'İşler', 'sefer'],
      ['fi', 'Filo', 'hangar'],
      ['ge', 'Gelişim', 'parca'],
      ['de', 'Defter', 'plan'],
      ['kim', 'Kimlik', 'pilot'],
    ]) {
      const b = el('button');
      b.innerHTML = IKON(ic);
      b.append(n);
      b.setAttribute('aria-pressed', this.t === k);
      b.onclick = () => {
        if (!s.ad && k !== 'kim') {
          AU.deny();
          UI.toast('Önce şirketine bir ad ver.');
          return;
        }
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
  t_is(L, s) {
    const P = planeById(save.plane),
      B = el('div', 'sr-b');
    B.innerHTML = this.logo();
    const q = el('div');
    q.append(el('b', '', P.name + ' ile işler'), el('span', '', HR.dep().city + ' çıkışlı. Bakım durumu %' + Math.round(this.dur(P.id))));
    const y = el('button', 'btn', 'Yenile');
    y.onclick = () => {
      AU.click();
      s.no++;
      Store.changed();
      this.ciz();
    };
    B.append(q, y);
    L.append(B);
    const I = this.isler();
    if (!I.length) L.append(el('p', 'vd', 'Bu uçağın menzilinde iş yok. Filo bölümünden başka uçak seç.'));
    for (const j of I) {
      const kl = s.itb < j.itb,
        b = el('button', 'it sr-i' + (kl ? ' kl' : ''));
      b.innerHTML = IKON(j.tip === 'y' ? 'pilot' : 'yuk');
      b.append(
        el('b', '', j.a.city),
        el('span', 'sm', (j.tip === 'y' ? j.n + ' yolcu' : kgT(j.kg) + ' kargo') + ' · ' + fmt(j.km) + ' km · ' + WX[j.wx].n + ', ' + FTHEME[j.tod].name.toLocaleLowerCase('tr')),
        el('span', 'pr', kl ? 'İtibar ' + j.itb : fmt(j.pay) + ' TL'),
      );
      b.onclick = () => {
        if (kl) {
          AU.deny();
          UI.toast('Bu iş için itibarın ' + j.itb + ' olmalı.');
          return;
        }
        AU.click();
        this.basla(j);
      };
      L.append(b);
    }
    L.append(el('p', 'sm', 'Yolcu işinde en az 60, kargoda 55 puanlık iniş gerekir. İyi iniş itibarını ve ücreti artırır.'));
  },
  t_fi(L, s) {
    for (const P of PLANES) {
      if (!hasPlane(P.id)) continue;
      const d = this.dur(P.id),
        on = P.id === save.plane,
        c = el('div', 'sr-f' + (on ? ' eq' : '')),
        t = this.tamir(P.id),
        a = el('div');
      const i = el('i');
      i.className = d > 70 ? 'iy' : d > 35 ? 'or' : 'ko';
      i.style.setProperty('--q', d / 100);
      a.append(el('b', '', P.name), el('span', 'sm', 'Durum %' + Math.round(d) + (d < 70 ? ', güç kaybı %' + Math.round((1 - this.guc(P.id)) * 100) : '')), i);
      const u = el('button', 'btn' + (on ? ' go' : ''), on ? 'Seçili' : 'Seç');
      u.onclick = () => {
        AU.click();
        SV.hazir(P.id).then((ok) => {
          if (!ok) return;
          save.plane = UI.pv = P.id;
          UI.dirty = 1;
          Store.changed();
          FM.show(P.id);
          this.ciz();
        });
      };
      const b = el('button', 'btn', t > 0 ? 'Bakım ' + fmt(t) + ' TL' : 'Bakımlı');
      b.disabled = !(t > 0);
      b.onclick = () =>
        UI.buy(t, () => {
          s.d[P.id] = 100;
          UI.dirty = 1;
          this.ciz();
        });
      c.append(a, u, b);
      L.append(c);
    }
    const h = el('button', 'btn go', 'Yeni uçak al');
    h.style.width = '100%';
    h.onclick = () => {
      AU.click();
      UI.hangar('pl');
    };
    L.append(h);
  },
  t_ge(L, s) {
    const K = el('div', 'sayi');
    for (const [a, b] of [
      [s.is, 'Tamamlanan iş'],
      [fmt(s.kz) + ' TL', 'Şirketin kazancı'],
      [Math.round(s.itb) + ' / 100', 'İtibar'],
      [fmt(save.fstat.xp || 0) + ' XP', 'Pilot deneyimi'],
    ]) {
      const d = el('div');
      d.append(el('b', '', a), el('span', '', b));
      K.append(d);
    }
    L.append(K, el('h3', 'lab', 'Hangar: ' + ['Kiralık bölme', 'Tek uçaklık hangar', 'Bakım üssü', 'Havayolu merkezi'][s.hl]));
    [
      ['Tek uçaklık hangar', 'Bakım %15 ucuzlar, uçak %15 yavaş yıpranır, panoya bir iş daha eklenir.'],
      ['Bakım üssü', 'Bakım %30 ucuz, yıpranma %30 az, iki iş daha.'],
      ['Havayolu merkezi', 'Bakım %45 ucuz, yıpranma %45 az, üç iş daha.'],
    ].forEach(([n, d], i) => {
      const al = s.hl > i,
        b = UI.item(n, d, al ? 'Var' : i === s.hl ? fmt(this.hangarP(i)) + ' TL' : 'Sırayla', al ? 'ok' : i === s.hl ? '' : 'no', al, () => {
          if (i !== s.hl) return al || UI.toast('Önce bir alttaki hangarı yaptır.');
          UI.buy(this.hangarP(i), () => {
            s.hl++;
            this.ciz();
          });
        });
      L.append(b);
    });
  },
  t_de(L, s) {
    if (!s.uc.length) {
      L.append(el('p', 'vd', 'Henüz kayıtlı uçuş yok. İlk uçuşundan sonra burada görünür.'));
      return;
    }
    const T = el('table', 'brd sr-d');
    for (const u of s.uc) {
      const r = el('tr'),
        a = el('td'),
        d = new Date(num(u.t, 0));
      a.append(el('b', '', String(u.r)), el('span', 'sm', planeById(u.u).name + ', ' + d.toLocaleDateString('tr', { day: 'numeric', month: 'long' }) + ', ' + mmss(num(u.f, 0))));
      r.append(el('td', '', u.p < 0 ? '–' : num(u.p, 0)), a, el('td', '', '+' + fmt(num(u.w, 0)) + ' TL'));
      T.append(r);
    }
    L.append(T);
  },
  t_kim(L, s) {
    const B = el('div', 'sr-b');
    B.innerHTML = this.logo('sr-lg buy');
    const w = el('label', 'tf'),
      i = el('input');
    i.type = 'text';
    i.maxLength = 18;
    i.value = s.ad;
    i.placeholder = 'Şirketinin adı';
    i.autocomplete = 'off';
    i.oninput = () => (s.ad = i.value.replace(/[<>]/g, '').trim());
    i.onchange = () => {
      Store.changed();
      this.ciz();
    };
    w.append(el('span', '', 'Havayolunun adı'), i);
    B.append(w);
    L.append(B, el('h3', 'lab', 'Logo'));
    const G = el('div', 'sr-ls');
    SRL.forEach((p, k) => {
      const b = el('button');
      b.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true">' + p + '</svg>';
      b.setAttribute('aria-label', 'Logo ' + (k + 1));
      b.setAttribute('aria-pressed', k === s.logo);
      b.onclick = () => {
        AU.click();
        s.logo = k;
        Store.changed();
        this.ciz();
      };
      G.append(b);
    });
    const C = el('div', 'sw');
    SRK.forEach((c, k) => {
      const b = el('button');
      b.style.background = c;
      b.setAttribute('aria-label', 'Renk ' + (k + 1));
      b.setAttribute('aria-pressed', k === s.renk);
      b.onclick = () => {
        AU.click();
        s.renk = k;
        Store.changed();
        this.ciz();
      };
      C.append(b);
    });
    const f = el('button', 'btn go', 'Adı ve rengi filoya uygula');
    f.style.cssText = 'width:100%;margin-top:20px';
    f.onclick = () => {
      if (!s.ad) {
        AU.deny();
        i.focus();
        return UI.toast('Önce şirketine bir ad ver.');
      }
      AU.click();
      for (const P of PLANES)
        if (hasPlane(P.id) && !MIL(P.id)) {
          const q = fitOf(P.id);
          setFit(P.id, 'tx', Object.assign({}, q.tx, { body: s.ad.toLocaleUpperCase('tr') }));
          setFit(P.id, 'col', Object.assign({}, q.col, { pt: SRK[s.renk], pn: SRK[s.renk] }));
        }
      UI.dirty = 1;
      FM.show(save.plane);
      UI.toast('Uçaklarının gövdesine ' + s.ad + ' yazıldı, kuyruklar boyandı.');
      this.ciz();
    };
    L.append(G, el('h3', 'lab', 'Renk'), C, f);
  },
};
HK.on('start', (m) => {
  SR.akt = m === 'sefer' ? SR.bek : null;
  SR.bek = null;
  SR.not = '';
  if (FM.a) FM.a.yak = 1 + Math.max(0, 70 - SR.dur(FM.a.id)) * 0.002;
});
HK.on('finish', (r, o) => {
  SR.bitti(r, o);
});
{
  const f = UI.fend;
  UI.fend = function (r) {
    SR.defter(r);
    f.call(this, r);
    if (SR.not) UI.toast(SR.not);
    SR.not = '';
  };
}
