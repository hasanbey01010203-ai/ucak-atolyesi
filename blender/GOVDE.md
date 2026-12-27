# Uçak ve helikopter yüzeyleri

Ana paketler korunur. Seçili aracın Blender'da hazırlanmış ek parçaları ile yüzey gölgeleri `models/airframe/<id>.bin` dosyasından yüklenir. Ek indirme bitene kadar uçuşa ana modelle devam edilir. Otopark ve uzaktaki oyuncular bu ek parçaları yüklemez.

## Yeniden üretim

Proje kökünde, NumPy ve embreex yüklü Python 3 ile ilk komutu çalıştırın. İkinci adım Blender 4.3 ve kendi Python ortamını kullanır. İki adımda da aynı geçici dizini kullanın.

```sh
OPENBLAS_NUM_THREADS=1 python3 blender/bake_fleet.py
blender -b -t 2 --factory-startup --python-exit-code 1 --python blender/detail_fleet.py
sh build.sh
```

Önce ana gövde paketlerini üretin. Geometri veya köşe sırası değişirse yukarıdaki adımları tekrar çalıştırın. AO hesabında hareketli iniş takımları ve cam yüzeyler gölge oluşturmaz. Statik detaylar gövdeyle esner. Helikopterde iki ek parti ana rotor ve kuyruk rotorunun kendi eksenlerinde döner.

Dosyanın ilk dört baytı küçük bayt sıralamasında JSON başlık uzunluğudur. Başlıkta model adı, geometri sırası, köşe sayısı, bayt konumu ve ölçek bulunur. Gölge her köşe için 1 bayttır. Detay köşelerinde konum eksen başına 16 bit, normal ve renk bileşen başına 8 bit, indisler 16 bittir.
