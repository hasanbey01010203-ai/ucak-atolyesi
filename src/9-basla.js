// yükleme ekranı: çubuğun ilerlemesi pist ışıklarını yakar, uçağı koşturur (çubuğu kim değiştirirse değiştirsin)
function pist() {
  const L = $('#ld-l'),
    B = $('#ld-b'),
    N = 25;
  if (L.children.length) return;
  for (let i = 0; i < N; i++) L.append(el('i'));
  const f = () => {
    const m = /scaleX\(([\d.]+)\)/.exec(B.style.transform),
      v = m ? clamp(+m[1], 0, 1) : 0;
    [...L.children].forEach((x, i) => x.classList.toggle('y', v > 0 && i <= v * (N - 1)));
    $('#ld-u').style.transform = 'translateX(' + (4 + v * 88) + '%)';
    $('#ld-p').classList.toggle('kalk', v > 0.85);
  };
  new MutationObserver(f).observe(B, { attributes: true, attributeFilter: ['style'] });
  f();
}
async function boot3D() {
  const L = $('#load'),
    t = $('#ld-t'),
    b = $('#ld-b'),
    r = $('#ld-r');
  L.style.display = 'flex';
  r.hidden = true;
  t.textContent = 'Uçaklar apronda diziliyor…';
  pist();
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
        document.fonts.load('700 40px "Schibsted Grotesk"', 'ŞğıİAa'),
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
