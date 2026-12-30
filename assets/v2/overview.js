(async () => {
"use strict";
const V = window.V2, OE = window.OE, {x} = V, esc = OE.esc, $ = i => document.getElementById(i);
V.add({
  lead: ["{d} tuman va şahar uçun {n} ta ekologik va iqlim körsatkiçi", "{d} туман ва шаҳар учун {n} та экологик ва иқлим кўрсаткичи", "{d} rayon hám qala ushın {n} ekologiyalıq hám klimat kórsetkishi", "{n} экологических и климатических показателей по {d} районам и городам", "{n} environmental and climate indicators for {d} districts and cities"],
  country: ["Mamlakat böyiça", "Мамлакат бўйича", "Mámleket boyınsha", "По стране", "The country as a whole"],
  r_pop: ["aholi soni böyiça vaznlangan örtaça", "аҳоли сони бўйича вазнланган ўртача", "xalıq sanı boyınsha salmaqlanǵan ortasha", "среднее, взвешенное по населению", "population-weighted mean"],
  r_area: ["maydon böyiça vaznlangan örtaça", "майдон бўйича вазнланган ўртача", "maydan boyınsha salmaqlanǵan ortasha", "среднее, взвешенное по площади", "area-weighted mean"],
  r_sum: ["{n} hudud yiğindisi", "{n} ҳудуд йиғиндиси", "{n} aymaq jıyındısı", "сумма {n} регионов", "total of {n} regions"],
  cover: ["205 tumandan {n} tasi", "205 тумандан {n} таси", "205 rayonnan {n}", "{n} из 205 районов", "{n} of 205 districts"],
  explore: ["Atlasda yillar va tumanlar böyiça köriş", "Атласда йиллар ва туманлар бўйича кўриш", "Atlasta jıllar hám rayonlar boyınsha kóriw", "Смотреть в атласе по годам и районам", "Explore by year and district in the atlas"],
  all_ind: ["Barça körsatkiçlar", "Барча кўрсаткичлар", "Barlıq kórsetkishler", "Все показатели", "All indicators"],
  regs: ["Viloyatlar", "Вилоятлар", "Wálayatlar", "Регионы", "Regions"],
  more: ["Boşqa bölimlar", "Бошқа бўлимлар", "Basqa bólimler", "Другие разделы", "Other sections"],
});
await V.start(); V.chrome("nav_over"); document.title = "Ochiq EcoAtlas";
const M = OE.meta, HEAD = ["pm25_exposure_population_weighted", "summer_lst_population_weighted", "vegetation_fraction_sentinel", "surface_water_permanent_share", "protected_areas", "forest_area"];
const D = Object.fromEntries(await Promise.all([...HEAD, "population_context", "district_area_context"].map(async i => [i, await OE.series(i)])));
/* National value of each headline, by its documented rule. A plain
   mean of district values is never used. Land degradation is held back
   until its source variant is settled; water stress is basin-modelled. */
const wmean = (vals, w) => { let a = 0, b = 0; for (const [k, v] of vals) if (w.get(k) > 0) { a += v * w.get(k); b += w.get(k); } return a / b; };
const area = V.valuesFor(M("district_area_context"), D.district_area_context, "d");
const head = HEAD.map(id => { const m = M(id), s = D[id], ys = V.yearsOf(s), y = ys.length > 1 ? ys[ys.length - 1] : null, vals = V.valuesFor(m, s, V.isRegional(m) ? "r" : "d", y);
  if (V.isRegional(m)) return {id, y, v: [...vals.values()].reduce((a, b) => a + b, 0), rule: x("r_sum", {n: vals.size})};
  const pw = /population_weighted/.test(id), P = D.population_context, py = P.years.map(String);
  const w = pw ? V.valuesFor(M("population_context"), P, "d", y && py.includes(y) ? y : /2025/.test(m.period) ? "2025" : py[py.length - 1]) : area;
  return {id, y, v: wmean(vals, w), rule: x(pw ? "r_pop" : "r_area") + (vals.size < 205 ? ", " + x("cover", {n: vals.size}) : "")}; });
const mobile = matchMedia("(max-width:899px)");
$("app").innerHTML = `<div class="top"><section class="mapcol"><div class="mhead"><div><h1 id="ttl"></h1><p class="soft" id="subt"></p></div></div>
<div class="mapbox"><div class="host" id="host"></div><div class="tip" id="tip" hidden></div></div><div class="sec" id="sec"></div></section>
<aside class="hl"><p class="lead">${x("lead", {n: OE.registry().indicators.length, d: OE.names().districts.length})}</p><input class="find" id="find" list="fl" placeholder="${x("find")}" aria-label="${x("find")}"><datalist id="fl"></datalist>
<h2>${x("country")}</h2><div class="hls">${head.map(h => `<button data-id="${h.id}"><span class="hn">${esc(OE.indLabel(M(h.id)))}</span><span class="hv">${V.fmt(M(h.id), M(h.id).unit === "thousand hectares" ? Math.round(h.v) : h.v)} <small>${/^%/.test(M(h.id).unit) ? "%" : esc(V.unitOf(M(h.id)))}</small></span><span class="hr">${esc(h.y || OE.periodOf(M(h.id)))}, ${h.rule}</span></button>`).join("")}</div><a class="go" id="go"></a></aside></div>
<section class="index"><h2>${x("all_ind")}</h2><div class="cols">${V.THEMES.map(t => `<div><h3><i style="background:${t.ramp[3]}"></i>${x("t_" + t.id)}</h3><ul>${t.fam.filter(f => !/^aral_(sea_remaining_water_area_chang|exposed)/.test(f.ids[0])).map(f => { const m = M(f.ids[0]), nat = V.isNational(m);
  return `<li><a href="${nat ? (f.ids[0].startsWith("aral") ? "aral.html" : "plates.html") + "?lang=" + OE.LANG : V.atlasUrl(f.ids[0])}">${esc(f.ids[0].startsWith("aral") ? OE.T("aral_title") : V.famName(f))}</a>${nat ? ` <small>${f.ids[0].startsWith("aral") ? 3 : ""}</small>` : f.ids.length > 1 ? ` <small>${f.ids.length}</small>` : ""}</li>`; }).join("")}</ul></div>`).join("")}</div>
<div class="two"><div><h2>${x("regs")}</h2><p class="regs">${OE.names().regions.map(r => `<a href="${V.territoryUrl(r.code)}">${esc(OE.pickName(r))}</a>`).join("")}</p></div>
<div><h2>${x("more")}</h2><p class="regs">${[["plates.html", "plates"], ["rankings.html", "rankings"], ["analysis.html", "analysis_title"], ["aral.html", "aral_title"], ["unep.html", "unep_companion"]].map(([u, k]) => `<a href="${u}?lang=${OE.LANG}">${esc(OE.T(k))}</a>`).join("")}</p></div></div></section>`;
$("foot").innerHTML = `<p>${x("proto")} ${esc(OE.T("boundaries_attribution"))}</p>`;
let cur, m, vals, scale, lv, bar = {mark() {}};
const T2 = V.tipper($("tip"), $("host")), tip = (c, e, low) => T2(c, e, c ? (vals.get(c) == null ? x("no_data") : `${V.fmt(m, vals.get(c))} ${esc(V.unitOf(m))}`) : "", low);
const open = c => { if (c) location.href = V.territoryUrl(c, cur); };
const map = V.Sheet($("host"), {onPick: open, onHover(c, e) { tip(c, e); bar.mark(c); }});
function sec() { bar = V.sectionBlock($("sec"), {m, scale, vals, lv, h: mobile.matches ? 48 : 56, onPick: open, onHover: (k, e) => { map.hover(k); tip(k, e, true); }}); }
function show(id) { cur = id; m = M(id); const s = D[id], h = head.find(a => a.id === id); lv = V.isRegional(m) ? "r" : "d"; scale = V.scaleFor(m, s, lv); vals = V.valuesFor(m, s, lv, h.y);
  $("ttl").textContent = OE.indLabel(m); $("subt").textContent = `${h.y || OE.periodOf(m)}, ${V.unitOf(m)}${lv === "r" ? ". " + x("regional_only") : ""}`;
  document.querySelectorAll(".hls button").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === id));
  $("go").textContent = x("explore"); $("go").href = V.atlasUrl(id); map.paint({vals, scale, level: lv, fmt: v => `${V.fmt(m, v)} ${V.unitOf(m)}`}); sec(); }
document.querySelectorAll(".hls button").forEach(b => b.onclick = () => show(b.dataset.id));
V.wireSearch($("find"), $("fl"), c => location.href = V.territoryUrl(c));
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(sec, 120); });
show(HEAD[0]);
})();
