// =====================================================================
//  DÜNYA HARİTASI: gerçek havaalanları, rota seçimi, uçuş süresi; seçime göre dünyanın kurulması
// =====================================================================
// ICAO, IATA, ad, şehir, ülke, enlem, boylam, rakım (m), en uzun pist (m), büyüklük 0–4
const HR = {
  L: [
    ['LTFM', 'IST', 'İstanbul Havalimanı', 'İstanbul', 'Türkiye', 41.2753, 28.7519, 99, 4100, 4],
    ['LTFJ', 'SAW', 'Sabiha Gökçen Havalimanı', 'İstanbul Sabiha Gökçen', 'Türkiye', 40.8986, 29.3092, 95, 3540, 3],
    ['LTAC', 'ESB', 'Esenboğa Havalimanı', 'Ankara', 'Türkiye', 40.1281, 32.9951, 953, 3750, 3],
    ['LTBJ', 'ADB', 'Adnan Menderes Havalimanı', 'İzmir', 'Türkiye', 38.2924, 27.157, 126, 3240, 3],
    ['LTAI', 'AYT', 'Antalya Havalimanı', 'Antalya', 'Türkiye', 36.8987, 30.8005, 54, 3400, 4],
    ['LTBS', 'DLM', 'Dalaman Havalimanı', 'Dalaman', 'Türkiye', 36.7131, 28.7925, 6, 3000, 2],
    ['LTFE', 'BJV', 'Milas–Bodrum Havalimanı', 'Bodrum', 'Türkiye', 37.2506, 27.6643, 6, 3000, 2],
    ['LTDB', 'COV', 'Çukurova Uluslararası Havalimanı', 'Adana–Mersin', 'Türkiye', 36.8985, 35.0655, 23, 3500, 2],
    ['LTAJ', 'GZT', 'Gaziantep Havalimanı', 'Gaziantep', 'Türkiye', 36.9472, 37.4787, 706, 3000, 2],
    ['LTAN', 'KYA', 'Konya Havalimanı', 'Konya', 'Türkiye', 37.979, 32.5619, 1031, 3350, 1],
    ['LTAZ', 'NAV', 'Kapadokya Havalimanı', 'Nevşehir', 'Türkiye', 38.7719, 34.5345, 945, 3000, 1],
    ['LTAU', 'ASR', 'Erkilet Havalimanı', 'Kayseri', 'Türkiye', 38.7704, 35.4954, 1055, 3000, 2],
    ['LTFH', 'SZF', 'Samsun-Çarşamba Havalimanı', 'Samsun', 'Türkiye', 41.2545, 36.5671, 5, 3000, 1],
    ['LTCG', 'TZX', 'Trabzon Havalimanı', 'Trabzon', 'Türkiye', 40.9951, 39.7897, 32, 2640, 2],
    ['LTFO', 'RZV', 'Rize–Artvin Havalimanı', 'Rize', 'Türkiye', 41.1797, 40.8486, 3, 3000, 1],
    ['LTCE', 'ERZ', 'Erzurum Havalimanı', 'Erzurum', 'Türkiye', 39.9565, 41.1702, 1757, 3810, 1],
    ['LTCF', 'KSY', 'Harakani Havalimanı', 'Kars', 'Türkiye', 40.5622, 43.115, 1795, 3500, 1],
    ['LTCT', 'IGD', 'Şehit Bülent Aydın Havalimanı', 'Iğdır', 'Türkiye', 39.9766, 43.8766, 945, 3000, 1],
    ['LTCI', 'VAN', 'Ferit Melen Havalimanı', 'Van', 'Türkiye', 38.4682, 43.3323, 1670, 2750, 1],
    ['LTCC', 'DIY', 'Diyarbakır Havalimanı', 'Diyarbakır', 'Türkiye', 37.8939, 40.201, 686, 3549, 2],
    ['EGLL', 'LHR', 'Heathrow', 'Londra', 'Birleşik Krallık', 51.4706, -0.4619, 25, 3902, 4],
    ['LFPG', 'CDG', 'Charles de Gaulle', 'Paris', 'Fransa', 49.0097, 2.5479, 119, 4215, 4],
    ['EDDF', 'FRA', 'Frankfurt Havalimanı', 'Frankfurt', 'Almanya', 50.0333, 8.5706, 111, 4000, 4],
    ['LOWI', 'INN', 'Innsbruck Havalimanı', 'Innsbruck', 'Avusturya', 47.2602, 11.344, 581, 2000, 1],
    ['LIRF', 'FCO', 'Fiumicino', 'Roma', 'İtalya', 41.8003, 12.2389, 5, 3902, 3],
    ['LEMD', 'MAD', 'Barajas', 'Madrid', 'İspanya', 40.4719, -3.5626, 609, 4179, 4],
    ['LGAV', 'ATH', 'Atina Havalimanı', 'Atina', 'Yunanistan', 37.9364, 23.9445, 94, 4000, 3],
    ['UBBB', 'GYD', 'Haydar Aliyev Havalimanı', 'Bakü', 'Azerbaycan', 40.4675, 50.0467, 3, 4000, 3],
    ['UUEE', 'SVO', 'Şeremetyevo', 'Moskova', 'Rusya', 55.9726, 37.4146, 192, 3700, 4],
    ['BIKF', 'KEF', 'Keflavik', 'Reykjavik', 'İzlanda', 63.985, -22.6056, 52, 3065, 2],
    ['OMDB', 'DXB', 'Dubai Havalimanı', 'Dubai', 'Birleşik Arap Emirlikleri', 25.2528, 55.3644, 19, 4447, 4],
    ['OEJN', 'JED', 'Kral Abdülaziz Havalimanı', 'Cidde', 'Suudi Arabistan', 21.6796, 39.1565, 15, 4000, 4],
    ['HECA', 'CAI', 'Kahire Havalimanı', 'Kahire', 'Mısır', 30.1219, 31.4056, 116, 4000, 3],
    ['FACT', 'CPT', 'Cape Town Havalimanı', 'Cape Town', 'Güney Afrika', -33.9648, 18.6017, 46, 3201, 2],
    ['KJFK', 'JFK', 'John F. Kennedy', 'New York', 'ABD', 40.6398, -73.7789, 4, 4423, 4],
    ['KLAX', 'LAX', 'Los Angeles Havalimanı', 'Los Angeles', 'ABD', 33.9425, -118.4081, 38, 3939, 4],
    ['KSFO', 'SFO', 'San Francisco Havalimanı', 'San Francisco', 'ABD', 37.6189, -122.375, 4, 3618, 3],
    ['SBGL', 'GIG', 'Galeão', 'Rio de Janeiro', 'Brezilya', -22.81, -43.2506, 9, 4000, 3],
    ['TFFJ', 'SBH', 'Saint-Barthélemy Havalimanı', 'Saint-Barthélemy', 'Karayipler', 17.9044, -62.8436, 15, 650, 0],
    ['RJTT', 'HND', 'Haneda', 'Tokyo', 'Japonya', 35.5523, 139.7797, 6, 3360, 4],
    ['VHHH', 'HKG', 'Hong Kong Havalimanı', 'Hong Kong', 'Çin', 22.3089, 113.9146, 9, 3800, 4],
    ['WSSS', 'SIN', 'Changi', 'Singapur', 'Singapur', 1.3502, 103.9944, 7, 4000, 4],
    ['VNLK', 'LUA', 'Tenzing-Hillary Havalimanı', 'Lukla', 'Nepal', 27.6869, 86.7297, 2845, 527, 0],
    ['YSSY', 'SYD', 'Kingsford Smith', 'Sidney', 'Avustralya', -33.9461, 151.1772, 6, 3962, 4],
  ].map(([ic, ia, name, city, country, lat, lon, el, rw, sz]) => ({ ic, ia, name, city, country, lat, lon, el, rw, sz, tr: country === 'Türkiye' })),
  bul(ic) {
    return this.L.find((a) => a.ic === ic) || null;
  },
  dep() {
    return this.bul(save.fset.dep) || this.bul('LTFM');
  },
  arr() {
    const d = this.dep(),
      a = this.bul(save.fset.arr);
    return a && a !== d ? a : this.bul(d.ic === 'LTAC' ? 'LTFM' : 'LTAC');
  },
  pair() {
    return this.zor || [this.dep(), this.arr()];
  },
  set(d, a) {
    const D = this.bul(d) || this.dep(),
      A = this.bul(a),
      o = save.fset.dep + save.fset.arr;
    save.fset.dep = D.ic;
    save.fset.arr = A && A !== D ? A.ic : '';
    save.fset.arr = this.arr().ic;
    if (o === save.fset.dep + save.fset.arr) return;
    Store.changed();
    HK.run('rota', D, this.arr());
  },
  // büyük daire uzaklığı (km)
  dist(a, b) {
    const f = a.lat * RAD,
      g = b.lat * RAD,
      h = Math.sin((g - f) / 2) ** 2 + Math.cos(f) * Math.cos(g) * Math.sin(((b.lon - a.lon) * RAD) / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
  },
  km() {
    return this.dist(this.dep(), this.arr());
  },
  // oyundaki pist boyu (m): her uçak kalkabilsin diye en az 2.600
  pl: (e) => clamp(Math.round(e.rw / 50) * 50, 2600, 3800),
  boy(m) {
    return this.pl(m === 'okul' ? this.bul('LTFM') : m === 'inis' ? this.arr() : this.dep());
  },
  // uçuş planı için pist yazısı
  pist(m) {
    const d = m === 'okul' ? this.bul('LTFM') : this.dep(),
      a = this.arr();
    return m === 'sefer' ? d.ic + ' 09 → ' + a.ic + ' 09' : (m === 'inis' ? a : d).ic + ' 09';
  },
  // dünya seçime uyuyor mu (okul hep İstanbul'dan kalkar)
  uygun() {
    const [d, a] = this.pair();
    return !!FW.g && FW.rk === d.ic + '>' + a.ic + (GX.q === 'low' ? '-' : '+');
  },
  okul(on) {
    this.zor = on && this.dep().ic !== 'LTFM' ? [this.bul('LTFM'), this.bul('LTAC')] : null;
  },
  async apply() {
    if (this.is) return this.is;
    if (this.uygun() || !GX.ok) return true;
    return (this.is = this.kur().finally(() => (this.is = null)));
  },
  async kur() {
    const L = $('#load'),
      [d, v] = this.pair();
    FM.active = false;
    FM.on = false;
    FS.off();
    L.style.display = 'flex';
    $('#ld-r').hidden = true;
    $('#ld-t').textContent = d.city + ' ile ' + v.city + ' arası kuruluyor…';
    $('#ld-b').style.transform = 'scaleX(0)';
    try {
      await new Promise((r) => setTimeout(r, 40));
      FW.sil();
      await FW.build(FW.key || save.fset.tod || 'gun');
    } catch (e) {
      console.error(e);
      $('#ld-t').textContent = 'Dünya kurulamadı: ' + ((e && e.message) || e);
      return false;
    }
    L.style.display = 'none';
    GX.clearFx();
    FM.active = true;
    if (FM.pk) {
      FM.pk.position.set(APT[0].x, APT[0].y, APT[0].z);
      FW.g.add(FM.pk);
    }
    if (FM.a) FM.show(FM.a.id);
    return true;
  },
};

// her yerin tek cümlelik tanıtımı (haritadaki kartta görünür)
HR.T = {
  LTFM: 'Asma köprülü Boğaz, kubbeli camiler ve Galata Kulesi.',
  LTFJ: 'Anadolu yakası: gökdelenler, tepeler ve deniz.',
  LTAC: 'Bozkır yaylası, Ankara Kalesi, Atakule ve Anıtkabir.',
  LTBJ: 'Körfez, Saat Kulesi ve zeytin rengi tepeler.',
  LTAI: 'Falezler, denize dökülen şelale ve arkada Toroslar.',
  LTBS: 'Çam ormanları, koylar ve dik yamaçlar.',
  LTFE: 'Beyaz evler, kale, yel değirmenleri ve yatlar.',
  LTDB: 'Dümdüz Çukurova, taş kemerli köprü ve altı minareli cami.',
  LTAJ: 'Kuru tepeler, kale ve taş rengi evler.',
  LTAN: 'Uçsuz bucaksız ova ve turkuaz kubbeli Mevlana.',
  LTAZ: 'Peribacaları, vadiler ve gökyüzünde onlarca balon.',
  LTAU: 'Karlı Erciyes’in eteğinde bir yayla pisti.',
  LTFH: 'Karadeniz kıyısında yemyeşil Çarşamba Ovası.',
  LTCG: 'Denizle dik dağların arasında dar bir şerit.',
  LTFO: 'Denize kurulmuş pist, çay bahçeleri ve çay bardağı biçimli kule.',
  LTCE: 'Yüksek yayla, Çifte Minare ve Palandöken pistleri.',
  LTCF: 'Karla kaplı geniş plato ve tepede Kars Kalesi.',
  LTCT: 'Ağrı Dağı’nın hemen dibinde bir ova.',
  LTCI: 'Mavi Van Gölü, kale ve karlı doruklar.',
  LTCC: 'Siyah taştan surlar ve Dicle üzerinde eski köprü.',
  EGLL: 'Thames kıyısı, saat kulesi, dönme dolap ve Kule Köprüsü.',
  LFPG: 'Eyfel Kulesi, Zafer Takı ve Seine Nehri.',
  EDDF: 'Main kıyısında gökdelenler ve ormanlar.',
  LOWI: 'Alplerin arasında daracık bir vadi. Zor yaklaşma.',
  LIRF: 'Kolezyum, büyük kubbe ve servi ağaçları.',
  LEMD: 'Kuru Kastilya yaylası ve uzakta dağlar.',
  LGAV: 'Tepede Akropol, aşağıda Ege.',
  UBBB: 'Hazar kıyısı, Alev Kuleleri ve denizde petrol platformları.',
  UUEE: 'Huş ormanları ve renkli soğan kubbeler.',
  BIKF: 'Siyah lav tarlaları, gayzer ve buzlu dağ.',
  OMDB: 'Çöl, palmiye ada ve bulutlara uzanan gökdelen.',
  OEJN: 'Kızıldeniz kıyısı, dev fıskiye ve çöl.',
  HECA: 'Çölün kıyısında piramitler ve Nil.',
  FACT: 'Düz tepeli Masa Dağı ve okyanus.',
  KJFK: 'Manhattan gökdelenleri, asma köprüler ve Özgürlük Heykeli.',
  KLAX: 'Uzun kumsal, palmiyeler ve iskelede dönme dolap.',
  KSFO: 'Kırmızı asma köprü ve körfez.',
  SBGL: 'Şeker Tepesi, dağın üstünde heykel ve yeşil adalar.',
  TFFJ: 'Kumsala açılan kısacık bir ada pisti.',
  RJTT: 'Kırmızı beyaz kule, tapınak ve uzakta Fuji Dağı.',
  VHHH: 'Dağlık adalar ve sık gökdelenler.',
  WSSS: 'Üç kuleli otel, limandaki gemiler ve tropik orman.',
  VNLK: 'Himalaya’da uçurum kenarında bir pist. En zoru bu.',
  YSSY: 'Opera Binası, kemerli köprü ve koylar.',
};
// gerçek seyir hızı (km/sa) ve menzil (km)
HR.hiz = { c172: [226, 1185], hurkus: [500, 1478], b350: [560, 3345], g650: [904, 12960], f16: [930, 4220], b738: [842, 5435], b744: [907, 13450] };
HR.sure = function (id, km) {
  const h = this.hiz[id] || [800, 5000],
    m = Math.max(10, Math.round(((km / h[0]) * 60 + (h[0] > 700 ? 24 : 12)) / 5) * 5),
    s = Math.floor(m / 60);
  return { t: (s ? s + ' sa ' : '') + (m % 60 ? (m % 60) + ' dk' : s ? '' : '0 dk'), mola: Math.ceil(km / (h[1] * 0.9)) - 1 };
};
