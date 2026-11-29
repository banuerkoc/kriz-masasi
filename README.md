# İKÇÜ Ders Konukluğu: Kurumsal İletişimde Çeviklik ve AI

İzmir Katip Çelebi Üniversitesi, Halkla İlişkiler ve Reklamcılık bölümü için hazırlanan ders konukluğu materyalleri.

- **Tarih:** Pazartesi 19 Ekim 2026, 10:00
- **Süre:** 1,5 saat
- **Konuşmacı:** Banu Erkoç
- **Organizasyon:** Ali Rıza Tunçer (ART Brand Atelier), Burcu Hoca (İKÇÜ)

## Akış

| Süre | Bölüm |
|---|---|
| 10 dk | Açılış: Çeviklik nedir? Kriz anında ilk açıklama için ne kadar süre var? |
| 15 dk | AI ile çeviklik: dinleme, üretim, test, kriz hazırlığı. Çevik iletişim döngüsü. |
| 15 dk | Kurumsal iletişim panelinin gösterimi |
| 20 dk | Öğrencilere özel aracın canlı demosu ve "bunu nasıl yaptım" |
| 10 dk | Sınırlar ve etik: uydurulan bilgi, KVKK, marka sesi, sorumluluk |
| 20 dk | Soru-cevap ve kapanış (araç linki / QR kod) |

## Öğrencilere özel araç

Aday fikirler:
1. **Kriz İlk 60 Dakika simülatörü** (önerilen): senaryo seçilir, araç ilk açıklama taslağını, olası gazeteci sorularını ve kanal planını çıkarır.
2. **Tek mesaj, beş kanal:** bir duyuru LinkedIn, Instagram, basın bülteni, iç duyuru ve SMS için uyarlanır.
3. **Paydaş gözüyle oku:** bir metin çalışan, gazeteci, müşteri ve yatırımcı gözünden yorumlanır.

Canlı demoda internet kesilirse diye araca önceden hazırlanmış senaryolar da konacak.

## Dosyalar

- `kriz-masasi.html`: yayınlanan tek sayfa. Elle düzenlenmez, `./build.sh` ile üretilir.
- `src/senaryolar.js`: altı kurgusal kriz senaryosu. Her senaryoda beş karar aşaması, gündem sinyalleri, seçeneklerin etkisi (güven, yayılım, moral), aşama dersleri, AI'ın sorunlu ilk taslağı, düzeltilmiş açıklama, gazeteci soruları ve kanal planı var.
- `src/gercek.js`: son iki yılda Türkiye'de ve dünyada yaşanan gerçek iletişim krizleri. Her vaka kaynak bağlantılarıyla birlikte.
- `src/kutuphane.js`: SCCT kümeleri, strateji metinleri ve prompt kütüphanesi.
- `src/head.html`: görünüm ve sayfa iskeleti.
- `src/logic.js`: aşamalı karar simülasyonu (sayaç yok), kriz karnesi, radar, SCCT puanı, ton kontrolü, gerçek krizler sekmesi, PDF.
- `brif/`: senaryo başına iki sayfalık hazırlık brifleri. İçerik `brif/icerik.js` dosyasında; `sh brif/pdf.sh` HTML'leri üretip Chrome ile `docs/brifler/` altına PDF olarak yazar. Brifler sonraki aşamaları ve doğru seçenekleri içermez.
- `assets/`: logolar (derleme sırasında sayfaya gömülür).

Sayfada canlı AI çağrısı yoktur; bütün metinler kütüphaneden gelir.
