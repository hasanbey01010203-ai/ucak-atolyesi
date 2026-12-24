// =====================================================================
//  DÜŞME ve ÇARPMA: havada kopma, yere ve denize çarpma. Kimse zarar görmez: pilot atlar, sal açılır, itfaiye gelir.
// =====================================================================
// gövde yarı genişliği, kuyruğun koptuğu x
const KOP = { c172: [0.62, -2.3], hurkus: [0.6, -3.2], b350: [0.85, -3.9], g650: [1.4, -8.4], f16: [1.3, -4.2], b738: [2, -11.5], b744: [3.4, -20] };
SN.reg = function (x, z) {
  const id = FM.a.id,
    K = KOP[id] || [FM.ob.S.span * 0.055, -FM.ob.S.len * 0.3];
  if (x < K[1] || (id === 'g650' && x < -3.2 && Math.abs(z) < 4)) return 'T';
  return Math.abs(z) < K[0] ? 'B' : z > 0 ? 'R' : 'L';
};
// uçağı dört bölgeye ayır: üçgenler ağırlık merkezine göre paylaştırılır, köşe verisi ortak kalır
SN.slice = function (O) {
  if (O.bl) return O.bl;
  const T = GX.T,
    R = (O.bl = {}),
    M = new T.Matrix4(),
    inv = new T.Matrix4(),
    v = new T.Vector3(),
    bx = new T.Box3(),
    c = new T.Vector3(),
    s = new T.Vector3();
  O.g.updateMatrixWorld(true);
  inv.copy(O.g.matrixWorld).invert();
  for (const k of ['B', 'L', 'R', 'T']) R[k] = new T.Group();
  R.own = [];
  for (const o of O.g.children.slice()) {
    const gear = O.gr.some((g) => g.m === o);
    if (o === O.inn || o.isLight || o.name === 'alev' || (!o.visible && !gear)) continue;
    const L = [];
    o.traverse((m) => {
      if (!m.isMesh && !m.isSprite) return;
      for (let q = m.parent; q && q !== o; q = q.parent) if (!q.visible) return;
      L.push(m);
    });
    if (!L.length) continue;
    bx.makeEmpty();
    for (const m of L)
      if (m.isMesh && m.geometry.attributes.position) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        bx.union(new T.Box3().copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(inv, m.matrixWorld)));
      } else bx.expandByPoint(v.setFromMatrixPosition(m.matrixWorld).applyMatrix4(inv));
    bx.getCenter(c);
    bx.getSize(s);
    const A = this.reg(bx.min.x, bx.min.z),
      B = this.reg(bx.max.x, bx.max.z);
    if (gear || (A === B && this.reg(c.x, c.z) === A) || !L[0].isMesh || s.length() < O.S.len * 0.16) {
      const k = gear && Math.abs(c.z) < (KOP[O.id] || [1])[0] * 1.45 ? 'B' : this.reg(c.x, c.z);
      R[k].add(o);
      continue;
    }
    for (const m of L) {
      if (!m.isMesh || m.isInstancedMesh || !m.visible) continue;
      M.multiplyMatrices(inv, m.matrixWorld);
      const G = m.geometry,
        P = G.attributes.position,
        J = G.index,
        n = J ? J.count : P.count,
        q = { B: [], L: [], R: [], T: [] },
        key = O.id;
      let D = G.userData.kop && G.userData.kop[key];
      if (!D) {
        for (let i = 0; i < n; i += 3) {
          const a = J ? J.getX(i) : i,
            b = J ? J.getX(i + 1) : i + 1,
            d = J ? J.getX(i + 2) : i + 2;
          v.set((P.getX(a) + P.getX(b) + P.getX(d)) / 3, (P.getY(a) + P.getY(b) + P.getY(d)) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(d)) / 3).applyMatrix4(M);
          q[this.reg(v.x, v.z)].push(a, b, d);
        }
        D = {};
        for (const k in q) {
          if (!q[k].length) continue;
          const g = new T.BufferGeometry();
          for (const t in G.attributes) g.setAttribute(t, G.attributes[t]);
          g.setIndex(q[k]);
          g.userData.or = 1;
          D[k] = g;
        }
        (G.userData.kop = G.userData.kop || {})[key] = D;
        // paketten gelen örgüler ortaktır ve kalır; uçağa özel olanlar temizlikte atılır
        if (!Object.values(GX.geos).some((l) => l.some((e) => e[1] === G))) for (const k in D) R.own.push(D[k]);
      }
      for (const k in D) {
        const w = new T.Mesh(D[k], m.material);
        M.decompose(w.position, w.quaternion, w.scale);
        w.castShadow = m.castShadow;
        w.receiveShadow = m.receiveShadow;
        R[k].add(w);
      }
      m.visible = false;
      m.layers.disableAll();
    }
  }
  for (const k of ['B', 'L', 'R', 'T']) O.g.add(R[k]);
  if (this.C) this.C.own = R.own;
  return R;
};
// parça: kendi hızıyla uçan, seken, sonunda yere yatan gövde
SN.part = function (o, cx, cy, cz, o2) {
  const T = GX.T,
    a = FM.a,
    g = new T.Group(),
    P = Object.assign({ g, v: a.v.clone(), w: V3(), r: 1, rest: 0, t: 0, ax: 'y', fire: 0, fl: 1 }, o2);
  g.position.set(cx, cy, cz).applyQuaternion(a.q).add(a.p);
  g.quaternion.copy(a.q);
  const h = new T.Group();
  h.position.set(-cx, -cy, -cz);
  h.add(o);
  g.add(h);
  this.g.add(g);
  this.C.P.push(P);
  return P;
};
SN.tear = function (k, sp) {
  const O = FM.ob,
    S = O.S,
    c = this.C,
    a = FM.a;
  if (c.off[k]) return;
  c.off[k] = 1;
  const R = this.slice(O),
    s = k === 'L' ? -1 : 1,
    big = clamp(14 / c.E, 0.25, 1.2);
  let P;
  if (k === 'T') {
    P = this.part(R.T, S.gl[0] * 0.85, S.hg * 0.12, 0, { r: S.len * 0.06 + 0.4, ax: 'z', fire: 0.4 });
    P.v.addScaledVector(a.U, sp * 0.6).addScaledVector(a.F, -sp * 0.5);
    P.w.set(rnd(-1, 1), rnd(-1, 1), rnd(1, 2.4)).multiplyScalar(1.6 * big);
    this.cap2(R.B);
  } else {
    P = this.part(R[k], -S.span * 0.03, 0, s * S.span * 0.28, { r: S.span * 0.02 + 0.3, fire: 0.7 });
    P.v.addScaledVector(a.R, s * sp).addScaledVector(a.U, sp * rnd(0.6, 1.2));
    P.w.copy(a.F).multiplyScalar(-s * rnd(2, 4) * big);
    P.w.y += rnd(-2, 2) * big;
  }
  const p = P.g.position;
  this.debris(p.x, p.y, p.z, a.v.x, a.v.y, a.v.z, 9, 8, clamp(c.E * 0.035, 0.4, 1.8), '#' + O.tint.paint.color.getHexString(), c.k === 'deniz');
  return P;
};
// kopan yerin içi: koyu halka
SN.cap2 = function (g) {
  const K = KOP[FM.a.id] || [1, -3],
    m = this.kit('kes', () => [
      [new GX.T.CircleGeometry(1, 20).rotateY(-Math.PI / 2), '#0c0d0e'],
      [new GX.T.TorusGeometry(0.72, 0.05, 5, 20).rotateY(Math.PI / 2).translate(-0.03, 0, 0), '#4a4e52'],
      [new GX.T.BoxGeometry(0.05, 0.06, 1.5).translate(-0.03, -0.2, 0), '#5a5e62'],
      ...[0, 1, 2, 3, 4].map((i) => [new GX.T.BoxGeometry(0.3, 0.02, 0.05).translate(-0.12, Math.sin(i * 1.3) * 0.6, Math.cos(i * 1.3) * 0.6), '#8a8e92']),
    ], 'd');
  m.position.set(K[1] + 0.12, FM.a.id === 'b744' ? 0.3 : 0, 0);
  m.scale.setScalar(K[0] * 0.8);
  g.add(m);
};
SN.tearOne = function (o, sp, r) {
  const T = GX.T,
    a = FM.a,
    b = new T.Box3().setFromObject(o),
    c = b.getCenter(new T.Vector3());
  if (b.isEmpty()) return;
  c.sub(a.p).applyQuaternion(this.q.copy(a.q).invert());
  const P = this.part(o, c.x, c.y, c.z, { r: r, roll: 1 });
  P.v.multiplyScalar(rnd(0.6, 1.05));
  P.v.x += rnd(-1, 1) * sp;
  P.v.y = Math.abs(P.v.y) * 0.3 + rnd(0.5, 1.2) * sp;
  P.v.z += rnd(-1, 1) * sp;
  P.w.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(6);
  return P;
};
SN.partStep = function (dt) {
  const c = this.C,
    q = this.q,
    n = this.a1,
    x = this.a2;
  for (const P of c.P) {
    if (P.rest > 1.2) continue;
    P.t += dt;
    const p = P.g.position,
      h = c.tn ? FW.ground(p.x, p.z) : FW.h(p.x, p.z),
      wt = h < 0.3,
      gy = Math.max(0, h);
    if (c.tn && this.tnTut(p, P.v, P.r)) P.w.multiplyScalar(0.8);
    P.v.y -= 9.81 * dt;
    if (!P.rest) P.v.multiplyScalar(1 - dt * 0.12);
    const wl = P.w.length();
    if (wl > 0.01) {
      q.setFromAxisAngle(x.copy(P.w).divideScalar(wl), wl * dt);
      P.g.quaternion.premultiply(q);
    }
    p.addScaledVector(P.v, dt);
    if (p.y < gy + P.r) {
      if (wt) {
        if (!P.spl && P.v.y < -4) this.splash(p.x, p.z, clamp(P.r * 2, 1, 4));
        P.spl = 1;
        P.v.x *= 1 - damp(2, dt);
        P.v.z *= 1 - damp(2, dt);
        P.v.y += (18 * clamp(gy + P.r * 0.4 - p.y, -0.5, 1) + 9.81 - P.v.y * 4) * dt;
        P.w.multiplyScalar(1 - damp(2.5, dt));
        if (P.t > 5) P.fl -= dt * 0.12;
        p.y -= (1 - P.fl) * dt * 2;
        if (p.y < -9) P.rest = 9;
        this.lie(P, 0, 1, 0, 1.4 * dt);
      } else {
        p.y = gy + P.r;
        const e = 6;
        n.set(FW.ground(p.x - e, p.z) - FW.ground(p.x + e, p.z), 2 * e, FW.ground(p.x, p.z - e) - FW.ground(p.x, p.z + e)).normalize();
        const vn = P.v.dot(n);
        if (vn < 0) {
          P.v.addScaledVector(n, -vn * (vn < -3 ? 1.32 : 1));
          if (vn < -5) {
            this.dust(p.x, gy, p.z, P.r * 1.6 + 0.6, 4);
            P.w.multiplyScalar(0.6);
            if (P.t > 0.3) AU.metal(clamp((-vn / 14) * (60 / (60 + this.dist(p))), 0.1, 0.8));
          }
        }
        const f = 1 - damp(P.roll ? 0.8 : 2.2, dt);
        P.v.x *= f;
        P.v.z *= f;
        P.w.multiplyScalar(1 - damp(3, dt));
        this.lie(P, n.x, n.y, n.z, 3 * dt);
        if (P.v.lengthSq() < 0.5) P.rest += dt;
      }
    }
    if (P.fire > 0 && !wt) {
      P.fire -= dt * 0.045;
      this.burn(p.x, p.y, p.z, clamp(c.E * 0.06, 0.6, 2.6) * Math.min(1, P.fire * 2), dt * 0.55, P.rest ? null : P.v);
    }
  }
};
// parçayı yüzeye yatır: seçilen eksen yüzey normaline döner
SN.lie = function (P, nx, ny, nz_, k) {
  const v = this.a3.set(0, P.ax === 'y' ? 1 : 0, P.ax === 'z' ? 1 : 0).applyQuaternion(P.g.quaternion),
    n = this.a4.set(nx, ny, nz_);
  if (v.dot(n) < 0) n.negate();
  this.q2.setFromUnitVectors(v, n);
  this.q.identity().slerp(this.q2, Math.min(1, k));
  P.g.quaternion.premultiply(this.q);
};
// ---------- efektler
SN.dust = function (x, y, z, s, n, r, g, b) {
  for (let i = PX.n(n); i > 0; i--) {
    const a = Math.random() * TAU,
      v = s * rnd(0.6, 2);
    PX.e(x, y + s * 0.2, z, Math.cos(a) * v, rnd(0.3, 1.2) * s, Math.sin(a) * v, s * 0.35, s * rnd(1.4, 2.4), rnd(1.6, 3.4), r || 0.42, g || 0.36, b || 0.27, 0.55, 2, 1.6, 0.2);
  }
};
SN.fireball = function (x, y, z, s, vx, vz, sm) {
  for (let i = PX.n(12); i > 0; i--)
    PX.e(x + rnd(-0.3, 0.3) * s, y + s * 0.3, z + rnd(-0.3, 0.3) * s, rnd(-0.5, 0.5) * s + vx * 0.3, rnd(0.6, 1.4) * s, rnd(-0.5, 0.5) * s + vz * 0.3, s * 0.3, s * rnd(1, 1.7), rnd(4, 8), 0.1, 0.095, 0.09, 0.85, 0, 1, 3.4);
  for (let i = PX.n(38); i > 0; i--) {
    const a = Math.random() * TAU,
      e = Math.random() * 1.3,
      v = s * rnd(0.5, 2.3),
      c = Math.cos(e);
    PX.e(x + Math.cos(a) * s * 0.15, y + s * 0.1, z + Math.sin(a) * s * 0.15, Math.cos(a) * c * v * 0.85 + vx * 0.35, Math.sin(e) * v * 1.5, Math.sin(a) * c * v * 0.85 + vz * 0.35, s * 0.14, s * rnd(0.36, 0.8), rnd(1.1, 2.8), 0.12, 0.11, 0.1, 0.96, 1, 2, 8);
  }
  for (let i = PX.n(46); i > 0; i--) {
    const a = Math.random() * TAU,
      e = Math.random() * 1.4,
      v = Math.sqrt(s) * rnd(4, 13);
    PX.e(x, y + 0.5, z, Math.cos(a) * Math.cos(e) * v + vx * 0.4, Math.sin(e) * v, Math.sin(a) * Math.cos(e) * v + vz * 0.4, 0.035 * Math.sqrt(s) + 0.03, 0.02, rnd(0.7, 2), 2.4, 1.1, 0.3, 1, 3, 0.7, -9.8);
  }
  for (let i = 0; i < 2; i++) PX.e(x, y + s * 0.4, z, 0, 0, 0, s * 1.7, s * 2.6, 0.12 + i * 0.1, 1, 0.55, 0.22, 0.34, 5, 0.1, 0);
  if (!sm) {
    const g = FW.ground(x, z);
    this.ring(x, g + 0.4, z, s * 0.4, s * 4.2, 0.95, '#f2dcc0', 0.5, 0, 0.07);
  }
  this.fp = this.fp || V3();
  this.fp.set(x, y + s * 0.3, z);
  this.fk = Math.max(this.fk || 0, 5);
  this.fs = s;
  this.boom(this.fp, clamp(s / 16, 0.4, 1.5));
};
// süren yangın: alev + kara duman sütunu
SN.burn = function (x, y, z, s, dt, v) {
  const vx = v ? v.x * 0.55 : 0,
    vy = v ? v.y * 0.4 : 0,
    vz = v ? v.z * 0.55 : 0;
  for (let i = PX.n(dt * 24); i > 0; i--)
    PX.e(x + rnd(-1, 1) * s, y + rnd(0, 0.4) * s, z + rnd(-1, 1) * s, vx + rnd(-0.6, 0.6), vy + rnd(1, 3) * Math.sqrt(s), vz + rnd(-0.6, 0.6), s * 0.55, s * rnd(0.7, 1.3), rnd(0.5, 1.1), 0.12, 0.11, 0.1, 0.9, 1, 0.8, 5);
  for (let i = PX.n(dt * 14); i > 0; i--)
    PX.e(x + rnd(-0.6, 0.6) * s, y + s * 1.1, z + rnd(-0.6, 0.6) * s, vx * 0.7 + rnd(-0.5, 0.5), vy * 0.6 + rnd(2, 4) * Math.sqrt(s), vz * 0.7 + rnd(-0.5, 0.5), s * 0.8, s * rnd(3.5, 6), rnd(5, 9), 0.09, 0.088, 0.085, 0.78, 0, 0.5, 1.5);
};
SN.splash = function (x, z, s) {
  for (let i = PX.n(64); i > 0; i--) {
    const a = Math.random() * TAU,
      q = Math.random(),
      v = Math.sqrt(s) * (2 + q * 5.5);
    PX.e(x + Math.cos(a) * s * 0.4, 0.2, z + Math.sin(a) * s * 0.4, Math.cos(a) * v * (1.1 - q * 0.75), v * (0.7 + q * 1.5), Math.sin(a) * v * (1.1 - q * 0.75), 0.05 * s + 0.08, 0.12 * s + 0.1, rnd(1, 2.6), 0.95, 0.98, 1, 0.75, 4, 0.35, -9.8);
  }
  for (let i = PX.n(34); i > 0; i--) {
    const a = Math.random() * TAU,
      q = Math.random();
    PX.e(x + Math.cos(a) * s * 0.4, 0.3, z + Math.sin(a) * s * 0.4, Math.cos(a) * s * (1.7 - q * 1.4), s * (0.5 + q * 3.6), Math.sin(a) * s * (1.7 - q * 1.4), s * 0.22, s * rnd(0.9, 1.6), rnd(1.6, 3.6), 0.93, 0.96, 0.98, 0.9, 2, 1.1, -5.4);
  }
  this.ring(x, 0.25, z, s * 0.6, s * 3.4, 5, '#f4fafa', 1, 0, 0.09);
  this.ring(x, 0.3, z, s * 0.8, s * 1.9, 9, '#f2f8f8', 0.9, 1);
  AU.noiseHit('lowpass', 900, 0.7, clamp((s / 9) * (120 / (120 + this.dist(this.a1.set(x, 0, z)))), 0.05, 1), 1.8, 200);
};
// ---------- insanlar: fırlatma koltuğu, paraşütler, can salı
SN.eject = function (far) {
  const c = this.C,
    a = FM.a,
    n = a.id === 'hurkus' || FM.ob.S.men ? 2 : 1,
    S = FM.ob.S;
  if (FM.ob.can && !c.can) {
    c.can = 1;
    const P = this.tearOne(FM.ob.can, 3, 0.5);
    if (P) P.v.addScaledVector(a.U, 17);
  }
  for (let i = 0; i < n; i++)
    this.later(i * 0.45, () => {
      if (!this.C) return;
      const g = new GX.T.Group(),
        s = GX.model('ap_pilot'),
        ch = this.chute('#e2572a', '#f4f0e6', 4.4),
        ks = this.kit('koltuk', () => [this.bx(0.14, 1.05, 0.46, -0.3, -0.35, 0, '#23272b'), this.bx(0.5, 0.12, 0.46, -0.05, -0.82, 0, '#23272b'), this.bx(0.16, 0.2, 0.36, -0.32, 0.24, 0, '#c8202f')]),
        fl = this.flame({ L: 3.4, r: 0.16, nd: 4 });
      fl.rotation.z = -Math.PI / 2;
      fl.position.set(-0.2, -0.9, 0);
      ch.visible = false;
      ch.position.y = 0.2;
      g.add(s, ks, fl, ch);
      g.position.set(S.eye[0] - i * 1.45, S.eye[2] + 0.6, -S.eye[1]).applyQuaternion(a.q).add(a.p);
      if (far) g.position.y = Math.max(g.position.y, FW.ground(g.position.x, g.position.z) + 2);
      g.quaternion.copy(a.q);
      this.g.add(g);
      const u = a.U.y > 0.2 ? a.U : this.a5.set(0, 1, 0);
      c.J.push({ g, s, ks, fl, ch, t: 0, v: a.v.clone().multiplyScalar(far ? 0.3 : 0.9).addScaledVector(u, 15), u: u.clone(), i });
      AU.noiseHit('bandpass', 700, 0.7, 0.6, 0.8, 300);
    });
};
SN.jumpers = function (n) {
  // çarpmadan önce atlamış mürettebat: paraşütle iner
  const c = this.C,
    p = FM.a.p;
  for (let i = 0; i < n; i++) {
    const g = new GX.T.Group(),
      s = this.man(i ? 'teknik' : 'pilot'),
      ch = this.chute(i % 2 ? '#2f6fe0' : '#e2572a', '#f4f0e6', 4.4),
      A = c.ca + rnd(-0.35, 0.35) + Math.PI,
      D = c.E * 0.6 + 26 + i * 13;
    s.position.y = -1.6;
    ch.position.y = 0;
    g.add(s, ch);
    g.position.set(p.x + Math.cos(A) * D, 0, p.z + Math.sin(A) * D);
    g.position.y = FW.ground(g.position.x, g.position.z) + 34 + i * 9;
    this.g.add(g);
    c.J.push({ g, m: s, ch, t: 9, v: V3(0, -6, 0), i });
  }
};
SN.jumpStep = function (dt) {
  const c = this.C,
    w = FM.wind;
  for (const J of c.J) {
    J.t += dt;
    const p = J.g.position;
    if (J.t < 0.55) {
      J.v.addScaledVector(J.u, 62 * dt);
      PX.e(p.x - J.u.x, p.y - J.u.y, p.z - J.u.z, J.v.x * 0.5, J.v.y * 0.4, J.v.z * 0.5, 0.35, 2.2, 2, 0.8, 0.8, 0.82, 0.6, 0, 1.4, 0.3);
    }
    if (J.fl) {
      J.fl.visible = J.t < 0.55;
      J.fl.material.uniforms.t.value = GX.time;
    }
    if (J.t < 1.3) {
      J.v.y -= 9.81 * dt;
      J.v.multiplyScalar(1 - dt * 0.5);
    } else if (!J.land) {
      const o = sstep(1.3, 2.2, J.t);
      J.ch.visible = true;
      J.ch.scale.set(J.ch.userData.r * (0.15 + 0.85 * o), J.ch.userData.r * (0.5 + 0.5 * o), J.ch.userData.r * (0.15 + 0.85 * o));
      const k = damp(2.4 * o, dt);
      J.v.x += (w.x * 0.6 - J.v.x) * k;
      J.v.z += (w.z * 0.6 - J.v.z) * k;
      J.v.y += (-6 - J.v.y) * k - 9.81 * dt * (1 - o);
      if (J.s && !J.m) {
        // koltuk ayrılır, pilot dik asılır
        J.g.remove(J.s, J.ks, J.fl);
        const P = this.part(J.ks, 0, 0, 0, { r: 0.4, roll: 1 });
        P.g.position.copy(p);
        P.v.copy(J.v);
        P.w.set(3, 2, 4);
        J.m = this.man('pilot');
        J.m.position.y = -1.6;
        J.g.add(J.m);
        J.fl.material.dispose();
        J.fl = null;
      }
      this.e.set(Math.sin(J.t * 1.3 + J.i) * 0.14 * o, J.t * 0.12 + J.i * 2, Math.cos(J.t * 1.1 + J.i) * 0.14 * o);
      J.g.quaternion.slerp(this.q.setFromEuler(this.e), damp(5, dt));
    }
    if (J.m && !J.land) this.pose(J.m, J.t > 3.2 ? 'salla' : 'as', J.t);
    p.addScaledVector(J.v, dt);
    const h = FW.h(p.x, p.z),
      g = Math.max(0, h) + 1.6;
    if (p.y < g && J.t > 1) {
      p.y = g;
      if (!J.land) {
        J.land = 0.01;
        J.v.set(0, 0, 0);
        if (h > 0.3) this.dust(p.x, h, p.z, 0.7, 4);
        else this.splash(p.x, p.z, 0.9);
        if (!c.iyi) {
          c.iyi = 1;
          FM.radio('Pilot', 'İyiyim, yere indim. Herkes sağlam.');
        }
      }
      J.land += dt;
      if (J.m) {
        this.pose(J.m, 'ikisalla', J.t);
        if (h < 0.3) p.y = 0.5 + Math.sin(GX.time * 1.6 + J.i) * 0.12;
      }
      const u = Math.min(1, J.land / 1.6);
      J.g.quaternion.slerp(this.q.setFromAxisAngle(this.a1.set(0, 1, 0), J.i * 1.7), damp(6, dt));
      J.ch.rotation.z = -u * 1.45;
      J.ch.position.y = 0.2 - u * 1.5;
      J.ch.scale.y = J.ch.userData.r * (1 - u * 0.35);
      J.ch.scale.x = J.ch.userData.r * (1 - u * 0.75);
    }
  }
};
SN.raft = function (x, z, n) {
  const T = GX.T,
    g = new T.Group(),
    b = this.kit('sal', () => [
      [new T.TorusGeometry(1.7, 0.32, 8, 20).rotateX(Math.PI / 2).translate(0, 0.25, 0), '#f0641e'],
      [new T.TorusGeometry(1.7, 0.24, 8, 20).rotateX(Math.PI / 2).translate(0, 0.62, 0), '#f49a2a'],
      [new T.CylinderGeometry(1.6, 1.6, 0.08, 20).translate(0, 0.16, 0), '#2a3138'],
      this.rod([-1.6, 0.6, 0], [-1.3, 2.1, 0], 0.03, '#d8dadc'),
      this.bx(0.02, 0.4, 0.7, -1.28, 1.9, 0.36, '#c8202f'),
    ]);
  g.add(b);
  for (let i = 0; i < n; i++) {
    const m = this.man(i ? 'kurtar' : 'pilot'),
      a = (i / n) * TAU;
    m.position.set(Math.cos(a) * (n > 1 ? 0.85 : 0), 0.1, Math.sin(a) * (n > 1 ? 0.85 : 0));
    m.rotation.y = -this.C.ca;
    g.add(m);
  }
  g.position.set(x, 0, z);
  g.scale.setScalar(0.01);
  this.g.add(g);
  this.C.S.push({ g, t: 0 });
  AU.noiseHit('highpass', 2200, 0.7, 0.2, 1.1, 900);
};
// duran uçaktan çıkış: yolcu uçağında kaydırak, küçükte yürüyüp el sallayan pilot
SN.exit = function () {
  const c = this.C,
    a = FM.a,
    S = FM.ob.S,
    big = c.E > 25,
    s = this.a1.set(Math.cos(c.ca), 0, Math.sin(c.ca)).dot(a.R) > 0 ? 1 : -1,
    K = KOP[a.id],
    h = big ? S.hg * 0.24 : 0;
  if (big)
    for (const x of [S.gl[1] * 0.68, S.gl[0] * 0.52]) {
      const g = new GX.T.Group(),
        L = h * 1.75;
      g.add(
        this.kit('kaydirak' + a.id, () => [
          [new GX.T.BoxGeometry(1.7, 0.16, Math.hypot(L, h)).rotateX(Math.atan2(h, L)).translate(0, h / 2, L / 2), '#f2c21c'],
          ...[-0.85, 0.85].map((e) => [new GX.T.CylinderGeometry(0.2, 0.2, Math.hypot(L, h), 8).rotateX(Math.PI / 2 + Math.atan2(h, L)).translate(e, h / 2 + 0.15, L / 2), '#ffd84a']),
        ]),
      );
      this.onPlane(g.position, x, 0, s * K[0] * 0.95);
      g.position.y = FW.ground(g.position.x, g.position.z) + 0.1;
      g.rotation.y = -a.hdg + (s > 0 ? 0 : Math.PI);
      this.g.add(g);
      c.S.push({ g, t: 0, kay: 1 });
    }
  for (let i = 0; i < (big ? 6 : a.P.pax > 2 ? 2 : 1); i++) {
    const m = this.man(i ? (i % 2 ? 'teknik' : 'yer') : 'pilot');
    this.g.add(m);
    c.S.push({ g: m, t: -i * 0.45, yuru: 1, x: S.gl[1] * (big ? 0.68 : 0.1) - i * 1.6, z0: s * (K[0] + (big ? h * 1.8 : 0.8)), z1: s * (K[0] + h * 1.8 + (big ? 9 : 6.5) + (i % 3) * 1.3), s });
    m.visible = false;
  }
  this.cap(big ? 'Yolcular kaydıraklardan indi, herkes iyi' : 'Pilot uçaktan çıktı, durumu iyi');
};
// ---------- itfaiye
SN.trucks = function () {
  const c = this.C,
    a = FM.a,
    T = GX.T;
  let n = 0;
  for (const s of [2, -2, 1.5, -1.5]) {
    if (n > 1) break;
    const A = c.ca + s * 1.15,
      r0 = c.E * 0.55 + 105,
      r1 = c.E * 0.5 + 15 + n * 4;
    let ok = true,
      y = FW.h(a.p.x, a.p.z);
    for (let i = 0; i <= 6; i++) {
      const r = lerp(r1, r0, i / 6),
        h = FW.h(a.p.x + Math.cos(A) * r, a.p.z + Math.sin(A) * r);
      if (h < 1 || Math.abs(h - y) > 5) ok = false;
      y = h;
    }
    this.a1.set(a.p.x + Math.cos(A) * r1, y + 2, a.p.z + Math.sin(A) * r1);
    this.a2.set(a.p.x + Math.cos(A) * r0, y + 2, a.p.z + Math.sin(A) * r0);
    if (CRP.isin(this.a1, this.a2, 1) >= 0) ok = false;
    if (!ok) continue;
    const g = new T.Group(),
      { bx, cy } = this;
    g.add(
      this.kit('itf', () => [
        bx(9, 1.6, 2.9, -0.6, 2, 0, '#c8202f'),
        bx(3, 2.3, 2.8, 4.6, 2.2, 0, '#c8202f'),
        bx(1.6, 1.1, 2.5, 5.4, 2.75, 0, '#10181f'),
        bx(1.2, 1, 2.84, 4.4, 2.8, 0, '#10181f'),
        bx(12, 0.35, 2.94, 0.3, 1.5, 0, '#f0ead8'),
        bx(11.4, 0.5, 2.4, 0.2, 0.95, 0, '#1a1d20'),
        bx(6, 0.7, 1.6, -1.8, 3.1, 0, '#9aa0a5'),
        cy(0.2, 0.28, 0.8, 8, 3, 3.6, 0, '#d8dadc'),
        cy(0.09, 0.13, 2.4, 8, 4.1, 4.05, 0, '#d8dadc', 'x'),
        bx(0.5, 0.25, 2, 4, 3.45, 0, '#1a4ad0'),
        ...[
          [4.3, 1],
          [-0.9, 1],
          [-3.2, 1],
        ].flatMap(([x]) => [1, -1].map((z) => cy(0.72, 0.72, 0.5, 14, x, 0.72, z * 1.25, '#121315', 'z'))),
      ]),
    );
    const b1 = this.glow('#2a6aff', 3.4),
      b2 = this.glow('#ff2a1a', 3);
    b1.position.set(4, 3.7, 0.8);
    b2.position.set(4, 3.7, -0.8);
    g.add(b1, b2);
    this.g.add(g);
    c.I.push({ g, A, r: r0, r1, b1, b2, t: n * 0.5 });
    n++;
  }
  if (n) FM.radio('Kule', 'İtfaiye yolda, herkes uçaktan uzakta.');
};
SN.truckStep = function (dt) {
  const c = this.C,
    a = FM.a;
  c.fx = a.p.x;
  c.fz = a.p.z;
  for (const I of c.I) {
    I.t += dt;
    const d = I.r - I.r1,
      v = Math.min(25, Math.sqrt(Math.max(0, d) * 2 * 7));
    I.r -= v * dt;
    const x = c.fx + Math.cos(I.A) * I.r,
      z = c.fz + Math.sin(I.A) * I.r,
      y = FW.mesh ? Math.max(FW.mesh(x, z), FW.ground(x, z)) : FW.ground(x, z);
    I.g.position.set(x, y + 0.05, z);
    I.g.rotation.y = Math.PI - I.A;
    I.b1.visible = Math.sin(GX.time * 13) > 0;
    I.b2.visible = !I.b1.visible;
    if (v > 8 && Math.random() < dt * 14) this.dust(x + Math.cos(I.A) * 6, y, z + Math.sin(I.A) * 6, 1.1, 1);
    if (d < 0.6) {
      // su yayı
      const L = I.r - 4;
      for (let i = PX.n(dt * 130); i > 0; i--) {
        const T0 = 1.25,
          vh = L / T0,
          sx = -Math.cos(I.A),
          sz = -Math.sin(I.A);
        PX.e(x + sx * 5, y + 4.1, z + sz * 5, sx * vh + rnd(-0.9, 0.9), (a.p.y - y - 2) / T0 + 4.9 * T0 + rnd(-0.6, 0.6), sz * vh + rnd(-0.9, 0.9), 0.12, 0.34, T0 * 1.2, 0.9, 0.95, 1, 0.7, 4, 0.02, -9.81);
      }
      if (I.t > 1.4 && Math.random() < dt * 9 * PX.k)
        PX.e(a.p.x + rnd(-1, 1) * c.E * 0.12, a.p.y, a.p.z + rnd(-1, 1) * c.E * 0.12, 0, 4, 0, c.E * 0.08, c.E * 0.4, 5, 0.92, 0.93, 0.95, 0.6, 2, 0.7, 1.5);
      c.fire = Math.max(0.12, c.fire - dt * 0.07);
    }
  }
  if (c.I.length) this.vol('siren', 'bandpass', 900, 14, clamp(18 / (40 + this.dist(a.p)), 0, 0.2), 820 + Math.sin(GX.time * 5) * 260);
};

// ---------- sahne
SN.crash = function (why) {
  this.init();
  const a = FM.a,
    S = FM.ob.S,
    h = FW.h(a.p.x, a.p.z),
    agl = a.p.y - Math.max(0, h);
  if (this.W) this.watch(false);
  const c = (this.C = {
    why,
    k: agl > S.gh + 12 ? 'hava' : h < 0.5 ? 'deniz' : 'yer',
    t: 0,
    tr: 0,
    ti: -1,
    end: false,
    E: Math.max(S.span, S.len),
    off: {},
    P: [],
    J: [],
    S: [],
    I: [],
    fire: 0,
    ca: 0,
    fx: a.p.x,
    fz: a.p.z,
    T: 13,
  });
  this.on = true;
  this.fk = 0;
  FM.st = 'son';
  FM.done = true;
  FM.ap = null;
  FM.view = 1;
  FHUD.hint('');
  a.eng = Math.min(a.eng, 0.3);
  a.on = false;
  FM.pw = 0;
  a.thr = a.ab = 0;
  a.jt = 0;
  AU.scrape(0);
  c.vk = a.spd;
  c.bn = a.bn || null;
  a.bn = null;
  c.tn = TN.L.length ? TN.ic(a.p, -8) : null;
  if (c.tn) {
    c.bn = null;
    this.tunelde();
    return;
  }
  this.angle();
  if (c.bn) this.binaya();
  else if (c.k === 'hava') this.airBreak();
  else this.impact(c.k);
};
// ---------- tünelde kaza: enkaz borunun içinde kıvılcım saçarak kayar
// nokta tünel kesitinin dışına taşmışsa içeri alır, hızı duvardan sektirir
SN.tnTut = function (p, v, r) {
  const t = this.C.tn,
    [u, w] = TN.yerel(t, p.x, p.z, this.tnO || (this.tnO = [0, 0]));
  if (Math.abs(u) > TN.HL) return 0;
  const L = TN.W - 1.6 - Math.min(r, 6);
  let k = 0;
  if (Math.abs(w) > L) {
    const s = Math.sign(w),
      d = Math.abs(w) - L,
      nx = t.si * s,
      nz = -t.co * s,
      q = v.x * nx + v.z * nz;
    p.x += nx * d;
    p.z += nz * d;
    if (q < 0) {
      v.x -= q * 1.35 * nx;
      v.z -= q * 1.35 * nz;
      k = -q;
    }
  }
  const T = t.y + TN.tavan(Math.min(Math.abs(w), L), 0) - 1.5 - Math.min(r, 6);
  if (p.y > T) {
    p.y = T;
    if (v.y > 0) {
      k = Math.max(k, v.y);
      v.y *= -0.2;
    }
  }
  return k;
};
SN.kivil = function (x, y, z, n, vx, vz) {
  for (let i = PX.n(n); i > 0; i--) PX.e(x + rnd(-1, 1), y + rnd(-0.6, 0.6), z + rnd(-1, 1), vx * rnd(0.2, 0.9) + rnd(-7, 7), rnd(-1, 9), vz * rnd(0.2, 0.9) + rnd(-7, 7), 0.06, 0.02, rnd(0.5, 1.4), 2.6, 1.5, 0.55, 1, 3, 0.6, -9.8);
};
SN.tunelde = function () {
  const c = this.C,
    a = FM.a,
    O = FM.ob,
    t = c.tn,
    sp = Math.max(12, a.v.length()),
    s = clamp(c.E * 0.26, 3.4, 9),
    pc = '#' + O.tint.paint.color.getHexString();
  c.k = 'tunel';
  c.yn = Math.sign(a.v.x * t.co + a.v.z * t.si) || 1;
  c.cy = Math.sign(TN.yerel(t, a.p.x, a.p.z, tnO)[1]) || 1;
  FM.slow = 0.34;
  GM.shake = 3;
  AU.boom();
  AU.metal(1.4);
  AU.noiseHit('lowpass', 700, 0.8, 1, 2.6, 90); // borunun yankısı
  this.fireball(a.p.x, a.p.y, a.p.z, s, a.v.x * 0.7, a.v.z * 0.7, 1);
  this.later(0.5, () => this.fireball(a.p.x, a.p.y, a.p.z, s * 0.6, a.v.x * 0.6, a.v.z * 0.6, 1));
  this.kivil(a.p.x, a.p.y, a.p.z, 120, a.v.x, a.v.z);
  this.debris(a.p.x, a.p.y, a.p.z, a.v.x * 0.7, 2, a.v.z * 0.7, 40, 11, clamp(c.E * 0.035, 0.4, 1.6), pc);
  this.debris(a.p.x, a.p.y, a.p.z, a.v.x * 0.35, 3, a.v.z * 0.35, 20, 8, 0.8, '#b7ae9e');
  this.tear(c.cy > 0 ? 'R' : 'L', 6);
  this.later(0.35, () => this.C && this.tear(c.cy > 0 ? 'L' : 'R', 5));
  this.later(0.8, () => this.C && this.tear('T', 4));
  if (O.ek) O.ek.g.visible = false;
  for (const g of O.gr) this.tearOne(g.m, 7, 0.4);
  for (const g of O.pr) this.tearOne(g, 9, 0.5);
  // hız tünel boyunca kalır
  const q = c.yn * sp * 0.62;
  a.v.set(q * t.co, clamp(a.v.y, -9, 5), q * t.si);
  a.v.x += t.si * c.cy * 7;
  a.v.z -= t.co * c.cy * 7;
  c.w = V3(rnd(-1.4, 1.4), rnd(-0.35, 0.35), rnd(-0.4, 0.1)).multiplyScalar(c.E > 25 ? 0.4 : 1);
  c.n = V3(0, 1, 0);
  c.fire = 0.8;
  c.koyu = 1;
  c.T = 15;
  this.film(true, c.why, 1);
};
SN.tunelStep = function (dt) {
  const c = this.C,
    a = FM.a,
    S = FM.ob.S,
    w = c.w,
    wl = w.length();
  FM.slow = c.tr < 1.1 ? 0.34 : lerp(FM.slow, 0.95, 0.05);
  a.v.y -= 9.81 * dt;
  a.v.multiplyScalar(1 - dt * 0.1);
  if (wl > 1e-3) a.q.multiply(this.q2.setFromAxisAngle(this.a1.copy(w).divideScalar(wl), wl * dt)).normalize();
  a.p.addScaledVector(a.v, dt);
  const k = this.tnTut(a.p, a.v, S.hg * 0.6);
  if (k > 1.5) {
    this.kivil(a.p.x, a.p.y, a.p.z, 50, a.v.x, a.v.z);
    AU.metal(clamp(k / 12, 0.25, 1));
    w.multiplyScalar(-0.6);
  }
  FP.axes(a);
  a.spd = a.v.length();
  const gy = FW.ground(a.p.x, a.p.z);
  a.agl = a.p.y - gy;
  this.burn(a.p.x, a.p.y, a.p.z, clamp(c.E * 0.045, 0.5, 1.8), dt * 0.7, a.v);
  if (a.p.y < gy + S.gh * 0.55) {
    c.k = 'yer';
    c.ti = c.tr;
    c.dc = Math.max(15, a.spd / 3.2);
    c.yaw = rnd(0.5, 1.1) * (Math.random() < 0.5 ? 1 : -1);
    c.fx = a.p.x;
    c.fz = a.p.z;
    c.T = c.tr + 9;
    a.v.y = 0;
    GM.shake = 1.6;
    AU.thud(1.3);
    this.kivil(a.p.x, gy + 0.5, a.p.z, 90, a.v.x, a.v.z);
    this.later(5.4, () => this.C && this.exit());
  }
};
// kamera borunun içinde, uçağın arkasından izler
SN.tnCam = function (dr, C, L, U) {
  const c = this.C,
    a = FM.a,
    t = c.tn,
    R = this.ret,
    o = this.tnO;
  if (!c.cf) c.cf = V3().copy(a.p);
  c.cf.lerp(a.p, damp(c.k === 'tunel' ? 9 : 4, dr));
  TN.yerel(t, c.cf.x, c.cf.z, o);
  const u = c.tr,
    D = clamp(c.E * (0.95 + sstep(0, 5, u) * 0.35) + 9, 17, 62),
    m = Math.min(11, TN.W * 0.55),
    v = clamp(o[1] - c.cy * lerp(9, 5, sstep(2, 9, u)), -m, m),
    [x, z] = TN.dunya(t, o[0] - c.yn * D, v);
  C.position.set(x, t.y + lerp(9, 5.2, sstep(0.5, 6, u)) + c.E * 0.05, z);
  L.copy(c.cf);
  L.y += c.k === 'tunel' ? 0 : FM.ob.S.hg * 0.25;
  U.set(0, 1, 0);
  R.fov = GX.VW < GX.VH ? 70 : 56;
  R.near = 0.4;
  return R;
};
// kamera yönü: görüşü açık, mümkünse güneşi arkasına alan taraf
SN.angle = function () {
  const c = this.C,
    a = FM.a,
    D = c.E * 1.35 + 16,
    sd = TR.sd;
  let b = -1e9;
  for (let i = 0; i < 16; i++) {
    const A = (i / 16) * TAU,
      x = a.p.x + Math.cos(A) * D,
      z = a.p.z + Math.sin(A) * D,
      g = FW.ground(x, z),
      p = this.a1.set(x, Math.max(g + 3, a.p.y + D * 0.2), z);
    let s = this.see(p, a.p) ? 6 : 0;
    if (c.bn) s += (Math.cos(A) * c.bn.n.x + Math.sin(A) * c.bn.n.z) * 5;
    if (CRP.isin(a.p, p, 1) >= 0) s -= 7;
    s -= Math.max(0, g - a.p.y) * 0.25;
    s += (Math.cos(A) * sd.x + Math.sin(A) * sd.z) * 1.1;
    s -= Math.abs(Math.cos(A - Math.atan2(a.v.z, a.v.x))) * 1.6;
    if (s > b) {
      b = s;
      c.ca = A;
    }
  }
};
SN.airBreak = function () {
  const c = this.C,
    a = FM.a,
    big = c.E > 25;
  FM.slow = 0.28;
  c.sd = Math.random() < 0.5 ? 1 : -1;
  this.tear(c.sd > 0 ? 'R' : 'L', 5 + c.E * 0.12);
  AU.metal(1.4);
  AU.noiseHit('bandpass', 420, 1.2, 0.9, 1.2, 160);
  GM.shake = 1.6;
  const s = this.a4.set(0, 0, c.sd * c.E * 0.08).applyQuaternion(a.q).add(a.p);
  this.fireball(s.x, s.y, s.z, clamp(c.E * 0.16, 2, 8), a.v.x, a.v.z, 1);
  c.fire = 1;
  // kurtuluş: savaş uçağında fırlatma koltuğu, diğerlerinde uçağın kendi paraşütü (bazen mürettebat atlar)
  c.how = FM.ob.S.canopy ? 'koltuk' : Math.random() < (big ? 0.5 : 0.65) ? 'parasut' : 'atla';
  c.w = V3(-c.sd * (big ? 0.9 : 2.7), rnd(-0.3, 0.3), -(big ? 0.25 : 0.7));
  this.film(true, 'Yapı sınırı aşıldı', 1);
  c.T = 14;
};
SN.airStep = function (dt) {
  const c = this.C,
    a = FM.a,
    S = FM.ob.S;
  FM.slow = c.tr < 1.5 ? 0.28 : lerp(FM.slow, 1, 0.06);
  if (c.tr > 1.7 && !c.off.T && !c.pr && c.how !== 'parasut') {
    this.tear('T', 4 + c.E * 0.08);
    AU.metal(1);
  }
  if (c.tr > 1.9 && !c.res) {
    c.res = 1;
    if (c.how === 'koltuk') {
      this.eject();
      this.cap('Pilot atladı');
    } else if (c.how === 'parasut') {
      const n = c.E > 25 ? 3 : 1,
        r = c.E > 25 ? c.E * 0.3 : c.E * 0.62;
      c.pr = Array.from({ length: n }, (_, i) => {
        const m = this.chute('#c8202f', '#f4f0e6', r);
        m.userData.a = i;
        m.scale.setScalar(0.01);
        this.g.add(m);
        return m;
      });
      c.pt = 0;
      c.T = 11;
      this.cap('Uçağın paraşütü açılıyor');
      AU.noiseHit('lowpass', 500, 0.7, 0.8, 0.9, 120);
    } else {
      this.jumpers(c.E > 25 ? 5 : 2);
      for (const J of c.J) J.g.position.set(a.p.x + rnd(-1, 1) * 22, a.p.y - 4 - J.i * 5, a.p.z + rnd(-1, 1) * 22);
      this.cap('Herkes paraşütle atladı');
    }
  }
  if (c.pr) {
    c.pt += dt;
    const o = sstep(0.1, 1.5, c.pt),
      k = damp(1.6 * o, dt);
    a.v.x += (FM.wind.x - a.v.x) * k;
    a.v.z += (FM.wind.z - a.v.z) * k;
    a.v.y += (-9 - a.v.y) * k - 9.81 * dt * (1 - o);
    c.w.multiplyScalar(1 - k);
    a.q.slerp(this.q.setFromEuler(this.e.set(Math.sin(c.t * 1.1) * 0.12, -a.hdg, -0.14 + Math.sin(c.t * 0.9) * 0.1, 'YXZ')), damp(1.3 * o, dt));
    for (const m of c.pr) {
      const i = m.userData.a,
        r = m.userData.r * (0.12 + 0.88 * o);
      this.onPlane(m.position, 0, S.hg * 0.25, 0);
      m.scale.set(r, m.userData.r * (0.6 + 0.4 * o), r);
      m.rotation.set(c.pr.length > 1 ? Math.sin((i * TAU) / 3) * 0.42 : Math.sin(c.t) * 0.06, i, c.pr.length > 1 ? Math.cos((i * TAU) / 3) * 0.42 : 0);
    }
  } else {
    a.v.y -= 9.81 * dt;
    a.v.multiplyScalar(1 - dt * (0.1 + a.v.length() * 0.0016));
  }
  const w = c.w,
    wl = w.length();
  if (wl > 1e-3) a.q.multiply(this.q2.setFromAxisAngle(this.a1.copy(w).divideScalar(wl), wl * dt)).normalize();
  a.p.addScaledVector(a.v, dt);
  FP.axes(a);
  a.spd = a.v.length();
  const gy = FW.ground(a.p.x, a.p.z);
  a.agl = a.p.y - gy;
  // kopan yerden alev ve duman izi
  const p = this.onPlane(this.a4, 0, 0, c.sd * c.E * 0.09);
  c.em = (c.em || 0) + a.spd * dt;
  const st = (c.E * 0.055 + 0.7) / Math.max(0.35, PX.k);
  while (c.em > st) {
    c.em -= st;
    const u = c.em / Math.max(1, a.spd);
    PX.e(p.x - a.v.x * u, p.y - a.v.y * u, p.z - a.v.z * u, a.v.x * 0.12 + rnd(-2, 2), a.v.y * 0.12 + rnd(-2, 2), a.v.z * 0.12 + rnd(-2, 2), c.E * 0.05 + 0.6, c.E * 0.15 + 2, rnd(4, 7), 0.1, 0.095, 0.09, 0.75, 0, 1.4, 0.6);
    if (!c.pr || c.pt < 3) PX.e(p.x - a.v.x * u, p.y - a.v.y * u, p.z - a.v.z * u, a.v.x * 0.72, a.v.y * 0.72, a.v.z * 0.72, c.E * 0.045 + 0.35, c.E * 0.09 + 0.8, rnd(0.25, 0.6), 0.12, 0.11, 0.1, 0.95, 1, 1.2, 2);
  }
  this.vol('ruzgar', 'bandpass', 500, 0.7, clamp(a.spd / 260, 0.04, 0.4), 300 + a.spd * 5);
  if (a.p.y < gy + S.gh * 0.6) {
    const sea = FW.h(a.p.x, a.p.z) < 0.5;
    this.vol('ruzgar', '', 0, 0, 0);
    if (c.pr) {
      c.soft = 1;
      c.ti = c.tr;
      c.T = c.tr + 4.5;
      c.k = sea ? 'deniz' : 'yer';
      a.v.set(0, 0, 0);
      if (sea) this.splash(a.p.x, a.p.z, c.E * 0.3);
      else {
        this.dust(a.p.x, gy, a.p.z, c.E * 0.16, 16);
        AU.thud(1);
      }
      this.cap('Yumuşak indi, herkes sağlam');
      if (sea) this.later(1, () => this.raft(a.p.x + Math.cos(c.ca + 0.5) * c.E * 0.6, a.p.z + Math.sin(c.ca + 0.5) * c.E * 0.6, 2));
    } else {
      this.angle();
      this.impact(sea ? 'deniz' : 'yer');
    }
  }
};
SN.impact = function (k) {
  const c = this.C,
    a = FM.a,
    O = FM.ob,
    S = O.S,
    e = 8,
    gx = FW.ground(a.p.x - e, a.p.z) - FW.ground(a.p.x + e, a.p.z),
    gz = FW.ground(a.p.x, a.p.z - e) - FW.ground(a.p.x, a.p.z + e),
    n = V3(gx, 2 * e, gz).normalize(),
    sp = Math.max(4, a.v.length()),
    vn = Math.max(0, -a.v.dot(n)),
    pc = '#' + O.tint.paint.color.getHexString();
  if (k === 'deniz') n.set(0, 1, 0);
  c.k = k;
  c.ti = c.tr;
  c.n = n;
  c.fx = a.p.x;
  c.fz = a.p.z;
  GM.shake = 3;
  // yumuşak vuruş: gövde bütün kalır, sürüklenir
  c.sert = k === 'yer' && (c.why === 'Çok sert indin' || (vn < 11 && n.y > 0.94 && a.pitch > -0.3 && Math.abs(a.bank) < 0.75)) && !c.off.L && !c.off.R;
  c.sv = clamp((sp - 25) / 110 + vn / 60, 0.1, 1);
  FM.slow = c.sert ? 0.6 : 0.36;
  if (k === 'deniz') {
    const s = clamp(c.E * 0.28, 3.5, 17) * (0.7 + c.sv * 0.6);
    this.splash(a.p.x, a.p.z, s);
    this.later(0.25, () => this.splash(a.p.x + a.v.x * 0.1, a.p.z + a.v.z * 0.1, s * 0.6));
    AU.thud(1.4);
    AU.noiseHit('lowpass', 1100, 0.6, 1, 2.2, 130);
    this.debris(a.p.x, 1, a.p.z, a.v.x, 2, a.v.z, 18, 9, clamp(c.E * 0.04, 0.4, 2), pc, 1);
    if (sp > a.P.vs * 1.15 || vn > 14) {
      this.tear(Math.random() < 0.5 ? 'L' : 'R', 7);
      if (c.sv > 0.5) this.tear('T', 5);
    }
    a.v.multiplyScalar(0.55);
    a.v.y = Math.max(a.v.y, -4);
    c.yaw = rnd(-0.7, 0.7);
    this.later(1.5, () => {
      const m = c.E > 25 ? 3 : 1,
        A = c.ca + 0.45;
      for (let i = 0; i < m; i++) this.raft(a.p.x + Math.cos(A + i * 0.35) * (c.E * 0.55 + 6 + i * 3), a.p.z + Math.sin(A + i * 0.35) * (c.E * 0.55 + 6 + i * 3), c.E > 25 ? 4 : FM.a.P.pax > 1 ? 2 : 1);
      this.cap(c.E > 25 ? 'Herkes can sallarında' : 'Pilot can salında, durumu iyi');
    });
    this.film(true, 'Denize çarptın', 1);
    c.T = c.tr + 8.5;
    return;
  }
  AU.boom();
  AU.metal(1.3);
  const y = FW.ground(a.p.x, a.p.z);
  if (c.sert) {
    this.dust(a.p.x, y, a.p.z, c.E * 0.12 + 1, 16);
    for (const g of O.gr) this.tearOne(g.m, 7, 0.4);
    if (O.pr.length) this.tearOne(O.pr[0], 9, 0.5);
    this.debris(a.p.x, y + 1, a.p.z, a.v.x, 2, a.v.z, 16, 7, clamp(c.E * 0.03, 0.35, 1.5), pc);
    c.yaw = rnd(0.35, 0.8) * (Math.random() < 0.5 ? 1 : -1);
    c.dc = Math.max(5, sp / 4.2);
    this.later(1.9, () => {
      const p = this.onPlane(V3(), O.pr.length ? S.len * 0.2 : -S.len * 0.05, 0, c.E * 0.08);
      this.fireball(p.x, p.y, p.z, clamp(c.E * 0.18, 2.4, 9), a.v.x, a.v.z);
      c.fire = 0.55;
    });
    this.film(true, c.why, 1);
    c.T = c.tr + 10;
    if (O.S.canopy) this.later(0.5, () => this.eject(1));
    else this.later(4.2, () => this.exit());
  } else {
    const s = clamp(c.E * 0.42, 6.5, 24) * (0.75 + c.sv * 0.45);
    // toprak fıskiyesi
    for (let i = PX.n(46); i > 0; i--) {
      const A = Math.random() * TAU,
        q = Math.random(),
        v = Math.sqrt(s) * rnd(2, 7);
      PX.e(a.p.x + Math.cos(A), y + 0.4, a.p.z + Math.sin(A), Math.cos(A) * v * 0.6 + a.v.x * 0.18, v * (0.8 + q), Math.sin(A) * v * 0.6 + a.v.z * 0.18, 0.1 * Math.sqrt(s), 0.08 * Math.sqrt(s), rnd(1.2, 2.8), 0.22, 0.16, 0.1, 1, 4, 0.2, -9.8);
    }
    this.dust(a.p.x, y, a.p.z, s * 0.7, 20);
    this.fireball(a.p.x, y + 1, a.p.z, s, a.v.x, a.v.z);
    this.later(0.45, () => this.fireball(a.p.x + rnd(-1, 1) * s * 0.4, a.p.y + 1, a.p.z + rnd(-1, 1) * s * 0.4, s * 0.6, a.v.x * 0.5, a.v.z * 0.5, 1));
    this.later(1.7, () => this.fireball(a.p.x + rnd(-1, 1) * s * 0.3, a.p.y + 1, a.p.z + rnd(-1, 1) * s * 0.3, s * 0.42, 0, 0, 1));
    this.debris(a.p.x, y + 1, a.p.z, a.v.x * 0.5, 6, a.v.z * 0.5, 46, 15, clamp(c.E * 0.04, 0.45, 2.2), pc);
    // yanık izi
    this.ring(a.p.x, y + 0.25, a.p.z, s * 1.2, s * 1.5, 200, '#0b0a09', 0.85, 2);
    this.tear('L', 9);
    this.tear('R', 9);
    if (O.ek) O.ek.g.visible = false; // ek motorlar parçalarla birlikte savrulur
    this.later(0.12, () => this.C && this.tear('T', 7));
    for (const g of O.gr) this.tearOne(g.m, 11, 0.4);
    for (const g of O.pr) this.tearOne(g, 13, 0.5);
    // hız yüzeye paralel kalır, dik vuruşta hemen durur
    a.v.addScaledVector(n, vn * 1.12).multiplyScalar(clamp(1 - (vn / sp) * 1.1, 0.06, 0.6));
    c.dik = vn / sp > 0.62;
    c.yaw = rnd(-1.6, 1.6);
    c.dc = Math.max(6, a.v.length() / 2.6);
    c.fire = 1;
    c.koyu = 1;
    if (O.S.canopy) this.eject(1);
    else if (!c.J.length) this.later(0.3, () => this.jumpers(c.E > 25 ? 5 : FM.a.P.pax > 2 ? 2 : 1));
    this.film(true, c.why, 1);
    c.T = c.tr + 9;
    this.later(2.6, () => this.cap(c.E > 25 ? 'Mürettebat ve yolcular zamanında ayrıldı' : 'Pilot zamanında atladı, durumu iyi'));
  }
  this.later(1.4, () => this.trucks());
};
// ---------- binaya çarpma: cephede patlama, is ve delik; uçak parçalanıp sokağa düşer
SN.isDoku = function () {
  if (this.isT && this.isR === GX.renderer) return this.isT;
  this.isR = GX.renderer;
  const r = mulberry32(19);
  return (this.isT = GX.tex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) {
      const a = r() * TAU,
        d = r() * 62,
        x = 128 + Math.cos(a) * d,
        y = 142 + Math.sin(a) * d * 0.9 - (r() < 0.5 ? r() * 70 : 0),
        q = g.createRadialGradient(x, y, 0, x, y, 16 + r() * 34);
      q.addColorStop(0, 'rgba(14,12,11,.34)');
      q.addColorStop(1, 'rgba(14,12,11,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 256, 256);
    }
    // delik: kırık kenar, içeride kat döşemeleri
    g.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU,
        d = 34 + r() * 20;
      g.lineTo(128 + Math.cos(a) * d * 1.25, 142 + Math.sin(a) * d * 0.8);
    }
    g.closePath();
    g.fillStyle = '#050505';
    g.fill();
    g.save();
    g.clip();
    for (let y = 100; y < 190; y += 20) {
      g.fillStyle = '#3a3733';
      g.fillRect(60, y, 140, 3);
      for (let k = 0; k < 9; k++) {
        g.fillStyle = '#6a5a4a';
        g.fillRect(70 + r() * 110, y + 3, 1.4, 4 + r() * 9);
      }
    }
    g.restore();
  }));
};
SN.binaya = function () {
  const c = this.C,
    a = FM.a,
    O = FM.ob,
    T = GX.T,
    { p, n } = c.bn,
    pc = '#' + O.tint.paint.color.getHexString(),
    sp = Math.max(6, a.v.length()),
    vn = Math.max(0, -a.v.dot(n)),
    s = clamp(c.E * 0.42, 6.5, 22) * (0.7 + clamp(vn / 90, 0, 0.6)),
    dik = vn / sp > 0.4;
  c.k = 'bina';
  FM.slow = 0.3;
  GM.shake = 3;
  AU.boom();
  AU.metal(1.4);
  AU.noiseHit('highpass', 2600, 0.6, 0.9, 1.8, 900); // cam şangırtısı
  const x = p.x + n.x * 1.5,
    y = p.y,
    z = p.z + n.z * 1.5;
  this.fireball(x, y, z, s, n.x * 16, n.z * 16, 1);
  this.later(0.5, () => this.fireball(x + n.x * 3, y + s * 0.2, z + n.z * 3, s * 0.65, n.x * 9, n.z * 9, 1));
  this.later(1.6, () => this.fireball(x, y - s * 0.1, z, s * 0.45, n.x * 6, n.z * 6, 1));
  this.debris(x, y, z, n.x * 14, 3, n.z * 14, 44, 13, clamp(c.E * 0.05, 0.6, 2.4), '#bdb7aa');
  this.debris(x, y, z, n.x * 9, 4, n.z * 9, 26, 15, clamp(c.E * 0.04, 0.45, 2), pc);
  for (let i = PX.n(90); i > 0; i--) {
    // cam kırıkları
    const v = rnd(4, 22);
    PX.e(x + rnd(-1, 1) * s * 0.7, y + rnd(-0.7, 0.7) * s, z + rnd(-1, 1) * s * 0.7, n.x * v + rnd(-6, 6), rnd(-2, 7), n.z * v + rnd(-6, 6), rnd(0.08, 0.26), 0.08, rnd(2, 4.5), 0.72, 0.86, 0.94, 0.9, 4, 0.1, -9.8);
  }
  for (let i = PX.n(16); i > 0; i--) PX.e(x + rnd(-1, 1) * s * 0.5, y + rnd(-0.5, 0.5) * s, z + rnd(-1, 1) * s * 0.5, n.x * rnd(3, 12), rnd(-1, 3), n.z * rnd(3, 12), s * 0.4, s * rnd(1.2, 2), rnd(3, 6), 0.62, 0.6, 0.56, 0.6, 2, 1.2, 0.2);
  // cephede is ve delik
  if (Math.abs(n.y) < 0.6) {
    const m = (c.iz = new T.Mesh(new T.PlaneGeometry(s * 3.2, s * 3.2), new T.MeshBasicMaterial({ map: this.isDoku(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -60, side: T.DoubleSide })));
    // köşeye denk geldiyse iz duvarın olduğu yana kayar
    const var2 = (k) => {
        const q = V3(p.x - n.z * k * s * 1.4, p.y, p.z + n.x * k * s * 1.4);
        return CRP.isin(q.clone().addScaledVector(n, 1.5), q.clone().addScaledVector(n, -1.5), 1) >= 0;
      },
      sg = var2(1),
      sl = var2(-1),
      ky = sg === sl ? 0 : (sg ? 1 : -1) * s * 1.35;
    if (!sg && !sl) m.scale.setScalar(0.45);
    m.position.set(p.x + n.x * 0.35 - n.z * ky, p.y, p.z + n.z * 0.35 + n.x * ky);
    m.lookAt(m.position.x + n.x, m.position.y, m.position.z + n.z);
    m.renderOrder = 3;
    this.g.add(m);
  }
  c.yu = 1;
  c.ys = s;
  // çarpan yan kopar; tam cepheden vurursa hepsi
  const R = p.clone().sub(a.p).dot(a.R);
  if (dik) {
    this.tear('L', 9);
    this.tear('R', 9);
    this.later(0.1, () => this.C && this.tear('T', 7));
  } else {
    this.tear(R > 0 ? 'R' : 'L', 8);
    this.later(0.5, () => this.C && this.tear('T', 6));
  }
  if (O.ek) O.ek.g.visible = false;
  for (const g of O.gr) this.tearOne(g.m, 10, 0.4);
  for (const g of O.pr) this.tearOne(g, 12, 0.5);
  a.v.addScaledVector(n, vn * 1.12).multiplyScalar(dik ? 0.22 : 0.62);
  a.v.addScaledVector(n, 3 + c.E * 0.05);
  for (const P of c.P) {
    const q = P.v.dot(n);
    if (q < 0) P.v.addScaledVector(n, -q * 1.15).multiplyScalar(0.6);
    P.v.addScaledVector(n, rnd(2, 7));
  }
  c.w = V3(rnd(-1.6, 1.6), rnd(-1.2, 1.2), rnd(-1.4, 0.6)).multiplyScalar(c.E > 25 ? 0.45 : 1);
  c.fire = 1;
  c.koyu = 1;
  c.T = 15;
  if (O.S.canopy) this.eject(1);
  else
    this.later(0.3, () => {
      this.jumpers(c.E > 25 ? 5 : a.P.pax > 2 ? 2 : 1);
      for (const J of c.J) J.g.position.set(p.x + n.x * (c.E * 0.5 + 16 + J.i * 6) - n.z * rnd(-14, 14), Math.max(p.y, FW.ground(p.x, p.z) + 30) + J.i * 5, p.z + n.z * (c.E * 0.5 + 16 + J.i * 6) + n.x * rnd(-14, 14));
    });
  this.film(true, c.why, 1);
  this.later(2.8, () => this.cap(c.E > 25 ? 'Mürettebat ve yolcular zamanında ayrıldı, kat boştu' : 'Pilot zamanında atladı, kat boştu'));
};
// cephedeki yangın
SN.binaYan = function (dt) {
  const c = this.C,
    { p, n } = c.bn;
  c.yu = Math.max(0, c.yu - dt * 0.022);
  this.burn(p.x + n.x * 1.2, p.y - c.ys * 0.1, p.z + n.z * 1.2, c.ys * 0.17 * (0.4 + c.yu * 0.6), dt * 0.8);
};
SN.binaStep = function (dt) {
  const c = this.C,
    a = FM.a,
    S = FM.ob.S,
    w = c.w,
    wl = w.length();
  FM.slow = c.tr < 1.1 ? 0.3 : lerp(FM.slow, 0.9, 0.05);
  a.v.y -= 9.81 * dt;
  a.v.multiplyScalar(1 - dt * 0.14);
  if (wl > 1e-3) a.q.multiply(this.q2.setFromAxisAngle(this.a1.copy(w).divideScalar(wl), wl * dt)).normalize();
  const o = this.a4.copy(a.p);
  a.p.addScaledVector(a.v, dt);
  // karşı cepheye ya da çatıya değerse seker
  if (CRP.isin(o, this.a5.copy(a.p).addScaledVector(a.v, 0.02)) >= 0) {
    const n = CRP.n,
      q = a.v.dot(n);
    a.p.copy(o);
    if (q < 0) a.v.addScaledVector(n, -q * 1.3);
    a.v.multiplyScalar(0.7);
    if (-q > 4) AU.metal(0.6);
    w.multiplyScalar(0.7);
    c.sk = (c.sk || 0) + 1;
  }
  FP.axes(a);
  a.spd = a.v.length();
  const gy = FW.ground(a.p.x, a.p.z);
  a.agl = a.p.y - gy;
  this.burn(a.p.x, a.p.y, a.p.z, clamp(c.E * 0.05, 0.6, 2.4), dt * 0.8, a.v);
  if (a.p.y < gy + S.gh * 0.5 || c.sk > 40) {
    const s = clamp(c.E * 0.3, 4, 14);
    CRP.cek(a);
    c.k = 'yer';
    c.ti = c.tr;
    c.n = V3(0, 1, 0);
    c.dc = 9;
    c.yaw = rnd(-1, 1);
    c.fx = a.p.x;
    c.fz = a.p.z;
    c.T = c.tr + 7.5;
    a.v.y = 0;
    GM.shake = 2;
    AU.boom();
    this.dust(a.p.x, gy, a.p.z, s * 0.6, 18, 0.5, 0.48, 0.45);
    this.fireball(a.p.x, gy + 1, a.p.z, s, a.v.x, a.v.z);
    this.debris(a.p.x, gy + 1, a.p.z, a.v.x, 5, a.v.z, 24, 10, clamp(c.E * 0.035, 0.4, 1.8), '#' + FM.ob.tint.paint.color.getHexString());
    this.ring(a.p.x, gy + 0.35, a.p.z, s, s * 1.3, 200, '#0b0a09', 0.8, 2);
    this.later(1.4, () => this.trucks());
  }
};
SN.landStep = function (dt) {
  const c = this.C,
    a = FM.a,
    S = FM.ob.S,
    n = c.n || (c.n = V3(0, 1, 0)),
    u = c.tr - c.ti;
  if (FM.slow !== 1 && !c.end) FM.slow = u < 0.7 ? FM.slow : Math.min(1, FM.slow + dt * 1.6);
  const sp = a.v.length();
  if (c.k === 'yer') {
    if (!c.soft && sp > 0.05) {
      const q = Math.max(0, sp - c.dc * dt) / sp;
      a.v.multiplyScalar(q);
      a.p.addScaledVector(a.v, dt);
      if (c.tn && this.tnTut(a.p, a.v, S.hg * 0.6) > 1.5) {
        this.kivil(a.p.x, a.p.y, a.p.z, 36, a.v.x, a.v.z);
        AU.metal(0.5);
      }
      a.q.premultiply(this.q.setFromAxisAngle(this.a1.set(0, 1, 0), c.yaw * dt * Math.min(1, sp / 12)));
      if (sp > 3) {
        if (Math.random() < dt * 30 * PX.k) this.dust(a.p.x, a.p.y - S.gh * 0.4, a.p.z, c.E * 0.06 + 0.7, 1);
        const rw = FM.onRwy(a.p);
        for (let i = PX.n(dt * (rw ? 150 : 50)); i > 0; i--)
          PX.e(a.p.x + rnd(-1, 1) * S.len * 0.2, a.p.y - S.gh * 0.36, a.p.z + rnd(-1, 1), a.v.x * rnd(0.2, 0.7) + rnd(-3, 3), rnd(1, 6), a.v.z * rnd(0.2, 0.7) + rnd(-3, 3), 0.05, 0.02, rnd(0.4, 1), 2.4, 1.3, 0.45, 1, 3, 0.6, -9.8);
        AU.scrape(clamp(sp / 60, 0, 0.35));
      } else AU.scrape(0);
    }
    const gy = FW.ground(a.p.x, a.p.z) + S.gh * (c.dik ? 0.3 : 0.4);
    a.p.y += (gy - a.p.y) * damp(a.p.y < gy ? 30 : 5, dt);
    if (!c.dik) {
      const v = this.a1.copy(a.U);
      const m = this.a2.copy(n);
      if (v.dot(m) < 0) m.negate();
      this.q2.setFromUnitVectors(v, m);
      a.q.premultiply(this.q.identity().slerp(this.q2, damp(c.sert ? 5 : 3, dt)));
      if (c.sert) a.q.multiply(this.q2.setFromAxisAngle(this.a1.set(1, 0, 0), 0.05 * Math.sign(c.yaw) * dt * Math.min(1, sp / 10)));
    }
  } else {
    // deniz: yüzer, burnu dalar, kuyruğu kalkar ve batar
    a.v.x *= 1 - damp(1.5, dt);
    a.v.z *= 1 - damp(1.5, dt);
    a.p.x += a.v.x * dt;
    a.p.z += a.v.z * dt;
    const s = c.soft ? 0 : sstep(2.6, 13, u),
      y = -S.gh * 0.1 - s * c.E * 0.42 + Math.sin(GX.time * 1.3) * 0.14 * (1 - s);
    a.p.y += (y - a.p.y) * damp(3.2, dt);
    this.e.set(Math.sin(GX.time * 0.9) * 0.05 + s * 0.2, -a.hdg - (c.yaw || 0) * dt, -(0.05 + s * 0.62) + Math.sin(GX.time * 1.1) * 0.03, 'YXZ');
    a.q.slerp(this.q.setFromEuler(this.e), damp(1.7, dt));
    for (let i = PX.n(dt * (sp > 4 ? 40 : 11)); i > 0; i--)
      PX.e(a.p.x + rnd(-1, 1) * c.E * 0.24, 0.1, a.p.z + rnd(-1, 1) * c.E * 0.24, a.v.x * 0.3 + rnd(-1, 1), rnd(0.4, sp > 4 ? 5 : 1.6), a.v.z * 0.3 + rnd(-1, 1), 0.3, rnd(0.8, 2.2), rnd(0.7, 1.6), 0.94, 0.97, 1, 0.6, 2, 1, -3);
    if (u > 3 && Math.random() < dt * 1.3) this.ring(a.p.x + rnd(-1, 1) * c.E * 0.2, 0.3, a.p.z + rnd(-1, 1) * c.E * 0.2, 0.5, c.E * 0.4, 3, '#eaf4f6', 0.4, 0, 0.05);
  }
  FP.axes(a);
  a.spd = a.v.length();
  if (c.fire > 0 && c.k === 'yer') {
    if (u > 40) c.fire = Math.max(0, c.fire - dt * 0.05);
    const s = clamp(c.E * 0.075, 0.9, 3.4) * c.fire;
    this.burn(a.p.x, a.p.y, a.p.z, s, dt);
    if (c.fire > 0.4) {
      const p = this.onPlane(this.a5, -S.len * 0.18, 0, 0);
      this.burn(p.x, p.y, p.z, s * 0.7, dt * 0.6);
    }
    this.fp.set(a.p.x, a.p.y + s * 2, a.p.z);
    this.fk = Math.max(this.fk, 0.75 * c.fire * rnd(0.75, 1.15));
    this.vol('yangin', 'bandpass', 480, 0.6, clamp((14 * c.fire) / (30 + this.dist(a.p)), 0, 0.3));
  }
  if (c.koyu) {
    // boya is bağlar
    const k = 1 - Math.exp(-dt * 0.8 * (u > 0.4 && u < 6 ? 1 : 0)),
      t = FM.ob.tint;
    if (k > 0) for (const m of ['paint', 'pt', 'pn', 'pw', 'pod']) if (t[m]) t[m].color.lerp(this.tc.set('#1c1a18'), k * 0.55);
  }
};
// yere az kaldıysa çarpmayı bekle
const a_yakin = (a) => a.agl < -a.v.y * 4.5;
SN.crStep = function (dt) {
  const c = this.C;
  if (!c) return;
  c.t += dt;
  c.tr += dt / (FM.slow || 1);
  if (c.k === 'hava') this.airStep(dt);
  else if (c.k === 'bina') this.binaStep(dt);
  else if (c.k === 'tunel') this.tunelStep(dt);
  else this.landStep(dt);
  this.partStep(dt);
  this.jumpStep(dt);
  this.truckStep(dt);
  for (const s of c.S) {
    s.t += dt;
    if (s.yuru) {
      s.g.visible = s.t > 0.8;
      const u = clamp((s.t - 0.8) / 3, 0, 1);
      this.onPlane(s.g.position, s.x, 0, lerp(s.z0, s.z1, u));
      s.g.position.y = FW.ground(s.g.position.x, s.g.position.z);
      s.g.rotation.y = u < 1 ? -FM.a.hdg - (s.s * Math.PI) / 2 : -Math.atan2(GX.cam.position.z - s.g.position.z, GX.cam.position.x - s.g.position.x);
      this.pose(s.g, u < 1 ? 'yuru' : 'ikisalla', GX.time + s.x, 1.7);
      continue;
    }
    if (s.kay) {
      const k = sstep(0, 0.9, s.t);
      s.g.scale.set(1, k, k + 0.01);
      continue;
    }
    const k = Math.min(1, s.t / 0.8),
      e = 1 + 0.25 * Math.sin(k * 9) * (1 - k);
    s.g.scale.setScalar(k * e + 0.01);
    s.g.position.y = Math.sin(GX.time * 1.2 + s.g.position.x) * 0.16;
    s.g.rotation.x = Math.sin(GX.time * 1.05) * 0.05;
    s.g.rotation.z = Math.cos(GX.time * 0.93) * 0.05;
    for (let i = 1; i < s.g.children.length; i++) this.pose(s.g.children[i], i % 3 === 1 ? 'ikisalla' : 'salla', GX.time + i);
  }
  if (!c.end && c.tr > c.T && !(c.k === 'hava' && c.tr < 21 && a_yakin(FM.a))) this.finish();
};
// bitiş ekranı tek sefer: sahne arkada sürer
SN.finish = function () {
  const c = this.C;
  if (!c || c.end) return;
  c.end = true;
  this.on = false;
  FM.slow = 1;
  this.film(false, '');
  FM.finish({ bad: c.why, fast: 1 });
};
SN.crCam = function (dt, C, L, U) {
  const c = this.C,
    a = FM.a,
    R = this.ret,
    dr = dt / (FM.slow || 1),
    S = FM.ob.S;
  if (c.tn) return this.tnCam(dr, C, L, U);
  c.ca += dr * (c.end ? 0.05 : 0.09);
  // araya giren çekim: paraşütteki pilot
  const J = c.J[0];
  if (J && !c.end && !c.soft && J.t > 2 && (c.k === 'hava' ? c.tr > 4.6 && c.tr < 9 : c.tr - c.ti > 6)) {
    if (!c.jc) {
      c.jc = 1;
      c.ja = c.ca + 0.6;
      this.cap(c.J.length > 1 ? 'Herkes paraşütle iniyor' : J.land ? 'Pilot iyi, el sallıyor' : 'Pilot paraşütle iniyor');
    }
    c.ja += dr * 0.16;
    const p = J.g.position,
      d = c.J.length > 1 ? 24 : 13.5,
      up = J.land ? 0.6 : 3.4;
    C.position.set(p.x + Math.cos(c.ja) * d, p.y + (J.land ? 1.6 : 0.6), p.z + Math.sin(c.ja) * d);
    C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 1.3);
    L.set(p.x, p.y + up, p.z);
    U.set(0, 1, 0);
    R.fov = GX.VW < GX.VH ? 66 : 52;
    R.near = 0.3;
    return R;
  }
  if (c.bn && c.yu > 0 && !c.end) this.binaYan(dt);
  const air = c.k === 'hava' || c.k === 'bina',
    u = air ? c.tr : c.tr - c.ti,
    D = air ? c.E * (1.15 + sstep(1.2, 4, u) * 0.9) + 7 : c.E * (1.15 + sstep(0, 7, u) * 0.6) + 15,
    e = air ? 0.12 : 0.13 + sstep(0, 7, u) * 0.16;
  if (!c.cf) c.cf = V3().copy(a.p);
  if (air) c.cf.copy(a.p);
  else c.cf.lerp(this.a1.copy(a.p).setY(Math.max(a.p.y, FW.ground(a.p.x, a.p.z))), damp(4, dr));
  C.position.set(c.cf.x + Math.cos(c.ca) * Math.cos(e) * D, c.cf.y + Math.sin(e) * D, c.cf.z + Math.sin(c.ca) * Math.cos(e) * D);
  C.position.y = Math.max(C.position.y, FW.ground(C.position.x, C.position.z) + 2.2);
  L.copy(c.cf);
  L.y += air ? 0 : S.hg * 0.3 + sstep(0, 5, u) * c.E * 0.1;
  // paraşüt varsa kadraja girsin
  if (air && c.pr) {
    const o = sstep(0.3, 2, c.pt) * c.pr[0].userData.r;
    L.y += o * 0.75;
    C.position.addScaledVector(this.a1.copy(C.position).sub(c.cf).normalize(), o * 1.4);
  }
  // araya bina girerse kamera önüne gelir
  if (CRP.L.length) {
    const q = CRP.isin(this.a1.copy(c.cf).setY(Math.max(c.cf.y, FW.ground(c.cf.x, c.cf.z) + 2.5)), C.position);
    if (q >= 0) C.position.lerp(this.a1, 1 - Math.max(0.12, q * 0.94));
  }
  U.set(0, 1, 0);
  R.fov = 52;
  R.near = 0.6;
  if (GX.VW < GX.VH) R.fov = 66;
  return R;
};
// uçağa özel örgüleri at; paketten gelen, ön bellekteki ve dilimlenmiş ortaklar kalır
SN.free = function (g) {
  const K = new Set(Object.values(this.kG || {}));
  for (const l of Object.values(GX.geos)) for (const e of l) K.add(e[1]);
  g.traverse((m) => {
    const q = m.isMesh && m.geometry;
    if (q && !q.userData.or && !K.has(q)) q.dispose();
  });
};
SN.crClean = function () {
  const c = this.C;
  if (!c) return;
  for (const P of c.P) {
    this.g.remove(P.g);
    MO.free(P.g);
    this.free(P.g);
  }
  const alev = (g) =>
    g.traverse((m) => {
      if (m.name === 'alev' || m.isSprite) m.material.dispose();
    });
  for (const L of [c.J, c.S, c.I])
    for (const o of L) {
      alev(o.g);
      this.g.remove(o.g);
    }
  for (const m of c.pr || []) this.g.remove(m);
  if (c.iz) {
    this.g.remove(c.iz);
    c.iz.geometry.dispose();
    c.iz.material.dispose();
  }
  for (const g of c.own || []) g.dispose();
  this.fk = 0;
};
SN.X.push(() => SN.crClean());
HK.on('step', (dt) => {
  if (SN.C) SN.crStep(dt);
});
// yangının çevreye vuran ışığı
SN.F.push((dt) => {
  if (!(SN.fk > 0.01)) return;
  const l = GX.lampA,
    s = SN.fs || 8,
    r = s * 1.6;
  l.position.copy(SN.fp).y += s * 0.4;
  l.color.set('#ff8a3a');
  l.distance = s * 9;
  l.decay = 1.5;
  l.intensity = SN.fk * 3.2 * Math.pow(r, 1.5);
  PX.M.uniforms.fp.value.copy(SN.fp);
  PX.M.uniforms.fi.value = Math.min(1.4, SN.fk * (GX.night ? 0.9 : 0.5));
  PX.M.uniforms.fr.value = s * 1.4;
  SN.fk *= Math.exp(-dt * 3.2);
  if (SN.fk < 0.012) {
    SN.fk = 0;
    PX.M.uniforms.fi.value = 0;
  }
});
