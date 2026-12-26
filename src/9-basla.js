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
    const v = Math.min(0.92, n / 3.2e6);
    b.style.transform = 'scaleX(' + v + ')';
    $('#ld-y').textContent = '%' + Math.round(v * 100);
  });
  $('#ld-h').hidden = ok;
  if (!ok) {
    $('#ld-y').textContent = '';
    t.textContent = GX.err;
    const M = $('#ld-m');
    M.innerHTML = '';
    for (const x of GX.oneri()) M.append(el('li', '', x));
    r.hidden = false;
    r.onclick = async () => {
      await boot3D();
      if (GX.ok) UI.home();
    };
    $('#ld-d').onclick = async () => {
      const s = save.set;
      s.gp = 'cdusuk';
      s.gfx = 'low';
      s.cz = 'hd';
      Store.changed();
      await boot3D();
      if (GX.ok) UI.home();
    };
    return;
  }
  $('#ld-y').textContent = '%100';
  b.style.transform = 'scaleX(1)';
}
(async () => {
  const l = Store.local();
  if (l) save = normalizeSave(l);
  // girişte seçilen cihaz: bilgisayarda en gerçekçi, telefonda dengeli görüntü
  const kc = window.KRYZE_C;
  if (kc && kc.ad) save.nick = cleanNick(kc.ad);
  if (kc && kc.yeni) {
    save.set.gp = kc.cihaz === 'mobil' ? 'orta' : ['yuksek', 'ultra', 'sinema'][kc.guc];
    save.set.gfx = GPR[save.set.gp].q;
    Store.changed();
  }
  else Store.fresh = true;
  $('#fps').hidden = !save.set.fps;
  DIL.sec(save.set.dil);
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
    DIL.sec(save.set.dil);
    AU.applyVol();
    UI.dirty = 1;
    if (GX.ok && !FM.on) UI.home();
    UI.money();
  });
})();
