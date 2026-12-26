// =====================================================================
//  BİRLİKTE UÇMAK: site kökündeki /online.js oda sistemi. Herkes kendi uçağını uçurur, aynı dünyadakiler birbirini görür.
// =====================================================================
const ONL = {
  s: null,
  kur() {
    if (!window.KryzeOnline || this.s) return;
    const n = (x, k = 100) => Math.round(x * k) / k,
      v = new GX.T.Vector3();
    this.q = new GX.T.Quaternion();
    this.s = window.KryzeOnline.kur({
      oyun: 'ucak',
      ad: () => save.nick,
      yer: 'left:calc(14px + env(safe-area-inset-left));top:44%',
      sozler: ['Selam pilot!', 'Kola geç, birlikte uçalım', 'Yanındayım', 'Yarışalım mı?', 'İnişe geçiyorum', 'Beni takip et', 'Manzara harika', 'Güzel iniş!', 'Görüşürüz'],
      once: () => {
        if (FM.on && UI.fpause && !SV.on) for (const k in IN.k) IN.k[k] = 0;
      },
      gorunus: () => ({ u: save.plane, y: this.yer() }),
      durum: () => {
        const a = FM.a;
        if (!a || !FM.on || SV.on || FM.home || a.crash) return null;
        const p = a.p,
          q = a.q,
          w = a.v;
        return [n(p.x), n(p.y), n(p.z), n(q.x, 1e4), n(q.y, 1e4), n(q.z, 1e4), n(q.w, 1e4), n(w.x), n(w.y), n(w.z), n(a.gear), n(a.eng), a.ab ? 1 : 0];
      },
      ciz: (k, dt, yas) => this.ciz(k, dt, yas),
      sil: (k) => this.sil(k),
      bilgi: (k) => (k.g && k.g.y !== this.yer() ? 'başka yerde: ' + String((HR.L.find((h) => h[0] === String(k.g.y).slice(0, 4)) || [])[3] || 'bilinmiyor') : (k.g && (PLANES.find((p) => p.id === k.g.u) || {}).s) || ''),
      ekran: (k) => {
        if (!k.o || !k.o.visible || !FM.on) return null;
        const c = GX.cam,
          d = v.copy(k.o.position).distanceTo(c.position);
        v.y += Math.min(60, 4 + d * 0.02);
        v.project(c);
        if (v.z > 1 || d > 9000) return null;
        k.nd.textContent = d > 60 ? k.ad + '  ' + (d < 1000 ? Math.round(d / 10) * 10 + ' m' : tr1(d / 1000) + ' km') : k.ad;
        return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight];
      },
    });
    this.s.goster(false);
  },
  yer: () => (FW.rk || '').replace(/[-+]$/, ''),
  sil(k) {
    if (!k.o) return;
    k.o.removeFromParent();
    k.o.traverse((m) => m.isMesh && m.geometry.dispose());
    for (const t of Object.values(k.tn || {})) t.dispose();
    k.o = k.tn = null;
  },
  // uçak birkaç çizime indirilir; tekerler ayrı durur ki havada saklansın
  async uret(k, id) {
    k.is = id;
    if (!SV.var(id)) await SV.indir('sv-' + id);
    if (k.is !== id || !GX.ok) return;
    const T = GX.T,
      O = FM.build(id, 2, factory(id)),
      al = (L) => {
        const g = new T.Group();
        for (const x of L) g.add(x.m);
        return FM.merge(g);
      },
      tk = al(O.gr),
      G = new T.Group();
    for (const d of O.disc) d.visible = true;
    for (const p of O.pr) p.visible = false;
    G.add(FM.merge(O.g), tk);
    G.traverse((m) => {
      if (m.isMesh) m.castShadow = true;
    });
    this.sil(k);
    k.o = G;
    k.tk = tk;
    k.tn = O.tint;
    k.al = null;
    if (JET(id)) {
      k.al = new T.Group();
      for (const j of O.S.jet || []) {
        const s = SN.glow('#ff9a4a', 1.6);
        s.position.set(j[0] - 0.6, j[2], -j[1]);
        k.al.add(s);
      }
      G.add(k.al);
    }
    GX.scene.add(G);
    k.ilk = 1;
  },
  ciz(k, dt, yas) {
    const s = k.s,
      id = k.g && PLANES.some((p) => p.id === k.g.u) ? k.g.u : 'c172',
      ayni = k.g && k.g.y === this.yer() && FM.on;
    if (k.o && !k.o.parent) k.o = null; // dünya yeniden kuruldu
    if (!ayni) {
      if (k.o) k.o.visible = false;
      return;
    }
    if (k.id !== id || (!k.o && k.is !== id)) {
      k.id = id;
      this.uret(k, id).catch((e) => console.warn('uçak gelmedi', e));
    }
    if (!k.o) return;
    k.o.visible = true;
    // paket gelene kadar hızıyla ileri götür, sonra yumuşakça oraya kay
    const y = Math.min(yas, 0.6),
      P = k.o.position,
      e = this.e || (this.e = new GX.T.Vector3());
    e.set(s[0] + s[7] * y, s[1] + s[8] * y, s[2] + s[9] * y);
    this.q.set(s[3], s[4], s[5], s[6]).normalize();
    if (k.ilk || P.distanceTo(e) > 400) {
      P.copy(e);
      k.o.quaternion.copy(this.q);
      k.ilk = 0;
    } else {
      P.x += s[7] * dt;
      P.y += s[8] * dt;
      P.z += s[9] * dt;
      P.lerp(e, damp(5, dt));
      k.o.quaternion.slerp(this.q, damp(8, dt));
    }
    k.tk.visible = s[10] > 0.3;
    if (k.al) {
      k.al.visible = s[11] > 0.3;
      k.al.scale.setScalar(s[12] ? 1.15 : 1);
    }
  },
};
// oyun içi TL puan mağazası (/site/oyun-magaza.js)
window.KRYZE_DUKKAN = {
  kayit: () => save,
  acik: () => !!GX.ok && !SV.on && ['s-home', 's-hangar', 's-fpause'].includes(UI.cur),
  yer: () => 'right:calc(14px + env(safe-area-inset-right));top:' + (innerHeight < 560 || innerWidth < 760 ? 62 : 90) + 'px',
  once: () => {
    for (const k in IN.k) IN.k[k] = 0;
    if (UI.cur === 'fhud') UI.fpause(true);
  },
  bitti(id) {
    if (id === 'duman') setFit(save.plane, 'smk', 'kusak');
    if (id === 'altin') setFit(save.plane, 'fin', 4);
    if (id === 'guc') for (const k in save.fits) if (num(obj(save.fits[k]).pw, 100) >= 100) delete save.fits[k].pw;
    Store.changed();
    const O = FM.ob,
      pl = UI.cur === 'fhud' || UI.cur === 's-fpause' ? save.plane : UI.pv || save.plane;
    if (O && O.tint) {
      O.fi = fitOf(pl);
      FM.tone(pl, O.fi, O.tint);
      UI.dirty = 1;
    }
    if (UI.cur === 's-hangar') UI.han();
  },
};
HK.on('frame', (dt) => {
  if (!ONL.s) ONL.kur();
  if (!ONL.s) return;
  ONL.s.goster(FM.on && !SV.on);
  ONL.s.kare(dt);
});
