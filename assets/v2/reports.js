/* Report builder. One model (a list of blocks) is drawn on the page,
   printed to PDF and written to Word, so all three say the same. */
(async () => {
"use strict";
const V = window.V2, OE = window.OE, {x} = V, esc = OE.esc, $ = i => document.getElementById(i), M = OE.meta;
V.add({
  h: ["Hisobot tayyorlaş", "Ҳисобот тайёрлаш", "Esabat tayarlaw", "Создать отчёт", "Make a report"],
  type: ["Hisobot turi", "Ҳисобот тури", "Esabat túri", "Вид отчёта", "Report type"],
  brief: ["Qisqa maʼlumotnoma", "Қисқа маълумотнома", "Qısqa maǵlıwmatnama", "Краткая справка", "Brief factsheet"],
  full: ["Töliq hisobot", "Тўлиқ ҳисобот", "Tolıq esabat", "Полный отчёт", "Full report"],
  compare_r: ["Taqqosloviy hisobot", "Таққословий ҳисобот", "Salıstırmalı esabat", "Сравнительный отчёт", "Comparative report"],
  brief_t: ["Bir hudud, asosiy körsatkiçlar", "Бир ҳудуд, асосий кўрсаткичлар", "Bir aymaq, tiykarǵı kórsetkishler", "Одна территория, главные показатели", "One territory, key indicators"],
  full_t: ["Bir hudud, barça körsatkiçlar", "Бир ҳудуд, барча кўрсаткичлар", "Bir aymaq, barlıq kórsetkishler", "Одна территория, все показатели", "One territory, all indicators"],
  comp_t: ["Bir darajadagi 2–6 hudud", "Бир даражадаги 2–6 ҳудуд", "Bir dárejedegi 2–6 aymaq", "От 2 до 6 территорий одного уровня", "2 to 6 territories of one level"],
  terrs: ["Hududlar", "Ҳудудлар", "Aymaqlar", "Территории", "Territories"], add: ["Tuman yoki viloyat qöşiş", "Туман ёки вилоят қўшиш", "Rayon yamasa wálayat qosıw", "Добавить район или регион", "Add a district or region"],
  pick1: ["Hududni tanlang", "Ҳудудни танланг", "Aymaqtı tańlań", "Выберите территорию", "Choose a territory"],
  need2: ["Taqqoslaş uçun kamida ikkita hudud qöşing.", "Таққослаш учун камида иккита ҳудуд қўшинг.", "Salıstırıw ushın keminde eki aymaq qosıń.", "Для сравнения добавьте не менее двух территорий.", "Add at least two territories to compare."],
  themes: ["Mavzular", "Мавзулар", "Temalar", "Темы", "Themes"], needt: ["Kamida bitta mavzuni belgilang.", "Камида битта мавзуни белгиланг.", "Keminde bir temanı belgileń.", "Отметьте хотя бы одну тему.", "Tick at least one theme."],
  period: ["Yillik körsatkiçlar davri", "Йиллик кўрсаткичлар даври", "Jıllıq kórsetkishler dáwiri", "Период для годовых показателей", "Period for annual indicators"],
  from: ["Yildan", "Йилдан", "Jıldan", "С года", "From year"], to: ["Yilgaça", "Йилгача", "Jılǵa shekem", "По год", "To year"],
  word: ["Word (.docx)", "Word (.docx)", "Word (.docx)", "Word (.docx)", "Word (.docx)"], pdf: ["PDF yoki çop etiş", "PDF ёки чоп этиш", "PDF yamasa basıp shıǵarıw", "PDF или печать", "PDF or print"], xl: ["Jadvallar (Excel)", "Жадваллар (Excel)", "Kesteler (Excel)", "Таблицы (Excel)", "Tables (Excel)"],
  busy: ["Tayyorlanmoqda…", "Тайёрланмоқда…", "Tayarlanbaqta…", "Готовится…", "Preparing…"],
  ti_b: ["{n}: ekologik maʼlumotnoma", "{n}: экологик маълумотнома", "{n}: ekologiyalıq maǵlıwmatnama", "{n}: экологическая справка", "{n}: environmental factsheet"],
  ti_f: ["{n}: atrof-muhit hisoboti", "{n}: атроф-муҳит ҳисоботи", "{n}: qorshaǵan ortalıq esabatı", "{n}: отчёт об окружающей среде", "{n}: environmental report"],
  ti_c: ["Atrof-muhit: hududlar taqqoslovi", "Атроф-муҳит: ҳудудлар таққослови", "Qorshaǵan ortalıq: aymaqlar salıstırıwı", "Окружающая среда: сравнение территорий", "Environment: comparison of territories"],
  made: ["EcoAtlas {v}, {d}. Yillik körsatkiçlar davri: {p}.", "EcoAtlas {v}, {d}. Йиллик кўрсаткичлар даври: {p}.", "EcoAtlas {v}, {d}. Jıllıq kórsetkishler dáwiri: {p}.", "EcoAtlas {v}, {d}. Период годовых показателей: {p}.", "EcoAtlas {v}, {d}. Period of annual indicators: {p}."],
  allyrs: ["barça mavjud yillar", "барча мавжуд йиллар", "barlıq bar jıllar", "все доступные годы", "all available years"],
  where: ["Hudud joylaşuvi", "Ҳудуд жойлашуви", "Aymaqtıń jaylasıwı", "Расположение", "Location"], basics: ["Umumiy maʼlumot", "Умумий маълумот", "Ulıwma maǵlıwmat", "Общие сведения", "Basic facts"],
  key: ["Asosiy körsatkiçlar", "Асосий кўрсаткичлар", "Tiykarǵı kórsetkishler", "Основные показатели", "Key indicators"],
  place: ["Örni", "Ўрни", "Ornı", "Место", "Rank"], per: ["Davr", "Давр", "Dáwir", "Период", "Period"],
  chg: ["Yillar davomida özgariş", "Йиллар давомида ўзгариш", "Jıllar dawamındaǵı ózgeris", "Изменения по годам", "Change over time"], chg1: ["Özgariş", "Ўзгариш", "Ózgeris", "Изменение", "Change"], test: ["Trend", "Тренд", "Trend", "Тренд", "Trend"], yrs: ["Yillar", "Йиллар", "Jıllar", "Годы", "Years"],
  inside: ["{t}, viloyat tumanlari böyiça", "{t}, вилоят туманлари бўйича", "{t}, wálayat rayonları boyınsha", "{t} по районам региона", "{t} by district of the region"],
  src: ["Manbalar", "Манбалар", "Derekler", "Источники", "Sources"], how: ["Qanday öqiladi", "Қандай ўқилади", "Qalay oqıladı", "Как читать", "How to read this report"],
  n_rank: ["Örin: 1 — eng yuqori qiymat. Bu baho emas: yuqori qiymat ayrim körsatkiçlarda yaxşi, ayrimlarida yomon.", "Ўрин: 1 — энг юқори қиймат. Бу баҳо эмас: юқори қиймат айрим кўрсаткичларда яхши, айримларида ёмон.", "Orın: 1 — eń joqarı mánis. Bul baha emes: joqarı mánis ayırım kórsetkishlerde jaqsı, ayırımlarında jaman.", "Место: 1 — самое высокое значение. Это не оценка: высокое значение может быть и хорошим, и плохим.", "Rank 1 is the highest value. It is not a grade: a high value is good for some indicators and bad for others."],
  n_reg: ["Viloyat qiymati, agar rasmiy eʼlon qilinmagan bölsa, tumanlar medianasi; aholi va maydon uçun — yiğindi.", "Вилоят қиймати, агар расмий эълон қилинмаган бўлса, туманлар медианаси; аҳоли ва майдон учун — йиғинди.", "Wálayat mánisi, eger rásmiy járiyalanbaǵan bolsa, rayonlar medianası; xalıq hám maydan ushın — jıyındı.", "Значение региона, если оно не публикуется, — медиана районов; для населения и площади — сумма.", "Where no regional value is published, a region is shown by the median of its districts; population and area are totals."],
  n_star: ["* Viloyat qiymati, tumanniki emas.", "* Вилоят қиймати, туманники эмас.", "* Wálayat mánisi, rayondiki emes.", "* Значение региона, а не района.", "* Value of the region, not of the district."],
  n_none: ["«—» maʼlumot yöqligini bildiradi, nolni emas.", "«—» маълумот йўқлигини билдиради, нолни эмас.", "«—» maǵlıwmat joqlıǵın bildiredi, noldi emes.", "«—» означает отсутствие данных, а не ноль.", "“—” means no data, not zero."],
  n_mod: ["Köpgina qiymatlar sunʼiy yöldoş yoki model bahosi, yerdagi ölçov emas. Har bir körsatkiç turi jadvalda yozilgan.", "Кўпгина қийматлар сунъий йўлдош ёки модель баҳоси, ердаги ўлчов эмас. Ҳар бир кўрсаткич тури жадвалда ёзилган.", "Kóp mánisler jasalma joldas yamasa model bahası, jerdegi ólshew emes. Hár bir kórsetkish túri kestede jazılǵan.", "Многие значения — спутниковые или модельные оценки, а не наземные измерения. Вид данных указан в таблицах.", "Many values are satellite or model estimates, not ground measurements. The tables name the type of each."],
  n_out: ["Tanlangan davrda qiymati yöq: {l}.", "Танланган даврда қиймати йўқ: {l}.", "Tańlanǵan dáwirde mánisi joq: {l}.", "Нет значений за выбранный период: {l}.", "No values in the chosen period: {l}."],
  medline: ["Mamlakat medianasi", "Мамлакат медианаси", "Mámleket medianası", "Медиана страны", "National median"], page: ["Bet", "Бет", "Bet", "Стр.", "Page"],
  long: ["Interaktiv tahliliy hisobot", "Интерактив таҳлилий ҳисобот", "Interaktiv analitikalıq esabat", "Интерактивный аналитический отчёт", "Interactive analytical report"],
  masl: ["m", "м", "m", "м", "m"], f_src: ["Töliq manbalar va litsenziyalar", "Тўлиқ манбалар ва лицензиялар", "Tolıq derekler hám licenziyalar", "Полные источники и лицензии", "Full sources and licences"],
  licence: ["Litsenziya", "Лицензия", "Licenziya", "Лицензия", "Licence"], file: ["hisobot", "hisobot", "esabat", "otchet", "report"],
});
await V.start(); V.chrome("nav_terr"); document.title = x("h") + " | EcoAtlas";
const BRIEF = ["pm25_exposure_population_weighted", "cams_dust_concentration_mean_annual_point", "summer_lst_population_weighted", "chelsa_temperature_july_1981_2010", "chelsa_temperature_january_1981_2010", "era5_precipitation_normal_1991_2020_point", "climatic_water_deficit", "baseline_water_stress", "surface_water_permanent_share", "soil_salinity_share_ece_gt4", "soc_stock_0_30cm", "vegetation_fraction_sentinel", "tree_cover_ge30_share_2000", "flood_hazard_undefended_100y_area_share", "landslide_susceptibility_high_share"];
const q = new URLSearchParams(location.search), TH = V.THEMES.map(t => t.id), MAX = 6;
const S = {type: ["full", "compare"].includes(q.get("type")) ? q.get("type") : "brief", t: [...new Set((q.get("t") || "1703").split(",").filter(c => /^17\d{2}(\d{3})?$/.test(c)).map(V.groupOf).filter(Boolean))], th: new Set((q.get("themes") || "").split(",").filter(i => TH.includes(i))), a: q.get("from") || "", b: q.get("to") || ""};
if (!S.t.length) S.t = ["1703"]; if (!S.th.size) TH.forEach(i => S.th.add(i)); S.t = S.t.filter(c => (c.length === 4) === (S.t[0].length === 4)).slice(0, MAX);
if (S.type !== "compare") S.t = S.t.slice(0, 1);
const D = {}, need = ids => Promise.all(ids.filter(i => !D[i]).map(async i => { D[i] = await OE.series(i); }));
const mapped = V.THEMES.flatMap(t => t.fam.flatMap(f => f.ids)).filter(i => !V.isNational(M(i)));
$("app").innerHTML = `<aside class="ctl rb"><h1>${x("h")}</h1><fieldset><legend>${x("type")}</legend>${[["brief", "brief", "brief_t"], ["full", "full", "full_t"], ["compare", "compare_r", "comp_t"]].map(([k, l, d]) => `<label class="ty"><input type="radio" name="ty" value="${k}"${S.type === k ? " checked" : ""}><span>${x(l)}<small>${x(d)}</small></span></label>`).join("")}</fieldset>
<fieldset><legend>${x("terrs")}</legend><ul class="chips2" id="chips"></ul>${V.searchBox("tf", x("add"))}</fieldset>
<fieldset><legend>${x("themes")}</legend><div class="cks">${TH.map(i => `<label class="ck"><input type="checkbox" name="th" value="${i}"${S.th.has(i) ? " checked" : ""}><span>${x("t_" + i)}</span></label>`).join("")}</div></fieldset>
<fieldset><legend>${x("period")}</legend><div class="yy"><label>${x("from")}<select class="sel-in" id="a"></select></label><label>${x("to")}<select class="sel-in" id="b"></select></label></div></fieldset></aside>
<section class="main"><div class="xp"><span class="soft" id="st" role="status"></span><div class="btns"><button class="go" id="w">${x("word")}</button><button class="go" id="p">${x("pdf")}</button><button class="go" id="e">${x("xl")}</button><a id="long"></a></div></div><article class="paper" id="doc"></article></section>`;

/* ---------- values ---------- */
const inP = y => (!lo() || y >= lo()) && (!hi() || y <= hi()), lo = () => S.a && S.b && S.a > S.b ? S.b : S.a, hi = () => S.a && S.b && S.a > S.b ? S.a : S.b;
const ys = m => V.yearsOf(D[m.id]), win = m => ys(m).filter(inP), annual = m => ys(m).length > 1;
/* undefined: an annual indicator without values in the period */
const yOf = m => annual(m) ? (win(m).length ? win(m)[win(m).length - 1] : undefined) : null;
const value = (c, m, y) => c.length === 4 ? V.regionValue(m, D[m.id], c, y) : V.isRegional(m) ? {v: V.at(D[m.id], c.slice(0, 4), y), how: "region_val"} : {v: OE.groupValues(m, D[m.id], y || null).get(c) ?? null, how: ""};
const level = () => S.t[0].length === 4 ? "r" : "d", pts = (c, m) => OE.isCategorical(m) ? [] : win(m).map(y => [y, value(c, m, y).v]).filter(p => p[1] != null);
const national = (m, y) => { if (OE.isCategorical(m) || V.isSum(m)) return null; const a = [...V.valuesFor(m, D[m.id], V.isRegional(m) ? "r" : "d", y).values()]; return a.length ? V.median(a) : null; };
const rank = (c, m, y, v) => { if (v == null || OE.isCategorical(m) || m.rankable === false || (V.isRegional(m) && c.length > 4)) return "—"; const a = [...V.valuesFor(m, D[m.id], level(), y).values()]; return `${a.filter(b => b > v).length + 1} / ${a.length}`; };
const star = r => r.how === "region_val" && r.v != null ? "*" : "", per = (m, y) => V.periodKind(m, y || ""), name = m => OE.indLabel(m) + (V.unitOf(m) ? ", " + V.unitOf(m) : ""), sh = c => V.listName(c);

/* ---------- figures ---------- */
const svgT = (px, py, s, t, more = "") => `<text x="${px}" y="${py}" font-size="${s}" fill="#24332b" ${more}>${esc(t)}</text>`;
const wrapSvg = (w, h, b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial,'Noto Sans',sans-serif"><rect width="${w}" height="${h}" fill="#fff"/>${b}</svg>`;
function locator() {
  const lv = level(), keys = lv === "r" ? V.regions() : OE.geo().features.map(f => f.properties.map_group), W = 1000, H = 610;
  /* Districts of one region are shown on that region's sheet. */
  const one = lv === "d" && new Set(S.t.map(c => c.slice(0, 4))).size === 1 ? {region: S.t[0].slice(0, 4)} : {};
  const body = V.sheetSvg({vals: new Map(keys.map(k => [k, S.t.indexOf(k)])), scale: {of: v => v < 0 ? "#edf1ea" : V.COL[v]}, level: lv, sel: null, fmt: String}, W, H, one);
  let k = "", px = 30; const many = S.t.length > 1; if (many) S.t.forEach((c, i) => { const l = sh(c); k += `<rect x="${px}" y="${H + 10}" width="22" height="14" fill="${V.COL[i]}"/>` + svgT(px + 30, H + 23, 18, l); px += 60 + l.length * 10; });
  return {svg: wrapSvg(W, H + (many ? 36 : 0), `<svg width="${W}" height="${H}">${body}</svg>${k}`), w: W, h: H + (many ? 36 : 0)};
}
function chart(m) {
  const W = 1000, H = 380, L = 84, R = 20, Tp = 16, B = 78, yy = win(m), sr = S.t.map((c, i) => ({n: sh(c), c: V.COL[i], p: pts(c, m)}));
  if (!V.isSum(m)) sr.push({n: x("medline"), c: "#7b8a80", d: "7 5", p: yy.map(y => [y, national(m, y)]).filter(p => p[1] != null)});
  const all = sr.flatMap(s => s.p.map(p => p[1])); let a = Math.min(...all), b = Math.max(...all); if (a > 0 && a < b * .5) a = 0; const span = b - a || Math.abs(b) || 1, raw = span / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].find(k => k * mag >= raw) * mag;
  a = Math.floor(a / step) * step; b = Math.ceil(b / step) * step; if (a === b) b = a + step;
  const X = y => L + (W - L - R) * (y - yy[0]) / (yy[yy.length - 1] - yy[0] || 1), Y = v => Tp + (H - Tp - B) * (1 - (v - a) / (b - a)), nf = v => v.toLocaleString(OE.locale(), {maximumFractionDigits: 6}).replace(/^-/, "−");
  let g = ""; for (let v = a, i = 0; v <= b + step / 1e3 && i < 12; v = a + ++i * step) g += `<path d="M${L} ${Y(v)}H${W - R}" stroke="#d5ddd2"/>` + svgT(L - 8, Y(v) + 6, 17, nf(+v.toPrecision(10)), 'text-anchor="end"');
  const ev = Math.ceil(yy.length / 12); yy.forEach((y, i) => { if (i % ev === 0) g += svgT(X(y), H - B + 24, 17, y, 'text-anchor="middle"'); });
  for (const s of sr) g += `<path d="${s.p.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("")}" fill="none" stroke="${s.c}" stroke-width="3"${s.d ? ` stroke-dasharray="${s.d}"` : ""}/>` + (s.d ? "" : s.p.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="${s.c}"/>`).join(""));
  let px = L, ly = H - 24; for (const s of sr) { const w = 58 + s.n.length * 9.5; if (px + w > W) { px = L; ly += 24; } g += `<path d="M${px} ${ly}h28" stroke="${s.c}" stroke-width="4"${s.d ? ` stroke-dasharray="${s.d}"` : ""}/>` + svgT(px + 36, ly + 6, 17, s.n); px += w; }
  return {svg: wrapSvg(W, H + Math.max(0, ly - H + 24), g), w: W, h: H + Math.max(0, ly - H + 24)};
}

/* ---------- the model ---------- */
let data = []; const wide = () => S.type === "compare" && S.t.length > 3;
function model() {
  const T = S.type, cmp = T === "compare", c0 = S.t[0], B = [], add = (k, o) => B.push({k, ...o}), out = [], used = []; let starred = false; data = [];
  const list = V.THEMES.filter(t => S.th.has(t.id)).map(t => ({t, ms: t.fam.flatMap(f => f.ids).filter(i => mapped.includes(i) && (T !== "brief" || BRIEF.includes(i))).map(M).filter(m => T === "brief" ? true : true)}));
  const live = ms => ms.filter(m => { if (yOf(m) === undefined) { out.push(OE.indLabel(m)); return false; } return true; });
  const note = r => { if (star(r)) starred = true; return star(r); };
  const p = lo() || hi() ? `${lo() || "…"}–${hi() || "…"}` : x("allyrs");
  add("h1", {text: cmp ? x("ti_c") : x(T === "full" ? "ti_f" : "ti_b", {n: V.nameOf(c0)})});
  if (cmp) add("p", {runs: [{t: S.t.map(V.nameOf).join(", "), b: 1}]}); else if (level() === "d") add("p", {runs: [{t: OE.regionName(c0.slice(0, 4)), b: 1}]});
  add("note", {text: x("made", {v: OE.BUILD, d: new Date().toISOString().slice(0, 10), p})});
  /* basic facts */
  const F = [["population_context", x("pop")], ["district_area_context", x("area")], ["elevation_mean_copernicus_dem_glo90", x("elev")], ["koppen_geiger_dominant_class_1991_2020", x("f_koppen")]].map(([i, l]) => [M(i), l]);
  const latest = m => annual(m) ? (win(m).pop() || ys(m).pop()) : null, fv = (c, m) => { const r = value(c, m, latest(m)); return r.v == null ? "—" : /^elev/.test(m.id) ? Math.round(r.v).toLocaleString(OE.locale()) : V.fmt(m, r.v); }, un = m => /^elev/.test(m.id) ? x("masl") : V.unitOf(m);
  add("h2", {text: x("basics")});
  if (cmp) add("table", {head: [x("col_ind"), ...S.t.map(sh)], num: [0, ...S.t.map(() => 1)], widths: [3, ...S.t.map(() => 1.6)], rows: F.map(([m, l]) => [`${l}${latest(m) ? ", " + latest(m) : ""}${un(m) ? ", " + un(m) : ""}`, ...S.t.map(c => fv(c, m))])});
  else add("table", {head: [x("col_ind"), x("col_val")], num: [0, 1], widths: [3, 3], rows: F.map(([m, l]) => [`${l}${latest(m) ? ", " + latest(m) : ""}`, `${fv(c0, m)} ${un(m)}`.trim()])});
  add("fig", {...locator(), title: x("where"), alt: x("where") + ": " + S.t.map(V.nameOf).join(", "), share: T === "brief" ? .62 : wide() ? .46 : .85});
  /* what stands out */
  const cand = list.flatMap(g => g.ms).filter(m => yOf(m) !== undefined && m.show_in_profile !== false);
  if (S.t.length === 1 && cand.length) { const g = V.gaps(cand, D, m => value(c0, m, yOf(m)), yOf); if (g.length) { add("h2", {text: x("stands")}); add("list", {items: g.map(a => ({runs: [{t: OE.indLabel(a.m) + ": ", b: 1}, {t: `${V.fmt(a.m, a.r.v)} ${V.unitOf(a.m)}, ${x(a.up ? "above" : "below", {p: a.p})}.`}]}))}); } }
  /* indicator tables */
  const rowsOf = ms => ms.map(m => { const y = yOf(m), med = national(m, y), R = S.t.map(c => value(c, m, y)); used.push(m);
    S.t.forEach((c, i) => data.push([m.id, OE.indLabel(m), c, V.nameOf(c), R[i].v ?? "", m.unit, y || m.period || "", {regional: "published regional value", region_val: "value of the containing region", med_n: `median of ${R[i].n} districts`, sum_n: `total of ${R[i].n} districts`, mode_n: `most common in ${R[i].n} districts`}[R[i].how] || "district value", m.measurement_type, m.source, m.licence || ""]));
    const medT = med == null ? "—" : V.fmt(m, med);
    return cmp ? [`${name(m)} (${per(m, y)})`, ...R.map(r => V.fmt(m, r.v) + note(r)), medT] : [name(m), V.fmt(m, R[0].v) + note(R[0]), medT, rank(c0, m, y, R[0].v), per(m, y)]; });
  const tab = rows => cmp ? {head: [x("col_ind"), ...S.t.map(sh), x("medline")], num: [0, ...S.t.map(() => 1), 1], widths: [3.4, ...S.t.map(() => 1.25), 1.2], rows} : {head: [x("col_ind"), x("col_val"), x("medline"), x("place"), x("per")], num: [0, 1, 1, 1, 0], widths: [3.6, 1.7, 1.2, 1, 2.2], rows};
  const long = ms => ms.filter(m => annual(m) && !(level() === "d" && V.isRegional(m)) && m.trend_eligible !== false && !OE.isCategorical(m) && S.t.some(c => pts(c, m).length > 2));
  const changes = ms => { const l = long(ms); if (!l.length) return null;
    return cmp ? {title: x("chg"), head: [x("col_ind"), ...S.t.map(sh)], num: [0, ...S.t.map(() => 1)], widths: [3, ...S.t.map(() => 1.5)], rows: l.map(m => [`${OE.indLabel(m)}, ${win(m)[0]}–${win(m).pop()}`, ...S.t.map(c => { const r = V.trend(m, pts(c, m)); return r ? r.change : "—"; })])}
      : {title: x("chg"), head: [x("col_ind"), x("yrs"), x("chg1"), x("test")], num: [0, 0, 1, 0], widths: [2.8, 1.1, 2, 3], rows: l.map(m => { const r = V.trend(m, pts(c0, m)); return r ? [OE.indLabel(m), `${r.t.first[0]}–${r.t.last[0]}`, r.change, r.verdict] : null; }).filter(Boolean)}; };
  const warn = m => { const t = V.caution(m, pts(c0, m)); if (t) add("note", {text: t}); };
  const fig = m => { add("fig", {...chart(m), title: `${name(m)}, ${win(m)[0]}–${win(m).pop()}`, alt: name(m), share: wide() ? .66 : T === "brief" ? .8 : .9}); warn(m); };
  if (T === "brief") {
    const ms = live(list.flatMap(g => g.ms)); if (ms.length) { add("h2", {text: x("key")}); add("table", tab(rowsOf(ms))); }
    const ch = long(ms); if (ch.length) { add("h2", {text: x("chg")}); fig(ch[0]); add("table", {...changes(ms), title: ""}); }
  } else for (const g of list) { const ms = live(g.ms.filter(m => !V.isSum(m) || cmp)); if (!ms.length) continue;
    add("h2", {text: x("t_" + g.t.id)}); add("table", tab(rowsOf(ms)));
    const ch = long(ms); if (ch.length) add("table", changes(ms)); ch.filter(m => !/extent|gt100|7_28cm/.test(m.id)).slice(0, 3).forEach(fig);
    if (!cmp && level() === "r") { const m = ms.find(a => !OE.isCategorical(a) && !V.isRegional(a) && !V.isSum(a) && a.rankable !== false); if (m) { const y = yOf(m), rs = [...V.valuesFor(m, D[m.id], "d", y)].filter(a => a[0].startsWith(c0)).sort((a, b) => b[1] - a[1]);
      if (rs.length > 1) add("table", {title: x("inside", {t: name(m)}) + ` (${per(m, y)})`, head: [x("terrs"), x("col_val")], num: [0, 1], widths: [3, 1.4], rows: rs.map(([k, v]) => [V.nameOf(k), V.fmt(m, v)])}); } }
  }
  /* reading notes and sources */
  add("h2", {text: x("how")});
  add("list", {items: [...(starred ? ["n_star"] : []), ...(level() === "r" ? ["n_reg"] : []), ...(cmp ? [] : ["n_rank"]), "n_none", "n_mod"].map(k => ({text: x(k)})).concat(out.length ? [{text: x("n_out", {l: out.join("; ")})}] : [], [{text: OE.T("footer_note")}, {text: OE.T("independent_note")}])});
  if (T === "brief") { const g = new Map(); for (const m of [...F.map(f => f[0]), ...used]) { const k = OE.sourceShort(m); if (!g.has(k)) g.set(k, new Set()); g.get(k).add(OE.indLabel(m)); }
    const all = new URL(`data.html?lang=${OE.LANG}#sources`, location.href).href; add("h2", {text: x("src")}); add("p", {runs: [...[...g].flatMap(([k, l]) => [{t: [...l].join(", ") + ": "}, {t: k.replace(/\.$/, "") + ". ", b: 1}]), {t: x("f_src") + ": "}, {t: all, href: all}]}); }
  else { const by = new Map(); for (const m of [...F.map(f => f[0]), ...used]) { const k = m.source + "|" + m.licence; if (!by.has(k)) by.set(k, {m, l: new Set()}); by.get(k).l.add(OE.indLabel(m)); }
  add("h2", {text: x("src")});
  add("list", {items: [...by.values()].map(({m, l}) => ({runs: [{t: [...l].join("; ") + ". ", b: 1}, {t: m.source.replace(/\.$/, "") + ". "}, ...(m.licence ? [{t: `${x("licence")}: ${m.licence.replace(/\.$/, "")}. `}] : []), ...((m.source_urls || []).filter(u => /^https:/.test(u)).slice(0, 1).map(u => ({t: u, href: u})))]}))}); }
  const url = new URL(location.href); add("p", {runs: [{t: "EcoAtlas: "}, {t: url.href, href: url.href}]});
  return B;
}
const R = b => (b.runs || [{t: b.text}]).map(r => r.href ? `<a href="${esc(r.href)}">${esc(r.t)}</a>` : r.b ? `<b>${esc(r.t)}</b>` : esc(r.t)).join("");
const html = b => /^h/.test(b.k) ? `<${b.k}>${esc(b.text)}</${b.k}>` : b.k === "p" ? `<p>${R(b)}</p>` : b.k === "note" ? `<p class="soft">${R(b)}</p>` : b.k === "list" ? `<ul>${b.items.map(i => `<li>${R(i)}</li>`).join("")}</ul>`
  : b.k === "table" ? `${b.title ? `<h3>${esc(b.title)}</h3>` : ""}<div class="tw" tabindex="0" role="region" aria-label="${esc(b.title || b.head[0])}"><table><thead><tr>${b.head.map((v, i) => `<th scope="col"${b.num[i] ? ' class="num"' : ""} style="width:${(b.widths[i] / b.widths.reduce((a, c) => a + c, 0) * 100).toFixed(1)}%">${esc(v)}</th>`).join("")}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((v, i) => i ? `<td${b.num[i] ? ' class="num"' : ""}>${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`
  : `<figure>${b.title ? `<figcaption>${esc(b.title)}</figcaption>` : ""}<img alt="${esc(b.alt)}" width="${b.w}" height="${b.h}" style="width:${(b.share || 1) * 100}%" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(b.svg)}"></figure>`;
let doc = [], turn = 0;
async function build() {
  const my = ++turn, cmp = S.type === "compare"; $("st").textContent = x("busy"); chips();
  const u = new URL(location.href); u.search = ""; for (const [k, v] of [["type", S.type], ["t", S.t.map(c => c.split("+")[0]).join(",")], ["themes", S.th.size === TH.length ? "" : [...S.th].join(",")], ["from", S.a], ["to", S.b], ["lang", OE.LANG]]) if (v) u.searchParams.set(k, v); history.replaceState(null, "", u);
  $("long").hidden = cmp; $("long").textContent = x("long"); $("long").href = `report.html?soato=${S.t[0].split("+")[0]}&report=analytical&lang=${OE.LANG}`;
  const msg = cmp && S.t.length < 2 ? "need2" : !S.th.size ? "needt" : ""; ["w", "p", "e"].forEach(i => $(i).disabled = !!msg);
  if (msg) { doc = []; $("doc").innerHTML = `<p class="empty">${x(msg)}</p>`; $("st").textContent = ""; return; }
  await need([...new Set([...(S.type === "brief" ? BRIEF : mapped), "population_context", "district_area_context", "elevation_mean_copernicus_dem_glo90", "koppen_geiger_dominant_class_1991_2020"])]); if (my !== turn) return;
  doc = model(); $("doc").innerHTML = doc.map(html).join(""); $("st").textContent = "";
}
function chips() { const cmp = S.type === "compare";
  $("chips").innerHTML = S.t.map((c, i) => `<li>${cmp ? `<i style="background:${V.COL[i]}"></i>` : ""}${esc(V.nameOf(c))}${cmp && S.t.length > 1 ? `<button data-c="${c}" aria-label="${esc(V.nameOf(c))} ×">×</button>` : ""}</li>`).join("");
  $("tf").placeholder = x(cmp ? "add" : "pick1"); $("tf").disabled = cmp && S.t.length >= MAX;
  $("chips").querySelectorAll("button").forEach(b => b.onclick = () => { S.t = S.t.filter(c => c !== b.dataset.c); build(); }); }
/* The list of matches is built once per type and level. */
function finder() { const f = $("tf").parentElement; f.outerHTML = V.searchBox("tf", x("add")); V.wireSearch($("tf"), c => { const g = V.groupOf(c); if (!g) return; if (S.type === "compare") { if (!S.t.includes(g) && S.t.length < MAX) S.t.push(g); } else S.t = [g]; build(); }, c => S.type !== "compare" || (c.length === 4) === (S.t[0].length === 4)); }
document.querySelectorAll("[name=ty]").forEach(r => r.onchange = () => { S.type = r.value; if (S.type !== "compare") S.t = S.t.slice(0, 1); finder(); build(); });
document.querySelectorAll("[name=th]").forEach(r => r.onchange = () => { r.checked ? S.th.add(r.value) : S.th.delete(r.value); S.th = new Set(TH.filter(i => S.th.has(i))); build(); });
const base = () => `ecoatlas-${x("file")}-${S.type}-${S.t.map(c => c.split("+")[0]).join("-")}`;
const busy = fn => async e => { const b = e.currentTarget; b.disabled = true; $("st").textContent = x("busy"); try { await fn(); } finally { b.disabled = false; $("st").textContent = ""; } };
$("w").onclick = busy(async () => { const blocks = []; for (const b of doc) blocks.push(b.k === "fig" ? {...b, png: new Uint8Array(await (await V.svgPng(b.svg, b.w, b.h)).arrayBuffer())} : b);
  V.saveBlob(base() + ".docx", await window.V2DOCX({title: doc[0].text, author: "EcoAtlas Uzbekistan", lang: {uz: "uz-Latn-UZ", "uz-Cyrl": "uz-Cyrl-UZ", kaa: "kaa-UZ", ru: "ru-RU", en: "en-GB"}[OE.LANG], landscape: wide(), footer: `EcoAtlas ${OE.BUILD}`, pageWord: x("page"), blocks})); });
$("p").onclick = () => { const t = document.title; document.title = base(); print(); document.title = t; };
$("e").onclick = busy(async () => V.saveBlob(base() + ".xlsx", await window.V2XLSX([{name: "data", rows: [["indicator_id", "indicator", "territory_code", "territory", "value", "unit", "period", "value_rule", "data_type", "source", "licence"], ...data], widths: [38, 44, 16, 24, 14, 16, 16, 28, 20, 60, 50]}])));
await need(mapped.filter(i => /annual_point|^pm25|^population|^landcover|^protected|^forest/.test(i)));
const years = [...new Set(Object.keys(D).flatMap(i => ys(M(i))))].sort(); for (const k of ["a", "b"]) { if (!years.includes(S[k])) S[k] = ""; $(k).innerHTML = `<option value="">—</option>` + years.map(y => `<option${y === S[k] ? " selected" : ""}>${y}</option>`).join(""); $(k).onchange = e => { S[k] = e.target.value; build(); }; }
finder(); await build();
})();
