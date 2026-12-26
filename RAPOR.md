# Geliştirme raporu

## Son güncelleme: gerçekçi uçaklar ve özgün uçuş ekranı

- **Yerler:** gövde, kokpit camı ve pencereler gerçek uçak fotoğraflarının üstüne bindirilip karşılaştırıldı. En çok Hürjet değişti: pilot ve cam öne alındı.
- **Kokpit içi:** hiçbir iç parça artık gövdeden dışarı taşmıyor. Helikopterlerde pilot sağda oturuyor ve solunda toplu hatve kolu var. A380'de lövye yanda, KAAN'da tek parça geniş ekran var. On beş savaş uçağının kokpiti kendi döneminin göstergeleriyle çizildi.
- **Camlar ve pilotlar:** R44 ve Gökbey'in sağ ön camı ile Cessna, R44 ve Gökbey'in kapı camları boyayla kapalı duruyordu, şimdi saydam; içeride kulaklıklı pilot görünüyor.
- **Boya:** gövdeler hafif parlak, gökyüzünü ve güneşi yansıtıyor.
- **Uçuş ekranı:** bütün düğmeler çiçek yaprağı biçiminde, oyuna özel yeniden çizildi. Eski yerleşimden hiçbir şey kalmadı. Az kullanılan düğmeler duraklatma menüsünde.
- **Düzeltilen:** R44'ün kızakları helikopter pistinin altında kalıyordu; savaş ekranında "Gaz" yazısı alttan kesiliyordu.

Dış görünüş açık bir fotoğraf arşivindeki gerçek uçak resimleriyle karşılaştırıldı. İç mekânda gerçek kokpit fotoğrafı yalnız Spitfire, Hunter, Tornado (Typhoon için yol gösterici), A380 ve Cessna için bulundu; diğer kokpitler bilinen gerçek yerleşimlere göre yapıldı.

## Bir önceki güncelleme: yeni menü ve logo

- **Kaldırılanlar:** pilot telefonu, roketli kalkış, eğitim roketi ve uzay roketi. İki roket görevi de kalktı (52 → 50). Oyun dosyası yaklaşık 460 KB küçüldü. Savaş modundaki güdümlü füze duruyor.
- **Ana menü:** soldaki koyu panel yerine bütün ekran uçak ve manzara; altta fotoğraflı kutular ve büyük kırmızı UÇ. Bütün paneller beyaz ve gök mavisi.
- **Logo:** kırmızı çiçek, içinde kalkan uçak. Yükleme ekranı ve kapak resmi de yenilendi.
- **Görüntü:** kara ve deniz ufukta gökyüzüne çizgisiz karışır; uzaklık pusu, tarla ve kıyı renkleri gerçeğe yaklaştı.
- **Uçuş:** serbest uçuşta yamaç rüzgârı ve sıcak hava yükselmesi. Ses üstünde sürtünme gerçekteki gibi düşer: F-16 yüksekte 1.770 yerine 2.100 km/sa yapar.

## Daha önce: savaş

- **15 yeni savaş uçağı:** P-51D, Spitfire, Bf 109, Yak-3, A6M5 Zero, F-86, MiG-15, Hunter, F-104, MiG-21, F-4, MiG-29, F-15, Typhoon, Su-27. Modeller Blender betiğiyle üretildi (`blender/savas3d.py`); her birinin kendi motoru, boyası, yazıları ve uçuş sayıları var.
- **Uçak savaşı:** takım savaşı, düello, dalga ve ülke savaşı. Top, güdümlü füze, ısı tuzağı, öne nişan noktası, parça parça hasar, yangın ve onarım. Vurulan pilot paraşütle atlar.
- **Ülke ve pilot:** altı ülke, araştırma puanıyla açılan uçaklar, uçak başına geliştirme parçaları, on rütbe, sekiz madalya, 19 bölgeli cephe haritası.
- **Bilgisayar:** savaşta fareyle nişan, W S gaz, sol tık ateş; tuş şeridi ve H ile tuş listesi; oyun kolu.
- **Fren paraşütü**, hafif parlak boya, her zaman gündüz açılış, gerçek uçaklardaki yazılar.
- **Hız:** rakip uçaklar hafif modelle çizilir, savaş modelleri yalnız gerekince iner. Savaşta çizim sayısı serbest uçuştan fazla değildir (düşük ayarda 221'e karşı 268).

## Önceki güncellemede eklenenler

- **Uçaklar:** A380, Hürjet, KAAN ve üç helikopter (R44, Gökbey, ATAK). Modeller Blender'ın Python arayüzüyle üretildi (`blender/yeni3d.py`).
- **Görüntü:** ortam gölgesi, ışık parlaması, güneş hüzmeleri, motor sıcağı, camda yağmur damlası, ıslak ve karlı zemin, hava türüne göre bulut.
- **Hava ve saat:** hava türü, saat, rüzgâr yönü ve türbülans seçimi. Hava, frenlemeyi ve uçuşu etkiler.
- **Zorluk:** Arcade, Normal, Gerçekçi.
- **Kariyer:** havayolu adı ve logosu, yolcu ve kargo işleri, itibar, yıpranma ve bakım, hangar düzeyleri, uçuş defteri.
- **Ekonomi:** ucuz uçaklar, artan kazanç, ek yakıt deposu, kod ekranı.
- **Kameralar:** motor, iniş takımı, serbest; son 120 saniyenin tekrarı.
- **İniş karnesi:** 100 üzerinden puan ve öneri.
- **Menü:** motor atölyesi, uçuş okulu ve başarımlar kısayolu.
- **Dil:** Türkçe ve İngilizce.
- **Görevler:** karlı pist, sis ve helikopterle kurtarma (49 → 52).

## Düzeltilen hatalar

- WebGL açılmazsa siyah ekran yerine açıklama ve "Düşük grafikle başlat" düğmesi çıkar.
- Ekran kartı bağlantısı koparsa oyun uyarır ve sahneyi yeniden kurar. Uçuş yarıdaysa ana menüye dönülür, kayıt korunur.
- İniş takımı kamerası gövdenin içinde kalıyordu.
- 737, 747 ve A380'in kanat dibindeki far camları havada duruyordu.

## Test sonuçları

Testler ekran kartı olmayan bir sunucuda, Chromium ile yapıldı.

| Test | Sonuç |
| --- | --- |
| Görevler, deneme pilotuyla baştan sona | 50 / 50 tamam |
| 15 yeni uçak: kalkış, hız, yatış, dönüş | 15 / 15 tamam |
| Savaş: takım, düello, dalga; altı farklı uçakla | hata yok |
| Savaşta duraklatma, yeniden başlama, çıkış, kokpit | tamam |
| Savaş ekranları ve menüler: 1366×768, 844×390, 390×844 | taşma yok |
| Kokpit içi parçaları gövdeden taşıyor mu: kabini dışarıdan görünen 23 hava aracı | taşma yok |
| Üç helikopter: kalkış, asılı kalma, dönüş, iniş | tamam |
| Kariyer: 737 işi | tamam |
| Eski kaydı açma | tamam |

## Bitmeyen ve denenmeyen işler

- **Gerçek cihazda hız ölçülmedi.** RTX 4060'ta 60 FPS ya da telefonda akıcılık sözü verilemez. Gerçek telefon ve dokunmatik ekranda da denenmedi.
- Hareketli silecek ve yüksekte yoğuşma izi yok. Bulutlar gerçek hacimsel değil, katmanlı görüntülerdir.
- Savaş, tek kişilik oynanır; rakipler ve takım arkadaşları bilgisayardır. Oyun kolu gerçek bir kolla denenmedi.
- Uçuş modeli sertifikalı bir simülatörün verilerini kullanmaz.
- İngilizcede telsiz konuşmaları, görev hikâyeleri ve haritadaki ülke adları Türkçe kalır.
- `avgeek.com.tr` adresine buradan erişilemedi; sitede denenmedi ve siteye hiçbir şey yüklenmedi.

## Siteye koymak

ZIP içindeki `index.html`, `models/`, `vendor/` ve `thumb.png` aynı klasöre konur. Bütün yollar görelidir, alt klasörde de çalışır. Sunucu `.json` ve `.webp` dosyalarını vermeli; `.json` için sıkıştırma (gzip ya da brotli) açılırsa yükleme hızlanır.
