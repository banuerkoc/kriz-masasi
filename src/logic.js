/* ---------------- Görsel ayarlar ---------------- */
const SCEN_COLOR = {fabrika:["var(--sun-t)","#e0a800"], robot:["var(--blue-t)","var(--blue)"], video:["var(--red-t)","var(--violet)"], sut:["var(--teal-t)","var(--teal)"], kilit:["var(--orange-t)","var(--pink)"], megafon:["var(--red-t)","var(--coral)"]};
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
  const c = w / 2, R = w / 2 - 26; if (R < 12) return;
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
    ctx.fillText(name === "Şikayet sitesi" ? "Şikayet" : name, c + Math.cos(a) * (R + 14), c + Math.sin(a) * (R + 14));
  });
  /* tarama ışını */
  if (!reduceMotion){
    radar.angle = (now / 4000 * Math.PI * 2) % (Math.PI * 2);
    const g = ctx.createConicGradient ? ctx.createConicGradient(radar.angle - Math.PI / 3, c, c) : null;
    if (g){
      g.addColorStop(0, "rgba(179,18,46,0)"); g.addColorStop(1/6 - .001, "rgba(179,18,46,.14)"); g.addColorStop(1/6, "rgba(179,18,46,0)"); g.addColorStop(1, "rgba(179,18,46,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "rgba(179,18,46,.55)"; ctx.lineWidth = 2;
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
    const size = 4 + Math.log10((x.erisim || 0) + 10) * (x.twist ? 2.6 : 1.7);
    if (!reduceMotion && age < 1800){
      const p = age / 1800;
      ctx.strokeStyle = col; ctx.globalAlpha = 1 - p; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, size + p * (x.twist ? 70 : 34), 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    let glow = 0;
    if (!reduceMotion){ let d = Math.abs(((radar.angle - a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)); glow = d < .5 ? 1 - d / .5 : 0; }
    ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 8 + glow * 18;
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
const ICONS = {
  fabrika:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V10l6 4V10l6 4V6h6v15z"/><path d="M7 17h2M13 17h2"/></svg>',
  robot:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 14h.01M15 14h.01M9 17h6"/></svg>',
  video:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/></svg>',
  sut:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1.5 12h-9z"/><path d="M5 5h14v3H5z"/></svg>',
  kilit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  megafon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10v4h4l6 5V5L7 10z"/><path d="M17 8a5 5 0 0 1 0 8"/></svg>'
};
function renderScenList(){
  const box = $("#scenList"); box.textContent = "";
  SCENARIOS.forEach(s => {
    const [bg, fg] = SCEN_COLOR[s.ikon] || ["var(--blue-t)", "var(--blue)"];
    const b = el("button", {type: "button", class: "choice", role: "listitem", style: `--c:${bg};--cc:${fg}`});
    const ic = el("span", {class: "ic"}); ic.innerHTML = ICONS[s.ikon] || ICONS.fabrika;
    b.append(ic, el("h3", {text: s.baslik}), el("div", {}, el("div", {class: "kurum-ad", text: s.kurum}), el("div", {class: "meta", text: s.sektor})),
      el("p", {text: s.ozet.split(". ")[0].replace(/\.$/, "") + "."}), el("p", {class: "ilham", text: "Kurum adının kaynağı: " + s.ilham}),
      el("span", {class: "go", text: takimMi() ? "5 karar aşaması · Kriz masası" : "5 karar aşaması"}));
    b.onclick = () => startScen(s.id);
    box.append(b);
  });
}

/* Hazırlık brifleri: brif/olustur.js ile aynı dosya adları */
const brifAdi = (s, i) => `brifler/brif-${String(i + 1).padStart(2, "0")}-${s.baslik.toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.pdf`;
function renderBrifler(){
  const ul = $("#brifList"); if (!ul) return; ul.textContent = "";
  SCENARIOS.forEach((s, i) => ul.append(el("li", {}, el("a", {href: brifAdi(s, i), target: "_blank", rel: "noopener"}, el("span", {}, document.createTextNode(s.baslik), el("small", {text: s.kurum}))))));
}

/* ---------------- Adımlar ---------------- */
let step = "secim", chosen = false;
function goStep(t){
  if (t !== "secim" && !chosen) t = "secim";
  if (t === "plan" && !state.bitti) t = "yonet";
  if (t === "masa" && !takimMi()) t = "yonet";
  step = t;
  ["secim", "masa", "yonet", "plan"].forEach(k => $("#st-" + k).hidden = k !== t);
  const order = ["secim", "masa", "yonet", "plan"];
  let no = 0;
  document.querySelectorAll(".steps button").forEach(b => { if (b.dataset.step !== "masa" || takimMi()) b.querySelector("b").textContent = ++no; });
  if (t !== "yonet") toastTemizle();
  if (t === "masa") renderMasa($("#masaKur"), true);
  document.querySelectorAll(".steps button").forEach(b => {
    const k = b.dataset.step;
    if (k === t) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    b.dataset.done = order.indexOf(k) < order.indexOf(t) ? "1" : "0";
    b.disabled = (k !== "secim" && !chosen) || (k === "plan" && !state.bitti);
  });
  $("#opening").hidden = !(currentTab === "masa" && t === "secim");
  if (t === "yonet"){ renderAll(); requestAnimationFrame(() => { sizeRadar(); drawRadar(performance.now()); }); }
  if (t === "plan") preparePlan();
  if (t === "secim" && !$("#opening").hidden) requestAnimationFrame(() => { netBuild(); });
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
  masaKurulumu();
}
function masaMetni(){
  const dolu = [...UST, ...ALT].filter(isimOf);
  return "Masadakiler" + (takim.ad ? " · " + takim.ad : "") + ": " + (dolu.length ? dolu.map(k => `${unvanOf(k)} ${isimOf(k)}`).join(", ") : "koltuklara isim yazılmadı");
}
function masaKurulumu(){
  const ov = $("#setup");
  $("#setupEyebrow").textContent = "Kriz masası kuruluyor";
  $("#setupTitle").textContent = state.scen.kurum;
  const dolu = [...UST, ...ALT].filter(isimOf).length;
  $("#setupSub").textContent = takimMi() ? `${takim.ad || "Takım"} · ${dolu} kişi masada · ${state.scen.baslik}` : state.scen.baslik;
  ov.hidden = false; ov.classList.remove("done", "go"); void ov.offsetWidth; ov.classList.add("go");
  let finished = false;
  const finish = () => { if (finished) return; finished = true; ov.classList.add("done"); setTimeout(() => { ov.hidden = true; ov.classList.remove("go", "done"); }, 450); goStep("yonet"); setTimeout(() => haberVer(0), 700); };
  setTimeout(() => { $("#setupEyebrow").textContent = "✓ Kriz masası kuruldu"; }, reduceMotion ? 300 : 1500);
  setTimeout(finish, reduceMotion ? 900 : 2700);
  ov.onclick = finish;
}

let shown = new Set();
function renderFeed(){
  const sig = visibleSignals().slice().reverse();
  const feed = $("#feed"); feed.textContent = "";
  sig.forEach(x => {
    const key = x.t + x.kaynak;
    const ch = chOf(x.kanal), s = sentiment(x.duygu);
    const yeni = x.asama === state.asama;
    const li = el("li", {class: "post"},
      x.twist && yeni ? el("span", {class: "flag", text: "SON DAKİKA"}) : null,
      el("div", {class: "row"},
        el("span", {class: "av", style: `background:${ch.c}`, text: ch.ab}),
        el("div", {class: "who"}, el("b", {text: x.kaynak}), el("small", {text: x.kanal})),
        el("time", {text: "Aşama " + (x.asama + 1)})),
      el("p", {text: x.metin}),
      el("div", {class: "foot"}, el("span", {class: "mood", "data-s": s, text: MOOD[s]}), x.erisim ? el("span", {class: "mono", text: fmtNum(x.erisim) + " kişi gördü"}) : el("span", {text: "Doğrudan mesaj"})));
    if (x.twist && yeni) li.classList.add("twist");
    if (!shown.has(key)){ li.classList.add("fresh"); shown.add(key); }
    feed.append(li);
  });
}

function renderTicker(){
  const sig = visibleSignals().slice().reverse().slice(0, 6);
  const run = $("#tickerRun"); run.textContent = "";
  const items = sig.length ? sig : [{asama: 0, kanal: "Kriz Masası", metin: "Senaryo seçildiğinde gündem burada akmaya başlayacak."}];
  items.forEach(x => run.append(el("span", {}, el("b", {text: "Aşama " + (x.asama + 1) + " · " + x.kanal}), document.createTextNode(x.metin))));
}

function renderGauges(){
  const r = scct();
  $("#riskNum").textContent = r.score;
  $("#needle").style.transform = `rotate(${-90 + r.score * 1.8}deg)`;
  $("#weather").textContent = weatherOf(r.score)[0];
  [["Guven", state.guven], ["Yayilim", state.yayilim], ["Moral", state.moral]].forEach(([k, v]) => { $("#m" + k).textContent = v; $("#b" + k).style.width = v + "%"; });
  const pill = $("#clusterPill"); pill.dataset.c = r.kume; pill.textContent = CLUSTERS[r.kume].ad;
  const wl = $("#whyList"); wl.textContent = ""; r.why.forEach(t => wl.append(el("li", {text: t})));
  $("#stratName").textContent = STRATS[r.eff].ad;
  $("#stratText").textContent = STRATS[r.eff].metin;
}

/* Seçeneklerin sırası her aşamada sabit ama karışık olsun (doğru yol hep ilk sırada olmasın) */
function sira(i){ const n = state.scen.asamalar[i].op.length; const k = (hash(state.scen.id + i) * n) | 0; return [...Array(n).keys()].map(j => (j + k) % n); }

function renderAsama(){
  const s = state.scen, i = state.asama, a = s.asamalar[i];
  const ol = $("#asamaList"); ol.textContent = "";
  s.asamalar.forEach((x, j) => {
    let d = j === i && !state.bitti ? "aktif" : "";
    if (j < state.secimler.length) d = x.op[state.secimler[j]].best ? "iyi" : (x.op[state.secimler[j]].e[0] < -10 ? "kotu" : "orta");
    ol.append(el("li", {"data-s": d}, el("b", {text: String(j + 1).padStart(2, "0")}), el("span", {text: x.b})));
  });
  $("#kEyebrow").textContent = `Aşama ${i + 1} / ${s.asamalar.length} · ${a.b}`;
  $("#kBaslik").textContent = a.b;
  $("#kDurum").textContent = a.d;
  $("#kSoru").textContent = a.soru;
  const box = $("#kSecenek"); box.textContent = "";
  const secili = state.cevaplandi ? state.secimler[i] : -1;
  const ks = $("#kSahip");
  ks.hidden = !takimMi();
  if (takimMi()){ const k = sozSahibi(); ks.textContent = `Bu aşamanın karar sahibi: ${kisi(k)}. Seçenekler masada tartışıldıktan sonra son söz bu koltukta.`; }
  $("#kilitRow").hidden = !takimMi() || state.cevaplandi;
  $("#kilitBtn").disabled = state.secili < 0;
  $("#kilitNot").textContent = state.secili < 0 ? "Seçenekler masada tartışıldıktan sonra biri işaretleniyor." : "Karar kesinleşene kadar seçim değiştirilebilir.";
  $("#kisayol").textContent = state.cevaplandi ? "Klavye kısayolu: Enter, sonraki adım" : takimMi() ? "Klavye kısayolları: A, B, C seçim · Enter karar" : "Klavye kısayolları: A, B, C seçim";
  sira(i).forEach((oi, pos) => {
    const o = a.op[oi];
    const b = el("button", {type: "button", class: "secenek"}, el("b", {text: "ABC"[pos]}), el("span", {text: o.m}));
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
    const o = a.op[secili];
    const sb = $("#sBaslik"); sb.dataset.r = o.best ? "iyi" : "kotu";
    sb.textContent = o.best ? "Etkili bir karar." : "Bu karar krizi büyüttü.";
    $("#sMetin").textContent = o.s;
    const dl = $("#sDelta"); dl.textContent = "";
    [["Güven", o.e[0], 1], ["Yayılım", o.e[1], -1], ["Moral", o.e[2], 1]].forEach(([ad, v, yon]) => {
      if (!v) return;
      dl.append(el("span", {"data-p": String(v * yon > 0 ? 1 : 0), text: `${ad} ${v > 0 ? "+" : ""}${v}`}));
    });
    if (a.k) dl.append(el("span", {"data-p": "0", text: "Kriz türü: " + CLUSTERS[a.k].ad}));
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
  renderAll();
  $("#kSonuc").scrollIntoView({behavior: reduceMotion ? "auto" : "smooth", block: "nearest"});
}
function ilerle(){
  if (!state.cevaplandi) return;
  if (state.asama >= state.scen.asamalar.length - 1){ state.bitti = true; goStep("plan"); return; }
  state.asama++; state.cevaplandi = false; state.secili = -1;
  renderAll();
  (takimMi() ? $("#masaBand") : $("#karar")).scrollIntoView({behavior: reduceMotion ? "auto" : "smooth", block: "start"});
  haberVer(state.asama);
}

function renderAll(){ if (takimMi()) renderMasa($("#masaBand"), false); $("#masaBand").hidden = !takimMi(); renderAsama(); renderFeed(); renderGauges(); renderTicker(); if (reduceMotion) drawRadar(performance.now()); }

function baslangic(){
  const rep = $("#rep").value, hist = $("#hist").checked;
  state.guven = 55 + (rep === "iyi" ? 10 : rep === "zayif" ? -10 : 0) - (hist ? 5 : 0);
  state.yayilim = 25; state.moral = 60;
}
function reset(){
  state.asama = 0; state.secimler = []; state.cevaplandi = false; state.secili = -1; state.bitti = false; toastTemizle(); state.kume = state.scen.kume; state.lastPlan = null;
  baslangic();
  shown = new Set(); radar.born = new Map();
  $("#planOut").hidden = true; $("#stamp").classList.remove("on");
  setStatus("");
  renderAll();
}
function selectScen(id){
  const s = SCENARIOS.find(x => x.id === id); if (!s) return;
  state.scen = s;
  $("#kurumAd").textContent = s.kurum; $("#scenEyebrow").textContent = s.baslik + " · " + s.sektor;
  $("#scenSummary").textContent = s.ozet;
  $("#scenIlham").textContent = "Kurum adının kaynağı: " + s.ilham;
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
  lines.push("", "Kriz Masası · İKÇÜ Halkla İlişkiler ve Reklamcılık · Senaryo kurgusaldır.");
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
function renderMasa(box, edit){
  box.textContent = "";
  const aktif = !edit && sozSahibi();
  const koltuk = (k, yer) => {
    const d = el("div", {class: "koltuk " + yer, "data-k": k, "data-aktif": aktif === k ? "1" : "0"});
    const av = el("span", {class: "av-k", "aria-hidden": "true", text: basHarf(isimOf(k) || unvanOf(k))});
    if (edit){
      const u = el("input", {class: "u", type: "text", maxlength: "40", value: unvanOf(k), "aria-label": "Koltuk unvanı"});
      const i = el("input", {class: "i", type: "text", maxlength: "40", value: isimOf(k), placeholder: "Ad soyad", "aria-label": unvanOf(k) + " koltuğundaki kişi"});
      u.oninput = () => { const v = u.value.trim(); if (v && v !== (k === "uzm" ? state.scen.uzman : SEATS[k])) takim.unvan[k] = v; else delete takim.unvan[k]; i.setAttribute("aria-label", unvanOf(k) + " koltuğundaki kişi"); saveTakim(); };
      i.oninput = () => { takim.isim[k] = i.value; av.textContent = basHarf(i.value.trim() || unvanOf(k)); saveTakim(); };
      d.append(av, u, i);
    } else {
      d.append(av, el("small", {text: unvanOf(k)}), el("b", {class: isimOf(k) ? "" : "bos", text: isimOf(k) || "Boş koltuk"}));
      if (aktif === k) d.append(el("span", {class: "soz", text: "SÖZ SENDE"}));
    }
    return d;
  };
  UST.forEach(k => box.append(koltuk(k, "ust")));
  const y = el("div", {class: "masa-yuzey"});
  if (edit) y.append(el("div", {}, el("span", {class: "eyebrow", text: state.scen.baslik}), el("strong", {text: state.scen.kurum}), el("small", {text: "Kriz masası · 8 koltuk"})));
  else y.append(el("div", {}, el("span", {class: "eyebrow", text: (takim.ad || "Kriz masası") + " · Aşama " + (state.asama + 1) + " / " + state.scen.asamalar.length}),
    el("strong", {text: state.scen.asamalar[state.asama].b}), el("span", {class: "soz-ok"}, el("i"), document.createTextNode("Söz: " + kisi(aktif)))));
  box.append(y);
  ALT.forEach(k => box.append(koltuk(k, "alt")));
}

/* ---------------- Son dakika: bildirimler ve flaş haber ---------------- */
let toastTimers = [];
function toastTemizle(){ toastTimers.forEach(clearTimeout); toastTimers = []; const t = $("#toasts"); if (t) t.textContent = ""; }
function toastGoster(x, gecikme){
  toastTimers.push(setTimeout(() => {
    if (step !== "yonet" || currentTab !== "masa") return;
    const ch = chOf(x.kanal);
    const t = el("div", {class: "toast", style: `--c:${ch.c}`, role: "status"},
      el("span", {class: "av", style: `background:${ch.c}`, text: ch.ab}),
      el("div", {}, el("small", {}, el("b", {text: "YENİ"}), document.createTextNode(`${x.kaynak} · ${x.kanal}`)), el("p", {text: x.metin})));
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
  $("#flashTitle").textContent = a.b === "Yeni gelişme" ? "Yeni gelişme" : a.b;
  $("#flashText").textContent = a.d;
  const post = $("#flashPost"); post.textContent = "";
  if (x){
    const ch = chOf(x.kanal);
    post.append(el("div", {class: "row"}, el("span", {class: "av", style: `background:${ch.c}`, text: ch.ab}), el("div", {class: "who"}, el("b", {text: x.kaynak}), el("small", {text: x.kanal}))),
      el("p", {text: x.metin}), x.erisim ? el("small", {text: fmtNum(x.erisim) + " kişi gördü"}) : null);
  }
  $("#flashBtn").textContent = "Devam";
  f.hidden = false;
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
    g.append(el("article", {class: "vaka"},
      el("header", {}, el("div", {}, el("span", {class: "eyebrow", style: "color:var(--muted)", text: v.tarih + " · " + v.kategori}), el("h3", {text: v.marka})),
        el("div", {class: "meta"}, el("span", {class: v.ulke === "Türkiye" ? "tr" : "dunya", text: v.ulke === "Türkiye" ? "Türkiye" : v.yer}), el("span", {class: "pill", "data-c": v.scct, text: CLUSTERS[v.scct].ad}))),
      dl, el("p", {class: "ders-v"}, el("b", {text: "Ders: "}), document.createTextNode(v.ders)), kay));
  });
}

/* ---------------- Açılış: yayılan paylaşım ağı ---------------- */
const net = {cv: null, ctx: null, w: 0, h: 0, dpr: 1, nodes: [], edges: [], adj: [], next: 0, visible: true, col: {}};
const HUBS = ["X", "TikTok", "Haber", "Instagram", "LinkedIn", "TV", "WhatsApp"];
function netColors(){
  const cs = getComputedStyle(document.documentElement);
  ["--violet", "--sun", "--muted", "--line", "--ink", "--surface"].forEach(k => net.col[k] = cs.getPropertyValue(k).trim());
}
function netBuild(){
  if (!net.cv) return;
  const r = net.cv.getBoundingClientRect(); if (!r.width) return;
  net.dpr = Math.min(2, window.devicePixelRatio || 1); net.w = r.width; net.h = r.height;
  net.cv.width = Math.round(r.width * net.dpr); net.cv.height = Math.round(r.height * net.dpr);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = Math.max(28, Math.min(95, Math.round(net.w * net.h / 9500)));
  net.nodes = Array.from({length: n}, (_, i) => ({x: rnd() * net.w, y: rnd() * net.h, ph: rnd() * 6.28, sp: .4 + rnd() * .6, hub: i < HUBS.length ? HUBS[i] : null, lit: -1, hop: 0}));
  net.edges = []; net.adj = net.nodes.map(() => []);
  net.nodes.forEach((a, i) => {
    const near = net.nodes.map((b, j) => [j, (a.x - b.x) ** 2 + (a.y - b.y) ** 2]).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 3);
    near.forEach(([j]) => { if (!net.adj[i].includes(j)){ net.adj[i].push(j); net.adj[j].push(i); net.edges.push([i, j]); } });
  });
  net.next = 0;
}
function netIgnite(now){
  if (!net.nodes.length) return;
  const right = net.nodes.map((nd, i) => i).filter(i => net.nodes[i].x > net.w * .45);
  const pool = right.length ? right : net.nodes.map((_, i) => i);
  const src = pool[Math.floor(Math.random() * pool.length)];
  net.nodes.forEach(nd => { nd.lit = -1; nd.hop = 0; });
  const q = [src]; net.nodes[src].lit = now;
  while (q.length){
    const i = q.shift();
    net.adj[i].forEach(j => { if (net.nodes[j].lit < 0){ net.nodes[j].hop = net.nodes[i].hop + 1; net.nodes[j].lit = net.nodes[i].lit + 260 + Math.random() * 260; q.push(j); } });
  }
  net.next = now + 6500;
}
function netPos(nd, now){ const t = reduceMotion ? 0 : now / 1000 * nd.sp; return [nd.x + Math.cos(nd.ph + t) * 6, nd.y + Math.sin(nd.ph + t * 1.3) * 6]; }
function netDraw(now){
  const {ctx, w, h, dpr, col} = net; if (!ctx || !w) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  if (!reduceMotion && now > net.next) netIgnite(now);
  const P = net.nodes.map(nd => netPos(nd, now));
  const fadeL = x => w < 900 ? .35 : Math.min(1, .15 + Math.max(0, (x - w * .3) / (w * .45)));
  const lit = nd => { if (nd.lit < 0 || now < nd.lit) return 0; const a = now - nd.lit; return a < 2600 ? 1 - a / 2600 : 0; };
  ctx.lineWidth = 1;
  net.edges.forEach(([i, j]) => {
    const a = net.nodes[i], b = net.nodes[j], f = Math.min(fadeL(P[i][0]), fadeL(P[j][0]));
    ctx.strokeStyle = col["--line"]; ctx.globalAlpha = .9 * f;
    ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke();
    if (a.lit >= 0 && b.lit >= 0){
      const [s, e] = a.lit < b.lit ? [i, j] : [j, i];
      if (now > net.nodes[s].lit){
        const span = Math.max(1, net.nodes[e].lit - net.nodes[s].lit), p = Math.min(1, (now - net.nodes[s].lit) / span), fade = lit(net.nodes[e]) || (p < 1 ? 1 : 0);
        if (fade > 0){
          ctx.strokeStyle = net.nodes[s].hop < 2 ? col["--violet"] : col["--sun"]; ctx.globalAlpha = fade * f; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(P[s][0], P[s][1]); ctx.lineTo(P[s][0] + (P[e][0] - P[s][0]) * p, P[s][1] + (P[e][1] - P[s][1]) * p); ctx.stroke(); ctx.lineWidth = 1;
        }
      }
    }
  });
  net.nodes.forEach((nd, i) => {
    const [x, y] = P[i], f = fadeL(x), k = lit(nd);
    const hot = nd.hop < 2 ? col["--violet"] : col["--sun"];
    ctx.globalAlpha = f;
    if (k > 0){
      const age = now - nd.lit;
      if (age < 900){ ctx.strokeStyle = hot; ctx.globalAlpha = f * (1 - age / 900); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 4 + age / 900 * 22, 0, 6.283); ctx.stroke(); ctx.lineWidth = 1; ctx.globalAlpha = f; }
      ctx.fillStyle = hot; ctx.beginPath(); ctx.arc(x, y, nd.hub ? 6 + k * 3 : 3 + k * 2.5, 0, 6.283); ctx.fill();
    } else {
      ctx.fillStyle = col["--line"]; ctx.beginPath(); ctx.arc(x, y, nd.hub ? 5 : 2.6, 0, 6.283); ctx.fill();
    }
    if (nd.hub && f > .5){
      ctx.font = "700 11px 'JetBrains Mono', monospace"; const tw = ctx.measureText(nd.hub).width;
      ctx.globalAlpha = f * (k > 0 ? 1 : .55);
      ctx.fillStyle = k > 0 ? hot : col["--surface"]; ctx.strokeStyle = k > 0 ? hot : col["--line"];
      const bx = x + 9, by = y - 20, bw = tw + 14, bh = 20;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 6); else ctx.rect(bx, by, bw, bh); ctx.fill(); ctx.stroke();
      ctx.fillStyle = k > 0 ? (nd.hop < 2 ? "#fff" : "#26221f") : col["--muted"]; ctx.textBaseline = "middle"; ctx.textAlign = "left";
      ctx.fillText(nd.hub, bx + 7, by + bh / 2 + 1);
    }
  });
  ctx.globalAlpha = 1;
}
function netLoop(now){ if (net.visible && !$("#opening").hidden) netDraw(now); requestAnimationFrame(netLoop); }

/* ---------------- Sekmeler ---------------- */
let currentTab = "masa";
function setTab(t, scroll){
  if (!["masa", "gercek", "promptlar", "rehber"].includes(t)) t = "masa";
  currentTab = t;
  document.querySelectorAll("[data-view]").forEach(s => s.hidden = s.dataset.view !== t);
  document.querySelectorAll(".tabs a").forEach(a => { if (a.dataset.tab === t) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  $("#opening").hidden = !(t === "masa" && step === "secim");
  if (t === "masa") requestAnimationFrame(() => { sizeRadar(); drawRadar(performance.now()); netBuild(); });
  if (scroll) window.scrollTo({top: 0, behavior: "auto"});
}
function showTab(){ setTab(location.hash.slice(1)); }
document.querySelectorAll('a[href^="#"]').forEach(a => {
  const t = a.getAttribute("href").slice(1);
  if (!["masa", "gercek", "promptlar", "rehber"].includes(t) || a.id === "startCta") return;
  a.addEventListener("click", e => { e.preventDefault(); setTab(t, true); try { history.replaceState(null, "", "#" + t); } catch {} });
});

document.querySelectorAll(".steps button").forEach(b => b.onclick = () => goStep(b.dataset.step));
document.querySelectorAll("[data-goto]").forEach(b => b.onclick = () => goStep(b.dataset.goto));
$("#nextBtn").onclick = ilerle;
$("#kilitBtn").onclick = () => { if (state.secili >= 0) sec(state.secili); };
$("#flashBtn").onclick = () => flasKapat && flasKapat();
$("#flash").addEventListener("click", e => { if (e.target.id === "flash" && flasKapat) flasKapat(); });
$("#masaBasla").onclick = () => { takim.ad = $("#takimAd").value.trim(); saveTakim(); masaKurulumu(); };
$("#takimAd").oninput = e => { takim.ad = e.target.value.trim(); saveTakim(); };
function modSec(m){
  state.mod = m; store.set("mod", m);
  document.body.classList.toggle("takim", m === "takim");
  document.querySelectorAll(".mod").forEach(b => b.setAttribute("aria-checked", String(b.dataset.mod === m)));
  renderScenList();
  if (chosen && step !== "secim"){ goStep("secim"); }
}
document.querySelectorAll(".mod").forEach(b => {
  b.onclick = () => modSec(b.dataset.mod);
  b.onkeydown = e => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)){ e.preventDefault(); const o = b.dataset.mod === "takim" ? "bireysel" : "takim"; modSec(o); document.querySelector(`.mod[data-mod="${o}"]`).focus(); } };
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && flasKapat){ flasKapat(); return; }
  if (currentTab !== "masa" || step !== "yonet" || !$("#flash").hidden || !$("#setup").hidden) return;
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
$("#resetBtn").onclick = reset;
$("#rep").onchange = () => { if (!state.secimler.length) baslangic(); renderGauges(); }; $("#hist").onchange = () => { if (!state.secimler.length) baslangic(); renderGauges(); };
document.querySelectorAll("#draftToggle button").forEach(b => b.onclick = () => { state.view = b.dataset.v; renderStatement(); });
$("#approve").addEventListener("change", updateApprove);
$("#copyStatement").onclick = e => state.lastPlan && copy(state.lastPlan.ilk_aciklama, e.currentTarget);
$("#copyPlan").onclick = e => state.lastPlan && copy(planText(state.lastPlan), e.currentTarget);
$("#pdfBtn").onclick = makePdf;
window.addEventListener("hashchange", showTab);
window.addEventListener("resize", () => { sizeRadar(); drawRadar(performance.now()); netBuild(); netDraw(performance.now()); });
$("#startCta").onclick = e => { e.preventDefault(); setTab("masa"); goStep("secim"); requestAnimationFrame(() => $("#v-masa").scrollIntoView({behavior: reduceMotion ? "auto" : "smooth", block: "start"})); };
new MutationObserver(() => { readColors(); netColors(); drawRadar(performance.now()); }).observe(document.documentElement, {attributes: true, attributeFilter: ["data-theme"]});

/* ---------------- Başlangıç ---------------- */
radar.cv = $("#radar"); radar.ctx = radar.cv.getContext("2d"); readColors();
state.mod = store.get("mod", "bireysel") === "takim" ? "takim" : "bireysel";
document.body.classList.toggle("takim", takimMi());
document.querySelectorAll(".mod").forEach(b => b.setAttribute("aria-checked", String(b.dataset.mod === state.mod)));
$("#takimAd").value = takim.ad || "";
renderScenList(); renderBrifler(); renderPrompts(); renderGercek(); selectScen(SCENARIOS[0].id); showTab(); goStep("secim");
sizeRadar();
if (reduceMotion) drawRadar(performance.now()); else requestAnimationFrame(radarLoop);
document.fonts?.ready.then(() => drawRadar(performance.now()));
net.cv = $("#net"); net.ctx = net.cv.getContext("2d"); netColors(); netBuild();
new IntersectionObserver(es => { net.visible = es[0].isIntersecting; }).observe($("#opening"));
if (reduceMotion){ netIgnite(performance.now() - 1200); netDraw(performance.now()); } else { netIgnite(performance.now()); requestAnimationFrame(netLoop); }


(async () => {
  try { if (window.claude?.use) downloads = await claude.use("downloads"); } catch { downloads = null; }
  updateApprove();
})();
