// =====================================================================
//  TELEFON METİNLERİ: aile, konuşmalar, aramalar, akış yazıları
//  Konuşma: TELK(ad, sohbet, olay, düğümler, ayar). Düğüm: [[mesajlar], [[cevap, sonraki düğüm, sevgi, ek], ...]]
//  Mesaj ön ekleri: 'kc>' konuşan kişi (grupta), '!ses 5|yazı', '!foto resim|yazı', '!para 300|yazı'
//  Ek: {para} harçlık gönder, {soz} söz ver, {foto} anlık fotoğraf gönder. {ucak} {puan} {yer} {hediye} doldurulur.
// =====================================================================
const TELD = { T: [], KISI: {}, IGK: {} };
TELD.KISI = {
  nazli: { ad: 'Nazlı', un: 'Nazlım', kim: 'Eşin', durum: 'Sofra 19.00, kaptan dahil', per: 'es', ses: 230 },
  bc: { ad: 'Büyük Cihangir', un: 'Büyük Cihangir', kim: 'Oğlun, 16 yaşında', durum: 'Sadece acil (yemek dahil)', per: 'genc', ses: 135 },
  oc: { ad: 'Ortanca Cihangir', un: 'Ortanca Cihangir', kim: 'Oğlun, 13 yaşında', durum: 'Maçtayım, sonra acıkacağım', per: 'top', ses: 210 },
  efe: { ad: 'Cihangir Şahin', un: 'Cihangir Şahin', kim: 'Oğlun, 11 yaşında', durum: 'Robot %82 tamamlandı', per: 'bilgin', ses: 250 },
  kc: { ad: 'Küçük Cihangir', un: 'Küçük Cihangir', kim: 'Oğlun, 7 yaşında', durum: 'DİNOZOR + UÇAK = BEN', per: 'kucuk', ses: 310 },
  defne: { ad: 'Defne', un: 'Defne', kim: 'Kızın, 9 yaşında', durum: 'Cihangir olmayan tek çocuk (Yusuf sayılmaz)', per: 'kiz', ses: 290 },
  yusuf: { ad: 'Yusuf', un: 'Yusuf', kim: 'Oğlun, 4 yaşında (annesinin tabletinden)', durum: 'vınnnnnnnn', per: 'minik', ses: 350 },
  anne: { ad: 'Annem', un: 'Annem', kim: 'Annen, Sultan Hanım', durum: 'Hırka giyin', per: 'anne', ses: 205 },
  dede: { ad: 'Babam', un: 'Babam (Cihangir Dede)', kim: 'Baban, ilk Cihangir', durum: 'MERHABA BEN WHATSAPP KULLANIYORUM', per: 'dede', ses: 100 },
  kemal: { ad: 'Kemal', un: 'Kardeşim Kemal', kim: 'Kardeşin, uçak teknisyeni', durum: 'Somun gördün mü, 13 numara', per: 'usta', ses: 120 },
};
TELD.GRUP = {
  ailem: { ad: 'Ailem', uye: ['nazli', 'anne', 'dede', 'kemal', 'bc', 'oc', 'efe', 'defne', 'kc', 'yusuf'], durum: 'Kurallar: 22.00’den sonra sesli mesaj yok (dede hariç)' },
  cihan: { ad: 'Cihangirler', uye: ['bc', 'oc', 'efe', 'kc', 'dede'], durum: 'Bu gruba Cihangir demek herkese demektir' },
};
TELD.SIRA = ['ailem', 'nazli', 'cihan', 'bc', 'oc', 'efe', 'defne', 'kc', 'yusuf', 'anne', 'dede', 'kemal'];
// eski konuşmalar: [kim, tür, yazı, kaç dakika önce]
TELD.GECMIS = {
  ailem: [
    ['nazli', 'y', 'Bu grubu herkes aynı yerden konuşsun diye kurdum. Lütfen iyi geceler mesajı bir kere yazılsın.', 2890],
    ['dede', 'y', 'İYİ GECELER', 2884],
    ['kc', 'y', 'iyi geceler', 2883],
    ['dede', 'y', 'İYİ GECELER', 2882],
    ['ben', 'y', 'Yarın sabah uçuşum var, kahvaltıyı erken yapalım.', 1520],
    ['oc', 'y', 'ben iki kere yaparım, sorun yok', 1518],
  ],
  nazli: [
    ['ben', 'y', 'Hangardayım, uçağın başındayım.', 1290],
    ['nazli', 'y', 'O uçağa benden çok bakıyorsun, haberin olsun 😄', 1288],
    ['ben', 'y', 'Ama sana daha güzel bakıyorum.', 1286],
    ['nazli', 'y', 'Tamam, akşama köfte var.', 1285],
  ],
  cihan: [
    ['bc', 'y', 'Grubun kuralı basit: biri "Cihangir" yazarsa hepimiz bakarız', 4320],
    ['efe', 'y', 'İstatistiksel olarak seslenenlerin %75’i yanlış Cihangir’i buluyor.', 4316],
    ['kc', 'y', 'BEN HEP DOĞRU CİHANGİRİM', 4310],
  ],
  bc: [
    ['bc', 'y', 'baba şarj aletimi gördün mü', 3010],
    ['ben', 'y', 'Hayır oğlum.', 3006],
    ['bc', 'y', 'ortanca almış. tabii ki ortanca almış', 3004],
  ],
  oc: [
    ['oc', 'y', 'Baba maç 5-2 bitti!', 2700],
    ['ben', 'y', 'Harika! Kazandınız mı?', 2694],
    ['oc', 'y', 'biri kazandı işte', 2690],
  ],
  efe: [
    ['efe', 'y', 'Baba, kanat üstündeki hava daha hızlı aktığı için uçuyorsun. Haberin olsun diye yazdım.', 2210],
    ['ben', 'y', 'Teşekkür ederim oğlum, içim rahatladı.', 2205],
  ],
  defne: [
    ['defne', 'r', 'c_aile|Hepimizi çizdim. Cihangirleri tek tek yazmadım, yer kalmadı.', 1900],
    ['ben', 'y', 'Bayıldım, kokpite asacağım.', 1890],
  ],
  kc: [
    ['kc', 'y', 'BABA DİNOZORLAR UÇAĞA BİNSE KAÇ KOLTUK LAZIM', 1610],
    ['ben', 'y', 'Bütün uçak lazım olurdu oğlum.', 1600],
    ['kc', 'y', 'O ZAMAN KÜÇÜK BİR DİNOZOR ALALIM', 1598],
  ],
  yusuf: [['yusuf', 's', '4|Baba! Vınnn yapıyo musun? Ben de vınn yapıyorum. Bitti.', 1450]],
  anne: [
    ['anne', 'y', 'Yavrum gökyüzü soğuk olur, atletini giydin mi', 2600],
    ['ben', 'y', 'Giydim anne, kokpit de sıcak.', 2590],
    ['anne', 'y', 'Sen yine de giy.', 2589],
  ],
  dede: [
    ['dede', 'y', 'OĞLUM BÜYÜK HARF NASIL KAPANIYOR', 5800],
    ['ben', 'y', 'Sol alttaki ok tuşuna bas baba.', 5790],
    ['dede', 'y', 'BASTIM. BÖYLE DAHA İYİ OKUNUYOR.', 5788],
  ],
  kemal: [
    ['kemal', 'y', 'Abi iniş takımlarını yağladım, gıcırdarsa benden değildir.', 1700],
    ['ben', 'y', 'Eline sağlık. 13 numara somunu buldun mu?', 1695],
    ['kemal', 'y', 'Senin ayakkabının altındaymış.', 1690],
  ],
};
const TELK = (id, c, w, n, o) => TELD.T.push(Object.assign({ id, c, w, n }, o));

// ---------- ilk açılış
TELK(
  'ilk1',
  'ailem',
  'ilk',
  {
    a: [
      ['nazli>Kaptan bugün gökte mi yerde mi, bilelim de sofrayı ona göre kuralım 🙂', 'oc>ben zaten sofradayım', 'kc>BABA HANGİ UÇAK HANGİ UÇAK'],
      [
        ['Bugün {ucak} ile uçuyorum.', 'b', 3],
        ['Akşama evdeyim, söz.', 'c', 4, { soz: 'aksam' }],
        ['Cihangir, bana bir çay koy.', 'd', 2],
      ],
    ],
    b: [['efe>Kalkış mesafesini hesapladım, pist yetiyor. Rahat ol.', 'dede>HAVAN AÇIK OLSUN OĞLUM', 'yusuf>!ses 3|Vınnnnnn! Baba vınnn!'], []],
    c: [['nazli>Bu söz kayda geçti. Grupta on kişi şahit.', 'dede>BEN DE ŞAHİDİM'], []],
    d: [['bc>hangimiz', 'oc>hangimiz?', 'efe>Lütfen Cihangir’i belirtin.', 'kc>BEN KOYARIM AMA ÇAYDANLIK YÜKSEKTE', 'nazli>Dört Cihangir var, bir bardak çay yok. Ben koyarım.'], []],
  },
  { bir: 1 },
);
TELK(
  'ilk2',
  'nazli',
  'ilk',
  {
    a: [
      ['Kahvaltını yaptın mı? Akşama karnıyarık var, geç kalma 😊'],
      [
        ['Yaptım. Akşama yetişirim.', 'b', 3],
        ['Karnıyarık mı? Hemen iniyorum.', 'c', 3],
        ['Bir çay içtim, sayılır mı?', 'd', 1],
      ],
    ],
    b: [['Tamam kaptan. Tabağını Ortanca’dan saklıyorum.'], []],
    c: [['Önce uçuşunu bitir. Yemek kaçmaz, Ortanca yemezse.'], []],
    d: [['Sayılmaz Hasan. Kulede simit vardır, bir tane al.'], []],
  },
  { bir: 1 },
);

// ---------- uçuştan önce
TELK('once1', 'nazli', 'once', {
  a: [
    ['Kemerini tak, suyunu iç, beni özle. Kontrol listesi bu kadar.'],
    [
      ['Üçü de tamam ✅', 'b', 4],
      ['Özleme maddesi hep açık kalıyor.', 'c', 5],
      ['Su içmeyi unuttum.', 'd', 1],
    ],
  ],
  b: [['Kalkışa hazırsınız kaptan. Kule Nazlı’dan izin verildi.'], []],
  c: [['Aa, yanımda çocuklar var, kızardım bak.'], []],
  d: [['Biliyordum. Yan gözde şişe var, kapağı da açık değil inşallah.'], []],
});
TELK('once2', 'kc', 'once', {
  a: [
    ['BABA UÇAKTAN BANA EL SALLA', 'BALKONDAYIM', 'KIRMIZI TİŞÖRTLÜYÜM DEĞİL YEŞİLLİ'],
    [
      ['Sallayacağım, gözün gökte olsun!', 'b', 5, { soz: 'elsalla' }],
      ['Kanat sallasam olur mu?', 'c', 5, { soz: 'elsalla' }],
      ['Balkonda sarkma ama.', 'd', 2],
    ],
  ],
  b: [['BEN DE İKİ ELİMLE SALLAYACAM', 'BİRİ DÜŞMESİN DİYE ABİM TUTUYOR (BENİ)'], []],
  c: [['UÇAĞIN KANADI KOCAMAN EL GİBİ!!! OLUR'], []],
  d: [['SARKMIYORUM ANNEM TİŞÖRTÜMDEN TUTUYOR'], []],
});
TELK('once3', 'anne', 'once', {
  a: [
    ['Oğlum yüksekten gitme', 'Alçaktan da gitme', 'Ortadan git'],
    [
      ['Tam ortadan gideceğim anne.', 'b', 4],
      ['Kule nereden derse oradan anne.', 'c', 2],
      ['Çok hızlı da gitmem.', 'd', 3],
    ],
  ],
  b: [['Aferin benim oğluma. Rüzgâr yersen ağzını kapa.'], []],
  c: [['Kuledeki çocuğa söyle, annemin selamı var, seni kollasın.'], []],
  d: [['Arkadan gelen olursa yol ver, acelesi vardır.'], []],
});
TELK('once4', 'efe', 'once', {
  a: [
    ['Baba, uçuş öncesi hızlı soru: {ucak} neden uçar?', 'Üç saniyen var.'],
    [
      ['Kaldırma kuvveti ağırlığı geçince.', 'b', 4],
      ['Çünkü annen izin verdi.', 'c', 4],
      ['Alışkanlık.', 'd', 2],
    ],
  ],
  b: [['Doğru. 10 puan. Defterime yazdım, ortalaman 87.'], []],
  c: [['Bilimsel değil ama ev içinde doğrulanmış bir bilgi. 9 puan.'], []],
  d: [['Uçağın mı senin mi? Boşver, 4 puan.'], []],
});
TELK('once5', 'kemal', 'once', {
  a: [
    ['Abi motoru dinledim, saat gibi. Yalnız elimde bir vida kaldı.'],
    [
      ['Ne vidası?!', 'b', 2],
      ['Kahve makinesinindir o.', 'c', 3],
      ['Vidayı cebine koy, dönünce konuşuruz.', 'd', 1],
    ],
  ],
  b: [['Şaka şaka 😂 Çay kaşığıymış. Uçak sapasağlam, iki kere baktım.'], []],
  c: [['Harbiden oymuş! Kahve makinesi şimdi daha hızlı.'], []],
  d: [['Şaka yaptım ya, yüzünü görmek isterdim. Hepsi yerinde, sağlam uç.'], []],
});
TELK('once6', 'bc', 'once', {
  a: [
    ['baba uçuşu çek de atayım', 'sınıfta herkesin babası araba kullanıyor, benimki {ucak}. düşün yani'],
    [
      ['Gerçekten bununla hava mı atıyorsun?', 'b', 3],
      ['Dönünce videoyu birlikte kurgularız.', 'c', 5],
      ['Ders çalıştın mı?', 'd', -1],
    ],
  ],
  b: [['tabii ki. hava atmak pilot oğluna yakışır (kelime şakası)'], []],
  c: [['anlaştık. müziği ben seçerim ama, saz yok'], []],
  d: [['baba tam gaz verecekken el freni çekiyorsun ya'], []],
});
TELK('once7', 'dede', 'once', {
  a: [
    ['OĞLUM PİST UZUN MU'],
    [
      ['İki buçuk kilometre baba.', 'b', 3],
      ['Bizim köy yolundan uzun.', 'c', 4],
      ['Baba büyük harf kapandı mı?', 'd', 1],
    ],
  ],
  b: [['BİZ ASKERDE TARLADAN KALKARDIK. TARLADA İNEK DE VARDI. İNEK BİZDEN SAKİNDİ.'], []],
  c: [['O YOL DA UÇAK KALDIRIRDI. YAĞMURDA YARIM TRAKTÖR KALDIRDI.'], []],
  d: [['KAPANMADI. BÖYLE DAHA RAHAT DUYULUYOR.'], []],
});
TELK('once8', 'ailem', 'once', {
  a: [
    ['nazli>Babanız uçuyor, herkes şans dilesin.', 'defne>Bol şans babacığım 🌸', 'oc>şans', 'kc>ŞANS ŞANS ŞANS', 'dede>ŞANS'],
    [
      ['Hepinizi seviyorum, görüşürüz!', 'b', 4],
      ['Cihangir yazmadı, küstü mü?', 'c', 3],
      ['Bu kadar şansla Ay’a giderim.', 'd', 3],
    ],
  ],
  b: [['nazli>Biz de seni. Telefonu cebine koy şimdi.'], []],
  c: [['bc>hangisi yazmadı', 'oc>ben yazdım', 'efe>Ben hesaplama yapıyordum.', 'kc>BEN ÜÇ KERE YAZDIM'], []],
  d: [['efe>Ay 384.400 kilometre. {ucak} ile yakıt yetmez ama fikir güzel.'], []],
});

// ---------- havadayken
TELK('hava1', 'kc', 'kalkis', {
  a: [
    ['GÖRDÜM GÖRDÜM GÖRDÜM', 'UÇAK MİNİCİK OLDU SEN DE MİNİCİK MİSİN'],
    [
      ['Evet, şu an cebine sığarım.', 'b', 5],
      ['Ben aynıyım, siz minik oldunuz!', 'c', 4],
      ['Sana el salladım, gördün mü?', 'd', 5],
    ],
  ],
  b: [['CEBİMDE SAKIZ VAR YAPIŞMA DİYE ÇIKARDIM'], []],
  c: [['ANNEEEE BABAM BİZE MİNİK DEDİ'], []],
  d: [['GÖRDÜM!!! KUŞ DA SALLADI'], []],
});
TELK('hava2', 'nazli', 'kalkis', {
  a: [
    ['Evin üstünden geçtin galiba, bardaklar titredi. Çocuklar balkondan inmiyor.'],
    [
      ['Bir tur daha atayım mı?', 'b', 3],
      ['Bardaklar benden heyecanlı.', 'c', 3],
      ['Yukarıdan ev çok güzel görünüyor.', 'd', 5, { foto: 1 }],
    ],
  ],
  b: [['At at. Ama vitrini yeni sildim, alçaktan geçme.'], []],
  c: [['Seninkiler porselen, benimki kalp. Dikkat et kendine.'], []],
  d: [['Çatıdaki kiremit eksik mi bir bak, madem oradasın 😄'], []],
});
TELK('hava3', 'yusuf', 'kalkis', {
  a: [
    ['!ses 4|Baba! Bulut yedin mi? Bulut pamuk şeker mi?'],
    [
      ['Tadına baktım, biraz ıslak.', 'b', 5],
      ['Sana bir parça getireyim mi?', 'c', 5],
      ['Bulut yenmez oğlum.', 'd', 0],
    ],
  ],
  b: [['!ses 3|Iyy! Islak şeker! Ben istemem.'], []],
  c: [['!ses 4|Evet! Pembe olsun! Cebine koy, düşmesin.'], []],
  d: [['!ses 3|Sen bilmiyosun ki. Pamuk şeker o.'], []],
});
TELK('hava4', 'defne', 'kalkis', {
  a: [
    ['!foto c_baba|Seni kalkarken çizdim. Kanat biraz uzun oldu çünkü kâğıt uzundu.'],
    [
      ['Bu kanatla daha iyi uçarım!', 'b', 5],
      ['Pilot nerede, beni çizmemişsin?', 'c', 3],
      ['Annen neden bu kadar kocaman?', 'd', 2],
    ],
  ],
  b: [['Biliyorum. Mühendislik okuyunca gerçeğini yaparım.'], []],
  c: [['İçeridesin. Camdan sallıyorsun ama cam küçük. Hayal et.'], []],
  d: [['Çünkü evin en önemli kişisi o. Resim kuralları böyle.'], []],
});
TELK('hava5', 'oc', 'kalkis', {
  a: [
    ['baba uçakta yemek veriyorlar mı', 'pilota ne düşüyor'],
    [
      ['Tavuk ya da makarna, ben seçiyorum.', 'b', 3],
      ['Annenin poğaçası.', 'c', 4],
      ['Az önce kahvaltı etmedin mi?', 'd', 1],
    ],
  ],
  b: [['ikisini de seç. kaptansın, kim hayır diyecek'], []],
  c: [['üsttekini ye. alttakine bir şey oldu. ben değildim'], []],
  d: [['o bir saat önceydi. ben büyüyorum'], []],
});
TELK('hava6', 'ailem', 'kalkis', {
  a: [
    ['dede>OĞLUM UÇAĞIN SESİ BURAYA GELDİ. MOTOR SAĞLAM.', 'anne>Ben sesinden tanırım, bizimki geçiyor.', 'kemal>O çöp kamyonuydu yenge... yani anne.'],
    [
      ['Bir sonraki ses benim 😄', 'b', 3],
      ['Çöp kamyonuna da selam.', 'c', 3],
      ['Baba, kulağın hâlâ şahin gibi.', 'd', 4],
    ],
  ],
  b: [['anne>Tamam oğlum, balkonda bekliyoruz. Çay da koydum.'], []],
  c: [['nazli>Kamyon da kornaya bastı, karşılıklı selamlaştınız.'], []],
  d: [['dede>MOTORCU KULAĞI BU. YAĞ DEĞİŞİMİNİ DUYARIM.'], []],
});
TELK('hava7', 'anne', 'kalkis', {
  a: [
    ['Kalktın mı yavrum', 'Kapıları kilitlediniz mi'],
    [
      ['Kilitledik anne, uçak kapısı.', 'b', 3],
      ['Bagajda yaprak sarman bile kemerli.', 'c', 5],
      ['Havadayım, inince ararım.', 'd', 2],
    ],
  ],
  b: [['Camı da açma, cereyan yapar.'], []],
  c: [['Aferin. O sarmalar senden kıymetli değil ama yakın.'], []],
  d: [['Ara. Aramazsan ben kuleyi ararım, numarası var bende.'], []],
});

// ---------- gece, fırtına, yüksek, hızlı, uzun uçuş, yakıt
TELK('gece1', 'nazli', 'gece', {
  a: [
    ['Çocuklar uyudu. Pencereden bakıyorum, yanıp sönen ışık sen misin?'],
    [
      ['Benim. Sana göz kırpıyorum.', 'b', 6],
      ['Soldaki benim, sağdaki yıldız.', 'c', 4],
      ['Kapıyı kilitledin mi?', 'd', 1],
    ],
  ],
  b: [['Ben de perdeyi iki kere açıp kapadım. Komşular bir şey sanacak 😊'], []],
  c: [['İkisi de güzel ama soldaki maaşlı.'], []],
  d: [['Kilitledim romantik bey. İyi uçuşlar.'], []],
});
TELK('gece2', 'efe', 'gece', {
  a: [
    ['Baba uyanığım ama kitap okuduğum için sayılmaz.', 'Oradan Kutup Yıldızı görünüyor mu?'],
    [
      ['Görünüyor, burnumun ucunda.', 'b', 4],
      ['Uyu artık küçük profesör.', 'c', 2],
      ['Sana fotoğraf çekiyorum.', 'd', 5, { foto: 1 }],
    ],
  ],
  b: [['O zaman kuzeye gidiyorsun. Kontrol ettim, doğru.'], []],
  c: [['Tamam. Uyurken beyin bilgileri yerleştiriyor. Yani ders çalışacağım.'], []],
  d: [['Harika! Bunu proje ödevime "kaynak: babam" diye koyacağım.'], []],
});
TELK('gece3', 'kc', 'gece', {
  a: [
    ['BABA KARANLIKTA NASIL GÖRÜYORSUN', 'FENER Mİ VAR'],
    [
      ['Koca bir farım var, pisti ışıklar gösteriyor.', 'b', 4],
      ['Havuç yiyorum.', 'c', 4],
      ['Sen neden uyumadın?', 'd', 0],
    ],
  ],
  b: [['BENİM DE GECE LAMBAM VAR DİNOZORLU. İKİMİZ DE KORKMAYIZ'], []],
  c: [['ANNEM DE DEDİ!!! TAMAM YARIN BİR TANE YERİM'], []],
  d: [['UYUDUM BEN BU MESAJI RÜYADA YAZIYORUM'], []],
});
TELK('firtina1', 'anne', 'firtina', {
  a: [
    ['Televizyonda fırtına dediler', 'Oğlum in oradan'],
    [
      ['Yavaş yavaş iniyorum anne, merak etme.', 'b', 4],
      ['Biraz sallıyor, beşik gibi.', 'c', 3],
      ['Hangi kanal dedi?', 'd', 1],
    ],
  ],
  b: [['Tutunacak yer varsa tutun. Pilot beye de söyle... ah sen pilotsun.'], []],
  c: [['Sen beşikte de uyumazdın zaten.'], []],
  d: [['Hepsi dedi. Ben de senin için çorba koydum, sıcak sıcak içersin.'], []],
});
TELK('firtina2', 'efe', 'firtina', {
  a: [
    ['Bilgi: Uçaklar yıldırıma dayanıklı yapılır, elektrik gövdenin dışından akar gider.', 'Yani korkma.'],
    [
      ['Sağ ol, tam zamanında geldi.', 'b', 4],
      ['Sen korkuyor musun?', 'c', 4],
      ['Sallantı için de bilgi var mı?', 'd', 3],
    ],
  ],
  b: [['Rica ederim. Faturayı harçlık olarak gönderirim.'], []],
  c: [['Hayır. Yani biraz. Masanın altındayım ama masa sağlam.'], []],
  d: [['Türbülans havanın kasisidir. Annem de kasislerde bağırıyor ama araba sağlam.'], []],
});
TELK('yuksek1', 'dede', 'yuksek', {
  a: [
    ['OĞLUM KAÇ METREDESİN', 'KOMŞU SORUYOR'],
    [
      ['{yuk} metredeyim baba.', 'b', 4],
      ['Komşuya söyle, el sallıyorum.', 'c', 3],
      ['Kulağın tıkandı mı diye mi soruyor?', 'd', 2],
    ],
  ],
  b: [['KOMŞU ŞAŞIRDI. ONUN OĞLU ÜÇÜNCÜ KATTA.'], []],
  c: [['SALLADI. ŞAPKASI DÜŞTÜ. ŞİMDİ ONU ARIYORUZ.'], []],
  d: [['YUTKUN GEÇER. SAKIZ DA ÇİĞNE. NANELİ.'], []],
});
TELK('yuksek2', 'defne', 'yuksek', {
  a: [
    ['Baba oradan dünya yuvarlak mı görünüyor? Resme ona göre çizeceğim.'],
    [
      ['Ufuk hafif kıvrılıyor, gördüm.', 'b', 4],
      ['Bakıp sana fotoğraf atıyorum.', 'c', 5, { foto: 1 }],
      ['Senin çizdiğin gibi görünüyor.', 'd', 5],
    ],
  ],
  b: [['Tamam, kâğıdın kenarını makasla kıvırıyorum.'], []],
  c: [['Çok güzel!! Mavisini tutturmak için üç kalem bitecek.'], []],
  d: [['Baba bu en güzel cevaptı. Buzdolabına yazıyorum.'], []],
});
TELK('ses1', 'bc', 'ses', {
  a: [
    ['BABA SES HIZINI MI GEÇTİN', 'camlar güm etti, mahalle grubunda deprem konuşuluyor'],
    [
      ['Sadece gaz koluna dokundum.', 'b', 4],
      ['Mahalleye özürlerimi ilet.', 'c', 2],
      ['Sen neden derste değilsin?', 'd', -1],
    ],
  ],
  b: [['gruba "deprem değil babam" yazdım. hayatımın en iyi mesajı'], []],
  c: [['ilettim. muhtar "bir daha geçerken haber versin, çay koyalım" dedi'], []],
  d: [['öğle arasındayız baba. sesten hızlısın ama zilden yavaş'], []],
});
TELK('uzun1', 'nazli', 'uzun', {
  a: [
    ['Uzun uçtun bugün. Yoruldun mu?'],
    [
      ['Senin mesajını görünce geçti.', 'b', 5],
      ['Biraz. Sırtım tutuldu.', 'c', 3],
      ['Gökyüzü yormuyor ki.', 'd', 2],
    ],
  ],
  b: [['Bu cümleyi ekran görüntüsü aldım, tartışınca gösteririm.'], []],
  c: [['Gelince sıcak su torbası, sonra çay. Reçete hazır.'], []],
  d: [['Ev yorar ama. Altı çocuk seni bekliyor kaptan 😄'], []],
});
TELK('uzun2', 'oc', 'uzun', {
  a: [
    ['baba hâlâ uçuyor musun', 'ben bu sürede iki öğün yedim'],
    [
      ['Bana da ayırdınız mı?', 'b', 3],
      ['Az kaldı, geliyorum.', 'c', 3],
      ['Üçüncüyü birlikte yiyelim.', 'd', 5],
    ],
  ],
  b: [['ayırdık. sonra ben o ayrılanı da... yani tabağı ayırdık'], []],
  c: [['yavaş gel, daha tatlıyı bitirmedim'], []],
  d: [['baba bak bu yüzden seni seviyorum işte'], []],
});
TELK('yakit1', 'kemal', 'yakit', {
  a: [
    ['Abi motorun sesi kesildi, panik yok. Burnu hafif indir, süzül.', 'Ben depoyu doldurdum diye not almışım... Hangi uçağın deposu acaba'],
    [
      ['Planör gibi süzülüyorum.', 'b', 3],
      ['KEMAL!', 'c', 1],
      ['Düz bir yer arıyorum.', 'd', 3],
    ],
  ],
  b: [['Aferin abi, sakin ellerin var. İnince yemek benden.'], []],
  c: [['Tamam tamam, bu ay çaylar benden. Sen inişe bak.'], []],
  d: [['Hızını koru, yere yakın hafifçe çek. Senden iyi süzülen yok.'], []],
});

// ---------- takla
TELK('takla1', 'nazli', 'takla', {
  a: [
    ['Hasan!', 'O takla atan sen miydin?'],
    [
      ['Yok canım, rüzgâr çevirdi.', 'b', 0],
      ['Bir tanecik attım, çok güzeldi.', 'c', 3],
      ['Bir dahakini senin için atacağım.', 'd', 4],
    ],
  ],
  b: [['Rüzgârmış. Kuledeki Sevim Hanım arkadaşım, bana her şeyi yazıyor.'], []],
  c: [['Dürüstlüğün için bugünlük affedildin. Kahvaltı yaptın mı bari?'], []],
  d: [['Benim için çiçek al, yeter 😄'], []],
});
TELK('takla2', 'kc', 'takla', {
  a: [
    ['BABA UÇAK TERS DÖNDÜ!!!', 'SAÇLARIN AŞAĞI MI DÜŞTÜ'],
    [
      ['Şapkam tavana yapıştı!', 'b', 5],
      ['Düşen tek şey şapkam oldu.', 'c', 4],
      ['Sakın evde deneme.', 'd', 2],
    ],
  ],
  b: [['HAHAHA BEN DE KOLTUKTA TERS OTURUYORUM ŞU AN'], []],
  c: [['BEN DE ŞAPKAMI DÜŞÜRDÜM. KEDİ TAKTI.'], []],
  d: [['DENEDİM. YASTIK VARDI. YASTIK YOKTU ASLINDA. İYİYİM'], []],
});
TELK('takla3', 'anne', 'takla', {
  a: [
    ['Kemal dedi ki uçağı ters çevirmişsin', 'Oğlum tencere mi bu'],
    [
      ['Bir kerecik anne, gösteri içindi.', 'b', 1],
      ['Kemal abartıyor.', 'c', 1],
      ['Bir daha haber veririm anne.', 'd', 3],
    ],
  ],
  b: [['Küçükken de sandalyeyi ters çevirirdin. Alnındaki iz ondan.'], []],
  c: [['Kemal abartmaz, videosunu izletti. İki kere izledim, birinde gözümü kapadım.'], []],
  d: [['Verme oğlum verme, haberim olmasın daha iyi.'], []],
});
TELK('takla4', 'bc', 'takla', {
  a: [
    ['baba o takla neydi öyle', 'tam bas düşerken döndün, videoya oturuyor'],
    [
      ['Müzik neydi?', 'b', 3],
      ['Bir tane daha atayım, çek.', 'c', 4],
      ['Annene gösterme.', 'd', 3],
    ],
  ],
  b: [['remix yaptım: dedemin sesli mesajı + bas. efsane oldu'], []],
  c: [['hazırım kaptan, telefon elimde %4 şarjla'], []],
  d: [['geç kaldın, büyük ekranda izliyor şu an'], []],
});
TELK('taklacok1', 'cihan', 'taklaCok', {
  a: [
    ['bc>kaç oldu bu, ben {n} saydım', 'efe>Baş dönmesi iç kulaktaki sıvı yüzünden olur. Babamınki şu an çorba kıvamında.', 'kc>BEN DE DÖNDÜM MASAYA ÇARPTIM', 'dede>TORUNLAR DÖNMEYİN'],
    [
      ['Cihangir, sen durma, saymaya devam et.', 'b', 3],
      ['Tamam, bu sondu. Galiba.', 'c', 2],
      ['Kafam hâlâ dönüyor.', 'd', 3],
    ],
  ],
  b: [['bc>tamam', 'oc>tamam', 'efe>Tamam.', 'kc>TAMAM', 'dede>BANA MI DEDİN'], []],
  c: [['oc>geçen sefer de sondu', 'dede>PİLOTUN SONU OLMAZ, MOLASI OLUR'], []],
  d: [['efe>Ufka bak, otuz saniyede geçer. Kaynak: ben, döner sandalye.'], []],
});
TELK('taklacok2', 'kemal', 'taklaCok', {
  a: [
    ['Abi {n} takla! Ben o uçağı daha dün yıkadım, içinde ne varsa tavana yapışmıştır.'],
    [
      ['Çay bardağı sağlam, içi boş.', 'b', 2],
      ['Temizliği ben yaparım.', 'c', 4],
      ['Kanat cıvataları nasıl?', 'd', 3],
    ],
  ],
  b: [['İçi nerede peki? Bekle, gösterge panelinde... Tamam, beze ihtiyacım var.'], []],
  c: [['Bunu yazılı aldım. Kova ve bez hazır, köpüklü olsun.'], []],
  d: [['Taş gibi. İki abi tanırım sağlam: biri sen, biri o cıvata.'], []],
});
TELK('loop1', 'efe', 'loop', {
  a: [
    ['Lup attın! Tepedeyken ters duruyordun ama düşmedin, çünkü merkezkaç.', 'Yalnız yükseklik kaybını ölçmem lazım, bir tane daha atar mısın?'],
    [
      ['Bilim için bir tane daha!', 'b', 5],
      ['Bugünlük bu kadar bilim yeter.', 'c', 1],
      ['Kovayla suyu deneme sakın.', 'd', 3],
    ],
  ],
  b: [['Kronometre hazır. Annem de hazır ama o başka sebeple bekliyor.'], []],
  c: [['Anlıyorum. Galileo’yu da böyle durdurmuşlardı.'], []],
  d: [['Geç kaldın. Halı kuruyor.'], []],
});

// ---------- iniş
TELK('iyi1', 'nazli', 'inisIyi', {
  a: [
    ['Tereyağı gibi inmişsin, kulede {puan} puan yazıyorlar 👏', 'Eve de böyle yumuşak gir, Yusuf uyuyor.'],
    [
      ['Sen bekliyorsun diye yumuşak koydum.', 'b', 6],
      ['Parmak ucunda gelirim.', 'c', 4],
      ['{puan} mı? 100 olması lazımdı.', 'd', 2],
    ],
  ],
  b: [['Çayı demledim. Bardakların ikisi de aynı boy, seninki büyük.'], []],
  c: [['Anahtarı çevirirken nefesini tut. Kapı gıcırdıyor, Kemal yağlayacaktı.'], []],
  d: [['Kalanını sofrayı kurunca veririm.'], []],
});
TELK('iyi2', 'ailem', 'inisIyi', {
  a: [
    ['bc>{puan} puan!! iniş değil öpücük', 'defne>Resmini çizdim bile 🎨', 'anne>Çok şükür, ayağın yere bastı.', 'dede>PİST TEŞEKKÜR EDİYOR'],
    [
      ['Hepiniz için indim!', 'b', 4],
      ['Akşama tatlı ısmarlıyorum.', 'c', 5, { para: -150 }],
      ['Dedenin duası tuttu.', 'd', 4],
    ],
  ],
  b: [['oc>benim için de bir tane daha in, bakmıyordum', 'nazli>Oğlum babanı rahat bırak.'], []],
  c: [['oc>NE TATLISI', 'kc>TATLI TATLI TATLI', 'efe>On bir kişi, dört baklava dilimi olmaz. Tepsi al.', 'nazli>Ben künefe dedim.'], []],
  d: [['dede>DUA DEĞİL ANTRENMAN. AMA DUA DA ETTİM.'], []],
});
TELK('iyi3', 'dede', 'inisIyi', {
  a: [
    ['OĞLUM İNİŞİNİ İZLEDİM', 'YUMURTA KOYSAN KIRILMAZDI', '!para 250|ALTIN TAKAMADIM, HAVALE YAPTIM'],
    [
      ['Baba ne gerek vardı, ellerinden öperim.', 'b', 5],
      ['Senden öğrendim baba.', 'c', 6],
      ['Havaleyi nasıl yaptın?', 'd', 3],
    ],
  ],
  b: [['ÖP. AMA ÖNCE SAKALINI KES, BATIYOR.'], []],
  c: [['BEN SANA BİSİKLET ÖĞRETTİM. ONDA DA İYİ İNMİŞTİN, ÇALIYA.'], []],
  d: [['TORUN YAPTI. HANGİSİ BİLMİYORUM, CİHANGİR DEDİM BİRİ GELDİ.'], []],
});
TELK('iyi4', 'efe', 'inisIyi', {
  a: [
    ['Dokunuş hızını inceledim: {puan} puan. Bu, sandalyeye oturmaktan daha yumuşak.', 'Ortanca’nın oturuşundan kesin yumuşak.'],
    [
      ['Grafiğini çıkarır mısın?', 'b', 5],
      ['Ortanca duymasın.', 'c', 3],
      ['Robotun daha iyi iner mi?', 'd', 4],
    ],
  ],
  b: [['Çıkardım bile. Renkli. Buzdolabında, magnetin altında.'], []],
  c: [['Duydu. Üstüme oturdu. Test sonucum doğrulandı.'], []],
  d: [['Robot dün çay tepsisiyle merdivenden indi. Hayır.'], []],
});
TELK('iyi5', 'yusuf', 'inisIyi', {
  a: [
    ['!ses 5|Baba indi! Tık yaptı! Ben de zıpladım, tık yaptım! Alkış alkış!'],
    [
      ['Ben de sana alkış yapıyorum!', 'b', 5],
      ['Bir daha tık yapalım mı?', 'c', 4],
      ['Aferin aslan pilotum.', 'd', 5],
    ],
  ],
  b: [['!ses 3|Yaşasııın! Şimdi süt!'], []],
  c: [['!ses 3|Bi daha! Bi daha! Koltuktan!'], []],
  d: [['!ses 4|Aslan değil, ben uçağım. Vınnn.'], []],
});
TELK('orta1', 'nazli', 'inisOrta', {
  a: [
    ['İndin mi canım? Akşama ne yapayım: mercimek mi tarhana mı?'],
    [
      ['Mercimek, bol limonlu.', 'b', 3],
      ['Tarhana, içim ısınsın.', 'c', 3],
      ['Ben yaparım bu akşam.', 'd', 7],
    ],
  ],
  b: [['Tamam. Limonu Ortanca yemezse var. Limon yiyor bu çocuk.'], []],
  c: [['Annenden gelen tarhana duruyor. Kavanozu açabilen de sensin zaten.'], []],
  d: [['Ekran görüntüsü alındı, aile grubuna atıldı, dedeye okundu. Kaçış yok 😄'], []],
});
TELK('orta2', 'oc', 'inisOrta', {
  a: [
    ['indin mi baba', 'bakkal açık mı oradan görünüyor mu'],
    [
      ['Ne lazım?', 'b', 3],
      ['Açık, ama paran var mı?', 'c', 1],
      ['Ben pisteyim oğlum.', 'd', 1],
    ],
  ],
  b: [['ekmek dedi annem. ben de "ve çikolata" diye duydum'], [['İkisini de alırım.', 'e', 4], ['Sadece ekmek.', 'f', 0], ['Yarısını sen öde.', 'c', 2]]],
  c: [['yok ama potansiyelim var'], []],
  d: [['pistin yanında bakkal olsa ne güzel olurdu. yaz bunu, iş fikri'], []],
  e: [['kahramanım. pilot olduğun için değil, çikolata için'], []],
  f: [['peki. ekmeğin ucunu yolda yeme bari, o benim'], []],
});
TELK('orta3', 'bc', 'inisOrta', {
  a: [
    ['iniş fena değildi baba, {puan}', 'ben oyunda 92 yapıyorum bu arada'],
    [
      ['Gel gerçeğini göstereyim.', 'b', 5],
      ['Oyunda rüzgâr var mı?', 'c', 2],
      ['O zaman evin çöpünü de sen indir.', 'd', 2],
    ],
  ],
  b: [['ciddi misin?? hafta sonu? yazıyorum takvime, iptal yok'], []],
  c: [['var ama kapatılıyor. tamam sustum'], []],
  d: [['bu da mı iniş puanına dahil ya'], []],
});
TELK('sert1', 'anne', 'inisSert', {
  a: [
    ['Oğlum bir ses duydum', 'Sen miydin'],
    [
      ['Biraz sert koydum anne, iyiyim.', 'b', 2],
      ['Pist yükselmiş anne.', 'c', 2],
      ['Hava boşluğuydu.', 'd', 1],
    ],
  ],
  b: [['İyi ki dişlerini yaptırdık. Belini sıcak tut akşam.'], []],
  c: [['Belediyeyi arayayım mı, düzeltsinler.'], []],
  d: [['Senin baban da araba park ederken "kaldırım boşluğu" derdi.'], []],
});
TELK('sert2', 'kemal', 'inisSert', {
  a: [
    ['Abi iniş takımı bana mesaj attı, "ne yaptım ben ona" diyor.', '{puan} puanı gördüm. Amortisörü bıraktım, ona sarıldım.'],
    [
      ['Rüzgâr vardı.', 'b', 1],
      ['Özür dile benim adıma.', 'c', 3],
      ['Bir dahakine tüy gibi koyacağım.', 'd', 4],
    ],
  ],
  b: [['Tabii abi, rüzgâr yukarıdan aşağı esmiş.'], []],
  c: [['Diledim. "Yağ istiyorum" dedi. Hallederiz.'], []],
  d: [['Taktik: yere yakın gazı kes, burnu azıcık kaldır, nefesini tut. Ben de burada tutuyorum.'], []],
});
TELK('sert3', 'kc', 'inisSert', {
  a: [
    ['BABA UÇAK ZIPLADI', 'KURBAĞA GİBİ', 'BİR DAHA YAP'],
    [
      ['Yanlışlıkla oldu.', 'b', 2],
      ['Kurbağa modunu denedim.', 'c', 5],
      ['Bir daha yapmasam iyi olur.', 'd', 2],
    ],
  ],
  b: [['BENİM DE BARDAK YANLIŞLIKLA OLDU. ANNEME SEN SÖYLE'], []],
  c: [['VIRAK VIRAK VIRAK', 'ŞAHİN ABİM KURBAĞANIN KANADI YOK DEDİ. BİLMİYOR'], []],
  d: [['PEKİ AMA BENCE EN İYİ İNİŞTİ. ÇÜNKÜ ÜÇ TANEYDİ'], []],
});
TELK('pist1', 'efe', 'pistDisi', {
  a: [
    ['Baba, haritaya göre pistin yanına inmişsin. Pist hemen yanındaydı.', 'Bu bir şikâyet değil, konum bilgisi.'],
    [
      ['Manzara buradan daha güzel.', 'b', 2],
      ['Uçak sağlam, önemli olan o.', 'c', 3],
      ['Bir dahakine sen tarif et.', 'd', 4],
    ],
  ],
  b: [['Tarla sahibi de öyle mi düşünüyor?'], []],
  c: [['Doğru. İyi iniş, yürüyerek çıkılan iniştir. Harika iniş, uçağın da kullanılabildiği iniştir.'], []],
  d: [['Tamam. "Gri ve uzun olan yere in." İlk talimatım bu.'], []],
});
TELK('pist2', 'dede', 'pistDisi', {
  a: [
    ['TARLAYA İNMİŞSİN', 'İNEK VAR MIYDI'],
    [
      ['Bir tane vardı, bakıştık.', 'b', 4],
      ['Yoktu baba, boştu.', 'c', 2],
      ['Sen nereden biliyorsun?', 'd', 2],
    ],
  ],
  b: [['BEN SANA DEDİM. İNEK SAKİNDİR. SAKİN PİLOTU SEVER.'], []],
  c: [['YAZIK. İNEKLİ OLSA GAZETEYE ÇIKARDIN.'], []],
  d: [['TARLA HASAN AĞABEYİN ESKİ TARLASI. ARADI, "UÇAĞIN VAR" DEDİ.'], []],
});

// ---------- kaza
TELK('kaza1', 'nazli', 'kaza', {
  a: [
    ['HASAN', 'İyi misin?!', 'Cevap ver hemen'],
    [
      ['İyiyim canım, burnum bile kanamadı.', 'b', 5],
      ['Ben sağlamım, uçak biraz yorgun.', 'c', 3],
      ['Yürüyerek çıktım, seni arayacağım.', 'd', 6],
    ],
  ],
  b: [['Dizlerim çözüldü burada. Çok şükür. Eve gel, sadece eve gel.'], [['Geliyorum. Çay koy.', 'e', 5], ['Çocuklara söyleme.', 'f', 2], ['Seni de korkuttum, affet.', 'e', 6]]],
  c: [['Uçak metal, yenisi olur. Senin yenin yok. Anladın mı?'], [['Anladım canım.', 'e', 5], ['Yedeğim dört Cihangir.', 'g', 3], ['Çocuklar gördü mü?', 'f', 2]]],
  d: [['Ara. Sesini duymadan inanmam.'], []],
  e: [['Çay kaynıyor. Yanına ne istersen, bugün diyet yok.'], []],
  f: [['Geç kaldın, hepsi ekranın başındaydı. Küçük olan "babam zıpladı" diyor, bırak öyle bilsin.'], []],
  g: [['Güldürme beni ağlarken. Gel hadi.'], []],
});
TELK('kaza2', 'ailem', 'kaza', {
  a: [
    ['bc>baba iyi misin?!', 'defne>BABA', 'oc>baba cevap yaz lütfen', 'kc>BABACIĞIM', 'anne>Yavrum ses ver'],
    [
      ['Hepiniz sakin olun, turp gibiyim.', 'b', 5],
      ['Buradayım! Sizi bırakır mıyım?', 'c', 6],
      ['İyiyim. Şapkam biraz ezildi.', 'd', 4],
    ],
  ],
  b: [['anne>Şükürler olsun. Turp de ye, iyi gelir.', 'kc>TURP SEVMİYORUM AMA SEVİNDİM', 'nazli>Tamam çocuklar, babanız iyi. Herkes bir bardak su içsin.'], []],
  c: [['defne>Ağladım ama azıcık. Resmini çizdim, sarılıyoruz.', 'defne>!foto c_kalp|'], []],
  d: [['dede>ŞAPKA BENDE VAR. ASKERLİKTEN. SANA GÖNDERİYORUM.', 'bc>offf yüreğim ağzıma geldi'], []],
});
TELK('kaza3', 'kemal', 'kaza', {
  a: [
    ['Abi iyi misin?', 'Uçağı boşver, sen iyi misin?'],
    [
      ['İyiyim kardeşim. Uçak sana emanet.', 'b', 5],
      ['Sigorta ne diyor?', 'c', 1],
      ['Biraz utandım açıkçası.', 'd', 5],
    ],
  ],
  b: [['Sen iyiysen gerisi vida. Yenisini hangara çektim, anahtarı üstünde.'], []],
  c: [['Sigortacı önce "yine mi" dedi, sonra seni sordu. Herkes seni soruyor.'], []],
  d: [['Utanma. Dünyanın en iyi pilotları da en az bir kere "ben iyiyim" demek zorunda kaldı.'], []],
});
TELK('kaza4', 'kc', 'kaza', {
  a: [
    ['BABA CANIN ACIDI MI', 'BENDE DİNOZORLU YARA BANDI VAR'],
    [
      ['Acımadı ama yara bandı isterim.', 'b', 6],
      ['Hangi dinozor?', 'c', 5],
      ['Sana sarılınca geçecek.', 'd', 6],
    ],
  ],
  b: [['SANA İKİ TANE AYIRDIM. BİRİ UÇAĞA'], []],
  c: [['T-REX. EN GÜÇLÜSÜ. KOLU KISA AMA KALBİ BÜYÜK'], []],
  d: [['KAPIDA BEKLİYORUM. ÇORAPSIZ. KOŞARIM'], []],
});

// ---------- görev, para, yeni uçak
TELK('gorev1', 'ailem', 'gorev', {
  a: [
    ['nazli>Görev tamammış: {gorev} 🎖️', 'bc>babam yine yaptı yapacağını', 'oc>kutlama yemeği şart'],
    [
      ['Kutlama yemeği tamam!', 'b', 4, { soz: 'aksam' }],
      ['Ekip işiydi, siz olmasanız olmazdı.', 'c', 4],
      ['Madalyayı buzdolabına asarız.', 'd', 3],
    ],
  ],
  b: [['oc>yemek dedi. şahitsiniz', 'nazli>Ben de duydum. Sofra 19.00.'], []],
  c: [['kc>BEN NE YAPTIM', 'bc>sen ekrana bağırdın, moral destekti', 'dede>BEN DE BAĞIRDIM'], []],
  d: [['defne>Buzdolabında yer kalmadı. İkinci buzdolabı alalım.', 'anne>Bodrumda eskisi var.'], []],
});
TELK('gorev2', 'dede', 'gorev', {
  a: [
    ['GÖREV BİTMİŞ', 'KAHVEDE ANLATTIM', 'BİRAZ BÜYÜTTÜM'],
    [
      ['Ne kadar büyüttün baba?', 'b', 4],
      ['Anlat baba, senin de emeğin var.', 'c', 5],
      ['Aman baba, sır onlar.', 'd', 2],
    ],
  ],
  b: [['ÜÇ KİŞİ KURTARDIN DEDİM. BEŞ OLDU. AKŞAMA ON OLUR.'], []],
  c: [['ÇAYLAR BENDEN OLDU. PİLOT BABASI OLMAK MASRAFLI.'], []],
  d: [['KAHVEDE SIR DURMAZ. AMA İSMİNİ SÖYLEMEDİM, "OĞLUM" DEDİM.'], []],
});
TELK('gorev3', 'bc', 'gorev', {
  a: [
    ['baba {gorev} görevini bitirmişsin', 'bi soru: bu görevlerden bana da düşer mi'],
    [
      ['Senin görevin odanı toplamak.', 'b', 0],
      ['Yardımcı pilot koltuğu senin.', 'c', 6],
      ['Önce ehliyet, sonra uçak.', 'd', 2],
    ],
  ],
  b: [['o görev imkânsız sınıfında. üç yıldız yetmez'], []],
  c: [['BABA. ekran görüntüsü alıyorum. noter onaylı sayılır'], []],
  d: [['bisikletim var, tekerlek sayısı yakın'], []],
});
TELK('ucak1', 'ailem', 'ucak', {
  a: [
    ['nazli>Hasan, hangarda yeni bir uçak var. {ucak}. Bunu bana ne zaman söyleyecektin?', 'oc>yeni uçak yeni uçak', 'kemal>Ben bir şey bilmiyorum yenge, ben sadece kapıyı açtım.'],
    [
      ['Sürpriz! Hepimiz için aldım.', 'b', 3],
      ['İndirimdeydi.', 'c', 1],
      ['Adını Nazlı koyacağım.', 'd', 7],
    ],
  ],
  b: [['kc>BENİM KOLTUĞUM HANGİSİ', 'efe>Kişi başı koltuk hesabı yapıyorum.', 'nazli>Hepimiz sığıyorsak affettim.'], []],
  c: [['nazli>Uçakta indirim... Ben çamaşır makinesi için iki yıl bekledim Hasan 😄', 'anne>Oğlum makineyi de al.'], []],
  d: [['nazli>...', 'nazli>Tamam, güzel uçak.', 'bc>annem yumuşadı, kaptan usta manevra yaptı'], []],
});
TELK('ucak2', 'kemal', 'ucak', {
  a: [
    ['Abi {ucak} geldi, etrafında üç tur attım. Boyasını yaladım diyeceğim, inanma.', 'Motoru açıp bakayım mı?'],
    [
      ['Bak ama topla geri!', 'b', 3],
      ['Bekle, birlikte bakalım.', 'c', 6],
      ['Sakın dokunma.', 'd', 0],
    ],
  ],
  b: [['Tamam. Bu sefer vida artmayacak. Belki bir tane.'], []],
  c: [['Çocukken radyoyu böyle açmıştık. Hâlâ çalışmıyor ama güzel gündü.'], []],
  d: [['Ellerim arkamda. Sadece bakıyorum. Kokluyorum biraz.'], []],
});
TELK('ucak3', 'kc', 'ucak', {
  a: [
    ['YENİ UÇAK MI ALDIN', 'İSMİ DİNO OLSUN LÜTFEN'],
    [
      ['Tamam, adı Dino.', 'b', 6],
      ['Kardeşlerinle oylama yapın.', 'c', 3],
      ['Dişleri yok ama bunun.', 'd', 4],
    ],
  ],
  b: [['DİNO UÇAĞI!!! HERKESE SÖYLÜYORUM. SINIFA DA'], []],
  c: [['OYLADIK. BEŞ KİŞİ. YEDİ OY ÇIKTI. DİNO KAZANDI'], []],
  d: [['DEFNE ABLAM DİŞ ÇİZER. BOYASI VAR'], []],
});
TELK('para1', 'anne', 'paraAz', {
  a: [
    ['Yavrum paran azalmış, Nazlı’nın sesinden anladım', '!para 600|Yastığın altındaydı, sana kısmetmiş. Kimseye söyleme.'],
    [
      ['Anne olmaz, sen kendine harca.', 'b', 5],
      ['Ellerinden öperim annem.', 'c', 6],
      ['Söz, geri ödeyeceğim.', 'd', 4],
    ],
  ],
  b: [['Ben ne alacağım, örgü ipim var. Sen yakıtını al.'], []],
  c: [['Öp yavrum. Bir de atkını tak, bitiyor yeni ördüğüm.'], []],
  d: [['Ödeme oğlum, pazar gel börek ye, ödeşiriz.'], []],
});
TELK('para2', 'kemal', 'paraAz', {
  a: [
    ['Abi bakiyeyi gördüm, benim cüzdandan ince.', 'Benim sana borcum vardı ya, 2019 yazından.', '!para 350|Döner parası. Faiziyle.'],
    [
      ['Ben onu unutmuştum bile!', 'b', 3],
      ['Faiz az olmuş 😄', 'c', 3],
      ['Sağ ol kardeşim, tam zamanında.', 'd', 5],
    ],
  ],
  b: [['Ben unutmadım abi. Turşusunu fazla koymuştu, hâlâ konuşurum.'], []],
  c: [['Kalanı çay olarak ödenecek, taksitle, 48 bardak.'], []],
  d: [['Kardeş dediğin iniş takımı gibidir abi, yere yaklaşınca açılır.'], []],
});
TELK('para3', 'nazli', 'paraAz', {
  a: [
    ['Hesaba baktım. Bu ay uçaklar biraz fazla yemiş 🙂 Birlikte bir plan yapalım mı?'],
    [
      ['Yapalım. Kısa uçuşlarla toparlarım.', 'b', 5],
      ['Bir görev alıp açığı kapatırım.', 'c', 4],
      ['Ortanca’nın yemek masrafı mı?', 'd', 3],
    ],
  ],
  b: [['Anlaştık. İyi inişlerin primi yüksek, yumuşak koy yeter.'], []],
  c: [['Tamam ama tehlikelisini alma. Ben de kumbarayı saklıyorum, Küçük Cihangir göz koydu.'], []],
  d: [['Bilanço çıkardım: yakıt %40, uçak %40, Ortanca %20.'], []],
});

// ---------- rota seçilince ({yer:dan} eki kendisi uyar)
TELK('rota1', 'nazli', 'rota', {
  a: [
    ['{yer:a} mı gidiyorsun? Dönüşte {hediye} al. Liste yapmıyorum bak, bir tane söyledim.'],
    [
      ['Söz, {hediye} getireceğim.', 'b', 5, { soz: 'hediye' }],
      ['Sen de gel, yer ayırtayım.', 'c', 6],
      ['Bagaj hakkım doldu bile.', 'd', -1],
    ],
  ],
  b: [['Sözüne güveniyorum. Çocuklar güvenmiyor, not aldılar.'], []],
  c: [['Altı çocuğu kime bırakayım? Annene mi, uçağa mı? Bir gün geleceğim ama 😊'], []],
  d: [['Sen kaptansın Hasan, bagaj senin.'], []],
});
TELK('rota2', 'ailem', 'rota', {
  a: [
    ['kc>BABA {yer:a} MI GİDİYOR', 'oc>orada {hediye} meşhurdur. ben araştırdım', 'defne>Bana bir şey alma, küçük bir şey al.', 'anne>Oranın havası çarpar, şapkanı tak.'],
    [
      ['Hepinize {hediye} getiririm.', 'b', 5, { soz: 'hediye' }],
      ['Cihangir ne istiyor?', 'c', 3],
      ['Kendimi getirsem yetmez mi?', 'd', 3],
    ],
  ],
  b: [['oc>benimki iki tane sayılsın', 'nazli>On bir kişilik al canım, sonra bakışıyorlar.'], []],
  c: [['bc>kulaklık', 'oc>{hediye}', 'efe>Oranın deniz seviyesinden yüksekliğini.', 'kc>DİNOZOR', 'dede>SAĞLIK'], []],
  d: [['nazli>Yeter de artar.', 'oc>artmasın, bir de {hediye} olsun'], []],
});
TELK('rota3', 'efe', 'rota', {
  a: [
    ['{yer:a} gidiyorsun. Mesafe {km} kilometre. Yakıtı ben hesapladım, sen de hesapla, karşılaştıralım.'],
    [
      ['Aynı çıktı, tam isabet.', 'b', 5],
      ['Sen kaç buldun?', 'c', 3],
      ['Bilgisayar hesaplıyor onu.', 'd', 0],
    ],
  ],
  b: [['İkimiz de haklıysak evren düzgün çalışıyor demektir.'], []],
  c: [['Yeterli + biraz fazla. Biraz fazla kısmı çok önemli.'], []],
  d: [['Bilgisayarı da biri kontrol etmeli. O biri ben olabilirim.'], []],
});
TELK('rota4', 'anne', 'rota', {
  a: [
    ['{yer:da} teyzenin görümcesi var', 'İner inmez bir ara, ayıp olur'],
    [
      ['Ararım anne, numarasını at.', 'b', 4],
      ['Hangi teyzemin?', 'c', 3],
      ['Orada bir saat kalacağım anne.', 'd', 1],
    ],
  ],
  b: [['Numarası defterde, defter dolapta, dolabın anahtarı sende. Neyse selam söyle havaya.'], []],
  c: [['Hani düğünde halayda ayağına bastığın. O unutmadı.'], []],
  d: [['Bir saatte bir çay içilir, iki börek yenir. Yeter.'], []],
});

// ---------- roket
TELK('roket1', 'kc', 'roketGeri', {
  a: [
    ['BABA ROKET VAR ROKET VAR', 'ON DOKUZ SEKİZ', 'YOK ON DOKUZ DEĞİL. ON. DOKUZ. SEKİZ.'],
    [
      ['Yedi, altı, beş...', 'b', 5],
      ['Kulaklarını kapat!', 'c', 3],
      ['Şahin’i de çağır.', 'd', 4],
    ],
  ],
  b: [['DÖRT ÜÇ İKİ BİRRRRRRR', 'DAHA KALKMADI. BEN HIZLI SAYDIM'], []],
  c: [['KAPATTIM O YÜZDEN BURNUMLA YAZIYORUM vgbnh'], []],
  d: [['O ZATEN MASANIN ÜSTÜNDE. ANNEM İNDİRMEYE ÇALIŞIYOR'], []],
});
TELK('roket2', 'ailem', 'roketKalkti', {
  a: [
    ['efe>Kalktı!!! Saniyede tonlarca yakıt yakıyor!', 'dede>SESİ BENİM ESKİ MOTORU HATIRLATTI', 'nazli>Hasan sen o roketin yanında değilsin değil mi?'],
    [
      ['Yanında değilim, en güzel yerdeyim.', 'b', 3],
      ['Uzaktan izliyorum, muhteşem.', 'c', 4],
      ['Biraz kovalayabilir miyim?', 'd', 1],
    ],
  ],
  b: [['nazli>"En güzel yer" ev demek. Bunu bil yeter.'], []],
  c: [['defne>Çiziyorum!', 'defne>!foto c_roket|Bitti. Sen de içindesin, küçücük.'], []],
  d: [['efe>Hayır. Hızı seninkinin yirmi katı.', 'nazli>Hayır.', 'anne>Hayır oğlum.', 'dede>BİRAZ KOVALASIN'], []],
});
TELK('roket3', 'efe', 'roketUzay', {
  a: [
    ['Uzaya çıktı baba. Yani 100 kilometreyi geçti. Şu an orada hiç ses yok.', 'Ben de sessizlik istiyorum diye odama çekildim, üç Cihangir peşimden geldi.'],
    [
      ['Bir gün sen de çıkarsın.', 'b', 6],
      ['Uzayda ne yerdin?', 'c', 4],
      ['Kardeşlerini de götür.', 'd', 3],
    ],
  ],
  b: [['O zaman sen de uçakla uğurlarsın. Sözleştik. Tarih: 2045, salı.'], []],
  c: [['Tüpte mercimek çorbası. Limonu ayrı tüpte.'], []],
  d: [['Kardeşlerimden uzaklaşmak için gidiyorum baba.'], []],
});

// ---------- verilen sözler
TELK('soz1', 'nazli', 'sozTuttu:aksam', {
  a: [
    ['Dediğin gibi yetiştin. Sofrada yerin hazır, sandalyeni Yusuf ısıtıyor.'],
    [
      ['Söz verdim mi tutarım.', 'b', 5],
      ['Ellerimi yıkayıp geliyorum.', 'c', 4],
      ['Kaç tabak var masada?', 'd', 3],
    ],
  ],
  b: [['Biliyorum. O yüzden on yedi yıldır yemek saatini sana soruyorum.'], []],
  c: [['Yağ lekesiyle geçen seferki havlu hâlâ matemde.'], []],
  d: [['On bir. Ortanca iki tane koydu, on iki.'], []],
});
TELK('soz2', 'kc', 'sozTuttu:elsalla', {
  a: [
    ['BABA SÖZÜNÜ TUTTUN GÖRDÜM!!!', '!foto c_baba|BUNU YAPTIK. DEFNE ÇİZDİ BEN BOYADIM. ELİM DE BOYANDI'],
    [
      ['Bu kokpite asılacak!', 'b', 6],
      ['Yarın yine sallarım.', 'c', 5],
      ['Elini yıkadın mı?', 'd', 2],
    ],
  ],
  b: [['HERKES GÖRÜR DEĞİL Mİ. YOLCULAR DA. BULUTLAR DA'], []],
  c: [['HER GÜN SALLA. BALKONDA BANA AİT YER VAR'], []],
  d: [['YIKADIM. MUSLUK ŞİMDİ MAVİ'], []],
});
TELK('soz3', 'ailem', 'sozTuttu:hediye', {
  a: [
    ['nazli>{hediye} gelmiş!! Sözünü tuttun kaptan 💛', 'oc>teşekkürler baba. bitti', 'nazli>Nasıl bitti?!'],
    [
      ['Bir dahakine iki paket.', 'b', 4],
      ['Ortanca’ya kilit takalım.', 'c', 3],
      ['Dede tattı mı?', 'd', 4],
    ],
  ],
  b: [['oc>üç', 'efe>Tüketim hızına göre dört daha güvenli.'], []],
  c: [['bc>buzdolabına kilit var zaten, şifresini 2 dakikada çözdü'], []],
  d: [['dede>TATTIM. BİZİM ZAMANIMIZDA DAHA BÜYÜKTÜ. AMA GÜZEL.'], []],
});
TELK('soz4', 'nazli', 'sozBozdu', {
  a: [
    ['Söz vermiştin ama olsun, önemli olan sağ salim olman.', 'Tabağını fırına koydum, üstünü kapattım.'],
    [
      ['Telafi edeceğim, söz.', 'b', 4],
      ['Sen bir tanesin.', 'c', 6],
      ['Ne vardı yemekte?', 'd', 1],
    ],
  ],
  b: [['Telafi listesi: çiçek, bulaşık, hikâye saati. Üçü de bu akşam.'], []],
  c: [['Biliyorum. Çabuk gel, tekim diye çok bekletme.'], []],
  d: [['Vardı. Geçmiş zaman kullan, Ortanca evde.'], []],
});

// ---------- günün saatleri
TELK('sabah1', 'nazli', 'sabah', {
  a: [
    ['Günaydın kaptanım ☀️ Kahvaltıda altı yumurta kırıldı, ikisi yerde.'],
    [
      ['Yerdekiler kimin eseri?', 'b', 3],
      ['Günaydın hayatım.', 'c', 5],
      ['Bana da kaldı mı?', 'd', 2],
    ],
  ],
  b: [['Sordum: "Cihangir yaptı" dediler. Dördü birden.'], []],
  c: [['Sesini duyamadım ama böyle yazınca duyuyorum.'], []],
  d: [['Kaldı, zeytin çekirdeği şeklinde.'], []],
});
TELK('sabah2', 'ailem', 'sabah', {
  a: [
    ['dede>GÜNAYDIN', 'anne>Günaydın yavrularım, hava serin.', 'bc>günaydın ama ben uyuyorum', 'dede>GÜNAYDIN CİHANGİR'],
    [
      ['Günaydın aile!', 'b', 3],
      ['Büyük Cihangir, okul saati!', 'c', 1],
      ['Kim kahvaltı hazırlıyor?', 'd', 2],
    ],
  ],
  b: [['kc>GÜNAYDIN', 'efe>Günaydın. Güneş aslında doğmadı, biz döndük.', 'defne>Şahin her sabah aynı şeyi söylüyor.'], []],
  c: [['bc>beş dakika', 'nazli>O beş dakika kırk dakika önce başladı.'], []],
  d: [['oc>ben kontrol ettim, hazırlanmış. artık hazır değil'], []],
});
TELK('ogle1', 'oc', 'ogle', {
  a: [
    ['baba okul yemeğinde brokoli çıktı', 'bana biraz harçlık atar mısın, tost acil durumu var'],
    [
      ['Al bakalım, 100 lira.', 'b', 6, { para: -100 }],
      ['Brokoliyi ye, sonra konuşalım.', 'c', -1],
      ['Kaç tost lazım?', 'd', 3],
    ],
  ],
  b: [['paraaa geldi', 'baba sen uçan bir bankasın'], []],
  c: [['yedim. arkadaşımın brokolisini de yedim. hâlâ açım'], []],
  d: [['iki. biri şimdi, biri "yolda yerim" tostu'], [['Tamam, iki tost parası.', 'b', 6, { para: -150 }], ['Bir tane yeter.', 'e', 1, { para: -60 }], ['Param bitti, annene sor.', 'f', 0]]],
  e: [['tamam. ikiye bölerim, iki tost olur. matematik'], []],
  f: [['annem "babana sor" dedi. babam "annene sor" dedi. tost ortada kaldı'], []],
});
TELK('ogle2', 'defne', 'ogle', {
  a: [
    ['Öğretmen "babanızın mesleğini anlatın" dedi. Ben "bulutların üstünde çalışıyor" yazdım.', 'Yanımdaki çocuk "benim babam altında çalışıyor" yazdı.'],
    [
      ['Ne güzel anlatmışsın!', 'b', 5],
      ['Öğretmen kaç verdi?', 'c', 2],
      ['Resmini de çizseydin.', 'd', 4],
    ],
  ],
  b: [['Sınıfa okudum. Sonunda alkış oldu, ben eğilmedim ama eğilebilirdim.'], []],
  c: [['Yıldız verdi. Üç tane. Senin inişler gibi.'], []],
  d: [['!foto c_kedi|Çizdim ama kedi de istedi, sonra kedi oldu.'], []],
});
TELK('ogle3', 'efe', 'ogle', {
  a: [
    ['Matematik ödevi yardımı lazım: Bir uçak saatte 800 km giderse 400 km’yi kaç dakikada gider?', 'Cevabı biliyorum, seni deniyorum.'],
    [
      ['30 dakika.', 'b', 5],
      ['Rüzgâra bağlı.', 'c', 4],
      ['Hesap makinesi nerede?', 'd', 1],
    ],
  ],
  b: [['Doğru! Tebrikler, bu ödevi birlikte yaptık sayılır. İmzanı atıyorum.'], []],
  c: [['Öğretmen bunu kabul etmez ama ben ediyorum. Bonus 5 puan.'], []],
  d: [['Kaptan!? Yolculara bunu söyleme lütfen.'], []],
});
TELK('aksam1', 'nazli', 'aksam', {
  a: [
    ['Akşama karnıyarık var. Yetişecek misin?', '!foto sofra|Tabağın soldaki.'],
    [
      ['Yetişeceğim, söz.', 'b', 5, { soz: 'aksam' }],
      ['Biraz gecikirim, ayır bana.', 'c', 1],
      ['Kokusunu kokpitten aldım.', 'd', 5],
    ],
  ],
  b: [['Tamam kaptan. Rötar yaparsan Ortanca koltuğunu devralır.'], []],
  c: [['Ayırdım ve üstüne isim yazdım. Yine de garanti veremiyorum.'], []],
  d: [['Pencereyi açık tuttum, rüzgâr senden yanaymış.'], []],
});
TELK('aksam2', 'bc', 'aksam', {
  a: [
    ['baba şimdi sakin ol', 'karne geldi', '!foto karne|matematiğe bakma'],
    [
      ['Matematiğe baktım.', 'b', 0],
      ['Fen 100, helal olsun!', 'c', 5],
      ['Uçak çizme dersi mi var?', 'd', 3],
    ],
  ],
  b: [['ya bakma dedim. 58 ama gelişiyor, geçen 41’di'], [['O zaman %41 artış var, aferin.', 'e', 6], ['Hafta sonu birlikte çalışırız.', 'f', 5], ['Bunu kim gülen yüzlü yaptı?', 'd', 2]]],
  c: [['işte baba budur. önce iyiyi görüyor'], []],
  d: [['onu Defne ekledi. ama not doğru'], []],
  e: [['baba sen bana matematik mi yaptın şu an. doğru üstelik'], []],
  f: [['tamam ama öğretmen sensen teneffüs uzun olsun'], []],
});
TELK('aksam3', 'kc', 'aksam', {
  a: [
    ['BABA BUGÜN DİŞİM DÜŞTÜ', 'ÖNDEKİ', 'ŞİMDİ S DİYEMİYORUM AMA YAZABİLİYORUM SSSS'],
    [
      ['Yastığının altına koy!', 'b', 5, { para: -50 }],
      ['Büyüyorsun aslanım.', 'c', 5],
      ['Ortanca yutmasın dikkat.', 'd', 4],
    ],
  ],
  b: [['DİŞ PERİSİ UÇAKLA MI GELİYOR. SEN Mİ GETİRİYORSUN ONU'], []],
  c: [['EVET BUGÜN KAPININ KOLUNA DA YETİŞTİM'], []],
  d: [['HAHAHA ABİM "ONU YEMEM" DEDİ. BİRAZ DÜŞÜNDÜ AMA'], []],
});
TELK('aksam4', 'cihan', 'aksam', {
  a: [
    ['bc>baba acil karar: televizyonun kumandası kimin', 'oc>benim', 'efe>Dakikaya bölünmesini öneriyorum.', 'kc>DİNOZOR BELGESELİ'],
    [
      ['Cihangir’in olsun.', 'b', 5],
      ['Televizyonu kapatın, ders.', 'c', -2],
      ['Dinozor belgeseli, hepiniz.', 'd', 3],
    ],
  ],
  b: [['bc>sağ ol baba', 'oc>sağ ol baba', 'efe>Teşekkürler baba.', 'kc>SAĞ OL BABA', 'dede>SAĞ OL OĞLUM. HABERLERİ AÇIYORUM.'], []],
  c: [['bc>grup sessize alındı', 'dede>BEN DERS ÇALIŞMAM'], []],
  d: [['kc>YAŞASIIIN', 'oc>itiraf ediyorum, belgesel güzelmiş', 'efe>Bu T-Rex’in boyu yanlış.'], []],
});
TELK('aksam5', 'yusuf', 'aksam', {
  a: [
    ['!ses 5|Baba masal anlat. Uçak uyuyo mu? Uçağın yatağı nerde?'],
    [
      ['Hangarda uyuyor, üstüne örtü örttüm.', 'b', 6],
      ['Uçak esniyor bak: aaaah.', 'c', 5],
      ['Sen uyursan o da uyur.', 'd', 5],
    ],
  ],
  b: [['!ses 4|İyi geceler uçak. Işığını kapat. Karanlıkta korkmasın ama.'], []],
  c: [['!ses 4|Aaaah. Ben de aaaah yaptım. Uykum geldi.'], []],
  d: [['!ses 3|Tamam. Gözümü kapattım. Baba kapattım!'], []],
});
TELK('geceev1', 'nazli', 'geceev', {
  a: [
    ['Hâlâ uyanık mısın? Yarın erken kalkacaksın.'],
    [
      ['Yatıyorum, iyi geceler canım.', 'b', 4],
      ['Uçağa son bir kez bakıp geliyorum.', 'c', 2],
      ['Seni düşünüyordum.', 'd', 6],
    ],
  ],
  b: [['İyi geceler. Alarmı ben kurdum, senin alarmın motor sesi, komşular şikâyetçi.'], []],
  c: [['Uçak kaçmıyor Hasan. Yatak da kaçmıyor ama battaniye kaçar.'], []],
  d: [['Bu saatte böyle mesaj atarsan yarın kahvaltıda sucuk var demektir.'], []],
});
TELK('geceev2', 'dede', 'geceev', {
  a: [
    ['OĞLUM UYUDUN MU', 'BEN UYUYAMADIM. BU TELEFON NEDEN SAATİ İKİ KERE GÖSTERİYOR'],
    [
      ['Biri kilit ekranı baba.', 'b', 3],
      ['Biri doğru, biri yedek.', 'c', 5],
      ['Yat artık baba, geç oldu.', 'd', 1],
    ],
  ],
  b: [['KİLİTLEDİM ZATEN KAPIYI.'], []],
  c: [['MANTIKLI. UÇAKTA DA ÖYLEYDİ.'], []],
  d: [['SEN YAT, BEN NÖBETTEYİM.'], []],
});

// ---------- herhangi bir zaman
TELK('gun1', 'cihan', 'gun', {
  a: [
    ['bc>baba market alışverişine kim gidecek', 'oc>annem "Cihangir gitsin" dedi', 'efe>Dolayısıyla dördümüz de gidemiyoruz, çünkü belirsiz.'],
    [
      ['Cihangir gitsin.', 'b', 4],
      ['Hepiniz gidin.', 'c', 3],
      ['Küçük hariç, trafik var.', 'd', 2],
    ],
  ],
  b: [['bc>baba sen de mi', 'kc>BEN GİTTİM BİLE. AYAKKABISIZ. GERİ GELDİM', 'dede>BEN DE GİYİNDİM'], []],
  c: [['oc>dört Cihangir bir markette. kasiyer isim sorunca olay olacak', 'efe>Sadakat kartı da tek isim. Puanlar uçar.'], []],
  d: [['kc>BEN DE BÜYÜĞÜM. KAPININ KOLUNA YETİŞİYORUM', 'bc>tamam gel, elimi tut'], []],
});
TELK('gun2', 'defne', 'gun', {
  a: [
    ['Baba evde adil olmayan bir durum var.', '"Cihangir!" deyince dört kişi koşuyor, "Defne!" deyince bütün iş bana kalıyor.'],
    [
      ['Haklısın, sana da Cihangir diyelim.', 'b', 4],
      ['Çünkü en güvendiğimiz sensin.', 'c', 6],
      ['Bugün izinlisin.', 'd', 6],
    ],
  ],
  b: [['Hayır!! Kalabalıklaşmasın. Tamam, Defne kalsın.'], []],
  c: [['Bu cevabı anneme gösteriyorum, maaş isteyeceğim.'], []],
  d: [['İzin belgesini imzalar mısın? Çizdim, altta imza yeri var.'], []],
});
TELK('gun3', 'efe', 'gun', {
  a: [
    ['!foto robot|Robot bitti! Adı Kaptan. Çay taşıyor ama merdiveni bilmiyor.', 'Pil parası için yatırımcı arıyorum.'],
    [
      ['Yatırımcı oldum, 200 lira.', 'b', 6, { para: -200 }],
      ['Önce demo isterim.', 'c', 3],
      ['Eski kumandanın pilini al.', 'd', 2],
    ],
  ],
  b: [['Şirketin %10’u senin. İlk kâr payın: bir bardak çay (ılık).'], []],
  c: [['Demo: Dedeye çay götürdü. Dede "BU KİM" dedi. Başarılı sayıyorum.'], []],
  d: [['Aldım. Şimdi televizyon açılmıyor ama robot dans ediyor. Kabul edilebilir kayıp.'], []],
});
TELK('gun4', 'anne', 'gun', {
  a: [
    ['!foto orgu|Uçağa kazak ördüm', 'Burnu üşür diye. Ölçüyü göz kararı aldım'],
    [
      ['Uçak bayıldı anne, tam oldu.', 'b', 6],
      ['Anne uçağın boyu on bir metre...', 'c', 3],
      ['Bana da örer misin?', 'd', 5],
    ],
  ],
  b: [['Yıkarken otuz derece. Çekerse kanatlar sığmaz.'], []],
  c: [['Olsun, on iki yumak daha aldım. Kışa yetişir.'], []],
  d: [['Seninkinin kolu bitti, uçak araya girdi. Sırada sen varsın.'], []],
});
TELK('gun5', 'dede', 'gun', {
  a: [
    ['!ses 7|Alo. Alo? Bu alet çalışıyor mu? Hanım bu kırmızı yanıyor. Alo Hasan. Bir şey diyecektim. Unuttum. Kapatıyorum. Nasıl kapanıyor bu?'],
    [
      ['Hatırlayınca yine ara baba.', 'b', 4],
      ['Çok güzel bir konuşmaydı 😄', 'c', 4],
      ['Parmağını çekince kapanır.', 'd', 2],
    ],
  ],
  b: [['HATIRLADIM. SENİ ÖZLEDİK DİYECEKTİM.'], []],
  c: [['TEŞEKKÜR EDERİM. ASKERDE TELSİZCİYDİM.'], []],
  d: [['ÇEKTİM. ŞİMDİ DE FOTOĞRAF ÇEKTİ. TAVAN ÇIKTI.'], []],
});
TELK('gun6', 'kemal', 'gun', {
  a: [
    ['Abi bir fikrim var, dinle: hangarın çatısına çay ocağı.', 'Müşteri: pilotlar. Rakip: yok. Sermaye: sen 😄'],
    [
      ['Çay ucuz olacaksa varım.', 'b', 4],
      ['Geçen fikrin uçan mangaldı.', 'c', 2],
      ['Küçük bir destek, 150 lira.', 'd', 5, { para: -150 }],
    ],
  ],
  b: [['Abiye bedava, kaptana yarı fiyat. İkisi de sensin, hesap karıştı.'], []],
  c: [['Uçan mangal teknik olarak çalıştı. İnmesi sorun oldu.'], []],
  d: [['Ortak! Tabelayı yazdırıyorum: "Rötar Çay Evi".'], []],
});
TELK('gun7', 'nazli', 'gun', {
  a: [
    ['Küçük bir soru: Evlilik yıl dönümümüz ne zaman?', 'Bakmadan söyle.'],
    [
      ['Hatırlıyorum tabii, çiçek yolda.', 'b', 6, { para: -200 }],
      ['Güneşli bir gündü, sen gülüyordun.', 'c', 5],
      ['Bir dakika, uçuş defterine bakıyorum.', 'd', 0],
    ],
  ],
  b: [['Çiçek gerçekten geldi mi? Kapı çaldı... Hasan!! 💐'], []],
  c: [['Yağmur yağıyordu ama cevap güzel, kabul.'], []],
  d: [['Uçuş defterinde yazıyor mu? ... Yazıyormuş, "en önemli kalkış" demişsin. Ağlattın beni.'], []],
});
TELK('gun8', 'bc', 'gun', {
  a: [
    ['baba ben karar verdim', 'pilot olacağım. ya da oyun yapımcısı. ya da ikisi: uçarken oyun yaparım'],
    [
      ['Hangisi olursan arkandayım.', 'b', 6],
      ['Önce matematik 58.', 'c', 0],
      ['Uçarken oyun olmaz, trafik var.', 'd', 2],
    ],
  ],
  b: [['baba ya duygusallaştım. odamı toplayacağım. yarın'], []],
  c: [['onu herkes hatırlıyor da 100’leri kimse hatırlamıyor'], []],
  d: [['otopilot var ya. ... tamam sustum yine'], []],
});
TELK('gun9', 'ailem', 'gun', {
  a: [
    ['anne>Pazar günü hepiniz bizdesiniz. Börek açıyorum.', 'oc>kaç tepsi', 'anne>Üç.', 'oc>babaanne sen bizi hiç tanımamışsın'],
    [
      ['Pazar oradayız, söz anne.', 'b', 5],
      ['Uçakla mı gelelim?', 'c', 3],
      ['Ortanca’ya ayrı tepsi.', 'd', 4],
    ],
  ],
  b: [['anne>Beşe çıkardım. Ispanaklı da var.', 'dede>BEN SEDİRİ BOŞALTTIM. SONRA YATTIM.'], []],
  c: [['dede>TARLA BOŞ. İNEĞİ ÇEKTİM.', 'nazli>Arabayla geliyoruz baba, inek kalsın.'], []],
  d: [['oc>teşekkürler baba. kişiye özel tepsi. duygulandım', 'defne>Resmini çizeceğim: "Tepsi ve Abim".'], []],
});
TELK('gun10', 'yusuf', 'gun', {
  a: [
    ['!foto c_yusuf|', '!ses 4|Baba bunu ben yaptım! Bu uçak. Bu sen. Bu da patates.'],
    [
      ['Patatesi hemen tanıdım!', 'b', 6],
      ['En güzel uçak bu.', 'c', 6],
      ['Ben hangisiyim?', 'd', 4],
    ],
  ],
  b: [['!ses 3|Hihihi. Patates pilot!'], []],
  c: [['!ses 3|Biliyom. Bi tane daha yapıcam. Duvara.'], []],
  d: [['!ses 3|Kırmızı! Yok mavi. Yok sen patatesin.'], []],
});
TELK('gun11', 'kc', 'gun', {
  a: [
    ['BABA BİR ŞEY SORACAM', 'KUŞLAR SANA KIZIYOR MU'],
    [
      ['Hayır, yol veriyoruz birbirimize.', 'b', 5],
      ['Bir martı bana simit sordu.', 'c', 5],
      ['Neden kızsınlar?', 'd', 3],
    ],
  ],
  b: [['TRAFİK IŞIĞI VAR MI ORADA. KIRMIZI BULUT DUR DEMEK Mİ'], []],
  c: [['VERDİN Mİ!!! VERMEDİYSEN PEŞİNDEN GELİR'], []],
  d: [['ÇÜNKÜ SEN KANAT ÇIRPMIYORSUN. HİLE'], []],
});
TELK('gun12', 'defne', 'gun', {
  a: [
    ['Uçağının yanına resim yapmak için izin istiyorum. Çizimi hazır.', '!foto c_kalp|Küçük duracak, ama herkes görecek.'],
    [
      ['İzin verildi, kuyruğa çiz.', 'b', 6],
      ['Boya parası benden, 100 lira.', 'c', 6, { para: -100 }],
      ['Kemal amcanla konuş.', 'd', 1],
    ],
  ],
  b: [['Kuyruk en iyi yer. Uzaktan "bu kimin babası" diyecekler.'], []],
  c: [['Simli de alabilir miyim? Aldım bile. Teşekkürler!'], []],
  d: [['Konuştum. "Abim ne derse o" dedi. Yine sana geldik.'], []],
});
TELK('gun13', 'oc', 'gun', {
  a: [
    ['!foto top|baba maçta gol attım!!!', 'yalnız kendi kaleme. ama çok güzeldi'],
    [
      ['Gol goldür, tebrikler!', 'b', 5],
      ['Yön duygun kimden acaba?', 'c', 3],
      ['Bir dahakine ben de geleceğim.', 'd', 6],
    ],
  ],
  b: [['kaleci de öyle dedi. bizim kaleci. ağlayarak'], []],
  c: [['senden baba. geçen pistin yanına inmişsin, Şahin anlattı'], []],
  d: [['gerçekten mi? pilot şapkanla gel, hakem korksun'], []],
});
TELK('gun14', 'bc', 'gun', {
  a: [
    ['baba konser bileti çıkmış, gitar da var', '!foto gitar|azıcık harçlık avansı alsam? matematiği 70 yaparım'],
    [
      ['70 sözü karşılığında, 200 lira.', 'b', 6, { para: -200 }],
      ['Önce 70, sonra konser.', 'c', 1],
      ['Bana da bilet al.', 'd', 4],
    ],
  ],
  b: [['ANLAŞMA. baba sen varya. neyse çok duygusal olmayayım'], []],
  c: [['mantıklı ve acımasız. tam kaptan kararı'], []],
  d: [['baba en önde duracağız ama? kulak tıkacın var zaten, iş ekipmanı'], []],
});
TELK('gun15', 'dede', 'gun', {
  a: [
    ['TORUNLARIN HEPSİNE BENİM ADIMI KOYDUNUZ', 'SAĞ OLUN AMA EVDE SESLENİNCE ÇOK KALABALIK OLUYOR'],
    [
      ['Senin gibi olsunlar diye baba.', 'b', 6],
      ['Dördüncüde alışkanlık oldu.', 'c', 4],
      ['Sen seslenince beş kişi oluyor.', 'd', 4],
    ],
  ],
  b: [['BENİM GİBİ OLDULAR. HEPSİ KUMANDAYI SAKLIYOR.'], []],
  c: [['YUSUF’U GÖRÜNCE ŞAŞIRDIM. "BU KİM" DEDİM. YUSUF’MUŞ.'], []],
  d: [['EVET. DÜN KENDİME SESLENDİM, ÇAY GELDİ.'], []],
});
TELK('gun16', 'nazli', 'gun', {
  a: [
    ['Banyoda su damlatıyor. "Yarın bakarım" dediğin günden beri 14 gün geçti.', 'Uçağa bir günde kanat takıyorsun.'],
    [
      ['Bugün bakıyorum, söz.', 'b', 4],
      ['Kemal’i göndereyim.', 'c', 1],
      ['Musluğa motor takayım mı?', 'd', 3],
    ],
  ],
  b: [['Anahtar takımını kapıya koydum. Musluk seni bekliyor, ben de.'], []],
  c: [['Kemal geldi. Şimdi mutfaktan da damlıyor.'], []],
  d: [['Güldüm ama hâlâ damlıyor Hasan. Şıp. Şıp.'], []],
});
TELK('gun17', 'ailem', 'gun', {
  a: [
    ['oc>arkadaşlar buzdolabındaki kek kimin', 'nazli>Yarınki veli toplantısının.', 'oc>...', 'nazli>Cihangir?', 'bc>ben değilim', 'efe>Ben değilim.', 'kc>BEN DE DEĞİLİM AMA GÜZELMİŞ'],
    [
      ['Toplantıya baklava alırım.', 'b', 6, { para: -200 }],
      ['Kim yediyse yenisini yapsın.', 'c', 2],
      ['Bana da bir dilim kaldı mı?', 'd', 1],
    ],
  ],
  b: [['nazli>Kurtarıcım. Bu sefer kilitli kutu da al.', 'oc>kilitli kutu demeseydin baba'], []],
  c: [['oc>yaptım. un nerede bitiyor mutfak nerede başlıyor bilmiyorum', 'nazli>Kimse kıpırdamasın, geliyorum.'], []],
  d: [['nazli>Hasan!', 'dede>TABAKTA KIRINTI VAR. ONU YEDİM.'], []],
});
TELK('gun18', 'kemal', 'gun', {
  a: [
    ['!foto motor|Şu güzelliğe bak abi. Her palayı tek tek sildim. Kendi evimin camını böyle silmedim.'],
    [
      ['Ellerine sağlık usta.', 'b', 5],
      ['Yenge cam meselesini duymasın.', 'c', 4],
      ['Kaç pala var, saydın mı?', 'd', 3],
    ],
  ],
  b: [['Usta dedin ya, bugünkü yorgunluk uçtu.'], []],
  c: [['Duydu. Şu an elimde gazete kâğıdı ve sirke var.'], []],
  d: [['24. İki kere saydım, birincide 23 çıktı, üç gün uyuyamadım.'], []],
});
TELK('gun19', 'anne', 'gun', {
  a: [
    ['Oğlum bu WhatsApp’tan sarma gönderebiliyor muyum'],
    [
      ['Fotoğrafı bile acıktırır anne.', 'b', 5],
      ['Keşke anne, keşke.', 'c', 5],
      ['Kemal’le gönder, yemeden getirsin.', 'd', 3],
    ],
  ],
  b: [['Çektim ama ocağın resmi çıktı. Olsun, sıcaklığını gönderdim.'], []],
  c: [['O zaman niye herkes telefona bakıyor, ne işe yarıyor bu'], []],
  d: [['Kemal’e kırk tane verdim. Otuz bir dedi. Dudağında yağ vardı.'], []],
});
TELK(
  'dogum1',
  'ailem',
  'gun',
  {
    a: [
      ['kc>ŞŞŞT BABAYA SÖYLEMEYİN', 'defne>Cihangir bu grupta babam var!!', 'kc>AAA', 'bc>efsane sürpriz oldu', 'nazli>Neyse... İyi ki doğdun Hasan 🎂', 'nazli>!foto pasta|'],
      [
        ['Hiçbir şey görmedim, çok şaşırdım!', 'b', 7],
        ['Kaç mum var, saymayın sakın.', 'c', 5],
        ['En güzel hediye sizsiniz.', 'd', 7],
      ],
    ],
    b: [['kc>GERÇEKTEN ŞAŞIRDI!!!', 'efe>Babam oyunculukta 9 puan.', 'dede>!para 400|DOĞUM GÜNÜ HAKKIN. KUTLU OLSUN.'], []],
    c: [['efe>Saydım. Yangın söndürücüyü de saydım.', 'anne>!para 400|Yavrum seni doğurduğum gün kar yağıyordu.'], []],
    d: [['nazli>Duygusallaşmayın, pasta eriyor.', 'oc>eriyen kısmı ben hallederim', 'kemal>!para 400|Mum parası abi. Şaka, seviyoruz seni.'], []],
  },
  { bir: 1, en: 4 },
);

// ---------- sevgi eşikleri
TELK('sevgi1', 'nazli', 'sevgi', {
  a: [['Bugün düşündüm de, gökte bile olsan evde gibisin. İyi ki varsın.', '!para 300|Kumbaradan. Kendine bir kahve al, bardağı büyük olsun.'], [['Sen olmasan inecek yerim olmazdı.', 'b', 5], ['Kahveyi ikimiz içelim.', 'c', 5], ['Bunu telsizden bütün kuleye okuyacağım.', 'b', 4]]],
  b: [['Tamam. Bu cümleyi çerçeveletiyorum.'], []],
  c: [['Akşam balkonda. Çocuklar uyuyunca. Yani hiçbir zaman. Yine de bekliyorum 😄'], []],
});
TELK('sevgi2', 'cihan', 'sevgi', {
  a: [['bc>baba toplantı yaptık', 'efe>Oy birliğiyle: Yılın Babası.', 'oc>rakip yoktu ama yine de', 'kc>KUPA YAPTIK. KUPA BARDAK. ANNEMİN BARDAĞI', 'dede>!para 300|KUPANIN İÇİ BOŞ OLMASIN'], [['Konuşma yapmam gerekiyor mu?', 'b', 5], ['Bu kupa kokpite!', 'c', 5], ['Asıl kupa sizsiniz.', 'b', 6]]],
  b: [['bc>kısa olsun', 'oc>yemek soğuyor', 'efe>Süre: on saniye.'], []],
  c: [['kc>KULPU KIRIK DİKKAT ET. ZATEN KIRIKTI', 'bc>değildi'], []],
});

TELK('kirgin1', 'defne', 'kirgin', {
  a: [['Baba mesajlarıma bakıyorsun ama yazmıyorsun. İki tik mavi oldu, saydım.'], [['Haklısın, özür dilerim prensesim.', 'b', 9], ['Uçuyordum, ellerim doluydu.', 'c', 5], ['Akşam uzun uzun konuşalım.', 'b', 7]]],
  b: [['Tamam barıştık. Barış imzası olarak bunu çizdim.', '!foto c_kalp|'], []],
  c: [['O zaman inince yaz. Bir emoji bile olur. Uçak emojisi mesela.'], []],
});
TELK('kirgin2', 'cihan', 'kirgin', {
  a: [['bc>baba bizi grupta yalnız bıraktın', 'kc>KİMSE BANA CEVAP VERMİYOR', 'dede>BEN VERİYORUM. AMA GEÇ.'], [['Buradayım, hepinizi okudum!', 'b', 8], ['Cihangir, kusura bakma.', 'c', 9], ['Bir tur atıp yazacağım.', 'd', 3]]],
  b: [['oc>kanıt: en son ne yazdım', 'efe>"Acıktım." Tahmin etmesi kolay.'], []],
  c: [['bc>tamam', 'oc>tamam baba', 'efe>Kabul.', 'kc>AFFETTİM', 'dede>BANA NE YAPTIN Kİ'], []],
  d: [['kc>TURU ÇABUK AT'], []],
});

// ---------- aramalar: aynı düğüm düzeni, konuşma alt yazıyla akar
TELD.ARA = {
  nazli: [
    {
      a: [['Alo, kaptanım? Sesin çok net geliyor, tepemizde misin?'], [['Yakınlardayım, seni duymak istedim.', 'b', 4], ['Telsizden değil kalpten arıyorum.', 'c', 4], ['Acıktım, ne var evde?', 'd', 1]]],
      b: [['İyi ki aradın. Ev o kadar gürültülü ki sessizliği senden duyuyorum.'], [['Kim bağırıyor?', 'e', 2], ['Bir şarkı söyle.', 'f', 3]]],
      c: [['Hasan, hoparlördesin. Annen de burada.'], [['Merhaba anne...', 'e', 3], ['Yine de arkasındayım.', 'f', 5]]],
      d: [['Dolma var. Yani vardı. Dur, sayıyorum... Üç tane var, saklıyorum.'], [['Üçü de benim!', 'e', 2], ['Birini sen ye.', 'f', 5]]],
      e: [['Cihangir! ... Hayır sen değil, ortanca! ... Hayır küçük sen in oradan! Hasan kapatmam lazım, öptüm.'], []],
      f: [['Tamam tamam, kızardım. Hadi önüne bak, seni seviyoruz.'], []],
    },
  ],
  bc: [
    {
      a: [['Efendim baba? Arama yapıyorsun, birine bir şey mi oldu? Mesaj diye bir şey var ya.'], [['Sesini özledim oğlum.', 'b', 5], ['Ne yapıyorsun?', 'c', 2]]],
      b: [['Baba ya... Arkadaşlar yanımda. Ben de seni. Çok alçak sesle söyledim, duydun mu?'], [['Duydum, sır bende.', 'd', 5], ['Duymadım, bağır!', 'e', 3]]],
      c: [['Ders çalışıyorum. Arkadan gelen müzik... ders müziği.'], [['Hangi ders davul çalıyor?', 'd', 3], ['Kolay gelsin.', 'e', 2]]],
      d: [['Efsane babasın. Kapatıyorum, sıra bende.'], []],
      e: [['BABAMI SEVİYORUM! Oldu mu? Herkes baktı. Görüşürüz!'], []],
    },
  ],
  oc: [
    {
      a: [['Alo? Bamba bur bagika. Pardon, ağzım doluydu. Baba, bir dakika dedim.'], [['Ne yiyorsun?', 'b', 2], ['Antrenman nasıldı?', 'c', 4]]],
      b: [['Ekmek arası ekmek. Peynir bitmişti.'], [['Eve peynir alırım.', 'd', 4], ['Biraz da oyna, erit.', 'd', 1]]],
      c: [['Çok koştum. Hoca "yemekten kaçar gibi koşma" dedi. Ben yemeğe koşuyordum.'], [['Kaç gol attın?', 'e', 3], ['Aferin sana.', 'd', 3]]],
      d: [['Sağ ol baba! Kapatıyorum, tost makinesi öttü.'], []],
      e: [['İki. İkisi de doğru kaleye! Gelişiyorum. Hadi görüşürüz.'], []],
    },
  ],
  efe: [
    {
      a: [['Baba, sesin bana 0,2 saniye gecikmeyle geliyor. Normal.'], [['Bugün ne icat ettin?', 'b', 4], ['Bana bir bilgi ver.', 'c', 4]]],
      b: [['Alarmlı kurabiye kutusu. Ortanca açınca siren çalıyor. İlk gün yedi kere çaldı.'], [['Patentini al!', 'd', 4], ['Annen ne dedi?', 'e', 2]]],
      c: [['Uçak camlarındaki minik delik basıncı dengeler ve buğuyu önler. Bunu gerçekten herkese söylemelisin.'], [['Yolculara anons ederim.', 'd', 5], ['Bilmiyordum!', 'e', 3]]],
      d: [['Harika. Kaynak olarak beni gösterirsin: Cihangir Şahin, on bir yaşında, uzman.'], []],
      e: [['Şaşırdı. İnsanlar genelde şaşırır. Kapatıyorum baba, lehim soğuyor. Şaka, lehim yok. Yapıştırıcı.'], []],
    },
  ],
  defne: [
    {
      a: [['Babacığım! Tam da seni çiziyordum. Burnunu nasıl yapayım, düz mü yuvarlak mı?'], [['Olduğu gibi çiz.', 'b', 3], ['Biraz küçült, lütfen.', 'c', 4]]],
      b: [['O zaman kâğıt yetmez. Şaka yaptım!'], [['Bana ne zaman göstereceksin?', 'd', 4], ['Annene çektin sen.', 'd', 3]]],
      c: [['Tamam ama şapka büyüyecek, denge için. Sanatta böyle.'], [['Sanatçıya güveniyorum.', 'd', 5], ['Bıyığım kalsın.', 'd', 3]]],
      d: [['Akşam kapıda gösteririm. Boyası kurumadan sarılma ama. Öptüm!'], []],
    },
  ],
  kc: [
    {
      a: [['BABA! ALO! BEN CİHANGİR! KÜÇÜK OLAN!'], [['Sesinden tanıdım aslanım.', 'b', 4], ['Neden bağırıyorsun?', 'c', 2]]],
      b: [['SEN DE BABASIN DEĞİL Mİ! TANIDIM! BABA UÇAKTA KORNA VAR MI!'], [['Var ama bulutlar duymuyor.', 'd', 4], ['Var: düüüt!', 'e', 5]]],
      c: [['ÇÜNKÜ SEN UZAKTASIN! DUY DİYE!'], [['Duyuyorum, fısılda.', 'd', 4], ['BEN DE SENİ DUYUYORUM!', 'e', 5]]],
      d: [['(fısıldayarak) baba seni çok seviyorum. bunu fısıldadım. TAMAM KAPATIYORUM!'], []],
      e: [['HAHAHAHA! BİR DAHA! Annem "komşu uyuyor" dedi. Hoşça kal baba!'], []],
    },
  ],
  yusuf: [
    {
      a: [['Alo... (nefes sesi)... Baba?'], [['Efendim kuzum.', 'b', 4], ['Vınnn!', 'c', 6]]],
      b: [['Baba ben... kulağıma bakıyosun. Telefon kulağımda.'], [['Kulağın çok güzelmiş.', 'd', 5], ['Telefonu gözüne tut.', 'd', 3]]],
      c: [['VINNNNN! Vınn vınn! Ben geçtim seni!'], [['Yakalayamadım!', 'd', 5], ['Hızlı pilotsun.', 'd', 5]]],
      d: [['Hihihi. Bay bay. Bay bay baba. Bay bay. Anne kapatamıyorum. Bay bay.'], []],
    },
  ],
  anne: [
    {
      a: [['Aloo? Hasan? Oğlum sesin zayıf geliyor, yemek yedin mi?'], [['Yedim anne, iyiyim.', 'b', 2], ['Senin elinden yemedim ama.', 'c', 5]]],
      b: [['Ne yedin? "Bir şeyler" deme, tam söyle.'], [['Çorba, pilav, yoğurt.', 'd', 4], ['Bir şeyler.', 'e', 0]]],
      c: [['Aman yavrum, pazar gel, açıyorum hemen hamuru. İnce mi olsun?'], [['İnce, kıtır kıtır.', 'd', 5], ['Nasıl olsa bayılırım.', 'd', 5]]],
      d: [['Aferin oğluma. Babana veriyorum, konuşmak istiyor. ... Uyumuş. Neyse, öptüm yavrum.'], []],
      e: [['Biliyordum! Kemal’le poşet gönderiyorum, itiraz istemem. Hadi önüne bak oğlum.'], []],
    },
  ],
  dede: [
    {
      a: [['Alo. Buyurun, Cihangir.'], [['Baba benim, Hasan.', 'b', 3], ['Ben de Cihangir arıyordum!', 'c', 4]]],
      b: [['Hasan! Oğlum! Uçaktan mı arıyorsun? Kontör yazmasın?'], [['Yazmaz baba, rahat ol.', 'd', 3], ['Askerlik anını anlatsana.', 'e', 6]]],
      c: [['Hangisini? Evde beş tane var. Ben en eskisiyim, garantim bitti.'], [['Seni arıyordum baba.', 'e', 5], ['En kıymetlisi sensin.', 'd', 6]]],
      d: [['Sağ ol evladım. Kapatırken sol düğmeye mi basıyordum? ... Neyse, konuşa konuşa biter.'], []],
      e: [['Yıl yetmiş dört. Telsizdeyim. Bir ses geldi: "Cihangir, çay koy." O gün bugündür koyuyorum. Hadi önüne bak oğlum.'], []],
    },
  ],
  kemal: [
    {
      a: [['Efendim abi? Bir dakika, uçağın altındayım... tık... Kafamı vurdum. Buyur.'], [['Kolay gelsin, nasıl gidiyor?', 'b', 3], ['Yine mi vurdun?', 'c', 3]]],
      b: [['İyi abi. Yağı değiştirdim, lastiklere baktım, bir de radyoyu türküye ayarladım.'], [['Radyo iyi olmuş.', 'd', 4], ['Uçakta radyo mu vardı?', 'e', 2]]],
      c: [['Bu hafta dördüncü. Artık uçak "dikkat Kemal" diyor.'], [['Baret tak kardeşim.', 'd', 5], ['Uçağa bir şey olmasın 😄', 'e', 2]]],
      d: [['Eyvallah abi. Akşam uğrarım, yengeye söyle çayı fazla koysun.'], []],
      e: [['Hah hah! Aşk olsun abi. Kapatıyorum, somun yuvarlandı. 13 numara... Tabii ki 13 numara.'], []],
    },
  ],
  ailem: [
    {
      a: [['nazli>Hasan? Hepimiz buradayız, hoparlördesin!', 'kc>BABAAA!', 'dede>KİM ARIYOR'], [['Merhaba kalabalık!', 'b', 3], ['Cihangir orada mı?', 'c', 3]]],
      b: [['oc>baba ne zaman yemek yiyoruz', 'anne>Oğlum üstün ince mi?', 'yusuf>Vınnn!'], [['Hepinizi çok seviyorum.', 'd', 4], ['Sırayla konuşun!', 'e', 2]]],
      c: [['bc>efendim', 'oc>efendim', 'efe>Efendim.', 'kc>EFENDİM!', 'dede>EFENDİM OĞLUM'], [['Beşiniz birden iyi ki varsınız.', 'd', 5], ['Bu evde sayı sayılmaz.', 'e', 3]]],
      d: [['nazli>Biz de seni seviyoruz! Üç deyince: bir, iki...', 'kc>ÜÇ! SENİ SEVİYORUZ BABA!'], []],
      e: [['nazli>Mümkün değil canım, on iki yıldır deniyorum. Hadi iyi uçuşlar!'], []],
    },
  ],
  cihan: [
    {
      a: [['bc>efendim baba', 'oc>efendim', 'efe>Dinliyoruz.', 'kc>ALO ALO ALO'], [['Cihangir, sana bir şey soracağım.', 'b', 4], ['Kim en çok özledi beni?', 'c', 4]]],
      b: [['bc>sor', 'oc>sor', 'efe>Sor.', 'kc>SORRR'], [['Boş verin, hepinizi seviyorum.', 'd', 5], ['Çöpü kim atacak?', 'e', 2]]],
      c: [['kc>BEN', 'oc>ben ama açım o yüzden az çıkıyor sesim', 'efe>Ölçülebilir bir birim önerir misin?', 'bc>ben de. çaktırmayın'], [['Ben de sizi, dördünüzü de.', 'd', 5], ['Berabere!', 'd', 4]]],
      d: [['bc>duygusal toplantı bitti', 'kc>BİTMESİN', 'efe>Görüşürüz baba.'], []],
      e: [['oc>hat kesiliyor hışşş', 'bc>tünele girdik', 'efe>Evdeyiz, tünel yok ama ben de çıkıyorum.'], []],
    },
  ],
};

// ---------- serbest yazıya cevaplar: [anahtar kelimeler, { kişi: cevaplar, _: herkes }, sevgi]
TELD.SOZ = [
  [
    /\b(aptal|salak|gerizekal|ahmak|budala|manyak|lan)\b/,
    { nazli: ['Hasan, çocuklar okuyor bunu. Tatlı dil lütfen.'], anne: ['Oğlum ağzına biber sürerim, kaç yaşında olursan ol.'], dede: ['AYIP OĞLUM. BİZ SENİ BÖYLE Mİ YETİŞTİRDİK.'], _: ['Baba bu kelimeyi biz söyleyince kumbaraya para atıyoruz. Sen de at.', 'Annemize göstermiyorum bunu, sil hemen.'] },
    -3,
  ],
  [
    /cihangir/,
    { cihan: ['bc>efendim', 'oc>efendim', 'efe>Efendim baba.', 'kc>EFENDİM', 'dede>EFENDİM'], ailem: ['bc>efendim baba', 'oc>efendim', 'efe>Efendim?', 'kc>EFENDİMMM', 'nazli>Hangisi Hasan, hangisi?'], nazli: ['Hangi Cihangir? Numara verelim artık şunlara.'], dede: ['BUYUR. BEN MİYİM, TORUN MU?'], defne: ['Baba ben Defne. Yanlış kapı. Hep yanlış kapı.'], yusuf: ['!ses 3|Ben Yusuf! Cihangir orda! Orda da!'], bc: ['efendim baba. büyüğüyüm ben, doğru yere yazdın'], kc: ['EFENDİM!!! BEN CİHANGİRİM!!!'], _: ['Cihangir dedin, dört kafa döndü.'] },
    1,
    1,
  ],
  [
    /seni seviyorum|seviyorum|sevgilim|aşkım|canım/,
    { nazli: ['Ben de seni seviyorum. On yedi yıldır, her kalkışta biraz daha.', 'Bak yine kalbim kalkış yaptı.'], bc: ['ben de baba. ekran görüntüsü alma'], oc: ['ben de seni, yemek kadar. bu çok demek'], efe: ['Ben de seni. Ölçtüm, üst sınır bulunamadı.'], kc: ['BEN DE SENİ BURADAN DİNOZORLARA KADAR'], defne: ['Ben de seni çok seviyorum babacığım 💛'], yusuf: ['!ses 3|Ben daa! Kocamaaan!'], anne: ['Canım oğlum, sen hep benim küçük yavrumsun.'], dede: ['BİZ DE SENİ. HADİ GÖZÜM YAŞARDI, KAPATIYORUM.'], kemal: ['Abi sen iyi misin? Ben de seni. Çaktırmayalım.'], _: ['Biz de seni seviyoruz!'] },
    4,
  ],
  [/özle(di|m)|hasret/, { nazli: ['Ben de özledim. Yastığın yerinde duruyor, kimse yatmadı. Kedi yattı.'], anne: ['Ben her gün özlüyorum, sen gelince de özlüyorum.'], yusuf: ['!ses 3|Gel o zaman! Hadi gel!'], _: ['Biz de çok özledik, çabuk gel!', 'Sayıyoruz: bu cümleyi üçüncü yazışın. Gel artık.'] }, 3],
  [
    /nasılsın|naber|ne haber|ne yapıyorsun|napıyorsun|nasılsınız/,
    { nazli: ['İyiyim canım. Çamaşır döndü, çocuklar döndü, bir sen dönmedin.', 'Koşturuyorum ama iyiyim. Sen nasılsın orada?'], bc: ['iyidir baba, takılıyorum. sen?'], oc: ['açım ama iyiyim'], efe: ['Vücut sıcaklığım 36,6. Moralim yüksek. İyiyim.'], kc: ['İYİYİM KOŞUYORUM ŞU AN YAZARKEN DE'], defne: ['İyiyim, mor boyam bitti ama iyiyim.'], yusuf: ['!ses 3|İyiyiiim! Süt içtim!'], anne: ['İyiyim yavrum, dizim biraz. Sen iyiysen ben iyiyim.'], dede: ['ŞÜKÜR. TANSİYON DA İYİ, ÇAY DA.'], kemal: ['İyi abi, elim yağlı o yüzden kısa yazıyorum. Uzun yazdım yine.'], _: ['İyiyiz, seni bekliyoruz!'] },
    1,
  ],
  [/günaydın/, { dede: ['GÜNAYDIN OĞLUM. BEN BEŞTEN BERİ UYANIĞIM.'], bc: ['günaydın mı? daha erken'], _: ['Günaydın! ☀️', 'Günaydın kaptan, göğün açık olsun.'] }, 1],
  [/iyi akşam|iyi günler|tünaydın/, { nazli: ['İyi akşamlar hayatım. Sofra hazır, sandalyen boş.'], dede: ['İYİ AKŞAMLAR EVLADIM.'], kc: ['AKŞAM OLDU MU. OYUN BİTTİ Mİ'], _: ['İyi akşamlar kaptan! 🌇', 'İyi akşamlar, akşam görüşürüz.'] }, 2],
  [/görüşürüz|hoşça kal|hoşçakal|güle güle|bay bay|kapatıyorum/, { nazli: ['Görüşürüz. Kapıyı çalma, çocuklar uyuyor olur. Yani çal, uyumazlar.'], kc: ['ROOOAR (BU GÜLE GÜLE DEMEK)'], yusuf: ['!ses 2|Bay bay baba! Vınnn!'], anne: ['Güle güle oğlum, sıkı giyin.'], _: ['Görüşürüz kaptan! 👋', 'Kendine dikkat et, görüşürüz.'] }, 2],
  [/şarkı|müzik|türkü|gitar/, { bc: ['yeni parça hazır. adı "Rötar". başlaması gecikiyor'], anne: ['Radyoda türkü çalıyordu, sana dinlettim say.'], dede: ['BEN SÖYLEYEYİM: EVLERİNİN ÖNÜ HAVALİMANI'], yusuf: ['!ses 4|Uçak uçak vınn vınn, babam gelir vınn vınn!'], _: ['Müzik işi Büyük Cihangir’de. Kulaklığını tak ama.'] }, 2],
  [/iyi geceler|iyi uykular|yatıyorum/, { yusuf: ['!ses 2|İyi geceler baba. Horrr.'], kc: ['İYİ GECELER BEN UYUMUYORUM'], dede: ['İYİ GECELER', 'İYİ GECELER. İKİ KERE YAZDIM, SAĞLAM OLSUN.'], _: ['İyi geceler, tatlı rüyalar 🌙', 'İyi geceler. Rüyanda da kemerini tak.'] }, 1],
  [/merhaba|selam|\b(alo|hey|sa)\b/, { bc: ['selam baba'], dede: ['MERHABA. KİM YAZIYOR?', 'MERHABA OĞLUM. TANIDIM, RESMİN VAR.'], yusuf: ['!ses 2|Alooo baba!'], anne: ['Merhaba yavrum, hayırdır?'], _: ['Merhaba kaptan! 👋', 'Aa, gökten mesaj geldi. Merhaba!'] }, 1],
  [
    /yemek|akşama|ne var|acık|açım|aç mı|sofra|pişir|kahvaltı/,
    { nazli: ['Kuru fasulye, pilav, turşu. Ortanca turşuya başladı bile.', 'Mantı var. Sayarak yiyoruz artık, kural bu.', 'Mercimek çorbası, fırında tavuk. Yetişirsen kanat senin, kelime oyunu yaptım.'], oc: ['ben de tam onu diyecektim. ne var?', 'baktım: köfte. baktığım için bir tane eksik'], anne: ['Sana ayrı tencere yaptım, kimseye söyleme.'], kc: ['MAKARNA. HER GÜN MAKARNA OLSUN'], _: ['Mutfaktan güzel kokular geliyor, acele et.', 'Annem "sofra hazır olunca" dedi. O da on dakikaya dedi, yirmi oldu.'] },
    1,
  ],
  [/harçlık|para|lira|borç/, { oc: ['para mı dedin? ben buradayım'], bc: ['baba harçlık konusunu sen açtın, kayıtlara geçsin'], kemal: ['Abi ay sonu, cüzdan planör modunda.'], anne: ['Paran bittiyse söyle yavrum, yastığın altına bakarım.'], _: ['Para konusunu annemle konuş, kasa onda.'] }, 0],
  [/takla|akrobasi|lup|ters dön/, { nazli: ['Takla kelimesini bu evde sadece yufka için kullanıyoruz Hasan.'], anne: ['Atma oğlum takla, düz git düz.'], kc: ['BİR TAKLA DAHA BİR TAKLA DAHA'], bc: ['takla atarsan haber ver, çekime hazırım'], efe: ['Takla sırasında g kuvveti değişir. Çayını içip öyle at.'], _: ['Takla atarken bizi de düşün, midemiz seninle dönüyor!'] }, 1],
  [/ödev|okul|ders|sınav|karne|matematik/, { bc: ['ders çok iyi gidiyor (kanıt istemezsen)'], oc: ['beden 100 baba, gerisi ayrıntı'], efe: ['Ödevim bitti, ek ödev istedim, öğretmen eve gitti.'], kc: ['A HARFİNİ ÇOK GÜZEL YAZIYORUM. BAK: A'], defne: ['Bitti. Kenar süsü de yaptım, asıl zor kısmı oydu.'], nazli: ['Ödevler masada, çocuklar ağaçta. Durum bu.'], _: ['Okul iyi gidiyor, merak etme.'] }, 2],
  [/hava|yağmur|fırtına|rüzgâr|rüzgar|\bkar\b/, { efe: ['Basınç düşüyor. Dizi ağrıyan dede de onayladı.'], anne: ['Buralar serin, üstüne bir şey al. Uçağa da al.'], dede: ['DİZİM SIZLIYOR, YAĞMUR GELECEK. DİZ RADARI.'], _: ['Burada hava güzel. Sen getirmişsindir.', 'Bulutlu. Senin tarafın daha açık görünüyor.'] }, 1],
  [/geliyorum|geldim|yoldayım|varıyorum|dönüyorum/, { nazli: ['Çayı koyuyorum. Bardağın hazır.'], kc: ['KAPIDAYIM KAPIDAYIM KAPIDAYIM'], anne: ['Yavaş gel yavrum, yol kaçmıyor.'], oc: ['gelirken bakkala uğrarsan... neyse sen gel yeter. ama uğra'], _: ['Bekliyoruz! 🏡', 'Yaşasın! Işığı açık bıraktık.'] }, 3],
  [/ne zaman|kaçta|saat kaç/, { nazli: ['Sofra 19.00. Senin saatin 19.40, biliyorum.'], dede: ['BENİM SAATİM BEŞ DAKİKA İLERİ. HEP HAZIRIM.'], _: ['Sen ne zaman dersen o zaman!'] }, 1],
  [/teşekkür|sağ ol|eyvallah|sağol/, { kemal: ['Eyvallah abi, lafı mı olur.'], anne: ['Bana teşekkür etme, ye yeter.'], _: ['Rica ederiz kaptan! 🙂', 'Ne demek, her zaman.'] }, 2],
  [/özür|kusura|pardon|affet/, { nazli: ['Affettim. Ama çiçekli affettim, ona göre.'], _: ['Olur öyle, önemli değil.', 'Tamam tamam, barıştık.'] }, 3],
  [/haha|jaja|ahah|😂|😄|🤣|komik/, { dede: ['NEYE GÜLÜYORUZ'], efe: ['Gülmek 13 kası çalıştırır. Spor yaptık.'], _: ['Hahaha! 😂', 'Güldük, şimdi Yusuf da gülüyor ama neye güldüğünü bilmiyor.'] }, 2],
  [/doğum günü|iyi ki doğ/, { _: ['Bugün kimin doğum günü? On bir kişiyiz, mutlaka birinindir! 🎉'] }, 3],
  [/robot/, { efe: ['Robot iyi, seni sordu. Yani ben sordurdum.'], _: ['Robotu Şahin’e sor, bizi dinlemiyor.'] }, 2],
  [/dino/, { kc: ['DİNOZOR DEDİN!!! T-REX Mİ DİPLO MU HEMEN SÖYLE'], _: ['Dinozor uzmanımız Küçük Cihangir, onu bağlıyorum.'] }, 3],
  [/\bmaç|\bgol|futbol|\btop\b/, { oc: ['baba cumartesi maç var. bu sefer doğru kale'], _: ['Maçı Ortanca’ya sor, ağzı doluysa bekle.'] }, 2],
  [/şaka|fıkra|espri/, { efe: ['İki uçak buluşmuş. Biri "nasılsın" demiş, öbürü "havamdayım" demiş. Bilimsel espri.'], dede: ['TEMEL UÇAĞA BİNMİŞ. GERİSİNİ UNUTTUM AMA ÇOK GÜLMÜŞTÜK.'], kc: ['DİNOZOR NEDEN UÇAMAZ. ÇÜNKÜ BİLETİ YOK HAHAHA'], bc: ['baba esprisi yapma sakın. ... yaptın değil mi'], _: ['Pilot neden hep sakin? Çünkü işi hep havada kalıyor 😄'] }, 2],
  [/neden|niye|niçin/, { efe: ['Güzel soru. Üç sebebi var, ikisi fizik, biri Ortanca.'], kc: ['ÇÜNKÜ'], yusuf: ['!ses 2|Neden? Neden? Neden?'], _: ['Uzun hikâye, gelince anlatırız.'] }, 1],
  [/\?\s*$/, { efe: ['Araştırıp döneceğim. Kaynaklı.'], dede: ['BUNU ANNENE SOR.'], bc: ['bilmem ki baba, internete sorsana'], nazli: ['Eve gelince konuşalım, uzun mevzu 🙂'], kc: ['BİLMİYORUM AMA EVET'], yusuf: ['!ses 2|Bilmiyom ki.'], _: ['Hmm, bunu akşam sofrada oylayalım.'] }, 1],
  [/^(evet|tamam|olur|peki|ok|tm)\b/, { dede: ['TAMAM.'], _: ['Tamamdır kaptan ✅', 'Anlaştık!'] }, 1],
  [/^(hayır|yok|olmaz)\b/, { kc: ['AMA NEDENNN'], _: ['Peki peki, ısrar etmiyoruz.', 'Not alındı: hayırmış.'] }, 0],
];
TELD.BOS = {
  nazli: ['Anladım canım, akşam uzun uzun anlatırsın.', 'Tamam hayatım. Sen önüne bak, ben buradayım.', 'Bunu çocuklara okudum, ikisi güldü, biri uyudu.'],
  bc: ['ok baba', 'baba bu çok derin oldu', 'aynen aynen'],
  oc: ['tamam baba (yemek yiyorum)', 'hıhı', 'baba bunu tok karna konuşalım'],
  efe: ['İlginç. Defterime yazıyorum.', 'Bu bilgiyi "Babamdan Sözler" dosyasına ekledim.', 'Hipotez kabul edildi.'],
  kc: ['TAMAMMM', 'BABA SEN KOMİKSİN', 'BUNU OKUDUM. TEK BAŞIMA OKUDUM!!!'],
  defne: ['Tamam babacığım 🌸', 'Bunun resmini çizebilirim.', 'Annem de okudu, gülümsedi.'],
  yusuf: ['!ses 3|Baba ben okuyamıyom ama vınnn!', '!ses 2|Hihihi!', '!ses 3|Anne oku bunu! Oku!'],
  anne: ['Tamam yavrum, sen iyi ol da.', 'Gözlüğümü takıp bir daha okuyorum.', 'Peki oğlum. Üstün kalın değil mi?'],
  dede: ['ANLADIM. ANLAMADIM AMA GÜVENİYORUM.', 'TAMAM OĞLUM. ÇAYIM SOĞUYOR.', 'BUNU BÜYÜTÜP OKUDUM. GÜZEL YAZMIŞSIN.'],
  kemal: ['Tamam abi, not aldım. Peçeteye.', 'Abi haklısın, ne dediysen haklısın.', 'Eyvallah abi.'],
  ailem: ['nazli>Okuduk canım 🙂', 'dede>TAMAM', 'kc>BABA YAZDI BABA YAZDI', 'oc>bunun yemekle ilgisi var mı', 'anne>Peki yavrum.'],
  cihan: ['bc>tamam baba', 'oc>kime dedin', 'efe>Dördümüz de üstümüze alındık.', 'kc>BANA DEDİ'],
};
TELD.FOTO = {
  nazli: ['Çok güzel çekmişsin! Duvar kâğıdım yaptım 💛', 'Manzara harika. Ama en güzeli sen iyisin demek.'],
  bc: ['baba bu kare ne ya. filtre bile koymam', 'oha. bunu profil yapıyorum'],
  oc: ['güzelmiş. bulut köfteye benziyor'],
  efe: ['Işık açısına göre güneş 30 derecede. Harika kare.'],
  kc: ['VAAAYYY BABAMIN UÇAĞI', 'BUNU ODAMA ASIN HEMEN'],
  defne: ['Renklerine bayıldım, aynısını çizeceğim 🎨'],
  yusuf: ['!ses 3|Uçaaak! Vınnn! Bi daha!'],
  anne: ['Maşallah. Yalnız üstün ince görünüyor.', 'Bu resmi komşuya gösterdim, iki kere.'],
  dede: ['RESMİ BÜYÜTTÜM. ÇOK BÜYÜDÜ. KANAT GÖRÜYORUM. GÜZEL KANAT.'],
  kemal: ['Şu parlaklığa bak abi. Onu ben sildim.'],
  ailem: ['nazli>Ne güzel kare bu!', 'defne>Çiziyorum!', 'dede>BU BİZİM UÇAK', 'kc>BABAAAAA'],
  cihan: ['bc>efsane', 'kc>BEN DE BİNECEM', 'efe>Netlik gayet iyi.'],
};
// dönüş hediyeleri: şehir adında geçen kelime → ne getirilir
TELD.HEDIYE = [
  ['istanbul', 'simit'],
  ['ankara', 'Ankara simidi'],
  ['izmir', 'boyoz'],
  ['antalya', 'portakal'],
  ['bodrum', 'mandalina'],
  ['milas', 'mandalina'],
  ['dalaman', 'çam balı'],
  ['muğla', 'çam balı'],
  ['adana', 'şalgam'],
  ['gaziantep', 'baklava'],
  ['trabzon', 'Vakfıkebir ekmeği'],
  ['rize', 'taze çay'],
  ['erzurum', 'kadayıf dolması'],
  ['kars', 'gravyer peyniri'],
  ['van', 'otlu peynir'],
  ['kayseri', 'mantı'],
  ['konya', 'etliekmek'],
  ['bursa', 'kestane şekeri'],
  ['eskişehir', 'çibörek'],
  ['diyarbakır', 'karpuz'],
  ['urfa', 'isot'],
  ['malatya', 'kayısı'],
  ['hatay', 'künefe'],
  ['samsun', 'pide'],
  ['sivas', 'madımak'],
  ['nevşehir', 'küçük bir balon'],
  ['kapadokya', 'küçük bir balon'],
  ['denizli', 'havlu'],
  ['balıkesir', 'höşmerim'],
  ['elazığ', 'orcik şekeri'],
  ['lefkoşa', 'hellim'],
  ['ercan', 'hellim'],
  ['bakü', 'armudu bardak'],
  ['londra', 'kırmızı otobüs maketi'],
  ['paris', 'kule anahtarlığı'],
  ['new york', 'sarı taksi maketi'],
  ['tokyo', 'pirinç keki'],
  ['dubai', 'hurma'],
  ['zürih', 'çikolata'],
  ['cenevre', 'çikolata'],
  ['frankfurt', 'çikolata'],
  ['münih', 'zencefilli kurabiye'],
  ['berlin', 'oyuncak ayı'],
  ['amsterdam', 'lale soğanı'],
  ['roma', 'makarna'],
  ['madrid', 'yelpaze'],
  ['barselona', 'yelpaze'],
  ['moskova', 'matruşka'],
  ['atina', 'zeytin'],
  ['kahire', 'piramit maketi'],
];
