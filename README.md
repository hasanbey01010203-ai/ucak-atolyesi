# Hasan Solo Türk

Tarayıcıda çalışan 3D uçak oyunu: 7 uçak, 30 motor, gerçekçi uçuş fiziği, 48 görev.

## Oyunda neler var

- **Kumanda:** uçağın bütün yönleri koldan yönetilir. Kol, ekranın solunda parmağın değdiği yerde belirir; bilgisayarda W, A, S, D ya da ok tuşları aynı işi görür. Ekranı parmakla ya da fareyle kaydırınca kamera döner, dışarıdan bakışta tam tur atar.
- **Takla:** kolu basılı tutarsan uçak takla atar.
- **Harita:** kalkış ve varış havalimanını dünya haritasından seçersin.
- **Görevler:** ilk kalkıştan gece postasına, altı bölümde 48 görev, her birinde üç yıldız.
- **Ayrıntı:** her uçakta 95 binden fazla perçin, vida, etiket, dikiş ve kullanım izi (büyük uçaklarda 286 bine kadar). Yaklaştıkça görünür.
- **Yer:** dallı ve yapraklı ağaçlar, çalılar, rüzgârda sallanan çimen ve çiçekler; pistte lastik izi ve çatlak, apronda derzli beton.
- **Tekerler:** yere basar, uçağı taşır, hızına göre döner. Gaz açıkken iniş yapsan da uçak durur ve iniş sayılır; pas geçmek için gaza yeniden basarsın.
- **2K görüntü:** oyun 2560 × 1440 noktayla çizilir. Ayarlardan HD, Full HD ya da 4K seçilir; cihaz zorlanırsa geçici olarak iner.
- **Animasyonlar:** roket fırlatma, roketli kalkış, iniş takımı, kaza sahneleri, itfaiye, art yakıcı.
- **Pilot telefonu:** ekranın sağ alt köşesinde durur. WhatsApp'ta aile, Instagram'da akış ve kaydırmalı Reels, TikTok'ta videolar.

## Oynamak

Klasörde küçük bir sunucu aç, sonra tarayıcıda `http://localhost:8000` adresine git:

```
python3 -m http.server 8000
```

`index.html` dosyasına çift tıklamak yetmez, tarayıcı modelleri böyle yüklemez.

## Klasörler

- `index.html`: oyunun derlenmiş hali
- `src/`: kaynak kod (`*.js`, `css-*.css`, `html-*.html`), `./build.sh` bunları `index.html` yapar
- `models/`: uçak modelleri, uçak başına ayrıntı dosyaları ve bulutlar
- `vendor/`: three.js
- `blender/`: modelleri ve ayrıntıları üreten Blender betikleri

Telefondaki uygulamalar oyunun içindeki canlandırmalardır; gerçek hesaplara bağlanmaz.
