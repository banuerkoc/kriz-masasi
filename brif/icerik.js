/* Hazırlık brifleri: simülasyondan önce öğrencilere dağıtılan iki sayfalık notlar.
   Brifler sonraki aşamaları, sürpriz gelişmeyi ve doğru seçenekleri içermez. */

const KOLTUK = {
  gm: "Kurumun son karar vericisi; kritik açıklamalarda kurumun yüzü.",
  ilt: "Sözcülük, açıklama metinleri ve basın ilişkileri.",
  huk: "Hukuki riskler, resmi bildirimler ve sözleşmeler.",
  ik: "Çalışanlarla iletişim ve çalışan desteği.",
  ops: "Sahadaki durum; üretimin ya da hizmetin sürekliliği.",
  dij: "Sosyal medya izleme, kurumsal hesaplar ve dijital kanallar.",
  mus: "Çağrı merkezi, şikayetler ve müşteriyle temas noktaları."
};

const BRIF = {
  "is-kazasi": {
    profil: "Valyria Döküm Sanayi A.Ş., Kemalpaşa Organize Sanayi Bölgesi'nde otomotiv ve beyaz eşya üreticilerine döküm parça üreten, 640 çalışanlı bir aile şirketi. Üç vardiyayla çalışan tesis bölgenin büyük işverenlerinden biri; çalışanların önemli bir kısmı çevre ilçelerde yaşıyor.",
    baglam: "İş kazaları, Türkiye'de kamuoyunun en hassas olduğu kriz türlerinden biri. İlk görüntüler çoğu zaman çalışanların telefonlarından ve WhatsApp gruplarından çıkıyor, kurumun açıklaması bu görüntülerin ardından geliyor. Yaralıların aileleri, çalışma arkadaşları, sendika ve resmi kurumlar aynı saatlerde bilgi bekliyor.",
    uzman: "Kazanın teknik çerçevesi, güvenlik önlemleri ve resmi bildirimler.",
    paydaslar: [
      ["Yaralı çalışanlar ve aileleri", "Sağlık durumu hakkında doğru ve hızlı bilgi; kurumun yanlarında olduğunu gösteren somut destek."],
      ["Vardiya ekipleri ve diğer çalışanlar", "Kendi güvenlikleri, üretimin durumu ve ücretleri hakkında açık bilgi."],
      ["Sendika", "Çalışma koşullarının bağımsız biçimde incelenmesi."],
      ["Bakanlık müfettişleri ve SGK", "Olayın mevzuata uygun bildirimi ve kayıtlara erişim."],
      ["Yerel ve ulusal basın", "Doğrulanmış bilgi, tek bir sözcü ve düzenli güncelleme."],
      ["Müşteriler ve OSB yönetimi", "Teslimat takviminin ve bölgedeki güvenliğin nasıl etkileneceği."]
    ],
    mevzuat: [
      ["İş kazası bildirimi", "6331 sayılı İş Sağlığı ve Güvenliği Kanunu, işverene iş kazasını kazadan sonraki üç iş günü içinde Sosyal Güvenlik Kurumu'na bildirme yükümlülüğü getiriyor."],
      ["Çok tehlikeli sınıf", "Metal döküm işleri çok tehlikeli sınıfta yer alıyor; bu işyerlerinde iş güvenliği uzmanı ve işyeri hekimi görevlendirilmesi zorunlu."],
      ["Sağlık verisi", "Yaralıların adı ve sağlık durumu KVKK kapsamında özel nitelikli kişisel veri sayılıyor; ailelerin izni olmadan paylaşılmamalı."]
    ],
    sorular: [
      "Patlamanın ilk 30 dakikasında hangi bilgiler doğrulanmış sayılabilir, hangileri henüz söylenti?",
      "Yaralıların aileleri haberi kimden ve hangi kanaldan almalı?",
      "Fabrika kapısına basın geldiğinde sözcü kim olmalı, ilk cümle ne olmalı?",
      "Vardiyadaki çalışanlara ilk mesaj hangi kanaldan, kimin imzasıyla gitmeli?",
      "Bugün bilinenlerle, kurumun bu kazadaki sorumluluk düzeyi nasıl tanımlanabilir?"
    ]
  },

  "ai-asistan": {
    profil: "Gringot Dijital Bank, şubesi olmayan ve bütün hizmetlerini mobil uygulama ve internet üzerinden sunan bir dijital banka. 1,8 milyon müşterisinin büyük bölümü 35 yaşın altında. Banka geçen yıl müşteri hizmetlerinde üretken yapay zekaya dayalı bir sohbet asistanı kullanmaya başladı ve bunu bir yenilik olarak tanıttı.",
    baglam: "Bankacılıkta güven, ürünün kendisi. Yapay zeka asistanları müşteriyle kurum adına konuşuyor; verdikleri yanıt, müşterinin gözünde bankanın taahhüdü. Bu tür olaylarda ekran görüntüleri hızla yayılıyor ve tartışma kısa sürede yapay zekanın nasıl denetlendiğine taşınıyor.",
    uzman: "Asistanın nasıl çalıştığı, hangi konularda durdurulabileceği ve teknik inceleme.",
    paydaslar: [
      ["Asistandan yanıt alan müşteriler", "Kişisel olarak muhatap alınmak ve verilen yanıtın ne anlama geldiğini öğrenmek."],
      ["Bütün müşteriler", "Hesaplarının ve bilgilerinin güvende olduğuna dair açık bilgi."],
      ["BDDK", "Olayın kapsamı ve alınan önlemler hakkında zamanında bilgi."],
      ["Çağrı merkezi temsilcileri", "Müşteriye ne söyleyeceklerine dair net ve tutarlı bilgi."],
      ["Teknoloji ve finans basını", "Hatanın nedeni ve bankanın yapay zeka kullanımına dair açıklama."],
      ["Yapay zeka tedarikçisi", "Teknik incelemede iş birliği ve sorumluluk paylaşımının netleşmesi."]
    ],
    mevzuat: [
      ["Bankacılık düzenlemesi", "Bankaların bilgi sistemleri ve elektronik bankacılık hizmetleri BDDK düzenlemelerine tabi; dış hizmet alımı da bu çerçevenin içinde."],
      ["Tüketicinin korunması", "6502 sayılı Tüketicinin Korunması Hakkında Kanun, finansal hizmetlerde tüketiciye verilen bilginin doğru ve yanıltıcı olmamasını gerektiriyor."],
      ["Kişisel veri", "Müşteri bilgileri kişisel veri sayılıyor. Bir veri ihlali fark edildiğinde Kişisel Verileri Koruma Kurulu'na en geç 72 saat içinde bildirim yapılması gerekiyor."]
    ],
    sorular: [
      "Asistanın verdiği bir yanıt banka için bir taahhüt sayılır mı? Bu sorunun hukuki ve iletişimsel yanıtı aynı mı?",
      "Asistan hangi koşulda durdurulmalı ve bu kararı kim vermeli?",
      "Mizah, bir finans kurumunun kriz iletişiminde ne zaman işe yarar, ne zaman ters teper?",
      "Çağrı merkezindeki temsilcilere ilk saatte hangi bilgi verilmeli?",
      "Bankanın yapay zeka kullanımına dair hangi ilkeleri açıklaması müşteriye güven verir?"
    ]
  },

  "deepfake": {
    profil: "Okyanusya Enerji A.Ş., rüzgar ve güneş santralleri işleten, Borsa İstanbul'da işlem gören bir yenilenebilir enerji şirketi. 2.300 çalışanının önemli bir bölümü İzmir'deki santral ve bakım merkezlerinde görev yapıyor. Genel müdür, sektör etkinliklerinde ve sosyal medyada sık görünen bir isim.",
    baglam: "Yapay zeka ile üretilen sahte video ve ses kayıtları artık birkaç dakikada hazırlanabiliyor. Halka açık bir şirkette böyle bir içerik hisse fiyatını, çalışanların güvenini ve yatırımcı ilişkilerini aynı anda etkiliyor. Sahte içeriğe karşı hız önemli, ancak doğrulanmamış bir yalanlama da yeni bir risk yaratıyor.",
    uzman: "Borsa açıklamaları, analist ve yatırımcı iletişimi.",
    paydaslar: [
      ["Çalışanlar, özellikle İzmir santrali", "İşlerinin güvende olup olmadığına dair doğrudan ve hızlı bilgi."],
      ["Yatırımcılar ve analistler", "Resmi, doğrulanmış ve mevzuata uygun açıklama."],
      ["Borsa İstanbul ve SPK", "Kamuyu Aydınlatma Platformu üzerinden zamanında özel durum açıklaması."],
      ["Ekonomi basını", "Videonun sahte olduğuna dair kanıt ve şirketin resmi tutumu."],
      ["Sosyal medya platformları", "İçeriğin kaldırılması için resmi başvuru."],
      ["İzmir kamuoyu ve yerel yönetim", "Santralin geleceğine dair açık bilgi."]
    ],
    mevzuat: [
      ["Özel durum açıklaması", "SPK'nın II-15.1 sayılı Özel Durumlar Tebliği, borsada işlem gören şirketlerin yatırım kararlarını etkileyebilecek bilgileri KAP üzerinden kamuya açıklamasını gerektiriyor."],
      ["Piyasa dolandırıcılığı", "Hisse fiyatını etkilemeye yönelik yanıltıcı bilgi yaymak, 6362 sayılı Sermaye Piyasası Kanunu'nda suç olarak tanımlanıyor."],
      ["Kişilik hakları", "Bir kişinin görüntüsünün ve sesinin izinsiz kullanılması, hukuki ve cezai yollara başvurmayı mümkün kılıyor."]
    ],
    sorular: [
      "Bir videonun sahte olduğu hangi kanıtla ve kim tarafından doğrulanabilir?",
      "Çalışanlar, yatırımcılar ve basın arasında ilk sırada kim olmalı?",
      "Genel müdürün kamera karşısına geçmesi mi, yazılı bir açıklama mı daha inandırıcı olur?",
      "Sahte içeriği paylaşanlara karşı hukuki yola başvurmak, iletişim açısından ne zaman doğru bir adım?",
      "Kurumun resmi kanalları hangileri ve kamuoyu bunları nereden öğrenebilir?"
    ]
  },

  "gida": {
    profil: "Panem Süt ve Gıda A.Ş., Ege Bölgesi'nde süt, yoğurt ve ayran üreten orta ölçekli bir şirket. Gelirinin önemli bir kısmını okullara ve kamu kurumlarına yaptığı toplu satışlardan elde ediyor; ürünleri bölgedeki büyük market zincirlerinde de satılıyor.",
    baglam: "Çocukların etkilendiği gıda krizleri, kamuoyunun en hızlı ve en sert tepki verdiği krizler arasında. Veliler bilgiyi WhatsApp gruplarında paylaşıyor; okul yönetimleri, il sağlık ve tarım müdürlükleri ile basın aynı saatlerde devreye giriyor. Laboratuvar sonucu gelmeden alınan kararlar krizin seyrini belirliyor.",
    uzman: "Parti takibi, laboratuvar süreci, geri çağırma ve resmi denetim.",
    paydaslar: [
      ["Veliler ve öğrenciler", "Çocuklarının sağlığı ve elindeki ürünün güvenli olup olmadığı hakkında net bilgi."],
      ["Okul yönetimleri ve il milli eğitim müdürlüğü", "Okullarda hangi önlemin alınacağına dair hızlı ve tutarlı bilgi."],
      ["Tarım ve Orman Bakanlığı il müdürlüğü", "Numune, izlenebilirlik kayıtları ve geri çağırma süreci."],
      ["Hastaneler ve il sağlık müdürlüğü", "Tedavi için gereken ürün bilgisi."],
      ["Market zincirleri ve bayiler", "Raflardaki ürünler için açık talimat."],
      ["Çalışanlar ve satış ekibi", "Müşterilere ve okullara ne söyleyeceklerine dair bilgi."]
    ],
    mevzuat: [
      ["Gıda güvenliği", "5996 sayılı Veteriner Hizmetleri, Bitki Sağlığı, Gıda ve Yem Kanunu, ürününün güvenli olmadığını düşünen gıda işletmecisine ürünü piyasadan toplatma ve yetkili otoriteyi bilgilendirme yükümlülüğü getiriyor."],
      ["İzlenebilirlik", "Her ürünün parti numarası üzerinden üretim tarihine, hammaddesine ve sevkiyatına kadar izlenebilmesi gerekiyor."],
      ["Çocukların sağlık bilgisi", "Hastanedeki öğrencilerin adı ve sağlık durumu özel nitelikli kişisel veri; ailelerin izni olmadan paylaşılmamalı."]
    ],
    sorular: [
      "Laboratuvar sonucu gelmeden ürünü toplatmak, kurumun kusurunu kabul etmesi anlamına gelir mi?",
      "Veliler bilgiyi hangi kanaldan ve kimden almalı?",
      "Okul yönetimleri ve market zincirleriyle ilk görüşmeyi kim yapmalı?",
      "\"Ürünlerimiz güvenlidir\" cümlesi hangi koşulda söylenebilir?",
      "Kriz, satış ekibini ve tesisteki çalışanları nasıl etkiler; onlara ne söylenmeli?"
    ]
  },

  "siber": {
    profil: "Fogg Ekspres Kargo, günde ortalama 400 bin gönderi taşıyan ve e-ticaret sitelerinin önemli lojistik ortaklarından biri olan bir kargo şirketi. Takip sayfasından kurye uygulamasına kadar bütün operasyon merkezi bilgi sistemlerine bağlı. Yılın en yoğun alışveriş haftasında gönderi hacmi iki katına çıkıyor.",
    baglam: "Fidye yazılımı saldırıları kurumu hem mağdur hem de hesap veren taraf konumuna getiriyor. Sistemler kilitlendiğinde müşteriler, iş ortakları ve çalışanlar aynı anda bilgi istiyor, ancak teknik inceleme sürerken bilinenler sınırlı. Bu belirsizlik dolandırıcılara da fırsat yaratıyor.",
    uzman: "Saldırının teknik kapsamı, veri etkisinin tespiti ve resmi bildirimler.",
    paydaslar: [
      ["Gönderi bekleyen müşteriler", "Paketlerinin nerede olduğu ve ne zaman teslim edileceği."],
      ["E-ticaret iş ortakları", "Kendi müşterilerine ne söyleyeceklerine dair net ve zamanında bilgi."],
      ["Kuryeler ve şube çalışanları", "Sahada nasıl çalışacaklarına dair talimat ve destek."],
      ["Emniyet siber suçlar birimleri", "Olayın bildirilmesi ve delillerin korunması."],
      ["Kişisel Verileri Koruma Kurulu", "Kişisel veri etkilendiyse süresi içinde bildirim."],
      ["Teknoloji ve ekonomi basını", "Saldırının kapsamı ve şirketin aldığı önlemler."]
    ],
    mevzuat: [
      ["Veri ihlali bildirimi", "Kişisel verilerin yetkisiz kişilerce ele geçirildiği fark edildiğinde Kişisel Verileri Koruma Kurulu'na en geç 72 saat içinde bildirim yapılması ve etkilenen kişilerin bilgilendirilmesi gerekiyor."],
      ["Bilişim suçları", "Bilişim sistemine yetkisiz erişim ve sistemin işleyişini engelleme, Türk Ceza Kanunu'nun 243 ve 244. maddelerinde suç olarak tanımlanıyor."],
      ["Fidye ödemesi", "Ödeme, verilerin geri verileceğini ya da yayımlanmayacağını garanti etmiyor; güvenlik kurumları genellikle ödeme yapılmamasını öneriyor."]
    ],
    sorular: [
      "Saldırının ayrıntıları bilinmezken müşteriye ne söylenebilir?",
      "\"Teknik bakım\" gibi bir açıklama neden cazip görünür, riski nedir?",
      "E-ticaret iş ortakları bilgiyi müşterilerden önce mi almalı?",
      "Kriz sırasında müşterileri dolandırıcılara karşı korumak kimin görevi?",
      "Sahada çalışan kuryeler bu krizin neresinde duruyor?"
    ]
  },

  "influencer": {
    profil: "Runway Moda Evi, Türkiye genelinde 85 mağazası ve güçlü bir e-ticaret kanalı bulunan bir hazır giyim markası. Marka son yıllarda gençlere yönelik kampanyalarında tanınmış içerik üreticileriyle çalışıyor. Yeni sezon kampanyası, markanın yılın en büyük yatırımlarından biri.",
    baglam: "İş birliği yapılan ünlülerin geçmiş paylaşımları, kampanya yayına girdiği anda yeniden gündeme gelebiliyor. Böyle bir krizde tartışma kişiyle sınırlı kalmıyor; markanın değerleri, seçim süreci ve kimin neyi bildiği sorgulanıyor. Tepkiyle ilk yüz yüze gelenler ise mağaza çalışanları oluyor.",
    uzman: "Kampanya kararları, iş birliği sözleşmesi ve marka değerleri.",
    paydaslar: [
      ["Müşteriler ve sosyal medya kullanıcıları", "Markanın bu paylaşımlar karşısındaki tutumu."],
      ["Ayrımcılığa uğrayan topluluk ve sivil toplum kuruluşları", "Açık bir tutum ve somut adım."],
      ["Influencer ve menajmenti", "İş birliğinin geleceğine dair doğrudan görüşme."],
      ["Reklam ajansı", "Kampanya sürecinin ve sorumlulukların netleşmesi."],
      ["Mağaza çalışanları", "Müşterilerden gelen tepkiye karşı bilgi ve destek."],
      ["Moda ve pazarlama basını", "Markanın kararı ve gerekçesi."]
    ],
    mevzuat: [
      ["Ticari reklam", "Ticaret Bakanlığı'nın 2021'de yayımladığı Sosyal Medya Etkileyicileri Tarafından Yapılan Ticari Reklam ve Haksız Ticari Uygulamalar Hakkında Kılavuz, iş birliklerinin açıkça belirtilmesini gerektiriyor."],
      ["Sözleşme", "İş birliği sözleşmelerindeki itibar maddeleri markaya sözleşmeyi feshetme hakkı tanıyabiliyor; koşullar her sözleşmede farklı."],
      ["Çalışan güvenliği", "Mağazada tepkiyle karşılaşan çalışanların korunması işverenin sorumluluğunda."]
    ],
    sorular: [
      "Bir iş birliğinin geleceğine karar vermek için ne kadar süre gerekir ve bu süre kamuoyuna nasıl açıklanır?",
      "Influencer'ın kendi özrü markanın sorumluluğunu ortadan kaldırır mı?",
      "Markanın değerleri bu kararda nasıl görünür kılınabilir?",
      "Mağaza çalışanları müşterilerden gelen sorulara nasıl yanıt vermeli?",
      "Kampanyayı durdurmanın maliyeti ile devam etmenin itibar maliyeti nasıl karşılaştırılır?"
    ]
  }
};

module.exports = {KOLTUK, BRIF};
