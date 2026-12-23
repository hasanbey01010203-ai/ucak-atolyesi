// =====================================================================
//  WHATSAPP: sohbetler, dallanan konuşmalar, sesli mesaj, fotoğraf, arama
// =====================================================================
const TWA = {
  c: null, // açık sohbet
  yz: {}, // yazıyor: sohbet → kişi
  zm: {},
  ad: (c) => (TELD.GRUP[c] || {}).ad || TELD.KISI[c].un,
  kisa: (k) => (k === 'ben' ? 'Sen' : TELD.KISI[k].ad),
  T: (id) => TELD.T.find((t) => t.id === id),
  // ---------- metin doldurma: {yer:a} {yer:da} {yer:dan} ekleri ünlü uyumuna göre
  ekle(ad, t) {
    const k = ad.toLocaleLowerCase('tr').replace(/[^a-zçğıöşüâîû]/g, ''),
      u = (k.match(/[aeıioöuüâîû]/g) || ['a']).pop(),
      ka = 'aıouâû'.includes(u),
      s = k.slice(-1),
      un = 'aeıioöuüâîû'.includes(s),
      sert = 'fstkçşhp'.includes(s);
    return ad + '’' + (t === 'a' ? (un ? 'y' : '') + (ka ? 'a' : 'e') : (sert ? 't' : 'd') + (ka ? 'a' : 'e') + (t === 'dan' ? 'n' : ''));
  },
  doldur(t, x) {
    return t.replace(/\{(\w+)(?::(\w+))?\}/g, (_, k, e) => {
      const v = x && x[k] != null ? String(x[k]) : { ucak: 'uçak', yer: 'Yayla', hediye: 'simit', gorev: 'Özel görev', puan: '70', n: '3', yuk: '3.000', km: '400', hiz: '300' }[k] || '';
      return e ? this.ekle(v, e) : v;
    });
  },
  hediyeAdi(yer) {
    const k = yer.toLocaleLowerCase('tr'),
      h = TELD.HEDIYE.find((q) => k.includes(q[0]));
    return h ? h[1] : 'buzdolabı süsü';
  },
  // 'kc>!ses 3|metin' → { kim, tip, x, n }
  coz(m, c) {
    let kim = TELD.GRUP[c] ? 'nazli' : c,
      t = m;
    const g = /^(\w+)>/.exec(t);
    if (g && TELD.KISI[g[1]]) {
      kim = g[1];
      t = t.slice(g[0].length);
    }
    const o = /^!(ses|foto|para) ([^|]+)\|?([\s\S]*)$/.exec(t);
    if (!o) return { kim, tip: 'y', x: t };
    if (o[1] === 'ses') return { kim, tip: 's', x: o[2] + '|' + o[3] };
    if (o[1] === 'foto') return { kim, tip: 'r', x: o[2] + '|' + o[3] };
    return { kim, tip: 'p', x: o[2] + '|' + o[3], n: +o[2] };
  },
  ozet(m, c) {
    const [k, t, x] = m,
      s = x.slice(x.indexOf('|') + 1);
    const y = t === 'y' ? x : t === 's' ? 'Sesli mesaj: ' + s : t === 'r' || t === 'f' ? (s && t === 'r' ? 'Fotoğraf: ' + s : 'Fotoğraf') : t === 'p' ? (s || 'Hediye') : s;
    return (k === 'ben' ? 'Sen: ' : TELD.GRUP[c] ? this.kisa(k) + ': ' : '') + y;
  },
  // ---------- konuşma motoru
  // w olayına uyan, sohbeti boş, en uzun süredir kullanılmamış bir konuşma seçer
  sec(w, o) {
    const S = TEL.S(),
      n = Date.now() / 1000;
    let L = TELD.T.filter((t) => t.w === w && (!o.c || t.c === o.c) && !(t.bir && S.g[t.id]) && !(t.en && S.o.s < t.en));
    if (!o.zorla) L = L.filter((t) => !S.b[t.c] || (S.b[t.c].z < n - 240 && this.c !== t.c));
    if (!L.length) return null;
    L.sort((a, b) => (S.g[a.id] || 0) - (S.g[b.id] || 0) || Math.random() - 0.5);
    const hic = L.filter((t) => !S.g[t.id]);
    if (hic.length) return hic[(Math.random() * hic.length) | 0];
    if (!o.zorla && n - S.g[L[0].id] < 2700) return null;
    return L[(Math.random() * Math.min(3, L.length)) | 0];
  },
  olay(w, x, o) {
    const t = this.sec(w, o || {});
    if (!t) return false;
    this.basla(t, x, (o || {}).gec);
    return true;
  },
  basla(t, x, gec) {
    const S = TEL.S(),
      n = Math.floor(Date.now() / 1000),
      e = S.b[t.c];
    // cevapsız bırakılan konuşma biraz kırar
    if (e && this.dugum(e)[1].length && e.i >= this.dugum(e)[0].length && n - e.z > 600) this.sev(this.kimler(t.c), -2);
    S.b[t.c] = { t: t.id, d: 'a', i: 0, x: x || {}, z: n };
    S.g[t.id] = n;
    S.o.s++;
    this.yuru(t.c, gec == null ? 1500 : gec);
  },
  dugum(b) {
    return this.T(b.t).n[b.d];
  },
  devam() {
    const S = TEL.S();
    for (const c in S.b) if (S.b[c].i < this.dugum(S.b[c])[0].length) this.yuru(c, 2500);
      else if (!this.dugum(S.b[c])[1].length) delete S.b[c];
  },
  yaziyor(c, k) {
    if ((this.yz[c] || '') === (k || '')) return;
    if (k) this.yz[c] = k;
    else delete this.yz[c];
    if (TEL.uyg === this) this.yazTaze(c);
  },
  yuru(c, gec) {
    clearTimeout(this.zm[c]);
    const S = TEL.S(),
      b = S.b[c];
    if (!b) return this.yaziyor(c);
    const D = this.dugum(b);
    if (b.i >= D[0].length) {
      this.yaziyor(c);
      if (!D[1].length) delete S.b[c];
      TEL.kaydet();
      if (TEL.uyg === this) this.altTaze(c);
      return;
    }
    const q = this.coz(D[0][b.i], c),
      sure = q.tip === 'y' ? clamp(q.x.length * 24, 650, 2300) : 1500,
      hiz = this.c === c && TEL.on ? 1 : 0.7;
    this.zm[c] = setTimeout(() => {
      this.yaziyor(c, q.kim);
      this.zm[c] = setTimeout(() => this.teslim(c, b), sure * hiz);
    }, gec == null ? 420 : gec);
  },
  teslim(c, b) {
    const S = TEL.S();
    if (S.b[c] !== b) return this.yaziyor(c);
    // sinema sahnesi sürerken mesaj beklesin
    if (typeof SN !== 'undefined' && SN.on && !TEL.on) {
      this.zm[c] = setTimeout(() => this.teslim(c, b), 1500);
      return;
    }
    const q = this.coz(this.doldur(this.dugum(b)[0][b.i], b.x), c);
    b.i++;
    b.z = Math.floor(Date.now() / 1000);
    this.yaziyor(c);
    this.gelen(c, q);
    this.yuru(c);
  },
  gelen(c, q) {
    const S = TEL.S();
    let { tip, x } = q;
    if (tip === 'p') {
      const not = x.slice(x.indexOf('|') + 1);
      if (!TEL.hediye(q.n)) {
        if (!not) return;
        tip = 'y';
        x = not;
      } else setTimeout(() => TEL.zil('para'), 250);
    }
    for (const m of S.m[c]) if (m[0] === 'ben') m[4] = 2;
    const m = [q.kim, tip, x.slice(0, 220), Math.floor(Date.now() / 1000), 2];
    this.koy(c, m);
    const bak = TEL.on && TEL.uyg === this && this.c === c && !document.hidden;
    if (bak) TEL.zil('wa');
    else {
      S.u[c] = Math.min(99, S.u[c] + 1);
      TEL.bildir('wa', c, this.ad(c), this.ozet(m, c));
    }
    TEL.kaydet();
    TEL.say();
    if (TEL.uyg === this) this.listeTaze();
  },
  koy(c, m) {
    const L = TEL.S().m[c];
    L.push(m);
    if (L.length > 24) L.splice(0, L.length - 24);
    if (TEL.uyg === this && this.c === c) this.balonEkle(m, true);
  },
  kimler(c, d) {
    if (!TELD.GRUP[c]) return [c];
    const K = new Set();
    if (d) for (const m of d[0]) K.add(this.coz(m, c).kim);
    return K.size ? [...K] : TELD.GRUP[c].uye;
  },
  sev(L, n) {
    const S = TEL.S(),
      once = L.map((k) => S.k[k]);
    L.forEach((k) => {
      S.k[k] = clamp(S.k[k] + (L.length > 2 && n > 0 ? Math.ceil(n / 2) : n), 0, 100);
    });
    if (TEL.uyg === this && this.c && n) this.sevGoster(n, L, once);
    if (n > 0) {
      const t = S.k.nazli >= 92 && !S.g.sevgi1 ? 'nazli' : ['bc', 'oc', 'efe', 'kc'].every((k) => S.k[k] >= 82) && !S.g.sevgi2 ? 'cihan' : null;
      if (t && !this.sb) {
        this.sb = 1;
        setTimeout(() => {
          this.sb = 0;
          if (!TEL.S().b[t]) this.olay('sevgi', {}, { c: t, gec: 200 });
        }, 14000);
      }
    }
  },
  cevapla(c, i) {
    const S = TEL.S(),
      b = S.b[c];
    if (!b) return;
    const D = this.dugum(b),
      r = D[1][i];
    if (!r || b.i < D[0].length) return;
    const e = r[3] || {};
    if (e.para < 0 && !TEL.ode(-e.para)) return;
    this.koy(c, ['ben', 'y', this.doldur(r[0], b.x), Math.floor(Date.now() / 1000), 1]);
    TEL.zil('gon');
    this.sev(this.kimler(c, D), r[2] || 0);
    if (e.para < 0) {
      TEL.zil('para');
      this.koy(c, ['ben', 'p', -e.para + '|', Math.floor(Date.now() / 1000), 1]);
    }
    if (e.soz) S.z = { k: e.soz, c, x: b.x && b.x.hediye ? String(b.x.hediye) : '' };
    if (e.foto) this.fotoGonder(c, 'an', true);
    if (r[1]) {
      b.d = r[1];
      b.i = 0;
      b.z = Math.floor(Date.now() / 1000);
    } else delete S.b[c];
    TEL.kaydet();
    this.altTaze(c);
    this.yuru(c, 900);
  },
  // ---------- serbest yazı: anahtar kelimelere göre cevap
  duzle: (t) =>
    t
      .toLocaleLowerCase('tr')
      .replace(/[ıîİ]/g, 'i')
      .replace(/ğ/g, 'g')
      .replace(/[üû]/g, 'u')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c')
      .replace(/â/g, 'a'),
  cevapBul(c, t) {
    const k = this.duzle(t),
      G = TELD.GRUP[c];
    if (!this.re) this.re = TELD.SOZ.map((s) => new RegExp(this.duzle(s[0].source), 'u'));
    const i = this.re.findIndex((r) => r.test(k)),
      s = i >= 0 ? TELD.SOZ[i] : null,
      sec = (L) => {
        const n = L.length > 1 ? L.filter((x) => x !== this.sonC) : L;
        return (this.sonC = n[(Math.random() * n.length) | 0]);
      };
    if (!s) return { L: [sec(TELD.BOS[c])], n: 1 };
    const M = s[1];
    if (M[c]) return { L: s[3] && G ? M[c] : [sec(M[c])], n: s[2] };
    if (G) {
      const U = G.uye.filter((q) => M[q]),
        a = U.length && (!M._ || Math.random() < 0.75) ? U[(Math.random() * U.length) | 0] : G.uye[(Math.random() * G.uye.length) | 0];
      return { L: [a + '>' + sec(M[a] || M._ || TELD.BOS[a])], n: s[2] };
    }
    return { L: [sec(M._ || TELD.BOS[c])], n: s[2] };
  },
  yaz(c, t) {
    t = String(t)
      .replace(/[\u0000-\u001f]/g, ' ')
      .trim()
      .slice(0, 200);
    if (!t) return;
    this.koy(c, ['ben', 'y', t, Math.floor(Date.now() / 1000), 1]);
    TEL.zil('gon');
    const R = this.cevapBul(c, t);
    // serbest yazıyla sevgi günde sınırlı artar
    const S = TEL.S(),
      kk = 'y_' + c,
      g = TEL.bugun().d;
    if (this.yg !== g) {
      this.yg = g;
      for (const h in S.h) if (h.startsWith('y_')) delete S.h[h];
    }
    if (R.n < 0 || (S.h[kk] || 0) < 8) {
      S.h[kk] = (S.h[kk] || 0) + Math.max(0, R.n);
      this.sev(TELD.GRUP[c] ? [this.coz(R.L[0], c).kim] : [c], R.n);
    }
    TEL.kaydet();
    this.sirala(c, R.L);
  },
  // sıradaki kısa cevaplar (konuşma dışı)
  sirala(c, L) {
    const S = TEL.S(),
      b = S.b[c];
    if (b && b.i < this.dugum(b)[0].length) return; // konuşma zaten sürüyor
    clearTimeout(this.zm[c]);
    const Q = L.slice();
    const bir = (gec) => {
      const m = Q.shift();
      if (!m) return this.yaziyor(c);
      const q = this.coz(m, c);
      this.zm[c] = setTimeout(() => {
        this.yaziyor(c, q.kim);
        this.zm[c] = setTimeout(
          () => {
            this.yaziyor(c);
            this.gelen(c, q);
            bir(260);
          },
          clamp(q.x.length * 22, 600, 1900),
        );
      }, gec);
    };
    bir(650);
  },
  fotoGonder(c, k, sessiz, hazir) {
    const cv = hazir || (k === 'an' ? TEL.simdi(480, 600) : TEL.poz(k, 480, 600)) || TEL.simdi(480, 600),
      id = cv ? TEL.fotoSakla(cv) : 'yok';
    TEL.zil('foto');
    this.koy(c, ['ben', 'f', (FM.a ? FM.a.id : save.plane) + '|' + id, Math.floor(Date.now() / 1000), 1]);
    if (sessiz) return;
    this.sev(TELD.GRUP[c] ? [TELD.GRUP[c].uye[0]] : [c], (TEL.S().h['f_' + c] || 0) > Date.now() / 1000 - 600 ? 0 : 3);
    TEL.S().h['f_' + c] = Math.floor(Date.now() / 1000);
    TEL.kaydet();
    const L = TELD.FOTO[c];
    this.sirala(c, TELD.GRUP[c] ? L : [L[(Math.random() * L.length) | 0]]);
  },

  // ---------- ekranlar
  ac(kok, a) {
    this.kok = kok;
    this.c = null;
    this.kur();
    if (a && (TELD.KISI[a] || TELD.GRUP[a])) this.git(a);
    else if (TEL.iki) this.git(this.ilkSohbet());
  },
  ilkSohbet() {
    const S = TEL.S();
    return TELD.SIRA.slice().sort((a, b) => (S.u[b] ? 1 : 0) - (S.u[a] ? 1 : 0) || this.sonT(b) - this.sonT(a))[0];
  },
  sonT(c) {
    const L = TEL.S().m[c];
    return L.length ? L[L.length - 1][3] : 0;
  },
  kur() {
    this.kok.textContent = '';
    const sol = (this.sol = el('div', 'wa-l')),
      h = el('div', 't-us');
    h.append(TEL.dg('t-kc', TIK.geri, 'Ana ekran', () => TEL.ana()), el('h3', '', 'WhatsApp'));
    const L = (this.lis = el('div', 'wa-li t-kay'));
    sol.append(h, L);
    this.sag = el('div', 'wa-s');
    this.kok.append(sol, this.sag);
    this.listeTaze();
  },
  tazele() {
    const c = this.c;
    if (!this.kok || this.cg) return;
    this.c = null;
    this.kur();
    this.kok.classList.remove('soh');
    if (c || TEL.iki) this.git(c || this.ilkSohbet(), true);
  },
  kapat() {
    this.sesDur();
    this.cagriBit(true);
    this.c = null;
    this.kok = null;
  },
  geri() {
    if (this.cg) {
      this.cagriBit();
      return true;
    }
    if (TEL.panKapa(this.kok)) return true;
    if (this.c && !TEL.iki) {
      this.c = null;
      this.sesDur();
      this.kok.classList.remove('soh');
      this.listeTaze();
      return true;
    }
    return false;
  },
  zaman(t) {
    const d = new Date(t * 1000),
      n = new Date(),
      g = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
    return g <= 0 ? String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : g === 1 ? 'Dün' : g < 7 ? TGUN[d.getDay()] : d.getDate() + ' ' + TAY[d.getMonth()];
  },
  listeTaze() {
    if (!this.kok || !this.lis) return;
    const S = TEL.S(),
      L = this.lis,
      top = L.scrollTop,
      Q = TELD.SIRA.slice().sort((a, b) => this.sonT(b) - this.sonT(a));
    L.textContent = '';
    for (const c of Q) {
      const m = S.m[c][S.m[c].length - 1],
        b = el('button', 'wa-r' + (S.u[c] ? ' yeni' : '') + (this.c === c ? ' sec' : ''));
      b.type = 'button';
      const o = el('span', 'wa-o'),
        u = el('span', 'wa-u'),
        a = el('span', 'wa-a');
      u.append(el('b', '', this.ad(c)), el('time', '', m ? this.zaman(m[3]) : ''));
      const y = el('span', 'wa-m' + (this.yz[c] ? ' yz' : ''), this.yz[c] ? (TELD.GRUP[c] ? this.kisa(this.yz[c]) + ' yazıyor…' : 'yazıyor…') : m ? this.ozet(m, c) : '');
      if (m && m[0] === 'ben' && !this.yz[c]) y.prepend(this.tik(m[4]));
      a.append(y);
      if (S.u[c]) a.append(el('i', 'wa-n', S.u[c]));
      o.append(u, a);
      b.append(TEL.pp(c), o);
      b.onclick = () => this.git(c);
      b.dataset.c = c;
      L.append(b);
    }
    L.scrollTop = top;
  },
  yazTaze(c) {
    this.listeTaze();
    if (this.c !== c) return;
    this.durumTaze();
    const y = this.akis.querySelector('.wa-yz');
    if (y) y.remove();
    if (this.yz[c]) {
      const b = el('div', 'wa-b wa-yz');
      if (TELD.GRUP[c]) b.append(TEL.pp(this.yz[c], 'k'));
      const i = el('span', 'wa-g');
      i.innerHTML = '<i></i><i></i><i></i>';
      b.append(i);
      this.akis.append(b);
      this.dibe();
    }
  },
  durumTaze() {
    const c = this.c,
      d = this.sag.querySelector('.wa-du');
    if (!d) return;
    const G = TELD.GRUP[c],
      s = G ? '' : TEL.S().b[c] || Date.now() / 1000 - this.sonT(c) < 900 ? 'çevrimiçi' : 'son görülme ' + this.zaman(Math.floor(Date.now() / 1000) - 1500);
    d.textContent = this.yz[c] ? (G ? this.kisa(this.yz[c]) + ' yazıyor…' : 'yazıyor…') : G ? G.uye.map((k) => this.kisa(k)).join(', ') : s;
    d.classList.toggle('yz', !!this.yz[c]);
  },
  git(c, sessiz) {
    if (!TELD.KISI[c] && !TELD.GRUP[c]) return;
    if (this.cg) return;
    this.sesDur();
    TEL.panKapa(this.kok);
    this.c = c;
    const S = TEL.S();
    S.u[c] = 0;
    const s = this.sag;
    s.textContent = '';
    const h = el('div', 't-us wa-us'),
      k = el('button', 'wa-ki');
    k.type = 'button';
    const kt = el('span');
    kt.append(el('b', '', this.ad(c)), el('span', 'wa-du'));
    k.append(TEL.pp(c), kt);
    k.onclick = () => this.bilgi(c);
    h.append(
      TEL.dg('t-kc wa-ge', TIK.geri, 'Sohbetler', () => this.geri()),
      k,
      TEL.dg('t-kc', TIK.video, 'Görüntülü ara', () => this.cagri(c, true)),
      TEL.dg('t-kc', TIK.ara, 'Sesli ara', () => this.cagri(c, false)),
    );
    this.akis = el('div', 'wa-ak t-kay');
    this.akis.style.backgroundImage = 'url(' + this.desen() + ')';
    this.ces = el('div', 'wa-ce');
    const g = el('form', 'wa-gi'),
      i = el('input');
    i.type = 'text';
    i.maxLength = 200;
    i.placeholder = 'Mesaj yaz';
    i.autocomplete = 'off';
    i.enterKeyHint = 'send';
    i.setAttribute('aria-label', 'Mesaj');
    const gb = TEL.dg('wa-go', TIK.gonder, 'Gönder', () => g.requestSubmit());
    gb.type = 'button';
    g.append(
      TEL.dg('t-kc', TIK.kamera, 'Fotoğraf gönder', () => this.fotoSec(c)),
      i,
      gb,
    );
    g.onsubmit = (e) => {
      e.preventDefault();
      if (!i.value.trim()) return;
      this.yaz(c, i.value);
      i.value = '';
    };
    i.onfocus = () => setTimeout(() => this.dibe(), 260);
    s.append(h, this.akis, this.ces, g);
    this.sonG = '';
    this.sonK = '';
    for (const m of S.m[c]) this.balonEkle(m, false);
    this.kok.classList.add('soh');
    this.kok.classList.toggle('anlik', !!sessiz);
    this.durumTaze();
    this.altTaze(c);
    this.yazTaze(c);
    this.dibe(true);
    TEL.kaydet();
    TEL.say();
  },
  dibe(hemen) {
    const a = this.akis;
    if (!a) return;
    if (hemen) a.scrollTop = 1e6;
    else a.scrollTo({ top: a.scrollHeight, behavior: 'smooth' });
  },
  desen() {
    if (this.ds) return this.ds;
    const c = TCZ.tuval(240, 240),
      g = c.getContext('2d'),
      r = mulberry32(8);
    g.globalAlpha = 0.07;
    for (let i = 0; i < 14; i++) {
      g.save();
      g.translate(20 + (i % 4) * 62 + r() * 14, 24 + ((i / 4) | 0) * 60 + r() * 14);
      g.rotate(r() * 6);
      const k = i % 4;
      if (k === 0) TCZ.ucakUst(g, 0, 0, 30, '#f6e2ae');
      else if (k === 1) TCZ.bulut(g, 0, 0, 9, '#f6e2ae', i);
      else if (k === 2) {
        g.strokeStyle = '#f6e2ae';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(0, 0, 8, 0, TAU);
        g.stroke();
      } else TCZ.marti(g, 0, 0, 24, 0.4, '#f6e2ae');
      g.restore();
    }
    return (this.ds = c.toDataURL());
  },
  tik(d) {
    const i = el('i', 'wa-t' + (d === 2 ? ' ok' : ''));
    i.innerHTML = '<svg viewBox="0 0 22 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.500 7.500l4 4L14 2.500M9 10.500l1 1L19.500 2.500"/></svg>';
    return i;
  },
  balonEkle(m, yeni) {
    const c = this.c,
      A = this.akis,
      [kim, tip, x, t] = m,
      ben = kim === 'ben',
      gun = new Date(t * 1000).toDateString();
    if (gun !== this.sonG) {
      this.sonG = gun;
      this.sonK = '';
      const z = this.zaman(t);
      A.append(el('div', 'wa-gn', /:/.test(z) ? 'Bugün' : z));
    }
    if (yeni) for (const q of A.querySelectorAll('.wa-t:not(.ok)')) if (!ben) q.classList.add('ok');
    if (tip === 'c') {
      const d = el('div', 'wa-si');
      d.innerHTML = x[0] === 'v' ? TIK.video : TIK.ara;
      d.append(el('span', '', x.slice(x.indexOf('|') + 1)));
      A.append(d);
      this.sonK = '';
      if (yeni) this.dibe();
      return;
    }
    const b = el('div', 'wa-b' + (ben ? ' ben' : '') + (yeni ? ' gel' : '') + (this.sonK === kim ? ' ard' : '')),
      i = el('div', 'wa-g');
    if (TELD.GRUP[c] && !ben) {
      b.append(TEL.pp(kim, 'k'));
      if (this.sonK !== kim) {
        const ad = el('b', 'wa-ad', this.kisa(kim));
        ad.style.color = { nazli: '#ff9aa8', anne: '#d9b3ea', dede: '#d9c08a', kemal: '#ffb066', bc: '#9fb4ff', oc: '#7fdc9b', efe: '#7fd8e6', defne: '#ffaad0', kc: '#ffd36b', yusuf: '#a5d8ff' }[kim];
        i.append(ad);
      }
    }
    this.sonK = kim;
    const s = x.indexOf('|'),
      p0 = x.slice(0, s),
      p1 = x.slice(s + 1);
    if (tip === 'y') {
      i.append(el('span', 'wa-x', x));
      if (/^(\p{Extended_Pictographic}|\uFE0F|\s){1,8}$/u.test(x)) i.classList.add('koca');
    } else if (tip === 's') i.append(this.sesli(kim, clamp(+p0 || 3, 1, 12), p1));
    else if (tip === 'r' || tip === 'f') {
      i.classList.add('res');
      const k = tip === 'f' ? TEL.foto(p1, p0, 480, 600) : TCZ.resim(p0),
        v = TCZ.tuval(k.width, k.height);
      v.getContext('2d').drawImage(k, 0, 0);
      v.setAttribute('role', 'img');
      v.setAttribute('aria-label', 'Fotoğraf');
      v.onclick = () => this.buyut(k);
      i.append(v);
      if (tip === 'r' && p1) i.append(el('span', 'wa-x', p1));
    } else if (tip === 'p') {
      i.classList.add('par');
      const q = el('span', 'wa-pa');
      q.append(el('em', '', ben ? 'Gönderildi' : 'Hediye geldi'), el('b', '', fmt(+p0 || 0) + ' TL'));
      i.append(q);
      if (p1) i.append(el('span', 'wa-x', p1));
    }
    const z = el('time', '', String(new Date(t * 1000).getHours()).padStart(2, '0') + ':' + String(new Date(t * 1000).getMinutes()).padStart(2, '0'));
    if (ben) z.append(this.tik(m[4]));
    i.append(z);
    b.append(i);
    const y = A.querySelector('.wa-yz');
    A.insertBefore(b, y);
    if (yeni) this.dibe();
  },
  buyut(k) {
    const d = el('div', 't-buyuk'),
      v = TCZ.tuval(k.width, k.height);
    v.getContext('2d').drawImage(k, 0, 0);
    d.append(v, TEL.dg('t-kc', TIK.kapa, 'Kapat', () => d.remove()));
    d.onclick = () => d.remove();
    this.kok.append(d);
  },
  // sesli mesaj balonu: oynatınca mırıltı ve dalga
  sesli(kim, sn, metin) {
    const w = el('div', 'wa-se'),
      d = el('span', 'wa-dl'),
      r = mulberry32(metin.length * 31 + sn);
    for (let i = 0; i < 24; i++) {
      const q = el('i');
      q.style.height = Math.round(18 + 82 * Math.pow(Math.abs(Math.sin(i * 0.9 + r() * 2)) * (0.4 + r() * 0.6), 0.8)) + '%';
      d.append(q);
    }
    const su = el('em', '', '0:0' + Math.min(9, sn)),
      B = TEL.dg('wa-oy', TIK.oynat, 'Sesli mesajı dinle', () => {
        if (this.cl && this.cl.w === w) return this.sesDur();
        this.sesDur();
        const bus = TEL.kanal(1),
          t0 = performance.now();
        TEL.miril(bus, kim, sn);
        B.innerHTML = TIK.dur;
        w.classList.add('cal');
        const z = setInterval(() => {
          const u = (performance.now() - t0) / 1000 / sn;
          [...d.children].forEach((q, i) => q.classList.toggle('g', i / 24 < u));
          su.textContent = '0:0' + Math.min(9, Math.ceil(u * sn));
          if (u >= 1) this.sesDur();
        }, 90);
        this.cl = { w, z, bus, son: () => ((B.innerHTML = TIK.oynat), w.classList.remove('cal'), (su.textContent = '0:0' + Math.min(9, sn)), [...d.children].forEach((q) => q.classList.remove('g'))) };
      });
    const u = el('span', 'wa-su');
    u.append(B, d, su);
    w.append(u, el('span', 'wa-x', metin));
    return w;
  },
  sesDur() {
    if (!this.cl) return;
    clearInterval(this.cl.z);
    TEL.sustur(this.cl.bus);
    this.cl.son();
    this.cl = null;
  },
  altTaze(c) {
    if (this.c !== c || !this.ces) return;
    const b = TEL.S().b[c],
      C = this.ces;
    C.textContent = '';
    if (!b) return;
    const D = this.dugum(b);
    if (b.i < D[0].length) return;
    D[1].forEach((r, i) => {
      const q = el('button', 'wa-c', this.doldur(r[0], b.x));
      q.type = 'button';
      if (r[3] && r[3].para) q.append(el('em', '', '−' + fmt(-r[3].para) + ' TL'));
      if (r[3] && r[3].foto) {
        const f = el('em');
        f.innerHTML = TIK.kamera;
        q.append(f);
      }
      q.onclick = () => this.cevapla(c, i);
      C.append(q);
    });
    requestAnimationFrame(() => this.dibe());
  },
  sevGoster(n, L) {
    const e = el('div', 'wa-sv' + (n < 0 ? ' eksi' : ''));
    e.innerHTML = TIK.kalp;
    e.append(el('span', '', (n > 0 ? '+' : '−') + Math.abs(L.length > 2 && n > 0 ? Math.ceil(n / 2) : n)));
    this.sag.append(e);
    setTimeout(() => e.remove(), 1500);
  },
  yakin: (v) => (v >= 90 ? 'Bulutların üstünde' : v >= 72 ? 'Çok yakın' : v >= 52 ? 'İyi' : v >= 35 ? 'Biraz ilgi bekliyor' : 'Kırgın'),
  bilgi(c) {
    const S = TEL.S(),
      G = TELD.GRUP[c],
      K = TELD.KISI[c];
    TEL.sayfa(this.kok, G ? 'Grup bilgisi' : 'Kişi bilgisi', (i, kapa) => {
      const d = el('div', 'wa-bi t-kay');
      d.append(TEL.pp(c, 'b'), el('h4', '', this.ad(c)), el('p', '', G ? G.uye.length + 1 + ' kişi' : K.kim), el('p', 'wa-dz', G ? G.durum : K.durum));
      const met = (k, ad) => {
        const m = el('div', 'wa-me'),
          u = el('span', 'wa-mu');
        u.append(el('b', '', ad), el('em', '', this.yakin(S.k[k])));
        const y = el('span', 'wa-my'),
          q = el('i');
        q.style.width = S.k[k] + '%';
        y.append(q);
        m.append(u, y);
        return m;
      };
      if (G)
        for (const k of G.uye) {
          const b = el('button', 'wa-uy');
          b.type = 'button';
          b.append(TEL.pp(k), met(k, this.ad(k)));
          b.onclick = () => {
            kapa();
            this.git(k);
          };
          d.append(b);
        }
      else {
        d.append(met(c, 'Aranızdaki bağ'), el('p', 'wa-ip', 'Mesajlara cevap verdikçe, sözünü tuttukça ve fotoğraf yolladıkça bağınız güçlenir.'));
        const s = el('div', 'wa-ds');
        s.append(
          TEL.dg('t-hap ana', TIK.ara + '<span>Sesli ara</span>', '', () => (kapa(), this.cagri(c, false))),
          TEL.dg('t-hap', TIK.video + '<span>Görüntülü</span>', '', () => (kapa(), this.cagri(c, true))),
        );
        d.append(s);
      }
      i.append(d);
    });
  },
  fotoSec(c) {
    TEL.sayfa(this.kok, 'Fotoğraf gönder', (i, kapa) => {
      const d = el('div', 'wa-fs t-kay'),
        O = [];
      const an = TEL.simdi(240, 300);
      if (an) O.push(['Şu anki görüntü', an, 'an']);
      if (TEL.cekebilir())
        for (const [n, ad] of [
          [0, 'Uçağım, önden'],
          [1, 'Uçağım, yandan'],
          [3, 'Uçağım, yukarıdan'],
        ]) {
          const k = TEL.poz(n, 240, 300);
          if (k) O.push([ad, k, n]);
        }
      if (!O.length) O.push(['Arşivden', TEL.foto('', save.plane, 240, 300), 'an']);
      for (const [ad, k, n] of O) {
        const b = el('button', 'wa-fo');
        b.type = 'button';
        b.append(k, el('span', '', ad));
        b.onclick = () => {
          kapa();
          this.fotoGonder(c, n);
        };
        d.append(b);
      }
      i.append(d);
    });
  },

  // ---------- arama
  gelenArama() {
    if (this.cg || !save.hc || (TEL.on && this.c)) return false;
    const S = TEL.S(),
      L = Object.keys(TELD.KISI).sort((a, b) => S.k[b] - S.k[a] + rnd(-40, 40)),
      c = L[0];
    let n = 0;
    const cal = () => {
      if (n++ > 6 || !this.gl) return;
      TEL.zil('cal');
      if (TEL.on) TEL.titre();
      this.gl = setTimeout(cal, 1900);
    };
    this.gl = 1;
    const bitir = () => {
      clearTimeout(this.gl);
      this.gl = 0;
      clearTimeout(this.gz);
    };
    const kacti = (red) => {
      bitir();
      this.koy(c, [c, 'c', 's|' + (red ? 'Reddedilen arama' : 'Cevapsız arama'), Math.floor(Date.now() / 1000), 2]);
      S.u[c] = Math.min(99, S.u[c] + (red ? 0 : 1));
      TEL.kaydet();
      TEL.say();
    };
    if (TEL.on) TEL.close();
    TEL.disBan({ k: 'wa', id: c, ad: this.ad(c), y: 'Görüntülü arıyor…', t: Date.now() / 1000 }, {
      ac: () => {
        bitir();
        TEL.open('wa', c);
        this.cagri(c, true, true);
      },
      red: () => kacti(true),
    });
    cal();
    this.gz = setTimeout(() => {
      TEL.banKapa();
      kacti(false);
    }, 13800);
    return true;
  },
  cagri(c, video, gelen) {
    if (this.cg || !this.kok) return;
    this.sesDur();
    TEL.panKapa(this.kok);
    const A = TELD.ARA[c],
      K = el('div', 'wa-ca' + (video ? ' vid' : '') + (TELD.GRUP[c] ? ' grp' : '')),
      cv = TCZ.tuval(2, 2),
      G = TELD.GRUP[c];
    const bas = el('div', 'wa-cb');
    bas.append(el('b', '', this.ad(c)), el('span', 'wa-cd', gelen ? 'Bağlanıyor…' : 'Aranıyor…'));
    const alt = el('div', 'wa-cy'),
      yz = el('p', 'wa-cs'),
      ch = el('div', 'wa-cc'),
      kr = TEL.dg('wa-kp', TIK.ara, 'Aramayı bitir', () => this.cagriBit());
    alt.append(yz, ch, kr);
    K.append(cv, bas, alt);
    const ben = TCZ.tuval(96, 144);
    ben.className = 'wa-ben';
    if (video) K.append(ben);
    this.kok.append(K);
    const M = (this.cg = { c, video, K, cv, n: A[(Math.random() * A.length) | 0], t0: 0, kon: null, ag: 0, yz, ch, bus: TEL.kanal(1), uy: G ? (c === 'cihan' ? ['bc', 'oc', 'efe', 'kc'] : ['nazli', 'kc', 'defne', 'dede']) : [c], T: [] });
    const g = cv.getContext('2d');
    // karşı tarafın görüntüsü: konuşan yüz canlanır
    const ciz = (t) => {
      if (this.cg !== M) return;
      M.raf = requestAnimationFrame(ciz);
      if (document.hidden || t - (M.st || 0) < 33) return;
      M.st = t;
      const r = K.getBoundingClientRect(),
        o = Math.min(devicePixelRatio || 1, 1.5) * (K.offsetWidth / (r.width || 1) || 1),
        w = Math.round(K.offsetWidth * o),
        h = Math.round(K.offsetHeight * o);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const s = t / 1000,
        n = M.uy.length,
        kol = n === 1 ? 1 : w > h ? 4 : 2,
        sat = Math.ceil(n / kol);
      M.uy.forEach((k, i) => {
        const W = w / kol,
          H = h / sat,
          x = (i % kol) * W,
          y = ((i / kol) | 0) * H,
          F = TCZ.Y[k],
          kon = M.kon === k;
        g.save();
        g.beginPath();
        g.rect(x, y, W, H);
        g.clip();
        g.fillStyle = TCZ.gr(g, x, y, x + W, y + H, F.bg);
        g.fillRect(x, y, W, H);
        g.globalAlpha = 0.5;
        TCZ.parla(g, x + W * 0.25, y + H * 0.15, W * 0.7, 'rgba(255,240,210,.5)');
        g.globalAlpha = 1;
        const bk = (s * 0.31 + i * 0.37) % 1;
        const R = Math.min(W * (n === 1 ? 0.62 : 0.5), H * (n === 1 ? 0.36 : 0.4));
        TCZ.yuz(g, k, x + W * 0.5 + Math.sin(s * 0.7 + i) * W * 0.012, y + H * (n === 1 ? (w > h ? 0.5 : 0.42) : 0.5) + Math.sin(s * 1.3 + i) * H * 0.005, R, {
          ag: kon ? Math.abs(Math.sin(s * 11) * Math.sin(s * 5.3)) : 0,
          kp: bk > 0.965 ? 1 : 0,
          eg: Math.sin(s * 0.9 + i * 2) * 0.05 + (kon ? Math.sin(s * 4) * 0.03 : 0),
          bx: Math.sin(s * 0.5 + i),
          mut: 0.8,
        });
        g.restore();
      });
      if (M.t0) K.querySelector('.wa-cd').textContent = mmss((performance.now() - M.t0) / 1000);
    };
    M.raf = requestAnimationFrame(ciz);
    if (video) {
      let n = 0;
      const kg = ben.getContext('2d');
      TEL.canli = () => {
        if (n++ % 6 || !TEL.on) return;
        const s = GX.cv,
          k = Math.min(s.width / 96, s.height / 144);
        kg.drawImage(s, (s.width - 96 * k) / 2, (s.height - 144 * k) / 2, 96 * k, 144 * k, 0, 0, 96, 144);
      };
    }
    const bek = (ms, f) => M.T.push(setTimeout(() => this.cg === M && f(), ms));
    const soyle = (d, i) => {
      const D = M.n[d];
      if (i >= D[0].length) {
        M.kon = null;
        if (!D[1].length) {
          yz.textContent = 'Arama bitti';
          M.tam = 1;
          bek(1100, () => this.cagriBit());
          return;
        }
        ch.textContent = '';
        for (const r of D[1]) {
          const b = el('button', 'wa-c', r[0]);
          b.type = 'button';
          b.onclick = () => {
            ch.textContent = '';
            yz.textContent = '';
            const q = el('em', '', 'Sen: ' + r[0]);
            yz.append(q);
            M.sv = (M.sv || 0) + (r[2] || 0);
            bek(900, () => soyle(r[1], 0));
          };
          ch.append(b);
        }
        return;
      }
      const q = this.coz(D[0][i], c),
        sn = clamp(q.x.length * 0.052, 1.1, 5.2);
      yz.textContent = '';
      if (G) yz.append(el('b', '', this.kisa(q.kim) + ' '));
      yz.append(document.createTextNode(q.x));
      M.kon = M.uy.includes(q.kim) ? q.kim : M.uy[(i + 1) % M.uy.length];
      if (!M.uy.includes(q.kim)) M.kon = null;
      TEL.miril(M.bus, q.kim, sn);
      bek(sn * 1000 + 260, () => soyle(d, i + 1));
    };
    const bagla = () => {
      M.t0 = performance.now();
      K.classList.add('bag');
      soyle('a', 0);
    };
    if (gelen) bek(700, bagla);
    else {
      TEL.nota(M.bus, 'sine', 440, 0, 0.12, 0.9, 0.2);
      TEL.nota(M.bus, 'sine', 440, 0, 0.12, 0.9, 1.7);
      bek(2900, bagla);
    }
  },
  cagriBit(sessiz) {
    const M = this.cg;
    if (!M) return;
    this.cg = null;
    TEL.canli = null;
    cancelAnimationFrame(M.raf);
    M.T.forEach(clearTimeout);
    TEL.sustur(M.bus);
    if (!sessiz) TEL.zil('kapan');
    M.K.classList.add('git');
    setTimeout(() => M.K.remove(), sessiz ? 0 : 240);
    const sn = M.t0 ? (performance.now() - M.t0) / 1000 : 0,
      S = TEL.S();
    const m = ['ben', 'c', (M.video ? 'v' : 's') + '|' + (sn ? (M.video ? 'Görüntülü arama, ' : 'Sesli arama, ') + mmss(sn) : 'Cevaplanmadan kapandı'), Math.floor(Date.now() / 1000), 2];
    if (sessiz) S.m[M.c].push(m);
    else this.koy(M.c, m);
    const k = 'a_' + M.c;
    if (M.sv && Date.now() / 1000 - (S.h[k] || 0) > 600) {
      S.h[k] = Math.floor(Date.now() / 1000);
      this.sev(M.uy.length > 1 ? TELD.GRUP[M.c].uye : [M.c], Math.min(12, M.sv));
    }
    TEL.kaydet();
    if (!sessiz) this.listeTaze();
  },
};
