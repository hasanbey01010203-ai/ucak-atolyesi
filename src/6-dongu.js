// =====================================================================
//  DÖNGÜ: tuşlar, kare hızı sınırı, kendini ayarlayan çözünürlük
// =====================================================================
const IN = { k: {}, mx: 0, my: 0 };
const GM = { paused: false, hold: false, shake: 0, lt: 0, drawn: false, fa: 16, ft: 0, fn: 0 };
GM.update = function (dt) {
  FM.update(dt);
};
GM.tick = function (t) {
  requestAnimationFrame((q) => GM.tick(q));
  if (!GX.ok || !FM.active || document.hidden || UI.cur === 's-harita') {
    GM.lt = t;
    return;
  }
  const cap = save.set.cap;
  if (cap && t - GM.lt < 1000 / cap - 2) return;
  const ms = t - (GM.lt || t),
    dt = Math.min(0.05, ms / 1000);
  GM.lt = t;
  if (GM.paused || GM.hold || DU.dur) {
    if (!GM.drawn) {
      GX.render();
      GM.drawn = true;
    }
    return;
  }
  GM.drawn = false;
  if (GM.boy) {
    GM.boy = false;
    GX.resize();
  }
  GM.update(dt);
  GX.render();
  // yavaşlayan cihazda çözünürlük kendiliğinden iner, rahatlayınca geri çıkar
  if (ms > 0 && ms < 250) {
    GM.fa += (ms - GM.fa) * 0.05;
    GM.ft += ms;
    if (save.set.dyn && GM.ft > (GM.fa > 45 ? 700 : 1800)) {
      GM.ft = 0;
      const k = GX.dk || 1,
        lim = cap ? (1000 / cap) * 1.25 : 23;
      let n = k;
      GM.tt = Math.max(0, (GM.tt || 0) - 1);
      if (GM.fa > lim) {
        n = Math.max(0.42, k * (GM.fa > 45 ? 0.72 : 0.86));
        // az önce çıkılan basamak ağır geldiyse bir süre yeniden denenmez: görüntü gidip gelmez
        GM.tt = 16;
      } else if (!GM.tt && GM.fa < (cap ? (1000 / cap) * 1.05 : 17.4) && k < 1) n = Math.min(1, k * 1.06);
      if (Math.abs(n - k) > 0.01) {
        GX.dk = n;
        GM.boy = true; // boy, çizimden hemen önce değişir; yoksa ekran bir kare boş kalır
        // bir sonraki açılış bu cihaza uyan boydan başlar
        save.set.dk = Math.round(n * 100) / 100;
        Store.changed();
      }
    }
  }
  if (save.set.fps && ++GM.fn % 15 === 0) $('#fps').textContent = Math.round(1000 / GM.fa) + ' FPS';
};
