/* ---------------- Görsel ayarlar ---------------- */
const CH = {
  "X":{c:"#1d1d1f",ab:"X"}, "Instagram":{c:"#e0337a",ab:"IG"}, "TikTok":{c:"#0aa8b0",ab:"TT"}, "LinkedIn":{c:"#1666c5",ab:"in"},
  "Haber":{c:"#f07c00",ab:"HB"}, "Basın":{c:"#c99700",ab:"BS"}, "İç kanal":{c:"#4a4744",ab:"İÇ"}, "Şikayet sitesi":{c:"#e5463a",ab:"ŞK"}
};
const CH_ORDER = ["X","Instagram","TikTok","LinkedIn","Haber","Basın","İç kanal","Şikayet sitesi"];
const chOf = k => CH[k] || {c:"#6b5f84", ab:String(k || "?").slice(0, 2).toUpperCase()};

/* ---------------- Durum ---------------- */
const $ = s => document.querySelector(s);
const state = {mod: "bireysel", secili: -1, scen: SCENARIOS[0], asama: 0, secimler: [], cevaplandi: false, guven: 55, yayilim: 25, moral: 60, kume: "kaza", bitti: false, lastPlan: null, view: "taslak"};
let downloads = null;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- Takım ve koltuklar ---------------- */
const SEATS = {gm: "Genel Müdür", ilt: "Kurumsal İletişim Direktörü", huk: "Hukuk Müşaviri", uzm: "", ik: "İnsan Kaynakları Direktörü", ops: "Operasyon Direktörü", dij: "Dijital Medya Yöneticisi", mus: "Müşteri İlişkileri Yöneticisi"};
const UST = ["gm", "ilt", "huk", "uzm"], ALT = ["ik", "ops", "dij", "mus"];
const store = {
  get(k, d){ try { const v = localStorage.getItem("krizmasasi." + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v){ try { localStorage.setItem("krizmasasi." + k, JSON.stringify(v)); } catch {} }
};
const takim = Object.assign({ad: "", isim: {}, unvan: {}}, store.get("takim", {}));
const saveTakim = () => store.set("takim", takim);
const unvanOf = k => takim.unvan[k] || (k === "uzm" ? state.scen.uzman : SEATS[k]);
const isimOf = k => (takim.isim[k] || "").trim();
const basHarf = t => t.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toLocaleUpperCase("tr");
const sozSahibi = (i = state.asama) => state.scen.soz?.[i] || "gm";
const kisi = k => isimOf(k) ? `${unvanOf(k)} ${isimOf(k)}` : unvanOf(k);
const takimMi = () => state.mod === "takim";

/* ---------------- Yardımcılar ---------------- */
const fmtNum = n => n >= 1e6 ? (n/1e6).toFixed(1).replace(".", ",") + " M" : n >= 1e3 ? Math.round(n/1e3) + " B" : String(n);
const pad = n => String(n).padStart(2, "0");
const clamp = v => Math.max(0, Math.min(100, Math.round(v)));
const sentiment = d => d <= -0.35 ? "neg" : d >= 0.3 ? "pos" : "mid";
const MOOD = {neg:"Olumsuz", mid:"Kararsız", pos:"Olumlu"};
function el(tag, attrs = {}, ...kids){
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else e.setAttribute(k, v); }
  for (const k of kids) if (k != null) e.append(k);
  return e;
}
function withMarks(target, text){
  target.textContent = "";
  String(text || "").split(/(\[[^\]]+\])/g).forEach(part => {
    if (/^\[[^\]]+\]$/.test(part)) target.append(el("mark", {text: part}));
    else if (part) target.append(document.createTextNode(part));
  });
}
/* Ulaşılan aşamalara kadar gelen bütün gündem sinyalleri */
function visibleSignals(){
  const list = [];
  state.scen.asamalar.forEach((a, i) => {
    if (i > state.asama) return;
    a.g.forEach(([kanal, kaynak, metin, erisim, duygu], j) => list.push({kanal, kaynak, metin, erisim, duygu, asama: i, t: i * 10 + j, twist: !!a.k}));
  });
  return list;
}

/* ---------------- SCCT modeli ---------------- */
function scct(){
  const s = state.scen, sig = visibleSignals();
  const rep = $("#rep").value, hist = $("#hist").checked;
  const kume = state.kume;
  const order = ["kurban", "kaza", "onlenebilir"];
  const why = [`Olay türü: ${CLUSTERS[kume].ad.toLowerCase()} (${CLUSTERS[kume].sor}).`];
  let score = CLUSTERS[kume].base, eff = kume;
  if (hist){ score += 10; why.push("Geçmişte benzer kriz var: kamuoyu krizi bir üst kümeden algılar."); }
  if (rep === "zayif"){ score += 8; why.push("İtibar zayıf: kurumun söylediklerine güven düşük."); }
  else if (rep === "iyi"){ score -= 4; why.push("İtibar güçlü: güven var, ama sınırsız değil."); }
  if ((hist || rep === "zayif") && kume !== "onlenebilir") eff = order[order.indexOf(kume) + 1];
  const ag = s.asamalar.slice(0, state.asama + 1).find(a => a.a);
  if (ag && kume === ag.k){ score += 6; why.push(ag.a + "."); }
  score += (state.yayilim - 25) * 0.35 + (55 - state.guven) * 0.3;
  if (state.yayilim > 60) why.push("Konu gündemde hızla yayılıyor.");
  if (state.guven < 40) why.push("Paydaş güveni düşük: her yeni açıklama daha sıkı sorgulanacak.");
  if (eff !== kume) why.push(`Bu yüzden strateji "${CLUSTERS[eff].ad.toLowerCase()}" düzeyinde seçilmeli.`);
  score = Math.max(5, Math.min(98, Math.round(score)));
  const reach = sig.reduce((a, x) => a + (x.erisim || 0), 0);
  return {kume, eff, score, why, reach, sig};
}
function weatherOf(n){
  if (n < 35) return ["Hafif rüzgar", "Durum kontrol altında; izleme sürüyor."];
  if (n < 60) return ["Bulutlu, dikkat", "Konu büyüyebilir."];
  if (n < 80) return ["Fırtına yaklaşıyor", "Kriz ekibinin toplanması gerekiyor."];
  return ["Kasırga", "Kurumun itibarı doğrudan risk altında."];
}

/* ---------------- Radar ---------------- */
const radar = {cv: null, ctx: null, w: 0, dpr: 1, angle: 0, born: new Map(), colors: {}};
function readColors(){
  const cs = getComputedStyle(document.documentElement);
  ["--coral","--tang","--teal","--sun","--stage-text","--line","--muted","--violet"].forEach(k => radar.colors[k] = cs.getPropertyValue(k).trim());
}
function sizeRadar(){
  const cv = radar.cv, r = cv.getBoundingClientRect();
  radar.dpr = Math.min(2, window.devicePixelRatio || 1);
  radar.w = r.width;
  cv.width = Math.round(r.width * radar.dpr); cv.height = Math.round(r.width * radar.dpr);
}
function hash(str){ let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
function blipPos(x){
  const idx = Math.max(0, CH_ORDER.indexOf(x.kanal));
  const sector = Math.PI * 2 / CH_ORDER.length;
  const a = -Math.PI / 2 + idx * sector + (hash(x.metin) - .5) * sector * .7;
  const sev = (1 - (x.duygu ?? 0)) / 2;           /* 0 olumlu → 1 çok olumsuz */
  const r = .24 + (1 - sev) * 1.05 + (hash(x.kaynak + x.t) - .5) * .12;
  return [a, Math.min(.9, Math.max(.16, r))];
}
function drawRadar(now){
  const {ctx, w, dpr, colors} = radar; if (!ctx || !w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, w);
  const c = w / 2, R = w / 2 - 46; if (R < 12) return;
  const text = colors["--stage-text"] || "#fff";
  ctx.strokeStyle = colors["--line"] || "#ebe6e0"; ctx.lineWidth = 1;
  for (let i = 1; i <= 4; i++){ ctx.beginPath(); ctx.arc(c, c, R * i / 4, 0, Math.PI * 2); ctx.stroke(); }
  const sector = Math.PI * 2 / CH_ORDER.length;
  ctx.font = `600 ${Math.max(10, w / 46)}px Onest, system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  CH_ORDER.forEach((name, i) => {
    const a0 = -Math.PI / 2 + i * sector - sector / 2;
    ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + Math.cos(a0) * R, c + Math.sin(a0) * R); ctx.stroke();
    const a = -Math.PI / 2 + i * sector;
    ctx.fillStyle = colors["--muted"] || "#6f6862";
    ctx.textAlign = Math.cos(a) > .3 ? "left" : Math.cos(a) < -.3 ? "right" : "center";
    ctx.fillText(name === "Şikayet sitesi" ? "Şikayet" : name, c + Math.cos(a) * (R + 9), c + Math.sin(a) * (R + 12));
    ctx.textAlign = "center";
  });
  /* tarama ışını */
  if (!reduceMotion){
    radar.angle = (now / 4000 * Math.PI * 2) % (Math.PI * 2);
    const g = ctx.createConicGradient ? ctx.createConicGradient(radar.angle - Math.PI / 3, c, c) : null;
    if (g){
      g.addColorStop(0, "rgba(211,18,43,0)"); g.addColorStop(1/6 - .001, "rgba(211,18,43,.14)"); g.addColorStop(1/6, "rgba(211,18,43,0)"); g.addColorStop(1, "rgba(211,18,43,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "rgba(211,18,43,.55)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + Math.cos(radar.angle) * R, c + Math.sin(radar.angle) * R); ctx.stroke();
  }
  /* noktalar */
  visibleSignals().forEach(x => {
    const key = x.t + x.kaynak;
    if (!radar.born.has(key)) radar.born.set(key, now);
    const age = now - radar.born.get(key);
    const [a, rr] = blipPos(x);
    const px = c + Math.cos(a) * rr * R, py = c + Math.sin(a) * rr * R;
    const col = x.twist ? colors["--sun"] : colors[{neg:"--coral", mid:"--tang", pos:"--teal"}[sentiment(x.duygu)]];
    const size = 2 + Math.log10((x.erisim || 0) + 10) * (x.twist ? 1.5 : 1);
    if (!reduceMotion && age < 1800){
      const p = age / 1800;
      ctx.strokeStyle = col; ctx.globalAlpha = 1 - p; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, size + p * (x.twist ? 70 : 34), 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    let glow = 0;
    if (!reduceMotion){ let d = Math.abs(((radar.angle - a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)); glow = d < .5 ? 1 - d / .5 : 0; }
    ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = glow * 10;
    ctx.beginPath(); ctx.arc(px, py, size * (1 + glow * .25), 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  });
  /* merkez: kurum */
  const ab = state.scen.kurum.split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0]).join("").toLocaleUpperCase("tr");
  ctx.fillStyle = colors["--violet"]; ctx.beginPath(); ctx.arc(c, c, Math.max(18, w / 18), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.max(12, w / 30)}px "Plus Jakarta Sans", system-ui, sans-serif`; ctx.fillText(ab, c, c + 1);
}
function radarLoop(now){ drawRadar(now); if (!reduceMotion) requestAnimationFrame(radarLoop); }

/* ---------------- Çizim ---------------- */
const foto = s => `gorsel/${s.id}.webp`;
/* Ana sayfa sahnesi: soldaki dizin sağdaki fotoğrafı değiştirir */
let sahneNo = 0, sahneZaman = null;
function sahneGoster(i){
  sahneNo = i; const s = SCENARIOS[i];
  document.querySelectorAll("#scenList button").forEach((b, j) => b.dataset.on = j === i ? "1" : "0");
  document.querySelectorAll("#foto > img").forEach((m, j) => m.dataset.on = j === i ? "1" : "0");
  $("#pKurum").textContent = s.kurum; $("#pSektor").textContent = s.sektor; $("#pOzet").textContent = s.ozet.split(". ")[0].replace(/\.$/, "") + ".";
  document.querySelectorAll("#foto .sinyal").forEach(x => x.remove());
  s.asamalar[0].g.forEach(([kanal, , , erisim], j) => $("#foto").append(el("div", {class: "sinyal", "aria-hidden": "true", style: `--g:${.35 + j * .7}s;${["left:9%;top:9%", "right:7%;top:20%", "left:16%;top:33%"][j] || "display:none"}`}, el("i"), document.createTextNode(kanal), erisim ? el("span", {text: fmtNum(erisim) + " kişi"}) : null)));
}
function sahneDur(){ clearInterval(sahneZaman); sahneZaman = null; $("#sahne").classList.remove("donuyor"); }
function sahneDon(){
  if (reduceMotion) return;
  $("#sahne").classList.add("donuyor");
  sahneZaman = setInterval(() => { if (!document.hidden && step === "secim" && currentTab === "masa" && !$("#dosya").open) sahneGoster((sahneNo + 1) % SCENARIOS.length); }, 6500);
}
function renderScenList(){
  const box = $("#scenList"); box.textContent = "";
  SCENARIOS.forEach((s, i) => {
    const b = el("button", {type: "button", "aria-haspopup": "dialog"}, el("b", {text: s.baslik}), el("small", {text: s.kurum}));
    b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>');
    b.onmouseenter = b.onfocus = () => { sahneDur(); sahneGoster(i); };
    b.onclick = () => { sahneDur(); sahneGoster(i); dosyaAc(s, i); };
    box.append(el("li", {}, b));
    $("#foto").insertBefore(el("img", {src: foto(s), alt: "", style: `--op:${[52, 48, 56, 40, 50, 66][i]}%`}), $("#foto .pano"));
  });
  $("#pAc").onclick = () => { sahneDur(); dosyaAc(SCENARIOS[sahneNo], sahneNo); };
  sahneGoster(0); sahneDon();
  if (!reduceMotion) $("#foto").addEventListener("pointermove", e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5) * -22 + "px"); e.currentTarget.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5) * -16 + "px"); });
}
/* Senaryo penceresi: olay, uygulama biçimi, brif ve başlatma tek yerde */
let acikDosya = null;
function dosyaAc(s, i){
  acikDosya = s;
  $("#dFoto").src = foto(s);
  $("#dBaslik").textContent = s.baslik; $("#dKurum").textContent = s.kurum; $("#dSektor").textContent = s.sektor; $("#dOzet").textContent = s.ozet;
  $("#dKaynak").textContent = "Kurum kurgusaldır. Adının kaynağı: " + s.ilham + ".";
  const ul = $("#dPost"); ul.textContent = "";
  s.asamalar[0].g.forEach(([kanal, kaynak, metin, erisim]) => { const ch = chOf(kanal);
    ul.append(el("li", {}, el("span", {class: "av", "aria-hidden": "true", style: `background:${ch.c}`, text: ch.ab}), el("div", {}, document.createTextNode(metin), el("small", {text: `${kaynak}, ${kanal}` + (erisim ? ` · ${fmtNum(erisim)} kişi gördü` : "")})))); });
  $("#dBrif").href = brifAdi(s, i);
  $("#dosya").showModal(); $("#dosya").scrollTop = 0; $("#dosya .k-ic").scrollTop = 0;
}
function renderVakaListe(){
  const ul = $("#vakaListe");
  GERCEK.forEach(v => { const b = el("button", {type: "button"}, el("b", {text: v.marka}), el("span", {text: `${v.kategori}, ${v.tarih}`}));
    b.onclick = () => { gFiltre = "Tümü"; renderGercek(); setTab("gercek", true); try { history.replaceState(null, "", "#gercek"); } catch {} document.getElementById("vaka-" + v.id)?.scrollIntoView(); };
    ul.append(el("li", {}, b)); });
}

/* Hazırlık brifleri: brif/olustur.js ile aynı dosya adları */
const brifAdi = (s, i) => `brifler/brif-${String(i + 1).padStart(2, "0")}-${s.baslik.toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.pdf`;
/* ---------------- Adımlar ---------------- */
let step = "secim", chosen = false;
function goStep(t){
  if (t !== "secim" && !chosen) t = "secim";
  if (t === "plan" && !state.bitti) t = "yonet";
  if (t === "masa" && !takimMi()) t = "yonet";
  step = t;
  ["secim", "masa", "yonet", "plan"].forEach(k => $("#st-" + k).hidden = k !== t);
  if (t !== "yonet") toastTemizle();
  if (t === "masa") renderMasa($("#masaKur"), true);
  if (t === "yonet"){ renderAll(); requestAnimationFrame(() => { sizeRadar(); drawRadar(performance.now()); }); }
  if (t === "plan") preparePlan();
  bantGoster();
  window.scrollTo({top: 0, behavior: "auto"});
}
function puan(){
  const best = state.secimler.filter((c, i) => state.scen.asamalar[i].op[c]?.best).length;
  return clamp(state.guven * 0.45 + (100 - state.yayilim) * 0.3 + state.moral * 0.25 + best * 2);
}
function unvan(n){
  if (n >= 85) return ["Kriz lideri", "Kararlar krizi sahiplenen, paydaşı önceleyen ve her aşamada doğru adımı atan bir çizgide ilerledi."];
  if (n >= 70) return ["Çevik iletişim", "Kararların çoğu doğru yöndeydi; birkaç aşamada kriz kurumun önüne geçti."];
  if (n >= 50) return ["Gelişmeye açık", "Bazı kararlar krizi büyüttü. Aşamaların altındaki dersler bu noktaları gösteriyor."];
  return ["Kriz kurumu yönetti", "Sessizlik, inkar ya da sorumluluğu başkasına yükleme krizi büyüttü. Senaryo yeniden oynanabilir."];
}
function renderKarne(){
  const n = puan(), [u, a] = unvan(n);
  const k = $("#karne"); k.textContent = "";
  const ol = el("ol");
  state.secimler.forEach((c, i) => {
    const as = state.scen.asamalar[i], o = as.op[c], bestOp = as.op.find(x => x.best);
    ol.append(el("li", {"data-r": o.best ? "iyi" : "kotu"}, el("em", {text: o.best ? "Doğru karar" : "Gözden geçirilmeli"}),
      el("span", {}, el("b", {text: `${i + 1}. ${as.b}: `}), document.createTextNode(o.m), takimMi() ? el("small", {text: "Karar sahibi: " + kisi(sozSahibi(i))}) : null, o.best ? null : el("small", {text: "Daha etkili seçenek: " + bestOp.m}))));
  });
  k.append(el("div", {class: "karne-puan"}, el("span", {class: "eyebrow", text: "Kriz karnesi"}), el("b", {text: String(n)}), el("strong", {text: u}), el("p", {style: "margin:0;color:var(--muted)", text: a}),
    el("p", {style: "margin:0;font-size:13px;color:var(--muted)", text: `Güven ${state.guven} · Yayılım ${state.yayilim} · Moral ${state.moral}`}),
    takimMi() ? el("p", {style: "margin:6px 0 0;font-size:13px;color:var(--muted)", text: masaMetni()}) : null), ol);
}
function preparePlan(){
  $("#planTitle").textContent = (takimMi() && takim.ad ? takim.ad + " · " : "") + `${state.scen.kurum} · karne ${puan()}`;
  renderKarne();
  const stale = !state.lastPlan || state.lastPlan._scen !== state.scen.id || state.lastPlan._n !== state.secimler.join("");
  if (stale){ state.view = "taslak"; renderPlan(readyPlan()); }
}
function startScen(id){
  selectScen(id); chosen = true;
  if (takimMi()){ goStep("masa"); return; }
  goStep("yonet"); setTimeout(() => haberVer(0), 700);
}
function masaMetni(){
  const dolu = [...UST, ...ALT].filter(isimOf);
  return "Masadakiler" + (takim.ad ? " · " + takim.ad : "") + ": " + (dolu.length ? dolu.map(k => `${unvanOf(k)} ${isimOf(k)}`).join(", ") : "koltuklara isim yazılmadı");
}
/* ---------------- Risk kadranı ve sismograf ----------------
   İğne yaylı: hedefe esneyerek gider, risk arttıkça titrer. Sismograf her paylaşımda sıçrar. */
const ibre = {hedef: 0, konum: 0, hiz: 0, darbe: 0, iz: [], son: 0};
function ibreKare(t){
  requestAnimationFrame(ibreKare);
  if (step !== "yonet" || currentTab !== "masa" || document.hidden) return;
  const dt = Math.min(.04, (t - ibre.son) / 1000 || .016); ibre.son = t;
  const r = ibre.hedef / 100;
  ibre.hiz += ((ibre.hedef - ibre.konum) * 46 - ibre.hiz * 5.2) * dt; ibre.konum += ibre.hiz * dt; ibre.darbe *= Math.exp(-dt * 3.2);
  const titre = reduceMotion ? 0 : (Math.sin(t * .019) + Math.sin(t * .047) * .6 + Math.sin(t * .11) * .35) * (.12 + r * r * 1.15 + ibre.darbe * 2.2);
  const aci = -120 + Math.max(-2, Math.min(102, (reduceMotion ? ibre.hedef : ibre.konum) + titre)) * 2.4;
  $("#needle").setAttribute("transform", `rotate(${aci.toFixed(2)})`);
  $("#needleG").setAttribute("transform", `translate(4 6) rotate(${aci.toFixed(2)})`);
  const c = $("#sismo"), g = c.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
  if (!w) return;
  if (c.width !== Math.round(w * dpr)){ c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  if (!reduceMotion || !ibre.iz.length) ibre.iz.push((Math.sin(t * .021) * .5 + Math.sin(t * .053 + 1) * .35 + (Math.random() - .5) * .9) * (.06 + r * .42 + ibre.darbe * 1.1));
  const adim = 1.6; while (ibre.iz.length > w / adim + 2) ibre.iz.shift();
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
  const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, "rgba(255,59,82,0)"); f.addColorStop(.55, "rgba(255,59,82,.75)"); f.addColorStop(1, "#ff5468");
  g.strokeStyle = f; g.lineWidth = 1.7; g.lineJoin = "round"; g.beginPath();
  const n = ibre.iz.length; ibre.iz.forEach((v, i) => { const x = w - 14 - (n - 1 - i) * adim, y = h / 2 + Math.max(-1, Math.min(1, v)) * h * .46; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  const y = h / 2 + Math.max(-1, Math.min(1, ibre.iz[n - 1])) * h * .46; g.fillStyle = "#fff"; g.shadowColor = "#ff3b52"; g.shadowBlur = 12; g.beginPath(); g.arc(w - 14, y, 3, 0, 6.283); g.fill(); g.shadowBlur = 0;
}
requestAnimationFrame(ibreKare);

/* ---------------- Canlı gündem ----------------
   Paylaşımlar tek tek düşer; her kanal kendi biçimiyle görünür, erişim sayacı tırmanır. */
let shown = new Set(), akisTimers = [], ulasan = [], sayacDeger = 0, sayacRaf = 0;
const tamSayi = n => Math.round(n).toLocaleString("tr-TR");
const ulasimHedef = () => ulasan.reduce((a, b) => a + b, 0) * (1 + Math.max(0, state.yayilim - 25) / 50);
function sayacGit(){
  const n = $("#ulasim"), hedef = ulasimHedef(), bas = sayacDeger, t0 = performance.now();
  cancelAnimationFrame(sayacRaf);
  if (reduceMotion || document.hidden){ sayacDeger = hedef; n.textContent = tamSayi(hedef); return; }
  const adim = t => { const p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 3); sayacDeger = bas + (hedef - bas) * e; n.textContent = tamSayi(sayacDeger); if (p < 1) sayacRaf = requestAnimationFrame(adim); };
  sayacRaf = requestAnimationFrame(adim);
}
function akisSifirla(){
  akisTimers.forEach(clearTimeout); akisTimers = []; ulasan = []; sayacDeger = 0; cancelAnimationFrame(sayacRaf);
  shown = new Set(); $("#feed").textContent = ""; $("#ulasim").textContent = "0"; $("#yaziyor").hidden = true;
}
const goren = x => x.erisim ? fmtNum(x.erisim) + (x.kanal === "İç kanal" ? " çalışan gördü" : " kişi gördü") : "";
function paylasim(x){
  const kim = el("span", {class: "p-kim"}, el("b", {text: x.kaynak}), el("small", {text: x.kanal}));
  const resim = () => el("img", {src: foto(state.scen), alt: ""});
  const alt = goren(x) ? el("small", {class: "p-alt", text: goren(x)}) : null;
  const av = el("span", {class: "p-av", "aria-hidden": "true", text: basHarf(x.kaynak)});
  const tip = {"Haber": "haber", "Basın": "basin", "İç kanal": "ic", "TikTok": "video", "Instagram": "video", "Şikayet sitesi": "sikayet"}[x.kanal] || "metin";
  const li = el("li", {class: "p p-" + tip});
  if (tip === "haber") li.append(el("span", {class: "p-res"}, resim(), el("span", {class: "p-kose", text: x.kaynak})), el("p", {text: x.metin}), alt);
  else if (tip === "video"){ const v = el("span", {class: "p-res"}, resim(), el("span", {class: "p-oynat", "aria-hidden": "true"}), el("p", {text: x.metin})); li.append(v, el("span", {class: "p-satir"}, kim, alt)); }
  else if (tip === "ic") li.append(kim, el("p", {text: x.metin}), alt);
  else if (tip === "basin") li.append(el("span", {class: "p-satir"}, av, kim), el("p", {text: x.metin}));
  else if (tip === "sikayet") li.append(kim, el("span", {class: "p-yildiz", role: "img", "aria-label": "5 üzerinden 1 yıldız"}, el("i", {text: "★"}), document.createTextNode("★★★★")), el("p", {text: x.metin}), alt);
  else li.append(el("span", {class: "p-satir"}, av, kim), el("p", {text: x.metin}), alt);
  return li;
}
function dussun(x){
  $("#yaziyor").hidden = true;
  const li = paylasim(x); if (!reduceMotion) li.classList.add("yeni");
  ibre.darbe = Math.min(1.4, ibre.darbe + (x.erisim > 1e5 ? 1 : .6));
  $("#feed").prepend(li); $("#feed").scrollTop = 0;
  if (x.erisim) ulasan.push(x.erisim);
  sayacGit(); sesCal(x.kanal === "Basın" ? "mesaj" : "bildirim");
}
function renderFeed(){
  if (step !== "yonet") return;
  const taze = visibleSignals().filter(x => !shown.has(x.t + x.kaynak));
  taze.forEach(x => shown.add(x.t + x.kaynak));
  const siradaki = () => {
    const x = taze.shift(); if (!x) return;
    const bekle = () => {
      if (!$("#flash").hidden){ akisTimers.push(setTimeout(bekle, 350)); return; }
      const y = $("#yaziyor"); y.hidden = false; y.querySelector("span").textContent = x.kanal === "Basın" ? `${x.kaynak} yazıyor` : `${x.kanal} üzerinde yeni hareket`;
      akisTimers.push(setTimeout(() => { dussun(x); akisTimers.push(setTimeout(siradaki, reduceMotion ? 200 : 900)); }, reduceMotion ? 200 : 1100));
    };
    bekle();
  };
  siradaki();
  if (!taze.length && ulasan.length) sayacGit();
}
/* Ses: varsayılan kapalı; açılırsa bildirim ve son dakika tonları */
let sesAcik = store.get("ses", false), sesCtx = null;
function sesCal(tur){
  if (!sesAcik) return;
  try {
    sesCtx = sesCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notalar = {bildirim: [[880, 0, .09], [1318, .08, .14]], mesaj: [[660, 0, .1], [660, .16, .1]], flas: [[196, 0, .5], [185, .28, .6], [196, .75, .9]], kotu: [[220, 0, .25], [165, .18, .45]], iyi: [[523, 0, .14], [784, .12, .3]]}[tur] || [];
    notalar.forEach(([f, t, s]) => { const o = sesCtx.createOscillator(), g = sesCtx.createGain(), b = sesCtx.currentTime + t; o.type = tur === "flas" ? "triangle" : "sine"; o.frequency.value = f; g.gain.setValueAtTime(.0001, b); g.gain.exponentialRampToValueAtTime(tur === "flas" ? .16 : .07, b + .015); g.gain.exponentialRampToValueAtTime(.0001, b + s); o.connect(g).connect(sesCtx.destination); o.start(b); o.stop(b + s + .05); });
  } catch {}
}
function sesGoster(){ const b = $("#sesBtn"); b.setAttribute("aria-pressed", String(sesAcik)); b.textContent = sesAcik ? "Ses açık" : "Ses kapalı"; }

function renderGauges(){
  const r = scct();
  $("#riskNum").textContent = r.score;
  $("#gundem").dataset.seviye = r.score >= 75 ? "kriz" : r.score >= 55 ? "gergin" : "sakin";
  $("#riskKisa").textContent = r.score; ibre.hedef = r.score;
  $("#weather").textContent = weatherOf(r.score)[0];
  [["Guven", state.guven], ["Yayilim", state.yayilim], ["Moral", state.moral]].forEach(([k, v]) => { $("#m" + k).textContent = v; $("#b" + k).style.width = v + "%"; });
  $("#clusterPill").textContent = CLUSTERS[r.kume].ad.toLocaleLowerCase("tr");
  const wl = $("#whyList"); wl.textContent = ""; r.why.forEach(t => wl.append(el("li", {text: t})));
  $("#stratName").textContent = STRATS[r.eff].ad.toLocaleLowerCase("tr");
  $("#stratText").textContent = STRATS[r.eff].metin;
}

/* Doğru seçeneğin yeri: her harf altı senaryoda toplam 10 kez, art arda en fazla iki kez */
const DOGRU_YER = ["BACCB", "CABAC", "ACBBA", "CBACB", "BCAAC", "ABCBA"];
function sira(i){ const op = state.scen.asamalar[i].op, n = op.length, best = op.findIndex(o => o.best); const yer = "ABC".indexOf(DOGRU_YER[SCENARIOS.indexOf(state.scen) % 6][i % 5]); return [...Array(n).keys()].map(p => (p - yer + best + n) % n); }

let asamaIz = "";
function renderAsama(){
  const s = state.scen, i = state.asama, a = s.asamalar[i];
  const ol = $("#asamaList"); ol.textContent = "";
  s.asamalar.forEach((x, j) => {
    let d = j === i && !state.bitti ? "aktif" : "";
    if (j < state.secimler.length) d = x.op[state.secimler[j]].best ? "iyi" : (x.op[state.secimler[j]].e[0] < -10 ? "kotu" : "orta");
    ol.append(el("li", {"data-s": d}, el("b", {text: String(j + 1).padStart(2, "0")}), el("span", {text: x.b})));
  });
  if (asamaIz !== s.id + i){ asamaIz = s.id + i; const k = $("#karar"); k.classList.remove("gec"); void k.offsetWidth; k.classList.add("gec"); setTimeout(() => k.classList.remove("gec"), 1200); }
  $("#kFoto").src = foto(s);
  const m = a.g.filter(x => x[3]).sort((x, y) => (y[0] === "Haber") - (x[0] === "Haber") || y[3] - x[3])[0] || a.g[0];
  $("#mKaynak").textContent = m[1]; $("#mMetin").textContent = m[2];
  $("#kBaslik").textContent = a.b;
  $("#kDurum").textContent = a.d;
  $("#kSoru").textContent = a.soru;
  const box = $("#kSecenek"); box.textContent = "";
  const secili = state.cevaplandi ? state.secimler[i] : -1;
  $("#kilitRow").hidden = !takimMi() || state.cevaplandi;
  $("#kilitBtn").disabled = state.secili < 0;
  $("#kilitNot").textContent = state.secili < 0 ? `Son karar: ${kisi(sozSahibi())}.` : `Son karar: ${kisi(sozSahibi())}. Kesinleşene kadar seçim değiştirilebilir.`;
  $("#kisayol").textContent = state.cevaplandi ? "Klavye kısayolu: Enter, sonraki adım" : takimMi() ? "Klavye kısayolları: A, B, C seçim · Enter karar" : "Klavye kısayolları: A, B, C seçim";
  sira(i).forEach((oi, pos) => {
    const o = a.op[oi];
    const b = el("button", {type: "button", class: "secenek", style: `--s:${pos}`}, el("b", {text: "ABC"[pos]}), el("span", {text: o.m}));
    if (state.cevaplandi){
      b.disabled = true;
      if (o.best) b.dataset.r = "best";
      if (oi === secili && !o.best) b.dataset.r = "secili-kotu";
    } else {
      if (takimMi() && state.secili === oi) b.dataset.r = "secili";
      b.setAttribute("aria-pressed", String(takimMi() && state.secili === oi));
      b.onclick = () => takimMi() ? (state.secili = oi, renderAsama()) : sec(oi);
    }
    box.append(b);
  });
  const sn = $("#kSonuc");
  sn.hidden = !state.cevaplandi;
  if (state.cevaplandi){
    const o = a.op[secili]; sn.dataset.r = o.best ? "iyi" : "kotu";
    const sb = $("#sBaslik"); sb.dataset.r = o.best ? "iyi" : "kotu";
    sb.textContent = o.best ? "Etkili bir karar." : "Bu karar krizi büyüttü.";
    $("#sMetin").textContent = o.s;
    const dl = $("#sDelta"); dl.textContent = "";
    [["Güven", o.e[0], 1], ["Yayılım", o.e[1], -1], ["Moral", o.e[2], 1]].forEach(([ad, v, yon]) => {
      if (!v) return;
      dl.append(el("span", {"data-p": String(v * yon > 0 ? 1 : 0)}, el("b", {text: (v > 0 ? "+" : "−") + Math.abs(v)}), document.createTextNode(ad)));
    });
    if (a.k) dl.append(el("span", {"data-p": "0", text: "Kriz artık " + CLUSTERS[a.k].ad.toLocaleLowerCase("tr") + " içinde"}));
    $("#sDers").textContent = a.ders;
    $("#nextBtn").textContent = i === s.asamalar.length - 1 ? "Kriz karnesi ve plan →" : "Sonraki aşama →";
  }
}
function sec(oi){
  if (state.cevaplandi || state.bitti) return;
  const a = state.scen.asamalar[state.asama], o = a.op[oi];
  state.secimler[state.asama] = oi; state.cevaplandi = true; state.secili = -1;
  state.guven = clamp(state.guven + o.e[0]); state.yayilim = clamp(state.yayilim + o.e[1]); state.moral = clamp(state.moral + o.e[2]);
  if (a.k) state.kume = a.k;
  sesCal(o.best ? "iyi" : "kotu");
  if (!o.best) ibre.darbe = 1.4;
  if (!o.best){ document.body.classList.remove("sars"); void document.body.offsetWidth; document.body.classList.add("sars"); }
  renderAll();
  $("#kSonuc").scrollIntoView({behavior: reduceMotion ? "auto" : "smooth", block: "nearest"});
}
function ilerle(){
  if (!state.cevaplandi) return;
  if (state.asama >= state.scen.asamalar.length - 1){ state.bitti = true; goStep("plan"); return; }
  state.asama++; state.cevaplandi = false; state.secili = -1;
  renderAll();
  window.scrollTo({top: Math.max(0, $("#st-yonet").offsetTop - 1), behavior: reduceMotion ? "auto" : "smooth"});
  haberVer(state.asama);
}

function renderAll(){ if (takimMi()) renderMasa($("#masaBand"), false); $("#masaBand").hidden = !takimMi(); renderAsama(); renderFeed(); renderGauges(); if (reduceMotion) drawRadar(performance.now()); }

function baslangic(){
  const rep = $("#rep").value, hist = $("#hist").checked;
  state.guven = 55 + (rep === "iyi" ? 10 : rep === "zayif" ? -10 : 0) - (hist ? 5 : 0);
  state.yayilim = 25; state.moral = 60;
}
function reset(){
  state.asama = 0; state.secimler = []; state.cevaplandi = false; state.secili = -1; state.bitti = false; toastTemizle(); state.kume = state.scen.kume; state.lastPlan = null;
  baslangic();
  akisSifirla(); radar.born = new Map();
  $("#planOut").hidden = true; $("#stamp").classList.remove("on");
  setStatus("");
  renderAll();
}
function selectScen(id){
  const s = SCENARIOS.find(x => x.id === id); if (!s) return;
  state.scen = s;
  $("#kurumAd").textContent = s.kurum;
  reset();
}

/* ---------------- Plan ---------------- */
function setStatus(t, err, busy){
  const s = $("#aiStatus"); s.textContent = ""; s.classList.toggle("err", !!err);
  if (busy) s.append(el("span", {class: "dots"}, el("i"), el("i"), el("i")));
  s.append(document.createTextNode(t));
}
function readyPlan(){
  const s = state.scen, r = scct(); if (!s.hazir) return null;
  const h = s.hazir;
  return {
    kume: r.kume, risk: r.score, strateji: STRATS[r.eff].ad,
    degerlendirme: `${CLUSTERS[r.kume].ad}: ${CLUSTERS[r.kume].sor}. ${STRATS[r.eff].metin}`,
    ilk_aciklama: h.aciklama, taslak: h.taslak, sorular: h.sorular, kanal_plani: h.plan,
    dogrulanacaklar: h.dogrula, kacinilacaklar: h.kacin
  };
}
function renderPlan(p){
  p._scen = state.scen.id; p._n = state.secimler.join("");
  state.lastPlan = p;
  $("#planOut").hidden = false;
  renderStatement();
  const ass = $("#pAssess"); ass.textContent = "";
  ass.append(el("span", {class: "pill", "data-c": CLUSTERS[p.kume] ? p.kume : "kaza", text: (CLUSTERS[p.kume]?.ad || p.kume) + " · risk " + p.risk}),
    el("strong", {style: "font-family:var(--f-display);font-size:20px", text: p.strateji}),
    el("p", {style: "margin:0", text: p.degerlendirme || ""}));
  const qa = $("#pQA"); qa.textContent = "";
  (p.sorular || []).forEach(q => { qa.append(el("dt", {text: q.soru})); const dd = el("dd"); withMarks(dd, q.cevap); qa.append(dd); });
  const pl = $("#pPlan"); pl.textContent = "";
  (p.kanal_plani || []).forEach(x => pl.append(el("li", {}, el("b", {text: x.zaman}), el("span", {text: x.aksiyon}))));
  const fill = (id, arr) => { const u = $(id); u.textContent = ""; (arr || []).forEach(t => u.append(el("li", {text: t}))); };
  fill("#pVerify", p.dogrulanacaklar); fill("#pAvoid", p.kacinilacaklar);
  document.querySelectorAll("#approve input").forEach(c => c.checked = false);
  updateApprove();
}
function renderStatement(){
  const p = state.lastPlan; if (!p) return;
  const draft = state.view === "taslak" && p.taslak;
  const text = draft ? p.taslak : p.ilk_aciklama;
  const blk = $(".statement-blk"); blk.dataset.v = draft ? "taslak" : "son";
  const src = $("#planSource"); src.dataset.k = draft ? "taslak" : "hazir"; src.textContent = draft ? "Yayınlanmamalı" : "Yayına hazır";
  const hits = toneCheck(text);
  withMarksTone($("#pStatement"), text, hits.map(h => h[0]));
  renderTone(draft ? text : text + "\n" + (p.sorular || []).map(q => q.cevap).join("\n"));
  $("#pHint").textContent = draft ? "Dalgalı çizgili ifadeler kurumu olaydan uzaklaştırıyor. Bu ifadelerin neden sorunlu olduğu, düzeltilmiş metinle karşılaştırılarak görülebilir." : "Sarı alanlar, yayından önce doğrulanıp doldurulması gereken bilgiler.";
  $("#copyStatement").hidden = !!draft;
  document.querySelectorAll("#draftToggle button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === (draft ? "taslak" : "son"))));
  setStatus(draft ? "Bu taslak, yapay zekaya kural verilmeden yazdırılan metinlerde sık görülen hataları içeriyor." : "Kurumsal iletişimci aynı metni olayın sahibi olarak, somut adımlarla yeniden yazdı.");
}
function withMarksTone(target, text, bad){
  target.textContent = "";
  const esc = bad.map(b => b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).sort((a, b) => b.length - a.length);
  const re = esc.length ? new RegExp("(" + esc.join("|") + ")", "giu") : null;
  String(text || "").split(/(\[[^\]]+\])/g).forEach(part => {
    if (/^\[[^\]]+\]$/.test(part)){ target.append(el("mark", {text: part})); return; }
    if (!re){ if (part) target.append(document.createTextNode(part)); return; }
    part.split(re).forEach((seg, i) => { if (!seg) return; if (i % 2) target.append(el("span", {class: "bad", text: seg})); else target.append(document.createTextNode(seg)); });
  });
}
function updateApprove(){
  const all = [...document.querySelectorAll("#approve input")].every(c => c.checked);
  const canPdf = !!downloads || !window.claude;
  $("#pdfBtn").hidden = !canPdf;
  $("#pdfBtn").disabled = !all || !canPdf; $("#copyPlan").disabled = !all;
  $("#stamp").classList.toggle("on", all);
  const st = $("#pdfStatus"); st.classList.remove("err");
  st.textContent = all ? (canPdf ? "Plan onaylandı ve PDF olarak indirilebilir." : "Plan onaylandı; metin kopyalanıp başka bir belgeye aktarılabilir.") : "Dört kutu da işaretlenince plan indirilebilir.";
}
function planText(p){
  const s = state.scen;
  const lines = [`KRİZ İLETİŞİM PLANI · ${s.kurum}`, `Senaryo: ${s.baslik} · Karne: ${puan()}`, ...(takimMi() ? [masaMetni()] : []), "",
    `Kriz kümesi: ${CLUSTERS[p.kume]?.ad || p.kume} · Risk: ${p.risk} · Strateji: ${p.strateji}`, p.degerlendirme || "", "", "İLK AÇIKLAMA", p.ilk_aciklama, "", "GAZETECİ SORULARI"];
  (p.sorular || []).forEach(q => lines.push("S: " + q.soru, "C: " + q.cevap));
  lines.push("", "KANAL PLANI"); (p.kanal_plani || []).forEach(x => lines.push(`${x.zaman}: ${x.aksiyon}`));
  lines.push("", "YAYINDAN ÖNCE DOĞRULA"); (p.dogrulanacaklar || []).forEach(x => lines.push("- " + x));
  lines.push("", "KAÇIN"); (p.kacinilacaklar || []).forEach(x => lines.push("- " + x));
  lines.push("", "Kriz Masası · Senaryo kurgusaldır.");
  return lines.join("\n");
}


/* ---------------- Ton kontrolü ---------------- */
const W = body => new RegExp(`(?<!\\p{L})(?:${body})(?!\\p{L})`, "giu");
const TONE_RULES = [
  [W("(?:dikkatle )?(?:izliyoruz|takip ediyoruz)"), "Kurumu olayın sahibi yerine seyircisi gibi gösteriyor; atılan adım açıkça yazılmalı."],
  [W("haberdar(?:ız|iz)"), "Haberdar olmak yeterli değil; atılan adım açıkça yazılmalı."],
  [W("görüyoruz|fark ettik|anlaşılmaktadır|anlaşılıyor"), "Sorumluluğu sonradan keşfetmiş gibi duruyor."],
  [W("(?:çok )?ciddiye alıyoruz"), "Kalıp bir ifade; yerine somut bir adım yazılmalı."],
  [W("talihsiz|üzücü|yaşanan"), "Olayı kurumdan uzaklaştırıyor."],
  [W("(?:olası|muhtemel) mağduriyet\\p{L}*"), "Mağduriyeti küçültüyor."],
  [W("hassasiyet\\p{L}*"), "Kalıp bir ifade; atılan adım açıkça yazılmalı."],
  [W("yanlış anlaş\\p{L}*"), "Suçu okura yüklüyor."],
  [W("yeterince"), "Sorumluluğu hafifletiyor."],
  [W("\\p{L}*(?:alınma|verilme|yapılma)d\\p{L}*|\\p{L}+(?:ılmaktadır|ilmektedir|ulmaktadır|ülmektedir|ılmıştır|ilmiştir|ulmuştur|ülmüştür|ılacaktır|ilecektir|ulacaktır|ülecektir|ınmaktadır|inmektedir|ınmıştır|inmiştir|unmuştur|ünmüştür|ınacaktır|inecektir)|\\p{L}*ediliyor"), "Edilgen çatı: kimin ne yaptığı belli değil."],
  [W("kamuoyunun bilgisine sunarız|kamuoyunu bilgilendiririz"), "Bürokratik bir kapanış; insanlara doğrudan seslenilmeli."],
  [W("mümkün değil\\p{L}*"), "İnceleme bitmeden yapılan bir inkar."],
  [W("güvenlidir"), "Doğrulanmadan verilen güvence."],
  [W("(?:herhangi bir )?sorumluluğu(?:muz)? (?:yok\\p{L}*|olmadığını|bulunmamaktadır)"), "Sorumluluğu reddederek başlamak, mağdura gösterilen ilgiyi gölgeliyor."],
  [W("bağlamından koparıl\\p{L}*"), "Kanıtı küçümsemek öfkeyi büyütüyor."],
  [W("\\p{L}+(?:mışız|mişiz|muşuz|müşüz)"), "Duyulan geçmiş zaman sorumluluğu uzaklaştırıyor; \"-dık\" ile yazılmalı."],
  [W("\\p{L}+(?:dıysa|diyse|duysa|düyse|tıysa|tiyse|tuysa|tüyse)"), "Koşullu sorumluluk: sorumluluk \"eğer öyleyse\" diye üstlenilmez."]
];
function toneCheck(text){
  const clean = String(text).replace(/\[[^\]]*\]/g, " ");
  const hits = [];
  const seen = new Map();
  TONE_RULES.forEach(([re, why]) => { (clean.match(re) || []).forEach(m => { const k = m.toLocaleLowerCase("tr"); seen.set(k, seen.has(k) ? [seen.get(k)[0], seen.get(k)[1] + " " + why] : [m, why]); }); });
  return [...seen.values()];
}
function renderTone(text){
  const box = $("#tone"); if (!box) return;
  box.textContent = "";
  const hits = toneCheck(text);
  if (!hits.length){ box.dataset.ok = "1"; box.append(el("b", {text: "Ton kontrolü: temiz"}), el("span", {text: "Kurum etken çatıyla, olayın sahibi olarak konuşuyor."})); return; }
  box.dataset.ok = "0";
  box.append(el("b", {text: `Ton kontrolü: ${hits.length} sorunlu ifade`}));
  const ul = el("ul"); hits.forEach(([m, why]) => ul.append(el("li", {}, el("q", {text: m}), document.createTextNode(" " + why)))); box.append(ul);
}

/* ---------------- PDF ---------------- */
let pdfLib = null;
function loadPdfLib(){
  if (pdfLib) return pdfLib;
  pdfLib = new Promise((res, rej) => {
    const sc = document.createElement("script");
    sc.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
    sc.onload = () => res(window.html2pdf); sc.onerror = () => { pdfLib = null; rej(new Error("load")); };
    document.head.append(sc);
  });
  return pdfLib;
}
async function makePdf(){
  const p = state.lastPlan; if (!p) return;
  const st = $("#pdfStatus"); st.classList.remove("err"); st.textContent = "PDF hazırlanıyor...";
  $("#pdfBtn").disabled = true;
  try {
    const h2p = await loadPdfLib();
    const s = state.scen, doc = $("#pdfdoc"); doc.textContent = "";
    const sec = (t, ...k) => doc.append(el("h2", {text: t}), ...k);
    doc.append(el("h1", {text: "Kriz İletişim Planı"}), el("p", {class: "muted", text: `${s.kurum} · ${s.baslik} · Karne ${puan()} · İnsan onaylı`}));
    if (takimMi()) doc.append(el("p", {class: "muted", text: masaMetni()}));
    sec("Durum değerlendirmesi", el("p", {text: `Kriz kümesi: ${CLUSTERS[p.kume]?.ad || p.kume} · Risk puanı: ${p.risk} · Strateji: ${p.strateji}`}), el("p", {text: p.degerlendirme || ""}));
    sec("İlk açıklama", el("div", {class: "box", text: p.ilk_aciklama}));
    const qa = el("div"); (p.sorular || []).forEach(q => qa.append(el("p", {}, el("strong", {text: q.soru})), el("p", {class: "muted", text: q.cevap})));
    sec("Gazeteci soruları", qa);
    const ul = el("ul"); (p.kanal_plani || []).forEach(x => ul.append(el("li", {}, el("strong", {text: x.zaman + ": "}), document.createTextNode(x.aksiyon))));
    sec("Kanal planı", ul);
    const v = el("ul"); (p.dogrulanacaklar || []).forEach(x => v.append(el("li", {text: x})));
    const a = el("ul"); (p.kacinilacaklar || []).forEach(x => a.append(el("li", {text: x})));
    sec("Yayından önce doğrulanacaklar", v); sec("Kaçınılacaklar", a);
    doc.append(el("p", {class: "muted", style: "margin-top:20px;font-size:11px", text: "Kriz Masası · Kurumsal iletişimde çevik yaklaşım. Senaryo ve kurum kurgusaldır."}));
    const blob = await h2p().set({margin: 10, image: {type: "jpeg", quality: 0.95}, html2canvas: {scale: 2, backgroundColor: "#ffffff"}, jsPDF: {unit: "mm", format: "a4"}, pagebreak: {mode: ["css", "legacy"]}}).from(doc).outputPdf("blob");
    const name = "kriz-plani-" + s.kurum.toLocaleLowerCase("tr").replace(/[^a-z0-9çğıöşü]+/gi, "-").replace(/^-|-$/g, "") + ".pdf";
    if (downloads) await downloads.save({filename: name, data: blob});
    else { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
    st.textContent = "PDF kaydedildi.";
  } catch (e) {
    st.classList.add("err");
    st.textContent = e?.code === "declined" ? "İndirme iptal edildi." : "PDF oluşturulamadı. Planın metni 'Planın tamamını kopyala' düğmesiyle alınabilir.";
  } finally { $("#pdfBtn").disabled = ![...document.querySelectorAll("#approve input")].every(c => c.checked); }
}
async function copy(text, btn){
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = "Kopyalandı"; }
  catch { btn.textContent = "Kopyalanamadı"; }
  setTimeout(() => btn.textContent = old, 1800);
}

/* ---------------- Kriz masası görseli ---------------- */
const KOLTUK_X = [20.2, 39.6, 59.4, 79.4];
function renderMasa(box, edit){
  box.textContent = "";
  const aktif = !edit && sozSahibi();
  const koltuk = (k, yer, n) => {
    const d = el("div", {class: "koltuk " + yer, style: `--x:${KOLTUK_X[n]}%`, "data-k": k, "data-aktif": aktif === k ? "1" : "0"});
    const av = el("span", {class: "av-k", "aria-hidden": "true", text: basHarf(isimOf(k) || unvanOf(k))});
    if (edit){
      const u = el("input", {class: "u", type: "text", maxlength: "40", value: unvanOf(k), "aria-label": "Koltuk unvanı"});
      const i = el("input", {class: "i", type: "text", maxlength: "40", value: isimOf(k), placeholder: "Ad soyad", "aria-label": unvanOf(k) + " koltuğundaki kişi"});
      u.oninput = () => { const v = u.value.trim(); if (v && v !== (k === "uzm" ? state.scen.uzman : SEATS[k])) takim.unvan[k] = v; else delete takim.unvan[k]; i.setAttribute("aria-label", unvanOf(k) + " koltuğundaki kişi"); saveTakim(); };
      i.oninput = () => { takim.isim[k] = i.value; av.textContent = basHarf(i.value.trim() || unvanOf(k)); saveTakim(); };
      d.append(av, u, i);
    } else {
      d.append(av, el("small", {text: unvanOf(k)}), el("b", {class: isimOf(k) ? "" : "bos", text: isimOf(k) || "Boş koltuk"}));
    }
    return d;
  };
  UST.forEach((k, n) => box.append(koltuk(k, "ust", n)));
  const y = el("div", {class: "masa-yuzey"});
  if (edit) y.append(el("div", {}, el("strong", {text: state.scen.kurum})));
  else y.append(el("p", {text: (takim.ad ? takim.ad + ", " : "") + state.scen.asamalar[state.asama].b.toLocaleLowerCase("tr") + ": son karar " + kisi(aktif)}));
  box.append(y);
  ALT.forEach((k, n) => box.append(koltuk(k, "alt", n)));
}

/* ---------------- Son dakika: bildirimler ve flaş haber ---------------- */
let toastTimers = [];
function toastTemizle(){ toastTimers.forEach(clearTimeout); toastTimers = []; const t = $("#toasts"); if (t) t.textContent = ""; }
function toastGoster(x, gecikme){
  toastTimers.push(setTimeout(() => {
    if (step !== "yonet" || currentTab !== "masa" || innerWidth > 800) return;
    const ch = chOf(x.kanal);
    const t = el("div", {class: "toast", style: `--c:${ch.c}`, role: "status"},
      el("span", {class: "av", style: `background:${ch.c}`, text: ch.ab}),
      el("div", {}, el("small", {}, el("b", {text: "Yeni"}), document.createTextNode(`${x.kaynak} · ${x.kanal}`)), el("p", {text: x.metin})));
    const kapat = () => { t.classList.add("out"); setTimeout(() => t.remove(), 300); };
    t.onclick = kapat;
    const box = $("#toasts"); box.prepend(t);
    while (box.children.length > 3) box.lastChild.remove();
    toastTimers.push(setTimeout(kapat, 7000));
  }, gecikme));
}
function haberVer(i){
  const a = state.scen.asamalar[i]; if (!a) return;
  toastTemizle();
  const sinyaller = a.g.map(([kanal, kaynak, metin, erisim, duygu]) => ({kanal, kaynak, metin, erisim, duygu}));
  const sirali = sinyaller.slice().sort((x, y) => (y.erisim || 0) - (x.erisim || 0));
  const toastlar = list => list.slice(0, 3).forEach((x, j) => toastGoster(x, 400 + j * (reduceMotion ? 300 : 1100)));
  if (a.k){ flasAc(a, sirali[0], i, () => toastlar(sirali.slice(1))); }
  else toastlar(sirali);
}
let flasKapat = null;
function flasAc(a, x, i, sonra){
  const f = $("#flash");
  $("#flashEyebrow").textContent = `Aşama ${i + 1} · ${state.scen.kurum}`;
  $("#flashTitle").textContent = x ? x.metin : a.b;
  $("#flashText").textContent = a.d;
  $("#flashPost").textContent = x ? `${x.kaynak}, ${x.kanal}` + (x.erisim ? ` · ${fmtNum(x.erisim)} kişi gördü` : "") : "";
  $("#flashBtn").textContent = "Devam";
  f.style.setProperty("--foto", `url("${foto(state.scen)}")`);
  f.hidden = false; sesCal("flas");
  document.body.classList.remove("alarm"); void document.body.offsetWidth; document.body.classList.add("alarm");
  setTimeout(() => $("#flashBtn").focus(), 60);
  flasKapat = () => { f.hidden = true; document.body.classList.remove("alarm"); flasKapat = null; $("#kSecenek button")?.focus({preventScroll: true}); sonra && sonra(); };
}

/* ---------------- Prompt kütüphanesi ---------------- */
const CAT_COLOR = {"Kriz":"var(--coral)", "Basın":"var(--tang)", "Sosyal medya":"var(--pink)", "Paydaş":"var(--teal)", "Reklam":"var(--violet)", "Ölçüm":"var(--blue)", "Kariyer":"var(--sun)"};
let pCat = "Tümü";
function renderPrompts(){
  const cats = ["Tümü", ...new Set(PROMPTS.map(p => p.kat))];
  const f = $("#pFilters"); f.textContent = "";
  cats.forEach(c => { const b = el("button", {type: "button", "aria-pressed": String(c === pCat), text: c}); b.onclick = () => { pCat = c; renderPrompts(); }; f.append(b); });
  const g = $("#pGrid"); g.textContent = "";
  PROMPTS.filter(p => pCat === "Tümü" || p.kat === pCat).forEach(p => {
    const btn = el("button", {class: "btn", type: "button", text: "Kopyala"}); btn.onclick = () => copy(p.metin, btn);
    g.append(el("article", {class: "pcard", style: `--c:${CAT_COLOR[p.kat] || "var(--violet)"}`},
      el("header", {}, el("div", {}, el("span", {class: "eyebrow", text: p.kat}), el("h3", {text: p.baslik})), btn),
      el("p", {text: p.ne}), el("pre", {text: p.metin})));
  });
}


/* ---------------- Gerçek krizler ---------------- */
let gFiltre = "Tümü";
function renderGercek(){
  const f = $("#gFilters"); f.textContent = "";
  ["Tümü", "Türkiye", "Dünya"].forEach(c => { const b = el("button", {type: "button", "aria-pressed": String(c === gFiltre), text: c}); b.onclick = () => { gFiltre = c; renderGercek(); }; f.append(b); });
  const g = $("#gGrid"); g.textContent = "";
  GERCEK.filter(v => gFiltre === "Tümü" || v.ulke === gFiltre).forEach(v => {
    const kay = el("p", {class: "kaynak"}, el("span", {text: "Kaynaklar:"}));
    v.kaynaklar.forEach(k => kay.append(el("a", {href: k.url, target: "_blank", rel: "noopener noreferrer", text: k.ad})));
    const dl = el("dl");
    [["Ne oldu?", v.ozet], ["Kurum nasıl konuştu?", v.iletisim], ["Nasıl kapandı?", v.sonuc]].forEach(([t, d]) => dl.append(el("div", {}, el("dt", {text: t}), el("dd", {text: d}))));
    g.append(el("article", {class: "vaka", id: "vaka-" + v.id},
      el("header", {}, el("div", {}, el("span", {class: "eyebrow", style: "color:var(--muted)", text: v.tarih + " · " + v.kategori}), el("h3", {text: v.marka})),
        el("div", {class: "meta"}, el("span", {class: v.ulke === "Türkiye" ? "tr" : "dunya", text: v.ulke === "Türkiye" ? "Türkiye" : v.yer}), el("span", {class: "pill", "data-c": v.scct, text: CLUSTERS[v.scct].ad}))),
      dl, el("p", {class: "ders-v"}, el("b", {text: "Ders: "}), document.createTextNode(v.ders)), kay));
  });
}

/* ---------------- Sekmeler ---------------- */
let currentTab = "masa";
function setTab(t, scroll){
  if (!["masa", "gercek", "promptlar", "rehber"].includes(t)) t = "masa";
  currentTab = t;
  document.querySelectorAll("[data-view]").forEach(s => s.hidden = s.dataset.view !== t);
  document.querySelectorAll(".tabs a").forEach(a => { if (a.dataset.tab === t) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  bantGoster();
  if (t === "masa") requestAnimationFrame(() => { sizeRadar(); drawRadar(performance.now()); });
  if (scroll) window.scrollTo({top: 0, behavior: "auto"});
}
function bantGoster(){ $("#vakaBant").hidden = !(currentTab === "masa" && step === "secim"); }
function showTab(){ setTab(location.hash.slice(1)); }
document.querySelectorAll('a[href^="#"]').forEach(a => {
  const t = a.getAttribute("href").slice(1);
  if (!["masa", "gercek", "promptlar", "rehber"].includes(t)) return;
  a.addEventListener("click", e => { e.preventDefault(); setTab(t, true); try { history.replaceState(null, "", "#" + t); } catch {} });
});

document.querySelectorAll("[data-goto]").forEach(b => b.onclick = () => goStep(b.dataset.goto));
$("#nextBtn").onclick = ilerle;
$("#kilitBtn").onclick = () => { if (state.secili >= 0) sec(state.secili); };
$("#flashBtn").onclick = () => flasKapat && flasKapat();
$("#flash").addEventListener("click", e => { if (e.target.id === "flash" && flasKapat) flasKapat(); });
$("#masaBasla").onclick = () => { takim.ad = $("#takimAd").value.trim(); saveTakim(); goStep("yonet"); setTimeout(() => haberVer(0), 700); };
$("#takimAd").oninput = e => { takim.ad = e.target.value.trim(); saveTakim(); };
function modSec(m){
  state.mod = m; store.set("mod", m);
  document.body.classList.toggle("takim", m === "takim");
  document.querySelectorAll(".mod").forEach(b => b.setAttribute("aria-checked", String(b.dataset.mod === m)));
  $("#dBasla").textContent = m === "takim" ? "Kriz masasını kur" : "Krizi başlat";
}
document.querySelectorAll(".mod").forEach(b => {
  b.onclick = () => modSec(b.dataset.mod);
  b.onkeydown = e => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)){ e.preventDefault(); const o = b.dataset.mod === "takim" ? "bireysel" : "takim"; modSec(o); document.querySelector(`.mod[data-mod="${o}"]`).focus(); } };
});
$("#dKapat").onclick = () => $("#dosya").close();
$("#dosya").addEventListener("click", e => { if (e.target.id === "dosya") $("#dosya").close(); });
$("#dBasla").onclick = () => { $("#dosya").close(); startScen(acikDosya.id); };
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && flasKapat){ flasKapat(); return; }
  if (currentTab !== "masa" || step !== "yonet" || !$("#flash").hidden) return;
  const tgt = e.target instanceof Element ? e.target : document.body;
  if (tgt.closest("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLocaleLowerCase("tr");
  const idx = {a: 0, b: 1, c: 2, "1": 0, "2": 1, "3": 2}[k];
  if (idx != null && !state.cevaplandi){ document.querySelectorAll("#kSecenek button")[idx]?.click(); e.preventDefault(); }
  else if (e.key === "Enter" && !tgt.closest("button, a")){
    if (state.cevaplandi) ilerle(); else if (takimMi() && state.secili >= 0) sec(state.secili);
  }
});

/* ---------------- Bağlantılar ---------------- */
$("#resetBtn").onclick = () => { reset(); window.scrollTo({top: 0}); haberVer(0); };
$("#sesBtn").onclick = () => { sesAcik = !sesAcik; store.set("ses", sesAcik); sesGoster(); sesCal("bildirim"); };
sesGoster();
$("#analizD").addEventListener("toggle", () => { sizeRadar(); drawRadar(performance.now()); });
$("#rep").onchange = () => { if (!state.secimler.length) baslangic(); renderGauges(); }; $("#hist").onchange = () => { if (!state.secimler.length) baslangic(); renderGauges(); };
document.querySelectorAll("#draftToggle button").forEach(b => b.onclick = () => { state.view = b.dataset.v; renderStatement(); });
$("#approve").addEventListener("change", updateApprove);
$("#copyStatement").onclick = e => state.lastPlan && copy(state.lastPlan.ilk_aciklama, e.currentTarget);
$("#copyPlan").onclick = e => state.lastPlan && copy(planText(state.lastPlan), e.currentTarget);
$("#pdfBtn").onclick = makePdf;
window.addEventListener("hashchange", showTab);
window.addEventListener("resize", () => { sizeRadar(); drawRadar(performance.now()); });
new MutationObserver(() => { readColors(); drawRadar(performance.now()); }).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});

/* ---------------- Başlangıç ---------------- */
radar.cv = $("#radar"); radar.ctx = radar.cv.getContext("2d"); readColors();
state.mod = store.get("mod", "bireysel") === "takim" ? "takim" : "bireysel";
$("#takimAd").value = takim.ad || "";
renderScenList(); renderVakaListe(); modSec(state.mod); renderPrompts(); renderGercek(); selectScen(SCENARIOS[0].id); showTab(); goStep("secim");
sizeRadar();
if (reduceMotion) drawRadar(performance.now()); else requestAnimationFrame(radarLoop);
document.fonts?.ready.then(() => drawRadar(performance.now()));

(async () => {
  try { if (window.claude?.use) downloads = await claude.use("downloads"); } catch { downloads = null; }
  updateApprove();
})();
