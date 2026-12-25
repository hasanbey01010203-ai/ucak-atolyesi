// =====================================================================
//  SİSTEMLER: gerçek çalıştırma sırası, uyarılar, G kuvveti, izler, motor tezgâhı, göstergeler
// =====================================================================
// her satır: [anahtar, panel adı, açıklama]. '*' motor çalıştırma adımıdır.
const PROC = {
  p: [
    ['bat', 'MASTER BAT', 'Batarya ana şalteri'],
    ['pb', 'PARK BRK', 'Park freni çekili'],
    ['bcn', 'BEACON', 'Kırmızı çakar: motor çalışacak'],
    ['fuel', 'FUEL SEL', 'Yakıt seçici: BOTH'],
    ['mix', 'MIXTURE', 'Karışım zengin'],
    ['pump', 'FUEL PUMP', 'Yakıt pompası basınç veriyor'],
    ['mag', 'MAGNETOS', 'Manyeto: BOTH'],
    ['start*', 'STARTER', 'Starter motoru döndürür, ateşleme başlar'],
    ['gen', 'ALTERNATOR', 'Alternatör devrede'],
    ['av', 'AVIONICS', 'Aviyonik ana şalteri'],
    ['xpdr', 'XPDR ALT', 'Transponder: ALT'],
    ['nav', 'NAV / STROBE', 'Seyir ve çakar ışıkları'],
  ],
  tp: [
    ['bat', 'BATTERY', 'Batarya ana şalteri'],
    ['pb', 'PARK BRK', 'Park freni çekili'],
    ['bcn', 'BEACON', 'Kırmızı çakar: motor çalışacak'],
    ['pump', 'BOOST PUMP', 'Yakıt besleme pompası'],
    ['ign', 'AUTO IGN', 'Ateşleme: ARM'],
    ['start*', 'ENG START', 'N1 %12 olunca yakıt açılır, ITT yükselir'],
    ['cond', 'CONDITION', 'Kondisyon kolu: LOW IDLE'],
    ['gen', 'GENERATOR', 'Jeneratör devrede'],
    ['av', 'AVIONICS', 'Aviyonik ana şalteri'],
    ['pitot', 'PITOT HEAT', 'Pitot ısıtma açık'],
    ['xpdr', 'XPDR ALT', 'Transponder: ALT'],
    ['nav', 'NAV / STROBE', 'Seyir ve çakar ışıkları'],
  ],
  j: [
    ['bat', 'BATTERY', 'Batarya ana şalteri'],
    ['pb', 'PARK BRK', 'Park freni çekili'],
    ['apu', 'APU START', 'Yardımcı güç ünitesi: elektrik ve hava'],
    ['irs', 'IRS NAV', 'Ataletsel referans hizalanıyor'],
    ['bcn', 'BEACON', 'Kırmızı çakar: motor çalışacak'],
    ['pump', 'FUEL PUMPS', 'Yakıt pompaları açık'],
    ['pack', 'PACKS OFF', 'Klima kapalı, hava startere gider'],
    ['start*', 'ENG START', 'N2 %25 olunca yakıt açılır, EGT yükselir'],
    ['gen', 'ENG GEN', 'Motor jeneratörleri devrede'],
    ['pitot', 'PROBE HEAT', 'Pitot ısıtma açık'],
    ['belt', 'SEAT BELTS', 'Kemer ikazı açık'],
    ['xpdr', 'XPDR TA/RA', 'Transponder ve TCAS'],
    ['nav', 'POS / STROBE', 'Seyir ve çakar ışıkları'],
  ],
  f: [
    ['bat', 'MAIN PWR', 'Ana güç: MAIN PWR'],
    ['pb', 'PARK BRK', 'Park freni çekili'],
    ['epu', 'EPU NORM', 'Acil güç ünitesi hazır'],
    ['bcn', 'ANTI-COLL', 'Çarpışma önleme ışığı'],
    ['pump', 'FUEL MASTER', 'Yakıt ana şalteri açık'],
    ['start*', 'JFS START', "JFS motoru çevirir, %20 RPM'de gaz IDLE"],
    ['ins', 'INS ALIGN', 'Ataletsel seyrüsefer hizalanıyor'],
    ['av', 'AVIONICS', 'MFD, HUD ve UFC açık'],
    ['pitot', 'PROBE HEAT', 'Pitot ısıtma açık'],
    ['seat', 'SEAT ARMED', 'Fırlatma koltuğu kurulu'],
    ['xpdr', 'IFF / XPDR', 'Tanıtma cihazı açık'],
    ['nav', 'POS LIGHTS', 'Seyir ışıkları'],
  ],
  e: [
    ['bat', 'MASTER BAT', '12 V batarya ana şalteri'],
    ['pb', 'PARK BRK', 'Park freni çekili'],
    ['hv', 'HV CONTACT', 'Yüksek gerilim kontaktörü'],
    ['cool', 'COOLANT', 'Pil ve inverter soğutma pompası'],
    ['bcn', 'BEACON', 'Kırmızı çakar: pervane dönecek'],
    ['start*', 'MOTOR ARM', 'İnverter hazır, motor kurulu'],
    ['dcdc', 'DC-DC', '12 V şarj devrede'],
    ['av', 'AVIONICS', 'Aviyonik ana şalteri'],
    ['xpdr', 'XPDR ALT', 'Transponder: ALT'],
    ['nav', 'NAV / STROBE', 'Seyir ve çakar ışıkları'],
  ],
};
const SWS = [
  ['land', 'LANDING LT'],
  ['nav', 'NAV LT'],
  ['strobe', 'STROBE'],
  ['bcn', 'BEACON'],
  ['pitot', 'PITOT HEAT'],
  ['belt', 'SEAT BELTS'],
  ['smoke', 'SMOKE'],
  ['park', 'PARK BRK'],
];
const SY = {
  s: {},
  i: 0,
  L: [],
  st: null,
  reset(a) {
    this.L = PROC[a.rig.kind];
    this.s = { land: false, nav: false, strobe: false, bcn: false, pitot: false, belt: false, smoke: false };
    this.i = 0;
    this.st = null;
    this.auto = false;
    this.wT = 0;
    this.ice = 0;
    this.tk = {};
    this.gs0 = 9999;
    this.vsay = {};
  },
  begin() {
    FHUD.panel();
    if (OTO.on()) {
      this.auto = true;
      this.at = 0.8;
      return;
    }
    FHUD.hint('ÇALIŞTIRMA SIRASI', 'Parlayan şaltere bas · ' + FHUD.key('auto', 'OTOMATİK') + ' hepsini yapar', 7);
  },
  airborne() {
    const s = this.s;
    this.i = this.L.length;
    for (const [k] of this.L) s[k.replace('*', '')] = true;
    s.nav = s.strobe = s.bcn = s.belt = true;
    s.land = true;
    s.smoke = false;
    if (!('pitot' in s)) s.pitot = true;
    s.pitot = true;
    FHUD.sys();
  },
  all() {
    this.airborne();
    this.st = null;
  },
  // panelde bir şaltere basıldı
  press(i) {
    if (FM.st !== 'kontak' || this.st) return;
    const L = this.L;
    if (i < this.i) return;
    if (i > this.i) {
      AU.deny();
      FHUD.hint('SIRA: ' + TL(L[this.i][1]), TL(L[this.i][2]), 3);
      return;
    }
    const a = FM.a,
      [k0] = L[i],
      k = k0.replace('*', '');
    AU.metal(0.12);
    AU.click();
    this.s[k] = true;
    if (k === 'bat') {
      FM.pw = 1;
      AU.tone('sine', 1180, 0, 0.04, 0.12);
      AU.tone('sine', 90, 0, 0.06, 1.2);
    }
    if (k === 'pb') a.park = true;
    if (k === 'nav') this.s.strobe = true;
    if (k === 'apu') AU.tone('sawtooth', 240, 900, 0.02, 3.4);
    if (k === 'belt') FS.ding();
    if (k === 'av') AU.tone('sine', 900, 0, 0.05, 0.2);
    if (k0.endsWith('*')) {
      this.st = { n: 0, t: 0, n1: 0, n2: 0, egt: 15, lit: 0 };
      FM.pw = 2;
      if (a.rig.nt > 1) FM.radio('Yer', 'Kaptan, motorlar serbest, start alabilirsiniz.');
      else FM.radio('Yer', 'Pervane sahası boş, start serbest.'.replace(a.rig.prop ? '' : 'Pervane sahası', a.rig.prop ? '' : 'Arka saha'));
    } else {
      this.i++;
      this.done();
    }
    FHUD.panel();
  },
  done() {
    if (this.i >= this.L.length) {
      FM.pw = 3;
      const oto = OTO.on();
      this.auto = false;
      FHUD.panel();
      if (oto) {
        setTimeout(() => FM.on && FM.st === 'kontak' && FM.taxi(), 900);
        return;
      }
      FHUD.hint(TL('BEFORE TAXI: TAMAM'), 'Taksi izni iste', 5);
    }
  },
  // sırayla çalışan motor sayısı; dörtten fazlasında kalanlar sonuncuyla birlikte ateşlenir
  sira: (g) => Math.min(4, g.nt),
  dur(g) {
    return { p: 2.6, e: 1, tp: 6, j: 7, f: 7 }[g.kind] * (g.nt > 2 ? 0.62 : 1);
  },
  step(dt) {
    const a = FM.a,
      g = a.rig,
      ne = this.sira(g),
      q = this.st;
    if (this.auto && !q) {
      this.at = (this.at || 0) - dt;
      if (this.at <= 0) {
        this.at = 0.34;
        if (this.i < this.L.length) this.press(this.i);
      }
    }
    if (!q) {
      a.eng += ((a.on ? 0.12 : 0) - a.eng) * damp(1.2, dt);
      return;
    }
    const D = this.dur(g),
      jt = !'pe'.includes(g.kind);
    q.t += dt;
    const u = q.t / D,
      base = q.n / ne;
    if (jt) {
      q.n2 = u < 0.45 ? 25 * Math.min(1, u / 0.4) : 25 + 35 * sstep(0.45, 1, u);
      q.n1 = 21 * sstep(0.35, 1, u);
      if (u > 0.45 && !q.lit) {
        q.lit = 1;
        AU.noiseHit('lowpass', 240, 0.8, 0.35, 0.9);
        if (g.E.smk) this.burst(q.n, 8, 0.16);
      }
      q.egt = q.lit ? 15 + 560 * sstep(0.45, 0.72, u) - 150 * sstep(0.76, 1, u) : 15;
      a.eng = 0.12 * (base + (0.35 * Math.min(1, u / 0.4) + 0.65 * sstep(0.45, 1, u)) / ne);
    } else if (g.kind === 'e') {
      a.eng = 0.12 * Math.min(1, u);
    } else {
      const k = u < 0.55 ? 0.22 + Math.abs(Math.sin(q.t * 9)) * 0.06 : 1;
      a.eng = 0.12 * (base + k / ne);
      if (u < 0.55 && Math.floor(q.t * 5) !== q.kc) {
        q.kc = Math.floor(q.t * 5);
        AU.noiseHit('bandpass', 320, 3, 0.2, 0.12);
      }
      if (u > 0.55 && !q.lit) {
        q.lit = 1;
        AU.thud(0.6);
        this.burst(q.n, g.E.k === 'r' ? 34 : 4, g.E.k === 'r' ? 0.55 : 0.1);
        GM.shake = g.E.kW > 700 ? 0.5 : 0.25;
      }
      q.egt = q.lit ? 40 + 380 * sstep(0.55, 1, u) : 15;
    }
    if (u >= 1) {
      q.n++;
      q.t = 0;
      q.lit = 0;
      if (q.n >= ne) {
        this.st = null;
        a.on = true;
        a.eng = 0.12;
        this.i++;
        UI.toast(ne > 1 ? 'Bütün motorlar kararlı, rölantide' : 'Motor kararlı, rölantide');
        this.done();
        FHUD.panel();
      } else FHUD.panel();
    }
  },
  burst(n, c, al) {
    const O = FM.ob,
      a = FM.a,
      v = this.v || (this.v = new GX.T.Vector3()),
      e = O.exh[Math.min(n, O.exh.length - 1)];
    if (!e) return;
    v.copy(BV(e)).applyQuaternion(a.q).add(a.p);
    for (let i = 0; i < c; i++)
      GX.puff(
        v.x + rnd(-0.2, 0.2),
        v.y,
        v.z + rnd(-0.2, 0.2),
        -a.F.x * rnd(1, 5) + rnd(-1, 1),
        -a.F.z * rnd(1, 5) + rnd(-1, 1),
        rnd(0.3, 0.7),
        al,
        rnd(1.2, 3),
        FM.a.rig.E.k === 'r' ? [0.72, 0.74, 0.8] : [0.3, 0.3, 0.32],
      );
  },
  // uçuştaki tuşlar; işlendiyse true
  act(k) {
    const a = FM.a,
      s = this.s;
    if (k === 'auto') {
      if (FM.st === 'kontak') {
        this.auto = true;
        this.at = 0;
      }
      return true;
    }
    if (k === 'sys') {
      FHUD.sysOn = !FHUD.sysOn;
      FHUD.sys();
      return true;
    }
    if (k === 'park') {
      if (FM.st !== 'uc') return true;
      if (!a.park && (!a.gnd || a.spd > 8)) {
        AU.deny();
        UI.toast('Park freni sadece durunca çekilir.');
        return true;
      }
      a.park = !a.park;
      AU.metal(0.2);
      FHUD.sys();
      return true;
    }
    if (k in s && SWS.some((x) => x[0] === k)) {
      s[k] = !s[k];
      AU.click();
      if (k === 'belt') FS.ding();
      FHUD.sys();
      if (!FHUD.sysOn) UI.toast(TL(SWS.find((x) => x[0] === k)[1]) + (LT() ? (s[k] ? ' açık' : ' kapalı') : s[k] ? ' ON' : ' OFF'));
      return true;
    }
    if (k === 'mouse') {
      FM.mouse = !FM.mouse;
      IN.mx = IN.my = 0;
      UI.toast(FM.mouse ? 'Fareyle uçuş açık: imleci ortadan uzaklaştır' : 'Fareyle uçuş kapalı');
      return true;
    }
    return false;
  },
  co(k, t, gap) {
    const n = this.tk[k];
    if (n && n > FM.t) return;
    this.tk[k] = FM.t + (gap || 9999);
    FS.say(t, 'co');
  },
  // kokpit sesli uyarıları (GPWS, hız, stall, yükseklik)
  warn(dt) {
    const a = FM.a,
      P = a.P;
    if (FM.st !== 'uc' || a.crash) return;
    const h = a.agl * 3.28084,
      vs = a.v.y * 196.85,
      big = P.kg > 5500,
      W = this.W || (this.W = {}),
      V = a.V;
    for (const k in W) W[k] = 0;
    if (a.gnd) {
      if (a.on && a.thr > 0.6 && !a.revT) {
        if (big && V > 41) this.co('80', 'Eighty knots', 60);
        if (big && V > P.vs * 1.02) this.co('v1', 'V one', 60);
        if (V > P.vs * 1.12) this.co('vr', 'Rotate', 60);
      }
    } else {
      if (a.air > 3 && a.v.y > 2 && h > 60 && this.tk.vr) this.co('pc', 'Positive climb', 60);
      if (a.v.y < -0.4)
        for (const [f, t] of [
          [1000, 'One thousand'],
          [500, 'Five hundred'],
          [200, 'Minimums'],
          [100, 'One hundred'],
          [50, 'Fifty'],
          [40, 'Forty'],
          [30, 'Thirty'],
          [20, 'Twenty'],
          [10, 'Ten'],
        ])
          if (h < f && this.gs0 >= f) {
            this.vsay[f] = 1;
            FS.say(t, 'co');
            break;
          }
      this.gs0 = h;
      const tk = TN.agiz(a.p, 1100) ? 1600 : 0, // tünele dalarken uyarı susar
        cl = h < 2200 && vs < -(1000 + tk + h * 1.5),
        pu = h < 1400 && vs < -(1700 + tk + h * 2.1);
      if (pu) {
        W.pull = 1;
        this.co('pull', 'Whoop whoop. Pull up!', 2);
      } else if (cl) {
        W.sink = 1;
        this.co('sink', 'Sink rate', 3);
      }
      if (!P.fix && a.gearT < 0.5 && h < 500 && V < P.vs * 1.5 && a.v.y < 0) {
        W.gear = 1;
        this.co('gear', 'Too low. Gear', 4);
      }
      if (P.pax > 5 && Math.abs(a.bank) > (save.fset.pro ? 0.75 : 1.2)) {
        W.bank = 1;
        this.co('bank', 'Bank angle', 4);
      }
      if (a.stall > 0.35) {
        W.stall = 1;
        if (big) this.co('stall', 'Stall. Stall', 3);
      }
      if (V * Math.sqrt(a.ias / Math.max(1, V)) > P.vmax * 1.08 || (FA[a.id].Md && !P.ab && a.M > FA[a.id].Md + 0.07)) {
        W.spd = 1;
        if (Math.floor(FM.t * 8) !== this.ck) {
          this.ck = Math.floor(FM.t * 8);
          AU.tone('square', 1500, 0, 0.03, 0.03);
        }
      }
    }
    if (a.on && a.rig.fu && a.fu < a.rig.fu * 0.08 && a.rig.E.k !== 'e' && a.fu / Math.max(a.ff, 1e-6) < 400) {
      W.fuel = 1;
      this.co('fuel', 'Low fuel', 60);
    }
    if (!a.on) W.eng = 1;
    if (this.ice > 0.4) W.pitot = 1;
  },
};

// ---------- G kuvveti: kan beyinden çekilir, önce renk sonra görüş kaybolur; eksi G'de ekran kızarır
FM.gfx = function (dt, I) {
  const a = this.a,
    suit = JET(a.id) ? 7 : a.id === 'hurkus' ? 5.6 : 4.4,
    n = a.g;
  if (this.bl == null) this.bl = 1;
  if (!save.fset.gfx) {
    this.bl = 1;
    this.rd = 0;
    this.gl = 0;
    return;
  }
  if (n > suit - 1) this.bl = Math.max(0, this.bl - (n - suit + 1) * 0.085 * dt);
  else this.bl = Math.min(1, this.bl + 0.3 * dt);
  this.rd = clamp((this.rd || 0) + (n < -1.2 ? (-1.2 - n) * 0.5 : -0.6) * dt, 0, 1);
  if (this.bl <= 0 && !this.gl) {
    this.gl = 4.5;
    this.radio('Uçak', 'G lock. Recover');
  }
  if (this.gl > 0) {
    this.gl -= dt;
    I.x = I.y = 0;
    I.rud = 0;
    if (this.gl <= 0) {
      this.gl = 0;
      this.bl = 0.35;
    }
  }
  if (n > suit - 1.6) {
    GM.shake = Math.max(GM.shake, 0.12 + (n - suit + 1.6) * 0.05);
    this.br = (this.br || 0) - dt;
    if (this.br <= 0) {
      this.br = 1.5;
      AU.noiseHit('bandpass', 900, 1.4, 0.16, 0.45, 500);
    }
  }
};
// ---------- izler: şerit halinde yumuşak duman (kanat ucu buharı, yoğunlaşma izi, gösteri dumanı, siyah is)
const RB = {
  make(N) {
    const T = GX.T,
      G = new T.BufferGeometry(),
      P = new Float32Array(N * 6),
      C = new Float32Array(N * 8),
      I = [];
    for (let i = 0; i < N - 1; i++) {
      const a = i * 2;
      I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const uv = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) uv.set([i / 9, 0, i / 9, 1], i * 4);
    G.setAttribute('position', new T.BufferAttribute(P, 3));
    G.setAttribute('color', new T.BufferAttribute(C, 4));
    G.setAttribute('uv', new T.BufferAttribute(uv, 2));
    G.setIndex(I);
    const tx =
      this.tx ||
      (this.tx = GX.tex(128, 64, (x, w, h) => {
        const im = x.createImageData(128, 64),
          r = mulberry32(4),
          ph = Array.from({ length: 6 }, () => r() * TAU);
        for (let j = 0; j < 64; j++)
          for (let i = 0; i < 128; i++) {
            const v = (j / 63) * 2 - 1,
              e = Math.pow(Math.max(0, 1 - v * v), 1.4),
              t = (i / 128) * TAU,
              n = 0.78 + 0.13 * Math.sin(t * 2 + ph[0] + v * 3) + 0.09 * Math.sin(t * 5 + ph[1] - v * 5);
            im.data.set([255, 255, 255, 255 * clamp(e * n, 0, 1)], (j * 128 + i) * 4);
          }
        x.putImageData(im, 0, 0);
      }));
    tx.wrapS = T.RepeatWrapping;
    const m = new T.Mesh(
      G,
      new T.MeshBasicMaterial({ map: tx, vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: true }),
    );
    m.frustumCulled = false;
    m.renderOrder = 8;
    GX.scene.add(m);
    return { m, N, n: 0, h: new Float32Array(N * 9), t: 0, on: 0 };
  },
  // yeni nokta ekle: konum, genişlik, alfa, renk, ömür
  add(r, p, w, al, c, life) {
    const { h, N } = r;
    h.copyWithin(9, 0, (N - 1) * 9);
    h.set([p.x, p.y, p.z, w, al, c[0], c[1], c[2], life], 0);
    r.n = Math.min(N, r.n + 1);
  },
  draw(r, dt, grow, wind) {
    const { h, N } = r,
      P = r.m.geometry.attributes.position,
      C = r.m.geometry.attributes.color,
      c = GX.cam.position;
    let live = 0;
    for (let i = 0; i < N; i++) {
      const o = i * 9;
      if (i >= r.n) {
        C.array[i * 8 + 3] = C.array[i * 8 + 7] = 0;
        const q = Math.max(0, r.n - 1) * 9;
        for (let k = 0; k < 3; k++) P.array[i * 6 + k] = P.array[i * 6 + 3 + k] = h[q + k];
        continue;
      }
      h[o + 3] += grow * dt;
      h[o + 4] *= Math.exp(-dt / h[o + 8]);
      h[o] += wind.x * dt * 0.7;
      h[o + 2] += wind.z * dt * 0.7;
      const A = Math.max(0, i - 1) * 9,
        B = Math.min(r.n - 1, i + 1) * 9,
        dx = h[A] - h[B],
        dy = h[A + 1] - h[B + 1],
        dz = h[A + 2] - h[B + 2],
        vx = h[o] - c.x,
        vy = h[o + 1] - c.y,
        vz = h[o + 2] - c.z;
      let sx = dy * vz - dz * vy,
        sy = dz * vx - dx * vz,
        sz = dx * vy - dy * vx;
      const l = Math.hypot(sx, sy, sz) || 1,
        w = h[o + 3] / l;
      sx *= w;
      sy *= w;
      sz *= w;
      P.array.set([h[o] + sx, h[o + 1] + sy, h[o + 2] + sz, h[o] - sx, h[o + 1] - sy, h[o + 2] - sz], i * 6);
      const al = h[o + 4] * (i === r.n - 1 ? 0 : 1) * sstep(1, 6, Math.hypot(vx, vy, vz));
      if (al > 0.004) live++;
      C.array.set([h[o + 5], h[o + 6], h[o + 7], al, h[o + 5], h[o + 6], h[o + 7], al], i * 8);
    }
    P.needsUpdate = C.needsUpdate = true;
    r.m.visible = live > 1;
    if (!live && r.n > 2) r.n = 0;
  },
};
const SMK = {
  '': ['#ffffff'],
  kirmizi: ['#e0202a'],
  tr: ['#e0202a', '#ffffff'],
  mavi: ['#2f6fe0'],
  sari: ['#ffd02a'],
  yesil: ['#28a84a'],
  mor: ['#8a3fd0'],
  siyah: ['#1c1d20'],
};
FM.fxReset = function () {
  if (this.rb)
    for (const r of this.rb) {
      r.n = 0;
      r.m.visible = false;
    }
  this.tMax = this.hMax = this.mMax = this.dst = 0;
  this.bl = 1;
  this.rd = 0;
  this.gl = 0;
  this.zm = this.zT = this.zd = this.zdT = 1;
  this.trv = 0;
  this.tt = 0;
  if (this.vc) this.vc.visible = false;
};
FM.fxStep = function (dt) {
  const a = this.a,
    O = this.ob,
    E = a.rig.E,
    T = GX.T,
    S = O.S;
  if (this.st !== 'uc' && this.st !== 'son') {
    if (this.rb) for (const r of this.rb) r.m.visible = false;
    return;
  }
  if (!a.crash) {
    this.tMax = Math.max(this.tMax || 0, a.V);
    this.hMax = Math.max(this.hMax || 0, a.p.y);
    this.mMax = Math.max(this.mMax || 0, a.M);
    this.dst = (this.dst || 0) + a.spd * dt;
  }
  // pitot ısıtma kapalıyken soğuk ve nemli havada hız göstergesi donar
  const cold = 15 - a.p.y * 0.0065 < 2;
  SY.ice = clamp(SY.ice + (cold && !SY.s.pitot && a.air > 2 ? 0.035 : -0.12) * dt, 0, 1);
  if (SY.ice > 0.02) a.ias *= 1 - SY.ice;
  if (GX.q === 'low') return;
  const v = this.v3 || (this.v3 = new T.Vector3()),
    W = this.wind,
    R = this.rb || (this.rb = []);
  while (R.length < 5) R.push(RB.make(R.length < 2 ? 40 : 120));
  for (const r of R) if (r.m.parent !== GX.scene) GX.scene.add(r.m);
  const wp = (p) => v.copy(p).applyQuaternion(a.q).add(a.p),
    put = (r, p, gap, w, al, c, life) => {
      r.t += a.spd * dt;
      if (r.t < gap) {
        if (r.n) r.h.set(wp(p).toArray(), 0);
        return;
      }
      r.t = 0;
      RB.add(r, wp(p), w, al, c, life);
    };
  // kanat ucu girdabı: çok G ya da nemli havada yavaş uçuş
  const vp = a.gnd ? 0 : clamp((a.lf - (this.wp ? 2.1 : 2.8)) / 3, 0, 1) * clamp(a.V / 90, 0, 1),
    sp = S.span / 2;
  this.tipL = this.tipL || new T.Vector3();
  for (const s of [0, 1]) {
    const q = this.tipL.set(
      S.lights.find((l) => l[0] === 'r') ? S.lights.find((l) => l[0] === 'r')[1] - 0.3 : -0.5,
      (S.lights.find((l) => l[0] === 'r') || [0, 0, 0, 0])[3] + (O.fx || 0) * 0.4,
      s ? sp : -sp,
    );
    if (vp > 0.02 || R[s].n) put(R[s], q, 3, 0.05 + S.span * 0.004, vp * 0.6, [1, 1, 1], 0.45);
    if (R[s].n) RB.draw(R[s], dt, 0.35, W);
  }
  // yoğunlaşma izi (8.000 m üstü), eski jetlerin siyah isi, gösteri dumanı
  const con = a.on && !a.gnd && a.p.y > 7600 && E.k !== 'e' ? sstep(7600, 8600, a.p.y) * 0.75 : 0,
    soot = a.on && E.smk ? 0.1 + 0.28 * a.thr : 0,
    sh = SY.s.smoke && a.on && a.fu >= 0,
    X = O.exh.length ? O.exh : [[-S.len * 0.4, 0, 0]],
    q3 = this.tipL;
  const lanes = X.length > 1 ? [X[0], X[X.length - 1]] : [X[0]];
  for (let i = 0; i < 2; i++) {
    const r = R[2 + i],
      e = lanes[i];
    if (!e) {
      if (r.n) RB.draw(r, dt, 1, W);
      continue;
    }
    const al = con || soot;
    if (al > 0.01 || r.n)
      put(r, q3.copy(BV(e)), con ? 16 : 7, con ? 0.6 + S.span * 0.012 : 0.25, al, con ? [1, 1, 1] : [0.08, 0.08, 0.09], con ? 14 : 1.6);
    if (r.n) RB.draw(r, dt, con ? 0.9 : 1.3, W);
  }
  {
    const r = R[4];
    if (sh || r.n) {
      const L = SMK[O.fi.smk] || SMK[''],
        c = (this.smC || (this.smC = new T.Color())).set(L[Math.floor(this.t * 1.1) % L.length]);
      put(r, q3.set(-S.len * 0.46, 0, 0), 5, 0.45 + S.len * 0.022, sh ? 0.95 : 0, [c.r, c.g, c.b], 9);
      RB.draw(r, dt, 2.4, W);
    }
  }
  // ses hızı yakınında buhar konisi
  if (a.P.ab || a.M > 0.9) {
    if (!this.vc) {
      const G = new T.CylinderGeometry(0.25, 1, 1, 40, 6, true).rotateZ(-Math.PI / 2).translate(-0.5, 0, 0),
        p = G.attributes.position,
        C = new Float32Array(p.count * 4);
      for (let i = 0; i < p.count; i++) {
        const t = -p.getX(i);
        C.set([1, 1, 1, Math.pow(t, 1.5) * 0.9 * (t > 0.95 ? 0.4 : 1)], i * 4);
      }
      G.setAttribute('color', new T.BufferAttribute(C, 4));
      this.vc = new T.Mesh(G, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false }));
      this.vc.frustumCulled = false;
    }
    if (this.vc.parent !== GX.scene) GX.scene.add(this.vc);
    const k = Math.exp(-(((a.M - 0.985) / 0.025) ** 2)) * (a.p.y < 5000 ? 1 : 0.5) * (this.inn ? 0 : 1);
    this.vc.visible = k > 0.03;
    if (this.vc.visible) {
      this.vc.material.opacity = k * rnd(0.42, 0.55);
      this.vc.quaternion.copy(a.q);
      this.vc.position.copy(a.p).addScaledVector(a.F, S.len * 0.1);
      this.vc.scale.set(S.len * 0.32, S.len * 0.26, S.len * 0.3);
    }
  }
};

// ---------- motor tezgâhı: kesit motor, hangarda gaz verilebilir
FM.engOn = function (E) {
  this.engOff();
  const o = (this.eo = MO.cut(E)),
    a = this.a,
    S = this.ob.S;
  o.up = 0;
  o.g.position.set(a.p.x, a.p.y - S.gh + 0.03 - o.by, a.p.z);
  o.g.rotation.y = -a.hdg;
  o.g.traverse((m) => {
    if (m.isMesh || m.isInstancedMesh) {
      m.castShadow = !m.material.transparent;
      m.receiveShadow = true;
      m.frustumCulled = false;
    }
  });
  GX.scene.add(o.g);
  const rig = Object.assign({}, a.rig, FP.rig(a.id, Object.assign({}, fitOf(a.id), { eng: E.id, ek: [], ana: true })), { ne: 1, nt: 1 });
  this.ea = { rig, P: rig.P, eng: 0, ab: 0, V: 0, spd: 0, flap: 0, gear: 0, gnd: true, stall: 0 };
  const v = E.k === 'b' ? [1.35, 0.85] : E.k === 'r' ? [0.62, 0.16] : E.k === 'i' || E.k === 'v' ? [1.2, 0.35] : [1.45, 0.16];
  this.eorb = { a: v[0], a0: v[0], e: v[1], d: 1, t: 0, auto: true };
};
FM.engOff = function () {
  if (!this.eo) return;
  GX.scene.remove(this.eo.g);
  MO.free(this.eo.g);
  this.eo = this.ea = null;
  FS.off();
};

// ---------- uçuş göstergeleri (ekran üstü)
const TAKLA_IPUCU = 'Kolu ne kadar itersen uçak o kadar yatar ve orada kalır. Ters yöne it, düzelsin. Basılı tut, takla atsın.';
const ROKETLI = ['f16', 'hurkus', 'hurjet', 'kaan'];
const FHUD = {
  l: {},
  sysOn: false,
  set(id, v) {
    if (this.l[id] !== v) {
      this.l[id] = v;
      $('#' + id).textContent = v;
    }
  },
  cls(id, c, v) {
    const k = id + c;
    if (this.l[k] !== v) {
      this.l[k] = v;
      $('#' + id).classList.toggle(c, !!v);
    }
  },
  key(n, t) {
    return document.body.classList.contains('touch') ? t : '[' + keyTxt(keyOf(n)) + ']';
  },
  reset() {
    this.l = {};
    $('#f-hint').className = '';
    $('#f-rad').className = '';
    $('#f-ge-b').hidden = !!FM.a.P.fix;
    $('#f-rv').hidden = 'eb'.includes(FM.a.rig.E.k) || !!FM.a.P.heli;
    $('#f-fl-b').hidden = !!FM.a.P.heli;
    this.sysOn = false;
    this.sys();
    {
      const c = $('#fhud').classList;
      c.toggle('sade', save.fset.sade);
      c.toggle('oto', OTO.on());
      document.body.classList.toggle('hs', save.fset.sade);
    }
    $('#f-u1').textContent = UN.s;
    $('#f-u2').textContent = UN.h;
    $('#f-u3').textContent = UN.v;
    $('#f-u4').textContent = UN.h;
    $('#f-prs').hidden = !FM.prsVar(FM.a);
    $('#f-dm').hidden = !!FM.a.P.heli;
    this.ses();
    const g = FM.a.rig,
      k = g.kind;
    $('#f-n1l').textContent = TL(k === 'tp' ? 'TRQ' : g.prop ? 'PWR' : 'N1');
    $('#f-egl').textContent = TL(k === 'e' ? 'BATT' : k === 'tp' ? 'ITT' : 'EGT');
    $('#f-ffl').textContent = TL(k === 'e' ? 'kW' : 'FF kg/h');
    $('#f-ful').textContent = TL(k === 'e' ? 'INV °C' : 'FUEL kg');
    $('#fhud').classList.toggle('trl', LT());
    for (const e of document.querySelectorAll('#fhud [data-l]')) e.textContent = TL(e.dataset.l);
    this.tel();
    this.tip = 0;
    if (FM.st === 'kontak') this.panel();
  },
  mode(m) {
    $('#fhud').dataset.m = m;
    $('#f-skip').hidden = m === 'uc';
    $('#f-skip').textContent = m === 'board' ? 'Yürümeyi geç' : 'Kalkışa geç';
    $('#f-ovh').hidden = m !== 'kontak';
    if (m === 'uc' && FM.a.P.heli) {
      this.hint('GAZI ORTANIN ÜSTÜNE İT', 'Ortada tutunca havada durur. Lövye ileri: hızlan, geri: yavaşla' + this.key('up', '').replace('[', ' ['), 11);
      return;
    }
    if (m === 'uc' && FM.mode !== 'okul')
      this.hint(
        TL(FM.mode === 'inis' ? 'ILS 09: süzülüşte kal' : FM.a.park ? 'CLEARED FOR TAKEOFF' : 'Gazı aç'),
        FM.mode === 'inis'
          ? TL('PAPI iki beyaz iki kırmızı: tam yoldasın')
          : LT()
            ? (OTO.on() ? 'Gazı sonuna kadar aç' : 'Park frenini bırak' + this.key('park', '').replace('[', ' [') + ', gazı sonuna kadar aç') +
              this.key('max', '').replace('[', ' [') +
              '. Hız ' +
              UN.S(FM.a.P.vs * 1.15) +
              ' olunca kolu kendine çek'
            : (OTO.on() ? 'TOGA ' : 'Park frenini bırak ' + this.key('park', '(P.BRK)') + ', TOGA ') + this.key('max', '(gaz)') + ' · Vr ' + UN.S(FM.a.P.vs * 1.15),
        10,
      );
  },
  ses() {
    $('#f-ses').textContent = save.set.sound ? 'Ses açık' : 'Ses kapalı';
    $('#f-ses').setAttribute('aria-pressed', !save.set.sound);
  },
  // telefon düğmesi ve okunmamış mesaj sayısı
  tel() {
    const v = typeof TEL !== 'undefined',
      n = v ? TEL.unread() : 0;
    $('#f-tel').hidden = !v;
    $('#f-tel-r').hidden = !n;
    $('#f-tel-r').textContent = n > 9 ? '9+' : n;
  },
  // roket düğmesi: yerde roketli kalkış, havada (roket taşıyan uçakta) eğitim roketi
  rocket() {
    if (typeof RK === 'undefined' || $('#sn-b')) return ''; // sinema modülü kendi roket düğmelerini getirdiyse ikincisi olmaz
    const a = FM.a;
    if (a.crash || FM.st !== 'uc') return '';
    if (a.gnd) return a.on && a.spd < a.P.vs * 1.2 && typeof RK.jato === 'function' ? 'jato' : '';
    return typeof RK.fire === 'function' && ROKETLI.includes(a.id) ? 'ates' : '';
  },
  // tepe panel: sıradaki şalter parlar
  panel() {
    const B = $('#f-sw'),
      L = SY.L,
      q = SY.st;
    if (FM.st !== 'kontak') return;
    B.innerHTML = '';
    L.forEach(([k, n, d], i) => {
      const on = i < SY.i,
        nx = i === SY.i,
        b = el('button', 'sw3' + (on ? ' on' : nx ? ' nx' : ''));
      b.append(
        el('i'),
        el('b', '', TL(n)),
        el('span', '', nx && q ? (FM.a.rig.nt > 1 ? 'Motor ' + (q.n + 1) + ' / ' + SY.sira(FM.a.rig) : 'Çalışıyor…') : TL(d)),
      );
      b.onclick = () => SY.press(i);
      B.append(b);
    });
    $('#f-ptt').textContent =
      SY.i >= L.length
        ? TL('BEFORE TAXI CHECKLIST TAMAM')
        : FM.a.rig.E.n + (LT() ? ' · motoru çalıştırma ' : ' · start prosedürü ') + SY.i + '/' + L.length;
    $('#f-au').hidden = SY.i >= L.length;
    $('#f-au').textContent = 'Otomatik ' + this.key('auto', '');
    $('#f-tx').hidden = SY.i < L.length;
  },
  sys() {
    const B = $('#f-sys');
    $('#f-syb').setAttribute('aria-pressed', !!this.sysOn);
    this.cls('fhud', 'el', this.sysOn);
    B.hidden = !this.sysOn;
    if (!this.sysOn) return;
    B.innerHTML = '';
    for (const [k, n] of SWS) {
      const on = k === 'park' ? FM.a.park : SY.s[k],
        b = el('button', 'sw3' + (on ? ' on' : ''));
      b.append(el('i'), el('b', '', TL(n)));
      b.onclick = () => FM.act(k);
      B.append(b);
    }
    // öbür kameralar da burada
    const b = el('button', 'sw3 km');
    b.append(el('b', '', 'Kamera değiştir'));
    b.onclick = () => FM.act('cam');
    B.append(b);
  },
  radio(w, t) {
    const r = $('#f-rad');
    if (w === 'Uçak') return;
    r.innerHTML = '';
    r.append(el('b', '', w), el('span', '', t));
    r.className = 'on';
    clearTimeout(this.rt);
    this.rt = setTimeout(() => {
      r.className = '';
    }, 5200);
  },
  hint(a, b, s) {
    const h = $('#f-hint'),
      k = a + b;
    if (this.l.h === k) return;
    this.l.h = k;
    h.innerHTML = '';
    if (!a) {
      h.className = '';
      return;
    }
    h.append(el('b', '', a), el('span', '', b || ''));
    h.className = 'on';
    clearTimeout(this.ht);
    if (s)
      this.ht = setTimeout(() => {
        h.className = '';
        this.l.h = '';
      }, s * 1000);
  },
  say(t) {
    this.l.h = '';
    this.hint(t, '', 1.8);
  },
  WN: [
    ['pull', 'PULL UP', 1],
    ['stall', 'STALL', 1],
    ['sink', 'SINK RATE', 1],
    ['gear', 'GEAR UP', 1],
    ['spd', 'OVERSPEED', 1],
    ['bank', 'BANK ANGLE', 1],
    ['eng', 'ENG OUT', 1],
    ['fuel', 'FUEL LOW'],
    ['pitot', 'PITOT ICE'],
  ],
  frame(dt) {
    const a = FM.a;
    if (!FM.on) return;
    const g = a.rig;
    // G kuvveti ekran etkisi
    {
      const k = Math.round(clamp((1 - FM.bl) * 1.25, 0, 1) * 50) / 50,
        r = Math.round((FM.rd || 0) * 50) / 50;
      if (this.l.gk !== k) {
        this.l.gk = k;
        const e = $('#f-g1');
        e.style.opacity = k;
        e.style.setProperty('--r', Math.round(78 - k * 74) + '%');
        GX.cv.style.filter = k > 0.05 ? 'grayscale(' + Math.min(1, k * 1.5) + ')' : '';
      }
      if (this.l.rk !== r) {
        this.l.rk = r;
        $('#f-g2').style.opacity = r * 0.75;
      }
    }
    // yapay ufuk her karede: yatışı oyuncu elle düzeltir, gecikirse yanıltır
    if (FM.st === 'uc' || FM.st === 'son') {
      const b = Math.round(a.bank / RAD),
        p = Math.round(Math.asin(clamp(a.F.y, -1, 1)) / RAD);
      if (this.l.ab !== b) {
        this.l.ab = b;
        const t = 'rotate(' + -b + ' 60 60)',
          n = Math.abs(b);
        $('#f-ar').setAttribute('transform', t);
        $('#f-aq').setAttribute('transform', t);
        this.set('f-bk', n < 3 ? 'DÜZ' : n > 100 ? 'TERS' : (b > 0 ? 'SAĞ ' : 'SOL ') + n + '°');
        this.cls('f-att', 'duz', n < 3);
        this.cls('f-att', 'ters', n > 100);
      }
      // ekrandaki lövye, kumandanın gerçek hareketini gösterir (otopilotta da)
      const yx = Math.round(a.sx * 24) * 2,
        yy = Math.round(a.sy * 12);
      if (this.l.yk !== yx + yy * 100) {
        this.l.yk = yx + yy * 100;
        $('#f-yk').style.transform = `translate(${(yx * 0.6).toFixed(1)}px,${(yy * 2.4).toFixed(1)}px)`;
      }
      if (this.l.ap2 !== p) {
        this.l.ap2 = p;
        $('#f-ap2').setAttribute('transform', 'translate(0 ' + clamp(p * 1.5, -110, 110) + ')');
      }
    }
    this.ft = (this.ft || 0) - dt;
    if (this.ft > 0) return;
    this.ft = GX.q === 'low' ? 0.12 : 0.07;
    if (FM.st === 'kontak') {
      const q = SY.st,
        jt = !'pe'.includes(g.kind);
      $('#f-pg').textContent = q
        ? LT()
          ? 'Devir ' +
            (jt ? q.n1.toFixed(0) + ' %' : Math.round((a.eng / 0.12) * g.E.rpm * 0.24)) +
            (g.kind === 'e' ? '' : '   Motor ısısı ' + q.egt.toFixed(0) + ' °C')
          : jt
            ? 'N1 ' + q.n1.toFixed(0) + ' %   N2 ' + q.n2.toFixed(0) + ' %   ' + (g.kind === 'tp' ? 'ITT ' : 'EGT ') + q.egt.toFixed(0) + ' °C'
            : g.kind === 'e'
              ? 'HV 400 V   INV hazır'
              : 'RPM ' + Math.round((a.eng / 0.12) * g.E.rpm * 0.24) + '   CHT ' + q.egt.toFixed(0) + ' °C'
        : a.on
          ? 'Motor rölantide'
          : FM.pw
            ? LT()
              ? 'Batarya 25,4 V'
              : 'BAT 25,4 V'
            : 'Uçak elektriksiz';
      return;
    }
    if (FM.st !== 'uc' && FM.st !== 'son') return;
    this.set('f-v', Math.round(UN.spd(a.ias)));
    this.set('f-h', fmt(Math.max(0, UN.av ? Math.round(UN.alt(a.p.y) / 10) * 10 : UN.alt(a.p.y))));
    const vs = UN.vs(a.v.y);
    this.set('f-vs', (vs >= 0 ? '+' : '−') + (UN.av ? fmt(Math.abs(Math.round(vs / 50) * 50)) : Math.abs(vs).toFixed(1).replace('.', ',')));
    this.set('f-hd', String(Math.round((((a.hdg / RAD + 90) % 360) + 360) % 360)).padStart(3, '0') + '°');
    this.set('f-ra', fmt(Math.max(0, a.agl > 900 ? Math.round(UN.alt(a.agl) / 10) * 10 : UN.alt(a.agl))));
    this.set('f-yg', a.g.toFixed(1).replace('.', ','));
    this.cls('f-bar', 'sicak', a.g > a.P.n * 0.9 || a.g > 6);
    if (this.l.kv !== FM.view) {
      this.l.kv = FM.view;
      for (const b of document.querySelectorAll('#f-gor button')) b.setAttribute('aria-pressed', +b.dataset.v === FM.view);
    }
    this.set('f-mc', a.M.toFixed(2).replace('.', ','));
    this.set('f-gv', a.g.toFixed(1).replace('.', ','));
    {
      const an = (x) => Math.round((clamp(x, -3, 9) - 1) * 26);
      for (const [id, x] of [
        ['f-gn', a.g],
        ['f-gx', a.gp],
        ['f-gm', a.gn],
      ]) {
        const d = an(x);
        if (this.l[id] !== d) {
          this.l[id] = d;
          $('#' + id).setAttribute('transform', 'rotate(' + d + ' 50 50)');
        }
      }
      this.set('f-gt', 'max ' + a.gp.toFixed(1).replace('.', ','));
      this.cls('f-gb', 'hot', a.g > a.P.n * 0.9 || a.g > 5);
    }
    {
      const pr = clamp((a.eng - 0.12) / 0.88, 0, 1),
        n1 = g.prop ? pr * 100 * Math.min(1.5, g.k) : a.on || a.eng > 0.02 ? 21 + pr * 80 : 0;
      this.set('f-n1', Math.round(n1));
      if (this.l.nb !== Math.round(n1)) {
        this.l.nb = Math.round(n1);
        $('#f-nb').style.transform = 'scaleX(' + clamp(n1 / 104, 0, 1) + ')';
      }
      const e = g.kind === 'e';
      this.set('f-eg', e ? Math.round((a.chg == null ? 1 : a.chg) * 100) + '%' : Math.round((a.on ? 380 : 40) + pr * 420 + a.ab * 160) + '°');
      this.set('f-ff', e ? fmt(g.E.kW * g.k * pr * g.nt) : fmt(a.ff * 3600));
      this.set('f-fu', e ? Math.round(24 + pr * 56) : fmt(a.fu));
    }
    const fp = a.flapT;
    this.set(
      'f-fl',
      fp < 0.1
        ? TL('UP')
        : LT()
          ? fp < 0.5
            ? 'Az açık'
            : fp < 0.8
              ? 'Yarı açık'
              : 'Tam açık'
          : a.P.fix
            ? ['10°', '20°', '30°'][fp < 0.5 ? 0 : fp < 0.8 ? 1 : 2]
            : ['5', '15', '30'][fp < 0.5 ? 0 : fp < 0.8 ? 1 : 2],
    );
    if (this.l.gr !== a.gearT) {
      this.l.gr = a.gearT;
      $('#f-ge-b').setAttribute('aria-pressed', !!a.gearT);
    }
    this.cls('f-ge-b', 'yari', a.gear > 0.02 && a.gear < 0.98);
    this.set(
      'f-th',
      a.revT
        ? TL('REV')
        : a.ab > 0.1
          ? TL('AB')
          : a.thr > 0.985
            ? TL('TOGA')
            : a.thr < 0.02
              ? TL('IDLE')
              : LT()
                ? '%' + Math.round(a.thr * 100)
                : Math.round(a.thr * 100) + '%',
    );
    // yalnız işe yarayacağı yerde parlak durur: hava freni havada, fren yerde
    this.cls('f-hf', 'sol', a.gnd);
    this.cls('f-br', 'sol', !a.gnd);
    this.cls('f-br', 'red', a.gnd && a.park);
    if (this.l.dm !== SY.s.smoke) {
      this.l.dm = SY.s.smoke;
      $('#f-dm').setAttribute('aria-pressed', !!SY.s.smoke);
    }
    if (this.l.t !== a.thr) {
      this.l.t = a.thr;
      $('#f-thr').style.setProperty('--g', a.thr.toFixed(3));
    }
    this.cls('f-thr', 'ab', a.ab > 0.1);
    {
      // tekerlek ve flap yalnız kullanılırken yazar
      const t = [];
      if (!a.gnd && !a.P.fix && (a.gearT || a.gear > 0.02)) t.push(a.gear > 0.98 ? 'Tekerlekler açık' : a.gearT ? 'Tekerlekler iniyor' : 'Tekerlekler toplanıyor');
      if (!a.gnd && a.flapT > 0.1) t.push('Flap ' + (a.flapT < 0.5 ? 1 : a.flapT < 0.8 ? 2 : 3));
      if (a.revT) t.push('Ters itki');
      if (a.gnd && a.park) t.push('Park freni çekili');
      const s = t.join('  ·  ');
      if (s) this.set('f-dr', s);
      this.cls('f-dr', 'on', !!s);
    }
    this.cls('f-rv', 'red', a.revT);
    {
      const k = this.rocket();
      if (this.l.rok !== k) {
        this.l.rok = k;
        $('#f-rk').hidden = !k;
        $('#f-rkl').textContent = k === 'jato' ? 'Hızlı kalkış' : 'Roket';
      }
    }
    // yatış bilgisi: ilk uçuşta bir kere, güvenli yükseklikte
    if (!SV.on && !save.seen.takla && !this.tip && !a.gnd && a.agl > 150 && FM.st === 'uc' && FM.mode !== 'okul' && !FM.ap && !this.l.h && !(typeof GV !== 'undefined' && GV.cur)) {
      this.tip = 1;
      save.seen.takla = 1;
      Store.changed();
      this.hint('YATIŞ VE TAKLA', TAKLA_IPUCU, 11);
    }
    const ap = !!FM.ap;
    if (this.l.ap !== ap) {
      this.l.ap = ap;
      $('#f-ap').setAttribute('aria-pressed', ap);
      $('#f-tw').hidden = !ap;
      if (!ap) FM.tw = 1;
    }
    this.set('f-twv', '×' + FM.tw);
    {
      const W = SY.W || {},
        k = this.WN.filter((w) => W[w[0]])
          .map((w) => w[0])
          .join();
      if (this.l.wn !== k) {
        this.l.wn = k;
        const B = $('#f-wn');
        B.innerHTML = '';
        for (const w of this.WN) if (W[w[0]]) B.append(el('b', w[2] ? 'r' : '', TL(w[1])));
      }
    }
    const D =
      FM.rings && FM.ri < FM.rings.length
        ? { n: 'Halka ' + (FM.ri + 1), x: FM.rings[FM.ri].p.x, z: FM.rings[FM.ri].p.z }
        : { n: DU.acik() ? FM.dest.city.replace('İstanbul Sab', 'Sab') : FM.dest.ic, x: FM.dest.x + 380, z: FM.dest.z };
    const dx = D.x - a.p.x,
      dz = D.z - a.p.z,
      d = DU.acik() ? DU.uzak(FM.dest) : Math.hypot(dx, dz);
    this.set('f-dn', D.n + ' ' + UN.D(d));
    const r = Math.round(wrap(Math.atan2(dz, dx) - a.hdg) / RAD);
    if (this.l.ar !== r) {
      this.l.ar = r;
      $('#f-arr').style.transform = 'rotate(' + r + 'deg)';
    }
  },
};
