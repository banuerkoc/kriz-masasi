/* ================= KRİZ KÜTÜPHANESİ =================
   Sayfadaki bütün içerik buradan gelir; canlı AI çağrısı yoktur.
   Her senaryoda: sinyaller (gündem), yeni gelişme, hazır plan.
   taslak / taslakG: AI'ın yazabileceği tipik, sorunlu ilk taslak (derste "yanlış" örnek).
   aciklama / aciklamaG: kurumsal iletişimcinin düzelttiği, yayına hazır metin.
   ================================================== */
const CLUSTERS = {
  kurban:{ad:"Kurban kümesi", base:20, sor:"zayıf sorumluluk"},
  kaza:{ad:"Kaza kümesi", base:42, sor:"düşük sorumluluk"},
  onlenebilir:{ad:"Önlenebilir küme", base:66, sor:"yüksek sorumluluk"}
};
const STRATS = {
  kurban:{ad:"Bilgilendirme ve ilgi", metin:"Kurum da olaydan zarar görmüş durumda. İnsanların kendini korumak için bilmesi gerekenler açıkça paylaşılmalı, mağdurlara ilgi gösterilmeli ve olayın kurumun kontrolü dışındaki yönü sakin bir dille anlatılmalı."},
  kaza:{ad:"Azaltma ve düzeltme", metin:"Olayın kasıt ya da ihmal içermediği kanıtlarıyla anlatılmalı, ancak savunmacı bir dile geçilmemeli. Mağdurlara ilgi gösterilmeli ve olayın tekrarlanmaması için atılan somut adım açıklanmalı."},
  onlenebilir:{ad:"Yeniden inşa", metin:"Kurum sorumluluğu üstlenmeli, açıkça özür dilemeli, telafiyi ve kalıcı düzeltmeyi takvimiyle açıklamalı. Bu kümede savunma ya da mazeret krizi büyütür."}
};

const PROMPTS = [
  {kat:"Kriz",baslik:"İlk açıklama taslağı",ne:"Kriz anında ilk 30 dakika içinde yayınlanacak kısa açıklamayı hızlıca hazırlamak için.",
   metin:"Bir kurumun kurumsal iletişim uzmanısın. Aşağıdaki kriz için ilk açıklamayı (holding statement) Türkçe yaz.\n\nKurum: [kurum ve sektör]\nOlay: [doğrulanmış bilgiler]\nBilinmeyenler: [henüz bilmediğimiz şeyler]\n\nKurallar:\n- En fazla 120 kelime.\n- Sırası: ne oldu, insanlar güvende mi, mağdurlara ilgi, attığımız adım, bir sonraki bilgi ne zaman verilecek.\n- Bilmediğin hiçbir bilgiyi uydurma; onların yerine [köşeli parantez] bırak.\n- Savunmacı, suçlayan ya da teknik bir dil kullanma."},
  {kat:"Kriz",baslik:"Gazeteci soruları provası",ne:"Sözcüyü basın toplantısına ya da telefon görüşmesine hazırlamak için.",
   metin:"Deneyimli ve zor sorular soran bir muhabir rolüne gir. Konu: [kriz özeti].\n\nBana en zor 8 soruyu sor; her seferinde yalnızca bir soru sor ve benim cevabımı bekle. Her cevabımdan sonra:\n1) Cevabımda manşet olabilecek riskli bir ifade var mı?\n2) Daha kısa ve net bir alternatif cümle öner.\nSon soruda bana genel bir değerlendirme yap."},
  {kat:"Kriz",baslik:"Senaryo planlaması",ne:"Kriz yaşanmadan önce kurumun en olası krizlerini listelemek ve hazırlık yapmak için.",
   metin:"[Sektör] sektöründe faaliyet gösteren, [çalışan sayısı] çalışanlı bir kurum için olası 6 kriz senaryosu yaz. Her senaryo için:\n- Olasılık (düşük/orta/yüksek) ve etki (düşük/orta/yüksek)\n- SCCT'ye göre kriz kümesi (kurban, kaza, önlenebilir)\n- Krizden ilk etkilenecek paydaşlar\n- Şimdiden hazırlanması gereken bir belge ya da şablon\nSonucu tablo olarak ver."},
  {kat:"Basın",baslik:"Basın bülteni taslağı",ne:"Bir duyuru, ödül ya da etkinlik için ilk bülten taslağını hazırlamak için.",
   metin:"Aşağıdaki bilgilerle Türkçe bir basın bülteni yaz.\n\nHaber: [ne oldu]\nKim, nerede, ne zaman: [bilgiler]\nAlıntı yapılacak kişi ve unvanı: [isim, unvan]\nKurum hakkında: [2 cümle]\n\nKurallar: İlk paragraf 5N1K'yi cevaplasın. Başlık 10 kelimeyi geçmesin. Alıntıyı ben yazacağım; onun yerine [ALINTI] bırak. Abartılı sıfatlar kullanma ('lider', 'eşsiz', 'devrim niteliğinde' gibi)."},
  {kat:"Basın",baslik:"Haber değeri testi",ne:"Bir duyurunun gazeteciler için ilginç olup olmadığını önceden görmek için.",
   metin:"Bir ekonomi gazetesinin editörüsün. Aşağıdaki bülteni oku ve dürüstçe değerlendir:\n1) Bu haberi yayınlar mısın? Neden?\n2) Haberi daha değerli yapacak eksik bilgi ne (rakam, yerel bağlantı, insan hikayesi)?\n3) Gazeteciyi ilk iki satırda kaybettiren cümleyi göster.\n\nBülten:\n[metin]"},
  {kat:"Sosyal medya",baslik:"Tek mesaj, beş kanal",ne:"Aynı duyuruyu her kanalın diline uyarlamak için.",
   metin:"Aşağıdaki duyuruyu şu kanallar için ayrı ayrı yaz: LinkedIn (profesyonel, en fazla 120 kelime), Instagram (görsel önerisiyle birlikte kısa metin), X (en fazla 260 karakter), çalışanlara iç duyuru, müşterilere SMS (en fazla 160 karakter).\n\nHer kanalda ana mesaj aynı kalsın, yalnızca ton ve uzunluk değişsin. Emoji kullanma.\n\nDuyuru: [metin]"},
  {kat:"Sosyal medya",baslik:"Yorum analizi",ne:"Bir paylaşımın altındaki yorumlardan neyin konuşulduğunu hızlıca çıkarmak için.",
   metin:"Aşağıda bir paylaşımın altındaki yorumlar var (kişisel bilgileri çıkardım). Bunları analiz et:\n1) En çok tekrar eden 3–5 konu ve her birinin yaklaşık yüzdesi\n2) Genel duygu: olumlu / nötr / olumsuz oranları\n3) Cevap verilmesi gereken 3 yorum ve önerilen cevaplar\n4) Göz ardı edilebilecek, trol niteliğindeki yorumlar\n\nYorumlar:\n[yorumlar]"},
  {kat:"Paydaş",baslik:"Paydaş gözüyle okuma",ne:"Bir metni yayınlamadan önce farklı kitlelerin nasıl okuyacağını görmek için.",
   metin:"Aşağıdaki metni sırayla şu kişilerin gözünden oku: bir fabrika çalışanı, bir gazeteci, bir müşteri, bir yatırımcı ve bir sendika temsilcisi.\n\nHer biri için: metinden çıkardığı mesaj, onu rahatsız eden ya da eksik bulduğu nokta, 1 cümlelik tepkisi. Son olarak metnin risk puanını 1–10 arasında ver ve en riskli cümleyi göster.\n\nMetin: [metin]"},
  {kat:"Reklam",baslik:"Kampanyanın zayıf yönleri",ne:"Bir kampanya fikrini yayına almadan önce tepki çekebilecek yerlerini bulmak için.",
   metin:"Bir reklam fikrini yayından önce eleştirmen bir ekipsin. Aşağıdaki kampanyayı incele:\n- Hangi gruplar kendini dışlanmış, küçümsenmiş ya da hedef alınmış hissedebilir?\n- Slogan ya da görsel, bağlamından koparılınca nasıl okunur?\n- Tepki gelirse ilk 24 saatte ne söyleyebiliriz?\nEleştirilerini sertten yumuşağa doğru sırala. Fikri savunma; zayıf noktalarını göster.\n\nKampanya: [slogan, görsel tarifi, hedef kitle]"},
  {kat:"Ölçüm",baslik:"Kampanya sonrası rapor",ne:"Bir kampanyanın sonuçlarını yöneticiye bir sayfada anlatmak için.",
   metin:"Aşağıdaki kampanya verilerinden yönetici için tek sayfalık bir rapor yaz.\n\nHedef: [hedef]\nVeriler: [erişim, etkileşim, ziyaret, dönüşüm, medya yansıması, bütçe]\n\nBölümler: 3 maddelik özet, hedefe göre ne oldu, neyin işe yaradığı, neyin işe yaramadığı, bir sonraki kampanya için 3 öneri. Verilerde olmayan hiçbir rakamı kullanma. Bir rakamdan emin değilsen 'veri yok' yaz."},
  {kat:"Kariyer",baslik:"Portföy anlatımı",ne:"Ders projesini ya da staj deneyimini CV'de ve LinkedIn'de anlatmak için.",
   metin:"Halkla ilişkiler ve reklamcılık öğrencisiyim. Aşağıdaki projeyi CV'm için 3 madde, LinkedIn için de 80 kelimelik kısa bir metin olarak yaz.\n\nProje: [ne yaptım]\nBenim rolüm: [rolüm]\nSonuç: [ölçülebilir sonuç varsa]\n\nKurallar: Her madde güçlü bir fiille başlasın ('hazırladım', 'yönettim', 'ölçtüm'). Yapmadığım bir şeyi ekleme, rakam uydurma."},
  {kat:"Kariyer",baslik:"Mülakat provası",ne:"Ajans ya da kurumsal iletişim mülakatına hazırlanmak için.",
   metin:"[Ajans / şirket türü] için kurumsal iletişim stajyeri arayan bir İK uzmanısın. Benimle 6 soruluk bir mülakat yap. Biri vaka sorusu olsun (örneğin 'markamız sosyal medyada eleştirildi, ilk ne yaparsın?'). Her seferinde bir soru sor, cevabımı bekle. Mülakat bitince güçlü yönlerimi, zayıf yönlerimi ve daha iyi cevaplar için önerilerini yaz."}
];

