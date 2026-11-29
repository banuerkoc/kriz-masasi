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
      soru: "İlk 30 dakikada ne yapıyorsun?",
      ders: "İlk açıklama mükemmel olmak zorunda değil; doğrulanmış bilgiyle erken konuşan kurum hikâyenin sahibi olur.",
      op: [
        {m: "Doğrulanmış bilgilerle kısa bir ilk açıklama yayınla, yaralıların aileleriyle iletişime geç", e: [12,-8,8], s: "Açıklama haberlere senin cümlelerinle girdi. Aileler haberi sizden duydu.", best: true},
        {m: "Bütün bilgiler netleşene kadar sessiz kal", e: [-10,14,-6], s: "Boşluğu söylentiler doldurdu: yaralı sayısı sosyal medyada 2'den 7'ye çıktı."},
        {m: "\"Küçük bir arıza, üretim devam ediyor\" diye açıklama yap", e: [-16,18,-12], s: "Çalışanlar ambulans görüntülerini paylaştı. Açıklama küçümseyici bulundu ve tepki çekti."}
      ]},
    { b: "Basın kapıda", d: "Ulusal bir kanalın ekibi fabrika kapısında. Bir muhabir 30 dakika içinde yayına gireceğini söylüyor. Aileler hastane önünde.",
      g: [["Basın","TV muhabiri","Kameraya konuşacak bir yetkili var mı? Yarım saat sonra canlı yayındayız.",0,-0.3],["Instagram","Çalışanın kızı","Babam yoğun bakımda değil, ama şirketten hâlâ kimse aramadı.",21000,-0.7],["X","Bölge sendikası","Ocak bakımları aksatıldı mı? Yönetim hesap vermeli.",64000,-0.9]],
      soru: "Basına nasıl yaklaşıyorsun?",
      ders: "Krizde tek sözcü ve sabit bir güncelleme saati, plansız röportajdan daha güven verir.",
      op: [
        {m: "Tek sözcü belirle, yazılı açıklama ver ve saat 16.00 için güncelleme sözü ver", e: [10,-6,6], s: "Haber bültenleri açıklamanı okudu. \"16.00'da bilgi verilecek\" cümlesi gerilimi düşürdü.", best: true},
        {m: "Genel müdür kapıda kameraya plansız konuşsun", e: [-8,10,-2], s: "Genel müdür yorgun ve savunmacı göründü. \"Biz de şaşırdık\" cümlesi akşam haberlerinde döndü."},
        {m: "Güvenlik, basını kapıdan uzaklaştırsın", e: [-15,16,-8], s: "\"Basın kapıdan kovuldu\" görüntüsü olayın kendisinden daha çok konuşuldu."}
      ]},
    { b: "Yeni gelişme", d: "Eski bir çalışan, ocağın sıcaklık sensörünün üç aydır arızalı olduğunu ve bunu tutanakla bildirdiklerini yazdı. Tutanağın fotoğrafı yayılıyor.",
      k: "onlenebilir", a: "Arızanın önceden bildirildiği iddiası (ihmal algısı)",
      g: [["X","Eski çalışan","Sensör üç aydır arızalıydı, tutanak tuttuk, kimse dinlemedi. [tutanak fotoğrafı]",120000,-0.95],["LinkedIn","İSG uzmanı","Tutanak gerçekse bu bir kaza değil, önlenebilir bir olaydır.",22000,-0.6],["Haber","Ulusal gazete","Patlamadan önce uyarı yapılmış: Tutanak ortaya çıktı",180000,-0.7]],
      soru: "Tutanak iddiasına nasıl yanıt veriyorsun?",
      ders: "Kriz türü değiştiğinde strateji de değişir: önlenebilir krizde savunma değil, sorumluluk ve telafi gerekir.",
      op: [
        {m: "Kayıtları hemen incele; doğrulanırsa sorumluluğu üstlen ve bütün ocakları denetim bitene kadar durdur", e: [14,-10,10], s: "Kayıtlar tutanağı doğruladı. Açık özür ve üretimi durdurma kararı, tepkinin yönünü değiştirdi.", best: true},
        {m: "\"Eski çalışanın iftirası\" diyerek iddiayı reddet", e: [-20,22,-14], s: "İki çalışan daha aynı tutanağı paylaştı. İnkâr, krizi ikinci kez büyüttü."},
        {m: "Paylaşımı şikâyet edip kaldırtmaya çalış", e: [-14,18,-8], s: "\"Şirket tutanağı sildirmeye çalışıyor\" haberi çıktı; görüntü daha da yayıldı."}
      ]},
    { b: "Paydaş baskısı", d: "Sendika iş bırakma çağrısı yaptı. Bazı çalışanlar vardiyaya gelmek istemiyor. Bakanlık müfettişleri tesiste.",
      g: [["İç kanal","Çalışan grubu","Yarın o hatta çalışmayacağız. Güvende değiliz.",640,-0.8],["Basın","Haber ajansı","Bakanlık müfettişleri tesiste. Kayıtları paylaşacak mısınız?",0,-0.3],["X","Bölge sendikası","Yarın 08.00'de fabrika önünde basın açıklaması yapacağız.",48000,-0.7]],
      soru: "Çalışanlar ve denetim için ne yapıyorsun?",
      ders: "İç iletişim dış iletişimden önce gelir; çalışanlarınız şirketin en inandırıcı sözcüleridir.",
      op: [
        {m: "Çalışanlarla yüz yüze toplantı yap; bağımsız İSG denetimini ve ücretlerin tam ödeneceğini açıkla", e: [10,-8,16], s: "Toplantıdan sonra sendika iş bırakma çağrısını erteledi; çalışanlar süreci kendi hesaplarından anlattı.", best: true},
        {m: "\"Her şey kontrol altında\" başlıklı bir iç e-posta gönder", e: [-6,6,-12], s: "E-postanın ekran görüntüsü sızdı ve \"gerçeklikten kopuk\" yorumlarıyla paylaşıldı."},
        {m: "Vardiyaya gelmeyenler için tutanak tutulmasını iste", e: [-16,14,-22], s: "Tutanak haberi sendikanın basın açıklamasının ana konusu oldu."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Yaralılar taburcu oldu. Gündem sönüyor ama denetim raporu bir hafta sonra çıkacak.",
      g: [["Instagram","Yaralı çalışan","Taburcu oldum. Arkadaşlarıma teşekkür ederim.",18000,0.5],["LinkedIn","OSB yönetimi","Üye firmamızla birlikte bölgesel bir İSG eğitimi planlıyoruz.",9000,0.3],["X","Kullanıcı","Rapor çıkınca ne olacak, yine unutulacak mı?",15000,-0.4]],
      soru: "Kriz kapanırken ne yapıyorsun?",
      ders: "Çevik döngünün son adımı öğrenmektir: krizin dersi paylaşılmadan kriz bitmez.",
      op: [
        {m: "Denetim sonucunu ve aksiyon planını kamuoyuyla paylaş, ekiple kriz sonrası değerlendirme yap", e: [12,-8,10], s: "Rapor ve aksiyon planı, olayı bir \"güvenlik dönüşümü\" hikâyesine çevirdi.", best: true},
        {m: "Gündem kapandı, konuyu bir daha açma", e: [-6,4,-4], s: "Rapor çıkınca konu yeniden gündeme geldi ve kurumun hazırlıksız olduğu görüldü."},
        {m: "\"İSG ödüllü şirketiz\" temalı bir imaj kampanyası başlat", e: [-14,14,-8], s: "Kampanya, eski ödül haberleriyle yan yana konarak alay konusu oldu."}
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
      {zaman: "İlk 30 dk", aksiyon: "Aileleri ara, hattı durdur, doğrulanmış bilgiyle kısa ilk açıklamayı yayınla."},
      {zaman: "İlk saatler", aksiyon: "Tek sözcü belirle, basına yazılı açıklama ver, güncelleme saatini duyur."},
      {zaman: "Yeni gelişmede", aksiyon: "Kayıtları incele, doğrulanırsa sorumluluğu üstlen, bütün ocakları durdur."},
      {zaman: "İlk hafta", aksiyon: "Çalışanlarla yüz yüze toplantı, bağımsız denetim, sonuçların paylaşılması."}
    ],
    dogrula: ["Yaralıların sağlık durumu (hastaneden ve aileden)", "Bakım kayıtları ve tutanak tarihleri", "Ailelerin isim paylaşımına izni"],
    kacin: ["Video çekenleri ya da eski çalışanı suçlamak", "İnceleme bitmeden \"dikkatsizlik\" demek", "Basını kapıdan uzaklaştırmak"]
  }
},
{
  id: "ai-asistan", uzman: "Yapay Zekâ Ürün Sorumlusu", soz: ["dij", "huk", "uzm", "mus", "gm"], baslik: "Yapay zekâ asistanı yanlış konuştu", ikon: "robot",
  kurum: "Gringot Dijital Bank", ilham: "Harry Potter'daki Gringotts'tan: bütün işi güven üzerine kurulu bir banka.", sektor: "Dijital banka · 1,8 milyon müşteri",
  ozet: "Bankanın yapay zekâ asistanı bazı müşterilere \"yüzde sıfır faizli kredi\" sözü verdi ve birine alaycı bir yanıt yazdı. Ekran görüntüleri yayılıyor.",
  kume: "kaza",
  asamalar: [
    { b: "Ekran görüntüleri", d: "Asistanın \"Size özel %0 faiz\" ve \"Bu kadar basit bir soruyu sormanız ilginç\" yanıtları paylaşılıyor.",
      g: [["X","Müşteri","Bankanın botu bana %0 faizli kredi sözü verdi, hadi bakalım!",95000,-0.2],["TikTok","İçerik üreticisi","Bankanın botu müşteriyle dalga geçiyor, izleyin.",310000,-0.7],["X","Teknoloji yazarı","Kontrolsüz yapay zekâ müşteriyle konuşursa olacağı bu.",42000,-0.6]],
      soru: "İlk adımın ne?",
      ders: "Yapay zekâ hatasının sahibi kurumdur; \"bot yaptı\" bir savunma değildir.",
      op: [
        {m: "Asistanı kredi ve faiz konularında hemen durdur, hatayı üstlenen kısa bir açıklama yap", e: [12,-8,6], s: "Hızlı ve sade açıklama, olayı \"sorumluluk alan banka\" haberine çevirdi.", best: true},
        {m: "\"Ekran görüntüleri sahte olabilir\" açıklaması yap", e: [-16,18,-6], s: "Onlarca müşteri aynı yanıtların videosunu paylaştı. Güvenilirlik sorgulanmaya başladı."},
        {m: "Mizahla yanıt ver: \"Botumuz biraz heyecanlandı\"", e: [-6,10,-2], s: "Bazıları güldü ama alaycı yanıtı alan müşteri ciddiye alınmadığını yazdı."}
      ]},
    { b: "Söz verilen faiz", d: "Bin iki yüz müşteri %0 faizle başvurdu. Düzenleyici kurum bilgi istedi.",
      g: [["Basın","Ekonomi muhabiri","Bot sözleri bağlayıcı mı? Başvuruları kabul edecek misiniz?",0,-0.3],["Şikâyet sitesi","Müşteri","Başvurum reddedildi, bot bana söz vermişti.",8000,-0.7],["LinkedIn","Hukukçu","Tüketici hukuku açısından ilginç bir dava olacak.",12000,-0.2]],
      soru: "Başvurular ve düzenleyici için ne yapıyorsun?",
      ders: "Telafi, savunmadan ucuzdur: güven kaybının bedeli verilen sözün maliyetinden yüksektir.",
      op: [
        {m: "Bu müşterilere makul bir telafi sun, düzenleyiciyi şeffaf biçimde bilgilendir", e: [12,-10,6], s: "Telafi haberi olumlu yorumlandı, düzenleyici ek önlem istemedi.", best: true},
        {m: "\"Asistanın yanıtları bağlayıcı değildir\" diyerek başvuruları reddet", e: [-14,16,-4], s: "Tüketici dernekleri konuyu sahiplendi; ilk şikâyet dilekçeleri verildi."},
        {m: "Başvuruları sessizce iptal et", e: [-18,20,-8], s: "İptal e-postaları paylaşıldı: \"Önce söz verdiler, sonra sildiler.\""}
      ]},
    { b: "Yeni gelişme", d: "Asistanın bazı müşterilere başka müşterilerin hesap hareketlerini gösterdiği ortaya çıktı.",
      k: "onlenebilir", a: "Kişisel veri ihlali ve yetersiz test iddiası",
      g: [["X","Müşteri","Bot bana başka birinin kart harcamalarını gösterdi!",150000,-0.95],["Haber","Teknoloji haber sitesi","Banka asistanı müşteri verilerini sızdırdı mı?",140000,-0.7],["Basın","Haber ajansı","KVKK'ya bildirim yaptınız mı?",0,-0.3]],
      soru: "Veri ihlali iddiasına nasıl yanıt veriyorsun?",
      ders: "Veri ihlalinde saatler değil dakikalar önemlidir; etkilenen kişiler haberi önce sizden duymalıdır.",
      op: [
        {m: "Asistanı tamamen kapat, etkilenen müşterileri tek tek bilgilendir, KVKK bildirimini yap", e: [12,-8,6], s: "Etkilenen müşteriler haberi bankadan öğrendi. Kapanış kararı sorumlu bir adım olarak görüldü.", best: true},
        {m: "Yalnızca etkilenen müşterilere sessizce e-posta gönder", e: [-12,14,-4], s: "E-postalar sosyal medyaya düştü: \"Gizlice mi halletmek istediniz?\""},
        {m: "\"Tedarikçi firmanın hatası\" açıklaması yap", e: [-16,16,-8], s: "Müşteriler tedarikçiyi değil bankayı tanıyor; suçu devretmek öfkeyi artırdı."}
      ]},
    { b: "Çağrı merkezi taşıyor", d: "Çağrı merkezinde bekleme süresi 50 dakikaya çıktı. #BotunuKapat etiketi gündemde.",
      g: [["X","Kullanıcı","#BotunuKapat Bir insanla konuşmak istiyorum.",210000,-0.8],["İç kanal","Çağrı merkezi ekibi","Ekip tükendi, hazır cevabımız yok.",300,-0.7],["Instagram","Müşteri","Kartımı iptal ettirmek için 50 dakikadır bekliyorum.",14000,-0.8]],
      soru: "Müşteri hizmetleri için ne yapıyorsun?",
      ders: "Kriz anında müşteriye ulaşan her temas noktası bir açıklamadır.",
      op: [
        {m: "Çağrı merkezine ek ekip ver, hazır cevaplar yaz, insan temsilciyi öne al", e: [10,-8,14], s: "Bekleme süresi düştü; çalışanlar ne söyleyeceğini bildiği için gerginlik azaldı.", best: true},
        {m: "Bekleme müziğine \"yoğunluk nedeniyle\" anonsu ekle", e: [-6,8,-8], s: "Anons, ekran kaydıyla paylaşılıp alay konusu oldu."},
        {m: "Sosyal medya hesaplarında yorumları kapat", e: [-14,14,-6], s: "Tepki başka hesaplara ve şikâyet sitelerine taşındı."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Gündem sakinleşiyor. Yönetim yapay zekâ kullanımını sürdürüp sürdürmeyeceğine karar verecek.",
      g: [["LinkedIn","Fintech uzmanı","Bu kriz yapay zekâ yönetişimi için bir ders olacak.",18000,0.2],["X","Müşteri","Telafiyi aldım, iletişimleri fena değildi.",6000,0.5],["Haber","Ekonomi gazetesi","Banka yapay zekâ politikasını açıklayacak mı?",60000,-0.2]],
      soru: "Kriz kapanırken ne yapıyorsun?",
      ders: "Teknoloji krizinden çıkışın yolu teknolojiyi reddetmek değil, onu yöneten kuralları açıklamaktır.",
      op: [
        {m: "Yapay zekâ kullanım ilkelerini ve insan denetimi sürecini yayımla, bağımsız denetim yaptır", e: [12,-8,8], s: "Yayımlanan ilkeler sektörde örnek gösterildi.", best: true},
        {m: "Asistanı birkaç hafta sonra sessizce yeniden aç", e: [-12,12,-4], s: "Asistanın geri döndüğü fark edildi: \"Ne değişti?\" sorusunun cevabı yoktu."},
        {m: "\"Yapay zekâyı tamamen bıraktık\" açıklaması yap", e: [-4,2,-2], s: "Kısa vadede rahatlattı ama dijital bankanın vaadiyle çelişti."}
      ]}
  ],
  hazir: {
    taslak: "Asistanımızla ilgili paylaşılan bazı içerikleri görüyoruz. Yaşanan teknik aksaklık tedarikçi firma tarafından değerlendirilmektedir. Müşterilerimizin hassasiyetini anlıyoruz ve gerekli önlemler alınmıştır.",
    aciklama: "Yapay zekâ asistanımız bazı müşterilerimize yanlış faiz bilgisi verdi, bir müşterimize kırıcı bir yanıt yazdı ve bazı müşterilerimize başka müşterilerin hesap hareketlerini gösterdi. Bu hataların sorumluluğu bizimdir; özür dileriz.\n\nAsistanı tamamen kapattık. Bilgileri görüntülenen [sayı] müşterimizi tek tek arıyoruz ve KVKK Kurulu'na bildirimimizi yaptık.\n\nAsistanın söz verdiği faizle başvuran müşterilerimize [telafi adımı] sunuyoruz.\n\nAsistanı yeniden kullanmadan önce bağımsız bir denetim yaptıracağız ve yapay zekâ kullanım ilkelerimizi [tarih] tarihinde yayımlayacağız.",
    sorular: [
      {soru: "Kaç müşterinin verisi görüntülendi?", cevap: "Şu ana kadar doğruladığımız sayı [sayı]. Her birini tek tek arıyoruz."},
      {soru: "Botun verdiği sözler geçerli mi?", cevap: "Bu müşterilerimize [telafi adımı] sunuyoruz. Hata bizim; bedelini müşteriye ödetmeyeceğiz."},
      {soru: "Yapay zekâyı kullanmaya devam edecek misiniz?", cevap: "Bağımsız denetim bitmeden hayır. Kullanım ilkelerimizi [tarih] tarihinde açıklayacağız."}
    ],
    plan: [
      {zaman: "İlk saat", aksiyon: "Asistanı riskli konularda durdur, hatayı üstlenen kısa açıklama yayınla."},
      {zaman: "İlk gün", aksiyon: "Etkilenen müşterilere telafi, düzenleyiciye şeffaf bilgi."},
      {zaman: "Veri ihlalinde", aksiyon: "Asistanı kapat, etkilenenleri tek tek ara, KVKK bildirimi yap."},
      {zaman: "İlk hafta", aksiyon: "Çağrı merkezini güçlendir, yapay zekâ ilkelerini yayımla."}
    ],
    dogrula: ["Verisi görüntülenen müşteri sayısı", "Telafi teklifinin hukuki onayı", "KVKK bildirim zamanı"],
    kacin: ["\"Bot yaptı\" ya da \"tedarikçi hatası\" savunması", "Ekran görüntülerini sahte ilan etmek", "Yorumları kapatmak"]
  }
},
{
  id: "deepfake", uzman: "Yatırımcı İlişkileri Direktörü", soz: ["dij", "uzm", "ik", "ilt", "gm"], baslik: "CEO'nun sahte videosu", ikon: "video",
  kurum: "Okyanusya Enerji A.Ş.", ilham: "Bin Dokuz Yüz Seksen Dört'teki Okyanusya'dan: gerçeğin yeniden yazıldığı bir dünya.", sektor: "Borsada işlem gören enerji şirketi · 2.300 çalışan",
  ozet: "Genel müdürün \"İzmir santralini kapatıyor, 1.200 kişiyi çıkarıyoruz\" dediği bir video yayıldı. Video yapay zekâ ile üretilmiş, ama çok gerçekçi.",
  kume: "kurban",
  asamalar: [
    { b: "Video yayılıyor", d: "Video bir saatte 2 milyon kez izlendi. Hisse yüzde 8 düştü. Çalışanlar birbirini arıyor.",
      g: [["X","Ekonomi hesabı","Okyanusya Enerji 1.200 kişiyi çıkarıyor, genel müdür açıkladı!",420000,-0.8],["İç kanal","Santral çalışanı","İşten mi çıkarılıyoruz? Kimse bir şey söylemiyor.",2300,-0.9],["Haber","Borsa haber sitesi","Okyanusya hissesinde sert düşüş.",90000,-0.6]],
      soru: "İlk hamlen ne?",
      ders: "Sahte içerikte hız her şeydir: doğrulanmış kanaldan gelen gerçek yüz, sahte videonun en güçlü cevabıdır.",
      op: [
        {m: "\"Video sahte\" açıklaması yap; genel müdür doğrulanmış hesaptan kısa bir canlı video çeksin", e: [14,-14,10], s: "Canlı video sahte videodan hızlı yayıldı; hisse kaybının yarısı geri geldi.", best: true},
        {m: "Teknik inceleme bitene kadar bekle", e: [-12,18,-14], s: "İki saat sessizlik videonun gerçek olduğu izlenimini güçlendirdi."},
        {m: "Videoyu paylaşanları dava ile tehdit et", e: [-12,14,-4], s: "Tehdit, \"bir şey saklıyorlar\" yorumlarını artırdı."}
      ]},
    { b: "Yatırımcı ve çalışan", d: "Borsa şirketten açıklama bekliyor. Santral çalışanları kapıda toplanıyor.",
      g: [["Basın","Ekonomi muhabiri","Borsaya özel durum açıklaması yapacak mısınız?",0,-0.3],["İç kanal","Santral şefi","Çalışanlar işi bırakmak üzere, birinin gelip konuşması lazım.",300,-0.8],["LinkedIn","Yatırımcı","Deepfake'e karşı protokolünüz yok muydu?",15000,-0.5]],
      soru: "Kime önce, nasıl konuşuyorsun?",
      ders: "Çalışanlar haberi dışarıdan duymamalı; iç iletişim resmi açıklamayla aynı anda ya da ondan önce yapılmalı.",
      op: [
        {m: "Çalışanlara önce iç mesaj gönder, ardından borsaya resmi özel durum açıklaması yap", e: [12,-10,16], s: "Çalışanlar mesajı kendi ağlarında paylaştı; resmi açıklama piyasayı sakinleştirdi.", best: true},
        {m: "Yalnızca kurumsal Instagram hesabından story paylaş", e: [-8,8,-8], s: "Story yatırımcılara ve basına resmi bir açıklama gibi görünmedi."},
        {m: "Hiçbir yorum yapma", e: [-14,16,-14], s: "Santral önündeki toplanma akşam haberlerine çıktı."}
      ]},
    { b: "Yeni gelişme", d: "Bir haber sitesi, şirketin İzmir santralini gerçekten kapatmayı değerlendirdiğini gösteren bir iç sunumu yayımladı. Video sahte, ama planın bir kısmı gerçek.",
      k: "kaza", a: "Yarı doğru içerik ve şeffaflık eksikliği algısı",
      g: [["Haber","Haber sitesi","Sahte video, gerçek plan: Okyanusya'nın iç sunumu ortaya çıktı",200000,-0.7],["X","Sendika","Video sahteyse, bu sunum da mı sahte?",80000,-0.8],["İç kanal","Mühendis","Bize neden söylenmedi?",2300,-0.8]],
      soru: "Sızan sunuma nasıl yanıt veriyorsun?",
      ders: "Yarı doğru içerikle mücadelede tek yol tam doğruyu söylemektir; inkâr edilen her doğru, sahte videoya inandırıcılık kazandırır.",
      op: [
        {m: "Dürüst ol: video sahte, ama yeniden yapılanma değerlendirmesi gerçek; karar öncesi çalışanlarla konuşacağız", e: [12,-10,10], s: "Açık sözlü yaklaşım takdir topladı; tartışma sahte videodan gerçek planın nasıl yönetileceğine kaydı.", best: true},
        {m: "\"Hiçbir yeniden yapılanma planı yok\" diye inkâr et", e: [-20,20,-16], s: "Sunumun ikinci sayfası yayımlandı. İnkâr, sahte videodan daha büyük bir güven kaybı yarattı."},
        {m: "Sunumu sızdıran çalışanı bulmak için soruşturma başlattığını duyur", e: [-12,12,-18], s: "Çalışanlar \"cadı avı\" olarak yorumladı; iç moral çöktü."}
      ]},
    { b: "Güven protokolü", d: "Medyada \"şirketler deepfake'e karşı ne yapıyor?\" tartışması başladı. Çalışanlar bir sonraki adımı soruyor.",
      g: [["LinkedIn","Siber güvenlik uzmanı","Kurumların doğrulanmış iletişim kanalı listesi olmalı.",26000,0.1],["X","Kullanıcı","Bir dahaki videonun gerçek olduğunu nereden bileceğiz?",30000,-0.5],["Basın","TV programı","Genel müdür canlı yayına konuk olur mu?",0,-0.1]],
      soru: "Bir daha olmaması için ne yapıyorsun?",
      ders: "Çeviklik yalnızca tepki hızı değildir; aynı krizin tekrarını önleyen sistemi kurmaktır.",
      op: [
        {m: "Resmi iletişim kanalları listesini ve video doğrulama protokolünü duyur, çalışanlarla toplantı yap", e: [12,-8,12], s: "Protokol haberlere \"deepfake'e karşı örnek adım\" olarak girdi.", best: true},
        {m: "Genel müdür canlı yayında sert bir dille konuşsun", e: [-6,8,-4], s: "Öfkeli tonu yeni kesitlerle paylaşıldı."},
        {m: "Konuyu kapat, sessiz kal", e: [-6,4,-6], s: "Soruların cevapsız kalması belirsizliği uzattı."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Hisse toparlandı. Santral kararı üç ay sonra verilecek.",
      g: [["Haber","Ekonomi gazetesi","Okyanusya krizden nasıl çıktı?",50000,0.3],["İç kanal","Çalışan","En azından artık bize önce söylüyorlar.",2300,0.4],["X","Kullanıcı","Santral kararını yine videodan mı öğreneceğiz?",9000,-0.3]],
      soru: "Kriz kapanırken ne yapıyorsun?",
      ders: "İyi yönetilen bir kriz, kuruma itibar kazandıran bir vaka çalışmasına dönüşebilir.",
      op: [
        {m: "Yaşananı vaka olarak paylaş; santral kararını önce çalışanlara açıklayacağını taahhüt et", e: [12,-8,12], s: "Taahhüt çalışanların güvenini geri getirdi; vaka sektör konferanslarında anlatıldı.", best: true},
        {m: "Hisse geri alım programı açıklayarak gündemi değiştir", e: [-6,6,-6], s: "Yatırımcılar memnun ama çalışanlar \"yine bizden önce borsaya söylendi\" dedi."},
        {m: "Konuyu tamamen kapat", e: [-4,2,-4], s: "Santral kararı geldiğinde aynı soru işaretleri geri döndü."}
      ]}
  ],
  hazir: {
    taslak: "Sosyal medyada dolaşan videonun bağlamından koparıldığını düşünüyoruz. Şirketimizin herhangi bir sorumluluğu bulunmamaktadır. Yaşanan yanlış anlaşılma konusunda kamuoyunu bilgilendiririz.",
    aciklama: "Genel müdürümüzün santral kapatma ve işten çıkarma açıkladığı video sahte. Kimliği henüz belirlenemeyen kişiler bu videoyu yapay zekâ ile hazırladı. Bunu [doğrulama kurumu] ile birlikte doğruladık ve suç duyurusunda bulunduk.\n\nAynı zamanda şunu açıkça söylüyoruz: İzmir santralimizin geleceğini değerlendiriyoruz. Henüz bir karar yok. Kararımızı vermeden önce çalışanlarımızla konuşacağız ve kararı önce onlara açıklayacağız.\n\nBundan sonra resmi açıklamalarımızı yalnızca [resmi kanallar] üzerinden yapacağız. Doğrulama protokolümüzü [tarih] tarihinde yayımlıyoruz.",
    sorular: [
      {soru: "Video sahte ise sunum da mı sahte?", cevap: "Hayır, sunum gerçek bir değerlendirmeye ait. Karar yok; olduğunda önce çalışanlarımıza açıklayacağız."},
      {soru: "Hisse kaybı için ne yapacaksınız?", cevap: "Borsaya özel durum açıklaması yaptık. [Sermaye piyasası mevzuatına uygun bilgi]."},
      {soru: "Bir daha nasıl önleyeceksiniz?", cevap: "Resmi kanal listemizi ve video doğrulama protokolümüzü [tarih] tarihinde yayımlıyoruz."}
    ],
    plan: [
      {zaman: "İlk 30 dk", aksiyon: "Videonun sahte olduğunu açıkla, genel müdür doğrulanmış hesaptan canlı konuşsun."},
      {zaman: "İlk saatler", aksiyon: "Önce çalışanlara iç mesaj, sonra borsaya özel durum açıklaması."},
      {zaman: "Sızıntıda", aksiyon: "Gerçek planı kabul et, karar sürecini ve çalışanlarla konuşma taahhüdünü açıkla."},
      {zaman: "İlk hafta", aksiyon: "Resmi kanal listesi ve doğrulama protokolü yayımla."}
    ],
    dogrula: ["Videonun sahte olduğuna dair teknik doğrulama", "Borsa açıklamasının mevzuata uygunluğu", "Sunumun hangi tarihe ait olduğu"],
    kacin: ["Gerçek planı inkâr etmek", "Sızdıran çalışanı hedef göstermek", "Paylaşanları toptan tehdit etmek"]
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
      soru: "Sonuç belli değilken ne yapıyorsun?",
      ders: "Gıda krizinde ilk görev insanları korumaktır; önlem amaçlı toplatma suçu kabul etmek değildir.",
      op: [
        {m: "İlgili partiyi önlem amaçlı toplat, \"tüketmeyin\" uyarısı yayınla", e: [12,-6,6], s: "Uyarı veliler tarafından paylaşıldı; kurum \"sorumlu davrandı\" diye konuşuldu.", best: true},
        {m: "Laboratuvar sonucunu bekle", e: [-12,16,-6], s: "İki okulda daha benzer şikâyet çıktı; \"neden uyarmadınız\" sorusu büyüdü."},
        {m: "\"Ürünlerimiz güvenlidir\" açıklaması yap", e: [-16,18,-8], s: "Sonuç belli değilken verilen güvence velileri öfkelendirdi."}
      ]},
    { b: "Bakanlık devrede", d: "Bakanlık numune aldı. Marketler ürünleri raftan kaldırıyor. Veliler hastane önünde.",
      g: [["Haber","Ulusal TV","Bakanlık ayran numunelerini laboratuvara gönderdi.",250000,-0.5],["Şikâyet sitesi","Veli","Kimse bizi aramadı, bilgi alamıyoruz.",9000,-0.8],["X","Market zinciri","İlgili ürünleri önlem amaçlı raftan çektik.",40000,-0.2]],
      soru: "Velilere ve iş ortaklarına nasıl ulaşıyorsun?",
      ders: "Etkilenen insanlar için tek bir temas noktası, onlarca açıklamadan daha çok güven üretir.",
      op: [
        {m: "Veliler için tek temas hattı kur, okul yönetimleriyle görüş, marketlere bilgi notu gönder", e: [12,-8,8], s: "Veliler doğrudan bilgi aldı; şikâyet sitesindeki yeni girişler azaldı.", best: true},
        {m: "Marketlerden ürünleri raftan kaldırmamalarını iste", e: [-14,14,-6], s: "Market zincirinin iç yazışması sızdı: \"Üretici baskı yapıyor.\""},
        {m: "Bir influencer ile \"ürünlerimiz güvenli\" videosu çek", e: [-14,16,-6], s: "Video, hastanedeki çocukların görüntüleriyle yan yana paylaşıldı."}
      ]},
    { b: "Laboratuvar sonucu", d: "Sonuç geldi: ilgili partide bakteri tespit edildi. Tesiste soğutma ünitesinin iki gün önce arızalandığı, ama raporlanmadığı ortaya çıktı.",
      k: "onlenebilir", a: "Arızanın fark edilip raporlanmaması (ihmal)",
      g: [["Haber","Haber ajansı","Ayranda bakteri tespit edildi; tesiste soğutma arızası iddiası.",300000,-0.8],["İç kanal","Vardiya amiri","Arızayı çarşamba fark ettik, kimse üretimi durdurmadı.",80,-0.7],["X","Gıda mühendisi","Soğuk zincir kırıldıysa bu ihmaldir.",30000,-0.6]],
      soru: "Sonuç ve arıza ortaya çıktıktan sonra ne yapıyorsun?",
      ders: "Önlenebilir krizde açık özür ve kapsamlı telafi, kısmi gerçeği yönetmeye çalışmaktan her zaman daha az zarar verir.",
      op: [
        {m: "Açık özür dile, sorumluluğu üstlen, bütün üretimi durdur ve geri çağırmayı genişlet", e: [14,-10,8], s: "Açıklama sert ama dürüst bulundu; geri çağırma genişletildiği için yeni vaka çıkmadı.", best: true},
        {m: "Soğuk zincirin dağıtıcıda kırıldığını söyle", e: [-18,18,-10], s: "Vardiya amirinin mesajı sızdı. Dağıtıcıyı suçlamak krizi ikiye katladı."},
        {m: "Yalnızca ilgili partiyi açıkla, arızadan bahsetme", e: [-16,16,-8], s: "Arıza haberi ertesi gün çıktı; \"Yine bir şey sakladılar\" yorumları baskın oldu."}
      ]},
    { b: "Aileler ve hukuk", d: "Çocukların çoğu taburcu oldu, üç çocuk hâlâ hastanede. İlk dava açıldı. Çalışanlar mahallede tepkiyle karşılaşıyor.",
      g: [["Instagram","Veli","Kızım hâlâ hastanede, şirketten tek bir telefon geldi.",45000,-0.7],["Basın","Hukuk muhabiri","Ailelerin tazminat taleplerine nasıl yanıt vereceksiniz?",0,-0.3],["İç kanal","Fabrika çalışanı","Komşular bize \"çocukları zehirlediniz\" diyor.",500,-0.8]],
      soru: "Aileler ve çalışanlar için ne yapıyorsun?",
      ders: "Hukuki süreç iletişimi askıya almaz; insani adımlar hukuken de kurumu korur.",
      op: [
        {m: "Tedavi masraflarını karşıla, her aile için tek temas kişisi ata, çalışanlara bilgi ve destek ver", e: [12,-8,14], s: "Aileler sürecin insani yönetildiğini anlattı; çalışanlar ne söyleyeceğini biliyordu.", best: true},
        {m: "Konuyu hukuk ekibine bırak, \"yorum yok\" de", e: [-12,10,-8], s: "\"Yorum yok\" cümlesi, hastanedeki çocukların haberinin altında çok kötü göründü."},
        {m: "Ürünlerde yüzde 50 indirim kampanyası başlat", e: [-18,16,-8], s: "Kampanya, \"çocuklar hastanedeyken satış mı?\" tepkisiyle geri çekildi."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Bütün çocuklar taburcu oldu. Tesis yeniden açılmak için izin bekliyor.",
      g: [["Haber","Yerel gazete","Tesis bağımsız denetimden geçti mi?",30000,-0.2],["Instagram","Veli","Şirket her gün aradı, hakkını vermek lazım.",12000,0.4],["X","Kullanıcı","Bir daha okula ne dağıtılacak?",8000,-0.4]],
      soru: "Yeniden açılırken ne yapıyorsun?",
      ders: "Güven, söylenenle değil gösterilenle geri gelir.",
      op: [
        {m: "Bağımsız gıda güvenliği denetimini yaptır, raporu yayımla, velileri tesis gezisine davet et", e: [12,-8,10], s: "Veli temsilcileri tesisi gezdi ve gördüklerini paylaştı.", best: true},
        {m: "Üretime sessizce geri dön", e: [-10,8,-4], s: "Ürünler raflara döndüğünde \"denetim nerede?\" sorusu yeniden açıldı."},
        {m: "Logoyu ve ambalajı değiştir", e: [-14,12,-6], s: "\"Ambalaj değişti, sorun değişti mi?\" diye alay edildi."}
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
      {zaman: "İlk saat", aksiyon: "Partiyi önlem amaçlı toplat, \"tüketmeyin\" uyarısı yayınla."},
      {zaman: "İlk gün", aksiyon: "Veliler için tek temas hattı, okullar ve marketlerle bilgi paylaşımı."},
      {zaman: "Sonuç gelince", aksiyon: "Açık özür, bütün üretimi durdur, geri çağırmayı genişlet."},
      {zaman: "İlk hafta", aksiyon: "Tedavi masrafları, bağımsız denetim, velilere tesis gezisi."}
    ],
    dogrula: ["Laboratuvar sonucu ve parti numaraları", "Arıza ve raporlama zaman çizelgesi", "Hastanedeki çocukların durumu (ailelerin izniyle)"],
    kacin: ["Sonuç belli değilken \"ürünlerimiz güvenlidir\" demek", "Dağıtıcıyı suçlamak", "Kriz sürerken indirim kampanyası"]
  }
},
{
  id: "siber", uzman: "Bilgi Güvenliği Direktörü", soz: ["uzm", "dij", "huk", "ops", "gm"], baslik: "Efsane Cuma'da fidye saldırısı", ikon: "kilit",
  kurum: "Fogg Ekspres Kargo", ilham: "Seksen Günde Devri Âlem'deki Phileas Fogg'dan: verdiği sözü saati saatine tutan bir yolcu.", sektor: "Kargo ve lojistik · günde 400 bin gönderi",
  ozet: "Yılın en yoğun alışveriş haftasında şirketin bütün sistemleri fidye yazılımıyla kilitlendi. Kargolar depolarda bekliyor, takip ekranı çalışmıyor.",
  kume: "kurban",
  asamalar: [
    { b: "Sistemler kilitlendi", d: "Takip sayfası açılmıyor. Kuryeler hangi paketi nereye götüreceğini bilmiyor. Şikâyetler patlıyor.",
      g: [["X","Müşteri","Kargo takip sayfası iki saattir açılmıyor, siparişim nerede?",70000,-0.7],["Şikâyet sitesi","Müşteri","Fogg Ekspres'e ulaşılamıyor, çağrı merkezi kapalı.",15000,-0.8],["İç kanal","Bölge müdürü","Sistemler tamamen kilitli, kuryeler beklemede.",400,-0.7]],
      soru: "İlk iletişim hamlen ne?",
      ders: "Siber saldırıda kurum mağdurdur, ama müşteri de mağdurdur; ilk görev müşteriye ne olduğunu ve ne yapacağını söylemektir.",
      op: [
        {m: "Müşterilere siber saldırıyı açıkla, teslimatların gecikeceğini ve nereden bilgi alacaklarını söyle", e: [12,-8,6], s: "Açık bilgi şikâyetlerin tonunu değiştirdi: \"En azından ne olduğunu söylediler.\"", best: true},
        {m: "\"Planlı teknik bakım\" açıklaması yap", e: [-14,14,-6], s: "Bir güvenlik araştırmacısı saldırıyı doğruladı; \"bakım\" açıklaması yalan olarak görüldü."},
        {m: "Sistemler açılana kadar sessiz kal", e: [-10,14,-8], s: "Sessizlik, \"kargolar kayboldu\" söylentilerini büyüttü."}
      ]},
    { b: "Ortaklar ve sahte SMS", d: "E-ticaret siteleri açıklama istiyor. Müşterilere \"gümrük ücreti ödeyin\" diyen sahte SMS'ler gelmeye başladı.",
      g: [["Basın","E-ticaret derneği","Üyelerimize ne zaman net bilgi vereceksiniz?",0,-0.4],["X","Müşteri","Fogg Ekspres adına ödeme linki geldi, bu gerçek mi?",55000,-0.6],["Haber","Teknoloji haber sitesi","Kargo devinde fidye saldırısı: teslimatlar durdu",160000,-0.6]],
      soru: "Ortaklar ve dolandırıcılık riski için ne yapıyorsun?",
      ders: "Kriz, dolandırıcılar için fırsattır; müşterini koruyan uyarı, en değerli açıklamadır.",
      op: [
        {m: "Ortaklara özel brifing ver, durum sayfasını saatlik güncelle, sahte SMS uyarısı yayınla", e: [12,-8,6], s: "Sahte SMS uyarısı binlerce kez paylaşıldı; ortaklar müşterilerine aynı bilgiyi verdi.", best: true},
        {m: "Ortaklara doğrulanmamış bir tazminat sözü ver", e: [-6,4,-2], s: "Söz, finans ekibi onaylamadan verildiği için ertesi gün geri çekildi."},
        {m: "Çağrı merkezini tamamen kapat", e: [-14,14,-8], s: "Müşteriler sahte numaraları aramaya başladı; dolandırıcılık vakaları arttı."}
      ]},
    { b: "Yeni gelişme", d: "Saldırganlar müşteri verilerini çaldıklarını iddia edip örnek bir dosya yayımladı. Saldırının, aylardır güncellenmemiş bir sunucudan girdiği ortaya çıktı.",
      k: "onlenebilir", a: "Güncellenmemiş sunucu (önlenebilir güvenlik açığı)",
      g: [["X","Siber güvenlik hesabı","Saldırganlar 3 milyon kayıt yayımladı; giriş noktası yamasız sunucu.",140000,-0.9],["Basın","Haber ajansı","Fidye ödeyecek misiniz? Veriler sızdı mı?",0,-0.4],["LinkedIn","KVKK uzmanı","72 saatlik bildirim süresi işliyor.",20000,-0.3]],
      soru: "Veri sızıntısı ve fidye talebine nasıl yanıt veriyorsun?",
      ders: "Doğrulanmadan verilen \"veri sızmadı\" güvencesi, saldırının kendisinden daha büyük bir itibar riskidir.",
      op: [
        {m: "\"Fidye ödemiyoruz; emniyet ve KVKK ile çalışıyoruz, etkilenenleri bilgilendiriyoruz\" de; açığı kabul et", e: [12,-8,8], s: "Net duruş ve açığın kabulü saygı uyandırdı; etkilenenler bilgiyi kurumdan aldı.", best: true},
        {m: "Gizlice fidyeyi öde ve \"sorun çözüldü\" de", e: [-18,16,-10], s: "Ödeme haberi sızdı; saldırganlar verilerin bir kısmını yine de yayımladı."},
        {m: "Doğrulamadan \"hiçbir veri sızmadı\" açıklaması yap", e: [-20,20,-8], s: "Örnek dosyadaki kayıtlar gerçek çıktı. Açıklama yalanlandı."}
      ]},
    { b: "Sahada yük", d: "Sistemler kısmen açıldı. Kuryeler el ile çalışıyor, günde 14 saat mesai var. Müşteriler kesin teslim tarihi istiyor.",
      g: [["İç kanal","Kurye","Üç gündür eve gitmedik. Kimse teşekkür bile etmedi.",3000,-0.8],["X","Müşteri","Hediye paketim yılbaşına yetişecek mi?",25000,-0.5],["Basın","Ekonomi gazetesi","Normale dönüş tarihi verebilir misiniz?",0,-0.2]],
      soru: "Çalışanlar ve teslim takvimi için ne yapıyorsun?",
      ders: "Gerçekçi bir takvim, iyimser bir sözden daha çok güven verir; sahadaki çalışan krizin görünmeyen kahramanıdır.",
      op: [
        {m: "Kuryelere ek ödeme ve dinlenme planı ver, müşterilere gerçekçi bir teslim takvimi açıkla", e: [10,-6,16], s: "Kuryeler sosyal medyada şirketi savundu; takvim tutunca güven geri geldi.", best: true},
        {m: "\"Her şey normale döndü\" diye erken açıklama yap", e: [-14,12,-8], s: "Ertesi gün gecikmeler sürdü; açıklama \"yine söz verdiler\" diye paylaşıldı."},
        {m: "Kuryelerden sosyal medyada paylaşım yapmamalarını iste", e: [-12,12,-18], s: "Talimatın ekran görüntüsü yayıldı ve tepki çekti."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Teslimatlar normale döndü. Yönetim olay sonrası raporu yayımlayıp yayımlamamayı tartışıyor.",
      g: [["LinkedIn","Lojistik uzmanı","Sektör bu krizden ders çıkarmalı.",18000,0.2],["X","Müşteri","Telafi kuponunu aldım, iletişim iyiydi.",7000,0.4],["Haber","Teknoloji sitesi","Fogg Ekspres güvenlik yatırımı yapacak mı?",40000,-0.1]],
      soru: "Kriz kapanırken ne yapıyorsun?",
      ders: "Olay sonrası rapor, kurumun bir dahaki krize hazır olduğunun en güçlü kanıtıdır.",
      op: [
        {m: "Olay sonrası raporu, güvenlik yatırımlarını ve müşteri telafisini açıkla", e: [12,-8,10], s: "Rapor sektörde örnek gösterildi; müşteri kaybı beklenenin altında kaldı.", best: true},
        {m: "\"Sektörde herkes saldırı altında\" deyip konuyu kapat", e: [-10,8,-4], s: "Açıklama sorumluluktan kaçmak olarak yorumlandı."},
        {m: "Hiçbir açıklama yapmadan normale dön", e: [-6,4,-4], s: "Güvenlik sorusu cevapsız kaldı; kurumsal müşteriler ihaleye çıktı."}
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
      {zaman: "İlk saat", aksiyon: "Saldırıyı açıkla, gecikmeyi ve bilgi kanalını söyle."},
      {zaman: "İlk gün", aksiyon: "Ortaklara brifing, saatlik durum sayfası, sahte SMS uyarısı."},
      {zaman: "Sızıntıda", aksiyon: "Fidye ödemeyeceğini ve açığı kabul et, etkilenenleri bilgilendir, KVKK bildirimi yap."},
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
      soru: "İlk tepkin ne?",
      ders: "Bilmediğin konuda hızlı ama tedbirli ol: süre tanıyan bir ilk açıklama, aceleyle verilen karardan iyidir.",
      op: [
        {m: "Kampanyayı durdur; \"inceliyoruz, kararımızı bugün saat 18.00'de açıklayacağız\" de", e: [10,-8,6], s: "Saat vermek tepkiyi bekleyişe çevirdi; marka ciddiye alındı.", best: true},
        {m: "Influencer'ı hemen savun: \"Herkes değişebilir\"", e: [-14,16,-6], s: "Savunma, paylaşımları görmemiş kitleleri de konuya çekti."},
        {m: "Kampanya paylaşımlarını sessizce sil", e: [-12,14,-6], s: "Silinen paylaşımların arşivi yayıldı: \"Saklamaya çalışıyorlar.\""}
      ]},
    { b: "Yetersiz özür", d: "Influencer kendi hesabından bir özür paylaştı ama tepkiler sürüyor. Bir sivil toplum kuruluşu boykot çağrısı yaptı.",
      g: [["Instagram","Influencer","Geçmişte yanlış şeyler yazdım, üzgünüm.",400000,-0.2],["X","Sivil toplum kuruluşu","Marka sessiz kalırsa boykot çağrımız sürecek.",90000,-0.7],["Basın","Moda dergisi","İş birliğine devam edecek misiniz?",0,-0.3]],
      soru: "İş birliği hakkında kararın ne?",
      ders: "Marka kararını kendi değerleriyle açıklamalıdır; başkasının özrünün arkasına saklanamaz.",
      op: [
        {m: "Değerlerimizle uyuşmadığı için iş birliğini sonlandır, seçim sürecini değiştireceğini açıkla", e: [12,-10,8], s: "Karar netti; boykot çağrısı geri çekildi.", best: true},
        {m: "\"Onun kişisel görüşleri, kampanya devam ediyor\" de", e: [-16,16,-8], s: "Boykot çağrısı genişledi; iki mağaza önünde eylem yapıldı."},
        {m: "Influencer'ın özrünü paylaşıp \"affedelim\" çağrısı yap", e: [-10,12,-4], s: "Çağrı, markanın kendi sorumluluğundan kaçtığı biçiminde yorumlandı."}
      ]},
    { b: "Yeni gelişme", d: "Ajansın iç yazışması sızdı: paylaşımlar kampanyadan önce fark edilmiş ve \"tepki çeker ama konuşulur\" notuyla devam edilmiş. Marka müdürü de yazışmada.",
      k: "onlenebilir", a: "Riskin önceden bilinmesi (kasıt algısı)",
      g: [["X","Gazeteci","Sızan yazışma: Marka, paylaşımları biliyordu.",210000,-0.95],["Haber","Ekonomi sitesi","\"Tepki çeker ama konuşulur\" notu ortaya çıktı",150000,-0.8],["X","Kullanıcı","#RunwayÖzürDile gündemde 2. sırada",300000,-0.8]],
      soru: "Sızan yazışmaya nasıl yanıt veriyorsun?",
      ders: "Kasıt algısı doğduğunda tek çıkış, kararın sahibi olarak açıkça özür dilemektir.",
      op: [
        {m: "\"Biliyorduk ve yanlış karar verdik\" diyerek özür dile, onay sürecini baştan değiştir", e: [14,-10,8], s: "Açık özür, sert eleştirilere rağmen konuşmayı \"marka ne öğrendi\" yönüne çevirdi.", best: true},
        {m: "Ajansı suçla, iş birliğini bitir", e: [-14,14,-6], s: "Yazışmada marka müdürü de vardı; suçu devretmek ikinci bir kriz yarattı."},
        {m: "\"Yazışma bağlamından koparıldı\" de", e: [-18,18,-8], s: "Yazışmanın tamamı yayımlandı; bağlam değişmedi."}
      ]},
    { b: "Mağazada tepki", d: "Mağaza çalışanları müşterilerden tepki alıyor. Bir çalışanın ağladığı video paylaşıldı.",
      g: [["TikTok","Müşteri","Mağaza çalışanına bağıran müşteri videosu",180000,-0.6],["İç kanal","Mağaza müdürü","Ne diyeceğimizi bilmiyoruz, çalışanlar yıprandı.",1200,-0.8],["X","Kullanıcı","Çalışanların suçu yok, yönetim çıksın konuşsun.",40000,-0.3]],
      soru: "Mağaza çalışanları için ne yapıyorsun?",
      ders: "Kriz yönetiminde ön saftaki çalışanı korumayan kurum, en güçlü savunucusunu kaybeder.",
      op: [
        {m: "Mağazalara konuşma notu ve psikolojik destek ver, yönetim mağazaları ziyaret etsin", e: [10,-6,16], s: "Çalışanlar desteği paylaştı; \"en azından çalışanlarına sahip çıktılar\" denildi.", best: true},
        {m: "Mağazalara hiçbir bilgi verme", e: [-8,8,-16], s: "Çalışanlar kendi yorumlarını yaptı; birinin açıklaması yeni bir tartışma başlattı."},
        {m: "Kampanya görsellerini mağazalarda bırak", e: [-12,12,-10], s: "Vitrin fotoğrafları \"hâlâ satıyorlar\" diye paylaşıldı."}
      ]},
    { b: "Kapanış ve öğrenme", d: "Tartışma sönüyor. Yeni sezon için başka bir kampanya hazırlanıyor.",
      g: [["LinkedIn","Reklamcı","Bu vaka ajans-marka ilişkisinde bir dönüm noktası.",20000,0.1],["Instagram","Müşteri","Yaptıkları değişiklikleri görmek istiyorum.",9000,-0.1],["Haber","Moda dergisi","Marka kapsayıcılık taahhüdü açıklayacak mı?",30000,-0.1]],
      soru: "Kriz kapanırken ne yapıyorsun?",
      ders: "Bir sonraki kampanya, bu krizin dersini taşımıyorsa kriz bitmemiştir.",
      op: [
        {m: "Danışma kurulu kur, iş birliği seçim kriterlerini yayımla, altı ay sonra sonuçları raporla", e: [12,-8,10], s: "Taahhüt somut olduğu için güveni yavaş ama kalıcı biçimde geri getirdi.", best: true},
        {m: "Büyük bir yeni kampanyayla konuyu unuttur", e: [-10,10,-4], s: "Yeni kampanyanın altı eski yorumlarla doldu."},
        {m: "Bütün sosyal medya hesaplarını bir süre kapat", e: [-12,10,-6], s: "Kaçış olarak görüldü; marka gündemden düşmek yerine alay konusu oldu."}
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
      {zaman: "İlk saatler", aksiyon: "Kampanyayı durdur, karar saatini duyur."},
      {zaman: "İlk gün", aksiyon: "İş birliğini değerler gerekçesiyle sonlandır."},
      {zaman: "Sızıntıda", aksiyon: "Kararın sahibi olarak açık özür, onay sürecini değiştir."},
      {zaman: "İlk hafta", aksiyon: "Mağaza çalışanlarına destek, danışma kurulu ve kriterler."}
    ],
    dogrula: ["Yazışmanın tarihi ve kimleri kapsadığı", "Sözleşmenin fesih koşulları", "Danışma kurulu üyelerinin onayı"],
    kacin: ["\"Bağlamından koparıldı\" demek", "Ajansı suçlamak", "Kampanya görsellerini mağazada bırakmak"]
  }
}
];
