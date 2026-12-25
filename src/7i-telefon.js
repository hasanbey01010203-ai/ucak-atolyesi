// =====================================================================
//  PİLOTUN TELEFONU: kasa, kilit ve ana ekran, bildirimler, kayıt, fotoğraf
//  TEL.open(uygulama, sohbet), TEL.close(), TEL.unread(), TEL.on
// =====================================================================
KEYS[3][1].push(['tel', 'Telefon', 'KeyY']);
KDEF.tel = 'KeyY';
KNAME.tel = 'Telefon';
const TIK = {
  ucak: '<svg viewBox="0 0 24 24"><path d="M12 2c.9 0 1.5 1.4 1.5 3v4l8 5v2l-8-2.4V19l2.2 1.6V22L12 21l-3.700 1v-1.400L10.500 19v-5.400l-8 2.400v-2l8-5V5c0-1.600.6-3 1.500-3z"/></svg>',
  wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M3 9.500c5.200-4.700 12.800-4.700 18 0M6.500 13.300c3.200-2.800 7.800-2.800 11 0M10 17c1.200-1 2.800-1 4 0"/></svg>',
  geri: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4.500L7.500 12l7.500 7.500"/></svg>',
  ara: '<svg viewBox="0 0 24 24"><path d="M6.700 2.800l2.700.5 1.500 4.300-2 1.900c1 2.200 2.700 3.900 5 5l1.800-2 4.400 1.500.5 2.700c-.4 2.300-2 3.700-4.200 3.500C9.500 19.700 4 14 3.200 7 3 4.800 4.400 3.200 6.700 2.800z"/></svg>',
  video: '<svg viewBox="0 0 24 24"><path d="M3.500 6h10A2.500 2.500 0 0 1 16 8.500v7a2.500 2.500 0 0 1-2.500 2.500h-10A2.500 2.500 0 0 1 1 15.500v-7A2.500 2.500 0 0 1 3.500 6zM17.500 10.600L23 7v10l-5.500-3.600z"/></svg>',
  kamera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linejoin="round"><path d="M3 8h4l1.700-3h6.600L17 8h4v11.500H3z"/><circle cx="12" cy="13.300" r="3.700"/></svg>',
  gonder: '<svg viewBox="0 0 24 24"><path d="M3 3.500L21.500 12 3 20.500l2.200-7L14 12 5.200 10.500z"/></svg>',
  oynat: '<svg viewBox="0 0 24 24"><path d="M7 4.500l12.500 7.500L7 19.500z"/></svg>',
  dur: '<svg viewBox="0 0 24 24"><path d="M6 5h4.200v14H6zM13.800 5H18v14h-4.200z"/></svg>',
  kalp: '<svg viewBox="0 0 24 24"><path d="M12 20.800C5.500 16.300 2.500 12.700 2.500 8.800 2.500 5.900 4.700 3.800 7.300 3.800c1.900 0 3.600 1 4.700 2.800 1.100-1.800 2.800-2.800 4.700-2.800 2.600 0 4.800 2.100 4.800 5 0 3.900-3 7.500-9.500 12z"/></svg>',
  yorum: '<svg viewBox="0 0 24 24"><path d="M12 3.500c5.300 0 9.500 3.500 9.500 8s-4.200 8-9.500 8c-1.100 0-2.200-.1-3.200-.4L3.800 21l1.300-4.200c-1.600-1.400-2.600-3.300-2.600-5.300 0-4.500 4.200-8 9.500-8z"/></svg>',
  paylas: '<svg viewBox="0 0 24 24"><path d="M13.500 4.500L22 12l-8.500 7.500v-4.700C8 14.800 4.600 16.500 2 20c.7-5.500 4.300-10 11.500-10.900z"/></svg>',
  reels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="3.500" y="3.500" width="17" height="17" rx="4.500"/><path d="M3.500 9h17M8.500 3.700 11 9M14 3.700 16.500 9"/><path d="M10.200 12.200v5l4.400-2.500z" fill="currentColor"/></svg>',
  arti: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  ev: '<svg viewBox="0 0 24 24"><path d="M12 3l9.500 8.200-1.700 1.900-.8-.7V20h-5v-5.500h-4V20H5v-7.600l-.8.700-1.700-1.900z"/></svg>',
  kisi: '<svg viewBox="0 0 24 24"><path d="M12 12.500a4.700 4.700 0 1 0 0-9.400 4.700 4.700 0 0 0 0 9.400zM3.500 21c.4-4.300 3.800-6.700 8.500-6.700s8.100 2.400 8.500 6.700z"/></svg>',
  kapa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/></svg>',
  ses: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4.500v15L8 15H4z"/><path d="M16 8.500c2 2 2 5 0 7M18.500 6c3.400 3.400 3.400 8.600 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  sessiz: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4.500v15L8 15H4z"/><path d="M16.500 9.500l5 5M21.500 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};
const TEL = {
  on: false,
  ekran: '',
  bl: [],
  fg: new Map(),
  kl: [],
  sonAc: 0,
  sonOlay: 0,
  // ---------- kayıt: save.tel her okumada doğrulanır, boyutu sınırlıdır
  S() {
    if (this.kr !== save.tel) save.tel = this.kr = this.duz(save.tel);
    return save.tel;
  },
  duz(r) {
    r = obj(r);
    const N = (v, d, a, b) => clamp(num(v, d), a, b),
      Z = Math.floor(Date.now() / 1000),
      yazi = (x, n) => (typeof x === 'string' ? x.slice(0, n) : ''),
      harita = (o, f, n) => {
        const q = {};
        for (const k of Object.keys(obj(o)).slice(-(n || 60))) {
          const v = f(o[k], k);
          if (v !== undefined && /^[\w.:-]{1,40}$/.test(k)) q[k] = v;
        }
        return q;
      },
      say = (v) => (typeof v === 'number' && isFinite(v) ? v : undefined),
      s = { v: 1, k: {}, m: {}, u: {}, b: {}, g: {}, h: {} };
    for (const k in TELD.KISI) s.k[k] = Math.round(N(obj(r.k)[k], k === 'nazli' ? 72 : 60, 0, 100));
    const yeni = r.v !== 1;
    for (const c of TELD.SIRA) {
      const M = obj(r.m)[c];
      s.m[c] = Array.isArray(M)
        ? M.filter((x) => Array.isArray(x) && (x[0] === 'ben' || TELD.KISI[x[0]]) && 'ysrcpf'.includes(x[1]) && x[1] && typeof x[2] === 'string')
            .slice(-24)
            .map((x) => [x[0], x[1], x[2].slice(0, 220), N(x[3], Z, 0, Z + 60) | 0, x[4] === 1 ? 1 : 2])
        : TELD.GECMIS[c].map((x) => [x[0], x[1], x[2], Z - x[3] * 60, 2]);
      s.u[c] = N(obj(r.u)[c], 0, 0, 99) | 0;
      const b = obj(r.b)[c],
        t = b && TELD.T.find((q) => q.id === b.t && q.c === c);
      if (t && Array.isArray(t.n[b.d])) s.b[c] = { t: b.t, d: b.d, i: N(b.i, 0, 0, t.n[b.d][0].length) | 0, x: harita(b.x, (v) => (typeof v === 'string' ? v.slice(0, 60) : say(v)), 12), z: N(b.z, Z, 0, Z) };
    }
    s.g = harita(r.g, (v, k) => (TELD.T.some((t) => t.id === k) ? say(v) : undefined), 200);
    s.h = harita(r.h, say, 40);
    s.z = r.z && TELD.SIRA.includes(r.z.c) ? { k: yazi(r.z.k, 12), c: r.z.c, x: yazi(r.z.x, 60) } : null;
    s.pl = N(r.pl, yeni ? Object.keys(save.planes).length : 0, 0, 999) | 0;
    s.o = { d: yazi(obj(r.o).d, 10), n: N(obj(r.o).n, 0, 0, 99) | 0, p: N(obj(r.o).p, 0, 0, 99999) | 0, s: N(obj(r.o).s, 0, 0, 999) | 0 };
    s.ses = r.ses === 0 ? 0 : 1;
    s.ig = TIG.duz(obj(r.ig), N, yazi, harita, say);
    s.tt = TTK.duz(obj(r.tt), N, yazi, harita, say);
    return s;
  },
  kaydet() {
    const S = this.S();
    let n = JSON.stringify(S).length;
    while (n > 27000) {
      let u = '';
      for (const c in S.m) if (!u || S.m[c].length > S.m[u].length) u = c;
      if (S.m[u].length < 8) break;
      S.m[u].splice(0, 3);
      n = JSON.stringify(S).length;
    }
    Store.changed();
  },
  bugun() {
    const d = new Date(),
      k = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(),
      o = this.S().o;
    if (o.d !== k) Object.assign(o, { d: k, n: 0, p: 0, s: 0 });
    return o;
  },
  // aileden gelen para: günde en çok 4 hediye, toplam 1.600 TL
  hediye(n) {
    const o = this.bugun();
    if (o.n >= 4 || o.p + n > 1600) return false;
    o.n++;
    o.p += n;
    if (!save.admin) save.money += n;
    UI.money();
    return true;
  },
  ode(n) {
    if (!save.admin && save.money < n) {
      AU.deny();
      UI.toast('Hesabında ' + fmt(n) + ' TL yok. Bir uçuş yap, sonra gönder.');
      return false;
    }
    if (!save.admin) save.money -= n;
    UI.money();
    return true;
  },
  unread() {
    if (!save.hc) return 0;
    const S = this.S();
    let n = 0;
    for (const c in S.u) n += S.u[c];
    return n + S.ig.u + S.tt.u;
  },
  say() {
    const n = this.unread();
    if (n !== this.sonSay) {
      this.sonSay = n;
      HK.run('tel', n);
    }
    if (this.on && this.ekran === 'ana') this.rozet();
  },
  // ---------- sesler
  zil(k) {
    if (!this.S().ses) return;
    const L = {
      wa: () => (AU.tone('sine', 1180, 0, 0.09, 0.16), AU.tone('sine', 1570, 0, 0.08, 0.26, 0.09)),
      ig: () => (AU.tone('triangle', 1960, 1470, 0.06, 0.18), AU.tone('sine', 2940, 0, 0.03, 0.2, 0.05)),
      tt: () => (AU.tone('sine', 520, 780, 0.1, 0.11), AU.tone('sine', 780, 1040, 0.08, 0.12, 0.1)),
      gon: () => AU.tone('sine', 640, 980, 0.05, 0.09),
      kilit: () => (AU.noiseHit('bandpass', 2600, 4, 0.05, 0.04), AU.tone('sine', 420, 300, 0.05, 0.05)),
      foto: () => (AU.noiseHit('highpass', 3200, 2, 0.14, 0.05), AU.noiseHit('bandpass', 1800, 3, 0.1, 0.06, 900)),
      para: () => AU.coin(4),
      cal: () => [0, 1, 2, 3].forEach((i) => AU.tone('triangle', [784, 988, 1175, 988][i], 0, 0.07, 0.2, i * 0.16)),
      kapan: () => (AU.tone('sine', 480, 0, 0.07, 0.14), AU.tone('sine', 360, 0, 0.07, 0.2, 0.16)),
    }[k];
    if (L) L();
  },
  // durdurulabilen ses kanalı (sesli mesaj, arama, kısa video)
  kanal(v) {
    if (!AU.ctx) return null;
    const g = AU.ctx.createGain();
    g.gain.value = v == null ? 1 : v;
    g.connect(AU.sfx);
    return g;
  },
  nota(bus, type, f0, f1, v, d, t0, ff) {
    if (!bus || !AU.ctx) return;
    const c = AU.ctx,
      t = c.currentTime + Math.max(0, t0 || 0),
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + d);
    let n = o;
    if (ff) {
      const f = c.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = ff;
      f.Q.value = 2.2;
      o.connect(f);
      n = f;
    }
    n.connect(g);
    g.connect(bus);
    AU.env(g, t, Math.min(0.012, d * 0.3), v, d);
    o.start(t);
    o.stop(t + d + 0.05);
  },
  hisirti(bus, type, f, q, v, d, t0, f1) {
    if (!bus || !AU.ctx) return;
    const c = AU.ctx,
      t = c.currentTime + Math.max(0, t0 || 0),
      s = c.createBufferSource(),
      b = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = AU.noise;
    s.loop = true;
    b.type = type;
    b.frequency.setValueAtTime(f, t);
    if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + d);
    b.Q.value = q;
    s.connect(b);
    b.connect(g);
    g.connect(bus);
    AU.env(g, t, Math.min(0.02, d * 0.3), v, d);
    s.start(t, Math.random());
    s.stop(t + d + 0.05);
  },
  // konuşma mırıltısı: hece hece, kişinin ses perdesinden
  miril(bus, kim, sn) {
    const p = (TELD.KISI[kim] || { ses: 140 }).ses,
      F = [500, 850, 1250, 700, 1600, 420];
    let t = 0.05;
    while (t < sn - 0.1) {
      const d = rnd(0.08, 0.17),
        f = p * rnd(0.86, 1.22);
      this.nota(bus, 'sawtooth', f, f * rnd(0.86, 1.12), 0.26, d, t, F[(Math.random() * 6) | 0] * (p > 250 ? 1.35 : 1));
      this.nota(bus, 'triangle', f, f, 0.05, d, t);
      t += d + (Math.random() < 0.16 ? rnd(0.12, 0.26) : 0.015);
    }
  },
  sustur(bus) {
    if (!bus || !AU.ctx) return;
    bus.gain.setTargetAtTime(0, AU.ctx.currentTime, 0.02);
    setTimeout(() => bus.disconnect(), 160);
  },
  // ---------- fotoğraf: oyunun kendi görüntüsünden
  kirp(w, h) {
    const c = TCZ.tuval(w, h),
      g = c.getContext('2d'),
      s = GX.cv,
      k = Math.min(s.width / w, s.height / h),
      a = w * k,
      b = h * k;
    g.imageSmoothingQuality = 'high';
    g.drawImage(s, (s.width - a) / 2, (s.height - b) / 2, a, b, 0, 0, w, h);
    return c;
  },
  cekebilir() {
    return GX.ok && GX.renderer && FM.active && FM.a && FM.ob && !FM.eo && !FM.cmp && !(typeof SN !== 'undefined' && SN.on);
  },
  simdi(w, h) {
    if (!(GX.ok && GX.renderer && FM.active && FM.ob)) return null;
    GX.render();
    return this.kirp(w, h);
  },
  // güzel açıdan poz: 0 önden çapraz, 1 yandan alçak, 2 arkadan, 3 yukarıdan
  poz(n, w, h) {
    if (!this.cekebilir()) return null;
    const P = [
      { a: 0.62, e: 0.13, f: 34 },
      { a: 1.62, e: 0.05, f: 28 },
      { a: 2.62, e: 0.2, f: 38 },
      { a: 0.95, e: 0.72, f: 34 },
    ][n % 4];
    this.pz = Object.assign({ o: w / h }, P);
    let c = null;
    try {
      FM.camera(0);
      GX.render();
      c = this.kirp(w, h);
    } catch (e) {
      console.warn('poz', e);
    }
    this.pz = null;
    FM.camera(0);
    GX.render();
    return c;
  },
  fotoSakla(c) {
    const k = 'k' + ((this.fn = (this.fn || 0) + 1), Date.now().toString(36)) + this.fn;
    this.fg.set(k, c);
    if (this.fg.size > 18) this.fg.delete(this.fg.keys().next().value);
    return k;
  },
  // kayıttaki fotoğraf: bellekte varsa kendisi, yoksa o uçak için çizilmiş hâli
  foto(k, uc, w, h) {
    const c = this.fg.get(k);
    if (c) return c;
    const L = { c172: 'karli', hurkus: 'karli', b350: 'balon', g650: 'gunbatimi', f16: 'sahin', b738: 'istanbul', b744: 'gunbatimi', hurjet: 'sahin', kaan: 'sahin', a380: 'istanbul', r44: 'balon', gokbey: 'karli', atak: 'sahin' };
    return TCZ.resim(L[uc] || 'gunbatimi', w || 480, h || 600);
  },
  // ---------- uçuş kareleri: kısa video için bütün uçuştan 26 küçük kare
  kare(o) {
    if (!o && (this.kz -= 1) > 0) return;
    const t = performance.now();
    if (!o && t < (this.ks || 0)) {
      this.kz = 12;
      return;
    }
    this.kz = 12;
    this.ka = this.ka || (GX.q === 'low' ? 3600 : 2400);
    this.ks = t + this.ka;
    const L = this.kl;
    if (L.length >= 26) {
      this.kl = L.filter((x, i) => x.o || i % 2 === 0);
      if (this.kl.length > 22) this.kl.splice(1, 6);
      this.ka *= 1.7;
    }
    this.kl.push({ c: this.kirp(180, 320), o: o ? 1 : 0, y: o || '' });
  },
};

// ---------- ekran düzeni
TEL.el = $('#tel');
TEL.kasa = TEL.el.querySelector('.t-kasa');
TEL.gov = TEL.el.querySelector('.t-gov');
TEL.ban = $('#tel-ban');
TEL.duzen = function () {
  const w = innerWidth,
    h = innerHeight,
    u = !!FM.on && UI.cur === 'fhud',
    E = this.el.classList;
  // telefon her ekranda sağ alt köşede durur; içi hep aynı dikey düzendir, kasa küçülür
  const kisa = h < 520,
    o = kisa ? 0.74 : w < 560 ? 0.8 : 0.9,
    boy = Math.round(Math.min(660, (kisa ? h - 14 : Math.min(610, h * 0.68)) / o));
  E.add('masa');
  E.toggle('ucta', u);
  E.toggle('kisa', kisa);
  this.o = o;
  this.el.style.setProperty('--o', o);
  this.el.style.setProperty('--lh', boy + 'px');
  this.el.style.setProperty('--fh', clamp(boy - 260, 230, 390) + 'px');
};
// uygulama: { ad, ac(kök, bilgi), kapat(), geri() → bool, tazele() }
Object.defineProperty(TEL, 'U', { get: () => ({ wa: TWA, ig: TIG, tt: TTK }) });
TEL.open = function (k, a) {
  if (!save.hc || UI.cur === 's-intro' || $('#load').style.display === 'flex' && !GX.ok) return;
  this.duzen();
  if (!this.on) {
    this.on = true;
    this.S();
    this.bugun();
    clearTimeout(this.kt);
    this.el.hidden = false;
    this.duvar();
    void this.el.offsetWidth;
    this.el.classList.add('acik');
    this.zil('kilit');
    this.banKapa();
    this.saat();
    this.duzen();
    if (FM.on) IN.mx = IN.my = 0;
    WAKIT.ucakBak();
    const uzak = Date.now() - this.sonAc > 45000;
    if (k) this.ac(k, a, true);
    else if (uzak) this.kilit();
    else this.ana();
  } else if (k) this.ac(k, a);
  this.say();
};
TEL.close = function () {
  if (!this.on) return;
  this.on = false;
  this.sonAc = Date.now();
  if (this.uyg) this.uyg.kapat();
  this.uyg = null;
  this.ekran = '';
  if (document.activeElement && this.el.contains(document.activeElement)) document.activeElement.blur();
  this.el.classList.remove('acik');
  clearTimeout(this.st);
  this.zil('kilit');
  this.kt = setTimeout(() => {
    this.el.hidden = true;
    this.gov.textContent = '';
  }, 420);
  this.say();
};
TEL.toggle = function () {
  this.on ? this.close() : this.open();
};
TEL.saat = function () {
  clearTimeout(this.st);
  if (!this.on) return;
  const d = new Date(),
    s = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  this.el.querySelector('.t-saat').textContent = s;
  const b = this.gov.querySelector('.t-bsaat');
  if (b) b.textContent = s;
  // pil oturum boyunca iner, hangarda şarj olur; sinyal irtifayla zayıflar
  const u = FM.on && FM.a && FM.st === 'uc' && FM.a.agl > 1200;
  this.pil = clamp((this.pil == null ? 91 : this.pil) + (FM.on ? -0.35 : 0.5), 12, 100);
  const n = u ? 1 : 4,
    p = Math.round(this.pil);
  let q = '';
  if (u) q += TIK.ucak;
  else {
    q += '<svg viewBox="0 0 24 24">';
    for (let i = 0; i < 4; i++) q += `<rect x="${2 + i * 5.5}" y="${16 - i * 4}" width="3.800" height="${4 + i * 4}" rx="1.200" opacity="${i < n ? 1 : 0.35}"/>`;
    q += '</svg>';
  }
  q += TIK.wifi;
  q += `<svg viewBox="0 0 34 24" class="t-pil"><rect x="1.500" y="5" width="27" height="14" rx="4.500" fill="none" stroke="currentColor" stroke-width="1.800" opacity=".6"/><rect x="4" y="7.500" width="${(22 * p) / 100}" height="9" rx="2.400" fill="${p < 20 ? '#ff5a48' : 'currentColor'}"/><rect x="30" y="9.500" width="2.400" height="5" rx="1.200" opacity=".6"/></svg><em>%${p}</em>`;
  this.el.querySelector('.t-ik').innerHTML = q;
  this.st = setTimeout(() => this.saat(), 12000);
};
// duvar kâğıdı: oyuncunun uçağının pozu; uçak ya da boya değişince yenilenir
TEL.duvar = function () {
  const D = this.el.querySelector('.t-duv'),
    f = FM.a ? FM.a.id + JSON.stringify(obj(save.fits[FM.a.id])).slice(0, 600) + FW.key : '';
  const yer = 'd',
    k = f + yer;
  if (this.dk === k && D.width > 2) return;
  const [w, h] = [420, 880];
  const c = this.poz(0, w, h);
  if (c || D.width < 3 || this.dy !== yer) {
    const s = c || TCZ.resim('gunbatimi', w, h);
    D.width = w;
    D.height = h;
    const g = D.getContext('2d');
    g.drawImage(s, 0, 0, w, h);
    g.fillStyle = TCZ.gr(g, 0, 0, 0, h, ['rgba(6,9,18,.5)', 'rgba(6,9,18,.08)', 'rgba(6,9,18,.06)', 'rgba(6,9,18,.62)']);
    g.fillRect(0, 0, w, h);
    this.dy = yer;
    if (c) this.dk = k;
  }
};
TEL.ekle = function (cls) {
  const d = el('div', 't-sy ' + cls);
  this.gov.append(d);
  return d;
};
TEL.temizle = function (d) {
  for (const x of [...this.gov.children]) if (x !== d) x.remove();
};
TEL.dg = function (cls, html, ad, fn) {
  const b = el('button', cls);
  b.type = 'button';
  b.innerHTML = html;
  if (ad) b.setAttribute('aria-label', ad);
  b.onclick = (e) => {
    e.stopPropagation();
    fn(e, b);
  };
  return b;
};
TEL.pp = function (id, cls) {
  const i = el('span', 't-pp' + (cls ? ' ' + cls : ''));
  i.style.backgroundImage = 'url(' + TCZ.pp(id) + ')';
  return i;
};
const TGUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
  TAY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
TEL.once = (t) => {
  const s = Math.max(0, Date.now() / 1000 - t);
  return s < 60 ? 'şimdi' : s < 3600 ? Math.floor(s / 60) + ' dk' : s < 86400 ? Math.floor(s / 3600) + ' sa' : Math.floor(s / 86400) + ' gün';
};
TEL.kilit = function () {
  this.ekran = 'kilit';
  this.el.dataset.e = 'kilit';
  const d = this.ekle('t-kilit'),
    n = new Date();
  this.temizle(d);
  const u = el('div', 't-ks');
  u.append(el('span', 't-tarih', n.getDate() + ' ' + TAY[n.getMonth()] + ' ' + TGUN[n.getDay()]), el('b', 't-bsaat'));
  const f = fitOf(save.plane),
    P = planeById(save.plane);
  u.append(el('span', 't-kalt', FM.on && FM.a && FM.st === 'uc' ? (FM.a.gnd ? 'Yerde' : 'Uçuşta, ' + UN.H(FM.a.agl)) : (P.s || P.name) + ' hangarda, ' + engById(f.eng).n));
  const L = el('div', 't-bls'),
    S = this.S();
  let B = this.bl.slice();
  if (!B.length)
    for (const c of TELD.SIRA)
      if (S.u[c]) {
        const m = S.m[c][S.m[c].length - 1];
        if (m) B.push({ k: 'wa', id: c, ad: TWA.ad(c), y: TWA.ozet(m, c), t: m[3], n: S.u[c] });
      }
  B = B.slice(-5).reverse();
  for (const b of B) {
    const x = this.bilKart(b);
    x.onclick = () => this.ac(b.k, b.id);
    L.append(x);
  }
  if (!B.length) L.append(el('p', 't-bos', 'Yeni bildirim yok. Aile sofrada, telefonlar sessizde.'));
  const a = this.dg('t-ac', '<i></i>Açmak için dokun ya da yukarı kaydır', 'Kilidi aç', () => this.ana(1));
  d.append(u, L, a);
  let y0 = null;
  d.onpointerdown = (e) => {
    y0 = e.clientY;
  };
  d.onpointerup = (e) => {
    if (y0 !== null && y0 - e.clientY > 46) this.ana(1);
    y0 = null;
  };
  this.saat();
};
TEL.bilKart = function (b) {
  const x = el('button', 't-bil'),
    y = el('span', 't-by');
  x.type = 'button';
  const u = el('span', 't-bu');
  u.append(el('b', '', b.ad), el('time', '', this.once(b.t)));
  y.append(u, el('span', 't-bm', b.y));
  const p = this.pp(b.id && (TCZ.Y[b.id] || TELD.GRUP[b.id] || TELD.IGK[b.id]) ? b.id : 'hasan');
  const r = el('i', 't-rz');
  r.innerHTML = TSIM[b.k];
  p.append(r);
  x.append(p, y);
  return x;
};
// uygulama simgeleri: kendi çizimlerimiz
const TSIM = {
  wa: '<svg viewBox="0 0 64 64"><defs><linearGradient id="ti1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fd38a"/><stop offset="1" stop-color="#0a6a55"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#ti1)"/><path d="M37 13h7a11 11 0 0 1 11 11v4a11 11 0 0 1-6 9.800V44l-7-5h-5z" fill="#fff" opacity=".45"/><path d="M20 17h14a12 12 0 0 1 12 12v3a12 12 0 0 1-12 12h-8l-9.500 7v-8.500A12 12 0 0 1 8 32v-3a12 12 0 0 1 12-12z" fill="#fff"/><path d="M27 38.500c-5-3.500-7.500-6-7.500-8.900 0-2 1.500-3.500 3.500-3.500 1.600 0 3 .8 4 2.300 1-1.500 2.400-2.300 4-2.300 2 0 3.500 1.500 3.500 3.500 0 2.900-2.500 5.400-7.500 8.900z" fill="#0f8a68"/></svg>',
  ig: '<svg viewBox="0 0 64 64"><defs><linearGradient id="ti2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ffb648"/><stop offset=".45" stop-color="#e8456e"/><stop offset="1" stop-color="#5a3bc4"/></linearGradient><linearGradient id="ti3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4fd8"/><stop offset="1" stop-color="#ffb06a"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#ti2)"/><g transform="rotate(-9 32 32)"><rect x="14" y="11" width="36" height="42" rx="4" fill="#fffaf0"/><rect x="18" y="15" width="28" height="27" rx="2" fill="url(#ti3)"/><circle cx="38" cy="23" r="4" fill="#fff3c0"/><path d="M18 42l9-12 6 7 4-4 9 9z" fill="#3a1f5c"/><path d="M27 47.500h10" stroke="#c9bda6" stroke-width="2.500" stroke-linecap="round"/></g></svg>',
  tt: '<svg viewBox="0 0 64 64"><defs><linearGradient id="ti4" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2f45"/><stop offset="1" stop-color="#06070d"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#ti4)"/><rect x="21" y="12" width="22" height="40" rx="6" fill="none" stroke="#fff" stroke-width="3.400"/><path d="M28.500 24.500l10 7.500-10 7.500z" fill="#fff"/><path d="M15 24v16M9.500 28.500v7" stroke="#3fe0d0" stroke-width="3.600" stroke-linecap="round"/><path d="M49 24v16M54.500 28.500v7" stroke="#ff4f6d" stroke-width="3.600" stroke-linecap="round"/></svg>',
};
TEL.ADLAR = { wa: 'WhatsApp', ig: 'Instagram', tt: 'TikTok' };
TEL.ana = function (an) {
  if (this.uyg) {
    const e = this.gov.querySelector('.t-app');
    this.uyg.kapat();
    this.uyg = null;
    if (e) {
      e.classList.remove('gir');
      e.classList.add('cik');
      setTimeout(() => e.remove(), 260);
    }
  }
  this.bl = this.bl.filter((b) => this.okunmamis(b));
  this.ekran = 'ana';
  this.el.dataset.e = 'ana';
  const d = el('div', 't-sy t-ana' + (an ? ' gel' : ''));
  this.gov.prepend(d);
  for (const x of [...this.gov.children]) if (x !== d && !x.classList.contains('cik')) x.remove();
  const n = new Date(),
    W = el('div', 't-wid'),
    F = save.fstat,
    sol = el('div', 't-w1');
  sol.append(el('b', 't-bsaat'), el('span', '', n.getDate() + ' ' + TAY[n.getMonth()] + ' ' + TGUN[n.getDay()]));
  const uc = this.dg('t-w2', '', 'Uçuş özeti', () => this.ac('ig', 'profil'));
  const P = planeById(save.plane);
  uc.append(el('em', '', 'Kaptan Hasan'), el('b', '', (P.s || P.name).replace(/-/g, '\u2011')), el('span', '', F.land ? F.land + ' iniş, en iyisi ' + fmt(F.best) : 'İlk inişin seni bekliyor'));
  W.append(sol, uc);
  const A = el('div', 't-uyg');
  for (const k of ['wa', 'ig', 'tt']) {
    const b = this.dg('t-ui', '<span class="t-is">' + TSIM[k] + '<i class="t-ro" hidden></i></span><span class="t-ud">' + this.ADLAR[k] + '</span>', this.ADLAR[k], (e, q) => this.ac(k, null, false, q));
    b.dataset.k = k;
    A.append(b);
  }
  const al = el('div', 't-alt'),
    ses = this.dg('t-hap', '', 'Bildirim sesi', () => {
      const S = this.S();
      S.ses = S.ses ? 0 : 1;
      this.kaydet();
      sy();
      this.zil('wa');
    }),
    sy = () => {
      ses.innerHTML = (this.S().ses ? TIK.ses : TIK.sessiz) + '<span>' + (this.S().ses ? 'Sesli' : 'Sessiz') + '</span>';
    };
  sy();
  al.append(
    ses,
    this.dg('t-hap ana', '<span>' + (FM.on && UI.cur === 'fhud' ? 'Uçuşa dön' : 'Oyuna dön') + '</span>', '', () => this.close()),
  );
  d.append(W, A, al);
  this.rozet();
  this.saat();
};
TEL.rozet = function () {
  const S = this.S(),
    N = { wa: 0, ig: S.ig.u, tt: S.tt.u };
  for (const c in S.u) N.wa += S.u[c];
  for (const b of this.gov.querySelectorAll('.t-ui')) {
    const r = b.querySelector('.t-ro'),
      n = N[b.dataset.k];
    r.hidden = !n;
    r.textContent = n > 99 ? '99+' : n;
  }
};
TEL.ac = function (k, a, hemen, ikon) {
  const U = this.U[k];
  if (!U) return;
  if (this.uyg === U) {
    if (a != null) U.git(a);
    return;
  }
  if (this.uyg) this.uyg.kapat();
  this.uyg = U;
  this.ekran = k;
  this.el.dataset.e = k;
  this.bl = this.bl.filter((b) => b.k !== k || (k === 'wa' && a && b.id !== a));
  const d = el('div', 't-sy t-app t-' + k),
    ek = this.gov.getBoundingClientRect(),
    r = ikon && ikon.querySelector('.t-is').getBoundingClientRect();
  if (r) d.style.transformOrigin = (r.left + r.width / 2 - ek.left) / this.o + 'px ' + (r.top + r.height / 2 - ek.top) / this.o + 'px';
  d.classList.add('gir');
  this.gov.append(d);
  if (!hemen) AU.tone('sine', 900, 1200, 0.025, 0.05);
  U.ac(d, a);
  setTimeout(() => {
    if (this.uyg === U) this.temizle(d);
  }, 340);
  this.say();
};
TEL.geri = function () {
  if (!this.on) return;
  if (this.uyg) {
    if (!this.uyg.geri()) this.ana();
  } else if (this.ekran === 'ana') this.close();
  else this.close();
};
TEL.okunmamis = function (b) {
  const S = this.S();
  return b.k === 'wa' ? S.u[b.id] > 0 : S[b.k].u > 0;
};
// ---------- bildirim: telefon kapalıysa oyunun üstünde küçük şerit, açıksa telefonun içinde
TEL.bildir = function (k, id, ad, y) {
  if (SV.on) return; // savaşta telefon susar
  const b = { k, id, ad, y: String(y).slice(0, 110), t: Date.now() / 1000 };
  this.bl = this.bl.filter((x) => !(x.k === k && x.id === id));
  this.bl.push(b);
  if (this.bl.length > 8) this.bl.shift();
  this.zil(k);
  if (this.on) {
    this.titre();
    if (this.ekran === 'kilit') this.kilit();
    else if (k !== 'wa' || this.uyg !== TWA || TWA.c) this.icBan(b);
  } else this.disBan(b);
  if (document.body.classList.contains('touch') && navigator.vibrate) {
    try {
      navigator.vibrate(35);
    } catch (e) {
      /* yok */
    }
  }
};
TEL.titre = function () {
  this.kasa.classList.remove('titre');
  void this.kasa.offsetWidth;
  this.kasa.classList.add('titre');
};
TEL.icBan = function (b) {
  const I = this.el.querySelector('.t-ib');
  I.textContent = '';
  const x = this.bilKart(b);
  I.append(...x.childNodes);
  I.onclick = () => {
    I.classList.remove('g');
    this.ac(b.k, b.id);
  };
  I.hidden = false;
  void I.offsetWidth;
  I.classList.add('g');
  clearTimeout(this.it);
  this.it = setTimeout(() => {
    I.classList.remove('g');
    this.it = setTimeout(() => (I.hidden = true), 300);
  }, 3600);
};
TEL.disBan = function (b, ek) {
  // çalan arama şeridini mesaj şeridi örtmesin
  if (!ek && TWA.gl) return;
  // savaşta ve savaş ekranlarında şerit çıkmaz; mesaj telefonda okunmamış olarak bekler
  if (!ek && (SV.on || UI.cur === 's-sav' || UI.cur === 's-svs')) return;
  const B = this.ban;
  B.textContent = '';
  const x = this.bilKart(b);
  x.onclick = () => {
    this.banKapa();
    if (ek) ek.ac();
    else this.open(b.k, b.id);
  };
  B.append(x);
  if (ek) {
    const d = el('div', 't-bd');
    d.append(
      this.dg('t-yan', TIK.ara, 'Yanıtla', () => {
        this.banKapa();
        ek.ac();
      }),
      this.dg('t-red', TIK.ara, 'Reddet', () => {
        this.banKapa();
        ek.red();
      }),
    );
    B.append(d);
  }
  B.classList.toggle('ucta', !!FM.on);
  B.hidden = false;
  void B.offsetWidth;
  B.classList.add('g');
  clearTimeout(this.bt);
  this.bt = setTimeout(() => this.banKapa(), ek ? 14000 : 5200);
};
TEL.banKapa = function () {
  clearTimeout(this.bt);
  if (this.ban.hidden) return;
  this.ban.classList.remove('g');
  this.bt = setTimeout(() => (this.ban.hidden = true), 320);
};

// ---------- alttan açılan sayfa (yorumlar, fotoğraf seçme)
TEL.sayfa = function (kok, baslik, dol) {
  const s = el('div', 't-pan'),
    i = el('div', 't-pi'),
    h = el('div', 't-ph');
  const kapa = () => {
    s.classList.remove('g');
    if (s.kapandi) return;
    s.kapandi = true;
    if (TEL.uyg && TEL.uyg.panBitti) TEL.uyg.panBitti();
    setTimeout(() => s.remove(), 260);
  };
  s.kapa = kapa;
  h.append(el('b', '', baslik), this.dg('t-kc', TIK.kapa, 'Kapat', kapa));
  i.append(h);
  s.append(i);
  s.onclick = (e) => {
    if (e.target === s) kapa();
  };
  dol(i, kapa);
  kok.append(s);
  void s.offsetWidth;
  s.classList.add('g');
  return s;
};
TEL.panKapa = function (kok) {
  const s = kok && [...kok.querySelectorAll('.t-pan')].filter((x) => !x.kapandi).pop();
  if (s) s.kapa();
  return !!s;
};
// kalp patlaması
TEL.kalpler = function (kok, x, y) {
  for (let i = 0; i < 7; i++) {
    const k = el('i', 't-kp');
    k.innerHTML = TIK.kalp;
    k.style.cssText = `left:${x}px;top:${y}px;--x:${rnd(-70, 70)}px;--y:${rnd(-120, -40)}px;--r:${rnd(-40, 40)}deg;--s:${i ? rnd(0.3, 0.7) : 1.6};color:${i % 2 ? '#ff5470' : '#f6e2ae'}`;
    kok.append(k);
    setTimeout(() => k.remove(), 950);
  }
};
// çift dokunma
TEL.cift = function (e, tek, cift) {
  let t = 0,
    z = 0;
  e.addEventListener('click', (v) => {
    const n = performance.now(),
      r = e.getBoundingClientRect();
    if (n - t < 300) {
      clearTimeout(z);
      t = 0;
      cift((v.clientX - r.left) / TEL.o, (v.clientY - r.top) / TEL.o);
    } else {
      t = n;
      if (tek) z = setTimeout(() => tek(v), 300);
    }
  });
};

// ---------- olaylar: oyundan telefona. Fazla mesaj yağmasın diye aralıklı.
const WAKIT = {
  f: null,
  // olay türüne göre en kısa ara (sn)
  A: { kalkis: 200, takla: 240, taklaCok: 400, loop: 300, gece: 500, firtina: 500, yuksek: 600, ses: 900, uzun: 500, yakit: 120, rota: 90, once: 240, ucak: 20, paraAz: 1500, gorev: 60, gun: 420, kirgin: 3000 },
  s: {},
  bas() {
    return { t: 0, hv: 0, e: 0, n: 0 };
  },
  olay(w, x, o) {
    if (!save.hc) return false;
    const n = Date.now() / 1000,
      q = o || {},
      kok = w.split(':')[0];
    if (!q.zorla) {
      if (n - (this.s[kok] || 0) < (this.A[kok] || 0)) return false;
      if (n - TEL.sonOlay < (q.ara == null ? 40 : q.ara)) return false;
      if (TEL.unread() > 14) return false;
    }
    const ok = TWA.olay(w, x || {}, q);
    if (ok) {
      this.s[kok] = n;
      if (!q.sayma) TEL.sonOlay = n;
    }
    return ok;
  },
  baglam() {
    const a = FM.a,
      P = planeById(a ? a.id : save.plane);
    return { ucak: P.s || P.name, n: FM.tkN || 0, yuk: a ? fmt(Math.round(Math.max(0, a.agl) / 10) * 10) : '0', hiz: a ? fmt(a.V * 3.6) : '0' };
  },
  ucakBak() {
    if (!save.hc) return;
    const S = TEL.S(),
      n = Object.keys(save.planes).filter((k) => save.planes[k]).length;
    if (n > S.pl) {
      const ilk = S.pl === 0;
      S.pl = n;
      if (!ilk) {
        this.olay('ucak', { ucak: planeById(save.plane).s || planeById(save.plane).name }, { ara: 0, gec: 2500 });
        TIG.oto('ucak');
      }
      TEL.kaydet();
    } else if (n < S.pl) S.pl = n;
  },
  // saat başı değil, sakin bir aralıkla: günün saatine ya da havadan sudan
  nabiz() {
    clearTimeout(this.z);
    this.z = setTimeout(() => this.nabiz(), 60000);
    if (document.hidden || !save.hc || !GX.ok) return;
    const S = TEL.S(),
      h = new Date().getHours(),
      n = Date.now() / 1000;
    this.ucakBak();
    if (n - TEL.sonOlay < 330 || TEL.unread() > 5) return;
    if (FM.on && FM.st !== 'uc') return;
    const kir = Object.values(S.k).filter((v) => v < 40).length > 1;
    if (kir && this.olay('kirgin', this.baglam())) return;
    if (!save.admin && save.money < 1500 && this.olay('paraAz', this.baglam())) return;
    const g = h >= 6 && h < 11 ? 'sabah' : h >= 11 && h < 16 ? 'ogle' : h >= 16 && h < 23 ? 'aksam' : 'geceev';
    if (!FM.on && Math.random() < 0.16 && TWA.gelenArama()) return;
    if (Math.random() < 0.45 && this.olay(g, this.baglam())) return;
    this.olay('gun', this.baglam());
  },
};
{
  const E = TEL.el;
  // dokunuşlar oyuna sızmasın: kamera sürükleme ve fareyle uçuş
  for (const t of ['pointermove', 'wheel', 'touchmove']) E.addEventListener(t, (e) => e.stopPropagation(), { passive: true });
  E.querySelector('.t-kapat').onclick = () => TEL.close();
  const C = E.querySelector('.t-cub');
  C.onclick = () => {
    if (TEL.uyg) TEL.ana();
    else if (TEL.ekran === 'kilit') TEL.ana(1);
    else TEL.close();
  };
  // soldan kaydırınca geri, alt çubuktan yukarı kaydırınca ana ekran
  let g = null;
  const K = E.querySelector('.t-ek');
  K.addEventListener(
    'pointerdown',
    (e) => {
      const r = K.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = r.bottom - e.clientY;
      g = x < 24 ? { t: 'g', x: e.clientX, y: e.clientY } : y < 26 ? { t: 'a', x: e.clientX, y: e.clientY } : null;
    },
    true,
  );
  K.addEventListener(
    'pointerup',
    (e) => {
      if (g && g.t === 'g' && e.clientX - g.x > 58 && Math.abs(e.clientY - g.y) < 70) TEL.geri();
      if (g && g.t === 'a' && g.y - e.clientY > 40 && TEL.uyg) TEL.ana();
      g = null;
    },
    true,
  );
  // düğmeye tıklayınca odak düğmede kalmasın: Boşluk tuşu uçaktaki freni kullansın
  E.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (b && e.detail > 0 && FM.on) b.blur();
  });
  addEventListener(
    'keydown',
    (e) => {
      const yaz = e.target.tagName === 'INPUT';
      if (UI.kw || e.ctrlKey || e.metaKey) return;
      if (TEL.on) {
        if (e.code === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (yaz && TEL.el.contains(e.target)) e.target.blur();
          else TEL.close();
          return;
        }
        if (yaz) return;
        if (e.code === keyOf('tel') && !e.repeat) {
          e.stopImmediatePropagation();
          TEL.close();
          return;
        }
        if (e.code === 'Backspace') {
          e.preventDefault();
          e.stopImmediatePropagation();
          TEL.geri();
          return;
        }
        // uçuşta uçuş tuşları çalışmaya devam eder; menülerde arkadaki ekran tuş almaz
        const ucta = FM.on && UI.cur === 'fhud';
        if (!ucta) {
          if (TEL.uyg && TEL.uyg.tus && TEL.uyg.tus(e.code)) e.preventDefault();
          e.stopImmediatePropagation();
        } else if ((e.code === 'Enter' || e.code === 'Space') && TEL.el.contains(document.activeElement)) e.stopImmediatePropagation();
        return;
      }
      if (yaz || e.repeat || e.code !== keyOf('tel') || $('#hlp').classList.contains('on')) return;
      if (['', 's-intro', 's-set'].includes(UI.cur)) return;
      e.stopImmediatePropagation();
      AU.init();
      TEL.open();
    },
    true,
  );
  addEventListener('resize', () => {
    if (TEL.on) {
      TEL.duzen();
      if (TEL.uyg && TEL.uyg.boy) TEL.uyg.boy();
    }
  });
  if (window.visualViewport)
    visualViewport.addEventListener('resize', () => {
      const k = innerHeight - visualViewport.height;
      E.style.setProperty('--klv', (TEL.on && k > 90 ? k : 0) + 'px');
      E.classList.toggle('klv', TEL.on && k > 90);
    });
  document.addEventListener('visibilitychange', () => {
    if (TEL.on && TEL.uyg && TEL.uyg.gorun) TEL.uyg.gorun(!document.hidden);
  });
  // kare yakalama: çizimden hemen sonra, aynı karede
  const ciz = GX.render;
  GX.render = function () {
    ciz.call(this);
    if (TEL.kf && !TEL.pz) {
      TEL.kare(TEL.kareIste);
      TEL.kareIste = '';
    }
    if (TEL.canli) TEL.canli();
  };
  HK.on('cam', (dt, C, look, up) => {
    const z = TEL.pz;
    if (!z) return;
    const a = FM.a,
      S = FM.ob.S,
      A = GX.VW / GX.VH,
      f = A < 1 ? Math.min(88, z.f * 1.25) : z.f,
      R = Math.max(S.len, S.span * 0.92) * (z.a > 1.3 && z.a < 1.9 ? 0.5 : 0.46),
      d = Math.min(R / (Math.tan((f * RAD) / 2) * Math.min(A, z.o)) + R * 0.35, 420),
      h = a.hdg + z.a;
    C.position.set(a.p.x + Math.cos(h) * Math.cos(z.e) * d, a.p.y + Math.sin(z.e) * d, a.p.z + Math.sin(h) * Math.cos(z.e) * d);
    C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 0.9);
    look.set(a.p.x, a.p.y + S.hg * 0.06, a.p.z);
    up.set(0, 1, 0);
    return { fov: z.f, near: 0.5 };
  });
  HK.on('act', (k) => {
    if (k !== 'tel') return;
    TEL.toggle();
    return true;
  });
  // ---- uçuş olayları
  HK.on('start', (m) => {
    WAKIT.f = WAKIT.bas();
    TEL.kl = [];
    TEL.ka = 0;
    TEL.ks = 0;
    TEL.kz = 0;
    TEL.kf = false;
    if (m !== 'inis' && m !== 'okul' && Math.random() < 0.6) WAKIT.olay('once', WAKIT.baglam(), { gec: 3500 });
    if (TEL.on) TEL.close();
  });
  HK.on('step', (dt) => {
    const f = WAKIT.f,
      a = FM.a;
    if (!f || !FM.on || FM.st !== 'uc') {
      TEL.kf = false;
      return;
    }
    f.t += dt;
    if (f.t < f.n) return;
    f.n = f.t + 0.5;
    TEL.kf = !a.crash;
    if (a.gnd) return;
    f.hv += 0.5;
    if (!f.k && a.agl > 25) {
      f.k = 1;
      TEL.kareIste = 'kalkış';
      if (FM.mode !== 'inis') WAKIT.olay('kalkis', WAKIT.baglam(), { gec: 3000, ara: 12 });
    }
    if (f.hv < 25) return;
    const b = () => WAKIT.baglam();
    if (!f.g && FW.key === 'gece' && f.hv > 40) f.g = WAKIT.olay('gece', b()) ? 1 : 0;
    if (!f.w && save.fset.wx === 'firtina' && f.hv > 45) f.w = WAKIT.olay('firtina', b()) ? 1 : 0;
    if (!f.y && a.agl > 3000) f.y = WAKIT.olay('yuksek', b()) ? 1 : 0;
    if (!f.s && a.V > 345) f.s = WAKIT.olay('ses', b(), { ara: 15 }) ? 1 : 0;
    if (!f.u && f.hv > 330) f.u = WAKIT.olay('uzun', b()) ? 1 : 0;
  });
  HK.on('takla', () => {
    const f = WAKIT.f;
    TEL.kareIste = 'takla';
    if (!f) return;
    f.tk = (f.tk || 0) + 1;
    if (f.tk === 1 || f.tk === 3) WAKIT.olay('takla', WAKIT.baglam(), { gec: 1800, ara: 14 });
    else if (f.tk >= 5 && !f.tc) f.tc = WAKIT.olay('taklaCok', WAKIT.baglam(), { gec: 1500, ara: 14 }) ? 1 : 0;
  });
  HK.on('loop', () => {
    if (WAKIT.f) WAKIT.olay('loop', WAKIT.baglam(), { gec: 1500, ara: 14 });
  });
  HK.on('dry', () => {
    WAKIT.olay('yakit', WAKIT.baglam(), { gec: 900, ara: 5 });
  });
  HK.on('td', () => {
    TEL.kareIste = 'iniş';
  });
  HK.on('rota', () => {
    let A = null;
    try {
      A = typeof HR !== 'undefined' ? HR.arr() : null;
      if (typeof A === 'string') A = HR.L.find((q) => q.ic === A);
    } catch (e) {
      A = null;
    }
    if (!A || !(A.city || A.name)) return;
    const yer = String(A.city || A.name).slice(0, 26);
    let km = 0;
    try {
      km = Math.round(HR.km());
    } catch (e) {
      /* yok */
    }
    if (yer === WAKIT.sonYer) return;
    WAKIT.sonYer = yer;
    clearTimeout(WAKIT.rz);
    WAKIT.rz = setTimeout(() => WAKIT.olay('rota', Object.assign(WAKIT.baglam(), { yer, hediye: TWA.hediyeAdi(yer), km: fmt(km || 400) }), { ara: 8 }), 2600);
  });
  HK.on('gorevBitti', (m, y) => {
    if (y === 0) return;
    WAKIT.gb = 1;
    WAKIT.olay('gorev', Object.assign(WAKIT.baglam(), { gorev: String((m && m.name) || 'Özel görev').slice(0, 40) }), { gec: 5200, zorla: 1 });
    TIG.oto('gorev', { x: String((m && m.name) || '').slice(0, 40) });
  });
  HK.on('roket', (f) => {
    const w = { geri: 'roketGeri', kalkti: 'roketKalkti', uzay: 'roketUzay' }[f];
    if (!w || Date.now() - (WAKIT['z' + w] || 0) < 180000) return;
    if (WAKIT.olay(w, WAKIT.baglam(), { ara: 4, gec: 700 })) WAKIT['z' + w] = Date.now();
    if (f === 'kalkti') TIG.oto('roket');
  });
  HK.on('finish', (r) => {
    const a = FM.a,
      S = TEL.S(),
      x = WAKIT.baglam(),
      ok = !r.bad,
      p = r.L ? r.L.s : 0;
    x.puan = p;
    TEL.kf = false;
    TEL.son = { p: a.id, s: p, tk: FM.tkN || 0, km: Math.round((FM.dst || 0) / 1000), h: Math.round((FM.tMax || a.V) * 3.6), bad: r.bad ? (r.soft ? 1 : 2) : 0, t: Math.floor(Date.now() / 1000), k: TEL.kl };
    const son = WAKIT.f;
    WAKIT.f = null;
    if (FM.mode === 'okul' && !ok) return void WAKIT.olay('pistDisi', x, { gec: 4000 });
    let w;
    if (r.bad && !r.soft) w = 'kaza';
    else if (r.bad) w = 'pistDisi';
    else if (p >= 85) w = 'inisIyi';
    else if (p >= 50) w = 'inisOrta';
    else w = 'inisSert';
    const gec = ok ? 4200 : 3000;
    // verilen söz: sağ salim dönünce tutulmuş sayılır
    if (S.z) {
      const z = S.z;
      S.z = null;
      if (w === 'kaza') WAKIT.olay('sozBozdu', x, { gec: 26000, zorla: 1, sayma: 1 });
      else if (z.k === 'aksam' || (son && son.hv > 40)) WAKIT.olay('sozTuttu:' + z.k, Object.assign(x, z.x ? { hediye: z.x } : {}), { gec: 15000, zorla: 1, sayma: 1 });
    }
    if (w === 'kaza') {
      TWA.olay('kaza', x, { gec, zorla: 1, c: 'nazli' });
      WAKIT.olay('kaza', x, { gec: 9000, zorla: 1, c: Math.random() < 0.6 ? 'ailem' : null });
    } else WAKIT.olay(w, x, { gec, zorla: w === 'inisIyi', ara: 20 });
    TIG.ucus(TEL.son);
    TTK.ucus(TEL.son);
    if (!save.admin && save.money < 1500) WAKIT.olay('paraAz', x, { gec: 20000, zorla: 1, sayma: 1 });
    TEL.kaydet();
  });
  HK.on('show', () => {
    if (save.hc && FM.home) WAKIT.ucakBak();
  });
  // ilk açılışta aileden merhaba
  const ilk = () => {
    if (!GX.ok || !save.hc || UI.cur !== 's-home') {
      setTimeout(ilk, 2500);
      return;
    }
    const S = TEL.S();
    TWA.devam();
    TEL.say();
    if (!S.g.ilk2) {
      TWA.olay('ilk', WAKIT.baglam(), { gec: 5000, c: 'nazli' });
      TWA.olay('ilk', WAKIT.baglam(), { gec: 26000, c: 'ailem' });
      TEL.sonOlay = Date.now() / 1000;
    }
    WAKIT.nabiz();
  };
  setTimeout(ilk, 1500);
}
