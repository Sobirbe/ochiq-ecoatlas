(async () => {
"use strict";
const V = window.V2, OE = window.OE, VN = window.V2VARS, {x} = V, esc = OE.esc, $ = i => document.getElementById(i);
V.add({
  h: ["Maʼlumotlarni tanlaş va yuklab oliş", "Маълумотларни танлаш ва юклаб олиш", "Maǵlıwmatlardı tańlaw hám júklep alıw", "Выбрать и скачать данные", "Select and download data"],
  flt: ["Körsatkiç nomi", "Кўрсаткич номи", "Kórsetkish atı", "Название показателя", "Indicator name"],
  chosen: ["Tanlangan: {n}", "Танланган: {n}", "Tańlanǵan: {n}", "Выбрано: {n}", "Selected: {n}"],
  none: ["Tozalaş", "Тозалаш", "Tazalaw", "Очистить", "Clear"],
  terr: ["Hudud", "Ҳудуд", "Aymaq", "Территория", "Territory"],
  all_uz: ["Butun mamlakat", "Бутун мамлакат", "Pútkil mámleket", "Вся страна", "Whole country"],
  from: ["Yildan", "Йилдан", "Jıldan", "С года", "From year"], to: ["Yilgaça", "Йилгача", "Jılǵa shekem", "По год", "To year"],
  shape: ["Jadval şakli", "Жадвал шакли", "Keste forması", "Форма таблицы", "Table shape"],
  s_long: ["Uzun: har qatorda bitta qiymat", "Узун: ҳар қаторда битта қиймат", "Uzın: hár qatarda bir mánis", "Длинная: одно значение в строке", "Long: one value per row"],
  s_panel: ["Panel: tuman va yil", "Панель: туман ва йил", "Panel: rayon hám jıl", "Панель: территория и год", "Panel: territory by year"],
  s_cross: ["Kesim: sönggi qiymatlar", "Кесим: сўнгги қийматлар", "Kesim: sońǵı mánisler", "Срез: последние значения", "Cross-section: latest values"],
  rows: ["{n} qator", "{n} қатор", "{n} qatar", "Строк: {n}", "{n} rows"], first: ["dastlabki {n} tasi körsatilgan", "дастлабки {n} таси кўрсатилган", "dáslepki {n} kórsetilgen", "показаны первые {n}", "first {n} shown"],
  left_p: ["Panelga kirmadi, çunki yillik qator emas: {l}", "Панелга кирмади, чунки йиллик қатор эмас: {l}", "Panelge kirmedi, sebebi jıllıq qatar emes: {l}", "Не вошли в панель, так как не имеют годовых значений: {l}", "Left out of the panel because they have no yearly values: {l}"],
  left_a: ["Orol oynasi körsatkiçi faqat uzun jadvalda.", "Орол ойнаси кўрсаткичи фақат узун жадвалда.", "Aral aynası kórsetkishi tek uzın kestede.", "Показатель окна Арала есть только в длинной таблице.", "The Aral window metrics are only in the long table."],
  pick: ["Çapdan kamida bitta körsatkiç tanlang.", "Чапдан камида битта кўрсаткич танланг.", "Keminde bir kórsetkish tańlań.", "Выберите хотя бы один показатель.", "Choose at least one indicator."],
  norows: ["Bu tanlov uçun qator yöq. Yillar yoki hududni özgartiring.", "Бу танлов учун қатор йўқ. Йиллар ёки ҳудудни ўзгартиринг.", "Bul tańlaw ushın qatar joq. Jıllardı yamasa aymaqtı ózgertiń.", "Для этого выбора нет строк. Измените годы или территорию.", "No rows match. Change the years or the territory."],
  geo_no: ["GeoJSON uçun tuman darajasidagi bitta körsatkiç tanlang.", "GeoJSON учун туман даражасидаги битта кўрсаткич танланг.", "GeoJSON ushın rayon dárejesindegi bir kórsetkish tańlań.", "Для GeoJSON выберите один показатель районного уровня.", "For GeoJSON, choose one district-level indicator."],
  book: ["Tavsif jadvali (CSV)", "Тавсиф жадвали (CSV)", "Sıpatlama kestesi (CSV)", "Описание переменных (CSV)", "Codebook (CSV)"],
  dl: ["Yuklab oliş", "Юклаб олиш", "Júklep alıw", "Скачать", "Download"],
  whole: ["Barça maʼlumotlar bitta faylda", "Барча маълумотлар битта файлда", "Barlıq maǵlıwmatlar bir faylda", "Все данные одним файлом", "All data in one file"],
  whole_t: ["75 körsatkiçning hammasi, 47 805 qator, 19 MB.", "75 кўрсаткичнинг ҳаммаси, 47 805 қатор, 19 MB.", "Barlıq 75 kórsetkish, 47 805 qatar, 19 MB.", "Все 75 показателей, 47 805 строк, 19 МБ.", "All 75 indicators, 47,805 rows, 19 MB."],
  open: ["Faylni oçiş", "Файлни очиш", "Fayldı ashıw", "Как открыть файл", "Opening the file"],
  terms: ["Litsenziya har bir manbada har xil. U uzun jadvalda har qatorda, tavsif jadvalida har körsatkiç uçun yozilgan.", "Лицензия ҳар бир манбада ҳар хил. У узун жадвалда ҳар қаторда, тавсиф жадвалида ҳар кўрсаткич учун ёзилган.", "Licenziya hár derekte hár túrli. Ol uzın kestede hár qatarda, sıpatlama kestesinde hár kórsetkish ushın jazılǵan.", "Лицензии у источников разные. Они указаны в каждой строке длинной таблицы и для каждого показателя в описании.", "Licences differ by source. They are given on every row of the long table and for each indicator in the codebook."],
  other: ["Boşqa fayllar va manbalar", "Бошқа файллар ва манбалар", "Basqa fayllar hám derekler", "Другие файлы и источники", "Other files and sources"],
  col_t: ["Hudud", "Ҳудуд", "Aymaq", "Территория", "Territory"], col_y: ["Yil yoki davr", "Йил ёки давр", "Jıl yamasa dáwir", "Год или период", "Year or period"],
});
await V.start(); V.chrome("nav_data"); document.title = x("h") + " | EcoAtlas";
const q = new URLSearchParams(location.search), regs = OE.registry().indicators, M = OE.meta, ORDER = V.THEMES.flatMap(t => t.fam.flatMap(f => f.ids));
const S = {ids: new Set((q.get("ids") || "pm25_exposure_population_weighted").split(",").filter(i => regs.some(m => m.id === i))), reg: V.regions().includes(q.get("region")) ? q.get("region") : "", a: q.get("from") || "", b: q.get("to") || "", shape: ["panel", "cross"].includes(q.get("shape")) ? q.get("shape") : "long"};
$("app").innerHTML = `<aside class="ctl"><input class="find" id="f" type="search" placeholder="${x("flt")}" aria-label="${x("flt")}"><p class="pickd"><b id="cnt" role="status"></b><button class="lnk" id="clr">${x("none")}</button></p>
<div class="picks">${V.THEMES.map(t => `<details${t.fam.some(f => f.ids.some(i => S.ids.has(i))) ? " open" : ""}><summary>${x("t_" + t.id)} <small></small></summary>${t.fam.flatMap(f => f.ids).map(i => `<label data-n="${esc((OE.indLabel(M(i)) + " " + i).toLowerCase())}"><input type="checkbox" value="${i}"${S.ids.has(i) ? " checked" : ""}><span>${esc(OE.indLabel(M(i)))}</span></label>`).join("")}</details>`).join("")}</div></aside>
<section class="main"><h1>${x("h")}</h1><div class="opts"><label>${x("terr")}<select class="sel-in" id="reg"><option value="">${x("all_uz")}</option>${OE.names().regions.map(r => `<option value="${r.code}">${esc(OE.pickName(r))}</option>`).join("")}</select></label>
<label>${x("from")}<select class="sel-in" id="a"></select></label><label>${x("to")}<select class="sel-in" id="b"></select></label>
<label>${x("shape")}<select class="sel-in" id="shape">${["long", "panel", "cross"].map(k => `<option value="${k}">${x("s_" + k)}</option>`).join("")}</select></label></div>
<div class="xp"><span class="soft" id="n" role="status"></span><div class="btns">${[["csv", "CSV"], ["xlsx", "Excel"], ["json", "JSON"], ["geo", "GeoJSON"]].map(([k, l]) => `<button class="go" data-x="${k}">${l}</button>`).join("")}<button class="lnk" data-x="book">${x("book")}</button></div></div>
<p class="soft note2" id="msg"></p><div class="tbl" id="tbl" tabindex="0" role="region" aria-label="${x("h")}"></div>
<div class="below"><div><h2>${x("whole")}</h2><p>${x("whole_t")}</p><p><a href="data/all_series.csv" download>all_series.csv</a><br><a href="data/all_series_codebook.csv" download>all_series_codebook.csv</a></p><p class="soft">${x("terms")}</p></div>
<div><h2>${x("open")}</h2><dl class="code"><dt>R</dt><dd><code>read.csv("file.csv", fileEncoding = "UTF-8-BOM")</code></dd><dt>Python</dt><dd><code>pandas.read_csv("file.csv")</code></dd><dt>Stata</dt><dd><code>import delimited "file.csv", encoding("utf-8")</code></dd><dt>EViews</dt><dd><code>wfopen file.xlsx</code></dd></dl></div>
<div><h2>${x("other")}</h2><p><a href="data.html?lang=${OE.LANG}#sources">${esc(OE.T("full_citations"))}</a><br><a href="data.html?lang=${OE.LANG}#downloads">${esc(OE.T("downloads"))}</a><br><a href="LICENSE-DATA.md">LICENSE-DATA.md</a></p></div></div></section>`;
$("foot").innerHTML = `<p>${x("proto")} ${esc(OE.T("boundaries_attribution"))}</p>`;
/* Rows come as text from the published per-series CSV files, so the
   exported numbers are exactly the published ones. */
function parse(t) { const out = []; let r = [], c = "", Q = false; t = t.replace(/^\ufeff/, "");
  for (let i = 0; i < t.length; i++) { const k = t[i]; if (Q) { if (k === '"') { if (t[i + 1] === '"') { c += k; i++; } else Q = false; } else c += k; } else if (k === '"') Q = true; else if (k === ",") { r.push(c); c = ""; } else if (k === "\n") { r.push(c); out.push(r); r = []; c = ""; } else if (k !== "\r") c += k; }
  if (c || r.length) { r.push(c); out.push(r); } return out; }
const cache = new Map(); let HEADC; const load = id => { if (!cache.has(id)) cache.set(id, OE.loadText(`data/series/${id}.csv`).then(t => { const a = parse(t); HEADC = a[0]; return a.slice(1); })); return cache.get(id); };
const isY = y => /^\d{4}$/.test(y);
let T = {head: [], rows: []}, req = 0;
async function build() {
  const my = ++req, ids = ORDER.filter(i => S.ids.has(i)), raw = await Promise.all(ids.map(load)); if (my !== req) return;
  const I = Object.fromEntries((HEADC || []).map((h, i) => [h, i]));
  const years = [...new Set(raw.flat().map(r => r[I.year_or_period]).filter(isY))].sort();
  for (const [k, l] of [["a", ""], ["b", ""]]) { if (S[k] && !years.includes(S[k])) S[k] = ""; $(k).innerHTML = `<option value="">—</option>` + years.map(y => `<option${y === S[k] ? " selected" : ""}>${y}</option>`).join(""); $(k).disabled = years.length < 2; }
  const lo = S.a && S.b && S.a > S.b ? S.b : S.a, hi = S.a && S.b && S.a > S.b ? S.a : S.b;
  /* A regional choice keeps that region's districts and its own
     published rows; national series stay out. */
  const keep = r => (!S.reg || r[I.region_code] === S.reg) && (!isY(r[I.year_or_period]) || ((!lo || r[I.year_or_period] >= lo) && (!hi || r[I.year_or_period] <= hi)));
  const sel = raw.map(a => a.filter(keep)); let msg = "";
  if (S.shape === "long") T = {head: HEADC || [], rows: sel.flat()};
  else {
    const map = new Map(), skip = []; let aral = false;
    const use = ids.filter((id, k) => { if (id === "aral_exposed_bed_area") { aral = true; return false; } if (S.shape === "panel" && !raw[k].some(r => isY(r[I.year_or_period]))) { skip.push(OE.indLabel(M(id))); return false; } return true; });
    use.forEach((id, n) => { const last = new Map();
      for (const r of sel[ids.indexOf(id)]) { const y = r[I.year_or_period], g = r[I.geography_code], v = r[I.value] !== "" ? r[I.value] : r[I.value_text];
        if (S.shape === "cross") { if (v !== "" && (!last.has(g) || String(y) > String(last.get(g)))) last.set(g, y); else continue; } else if (!isY(y)) continue;
        const key = S.shape === "panel" ? g + "|" + y : g; if (!map.has(key)) map.set(key, [g, r[I.geography_name_en], r[I.geography_type], r[I.region_code], ...(S.shape === "panel" ? [y] : []), ...use.map(() => "")]);
        map.get(key)[(S.shape === "panel" ? 5 : 4) + n] = v; } });
    T = {head: ["geography_code", "geography_name_en", "geography_type", "region_code", ...(S.shape === "panel" ? ["year"] : []), ...use.map(i => VN[i])], rows: [...map.values()].sort((p, r) => p[0] < r[0] ? -1 : p[0] > r[0] ? 1 : S.shape === "panel" ? p[4] - r[4] : 0)};
    if (skip.length) msg += x("left_p", {l: skip.join("; ")}) + ". "; if (aral) msg += x("left_a") + " ";
  }
  const geoOk = ids.length === 1 && !V.isRegional(M(ids[0])) && !V.isNational(M(ids[0]));
  document.querySelectorAll("[data-x]").forEach(b => b.disabled = !ids.length || !T.rows.length || (b.dataset.x === "geo" && !geoOk));
  if (!geoOk && ids.length) msg += x("geo_no");
  $("msg").textContent = msg; $("cnt").textContent = x("chosen", {n: ids.length}); const NF = n => new Intl.NumberFormat(OE.locale()).format(n), show = T.rows.slice(0, 60);
  $("n").textContent = ids.length ? x("rows", {n: NF(T.rows.length)}) + (T.rows.length > 60 ? ", " + x("first", {n: 60}) : "") : "";
  document.querySelectorAll(".picks details").forEach(d => { const c = d.querySelectorAll("input:checked").length; d.querySelector("small").textContent = c || ""; });
  if (!ids.length || !show.length) $("tbl").innerHTML = `<p class="empty">${x(ids.length ? "norows" : "pick")}</p>`;
  else if (S.shape === "long") $("tbl").innerHTML = `<table><thead><tr>${ids.length > 1 ? `<th>${x("col_ind")}</th>` : ""}<th>${x("col_t")}</th><th>${x("col_y")}</th><th class="num">${x("col_val")}</th><th>${esc(OE.T("col_unit"))}</th></tr></thead><tbody>${show.map(r => { const m = M(r[I.indicator_id]), c = r[I.geography_code], v = r[I.value];
    const met = r[I.metric] ? `, ${esc(r[I.metric])}` : ""; return `<tr>${ids.length > 1 ? `<td>${esc(OE.indLabel(m))}${met}</td>` : ""}<td>${esc(/^17\d\d$|^17\d{5}/.test(c) && c !== "1700" ? V.nameOf(c) : c === "1700" || c === "aral" ? x("uz") : r[I.geography_name_en])}${ids.length > 1 ? "" : met}</td><td>${esc(r[I.year_or_period])}</td><td class="num">${v !== "" ? V.fmt(m, +v) : r[I.value_text] ? esc(OE.fmtInd(m, r[I.value_text])) : x("no_data")}</td><td>${esc(V.unitOf(m))}</td></tr>`; }).join("")}</tbody></table>`;
  else $("tbl").innerHTML = `<table><thead><tr>${T.head.map((h, i) => `<th${i > 3 ? ' class="num"' : ""}>${esc(h)}</th>`).join("")}</tr></thead><tbody>${show.map(r => `<tr>${r.map((v, i) => `<td${i > 3 ? ' class="num"' : ""}>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const u = new URL(location.href); u.search = ""; for (const [k, v] of [["ids", ids.join(",")], ["region", S.reg], ["from", S.a], ["to", S.b], ["shape", S.shape === "long" ? "" : S.shape], ["lang", OE.LANG]]) if (v) u.searchParams.set(k, v); history.replaceState(null, "", u);
}
const save = (name, blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const csv = rows => new Blob(["\ufeff" + rows.map(r => r.map(c => /[",\n]/.test(c) ? `"${String(c).replace(/"/g, '""')}"` : c).join(",")).join("\n") + "\n"], {type: "text/csv;charset=utf-8"});
const NUM = new Set(["value", "year", ...Object.entries(VN).filter(([i]) => !OE.isCategorical(M(i))).map(e => e[1])]);
const typed = () => T.rows.map(r => r.map((v, i) => v !== "" && NUM.has(T.head[i]) ? +v : v));
const book = () => [["variable", "indicator_id", "label_en", "label", "unit", "level", "data_type", "period", "source", "source_urls", "licence"], ...ORDER.filter(i => S.ids.has(i)).map(i => { const m = M(i); return [VN[i], i, m.labels.en, OE.indLabel(m), m.unit, m.spatial_support, m.measurement_type, m.period || "", m.source, (m.source_urls || []).join(" "), m.licence || ""]; })];
document.querySelectorAll("[data-x]").forEach(b => b.onclick = async () => { const k = b.dataset.x, ids = [...S.ids], base = `ecoatlas-${ids.length === 1 ? VN[ids[0]] : ids.length + "-indicators"}${S.reg ? "-" + S.reg : ""}-${S.shape}`;
  if (k === "csv") save(base + ".csv", csv([T.head, ...T.rows]));
  if (k === "book") save(base + "-codebook.csv", csv(book()));
  if (k === "json") save(base + ".json", new Blob([JSON.stringify({codebook: book().slice(1).map(r => Object.fromEntries(r.map((v, i) => [book()[0][i], v]))), columns: T.head, rows: typed().map(r => r.map(v => v === "" ? null : v))})], {type: "application/json"}));
  if (k === "xlsx") save(base + ".xlsx", await window.V2XLSX([{name: "data", rows: [T.head, ...typed()]}, {name: "codebook", rows: book(), widths: [22, 34, 44, 44, 18, 26, 20, 24, 60, 40, 60]}]));
  if (k === "geo") { const m = M(ids[0]), s = await OE.series(m.id), ys = V.yearsOf(s).filter(y => (!S.a || y >= S.a) && (!S.b || y <= S.b)), y = ys.length ? ys[ys.length - 1] : null, vals = V.valuesFor(m, s, "d", y);
    save(`ecoatlas-${VN[m.id]}${S.reg ? "-" + S.reg : ""}-${y || "latest"}.geojson`, new Blob([JSON.stringify({type: "FeatureCollection", name: VN[m.id], attribution: "Boundaries: OpenStreetMap contributors + HDX COD-AB (ODbL 1.0), candidate research geometry, not official. Values: " + m.source, licence_values: m.licence, features: OE.geo().features.filter(f => !S.reg || f.properties.map_group.startsWith(S.reg)).map(f => { const c = f.properties.map_group; return {type: "Feature", properties: {geography_code: c, name_en: c.split("+").map(d => OE.names().districts.find(a => a.soato_code === d).name_en).join(" + "), region_code: c.slice(0, 4), indicator_id: m.id, period: y || m.period, value: vals.get(c) ?? null, unit: m.unit}, geometry: f.geometry}; })})], {type: "application/geo+json"})); } });
document.querySelectorAll(".picks input").forEach(i => i.onchange = () => { i.checked ? S.ids.add(i.value) : S.ids.delete(i.value); build(); });
$("clr").onclick = () => { S.ids.clear(); document.querySelectorAll(".picks input").forEach(i => i.checked = false); build(); };
$("f").oninput = e => { const t = e.target.value.trim().toLowerCase(); document.querySelectorAll(".picks details").forEach(d => { let n = 0; d.querySelectorAll("label").forEach(l => { const ok = !t || l.dataset.n.includes(t); l.hidden = !ok; n += ok; }); d.hidden = !n; if (t) d.open = true; }); };
$("reg").value = S.reg; $("shape").value = S.shape; for (const [k, p] of [["reg", "reg"], ["a", "a"], ["b", "b"], ["shape", "shape"]]) $(k).onchange = e => { S[p] = e.target.value; build(); };
await build();
})();
