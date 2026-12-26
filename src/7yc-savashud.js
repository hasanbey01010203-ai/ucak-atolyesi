// =====================================================================
//  SAVAŞ GÖSTERGELERİ: hedef kutuları, nişan, radar, hasar resmi, skor, tuşlar. Hepsi tek ince tuvale çizilir.
// =====================================================================
const SVR = { d: '#ff5563', b: '#9fd0ff', s: '#ffb3d1', y: '#ffffff', k: 'rgba(14,42,84,.62)', o: '#ff9a3c', i: '#8dffb0' };
SV.km = (d) => (d > 950 ? (d / 1000).toFixed(1).replace('.', DIL.on ? '.' : ',') + ' km' : Math.round(d / 10) * 10 + ' m');
SV.hudKur = function () {
  const b = this.ben,
    G = b.G,
    H = $('#fhud');
  H.classList.add('svs');
  H.classList.toggle('jt', !!G.f);
  H.classList.toggle('isi', !!G.t);
  H.classList.toggle('dalga', this.cfg.m === 'dalga');
  document.body.classList.toggle('nisan', this.fareAcik());
  $('#sv-u0').textContent = this.ad(SULKE[b.u].kd);
  $('#sv-u1').textContent = this.ad(this.cfg.m === 'dalga' ? 'Dalga' : SULKE[this.cfg.u].kd);
  $('#sv-ak').innerHTML = '';
  $('#sv-uy').className = '';
  $('#sv-bl').className = 'sv';
  this.hs = '';
  // ateşin çevresindeki yapraklar uçağın silahına göre eşit aralıkla dizilir
  const tc = document.body.classList.contains('touch'),
    Y = [];
  if (G.f) Y.push('sv-fz');
  if (G.t) Y.push('sv-is');
  if (tc) Y.push('sv-hf', 'sv-zm', 'sv-hd');
  else Y.unshift('sv-kt'), Y.push('sv-hd');
  Y.forEach((id, i) => $('#' + id).style.setProperty('--a', (Y.length < 3 || !tc ? 45 + i * 90 : 90 + (i * 360) / Y.length) + 'deg'));
  // bilgisayarda tuşlar tek satırda yazar
  const T = $('#sv-tus');
  T.innerHTML = '';
  // ateş, kilit, füze, ısı tuzağı ve hedef zaten sağdaki düğmelerde yazar
  $('#sv-atk').textContent = this.ad(this.fareAcik() ? 'Sol tık' : 'Boşluk');
  for (const [k, t] of this.tuslar().filter(([k, t]) => t !== 'ateş' && !/^[GFEQ]$/.test(k))) {
    const s = el('span');
    s.append(el('kbd', '', k), document.createTextNode(' ' + t));
    T.append(s);
  }
  this.boy();
};
SV.tuslar = function () {
  const f = this.fareAcik(),
    G = this.ben.G;
  const L = f
    ? [['Fare', 'yön'], ['Sol tık', 'ateş'], ['Sağ tık', 'yakınlaş'], ['W S', 'gaz'], ['A D', 'yat']]
    : [['W A S D', 'yön'], ['Boşluk', 'ateş'], ['Shift', 'yakınlaş'], ['R T', 'gaz']];
  L.push(['G', 'kilitlen']);
  if (G.f) L.push(['F', 'füze']);
  if (G.t) L.push(['E', 'ısı tuzağı']);
  L.push(['Q', 'hedef değiştir'], ['X', 'hava freni'], ['C', 'kokpit'], ['M', f ? 'fareyi kapat' : 'fareyle uç']);
  return L;
};
SV.boy = function () {
  const c = $('#sv-c'),
    r = Math.min(GX.q === 'low' ? 1 : 1.5, devicePixelRatio || 1),
    w = innerWidth,
    h = innerHeight;
  if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) {
    c.width = Math.round(w * r);
    c.height = Math.round(h * r);
  }
  this.cx = c.getContext('2d');
  this.cr = r;
  this.cW = w;
  this.cH = h;
};
// dünya noktasını ekrana taşır; arkadaysa null
SV.ek = function (p, o) {
  const v = this.v4.copy(p).project(GX.cam);
  if (v.z > 1 || v.z < -1) return null;
  o.x = (v.x * 0.5 + 0.5) * this.cW;
  o.y = (0.5 - v.y * 0.5) * this.cH;
  return o;
};
SV.yazi = function (t, x, y, c, al) {
  const X = this.cx;
  X.textAlign = al || 'center';
  X.lineWidth = 3;
  X.strokeStyle = 'rgba(0,0,0,.55)';
  X.strokeText(t, x, y);
  X.fillStyle = c;
  X.fillText(t, x, y);
};
SV.ciz = function (dt) {
  if (!this.cx || this.cW !== innerWidth || this.cH !== innerHeight) this.boy();
  const X = this.cx,
    W = this.cW,
    H = this.cH,
    a = FM.a,
    b = this.ben,
    C = GX.cam,
    q = this.q1 || (this.q1 = {}),
    q2 = this.q2 || (this.q2 = {}),
    k = H < 500 ? 0.86 : 1,
    sade = GX.q === 'low';
  X.setTransform(this.cr, 0, 0, this.cr, 0, 0);
  X.clearRect(0, 0, W, H);
  if (UI.cur !== 'fhud' && UI.cur !== 's-fpause') return;
  C.updateMatrixWorld();
  X.lineJoin = 'round';
  X.textBaseline = 'middle';
  const f12 = `700 ${Math.round(12.5 * k)}px "Sofia Sans",Arial`,
    f14 = `800 ${Math.round(14 * k)}px "Sofia Sans",Arial`;
  X.font = f12;
  const pz = W / H,
    olc = H / (2 * Math.tan((C.fov * RAD) / 2));
  // uçak işaretleri
  for (const o of this.B) {
    if (o.olu) continue;
    const d = o.uzk || SN.dist(o.p),
      s = o === this.hdf;
    if (o.tm && s) continue;
    if (d > (o.tm ? 9000 : 5000)) continue;
    if (!this.ek(o.p, q) || q.x < -20 || q.x > W + 20 || q.y < -20 || q.y > H + 20) continue;
    const r = clamp((o.W * 0.55 * olc) / d, 7, 70);
    X.globalAlpha = o.tm ? 0.95 : 0.8;
    if (o.tm) {
      X.strokeStyle = SVR.d;
      X.lineWidth = 1.6;
      X.beginPath();
      for (const t of [0.5, 2.6, 4.7]) {
        X.moveTo(q.x + Math.cos(t) * r, q.y + Math.sin(t) * r);
        X.arc(q.x, q.y, r, t, t + 1.1);
      }
      X.stroke();
    } else {
      X.fillStyle = SVR.b;
      X.beginPath();
      X.moveTo(q.x, q.y - r - 4);
      X.lineTo(q.x - 5, q.y - r - 12);
      X.lineTo(q.x + 5, q.y - r - 12);
      X.fill();
      if (d < 1600 && !sade) this.yazi(o.ad, q.x, q.y - r - 20 * k, '#cdeeff');
    }
  }
  X.globalAlpha = 1;
  // seçili hedef: canı halka olarak döner, çevresinde altı küçük yaprak, altında adı ve uzaklığı
  const g = this.hdf;
  if (g && !g.olu && !this.ol) {
    const d = this.hd,
      on = this.ek(g.p, q);
    if (on && q.x > 6 && q.x < W - 6 && q.y > 6 && q.y < H - 6) {
      const r = clamp((g.W * 0.6 * olc) / d, 9, 90),
        t = g.ad + '  ' + this.km(d),
        kl = this.kil && this.kil.o === g;
      const kt = kl && this.kil.t > 0.9,
        cn = clamp(g.hp / g.H, 0, 1);
      X.lineWidth = 5;
      X.strokeStyle = 'rgba(8,24,54,.45)';
      X.beginPath();
      X.arc(q.x, q.y, r, 0, 6.284);
      X.stroke();
      X.lineWidth = 2.6;
      X.strokeStyle = cn > 0.5 ? '#fff' : cn > 0.28 ? SVR.o : SVR.d;
      X.beginPath();
      X.arc(q.x, q.y, r, -1.571, -1.571 + 6.283 * cn);
      X.stroke();
      // yapraklar füze kilitlenirken tek tek dolar
      const u = kl ? Math.min(1, this.kil.t / 0.9) : 0,
        e = r + 5;
      for (let i = 0; i < 6; i++) {
        const t = -1.571 + (i * 6.283) / 6;
        X.save();
        X.translate(q.x + Math.cos(t) * e, q.y + Math.sin(t) * e);
        X.rotate(t);
        X.beginPath();
        X.ellipse(4.5 * k, 0, 4.5 * k, 2.8 * k, 0, 0, 6.284);
        X.fillStyle = kt ? SVR.d : i < u * 6 ? '#fff' : SVR.s;
        X.globalAlpha = kt || i < u * 6 ? 1 : 0.75;
        X.fill();
        X.restore();
      }
      X.font = f14;
      const w = X.measureText(t).width / 2 + 8,
        yy = q.y + r + 24 * k;
      this.yazi(t, clamp(q.x, w, W - w), yy > H - 80 ? q.y - r - 24 * k : yy, '#fff');
      // uçak hedefe kilitli: yeşil köşeler
      if (this.klt) {
        const n = r + 15 * k,
          c = 11 * k;
        for (const [w, s] of [[5, 'rgba(8,24,54,.5)'], [2.8, SVR.i]]) {
          X.lineWidth = w;
          X.strokeStyle = s;
          X.beginPath();
          for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            X.moveTo(q.x + i * n, q.y + j * (n - c));
            X.lineTo(q.x + i * n, q.y + j * n);
            X.lineTo(q.x + i * (n - c), q.y + j * n);
          }
          X.stroke();
        }
      }
      // önleme noktası: buraya nişan al
      if (this.nk && this.ek(this.nY, q2)) {
        const iy = this.nk.an < 0.018;
        X.strokeStyle = 'rgba(255,179,209,.5)';
        X.lineWidth = 1;
        X.beginPath();
        X.moveTo(q.x, q.y);
        X.lineTo(q2.x, q2.y);
        X.stroke();
        X.strokeStyle = iy ? SVR.i : this.nk.ic ? '#fff' : 'rgba(255,255,255,.55)';
        X.lineWidth = iy ? 3 : 2;
        X.beginPath();
        X.arc(q2.x, q2.y, 10 * k, 0, 6.284);
        X.stroke();
        X.fillStyle = X.strokeStyle;
        X.beginPath();
        X.arc(q2.x, q2.y, 2, 0, 6.284);
        X.fill();
      }
    } else {
      // hedef ekran dışında: ortadan ona bakan ok
      const v = this.v1.copy(g.p).applyMatrix4(C.matrixWorldInverse),
        an = Math.atan2(-v.y, v.x),
        R = Math.min(W, H) * 0.3;
      this.ok(W / 2 + Math.cos(an) * R * Math.min(1.5, pz), H / 2 + Math.sin(an) * R, an, 13, SVR.s);
      this.yazi(this.km(d), W / 2 + Math.cos(an) * (R - 26) * Math.min(1.5, pz), H / 2 + Math.sin(an) * (R - 26), SVR.s);
    }
  }
  X.font = f12;
  if (!this.ol) {
    // namlunun baktığı yer
    const D = clamp(this.nk ? this.nk.d : b.G.r, 160, b.G.r),
      v = this.v3.copy(a.F).multiplyScalar(D).add(a.p);
    if (this.ek(v, q)) {
      const c = this.isb && this.t - this.isb < 0.16 ? SVR.d : '#fff';
      X.strokeStyle = 'rgba(0,0,0,.45)';
      for (let i = 0; i < 2; i++) {
        X.lineWidth = i ? 1.7 : 4;
        if (i) X.strokeStyle = c;
        X.beginPath();
        for (const [x, y] of [[1, 0], [-1, 0], [0, 1]]) {
          X.moveTo(q.x + x * 6, q.y + y * 6);
          X.lineTo(q.x + x * 15, q.y + y * 15);
        }
        X.stroke();
      }
      X.fillStyle = c;
      X.fillRect(q.x - 1.2, q.y - 1.2, 2.4, 2.4);
      if (this.isb && this.t - this.isb < 0.16) {
        X.strokeStyle = '#fff';
        X.lineWidth = 2.2;
        X.beginPath();
        for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          X.moveTo(q.x + x * 8, q.y + y * 8);
          X.lineTo(q.x + x * 15, q.y + y * 15);
        }
        X.stroke();
      }
      if (this.dol) {
        X.strokeStyle = SVR.s;
        X.lineWidth = 2.5;
        X.beginPath();
        X.arc(q.x, q.y, 22, -1.57, -1.57 + 6.283 * (1 - this.dol / ((this.jt ? 9 : 7) * (this.e.a > 1 ? 0.6 : 1))));
        X.stroke();
      }
    }
    // farenin gösterdiği yer
    if (this.fs && !this.klt && this.fareAcik() && FM.view < 2) {
      const x = (this.fs[0] * 0.5 + 0.5) * W,
        y = (0.5 - this.fs[1] * 0.5) * H;
      X.strokeStyle = 'rgba(0,0,0,.4)';
      X.lineWidth = 4.5;
      X.beginPath();
      X.arc(x, y, 14, 0, 6.284);
      X.stroke();
      X.strokeStyle = SVR.y;
      X.lineWidth = 2;
      X.stroke();
    }
    // vurulduğun yön
    for (let i = this.yon.length - 1; i >= 0; i--) {
      const y = this.yon[i];
      y.t += dt;
      if (y.t > 1.4) {
        this.yon.splice(i, 1);
        continue;
      }
      const v = this.v1.copy(y.p).applyMatrix4(C.matrixWorldInverse),
        an = Math.atan2(-v.y + v.z * 0.0, v.x) || 0,
        w = Math.hypot(v.x, v.y) < Math.abs(v.z) * 0.2 ? (v.z > 0 ? 1.571 : -1.571) : an;
      X.strokeStyle = `rgba(255,70,56,${(0.9 * (1 - y.t / 1.4)).toFixed(2)})`;
      X.lineWidth = 6;
      X.beginPath();
      X.arc(W / 2, H / 2, Math.min(W, H) * 0.25, w - 0.32, w + 0.32);
      X.stroke();
    }
    // gelen füzeler
    for (const m of this.F) {
      if (m.tg !== b) continue;
      const v = this.v1.copy(m.p).applyMatrix4(C.matrixWorldInverse),
        an = Math.atan2(-v.y, v.x),
        R = Math.min(W, H) * 0.36;
      if ((this.t * 5) % 1 < 0.7) this.ok(W / 2 + Math.cos(an) * R, H / 2 + Math.sin(an) * R, an, 16, SVR.d);
      this.yazi(this.km(m.p.distanceTo(a.p)), W / 2 + Math.cos(an) * (R - 26), H / 2 + Math.sin(an) * (R - 26), '#ffb3ad');
    }
  }
  this.radar(X, k);
  this.dom(dt);
};
SV.ok = function (x, y, an, s, c) {
  const X = this.cx;
  X.save();
  X.translate(x, y);
  X.rotate(an);
  X.beginPath();
  X.moveTo(s, 0);
  X.lineTo(-s * 0.7, s * 0.75);
  X.lineTo(-s * 0.3, 0);
  X.lineTo(-s * 0.7, -s * 0.75);
  X.closePath();
  X.lineWidth = 3;
  X.strokeStyle = 'rgba(0,0,0,.5)';
  X.stroke();
  X.fillStyle = c;
  X.fill();
  X.restore();
};
// radar ve uçağın hasar resmi: sol üstte yan yana
SV.radar = function (X, k) {
  const a = FM.a,
    b = this.ben,
    R = 40 * k,
    m = document.body.classList.contains('touch') || this.cH < 560 ? 12 : 20,
    x = m + R,
    y = (this.cH < 500 ? 10 : 20) + R,
    M = this.jt ? 5200 : 3000,
    c = Math.cos(-a.hdg - 1.5708),
    s = Math.sin(-a.hdg - 1.5708);
  X.fillStyle = SVR.k;
  X.strokeStyle = 'rgba(255,255,255,.3)';
  X.lineWidth = 1;
  X.beginPath();
  X.arc(x, y, R, 0, 6.284);
  X.fill();
  X.stroke();
  X.beginPath();
  X.arc(x, y, R / 2, 0, 6.284);
  X.moveTo(x, y);
  X.lineTo(x - R * 0.5, y - R * 0.866);
  X.moveTo(x, y);
  X.lineTo(x + R * 0.5, y - R * 0.866);
  X.strokeStyle = 'rgba(255,255,255,.14)';
  X.stroke();
  for (const o of this.B) {
    if (o.olu) continue;
    const dx = (o.p.x - a.p.x) / M,
      dz = (o.p.z - a.p.z) / M;
    let u = dx * c - dz * s,
      v = dx * s + dz * c;
    const l = Math.hypot(u, v);
    if (l > 1) {
      if (!o.tm) continue;
      u /= l;
      v /= l;
    }
    X.fillStyle = o === this.hdf ? SVR.s : o.tm ? SVR.d : SVR.b;
    X.beginPath();
    X.arc(x + u * (R - 4), y + v * (R - 4), 2.6, 0, 6.284);
    X.fill();
  }
  X.fillStyle = '#fff';
  X.beginPath();
  X.moveTo(x, y - 5);
  X.lineTo(x + 4, y + 4);
  X.lineTo(x - 4, y + 4);
  X.fill();
  // hasar resmi
  const px = x + R * 2 + 8 * k,
    p = this.par,
    renk = (n) => (n > 75 ? '#e9eef0' : n > 45 ? '#ffd0a0' : n > 15 ? SVR.o : SVR.d),
    S = 25 * k,
    q = (n, P) => {
      X.fillStyle = renk(n);
      X.beginPath();
      P.forEach(([u, v], i) => X[i ? 'lineTo' : 'moveTo'](px + u * S, y + v * S));
      X.fill();
    };
  X.fillStyle = SVR.k;
  X.strokeStyle = 'rgba(255,255,255,.3)';
  X.lineWidth = 1;
  X.beginPath();
  X.arc(px, y, R, 0, 6.284);
  X.fill();
  X.stroke();
  q(p.mo, [[0, -1.05], [0.13, -0.75], [0.13, -0.42], [-0.13, -0.42], [-0.13, -0.75]]);
  q((b.hp / b.H) * 100, [[-0.13, -0.38], [0.13, -0.38], [0.11, 0.42], [-0.11, 0.42]]);
  q(p.kl, [[-0.18, -0.3], [-0.98, this.jt ? 0.2 : -0.14], [-0.98, this.jt ? 0.34 : 0.08], [-0.18, 0.18]]);
  q(p.kr, [[0.18, -0.3], [0.98, this.jt ? 0.2 : -0.14], [0.98, this.jt ? 0.34 : 0.08], [0.18, 0.18]]);
  q(p.ku, [[-0.1, 0.46], [0.1, 0.46], [0.44, 0.74], [0.44, 0.88], [-0.44, 0.88], [-0.44, 0.74]]);
  const h = clamp(b.hp / b.H, 0, 1);
  X.lineWidth = 4;
  X.strokeStyle = h > 0.5 ? '#fff' : h > 0.25 ? SVR.o : SVR.d;
  X.beginPath();
  X.arc(px, y, R - 2, -1.571, -1.571 + 6.283 * h);
  X.stroke();
};
// yazılar: değişmedikçe sayfaya dokunulmaz
SV.dom = function (dt) {
  const b = this.ben,
    c = this.cfg,
    T = (id, v) => FHUD.set(id, v);
  T('sv-s0', c.m === 'dalga' ? String(this.sk[0]) : this.sk[0]);
  T('sv-s1', c.m === 'dalga' ? String(this.dg) : this.sk[1]);
  T('sv-su', c.m === 'dalga' ? this.can + ' ' + this.ad('uçak kaldı') : mmss(Math.max(0, this.sr)));
  T('sv-cn', c.m === 'dalga' ? '' : c.m === 'duello' ? 'ilk 3' : this.ad('Uçak') + ' ' + '●'.repeat(Math.max(0, this.can)));
  T('sv-atn', this.dol ? this.ad('doluyor') : Math.round(this.cep));
  FHUD.cls('sv-at', 'bos', !!this.dol);
  FHUD.cls('sv-kt', 'acik', !!this.klt);
  T('sv-ktn', this.ad(this.klt ? 'Bırak' : 'Kilitlen'));
  if (b.G.f) {
    T('sv-fzn', b.fz > 0 ? '×' + b.fz : this.ad('doluyor'));
    FHUD.cls('sv-fz', 'hz', !!(this.kil && this.kil.t > 0.9));
    FHUD.cls('sv-fz', 'bos', b.fz <= 0);
  }
  if (b.G.t) {
    T('sv-isn', b.ft > 0 ? '×' + b.ft : this.ad('doluyor'));
    FHUD.cls('sv-is', 'bos', b.ft <= 0);
    FHUD.cls('sv-is', 'hz', this.F.some((m) => m.tg === b));
  }
  // düşürme listesi
  let s = '';
  for (let i = this.akis.length - 1; i >= 0; i--) {
    const o = this.akis[i];
    o.t += dt;
    if (o.t > 7) this.akis.splice(i, 1);
  }
  for (const o of this.akis) s += o.a + o.b + o.ben;
  if (s !== this.hs) {
    this.hs = s;
    const A = $('#sv-ak');
    A.innerHTML = '';
    for (const o of this.akis) {
      const e = el('div', (o.s ? 'biz' : 'on') + (o.ben ? ' ben' : ''));
      if (o.a) e.append(el('b', '', o.a), el('i', '', o.f ? '➤' : '✕'));
      e.append(el('span', '', o.b));
      A.append(e);
    }
  }
  const B = this.bilgi;
  if (B) {
    if (!B.t) {
      const e = $('#sv-bl');
      e.innerHTML = '';
      e.append(el('b', '', B.a), el('span', '', B.b));
      if (B.n) e.append(el('em', '', B.n));
      e.className = 'sv';
      void e.offsetWidth;
      e.className = 'sv on';
    }
    B.t += dt;
    if (B.t > 2.4) {
      $('#sv-bl').className = 'sv';
      this.bilgi = null;
    }
  }
  if (this.uyT > 0) {
    this.uyT -= dt;
    if (this.uyT <= 0) $('#sv-uy').className = '';
  }
};
// ---------- fare ve tuşlar
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  SV.fx = (e.clientX / innerWidth) * 2 - 1;
  SV.fy = 1 - (e.clientY / innerHeight) * 2;
});
// tuvale basış: savaşta sol tık ateş, sağ tık yakınlaşma. true dönerse kamera hareketi başlamaz
SV.bas = function (e, on) {
  if (!this.on || e.pointerType !== 'mouse') return false;
  if (!on) {
    if (e.button === 0) this.ats = 0;
    if (e.button === 2) this.zmB = 0;
    return false;
  }
  if (e.target.id !== 'gl' && e.target.id !== 'sv-c') return false;
  if (e.button === 2) this.zmB = 1;
  else if (e.button === 0 && this.fareAcik()) this.ats = 1;
  else return false;
  return true;
};
SV.tus = function (c) {
  if (!this.on) return false;
  if (c === 'KeyF') this.fuzem();
  else if (c === 'KeyE') this.isim();
  else if (c === 'KeyQ') this.sonraki();
  else if (c === 'KeyG') this.kilitle();
  return /^(Key[FEQGXRTWASD]|Space|Enter|Arrow\w+|Shift\w+)$/.test(c);
};
SV.baglaHud = function () {
  const h = (id, f, b) => {
    const e = $(id);
    e.onpointerdown = (x) => {
      x.preventDefault();
      e.classList.add('dn');
      f(1);
    };
    e.onpointerup =
      e.onpointercancel =
      e.onpointerleave =
        () => {
          e.classList.remove('dn');
          if (b) f(0);
        };
  };
  h('#sv-at', (v) => (this.ats = v), 1);
  h('#sv-fz', (v) => v && this.fuzem());
  h('#sv-is', (v) => v && this.isim());
  h('#sv-kt', (v) => v && this.kilitle());
  h('#sv-hd', (v) => v && this.sonraki());
  h('#sv-zm', () => {
    this.zmB = this.zmB ? 0 : 1;
    $('#sv-zm').setAttribute('aria-pressed', !!this.zmB);
  });
  h('#sv-hf', (v) => (FM.tb = v), 1);
};
