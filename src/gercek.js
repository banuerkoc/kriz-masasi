/* ================= GERÇEK KRİZLER (Kasım 2024 – Kasım 2026) =================
   Her vaka birden fazla kaynakla doğrulandı. Kaynak bağlantıları kartta gösterilir.
   scct: kurban | kaza | onlenebilir
   ========================================================================== */
const GERCEK = [
  { id: "ms-siber-2025", marka: "Marks & Spencer", ulke: "Dünya", yer: "Birleşik Krallık", tarih: "Nisan 2025", kategori: "Siber saldırı",
    ozet: "İngiliz perakendeci M&S, Paskalya döneminde ağır bir siber saldırıya uğradı ve internet siparişlerini durdurmak zorunda kaldı. Saldırganlar müşterilerin ad, e-posta, adres ve doğum tarihi gibi bilgilerine erişti. Şirket saldırının bir insan hatası üzerinden gerçekleştiğini açıkladı.",
    iletisim: "Şirket olayı \"son derece karmaşık ve hedefli bir siber saldırı\" olarak tanımladı ve Mayıs ayında müşteri verilerinin çalındığını duyurdu. CEO Stuart Machin olayı \"yolda bir tümsek\" olarak nitelendirdi. Sonraki açıklamalarda toparlanma takvimi paylaşıldı.",
    sonuc: "İnternet siparişleri yaklaşık altı hafta sonra, 10 Haziran 2025'te kısmen yeniden açıldı; mağazadan teslim hizmeti Ağustos'ta geri geldi. Şirket kriz nedeniyle yıllık faaliyet kârında yaklaşık 300 milyon sterlin kayıp öngördü.",
    ders: "Siber saldırıda ayrıntıları gizli tutmak bazen zorunludur, ama müşterilere neyin ne zaman düzeleceğini düzenli olarak bildirmek güveni korur.",
    scct: "kurban",
    kaynaklar: [
      {ad: "Al Jazeera", url: "https://www.aljazeera.com/economy/2025/5/21/uk-retailer-ms-puts-cyberattack-cost-at-400m-as-disruptions-continue"},
      {ad: "Retail Gazette", url: "https://www.retailgazette.co.uk/blog/2025/06/ms-shares-rise-online-orders/"},
      {ad: "The Register", url: "https://www.theregister.com/2025/08/11/ms_restores_click_collect_following/"}
    ]},
  { id: "coinbase-fidye-2025", marka: "Coinbase", ulke: "Dünya", yer: "ABD", tarih: "Mayıs 2025", kategori: "Veri ihlali ve şantaj",
    ozet: "Kripto para borsası Coinbase, saldırganların yurt dışındaki bazı müşteri destek çalışanlarına rüşvet vererek müşteri verilerini ele geçirdiğini açıkladı. Saldırganlar olayı gizli tutmak karşılığında 20 milyon dolarlık bitcoin istedi. Resmi bildirime göre 69.461 müşteri etkilendi.",
    iletisim: "Şirket olayı kendisi kamuoyuna duyurdu ve ABD Sermaye Piyasası Kurulu'na (SEC) bildirdi. CEO Brian Armstrong fidyeyi ödemeyeceklerini, bunun yerine saldırganların yakalanmasını sağlayacak bilgiye 20 milyon dolar ödül koyduklarını açıkladı. Kandırılarak para gönderen müşterilerin zararını karşılayacağını da duyurdu.",
    sonuc: "Şirket olayın maliyetini 180–400 milyon dolar arasında öngördü. Fidye yerine ödül koyma kararı, şantaja karşı kararlı bir kurumsal duruş örneği olarak geniş yer buldu.",
    ders: "Şantaj karşısında saldırgandan önce davranıp olayı kendisi açıklayan kurum, anlatının kontrolünü geri alıyor.",
    scct: "kurban",
    kaynaklar: [
      {ad: "Fortune", url: "https://fortune.com/crypto/2025/05/15/coinbase-puts-20-million-bounty-on-crooks-who-tried-to-extort-firm-over-stolen-customer-data/"},
      {ad: "SecurityWeek", url: "https://www.securityweek.com/coinbase-rejects-20m-ransom-after-rogue-contractors-bribed-to-leak-customer-data/"}
    ]},
  { id: "cracker-barrel-logo-2025", marka: "Cracker Barrel", ulke: "Dünya", yer: "ABD", tarih: "Ağustos 2025", kategori: "Marka değişikliği tepkisi",
    ozet: "ABD'li restoran zinciri Cracker Barrel, logosunu sadeleştirdi; yıllardır kullanılan fıçıya yaslanmış \"Old Timer\" figürü yeni logoda yoktu. Değişiklik sosyal medyada büyük tepki çekti ve hisseler bir haftada belirgin biçimde düştü.",
    iletisim: "Şirket önce kim olduklarını daha iyi anlatabileceklerini söyleyen bir açıklama yaptı ama logodan vazgeçmedi. Ardından \"Dinleyeceğimizi söylemiştik ve dinledik\" diyerek yeni logonun kaldırılacağını ve Old Timer'ın kalacağını duyurdu.",
    sonuc: "Şirket eski logoya döndü ve tartışma kısa sürede yatıştı. Vaka, köklü bir markada kimlik ögelerini müşterilere danışmadan değiştirmenin riskine örnek olarak sık anılıyor.",
    ders: "Marka değişikliği bir iletişim kararıdır: köklü bir simgeyi kaldırmadan önce sadık müşterilerin bu simgeye ne kadar bağlı olduğu ölçülmelidir.",
    scct: "kaza",
    kaynaklar: [
      {ad: "NBC News", url: "https://www.nbcnews.com/business/business-news/cracker-barrel-logo-rcna227389"},
      {ad: "Atlanta Journal-Constitution", url: "https://www.ajc.com/news/2025/08/cracker-barrel-relents-says-its-old-logo-will-return"}
    ]},
  { id: "astronomer-kisscam-2025", marka: "Astronomer", ulke: "Dünya", yer: "ABD", tarih: "Temmuz 2025", kategori: "Yönetici skandalı",
    ozet: "Bir Coldplay konserinde \"öpücük kamerası\" görüntüsünde, veri şirketi Astronomer'ın CEO'su ile insan kaynakları yöneticisinin sarılırken görüldüğü video viral oldu. Görüntü ve bu süreçte yayılan sahte bir \"CEO özrü\", şirketi bir anda dünya gündemine taşıdı.",
    iletisim: "Şirket önce CEO adına dolaşan açıklamaların sahte olduğunu duyurdu, ardından iki yöneticiyi izne çıkararak bağımsız bir inceleme başlattı ve CEO'nun istifasını açıkladı. Bir hafta sonra oyuncu Gwyneth Paltrow'un \"geçici sözcü\" olarak skandala değil şirketin işine odaklandığı esprili bir video yayımladı.",
    sonuc: "Kurucu ortak geçici CEO oldu, görüntüdeki iki yönetici de şirketten ayrıldı. Paltrow videosu, viral ilgiyi şirketin ürününü tanıtmaya çevirdiği için iletişim uzmanlarından büyük ölçüde olumlu yorum aldı.",
    ders: "Önce sahte bilgiyi düzeltip hesap verebilirliği sağlamak, ancak ondan sonra mizaha başvurmak, viral bir skandalı markaya dönüş fırsatına çevirebilir.",
    scct: "onlenebilir",
    kaynaklar: [
      {ad: "TechCrunch", url: "https://techcrunch.com/2025/07/19/astronomer-ceo-resigns-following-coldplay-concert-scandal"},
      {ad: "TechCrunch", url: "https://techcrunch.com/2025/07/26/astronomer-winks-at-viral-notoriety-with-temporary-spokesperson-gwyneth-paltrow"},
      {ad: "Rolling Stone", url: "https://www.rollingstone.com/music/music-news/couple-caught-coldplay-ceo-resigns-1235389572/"}
    ]},
  { id: "deloitte-yapayzeka-2025", marka: "Deloitte Avustralya", ulke: "Dünya", yer: "Avustralya", tarih: "Ekim 2025", kategori: "Yapay zeka kaynaklı hata",
    ozet: "Deloitte'nin Avustralya Çalışma Bakanlığı için yaklaşık 440 bin Avustralya doları karşılığında hazırladığı raporda var olmayan akademik kaynaklar ve bir federal hakime ait uydurma bir alıntı bulundu. Hataları bir akademisyen ortaya çıkardı. Düzeltilmiş rapora, yazımında üretken yapay zeka kullanıldığını belirten bir not eklendi.",
    iletisim: "Deloitte, sözleşmenin son taksitini iade edeceğini doğruladı ve konunun doğrudan müşteriyle çözüldüğünü söyledi. Hataların yapay zekadan kaynaklanıp kaynaklanmadığı sorusunu yanıtsız bıraktı.",
    sonuc: "Bakanlık düzeltilmiş raporu yayımladı, Deloitte ücretin bir kısmını iade etti. Vaka, danışmanlık sektöründe yapay zeka kullanımının açıklanması tartışmasını büyüttü.",
    ders: "Yapay zeka kullanımı baştan açıklanmazsa, ortaya çıkan hata teknik bir sorundan güven sorununa dönüşür.",
    scct: "onlenebilir",
    kaynaklar: [
      {ad: "AP / BNN Bloomberg", url: "https://www.bnnbloomberg.ca/business/artificial-intelligence/2025/10/07/deloitte-to-partially-refund-australian-government-for-report-with-apparent-ai-generated-errors/"},
      {ad: "Fortune", url: "https://fortune.com/2025/10/07/deloitte-ai-australia-government-report-hallucinations-technology-290000-refund/"},
      {ad: "The Register", url: "https://www.theregister.com/2025/10/06/deloitte_ai_report_australia/"}
    ]},
  { id: "turknet-veri-2025", marka: "TurkNet", ulke: "Türkiye", yer: "Türkiye", tarih: "Mart 2025", kategori: "Veri ihlali",
    ozet: "İnternet servis sağlayıcısı TurkNet'in KVKK'ya yaptığı bildirime göre Şubat 2025'te başlayan bir siber saldırıyla abone verilerine erişildi. İhlal, herkese açık bir şikayet kaydı sayesinde fark edildi. İlk incelemede 244.396 kişinin ad-soyad, telefon, T.C. kimlik numarası, adres ve abonelik bilgilerinin etkilendiği belirlendi.",
    iletisim: "TurkNet 13 Mart 2025'teki kamuoyu açıklamasında siber saldırıyı ve veri tabanının etkilendiğini kabul etti. Hizmette kesinti olmadığını, finansal bilgilerin ve parolaların etkilenmediğini, KVKK ve BTK'ya bilgi verildiğini açıkladı.",
    sonuc: "Kişisel Verileri Koruma Kurulu ihlal bildiriminin internet sitesinde ilan edilmesine karar verdi; şirket incelemenin sürdüğünü bildirdi.",
    ders: "İhlalin kurum içinden değil bir dış şikayetle fark edilmesi, erken uyarı sistemlerinin de itibar yönetiminin bir parçası olduğunu gösterir.",
    scct: "kurban",
    kaynaklar: [
      {ad: "LOG", url: "https://www.log.com.tr/kvkk-buyuk-turknet-veri-sizintisi-hakkinda-resmi-aciklama-yapti/"},
      {ad: "CNBC-e", url: "https://www.cnbce.com/teknoloji/kvkkdan-hacklenen-turknet-ile-ilgili-aciklama-kac-kisinin-verileri-sizdirildi-h10810"}
    ]},
  { id: "mango-tr-veri-2025", marka: "Mango", ulke: "Türkiye", yer: "Türkiye", tarih: "Ekim 2025", kategori: "Tedarikçi kaynaklı veri ihlali",
    ozet: "Moda markası Mango, hizmet aldığı bir pazarlama sağlayıcısında yetkisiz erişim yaşandığını ve müşterilerin iletişim bilgilerinin ele geçirildiğini duyurdu. KVKK'ya yapılan bildirime göre Türkiye'de 4.349.620 kişi etkilendi. Ad, ülke, posta kodu, telefon ve e-posta bilgileri sızdı.",
    iletisim: "Mango, müşterilerine e-posta göndererek ihlali bildirdi. Kendi sistemlerinin etkilenmediğini; banka, kart, kimlik ve giriş bilgilerinin sızmadığını belirtti ve müşterileri oltalama girişimlerine karşı uyardı. KVKK da ihlal bildirimini ilan etti.",
    sonuc: "Bildirimler e-postayla yapıldı, Türkiye ayağı KVKK duyurusuyla kamuoyuna açıklandı.",
    ders: "Veri bir tedarikçiden sızsa bile müşteri markayı sorumlu tutar; tedarikçi riski de iletişim planının parçası olmalıdır.",
    scct: "kurban",
    kaynaklar: [
      {ad: "CNBC-e", url: "https://www.cnbce.com/gundem/kvkkdan-mango-aciklamasi-veri-ihlali-43-milyon-kisiyi-etkiledi-h18675"},
      {ad: "Malwarebytes", url: "https://www.malwarebytes.com/blog/news/2025/10/mango-discloses-data-breach-at-third-party-provider"},
      {ad: "TechRadar", url: "https://www.techradar.com/pro/security/sensitive-customer-info-exposed-in-mango-data-breach-heres-what-we-know"}
    ]},
  { id: "bosch-tr-reklam-2026", marka: "Bosch Türkiye", ulke: "Türkiye", yer: "Türkiye", tarih: "Mayıs 2026", kategori: "Reklam tepkisi",
    ozet: "Bosch Türkiye'nin Anneler Günü reklamında, çocuklarından söz ettiği sanılan iki kadının aslında evcil hayvanlarını anlattığı ortaya çıkıyordu. Reklam, anneliği değersizleştirdiği gerekçesiyle sosyal medyada yoğun eleştiri aldı; Aile ve Sosyal Hizmetler Bakanı da tepki gösterdi.",
    iletisim: "Bosch Türkiye, 3 Mayıs 2026'da reklamı yayımlandığı tüm dijital mecralardan kaldırdı. Haberlere göre şirket kaldırma dışında kapsamlı bir açıklama yapmadı. Aynı gün RTÜK inceleme başlatıldığını duyurdu.",
    sonuc: "Reklam kısa sürede yayından kaldırıldı ve RTÜK incelemesi başladı.",
    ders: "Duygusal değeri yüksek bir özel günde yapılan esprili kampanyalar, yayından önce farklı kitlelerle test edilmezse kısa sürede krize dönüşebilir.",
    scct: "kaza",
    kaynaklar: [
      {ad: "CNBC-e", url: "https://www.cnbce.com/haberler/tepkilerin-odagindaki-boschun-anneler-gunu-reklami-yayindan-kaldirildi-h29363"},
      {ad: "bianet", url: "https://bianet.org/haber/yeni-safak-hedef-gosterdi-bosch-turkiyenin-kopek-annesi-reklami-yayindan-kaldirildi-319283"}
    ]},
  { id: "tahsildaroglu-peynir-2026", marka: "Tahsildaroğlu", ulke: "Türkiye", yer: "Türkiye", tarih: "Temmuz 2026", kategori: "Gıda güvenliği ve toplatma",
    ozet: "Alo 174 Gıda Hattı'na gelen bir şikayet üzerine bir zincir marketten Tahsildaroğlu marka beyaz peynir numunesi alındı. Laboratuvar analizinde 290625 parti numaralı ürün mikrobiyolojik açıdan uygunsuz bulundu; basında Listeria tespit edildiği yer aldı. Tarım ve Orman Bakanlığı bu partinin toplatılmasına karar verdi.",
    iletisim: "Şirket, ilgili partinin önlem olarak piyasadan çekildiğini ve tesisinin denetlendiğini duyurdu. Kendi yaptırdığı testlerde Listeria bulgusuna rastlanmadığını, ürünün ayrı bir hatta üretildiğini ve diğer ürünlerinde uygunsuzluk bulunmadığını belirtti.",
    sonuc: "Söz konusu partideki ürünler toplatılıp imha edildi; Bakanlık diğer numunelerin incelendiğini açıkladı. Bazı haberlerde, aynı tesiste üretilen başka partilerin toplatma kapsamına alınmamasının tartışıldığı aktarıldı.",
    ders: "Gıda krizinde resmi bulguya itiraz etmek ancak şeffaf test sonuçları ve tüketiciye net talimatlarla birlikte verilirse güven yaratır.",
    scct: "kaza",
    kaynaklar: [
      {ad: "Euronews Türkçe", url: "https://tr.euronews.com/2026/07/24/bakanlik-tahsildaroglu-peynirini-toplatti-uygunsuzluk-tespit-edildi"},
      {ad: "Habertürk", url: "https://www.haberturk.com/beyaz-peynirde-listeria-bakterisi-cikmisti-tahsildaroglundan-aciklama-geldi-gerekli-tedbirler-alindi-diger-urunlerde-sorun-yok-3901022-ekonomi"},
      {ad: "Karar", url: "https://www.karar.com/guncel-haberler/tahsildaroglundan-listeria-bakterisi-aciklamasi-bir-parti-urun-2061673"}
    ]},
  { id: "turknet-kesinti-2026", marka: "TürkNet", ulke: "Türkiye", yer: "Türkiye", tarih: "Temmuz 2026", kategori: "Hizmet kesintisi",
    ozet: "31 Temmuz 2026'da TürkNet abonelerinin önemli bir kısmı Türkiye genelinde yaklaşık üç saat internete bağlanamadı. Kesinti sırasında şirketin mobil uygulamasına ve çağrı merkezine de ulaşılamadı.",
    iletisim: "Şirket sosyal medyadan Türkiye genelinde kesinti yaşandığını ve teknik ekiplerin çalıştığını duyurdu. Birkaç saat sonraki ikinci açıklamada, sorunun internet trafiğini yönlendiren sistemlerdeki beklenmedik bir durumdan kaynaklandığını ve erişimin kademeli olarak geri geldiğini bildirdi.",
    sonuc: "Erişim aynı gün kademeli olarak yeniden sağlandı. Şirket ayrıntılı bir teknik açıklama yapmadı; haberlerde abonelere telafi açıklandığına dair bilgi yok.",
    ders: "Kesinti sırasında destek kanalları da kapalıysa, sosyal medyadan sık bilgi vermek tek köprüdür; kesinti bittikten sonra nedeni ve telafiyi açıklamak gerekir.",
    scct: "kaza",
    kaynaklar: [
      {ad: "Euronews Türkçe", url: "https://tr.euronews.com/2026/07/31/internet-erisimi-kademeli-olarak-geri-geliyor-turknet-kesintisinin-sebebi-ne"},
      {ad: "BirGün", url: "https://www.birgun.net/haber/turknet-coktu-binlerce-kullanici-erisim-sorunu-yasiyor-726689"},
      {ad: "Cumhuriyet", url: "https://cumhuriyet.com.tr/turkiye/turkiye-genelinde-internet-kesintisi-turknet-coktu-binlerce-kullanici-erisim-sorunu-yasadi-kesintinin-sebebi-belli-oldu-2525344"}
    ]}
];
