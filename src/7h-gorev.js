// =====================================================================
//  GÖREVLER: Hasan'ın öğrencilikten solo gösteri pilotluğuna yolculuğu
//  GV: ekran + kayıt + akış, GK: görev kurma takımı, GRV: görev listesi
// =====================================================================
const GV = { cur: null, M: null, sec: null, busy: 0, oto: null, tab: 0, sel: null, pk: {} };
const gT = (x) => (typeof x === 'function' ? x() : x);

// ---------- görev kurma takımı: güvenli yükseklik, halka, balon, tekne, yangın, eşlik uçağı, yük atma
const GK = {
  // çevredeki en yüksek yer (balon, türbin gibi engeller dahil)
  top(x, z, r) {
    r = r || 260;
    let y = FW.ground(x, z);
    for (let k = 0; k < 8; k++) y = Math.max(y, FW.ground(x + Math.cos((k * TAU) / 8) * r, z + Math.sin((k * TAU) / 8) * r));
    for (const q of FW.ob || []) if (Math.abs(x - q[0]) < q[2] && Math.abs(z - q[1]) < q[2]) y = Math.max(y, q[3]);
    return y;
  },
  // meydanın hangi yanı daha alçak: +1 güney, -1 kuzey
  side(A) {
    const s = [0, 0];
    for (const [i, k] of [1, -1].entries())
      for (let u = -3500; u <= 6000; u += 1900) for (const w of [900, 1700, 2600]) s[i] += Math.max(0, this.top(A.x + u, A.z + k * w, 200) - A.y);
    return s[0] <= s[1] ? 1 : -1;
  },
  pt(M, u, w, h) {
    const x = M.A.x + u,
      z = M.A.z + M.s * w;
    return new GX.T.Vector3(x, Math.max(M.A.y + h, this.top(x, z) + Math.min(h, 80)), z);
  },
  // rota: noktaların arası da araziden yüksek kalır, tırmanış uçağın gücünü aşmaz
  path(M, L, c, sl) {
    const P = L.map(([u, w, h]) => this.pt(M, u, w, h));
    c = c || 70;
    sl = sl || 0.06;
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < P.length - 1; i++) {
        let up = 0;
        for (let q = 1; q < 6; q++) {
          const t = q / 6;
          up = Math.max(up, this.top(lerp(P[i].x, P[i + 1].x, t), lerp(P[i].z, P[i + 1].z, t), 150) + c - lerp(P[i].y, P[i + 1].y, t));
        }
        if (up > 0) {
          P[i].y += up;
          P[i + 1].y += up;
        }
      }
      for (let i = P.length - 1; i > 0; i--) P[i - 1].y = Math.max(P[i - 1].y, P[i].y - Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) * sl);
    }
    return P;
  },
  // meydana en yakın açık deniz noktası (yoksa null)
  sea(A, d0) {
    for (let r = d0 || 3200; r < 9500; r += 500)
      for (let k = 0; k < 24; k++) {
        const t = (k * TAU) / 24,
          x = A.x + 1300 + Math.cos(t) * r,
          z = A.z + Math.sin(t) * r;
        let ok = FW.h(x, z) < -4;
        for (let q = 0; ok && q < 8; q++) ok = FW.h(x + Math.cos((q * TAU) / 8) * 900, z + Math.sin((q * TAU) / 8) * 900) < -4;
        if (ok) return new GX.T.Vector3(x, 0, z);
      }
    return null;
  },
  // düzgün bir kara noktası: u boyunca, uzaklık listesinden ilk uygun olan
  land(M, u, W) {
    for (const w of W || [700, 500, 900, 1200, -900, -1300, -1700, -2200, 350, -500]) {
      const x = M.A.x + u,
        z = M.A.z + M.s * w,
        y = FW.h(x, z);
      if (y > 3 && this.top(x, z, 220) - y < 45) return new GX.T.Vector3(x, y, z);
    }
    const x = M.A.x + u;
    return new GX.T.Vector3(x, FW.ground(x, M.A.z + M.s * 420), M.A.z + M.s * 420);
  },
  hill(M) {
    // yangın yeri: meydandan 3,5–6 km uzakta, çok sarp olmayan yamaç
    let b = null;
    for (let r = 3600; r < 6400; r += 550)
      for (let k = 0; k < 20; k++) {
        const t = (k * TAU) / 20,
          x = M.A.x + 1300 + Math.cos(t) * r,
          z = M.A.z + Math.sin(t) * r,
          y = FW.h(x, z);
        if (y < 6 || Math.abs(z - M.A.z) < 900) continue;
        const e = this.top(x, z, 420) - y,
          s = e + Math.max(0, y - 260) * 0.4 + Math.abs(y - 60) * 0.1;
        if (!b || s < b.s) b = { s, x, y, z };
      }
    return b ? new GX.T.Vector3(b.x, b.y, b.z) : this.land(M, 4600);
  },
  // noktaya en alçak araziden yaklaşan başlangıç: {x, z, hd, y}
  from(p, d, h) {
    let b = null;
    for (let k = 0; k < 16; k++) {
      const t = (k * TAU) / 16;
      let m = 0;
      for (let r = 0; r <= d + 600; r += 300) m = Math.max(m, this.top(p.x + Math.cos(t) * r, p.z + Math.sin(t) * r, 180) - (r > d ? 60 : 0));
      for (let r = 300; r <= 1500; r += 400) m = Math.max(m, this.top(p.x - Math.cos(t) * r, p.z - Math.sin(t) * r, 180) - 30);
      if (!b || m < b.m - 4) b = { m, t };
    }
    return { x: p.x + Math.cos(b.t) * d, z: p.z + Math.sin(b.t) * d, hd: wrap(b.t + Math.PI), y: Math.max(b.m + 90, p.y + h) };
  },
  // ---- başlangıçlar
  air(M, x, z, hd, y, v) {
    const a = FM.a;
    a.on = true;
    a.eng = 0.65;
    a.thr = 0.6;
    FM.pw = 3;
    FP.place(a, x, z, hd, y, v || clamp(a.P.vmax * 0.6, a.P.vs * 1.5, 150));
    a.flap = a.flapT = 0;
    a.gear = a.gearT = a.P.fix ? 1 : 0;
    a.air = 5;
    FM.fly();
    SY.airborne();
  },
  fin(M, d, dz, up) {
    const a = FM.a,
      A = M.A;
    this.air(M, A.x + 380 - d, A.z + (dz || 0), 0, A.y + d * Math.tan(3 * RAD) + a.S.gh + (up || 0), a.P.vs0 * 1.45);
    a.eng = 0.5;
    a.thr = 0.45;
    a.flap = a.flapT = 0.5;
    a.gear = a.gearT = 1;
  },
  rwy() {
    const r = FM.radio;
    FM.radio = () => {}; // kulenin genel izni yerine görevin kendi konuşması duyulsun
    try {
      FM.lineup();
    } finally {
      FM.radio = r;
    }
    FM.a.park = false;
  },
  // ---- cisimler
  add(M, o) {
    M.g.add(o);
    return o;
  },
  glow(M, col, s, p) {
    const T = GX.T,
      q = new T.Sprite(new T.SpriteMaterial({ map: FM.glow, color: col, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    q.scale.setScalar(s);
    if (p) q.position.copy(p);
    return this.add(M, q);
  },
  // uzaktan görünen duman sütunu
  smoke(M, p, col, h, w) {
    const T = GX.T,
      n = GX.q === 'low' ? 9 : 16,
      L = [],
      tx = GX.tex(64, 64, (x) => {
        const r = mulberry32(3);
        for (let i = 0; i < 26; i++) {
          const a = r() * TAU,
            d = Math.sqrt(r()) * 15,
            R = 7 + r() * 9,
            X = 32 + Math.cos(a) * d,
            Y = 32 + Math.sin(a) * d,
            q = x.createRadialGradient(X, Y, 0, X, Y, R);
          q.addColorStop(0, 'rgba(255,255,255,.2)');
          q.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = q;
          x.fillRect(0, 0, 64, 64);
        }
      });
    const o = { p: p.clone(), k: 1, L };
    for (let i = 0; i < n; i++) {
      const s = new T.Sprite(new T.SpriteMaterial({ map: tx, color: col, transparent: true, depthWrite: false, fog: true, rotation: i * 2.4 }));
      s.userData.t = i / n;
      s.userData.a = i * 1.7;
      this.add(M, s);
      L.push(s);
    }
    M.fr.push(() => tx.dispose());
    M.W.push((dt) => {
      const wx = FM.wind.x,
        wz = FM.wind.z;
      for (const s of L) {
        const u = s.userData;
        u.t = (u.t + dt * 0.07) % 1;
        const y = u.t * h * (0.4 + 0.6 * o.k);
        s.position.set(
          o.p.x + wx * u.t * 14 + Math.sin(u.a + u.t * 3) * w * 0.3 * u.t,
          o.p.y + 2 + y,
          o.p.z + wz * u.t * 14 + Math.cos(u.a) * w * 0.3 * u.t,
        );
        s.scale.setScalar(w * (0.35 + u.t * 1.5));
        s.material.opacity = Math.min(1, u.t * 8) * Math.pow(1 - u.t, 0.8) * 0.9 * o.k;
        s.visible = s.material.opacity > 0.01;
      }
    });
    return o;
  },
  fire(M, p) {
    const o = this.smoke(M, p, '#3a322c', 420, 60),
      L = [];
    for (let i = 0; i < 9; i++) {
      const x = p.x + Math.cos(i * 2.4) * (8 + i * 5),
        z = p.z + Math.sin(i * 2.4) * (8 + i * 5);
      L.push(this.glow(M, i % 3 ? '#ff7a1e' : '#ffd060', 20, { x, y: FW.ground(x, z) + 5, z }));
    }
    M.W.push(() => {
      for (let i = 0; i < L.length; i++) {
        const f = o.k * (0.75 + 0.25 * Math.sin(GX.time * (7 + i) + i * 2));
        L[i].visible = f > 0.02;
        L[i].scale.set(16 * f + 6 * o.k, 26 * f + 8 * o.k, 1);
      }
    });
    return o;
  },
  boat(M, p) {
    const T = GX.T,
      b = (x, y, z, X, Y, Z) => new T.BoxGeometry(x, y, z).translate(X, Y, Z),
      g = TR.merge([
        [b(11, 1.7, 3.6, 0, 0.6, 0), '#f4f4ef'],
        [b(11.2, 0.5, 3.8, 0, 1.2, 0), '#1f4f8a'],
        [b(3.4, 2, 2.6, -1.6, 2.3, 0), '#e8e4d8'],
        [b(3.5, 0.7, 2.7, -1.6, 2.6, 0), '#20303c'],
        [new T.CylinderGeometry(0.08, 0.08, 4, 5).translate(-1, 5, 0), '#777777'],
        [b(1.4, 0.9, 0.05, -0.3, 6.4, 0), '#ff6a1a'],
      ]),
      m = this.add(M, new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })));
    m.scale.setScalar(1.7);
    const o = { p: p.clone(), m };
    M.W.push((dt) => {
      o.p.x += FM.wind.x * 0.12 * dt;
      o.p.z += FM.wind.z * 0.12 * dt;
      m.position.set(o.p.x, 0.2 + Math.sin(GX.time * 1.1) * 0.5, o.p.z);
      m.rotation.set(Math.sin(GX.time * 0.9) * 0.12, 0.7, Math.sin(GX.time * 0.7) * 0.06);
    });
    return o;
  },
  ballon(M, p, c1, c2, k) {
    const T = GX.T;
    if (!M.bG) {
      const mk = (e) => {
        const L = new T.LatheGeometry(
            [
              [0.4, -9.4],
              [2.6, -7.4],
              [5.6, -3.2],
              [7.3, 0.6],
              [7.6, 3],
              [6.8, 6],
              [4.6, 8.4],
              [2, 9.6],
              [0, 9.9],
            ].map(([a, b]) => new T.Vector2(a, b)),
            16,
          ),
          I = L.index.array,
          J = [];
        for (let i = 0; i < I.length; i += 6) if (Math.floor(i / 48) % 2 === e) for (let q = 0; q < 6; q++) J.push(I[i + q]);
        L.setIndex(J);
        return L;
      };
      M.bG = [
        mk(0),
        mk(1),
        TR.merge([
          [new T.BoxGeometry(1.7, 1.2, 1.7).translate(0, -13, 0), '#6a4424'],
          ...[-1, 1].flatMap((x) => [-1, 1].map((z) => [new T.CylinderGeometry(0.05, 0.05, 4, 3).translate(x * 0.7, -10.8, z * 0.7), '#d8d0c0'])),
        ]),
      ];
      M.bM = {};
      M.bB = new T.MeshStandardMaterial({ vertexColors: true });
    }
    const mt = (c) => M.bM[c] || (M.bM[c] = new T.MeshStandardMaterial({ color: c, roughness: 0.6, side: T.DoubleSide })),
      g = new T.Group();
    g.add(new T.Mesh(M.bG[0], mt(c1)), new T.Mesh(M.bG[1], mt(c2)), new T.Mesh(M.bG[2], M.bB));
    g.scale.setScalar(k);
    this.add(M, g);
    const o = { p: p.clone(), y0: p.y, g, a: rnd(0, 9) };
    M.W.push(() => {
      o.p.y = o.y0 + Math.sin(GX.time * 0.2 + o.a) * 5;
      g.position.copy(o.p);
      g.rotation.y = GX.time * 0.05 + o.a;
    });
    g.position.copy(p);
    return o;
  },
  // yerdeki hedef: beyaz kırmızı halkalar, araziye oturur
  target(M, p, R) {
    const T = GX.T,
      hy = (x, z) => (FW.h(x, z) < 0 ? 0.4 : (FW.mesh ? Math.max(FW.mesh(x, z), FW.ground(x, z)) : FW.ground(x, z)) + 0.8);
    for (const [a, b, c] of [
      [R, R * 0.78, '#f4f1e8'],
      [R * 0.62, R * 0.4, '#c8202f'],
      [R * 0.2, 0.01, '#f4f1e8'],
    ]) {
      const G = new T.RingGeometry(b, a, 40, 3).rotateX(-Math.PI / 2),
        q = G.attributes.position;
      for (let i = 0; i < q.count; i++) q.setY(i, hy(p.x + q.getX(i), p.z + q.getZ(i)) - p.y);
      const m = new T.Mesh(
        G,
        new T.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.85,
          side: T.DoubleSide,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -4,
          polygonOffsetUnits: -40,
        }),
      );
      m.position.copy(p);
      m.renderOrder = 4;
      this.add(M, m);
    }
  },
  // pist üstünde ışıklı bölge
  zone(M, u0, u1, col) {
    const T = GX.T,
      m = new T.Mesh(
        new T.PlaneGeometry(u1 - u0, 40).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -12,
          polygonOffsetUnits: -400,
        }),
      );
    m.position.set(M.A.x + (u0 + u1) / 2, M.A.y + 0.25, M.A.z);
    m.renderOrder = 7;
    this.add(M, m);
    for (const u of [u0, u1])
      for (const s of [-1, 1]) this.glow(M, col, 7, { x: M.A.x + u, y: M.A.y + 2, z: M.A.z + s * 26 }).material.fog = true;
    return m;
  },
  // başka bir uçak: gövdesi birleştirilmiş, takımı kapalı
  plane(M, id) {
    const O = FM.build(id, true, factory(id)),
      T = GX.T,
      g = new T.Group();
    if (!O.P.fix) for (const q of O.gr) q.m.visible = false;
    const m = FM.merge(O.g);
    m.traverse((k) => (k.userData.km = 1)); // malzemesi ortak, temizlikte dokunulmaz
    g.add(m);
    M.fr.push(() => {
      for (const k in O.tint) O.tint[k].dispose();
      for (const k of O.dec || []) {
        if (k.map) k.map.dispose();
        k.dispose();
      }
    });
    this.add(M, g);
    const o = {
      id,
      g,
      S: O.S,
      p: new T.Vector3(),
      v: new T.Vector3(),
      h: 0,
      b: 0,
      li: [],
      y: new T.Vector3(0, 1, 0),
      x: new T.Vector3(1, 0, 0),
      q: new T.Quaternion(),
    };
    for (const [k, x, y, z] of O.S.lights) {
      if (!'rgs'.includes(k)) continue;
      const s = new T.Sprite(
        new T.SpriteMaterial({
          map: FM.glow,
          color: { r: '#ff2a1a', g: '#2aff6a', s: '#ffffff' }[k],
          blending: T.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
      );
      s.position.copy(BV([x, y, z]));
      s.scale.setScalar(k === 's' ? 3 : 1.4);
      s.userData.k = k;
      g.add(s);
      o.li.push(s);
    }
    o.put = () => {
      g.position.copy(o.p);
      g.quaternion.setFromAxisAngle(o.y, -o.h).multiply(o.q.setFromAxisAngle(o.x, o.b));
      const n = GX.time % 1.2 < 0.08;
      for (const s of o.li) if (s.userData.k === 's') s.visible = n;
    };
    return o;
  },
  // çember çizen uçak: merkez, yarıçap, hız
  orbit(M, o, cx, cz, R, y, v, t0, dir) {
    o.t = t0;
    dir = dir || 1;
    const set = (dt) => {
      o.t += ((v * dt) / R) * dir;
      o.p.set(cx + Math.cos(o.t) * R, y, cz + Math.sin(o.t) * R);
      o.h = o.t + (dir * Math.PI) / 2;
      o.b = dir * Math.atan((v * v) / (9.81 * R));
      o.v.set(Math.cos(o.h) * v, 0, Math.sin(o.h) * v);
      o.put();
    };
    set(0);
    M.W.push(set);
    return o;
  },
  // ---- yük atma: düşeceği yer yerde altın halka olarak görünür
  drop(M, o) {
    const T = GX.T,
      Y = (M.yk = Object.assign({ L: [] }, o)),
      r = new T.Mesh(
        new T.RingGeometry(0.72, 1, 36).rotateX(-Math.PI / 2),
        new T.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, fog: false }),
      ),
      tp = new T.Vector3(),
      tv = new T.Vector3();
    r.renderOrder = 20;
    Y.r = this.add(M, r);
    Y.ip = new T.Vector3();
    // atılan yük: hafif sürtünmeli serbest düşüş; tahmin aynı denklemi kullanır
    Y.sim = (p, v, dt) => {
      const k = Math.exp(-0.02 * dt);
      v.x *= k;
      v.z *= k;
      v.y -= 9.81 * dt;
      p.addScaledVector(v, dt);
    };
    const yer = (g) => M.G[M.i] && M.G[M.i].yk && g;
    M.W.push((dt) => {
      const a = FM.a;
      Y.cd = Math.max(0, (Y.cd || 0) - dt);
      r.visible = !!yer(!M.bit && Y.n > 0 && !a.gnd && a.agl < 900);
      if (r.visible) {
        tp.copy(a.p);
        tv.copy(a.v);
        for (let i = 0; i < 160 && tp.y > FW.ground(tp.x, tp.z); i++) Y.sim(tp, tv, 0.1);
        Y.ip.copy(tp).setY(FW.ground(tp.x, tp.z));
        const h = Y.h();
        r.position.copy(Y.ip).setY(Y.ip.y + 1.5);
        r.scale.setScalar(Math.max(Y.R * 0.42, GX.cam.position.distanceTo(Y.ip) * 0.02));
        const ok = !!h && Math.hypot(tp.x - h.x, tp.z - h.z) < Y.R * 0.8;
        if (Y.ok !== ok) {
          Y.ok = ok;
          r.material.color.set(ok ? '#4dff9a' : '#ffd76a');
        }
      }
      for (const b of Y.L) {
        if (b.end) continue;
        b.t += dt;
        Y.sim(b.p, b.v, dt);
        if (b.m) {
          b.m.position.copy(b.p);
          b.m.rotation.y += dt;
          b.m.children[1].visible = b.t > 0.9; // paraşüt uçaktan ayrılınca açılır
        } else
          for (let k = 0; k < 3; k++)
            GX.puff(b.p.x + rnd(-6, 6), b.p.y + rnd(-4, 8), b.p.z + rnd(-6, 6), b.v.x * 0.4, b.v.z * 0.4, 5, 0.5, 1.4, [0.72, 0.86, 1]);
        const gy = FW.ground(b.p.x, b.p.z) + 0.5;
        if (b.p.y <= gy) {
          b.end = 1;
          b.p.y = gy;
          if (b.m) {
            b.m.position.copy(b.p);
            b.m.children[1].visible = false;
          }
          for (let k = 0; k < 14; k++)
            GX.puff(
              b.p.x + rnd(-9, 9),
              gy + 1,
              b.p.z + rnd(-9, 9),
              rnd(-5, 5),
              rnd(-5, 5),
              4,
              0.6,
              2.2,
              Y.tip === 'su' ? [0.9, 0.95, 1] : [0.8, 0.75, 0.65],
            );
          const h = Y.h();
          Y.cb(h ? Math.hypot(b.p.x - h.x, b.p.z - h.z) : 1e9, b);
          if (yer(!Y.n && !M.bit && !Y.L.some((x) => !x.end)) && !M.G[M.i].f(M, a, 0)) GV.lose(Y.bos);
        }
      }
    });
  },
  // görev düğmesi: yükü bırak
  at() {
    const M = GV.M,
      a = FM.a,
      T = GX.T;
    if (!M || M.bit || !M.yk || !M.G[M.i].yk) return false;
    const Y = M.yk;
    if (Y.n < 1 || Y.cd > 0 || a.gnd) {
      AU.deny();
      return true;
    }
    Y.n--;
    Y.cd = Y.ara || 2;
    const b = { p: a.p.clone(), v: a.v.clone(), t: 0 };
    if (Y.tip !== 'su') {
      const g = new T.Group();
      if (!Y.mt)
        Y.mt = [
          new T.MeshStandardMaterial({ color: Y.tip === 'sal' ? '#ff7a1a' : '#b8482a', roughness: 0.7 }),
          new T.MeshStandardMaterial({ color: '#f3efe4', roughness: 0.8, side: T.DoubleSide }),
        ];
      g.add(
        new T.Mesh(Y.tip === 'sal' ? new T.TorusGeometry(1.7, 0.55, 8, 18).rotateX(Math.PI / 2) : new T.BoxGeometry(1.6, 1.1, 1.2), Y.mt[0]),
        new T.Mesh(new T.SphereGeometry(2.6, 12, 6, 0, TAU, 0, Math.PI / 2).translate(0, 4, 0), Y.mt[1]),
      );
      g.scale.setScalar(1.6);
      g.position.copy(b.p);
      g.children[1].visible = false;
      b.m = this.add(M, g);
    }
    Y.L.push(b);
    FS.clunk();
    AU.noiseHit('bandpass', 700, 1, 0.2, 0.5, 300);
    return true;
  },
};

// ---------- hedef türleri. t yazı, f bitti mi, p işaret noktası, s anlık bilgi, k ilerleme 0–1, h ipucu, r [kim, telsiz], nb adet göster
const GH = {
  is: (t, f, o) => Object.assign({ t, f }, o),
  takeoff: (o) =>
    GH.is(
      'Gazı sonuna kadar aç, havalan',
      (M, a) => !a.gnd && a.agl > 8,
      Object.assign({ h: () => 'Hız ' + UN.S(FM.a.P.vs * 1.15) + ' olunca kolu kendine çek' }, o),
    ),
  climb: (h, o) =>
    GH.is(
      () => UN.H(h) + ' yüksekliğe tırman',
      (M, a) => a.p.y - M.A.y > h,
      Object.assign({ s: (M, a) => UN.H(Math.max(0, a.p.y - M.A.y)) + ' / ' + UN.H(h), k: (M, a) => (a.p.y - M.A.y) / h }, o),
    ),
  // koşulu sn boyunca tut; yum: bozulunca sıfırlanmaz, yavaşça geriler
  hold: (t, f, sn, o) => {
    const g = Object.assign({ t, sn, u: 0 }, o),
      s0 = g.s;
    g.f = (M, a, dt) => {
      g.ok = f(M, a, dt);
      g.u = g.ok ? g.u + dt : g.yum ? Math.max(0, g.u - dt * 0.4) : 0;
      return g.u >= sn;
    };
    g.k = () => g.u / sn;
    g.s = (M, a) => (g.ok ? 'Böyle tut: ' + Math.ceil(Math.max(0, sn - g.u)) + ' sn' : s0 ? s0(M, a) : sn + ' saniye tut');
    return g;
  },
  to: (t, p, R, o) =>
    Object.assign({ t, p, f: (M, a) => Math.hypot(a.p.x - p.x, a.p.z - p.z) < R && (!o || !o.dy || Math.abs(a.p.y - p.y) < o.dy) }, o),
  land: (o) =>
    Object.assign(
      {
        t: 'Piste in ve dur',
        land: 1,
        f: () => false,
        s: (M, a) => (a.gnd ? 'Frene bas ve dur' : ''),
        p: (M) => M.lp || (M.lp = new GX.T.Vector3(M.D.x + 380, M.D.y, M.D.z)),
      },
      o,
    ),
  // halkalar: R geçiş yarıçapı, kac: kaçırınca sıradakine geçilir
  rings: (M, t, P, o) => {
    const T = GX.T,
      R = o.R,
      G = new T.TorusGeometry(R * 0.74, R * 0.042, 10, 44),
      L = P.map((p, i) => {
        const d = P[Math.min(i + 1, P.length - 1)]
            .clone()
            .sub(P[Math.max(0, i - 1)])
            .setY(0)
            .normalize(),
          m = GK.add(M, new T.Mesh(G, new T.MeshBasicMaterial({ color: '#fff', fog: false, transparent: true })));
        m.position.copy(p);
        m.lookAt(p.clone().add(d));
        m.visible = false;
        return { p, d, m, s: null };
      }),
      v = new T.Vector3(),
      g = Object.assign({ t, n: P.length, v: 0, i: 0, nb: 1, ok: 0 }, o),
      col = () =>
        L.forEach((r, i) => {
          r.m.visible = i >= g.i && i < g.i + 5;
          r.m.material.color.set(i === g.i ? '#ffc44a' : '#f5f0e6');
          r.m.material.opacity = i === g.i ? 0.95 : 0.3;
        });
    for (const r of L) if (!r.d.lengthSq()) r.d.set(1, 0, 0);
    g.p = () => (g.i < L.length ? L[g.i].p : null);
    const on0 = g.on;
    g.on = (M) => {
      col();
      if (on0) on0(M);
    };
    g.f = (M, a) => {
      const r = L[g.i];
      if (!r) return true;
      r.m.scale.setScalar(1 + Math.sin(GX.time * 4) * 0.035);
      v.copy(a.p).sub(r.p);
      const al = v.dot(r.d),
        la = Math.sqrt(Math.max(0, v.lengthSq() - al * al)),
        cr = r.s != null && al > 0 !== r.s > 0 && Math.abs(al) < 60;
      r.s = al || 1e-3;
      if (cr && la < R) {
        g.ok++;
        AU.coin(g.i % 8);
        GX.spark(r.p.x, r.p.y, r.p.z, a.v.x * 0.4, a.v.z * 0.4, 12);
      } else if (o.kac && al > 30 && al < 500 && la < 900) {
        M.kacan++;
        AU.deny();
        FHUD.say('Halkayı kaçırdın');
      } else return false;
      g.i++;
      g.v = g.i;
      col();
      return g.i >= L.length;
    };
    g.s = () => Math.min(g.i + 1, L.length) + '. halka';
    return g;
  },
  // en yakın yapılmamış hedefe yönlendir: L = [{p, ok}]
  near: (t, L, f, o) => {
    const g = Object.assign({ t, n: L.length, v: 0, nb: 1 }, o);
    let c = null;
    g.p = () => (c ? c.p : null);
    g.f = (M, a, dt) => {
      let b = null,
        d = 1e9,
        n = 0;
      for (const q of L) {
        if (!q.ok) {
          const e = q.p.distanceTo(a.p);
          f(M, a, q, e, dt);
          if (q.ok) AU.coin(n % 8);
          else if (e < d) {
            d = e;
            b = q;
          }
        }
        if (q.ok) n++;
      }
      g.v = n;
      // hedef değiştirmek için belirgin daha yakın olmalı, işaret titremesin
      if (!c || c.ok || !b || (b !== c && d < c.p.distanceTo(a.p) * 0.7)) c = b;
      return n >= L.length;
    };
    return g;
  },
};
const inBox = (M, a) => Math.hypot(a.p.x - M.A.x - M.A.L / 2, a.p.z - M.A.z) < 3800;
const hdOff = (a, d) => Math.abs(wrap(a.hdg - (d - 90) * RAD));
const vsT = (v) => (UN.av ? Math.round(v * 197) + ' ft/dk' : v.toFixed(1).replace('.', ',') + ' m/sn');
const hasRK = (k) => typeof RK !== 'undefined' && !!RK && typeof RK[k] === 'function';
// takla ve lup sayan hedef: key R sağ, L sol, N her iki yan, P lup
GH.trick = (t, key, n, o) => {
  const g = Object.assign({ t, n, v: 0, nb: n > 1 ? 1 : 0, key }, o);
  g.f = () => g.v >= n;
  g.k = () => g.v / n;
  g.s = (M, a) => (g.box && !inBox(M, a) ? 'Gösteri alanına dön' : n > 1 ? g.v + ' / ' + n : '');
  return g;
};

// kanat sallama: önce bir yana, sonra öbür yana yatır
GH.rock = (o) => {
  let l = 0,
    r = 0;
  return Object.assign(
    {
      t: 'Kanatlarını iki yana salla',
      h: 'Sola yatır, sonra sağa yatır, düzelt',
      f: (M, a) => {
        if (a.bank < -0.35) l = 1;
        if (a.bank > 0.35) r = 1;
        return l && r;
      },
      k: () => (l + r) / 2,
      s: () => (l && !r ? 'Şimdi sağa yatır' : r && !l ? 'Şimdi sola yatır' : 'En az 20 derece yatır'),
    },
    o,
  );
};

// tünelin içinden geçiş: hangi yönden girilirse girilsin sayılır
GH.tunel = (t, o) => {
  let z0 = 0;
  const P = V3(),
    g = Object.assign(
      {
        t: t.ad.replace(/[^ ]+/g, (w) => w[0] + w.slice(1).toLocaleLowerCase('tr')).replace(/Tüneli$/, 'Tüneli’nden geç'),
        tn: t,
        h: 'Kemerin ortasına nişan al, içeride düz uç',
        f: (M) => {
          const s = TN.son;
          if (!s || s.t !== t || s.z < z0) return false;
          M.n.hz = Math.min(M.n.hz, s.v);
          return true;
        },
        // dışarıda yakın ağzı, içeride çıkışı gösterir
        p: () => {
          const a = FM.a,
            [u] = TN.yerel(t, a.p.x, a.p.z, [0, 0]),
            ic = TN.gc && TN.gc.t === t,
            k = ic ? -TN.gc.y : Math.sign(u) || 1,
            [x, z] = TN.dunya(t, k * TN.HL, 0);
          return P.set(x, t.y + 14, z);
        },
        s: () => (TN.gc && TN.gc.t === t ? 'İçeridesin, düz tut' : ''),
      },
      o,
    );
  g.on = () => (z0 = GX.time);
  return g;
};

// ---------- bölümler
const GRC = [
  { n: 'Uçuş okulu', s: 'Cessna 172 ile ilk adımlar', h: 'Hasan on dokuz yaşında, cebinde bir öğrenci kartı ve küçükken uçurduğu uçurtmanın ipi var.' },
  { n: 'Lisanslı pilot', s: 'Rüzgâr, gece ve hassas iniş', h: 'Lisans cüzdanda. Şimdi her havada, her pistte aynı sakinlikle inmeyi öğrenmek gerek.' },
  { n: 'Arama kurtarma', s: 'Birileri yardım bekliyor', h: 'Telsizden gelen her çağrının ucunda bir insan var. Hasan artık onlar için uçuyor.' },
  { n: 'Kaptan koltuğu', s: 'Yolcular, tarifeler, dev uçaklar', h: 'Apoletlere bir şerit daha eklendi. Arkada iki yüz yolcu, önde uzun bir pist.' },
  { n: 'Jet çağı', s: 'Ses duvarı ve ötesi', h: 'Eskişehir’den bir telefon geldi: “Jete hazır mısın?” Hasan cevap vermeden önce bavulunu topladı.' },
  { n: 'Solo Türk', s: 'Gösteri pilotluğuna son adım', h: 'Bir uçak, bir pilot, aşağıda binlerce göz. Hepsi bu an içindi.' },
];
// tod gun/aksam/gece · wx sakin/ruzgar/firtina · pl ödünç uçak · al oyuncunun kendi uçağıyla da uçabileceği tipler
// own: yalnız kendi uçağınla · y: ikinci ve üçüncü yıldızın şartı · lim saniye · ap 0: otopilot kapalı · gor açılış kamerası
const HEPSI = ['c172', 'hurkus', 'b350', 'g650', 'f16', 'b738', 'b744', 'hurjet', 'kaan', 'a380'],
  KUCUK = ['c172', 'hurkus', 'b350'];
const NH = 'Nermin Hoca';
const GRV = [
  // ===== 1. Uçuş okulu
  {
    id: 'ilk',
    ch: 0,
    ic: 'kalkis',
    zor: 1,
    pay: 3750,
    pl: 'c172',
    al: HEPSI,
    name: 'İlk kalkış',
    desc: 'Tekerlekler yerden kesilsin, gerisi gelir.',
    h: 'Nermin Hoca kemerini kontrol ediyor ve kollarını kavuşturuyor: “Kumanda sende Hasan. Ben sadece bakacağım.” Gazı aç, hızlan, uçağı nazikçe kaldır.',
    y: [
      ['Yatışın 30 dereceyi geçmesin', (M) => M.bm < 30],
      ['80 saniyede tamamla', (M) => M.t < 80],
    ],
    ip: 'Kolu bir anda değil, yavaşça çek. Uçak hızlanınca kendisi kalkmak ister.',
    kur(M) {
      GK.rwy();
      M.G.push(
        GH.takeoff({ r: [NH, 'Gaz tam açık. Uçak hızlanınca kolu yavaşça çek.'] }),
        GH.climb(120, { r: [NH, 'İşte bu! Tırmanmaya devam, burnu ufkun biraz üstünde tut.'] }),
        GH.is('Flapları kapat', (M, a) => a.flapT < 0.1, { oto: { f: 0 }, h: () => FHUD.key('flapu', TL('FLAPS') + ' düğmesi') + ' ile kapatılır', r: [NH, 'Artık kanat flabına ihtiyacın yok, topla.'] }),
        GH.climb(280, { r: [NH, 'Üç yüz metreye az kaldı.'] }),
      );
      M.son = ['Nermin Hoca gülümsüyor', '“Bugünü takvimine yaz Hasan. İlk kalkışını yaptın.”'];
    },
  },
  {
    id: 'dort',
    ch: 0,
    ic: 'pusula',
    zor: 1,
    pay: 3750,
    pl: 'c172',
    al: HEPSI,
    name: 'Dört yön',
    desc: 'Güney, batı, kuzey, doğu: pusulayla dön.',
    h: 'Gökyüzünde sokak tabelası yok, pusula var. Uçağı yatır, istenen yöne gelince ters tarafa basıp kanatları düzelt. Uçak bıraktığın yatışta kalır, düzeltmek senin işin.',
    y: [
      ['Yüksekliğin 80 metreden fazla oynamasın', (M) => M.hmx - M.hmn < 80],
      ['100 saniyede tamamla', (M) => M.t < 100],
    ],
    ip: 'Hedef yöne 20 derece kala düzeltmeye başla.',
    kur(M) {
      const p = GK.pt(M, 900, 1500, 450);
      GK.air(M, p.x, p.z, 0, Math.max(p.y, GK.top(p.x, p.z, 1500) + 200));
      for (const [d, n, r] of [
        [180, 'Güneye', 'Güneye dönelim. Sağa yatır, bekle, sonra düzelt.'],
        [270, 'Batıya', 'Güzel. Şimdi batı.'],
        [0, 'Kuzeye', 'Dağlar karşında, kuzeye dönüyorsun.'],
        [90, 'Doğuya', 'Son dönüş: doğuya, başladığımız yöne.'],
      ])
        M.G.push(
          GH.hold(n + ' dön (' + String(d).padStart(3, '0') + '°)', (M, a) => hdOff(a, d) < 0.2 && Math.abs(a.bank) < 0.3, 2, {
            r: [NH, r],
            s: (M, a) => 'Yönün ' + String(Math.round(hdgN(a.hdg)) % 360).padStart(3, '0') + '°',
          }),
        );
      M.son = ['Yönünü biliyorsun', 'Dört dönüş, dört temiz düzeltme. Haritan artık kafanın içinde.'];
    },
  },
  {
    id: 'yavas',
    ch: 0,
    ic: 'hiz',
    zor: 2,
    pay: 4500,
    pl: 'c172',
    al: ['c172', 'hurkus', 'b350', 'g650', 'b738'],
    name: 'Yavaş uçuş',
    desc: 'Uçak ne kadar yavaş uçabilir? Hisset.',
    h: 'Her iniş aslında kontrollü bir yavaşlamadır. Flapları aç, gazı azalt, uçağı düşürmeden yavaş tut. Uyarı sesi gelirse burnu bırak, gaz ver.',
    y: [
      ['Uçağı hiç stall etme', (M) => M.st < 0.6],
      ['90 metreden fazla alçalma', (M) => M.h0 - M.hmn < 90],
    ],
    ip: 'Hız düştükçe burnu azar azar kaldır, gazı da az az geri ver.',
    kur(M) {
      const p = GK.pt(M, 900, 1400, 520);
      GK.air(M, p.x, p.z, 0, Math.max(p.y, GK.top(p.x + 1500, p.z, 1500) + 260));
      const v = () => FM.a.P.vs0 * 1.42;
      M.G.push(
        GH.is('Flapları tam aç', (M, a) => a.flap > 0.9, {
          oto: { f: 1 },
          h: () => FHUD.key('flap', TL('FLAPS') + ' düğmesi') + ' · gazı da azalt',
          r: [NH, 'Gazı yarıya çek, flapları kademe kademe aç.'],
          k: (M, a) => a.flap,
        }),
        GH.hold(() => UN.S(v()) + ' altına in ve orada kal', (M, a) => a.V < v() && a.agl > 60, 10, {
          oto: { f: 1 },
          r: [NH, 'Yavaşla ama düşme. Burun yukarı, gaz az.'],
          s: (M, a) => 'Hızın ' + UN.S(a.V),
          yum: 1,
        }),
        GH.is('Flapları kapat, tam gazla hızlan', (M, a) => a.flapT < 0.1 && a.V > a.P.vs * 1.45, {
          oto: { f: 0 },
          r: [NH, 'Çok iyi. Şimdi tam gaz, flapları topla.'],
          s: (M, a) => UN.S(a.V) + ' / ' + UN.S(a.P.vs * 1.45),
        }),
      );
      M.son = ['Uçağın dilini öğrendin', 'Artık “yavaşım” dediğinde onu duyuyorsun.'];
    },
  },
  {
    id: 'inis1',
    ch: 0,
    ic: 'inis',
    zor: 1,
    pay: 5250,
    pl: 'c172',
    al: HEPSI,
    ap: 0,
    name: 'İlk iniş',
    desc: 'Pist karşında. Yavaşça teker koy.',
    h: '“Kalkış isteğe bağlıdır Hasan, iniş mecburi.” Pistin başındaki ışıklara bak: ikisi beyaz ikisi kırmızıysa doğru yoldasın. Yere yaklaşınca gazı kes, burnu hafifçe kaldır.',
    y: [
      [() => 'Dokunuş ' + vsT(2.2) + ' ya da daha yumuşak', (M, a, L) => L.vs <= 2.2],
      ['Orta hattan en çok 8 metre sap', (M, a, L) => L.cl <= 8],
    ],
    ip: 'Yere on metre kala gazı kes ve burnu azıcık kaldır, uçak kendisi oturur.',
    kur(M) {
      GK.fin(M, 3300, 0);
      M.G.push(GH.land({ r: [NH, 'Pist karşında. Süzülüşü bozma, acele etme.'] }));
      M.son = ['İlk inişin!', 'Nermin Hoca kapıyı açıyor: “Bir kahveyi hak ettin.”'];
    },
  },
  {
    id: 'dokun',
    ch: 0,
    ic: 'dokun',
    zor: 2,
    pay: 6000,
    pl: 'c172',
    al: KUCUK,
    ap: 0,
    name: 'Üç kez dokun',
    desc: 'Dokun, gaz ver, yeniden kalk. Üç kere.',
    h: 'Pilotlar inişi böyle öğrenir: tekerler değer değmez yeniden gaz. Pist 2.600 metre, üç dokunuşa yeter. Yetmezse tur atıp dönebilirsin.',
    y: [
      [() => 'Her dokunuş ' + vsT(2.4) + ' altında olsun', (M) => Math.max(...M.td) < 2.4],
      ['Üçünü de tek geçişte yap', (M) => M.t < 125 && !M.n.tur],
    ],
    ip: 'Dokunduktan sonra gazı tam aç, on metreye çıkınca yarıya çek ve yeniden kondur.',
    kur(M) {
      GK.fin(M, 1500, 0);
      M.n.hazir = 1;
      M.n.d = 0;
      M.W.push(() => {
        const a = FM.a;
        if (a.agl > 6 && !a.gnd) M.n.hazir = 1;
        if (a.p.x > M.A.x + M.A.L + 300) M.n.tur = 1;
      });
      M.onTd = (v, a) => {
        if (M.n.hazir && FM.onRwy(a.p)) {
          M.n.hazir = 0;
          M.n.d++;
          AU.coin(M.n.d);
          FHUD.say(M.n.d + '. dokunuş');
          if (M.n.d < 3) FM.radio(NH, M.n.d === 1 ? 'Güzel! Tam gaz, yeniden havalan.' : 'Bir tane daha. Gaz!');
        }
      };
      M.G.push(
        GH.is('Piste üç kez dokun', (M) => M.n.d >= 3, {
          n: 3,
          nb: 1,
          k: (M) => M.n.d / 3,
          p: (M) => M.lp || (M.lp = new GX.T.Vector3(M.A.x + 380, M.A.y, M.A.z)),
          s: (M) => (M.n.hazir ? M.n.d + ' / 3 · yumuşakça dokun' : M.n.d + ' / 3 · gaz ver, havalan'),
          r: [NH, 'Dokun ve kalk. Durmak yok.'],
        }),
      );
      M.erken = 'Durdun. Dokunur dokunmaz yeniden gaz vermen gerekiyordu.';
      M.son = ['Üçte üç', 'Pistte üç küçük lastik izi, defterinde üç imza.'];
    },
  },
  {
    id: 'tur',
    ch: 0,
    ic: 'tur',
    zor: 2,
    pay: 6750,
    pl: 'c172',
    al: KUCUK,
    name: 'Meydan turu',
    desc: 'Kalk, pistin yanından dolan, geri in.',
    h: 'Dünyadaki her havalimanında uçaklar aynı dikdörtgeni çizer: kalkış, yan bacak, rüzgâr altı, son yaklaşma. Altı halka sana yolu gösterecek.',
    y: [
      ['İniş puanın en az 70 olsun', (M, a, L) => L.s >= 70],
      ['Yedi dakikada tamamla', (M) => M.t < 420],
    ],
    ip: 'Halkaları kaçırırsan paniğe gerek yok, geri dönüp yeniden geçebilirsin.',
    kur(M) {
      GK.rwy();
      const P = GK.path(M, [
        [3300, 0, 110],
        [4100, 1050, 220],
        [1300, 1500, 280],
        [-1700, 1500, 270],
        [-3000, 700, 210],
        [-2100, 0, 125],
      ]);
      P[5].y = Math.max(M.A.y + 2480 * Math.tan(3 * RAD) + 4, M.A.y + 100);
      P[5].z = M.A.z;
      M.G.push(
        GH.takeoff({ r: [NH, 'Bir meydan turu yapalım. Kalkış serbest.'] }),
        GH.rings(M, 'Turdaki halkalardan geç', P, { R: 95, r: [NH, 'Halkaları takip et, pist hep yanında kalsın.'] }),
        GH.land({ r: ['Kule', 'Son yaklaşmadasın, iniş serbest.'] }),
      );
      M.son = ['Dikdörtgen tamam', 'Bu turu artık gözün kapalı çizebilirsin. Ama kapatma.'];
    },
  },
  {
    id: 'yalniz',
    ch: 0,
    ic: 'madalya',
    zor: 3,
    pay: 10500,
    pl: 'c172',
    al: KUCUK,
    gun: 0,
    name: 'İlk yalnız uçuş',
    desc: 'Yan koltuk boş. Uçağa yürü, çalıştır, uç, dön.',
    h: 'Nermin Hoca apronda duruyor ve uçağa binmiyor. “Bugün ben buradayım,” diyor. Motoru sen çalıştıracaksın, taksi iznini sen isteyeceksin, pisti sen bulacaksın.',
    y: [
      ['İniş puanın en az 65 olsun', (M, a, L) => L.s >= 65],
      [() => 'Dokunuş ' + vsT(2) + ' ya da daha yumuşak', (M, a, L) => L.vs <= 2],
    ],
    ip: 'Çalıştırma sırasında parlayan şaltere bas ya da Otomatik düğmesini kullan.',
    kur(M) {
      FM.board();
      const P = GK.path(M, [
        [4200, 1000, 230],
        [600, 1600, 280],
        [-3300, 900, 230],
      ]);
      M.G.push(
        GH.is('Motoru çalıştır, piste taksi yap', (M, a) => FM.st === 'uc'),
        GH.takeoff({ r: ['Kule', 'Tek başına kalkış serbest. Bol şans Hasan.'] }),
        GH.rings(M, 'Meydanın çevresini dolan', P, { R: 130, r: [NH, 'Çok iyi görünüyorsun. Buradan seyretmesi daha zormuş.'] }),
        GH.land({ r: ['Kule', 'İniş serbest. Herkes apronda seni bekliyor.'] }),
      );
      M.son = ['Artık pilotsun', 'Apronda bir kova suyla karşılandın. Gelenek böyle, ilk yalnız uçuşun ıslak biter.'];
    },
  },
  // ===== 2. Lisanslı pilot
  {
    id: 'nokta',
    ch: 1,
    ic: 'hedefnokta',
    zor: 2,
    pay: 6750,
    pl: 'c172',
    al: HEPSI,
    ap: 0,
    name: 'Noktaya iniş',
    desc: 'Pistin herhangi bir yerine değil, tam altın bölgeye.',
    h: 'Kısa pistlerde yüz metre çok şeydir. Pistin başında altın renkli bir bölge ışıldıyor; tekerler oraya değecek. İçindeki küçük bölge ustalar için.',
    y: [
      ['Altın bölgeye dokun', (M, a, L) => Math.abs(L.rx - 400) < 150],
      ['Orta bölgeye dokun', (M, a, L) => Math.abs(L.rx - 400) < 60],
    ],
    ip: 'Bölgeye değil, elli metre öncesine nişan al; uçak biraz süzülür.',
    kur(M) {
      GK.fin(M, 3400, 0);
      GK.zone(M, 250, 550, '#ffb52e');
      GK.zone(M, 340, 460, '#fff0b0');
      M.G.push(GH.land({ t: 'Altın bölgeye in ve dur', r: ['Kule', 'Hedef bölge ışıklı. İniş serbest.'] }));
      M.son = ['Tam isabet arayışı', 'Teker izin pistte duruyor, yanında bir cetvel ve iki meraklı var.'];
    },
  },
  {
    id: 'kisa',
    ch: 1,
    ic: 'kisa',
    zor: 2,
    pay: 7500,
    pl: 'c172',
    al: ['c172', 'hurkus'],
    ap: 0,
    name: 'Kısa kalkış',
    desc: 'Kırmızı çizgiden önce havalan, balonların üstünden geç.',
    h: 'Yayladaki pist köy yolu kadar kısa. Çizgiye gelmeden tekerler yerden kesilmiş olacak, ileride de telleri temsil eden balonlar var. Flap açık, gaz tam.',
    y: [
      ['İlk çizgiden önce havalan', (M) => M.n.kx < 420],
      ['Balonların en az 25 metre üstünden geç', (M) => M.n.ust > 25],
    ],
    ip: 'Flap 10–20 derece, frende tam gaz. Hız gelir gelmez kaldır.',
    kur(M) {
      GK.rwy();
      const A = M.A,
        a = FM.a,
        Y = A.y + 22;
      GK.zone(M, 545, 552, '#ffb52e');
      GK.zone(M, 645, 655, '#ff2a1a');
      for (const w of [-60, -20, 20, 60]) GK.ballon(M, new GX.T.Vector3(A.x + 1250, Y, A.z + w), '#c8202f', '#f5f0e6', 1.05);
      a.park = true;
      M.n.kx = 1e9;
      M.W.push(() => {
        const u = FM.a.p.x - A.x - 130;
        if (M.n.kx > 1e8 && !FM.a.gnd && FM.a.agl > 1.5) M.n.kx = u;
      });
      M.F.push(() => (M.n.kx > 1e8 && FM.a.p.x > A.x + 655 ? 'Kırmızı çizgiyi geçtin, pist bitti' : ''));
      M.G.push(
        GH.is('Kırmızı çizgiden önce havalan', (M) => M.n.kx < 1e8, {
          h: 'Tam gaz ver, sonra park frenini bırak',
          r: ['Kule', 'Kısa pist denemesi, kalkış serbest.'],
          s: (M, a) => Math.max(0, Math.round(655 - a.p.x + A.x)) + ' m kaldı',
        }),
        GH.is(
          'Balonların üstünden geç',
          (M, a) => {
            if (a.p.x < A.x + 1250) return false;
            M.n.ust = a.p.y - Y - 10;
            if (Math.abs(a.p.z - A.z) > 160) GV.lose('Balonların yanından dolaştın, üstünden geçmen gerekiyordu');
            else if (M.n.ust < 0) GV.lose('Balonların altında kaldın');
            else return true;
            return false;
          },
          { p: () => GV.M.bp || (GV.M.bp = new GX.T.Vector3(A.x + 1250, Y + 25, A.z)) },
        ),
        GH.climb(150),
      );
      M.son = ['Köyün gururu', 'Muhtar aradı: “Bizim yaylaya da gel, pist hazır.”'];
    },
  },
  {
    id: 'yanruz',
    ch: 1,
    ic: 'ruzgar',
    zor: 3,
    pay: 8250,
    pl: 'c172',
    al: HEPSI,
    ap: 0,
    wx: 'ruzgar',
    name: 'Yan rüzgâr',
    desc: 'Rüzgâr seni pistten itiyor. Direnme, karşıla.',
    h: 'Rüzgâr tulumu dümdüz yana uzamış. Burnu hafif rüzgâra ver, uçak yengeç gibi yan yan gitsin; değmeden hemen önce pedalla doğrult.',
    y: [
      ['Orta hattan en çok 13 metre sap', (M, a, L) => L.cl <= 13],
      [() => 'Dokunuş ' + vsT(2.4) + ' ya da daha yumuşak', (M, a, L) => L.vs <= 2.4],
    ],
    ip: 'Rüzgârın geldiği yöne birkaç derece dön ve pistin ortasına nişan al.',
    kur(M) {
      GK.fin(M, 4200, 0);
      FM.wind.set(-1.5, 0, -M.s * 6.5);
      M.G.push(GH.land({ r: ['Kule', 'Rüzgâr ' + FM.wtxt() + ', pist 09, iniş serbest. Dikkatli ol.'] }));
      M.son = ['Yengeç yürüyüşü', 'Rüzgâr itti, sen indin. Skor bir sıfır.'];
    },
  },
  {
    id: 'balon',
    ch: 1,
    ic: 'balon',
    zor: 2,
    pay: 7500,
    pl: 'c172',
    al: KUCUK,
    tod: 'aksam',
    gor: 1,
    name: 'Balon şenliği',
    desc: 'Yedi balonun yanından geç, fotoğraflarını çek.',
    h: 'Gün batarken yedi balon havalandı ve şenlik dergisi kapak fotoğrafı istiyor. Her birine yaklaş, makine kendisi çeker. Ama balona dokunma, içinde insanlar var.',
    y: [
      ['Dört balonu 80 metreden yakından çek', (M) => M.n.yak >= 4],
      ['Dört buçuk dakikada bitir', (M) => M.t < 270],
    ],
    ip: 'Balonun üstüne değil, yanına nişan al. Kırk metre yeter de artar.',
    kur(M) {
      const C = ['#e23a2a', '#f0a020', '#2a7ad0', '#8a3ac0', '#2aa06a', '#d02a7a', '#20a0b0'],
        P = GK.path(M, [
          [800, 1300, 230],
          [2300, 1700, 280],
          [3800, 1300, 260],
          [4900, 2100, 330],
          [3500, 2700, 300],
          [1900, 2900, 260],
          [500, 2300, 240],
        ]),
        L = P.map((p, i) => GK.ballon(M, p, C[i], '#f5f0e6', 1.7));
      M.n.yak = 0;
      const s = P[0];
      GK.air(M, s.x - 1500, s.z, 0, Math.max(s.y + 10, GK.top(s.x - 1500, s.z, 800) + 90));
      M.F.push(() => (L.some((b) => b.p.distanceTo(FM.a.p) < 17) ? 'Balona çok yaklaştın' : ''));
      M.G.push(
        GH.near(
          'Balonların fotoğrafını çek',
          L,
          (M, a, q, d) => {
            q.mn = Math.min(q.mn || 1e9, d);
            // en yakın andan sonra ya da 80 metre içinde deklanşör
            if (d < 150 && (q.mn < 80 || d > q.mn + 6)) {
              q.ok = 1;
              if (q.mn < 80) M.n.yak++;
              GV.flash();
            }
          },
          { r: ['Şenlik', 'Hoş geldin! Yedi balonumuz da sana poz veriyor.'], s: (M, a) => 'Yanından geç, dokunma' },
        ),
      );
      M.son = ['Kapak fotoğrafı', 'Dergi çoktan baskıya girdi. Fotoğraf: Hasan, 300 metreden.'];
    },
  },
  {
    id: 'gece',
    ch: 1,
    ic: 'gece',
    zor: 3,
    pay: 9000,
    pl: 'c172',
    al: HEPSI,
    ap: 0,
    tod: 'gece',
    name: 'Gece inişi',
    desc: 'Karanlıkta tek rehberin pist ışıkları.',
    h: 'Gece yer yok olur, geriye ışıklar kalır. Pist sana iki sıra inci gibi görünecek. Kırmızı ışıklar çoğalırsa alçaksın, beyazlar çoğalırsa yüksek.',
    y: [
      [() => 'Dokunuş ' + vsT(2.2) + ' ya da daha yumuşak', (M, a, L) => L.vs <= 2.2],
      ['İniş puanın en az 80 olsun', (M, a, L) => L.s >= 80],
    ],
    ip: 'Işıklara değil, ışıkların arasındaki karanlığa in.',
    kur(M) {
      GK.fin(M, 4300, 0);
      M.G.push(GH.land({ r: ['Kule', 'Pist ışıkları açık, iniş serbest. İyi geceler Hasan.'] }));
      M.son = ['Yıldızların altında', 'Motor sustu, cırcır böcekleri başladı. Güzel iniş.'];
    },
  },
  {
    id: 'foto',
    ch: 1,
    ic: 'kamera',
    zor: 2,
    pay: 7500,
    pl: 'c172',
    al: KUCUK,
    gor: 0,
    name: 'Havadan fotoğraf',
    desc: 'Havalimanının çevresinde kusursuz bir çember çiz.',
    h: 'Belediye yeni broşür için meydanın dört yanından fotoğraf istiyor. Fotoğrafçı yan koltukta, kapı açık. Sen sadece düzgün bir tam tur at.',
    y: [
      ['Yüksekliğin 90 metreden fazla oynamasın', (M) => M.n.b - M.n.a < 90],
      ['Üç dakikada bitir', (M) => M.t < 180],
    ],
    ip: 'Hafif bir yatış ver ve bırak: uçak o yatışta kalır, çember kendiliğinden çizilir.',
    kur(M) {
      const A = M.A,
        cx = A.x + 1300,
        cz = A.z;
      let y = 0;
      for (let k = 0; k < 12; k++) y = Math.max(y, GK.top(cx + Math.cos((k * TAU) / 12) * 1350, cz + Math.sin((k * TAU) / 12) * 1350, 300));
      y = Math.max(y + 170, A.y + 320);
      GK.air(M, cx - 1600, cz + M.s * 1350, 0, y);
      M.n.c = 0;
      M.n.a = 1e9;
      M.n.b = 0;
      const r = (a) => Math.hypot(a.p.x - cx, a.p.z - cz);
      M.G.push(
        GH.is(
          'Meydanın çevresinde tam tur at',
          (M, a) => {
            const t = Math.atan2(a.p.z - cz, a.p.x - cx),
              d = r(a),
              ok = d > 600 && d < 2100;
            if (ok && M.n.t0 != null) {
              M.n.c += wrap(t - M.n.t0);
              M.n.a = Math.min(M.n.a, a.p.y);
              M.n.b = Math.max(M.n.b, a.p.y);
              const q = Math.floor((Math.abs(M.n.c) / TAU) * 8);
              if (q > (M.n.q || 0)) {
                M.n.q = q;
                GV.flash();
              }
            }
            M.n.t0 = t;
            M.n.ok = ok;
            return Math.abs(M.n.c) >= TAU;
          },
          {
            k: (M) => Math.abs(M.n.c) / TAU,
            s: (M, a) =>
              r(a) > 2100 ? 'Çok uzaksın, meydana yaklaş' : r(a) < 600 ? 'Çok yakınsın, biraz açıl' : '%' + Math.round((Math.abs(M.n.c) / TAU) * 100) + ' · ' + UN.D(r(a)),
            p: () => GV.M.bp || (GV.M.bp = new GX.T.Vector3(cx, A.y + 40, cz)),
            r: ['Fotoğrafçı', 'Işık harika. Meydanı hep aynı yanda tut, ben çekerim.'],
          },
        ),
      );
      M.son = ['Broşür hazır', 'Sekiz kare, sekizi de net. Kapakta senin kanadının ucu var.'];
    },
  },
  {
    id: 'konfor',
    ch: 1,
    ic: 'koltuk',
    zor: 3,
    pay: 10500,
    pl: 'b350',
    al: ['b350', 'g650', 'b738'],
    name: 'Kahve dökülmesin',
    desc: 'Sekiz yolcu, sekiz sıcak kahve. Yumuşak uç.',
    h: 'İlk ücretli yolcuların kahvelerini yeni aldı. Sert yatış, ani çekiş yok. Dört kapıdan geçerken rahatlık yüzde ellinin altına inerse şikâyet mektubu gelir.',
    y: [
      ['Yolcu rahatlığı en az %85', (M, a) => a.comp >= 85],
      ['Yolcu rahatlığı en az %95', (M, a) => a.comp >= 95],
    ],
    ip: 'Dönüşe erken başla, 25 dereceden az yatır.',
    kur(M) {
      const P = GK.path(M, [
        [1500, 1700, 420],
        [5000, 1900, 460],
        [8300, 3300, 500],
        [10600, 6200, 520],
      ]);
      GK.air(M, P[0].x - 3000, P[0].z, 0, Math.max(P[0].y, GK.top(P[0].x - 1500, P[0].z, 1500) + 120));
      M.F.push(() => (FM.a.comp < 50 ? 'Kahveler döküldü, yolcular rahatsız' : ''));
      M.G.push(
        GH.rings(M, 'Dört kapıdan yumuşakça geç', P, {
          R: 200,
          r: ['Kabin', 'Kaptan, kahve servisi başladı. Bir süre sarsmazsan seviniriz.'],
          s: () => 'Rahatlık %' + Math.round(FM.a.comp),
        }),
      );
      M.son = ['Tek damla dökülmedi', 'İnerken teşekkür eden yolcu, bir sonraki sefere de seni istedi.'];
    },
  },
  {
    id: 'karpist',
    ch: 1,
    ic: 'nokta',
    zor: 3,
    pay: 10500,
    pl: 'b738',
    al: ['b350', 'g650', 'b738', 'b744', 'a380'],
    ap: 0,
    wx: 'kar',
    name: 'Karlı pist',
    desc: 'Kar yağıyor, fren zayıf. Pisti erken yakala.',
    h: 'Kar küreme araçları pisti az önce bıraktı ama kar durmuyor. Lastikler zor tutunur: pistin başına in, ters itkiyle yavaşla, freni sona sakla.',
    y: [
      ['İniş puanın en az 70 olsun', (M, a, L) => L.s >= 70],
      ['Orta hattan en çok 8 metre sap', (M, a, L) => L.cl <= 8],
    ],
    ip: 'Yavaş ve kısa in. Tekerler değince önce ters itki, sonra yumuşak fren.',
    kur(M) {
      GK.fin(M, 4600, 0);
      M.G.push(GH.land({ r: ['Kule', 'Pist karlı, frenleme zayıf. İniş serbest, dikkatli ol.'] }));
      M.son = ['Beyaz pistte iki çizgi', 'Küreme aracının şoförü selam verdi: “Ben temizledim, sen imzaladın.”'];
    },
  },
  {
    id: 'sispist',
    ch: 1,
    ic: 'yanruz',
    zor: 4,
    pay: 12000,
    pl: 'b350',
    al: ['c172', 'b350', 'g650', 'b738'],
    ap: 0,
    wx: 'sis',
    name: 'Sisin içinden',
    desc: 'Pist görünmüyor. Göstergelere güven, süzülüşte kal.',
    h: 'Meydan süt beyaz. Pist ancak son anda ortaya çıkacak. Süzülüş ve hizalama çubuklarını ortada tut, gözün dışarıyı aramasın.',
    y: [
      ['İniş puanın en az 65 olsun', (M, a, L) => L.s >= 65],
      ['Orta hattan en çok 8 metre sap', (M, a, L) => L.cl <= 8],
    ],
    ip: 'Küçük düzeltmeler yap. Işıklar görününce acele etme.',
    kur(M) {
      GK.fin(M, 4600, 0);
      M.G.push(GH.land({ r: ['Kule', 'Görüş düşük, yaklaşma ışıkları tam güçte. İniş serbest.'] }));
      M.son = ['Işıklar göründü', 'Kuledeki görevli uçağı ancak park ederken görebildi.'];
    },
  },
  // ===== 3. Arama kurtarma
  {
    id: 'posta',
    ch: 2,
    ic: 'posta',
    zor: 2,
    pay: 9750,
    pl: 'c172',
    al: ['c172', 'hurkus'],
    gor: 1,
    name: 'Köylere posta',
    desc: 'Üç köye üç paket. Hedef çemberine bırak.',
    h: 'Kar yolu kapadı; ilaçlar ve mektuplar havadan gidecek. Yerdeki altın halka paketin nereye düşeceğini gösterir. Halka çembere girince yeşile döner: o anda bırak.',
    y: [
      ['Yalnız üç paket kullan', (M) => M.yk.n >= 3],
      ['Bir paketi tam ortaya düşür (20 metre)', (M) => M.n.en < 20],
    ],
    ip: 'Alçaktan ve düz geç. Halka yeşile dönünce bırak.',
    kur(M) {
      const L = [3000, 5400, 7800].map((u) => GK.land(M, u, [800, 600, 1000, 400, -800, -1100])),
        R = 70;
      L.forEach((p, i) => {
        GK.target(M, p, R);
        GK.smoke(M, p.clone().add({ x: R * 0.9, y: 0, z: 0 }), ['#e8701a', '#c8202f', '#7a3cc8'][i], 150, 22);
      });
      const p = L[0];
      let y = 0;
      for (let i = 0; i <= 12; i++) y = Math.max(y, GK.top(lerp(p.x - 2400, p.x, i / 12), p.z, 200));
      GK.air(M, p.x - 2400, p.z, 0, y + 120);
      M.n.i = 0;
      M.n.en = 1e9;
      GK.drop(M, {
        n: 6,
        R,
        tip: 'posta',
        ara: 1.5,
        h: () => L[M.n.i],
        bos: 'Paketler bitti, köyler bekliyor',
        cb(d) {
          if (d < R) {
            M.n.en = Math.min(M.n.en, d);
            M.n.i++;
            AU.coin(M.n.i * 2);
            FHUD.say(d < 20 ? 'Tam ortaya!' : 'Paket teslim');
          } else if (d < 1e8) FHUD.say(Math.round(d) + ' metre uzağa düştü');
        },
      });
      ['Dereköy', 'Yukarıtepe', 'Kızılağaç'].forEach((n, i) =>
        M.G.push(
          GH.is(n + ' çemberine paket bırak', (M) => M.n.i > i, {
            yk: 1,
            p: () => L[i],
            h: () => FHUD.key('gv', '“Bırak” düğmesi') + ' ile bırakılır',
            s: (M) => M.yk.n + ' paket kaldı',
            r: [n, ['Duyduk sesini! Çemberi meydana serdik.', 'Burada herkes göğe bakıyor kaptan.', 'İlaçları bekliyoruz, buradayız!'][i]],
          }),
        ),
      );
      M.son = ['Üç köy, üç teşekkür', 'Bir mektubun üstünde yalnızca “Uçaktaki abiye” yazıyordu.'];
    },
  },
  {
    id: 'arama',
    ch: 2,
    ic: 'tekne',
    zor: 3,
    pay: 12000,
    pl: 'c172',
    al: KUCUK,
    deniz: 1,
    gor: 1,
    name: 'Denizde arama',
    desc: 'Motoru bozulan tekneyi bul, can salı at.',
    h: 'Üç balıkçı sabahtan beri sürükleniyor. Son konumları yaklaşık; ellerinde turuncu bir duman fişeği var. Bölgeyi tara, tekneyi bul ve yanına can salını bırak.',
    y: [
      ['Salı ilk atışta yetiştir', (M) => M.yk.n >= 3],
      ['Üç buçuk dakikada bitir', (M) => M.t < 210],
    ],
    ip: 'Biraz yükselip turuncu dumanı ara. Deniz üstünde kilometrelerce görünür.',
    kur(M) {
      const D = M.sea,
        t = rnd(0, TAU),
        b = GK.boat(M, new GX.T.Vector3(D.x + Math.cos(t) * 750, 0, D.z + Math.sin(t) * 750)),
        sm = GK.smoke(M, b.p, '#ff7a1a', 260, 34),
        f = GK.from(D, 3400, 240);
      GK.air(M, f.x, f.z, f.hd, f.y);
      M.W.push(() => sm.p.copy(b.p));
      const d = (a) => Math.hypot(a.p.x - b.p.x, a.p.z - b.p.z);
      GK.drop(M, {
        n: 4,
        R: 110,
        tip: 'sal',
        ara: 2,
        h: () => b.p,
        bos: 'Sallar bitti, sahil güvenlik yola çıktı',
        cb(e) {
          if (e < 110) {
            M.n.sal = 1;
            FHUD.say('Sal yanlarında!');
          } else FHUD.say(Math.round(e) + ' metre uzağa düştü');
        },
      });
      M.G.push(
        GH.to('Arama bölgesine git', D, 1700, { r: ['Sahil güvenlik', 'Tekne bu bölgede sürükleniyor. Turuncu duman yakacaklar.'] }),
        GH.is('Turuncu dumanı izle, tekneyi bul', (M, a) => d(a) < 450, {
          s: (M, a) => (d(a) < 900 ? 'Çok yakınsın, aşağı bak' : d(a) < 1700 ? 'Yaklaşıyorsun' : 'Bölgeyi taramaya devam'),
          r: ['Sahil güvenlik', 'Bölgedesin. Gözünü dumandan ayırma.'],
        }),
        GH.is('Teknenin yanına can salı bırak', (M) => M.n.sal, {
          yk: 1,
          p: () => b.p,
          h: () => FHUD.key('gv', '“Bırak” düğmesi') + ' ile bırakılır',
          s: (M) => M.yk.n + ' sal kaldı',
          r: ['Balıkçılar', 'Seni görüyoruz! El sallıyoruz, buradayız!'],
        }),
      );
      M.son = ['Üçü de güvende', 'Akşam telefonun çaldı: “Kaptan, balık ayırdık sana.”'];
    },
  },
  {
    id: 'yangin',
    ch: 2,
    ic: 'yangin',
    zor: 3,
    pay: 12750,
    pl: 'b350',
    al: ['hurkus', 'b350'],
    gor: 1,
    name: 'Orman yangını',
    desc: 'Duman sütununu takip et, suyu tam üstüne boşalt.',
    h: 'Yamaçta alevler rüzgârı bekliyor. Uçağın karnında beş boşaltmalık su var. Alçaktan, düz bir hat üzerinde geç; altın halka alevlerin üstüne gelince boşalt.',
    y: [
      ['En çok üç boşaltma kullan', (M) => M.yk.n >= 2],
      ['İki buçuk dakikada söndür', (M) => M.t < 150],
    ],
    ip: 'Uzaktan hizalan. Dumanın dibine nişan al, tepesine değil.',
    kur(M) {
      const p = GK.hill(M),
        o = GK.fire(M, p),
        f = GK.from(p, 2900, 190);
      GK.air(M, f.x, f.z, f.hd, f.y);
      M.n.v = 2;
      GK.drop(M, {
        n: 5,
        R: 120,
        tip: 'su',
        ara: 2.5,
        h: () => p,
        bos: 'Su bitti, yangın sürüyor',
        cb(d) {
          if (d < 120) {
            M.n.v--;
            o.k = M.n.v > 0 ? 0.55 : 0;
            FHUD.say(M.n.v > 0 ? 'İsabet! Alevler küçüldü' : 'Yangın söndü!');
          } else FHUD.say('Su ' + Math.round(d) + ' metre uzağa düştü');
        },
      });
      M.G.push(
        GH.is('Yangının üstüne iki kez su boşalt', (M) => M.n.v <= 0, {
          yk: 1,
          n: 2,
          nb: 1,
          k: (M) => (2 - M.n.v) / 2,
          p: () => p,
          h: () => FHUD.key('gv', '“Bırak” düğmesi') + ' ile boşaltılır',
          s: (M) => 2 - M.n.v + ' / 2 isabet · ' + M.yk.n + ' boşaltma kaldı',
          r: ['Orman ekibi', 'Yerden yetişemiyoruz. Gökten bir el at kaptan!'],
        }),
      );
      M.son = ['Yamaç nefes aldı', 'Orman ekibi kasklarını sallıyor. Yarın burada fidan dikilecek.'];
    },
  },
  {
    id: 'motorsuz',
    ch: 2,
    ic: 'motorsuz',
    zor: 3,
    pay: 13500,
    pl: 'c172',
    al: ['c172'],
    ap: 0,
    gun: 0,
    name: 'Motor sustu',
    desc: 'Pervane durdu. Süzülerek piste in.',
    h: 'Önce bir titreme, sonra sessizlik. Uçak düşmez, süzülür: her yüz metre yükseklikle bir kilometreye yakın yol alırsın. Tek şansın var, acele etme, pisti kaçırma.',
    y: [
      ['İniş puanın en az 50 olsun', (M, a, L) => L.s >= 50],
      [() => 'Dokunuş ' + vsT(2.6) + ' ya da daha yumuşak', (M, a, L) => L.vs <= 2.6],
    ],
    ip: 'Burnu hafif aşağıda tut, hızını koru. Yüksek kaldıysan flap aç.',
    kur(M) {
      const a = FM.a;
      GK.air(M, M.A.x + 380 - 4300, M.A.z + M.s * 250, 0, M.A.y + 640, 42);
      a.thr = 0;
      M.W.push(() => {
        FM.a.on = false;
        FM.a.eng = Math.max(0, FM.a.eng - 0.01);
      });
      M.G.push(
        GH.land({
          t: 'Motorsuz piste in ve dur',
          r: ['Kule', 'Durumunu gördük Hasan. Bütün pist senin, rüzgâr sakin.'],
          h: () => 'Süzülüş hızın ' + UN.S(a.P.vs * 1.3) + ' civarında olsun',
          s: (M, a) => (a.gnd ? 'Frene bas ve dur' : 'Yüksekliğin ' + UN.H(Math.max(0, a.p.y - M.A.y))),
        }),
      );
      M.son = ['Sessiz iniş', 'İtfaiye pistin yanındaydı, hiç işleri olmadı. En güzeli de bu.'];
    },
  },
  {
    id: 'organ',
    ch: 2,
    ic: 'kalp',
    zor: 4,
    pay: 15000,
    pl: 'b350',
    al: ['hurkus', 'b350', 'g650'],
    ap: 0,
    lim: 200,
    name: 'Kalp nakli',
    desc: 'Soğuk kutuda bir kalp var. Saat işliyor.',
    h: 'Ameliyathane hazır, hasta uyutuldu. Kutunun içindeki kalbi zamanında yetiştirmen gerek. Hızlı gel ama son yaklaşmada mutlaka yavaşla; geç kalmak kadar pas geçmek de vakit kaybettirir.',
    y: [
      ['Süre dolmadan 50 saniye önce dur', (M) => M.t < 150],
      ['İniş puanın en az 65 olsun', (M, a, L) => L.s >= 65],
    ],
    ip: 'Pistten altı kilometre önce gazı kısmaya başla.',
    kur(M) {
      const u = -9000,
        x = M.A.x + u,
        z = M.A.z + M.s * 1500;
      let y = 0;
      for (let i = 0; i < 9; i++) y = Math.max(y, GK.top(lerp(x, M.A.x, i / 9), lerp(z, M.A.z, i / 9), 500));
      GK.air(M, x, z, 0, Math.max(M.A.y + 620, Math.min(y + 150, M.A.y + 900)), Math.min(120, FM.a.P.vmax * 0.7));
      M.G.push(GH.land({ t: 'Süre dolmadan in ve dur', r: ['Hastane', 'Ambulans pist başında. Seni bekliyoruz kaptan.'] }));
      M.son = ['Kalp yetişti', 'Üç saat sonra hastaneden tek cümle geldi: “Atıyor.”'];
    },
  },
  {
    id: 'firtina',
    ch: 2,
    ic: 'firtina',
    zor: 4,
    pay: 16500,
    pl: 'b350',
    al: HEPSI,
    ap: 0,
    wx: 'firtina',
    name: 'Fırtınada iniş',
    desc: 'Yağmur, şimşek, savrulan kanatlar. Pist orada.',
    h: 'Meydan kapanmak üzere ve son uçak sensin. Kanatlar savrulacak; her sarsıntıya küçük, sakin bir düzeltmeyle cevap ver. Büyük hareketler fırtınanın işine yarar.',
    y: [
      ['Orta hattan en çok 14 metre sap', (M, a, L) => L.cl <= 14],
      ['İniş puanın en az 65 olsun', (M, a, L) => L.s >= 65],
    ],
    ip: 'Biraz hızlı gel, rüzgâr hamlesi hızını çalabilir.',
    kur(M) {
      GK.fin(M, 4800, 0);
      M.G.push(GH.land({ r: ['Kule', 'Rüzgâr ' + FM.wtxt() + ' ve hamleli. Karar senin, pist açık.'] }));
      M.son = ['Fırtınadan önce değil, içinden', 'Kuledekiler çayı tazeledi: “Bir bardak da Hasan’a.”'];
    },
  },
  {
    id: 'rehber',
    ch: 2,
    ic: 'rehber',
    zor: 3,
    pay: 14250,
    pl: 'c172',
    al: ['c172', 'hurkus'],
    tod: 'aksam',
    gor: 1,
    name: 'Yolunu kaybeden',
    desc: 'Kaybolan öğrenciyi bul, eve getir.',
    h: 'Bir öğrenci pusulasını yitirmiş, hava kararıyor. Yanına git, kanatlarını iki yana sallayarak “beni izle” de, sonra onu piste kadar getir. Çok hızlanırsan seni kaybeder.',
    y: [
      ['Öğrenci senden 700 metreden fazla kopmasın', (M) => M.n.uz < 700],
      ['Beş dakikada getir', (M) => M.t < 300],
    ],
    ip: () => 'Öğrencinin uçağı en çok ' + UN.S(64) + ' yapar. Gazı kıs, arada arkana bak.',
    kur(M) {
      const A = M.A,
        c = GK.pt(M, 6800, 1500, 330),
        y = Math.max(c.y, GK.top(c.x, c.z, 900) + 120),
        o = GK.plane(M, 'c172'),
        N = 260,
        R = new Float32Array(N * 3),
        T1 = new GX.T.Vector3();
      let k = 0,
        ts = 0,
        fol = 0,
        th = 0;
      GK.air(M, A.x + 3000, c.z, 0, Math.max(y, GK.top(A.x + 4500, c.z, 1700) + 110));
      M.n.uz = 0;
      M.W.push((dt) => {
        ts += dt;
        if (ts > 0.25) {
          ts = 0;
          k = (k + 1) % N;
          R.set([FM.a.p.x, FM.a.p.y, FM.a.p.z], k * 3);
        }
        if (!fol) {
          th += dt * 0.07;
          T1.set(c.x + Math.cos(th) * 600, y, c.z + Math.sin(th) * 600);
          o.h = th + Math.PI / 2;
          o.b = 0.3;
          o.p.copy(T1);
        } else {
          const j = ((k - 22 + N) % N) * 3;
          T1.set(R[j], R[j + 1], R[j + 2]).sub(o.p);
          const d = T1.length(),
            h = Math.atan2(T1.z, T1.x),
            v = clamp(d * 0.35 + 20, 34, 64),
            dh = clamp(wrap(h - o.h), -0.5 * dt, 0.5 * dt);
          o.h = wrap(o.h + dh);
          o.b = lerp(o.b, clamp((dh / Math.max(dt, 1e-3)) * 1.2, -0.7, 0.7), damp(2, dt));
          o.p.x += Math.cos(o.h) * v * dt;
          o.p.z += Math.sin(o.h) * v * dt;
          o.p.y += clamp(T1.y, -4 * dt, 4 * dt);
          o.p.y = Math.max(o.p.y, FW.ground(o.p.x, o.p.z) + 40);
          M.n.uz = Math.max(M.n.uz, o.p.distanceTo(FM.a.p));
        }
        o.put();
      });
      M.F.push(() => (fol && o.p.distanceTo(FM.a.p) > 1500 ? 'Öğrenci seni gözden kaybetti' : o.p.distanceTo(FM.a.p) < 11 ? 'Öğrencinin uçağına çarptın' : ''));
      const ev = new GX.T.Vector3(A.x + 380, A.y + 200, A.z);
      M.G.push(
        GH.is('Kaybolan uçağı bul, yanına yaklaş', (M, a) => o.p.distanceTo(a.p) < 330, {
          p: () => o.p,
          r: ['Öğrenci', 'Neredeyim bilmiyorum, her yer birbirine benziyor…'],
        }),
        GH.rock({ r: ['Kule', 'Seni gördü. Kanatlarını salla, peşine takılsın.'] }),
        GH.is('Öğrenciyi meydana getir', (M, a) => Math.hypot(a.p.x - ev.x, a.p.z - ev.z) < 900 && o.p.distanceTo(a.p) < 1100, {
          p: () => ev,
          on: () => {
            fol = 1;
            for (let i = 0; i < N; i++) R.set([FM.a.p.x, FM.a.p.y, FM.a.p.z], i * 3);
          },
          s: (M, a) => 'Öğrenci ' + UN.D(o.p.distanceTo(a.p)) + ' arkanda',
          r: ['Öğrenci', 'Seni izliyorum abi. Lütfen çok hızlanma.'],
        }),
      );
      M.son = ['İki uçak, tek pist', 'Öğrenci indikten sonra uzun uzun sarıldı. Bir gün o da birini getirecek.'];
    },
  },
  {
    id: 'dagkurtar',
    ch: 2,
    ic: 'arama',
    zor: 3,
    pay: 15000,
    pl: 'gokbey',
    al: ['r44', 'gokbey', 'atak'],
    ap: 0,
    wx: 'sakin',
    name: 'Dağda kalan iki kişi',
    desc: 'Helikopterle dumanı bul, üstünde asılı kal, eve getir.',
    h: 'İki yürüyüşçü yolunu kaybetti ve turuncu duman yaktı. Düzlük küçük, uçak inemez. Alçal, üstlerinde kıpırdamadan dur, onları al ve H işaretine dön.',
    y: [
      ['Dört dakikada tamamla', (M) => M.t < 240],
      ['İniş puanın en az 70 olsun', (M, a, L) => L.s >= 70],
    ],
    ip: 'Dumana yaklaşırken lövyeyi erkenden geri çek. Gaz ortadayken yüksekliğin sabit kalır.',
    kur(M) {
      GK.rwy();
      const p = GK.land(M, 2600, [900, 700, 1200, -900, -1200, 500]),
        H = FP.hpad(M.A),
        h = new GX.T.Vector3(H.x, M.A.y, H.z);
      GK.target(M, p, 40);
      GK.smoke(M, p.clone().add({ x: 34, y: 0, z: 0 }), '#e8701a', 150, 22);
      M.G.push(
        GH.is('Gazı ortanın üstüne it, havalan', (M, a) => !a.gnd && a.agl > 8, { r: ['Kurtarma', 'İki kişi seni bekliyor kaptan. Turuncu dumana uç.'] }),
        GH.to('Turuncu dumana uç', p, 160, { r: ['Yürüyüşçüler', 'Sesini duyduk! Buradayız, el sallıyoruz!'] }),
        GH.hold('Çemberin üstünde alçal ve dur', (M, a) => Math.hypot(a.p.x - p.x, a.p.z - p.z) < 40 && a.p.y - p.y < 26 && a.spd < 5, 6, {
          yum: 1,
          p: () => p,
          s: (M, a) => (Math.hypot(a.p.x - p.x, a.p.z - p.z) >= 40 ? 'Çemberin üstüne gel' : a.p.y - p.y >= 26 ? 'Alçal' : 'Yavaşla'),
        }),
        GH.land({ t: 'H işaretine dön ve in', p: () => h, r: ['Kurtarma', 'İkisi de içeride. Eve dön.'] }),
      );
      M.son = ['İkisi de evde', 'Termostaki son çayı sana bıraktılar. Hâlâ sıcaktı.'];
    },
  },
  // ===== 4. Kaptan koltuğu
  {
    id: 'agir',
    ch: 3,
    ic: 'dev',
    zor: 3,
    pay: 15000,
    pl: 'b744',
    al: ['b744', 'a380'],
    fit: { fuel: 50, load: 70 },
    ap: 0,
    name: 'Ağır kalkış',
    desc: '300 tonluk 747’yi pist bitmeden kaldır.',
    h: 'Okyanus aşırı sefer: depolar dolu, ambar dolu, üst kat dolu. Dört motor tam güce çıkacak ama uçak acele etmez. Bekle, hız gelsin, sonra kararlı bir çekiş.',
    y: [
      ['Yatışın 15 dereceyi geçmesin', (M) => M.bm < 15],
      ['Pistin bitmesine 350 metre kala havalan', (M) => M.n.kx < M.A.L - 350],
    ],
    ip: 'Tam gazla başla, erken çekme: burun kalkar ama uçak kalkmaz.',
    kur(M) {
      GK.rwy();
      M.n.kx = 1e9;
      M.W.push(() => {
        if (M.n.kx > 1e8 && !FM.a.gnd && FM.a.agl > 2) M.n.kx = FM.a.p.x - M.A.x;
      });
      M.F.push(() => (M.n.kx > 1e8 && FM.a.p.x > M.A.x + M.A.L + 60 ? 'Pist bitti, uçak hâlâ yerde' : ''));
      M.G.push(
        GH.takeoff({
          s: (M, a) => UN.S(a.V) + ' · ' + Math.max(0, Math.round(M.A.x + M.A.L - a.p.x)) + ' m pist kaldı',
          r: ['Kule', 'Ağır kalkış, pist senin. Rüzgâr hafif, yol açık.'],
        }),
        GH.is('İniş takımını topla', (M, a) => a.gearT < 0.5, {
          oto: { g: 0 },
          h: () => FHUD.key('gear', TL('GEAR') + ' düğmesi'),
          r: ['İkinci pilot', 'Pozitif tırmanış, takım yukarı.'],
        }),
        GH.climb(450, { r: ['İkinci pilot', 'Güzel tırmanıyor. Flapları kademe kademe toplayabiliriz.'] }),
      );
      M.son = ['300 ton havada', 'Üst kattaki bir çocuk pencereden bağırdı: “Ev küçücük oldu!”'];
    },
  },
  {
    id: 'yakit',
    ch: 3,
    ic: 'yakit',
    zor: 3,
    pay: 13500,
    pl: 'b350',
    al: ['b350'],
    name: 'Tutumlu kaptan',
    desc: 'Dört kapı, tek damla israf yok.',
    h: 'Şirket yakıt faturasını masaya koydu ve herkes sana baktı. Kapılardan geçerken gazı akıllı kullan: motor en çok, sen acele ettiğinde içer.',
    y: [
      [() => 'En çok ' + fmt(GV.yk0 * 0.75) + ' kg yak', (M, a) => M.n.y() <= GV.yk0 * 0.75],
      [() => 'En çok ' + fmt(GV.yk0 * 0.5) + ' kg yak', (M, a) => M.n.y() <= GV.yk0 * 0.5],
    ],
    ip: 'Yarım gaz çoğu zaman yeter. Alçalırken gazı iyice kıs.',
    kur(M) {
      const P = GK.path(M, [
        [2600, 1700, 360],
        [6000, 1900, 400],
        [9000, 3500, 400],
        [10900, 6500, 360],
      ]);
      GK.air(M, P[0].x - 2800, P[0].z, 0, Math.max(P[0].y, GK.top(P[0].x - 1400, P[0].z, 1400) + 120), 95);
      const f0 = FM.a.fu;
      M.n.y = () => f0 - FM.a.fu;
      M.F.push(() => (M.n.y() > GV.yk0 ? 'Yakıt bütçesi aşıldı' : ''));
      M.G.push(
        GH.rings(M, 'Az yakıtla dört kapıdan geç', P, {
          R: 190,
          r: ['Operasyon', 'Bütçen ' + fmt(GV.yk0) + ' kilo kaptan. Gözümüz göstergede.'],
          s: (M) => M.n.y().toFixed(1).replace('.', ',') + ' / ' + GV.yk0 + ' kg yakıldı',
        }),
      );
      M.son = ['Muhasebe alkışlıyor', 'Bu ay panoda senin fotoğrafın var. Altında yalnızca bir rakam yazıyor.'];
    },
  },
  {
    id: 'denetim',
    ch: 3,
    ic: 'direk',
    zor: 3,
    pay: 13500,
    pl: 'hurkus',
    al: KUCUK,
    gor: 1,
    name: 'Hat denetimi',
    desc: 'Yedi elektrik direğini alçaktan kontrol et.',
    h: 'Fırtınadan sonra hattın her direği tek tek görülmeli. Kamera kanat altında; direğin yanından alçak geç, yüksekten bakınca izolatörler seçilmiyor.',
    y: [
      ['İlk direkten sonra 260 metrenin üstüne çıkma', (M) => (M.n.mx || 0) < 260],
      ['Üç dakikada bitir', (M) => M.t < 180],
    ],
    ip: 'Direğin tam üstünden değil, yanından geç. Yükseklik yerden 180 metrenin altında olsun.',
    kur(M) {
      const T = GX.T,
        L = [2900, 4100, 5300, 6500, 7700, 8900, 10100].map((u, i) => ({ g: GK.land(M, u, i % 2 ? [900, 700, 500, 350, -700] : [650, 500, 800, 350, -600]) })),
        c = (x, y, z, h, r) => new T.CylinderGeometry(r * 0.5, r, h, 5).translate(x, y, z),
        G = TR.merge([
          ...[-1, 1].flatMap((x) => [-1, 1].map((z) => [c(x * 2.2, 21, z * 2.2, 42, 0.5), '#b9c0c4'])),
          ...[24, 32, 40].map((y) => [new T.BoxGeometry(1.2, 1, 24 - y * 0.2).translate(0, y, 0), '#9aa3a8']),
          [new T.BoxGeometry(5, 1, 5).translate(0, 12, 0), '#9aa3a8'],
          [new T.BoxGeometry(3, 5, 3).translate(0, 44, 0), '#c8202f'],
        ]),
        mt = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
      for (const q of L) {
        const m = GK.add(M, new T.Mesh(G, mt));
        m.position.copy(q.g);
        m.position.y -= 1;
        q.p = q.g.clone();
        q.p.y += 60;
        q.s = GK.glow(M, '#ff3020', 12, { x: q.g.x, y: q.g.y + 48, z: q.g.z });
      }
      M.W.push(() => {
        for (const q of L) {
          q.s.visible = q.ok ? true : GX.time % 1 < 0.5;
        }
      });
      const s = L[0].g;
      let y = 0;
      for (let i = 0; i < 9; i++) y = Math.max(y, GK.top(s.x - 2300 + i * 280, s.z, 200));
      GK.air(M, s.x - 2300, s.z, 0, y + 100, 72);
      M.G.push(
        GH.near(
          'Direklerin yanından alçak geç',
          L,
          (M, a, q) => {
            if (Math.hypot(a.p.x - q.g.x, a.p.z - q.g.z) < 150 && a.p.y - q.g.y < 180) {
              q.ok = 1;
              q.s.material.color.set('#4dff9a');
              M.n.bas = 1;
              GV.flash();
            }
            if (M.n.bas) M.n.mx = Math.max(M.n.mx || 0, a.agl);
          },
          { r: ['Şebeke', 'Kamera açık. Direkleri sırayla görelim.'], s: (M, a) => 'Yerden ' + UN.H(Math.max(0, a.agl)) + (a.agl > 180 ? ' · alçal' : '') },
        ),
      );
      M.son = ['Hat sağlam', 'Bir direkte leylek yuvası bulundu. Rapora o da yazıldı, korunacak.'];
    },
  },
  {
    id: 'sinav',
    ch: 3,
    ic: 'sinav',
    zor: 3,
    pay: 15000,
    pl: 'b350',
    al: ['b350', 'hurkus', 'g650', 'b738'],
    ap: 0,
    name: 'Kaptanlık sınavı',
    desc: 'Yandaki müfettiş sırayla altı emir verecek.',
    h: 'Müfettişin yüzü taş gibi, elinde bir form ve ucu açılmış bir kurşun kalem var. Her emir için bir dakikan olacak. Sakin ol, sırayla yap, göz ucuyla kalemi izleme.',
    y: [
      ['Yatışın 40 dereceyi geçmesin', (M) => M.bm < 40],
      ['Üç dakikada bitir', (M) => M.t < 180],
    ],
    ip: 'Önce emri bitir, sonra ince ayar yap. Aynı anda iki şeyi değiştirme.',
    kur(M) {
      const p = GK.pt(M, 600, 1900, 700),
        a = FM.a;
      GK.air(M, p.x, p.z, 0, Math.max(p.y, GK.top(p.x + 1500, p.z, 2600) + 330), clamp(a.P.vmax * 0.55, a.P.vs * 1.6, 130));
      const H = shuffle([90, 180, 270, 0].filter((d) => d !== 90)).slice(0, 2),
        v1 = clamp(a.P.vmax * 0.62, a.P.vs * 1.8, 140),
        v2 = a.P.vs * 1.5,
        nm = { 0: 'kuzeye (000°)', 180: 'güneye (180°)', 270: 'batıya (270°)' },
        lim = (g) => {
          const on = g.on;
          g.on = (M, a) => {
            M.n.t0 = M.t;
            if (on) on(M, a);
          };
          const s = g.s;
          g.s = (M, a) => (s ? s(M, a) + ' · ' : '') + Math.max(0, Math.ceil(60 - (M.t - M.n.t0))) + ' sn';
          return g;
        },
        hdg = (d) =>
          GH.hold('Burnunu ' + nm[d] + ' çevir', (M, a) => hdOff(a, d) < 0.2 && Math.abs(a.bank) < 0.35, 2, {
            r: ['Müfettiş', 'Yönümüz ' + nm[d] + ' lütfen.'],
            s: (M, a) => 'Yönün ' + String(Math.round(hdgN(a.hdg)) % 360).padStart(3, '0') + '°',
          });
      let y0 = 0;
      const L = [
        hdg(H[0]),
        GH.is(() => UN.H(120) + ' yüksel', (M, a) => a.p.y > y0 + 120, {
          on: (M, a) => (y0 = a.p.y),
          k: (M, a) => (a.p.y - y0) / 120,
          s: (M, a) => '+' + UN.H(Math.max(0, a.p.y - y0)),
          r: ['Müfettiş', 'Bulunduğunuz yükseklikten biraz yukarı çıkalım.'],
        }),
        GH.hold(() => 'Hızını ' + UN.S(v1) + ' civarına getir', (M, a) => Math.abs(a.V - v1) < 9, 3, {
          r: ['Müfettiş', 'Hız ' + UN.S(v1) + '. Tam olsun.'],
          s: (M, a) => 'Hızın ' + UN.S(a.V),
        }),
        hdg(H[1]),
        GH.hold(() => UN.S(v2) + ' altına yavaşla, flapı bir kademe aç', (M, a) => a.V < v2 && a.flapT > 0.2, 2, {
          oto: { f: 0.35 },
          r: ['Müfettiş', 'Yaklaşma için hazırlanın.'],
          s: (M, a) => 'Hızın ' + UN.S(a.V),
        }),
      ];
      L.push(
        a.P.fix
          ? GH.is('Flapı topla', (M, a) => a.flapT < 0.1, { oto: { f: 0 }, r: ['Müfettiş', 'Pas geçiyoruz, uçağı temizleyin.'] })
          : GH.is('İniş takımını indir', (M, a) => a.gearT > 0.5 && a.gear > 0.9, {
              oto: { g: 1 },
              h: () => FHUD.key('gear', TL('GEAR') + ' düğmesi'),
              r: ['Müfettiş', 'Ve son olarak: takım aşağı.'],
            }),
      );
      M.F.push(() => (M.t - (M.n.t0 || 0) > 60 ? 'Emri zamanında yerine getiremedin' : ''));
      M.G.push(...L.map(lim));
      M.son = ['Dördüncü şerit', 'Müfettiş kalemini cebine koydu ve ilk kez gülümsedi: “Tebrikler Kaptan.”'];
    },
  },
  {
    id: 'vip',
    ch: 3,
    ic: 'yildiz',
    zor: 4,
    pay: 18000,
    pl: 'g650',
    al: ['g650'],
    ap: 0,
    name: 'Kadife iniş',
    desc: 'Gulfstream’le, uyuyan bir bebeği uyandırmadan in.',
    h: 'Arkada yeni doğmuş bir bebek var ve annesi üç gecedir uyumamış. İkisi de şimdi uyuyor. Kabin memuru sana yalnızca parmağını dudağına götürerek bakıyor.',
    y: [
      ['Yolcu rahatlığı en az %88', (M, a) => a.comp >= 88],
      [() => 'Dokunuş ' + vsT(1.6) + ' ya da daha yumuşak', (M, a, L) => L.vs <= 1.6],
    ],
    ip: 'Son otuz metrede gazı yavaşça kes ve burnu çok az kaldırıp bekle.',
    kur(M) {
      GK.fin(M, 6500, 0);
      M.F.push(() => (FM.a.comp < 45 ? 'Bebek uyandı, kabin karıştı' : ''));
      M.G.push(
        GH.land({ t: 'Kimseyi uyandırmadan in', s: (M, a) => 'Rahatlık %' + Math.round(a.comp), r: ['Kabin', 'İkisi de uyuyor kaptan. Tekerler değsin, kimse duymasın.'] }),
      );
      M.son = ['Şşşt…', 'Bebek uyanmadı. Annesi inerken kulağına fısıldadı: “Teşekkür ederim.”'];
    },
  },
  {
    id: 'pasgec',
    ch: 3,
    ic: 'pasgec',
    zor: 4,
    pay: 18000,
    pl: 'b738',
    al: ['b738', 'g650', 'b350'],
    ap: 0,
    name: 'Pas geç!',
    desc: 'Pistte araç var. İnmek yok, yeniden tırman.',
    h: 'Her şey yolunda gidiyor, fazla yolunda. Kule bir an sustu mu, iyi bir kaptan elini gaz kollarında tutar. “Pas geç” duyduğunda düşünme: tam gaz, burun yukarı, takım yukarı.',
    y: [
      ['Yerden 25 metrenin altına inme', (M) => M.lo > 25],
      ['Emirden sonra 45 saniyede 400 metreye çık', (M) => M.n.sn < 45],
    ],
    ip: 'Kule konuşur konuşmaz gazı sonuna kadar aç.',
    kur(M) {
      GK.fin(M, 3600, 0);
      M.n.t0 = 1e9;
      M.F.push(() => (M.n.t0 < 1e8 && !M.n.up && M.t - M.n.t0 > 12 ? 'Geç kaldın, araç hâlâ pistteydi' : M.td.length ? 'Piste değdin, pistte araç vardı' : ''));
      M.G.push(
        GH.is('Yaklaşmaya devam et', (M, a) => a.agl < 85, {
          p: (M) => M.lp || (M.lp = new GX.T.Vector3(M.A.x + 380, M.A.y, M.A.z)),
          s: (M, a) => 'Yerden ' + UN.H(Math.max(0, a.agl)),
          r: ['Kule', 'Pist 09, yaklaşmaya devam.'],
        }),
        GH.is('PAS GEÇ: tam gaz, tırman', (M, a) => (M.n.up = a.thr > 0.85 && a.v.y > 2.5), {
          on: (M) => {
            M.n.t0 = M.t;
            AU.beep();
          },
          s: (M) => Math.max(0, 12 - Math.round(M.t - M.n.t0)) + ' sn',
          r: ['Kule', 'Pas geç, pas geç! Pistte araç var, hemen tırman!'],
        }),
        GH.is('İniş takımını topla', (M, a) => a.gearT < 0.5, { oto: { g: 0 }, h: () => FHUD.key('gear', TL('GEAR') + ' düğmesi') }),
        GH.climb(400, {
          r: ['Kule', 'Pas geçişin görüldü. Dört yüz metreye tırman, özür dileriz.'],
          f: (M, a) => {
            M.n.sn = M.t - M.n.t0;
            return a.p.y - M.A.y > 400;
          },
        }),
      );
      M.son = ['Doğru karar', 'Pisti geçen, yolunu şaşırmış bir çim biçme aracıymış. Şoförü sana çiçek yolladı.'];
    },
  },
  {
    id: 'tarife',
    ch: 3,
    ic: 'tarife',
    zor: 4,
    pay: 22500,
    pl: 'b738',
    al: ['b738', 'g650', 'b744', 'a380'],
    gun: 0,
    name: 'Tarifeli sefer',
    desc: 'İki şehir arası, 189 yolcu, kalkış saati belli.',
    h: 'Gerçek kaptanlık bu: kalk, tırman, yolcuyu sarsmadan götür, öbür meydana zamanında in. Yolda otopilotu kullanabilirsin; iniş ustalığı ise yine senden sorulur.',
    y: [
      ['Yolcu rahatlığı en az %75', (M, a) => a.comp >= 75],
      ['İniş puanın en az 70 olsun', (M, a, L) => L.s >= 70],
    ],
    ip: () => 'Havalandıktan sonra otopilotu aç (' + FHUD.key('ap', TL('A/P')) + '), son yaklaşmada istersen kumandayı al.',
    kur(M) {
      M.D = M.B;
      FM.dest = M.B;
      GK.rwy();
      M.lim = Math.round((Math.hypot(M.B.x - M.A.x, M.B.z - M.A.z) / 85 + 720) / 30) * 30;
      M.G.push(
        GH.takeoff({ r: ['Kabin', 'Kabin hazır kaptan, 189 yolcu ve iki kedi.'] }),
        GH.climb(500, { r: ['Kule', 'İyi uçuşlar. Yol boyunca hava açık.'] }),
        GH.land({
          t: () => M.B.name.replace(' Havalimanı', '') + ' meydanına in ve dur',
          s: (M, a) => 'Rahatlık %' + Math.round(a.comp),
          h: () => 'Otopilot seni oraya götürebilir: ' + FHUD.key('ap', TL('A/P') + ' düğmesi'),
          r: ['Kabin', 'İkram servisine başlıyoruz kaptan.'],
        }),
      );
      M.son = ['Tam zamanında', 'Kapılar açıldı, bekleyenler el salladı. İki kedi de iyi.'];
    },
  },
  // ===== 5. Jet çağı
  {
    id: 'alcak',
    ch: 4,
    ic: 'alcak',
    zor: 3,
    pay: 16500,
    pl: 'hurkus',
    al: HEPSI,
    ap: 0,
    gor: 1,
    name: 'Alçak geçiş',
    desc: 'Pistin üstünden, yerden 30 metre altında geç.',
    h: 'Filo sıraya dizilmiş, gözler pistte. Pist boyunca dümdüz ve alçak uç, tekerler yere değmesin. Sonunda burnu kaldır, gökyüzü senin.',
    y: [
      ['En alçak noktan 14 metrenin altında olsun', (M) => M.n.en < 14],
      [() => 'Geçerken ' + UN.S(100) + ' üstünde ol', (M) => M.n.hz >= 100],
    ],
    ip: 'Pistten çok önce alçal, pistin başına düz ve hizalı gir.',
    kur(M) {
      const A = M.A;
      GK.air(M, A.x - 4200, A.z, 0, Math.max(A.y + 230, GK.top(A.x - 3200, A.z, 1200) + 90), clamp(FM.a.P.vmax * 0.7, FM.a.P.vs * 1.7, 150));
      M.n.d = 0;
      M.n.en = 1e9;
      M.n.hz = 0;
      M.F.push(() => (M.td.length ? 'Piste değdin, bu bir alçak geçişti' : ''));
      M.G.push(
        GH.is(
          'Pist üstünde alçak uç (en az 1.000 m)',
          (M, a, dt) => {
            const u = a.p.x - A.x,
              ok = u > -150 && u < A.L + 150 && Math.abs(a.p.z - A.z) < 45 && a.agl < 30;
            if (ok) {
              M.n.d += Math.abs(a.v.x) * dt;
              M.n.en = Math.min(M.n.en, a.agl);
              M.n.hz = Math.max(M.n.hz, a.V);
            } else if (M.n.d < 1000) M.n.d = 0;
            M.n.ok = ok;
            return M.n.d >= 1000;
          },
          {
            k: (M) => M.n.d / 1000,
            s: (M, a) => (M.n.ok ? Math.round(M.n.d) + ' / 1.000 m' : 'Yerden ' + UN.H(Math.max(0, a.agl)) + ' · ' + UN.H(30) + ' altına in'),
            p: () => GV.M.bp || (GV.M.bp = new GX.T.Vector3(A.x + 200, A.y + 20, A.z)),
            r: ['Filo', 'Alçak geçiş serbest. Hepimiz dışarıdayız, bizi mahcup etme.'],
          },
        ),
        GH.climb(350, { r: ['Filo', 'Şapkalar uçtu! Şimdi yukarı.'] }),
      );
      M.son = ['Şapkalar havada', 'Pistin kenarında üç şapka ve bir çay bardağı aranıyor.'];
    },
  },
  {
    id: 'tunel',
    ch: 4,
    ic: 'tunel',
    ozel: 1, // her zaman açık
    zor: 4,
    pay: 36000,
    pl: 'f16',
    al: ['f16', 'hurkus', 'c172', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    name: 'Tünel geçişi',
    desc: 'F-16 ile iki dağ tünelinin içinden uç.',
    h: 'Karayolları iki tünelin üst boşluğunu senin için ayırdı. Kemer 42 metre geniş, F-16’nın kanadı 10 metre. Trafik altından akmaya devam ediyor; sürücüler hâlâ bunun şaka olduğunu sanıyor.',
    y: [
      ['Hiç halka kaçırma', (M) => !M.kacan],
      [() => 'Tünelleri ' + UN.S(FM.a && !FM.a.P.ab ? 60 : 180) + ' üstünde geç', (M) => M.n.hz >= (FM.a.P.ab ? 180 : 60)],
    ],
    ip: 'Tünele uzaktan hizalan. İçeride kolu bırak, uçak kendini düz tutar; gözün hep çıkıştaki ışıkta olsun.',
    kur(M) {
      const R = TN.rota(),
        v = clamp(FM.a.P.vmax * 0.5, FM.a.P.vs * 1.6, 165);
      M.n.hz = 1e9;
      GK.air(M, R.s.x, R.s.z, R.h, R.s.y, v);
      M.G.push(
        GH.rings(M, 'Halkalarla ilk tünele hizalan', R.A, { R: 62, kac: 1, r: ['Karayolları', 'Kaptan, tünel senin. Tabelada 110 yazıyor ama ona takılma.'] }),
        GH.tunel(R.a, { r: ['Filo', 'Kemerin ortasını tut. Nefes al, içeri gir.'] }),
        GH.rings(M, 'İkinci tünele dön', R.B, { R: 95, kac: 1, r: ['Sürücü', 'Alo, trafik radyosu mu? Az önce arabamı bir uçak solladı.'] }),
        GH.tunel(R.b, { r: ['Karayolları', 'İkinci tünel de boş. Bu sefer kamera kaydediyor.'] }),
        GH.climb(Math.ceil((R.b.y - M.A.y + 450) / 100) * 100, { r: ['Filo', 'Çıktın! Şimdi gökyüzüne.'] }),
      );
      M.son = ['Tünelin ucundaki ışık sendin', 'Radyolar bütün akşam “tünelden geçen uçağı” konuştu.'];
    },
  },
  {
    id: 'dikey',
    ch: 4,
    ic: 'dikey',
    zor: 3,
    pay: 18000,
    pl: 'f16',
    al: ['f16', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    name: 'Göğe fırla',
    desc: '25 saniyede 2.500 metre yüksel.',
    h: 'İlk kez bir F-16’nın içindesin. İtkisi ağırlığından büyük; burnu göğe dikince bile hızlanır. Önce düzde hız topla, sonra kolu çek ve art yakıcıya güven.',
    y: [
      ['25 saniyede 3.200 metre yüksel', (M) => M.n.mx >= 3200],
      ['Bir dakikada tamamla', (M) => M.t < 60],
    ],
    ip: 'Gazı sonuna kadar aç: art yakıcı yanmadan bu tırmanış olmaz.',
    kur(M) {
      const p = GK.pt(M, 0, 1200, 500),
        H = new Float32Array(110);
      GK.air(M, p.x, p.z, 0, Math.max(p.y, GK.top(p.x + 2000, p.z, 2600) + 200), 190);
      let k = 0,
        ts = 0;
      H.fill(1e9);
      M.n.mx = 0;
      M.G.push(
        GH.is(
          () => '25 saniye içinde ' + UN.H(2500) + ' yüksel',
          (M, a, dt) => {
            ts += dt;
            while (ts > 0.25) {
              ts -= 0.25;
              k = (k + 1) % 100;
              H[k] = a.p.y;
            }
            let lo = 1e9;
            for (let i = 0; i < 100; i++) lo = Math.min(lo, H[i]);
            M.n.g = lo > 1e8 ? 0 : a.p.y - lo;
            M.n.mx = Math.max(M.n.mx, M.n.g);
            // ikinci yıldız için tırmanış sürerken bekle
            return M.n.mx >= 3200 || (M.n.mx >= 2500 && (a.v.y < 40 || M.n.g < M.n.mx - 30));
          },
          {
            k: (M) => M.n.g / 2500,
            s: (M) => UN.H(Math.max(0, M.n.g || 0)) + ' / ' + UN.H(2500),
            h: 'Tam gaz, sonra kolu çek ve bırakma. Sırtüstü dönmeden kolu gevşet',
            r: ['Filo', 'Art yakıcı serbest. Göster bakalım.'],
          },
        ),
      );
      M.son = ['Kulakların tıkandı mı?', 'Yer mürettebatı yukarı baktı, sen çoktan nokta olmuştun.'];
    },
  },
  {
    id: 'ses',
    ch: 4,
    ic: 'ses',
    zor: 3,
    pay: 19500,
    pl: 'f16',
    al: ['f16', 'hurjet', 'kaan'],
    gor: 1,
    name: 'Ses duvarı',
    desc: 'Mach 1’i geç ve orada kal.',
    h: 'Bir zamanlar pilotlar bunun gerçek bir duvar olduğunu sanırdı. Kanatlarında buhar konisi göreceksin, sonra garip bir sessizlik: kendi sesin arkanda kaldı.',
    y: [
      ['Mach 1,2’yi gör', (M) => FM.mMax >= 1.2],
      ['Bir dakikada tamamla', (M) => M.t < 60],
    ],
    ip: 'Düz uç, gazı sonuna kadar aç. Hafif alçalış işi hızlandırır.',
    kur(M) {
      const p = GK.pt(M, -4000, 1500, 4200);
      GK.air(M, p.x, p.z, 0, Math.max(p.y, 4200), 230);
      M.G.push(
        GH.is('Ses hızını geç (Mach 1,02)', (M, a) => a.M > 1.02, {
          k: (M, a) => a.M / 1.02,
          s: (M, a) => 'Mach ' + a.M.toFixed(2).replace('.', ','),
          r: ['Kule', 'Bölge boş, ses hızı serbest.'],
        }),
        GH.hold('Ses hızının üstünde kal', (M, a) => a.M > 1.05, 20, {
          on: () => {
            AU.boom();
            GM.shake = 1.2;
          },
          s: (M, a) => 'Mach ' + a.M.toFixed(2).replace('.', ','),
          r: ['Kule', 'Gümbürtüyü duyduk! Camlar yerinde, devam.'],
        }),
      );
      M.son = ['Kendi sesini geçtin', 'Aşağıda bir köpek havladı, iki komşu balkona çıktı. Sen çoktan gitmiştin.'];
    },
  },
  {
    id: 'irtifa',
    ch: 4,
    ic: 'dag',
    zor: 4,
    pay: 21000,
    pl: 'f16',
    al: ['f16', 'g650', 'hurjet', 'kaan'],
    lim: 240,
    name: 'İrtifa denemesi',
    desc: 'Pistten 9.000 metreye, dört dakikadan önce.',
    h: 'Pist başında kronometre çalışıyor. Hızlan, kaldır, takımı topla ve göğe bak. Yukarıda hava incelir; burnu fazla dikersen uçak nefessiz kalır.',
    y: [
      ['130 saniyede çık', (M) => M.t < 130],
      ['112 saniyede çık', (M) => M.t < 112],
    ],
    ip: 'Önce hız topla, sonra dik tırman. Hız düşerse burnu biraz indir.',
    kur(M) {
      GK.rwy();
      M.G.push(
        GH.takeoff({ r: ['Hakem', 'Kronometre çalışıyor. Art yakıcı serbest.'] }),
        GH.is('İniş takımını topla', (M, a) => a.gearT < 0.5, { oto: { g: 0 }, h: () => FHUD.key('gear', TL('GEAR') + ' düğmesi') }),
        GH.is(
          () => UN.H(9000) + ' yüksekliğe çık',
          (M, a) => a.p.y > 9000,
          { k: (M, a) => a.p.y / 9000, s: (M, a) => UN.H(a.p.y) + ' · ' + UN.S(a.V), r: ['Hakem', 'Takım yukarıda, tırmanış başladı.'] },
        ),
      );
      M.son = ['Gökyüzü koyulaştı', 'Dokuz kilometre yukarıda mavi başka bir mavi. Kronometreyi kimse durdurmak istemedi.'];
    },
  },
  {
    id: 'hiz',
    ch: 4,
    ic: 'rekor',
    zor: 4,
    pay: 22500,
    pl: 'f16',
    al: ['f16', 'hurjet', 'kaan'],
    lim: 200,
    gor: 1,
    name: 'Hız rekoru',
    desc: () => 'İnce havada ' + UN.S(1500 / 3.6) + ' hıza ulaş.',
    h: 'Yüksekte hava seyrek, uçak seni durduracak bir şey bulamaz. Takım ve flap kapalı, burun ufukta, gaz sonuna kadar. Gösterge dönmeyi bırakana kadar bekle.',
    y: [
      [() => UN.S(1600 / 3.6) + ' hızı gör', (M) => FM.tMax * 3.6 >= 1600],
      ['115 saniyede tamamla', (M) => M.t < 115],
    ],
    ip: 'Dönme, dümdüz uç. Hafif alçalmak hızlanmayı kolaylaştırır.',
    kur(M) {
      GK.air(M, M.A.x - 6000, M.A.z + M.s * 1500, 0, 9800, 270);
      M.G.push(
        GH.is(
          () => UN.S(1500 / 3.6) + ' hıza ulaş',
          (M, a) => a.V * 3.6 >= 1500,
          { k: (M, a) => (a.V * 3.6) / 1500, s: (M, a) => UN.S(a.V) + ' · Mach ' + a.M.toFixed(2).replace('.', ','), r: ['Hakem', 'Ölçüm kapısı açık. Gazı sonuna kadar aç.'] },
        ),
        GH.is('Hızlanabildiğin kadar hızlan', (M, a) => a.V * 3.6 >= 1606 || (M.n.b = (M.n.b || 0) + 1 / 60) > 45, {
          s: (M, a) => UN.S(a.V) + ' / ' + UN.S(1600 / 3.6),
          k: (M, a) => (a.V * 3.6) / 1600,
        }),
      );
      M.son = ['Rekor defterinde', 'Adının yanındaki rakamı iki kez kontrol ettiler. Doğruymuş.'];
    },
  },
  {
    id: 'hedef',
    ch: 4,
    ic: 'hedef',
    zor: 4,
    pay: 21000,
    pl: 'hurkus',
    al: ['hurkus', 'f16', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    name: 'Balon avı',
    desc: () => (hasRK('fire') && hasRK('targets') ? 'Eğitim roketleriyle altı hedef balonunu vur.' : 'Altı kırmızı hedef balonunu kanatla patlat.'),
    h: () =>
      hasRK('fire') && hasRK('targets')
        ? 'Atış sahası boş, hedefler yalnızca renkli balonlar. Burnunu balona çevir, düz tut, roketi ateşle. Acele atan ıskalar.'
        : 'Atış sahası boş, hedefler yalnızca kırmızı balonlar. Tam ortalarından geç; kanat değince patlarlar.',
    y: [
      ['Üç dakikada bitir', (M) => M.t < 180],
      ['İki dakikada bitir', (M) => M.t < 120],
    ],
    ip: 'Uzaktan hizalan, son anda dönme. Kaçırırsan geniş bir tur at.',
    kur(M) {
      const rk = hasRK('fire') && hasRK('targets'),
        P = GK.path(M, [
          [2200, 1500, 330],
          [3500, 1650, 350],
          [4800, 1500, 370],
          [6000, 1900, 370],
          [6900, 2700, 370],
          [7200, 3900, 370],
        ]);
      GK.air(M, P[0].x - 2600, P[0].z, 0, Math.max(P[0].y, GK.top(P[0].x - 1300, P[0].z, 1400) + 110), 95);
      let L = null;
      if (rk) {
        L = RK.targets(6);
        if (!Array.isArray(L) || !L.length) L = null;
        else M.fr.push(() => hasRK('clear') && RK.clear());
      }
      const kendi = !L;
      if (kendi)
        L = P.map((p) => {
          const b = GK.ballon(M, p, '#c8202f', '#e8402f', 1.5);
          return b;
        });
      const pat = (q) => {
        q.ok = 1;
        AU.boom();
        FHUD.say('İsabet!');
        if (q.g) q.g.visible = false;
        GX.spark(q.p.x, q.p.y, q.p.z, 0, 0, 30);
        for (let k = 0; k < 12; k++) GX.puff(q.p.x + rnd(-9, 9), q.p.y + rnd(-9, 9), q.p.z + rnd(-9, 9), rnd(-6, 6), rnd(-6, 6), 4, 0.7, 1.6, [0.85, 0.2, 0.18]);
      };
      M.G.push(
        GH.near(
          rk && !kendi ? 'Hedef balonlarını vur' : 'Hedef balonlarını patlat',
          L,
          (M, a, q, d) => {
            if (kendi) {
              if (d < 24 + a.S.span * 0.5) pat(q);
            } else if (q.hit) q.ok = 1;
          },
          {
            r: ['Atış sahası', 'Saha temiz. Ateş serbest, yalnızca balonlara.'],
            s: () => (rk && !kendi ? 'Burnunu hedefe tut, ateşle' : 'Balonun tam ortasından geç'),
          },
        ),
      );
      M.son = ['Altıda altı', 'Atış sahasının kedisi patlama seslerine alıştı, artık kıpırdamıyor bile.'];
    },
  },
  {
    id: 'onleme',
    ch: 4,
    ic: 'onleme',
    zor: 4,
    pay: 24000,
    pl: 'f16',
    al: ['f16', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    name: 'Sessiz uçak',
    desc: 'Telsize cevap vermeyen jete yetiş, yanında uç.',
    h: 'Bir iş jeti yarım saattir kimseye cevap vermiyor. Yanına kadar git, pilotla göz göze gel ve kanatlarını sallayarak selam ver. Çok yaklaşma: onlar da en az senin kadar gergin.',
    y: [
      ['İki buçuk dakikada tamamla', (M) => M.t < 150],
      ['30 metreden fazla yaklaşma', (M) => M.n.mn > 30],
    ],
    ip: 'Arkasından gel, yaklaşırken gazı erken kes. F-16 zor yavaşlar.',
    kur(M) {
      const A = M.A,
        R = 6500,
        cx = A.x + 1300,
        cz = A.z;
      let y = 1500;
      for (let k = 0; k < 24; k++) y = Math.max(y, GK.top(cx + Math.cos((k * TAU) / 24) * R, cz + Math.sin((k * TAU) / 24) * R, 700) + 600);
      const o = GK.orbit(M, GK.plane(M, 'g650'), cx, cz, R, y, 150, 0, 1);
      const t = -0.75;
      GK.air(M, cx + Math.cos(t) * R, cz + Math.sin(t) * R, t + Math.PI / 2, y, 210);
      M.n.mn = 1e9;
      const d = (a) => {
        const v = o.p.distanceTo(a.p);
        M.n.mn = Math.min(M.n.mn, v);
        return v;
      };
      M.F.push(() => (d(FM.a) < 14 ? 'Çok yaklaştın, uçaklar birbirine değdi' : ''));
      M.G.push(
        GH.is('Sessiz uçağa yetiş', (M, a) => d(a) < 900, { p: () => o.p, s: (M, a) => 'Uçak ' + UN.D(d(a)) + ' ileride', r: ['Harekât', 'Hedef önünde. Yalnızca kontrol edeceğiz, sakin.'] }),
        GH.hold('Yanında uç, 300 metreden yakın kal', (M, a) => d(a) < 300, 8, { yum: 1, p: () => o.p, s: (M, a) => 'Aranızda ' + Math.round(d(a)) + ' m', r: ['Harekât', 'Hızını onunkine eşitle: ' + UN.S(150) + '.'] }),
        GH.rock({ p: () => o.p, r: ['Harekât', 'Seni görüyor olmalı. Kanatlarını salla.'] }),
      );
      M.son = ['Telsiz bozukmuş', 'Pilot camdan bir kâğıt gösterdi: “ÖZÜR DİLERİZ, TELSİZ ARIZALI.” Birlikte eve döndünüz.'];
    },
  },
  {
    id: 'jato',
    ch: 4,
    ic: 'jato',
    zor: 3,
    pay: 18000,
    pl: 'hurkus',
    al: ['c172', 'hurkus', 'b350'],
    ap: 0,
    gor: 1,
    var: () => typeof RK !== 'undefined' && !!RK,
    name: 'Roketli kalkış',
    desc: 'Kalkış koşusunda roketleri ateşle, göğe fırla.',
    h: 'Gövdenin iki yanına kalkış roketleri takıldı. Gaz tam, fren bırakıldı, sonra roketler: koltuk seni ileri iter, pist bir anda biter.',
    y: [
      ['600 metreden kısa koşuyla havalan', (M) => M.n.kx < 600],
      ['35 saniyede 300 metreye çık', (M) => M.t < 35],
    ],
    ip: 'Roketleri uçak hareket eder etmez ateşle.',
    kur(M) {
      GK.rwy();
      M.n.kx = 1e9;
      M.W.push(() => {
        if (M.n.kx > 1e8 && !FM.a.gnd && FM.a.agl > 2) M.n.kx = FM.a.p.x - M.A.x - 130;
      });
      M.G.push(
        GH.is('Tam gaz ver, kalkış roketlerini ateşle', (M) => M.n.jato, {
          h: () => GV.jatoKey(),
          r: ['Yer', 'Roketler takılı, emniyet pimleri çekildi. Arkan boş.'],
        }),
        GH.is('Havalan', (M, a) => !a.gnd && a.agl > 8),
        GH.climb(300, { r: ['Yer', 'Vay canına! Duman dağılmadan sen gittin.'] }),
      );
      M.son = ['Barut kokusu', 'Pistte iki siyah iz var. Bahçıvan bunu konuşmak istiyor.'];
    },
  },
  {
    id: 'uzay',
    ch: 4,
    ic: 'roket',
    zor: 4,
    pay: 24000,
    pl: 'g650',
    al: ['hurkus', 'b350', 'g650', 'f16', 'hurjet', 'kaan'],
    gor: 1,
    var: () => hasRK('launch') && !!RK.pad,
    name: 'Uzaya uğurlama',
    desc: 'Roket kalkarken gökyüzünde nöbet tut.',
    h: 'Rampada bir roket nefes alıyor. Senin görevin hava sahasını beklemek: rampaya yaklaş, geri sayımı duy, roket yükselirken güvenli uzaklıkta kal. Bu manzarayı ömründe bir kez görürsün.',
    y: [
      ['Kalkışı 5 kilometreden yakından izle', (M) => M.n.ky < 5000],
      ['Dört dakikada tamamla', (M) => M.t < 240],
    ],
    ip: 'Rampanın çevresinde geniş bir daire çiz, tam üstünden geçme.',
    kur(M) {
      const P = RK.pad,
        c = new GX.T.Vector3(P.x, P.y, P.z),
        f = GK.from(c, 5600, 700);
      GK.air(M, f.x, f.z, f.hd, Math.max(f.y, P.y + 700));
      M.n.ky = 1e9;
      M.fr.push(() => hasRK('clear') && RK.clear());
      const d = (a) => Math.hypot(a.p.x - P.x, a.p.z - P.z);
      M.G.push(
        GH.is('Rampaya yaklaş', (M, a) => d(a) < 3600, { p: () => c, r: ['Fırlatma merkezi', 'Hava sahası sende. Yerini alınca geri sayımı başlatıyoruz.'] }),
        GH.is(
          'Roket kalkana kadar bölgede kal',
          (M, a) => {
            if (M.n.rk === 'kalkti') M.n.ky = Math.min(M.n.ky, d(a));
            return M.n.rk === 'kalkti' || M.n.rk === 'uzay';
          },
          { on: () => RK.launch(), p: () => c, s: (M, a) => 'Rampa ' + UN.D(d(a)) + ' uzakta', r: ['Fırlatma merkezi', 'Geri sayım başladı. Uzaklığını koru.'] },
        ),
        GH.is('Roketi uzaya uğurla', (M, a) => M.n.rk === 'uzay' || (M.n.bk = (M.n.bk || 0) + 1 / 60) > 45, { s: () => 'Yukarı bak', r: ['Fırlatma merkezi', 'Kalktı! Gökyüzü yanıyor!'] }),
      );
      M.F.push(() => (M.i > 0 && d(FM.a) > 11000 ? 'Bölgeden çok uzaklaştın' : ''));
      M.son = ['Bir yıldız daha', 'Roketin adı sır ama burnunda küçük bir uçak çizimi vardı.'];
    },
  },
  {
    id: 'sahip',
    ch: 4,
    ic: 'rozet',
    zor: 5,
    pay: 37500,
    pl: 'f16',
    own: 1,
    al: ['f16', 'hurjet', 'kaan'],
    gor: 1,
    lim: 260,
    gun: 0,
    name: 'Kendi Şahin’inle',
    desc: 'Kendi F-16’nla Mach 1,45’i gör, sonra 11.000 metreye çık.',
    h: 'Ödünç uçak bitti. Bu Şahin’in motorunu sen seçtin, boyasını sen yaptın. Bakalım verdiğin paraya değmiş mi?',
    y: [
      ['Mach 1,55’i gör', (M) => FM.mMax >= 1.55],
      ['İki buçuk dakikada tamamla', (M) => M.t < 150],
    ],
    ip: 'Hafif alçalarak hızlan, hızı yüksekliğe sonra çevir. Daha güçlü motor işi kolaylaştırır.',
    kur(M) {
      GK.air(M, M.A.x - 5000, M.A.z + M.s * 1500, 0, 8200, 260);
      M.G.push(
        GH.is('Mach 1,45’e ulaş', (M, a) => a.M > 1.45, { k: (M, a) => a.M / 1.45, s: (M, a) => 'Mach ' + a.M.toFixed(2).replace('.', ','), r: ['Filo', 'Kendi uçağın, kendi rekorun. Saha açık.'] }),
        GH.is(() => UN.H(11000) + ' yüksekliğe çık', (M, a) => a.p.y > 11000, { k: (M, a) => a.p.y / 11000, s: (M, a) => UN.H(a.p.y) }),
      );
      M.son = ['Senin uçağın, senin göğün', 'Gövdesine küçük bir yıldız daha boyandı.'];
    },
  },
  // ===== 6. Solo Türk
  {
    id: 'tono',
    ch: 5,
    ic: 'tono',
    zor: 3,
    pay: 19500,
    pl: 'hurkus',
    al: ['hurkus', 'f16', 'c172', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    name: 'İlk takla',
    desc: 'Bir sağa, bir sola: tam tur.',
    h: 'Gösteri pilotluğunun alfabesi bu. Kolu bir yana bas ve ufuk tam bir tur dönene kadar bırakma. Bıraktığın anda uçak o açıda durur; turu tamamladığın yerde bırakmak ise senin ustalığın.',
    y: [
      ['200 metreden fazla alçalma', (M) => M.h0 - M.hmn < 200],
      ['50 saniyede tamamla', (M) => M.t < 50],
    ],
    ip: 'Taklaya girmeden önce burnu ufkun biraz üstüne kaldır.',
    kur(M) {
      GK.sky(M, 900);
      M.G.push(
        GH.trick('Sağa tam bir takla at', 'R', 1, { h: 'Sağa bas, tur bitene kadar bırakma', r: ['Gösteri lideri', 'Yüksekliğin yeterli. Sağa tam tur, acele etme.'] }),
        GH.trick('Sola tam bir takla at', 'L', 1, { h: 'Sola bas, tur bitene kadar bırakma', r: ['Gösteri lideri', 'Temizdi. Şimdi aynısı sola.'] }),
        GH.hold('Kanatları düzelt', (M, a) => Math.abs(a.bank) < 0.3, 1, { h: 'Ters yöne kısa kısa basarak düzelt' }),
      );
      M.son = ['Ufuk döndü, sen durdun', 'Cebindeki kalem hâlâ kayıp. Kokpitte bir yerde olmalı.'];
    },
  },
  {
    id: 'ters',
    ch: 5,
    ic: 'ters',
    zor: 4,
    pay: 21000,
    pl: 'hurkus',
    al: ['hurkus', 'f16', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    name: 'Ters uçuş',
    desc: 'Dünyayı tavanda, göğü yerde tut. Sekiz saniye.',
    h: 'Yarım tur at ve bırak: uçak ters kalır. Askılar omuzlarını sıkar, harita tavana düşer. Yükseklik kaybetmeden bekle, sonra yarım tur daha.',
    y: [
      ['250 metreden fazla alçalma', (M) => M.h0 - M.hmn < 250],
      ['45 saniyede tamamla', (M) => M.t < 45],
    ],
    ip: 'Tersken kolu itersen burun göğe kalkar; yer yaklaşıyorsa hafifçe it.',
    kur(M) {
      GK.sky(M, 1000);
      M.G.push(
        GH.hold('Ters dön ve öyle kal', (M, a) => Math.abs(a.bank) > 2.5, 8, {
          yum: 1,
          h: 'Yana bas, kabin ters gelince bırak',
          s: (M, a) => 'Yatışın ' + Math.round(Math.abs(a.bank) / RAD) + '° · 150° üstü gerekli',
          r: ['Gösteri lideri', 'Yarım tur at ve bırak. Nefes almayı unutma.'],
        }),
        GH.hold('Yarım tur daha at, düzel', (M, a) => Math.abs(a.bank) < 0.35, 1, { r: ['Gösteri lideri', 'Harika. Şimdi göğü yerine koy.'] }),
      );
      M.son = ['Gök yine yukarıda', 'Kalemini buldun: tavandaymış.'];
    },
  },
  {
    id: 'lup',
    ch: 5,
    ic: 'lup',
    zor: 4,
    pay: 22500,
    pl: 'hurkus',
    al: ['hurkus', 'f16', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    name: 'Lup',
    desc: 'Gökyüzüne dev bir daire çiz. İki kez.',
    h: 'Hız topla, kolu sonuna kadar çek ve bırakma. Önce gök, sonra ters duran dünya, sonra yeniden ufuk. Tepede hız azalır; dairenin aşağısı seni geri verir.',
    y: [
      ['İki lupu bir dakikada tamamla', (M) => M.t < 60],
      [() => 'Lupların dibinde yerden ' + UN.H(300) + ' altına inme', (M) => M.lo > 300],
    ],
    ip: 'Lup boyunca kolu çekili tut, erken bırakırsan daire yarım kalır.',
    kur(M) {
      GK.sky(M, 1000, 1.9);
      M.G.push(
        GH.trick('İki tam lup at', 'P', 2, { h: 'Tam gaz, sonra kolu sonuna kadar çek ve bırakma', r: ['Gösteri lideri', 'Hızın iyi. Çek ve gözünü kanat ucundan ayırma.'] }),
      );
      M.son = ['Daire kapandı', 'Kendi dumanının içinden geçtin. Bunu yapan pek az insan var.'];
    },
  },
  {
    id: 'slalom',
    ch: 5,
    ic: 'halka',
    zor: 4,
    pay: 24000,
    pl: 'hurkus',
    al: ['hurkus', 'c172'],
    ap: 0,
    gor: 1,
    name: 'Halka slalomu',
    desc: 'On iki halka, sağ sol sağ sol.',
    h: 'Halkalar yılan gibi kıvrılıyor. Birini kaçırırsan durma, sıradakine bak; üçten fazlasını kaçırırsan hakem bayrağı indirir.',
    y: [
      ['Hiç halka kaçırma', (M) => !M.kacan],
      ['İki dakika yirmi saniyede bitir', (M) => M.t < 140],
    ],
    ip: 'Gözün hep bir sonraki halkada olsun. Yatır, bırak, ters yatır.',
    kur(M) {
      const P = GK.path(
        M,
        Array.from({ length: 12 }, (_, i) => [1200 + i * 740, 1500 + (i % 2 ? 1 : -1) * (i ? 65 : 30), 280 + (i % 3) * 25]),
        70,
        0.05,
      );
      GK.air(M, P[0].x - 1700, P[0].z, 0, Math.max(P[0].y, GK.top(P[0].x - 800, P[0].z, 900) + 90), 82);
      M.F.push(() => (M.kacan > 3 ? 'Dördüncü halkayı da kaçırdın' : ''));
      M.G.push(
        GH.rings(M, 'Slalom halkalarından geç', P, {
          R: 70,
          kac: 1,
          s: () => (M.kacan ? M.kacan + ' halka kaçtı · en çok 3' : 'Hiç kaçırmadın'),
          r: ['Hakem', 'Parkur açık. İlk halkayla saat başlar.'],
        }),
      );
      M.son = ['Yılanın kuyruğu', 'Son halkadan geçince hakem bayrağı bıraktı ve alkışladı.'];
    },
  },
  {
    id: 'kol',
    ch: 5,
    ic: 'kol',
    zor: 4,
    pay: 25500,
    pl: 'hurkus',
    al: ['hurkus'],
    ap: 0,
    gor: 1,
    name: 'Kol uçuşu',
    desc: 'Liderin yanında, gölgesi gibi uç.',
    h: 'Kol uçuşunda tek referansın liderindir; ufka bakmazsın, ona bakarsın. Yanına sokul, hızını eşitle, kırk saniye boyunca oradan kıpırdama.',
    y: [
      ['120 metreden yakın 15 saniye uç', (M) => (M.n.y || 0) >= 15],
      ['İki buçuk dakikada tamamla', (M) => M.t < 150],
    ],
    ip: 'Lider hafif bir çember çiziyor: onun kadar yatır ve bırak, sonra yalnızca gazla oyna.',
    kur(M) {
      const A = M.A,
        R = 3600,
        cx = A.x + 1300,
        cz = A.z;
      let y = 0;
      for (let k = 0; k < 24; k++) y = Math.max(y, GK.top(cx + Math.cos((k * TAU) / 24) * R, cz + Math.sin((k * TAU) / 24) * R, 500));
      y = Math.max(y + 260, A.y + 500);
      const o = GK.orbit(M, GK.plane(M, 'hurkus'), cx, cz, R, y, 86, 0, 1),
        t = -0.2,
        d = (a) => o.p.distanceTo(a.p);
      GK.air(M, cx + Math.cos(t) * R, cz + Math.sin(t) * R, t + Math.PI / 2, y, 92);
      M.F.push(() => (d(FM.a) < 11 ? 'Lidere çarptın' : ''));
      M.G.push(
        GH.is('Lidere yetiş', (M, a) => d(a) < 350, { p: () => o.p, s: (M, a) => 'Lider ' + UN.D(d(a)) + ' önde', r: ['Lider', 'Seni aynamda gördüm. Yavaşça sokul.'] }),
        GH.hold(
          'Liderden 250 metreden fazla ayrılma',
          (M, a, dt) => {
            const v = d(a);
            if (v < 120) M.n.y = (M.n.y || 0) + dt;
            return v < 250;
          },
          40,
          { yum: 1, p: () => o.p, s: (M, a) => 'Aranızda ' + Math.round(d(a)) + ' m', r: ['Lider', 'Yerin güzel. Hızım ' + UN.S(86) + ', böyle kal.'] },
        ),
      );
      M.son = ['İki uçak, tek nefes', 'Lider telsizden yalnızca bir kelime söyledi: “Kardeşim.”'];
    },
  },
  {
    id: 'seri',
    ch: 5,
    ic: 'seri',
    zor: 4,
    pay: 27000,
    pl: 'f16',
    al: ['f16', 'hurkus', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    fit: { smk: 'tr' },
    name: 'Art arda takla',
    desc: 'Durmadan altı takla. Mide sağlam olsun.',
    h: 'F-16 saniyede bir tur dönebilir, asıl iş dönmek değil, dönerken nerede olduğunu bilmek. Altı taklayı araya dört saniyeden uzun boşluk koymadan tamamla.',
    y: [
      ['300 metreden fazla alçalma', (M) => M.h0 - M.hmn < 300],
      ['25 saniyede tamamla', (M) => M.t < 25],
    ],
    ip: 'Kolu bir yana bas ve say. Yer yaklaşırsa bırak, düzel, yeniden başla.',
    kur(M) {
      GK.sky(M, 1300, 2.4);
      SY.s.smoke = true;
      const g = GH.trick('Ara vermeden 6 takla at', 'N', 6, { h: 'Bir yana bas ve bırakma', r: ['Gösteri lideri', 'Duman açık. Ne zaman istersen.'] });
      M.W.push(() => {
        if (g.v && g.v < 6 && M.t - M.sonT > 4) {
          g.v = 0;
          FHUD.say('Seri bozuldu, baştan');
          AU.deny();
        }
      });
      M.G.push(g);
      M.son = ['Dünya hâlâ dönüyor', 'Yere inince iki adım sağa yürüdün. Normaldir, geçer.'];
    },
  },
  {
    id: 'gecegos',
    ch: 5,
    ic: 'geceg',
    zor: 4,
    pay: 30000,
    pl: 'f16',
    al: ['f16', 'hurkus', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    tod: 'gece',
    fit: { smk: 'tr' },
    name: 'Gece gösterisi',
    desc: 'Karanlıkta alev alev: takla, lup, takla.',
    h: 'Kordon dolu, ışıklar söndü. Aşağıdakiler seni göremeyecek, yalnızca art yakıcının ışığını görecek. Gökyüzüne imzanı at.',
    y: [
      ['Yerden 200 metrenin altına inme', (M) => M.lo > 200],
      ['Bir buçuk dakikada tamamla', (M) => M.t < 90],
    ],
    ip: 'Gece ufuk görünmez; yüksekliğine göstergeden bak.',
    kur(M) {
      GK.sky(M, 1300, 2.4);
      M.muz = 1;
      M.G.push(
        GH.trick('Takla at', 'N', 1, { r: ['Sunucu', 'Hanımefendiler, beyefendiler: başınızı kaldırın!'] }),
        GH.trick('Lup at', 'P', 1, { h: 'Tam gaz, kolu sonuna kadar çek', r: ['Sunucu', 'Şimdi göğe kocaman bir daire!'] }),
        GH.trick('İki takla daha at', 'N', 2, { r: ['Sunucu', 'Ve bitmedi!'] }),
      );
      M.son = ['Gökte bir imza', 'Kordondaki binlerce telefonun ışığı yandı. Yukarıdan yıldız gibi göründüler.'];
    },
  },
  {
    id: 'kulup',
    ch: 5,
    ic: 'rozet',
    zor: 4,
    pay: 33000,
    pl: 'hurkus',
    own: 1,
    al: ['hurkus'],
    ap: 0,
    gor: 1,
    gun: 0,
    name: 'Akrobasi kulübü',
    desc: 'Kendi Hürkuş’unla üç takla, bir lup.',
    h: 'Kulübün tek kuralı var: herkes kendi uçağıyla gelir. Kapıda kimlik sormazlar, gökyüzünde üç takla bir lup isterler.',
    y: [
      ['Bir buçuk dakikada tamamla', (M) => M.t < 90],
      ['Yerden 250 metrenin altına inme', (M) => M.lo > 250],
    ],
    ip: 'Lup için hız biriktir; taklalar hız harcamaz.',
    kur(M) {
      GK.sky(M, 1000, 1.9);
      SY.s.smoke = true;
      M.G.push(
        GH.trick('Üç takla at', 'N', 3, { r: ['Kulüp', 'Hoş geldin. Göster kendini.'] }),
        GH.trick('Bir lup at', 'P', 1, { r: ['Kulüp', 'Fena değil. Bir de lup.'] }),
      );
      M.son = ['Kulübe kabul edildin', 'Duvara bir fotoğraf daha asıldı: sen ve kendi uçağın.'];
    },
  },
  {
    id: 'prova',
    ch: 5,
    ic: 'prova',
    zor: 5,
    pay: 36000,
    pl: 'f16',
    al: ['f16', 'hurkus', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    fit: { smk: 'tr' },
    name: 'Genel prova',
    desc: 'Meydanın üstünde, müzikle, sırayla.',
    h: 'Yarın büyük gün. Bugün tribünler boş ama program aynı: alçak geçiş, sağa takla, sola takla, lup. Hepsi meydanın üstünde olacak; uzaklaşırsan sayılmaz.',
    y: [
      ['Üç dakikada bitir', (M) => M.t < 180],
      [() => 'Alçak geçişte ' + UN.H(25) + ' altına in', (M) => M.n.en < 25],
    ],
    ip: 'Her hareketten önce burnunu meydana çevir.',
    kur(M) {
      GK.show(M);
      M.G.push(
        GK.pass(M, 60, 700, ['Gösteri lideri', 'Müzik başladı. Önce alçak geçiş, pist boyunca.']),
        GH.trick('Meydan üstünde sağa takla', 'R', 1, { box: 1, r: ['Gösteri lideri', 'Çek, yüksel. Meydana dön ve sağa takla.'] }),
        GH.trick('Meydan üstünde sola takla', 'L', 1, { box: 1, r: ['Gösteri lideri', 'Şimdi sola.'] }),
        GH.trick('Meydan üstünde lup', 'P', 1, { box: 1, h: 'Tam gaz, kolu sonuna kadar çek', r: ['Gösteri lideri', 'Son hareket: lup.'] }),
      );
      M.son = ['Yarına hazırsın', 'Lider şapkasını çıkardı. Bunu en son on yıl önce yapmıştı.'];
    },
  },
  {
    id: 'final',
    ch: 5,
    ic: 'kupa',
    zor: 5,
    pay: 75000,
    pl: 'f16',
    al: ['f16', 'hurkus', 'hurjet', 'kaan'],
    ap: 0,
    gor: 1,
    gun: 0,
    fit: { smk: 'tr' },
    name: 'Büyük gösteri',
    desc: 'Tribünler dolu. Gökyüzü, solo pilotunu bekliyor.',
    h: 'Kalabalığın içinde Nermin Hoca var, üç balıkçı var, kaybolan öğrenci var. On dokuz yaşındaki sen de oradaydın, elinde bir uçurtma ipiyle. Kalk, göster ve geri dön. Bu gökyüzü artık senin.',
    y: [
      ['İniş puanın en az 60 olsun', (M, a, L) => L.s >= 60],
      ['Dokuz dakikada tamamla', (M) => M.t < 540],
    ],
    ip: 'Sırayı bozma, her hareketten sonra meydana dön. Alkış acele etmez.',
    kur(M) {
      GK.show(M, 1);
      M.G.push(
        GH.takeoff({ r: ['Sunucu', 'Ve işte beklediğiniz an: Hasan, pist başında!'] }),
        GH.climb(300, { r: ['Sunucu', 'Tekerler toplandı, gözler gökte!'] }),
        GH.trick('Meydan üstünde iki takla sağa', 'R', 2, { box: 1, r: ['Sunucu', 'Bir… iki…'] }),
        GH.trick('Meydan üstünde lup', 'P', 1, { box: 1, h: 'Tam gaz, kolu sonuna kadar çek', r: ['Sunucu', 'Şimdi nefesinizi tutun: lup!'] }),
        GH.trick('Meydan üstünde iki takla sola', 'L', 2, { box: 1, r: ['Sunucu', 'Bu sefer öbür yana!'] }),
        GK.pass(M, 60, 700, ['Sunucu', 'Tribünün önünden alçak geçiş! Şapkalarınıza sahip çıkın!']),
        GH.land({ r: ['Kule', 'Pist senin Hasan. Bütün meydan ayakta.'] }),
      );
      M.son = ['Solo Türk', 'Merdivenden indin. Nermin Hoca bir şey söylemedi, yalnızca o eski uçurtma ipini uzattı.'];
    },
  },
];
const shuffle = (L) => {
  for (let i = L.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [L[i], L[j]] = [L[j], L[i]];
  }
  return L;
};
const mById = (id) => GRV.find((m) => m.id === id);
// akrobasi için güvenli yükseklik ve hız
GK.sky = function (M, h, k) {
  const p = this.pt(M, -1500, 1300, h),
    a = FM.a;
  this.air(M, p.x, p.z, 0, Math.max(p.y, this.top(p.x + 3000, p.z, 3500) + h * 0.75), clamp(a.P.vs * (k || 2.1), a.P.vs * 1.5, a.P.vmax * 0.86));
  a.thr = 0.85;
  a.eng = 0.8;
};
// gösteri: tribün, bayrak renkli duman, müzik
GK.show = function (M, yer) {
  const T = GX.T,
    A = M.A;
  if (yer) this.rwy();
  else {
    this.air(M, A.x - 4200, A.z, 0, Math.max(A.y + 260, this.top(A.x - 3200, A.z, 1200) + 100), clamp(FM.a.P.vs * 2.2, 90, 150));
  }
  SY.s.smoke = true;
  M.muz = 1;
  M.n.en = 1e9;
  const n = GX.q === 'low' ? 220 : 520,
    r = mulberry32(29),
    g = TR.merge([
      [new T.CylinderGeometry(0.2, 0.26, 1.1, 6).translate(0, 0.75, 0), '#ffffff'],
      [new T.SphereGeometry(0.17, 6, 5).translate(0, 1.5, 0), '#c99a78'],
    ]),
    m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), n),
    M4 = new T.Matrix4(),
    c = new T.Color(),
    C = ['#c8202f', '#f4f1e8', '#c8202f', '#2b3f66', '#e0a83a', '#3a6b4c', '#f4f1e8'];
  m.frustumCulled = false;
  for (let i = 0; i < n; i++) {
    const x = A.x + 800 + r() * 900,
      z = A.z - 74 - Math.floor(r() * 9) * 1.5;
    M4.makeTranslation(x, FW.ground(x, z) + 0.05, z);
    m.setMatrixAt(i, M4);
    m.setColorAt(i, c.set(C[Math.floor(r() * C.length)]));
  }
  this.add(M, m);
  const fg = TR.merge([
      [new T.CylinderGeometry(0.09, 0.12, 9, 6).translate(0, 4.5, 0), '#e8e6de'],
      [new T.BoxGeometry(3.6, 2.4, 0.06).translate(1.9, 7.6, 0), '#c8202f'],
    ]),
    f = new T.InstancedMesh(fg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), 16);
  for (let i = 0; i < 16; i++) {
    const x = A.x + 790 + i * 62;
    M4.makeTranslation(x, FW.ground(x, A.z - 70), A.z - 70);
    f.setMatrixAt(i, M4);
  }
  f.frustumCulled = false;
  this.add(M, f);
};
// tribün önünden alçak geçiş hedefi
GK.pass = function (M, h, L, r) {
  const A = M.A;
  let d = 0;
  return GH.is(
    () => 'Pist boyunca ' + UN.H(h) + ' altında geç',
    (M, a, dt) => {
      const u = a.p.x - A.x,
        ok = u > -300 && u < A.L + 300 && Math.abs(a.p.z - A.z) < 75 && a.agl < h && !a.gnd;
      if (ok) {
        d += Math.abs(a.v.x) * dt;
        M.n.en = Math.min(M.n.en, a.agl);
      } else d = 0;
      return d >= L;
    },
    {
      k: () => d / L,
      p: () => GV.M.bp || (GV.M.bp = new GX.T.Vector3(A.x + 300, A.y + 30, A.z)),
      s: (M, a) => (d > 0 ? Math.round(d) + ' / ' + L + ' m' : 'Yerden ' + UN.H(Math.max(0, a.agl)) + ' · pisti ortala'),
      r,
    },
  );
};

// ---------- simgeler: 24 birimlik çizgi çizimler
const GIC = {
  kalkis: '<path d="M2.5 20.5h19M3 13.5l3.2.4L19 7.3c1.6-.8 2.6-.2 2.2.8-.2.6-.8 1-1.5 1.3L7.2 15.6l-3.2.2zM10 9.6L6.6 5.4l2-.7 5.6 3"/>',
  pusula: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2zM12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4"/>',
  hiz: '<path d="M4.2 18a9.3 9.3 0 1 1 15.6 0M12 13.5l-4-4.4M6 13H4.6M19.4 13H18M12 5.6V7"/><circle cx="12" cy="13.6" r="1.5"/>',
  inis: '<path d="M2.5 20.5h19M4.2 8.2l1.6 2.6 13 4.3c1.6.5 2.6-.2 2-1.2-.4-.7-1-.9-1.7-1.2L6.6 7.6 5.3 6zM10.8 9.6L9.7 4.2l2 .8 3.4 6.2"/>',
  dokun: '<path d="M2 18.5h20M3 5.5c2 0 3 10 5 10s2.4-6 4.3-6 2.4 6 4.3 6 2.4-8 4.6-8"/><path d="M8 18.5v2M16.6 18.5v2"/>',
  tur: '<path d="M7 5h9.5a4.5 4.5 0 0 1 0 9H7.6a4 4 0 0 1-.3-8"/><path d="M9.6 2.4L7 5l2.6 2.6M4 20h16M8 20v-1.6M12 20v-1.6M16 20v-1.6"/>',
  madalya: '<circle cx="12" cy="14.5" r="6"/><path d="M8.6 9.6L5.2 2.5h4L12 8.3l2.8-5.8h4l-3.4 7.1M12 11.6l1 2 2.1.2-1.6 1.5.5 2.1-2-1.1-2 1.1.5-2.1-1.6-1.5 2.1-.2z"/>',
  hedefnokta: '<path d="M4 21L9.5 3.5h5L20 21zM12 5.5v2M12 10v2.4"/><ellipse cx="12" cy="16.4" rx="3.6" ry="1.9"/>',
  kisa: '<path d="M2.5 20.5h11M16.5 20.5h1M20 20.5h1M4 14l3 .2 9.4-8.4c1.3-1.2 2.6-1 2.6.1 0 .7-.5 1.2-1 1.7L8 16.2l-3.2-.3zM14 17v7"/>',
  ruzgar: '<path d="M3 21V3M3 4.5l13 2.2v4.6L3 13.5M7.4 5.3v7.4M11.8 6v6M14 16.5h5a2 2 0 1 0-1.8-2.9M10 19.5h7a1.6 1.6 0 1 1-1.4 2.4"/>',
  balon: '<path d="M12 2.2c4.2 0 7 3 7 6.7 0 3.4-3.2 5.4-4.6 8.1H9.6C8.2 14.300 5 12.300 5 8.900 5 5.200 7.800 2.200 12 2.200zM12 2.200c-2.200 2.400-2.500 9.600-1.200 14.800M12 2.200c2.200 2.400 2.500 9.600 1.200 14.800M9.900 19.200h4.200v2.600H9.900z"/>',
  gece: '<path d="M19.6 14.2A8 8 0 0 1 9.300 4.200 8 8 0 1 0 19.600 14.200zM16.500 4l.7 1.800 1.800.7-1.800.7-.7 1.800-.7-1.800-1.800-.7 1.800-.7z"/><path d="M8 22h1M12 22h1M16 22h1"/>',
  kamera: '<path d="M3 7.500h4l1.800-2.700h6.400L17 7.500h4v12H3z"/><circle cx="12" cy="13.300" r="3.900"/><path d="M17.600 10.200h1"/>',
  koltuk: '<path d="M6 10h10v5.500a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4zM16 11.500h1.600a2.300 2.300 0 0 1 0 4.600H16M3.500 21.800h15M8.500 7.200c-1-1.200 1-2 0-3.400M12.500 7.200c-1-1.200 1-2 0-3.400"/>',
  posta: '<path d="M7 13.500h10v7H7zM7 13.500l5 3.600 5-3.600M4 8.500a8 6.500 0 0 1 16 0zM4 8.500l3 5M20 8.500l-3 5M12 2v6.500M9 8.500l1 3M15 8.500l-1 3"/>',
  tekne: '<path d="M3 14.500h18l-2.600 4.700H6zM11.500 14.500V3.500l6 7.500h-6M8.800 11.500l2.700-4M2 21.700c1.700 0 1.700-1 3.300-1s1.700 1 3.400 1 1.700-1 3.300-1 1.700 1 3.400 1 1.700-1 3.300-1 1.700 1 3.300 1"/>',
  yangin: '<path d="M12 2.500c.6 3.500 5.500 5.600 5.500 11A5.500 5.500 0 0 1 12 19.300a5.500 5.500 0 0 1-5.500-5.700c0-2.200 1.200-3.400 2-4.600.7 1.300 1.300 1.700 2 1.900C10.200 8 10.600 5 12 2.500z"/><path d="M12 19.300c-1.600 0-2.500-1.200-2.500-2.700 0-1.700 1.700-2.300 2.500-3.900.8 1.600 2.500 2.200 2.500 3.900 0 1.500-.9 2.700-2.500 2.700zM4 22h16"/>',
  motorsuz: '<path d="M12 9.700c-1.600-2.300-1.700-5.500 0-7.700 1.700 2.200 1.600 5.400 0 7.700zM14 13c2.800-.2 5.600 1.200 6.700 3.800-2.800.4-5.500-1-6.700-3.800zM10 13c-1.200 2.800-3.900 4.200-6.700 3.800C4.400 14.200 7.200 12.800 10 13z"/><circle cx="12" cy="12" r="2.200"/><path d="M3 3l18 18"/>',
  kalp: '<path d="M12 20.500C5.500 16 3 12.600 3 8.900a4.700 4.700 0 0 1 9-1.900 4.700 4.700 0 0 1 9 1.900c0 3.700-2.500 7.100-9 11.600z"/><path d="M3.400 11.500h4.800l1.600-3 2.500 6 1.700-3h6.500"/>',
  firtina: '<path d="M7 14.500a4.300 4.300 0 0 1-.3-8.600 5.600 5.600 0 0 1 10.600 1.200 3.800 3.800 0 0 1 .2 7.400M12.700 11l-3 5h3.600l-2.300 5.500M6 18l-1 2.500M17.500 17.500l-1 2.500"/>',
  rehber: '<path d="M14 5.500l6.500 3-6.500 3 1.200-3zM3.500 15l6.500 3-6.500 3 1.200-3zM10.500 16.200c2.600-1 3.600-2.600 4.300-3.400"/><path d="M3.500 6.500h5M3.500 9.500h3"/>',
  dev: '<path d="M2 14.500c0-3 2.400-4.900 5-5.200l3-.2h9.800l1.900-4h-2.500l-3.200 4M2 14.500c1.500 1.600 4 2 7 2h9c2 0 3.700-.9 3.700-2.900 0-2.400-1.700-3-3.500-3M9.500 12.700h6l-4.500 6h-2zM5 11.300h1.500M4 20.500h16"/>',
  yakit: '<path d="M4 21V4.500A1.500 1.500 0 0 1 5.500 3h6A1.500 1.500 0 0 1 13 4.500V21M3 21h11M6.500 6h4v4h-4zM13 11.500h1.800a1.700 1.700 0 0 1 1.700 1.700v3.600a1.800 1.800 0 0 0 3.600 0V9.200L17 6"/>',
  direk: '<path d="M8 21.500L11 3h2l3 18.500M9 15.500h6M9.700 11h4.600M9 15.500l5.300-4.500M15 15.500L9.700 11M4 6.500h16M4 6.500v2.200M20 6.500v2.200M6 21.500h12"/>',
  sinav: '<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 11l1.300 1.300L12 9.700M8 16.500l1.300 1.300 2.700-2.600M14 11.500h2.500M14 17h2.500"/>',
  yildiz: '<path d="M12 2.800l2.800 5.900 6.400.8-4.700 4.500 1.200 6.400L12 17.300l-5.700 3.100 1.200-6.400L2.800 9.500l6.400-.8z"/>',
  pasgec: '<path d="M3 8.500c5 0 6 7 10 7 3.500 0 3.500-6 7-9.500M16.500 5.500l3.800.2-.4 3.800M3 20.500h11M17 17.500l4 4M21 17.500l-4 4"/>',
  tarife: '<path d="M3 6h18v13H3zM3 10h18M8 3.500V8M16 3.500V8M7 16.200l3-.2 4.500-2.600c.8-.4 1.600 0 1.300.6l-7.500 4z"/>',
  alcak: '<path d="M2 19.500h20M5 22h2M11 22h2M17 22h2M3 13l4 .7L20.500 12c1 0 1 1.400 0 1.600L8 15.800l-4.500-.6zM10 13l-3-4h2l4.800 3.600M14 5h6M12 8h5"/>',
  dikey: '<path d="M12 2c1.600 2 2 4.500 2 7l4.500 4.500v2L14 14.300V17l2 2v1.500L12 19l-4 1.500V19l2-2v-2.700l-4.500 1.200v-2L10 9c0-2.500.4-5 2-7z"/><path d="M4 22v-3M20 22v-3"/>',
  ses: '<path d="M3 12l9-2.200 3 .7 6 1.500-6 1.500-3 .7zM8 10.700L6 7.500M8 13.300l-2 3.200M14 3.500c-3 5-3 12 0 17M18.500 6c-2 3.600-2 8.400 0 12"/>',
  dag: '<path d="M2 20L9 7.500l4 7 2.500-4L22 20zM6.900 11.300l2.100 1.600 1.800-1.900M17 3v4.500M14.700 5.200L17 3l2.300 2.200"/>',
  rekor: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 13.500l3.500-3.700M10 2.500h4M12 2.500V6M18 7l1.500-1.500M12 8.600v.9M7 13.500h.9M16.200 13.500h.9"/>',
  hedef: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.600"/><path d="M12 1.500v5M12 17.500v5M1.500 12h5M17.500 12h5"/>',
  onleme: '<path d="M3 8l5-1 8 .3 2 .7-2 .7-8 .3zM8 16l5-1 6 .3 2 .7-2 .7-6 .3zM8 7L6 3.500M8 9l-2 3M13 15l-2-3M13 17l-2 4"/>',
  jato: '<path d="M4 9h12c2.500 0 4.500 1.500 5 3-.5 1.500-2.500 3-5 3H4zM8 9L5.500 4H9l4 5M8 15l-2.500 5H9l4-5M4 10.500L1 9.500M4 12H.8M4 13.500l-3 1"/>',
  roket: '<path d="M12 1.800c3 2.700 4 6.200 4 9.700 0 2-.4 3.700-1 5H9c-.6-1.300-1-3-1-5 0-3.500 1-7 4-9.700zM8.200 11L5 14.500V19l3.700-2.500M15.800 11l3.200 3.500V19l-3.700-2.500M10.500 19l1.500 3.500 1.500-3.500"/><circle cx="12" cy="9" r="1.700"/>',
  rozet: '<path d="M12 2.500l7.500 3v6c0 5-3.200 8.300-7.500 10-4.300-1.700-7.500-5-7.500-10v-6zM7.500 11.500l4.500-1.300 4.500 1.300-3.300.6.7 3.700-1.900-1-1.900 1 .7-3.700z"/>',
  tono: '<path d="M4 12a8 8 0 0 1 14.500-4.600M20 12a8 8 0 0 1-14.500 4.600M19 3.500v4.300h-4.300M5 20.500v-4.300h4.300M8.500 12h7M12 10.300v3.400"/>',
  ters: '<path d="M3 5.500h18M7 13.500l5 1.500 5-1.500M12 9.500v9M9.500 18.500l2.500-1 2.500 1M5 11l7 2.200L19 11M9 5.500V3.200M15 5.500V3.200"/>',
  lup: '<circle cx="13" cy="10" r="7.500"/><path d="M1.500 20.500c5 .8 9.500-.4 11.500-3M16.500 1.700l-3.700.8 2.200 3"/>',
  tunel: '<path d="M2.500 20.500V13a9.500 9.500 0 0 1 19 0v7.500M1 20.500h22M6 20.500v-7a6 6 0 0 1 12 0v7M12 12v5.500M8.800 15.600h6.400M10.800 17.700h2.400"/>',
  halka: '<ellipse cx="6.500" cy="15" rx="3.500" ry="5.500"/><ellipse cx="17.500" cy="9" rx="3.500" ry="5.500"/><path d="M6.500 15c4 0 7-6 11-6h4M19.500 7l2.300 2-2.300 2"/>',
  kol: '<path d="M12 3l3 6.500-3-1.200-3 1.200zM5.500 12l3 6.500-3-1.200-3 1.200zM18.500 12l3 6.500-3-1.200-3 1.200zM12 13.500v7"/>',
  seri: '<path d="M2 12c0-5 4.500-5 4.500 0S11 17 11 12s4.500-5 4.500 0 4.500 5 4.500 0M18 13.500l2 -1.700 1.700 2"/>',
  geceg: '<path d="M3 20c3-9 8-14 15-16M12.500 3.500L18.200 4l-.6 5.700M5 6l.6 1.500L7 8l-1.400.6L5 10l-.6-1.400L3 8l1.400-.5zM18 14l.6 1.500 1.400.5-1.400.6L18 18l-.6-1.400L16 16l1.400-.5z"/>',
  prova: '<path d="M8 17.500V5l11-2v12.500M8 8.500l11-2"/><circle cx="5.500" cy="17.500" r="2.500"/><circle cx="16.500" cy="15.500" r="2.500"/><path d="M3 21.800h18"/>',
  kupa: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 4.500H3.500c0 3.500 1.300 5.300 3.800 5.700M17 4.500h3.500c0 3.500-1.300 5.300-3.800 5.700M12 14v3.500M8 21h8M9.500 17.500h5V21h-5z"/>',
  kilit: '<path d="M6 10.500h12v10H6zM8.500 10.500V7.500a3.500 3.500 0 0 1 7 0v3M12 14v3"/>',
  sandik: '<path d="M3 11h18v9H3zM3 11V9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2M10 11v3.500h4V11M7 5v15M17 5v15"/>',
  geri: '<path d="M15 4l-8 8 8 8"/>',
  oyna: '<path d="M7 4.500v15l12-7.500z" fill="currentColor"/>',
  ok: '<path d="M4.500 12.500l5 5L19.500 7"/>',
  saat: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>',
  gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2 2M16.700 16.700l2 2M5.300 18.700l2-2M16.700 7.300l2-2"/>',
  aksam: '<path d="M2.500 17h19M6 17a6 6 0 0 1 12 0M12 5v3M4.500 9.500l2 1.600M19.500 9.500l-2 1.600M7 20.500h10"/>',
  para: '<circle cx="12" cy="12" r="9"/><path d="M10 6.500v10.300c3.500.4 6-1.300 6-4.300M7.800 11.500l5.400-2.500M7.800 14.300l5.400-2.500"/>',
  ucak: '<path d="M12 2c1 1.300 1.300 3 1.300 5v2.500l7.700 5v2l-7.700-2.300V18l2.200 1.700V21L12 20l-3.500 1v-1.300l2.200-1.700v-3.800L3 16.500v-2l7.700-5V7c0-2 .3-3.700 1.300-5z"/>',
};
const gic = (n, c) =>
  '<svg class="' + (c || 'gv-i') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (GIC[n] || GIC.ucak) + '</svg>';

// ---------- rütbeler (toplam yıldız) ve sandıklar
const GRR = [
  { n: 'Çaylak', y: 0 },
  { n: 'Öğrenci Pilot', y: 6, para: 7500 },
  { n: 'Pilot', y: 16, eng: 'm14p' },
  { n: 'Kıdemli Pilot', y: 30, para: 30000 },
  { n: 'Kaptan', y: 48, eng: 'merlin' },
  { n: 'Filo Lideri', y: 68, para: 90000 },
  { n: 'Gösteri Pilotu', y: 90, eng: 'ej200' },
  { n: 'Solo Türk', y: 115, para: 300000 },
];
// ---------- başarımlar: uçuş defterindeki sayılar
const GRB = [
  { id: 'l1', ic: 'inis', n: 'Yere sağlam bas', d: 'İlk başarılı inişini yap', f: 'land', k: 1, p: 1000 },
  { id: 'l10', ic: 'inis', n: 'Pist tanıdık geliyor', d: '10 başarılı iniş', f: 'land', k: 10, p: 4000 },
  { id: 'l50', ic: 'inis', n: 'Lastik düşmanı', d: '50 başarılı iniş', f: 'land', k: 50, p: 20000 },
  { id: 'b95', ic: 'yildiz', n: 'Tereyağı', d: 'Bir inişten 95 puan al', f: 'best', k: 95, p: 8000 },
  { id: 't1', ic: 'tono', n: 'Dünya döndü', d: 'İlk taklanı at', f: 'takla', k: 1, p: 1500 },
  { id: 't50', ic: 'seri', n: 'Mide ustası', d: '50 takla at', f: 'takla', k: 50, p: 10000 },
  { id: 'p1', ic: 'lup', n: 'Tam daire', d: 'İlk lupunu tamamla', f: 'loop', k: 1, p: 3000 },
  { id: 'p20', ic: 'lup', n: 'Göğe imza', d: '20 lup tamamla', f: 'loop', k: 20, p: 12000 },
  { id: 'm1', ic: 'ses', n: 'Sesten hızlı', d: 'Mach 1’i geç', f: 'mach', k: 1, p: 6000 },
  { id: 'm18', ic: 'ses', n: 'Kızgın burun', d: 'Mach 1,8’i geç', f: 'mach', k: 1.8, p: 18000 },
  { id: 'a10', ic: 'dag', n: 'Bulutların çatısı', d: '10.000 metreye çık', f: 'alt', k: 10000, p: 8000 },
  { id: 'g8', ic: 'dikey', n: 'Kurşun gibi ağır', d: '8 G gör', f: 'gmax', k: 8, p: 7000 },
  { id: 'k1', ic: 'pusula', n: 'Bin kilometre', d: 'Toplam 1.000 km uç', f: 'km', k: 1000, p: 10000 },
  { id: 's1', ic: 'saat', n: 'Uçuş saati', d: 'Havada toplam bir saat geçir', f: 'time', k: 3600, p: 8000 },
  { id: 'g15', ic: 'madalya', n: 'Görev adamı', d: '15 farklı görevi tamamla', f: 'gorev', k: 15, p: 10000 },
  { id: 'd7', ic: 'saat', n: 'Her gün gökyüzü', d: '20 günlük görev tamamla', f: 'gunluk', k: 20, p: 15000 },
];

Object.assign(GV, {
  yk0: 24, // tutumlu kaptan görevinin yakıt bütçesi (kg)
  // ---- kayıt: her okumada doğrulanır
  S() {
    if (!save.gorev || typeof save.gorev !== 'object' || Array.isArray(save.gorev)) save.gorev = {};
    const s = save.gorev;
    for (const k of ['y', 'n', 'r', 'b']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
    s.g = Math.max(0, num(s.g, 0) | 0);
    const k = this.day();
    if (!s.d || typeof s.d !== 'object' || s.d.k !== k || !Array.isArray(s.d.y)) s.d = { k, y: [0, 0, 0], b: 0 };
    return s;
  },
  day() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  },
  mask(id) {
    const v = this.S().y[id];
    return [1, 3, 5, 7].includes(v) ? v : 0;
  },
  stars(id) {
    const m = this.mask(id);
    return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1);
  },
  L(ch) {
    return GRV.filter((m) => (!m.var || m.var()) && (ch == null || m.ch === ch));
  },
  total() {
    return this.L().reduce((n, m) => n + this.stars(m.id), 0);
  },
  count() {
    const L = this.L();
    return { done: L.filter((m) => this.mask(m.id) & 1).length, total: L.length };
  },
  chNeed(ch) {
    // bölümü açmak için önceki bölümden kaç görev daha gerekli
    if (!ch || all()) return 0;
    const L = this.L(ch - 1),
      n = L.filter((m) => !m.own && !m.ozel).length - 2;
    return Math.max(this.chNeed(ch - 1), n - L.filter((m) => this.mask(m.id) & 1).length, 0);
  },
  acik(m) {
    if (all() || m.ozel) return true;
    if (this.chNeed(m.ch)) return false;
    const L = this.L(m.ch).filter((x) => !x.ozel);
    return L.indexOf(m) <= L.filter((x) => this.mask(x.id) & 1).length + 1;
  },
  nextM() {
    const L = this.L().filter((m) => this.acik(m) && (!m.own || hasPlane(m.pl)));
    return L.find((m) => !(this.mask(m.id) & 1)) || L.find((m) => this.mask(m.id) !== 7) || null;
  },
  next() {
    const m = this.nextM();
    return m ? { id: m.id, name: m.name, desc: gT(m.desc), pay: this.pay(m), ic: gic(m.ic) } : null;
  },
  rank(y) {
    let i = 0;
    while (i < GRR.length - 1 && y >= GRR[i + 1].y) i++;
    return i;
  },
  bval(b) {
    if (b.f === 'gorev') return this.count().done;
    if (b.f === 'gunluk') return this.S().g;
    return num(save.fstat[b.f], 0);
  },
  // bekleyen ödül sayısı (düğme rozeti için)
  badge() {
    const s = this.S(),
      y = this.total();
    return GRR.filter((r, i) => i && y >= r.y && !s.r[i]).length + GRB.filter((b) => !s.b[b.id] && this.bval(b) >= b.k).length;
  },
  // ilk bitirişte tam ödül, tekrarlarda üçte bir; yeni kazanılan her yıldız beşte bir ekler
  pay(m, mask) {
    const o = this.mask(m.id);
    if (mask == null) return o & 1 ? Math.round(m.pay * 0.05) * 10 : m.pay;
    const n = mask & ~o & 6;
    return (o & 1 ? Math.round(m.pay * 0.03) * 10 : m.pay) + ((n & 2 ? 1 : 0) + (n & 4 ? 1 : 0)) * Math.round(m.pay * 0.02) * 10;
  },
  // günlük görevler: herkese aynı üç görev, saat ve hava değişik
  gunL() {
    const k = this.day();
    if (this.gk === k && this.gl) return this.gl;
    const r = mulberry32(parseInt(k.replace(/-/g, ''), 10) * 7 + 3),
      P = [[], [], []];
    for (const m of this.L()) if (m.gun !== 0 && !m.own && !m.var) P[m.zor < 3 ? 0 : m.zor < 4 ? 1 : 2].push(m);
    this.gk = k;
    return (this.gl = P.map((L, i) => {
      const m = L[Math.floor(r() * L.length)];
      return { m, i, tod: m.tod || ['gun', 'aksam', 'gun', 'gece'][Math.floor(r() * 4)], pay: 4000 + i * 3000 };
    }));
  },

  // ---- uçuşa geçiş
  async start(id, o) {
    o = o || {};
    const m = mById(id);
    if (!m || (m.var && !m.var()) || this.busy) return false;
    if (o.gun == null && this.sec && this.sec.id === id) o = Object.assign({}, this.sec, o, { gun: this.sec.gun }); // aynı görevi yeniden
    o.pl = o.pl === undefined && o.pk ? o.pk : o.pl;
    if (o.gun == null && !this.acik(m)) {
      AU.deny();
      UI.toast('Bu görev henüz kilitli.');
      return false;
    }
    if (m.own && !hasPlane(m.pl)) {
      AU.deny();
      UI.toast('Bu göreve yalnız kendi ' + planeById(m.pl).name + ' uçağınla girebilirsin.');
      return false;
    }
    let pk = m.own ? m.pl : o.pl !== undefined ? o.pl : this.pk[id];
    if (pk && (!m.al.includes(pk) || !hasPlane(pk))) pk = '';
    if (pk && !UI.perf(pk).pf.fly) {
      AU.deny();
      UI.toast('Bu motorla uçak yerden kesilemez. Görev uçağını seç ya da motoru değiştir.');
      return false;
    }
    this.busy = 1;
    try {
      if (!(await UI.scene())) return false;
      this.wrap();
      const sec = { id, pk: pk || '', gun: o.gun, tod: o.gun != null ? this.gunL()[o.gun].tod : m.tod || 'gun' },
        ro = this.rota;
      this.rota = null; // geçici meydan aşağıda ya korunur ya geri alınır
      this.cik();
      if (ro && m.deniz) this.rota = ro;
      else if (ro) {
        HR.zor = null;
        await HR.apply();
      }
      if (m.deniz && !GK.sea(APT[0]) && !(await this.kiyi())) {
        UI.toast('Bu görev deniz kıyısında bir havalimanı istiyor. Haritadan kıyıdaki bir meydanı seç.');
        return false;
      }
      this.sec = sec;
      if (o.hizli) this.uc();
      else await this.perde(m, () => this.uc());
      return true;
    } finally {
      this.busy = 0;
    }
  },
  // deniz görevi için geçici olarak kıyı meydanına geç; seçim kayda işlenmez, çıkışta geri alınır
  async kiyi() {
    if (typeof HR === 'undefined' || !HR || !HR.bul || !HR.apply) return false;
    const v = HR.arr();
    for (const ic of ['LTAI', 'LTBJ', 'LTFE', 'LTBS', 'LTFM']) {
      const d = HR.bul(ic);
      if (!d || d === HR.dep()) continue;
      HR.zor = [d, v && v !== d ? v : HR.dep()];
      await HR.apply();
      if (GK.sea(APT[0])) return (this.rota = true);
    }
    HR.zor = null;
    await HR.apply();
    return false;
  },
  // arayüzün düğmeleri aynı göreve bağlansın: "Tekrar uç" görevi yeniden kurar, bitiş ekranı görevi anlatır
  wrap() {
    if (this.wr) return;
    this.wr = 1;
    const fly = UI.fly,
      end = UI.fend,
      pz = UI.fpause;
    UI.fly = function () {
      return GV.sec ? GV.uc() : fly.apply(this, arguments);
    };
    UI.fend = function (r) {
      const v = end.apply(this, arguments);
      if (r && r.m === 'gorev') GV.end(r);
      return v;
    };
    UI.fpause = function () {
      const v = pz.apply(this, arguments);
      GV.dur();
      return v;
    };
  },
  uc() {
    const q = this.sec,
      m = mById(q.id),
      F = save.fset,
      wx = F.wx,
      pl = save.plane,
      ft = save.fits,
      id = q.pk || m.pl;
    AU.music(false);
    GM.paused = false;
    UI.dirty = 1;
    FM.mouse = !!F.mouse;
    this.temiz();
    this.endUI(false);
    this.kurar = 1;
    if (!FMODES.some((x) => x.id === 'gorev')) FMODES.push({ id: 'gorev', gizli: 1, name: '', desc: '' });
    FMODES.find((x) => x.id === 'gorev').name = m.name;
    // hava, uçak ve ayarları yalnız bu çağrı boyunca değişir; kayıttaki seçimler hemen geri gelir
    try {
      F.wx = m.wx || 'sakin';
      if (FW.key !== q.tod || FW.wx !== F.wx) FW.set(q.tod);
      save.plane = id;
      if (!q.pk) save.fits = { [id]: m.fit || {} };
      FM.start('gorev');
    } finally {
      F.wx = wx;
      save.plane = pl;
      save.fits = ft;
      this.kurar = 0;
    }
    FM.view = m.gor || 0;
    UI.show('fhud');
  },
  // 'start' kancası: uçak ve gösterge hazır, görevin dünyası kurulur
  kur() {
    const m = mById(this.sec.id),
      A = APT[0],
      a = FM.a,
      M = (this.M = {
        m,
        g: new GX.T.Group(),
        G: [],
        F: [],
        W: [],
        fr: [],
        n: {},
        td: [],
        i: 0,
        t: 0,
        A,
        B: APT[1],
        D: A,
        s: GK.side(A),
        lim: m.lim || 0,
        kacan: 0,
        bm: 0,
        st: 0,
        lo: 1e9,
        hmn: 1e9,
        hmx: -1e9,
        sonT: 0,
      });
    this.oto = null;
    this.res = null;
    this.cur = { id: m.id, name: m.name, desc: gT(m.desc), pay: this.pay(m), ic: gic(m.ic) };
    GX.scene.add(M.g);
    FM.dest = A;
    FM.tdA = null;
    if (m.deniz) M.sea = GK.sea(A) || GK.land(M, 4200);
    m.kur(M);
    M.h0 = a.p.y;
    this.mark(M);
    this.hudInit(M);
    if (FM.st === 'uc') this.enter();
  },
  enter() {
    const M = this.M,
      g = M.G[M.i],
      a = FM.a;
    M.gir = M.i;
    if (g.on) g.on(M, a);
    if (g.r) FM.radio(g.r[0], g.r[1]);
    FHUD.l.h = '';
    FHUD.hint(gT(g.t), gT(g.h) || '', 7);
    this.hudList();
  },
  // her kare: sayaçlar, bozulma şartları, sıradaki hedef
  step(dt) {
    const M = this.M,
      a = FM.a;
    if (!M || FM.mode !== 'gorev') return;
    for (const f of M.W) f(dt);
    if (M.muz && !(M.bit && this.res && !this.res.ok)) this.muzik(M, dt);
    if (M.bit) return;
    // yatık başlanan lup da sayılsın: burun göğe, sonra yere bakıp tam tur tamamlanınca
    if (a.gnd || a.w.z < 0.03) M.lz = M.lu = 0;
    else {
      M.lz += a.w.z * dt;
      if (a.F.y > 0.75) M.lu = 1;
      else if (a.F.y < -0.75 && M.lu === 1) M.lu = 2;
      if (M.lu === 2 && M.lz > TAU - 0.95 && a.F.y > -0.75) {
        M.lz = M.lu = 0;
        this.trick('P');
      }
    }
    if (M.gir !== M.i) this.enter();
    M.t += dt * (FM.ap ? FM.tw : 1);
    if (!a.gnd && a.air > 1.5) {
      M.bm = Math.max(M.bm, Math.abs(a.bank) / RAD);
      M.st = Math.max(M.st, a.stall);
      M.hmn = Math.min(M.hmn, a.p.y);
      M.hmx = Math.max(M.hmx, a.p.y);
      M.lo = Math.min(M.lo, a.agl);
    }
    for (const f of M.F) {
      const w = f();
      if (w) return this.lose(w);
      if (M.bit) return;
    }
    if (M.lim && M.t > M.lim) return this.lose('Süre doldu');
    const g = M.G[M.i];
    if (g.f(M, a, dt) && !M.bit) {
      M.i++;
      if (M.i >= M.G.length) return this.win();
      AU.tone('sine', 784, 0, 0.1, 0.14);
      AU.tone('sine', 1175, 0, 0.1, 0.24, 0.1);
      this.enter();
    }
  },
  trick(k, s) {
    const M = this.M,
      g = M && !M.bit && M.G[M.i];
    if (!g || !g.key || (g.box && !inBox(M, FM.a))) return;
    // oyunun kendi lup olayı ile buradaki sayaç aynı lupu iki kez saymasın
    if (k === 'P') {
      if (M.t - (M.lt == null ? -9 : M.lt) < 5) return;
      M.lt = M.t;
    }
    if (k === 'P' ? g.key === 'P' : g.key === 'N' || g.key === (s > 0 ? 'R' : 'L')) {
      g.v++;
      M.sonT = M.t;
    }
  },
  // havada biten görev: uçak otopilotla uçmayı sürdürür, bitiş ekranı açılır
  son(r) {
    const M = this.M,
      a = FM.a;
    if (!M || M.bit || FM.done) return;
    if (!a.gnd) {
      const d = (A) => Math.hypot(A.x - a.p.x, A.z - a.p.z),
        to = d(APT[0]) < d(APT[1] || APT[0]) ? APT[0] : APT[1];
      this.oto = { to, th: a.thr, o: null, yaw: Math.random() * TAU };
    }
    FM.ap = null;
    FM.st = 'son';
    FM.finish(r);
  },
  win() {
    this.son({ gv: 1, L: { s: 0, vs: 0, cl: 0, rx: 0 } });
  },
  lose(why) {
    this.son({ gv: 1, bad: why });
  },
  // FM.finish kancası: yıldız, para, satırlar, kayıt
  finish(r, o) {
    const M = this.M,
      a = FM.a;
    if (FM.mode !== 'gorev' || !M) return;
    o.K.length = 0;
    o.pay = o.st = 0;
    if (M.bit) return;
    const m = M.m,
      g = M.G[M.i],
      L = r.L || { s: 0, vs: 0, cl: 0, rx: 0 };
    M.bit = 1;
    this.cur = null;
    if (!this.oto && !r.bad) this.oto = { yer: 1, yaw: 2.2 }; // yerde biten görevde de dış kamera
    if (!r.bad && !r.gv) {
      if (!g || !g.land || M.i !== M.G.length - 1) r.bad = 'Görev bitmeden indin';
      else if (L.A && M.D && L.A.id !== M.D.id) r.bad = 'Yanlış meydana indin';
      if (r.bad) r.soft = 1;
    }
    const S = this.S(),
      R = (this.res = { ok: !r.bad, m, mask: 0, kr: [], gun: 0, terfi: 0 });
    M.t = Math.max(M.t, 0.1);
    if (!r.bad) {
      R.mask = 1;
      m.y.forEach(([t, f], i) => {
        let k = false;
        try {
          k = !!f(M, a, L);
        } catch (e) {
          console.error('görev yıldızı ' + m.id, e);
        }
        if (k) R.mask |= 2 << i;
        R.kr.push([gT(t), k]);
      });
      const y0 = this.rank(this.total());
      R.ilk = !(this.mask(m.id) & 1);
      o.pay = this.pay(m, R.mask);
      const q = this.sec && this.sec.gun;
      if (q != null && S.d.y[q] !== 1) {
        const G = this.gunL()[q];
        if (G && G.m.id === m.id) {
          S.d.y[q] = 1;
          S.g++;
          R.gun = G.pay;
          if (S.d.y.every((x) => x === 1) && !S.d.b) {
            S.d.b = 1;
            R.gun += 6000;
          }
          o.pay += R.gun;
        }
      }
      S.y[m.id] = this.mask(m.id) | R.mask;
      S.n[m.id] = (num(S.n[m.id], 0) | 0) + 1;
      const y1 = this.rank(this.total());
      if (y1 > y0) R.terfi = y1;
      o.st = (R.mask & 1) + ((R.mask >> 1) & 1) + ((R.mask >> 2) & 1);
      if (r.gv) save.fstat.land--; // havada biten görev iniş sayılmaz (FM.finish birazdan bir ekler)
      o.K.push(['Süre', mmss(M.t)]);
      if (g && g.land) o.K.push(['Dokunuş', vsT(L.vs)], ['İniş puanı', L.s]);
      if (R.gun) o.K.push(['Günlük görev', '+' + fmt(R.gun) + ' TL']);
      this.st = o.st;
      HK.run('gorevBitti', m, o.st);
    } else o.K.push(['Süre', mmss(M.t)], ['Tamamlanan hedef', Math.min(M.i, M.G.length) + ' / ' + M.G.length]);
    $('#gv-hud').hidden = $('#gv-at').hidden = $('#gv-mk').hidden = true;
    if (M.bm3) M.bm3.visible = false;
  },
  // görevin dünyasını kaldır
  temiz() {
    const M = this.M;
    this.M = this.cur = this.oto = this.res = null;
    for (const id of ['#gv-hud', '#gv-at', '#gv-mk']) $(id).hidden = true;
    document.body.style.removeProperty('--snt');
    if (!M) return;
    for (const f of M.fr) {
      try {
        f();
      } catch (e) {
        console.error('görev temizliği', e);
      }
    }
    if (M.g.parent) M.g.parent.remove(M.g);
    M.g.traverse((o) => {
      if (o.isSprite) {
        o.material.dispose();
        return;
      }
      if (o.geometry) o.geometry.dispose();
      if (o.material && !o.userData.km) o.material.dispose();
      if (o.isInstancedMesh && o.dispose) o.dispose();
    });
  },
  // görevden çıkıldı: hava, meydan ve menü oyuncunun seçimine döner
  cik() {
    if (!this.sec) return;
    this.sec = null;
    this.temiz();
    const i = FMODES.findIndex((x) => x.id === 'gorev'),
      F = save.fset;
    if (i >= 0) FMODES.splice(i, 1);
    if (FW.g && (FW.key !== F.tod || FW.wx !== F.wx)) FW.set(F.tod);
    this.endUI(false);
    const r = this.rota;
    this.rota = null;
    if (r && typeof HR !== 'undefined') {
      HR.zor = null;
      setTimeout(() => HR.apply(), 0);
    }
  },
  jatoKey: () => (KDEF.jato ? FHUD.key('jato', 'ROKET düğmesi') : 'ROKET düğmesine bas'),
  // gösteri müziği: marş gibi kısa bir tema
  muzik(M, dt) {
    if (!save.set.music || !AU.ctx) return;
    M.mt = (M.mt || 0) + dt;
    const sp = 60 / 126 / 2;
    if (M.mt < sp) return;
    M.mt %= sp;
    const i = (M.ms = ((M.ms == null ? -1 : M.ms) + 1) % 64),
      B = [0, 0, -4, -4, 3, 3, -2, -2][i >> 3],
      T = [12, -1, 12, 15, 19, -1, 15, 12, 10, -1, 10, 14, 17, -1, 14, 10, 8, -1, 8, 12, 15, -1, 19, 20, 19, -1, 17, 15, 14, -1, 10, 7],
      f = (n) => 146.83 * Math.pow(2, n / 12),
      n = T[i % 32];
    if (i % 2 === 0) AU.tone('triangle', f(B - 12), 0, 0.1, 0.22);
    if (i % 4 === 0) AU.noiseHit('lowpass', 160, 1, 0.2, 0.12, 60);
    if (i % 4 === 2) AU.noiseHit('highpass', 5200, 0.8, 0.045, 0.08);
    if (n >= 0) {
      AU.tone('sawtooth', f(n + (i > 31 ? 12 : 0)), 0, 0.032, 0.24);
      AU.tone('triangle', f(n), 0, 0.06, 0.3);
    }
  },
  flash() {
    const f = $('#gv-fl');
    f.classList.remove('on');
    void f.offsetWidth;
    f.classList.add('on');
    AU.noiseHit('highpass', 3200, 1, 0.12, 0.05);
    AU.noiseHit('highpass', 2400, 1, 0.1, 0.07, 1200);
  },
});

// ---------- görev kartında görünen adımlar (uçuşta canlı liste gösterilir)
const GHD = {
  ilk: () => ['Gazı aç, piste hâkim ol, havalan', 'Flapları kapat', UN.H(280) + ' yüksekliğe tırman'],
  dort: () => ['Güneye, batıya, kuzeye ve doğuya dön', 'Her yönde iki saniye düz uç'],
  yavas: () => ['Flapları tam aç', 'On saniye en düşük hızda kal', 'Flapları kapat, yeniden hızlan'],
  inis1: () => ['Süzülüşü koru', 'Piste in ve tam dur'],
  dokun: () => ['Piste üç kez dokun', 'Her dokunuştan sonra yeniden havalan'],
  tur: () => ['Havalan', 'Altı halkadan sırayla geç', 'Piste in ve dur'],
  yalniz: () => ['Uçağı çalıştır, piste taksi yap', 'Üç halkayla meydanı dolan', 'Piste in ve dur'],
  nokta: () => ['Altın bölgeye nişan al', 'Tekerleri bölgenin içine koy ve dur'],
  kisa: () => ['Kırmızı çizgiden önce havalan', 'Balonların üstünden geç', UN.H(150) + ' yüksekliğe tırman'],
  yanruz: () => ['Rüzgâra karşı burun ver', 'Pist ortasına in ve dur'],
  balon: () => ['Yedi balonun yanından geç', 'Hiçbirine dokunma'],
  gece: () => ['Pist ışıklarını bul', 'Piste in ve dur'],
  karpist: () => ['Pistin başına in', 'Ters itkiyle yavaşla ve dur'],
  sispist: () => ['Süzülüşte kal', 'Piste in ve dur'],
  dagkurtar: () => ['Havalan, turuncu dumana uç', 'Çemberin üstünde altı saniye dur', 'H işaretine dön ve in'],
  foto: () => ['Meydanı merkezde tut', 'Tam bir çember çiz'],
  konfor: () => ['Dört kapıdan geç', 'Yolcu rahatlığını yüzde ellinin üstünde tut'],
  posta: () => ['Üç köyün çemberini bul', 'Her çembere bir paket bırak'],
  arama: () => ['Arama bölgesine git', 'Turuncu dumanı ve tekneyi bul', 'Yanına can salı bırak'],
  yangin: () => ['Dumana doğru hizalan', 'Yangına iki kez su isabet ettir'],
  motorsuz: () => ['Motorsuz süzülerek piste ulaş', 'İn ve dur'],
  organ: () => ['3 dakika 20 saniyede yetiş', 'Piste in ve dur'],
  firtina: () => ['Hamlelere karşı kanatları düz tut', 'Piste in ve dur'],
  rehber: () => ['Kaybolan uçağı bul', 'Kanat salla', 'Öğrenciyi meydana getir'],
  agir: () => ['Pist bitmeden havalan', 'İniş takımını topla', UN.H(450) + ' yüksekliğe tırman'],
  yakit: () => ['Dört kapıdan geç', 'En çok ' + fmt(GV.yk0) + ' kg yakıt yak'],
  denetim: () => ['Yedi direğin yanından geç', 'Geçerken yerden en çok ' + UN.H(180) + ' yüksekte ol'],
  sinav: () => ['Altı emri sırayla uygula', 'Her emir için bir dakikan var'],
  vip: () => ['Yolcu rahatlığını koru', 'Kimseyi uyandırmadan in'],
  pasgec: () => ['Yaklaşmaya başla', '“Pas geç” emrinde tam gaz tırman', UN.H(400) + ' yüksekliğe çık'],
  tarife: () => ['Havalan ve ' + UN.H(500) + ' yüksel', 'Karşı şehre uç', 'Piste in ve dur'],
  alcak: () => ['Pist boyunca ' + UN.H(30) + ' altında uç', 'Sonunda ' + UN.H(350) + ' yüksel'],
  tunel: () => ['İki halkayla ilk tünele hizalan', 'Dağın içinden geç', 'Halkaları izle, ikinci tünelden de geç', 'Gökyüzüne tırman'],
  dikey: () => ['Hız topla', '25 saniyede ' + UN.H(2500) + ' tırman'],
  ses: () => ['Mach 1’i geç', '20 saniye ses üstünde kal'],
  irtifa: () => ['Havalan, takımı topla', UN.H(9000) + ' yüksekliğe çık'],
  hiz: () => [UN.S(1500 / 3.6) + ' hıza ulaş', 'Hızlanabildiğin kadar hızlan'],
  hedef: () => ['Altı hedef balonunu bitir'],
  onleme: () => ['Sessiz uçağa yetiş', 'Sekiz saniye yanında uç', 'Kanat salla'],
  jato: () => ['Tam gaz ver, roketleri ateşle', UN.H(300) + ' yüksekliğe tırman'],
  uzay: () => ['Rampaya yaklaş', 'Geri sayımda bölgede kal', 'Roketi uğurla'],
  sahip: () => ['Mach 1,45’e ulaş', UN.H(11000) + ' yüksekliğe çık'],
  tono: () => ['Sağa tam takla', 'Sola tam takla', 'Kanatları düzelt'],
  ters: () => ['Ters dön, sekiz saniye kal', 'Yarım tur daha at ve düzel'],
  lup: () => ['Art arda iki tam lup at'],
  slalom: () => ['On iki halkadan geç', 'En çok üç halka kaçır'],
  kol: () => ['Lidere yetiş', 'Kırk saniye yanında uç'],
  seri: () => ['Ara vermeden altı takla at'],
  gecegos: () => ['Bir takla at', 'Bir lup at', 'İki takla daha at'],
  kulup: () => ['Üç takla at', 'Bir lup at'],
  prova: () => ['Pist boyunca alçak geçiş', 'Sağa ve sola takla', 'Meydan üstünde lup'],
  final: () => ['Havalan', 'İki takla sağa, lup, iki takla sola', 'Tribün önünden alçak geçiş', 'Piste in ve dur'],
};

// ---------- uçuş göstergesi: hedef listesi, dünyadaki işaret, görev düğmesi
Object.assign(GV, {
  // hedefi gösteren altın ışık sütunu ve ekrandaki ok
  mark(M) {
    const T = GX.T;
    if (!this.bt)
      this.bt = GX.tex(8, 128, (x) => {
        const g = x.createLinearGradient(0, 0, 0, 128);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.75, 'rgba(255,255,255,.55)');
        g.addColorStop(1, 'rgba(255,255,255,1)');
        x.fillStyle = g;
        x.fillRect(0, 0, 8, 128);
      });
    const m = (M.bm3 = new T.Mesh(
      new T.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0),
      new T.MeshBasicMaterial({
        map: this.bt,
        color: '#ffc44a',
        transparent: true,
        opacity: 0.3,
        blending: T.AdditiveBlending,
        depthWrite: false,
        side: T.DoubleSide,
        fog: false,
      }),
    ));
    m.visible = false;
    m.frustumCulled = false;
    M.g.add(m);
    M.v = new T.Vector3();
  },
  hudInit(M) {
    $('#gv-hud').hidden = false;
    $('#gv-ht').textContent = M.m.name;
    // roket düğmesi listenin altına iner, saati örtmez
    if (!this.ro && window.ResizeObserver) {
      const h = $('#gv-hud');
      this.ro = new ResizeObserver(() => h.offsetHeight && document.body.style.setProperty('--snt', h.offsetTop + h.offsetHeight + 8 + 'px'));
      this.ro.observe(h);
    }
    $('#gv-hi').innerHTML = gic(M.m.ic);
    this.tx = {};
    this.mh = this.ao = this.ag = this.mo = undefined;
    this.ht = 0;
    this.hudList();
  },
  set(id, v) {
    if (this.tx[id] !== v) {
      this.tx[id] = v;
      $(id).textContent = v;
    }
  },
  hudList() {
    const M = this.M,
      L = $('#gv-gl');
    L.innerHTML = '';
    M.G.forEach((g, i) => {
      const e = el('li', i < M.i ? 'ok' : i === M.i ? 'cu' : '');
      e.innerHTML = i < M.i ? gic('ok') : '<i></i>';
      e.append(el('span', '', gT(g.t)));
      L.append(e);
    });
    // uzun listede yalnız sıradaki hedefin çevresi görünsün
    const n = M.G.length;
    [...L.children].forEach((e, i) => (e.hidden = n > 5 && (i < Math.min(M.i - 1, n - 4) || i > Math.max(M.i + 2, 3))));
    this.set('#gv-hn', Math.min(M.i + 1, n) + ' / ' + n);
  },
  // her kare: işaret; saniyede yedi kez: yazılar
  hud(dt) {
    const M = this.M,
      a = FM.a;
    if (!M || M.bit || FM.mode !== 'gorev' || !FM.on) return;
    const g = M.G[M.i],
      uc = FM.st === 'uc',
      p = uc && g && g.p ? (typeof g.p === 'function' ? g.p(M) : g.p) : null,
      K = $('#gv-mk'),
      C = GX.cam;
    if (p) {
      const d = p.distanceTo(a.p);
      C.updateMatrixWorld();
      const v = M.v.copy(p).applyMatrix4(C.matrixWorldInverse),
        beh = v.z > -0.5,
        th = Math.tan((C.fov * RAD) / 2),
        W = GX.VW,
        H = GX.VH;
      let nx = v.x / (Math.abs(v.z) * th * (W / H) + 1e-6),
        ny = v.y / (Math.abs(v.z) * th + 1e-6);
      const mx = 1 - 100 / W,
        yT = 1 - 210 / H,
        yB = -1 + 230 / H;
      let out = beh;
      if (beh) ny = Math.min(ny, -0.2);
      if (beh || Math.abs(nx) > mx || ny > yT || ny < yB) {
        out = true;
        const k = Math.max(Math.abs(nx) / mx, ny > 0 ? ny / yT : ny / yB, beh ? 1e-3 : 0);
        nx /= k;
        ny /= k;
      }
      const x = Math.round(((nx + 1) / 2) * W * 2) / 2,
        y = Math.round(((1 - ny) / 2) * H * 2) / 2;
      K.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      if (this.mo !== out) {
        this.mo = out;
        K.classList.toggle('out', out);
      }
      if (out) $('#gv-ma').style.transform = 'rotate(' + Math.round((Math.atan2(nx * W, ny * H) / RAD)) + 'deg)';
      const f = clamp((d - 350) / 1500, 0, 1) * (g.land ? 0.5 : 1);
      M.bm3.visible = f > 0.01;
      if (M.bm3.visible) {
        const w = clamp(d * 0.006, 6, 60);
        M.bm3.position.set(p.x, FW.ground(p.x, p.z), p.z);
        M.bm3.scale.set(w, Math.max(500, p.y - M.bm3.position.y + 260), w);
        M.bm3.material.opacity = (0.26 + Math.sin(GX.time * 2.4) * 0.05) * f;
      }
      if (this.mh !== false) K.hidden = this.mh = false;
      M.dist = d;
    } else {
      M.bm3.visible = false;
      if (!this.mh) K.hidden = this.mh = true;
    }
    const at = !!(uc && g && g.yk && M.yk && M.yk.n > 0);
    if (this.ao !== at) {
      this.ao = at;
      $('#gv-at').hidden = !at;
    }
    if (at && this.ag !== !!M.yk.ok) $('#gv-at').classList.toggle('iyi', (this.ag = !!M.yk.ok));
    this.ht -= dt;
    if (this.ht > 0) return;
    this.ht = 0.14;
    if (p) this.set('#gv-md', UN.D(M.dist));
    if (at) this.set('#gv-an', '×' + M.yk.n);
    const kal = M.lim ? Math.max(0, M.lim - M.t) : M.t;
    this.set('#gv-ti', mmss(M.lim ? Math.ceil(kal) : kal));
    $('#gv-ti').classList.toggle('az', !!M.lim && kal < 20);
    if (M.lim && kal < 10 && Math.ceil(kal) !== M.tk) {
      M.tk = Math.ceil(kal);
      AU.tone('square', 880, 0, 0.04, 0.07);
    }
    const t = g && uc ? (g.nb && g.s === undefined ? g.v + ' / ' + g.n : g.s ? g.s(M, a) : '') : '';
    this.set('#gv-in', t || '');
    const k = g && uc && g.k ? clamp(g.k(M, a) || 0, 0, 1) : g && g.nb ? g.v / g.n : -1;
    $('#gv-pb').hidden = k < 0;
    if (k >= 0) $('#gv-pi').style.transform = 'scaleX(' + k.toFixed(3) + ')';
  },
  // duraklatma ekranı: hedefler ve yıldız şartları
  dur() {
    const M = this.M,
      B = $('#gv-pz');
    B.hidden = $('#gv-fzg').hidden = !(this.sec && M);
    if (B.hidden) return;
    B.innerHTML = '';
    const u = el('ul', 'gv-ls');
    M.G.forEach((g, i) => {
      const e = el('li', i < M.i ? 'ok' : i === M.i ? 'cu' : '');
      e.innerHTML = i < M.i ? gic('ok') : '<i></i>';
      e.append(el('span', '', gT(g.t)));
      u.append(e);
    });
    B.append(u, this.kriter(M.m));
    if (M.m.ip) B.append(el('p', 'gv-ip', gT(M.m.ip)));
    $('#fz-d').textContent = M.m.name + ' · ' + FM.a.P.name;
  },
  // üç yıldızın şartları; kr verilirse sonuçları gösterir
  kriter(m, kr) {
    const U = el('ul', 'gv-kr'),
      k = this.mask(m.id);
    [['Görevi tamamla'], ...m.y].forEach(([t], i) => {
      const on = kr ? (i ? kr[i - 1][1] : true) : !!(k & (1 << i)),
        e = el('li', on ? 'on' : '');
      e.innerHTML = STAR;
      e.append(el('span', '', gT(t)));
      U.append(e);
    });
    return U;
  },
  // bitiş ekranı
  end(r) {
    const M = this.M,
      R = this.res;
    if (!M || !R || !this.sec) return;
    const m = M.m,
      F = $('#gv-fe'),
      n = R.ok ? this.sonra(m) : null;
    this.endUI(true);
    $('#fe-t').textContent = R.ok ? (M.son || ['Görev tamam'])[0] : r.bad;
    $('#fe-n').textContent = R.ok ? (M.son || ['', ''])[1] : gT(m.ip) || 'Bir daha dene.';
    F.innerHTML = '';
    F.append(el('span', 'lx-chip', R.ok ? (R.ilk ? 'Görev tamamlandı' : 'Yeniden tamamlandı') : 'Görev tamamlanamadı'));
    F.firstChild.classList.toggle('kt', !R.ok);
    if (R.ok) {
      F.append(this.kriter(m, R.kr));
      if (!all()) {
        const p = el('div', 'gv-od');
        p.innerHTML = gic('para');
        const b = el('b', '', '0 TL');
        p.append(b);
        F.append(p);
        const t0 = performance.now(),
          f = (t) => {
            const k = clamp((t - t0) / 900, 0, 1);
            b.textContent = '+' + fmt(r.pay * (1 - Math.pow(1 - k, 3))) + ' TL';
            if (k < 1 && b.isConnected) requestAnimationFrame(f);
          };
        requestAnimationFrame(f);
      }
      if (R.terfi) {
        const p = el('div', 'gv-tf');
        p.innerHTML = this.rozet(R.terfi);
        p.append(el('span', '', 'Yeni rütben'), el('b', '', GRR[R.terfi].n));
        F.append(p);
      }
    }
    const K = $('#fe-kv');
    if (K.children.length > 1 && K.firstChild.textContent === 'Kazandığın para') {
      K.firstChild.remove();
      K.firstChild.remove();
    }
    const g = $('#gv-fn');
    g.hidden = !n;
    if (n) {
      g.textContent = 'Sıradaki: ' + n.name;
      g.onclick = () => this.start(n.id);
    }
    $('#fe-re').classList.toggle('lx-btn', !n);
  },
  // bitirilen görevden sonra oynanacak görev
  sonra(m) {
    const L = this.L().filter((x) => x !== m && this.acik(x) && !(this.mask(x.id) & 1) && (!x.own || hasPlane(x.pl)));
    return L.find((x) => x.ch === m.ch) || L[0] || null;
  },
  endUI(on) {
    $('#s-fend').classList.toggle('gv', on);
    $('#fhud').classList.toggle('gvs', on);
    $('#gv-fe').hidden = $('#gv-fb').hidden = !on;
    $('#fe-pl').hidden = on;
    const x = $('#fe-gv');
    if (x) x.hidden = on;
    $('#fe-re').textContent = on ? 'Tekrar dene' : 'Tekrar uç';
    if (!on) {
      $('#gv-fn').hidden = true;
      $('#fe-re').classList.remove('lx-btn');
      $('#gv-pz').hidden = $('#gv-fzg').hidden = true;
    }
  },
});

// ---------- görev ekranı: solda sade liste, sağda uçak ve UÇ düğmesi
Object.assign(GV, {
  // rütbe rozeti: kanat ve yıldızlar
  rozet(i) {
    const on = i / (GRR.length - 1),
      w = Array.from({ length: 3 }, (_, k) => '<path d="M' + (27 - k) + ' ' + (23 + k * 4) + 'L' + (5 + k * 5) + ' ' + (17 + k * 5) + 'l3 ' + (4 - k * 0.6) + ' ' + (18 - k * 5) + ' 4z"/>').join('');
    return (
      '<svg class="gv-rz" viewBox="0 0 64 48" aria-hidden="true"><g fill="currentColor">' +
      w +
      '<g transform="matrix(-1 0 0 1 64 0)">' +
      w +
      '</g></g><path d="M32 6l11 4.500v11c0 9-5 14.500-11 17.500-6-3-11-8.500-11-17.500v-11z" fill="none" stroke="currentColor" stroke-width="2.200"/>' +
      (i === GRR.length - 1
        ? '<path d="M24.500 26l7.500-13 7.500 13-7.500-3.200z" fill="#c8202f" stroke="none"/>'
        : Array.from({ length: Math.min(3, Math.ceil(on * 4)) }, (_, k) => '<path d="M25 ' + (28 - k * 6) + 'l7-3.500 7 3.500" fill="none" stroke="currentColor" stroke-width="2.400"/>').join('') +
          (i > 4 || !i ? '<circle cx="32" cy="' + (i ? 12.5 : 22) + '" r="' + (i ? 1.6 : 3) + '" fill="currentColor"/>' : '')) +
      '</svg>'
    );
  },
  yildiz: (k) => '<span class="gv-st">' + [0, 1, 2].map((i) => STAR.replace('<svg', '<svg' + (k & (1 << i) ? ' class="y"' : ''))).join('') + '</span>',
  hava: (m, tod) => FTHEME[tod].name + ({ ruzgar: ', rüzgârlı', firtina: ', fırtınalı', kar: ', karlı', sis: ', sisli', yagmur: ', yağmurlu', kapali: ', kapalı' }[m.wx] || ''),

  async open(id) {
    if (!(await UI.scene())) return;
    this.cik();
    this.wrap();
    FS.off();
    FM.on = false;
    FM.home = false;
    GM.paused = false;
    GX.cv.style.filter = '';
    FM.cmp = false;
    if (FM.eo) FM.engOff();
    const n = (id && mById(id)) || this.nextM();
    this.sel = null;
    this.sh = '';
    const acik = this.oa;
    this.oa = 1;
    if (id || acik == null) this.tab = n ? n.ch : 0;
    Object.assign(FM.orb || {}, { a: 2.2, e: 0.1, d: 1, auto: true });
    UI.show('s-gorev');
    AU.music(true);
    this.pick(n && n.ch === this.tab ? { m: n } : null);
    this.draw();
    this.goster(true);
    if (GX.q !== 'low') {
      FM.park();
      FM.repark();
    }
  },
  // ekrandan çıkış: oyuncunun kendi uçağı geri gelir
  kapat() {
    if (this.tab === 7) return this.sekme(0);
    clearTimeout(this.pt);
    this.sh = '';
    UI.home();
  },
  pick(s) {
    if (!s) {
      const L = this.L(this.tab < 6 ? this.tab : 0);
      s = { m: L.find((m) => this.acik(m) && !(this.mask(m.id) & 1)) || L[0] };
    }
    this.sel = s;
  },
  // seçili görevin uçağı sahneye gelir
  goster(now) {
    clearTimeout(this.pt);
    const f = () => {
      if (UI.cur !== 's-gorev' || !this.sel) return;
      const m = this.sel.m,
        o = this.pk[m.id] || (m.own && hasPlane(m.pl) ? m.pl : ''),
        id = o || m.pl,
        k = id + (o ? '*' : '') + (m.fit ? m.id : '');
      if (this.sh === k && FM.st === 'hangar' && FM.a && FM.a.id === id) return;
      const orb = FM.orb;
      FM.show(id, o ? undefined : Object.assign(factory(id), m.fit || {}));
      FM.orb = orb || FM.orb;
      this.sh = k;
      UI.dirty = 1; // ana ekran oyuncunun kendi uçağını yeniden kursun
    };
    if (now) f();
    else this.pt = setTimeout(f, 220);
  },
  secim(s, kay) {
    this.sel = s;
    AU.click();
    this.brief();
    for (const c of document.querySelectorAll('#gv-rl .gv-c')) {
      const on = c.dataset.id === s.m.id && (c.dataset.g || '') === (s.gun == null ? '' : String(s.gun));
      c.setAttribute('aria-pressed', on);
      if (on && kay) c.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    this.goster();
  },
  // 0-5 bölümler, 6 günlük görevler, 7 rütbeler
  sekme(i) {
    this.tab = i;
    AU.click();
    if (i < 6) this.pick(null);
    else if (i === 6) this.sel = Object.assign({ gun: 0 }, { m: this.gunL()[0].m });
    this.draw();
    this.goster();
  },
  draw() {
    const y = this.total(),
      i = this.tab,
      bd = this.badge(),
      R = $('#gv-rk'),
      S7 = i === 7,
      D = this.S().d;
    R.innerHTML = STAR;
    R.append(el('b', '', y + ' / ' + this.L().length * 3));
    if (bd && !S7) R.append(el('em', 'rz', String(bd)));
    R.setAttribute('aria-pressed', S7);
    $('#gv-tb').hidden = $('#gv-rl').hidden = $('#gv-in1').hidden = $('#gv-go').hidden = S7;
    $('#gv-pg').hidden = !S7;
    if (S7) this.rutbe();
    else {
      const q = i < 6 ? this.chNeed(i) : 0,
        L = i < 6 ? this.L(i) : null;
      $('#gv-bn').textContent = i < 6 ? GRC[i].n : 'Bugünün görevleri';
      $('#gv-bs').textContent =
        i === 6
          ? D.b
            ? 'Üçü de tamam, yarın yenileri gelir'
            : 'Üçünü de bitir, ' + fmt(6000) + ' TL daha kazan'
          : q
            ? 'Açmak için ' + q + ' görev daha tamamla'
            : L.filter((m) => this.mask(m.id) & 1).length + ' / ' + L.length + ' tamam';
      this.brief();
      this.rail();
    }
    UI.money();
  },
  // seçili görev: adı, tek cümle hedef, ödül
  brief() {
    const s = this.sel,
      m = s.m,
      G = s.gun != null ? this.gunL()[s.gun] : null,
      ac = G ? true : this.acik(m),
      tod = G ? G.tod : m.tod || 'gun',
      sat = m.own && !hasPlane(m.pl),
      dn = G && this.S().d.y[s.gun] === 1,
      st = $('#gv-go'),
      p = this.pk[m.id] || m.pl;
    $('#gv-k').textContent = planeById(p).name + ' · ' + this.hava(m, tod);
    $('#gv-h').textContent = m.name;
    $('#gv-d').textContent = gT(m.desc);
    $('#gv-od').textContent = all() ? '' : 'Ödül ' + fmt(this.pay(m) + (G && !dn ? G.pay : 0)) + ' TL';
    st.classList.toggle('kl', !ac || !!sat);
    st.setAttribute('aria-label', !ac ? 'Görev kilitli' : sat ? 'Uçağı satın al' : 'Göreve başla: ' + m.name);
    st.onclick = () => {
      if (!ac) {
        AU.deny();
        const q = this.chNeed(m.ch);
        UI.toast(q ? 'Bu bölüm için önceki bölümden ' + q + ' görev daha tamamla.' : 'Önce bu bölümden bir görev daha tamamla.');
      } else if (sat) {
        AU.deny();
        UI.toast('Bu görev kendi ' + planeById(m.pl).name + ' uçağınla uçulur: ' + fmt(planeById(m.pl).price) + ' TL.');
        UI.pv = m.pl;
        UI.hangar('pl');
      } else this.start(m.id, { gun: s.gun });
    };
  },
  // ayrıntı penceresi: hikâye, hedefler, yıldız şartları, uçak seçimi
  ayrinti(on) {
    $('#gv-dt').classList.toggle('on', on);
    if (!on) return;
    const B = $('#gv-bd'),
      m = this.sel.m;
    $('#gv-dh').textContent = m.name;
    B.innerHTML = '';
    B.append(el('p', 'gv-hk', gT(m.h)));
    const g = el('ol', 'gv-ad');
    for (const t of (GHD[m.id] || (() => [gT(m.desc)]))()) g.append(el('li', '', t));
    B.append(el('h3', 'lab', 'Hedefler'), g, el('h3', 'lab', 'Üç yıldız için'), this.kriter(m));
    const O = m.own ? [] : m.al.filter((id) => hasPlane(id) && !(all() && !save.planes[id]));
    if (O.length) {
      const me = this.pk[m.id] || '',
        u = UI.seg([['', 'Görev uçağı (' + planeById(m.pl).name + ')'], ...O.map((id) => [id, 'Kendi ' + planeById(id).name + ' uçağın'])], me, (id) => {
          this.pk[m.id] = id;
          this.brief();
          this.goster(true);
          this.ayrinti(true);
        });
      u.classList.add('gv-uc');
      B.append(el('h3', 'lab', 'Uçak'), u);
    }
    if (m.ip) B.append(el('p', 'vd gv-ipc', gT(m.ip)));
  },
  rail() {
    const R = $('#gv-rl'),
      G = this.tab === 6,
      D = this.S().d,
      L = G ? this.gunL() : this.L(this.tab);
    R.innerHTML = '';
    L.forEach((x, j) => {
      const m = G ? x.m : x,
        k = this.mask(m.id),
        ac = G || this.acik(m),
        ta = G ? D.y[j] === 1 : k & 1,
        c = el('button', 'gv-c' + (ac ? '' : ' kl'));
      c.dataset.id = m.id;
      if (G) c.dataset.g = j;
      const n = el('i', 'gv-no');
      if (ta || !ac) n.innerHTML = gic(ta ? 'ok' : 'kilit');
      else n.textContent = j + 1;
      c.append(n, el('b', '', m.name));
      c.insertAdjacentHTML('beforeend', this.yildiz(k));
      c.setAttribute('aria-pressed', this.sel.m === m && (G ? this.sel.gun === j : this.sel.gun == null));
      c.setAttribute('aria-label', m.name + (ac ? '' : ', kilitli') + (k ? ', ' + this.stars(m.id) + ' yıldız' : ''));
      c.onclick = () => this.secim(G ? { m, gun: j } : { m }, 1);
      R.append(c);
    });
    const on = R.querySelector('[aria-pressed=true]');
    R.scrollTop = on ? Math.max(0, on.offsetTop - R.offsetTop - (R.clientHeight - on.offsetHeight) / 2) : 0;
  },
  // rütbe yolu ve başarımlar
  rutbe() {
    const P = $('#gv-pg'),
      y = this.total(),
      s = this.S(),
      r = this.rank(y),
      t0 = P.scrollTop;
    P.innerHTML = '';
    const A = el('div', 'gv-yl');
    GRR.forEach((q, i) => {
      const c = el('div', 'gv-rt' + (y >= q.y ? ' on' : '') + (i === r ? ' cu' : ''));
      c.innerHTML = this.rozet(i);
      c.append(el('b', '', q.n));
      const z = el('em');
      z.innerHTML = STAR + q.y;
      c.append(z);
      if (i) {
        const h = y >= q.y,
          al = !!s.r[i],
          b = el('button', 'gv-sn' + (h && !al ? ' hz' : al ? ' al' : ''));
        b.innerHTML = gic(al ? 'ok' : 'sandik');
        b.append(el('span', '', q.para ? fmt(q.para) + ' TL' : engById(q.eng).n + ' motoru'));
        b.append(el('small', '', al ? 'Alındı' : h ? 'Ödülü al' : q.y - y + ' yıldız kaldı'));
        b.onclick = () => {
          if (al || !h) return h ? 0 : AU.deny();
          s.r[i] = 1;
          if (q.para) save.money += q.para;
          else if (save.eng && save.eng[q.eng]) save.money += Math.round(engById(q.eng).price * 0.4);
          else save.eng[q.eng] = true;
          AU.fanfare();
          UI.toast(q.para ? fmt(q.para) + ' TL kazandın!' : engById(q.eng).n + ' motoru artık senin!');
          Store.changed();
          this.draw();
        };
        c.append(b);
      }
      A.append(c);
    });
    const B = el('div', 'gv-bs');
    for (const b of GRB) {
      const v = this.bval(b),
        h = v >= b.k,
        al = !!s.b[b.id],
        c = el('div', 'gv-bk' + (h ? ' on' : ''));
      c.innerHTML = gic(b.ic);
      const d = el('div');
      d.append(el('b', '', b.n), el('span', '', b.d));
      const p = el('i', 'gv-br');
      p.append(el('i'));
      p.firstChild.style.transform = 'scaleX(' + clamp(v / b.k, 0, 1).toFixed(3) + ')';
      d.append(p);
      const q = el('button', 'gv-sn' + (h && !al ? ' hz' : al ? ' al' : ''));
      q.innerHTML = al ? gic('ok') : '';
      q.append(el('span', '', fmt(b.p) + ' TL'), el('small', '', al ? 'Alındı' : h ? 'Ödülü al' : b.k > 2 ? fmt(Math.min(v, b.k)) + ' / ' + fmt(b.k) : 'Bekliyor'));
      q.onclick = () => {
        if (al || !h) return;
        s.b[b.id] = 1;
        save.money += b.p;
        AU.buy();
        UI.toast(b.n + ': ' + fmt(b.p) + ' TL kazandın!');
        Store.changed();
        this.draw();
      };
      c.append(d, q);
      B.append(c);
    }
    P.append(el('h3', 'lab', 'Rütbeler'), A, el('h3', 'lab', 'Başarımlar'), B);
    P.scrollTop = t0;
  },
  // başlangıç perdesi: görev adı büyük harflerle, arkada dünya hazırlanır
  async perde(m, f) {
    const O = $('#gv-ov');
    $('#gv-o1').textContent = GRC[m.ch].n;
    $('#gv-o2').textContent = m.name;
    $('#gv-o3').textContent = gT(m.desc);
    O.hidden = false;
    void O.offsetWidth;
    O.className = 'on';
    AU.tone('triangle', 196, 0, 0.12, 1.1);
    AU.tone('triangle', 294, 0, 0.1, 1.0, 0.12);
    AU.tone('triangle', 392, 0, 0.1, 1.2, 0.24);
    const bek = (ms) => new Promise((r) => setTimeout(r, ms));
    await bek(420);
    let ok;
    try {
      ok = f();
      if (ok !== false && FM.on) {
        GM.paused = true;
        FS.off();
        GM.drawn = false;
        await bek(1050);
      }
    } finally {
      if (FM.on && UI.cur === 'fhud') GM.paused = false;
      O.className = '';
      setTimeout(() => {
        if (!O.className) O.hidden = true;
      }, 450);
    }
    return ok;
  },
});

// ---------- bağlantılar
HK.on('start', (mode) => {
  if (mode !== 'gorev' || !GV.sec) return;
  GV.kur();
  return true;
});
HK.on('show', () => {
  if (!GV.kurar && GV.sec) {
    GV.cik();
    FM.nU.value = FW.key === 'gece' ? 1 : (FTHEME[FW.key] || 0).al ? 0.35 : 0;
  }
});
HK.on('step', (dt) => GV.step(dt));
HK.on('frame', (dt) => GV.M && GV.hud(dt));
HK.on('finish', (r, o) => GV.finish(r, o));
HK.on('takla', (s) => GV.trick(s > 0 ? 'R' : 'L', s));
HK.on('loop', () => GV.trick('P'));
HK.on('jato', () => {
  if (GV.M) GV.M.n.jato = 1;
});
HK.on('roket', (f) => {
  if (GV.M) GV.M.n.rk = f;
});
HK.on('td', (v) => {
  const M = GV.M;
  if (!M || M.bit) return;
  M.td.push(v);
  if (M.onTd) M.onTd(v, FM.a);
});
HK.on('act', (k) => {
  const M = GV.M;
  if (!M || FM.mode !== 'gorev') return;
  if (k === 'gv') {
    GK.at();
    return true;
  }
  if (k === 'ap' && M.m.ap === 0 && !FM.ap && FM.st === 'uc') {
    AU.deny();
    UI.toast('Bu görevde kumanda sende, otopilot kapalı.');
    return true;
  }
});
HK.on('cam', (dt, C, v2, up) => {
  const a = FM.a;
  // havada biten görev: kamera uçağın çevresinde ağır ağır döner
  const o = GV.oto;
  if (o && FM.st === 'son') {
    o.yaw += dt * 0.16;
    const S = a.S,
      L = Math.max(S.len, S.span) * 1.25 + 4;
    C.position.set(a.p.x + Math.cos(o.yaw) * L, a.p.y + L * 0.24, a.p.z + Math.sin(o.yaw) * L);
    C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 2);
    v2.copy(a.p);
    up.set(0, 1, 0);
    if (UI.cur === 's-fend' && GX.VW > GX.VH) {
      // sonuç kutusu sağda, uçak solda kalsın
      const k = (o.kay = lerp(o.kay || 0, 0.42, damp(2.5, dt))) * L * 0.445 * (GX.VW / GX.VH),
        x = -Math.sin(o.yaw) * k,
        z = Math.cos(o.yaw) * k;
      C.position.x -= x;
      C.position.z -= z;
      v2.x -= x;
      v2.z -= z;
    }
    return { fov: 48, near: 0.5 };
  }
});
// havada biten görevde uçağı otopilot sürdürür
{
  const st = FM.step;
  FM.step = function (dt, I, gu) {
    const o = GV.oto;
    if (!o || o.yer || this.st !== 'son' || this.a.gnd) return st.call(this, dt, I, gu);
    const a = this.a,
      ap = this.ap;
    if (!o.o || o.o.done) o.o = { to: o.to, alt: Math.max(o.to.y + 620, a.p.y - 200), rz: 0, full: 0, st: 'seyir', beh: 1 };
    a.thr = o.th;
    const J = FP.auto(a, o.o, dt);
    o.th = a.thr;
    if (a.v.y < -0.22 * a.V) {
      // dalışta biten görev: önce kanatlar düzelir, sonra burun kalkar
      J.x = 0;
      J.y = 0.85;
    }
    this.ap = o.o; // kolay kumanda açık kalsın
    st.call(this, dt, J, gu);
    this.ap = ap;
    const y = FW.ground(a.p.x, a.p.z) + 45;
    if (a.p.y < y) {
      // bitiş ekranının arkasında uçak yere çarpmasın
      a.p.y += (y - a.p.y) * damp(3, dt);
      if (a.v.y < 3) a.v.y += dt * 40;
    }
    if (a.crash) GV.oto = null;
  };
}
KEYS.find((g) => g[0] === 'Görüş ve oyun')[1].push(['gv', 'Görev düğmesi (yükü bırak)', 'Enter']);
KDEF.gv = 'Enter';
KNAME.gv = 'Görev düğmesi (yükü bırak)';
$('#fhud').append($('#gv-hud'), $('#gv-mk'), $('#gv-at'));
{
  // duraklatma ve bitiş kutularına görev bölümleri
  const z = $('#fz-re'),
    e = $('#fe-kv');
  z.parentNode.before($('#gv-pz'));
  $('#fz-out').before($('#gv-fzg'));
  e.before($('#gv-fe'));
  $('#fe-re').before($('#gv-fn'));
  $('#fe-ha').before($('#gv-fb'));
  $('#gv-fzg').onclick = $('#gv-fb').onclick = () => {
    const s = GV.sec;
    GV.open(s && s.gun == null ? s.id : undefined);
  };
  $('#gv-rk').onclick = () => GV.sekme(GV.tab === 7 ? 0 : 7);
  $('#gv-bo').onclick = () => GV.sekme((GV.tab + 6) % 7);
  $('#gv-bi').onclick = () => GV.sekme((GV.tab + 1) % 7);
  $('#gv-ay').onclick = () => {
    AU.click();
    GV.ayrinti(true);
  };
  $('#gv-dt').onclick = (q) => q.target === $('#gv-dt') && GV.ayrinti(false);
  $('#gv-at').onpointerdown = (q) => {
    q.preventDefault();
    if (!GM.paused) FM.act('gv');
  };
}
addEventListener('keydown', (e) => {
  if (GV.M && FM.on && e.code === keyOf('gv')) e.preventDefault();
  if (UI.cur !== 's-gorev' || GV.busy || e.repeat) return;
  if ($('#gv-dt').classList.contains('on')) {
    if (e.code === 'Escape') GV.ayrinti(false);
    return;
  }
  if (e.code === 'Escape') GV.kapat();
  else if (e.code === 'Enter' && (document.activeElement === document.body || document.activeElement.classList.contains('gv-c'))) {
    e.preventDefault();
    if (GV.tab < 7) $('#gv-go').click();
  } else if (GV.tab < 7 && (e.code === 'ArrowDown' || e.code === 'ArrowUp')) {
    const L = [...document.querySelectorAll('#gv-rl .gv-c')],
      i = L.findIndex((c) => c.getAttribute('aria-pressed') === 'true'),
      n = L[clamp(i + (e.code === 'ArrowDown' ? 1 : -1), 0, L.length - 1)];
    if (n) n.click();
  }
});
