# Hasan Solo Türk

Tarayıcıda çalışan 3D uçak oyunu: 7 gerçek uçak, 30 motor, gerçekçi uçuş fiziği.

## Oynamak

Klasörde küçük bir sunucu aç, sonra tarayıcıda `http://localhost:8000` adresine git:

```
python3 -m http.server 8000
```

`index.html` dosyasına çift tıklamak yetmez, tarayıcı modelleri böyle yüklemez.

## Klasörler

- `index.html`: oyunun derlenmiş hali
- `src/`: kaynak kod, `./build.sh` bunları `index.html` yapar
- `models/`: uçak modelleri ve bulutlar
- `vendor/`: three.js
- `blender/`: modelleri üreten Blender betikleri
