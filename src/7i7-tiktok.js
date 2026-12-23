// =====================================================================
//  TIKTOK: dikey video akışı, kendi uçuşundan video paylaşma
// =====================================================================
TELD.TTY = {
  iyi: [['kule', 'O tekerlek sesi ninni gibi.'], ['pist', '{puan} puan, itirazı olan yok.'], ['nazli', 'Beşinci izleyişim, hâlâ nefesimi tutuyorum.']],
  sert: [['kc', 'BİR DAHA ZIPLA'], ['kemal', 'Amortisörün avukatıyım.'], ['bc', 'baba bunu silmiyoruz bu hazine']],
  kaza: [['nazli', 'Sonunu bilmesem izleyemezdim. İyisin ya, yeter.'], ['dede', 'UÇAK GİDER YENİSİ GELİR'], ['planor', 'Tarla da bir pisttir.']],
  takla: [['bc', '{tk} takla. saydım. saydırdım.'], ['kc', 'KOLTUKTA BEN DE DÖNDÜM'], ['kanat', 'Dönüşler cetvelle çizilmiş gibi.'], ['anne', 'Yemekten sonra yapma bunu']],
  genel: [['gok', 'Bu ışık filtre değil.'], ['efe', 'Kare hızını artırırsak bilimsel olur.'], ['defne', 'Kapak resmini ben çizeyim mi'], ['oc', 'video güzel, acıktırdı'], ['yusuf', 'vınnn vınnn'], ['kahve', 'Kahveyi bu videoya kaldırıyoruz.'], ['dunya', 'Cam kenarı bu işte.'], ['motor', 'Sesi açın, sesi.']],
};
const TTK = {
  // kendi videoların kareleri yalnız bellekte durur
  kd: new Map(),
  duz(r, N, yazi, harita, say) {
    const s = { u: N(r.u, 0, 0, 99) | 0, z: Math.round(N(r.z, 0, 0, 9e9)), m: r.m ? 1 : 0, l: harita(r.l, say, 40), y: {}, p: [], sf: N(r.sf, 0, 0, 9e9) };
    for (const k of Object.keys(obj(r.y)).slice(-14)) if (Array.isArray(r.y[k])) s.y[k.slice(0, 20)] = r.y[k].filter((q) => typeof q === 'string').slice(-2).map((q) => q.slice(0, 120));
    if (Array.isArray(r.p))
      for (const p of r.p.slice(-6)) {
        const o = obj(p);
        if (!PLANES.some((x) => x.id === o.p)) continue;
        s.p.push({
          p: o.p,
          k: yazi(o.k, 20),
          s: N(o.s, 0, 0, 100) | 0,
          tk: N(o.tk, 0, 0, 999) | 0,
          km: N(o.km, 0, 0, 99999) | 0,
          h: N(o.h, 0, 0, 99999) | 0,
          x: yazi(o.x, 140),
          t: N(o.t, 0, 0, 9e9) | 0,
          b: N(o.b, 100, 0, 9e8) | 0,
          y: (Array.isArray(o.y) ? o.y : [])
            .filter((q) => Array.isArray(q) && TELD.IGK[q[0]] && typeof q[1] === 'string')
            .slice(0, 8)
            .map((q) => [q[0], q[1].slice(0, 110)]),
        });
      }
    return s;
  },
  hazir: () => !!(TEL.son && TEL.son.k && TEL.son.k.length >= 5 && TEL.S().tt.sf !== TEL.son.t),
  ucus() {
    if (!this.hazir()) return;
    TEL.S().tt.u = 1;
    TEL.say();
  },
  izl: (p) => Math.round(p.b * (1 - Math.exp(-Math.max(1, Date.now() / 1000 - p.t) / 100))),
  // ---------- kendi uçuş videosu: kareler arasında yumuşak geçiş, hafif yakınlaşma
  uck(p, K) {
    const n = K ? K.length : 0,
      L = n ? clamp(n * 0.62, 5, 15) : 8;
    return {
      id: 'b' + p.t,
      kim: 'hasan',
      yazi: p.x,
      muz: 'hasan.soloturk, orijinal ses',
      L,
      p,
      c(g, W, H, t) {
        if (!n) {
          const a = p.tk > 1 ? sstep(0, 1, TKC.ar(t, 2, 5)) * TAU : Math.sin(t) * 0.06;
          TCZ.gok(g, W, H, ['#1d3f75', '#7fa6cf', '#fdebc8']);
          for (let i = 0; i < 5; i++) TCZ.bulut(g, ((i * 130 - t * 90 + 2000) % (W + 200)) - 100, H * (0.3 + (i % 4) * 0.13), 30 + i * 4, 'rgba(255,255,255,.85)', i + 2);
          TCZ.ucakYan(g, W / 2, H * 0.46, 250, a);
        } else {
          const u = (t / L) * n,
            i = Math.min(n - 1, u | 0),
            f = u - i;
          const kare = (k, z, al) => {
            const s = Math.max(W / 180, H / 320) * z;
            g.globalAlpha = al;
            g.drawImage(k.c, W / 2 - 90 * s + Math.sin(i * 2) * 4, H / 2 - 160 * s, 180 * s, 320 * s);
          };
          g.imageSmoothingQuality = 'high';
          kare(K[i], 1.03 + f * 0.05, 1);
          if (f > 0.72 && i < n - 1) kare(K[i + 1], 1.03, (f - 0.72) / 0.28);
          g.globalAlpha = 1;
          if (K[i].y) TKC.y(g, K[i].y.toLocaleUpperCase('tr'), W / 2, H * 0.2, 40, { k: TKC.zip(f * 3), c: '#ffe08a', r: -0.05 });
        }
        g.fillStyle = TCZ.gr(g, 0, H * 0.5, 0, H, ['rgba(0,0,0,0)', 'rgba(0,0,0,.55)']);
        g.fillRect(0, H * 0.5, W, H * 0.5);
        if (t > L - 1.9) TKC.y(g, p.s ? p.s + ' PUAN' : p.km + ' km', W / 2, H * 0.36, 60, { k: TKC.zip((t - L + 1.9) * 2.6), c: p.s >= 80 ? '#8dffbd' : '#fff' });
        else if (t < 1.4) TKC.y(g, 'KAPTAN HASAN', W / 2, H * 0.2, 36, { k: TKC.zip(t * 3) });
      },
      s(q, L) {
        q.h('lowpass', 380, 0.6, 0.14, L - 0.2, 0);
        const A = [57, 53, 60, 55];
        for (let t = 0, i = 0; t < L - 0.3; t += 0.25, i++) {
          if (i % 4 === 0) TKS.kick(q, t, 0.42);
          if (i % 8 === 4) TKS.trampet(q, t, 0.14);
          if (i % 2) TKS.zil(q, t, 0.05);
          const k = A[((i / 8) | 0) % 4];
          q.n('triangle', TKS.m(k + 12 + [0, 7, 12, 16, 12, 7, 12, 7][i % 8]), 0, 0.09, 0.22, t);
          if (i % 4 === 2) q.n('sawtooth', TKS.m(k - 12), 0, 0.1, 0.22, t);
        }
      },
    };
  },
  // ---------- ekranlar
  ac(kok, a) {
    this.kok = kok;
    this.mst = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.kur();
    void a;
  },
  git() {},
  tazele() {
    if (this.kok) this.kur();
  },
  kapat() {
    this.dur();
    clearInterval(this.cz);
    this.kok = this.ak = this.N = null;
  },
  geri() {
    if (TEL.panKapa(this.kok)) return true;
    const b = this.kok.querySelector('.tt-pay');
    if (b) return (this.payKapa(), true);
    return false;
  },
  liste() {
    const S = TEL.S().tt,
      r = mulberry32(new Date().getDate() * 37 + 5),
      B = S.p
        .slice()
        .reverse()
        .map((p) => this.uck(p, this.kd.get(p.k))),
      L = TKL.map((k) => [r(), k])
        .sort((x, y) => x[0] - y[0])
        .map((x) => x[1]);
    // yeni paylaşılan video en üstte, eskiler araya serpilir
    B.forEach((b, i) => {
      const yeni = Date.now() / 1000 - b.p.t < 900;
      L.splice(yeni && !i ? 0 : 2 + i * 4, 0, b);
    });
    return L;
  },
  kur() {
    this.dur();
    clearInterval(this.cz);
    const K = this.kok,
      S = TEL.S().tt;
    K.textContent = '';
    const A = (this.ak = el('div', 'tt-ak'));
    this.V = this.liste();
    this.N = this.V.map((v) => this.kutu(v));
    A.append(...this.N.map((n) => n.e));
    const u = el('div', 'tt-us');
    const sb = TEL.dg('t-kc', S.m ? TIK.sessiz : TIK.ses, 'Video sesi', () => {
      S.m = S.m ? 0 : 1;
      sb.innerHTML = S.m ? TIK.sessiz : TIK.ses;
      TEL.kaydet();
      this.sesBas(true);
    });
    u.append(sb);
    const hz = this.hazir(),
      pb = TEL.dg('tt-yeni' + (hz ? ' var' : ''), TIK.arti + '<span>' + (hz ? 'Uçuş videonu paylaş' : 'Video paylaş') + '</span>', '', () => this.paylas());
    K.append(A, u, pb);
    this.i = -1;
    A.onscroll = () => this.sec();
    this.surukle(A);
    this.sec();
    this.cz = setInterval(() => {
      const v = this.V[this.i];
      if (v && v.p && this.N) this.N[this.i].taze();
    }, 2500);
  },
  // dokunmatikte kendi kayar; fareyle de tutup yukarı aşağı çekilebilir
  surukle(A) {
    let g = null,
      sz = -1e9;
    // sürüklemenin sonundaki tıklama videoyu durdurmasın
    A.addEventListener('click', (v) => performance.now() - sz < 150 && v.stopPropagation(), true);
    A.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button === 0) g = { y: e.clientY, s: A.scrollTop, i: this.i, k: 0 };
    });
    A.addEventListener('pointermove', (e) => {
      if (!g || !(e.buttons & 1)) return;
      const d = (e.clientY - g.y) / TEL.o;
      if (!g.k && Math.abs(d) > 8) {
        g.k = 1;
        A.classList.add('tut');
        A.setPointerCapture(e.pointerId);
      }
      if (g.k) A.scrollTop = g.s - d;
    });
    const son = (e) => {
      if (!g) return;
      const q = g,
        d = (e.clientY - q.y) / TEL.o;
      g = null;
      if (!q.k) return;
      const h = A.clientHeight,
        i = clamp(q.i + (d < -45 ? 1 : d > 45 ? -1 : 0), 0, this.V.length - 1);
      A.scrollTo({ top: i * h, behavior: 'smooth' });
      setTimeout(() => A.classList.remove('tut'), 420);
      sz = performance.now();
    };
    A.addEventListener('pointerup', son);
    A.addEventListener('pointercancel', son);
  },
  kutu(v) {
    const S = TEL.S().tt,
      e = el('section', 'tt-v'),
      sh = el('div', 'tt-sh'),
      c = TCZ.tuval(2, 2);
    sh.append(c);
    const bl = el('div', 'tt-al');
    bl.append(el('b', '', TELD.IGK[v.kim].ad), el('p', '', v.yazi));
    const mz = el('span', 'tt-mz');
    mz.append(el('i', '', '♫ ' + v.muz));
    bl.append(mz);
    const sg = el('div', 'tt-sg'),
      pp = TEL.pp(v.kim),
      kb = TEL.dg('tt-ik', TIK.kalp + '<span></span>', 'Beğen', () => bas(!S.l[v.id])),
      yb = TEL.dg('tt-ik', TIK.yorum + '<span></span>', 'Yorumlar', () => {
        this.bekle(true);
        TIG.yorumlar.call(this, v.id, v.kim, yorum, taze, S);
      }),
      gb = TEL.dg('tt-ik', TIK.paylas + '<span>Gönder</span>', 'Aileye gönder', () => {
        const k = TCZ.tuval(480, 600);
        k.getContext('2d').drawImage(c, 0, Math.max(0, (c.height - c.width * 1.25) / 2), c.width, c.width * 1.25, 0, 0, 480, 600);
        this.bekle(true);
        TIG.gonder.call(this, k);
      }),
      ds = el('span', 'tt-ds');
    ds.append(TEL.pp(v.kim));
    sg.append(pp, kb, yb, gb, ds);
    const oy = el('i', 'tt-oy');
    oy.innerHTML = TIK.oynat;
    const cb = el('i', 'tt-cb');
    e.append(sh);
    sh.append(bl, sg, oy, cb);
    const yorum = () => (v.p ? v.p.y.slice(0, Math.floor(Math.max(0, Date.now() / 1000 - v.p.t) / 8)) : v.y).concat((S.y[v.id] || []).map((x) => ['hasan', x]));
    const taze = () => {
      const iz = v.p ? this.izl(v.p) : 0;
      kb.lastChild.textContent = TIG.kisa((v.p ? Math.round(iz * 0.11) : v.b) + (S.l[v.id] ? 1 : 0));
      kb.classList.toggle('on', !!S.l[v.id]);
      yb.lastChild.textContent = TIG.kisa(v.p ? yorum().length : Math.round(v.b / 90) + yorum().length);
      if (v.p) mz.firstChild.textContent = '▶ ' + TIG.kisa(iz) + ' izlenme, ' + v.muz;
    };
    const bas = (q) => {
      if (q) S.l[v.id] = 1;
      else delete S.l[v.id];
      const A = Object.keys(S.l);
      if (A.length > 40) delete S.l[A[0]];
      if (q) TEL.zil('ig');
      kb.classList.remove('zip');
      void kb.offsetWidth;
      kb.classList.add('zip');
      taze();
      TEL.kaydet();
    };
    TEL.cift(
      c,
      () => this.bekle(!this.bk),
      (x, y) => {
        TEL.kalpler(sh, x, y);
        if (!S.l[v.id]) bas(true);
      },
    );
    taze();
    return { e, c, taze, cb, v };
  },
  yazKutu: (a, b) => TIG.yazKutu(a, b),
  resim: (k, w) => TIG.resim(k, w),
  panBitti() {
    if (this.kok && !this.kok.querySelector('.tt-pay')) this.bekle(false);
  },
  // görünen video oynar; komşularında yalnız ilk kare durur
  sec() {
    const A = this.ak;
    if (!A || !A.clientHeight) return;
    const i = clamp(Math.round(A.scrollTop / A.clientHeight), 0, this.V.length - 1);
    if (i === this.i) return;
    this.dur();
    this.i = i;
    this.N.forEach((n, j) => {
      if (Math.abs(j - i) > 1) {
        if (n.c.width > 2) n.c.width = n.c.height = 2;
        return;
      }
      this.boyla(n);
      this.ciz(n, j === i ? 0 : n.v.L * 0.3);
    });
    this.bk = false;
    this.basla(this.mst);
  },
  boy() {
    if (!this.N || !this.ak) return;
    this.ak.scrollTop = this.i * this.ak.clientHeight;
    for (let j = this.i - 1; j <= this.i + 1; j++)
      if (this.N[j]) {
        this.boyla(this.N[j]);
        this.ciz(this.N[j], j === this.i ? this.t || 0 : 1);
      }
  },
  boyla(n) {
    const o = Math.min(devicePixelRatio || 1, GX.q === 'low' ? 1 : 1.6),
      w = Math.round(n.c.clientWidth * o),
      h = Math.round(n.c.clientHeight * o);
    if (w > 0 && (n.c.width !== w || n.c.height !== h)) {
      n.c.width = w;
      n.c.height = h;
    }
  },
  ciz(n, t) {
    const g = n.g || (n.g = n.c.getContext('2d')),
      k = n.c.width / 360;
    if (k < 0.05) return;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.globalAlpha = 1;
    n.v.c(g, 360, n.c.height / k, t);
    n.cb.style.transform = 'scaleX(' + (t / n.v.L).toFixed(3) + ')';
  },
  basla(dur) {
    const n = this.N && this.N[this.i];
    if (!n) return;
    this.t = 0;
    this.sn = 0;
    n.e.classList.toggle('dur', !!dur);
    this.bk = !!dur;
    if (dur) return;
    this.sesBas();
    const f = (z) => {
      this.raf = requestAnimationFrame(f);
      if (this.sn && z - this.sn < 31) return;
      const d = this.sn ? Math.min(0.1, (z - this.sn) / 1000) : 0;
      this.sn = z;
      this.t += d;
      if (this.t >= n.v.L) {
        this.t %= n.v.L;
        this.sesBas();
      }
      this.ciz(n, this.t);
    };
    this.raf = requestAnimationFrame(f);
  },
  sesBas(orta) {
    TEL.sustur(this.bus);
    this.bus = null;
    const n = this.N && this.N[this.i];
    if (!n || TEL.S().tt.m || this.bk || (orta && this.t > 1.5)) return;
    const B = (this.bus = TEL.kanal(0.8));
    if (!B) return;
    n.v.s(
      {
        n: (type, f0, f1, v, d, t) => TEL.nota(B, type, f0, f1, v, d, t),
        h: (type, f, q, v, d, t, f1) => TEL.hisirti(B, type, f, q, v, d, t, f1),
        v: (kim, sn, t) => {
          // konuşma mırıltısı gecikmeli başlar
          const p = TELD.KISI[kim].ses;
          for (let x = t; x < t + sn - 0.08; ) {
            const d = rnd(0.08, 0.16),
              f = p * rnd(0.88, 1.2);
            TEL.nota(B, 'sawtooth', f, f * rnd(0.88, 1.1), 0.24, d, x, [500, 850, 1250, 700, 1600][(Math.random() * 5) | 0] * (p > 250 ? 1.35 : 1));
            x += d + 0.02;
          }
        },
      },
      n.v.L,
    );
  },
  dur() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    TEL.sustur(this.bus);
    this.bus = null;
  },
  bekle(v) {
    if (!this.N || v === this.bk) return;
    const n = this.N[this.i];
    this.dur();
    if (v) {
      this.bk = true;
      n.e.classList.add('dur');
    } else this.basla(false);
  },
  gorun(v) {
    if (!v) {
      this.gz = !this.bk && !!this.raf;
      if (this.gz) this.bekle(true);
    } else if (this.gz) {
      this.gz = false;
      this.bekle(false);
    }
  },
  tus(c) {
    if (!this.ak || this.kok.querySelector('.tt-pay')) return false;
    const h = this.ak.clientHeight;
    if (c === 'ArrowDown' || c === 'ArrowUp') this.ak.scrollTo({ top: clamp(this.i + (c === 'ArrowDown' ? 1 : -1), 0, this.V.length - 1) * h, behavior: 'smooth' });
    else if (c === 'Space') this.bekle(!this.bk);
    else return false;
    return true;
  },
  // ---------- son uçuştan video
  payKapa() {
    const P = this.kok.querySelector('.tt-pay');
    cancelAnimationFrame(this.pr);
    if (P) P.remove();
    this.bekle(false);
  },
  paylas() {
    this.bekle(true);
    const u = TEL.son,
      P = el('div', 'tt-pay'),
      h = el('div', 't-us');
    h.append(TEL.dg('t-kc', TIK.kapa, 'Vazgeç', () => this.payKapa()), el('h3', '', 'Uçuş videosu'));
    P.append(h);
    this.kok.append(P);
    if (!this.hazir()) {
      const b = el('div', 'tt-bos');
      b.append(el('b', '', u && u.k && u.k.length >= 5 ? 'Bu uçuşu zaten paylaştın' : 'Henüz çekim yok'), el('p', '', 'Uçarken telefon kendi kendine çeker: kalkış, taklalar ve iniş. Bir uçuş yap, videon burada hazır olsun.'), TEL.dg('t-hap ana', '<span>Akışa dön</span>', '', () => this.payKapa()));
      P.append(b);
      return;
    }
    TEL.S().tt.u = 0;
    TEL.say();
    const K = u.k.slice(-24),
      taslak = { t: 0, p: u.p, s: u.s, tk: u.tk, km: u.km, h: u.h, x: '' },
      v = this.uck(taslak, K),
      g = el('div', 'tt-on'),
      c = TCZ.tuval(270, 480);
    g.append(c);
    const n = { c, v, cb: el('i') };
    let t = 0,
      son = 0;
    const f = (z) => {
      if (!c.isConnected) return;
      this.pr = requestAnimationFrame(f);
      if (z - son < 31) return;
      t = (t + (son ? Math.min(0.1, (z - son) / 1000) : 0)) % v.L;
      son = z;
      this.ciz(n, t);
    };
    const C = [];
    if (u.bad === 2) C.push('Plan bu değildi. Ben iyiyim, uçak dinleniyor. #kaza', 'İniş ile varış aynı şey değilmiş');
    else if (u.s >= 85) C.push(u.s + ' puanlık iniş, sesi açın #tereyağı', 'Yolcular alkışladı, ben de kendimi alkışladım');
    else C.push('Pistle biraz sert selamlaştık #iniş', 'Bugün de herkes evine döndü #pilot');
    if (u.tk > 1) C.unshift(u.tk + ' takla, sıfır pişmanlık #takla');
    C.push(fmt(u.km || 1) + ' km gökyüzü, 10 saniyede', 'Dört Cihangir için uçuyorum #cihangir');
    const i = el('input'),
      Y = el('div', 'ig-ys');
    i.type = 'text';
    i.maxLength = 120;
    i.autocomplete = 'off';
    i.setAttribute('aria-label', 'Açıklama');
    i.value = C[0];
    C.slice(0, 3).forEach((x) => {
      const q = el('button', 'wa-c', x);
      q.type = 'button';
      q.onclick = () => {
        i.value = x;
      };
      Y.append(q);
    });
    const s = el('div', 'ig-pg t-kay');
    s.append(el('p', 'ig-et', 'Açıklama'), i, Y, TEL.dg('t-hap ana koca', '<span>Paylaş</span>', '', () => this.yolla(u, K, i.value)));
    const d = el('div', 'tt-pd');
    d.append(g, s);
    P.append(d);
    this.pr = requestAnimationFrame(f);
  },
  yolla(u, K, x) {
    if (!this.hazir()) return this.payKapa();
    const S = TEL.S().tt,
      Q = [],
      d = { puan: u.s, tk: u.tk };
    const al = (L, n) => {
      for (const q of L.slice().sort(() => Math.random() - 0.5)) {
        if (n <= 0) break;
        if (Q.some((z) => z[0] === q[0])) continue;
        Q.push([q[0], TWA.doldur(q[1], d).replace(/\{tk\}/g, u.tk)]);
        n--;
      }
    };
    if (u.bad === 2) al(TELD.TTY.kaza, 2);
    else if (u.bad || u.s < 50) al(TELD.TTY.sert, 2);
    else if (u.s >= 80) al(TELD.TTY.iyi, 2);
    if (u.tk > 1) al(TELD.TTY.takla, 2);
    al(TELD.TTY.genel, 3);
    const id = TEL.fotoSakla(K[0].c);
    this.kd.set(id, K);
    if (this.kd.size > 3) this.kd.delete(this.kd.keys().next().value);
    // izlenme: puan, takla, kaza merakı ve takipçi sayısı
    const f = TEL.S().ig.f,
      b = Math.round((900 + f * 2.2) * (0.4 + (u.bad ? 0.9 : u.s / 85) + Math.min(u.tk, 12) * 0.22) * rnd(0.7, 1.6));
    S.p.push({ p: u.p, k: id, s: u.bad ? 0 : u.s, tk: u.tk, km: u.km, h: u.h, x: String(x).trim().slice(0, 120) || 'Kaptandan selamlar', t: Math.floor(Date.now() / 1000), b, y: Q });
    if (S.p.length > 6) S.p.shift();
    S.sf = u.t;
    const once = S.z;
    S.z += b;
    TEL.S().ig.f += Math.round(b * 0.012);
    TEL.zil('tt');
    this.payKapa();
    TEL.kaydet();
    this.kur();
    UI.toast('Videon yayında. İzlenmeler geliyor.');
    for (const [n, p] of [
      [10000, 500],
      [100000, 1200],
    ])
      if (once < n && S.z >= n) {
        if (!save.admin) save.money += p;
        UI.money();
        TIG.haber('kanat', 'videoların ' + fmt(n) + ' izlenmeyi geçti: ' + fmt(p) + ' TL ödül kazandın.', true);
        TEL.kaydet();
      }
  },
};
// kayıttaki bozuk adlar ('constructor' gibi) hazır nesne özelliklerine takılmasın
for (const q of [TELD.KISI, TELD.GRUP, TELD.IGK, TELD.GECMIS, TCZ.S, TCZ.P, TCZ.Y]) Object.setPrototypeOf(q, null);
