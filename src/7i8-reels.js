// =====================================================================
//  INSTAGRAM REELS: dikey kaydırmalı videolar. Oynatıcı TikTok akışınınkidir (TTK),
//  içerik ayrıdır: uçağın gerçek oyun görüntüsü ve sahneli kısa videolar.
// =====================================================================
const RLS = {
  // müzik kalıpları
  sakin(q, L, A, h) {
    q.h('lowpass', 320, 0.5, 0.06, L - 0.2, 0);
    for (let t = 0, i = 0; t < L - 0.4; t += 0.36, i++) {
      const k = A[((i / 8) | 0) % A.length];
      if (i % 8 === 0) for (const n of [0, 4, 7]) q.n('sine', TKS.m(k + n), 0, 0.07, 2.6, t);
      q.n('triangle', TKS.m(k + 12 + [0, 7, 4, 12, 7, 16, 12, 7][i % 8]), 0, 0.08, 0.5, t);
      if (i % 4 === 0) TKS.kick(q, t, 0.24 * h);
      if (i % 4 === 2) TKS.zil(q, t, 0.05 * h);
    }
  },
  tempo(q, L, A) {
    for (let t = 0, i = 0; t < L - 0.2; t += 0.23, i++) {
      const k = A[((i / 8) | 0) % A.length];
      if (i % 4 === 0) TKS.kick(q, t, 0.42);
      if (i % 8 === 4) TKS.trampet(q, t, 0.16);
      if (i % 2) TKS.zil(q, t, 0.05);
      if (i % 4 === 2 || i % 8 === 7) q.n('sawtooth', TKS.m(k - 12), 0, 0.1, 0.2, t);
      q.n('triangle', TKS.m(k + 12 + [0, 12, 7, 16, 12, 19, 7, 12][i % 8]), 0, 0.07, 0.2, t);
    }
  },
  // resmi kadraja oturt, yavaşça yaklaş ve kaydır
  kare(g, c, W, H, u, i, a) {
    const s = Math.max(W / c.width, H / c.height) * (i % 2 ? 1.2 - 0.12 * u : 1.06 + 0.13 * u),
      px = (c.width * s - W) / 2,
      py = (c.height * s - H) / 2;
    g.globalAlpha = a;
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, W / 2 - (c.width * s) / 2 + px * 0.7 * Math.sin(i * 2.1 + u * 0.8), H / 2 - (c.height * s) / 2 + py * 0.5 * Math.cos(i + u), c.width * s, c.height * s);
    g.globalAlpha = 1;
  },
  // film dokusu: kenar karartma, ışık sızması
  film(g, W, H, t) {
    g.fillStyle = TCZ.gr(g, 0, 0, 0, H, ['rgba(4,6,12,.34)', 'rgba(4,6,12,0)', 'rgba(4,6,12,0)', 'rgba(4,6,12,.5)']);
    g.fillRect(0, 0, W, H);
    g.save();
    g.globalCompositeOperation = 'lighter';
    const x = W * (0.5 + 0.6 * Math.sin(t * 0.5));
    g.fillStyle = TCZ.rg(g, x, -20, W * 0.7, ['rgba(255,190,110,.2)', 'rgba(255,150,80,0)']);
    g.fillRect(0, 0, W, H * 0.6);
    g.restore();
  },
  // sahneler: [resim adı, yazı]
  sahne: (S, D, ek) =>
    function (g, W, H, t) {
      const i = Math.min(S.length - 1, (t / D) | 0),
        u = (t - i * D) / D,
        al = (k) => TCZ.resim(S[k][0], 480, 860);
      RLS.kare(g, al(i), W, H, u, i, 1);
      if (u > 0.88 && i < S.length - 1) RLS.kare(g, al(i + 1), W, H, 0, i + 1, (u - 0.88) / 0.12);
      if (ek) ek(g, W, H, t, i, u);
      RLS.film(g, W, H, t);
      if (S[i][1]) TKC.y(g, S[i][1], W / 2, H * (S[i][2] || 0.24), 30, { k: TKC.zip(u * 3.6), kutu: 'rgba(12,14,20,.72)', c: '#fff6e0' });
    },
  // oyuncunun uçağından gerçek kareler (her sahnede bir tane çekilir)
  uk: '',
  U: [],
  ucak(i) {
    const f = FM.a ? FM.a.id + JSON.stringify(obj(save.fits[FM.a.id])).slice(0, 600) + FW.key : '';
    if (this.uk !== f) {
      this.uk = f;
      this.U = [];
    }
    return this.U[i] || (this.U[i] = TEL.poz(i, 486, 864)) || TCZ.resim(['sahin', 'gunbatimi', 'karli', 'istanbul'][i % 4], 480, 860);
  },
};
RLS.L = [
  {
    id: 'r_ucak',
    kim: 'hasan',
    yazi: 'Ofise gelen var mı? Dört açı, tek uçak. #hangar #kaptan',
    muz: 'hasan.soloturk, orijinal ses',
    L: 8.4,
    b: 38200,
    y: [['kemal', 'O parlaklık benim bez, benim emek.'], ['kc', 'BU BENİM BABAMIN UÇAĞI. BENİM DE SAYILIR'], ['gok', 'Üçüncü açı duvar kâğıdım oldu.'], ['motor', 'Sesi de koysaydın keşke.'], ['dede', 'MAŞALLAH']],
    c(g, W, H, t) {
      const D = 2.1,
        i = Math.min(3, (t / D) | 0),
        u = (t - i * D) / D,
        P = planeById(FM.a ? FM.a.id : save.plane);
      RLS.kare(g, RLS.ucak(i), W, H, u, i, 1);
      if (u < 0.1) {
        g.fillStyle = 'rgba(255,255,255,' + (0.75 * (1 - u / 0.1)).toFixed(3) + ')';
        g.fillRect(0, 0, W, H);
      }
      RLS.film(g, W, H, t);
      const Y = [(P.s || P.name).toLocaleUpperCase('tr'), 'YANDAN', 'ARKADAN', 'KUŞ BAKIŞI'][i];
      TKC.y(g, Y, W / 2, H * 0.2, i ? 34 : 42, { k: TKC.zip(u * 4), c: i ? '#fff' : '#ffe08a', r: -0.04 });
    },
    s: (q, L) => RLS.tempo(q, L, [45, 48, 43, 50]),
  },
  {
    id: 'r_gun',
    kim: 'gok',
    yazi: 'Bir günün gökyüzü, on saniyede. #gökyüzü #uçuş',
    muz: 'gokyuzu.gunlugu, "Eve Dönüş"',
    L: 10,
    b: 921000,
    y: [['bulut', 'Bu kadar bulut tek videoya sığmaz sanıyordum.'], ['nazli', 'Hasan’ın işi güzelmiş aslında.'], ['planor', 'Sessiz halini de çekin.']],
    c: RLS.sahne([['balon', '05.10'], ['karli', '09.30'], ['istanbul', '14.00'], ['gunbatimi', '18.20'], ['yildizlar', '23.45']], 2),
    s: (q, L) => RLS.sakin(q, L, [53, 57, 50, 55], 1),
  },
  {
    id: 'r_cihangir',
    kim: 'nazli',
    yazi: 'Pencereden bir kere "Cihangir!" diye seslendim. Sonucu siz izleyin. #anneolmak',
    muz: 'nazlinin.mutfagi, orijinal ses',
    L: 9,
    b: 1340000,
    y: [['dede', 'BEN DE GELDİM KIZIM'], ['bc', 'anne çöpse ben yokum'], ['oc', 'yemek dedin sandım'], ['efe', 'Dört Cihangir, bir çağrı. Ad çakışması.'], ['kule', 'Biz de çağrı kodu öneriyoruz.']],
    c(g, W, H, t) {
      TKC.oda(g, W, H, ['#e9c79a', '#d39a63'], ['#8a5a3a', '#5c3820'], 0.62);
      TCZ.rr(g, W * 0.08, H * 0.14, 104, 128, 8);
      g.fillStyle = TCZ.gr(g, 0, H * 0.14, 0, H * 0.14 + 128, ['#7fb6e6', '#dff0fb']);
      g.fill();
      TCZ.ucakYan(g, W * 0.08 + ((t * 24) % 100), H * 0.14 + 46, 34, -0.1);
      const G = [['bc', 0.8, 262], ['oc', 2, 236], ['efe', 3.1, 216], ['kc', 4.3, 160]];
      if (t < 1.1) TKC.y(g, 'CİHANGİR!', W / 2, H * 0.4, 58, { k: TKC.zip(t * 2.4), c: '#ffe08a', r: -0.07 });
      G.forEach(([id, z, s], i) => {
        const u = TKC.ar(t, z, z + 0.7);
        if (!u) return;
        const x = W * (0.17 + i * 0.205),
          k = u < 1 ? Math.sin(t * 22) : 0;
        TKC.adam(g, id, lerp(i % 2 ? W + 80 : -80, x, sstep(0, 1, u)), H * 0.8 + (i % 2) * 16, s, { dz: [k * 0.7, -k * 0.7], sk: [-0.3 + k, 0.3], kk: [0.3 - k, -0.3], zip: u < 1 ? Math.abs(k) * 6 : Math.abs(Math.sin(t * 5 + i)) * 4, ag: u < 1 ? 0.5 : 0.15 });
        if (u === 1 && t < z + 1.7) TKC.y(g, ['ne var', 'yemek mi', 'Buyur anne.', 'BEN GELDİM'][i], x, H * 0.8 - s - 26, 21, { kutu: '#fff', c: '#14161c', k: TKC.zip((t - z - 0.7) * 4) });
      });
      if (t > 6.2) TKC.y(g, 'Dördü de geldi.\nÇöp hâlâ duruyor.', W / 2, H * 0.3, 33, { k: TKC.zip((t - 6.2) * 3), c: '#fff' });
    },
    s(q) {
      q.v('nazli', 0.8, 0.1);
      [['bc', 1.6], ['oc', 2.8], ['efe', 3.9], ['kc', 5.1]].forEach(([k, t]) => q.v(k, 0.6, t));
      for (let i = 0; i < 16; i++) TKS.kick(q, 0.8 + i * 0.26, 0.1);
      TKS.boing(q, 6.25, 170, 0.2);
    },
  },
  {
    id: 'r_motor',
    kim: 'motor',
    yazi: 'Kulaklık takın. Çalıştırma sesi, baştan sona. #motorsesi',
    muz: 'motor.sesi, orijinal ses',
    L: 9,
    b: 604000,
    y: [['kemal', 'Uyku müziğim.'], ['yusuf', 'vınnnnn'], ['efe', 'Devir yaklaşık üç saniyede oturuyor.'], ['anne', 'Kısın şunun sesini']],
    c(g, W, H, t) {
      const n = sstep(0.8, 6, t);
      g.fillStyle = TCZ.gr(g, 0, 0, 0, H, ['#0f141d', '#2a313d', '#0b0e14']);
      g.fillRect(0, 0, W, H);
      const x = W / 2 + Math.sin(t * 47) * n * 1.6,
        y = H * 0.44,
        R = W * 0.41;
      TCZ.el(g, x, y, R * 1.12, R * 1.12, TCZ.rg(g, x - R * 0.3, y - R * 0.4, R * 1.9, ['#eef2f6', '#8b95a1', '#39414c']));
      TCZ.el(g, x, y, R, R, '#0a0d12');
      const d = 6 * Math.pow(Math.max(0, t - 0.8), 2) * 0.35;
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * TAU + d;
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.globalAlpha = 1 - n * 0.62;
        g.fillStyle = TCZ.gr(g, 0, -R, 0, 0, ['#cfd8e2', '#5d6875']);
        g.beginPath();
        g.moveTo(-7, -R * 0.2);
        g.quadraticCurveTo(-20, -R * 0.65, -6, -R * 0.98);
        g.lineTo(12, -R * 0.96);
        g.quadraticCurveTo(8, -R * 0.6, 9, -R * 0.2);
        g.fill();
        g.restore();
      }
      if (n > 0.2) TCZ.el(g, x, y, R * 0.97, R * 0.97, 'rgba(150,170,190,' + (n * 0.34).toFixed(3) + ')');
      TCZ.el(g, x, y, R * 0.27, R * 0.27, TCZ.rg(g, x - 12, y - 14, R * 0.5, ['#f4f6f8', '#6b7582']));
      g.save();
      g.translate(x, y);
      g.rotate(d);
      g.strokeStyle = '#fff';
      g.lineWidth = 5;
      g.beginPath();
      for (let a = 0; a < 7; a += 0.3) g.lineTo(Math.cos(a) * a * 3, Math.sin(a) * a * 3);
      g.stroke();
      g.restore();
      RLS.film(g, W, H, t);
      TKC.y(g, '%' + Math.round(n * 101) + ' N1', W / 2, H * 0.77, 44, { c: n > 0.98 ? '#8dffbd' : '#ffe08a' });
    },
    s(q, L) {
      q.n('sawtooth', 38, 210, 0.07, L - 1.2, 0.8);
      q.n('sine', 160, 1900, 0.06, L - 1.2, 0.8);
      q.n('sine', 240, 2850, 0.03, L - 1.2, 0.8);
      q.h('bandpass', 300, 0.5, 0.18, L - 1.2, 0.9, 2300);
      for (let i = 0; i < 12; i++) q.h('bandpass', 2600, 6, 0.09, 0.03, 0.2 + i * 0.06);
      q.h('lowpass', 160, 0.7, 0.3, 1.4, 2.4);
    },
  },
  {
    id: 'r_kar',
    kim: 'planor',
    yazi: 'Motor yok, acele yok. Sesi açın ama bir şey duymayacaksınız. #planör',
    muz: 'planor.sessizligi, rüzgâr',
    L: 9,
    b: 233000,
    y: [['bulut', 'En sevdiğim gürültü.'], ['nazli', 'Evde böyle bir saatim olsun yeter.'], ['oc', 'video bozuk sandım']],
    c: RLS.sahne([['karli', ''], ['firtina', 'Şuradan dolaşalım', 0.2], ['gunbatimi', 'Oh.']], 3, (g, W, H, t) => TCZ.ucakYan(g, W * 0.5 + Math.sin(t * 0.6) * 60, H * 0.52 + Math.cos(t * 0.8) * 22, 120, Math.sin(t * 0.6 + 1) * 0.12)),
    s: (q, L) => {
      q.h('lowpass', 520, 0.5, 0.17, L - 0.2, 0, 300);
      q.h('bandpass', 900, 1.2, 0.05, 4, 2, 1500);
    },
  },
  {
    id: 'r_roket',
    kim: 'pist',
    yazi: 'Komşu bugün erkenden çıktı. #roket #geriSayım',
    muz: 'pist09, "On Dokuz Sekiz"',
    L: 10,
    b: 1870000,
    y: [['efe', 'BU VİDEOYU 14 KERE İZLEDİM'], ['kc', 'BEN DE UZAYA GİDECEM'], ['kule', 'Trafik: dikey. Tekrar ediyorum, dikey.'], ['anne', 'Üstüne kalın bir şey alsaydı']],
    c(g, W, H, t) {
      const z = 4,
        u = Math.max(0, t - z),
        y = H * 0.62 - u * u * 26,
        tt = u > 0 ? Math.sin(t * 60) * 3 * Math.max(0, 1 - u / 5) : 0;
      TCZ.gok(g, W, H, ['#0d1633', '#3d3f78', '#f08a4b']);
      for (let i = 0; i < 46; i++) TCZ.el(g, (i * 97) % W, (i * 61) % (H * 0.5), 1, 1, 'rgba(255,255,255,' + (0.3 + 0.4 * Math.abs(Math.sin(t * 2 + i))).toFixed(2) + ')');
      g.save();
      g.translate(tt, 0);
      TCZ.dag(g, W, H * 0.86, H * 0.86, H * 0.07, '#1b2136', 5);
      g.fillStyle = '#0d1120';
      g.fillRect(-10, H * 0.85, W + 20, H * 0.2);
      if (u > 0) {
        for (let i = 0; i < 16; i++) TKC.duman(g, W / 2 + (i - 7.5) * Math.min(24, 6 + u * 10), H * 0.86 - (i % 3) * 14, 40 + u * 14, 0.5);
        for (let k = 0; k < 9; k++) TKC.duman(g, W / 2 + Math.sin(k * 3 + t) * 7, y + 96 + k * 40, 26 + k * 5, 0.42);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = TCZ.rg(g, W / 2, y + 88, 150, ['rgba(255,190,90,.8)', 'rgba(255,120,40,0)']);
        g.fillRect(0, y - 70, W, 330);
        g.restore();
        TCZ.po(g, '#fff1b8', W / 2 - 11, y + 76, W / 2 + 11, y + 76, W / 2, y + 150 + Math.random() * 26);
      }
      TCZ.rr(g, W / 2 - 15, y - 70, 30, 140, 13);
      g.fillStyle = TCZ.gr(g, W / 2 - 15, 0, W / 2 + 15, 0, ['#8d96a4', '#fff', '#c3cad4']);
      g.fill();
      TCZ.po(g, '#c8202f', W / 2 - 15, y - 50, W / 2 + 15, y - 50, W / 2, y - 98);
      TCZ.po(g, '#c8202f', W / 2 - 15, y + 34, W / 2 - 15, y + 72, W / 2 - 34, y + 80);
      TCZ.po(g, '#c8202f', W / 2 + 15, y + 34, W / 2 + 15, y + 72, W / 2 + 34, y + 80);
      if (u < 0.6) {
        g.fillStyle = '#2b3350';
        g.fillRect(W / 2 + 34, H * 0.45, 12, H * 0.41);
        for (let i = 0; i < 9; i++) g.fillRect(W / 2 + 18, H * 0.47 + i * 34, 28, 4);
      }
      g.restore();
      if (t < z) TKC.y(g, String(Math.ceil(z - t)), W / 2, H * 0.24, 110, { k: TKC.zip((t % 1) * 3), c: '#ffe08a' });
      else if (u < 1.4) TKC.y(g, 'ATEŞ!', W / 2, H * 0.22, 74, { k: TKC.zip(u * 3), c: '#ff9a6a' });
    },
    s(q, L) {
      for (let i = 0; i < 4; i++) q.n('square', 660, 0, 0.09, 0.14, i);
      q.h('lowpass', 260, 0.7, 0.42, L - 4.1, 4, 90);
      q.h('bandpass', 700, 0.6, 0.16, 3.2, 4.1, 240);
      q.n('sine', 48, 34, 0.4, 3, 4);
    },
  },
  {
    id: 'r_ev',
    kim: 'bc',
    yazi: 'babam eve kaç dakikada gelir, bahis açtık. ödül: son börek #aile',
    muz: 'Büyük Cihangir, "Servis Şarkısı"',
    L: 9,
    b: 287000,
    y: [['oc', 'börek zaten bende'], ['nazli', 'Börek kime kaldı, herkes itiraf etsin.'], ['dede', 'BEN 19.00 DEDİM'], ['efe', 'Ortalama hatayla ben kazandım.']],
    c: RLS.sahne([['harita', 'Kalktı'], ['pistgece', 'İndi'], ['sofra', 'SOFRADA!']], 3),
    s: (q, L) => RLS.tempo(q, L, [48, 53, 45, 50]),
  },
  {
    id: 'r_kabin',
    kim: 'dunya',
    yazi: 'Cam kenarı terapisi, seans 14. #pencerekenarı',
    muz: 'pencere.kenari, "Yastık Bulut"',
    L: 10.5,
    b: 742000,
    y: [['kahve', 'Yanına sade bir filtre.'], ['yusuf', 'bulut pamuk mu'], ['gok', 'Kanat hep iyi oyuncu.']],
    c: RLS.sahne([['pencere', ''], ['istanbul', 'Bak, bizim ev'], ['cay', 'Türbülans testi: geçti']], 3.5),
    s: (q, L) => RLS.sakin(q, L, [48, 52, 45, 50], 0.7),
  },
  {
    id: 'r_ses',
    kim: 'kanat',
    yazi: 'Bekleyin… bekleyin… şimdi. #sesduvarı',
    muz: 'anadolu.kanatlari, orijinal ses',
    L: 8,
    b: 1120000,
    y: [['kc', 'CAM TİTREDİ GERÇEKTEN'], ['efe', 'Koni, nem yoğuşunca görünür.'], ['anne', 'Yüreğim ağzıma geldi']],
    c(g, W, H, t) {
      const z = 4.4,
        u = t - z;
      TCZ.gok(g, W, H, ['#2f74c0', '#8fc3ea', '#e8f3fa']);
      for (let i = 0; i < 5; i++) TCZ.bulut(g, ((i * 140 - t * 160 + 4000) % (W + 220)) - 110, H * (0.25 + i * 0.14), 34, 'rgba(255,255,255,.9)', i);
      if (u < 0) {
        const s = 14 + Math.pow(t / z, 3) * 150;
        TCZ.ucakYan(g, W * (0.94 - 0.44 * Math.pow(t / z, 2)), H * 0.44 + Math.sin(t * 9) * 3, s, 0);
        if (t > 3.2) TCZ.el(g, W * (0.94 - 0.44 * Math.pow(t / z, 2)), H * 0.44, s * 0.2, s * 0.42 * (t - 3.2), 'rgba(255,255,255,.5)');
      } else {
        const k = Math.sin(t * 80) * 13 * Math.max(0, 1 - u / 1.2);
        g.save();
        g.translate(k, k * 0.6);
        if (u < 0.35) {
          TCZ.ucakYan(g, W * 0.5 - u * 2200, H * 0.44, 300, 0);
        }
        for (let i = 0; i < 3; i++) {
          g.strokeStyle = 'rgba(255,255,255,' + Math.max(0, 0.8 - u * 0.7 - i * 0.12).toFixed(3) + ')';
          g.lineWidth = 9 - i * 2;
          g.beginPath();
          g.ellipse(W / 2, H * 0.44, u * 420 + i * 30, u * 420 + i * 30, 0, 0, TAU);
          g.stroke();
        }
        g.restore();
      }
      RLS.film(g, W, H, t);
      if (u < 0) TKC.y(g, t < 2 ? 'sessiz…' : 'bekle…', W / 2, H * 0.18, 34, { kutu: 'rgba(12,14,20,.7)' });
      else TKC.y(g, 'BUMMM', W / 2, H * 0.24, 82, { k: TKC.zip(u * 4), c: '#ffe08a', r: -0.08 });
    },
    s(q) {
      q.h('lowpass', 300, 0.5, 0.05, 4.2, 0, 900);
      q.n('sine', 90, 28, 0.7, 1.1, 4.4);
      q.h('lowpass', 900, 0.6, 0.6, 1.3, 4.4, 80);
      q.h('bandpass', 1500, 0.6, 0.2, 2.6, 4.6, 200);
    },
  },
];
const TREEL = Object.assign(Object.create(TTK), {
  liste() {
    const r = mulberry32(new Date().getDate() * 53 + 11),
      K = (L) =>
        L.map((k) => [r(), k])
          .sort((x, y) => x[0] - y[0])
          .map((x) => x[1]),
      A = K(RLS.L.slice(1)),
      B = K(TKL),
      S = [RLS.L[0]];
    // yeni videolar önde, öbür uygulamada tutanlar aralarda
    while (A.length || B.length) {
      if (A.length) S.push(A.shift());
      if (A.length) S.push(A.shift());
      if (B.length) S.push(B.shift());
    }
    return S;
  },
  kur() {
    TTK.kur.call(this);
    this.kok.querySelector('.tt-yeni').remove();
    this.kok.querySelector('.tt-us').prepend(el('b', 'rl-ad', 'Reels'));
    if (!RLS.ip) {
      const i = el('div', 'rl-ip');
      i.innerHTML = '<i></i><span>Yukarı kaydır</span>';
      this.kok.append(i);
      this.ak.addEventListener('scroll', () => ((RLS.ip = 1), i.remove()), { once: true });
    }
  },
});
Object.assign(TIG, {
  panBitti() {
    if (this.rl) this.rl.panBitti();
  },
  boy() {
    if (this.rl) this.rl.boy();
  },
  gorun(v) {
    if (this.rl) this.rl.gorun(v);
  },
  tus(c) {
    return this.rl ? this.rl.tus(c) : false;
  },
  rlKapa() {
    if (this.rl) this.rl.kapat();
    this.rl = null;
  },
});
