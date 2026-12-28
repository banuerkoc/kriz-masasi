# Kriz Masası

Altı kurumsal kriz senaryosuyla bireysel ya da takım halinde yürütülen kriz iletişimi simülasyonu. Hazırlayan: Banu Erkoç.

## Dosyalar

- `kriz-masasi.html`: yayınlanan tek sayfa. Elle düzenlenmez, `./build.sh` ile üretilir.
- `src/senaryolar.js`: altı kurgusal kriz senaryosu. Her senaryoda beş karar aşaması, gündem sinyalleri, seçeneklerin etkisi (güven, yayılım, moral), aşama dersleri, AI'ın sorunlu ilk taslağı, düzeltilmiş açıklama, gazeteci soruları ve kanal planı var.
- `src/gercek.js`: son iki yılda Türkiye'de ve dünyada yaşanan gerçek iletişim krizleri. Her vaka kaynak bağlantılarıyla birlikte.
- `src/kutuphane.js`: SCCT kümeleri, strateji metinleri ve prompt kütüphanesi.
- `src/head.html`: sayfa iskeleti ve temel stiller.
- `src/masa.css`: güncel arayüz (masa, dosyalar, durum çubuğu); derlemede sayfaya eklenir.
- `src/logic.js`: aşamalı karar simülasyonu (sayaç yok), kriz karnesi, radar, SCCT puanı, ton kontrolü, gerçek krizler sekmesi, PDF.
- `brif/`: senaryo başına iki sayfalık hazırlık brifleri. İçerik `brif/icerik.js` dosyasında; `sh brif/pdf.sh` HTML'leri üretip Chrome ile `docs/brifler/` altına PDF olarak yazar. Brifler sonraki aşamaları ve doğru seçenekleri içermez.
- `sahne/`: senaryo görsellerini ve risk kadranını üreten ışın izleyici (Metal, Swift). `zsh sahne/hepsi.sh <klasör>` altı sahneyi, `sahne/cek.sh` tek sahneyi çeker; ekran ve ambalaj yazıları `sahne/doku/doku.html` içinde.
- `docs/gorsel/`: sitede kullanılan görseller.
- `assets/`: logolar (derleme sırasında sayfaya gömülür).

Sayfada canlı AI çağrısı yoktur; bütün metinler kütüphaneden gelir.
