// =====================================================================
//  INSTAGRAM: akış, hikâyeler, profil, uçağın fotoğrafını paylaşma
//  Hesapların hepsi hayalidir.
// =====================================================================
TELD.IGK = {
  hasan: { ad: 'hasan.soloturk', bio: 'Kaptan. Altı çocuk babası, dördüne aynı isimle seslenir.' },
  nazli: { ad: 'nazlinin.mutfagi' },
  bc: { ad: 'buyuk.cihangir' },
  oc: { ad: 'ortanca.c10' },
  efe: { ad: 'sahin.laboratuvari' },
  defne: { ad: 'defne.ciziyor' },
  kc: { ad: 'kucuk.cihangir.dino' },
  yusuf: { ad: 'yusuf.vinn' },
  anne: { ad: 'sultan.oruyor' },
  dede: { ad: 'cihangir_dede_1954' },
  kemal: { ad: 'kemal.13numara' },
  gok: { ad: 'gokyuzu.gunlugu', pp: ['#2a2350', '#f08a4b', 'ucak'] },
  pist: { ad: 'pist09', pp: ['#1b2029', '#5a6b84', 'pist'] },
  kahve: { ad: 'bulutustu.kahve', pp: ['#5b351c', '#c98f52', 'kahve'] },
  kule: { ad: 'sakin.kule', pp: ['#1a2550', '#e88a62', 'kule'] },
  kanat: { ad: 'anadolu.kanatlari', pp: ['#7c1420', '#e0574a', 'ucak'] },
  planor: { ad: 'planor.sessizligi', pp: ['#1d5aa6', '#9fd0ee', 'planor'] },
  motor: { ad: 'motor.sesi', pp: ['#2e3338', '#d9822b', 'anahtar'] },
  dunya: { ad: 'pencere.kenari', pp: ['#0f4a5c', '#58c0b0', 'dunya'] },
  bulut: { ad: 'bulut.avcisi', pp: ['#3f7fc0', '#cfe6f3', 'bulut'] },
};
// gönderi: [ad, hesap, resim, yazı, beğeni, yorumlar]
TELD.IGP = [
  ['p1', 'nazli', 'sofra', 'Karnıyarık günü. Kaptan yetişirse var, yetişmezse Ortanca var.', 214, [['oc', 'ben buradayım'], ['anne', 'Eline sağlık kızım, tuzunu az koy'], ['kahve', 'Bunun üstüne bir kahve gider']]],
  ['p2', 'gok', 'gunbatimi', 'Gün batarken gökyüzü üç dakikalığına kimsenin değil, herkesin.', 8412, [['planor', 'Bu ışıkta uçmak için maaş istemem'], ['defne', 'Turuncuyu nasıl karıştırdınız']]],
  ['p3', 'defne', 'c_baba', 'Babam. Kâğıt uzundu, kanat da uzun oldu.', 96, [['nazli', 'Buzdolabında yer açıyorum'], ['kanat', 'Aerodinamik olarak kusursuz'], ['dede', 'BENİ DE ÇİZ']]],
  ['p4', 'kahve', 'cay', '11.000 metrede çay bardakta durmaz derler. Bu durdu.', 5230, [['efe', 'Yüksekte su daha düşük sıcaklıkta kaynar. Demi uzatın.'], ['kemal', 'Şekersiz mi o']]],
  ['p5', 'anne', 'orgu', 'Uçak kazağı bitti. Yıkama 30 derece.', 1204, [['kemal', 'Anne uçağın kapısına düğme de dik'], ['kanat', 'Filo siparişi verebilir miyiz?'], ['nazli', 'Annemin elinden uçak bile ısınır']]],
  ['p6', 'pist', 'pistgece', 'Gece vardiyası. Işıklar yandı, sıra sizde kaptanlar.', 6120, [['kule', 'Görüyoruz, serbest.'], ['bulut', 'Bu ışıklar bana hep eve dönüşü hatırlatıyor']]],
  ['p7', 'efe', 'robot', 'KAPTAN-ROBOT. Çay taşıma başarısı %60. Merdiven başarısı %0.', 143, [['dede', 'BU KİM'], ['motor', 'Kol dişlisi biraz yağ ister'], ['oc', 'tost da taşıyor mu']]],
  ['p8', 'kule', 'kuleaksam', 'Bugün 212 iniş, 212 "iyi akşamlar". En güzel tarafı bu.', 7008, [['pist', 'Komşumuzsun, gurur duyuyoruz'], ['nazli', 'Sevim Hanım, yazdıklarınız için de teşekkürler 🙂']]],
  ['p9', 'kc', 'kedi', 'BU KEDİ PİLOT OLDU. ADI DUMAN. ŞAPKASI BABAMIN', 188, [['bc', 'babam şapkasını arıyor'], ['kahve', 'Süt ısmarlıyoruz kaptana'], ['yusuf', 'miyav vınn']]],
  ['p10', 'dunya', 'pencere', 'Cam kenarı için üç arkadaşımı küstürdüm. Değdi.', 9310, [['gok', 'Haklısın'], ['efe', 'Camdaki minik delik buğulanmayı önler.']]],
  ['p11', 'bc', 'gitar', 'prova bitti komşular da bitti', 301, [['nazli', 'Komşu börek getirdi, kapıda konuştuk'], ['oc', 'börek nerede']]],
  ['p12', 'kanat', 'karli', 'Kar tepede, kahve termosta, burun yukarıda.', 4875, [['anne', 'Oğlum üstünüz ince'], ['planor', 'Sessiz gelin, dağ uyuyor']]],
  ['p13', 'oc', 'top', 'gol attım. hangi kaleye olduğu ayrıntı', 167, [['efe', 'Ayrıntı önemli.'], ['dede', 'GOL GOLDÜR']]],
  ['p14', 'motor', 'motor', '24 pala, tek ses. Kulaklıkla dinleyin.', 5561, [['kemal', 'Onu ben sildim, parlaklığa bak'], ['bc', 'bunu beat yapıyorum']]],
  ['p15', 'dunya', 'balon', 'Sabah beşte uyanmak için tek geçerli sebep.', 11240, [['bulut', 'Balonlar bulutların kuzeni'], ['nazli', 'Hasan bak, buraya söz vermiştin']]],
  ['p16', 'dede', 'dortlu', 'TORUNLARIM. SOLDAN SAĞA: CİHANGİR, CİHANGİR, CİHANGİR, CİHANGİR', 2024, [['bc', 'dede harikasın'], ['kahve', 'Çocuklara isim bulmakta zorlanmamışsınız'], ['defne', 'Ben neredeyim??'], ['dede', 'SEN BİR TANESİN KIZIM, ALBÜMÜN AYRI']]],
  ['p17', 'bulut', 'firtina', 'Bugün gökyüzü kızgındı. Uzaktan çektik, siz de uzaktan sevin.', 6733, [['anne', 'Kim uçuyor bu havada'], ['kule', 'Herkes indi, merak etmeyin']]],
  ['p18', 'kemal', 'bavul', 'Abimin bavulunu taşıdım. İçinden yarım tepsi börek çıktı. Artık çeyrek.', 254, [['anne', 'Kemal!'], ['oc', 'amca çeyreği nerede']]],
  ['p19', 'gok', 'istanbul', 'Boğazın üstünden geçerken herkes susuyor. Pilotlar bile.', 12890, [['dunya', 'Sol cam mı sağ cam mı?'], ['gok', 'Dönüşe göre ikisi de']]],
  ['p20', 'kanat', 'sahin', 'Ses hızında bulut elbise giymek.', 9902, [['efe', 'Buna yoğunlaşma konisi denir.'], ['kc', 'UÇAK ETEK GİYMİŞ HAHAHA']]],
  ['p21', 'nazli', 'pasta', 'Altı çocuklu evde her ay bir doğum günü var. Mumları yıkayıp saklıyoruz.', 390, [['kc', 'BENİMKİ NE ZAMAN'], ['yusuf', 'üfff yaptım'], ['anne', 'Allah hepsine uzun ömür versin']]],
  ['p22', 'pist', 'roket', 'Komşu rampada hareket var. Camları kapatın, gözleri açın.', 15470, [['efe', 'BUNU BEKLİYORDUM'], ['kule', 'Trafik: bir adet, dikey.']]],
  ['p23', 'planor', 'yildizlar', 'Yarım saat boyunca hiçbir şey yapmadık. Yıldızlar her şeyi yaptı.', 7345, [['bulut', 'En dolu yarım saat']]],
  ['p24', 'bc', 'harita', 'babamın bugünkü rotası. bizim servis de böyle dolaşıyor', 275, [['efe', 'Büyük daire rotası en kısa yoldur.'], ['bc', 'servis şoförüne de söyle']]],
];
// hikâyeler: hesap → [resim, yazı]
TELD.IGH = [
  ['nazli', [['oda', 'Bu odayı 20 dakika önce topladım. İspatı yok, üzüntüsü var.'], ['sofra', 'Sofra 19.00. Bu bir hikâye değil, ihtar.'], ['simit', 'Kaptan dönerken simit alsın diye bırakıyorum buraya.']]],
  ['bc', [['gitar', 'yeni riff: "çöpü kim atacak"'], ['karne', 'sadece iyi notlara bakın']]],
  ['kc', [['c_kedi', 'UÇAN KEDİYİ BEN DEĞİL DEFNE YAPTI AMA FİKİR BENİM'], ['kedi', 'KAPTAN DUMAN GÖREVDE']]],
  ['gok', [['pencere', 'Günaydın yerdekiler.'], ['karli', 'Aşağısı eksi 12, manzara artı sonsuz.'], ['gunbatimi', 'Perde kapanıyor.']]],
  ['defne', [['c_aile', 'Bizim ev. Cihangirleri tek satırda topladım.'], ['c_yusuf', 'Yusuf’un ilk sergisi. Eser adı: Patates.'], ['c_kalp', 'Babam bugün uçuyor 💛']]],
  ['kemal', [['motor', 'Sil, bak, sil, bak. Terapi bu.'], ['kabin', 'Koltukları ben dizdim, eğriyse uçak eğridir.']]],
  ['kule', [['kuleaksam', 'Vardiya değişimi. Çay hiç değişmiyor.'], ['pistgece', 'Işıklar sizin için.']]],
  ['efe', [['robot', 'Robot bugün "merhaba" dedi. Aslında bip dedi ama ben anladım.'], ['c_robot', 'Yeni sürümün planı. Çay kolu güçlendirildi.']]],
  ['dunya', [['istanbul', 'Sol cam kazandı.'], ['balon', '05.10. Uykum var ama gözüm yok.'], ['harita', 'Sıradaki durağı siz seçin.']]],
  ['dede', [['dortlu', 'HİKAYE NASIL SİLİNİYOR'], ['aile', 'SİLEMEDİM. DURSUN.']]],
];
// oyuncunun gönderisine gelen yorumlar
TELD.IGY = {
  iyi: [['kule', 'O iniş hâlâ kulede konuşuluyor. {puan} puan!'], ['pist', 'Pist diyor ki: hissetmedim bile.'], ['kanat', '{puan} mu? Bu eller sigortalanmalı.'], ['nazli', 'Eve de böyle zamanında gelsen 💛'], ['efe', 'Dokunuş hızını ölçtüm, kağıt gibi.']],
  orta: [['pist', 'Temiz iş, kaptan.'], ['kemal', 'Lastikler memnun, ben memnun.'], ['kule', 'İyi akşamlar kaptan, park yeriniz hazır.'], ['bc', 'baba gelişiyorsun 😎']],
  sert: [['kemal', 'Amortisör bu gönderiyi beğenmedi.'], ['bc', 'baba o iniş değil basketbol topuydu'], ['kc', 'KURBAĞA İNİŞİ!!! EN SEVDİĞİM'], ['pist', 'Pist sizi affetti, izi kaldı.'], ['anne', 'Belini üşütme oğlum']],
  kaza: [['nazli', 'İyi olduğunu bildiğim için gülebiliyorum. Bir daha yapma.'], ['kemal', 'Yenisi hangarda abi, üzülme.'], ['kule', 'Geçmiş olsun kaptan, çay ısmarlıyoruz.'], ['dede', 'ÖNEMLİ OLAN SENSİN OĞLUM'], ['planor', 'Hepimizin bir tarlası vardır.']],
  takla: [['bc', '{tk} takla attı bu adam. babam bu adam.'], ['kc', 'BEN DE DÖNDÜM ŞİMDİ YERDEYİM'], ['anne', 'O taklaları gördüm Hasan'], ['kanat', '{tk} takla, sıfır dökülen çay. Saygılar.'], ['motor', 'Ters dururken bile sesi düzgün.']],
  genel: [['gok', 'Işık ne güzel denk gelmiş.'], ['defne', 'Bunu çizeceğim, telif istemezsin değil mi'], ['oc', 'güzel uçak. kantini var mı'], ['dede', 'BEĞENDİM. İKİ KERE BASTIM, KALP ÇIKTI'], ['kahve', 'Kaptana bir kahve bizden ☕'], ['bulut', 'Arkadaki bulut benim, selamlar.'], ['dunya', 'Cam kenarı boş mu?'], ['yusuf', 'vınnnn'], ['anne', 'Maşallah oğluma'], ['planor', 'Bir de motoru kapatıp dinleyin.']],
  c172: [['kule', 'Küçük uçak, büyük yürek.'], ['planor', 'Cessna klasiktir, tartışılmaz.']],
  hurkus: [['kanat', 'Hürkuş yakışmış kaptan, yerli kanat başka uçuyor.'], ['efe', '1.600 beygir. Atların hepsi aynı anda koşuyor gibi.']],
  b350: [['motor', 'İki turboprop, stereo.'], ['nazli', 'Bu kaç kişilik? Biz 11 kişiyiz.']],
  g650: [['bc', 'baba özel jetle poz verip bana 20 lira harçlık veriyorsun'], ['kahve', 'Bu uçakta filtre kahve zorunlu.']],
  f16: [['kc', 'BU UÇAK DİNOZORDAN HIZLI MI'], ['motor', 'Camlarımız hâlâ titriyor. Güzel titriyor.']],
  b738: [['dunya', '14A, cam kenarı. Kimse kıpırdamasın.'], ['oc', '180 koltuk = 180 yemek. düşünün']],
  b744: [['dede', 'BU UÇAK DEĞİL APARTMAN'], ['efe', 'Üst katı var! Oraya laboratuvar olur.']],
};
TELD.IGC = {
  iyi: ['Tereyağı bıçağı bile kıskandı. {puan} puan.', 'Pist uyuyordu, uyandırmadım.', 'Bu iniş altı çocuğuma gelsin.'],
  sert: ['Pist biraz yukarıdaymış bugün.', 'İki kere indim, biri bonus.', 'Amortisöre buradan teşekkürler.'],
  kaza: ['Ben iyiyim. Uçak da duygusal olarak toparlanıyor.', 'Bugün yürüyerek döndüm. Önemli olan dönmek.'],
  takla: ['{tk} takla. Çay döküldü, keyif dökülmedi.', 'Dünya döndü, ben de döndüm.'],
  genel: ['Ofisimin manzarası.', '{ucak} ile sabah randevusu.', 'Yerçekimi bugün izinli.', 'Evden çıkarken "hemen dönerim" dedim. 800 kilometre sonra döndüm.', 'Cihangir’lere el salladım, dördü birden salladı.', 'Bulutların üstünde çorap giymek serbest.'],
};
const TIG = {
  duz(r, N, yazi, harita, say) {
    const s = { f: Math.round(N(r.f, 1240, 0, 5e7)), u: N(r.u, 0, 0, 99) | 0, p: [], l: harita(r.l, say, 60), y: {}, h: harita(r.h, say, 30), a: [], n: [], sf: N(r.sf, 0, 0, 9e9) };
    if (Array.isArray(r.p))
      for (const p of r.p.slice(-9)) {
        const o = obj(p);
        if (!PLANES.some((x) => x.id === o.p)) continue;
        s.p.push({
          p: o.p,
          k: yazi(o.k, 20),
          s: N(o.s, 0, 0, 100) | 0,
          x: yazi(o.x, 140),
          t: N(o.t, 0, 0, 9e9) | 0,
          b: N(o.b, 10, 0, 9e7) | 0,
          y: (Array.isArray(o.y) ? o.y : [])
            .filter((q) => Array.isArray(q) && TELD.IGK[q[0]] && typeof q[1] === 'string')
            .slice(0, 8)
            .map((q) => [q[0], q[1].slice(0, 110)]),
        });
      }
    for (const k of Object.keys(obj(r.y)).slice(-14)) if (Array.isArray(r.y[k])) s.y[k.slice(0, 20)] = r.y[k].filter((q) => typeof q === 'string').slice(-2).map((q) => q.slice(0, 120));
    if (Array.isArray(r.a)) s.a = r.a.filter((q) => Array.isArray(q) && TELD.IGK[q[0]] && (TCZ.S[q[1]] || TCZ.P[q[1]]) && typeof q[2] === 'string').slice(-7).map((q) => [q[0], q[1], q[2].slice(0, 140), N(q[3], 0, 0, 9e9) | 0]);
    if (Array.isArray(r.n)) s.n = r.n.filter((q) => Array.isArray(q) && typeof q[0] === 'string' && typeof q[1] === 'string').slice(-10).map((q) => [q[0].slice(0, 10), q[1].slice(0, 120), N(q[2], 0, 0, 9e9) | 0]);
    return s;
  },
  kisa: (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' Mn' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.', ',').replace(',0', '') + ' B' : fmt(n)),
  simdi: () => Math.floor(Date.now() / 1000),
  haber(kim, y, ban) {
    const s = TEL.S().ig;
    s.n.push([kim, y.slice(0, 120), this.simdi()]);
    if (s.n.length > 10) s.n.shift();
    s.u = Math.min(99, s.u + 1);
    if (ban) TEL.bildir('ig', kim, TELD.IGK[kim] ? TELD.IGK[kim].ad : 'Instagram', y);
    TEL.say();
  },
  // aile ve hesaplar oyundaki olaylara gönderi atar
  oto(k, x) {
    const s = TEL.S().ig,
      P = planeById(save.plane),
      L = {
        ucak: [['kemal', 'motor', 'Hangara yeni misafir geldi: ' + (P.s || P.name) + '. İlk silme benden.'], ['kc', 'c_baba', 'BABAM UÇAK ALDI. DİNO OLACAK ADI. OYLAMA YAPTIK']],
        gorev: [['nazli', 'pasta', 'Görev tamam, sofra kalabalık. Kaptanımızla gurur duyuyoruz.'], ['dede', 'aile', 'OĞLUM YİNE GÖREV BİTİRDİ. KAHVEDE ÇAYLAR BENDEN']],
        roket: [['efe', 'roket', 'Canlı izledim. Sayarken sesim gitti, roket de gitti.'], ['pist', 'roket', 'Rampadan bir dost uğurladık.']],
        iyi: [['kule', 'kuleaksam', 'Bugün bir iniş oldu, kahveler dökülmedi. Kim olduğunu biliyorsunuz: @hasan.soloturk'], ['pist', 'pistgece', 'Bazı tekerlekler öper, bazıları selam verir. @hasan.soloturk öptü.']],
      }[k];
    if (!L) return;
    const q = L[(Math.random() * L.length) | 0];
    s.a.push([q[0], q[1], q[2] + (x && x.x ? ' (' + x.x + ')' : ''), this.simdi()]);
    if (s.a.length > 7) s.a.shift();
    this.haber(q[0], 'yeni bir gönderi paylaştı.');
  },
  ucus(u) {
    const s = TEL.S().ig;
    const once = s.f,
      k = Math.sqrt(1 + s.f / 2500);
    s.f += Math.min(900, Math.round((u.bad ? 9 : 6 + u.s * 0.32 + Math.min(u.tk, 12) * 4 + Math.min(u.km, 150) * 0.3) * k));
    if (u.s >= 90 && Math.random() < 0.6) this.oto('iyi');
    this.haber('gok', '+' + (s.f - once) + ' yeni takipçi bu uçuştan sonra geldi.');
    for (const [n, p, y] of [
      [2000, 400, 'bulutustu.kahve seninle çalışmak istiyor: ilk iş birliği 400 TL.'],
      [5000, 800, 'anadolu.kanatlari seni ayın pilotu seçti: 800 TL ödül.'],
      [15000, 1500, 'pencere.kenari kapak fotoğrafın için 1.500 TL gönderdi.'],
    ])
      if (s.f >= n && !TEL.S().h['ig' + n]) {
        TEL.S().h['ig' + n] = 1;
        if (!save.admin) save.money += p;
        UI.money();
        this.haber(n === 2000 ? 'kahve' : n === 5000 ? 'kanat' : 'dunya', y, true);
        break;
      }
  },
  // ---------- ekranlar
  ac(kok, a) {
    this.kok = kok;
    const s = TEL.S().ig;
    s.u = 0;
    TEL.kaydet();
    this.bol = a === 'profil' ? 'profil' : 'akis';
    this.kur();
  },
  git(a) {
    this.bol = a === 'profil' ? 'profil' : 'akis';
    TEL.S().ig.u = 0;
    this.kur();
    TEL.say();
  },
  tazele() {
    if (this.kok) this.kur();
  },
  kapat() {
    this.hikBit();
    clearInterval(this.sz);
    this.rlKapa();
    this.kok = null;
  },
  geri() {
    if (this.hk) return (this.hikBit(), true);
    if (TEL.panKapa(this.kok)) return true;
    const b = this.kok.querySelector('.ig-pay');
    if (b) return (b.remove(), this.rl && this.rl.bekle(false), true);
    if (this.bol !== 'akis') return (this.git('akis'), true);
    return false;
  },
  kur() {
    const K = this.kok;
    clearInterval(this.sz);
    this.rlKapa();
    K.textContent = '';
    const h = el('div', 't-us ig-us');
    h.append(el('h3', '', this.bol === 'profil' ? 'hasan.soloturk' : this.bol === 'haber' ? 'Bildirimler' : 'Instagram'));
    const G = (this.gv = el('div', 'ig-gv t-kay')),
      alt = el('div', 'ig-al');
    for (const [k, i, ad] of [
      ['akis', TIK.ev, 'Akış'],
      ['reels', TIK.reels, 'Reels'],
      ['yeni', TIK.arti, 'Paylaş'],
      ['haber', TIK.kalp, 'Bildirimler'],
      ['profil', TIK.kisi, 'Profil'],
    ]) {
      const b = TEL.dg('ig-sk' + (this.bol === k ? ' on' : ''), i, ad, () => {
        if (k === 'yeni') return (this.rl && this.rl.bekle(true), this.paylas());
        if (this.bol === k && k !== 'reels') return this.gv.scrollTo({ top: 0, behavior: 'smooth' });
        this.bol = k;
        this.kur();
      });
      alt.append(b);
    }
    if (this.bol === 'reels') {
      const R = el('div', 'ig-rl');
      K.append(R, el('div', 'ig-gv'), alt);
      this.rl = TREEL;
      TREEL.ac(R);
      return;
    }
    K.append(h, G, alt);
    this['b_' + this.bol](G);
  },
  resim(k, w) {
    const c = TCZ.tuval(k.width, k.height);
    c.getContext('2d').drawImage(k, 0, 0);
    c.setAttribute('aria-hidden', 'true');
    if (w) c.className = w;
    return c;
  },
  b_akis(G) {
    const S = TEL.S().ig;
    const R = el('div', 'ig-hi');
    const ben = TEL.dg('ig-hb', '', 'Fotoğraf paylaş', () => this.paylas());
    const bp = TEL.pp('hasan');
    const ar = el('i', 'ig-ar');
    ar.innerHTML = TIK.arti;
    bp.append(ar);
    ben.append(bp, el('span', '', 'Sen'));
    R.append(ben);
    TELD.IGH.slice()
      .map((x, i) => [x, S.h[x[0]] === new Date().getDate() ? 1 : 0, i])
      .sort((a, b) => a[1] - b[1] || a[2] - b[2])
      .forEach(([x, gor]) => {
        const b = TEL.dg('ig-hb' + (gor ? ' gor' : ' var'), '', TELD.IGK[x[0]].ad + ' hikâyesi', () => this.hikaye(x[0]));
        b.append(TEL.pp(x[0]), el('span', '', TELD.IGK[x[0]].ad));
        R.append(b);
      });
    G.append(R);
    // sıra: yeni olaylar önce, sonra güne göre karışmış sabit gönderiler
    const L = [];
    for (const p of S.p) L.push({ t: p.t, b: p });
    for (const a of S.a) L.push({ t: a[3], a });
    L.sort((x, y) => y.t - x.t);
    const r = mulberry32(new Date().getDate() * 71 + new Date().getMonth()),
      D = TELD.IGP.map((p) => [r(), p]).sort((x, y) => x[0] - y[0]);
    D.forEach(([, p], i) => L.push({ t: this.simdi() - 2400 - i * 9100, s: p }));
    this.kuy = L;
    this.ki = 0;
    const son = el('div', 'ig-so');
    G.append(son);
    const yuk = () => {
      for (let n = 0; n < 5 && this.ki < L.length; n++) G.insertBefore(this.kart(L[this.ki++]), son);
      if (this.ki >= L.length) son.textContent = 'Hepsini gördün. Gökyüzüne dönebilirsin kaptan.';
    };
    yuk();
    G.onscroll = () => {
      if (G.scrollTop + G.clientHeight > G.scrollHeight - 700) yuk();
    };
    this.sz = setInterval(() => this.canlan(), 2500);
  },
  // kendi gönderisinin beğenileri ve yorumları zamanla gelir
  begeni: (p) => Math.round(p.b * (1 - Math.exp(-Math.max(1, Date.now() / 1000 - p.t) / 70))),
  gelenY: (p) => p.y.slice(0, Math.floor(Math.max(0, Date.now() / 1000 - p.t) / 7)),
  canlan() {
    if (!this.kok || document.hidden) return;
    for (const k of this.kok.querySelectorAll('.ig-g')) if (k.canlan) k.canlan();
  },
  kart(q) {
    const S = TEL.S().ig;
    let kim, res, yazi, bg, ys, id;
    if (q.s) [id, kim, , yazi, bg, ys] = q.s;
    else if (q.a) {
      [kim, , yazi] = q.a;
      id = 'a' + q.a[3];
      bg = 40 + (q.a[3] % 900);
      ys = [];
    } else {
      kim = 'hasan';
      id = 'b' + q.b.t;
      yazi = q.b.x;
    }
    res = q.b ? TEL.foto(q.b.k, q.b.p, 480, 600) : TCZ.resim(q.s ? q.s[2] : q.a[1]);
    const K = el('article', 'ig-g'),
      h = el('div', 'ig-gb');
    const hs = el('span');
    hs.append(el('b', '', TELD.IGK[kim].ad), el('time', '', TEL.once(q.t)));
    h.append(TEL.pp(kim), hs);
    const f = el('div', 'ig-f'),
      ic = this.resim(res);
    f.append(ic);
    const kb = TEL.dg('ig-ik', TIK.kalp, 'Beğen', () => bas(!S.l[id])),
      yb = TEL.dg('ig-ik', TIK.yorum, 'Yorumlar', () => this.yorumlar(id, kim, yorum, () => taze())),
      pb = TEL.dg('ig-ik', TIK.paylas, 'Aileye gönder', () => this.gonder(res, kim));
    const ak = el('div', 'ig-ak');
    ak.append(kb, yb, pb);
    const bt = el('b', 'ig-bt'),
      yz = el('p', 'ig-yz'),
      yt = el('button', 'ig-yt');
    yt.type = 'button';
    yt.onclick = () => this.yorumlar(id, kim, yorum, () => taze());
    yz.append(el('b', '', TELD.IGK[kim].ad + ' '), document.createTextNode(yazi));
    const yorum = () => (q.b ? this.gelenY(q.b) : ys).concat((S.y[id] || []).map((x) => ['hasan', x]));
    const taze = () => {
      const n = (q.b ? this.begeni(q.b) : bg) + (S.l[id] ? 1 : 0),
        Y = yorum();
      bt.textContent = this.kisa(n) + ' beğeni';
      kb.classList.toggle('on', !!S.l[id]);
      const t = Y.length ? (Y.length > 1 ? Y.length + ' yorumun tümünü gör' : '1 yorum') : q.b ? 'Yorumlar birazdan gelir' : 'İlk yorumu sen yaz';
      if (yt.textContent !== t) yt.textContent = t;
    };
    const bas = (v) => {
      if (v) S.l[id] = 1;
      else delete S.l[id];
      const A = Object.keys(S.l);
      if (A.length > 60) delete S.l[A[0]];
      if (v) TEL.zil('ig');
      kb.classList.remove('zip');
      void kb.offsetWidth;
      kb.classList.add('zip');
      taze();
      TEL.kaydet();
    };
    TEL.cift(f, null, (x, y) => {
      TEL.kalpler(f, x, y);
      if (!S.l[id]) bas(true);
    });
    K.append(h, f, ak, bt, yz, yt);
    if (q.b) K.canlan = taze;
    taze();
    return K;
  },
  gonder(res, kim) {
    TEL.sayfa(this.kok, 'Kime göndereyim?', (i, kapa) => {
      const d = el('div', 'ig-kl t-kay');
      for (const c of ['nazli', 'ailem', 'cihan', 'bc', 'defne', 'kc', 'anne', 'kemal']) {
        const b = el('button', 'ig-ks');
        b.type = 'button';
        b.append(TEL.pp(c), el('span', '', TWA.ad(c)));
        b.onclick = () => {
          kapa();
          TWA.fotoGonder(c, 'an', false, this.resim(res));
          UI.toast(TWA.ad(c) + ' sohbetine gönderildi.');
        };
        d.append(b);
      }
      void kim;
      i.append(d);
    });
  },
  yorumlar(id, kim, al, son, D) {
    const S = D || TEL.S().ig;
    TEL.sayfa(this.kok, 'Yorumlar', (i) => {
      const L = el('div', 'ig-yl t-kay'),
        ciz = () => {
          L.textContent = '';
          const Y = al();
          for (const [k, y] of Y) {
            const s = el('div', 'ig-y'),
              t = el('p');
            t.append(el('b', '', TELD.IGK[k].ad + ' '), document.createTextNode(y));
            s.append(TEL.pp(k), t);
            L.append(s);
          }
          if (!Y.length) L.append(el('p', 't-bos', 'Henüz yorum yok. İlk sözü sen söyle kaptan.'));
        };
      const yolla = (t) => {
        t = t.trim().slice(0, 120);
        if (!t) return;
        S.y[id] = (S.y[id] || []).concat(t).slice(-2);
        const A = Object.keys(S.y);
        if (A.length > 14) delete S.y[A[0]];
        TEL.zil('gon');
        TEL.kaydet();
        ciz();
        son();
        L.scrollTop = 1e6;
        // hesap sahibi cevap verir
        if (kim !== 'hasan')
          setTimeout(() => {
            if (!L.isConnected) return;
            const C = { nazli: 'Yorum yapacağına gel de sofrayı kur 😄', bc: 'baba burada da mı', oc: 'sağ ol baba. aç mısın', efe: 'Yorumun için teşekkürler, veri tabanına ekledim.', defne: 'Teşekkürler babacığım!! 🎨', kc: 'BABAM YORUM YAPTI!!!', anne: 'Kim yazmış? Aa oğlum yazmış.', dede: 'TEŞEKKÜRLER HASAN. NASIL CEVAP YAZILIYOR', kemal: 'Eyvallah abi.', kule: 'Teşekkürler kaptan, iyi uçuşlar.', kahve: 'Bir dahaki uçuşta kahveler bizden.' },
              s = el('div', 'ig-y gel'),
              p = el('p');
            p.append(el('b', '', TELD.IGK[kim].ad + ' '), document.createTextNode(C[kim] || 'Teşekkürler kaptan! Göğünüz açık olsun.'));
            s.append(TEL.pp(kim), p);
            L.append(s);
            L.scrollTop = 1e6;
            TEL.zil('ig');
          }, 2200);
      };
      ciz();
      i.append(L, this.yazKutu(yolla, 'Yorum yaz'));
    });
  },
  yazKutu(yolla, ph) {
    const w = el('div', 'ig-yk'),
      e = el('div', 'ig-em');
    for (const x of ['😂', '❤️', '👏', '✈️', '🔥', '😮']) {
      const b = el('button', '', x);
      b.type = 'button';
      b.onclick = () => yolla(x);
      e.append(b);
    }
    const f = el('form', 'wa-gi'),
      i = el('input');
    i.type = 'text';
    i.maxLength = 120;
    i.placeholder = ph;
    i.autocomplete = 'off';
    i.setAttribute('aria-label', ph);
    const g = TEL.dg('wa-go', TIK.gonder, 'Gönder', () => f.requestSubmit());
    f.append(i, g);
    f.onsubmit = (v) => {
      v.preventDefault();
      yolla(i.value);
      i.value = '';
    };
    w.append(e, f);
    return w;
  },
  // ---------- hikâye: süreli, dokununca ilerler, basılı tutunca durur
  hikaye(kim) {
    this.hikBit();
    const S = TEL.S().ig,
      L = TELD.IGH;
    let a = L.findIndex((x) => x[0] === kim),
      j = 0,
      t = 0,
      son = 0,
      dur = false;
    const K = el('div', 'ig-hv'),
      cb = el('div', 'ig-cb'),
      bs = el('div', 'ig-hu'),
      rs = el('div', 'ig-hr'),
      yz = el('p', 'ig-hy'),
      em = el('div', 'ig-em');
    const H = (this.hk = { K, raf: 0 });
    for (const x of ['😂', '😍', '👏', '🔥', '✈️']) {
      const b = el('button', '', x);
      b.type = 'button';
      b.onclick = (e) => {
        e.stopPropagation();
        for (let i = 0; i < 6; i++) {
          const q = el('i', 'ig-uc', x);
          q.style.cssText = `left:${rnd(12, 88)}%;animation-delay:${i * 70}ms;--s:${rnd(0.8, 1.7)}`;
          K.append(q);
          setTimeout(() => q.remove(), 1700);
        }
        TEL.zil('ig');
        const k = L[a][0];
        if (TELD.KISI[k] && !H['r' + k]) {
          H['r' + k] = 1;
          TWA.sev([k], 1);
        }
      };
      em.append(b);
    }
    K.append(rs, cb, bs, yz, em);
    const goster = () => {
      const [k, R] = L[a];
      if (j >= R.length) {
        a++;
        j = 0;
        if (a >= L.length) return this.hikBit();
        return goster();
      }
      if (a < 0) return this.hikBit();
      if (this.hk !== H) return;
      t = 0;
      S.h[k] = new Date().getDate();
      cb.textContent = '';
      R.forEach((_, i) => {
        const c = el('span');
        c.append(el('i'));
        if (i < j) c.firstChild.style.transform = 'scaleX(1)';
        cb.append(c);
      });
      bs.textContent = '';
      bs.append(TEL.pp(k), el('b', '', TELD.IGK[k].ad), el('time', '', 2 + ((a * 3 + j) % 20) + ' sa'), TEL.dg('t-kc', TIK.kapa, 'Hikâyeyi kapat', () => this.hikBit()));
      rs.textContent = '';
      const q = TCZ.resim(R[j][0]);
      const ar = this.resim(q, 'ar'),
        on = this.resim(q, 'on');
      rs.append(ar, on);
      yz.textContent = R[j][1];
    };
    const adim = (n) => {
      j += n;
      if (j < 0) {
        a = Math.max(0, a - 1);
        j = 0;
      }
      goster();
    };
    this.hk.adim = adim;
    const say = (z) => {
      if (this.hk !== H) return;
      H.raf = requestAnimationFrame(say);
      const d = Math.min(0.1, (z - (son || z)) / 1000);
      son = z;
      if (dur || document.hidden) return;
      t += d;
      const c = cb.children[j];
      if (c) c.firstChild.style.transform = 'scaleX(' + Math.min(1, t / 5) + ')';
      if (t >= 5) adim(1);
    };
    let p0 = 0;
    rs.onpointerdown = () => {
      dur = true;
      p0 = performance.now();
      K.classList.add('dur');
    };
    rs.onpointerup = (e) => {
      dur = false;
      K.classList.remove('dur');
      if (performance.now() - p0 < 260) {
        const r = rs.getBoundingClientRect();
        adim((e.clientX - r.left) / r.width < 0.3 ? -1 : 1);
      }
    };
    rs.onpointercancel = rs.onpointerleave = () => {
      dur = false;
      K.classList.remove('dur');
    };
    this.kok.append(K);
    goster();
    H.raf = requestAnimationFrame(say);
  },
  hikBit() {
    const H = this.hk;
    if (!H) return;
    this.hk = null;
    cancelAnimationFrame(H.raf);
    H.K.classList.add('git');
    setTimeout(() => H.K.remove(), 220);
    TEL.kaydet();
    if (this.kok && this.bol === 'akis') {
      const S = TEL.S().ig,
        g = new Date().getDate();
      const B = [...this.kok.querySelectorAll('.ig-hb.var')];
      for (const b of B) {
        const k = TELD.IGH.find((x) => b.getAttribute('aria-label') === TELD.IGK[x[0]].ad + ' hikâyesi');
        if (k && S.h[k[0]] === g) b.classList.replace('var', 'gor');
      }
    }
  },
  tus(c) {
    if (!this.hk) return false;
    if (c === 'ArrowRight' || c === 'Space') return (this.hk.adim(1), true);
    if (c === 'ArrowLeft') return (this.hk.adim(-1), true);
    return false;
  },
  b_haber(G) {
    const S = TEL.S().ig,
      L = S.n.slice().reverse();
    for (const [k, y, t] of L) {
      const d = el('div', 'ig-y'),
        p = el('p');
      p.append(el('b', '', (TELD.IGK[k] || TELD.IGK.gok).ad + ' '), document.createTextNode(y), el('time', '', ' ' + TEL.once(t)));
      d.append(TEL.pp(TELD.IGK[k] ? k : 'gok'), p);
      G.append(d);
    }
    if (!L.length) G.append(el('p', 't-bos', 'Bildirim yok. Bir uçuş yap, sonra bir fotoğraf paylaş.'));
  },
  b_profil(G) {
    const S = TEL.S().ig,
      F = save.fstat,
      h = el('div', 'ig-pr');
    const say = el('div', 'ig-ps');
    for (const [n, a] of [
      [this.kisa(S.p.length + 6), 'gönderi'],
      [this.kisa(S.f), 'takipçi'],
      ['11', 'takip'],
    ]) {
      const d = el('span');
      d.append(el('b', '', n), el('em', '', a));
      say.append(d);
    }
    h.append(TEL.pp('hasan', 'b'), say);
    G.append(h, el('p', 'ig-bi', TELD.IGK.hasan.bio), el('p', 'ig-bi ik', (F.land || 0) + ' iniş, ' + fmt(F.km || 0) + ' km, ' + (F.takla || 0) + ' takla'));
    const b = el('div', 'ig-pd');
    b.append(TEL.dg('t-hap ana', '<span>Fotoğraf paylaş</span>', '', () => this.paylas()));
    G.append(b);
    const I = el('div', 'ig-iz');
    for (const p of S.p.slice().reverse()) {
      const c = TEL.dg('', '', 'Gönderi', () => this.tek({ t: p.t, b: p }));
      c.append(this.resim(TEL.foto(p.k, p.p, 480, 600)));
      I.append(c);
    }
    for (const k of ['aile', 'gunbatimi', 'c_baba', 'cay', 'karli', 'pistgece']) {
      const c = TEL.dg('', '', 'Eski gönderi', () => TWA.buyut.call(this, TCZ.resim(k)));
      c.append(this.resim(TCZ.resim(k, 240)));
      I.append(c);
    }
    G.append(I);
  },
  tek(q) {
    const s = TEL.sayfa(this.kok, 'Gönderi', (i) => {
      const d = el('div', 'ig-tk t-kay'),
        k = this.kart(q);
      d.append(k);
      i.append(d);
      const z = setInterval(() => {
        if (!s0() || !k.isConnected) return clearInterval(z);
        k.canlan();
      }, 2000);
    });
    const s0 = () => s && s.isConnected;
  },
  // ---------- paylaşma: fotoğraf seç, yazı seç
  paylas() {
    const P = el('div', 'ig-pay'),
      h = el('div', 't-us');
    h.append(TEL.dg('t-kc', TIK.kapa, 'Vazgeç', () => P.remove()), el('h3', '', 'Yeni gönderi'));
    const O = [];
    const an = TEL.simdi(480, 600);
    for (let n = 0; n < 4; n++) {
      const c = TEL.poz(n, 480, 600);
      if (c) O.push(c);
    }
    if (an) O.push(an);
    const u = TEL.son;
    if (u && u.k)
      u.k
        .filter((x, i) => x.o || i % 5 === 2)
        .slice(-4)
        .forEach((x) => {
          const c = TCZ.tuval(480, 600);
          c.getContext('2d').drawImage(x.c, 0, 47, 180, 225, 0, 0, 480, 600);
          O.push(c);
        });
    if (!O.length) O.push(TEL.foto('', save.plane));
    let sec = O[0];
    const b = el('div', 'ig-pf'),
      bg = this.resim(sec),
      ser = el('div', 'ig-se');
    b.append(bg);
    O.forEach((c, i) => {
      const q = TEL.dg(i ? '' : 'on', '', 'Fotoğraf ' + (i + 1), () => {
        sec = c;
        bg.getContext('2d').drawImage(c, 0, 0);
        for (const x of ser.children) x.classList.toggle('on', x === q);
        TEL.zil('foto');
      });
      q.append(this.resim(c));
      ser.append(q);
    });
    // yazı önerileri son uçuşa göre
    const x = { puan: u ? u.s : 80, tk: u ? u.tk : 0, ucak: planeById(FM.a ? FM.a.id : save.plane).s || planeById(FM.a ? FM.a.id : save.plane).name },
      C = [],
      al = (L) => C.push(...L.slice().sort(() => Math.random() - 0.5).slice(0, 1));
    if (u && u.bad === 2) al(TELD.IGC.kaza);
    else if (u) al(TELD.IGC[u.s >= 80 ? 'iyi' : u.s < 50 ? 'sert' : 'genel']);
    if (u && u.tk > 1) al(TELD.IGC.takla);
    for (const g of TELD.IGC.genel.slice().sort(() => Math.random() - 0.5)) if (C.length < 4 && !C.includes(g)) C.push(g);
    const Y = el('div', 'ig-ys'),
      i = el('input');
    i.type = 'text';
    i.maxLength = 120;
    i.autocomplete = 'off';
    i.setAttribute('aria-label', 'Açıklama');
    i.value = TWA.doldur(C[0], x);
    C.forEach((c) => {
      const t = TWA.doldur(c, x),
        q = el('button', 'wa-c', t);
      q.type = 'button';
      q.onclick = () => {
        i.value = t;
      };
      Y.append(q);
    });
    const g = TEL.dg('t-hap ana koca', '<span>Paylaş</span>', '', () => this.yolla(sec, i.value, P));
    const sag = el('div', 'ig-pg t-kay');
    sag.append(ser, el('p', 'ig-et', 'Açıklama'), i, Y, g);
    P.append(h, b, sag);
    this.kok.append(P);
  },
  yolla(c, yazi, P) {
    const S = TEL.S().ig,
      u = TEL.son,
      uc = FM.a ? FM.a.id : save.plane,
      yeni = u && u.t !== S.sf,
      x = { puan: u ? u.s : 0, tk: u ? u.tk : 0 };
    const kt = !u ? 'genel' : u.bad === 2 ? 'kaza' : u.bad || u.s < 50 ? 'sert' : u.s >= 85 ? 'iyi' : 'orta';
    // yorumlar: uçuşun nasıl geçtiğine, taklaya ve uçağa göre
    const Q = [];
    const al = (L, n) => {
      for (const q of (L || []).slice().sort(() => Math.random() - 0.5)) {
        if (n <= 0) break;
        if (Q.some((z) => z[0] === q[0])) continue;
        Q.push([q[0], TWA.doldur(q[1], x).replace(/\{tk\}/g, x.tk)]);
        n--;
      }
    };
    if (yeni) al(TELD.IGY[kt], 2);
    if (yeni && x.tk > 1) al(TELD.IGY.takla, 2);
    al(TELD.IGY[uc], 1);
    al(TELD.IGY.genel, 3);
    const guc = 0.05 + (u && !u.bad ? u.s / 700 : 0.03) + Math.min(x.tk, 10) * 0.012 + rnd(0, 0.05);
    S.p.push({ p: uc, k: TEL.fotoSakla(c), s: u ? u.s : 0, x: String(yazi).trim().slice(0, 120) || 'Gökyüzünden selamlar.', t: this.simdi(), b: Math.round(S.f * guc * (yeni ? 1 : 0.45)) + 12, y: Q });
    if (S.p.length > 9) S.p.shift();
    if (yeni) {
      S.f += Math.round(18 + S.f * 0.012 + (u.bad ? 0 : u.s * 0.4));
      S.sf = u.t;
    }
    TEL.zil('ig');
    TEL.kaydet();
    P.remove();
    this.bol = 'akis';
    this.kur();
    UI.toast('Gönderin yayında. Beğeniler gelmeye başladı.');
    // aileden biri biraz sonra haber verir
    const z = Q[0];
    if (z)
      setTimeout(() => {
        if (TEL.uyg !== this) this.haber(z[0], 'gönderine yorum yaptı: ' + z[1], !FM.on);
      }, 16000);
  },
};
