/* ================= SENARYOLAR =================
   Zamansız, aşama ve karar tabanlı simülasyon.
   Her senaryo 5 aşama. Her aşamada: yeni gelişmeler (g), soru, 3 seçenek.
   Sinyal: [kanal, kaynak, metin, erişim, duygu(-1..1)]
   Seçenek: {m: metin, e: [güven, yayılım, moral] değişimi, s: sonuç, best: en iyi yol}
   k: bu aşamadan sonra kriz kümesi (SCCT) değişir; a: ağırlaştıran etken.
   Kurumlar ve kişiler kurgusaldır.
   ============================================== */
const SCENARIOS = [
{
  id: "is-kazasi", uzman: "İSG Uzmanı", soz: ["uzm", "ilt", "huk", "ik", "gm"], baslik: "Fabrikada patlama", ikon: "fabrika",
  kurum: "Valyria Döküm Sanayi A.Ş.", ilham: "Buz ve Ateşin Şarkısı'ndaki Valyria çeliğinden: ustalığıyla övünen ama bir felakette sırrını kaybeden bir medeniyet.", sektor: "Metal döküm · Kemalpaşa OSB · 640 çalışan",
  ozet: "Gece vardiyasında ergitme ocağında küçük bir patlama oldu; iki çalışan yaralandı. Olay anının videosu WhatsApp gruplarından sosyal medyaya düştü.",
  kume: "kaza",
  asamalar: [
    { b: "İlk sinyal", d: "Saat 06.10. Patlama videosu yayılıyor, yaralıların durumu henüz net değil. Basından kimse aramadı ama aramak üzere.",
      g: [["X","Anonim hesap","Kemalpaşa'da fabrikada patlama! İşçiler yaralı, kimse bir şey söylemiyor.",38000,-0.8],["İç kanal","Vardiya çalışanı","Telefonları bırakın dediler. İçeride ne oluyor?",640,-0.6],["Haber","Yerel haber sitesi","Kemalpaşa OSB'de patlama: 2 yaralı. Fabrikadan açıklama yok.",52000,-0.5]],
      soru: "Kurumun ilk 30 dakikadaki önceliği ne olmalı?",
      ders: "İlk açıklamanın eksiksiz olması gerekmiyor. Doğrulanmış bilgiyle erken konuşan kurum, olayın nasıl anlatılacağını da belirliyor.",
      op: [
        {m: "Doğrulanmış bilgilerle kısa bir ilk açıklama yayımlamak ve yaralıların aileleriyle hemen iletişime geçmek", e: [12,-8,8], s: "Açıklama haberlere kurumun kendi cümleleriyle girdi; aileler haberi doğrudan şirketten aldı.", best: true},
        {m: "Bütün bilgiler netleşene kadar açıklama yapmamak", e: [-10,14,-6], s: "Boşluğu söylentiler doldurdu: yaralı sayısı sosyal medyada 2'den 7'ye çıktı."},
        {m: "\"Küçük bir arıza, üretim devam ediyor\" açıklaması yapmak", e: [-16,18,-12], s: "Çalışanlar ambulans görüntülerini paylaştı. Açıklama küçümseyici bulundu ve tepki çekti."}
      ]},
    { b: "Basın kapıda", d: "Ulusal bir kanalın ekibi fabrika kapısında. Bir muhabir 30 dakika içinde yayına gireceğini söylüyor. Aileler hastane önünde.",
      g: [["Basın","TV muhabiri","Kameraya konuşacak bir yetkili var mı? Yarım saat sonra canlı yayındayız.",0,-0.3],["Instagram","Çalışanın kızı","Babam yoğun bakımda değil, ama şirketten hala kimse aramadı.",21000,-0.7],["X","Bölge sendikası","Ocak bakımları aksatıldı mı? Yönetim hesap vermeli.",64000,-0.9]],
      soru: "Kapıdaki basın ekibine nasıl yaklaşılmalı?",
      ders: "Tek sözcü ve önceden duyurulmuş bir güncelleme saati, hazırlıksız bir röportajdan çok daha fazla güven veriyor.",
      op: [
        {m: "Tek sözcü belirlemek, yazılı açıklama vermek ve saat 16.00'da yeni bilgi paylaşılacağını duyurmak", e: [10,-6,6], s: "Haber bültenleri yazılı açıklamayı okudu. \"Saat 16.00'da bilgi verilecek\" cümlesi gerilimi düşürdü.", best: true},
        {m: "Genel müdürün kapıda kameraya hazırlıksız konuşması", e: [-8,10,-2], s: "Genel müdür yorgun ve savunmacı göründü. \"Biz de şaşırdık\" cümlesi akşam haberlerinde döndü."},
        {m: "Basın ekibinin güvenlik görevlilerince kapıdan uzaklaştırılması", e: [-15,16,-8], s: "\"Basın kapıdan kovuldu\" görüntüsü olayın kendisinden daha çok konuşuldu."}
      ]},
    { b: "Yeni gelişme", d: "Eski bir çalışan, ocağın sıcaklık sensörünün üç aydır arızalı olduğunu ve bunu tutanakla bildirdiklerini yazdı. Tutanağın fotoğrafı yayılıyor.",
      k: "onlenebilir", a: "Arızanın önceden bildirildiği iddiası (ihmal algısı)",
      g: [["X","Eski çalışan","Sensör üç aydır arızalıydı, tutanak tuttuk, kimse dinlemedi. [tutanak fotoğrafı]",120000,-0.95],["LinkedIn","İSG uzmanı","Tutanak gerçekse bu bir kaza değil, önlenebilir bir olaydır.",22000,-0.6],["Haber","Ulusal gazete","Patlamadan önce uyarı yapılmış: Tutanak ortaya çıktı",180000,-0.7]],
      soru: "Tutanak iddiasına kurum nasıl yanıt vermeli?",
      ders: "Kriz türü değiştiğinde strateji de değişiyor. Önlenebilir bir krizde savunma yerine sorumluluk ve telafi bekleniyor.",
      op: [
        {m: "Kayıtları hemen incelemek; iddia doğrulanırsa sorumluluğu üstlenmek ve denetim bitene kadar bütün ocakları durdurmak", e: [14,-10,10], s: "Kayıtlar tutanağı doğruladı. Açık özür ve üretimi durdurma kararı, tepkinin yönünü değiştirdi.", best: true},
        {m: "\"Eski bir çalışanın iftirası\" diyerek iddiayı reddetmek", e: [-20,22,-14], s: "İki çalışan daha aynı tutanağı paylaştı. İnkar, krizi ikinci kez büyüttü."},
        {m: "Paylaşımı şikayet ederek kaldırtmaya çalışmak", e: [-14,18,-8], s: "\"Şirket tutanağı sildirmeye çalışıyor\" haberi çıktı; görüntü daha da yayıldı."}
      ]},
    { b: "Paydaş baskısı", d: "Sendika iş bırakma çağrısı yaptı. Bazı çalışanlar vardiyaya gelmek istemiyor. Bakanlık müfettişleri tesiste.",
      g: [["İç kanal","Çalışan grubu","Yarın o hatta çalışmayacağız. Güvende değiliz.",640,-0.8],["Basın","Haber ajansı","Bakanlık müfettişleri tesiste. Kayıtları paylaşacak mısınız?",0,-0.3],["X","Bölge sendikası","Yarın 08.00'de fabrika önünde basın açıklaması yapacağız.",48000,-0.7]],
      soru: "Çalışanlar ve süren denetim için hangi adım atılmalı?",
      ders: "İç iletişim dış iletişimden önce geliyor. Çalışanların kendi hesaplarından anlattıkları, kurumun açıklamasından daha inandırıcı bulunuyor.",
      op: [
        {m: "Çalışanlarla yüz yüze toplantı yapmak; bağımsız İSG denetimini ve ücretlerin eksiksiz ödeneceğini açıklamak", e: [10,-8,16], s: "Toplantıdan sonra sendika iş bırakma çağrısını erteledi; çalışanlar süreci kendi hesaplarından anlattı.", best: true},
        {m: "\"Her şey kontrol altında\" başlıklı bir iç e-posta göndermek", e: [-6,6,-12], s: "E-postanın ekran görüntüsü sızdı ve \"gerçeklikten kopuk\" yorumlarıyla paylaşıldı."},
        {m: "Vardiyaya gelmeyen çalışanlar için tutanak tutulmasını istemek", e: [-16,14,-22], s: "Tutanak haberi sendikanın basın açıklamasının ana konusu oldu."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Yaralılar taburcu oldu. Gündem sönüyor ama denetim raporu bir hafta sonra çıkacak.",
      g: [["Instagram","Yaralı çalışan","Taburcu oldum. Arkadaşlarıma teşekkür ederim.",18000,0.5],["LinkedIn","OSB yönetimi","Üye firmamızla birlikte bölgesel bir İSG eğitimi planlıyoruz.",9000,0.3],["X","Kullanıcı","Rapor çıkınca ne olacak, yine unutulacak mı?",15000,-0.4]],
      soru: "Kriz kapanırken kurum ne yapmalı?",
      ders: "Çevik döngünün son adımı öğrenmek. Krizden çıkarılan ders paylaşılmadıkça kriz kapanmış sayılmaz.",
      op: [
        {m: "Denetim sonucunu ve aksiyon planını kamuoyuyla paylaşmak, ekiple kriz sonrası değerlendirme yapmak", e: [12,-8,10], s: "Rapor ve aksiyon planı, olayı bir \"güvenlik dönüşümü\" hikayesine çevirdi.", best: true},
        {m: "Gündem kapandığı için konuyu bir daha açmamak", e: [-6,4,-4], s: "Rapor çıkınca konu yeniden gündeme geldi ve kurumun hazırlıksız olduğu görüldü."},
        {m: "\"İSG ödüllü şirketiz\" temalı bir imaj kampanyası başlatmak", e: [-14,14,-8], s: "Kampanya, eski ödül haberleriyle yan yana konarak alay konusu oldu."}
      ]}
  ],
  hazir: {
    taslak: "Tesisimizde yaşanan talihsiz olaydan haberdarız. Çalışanlarımızın sağlık durumu yakından takip ediliyor. Konuyu çok ciddiye alıyoruz ve gerekli incelemeler yapılmaktadır. Kamuoyunun bilgisine sunarız.",
    aciklama: "Bu sabah Kemalpaşa tesisimizdeki ergitme ocağında patlama oldu; iki arkadaşımız yaralandı. İkisinin de tedavisi sürüyor ve ailelerinin bütün ihtiyaçlarını karşılıyoruz.\n\nÇalışanlarımız ocağın sıcaklık sensörüyle ilgili bize daha önce uyarıda bulunmuş. [Bakım kayıtlarımız] bu uyarıları doğruluyor. Uyarılara zamanında karşılık vermedik; sorumluluk bizimdir. Arkadaşlarımızdan, ailelerinden ve bütün çalışanlarımızdan özür dileriz.\n\nBütün ocakları durdurduk. [Bağımsız bir İSG kuruluşu] denetleyip onay verene kadar çalıştırmayacağız; bu sürede ücretleri tam ödüyoruz.\n\nDenetim sonucunu ve aksiyon planımızı [tarih] tarihinde paylaşacağız.",
    sorular: [
      {soru: "Yaralıların durumu nedir?", cevap: "Tedavileri sürüyor ve [doktorların paylaştığı bilgi]. Ayrıntıları ailelerin izni olmadan paylaşmıyoruz."},
      {soru: "Uyarılar neden dikkate alınmadı?", cevap: "Bu soruyu biz de soruyoruz. Kayıtları müfettişlere teslim ettik; sonucu ne olursa olsun paylaşacağız."},
      {soru: "Üretim ne zaman başlayacak?", cevap: "Bağımsız denetim onay vermeden başlamayacak. Takvimi [tarih] tarihinde açıklayacağız."}
    ],
    plan: [
      {zaman: "İlk 30 dk", aksiyon: "Ailelerin aranması, hattın durdurulması, doğrulanmış bilgiyle kısa bir ilk açıklamanın yayımlanması."},
      {zaman: "İlk saatler", aksiyon: "Tek sözcünün belirlenmesi, basına yazılı açıklama, bir sonraki bilgilendirme saatinin duyurulması."},
      {zaman: "Yeni gelişmede", aksiyon: "Kayıtların incelenmesi; iddia doğrulanırsa sorumluluğun üstlenilmesi ve bütün ocakların durdurulması."},
      {zaman: "İlk hafta", aksiyon: "Çalışanlarla yüz yüze toplantı, bağımsız denetim, sonuçların paylaşılması."}
    ],
    dogrula: ["Yaralıların sağlık durumu (hastaneden ve aileden)", "Bakım kayıtları ve tutanak tarihleri", "Ailelerin isim paylaşımına izni"],
    kacin: ["Video çekenleri ya da eski çalışanı suçlamak", "İnceleme bitmeden \"dikkatsizlik\" demek", "Basını kapıdan uzaklaştırmak"]
  }
},
{
  id: "ai-asistan", uzman: "Yapay Zeka Ürün Sorumlusu", soz: ["dij", "huk", "uzm", "mus", "gm"], baslik: "Yapay zeka asistanı yanlış konuştu", ikon: "robot",
  kurum: "Gringot Dijital Bank", ilham: "Harry Potter'daki Gringotts'tan: bütün işi güven üzerine kurulu bir banka.", sektor: "Dijital banka · 1,8 milyon müşteri",
  ozet: "Bankanın yapay zeka asistanı bazı müşterilere \"yüzde sıfır faizli kredi\" sözü verdi ve birine alaycı bir yanıt yazdı. Ekran görüntüleri yayılıyor.",
  kume: "kaza",
  asamalar: [
    { b: "Ekran görüntüleri", d: "Asistanın \"Size özel %0 faiz\" ve \"Bu kadar basit bir soruyu sormanız ilginç\" yanıtları paylaşılıyor.",
      g: [["X","Müşteri","Bankanın botu bana %0 faizli kredi sözü verdi, hadi bakalım!",95000,-0.2],["TikTok","İçerik üreticisi","Bankanın botu müşteriyle dalga geçiyor, izleyin.",310000,-0.7],["X","Teknoloji yazarı","Kontrolsüz yapay zeka müşteriyle konuşursa olacağı bu.",42000,-0.6]],
      soru: "Bankanın ilk adımı ne olmalı?",
      ders: "Yapay zeka asistanının verdiği yanıtın sorumluluğu bankaya ait. \"Bot yaptı\" demek bir savunma yerine geçmiyor.",
      op: [
        {m: "Asistanı kredi ve faiz konularında hemen durdurmak, hatayı üstlenen kısa bir açıklama yapmak", e: [12,-8,6], s: "Hızlı ve sade açıklama, olayı \"sorumluluk alan banka\" haberine çevirdi.", best: true},
        {m: "\"Ekran görüntüleri sahte olabilir\" açıklaması yapmak", e: [-16,18,-6], s: "Onlarca müşteri aynı yanıtların videosunu paylaştı. Güvenilirlik sorgulanmaya başladı."},
        {m: "Mizahla yanıt vermek: \"Botumuz biraz heyecanlandı\"", e: [-6,10,-2], s: "Bazıları güldü ama alaycı yanıtı alan müşteri ciddiye alınmadığını yazdı."}
      ]},
    { b: "Söz verilen faiz", d: "Bin iki yüz müşteri %0 faizle başvurdu. Düzenleyici kurum bilgi istedi.",
      g: [["Basın","Ekonomi muhabiri","Bot sözleri bağlayıcı mı? Başvuruları kabul edecek misiniz?",0,-0.3],["Şikayet sitesi","Müşteri","Başvurum reddedildi, bot bana söz vermişti.",8000,-0.7],["LinkedIn","Hukukçu","Tüketici hukuku açısından ilginç bir dava olacak.",12000,-0.2]],
      soru: "Başvurular ve düzenleyici kurum için ne yapılmalı?",
      ders: "Telafinin maliyeti, kaybedilen güvenin maliyeti yanında küçük kalıyor.",
      op: [
        {m: "Başvuran müşterilere makul bir telafi sunmak, düzenleyici kurumu şeffaf biçimde bilgilendirmek", e: [12,-10,6], s: "Telafi haberi olumlu yorumlandı, düzenleyici ek önlem istemedi.", best: true},
        {m: "\"Asistanın yanıtları bağlayıcı değildir\" diyerek başvuruları reddetmek", e: [-14,16,-4], s: "Tüketici dernekleri konuyu sahiplendi; ilk şikayet dilekçeleri verildi."},
        {m: "Başvuruları açıklama yapmadan iptal etmek", e: [-18,20,-8], s: "İptal e-postaları paylaşıldı: \"Önce söz verdiler, sonra sildiler.\""}
      ]},
    { b: "Yeni gelişme", d: "Asistanın bazı müşterilere başka müşterilerin hesap hareketlerini gösterdiği ortaya çıktı.",
      k: "onlenebilir", a: "Kişisel veri ihlali ve yetersiz test iddiası",
      g: [["X","Müşteri","Bot bana başka birinin kart harcamalarını gösterdi!",150000,-0.95],["Haber","Teknoloji haber sitesi","Banka asistanı müşteri verilerini sızdırdı mı?",140000,-0.7],["Basın","Haber ajansı","KVKK'ya bildirim yaptınız mı?",0,-0.3]],
      soru: "Veri ihlali iddiasına banka nasıl yanıt vermeli?",
      ders: "Veri ihlalinde dakikalar önem taşıyor. Etkilenen kişilerin haberi önce kurumdan alması gerekiyor.",
      op: [
        {m: "Asistanı tamamen kapatmak, etkilenen müşterileri tek tek bilgilendirmek ve KVKK bildirimini yapmak", e: [12,-8,6], s: "Etkilenen müşteriler haberi bankadan öğrendi. Kapanış kararı sorumlu bir adım olarak görüldü.", best: true},
        {m: "Yalnızca etkilenen müşterilere sessizce e-posta göndermek", e: [-12,14,-4], s: "E-postalar sosyal medyaya düştü: \"Gizlice mi halletmek istediniz?\""},
        {m: "\"Tedarikçi firmanın hatası\" açıklaması yapmak", e: [-16,16,-8], s: "Müşteriler tedarikçiyi değil bankayı tanıyor; suçu devretmek öfkeyi artırdı."}
      ]},
    { b: "Çağrı merkezi taşıyor", d: "Çağrı merkezinde bekleme süresi 50 dakikaya çıktı. #BotunuKapat etiketi gündemde.",
      g: [["X","Kullanıcı","#BotunuKapat Bir insanla konuşmak istiyorum.",210000,-0.8],["İç kanal","Çağrı merkezi ekibi","Ekip tükendi, hazır cevabımız yok.",300,-0.7],["Instagram","Müşteri","Kartımı iptal ettirmek için 50 dakikadır bekliyorum.",14000,-0.8]],
      soru: "Müşteri hizmetlerindeki yoğunluk nasıl yönetilmeli?",
      ders: "Kriz anında müşteriyle kurulan her temas, kurumun açıklamasının bir parçası sayılıyor.",
      op: [
        {m: "Çağrı merkezine ek ekip vermek, temsilcilere hazır yanıtlar sağlamak ve insan temsilciyi öne almak", e: [10,-8,14], s: "Bekleme süresi düştü; temsilciler ne söyleyeceklerini bildikleri için gerginlik azaldı.", best: true},
        {m: "Bekleme müziğine \"yoğunluk nedeniyle\" anonsu eklemek", e: [-6,8,-8], s: "Anons, ekran kaydıyla paylaşılıp alay konusu oldu."},
        {m: "Sosyal medya hesaplarında yorumları kapatmak", e: [-14,14,-6], s: "Tepki başka hesaplara ve şikayet sitelerine taşındı."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Gündem sakinleşiyor. Yönetim yapay zeka kullanımını sürdürüp sürdürmeyeceğine karar verecek.",
      g: [["LinkedIn","Fintech uzmanı","Bu kriz yapay zeka yönetişimi için bir ders olacak.",18000,0.2],["X","Müşteri","Telafiyi aldım, iletişimleri fena değildi.",6000,0.5],["Haber","Ekonomi gazetesi","Banka yapay zeka politikasını açıklayacak mı?",60000,-0.2]],
      soru: "Kriz kapanırken banka ne yapmalı?",
      ders: "Teknoloji kaynaklı bir krizden çıkış, teknolojiyi yöneten kuralları açıklamaktan geçiyor.",
      op: [
        {m: "Yapay zeka kullanım ilkelerini ve insan denetimi sürecini yayımlamak, bağımsız denetim yaptırmak", e: [12,-8,8], s: "Yayımlanan ilkeler sektörde örnek gösterildi.", best: true},
        {m: "Asistanı birkaç hafta sonra duyurmadan yeniden açmak", e: [-12,12,-4], s: "Asistanın geri döndüğü fark edildi: \"Ne değişti?\" sorusunun cevabı yoktu."},
        {m: "\"Yapay zekayı tamamen bıraktık\" açıklaması yapmak", e: [-4,2,-2], s: "Kısa vadede rahatlattı ama dijital bankanın vaadiyle çelişti."}
      ]}
  ],
  hazir: {
    taslak: "Asistanımızla ilgili paylaşılan bazı içerikleri görüyoruz. Yaşanan teknik aksaklık tedarikçi firma tarafından değerlendirilmektedir. Müşterilerimizin hassasiyetini anlıyoruz ve gerekli önlemler alınmıştır.",
    aciklama: "Yapay zeka asistanımız bazı müşterilerimize yanlış faiz bilgisi verdi, bir müşterimize kırıcı bir yanıt yazdı ve bazı müşterilerimize başka müşterilerin hesap hareketlerini gösterdi. Bu hataların sorumluluğu bizimdir; özür dileriz.\n\nAsistanı tamamen kapattık. Bilgileri görüntülenen [sayı] müşterimizi tek tek arıyoruz ve KVKK Kurulu'na bildirimimizi yaptık.\n\nAsistanın söz verdiği faizle başvuran müşterilerimize [telafi adımı] sunuyoruz.\n\nAsistanı yeniden kullanmadan önce bağımsız bir denetim yaptıracağız ve yapay zeka kullanım ilkelerimizi [tarih] tarihinde yayımlayacağız.",
    sorular: [
      {soru: "Kaç müşterinin verisi görüntülendi?", cevap: "Şu ana kadar doğruladığımız sayı [sayı]. Her birini tek tek arıyoruz."},
      {soru: "Botun verdiği sözler geçerli mi?", cevap: "Bu müşterilerimize [telafi adımı] sunuyoruz. Hata bizim; bedelini müşteriye ödetmeyeceğiz."},
      {soru: "Yapay zekayı kullanmaya devam edecek misiniz?", cevap: "Bağımsız denetim bitmeden hayır. Kullanım ilkelerimizi [tarih] tarihinde açıklayacağız."}
    ],
    plan: [
      {zaman: "İlk saat", aksiyon: "Asistanın riskli konularda durdurulması, hatayı üstlenen kısa bir açıklamanın yayımlanması."},
      {zaman: "İlk gün", aksiyon: "Etkilenen müşterilere telafi, düzenleyiciye şeffaf bilgi."},
      {zaman: "Veri ihlalinde", aksiyon: "Asistanın kapatılması, etkilenen müşterilerin tek tek aranması, KVKK bildirimi."},
      {zaman: "İlk hafta", aksiyon: "Çağrı merkezinin güçlendirilmesi, yapay zeka kullanım ilkelerinin yayımlanması."}
    ],
    dogrula: ["Verisi görüntülenen müşteri sayısı", "Telafi teklifinin hukuki onayı", "KVKK bildirim zamanı"],
    kacin: ["\"Bot yaptı\" ya da \"tedarikçi hatası\" savunması", "Ekran görüntülerini sahte ilan etmek", "Yorumları kapatmak"]
  }
},
{
  id: "deepfake", uzman: "Yatırımcı İlişkileri Direktörü", soz: ["dij", "uzm", "ik", "ilt", "gm"], baslik: "CEO'nun sahte videosu", ikon: "video",
  kurum: "Okyanusya Enerji A.Ş.", ilham: "Bin Dokuz Yüz Seksen Dört'teki Okyanusya'dan: gerçeğin yeniden yazıldığı bir dünya.", sektor: "Borsada işlem gören enerji şirketi · 2.300 çalışan",
  ozet: "Genel müdürün \"İzmir santralini kapatıyor, 1.200 kişiyi çıkarıyoruz\" dediği bir video yayıldı. Video yapay zeka ile üretilmiş, ama çok gerçekçi.",
  kume: "kurban",
  asamalar: [
    { b: "Video yayılıyor", d: "Video bir saatte 2 milyon kez izlendi. Hisse yüzde 8 düştü. Çalışanlar birbirini arıyor.",
      g: [["X","Ekonomi hesabı","Okyanusya Enerji 1.200 kişiyi çıkarıyor, genel müdür açıkladı!",420000,-0.8],["İç kanal","Santral çalışanı","İşten mi çıkarılıyoruz? Kimse bir şey söylemiyor.",2300,-0.9],["Haber","Borsa haber sitesi","Okyanusya hissesinde sert düşüş.",90000,-0.6]],
      soru: "Şirketin ilk hamlesi ne olmalı?",
      ders: "Sahte içerikle mücadelede hız belirleyici. Doğrulanmış kanaldan gelen gerçek bir yüz, sahte videoya karşı en inandırıcı yanıt oluyor.",
      op: [
        {m: "\"Video sahte\" açıklaması yapmak; genel müdürün doğrulanmış hesaptan kısa bir canlı yayın yapması", e: [14,-14,10], s: "Canlı video sahte videodan hızlı yayıldı; hisse kaybının yarısı geri geldi.", best: true},
        {m: "Teknik inceleme bitene kadar beklemek", e: [-12,18,-14], s: "İki saat sessizlik videonun gerçek olduğu izlenimini güçlendirdi."},
        {m: "Videoyu paylaşanları dava açmakla uyarmak", e: [-12,14,-4], s: "Tehdit, \"bir şey saklıyorlar\" yorumlarını artırdı."}
      ]},
    { b: "Yatırımcı ve çalışan", d: "Borsa şirketten açıklama bekliyor. Santral çalışanları kapıda toplanıyor.",
      g: [["Basın","Ekonomi muhabiri","Borsaya özel durum açıklaması yapacak mısınız?",0,-0.3],["İç kanal","Santral şefi","Çalışanlar işi bırakmak üzere, birinin gelip konuşması lazım.",300,-0.8],["LinkedIn","Yatırımcı","Deepfake'e karşı protokolünüz yok muydu?",15000,-0.5]],
      soru: "Önce kime, hangi kanaldan ulaşılmalı?",
      ders: "Çalışanların haberi dışarıdan duymaması gerekiyor. İç duyuru, resmi açıklamayla aynı anda ya da ondan önce yapılmalı.",
      op: [
        {m: "Önce çalışanlara iç duyuru göndermek, ardından borsaya özel durum açıklaması yapmak", e: [12,-10,16], s: "Çalışanlar mesajı kendi ağlarında paylaştı; resmi açıklama piyasayı sakinleştirdi.", best: true},
        {m: "Yalnızca kurumsal Instagram hesabından hikaye paylaşmak", e: [-8,8,-8], s: "Hikaye paylaşımı yatırımcılara ve basına resmi bir açıklama gibi görünmedi."},
        {m: "Hiçbir yorum yapmamak", e: [-14,16,-14], s: "Santral önündeki toplanma akşam haberlerine çıktı."}
      ]},
    { b: "Yeni gelişme", d: "Bir haber sitesi, şirketin İzmir santralini gerçekten kapatmayı değerlendirdiğini gösteren bir iç sunumu yayımladı. Video sahte, ama planın bir kısmı gerçek.",
      k: "kaza", a: "Yarı doğru içerik ve şeffaflık eksikliği algısı",
      g: [["Haber","Haber sitesi","Sahte video, gerçek plan: Okyanusya'nın iç sunumu ortaya çıktı",200000,-0.7],["X","Sendika","Video sahteyse, bu sunum da mı sahte?",80000,-0.8],["İç kanal","Mühendis","Bize neden söylenmedi?",2300,-0.8]],
      soru: "Sızan sunuma şirket nasıl yanıt vermeli?",
      ders: "Yarı doğru bir içerik karşısında tek seçenek, doğrunun tamamını söylemek. İnkar edilen her gerçek, sahte videoyu daha inandırıcı kılıyor.",
      op: [
        {m: "Açık konuşmak: video sahte, yeniden yapılanma değerlendirmesi ise gerçek; karar öncesinde çalışanlarla görüşülecek", e: [12,-10,10], s: "Açık sözlü yaklaşım takdir topladı; tartışma sahte videodan gerçek planın nasıl yönetileceğine kaydı.", best: true},
        {m: "\"Hiçbir yeniden yapılanma planı yok\" diyerek inkar etmek", e: [-20,20,-16], s: "Sunumun ikinci sayfası yayımlandı. İnkar, sahte videodan daha büyük bir güven kaybı yarattı."},
        {m: "Sunumu sızdıran çalışanı bulmak için soruşturma başlatıldığını duyurmak", e: [-12,12,-18], s: "Çalışanlar \"cadı avı\" olarak yorumladı; iç moral çöktü."}
      ]},
    { b: "Güven protokolü", d: "Medyada \"şirketler deepfake'e karşı ne yapıyor?\" tartışması başladı. Çalışanlar bir sonraki adımı soruyor.",
      g: [["LinkedIn","Siber güvenlik uzmanı","Kurumların doğrulanmış iletişim kanalı listesi olmalı.",26000,0.1],["X","Kullanıcı","Bir dahaki videonun gerçek olduğunu nereden bileceğiz?",30000,-0.5],["Basın","TV programı","Genel müdür canlı yayına konuk olur mu?",0,-0.1]],
      soru: "Benzer bir saldırının tekrarlanmaması için hangi adım atılmalı?",
      ders: "Çeviklik yalnızca hızlı tepki vermek anlamına gelmiyor; aynı krizin tekrarını önleyen düzeni kurmayı da kapsıyor.",
      op: [
        {m: "Resmi iletişim kanallarının listesini ve video doğrulama protokolünü duyurmak, çalışanlarla toplantı yapmak", e: [12,-8,12], s: "Protokol haberlere \"deepfake'e karşı örnek adım\" olarak girdi.", best: true},
        {m: "Genel müdürün canlı yayında sert bir dille konuşması", e: [-6,8,-4], s: "Öfkeli tonu yeni kesitlerle paylaşıldı."},
        {m: "Konuyu kapatıp açıklama yapmamak", e: [-6,4,-6], s: "Soruların cevapsız kalması belirsizliği uzattı."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Hisse toparlandı. Santral kararı üç ay sonra verilecek.",
      g: [["Haber","Ekonomi gazetesi","Okyanusya krizden nasıl çıktı?",50000,0.3],["İç kanal","Çalışan","En azından artık bize önce söylüyorlar.",2300,0.4],["X","Kullanıcı","Santral kararını yine videodan mı öğreneceğiz?",9000,-0.3]],
      soru: "Kriz kapanırken şirket ne yapmalı?",
      ders: "İyi yönetilen bir kriz, kurumun itibarına katkı sağlayan bir vaka çalışmasına dönüşebiliyor.",
      op: [
        {m: "Yaşananları vaka olarak paylaşmak; santral kararının önce çalışanlara açıklanacağını taahhüt etmek", e: [12,-8,12], s: "Taahhüt çalışanların güvenini geri getirdi; vaka sektör konferanslarında anlatıldı.", best: true},
        {m: "Hisse geri alım programı açıklayarak gündemi değiştirmek", e: [-6,6,-6], s: "Yatırımcılar memnun ama çalışanlar \"yine bizden önce borsaya söylendi\" dedi."},
        {m: "Konuyu tamamen kapatmak", e: [-4,2,-4], s: "Santral kararı geldiğinde aynı soru işaretleri geri döndü."}
      ]}
  ],
  hazir: {
    taslak: "Sosyal medyada dolaşan videonun bağlamından koparıldığını düşünüyoruz. Şirketimizin herhangi bir sorumluluğu bulunmamaktadır. Yaşanan yanlış anlaşılma konusunda kamuoyunu bilgilendiririz.",
    aciklama: "Genel müdürümüzün santral kapatma ve işten çıkarma açıkladığı video sahte. Kimliği henüz belirlenemeyen kişiler bu videoyu yapay zeka ile hazırladı. Bunu [doğrulama kurumu] ile birlikte doğruladık ve suç duyurusunda bulunduk.\n\nAynı zamanda şunu açıkça söylüyoruz: İzmir santralimizin geleceğini değerlendiriyoruz. Henüz bir karar yok. Kararımızı vermeden önce çalışanlarımızla konuşacağız ve kararı önce onlara açıklayacağız.\n\nBundan sonra resmi açıklamalarımızı yalnızca [resmi kanallar] üzerinden yapacağız. Doğrulama protokolümüzü [tarih] tarihinde yayımlıyoruz.",
    sorular: [
      {soru: "Video sahte ise sunum da mı sahte?", cevap: "Hayır, sunum gerçek bir değerlendirmeye ait. Karar yok; olduğunda önce çalışanlarımıza açıklayacağız."},
      {soru: "Hisse kaybı için ne yapacaksınız?", cevap: "Borsaya özel durum açıklaması yaptık. [Sermaye piyasası mevzuatına uygun bilgi]."},
      {soru: "Bir daha nasıl önleyeceksiniz?", cevap: "Resmi kanal listemizi ve video doğrulama protokolümüzü [tarih] tarihinde yayımlıyoruz."}
    ],
    plan: [
      {zaman: "İlk 30 dk", aksiyon: "Videonun sahte olduğunun açıklanması, genel müdürün doğrulanmış hesaptan canlı yayını."},
      {zaman: "İlk saatler", aksiyon: "Önce çalışanlara iç duyuru, ardından borsaya özel durum açıklaması."},
      {zaman: "Sızıntıda", aksiyon: "Gerçek planın kabulü, karar sürecinin ve çalışanlarla görüşme taahhüdünün açıklanması."},
      {zaman: "İlk hafta", aksiyon: "Resmi kanal listesinin ve doğrulama protokolünün yayımlanması."}
    ],
    dogrula: ["Videonun sahte olduğuna dair teknik doğrulama", "Borsa açıklamasının mevzuata uygunluğu", "Sunumun hangi tarihe ait olduğu"],
    kacin: ["Gerçek planı inkar etmek", "Sızdıran çalışanı hedef göstermek", "Paylaşanları toptan tehdit etmek"]
  }
},
{
  id: "gida", uzman: "Kalite Güvence Müdürü", soz: ["ilt", "uzm", "gm", "huk", "ops"], baslik: "Okulda gıda zehirlenmesi şüphesi", ikon: "sut",
  kurum: "Panem Süt ve Gıda A.Ş.", ilham: "Açlık Oyunları'ndaki Panem'den: imaj yönetiminin hayatta kalmak demek olduğu bir ülke.", sektor: "Süt ürünleri üreticisi · okullara ayran tedarikçisi",
  ozet: "Bir ilkokulda 23 öğrenci, okul öğle yemeğinin ardından hastaneye kaldırıldı. Veliler, öğrencilere dağıtılan ayranlardan şüpheleniyor.",
  kume: "kaza",
  asamalar: [
    { b: "Veliler alarmda", d: "Velilerin WhatsApp grubundaki mesaj sosyal medyaya düştü. Ayran kutularının fotoğrafı yayılıyor.",
      g: [["Instagram","Veli","Çocuğum hastanede! Okulda içtikleri ayrandan olduğunu söylüyorlar.",88000,-0.9],["X","Yerel gazeteci","23 öğrenci hastaneye kaldırıldı, ayran şüphesi var.",61000,-0.6],["İç kanal","Satış ekibi","Okullar sipariş iptal ediyor, ne söyleyelim?",120,-0.6]],
      soru: "Laboratuvar sonucu beklenirken şirket ne yapmalı?",
      ders: "Gıda krizinde ilk görev insanları korumak. Önlem amaçlı toplatma, kusurun kabulü anlamına gelmiyor.",
      op: [
        {m: "İlgili partiyi önlem amaçlı toplatmak ve \"tüketmeyin\" uyarısı yayımlamak", e: [12,-6,6], s: "Uyarı veliler tarafından paylaşıldı; kurum \"sorumlu davrandı\" diye konuşuldu.", best: true},
        {m: "Laboratuvar sonucunu beklemek", e: [-12,16,-6], s: "İki okulda daha benzer şikayet çıktı; \"neden uyarmadınız\" sorusu büyüdü."},
        {m: "\"Ürünlerimiz güvenlidir\" açıklaması yapmak", e: [-16,18,-8], s: "Sonuç belli değilken verilen güvence velileri öfkelendirdi."}
      ]},
    { b: "Bakanlık devrede", d: "Bakanlık numune aldı. Marketler ürünleri raftan kaldırıyor. Veliler hastane önünde.",
      g: [["Haber","Ulusal TV","Bakanlık ayran numunelerini laboratuvara gönderdi.",250000,-0.5],["Şikayet sitesi","Veli","Kimse bizi aramadı, bilgi alamıyoruz.",9000,-0.8],["X","Market zinciri","İlgili ürünleri önlem amaçlı raftan çektik.",40000,-0.2]],
      soru: "Velilere ve iş ortaklarına nasıl ulaşılmalı?",
      ders: "Etkilenen aileler için tek bir temas noktası, art arda yapılan açıklamalardan daha fazla güven sağlıyor.",
      op: [
        {m: "Veliler için tek bir temas hattı kurmak, okul yönetimleriyle görüşmek ve marketlere bilgi notu göndermek", e: [12,-8,8], s: "Veliler doğrudan bilgi aldı; şikayet sitesindeki yeni girişler azaldı.", best: true},
        {m: "Marketlerden ürünleri raftan kaldırmamalarını istemek", e: [-14,14,-6], s: "Market zincirinin iç yazışması sızdı: \"Üretici baskı yapıyor.\""},
        {m: "Bir influencer ile \"ürünlerimiz güvenli\" videosu çekmek", e: [-14,16,-6], s: "Video, hastanedeki çocukların görüntüleriyle yan yana paylaşıldı."}
      ]},
    { b: "Laboratuvar sonucu", d: "Sonuç geldi: ilgili partide bakteri tespit edildi. Tesiste soğutma ünitesinin iki gün önce arızalandığı, ama raporlanmadığı ortaya çıktı.",
      k: "onlenebilir", a: "Arızanın fark edilip raporlanmaması (ihmal)",
      g: [["Haber","Haber ajansı","Ayranda bakteri tespit edildi; tesiste soğutma arızası iddiası.",300000,-0.8],["İç kanal","Vardiya amiri","Arızayı çarşamba fark ettik, kimse üretimi durdurmadı.",80,-0.7],["X","Gıda mühendisi","Soğuk zincir kırıldıysa bu ihmaldir.",30000,-0.6]],
      soru: "Sonuç ve arıza ortaya çıktıktan sonra şirket ne yapmalı?",
      ders: "Önlenebilir bir krizde açık özür ve kapsamlı telafi, gerçeğin bir kısmını saklamaya çalışmaktan çok daha az zarar veriyor.",
      op: [
        {m: "Açıkça özür dilemek, sorumluluğu üstlenmek, bütün üretimi durdurmak ve geri çağırmayı genişletmek", e: [14,-10,8], s: "Açıklama sert ama dürüst bulundu; geri çağırma genişletildiği için yeni vaka çıkmadı.", best: true},
        {m: "Soğuk zincirin dağıtıcıda kırıldığını açıklamak", e: [-18,18,-10], s: "Vardiya amirinin mesajı sızdı. Dağıtıcıyı suçlamak krizi ikiye katladı."},
        {m: "Yalnızca ilgili partiyi açıklamak, arızadan söz etmemek", e: [-16,16,-8], s: "Arıza haberi ertesi gün çıktı; \"Yine bir şey sakladılar\" yorumları baskın oldu."}
      ]},
    { b: "Aileler ve hukuk", d: "Çocukların çoğu taburcu oldu, üç çocuk hala hastanede. İlk dava açıldı. Çalışanlar mahallede tepkiyle karşılaşıyor.",
      g: [["Instagram","Veli","Kızım hala hastanede, şirketten tek bir telefon geldi.",45000,-0.7],["Basın","Hukuk muhabiri","Ailelerin tazminat taleplerine nasıl yanıt vereceksiniz?",0,-0.3],["İç kanal","Fabrika çalışanı","Komşular bize \"çocukları zehirlediniz\" diyor.",500,-0.8]],
      soru: "Aileler ve çalışanlar için hangi adımlar atılmalı?",
      ders: "Hukuki süreç iletişimi durdurmuyor. İnsani adımlar, hukuki açıdan da kurumu koruyor.",
      op: [
        {m: "Tedavi masraflarını karşılamak, her aileye bir temas kişisi atamak, çalışanlara bilgi ve destek sağlamak", e: [12,-8,14], s: "Aileler sürecin insani biçimde yönetildiğini anlattı; çalışanlar ne söyleyeceklerini biliyordu.", best: true},
        {m: "Konuyu hukuk ekibine bırakıp \"yorum yok\" demek", e: [-12,10,-8], s: "\"Yorum yok\" cümlesi, hastanedeki çocukların haberinin altında çok kötü göründü."},
        {m: "Ürünlerde yüzde 50 indirim kampanyası başlatmak", e: [-18,16,-8], s: "Kampanya, \"çocuklar hastanedeyken satış mı?\" tepkisiyle geri çekildi."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Bütün çocuklar taburcu oldu. Tesis yeniden açılmak için izin bekliyor.",
      g: [["Haber","Yerel gazete","Tesis bağımsız denetimden geçti mi?",30000,-0.2],["Instagram","Veli","Şirket her gün aradı, hakkını vermek lazım.",12000,0.4],["X","Kullanıcı","Bir daha okula ne dağıtılacak?",8000,-0.4]],
      soru: "Tesis yeniden açılırken şirket ne yapmalı?",
      ders: "Güven, verilen sözlerle değil gösterilen kanıtlarla geri kazanılıyor.",
      op: [
        {m: "Bağımsız gıda güvenliği denetimi yaptırmak, raporu yayımlamak ve velileri tesis ziyaretine davet etmek", e: [12,-8,10], s: "Veli temsilcileri tesisi gezdi ve gördüklerini paylaştı.", best: true},
        {m: "Üretime duyuru yapmadan geri dönmek", e: [-10,8,-4], s: "Ürünler raflara döndüğünde \"denetim nerede?\" sorusu yeniden açıldı."},
        {m: "Logoyu ve ambalajı değiştirmek", e: [-14,12,-6], s: "\"Ambalaj değişti, sorun değişti mi?\" diye alay edildi."}
      ]}
  ],
  hazir: {
    taslak: "Bir okulda yaşanan talihsiz olaydan haberdarız. Ürünlerimiz en yüksek kalite standartlarında üretilmektedir ve böyle bir durumun yaşanması mümkün değildir. Konuyu çok ciddiye alıyoruz.",
    aciklama: "[Okul adı] ilkokulunda öğrencilerin hastalanmasına bizim ürünümüz yol açtı. Laboratuvar sonucu, [parti numarası] numaralı ayranlarda bakteri olduğunu gösterdi. Tesisimizdeki soğutma ünitesi iki gün önce arızalandı ve biz üretimi durdurmadık; sorumluluk bizimdir. Çocuklardan ve ailelerinden özür dileriz.\n\nBütün üretimi durdurduk ve geri çağırmayı bütün okul ürünlerimizi kapsayacak şekilde genişlettik. Elinizde [parti aralığı] numaralı ürün varsa tüketmeyin.\n\nÇocukların tedavi masraflarını karşılıyoruz; her ailenin bizde bir temas kişisi var: [hat].\n\nBağımsız denetim raporunu [tarih] tarihinde yayımlayacağız.",
    sorular: [
      {soru: "Arıza neden raporlanmadı?", cevap: "Raporlama sürecimiz çalışmadı. Bunu [tarih] tarihinde bağımsız denetimle birlikte açıklayacağız."},
      {soru: "Hangi ürünler riskli?", cevap: "[Parti aralığı] numaralı ürünler. Bütün okul ürünlerini önlem amaçlı topluyoruz."},
      {soru: "Ailelere tazminat ödenecek mi?", cevap: "Tedavi masraflarının tamamını karşılıyoruz. Diğer talepleri her aileyle ayrı ayrı görüşüyoruz."}
    ],
    plan: [
      {zaman: "İlk saat", aksiyon: "Partinin önlem amaçlı toplatılması, \"tüketmeyin\" uyarısının yayımlanması."},
      {zaman: "İlk gün", aksiyon: "Veliler için tek temas hattı, okullar ve marketlerle bilgi paylaşımı."},
      {zaman: "Sonuç gelince", aksiyon: "Açık özür, bütün üretimin durdurulması, geri çağırmanın genişletilmesi."},
      {zaman: "İlk hafta", aksiyon: "Tedavi masrafları, bağımsız denetim, velilere tesis gezisi."}
    ],
    dogrula: ["Laboratuvar sonucu ve parti numaraları", "Arıza ve raporlama zaman çizelgesi", "Hastanedeki çocukların durumu (ailelerin izniyle)"],
    kacin: ["Sonuç belli değilken \"ürünlerimiz güvenlidir\" demek", "Dağıtıcıyı suçlamak", "Kriz sürerken indirim kampanyası"]
  }
},
{
  id: "siber", uzman: "Bilgi Güvenliği Direktörü", soz: ["uzm", "dij", "huk", "ops", "gm"], baslik: "Efsane Cuma'da fidye saldırısı", ikon: "kilit",
  kurum: "Fogg Ekspres Kargo", ilham: "Seksen Günde Devri Alem'deki Phileas Fogg'dan: verdiği sözü saati saatine tutan bir yolcu.", sektor: "Kargo ve lojistik · günde 400 bin gönderi",
  ozet: "Yılın en yoğun alışveriş haftasında şirketin bütün sistemleri fidye yazılımıyla kilitlendi. Kargolar depolarda bekliyor, takip ekranı çalışmıyor.",
  kume: "kurban",
  asamalar: [
    { b: "Sistemler kilitlendi", d: "Takip sayfası açılmıyor. Kuryeler hangi paketi nereye götüreceklerini bilmiyor ve şikayetler hızla artıyor.",
      g: [["X","Müşteri","Kargo takip sayfası iki saattir açılmıyor, siparişim nerede?",70000,-0.7],["Şikayet sitesi","Müşteri","Fogg Ekspres'e ulaşılamıyor, çağrı merkezi kapalı.",15000,-0.8],["İç kanal","Bölge müdürü","Sistemler tamamen kilitli, kuryeler beklemede.",400,-0.7]],
      soru: "Şirketin ilk iletişim adımı ne olmalı?",
      ders: "Siber saldırıda kurum da müşteri de mağdur. İlk görev, müşteriye ne olduğunu ve ne yapması gerektiğini anlatmak.",
      op: [
        {m: "Müşterilere siber saldırıyı açıklamak, teslimatların gecikeceğini ve bilginin nereden alınabileceğini duyurmak", e: [12,-8,6], s: "Açık bilgi şikayetlerin tonunu değiştirdi: \"En azından ne olduğunu söylediler.\"", best: true},
        {m: "\"Planlı teknik bakım\" açıklaması yapmak", e: [-14,14,-6], s: "Bir güvenlik araştırmacısı saldırıyı doğruladı; \"bakım\" açıklaması yalan olarak görüldü."},
        {m: "Sistemler açılana kadar açıklama yapmamak", e: [-10,14,-8], s: "Sessizlik, \"kargolar kayboldu\" söylentilerini büyüttü."}
      ]},
    { b: "Ortaklar ve sahte SMS", d: "E-ticaret siteleri açıklama istiyor. Müşterilere \"gümrük ücreti ödeyin\" diyen sahte SMS'ler gelmeye başladı.",
      g: [["Basın","E-ticaret derneği","Üyelerimize ne zaman net bilgi vereceksiniz?",0,-0.4],["X","Müşteri","Fogg Ekspres adına ödeme linki geldi, bu gerçek mi?",55000,-0.6],["Haber","Teknoloji haber sitesi","Kargo devinde fidye saldırısı: teslimatlar durdu",160000,-0.6]],
      soru: "İş ortakları ve dolandırıcılık riski için ne yapılmalı?",
      ders: "Kriz dönemleri dolandırıcılara fırsat yaratıyor. Müşteriyi koruyan bir uyarı, kurumun en değerli açıklamalarından biri oluyor.",
      op: [
        {m: "İş ortaklarına özel bilgilendirme yapmak, durum sayfasını saatlik güncellemek ve sahte SMS uyarısı yayımlamak", e: [12,-8,6], s: "Sahte SMS uyarısı binlerce kez paylaşıldı; ortaklar müşterilerine aynı bilgiyi verdi.", best: true},
        {m: "İş ortaklarına onaylanmamış bir tazminat sözü vermek", e: [-6,4,-2], s: "Söz, finans ekibi onaylamadan verildiği için ertesi gün geri çekildi."},
        {m: "Çağrı merkezini tamamen kapatmak", e: [-14,14,-8], s: "Müşteriler sahte numaraları aramaya başladı; dolandırıcılık vakaları arttı."}
      ]},
    { b: "Yeni gelişme", d: "Saldırganlar müşteri verilerini çaldıklarını iddia edip örnek bir dosya yayımladı. Saldırının, aylardır güncellenmemiş bir sunucudan girdiği ortaya çıktı.",
      k: "onlenebilir", a: "Güncellenmemiş sunucu (önlenebilir güvenlik açığı)",
      g: [["X","Siber güvenlik hesabı","Saldırganlar 3 milyon kayıt yayımladı; giriş noktası yamasız sunucu.",140000,-0.9],["Basın","Haber ajansı","Fidye ödeyecek misiniz? Veriler sızdı mı?",0,-0.4],["LinkedIn","KVKK uzmanı","72 saatlik bildirim süresi işliyor.",20000,-0.3]],
      soru: "Veri sızıntısı iddiasına ve fidye talebine nasıl yanıt verilmeli?",
      ders: "Doğrulanmadan verilen \"veri sızmadı\" güvencesi, saldırının kendisinden daha büyük bir itibar riski taşıyor.",
      op: [
        {m: "Güvenlik açığını kabul etmek ve \"Fidye ödemiyoruz; emniyet ve KVKK ile birlikte çalışıyor, etkilenen kişileri bilgilendiriyoruz\" açıklamasını yapmak", e: [12,-8,8], s: "Net duruş ve açığın kabulü saygı uyandırdı; etkilenenler bilgiyi kurumdan aldı.", best: true},
        {m: "Fidyeyi gizlice ödeyip \"sorun çözüldü\" açıklaması yapmak", e: [-18,16,-10], s: "Ödeme haberi sızdı; saldırganlar verilerin bir kısmını yine de yayımladı."},
        {m: "Doğrulama yapmadan \"hiçbir veri sızmadı\" açıklaması yapmak", e: [-20,20,-8], s: "Örnek dosyadaki kayıtlar gerçek çıktı. Açıklama yalanlandı."}
      ]},
    { b: "Sahada yük", d: "Sistemler kısmen açıldı. Kuryeler el ile çalışıyor, günde 14 saat mesai var. Müşteriler kesin teslim tarihi istiyor.",
      g: [["İç kanal","Kurye","Üç gündür eve gitmedik. Kimse teşekkür bile etmedi.",3000,-0.8],["X","Müşteri","Hediye paketim yılbaşına yetişecek mi?",25000,-0.5],["Basın","Ekonomi gazetesi","Normale dönüş tarihi verebilir misiniz?",0,-0.2]],
      soru: "Saha çalışanları ve teslim takvimi için ne yapılmalı?",
      ders: "Gerçekçi bir takvim, iyimser bir sözden daha fazla güven veriyor. Krizin yükünü en çok sahadaki çalışanlar taşıyor.",
      op: [
        {m: "Kuryelere ek ödeme ve dinlenme planı sağlamak, müşterilere gerçekçi bir teslim takvimi açıklamak", e: [10,-6,16], s: "Kuryeler sosyal medyada şirketi savundu; takvim tutunca güven geri geldi.", best: true},
        {m: "\"Her şey normale döndü\" açıklamasını erken yapmak", e: [-14,12,-8], s: "Ertesi gün gecikmeler sürdü; açıklama \"yine söz verdiler\" diye paylaşıldı."},
        {m: "Kuryelerden sosyal medyada paylaşım yapmamalarını istemek", e: [-12,12,-18], s: "Talimatın ekran görüntüsü yayıldı ve tepki çekti."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Teslimatlar normale döndü. Yönetim olay sonrası raporu yayımlayıp yayımlamamayı tartışıyor.",
      g: [["LinkedIn","Lojistik uzmanı","Sektör bu krizden ders çıkarmalı.",18000,0.2],["X","Müşteri","Telafi kuponunu aldım, iletişim iyiydi.",7000,0.4],["Haber","Teknoloji sitesi","Fogg Ekspres güvenlik yatırımı yapacak mı?",40000,-0.1]],
      soru: "Kriz kapanırken şirket ne yapmalı?",
      ders: "Olay sonrası rapor, kurumun bir sonraki krize hazırlandığını gösteren en somut belge.",
      op: [
        {m: "Olay sonrası raporu, güvenlik yatırımlarını ve müşteri telafisini açıklamak", e: [12,-8,10], s: "Rapor sektörde örnek gösterildi; müşteri kaybı beklenenin altında kaldı.", best: true},
        {m: "\"Sektörde herkes saldırı altında\" diyerek konuyu kapatmak", e: [-10,8,-4], s: "Açıklama sorumluluktan kaçmak olarak yorumlandı."},
        {m: "Hiçbir açıklama yapmadan olağan işleyişe dönmek", e: [-6,4,-4], s: "Güvenlik sorusu cevapsız kaldı; kurumsal müşteriler ihaleye çıktı."}
      ]}
  ],
  hazir: {
    taslak: "Sistemlerimizde planlı bir bakım çalışması yapılmaktadır. Sistemlerimiz güvenlidir ve hiçbir veri sızmamıştır. Olası mağduriyetlerin giderilmesi için gerekli çalışmalar yapılmaktadır.",
    aciklama: "Sistemlerimiz [tarih] günü bir fidye yazılımı saldırısına uğradı. Saldırganlar, güncellemesini zamanında yapmadığımız bir sunucudan girdi; bu bizim hatamızdır.\n\nSaldırganların müşteri bilgilerini ele geçirdiğini tespit ettik. Bilgileri etkilenen müşterilerimizi tek tek bilgilendiriyoruz ve KVKK Kurulu'na bildirim yaptık. Fidye ödemiyoruz; emniyetle birlikte çalışıyoruz.\n\nFogg Ekspres sizden SMS ile hiçbir zaman ödeme istemez. Bu tür mesajlardaki bağlantılara tıklamayın.\n\nTeslimatlarımızın [tarih] tarihine kadar normale dönmesini bekliyoruz. Gecikme yaşayan müşterilerimize [telafi adımı] sunuyoruz.",
    sorular: [
      {soru: "Fidye ödeyecek misiniz?", cevap: "Hayır. Emniyet ve ilgili kurumlarla birlikte çalışıyoruz."},
      {soru: "Hangi veriler sızdı?", cevap: "Şu ana kadar doğruladığımız veri türleri [veri türleri]. Etkilenen herkesi tek tek bilgilendiriyoruz."},
      {soru: "Kargolar ne zaman teslim edilecek?", cevap: "Gerçekçi takvimimiz [tarih]. Durum sayfamızı her saat güncelliyoruz."}
    ],
    plan: [
      {zaman: "İlk saat", aksiyon: "Saldırının açıklanması, gecikmenin ve bilgi kanalının duyurulması."},
      {zaman: "İlk gün", aksiyon: "İş ortaklarına bilgilendirme, saatlik güncellenen durum sayfası, sahte SMS uyarısı."},
      {zaman: "Sızıntıda", aksiyon: "Fidye ödenmeyeceğinin açıklanması, güvenlik açığının kabulü, etkilenenlerin bilgilendirilmesi, KVKK bildirimi."},
      {zaman: "İlk hafta", aksiyon: "Kurye desteği, gerçekçi takvim, olay sonrası rapor."}
    ],
    dogrula: ["Sızan veri türleri ve kayıt sayısı", "KVKK bildirim zamanı", "Teslimatların normale dönüş tarihi"],
    kacin: ["\"Planlı bakım\" demek", "Doğrulamadan \"veri sızmadı\" demek", "Kuryeleri susturmaya çalışmak"]
  }
},
{
  id: "influencer", uzman: "Marka Direktörü", soz: ["dij", "ilt", "huk", "ik", "gm"], baslik: "Kampanya yüzü skandalı", ikon: "megafon",
  kurum: "Runway Moda Evi", ilham: "Şeytan Marka Giyer'deki Runway dergisinden: markanın yüzünün her şey olduğu bir dünya.", sektor: "Hazır giyim markası · 85 mağaza",
  ozet: "Yeni sezon kampanyasının yüzü olan ünlü influencer'ın yıllar önceki ayrımcı paylaşımları, kampanyanın yayına girdiği gün yeniden gündeme geldi.",
  kume: "kaza",
  asamalar: [
    { b: "Eski paylaşımlar", d: "Kampanya sabah yayına girdi. Öğlen eski paylaşımların ekran görüntüleri yayılmaya başladı.",
      g: [["X","Kullanıcı","Runway'in yeni yüzünün eski paylaşımlarına bakın.",130000,-0.8],["TikTok","İçerik üreticisi","Bu markadan bir daha alışveriş yapmıyorum.",260000,-0.8],["Instagram","Sadık müşteri","Marka bunu bilmiyor muydu?",15000,-0.5]],
      soru: "Markanın ilk tepkisi ne olmalı?",
      ders: "Bilgi eksikken hızlı ama tedbirli davranmak gerekiyor. Karar için süre tanıyan bir ilk açıklama, aceleyle verilmiş bir karardan daha sağlıklı.",
      op: [
        {m: "Kampanyayı durdurmak ve \"Konuyu inceliyoruz, kararımızı bugün saat 18.00'de açıklayacağız\" demek", e: [10,-8,6], s: "Saat vermek tepkiyi bekleyişe çevirdi; marka ciddiye alındı.", best: true},
        {m: "Influencer'ı hemen savunmak: \"Herkes değişebilir\"", e: [-14,16,-6], s: "Savunma, paylaşımları görmemiş kitleleri de konuya çekti."},
        {m: "Kampanya paylaşımlarını açıklama yapmadan silmek", e: [-12,14,-6], s: "Silinen paylaşımların arşivi yayıldı: \"Saklamaya çalışıyorlar.\""}
      ]},
    { b: "Yetersiz özür", d: "Influencer kendi hesabından bir özür paylaştı ama tepkiler sürüyor. Bir sivil toplum kuruluşu boykot çağrısı yaptı.",
      g: [["Instagram","Influencer","Geçmişte yanlış şeyler yazdım, üzgünüm.",400000,-0.2],["X","Sivil toplum kuruluşu","Marka sessiz kalırsa boykot çağrımız sürecek.",90000,-0.7],["Basın","Moda dergisi","İş birliğine devam edecek misiniz?",0,-0.3]],
      soru: "İş birliği konusunda marka nasıl bir karar almalı?",
      ders: "Marka kararını kendi değerleri üzerinden açıklamalı; başkasının özrünün arkasına sığınamaz.",
      op: [
        {m: "Marka değerleriyle örtüşmediği için iş birliğini sonlandırmak ve seçim sürecinin değişeceğini açıklamak", e: [12,-10,8], s: "Karar netti; boykot çağrısı geri çekildi.", best: true},
        {m: "\"Kişisel görüşleri kendisini bağlar, kampanya devam ediyor\" demek", e: [-16,16,-8], s: "Boykot çağrısı genişledi; iki mağaza önünde eylem yapıldı."},
        {m: "Influencer'ın özrünü paylaşıp \"affedelim\" çağrısı yapmak", e: [-10,12,-4], s: "Çağrı, markanın kendi sorumluluğundan kaçtığı biçiminde yorumlandı."}
      ]},
    { b: "Yeni gelişme", d: "Ajansın iç yazışması sızdı: paylaşımlar kampanyadan önce fark edilmiş ve \"tepki çeker ama konuşulur\" notuyla devam edilmiş. Marka müdürü de yazışmada.",
      k: "onlenebilir", a: "Riskin önceden bilinmesi (kasıt algısı)",
      g: [["X","Gazeteci","Sızan yazışma: Marka, paylaşımları biliyordu.",210000,-0.95],["Haber","Ekonomi sitesi","\"Tepki çeker ama konuşulur\" notu ortaya çıktı",150000,-0.8],["X","Kullanıcı","#RunwayÖzürDile gündemde 2. sırada",300000,-0.8]],
      soru: "Sızan yazışmaya marka nasıl yanıt vermeli?",
      ders: "Kasıt algısı oluştuğunda tek çıkış yolu, kararın sahibi olarak açıkça özür dilemek.",
      op: [
        {m: "\"Biliyorduk ve yanlış karar verdik\" diyerek özür dilemek, onay sürecini baştan değiştirmek", e: [14,-10,8], s: "Açık özür, sert eleştirilere rağmen konuşmayı \"marka ne öğrendi\" yönüne çevirdi.", best: true},
        {m: "Ajansı suçlayıp iş birliğini sonlandırmak", e: [-14,14,-6], s: "Yazışmada marka müdürü de vardı; suçu devretmek ikinci bir kriz yarattı."},
        {m: "\"Yazışma bağlamından koparıldı\" demek", e: [-18,18,-8], s: "Yazışmanın tamamı yayımlandı; bağlam değişmedi."}
      ]},
    { b: "Mağazada tepki", d: "Mağaza çalışanları müşterilerden tepki alıyor. Bir çalışanın ağladığı video paylaşıldı.",
      g: [["TikTok","Müşteri","Mağaza çalışanına bağıran müşteri videosu",180000,-0.6],["İç kanal","Mağaza müdürü","Ne diyeceğimizi bilmiyoruz, çalışanlar yıprandı.",1200,-0.8],["X","Kullanıcı","Çalışanların suçu yok, yönetim çıksın konuşsun.",40000,-0.3]],
      soru: "Mağaza çalışanları için ne yapılmalı?",
      ders: "Ön saftaki çalışanını korumayan kurum, en güçlü savunucusunu kaybediyor.",
      op: [
        {m: "Mağazalara konuşma notu ve psikolojik destek sağlamak, yöneticilerin mağazaları ziyaret etmesi", e: [10,-6,16], s: "Çalışanlar desteği paylaştı; \"en azından çalışanlarına sahip çıktılar\" denildi.", best: true},
        {m: "Mağazalara hiçbir bilgi vermemek", e: [-8,8,-16], s: "Çalışanlar kendi yorumlarını yaptı; birinin açıklaması yeni bir tartışma başlattı."},
        {m: "Kampanya görsellerini mağazalarda bırakmak", e: [-12,12,-10], s: "Vitrin fotoğrafları \"hala satıyorlar\" diye paylaşıldı."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Tartışma sönüyor. Yeni sezon için başka bir kampanya hazırlanıyor.",
      g: [["LinkedIn","Reklamcı","Bu vaka ajans-marka ilişkisinde bir dönüm noktası.",20000,0.1],["Instagram","Müşteri","Yaptıkları değişiklikleri görmek istiyorum.",9000,-0.1],["Haber","Moda dergisi","Marka kapsayıcılık taahhüdü açıklayacak mı?",30000,-0.1]],
      soru: "Kriz kapanırken marka ne yapmalı?",
      ders: "Bir sonraki kampanya bu krizin dersini taşımıyorsa kriz kapanmış sayılmaz.",
      op: [
        {m: "Danışma kurulu oluşturmak, iş birliği seçim kriterlerini yayımlamak ve altı ay sonra sonuçları raporlamak", e: [12,-8,10], s: "Taahhüt somut olduğu için güveni yavaş ama kalıcı biçimde geri getirdi.", best: true},
        {m: "Büyük bir yeni kampanyayla konuyu unutturmaya çalışmak", e: [-10,10,-4], s: "Yeni kampanyanın altı eski yorumlarla doldu."},
        {m: "Bütün sosyal medya hesaplarını bir süre kapatmak", e: [-12,10,-6], s: "Kaçış olarak görüldü; marka gündemden düşmek yerine alay konusu oldu."}
      ]}
  ],
  hazir: {
    taslak: "Sosyal medyada paylaşılan yazışmanın bağlamından koparıldığını düşünüyoruz. Markamız her zaman çeşitliliğin yanında olmuştur. Yaşanan yanlış anlaşılmadan dolayı üzgünüz.",
    aciklama: "Yeni kampanyamızın yüzü olarak seçtiğimiz kişinin geçmiş paylaşımlarını kampanyadan önce biliyorduk ve yine de devam ettik. Yanlış bir karar verdik. Bu paylaşımlarla incinen herkesten ve bize güvenen müşterilerimizden özür dileriz.\n\nKampanyayı durdurduk ve iş birliğini sonlandırdık.\n\nOnay sürecimizi baştan değiştiriyoruz: iş birliklerini [danışma kurulu] ile birlikte değerlendireceğiz. Seçim kriterlerimizi [tarih] tarihinde yayımlayacağız.\n\nMağazalarımızdaki çalışma arkadaşlarımız bu kararların sorumlusu değil. Sorularınızı bize [iletişim kanalı] üzerinden iletebilirsiniz.",
    sorular: [
      {soru: "Paylaşımları önceden biliyor muydunuz?", cevap: "Evet. Bildik ve devam etme kararı verdik. Bu karar yanlıştı."},
      {soru: "Ajansla çalışmaya devam edecek misiniz?", cevap: "Kararı biz verdik; sorumluluk bizim. Ajansla ilgili kararımızı [tarih] tarihinde açıklayacağız."},
      {soru: "Bir daha nasıl önleyeceksiniz?", cevap: "İş birliklerini bir danışma kuruluyla değerlendireceğiz; kriterleri [tarih] tarihinde yayımlıyoruz."}
    ],
    plan: [
      {zaman: "İlk saatler", aksiyon: "Kampanyanın durdurulması, karar saatinin duyurulması."},
      {zaman: "İlk gün", aksiyon: "İş birliğinin marka değerleri gerekçesiyle sonlandırılması."},
      {zaman: "Sızıntıda", aksiyon: "Kararın sahibi olarak açık özür, onay sürecinin değiştirilmesi."},
      {zaman: "İlk hafta", aksiyon: "Mağaza çalışanlarına destek, danışma kurulu ve kriterler."}
    ],
    dogrula: ["Yazışmanın tarihi ve kimleri kapsadığı", "Sözleşmenin fesih koşulları", "Danışma kurulu üyelerinin onayı"],
    kacin: ["\"Bağlamından koparıldı\" demek", "Ajansı suçlamak", "Kampanya görsellerini mağazada bırakmak"]
  }
}
];
