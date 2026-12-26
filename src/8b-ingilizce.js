// ---------- İngilizce: ekrandaki yazılar değiştikçe çevrilir. Hikâye metinleri ve telsiz konuşması Türkçe kalır.
const DIL = { on: false, M: new Map(), T: null, F: [], C: new Map() };
{
  const HARF = 'A-Za-zÇĞİÖŞÜçğıöşüâîû0-9’\'';
  DIL.kur = function () {
    if (this.T) return;
    this.T = new Map();
    for (const l of EN_L.split('\n')) {
      const i = l.indexOf('|');
      if (i > 0) this.T.set(l.slice(0, i), l.slice(i + 1));
    }
    const kac = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    // cümle parçaları: uzun olan önce; harfle başlayan parça kelimenin ortasından eşleşmez
    const L = [...this.T.keys()].filter((k) => k.length > 1).sort((a, b) => b.length - a.length);
    this.R = new RegExp(L.map((k) => (/^[\wÇĞİÖŞÜçğıöşü]/.test(k) ? '(?<![' + HARF + '])' : '') + kac(k) + (/[\wÇĞİÖŞÜçğıöşü]$/.test(k) ? '(?![' + HARF + '])' : '')).join('|'), 'g');
  };
  // sayı biçimi: 12.345,6 → 12,345.6
  const sayi = (s) => s.replace(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+,\d+/g, (x) => x.replace(/[.,]/g, (c) => (c === '.' ? ',' : '.'))).replace(/%(\d+(?:\.\d+)?)/g, '$1%');
  DIL.parca = function (s) {
    let o = '',
      i = 0;
    for (const m of s.matchAll(this.R)) {
      o += sayi(s.slice(i, m.index)) + this.T.get(m[0]);
      i = m.index + m[0].length;
    }
    return o + sayi(s.slice(i));
  };
  DIL.cev = function (s) {
    let r = this.C.get(s);
    if (r !== undefined) return r;
    const t = s.trim(),
      ad = save.sir && save.sir.ad; // oyuncunun yazdığı ad çevrilmez
    if (ad && t.includes(ad)) {
      r = s.split(ad).map((x) => (x ? this.cev(x) : x)).join(ad);
      this.C.set(s, r);
      return r;
    }
    if (!t || !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(t)) r = sayi(s);
    else {
      const e = this.T.get(t);
      r = e !== undefined ? s.replace(t, () => e) : this.parca(s);
      if (e === undefined) r = r.replace(/ ([.:,;])(?=\s|$)/g, '$1');
    }
    if (this.C.size > 6000) this.C.clear();
    this.C.set(s, r);
    return r;
  };
  const DIS = '#f-rad,#gv-ov,input,textarea,script,style,#p-nick,.cy';
  DIL.dugum = function (n) {
    if (n.nodeType === 3) {
      if (n._en === n.data) return;
      const p = n.parentElement;
      if (!p || p.closest(DIS)) return;
      n._tr = n.data;
      const ak = p.closest('#s-set') && { Açık: 'On', Kapalı: 'Off', Türkçe: 'Türkçe' }[n.data],
        v = ak || p.dataset.en || this.cev(n.data); // data-en: dar yere sığan kısa karşılık
      n._en = v;
      if (v !== n.data) n.data = v;
    } else if (n.nodeType === 1) {
      if (n.matches(DIS)) {
        this.oz(n);
        return;
      }
      this.oz(n);
      for (let c = n.firstChild; c; c = c.nextSibling) this.dugum(c);
    }
  };
  DIL.oz = function (n) {
    for (const a of ['aria-label', 'placeholder']) {
      const v = n.getAttribute && n.getAttribute(a);
      if (v) {
        const e = this.cev(v);
        if (e !== v) {
          n['_' + a] = v;
          n.setAttribute(a, e);
        }
      }
    }
  };
  DIL.sec = function (d) {
    const en = d === 'en';
    document.documentElement.lang = en ? 'en' : 'tr';
    document.body.classList.toggle('en', en);
    if (en === this.on) return;
    this.on = en;
    if (!en) {
      this.o.disconnect();
      const W = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      while (W.nextNode()) {
        const n = W.currentNode;
        if (n.nodeType === 3) {
          if (n._en != null && n.data === n._en) n.data = n._tr;
          n._en = null;
        } else for (const a of ['aria-label', 'placeholder']) if (n['_' + a]) n.setAttribute(a, n['_' + a]), (n['_' + a] = null);
      }
      return;
    }
    this.kur();
    this.o =
      this.o ||
      new MutationObserver((L) => {
        for (const m of L) {
          if (m.type === 'characterData') this.dugum(m.target);
          else for (const n of m.addedNodes) this.dugum(n);
        }
      });
    this.dugum(document.body);
    this.o.observe(document.body, { subtree: true, childList: true, characterData: true });
  };
}
