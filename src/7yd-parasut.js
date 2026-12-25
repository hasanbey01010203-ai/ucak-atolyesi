// =====================================================================
//  FREN PARAŞÜTÜ: jet savaş uçakları indikten sonra kuyruktan açar, durunca bırakır
// =====================================================================
const PRS = { m: null, t: 0, k: 0 };
FM.prsVar = (a) => /^(f16|f104|f4|mig21|mig29|su27|typh|kaan|hunter)$/.test(a.id);
PRS.sil = function () {
  if (this.m && SN.g) SN.g.remove(this.m);
  this.m = null;
};
HK.on('show', () => PRS.sil());
HK.on('act', (k) => {
  if (k !== 'prs') return;
  const a = FM.a;
  if (SV.on || !FM.prsVar(a)) {
    AU.deny();
    return true;
  }
  if (PRS.m) {
    if (PRS.t > 0.5) PRS.k = 1; // ikinci basış bırakır
    return true;
  }
  if (!a.gnd || a.spd < 18) {
    AU.deny();
    UI.toast(a.gnd ? 'Paraşüt, uçak hızlı koşarken açılır.' : 'Paraşüt, iniş yapıp tekerlekler yere değince açılır.');
    return true;
  }
  PRS.t = PRS.k = 0;
  PRS.m = SN.chute('#e8e6df', '#d8641f', 1);
  SN.g.add(PRS.m);
  AU.noiseHit('lowpass', 500, 0.8, 0.7, 0.5, 120);
  return true;
});
HK.on('step', (dt) => {
  const m = PRS.m,
    a = FM.a;
  if (!m) return;
  PRS.t += dt;
  const o = sstep(0.1, 0.9, PRS.t);
  if (!PRS.k) {
    a.v.multiplyScalar(1 - 0.00085 * o * a.spd * dt);
    if (a.spd < 7 || !a.gnd || a.crash) PRS.k = 1;
  } else PRS.b = (PRS.b || 0) + dt;
  const b = PRS.k ? PRS.b || 0 : 0,
    s = a.S.len * 0.14;
  if (!PRS.k) {
    m.position.copy(a.p).addScaledVector(a.F, -a.S.len * 0.48);
    if (!PRS.y) (PRS.y = V3(0, 1, 0)), (PRS.w = V3());
    PRS.w.copy(a.F).multiplyScalar(-1);
    PRS.w.y += 0.05 + 0.03 * Math.sin(GX.time * 5);
    PRS.w.z += 0.03 * Math.sin(GX.time * 3.7);
    m.quaternion.setFromUnitVectors(PRS.y, PRS.w.normalize());
  }
  m.scale.set(s * (0.15 + 0.85 * o), s * 2.5 * (0.4 + 0.6 * o), s * (0.15 + 0.85 * o)).multiplyScalar(Math.max(0.01, 1 - b * 0.8));
  if (PRS.k) m.position.y = Math.max(m.position.y - dt * 1.5, FW.ground(m.position.x, m.position.z));
  if (b > 1.1) {
    PRS.sil();
    PRS.b = 0;
  }
});
// inişte düğme yanıp söner
HK.on('td', () => {
  if (FM.prsVar(FM.a) && FM.a.spd > 45) {
    $('#f-prs').classList.add('hz');
    setTimeout(() => $('#f-prs').classList.remove('hz'), 5000);
  }
});
// arkadan bakışta paraşüt uçağı örtmesin: kamera yana ve yukarı kayar
HK.on('cam', (dt, C, L, U, inn) => {
  PRS.c = PRS.c || 0;
  PRS.c += ((PRS.m && !PRS.k && FM.view === 1 ? 1 : 0) - PRS.c) * damp(2.2, dt);
  if (inn || FM.view !== 1 || PRS.c < 0.004) return;
  const a = FM.a,
    P = C.position,
    l = a.S.len;
  P.x += (-a.F.z * 0.62 - a.F.x * 0.5) * l * PRS.c;
  P.z += (a.F.x * 0.62 - a.F.z * 0.5) * l * PRS.c;
  P.y += l * 0.26 * PRS.c;
});
