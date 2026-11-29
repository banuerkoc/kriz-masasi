/* Hazırlık brifi HTML'lerini üretir: node brif/olustur.js
   PDF'e çevirme işini brif/pdf.sh yapar. */
const fs = require("fs");
const path = require("path");
const kok = path.join(__dirname, "..");
const yukle = (dosya, ad) => new Function(fs.readFileSync(path.join(kok, dosya), "utf8") + `\nreturn ${ad};`)();
const SCENARIOS = yukle("src/senaryolar.js", "SCENARIOS");
const {CLUSTERS} = new Function(fs.readFileSync(path.join(kok, "src/kutuphane.js"), "utf8") + "\nreturn {CLUSTERS};")();
const {KOLTUK, BRIF} = require("./icerik.js");

const UNVAN = {gm: "Genel Müdür", ilt: "Kurumsal İletişim Direktörü", huk: "Hukuk Müşaviri", ik: "İnsan Kaynakları Direktörü", ops: "Operasyon Direktörü", dij: "Dijital Medya Yöneticisi", mus: "Müşteri İlişkileri Yöneticisi"};
const SIRA = ["gm", "ilt", "huk", "uzm", "ik", "ops", "dij", "mus"];
const KANAL = {"X": "#1d1d1f", "Instagram": "#e0337a", "TikTok": "#0aa8b0", "LinkedIn": "#1666c5", "Haber": "#f07c00", "Basın": "#c99700", "İç kanal": "#4a4744", "Şikayet sitesi": "#e5463a"};
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const sayi = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " milyon" : n >= 1e3 ? Math.round(n / 1e3) + " bin" : String(n);
const slug = t => t.toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const CSS = `
@page{size:A4;margin:0}
*{box-sizing:border-box}
html,body{margin:0;background:#fff}
body{font-family:"Onest",system-ui,sans-serif;color:#1c1a19;font-size:10pt;line-height:1.5;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3{font-family:"Plus Jakarta Sans",system-ui,sans-serif;margin:0;letter-spacing:-.02em;line-height:1.15}
.sayfa{width:210mm;height:297mm;padding:13mm 16mm 11mm;display:flex;flex-direction:column;gap:4.2mm;page-break-after:always;position:relative;overflow:hidden}
.sayfa:last-child{page-break-after:auto}
.ust{display:flex;justify-content:space-between;align-items:center;font-family:"JetBrains Mono",monospace;font-size:7.5pt;letter-spacing:.14em;text-transform:uppercase;color:#6b6560;padding-bottom:3mm;border-bottom:1px solid #e9e6e2}
.ust b{color:#b3122e}
.baslik{display:grid;gap:2.5mm}
.baslik h1{font-size:25pt;font-weight:800}
.kurum{font-size:11.5pt}
.kurum b{font-family:"Plus Jakarta Sans",sans-serif;font-weight:800}
.kurum span{color:#6b6560}
.ilham{margin:0;font-size:9pt;font-style:italic;color:#6b6560}
.ozet{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}
.ozet div{background:#f3f1ee;border-radius:3mm;padding:3mm 4mm}
.ozet small{display:block;font-size:7.5pt;text-transform:uppercase;letter-spacing:.08em;color:#6b6560;font-weight:700}
.ozet strong{font-family:"Plus Jakarta Sans",sans-serif;font-size:11pt}
h2{font-size:12pt;font-weight:800;display:flex;align-items:center;gap:2.5mm}
h2::before{content:"";width:3mm;height:3mm;border-radius:1mm;background:#e8412c}
.blok{display:grid;gap:2.5mm}
.blok p{margin:0}
.ilk{background:#fff4f2;border-left:1.2mm solid #e8412c;border-radius:0 3mm 3mm 0;padding:3.5mm 4.5mm;font-size:10.5pt}
.ilk small{display:block;font-family:"JetBrains Mono",monospace;font-size:7.5pt;letter-spacing:.12em;color:#b3122e;font-weight:700;margin-bottom:1mm}
.paylasimlar{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}
.paylasim{border:1px solid #e9e6e2;border-radius:3mm;padding:3mm 3.5mm;display:grid;gap:1.5mm;align-content:start}
.paylasim .kim{display:flex;align-items:center;gap:2mm;font-size:8.5pt}
.paylasim .kim i{width:5.5mm;height:5.5mm;border-radius:1.5mm;flex:none}
.paylasim .kim b{display:block;line-height:1.2}
.paylasim .kim span{color:#6b6560;font-size:7.5pt}
.paylasim p{margin:0;font-size:9pt;line-height:1.45}
.paylasim small{color:#6b6560;font-size:7.5pt}
.iki{display:grid;grid-template-columns:1fr 1fr;gap:6mm}
.metin{font-size:9.8pt;color:#2d2a27}
table{width:100%;border-collapse:collapse;font-size:9pt}
th{text-align:left;font-size:7.5pt;text-transform:uppercase;letter-spacing:.08em;color:#6b6560;padding:0 0 1.5mm;border-bottom:1px solid #1c1a19}
td{padding:1.4mm 3mm 1.4mm 0;border-bottom:1px solid #e9e6e2;vertical-align:top}
td:first-child{font-weight:700;width:38%}
.masa{display:grid;grid-template-columns:repeat(4,1fr);gap:2.5mm}
.koltuk{border:1px solid #e9e6e2;border-radius:3mm;padding:2.5mm 3mm;display:grid;gap:1mm;align-content:start}
.koltuk small{font-size:6.8pt;text-transform:uppercase;letter-spacing:.06em;font-weight:700;color:#6b6560;line-height:1.3}
.koltuk p{margin:0;font-size:8pt;line-height:1.35}
.koltuk .ad{border-bottom:1px dashed #cfc8c0;height:4mm;margin-top:.5mm}
.koltuk.uzm{border-color:#e8412c;background:#fff4f2}
.koltuk.uzm small{color:#b3122e}
.mevzuat{display:grid;gap:1.6mm;margin:0;padding:0;list-style:none}
.mevzuat li{display:grid;grid-template-columns:32mm 1fr;gap:3mm;font-size:9pt;line-height:1.45}
.mevzuat b{font-family:"Plus Jakarta Sans",sans-serif;font-size:9pt}
.sorular{margin:0;padding:0;list-style:none;display:grid;gap:1.6mm;counter-reset:s}
.sorular li{counter-increment:s;display:grid;grid-template-columns:7mm 1fr;gap:1mm 2mm;font-size:9.6pt;line-height:1.4}
.sorular li::before{content:counter(s,decimal-leading-zero);font-family:"JetBrains Mono",monospace;font-weight:700;color:#e8412c;font-size:8.5pt;padding-top:.4mm}
.sorular .cizgi{grid-column:2;height:3.5mm;border-bottom:1px solid #e9e6e2}
.alt{margin-top:auto;display:flex;justify-content:space-between;gap:6mm;font-size:7.5pt;color:#6b6560;border-top:1px solid #e9e6e2;padding-top:2.5mm}
.not{background:#f3f1ee;border-radius:3mm;padding:3mm 4mm;font-size:8.8pt;color:#2d2a27}
`;

function html(s, no, toplam){
  const b = BRIF[s.id]; if (!b) throw new Error("Brif içeriği yok: " + s.id);
  const k = CLUSTERS[s.kume];
  const ilk = s.asamalar[0];
  const nn = String(no).padStart(2, "0"), tt = String(toplam).padStart(2, "0");
  const ust = sayfa => `<div class="ust"><span><b>Kriz Masası</b> · Hazırlık brifi</span><span>Senaryo ${nn} / ${tt} · Sayfa ${sayfa} / 2</span></div>`;
  const alt = `<div class="alt"><span>Senaryo, kurum ve kişiler kurgusaldır. Gerçek kurumlarla benzerlik tesadüftür.</span><span>banuerkoc.github.io/kriz-masasi</span></div>`;
  const paylasimlar = ilk.g.map(([kanal, kaynak, metin, erisim]) => `
      <div class="paylasim"><div class="kim"><i style="background:${KANAL[kanal] || "#6b5f84"}"></i><div><b>${esc(kaynak)}</b><span>${esc(kanal)}</span></div></div>
      <p>${esc(metin)}</p><small>${erisim ? sayi(erisim) + " kişi gördü" : "Doğrudan mesaj"}</small></div>`).join("");
  const koltuklar = SIRA.map(key => `
      <div class="koltuk${key === "uzm" ? " uzm" : ""}"><small>${esc(key === "uzm" ? s.uzman : UNVAN[key])}</small><p>${esc(key === "uzm" ? b.uzman : KOLTUK[key])}</p></div>`).join("");
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(s.baslik)} · Hazırlık brifi</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Onest:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap">
<style>${CSS}</style></head><body>
<section class="sayfa">
  ${ust(1)}
  <div class="baslik">
    <h1>${esc(s.baslik)}</h1>
    <div class="kurum"><b>${esc(s.kurum)}</b> <span>· ${esc(s.sektor)}</span></div>
    <p class="ilham">Kurum adının kaynağı: ${esc(s.ilham)}</p>
  </div>
  <div class="ozet">
    <div><small>Karar aşaması</small><strong>${s.asamalar.length} aşama, 3'er seçenek</strong></div>
    <div><small>Başlangıçtaki kriz kümesi</small><strong>${esc(k.ad)}</strong></div>
    <div><small>Kriz masası</small><strong>8 koltuk</strong></div>
  </div>
  <div class="blok"><h2>Olay</h2><p class="metin">${esc(s.ozet)}</p>
    <div class="ilk"><small>Masa kurulduğu anda bilinenler</small>${esc(ilk.d)}</div></div>
  <div class="blok"><h2>Gündemdeki ilk paylaşımlar</h2><div class="paylasimlar">${paylasimlar}</div></div>
  <div class="iki">
    <div class="blok"><h2>Kurum profili</h2><p class="metin">${esc(b.profil)}</p></div>
    <div class="blok"><h2>Sektör bağlamı</h2><p class="metin">${esc(b.baglam)}</p></div>
  </div>
  <div class="not">Bu brif yalnızca kurumu ve krizin başladığı anı tanıtıyor. Simülasyon sırasında masaya yeni gelişmeler gelecek; kararların paydaş güvenine, gündemdeki yayılıma ve çalışan moraline etkisi her aşamada görülecek. Başlangıçtaki kriz kümesi (${esc(k.sor)}) gelişmelere göre değişebilir.</div>
  ${alt}
</section>
<section class="sayfa">
  ${ust(2)}
  <div class="blok"><h2>Paydaşlar ve beklentileri</h2>
    <table><thead><tr><th>Paydaş</th><th>Beklenti</th></tr></thead><tbody>
    ${b.paydaslar.map(([p, e]) => `<tr><td>${esc(p)}</td><td>${esc(e)}</td></tr>`).join("")}
    </tbody></table></div>
  <div class="blok"><h2>Kriz masası</h2>
    <p class="metin" style="font-size:9pt;color:#6b6560">Takım oyununda her koltuğa bir katılımcı oturuyor. Kırmızı çerçeveli koltuk bu senaryoya özgü. Koltukların kimde olduğu sitedeki masa ekranına yazılıyor.</p>
    <div class="masa">${koltuklar}</div></div>
  <div class="blok"><h2>Mevzuat ve çerçeve</h2>
    <ul class="mevzuat">${b.mevzuat.map(([t, m]) => `<li><b>${esc(t)}</b><span>${esc(m)}</span></li>`).join("")}</ul></div>
  <div class="blok"><h2>Hazırlık soruları</h2>
    <ol class="sorular">${b.sorular.map(q => `<li><span>${esc(q)}</span><span class="cizgi"></span></li>`).join("")}</ol></div>
  ${alt}
</section>
</body></html>`;
}

const cikti = path.join(__dirname, "html");
fs.mkdirSync(cikti, {recursive: true});
const liste = SCENARIOS.map((s, i) => {
  const ad = `brif-${String(i + 1).padStart(2, "0")}-${slug(s.baslik)}`;
  fs.writeFileSync(path.join(cikti, ad + ".html"), html(s, i + 1, SCENARIOS.length));
  return {id: s.id, ad, baslik: s.baslik, kurum: s.kurum};
});
fs.writeFileSync(path.join(cikti, "liste.json"), JSON.stringify(liste, null, 2));
console.log(liste.map(x => x.ad).join("\n"));
