# Geliştirme raporu

## Eklenenler

- **Uçaklar:** A380, Hürjet, KAAN ve üç helikopter (R44, Gökbey, ATAK). Modeller Blender'ın Python arayüzüyle üretildi (`blender/yeni3d.py`).
- **Görüntü:** ortam gölgesi, ışık parlaması, güneş hüzmeleri, motor sıcağı, camda yağmur damlası, ıslak ve karlı zemin, hava türüne göre bulut.
- **Hava ve saat:** hava türü, saat, rüzgâr yönü ve türbülans seçimi. Hava, frenlemeyi ve uçuşu etkiler.
- **Zorluk:** Arcade, Normal, Gerçekçi.
- **Kariyer:** havayolu adı ve logosu, yolcu ve kargo işleri, itibar, yıpranma ve bakım, hangar düzeyleri, uçuş defteri.
- **Ekonomi:** ucuz uçaklar, artan kazanç, ek yakıt deposu, kod ekranı.
- **Kameralar:** motor, iniş takımı, serbest; son 120 saniyenin tekrarı.
- **İniş karnesi:** 100 üzerinden puan ve öneri.
- **Menü:** lacivert cam görünüm, motor atölyesi, uçuş okulu ve başarımlar kısayolu.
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
| Görevler, deneme pilotuyla baştan sona | 52 / 52 tamam |
| Otopilot rotaları, 737 ve F-16 (yalnız fizik) | 88 / 88 indi |
| Kariyer: 737 ve R44 işi, Cessna kazası | tamam |
| Menüler: 1280×720, 844×390, 390×844 | taşma yok |
| WebGL yok, bağlantı kopması | uyarı ve geri dönüş çalışıyor |
| Eski kaydı açma, yeni kaydı geri yükleme | tamam |

## Bitmeyen ve denenmeyen işler

- **Gerçek cihazda hız ölçülmedi.** RTX 4060'ta 60 FPS ya da telefonda akıcılık sözü verilemez. Gerçek telefon ve dokunmatik ekranda da denenmedi.
- Hareketli silecek ve yüksekte yoğuşma izi yok. Bulutlar gerçek hacimsel değil, katmanlı görüntülerdir.
- Uçuş modeli sertifikalı bir simülatörün verilerini kullanmaz.
- İngilizcede telefon sohbetleri, telsiz konuşmaları, görev hikâyeleri ve haritadaki ülke adları Türkçe kalır.
- `avgeek.com.tr` adresine buradan erişilemedi; sitede denenmedi ve siteye hiçbir şey yüklenmedi.

## Siteye koymak

ZIP içindeki `index.html`, `models/`, `vendor/` ve `thumb.png` aynı klasöre konur. Bütün yollar görelidir, alt klasörde de çalışır. Sunucu `.json` ve `.webp` dosyalarını vermeli; `.json` için sıkıştırma (gzip ya da brotli) açılırsa yükleme hızlanır.
