async function boot3D() {
  const L = $('#load'),
    t = $('#ld-t'),
    b = $('#ld-b'),
    r = $('#ld-r');
  L.style.display = 'flex';
  r.hidden = true;
  t.textContent = 'Uçaklar apronda diziliyor…';
  const ok = await GX.load((n) => {
    b.style.transform = 'scaleX(' + Math.min(0.92, n / 3.2e6) + ')';
  });
  if (!ok) {
    t.textContent = '3D açılamadı. Sebep: ' + GX.err + ' Tarayıcıda donanım hızlandırmayı açmayı ya da Chrome ile girmeyi dene.';
    r.hidden = false;
    r.onclick = async () => {
      await boot3D();
      if (GX.ok) UI.home();
    };
    return;
  }
  b.style.transform = 'scaleX(1)';
}
(async () => {
  const l = Store.local();
  if (l) save = normalizeSave(l);
  else Store.fresh = true;
  $('#fps').hidden = !save.set.fps;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('900 italic 40px "Sofia Sans Extra Condensed"'),
        document.fonts.load('900 40px "Sofia Sans Extra Condensed"'),
        document.fonts.load('700 40px "Sofia Sans"'),
      ]),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch (e) {
    /* yok */
  }
  await boot3D();
  if (GX.ok) await UI.home();
  requestAnimationFrame((t) => GM.tick(t));
  Store.connect((r) => {
    save = r;
    AU.applyVol();
    UI.dirty = 1;
    if (GX.ok && !FM.on) UI.home();
    UI.money();
  });
})();
