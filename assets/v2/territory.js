(async () => {
"use strict";
const V = window.V2, OE = window.OE, {x} = V, esc = OE.esc, $ = i => document.getElementById(i);
await V.start(); V.chrome("nav_terr");
const q = new URLSearchParams(location.search); let code = q.get("soato") || "1703";
V.add({
  cmp_add: ["Taqqoslaş uçun hudud qöşiş", "Таққослаш учун ҳудуд қўшиш", "Salıstırıw ushın aymaq qosıw", "Добавить территорию для сравнения", "Add a territory to compare"],
  cmp_note: ["Oç rangli ustunlar — barça tumanlar. Rangli belgilar tanlangan hududlarning örnini körsatadi.", "Оч рангли устунлар — барча туманлар. Рангли белгилар танланган ҳудудларнинг ўрнини кўрсатади.", "Ashıq baǵanalar — barlıq rayonlar. Reńli belgiler tańlanǵan aymaqlardıń ornın kórsetedi.", "Светлые столбцы — все районы. Цветные метки показывают место выбранных территорий.", "Pale bars are all districts. Coloured marks show where the chosen territories stand."],
  cmp_save: ["Taqqoslaşni CSV qilib saqlaş", "Таққослашни CSV қилиб сақлаш", "Salıstırıwdı CSV etip saqlaw", "Сохранить сравнение в CSV", "Save the comparison as CSV"],
  cmp_max: ["Eng köpi bilan 4 ta hudud.", "Энг кўпи билан 4 та ҳудуд.", "Eń kóbi menen 4 aymaq.", "Не более четырёх территорий.", "Four territories at most."],
  all: ["Hammasi", "Ҳаммаси", "Barlıǵı", "Все", "All"],
  themes: ["Mavzular", "Мавзулар", "Temalar", "Темы", "Themes"],
  tr_change: ["{a}–{b} yillarda özgariş: {v}", "{a}–{b} йилларда ўзгариш: {v}", "{a}–{b} jıllardaǵı ózgeris: {v}", "Изменение за {a}–{b} гг.: {v}", "Change {a}–{b}: {v}"],
  tr_slope: ["Yiliga örtaça {v} (Teyl–Sen usuli)", "Йилига ўртача {v} (Тейл–Сен усули)", "Jılına ortasha {v} (Teyl–Sen usılı)", "В среднем {v} в год (метод Тейла — Сена)", "{v} per year (Theil–Sen)"],
  tr_up: ["Statistik işonçli ösiş", "Статистик ишончли ўсиш", "Statistikalıq isenimli ósiw", "Статистически значимый рост", "Statistically clear increase"],
  tr_down: ["Statistik işonçli kamayiş", "Статистик ишончли камайиш", "Statistikalıq isenimli kemeyiw", "Статистически значимое снижение", "Statistically clear decrease"],
  tr_none: ["Aniq trend yöq", "Аниқ тренд йўқ", "Anıq trend joq", "Явного тренда нет", "No clear trend"],
  tr_test: ["{t} (Mann–Kendall testi, p {p})", "{t} (Манн–Кендалл тести, p {p})", "{t} (Mann–Kendall testi, p {p})", "{t} (тест Манна — Кендалла, p {p})", "{t} (Mann–Kendall test, p {p})"],
  tr_short: ["Trendni tekşiriş uçun yillar kam (kamida 10 ta kerak).", "Трендни текшириш учун йиллар кам (камида 10 та керак).", "Trendti tekseriw ushın jıllar az (keminde 10 kerek).", "Для проверки тренда мало лет (нужно не менее 10).", "Too few years to test for a trend (10 needed)."],
  remove: ["{n}: olib taşlaş", "{n}: олиб ташлаш", "{n}: alıp taslaw", "Убрать: {n}", "Remove {n}"],
});
const isR = code.length === 4, group = isR ? null : OE.geo().features.map(f => f.properties.map_group).find(g => g.split("+").includes(code));
if (!(isR ? V.regions().includes(code) : group)) { code = "1703"; location.replace(V.territoryUrl(code)); return; }
const R = code.slice(0, 4), key = isR ? code : group, n = V.nameOf(key);
document.title = n + " | EcoAtlas";
const shown = OE.registry().indicators.filter(m => m.show_in_profile !== false && !["population_context", "district_area_context"].includes(m.id));
const need = [...new Set([...shown.map(m => m.id), "population_context", "district_area_context"])];
const D = Object.fromEntries(await Promise.all(need.map(async i => [i, await OE.series(i)])));
const COL = ["#16382a", "#c4571b", "#2b6ea3", "#8a3f97"], groupOf = c => c.length === 4 ? (V.regions().includes(c) ? c : null) : OE.geo().features.map(f => f.properties.map_group).find(g => g.split("+").includes(c)) || null;
/* Comparison keeps one level: regions with regions, districts with
   districts. Links from version 1.x may mix them; others are dropped. */
const same = c => (c.length === 4) === isR;
let C = [key, ...new Set((q.get("cmp") || "").split(",").filter(c => /^17\d{2}(\d{3})?$/.test(c) && same(c)).map(groupOf).filter(c => c && c !== key))].slice(0, 4);
const valueOf = (c, m) => { const s = D[m.id];
  if (V.isNational(m)) return {v: V.at(s, "1700"), how: "national"};
  if (c.length === 4) return V.regionValue(m, s, c);
  if (V.isRegional(m)) return {v: V.at(s, c.slice(0, 4)), how: "region_val"};
  return {v: OE.groupValues(m, s, null).get(c) ?? null, how: ""}; };
const get = (m, y) => { const s = D[m.id];
  if (V.isNational(m)) return {v: V.at(s, "1700", y), how: "national"};
  if (isR) return V.regionValue(m, s, code, y);
  if (V.isRegional(m)) return {v: V.at(s, R, y), how: "region_val"};
  return {v: OE.groupValues(m, s, y || null).get(group) ?? null, how: ""}; };
const note = r => ({regional: "", none: "", "": "", national: x("uz"), region_val: x("region_val")})[r.how] ?? x(r.how, {n: r.n});
const M = i => OE.meta(i), one = (i) => { const r = get(M(i)); return r.v == null ? "—" : V.fmt(M(i), r.v); };
const fact = (l, v, t) => `<div><span>${l}</span><b>${v}</b>${t ? `<small>${t}</small>` : ""}</div>`;
const nd = OE.names().districts.filter(d => d.region_code === R).length;
const py = V.yearsOf(D.population_context).pop();
const facts = fact(`${x("pop")}, ${py}`, OE.fmt ? V.fmt(M("population_context"), get(M("population_context")).v) : "", isR ? x("sum_n", {n: nd}) : "") +
  fact(x("area"), one("district_area_context") + " " + esc(V.unitOf(M("district_area_context"))), isR ? x("sum_n", {n: nd}) : "") +
  fact(x("elev"), Math.round(get(M("elevation_mean_copernicus_dem_glo90")).v) + " m", isR ? x("med_n", {n: get(M("elevation_mean_copernicus_dem_glo90")).n}) : "") +
  fact(x("janjul"), one("chelsa_temperature_january_1981_2010") + " / " + one("chelsa_temperature_july_1981_2010") + " °C", "1981–2010") +
  fact(x("f_koppen"), one("koppen_geiger_dominant_class_1991_2020"), "1991–2020");
/* Largest gaps from the national district median: one indicator per
   family, numeric, rankable, no geography context. Descriptive only. */
const gaps = V.THEMES.filter(t => t.id !== "context").flatMap(t => t.fam.map(f => {
  const m = f.ids.map(M).find(a => shown.includes(a) && !OE.isCategorical(a) && a.rankable !== false && !V.isNational(a) && !V.isRegional(a) && !OE.experimental(a) && !/_share_ge|dominant_class_share/.test(a.id));
  if (!m) return null; const r = get(m); if (r.v == null) return null;
  const vs = [...V.valuesFor(m, D[m.id], "d")].map(a => a[1]), lo = vs.filter(v => v < r.v).length / vs.length * 100, hi = vs.filter(v => v > r.v).length / vs.length * 100;
  return {m, r, up: lo >= hi, p: Math.round(Math.max(lo, hi))}; }).filter(Boolean)).sort((a, b) => b.p - a.p).slice(0, 3);
$("app").innerHTML = `<aside class="side">${V.searchBox("find", x("find"))}<h1>${esc(n)}</h1><p class="sub">${isR ? `${x("lvl_d")}: ${nd}` : `<a href="${V.territoryUrl(R)}">${esc(OE.regionName(R))}</a>`}</p>
<p class="rep"><a class="go" href="report.html?soato=${code}&report=analytical&lang=${OE.LANG}">${esc(OE.T("report_btn"))}</a></p>
<div class="host" id="host"></div><div class="mcap" id="mcap"></div></aside>
<section class="main"><div class="facts">${facts}</div>
<div class="diff"><h2>${x("stands")}</h2><ul>${gaps.map(g => `<li><b>${esc(OE.indLabel(g.m))}</b>${V.fmt(g.m, g.r.v)} ${esc(V.unitOf(g.m))}, ${x(g.up ? "above" : "below", {p: g.p})}</li>`).join("")}</ul></div>
<div class="bar"><div class="cmp" id="compare"></div><div class="tabs" id="tabs" role="tablist" aria-label="${x("themes")}"></div></div><p class="soft" id="exp" style="padding:8px 8px 0;font-size:14px"></p><div class="hd" id="hd"></div><div id="rows"></div></section>`;
const groups = V.THEMES.map(t => ({t, ms: t.fam.flatMap(f => f.ids).map(M).filter(m => shown.includes(m))})).filter(g => g.ms.length);
$("tabs").innerHTML = [...groups.map(g => [g.t.id, x("t_" + g.t.id)]), ["all", x("all")]].map(([i, l]) => `<a href="#g-${i}" id="tab-${i}" role="tab" aria-controls="rows">${l}</a>`).join("");
const dark = c => isR ? c.startsWith(code) : c === group;
const nm = m => OE.indLabel(m), trend = m => { if (OE.isCategorical(m)) return []; return V.yearsOf(D[m.id]).map(y => [y, get(m, y).v]).filter(p => p[1] != null); };
function markers(vs, w, h, reg) { const a = [...vs.values()], n = a.length; return C.map((c, i) => { const k = reg ? c.slice(0, 4) : c, v = vs.has(k) ? vs.get(k) : valueOf(c, OE.meta(markers.id)).v; if (v == null) return "";
  const lo = a.filter(b => b < v).length, eq = a.filter(b => b === v).length, px = Math.min(w - 2, Math.max(2, (lo + Math.max(eq, 1) / 2) / n * w)); return `<path d="M${px} 7V${h}" stroke="${COL[i]}" stroke-width="2.4"/><path d="M${px - 5} 0h10l-5 8z" fill="${COL[i]}"/>`; }).reverse().join(""); }
function cmpRow(m) { const cat = OE.isCategorical(m), nat = V.isNational(m), reg = V.isRegional(m), vs = nat || cat ? null : V.valuesFor(m, D[m.id], reg ? "r" : "d"); markers.id = m.id;
  const sv = vs && vs.size ? `<svg viewBox="0 0 220 40" width="100%" height="40" preserveAspectRatio="none" aria-hidden="true"><g transform="translate(0 6)">${V.sectionSvg(vs, null, 220, 34, {dark: () => false}).svg}</g>${markers(vs, 220, 40, reg)}</svg>` : "", ys = V.yearsOf(D[m.id]);
  return `<article class="r c" id="r-${m.id}" data-id="${m.id}"><button aria-expanded="false" style="--n:${nat ? 1 : C.length}"><span class="n">${esc(OE.indLabel(m))}<small>${esc(V.periodKind(m, ys.length > 1 ? ys[ys.length - 1] : ""))}</small></span><span class="s">${sv}</span>` +
    (nat ? `<span class="v">${V.fmt(m, valueOf(key, m).v)}<small>${esc(V.unitOf(m))}, ${x("uz")}</small></span>` : C.map((c, i) => { const r = valueOf(c, m); return `<span class="v${cat ? " t" : ""}"><small class="who"><i style="background:${COL[i]}"></i>${esc(V.listName(c))}</small>${V.fmt(m, r.v)}<small>${r.v == null ? x("no_data") : r.how === "region_val" ? x("region_val") : i ? "" : esc(V.unitOf(m))}</small></span>`; }).join("")) +
    `<span class="m">${vs && vs.size ? `<small>${x(reg ? "med_r" : "col_med")}</small>${V.fmt(m, V.median([...vs.values()]))}${reg ? `<em>${x("med_r")}</em>` : ""}` : ""}</span></button></article>`; }
function row(m) {
  if (C.length > 1) return cmpRow(m);
  const r = get(m), cat = OE.isCategorical(m), nat = V.isNational(m), reg = V.isRegional(m);
  const vs = nat || cat ? null : V.valuesFor(m, D[m.id], reg ? "r" : "d"), pts = trend(m);
  const sv = vs && vs.size ? `<svg viewBox="0 0 220 36" width="100%" height="36" preserveAspectRatio="none" aria-hidden="true">${V.sectionSvg(vs, null, 220, 36, {dark: reg ? c => c === R : dark}).svg}</svg>` : "";
  return `<article class="r" id="r-${m.id}" data-id="${m.id}"><button aria-expanded="false"><span class="n">${esc(nm(m))}<small>${esc(V.periodKind(m, pts.length > 1 ? pts[pts.length - 1][0] : ""))}</small></span>` +
    `<span class="v${cat ? " t" : ""}">${V.fmt(m, r.v)}<small>${r.v == null ? x("no_data") : esc(V.unitOf(m))}${note(r) ? ` ${cat ? "" : "<br>"}${note(r)}` : ""}</small></span><span class="s">${sv}</span>` +
    `<span class="m">${vs && vs.size ? `<small>${x(reg ? "med_r" : "col_med")}</small>${V.fmt(m, V.median([...vs.values()]))}${reg ? `<em>${x("med_r")}</em>` : ""}` : ""}</span><span class="p">${pts.length > 2 ? V.spark(pts, 92, 30) : ""}</span></button></article>`;
}
/* Direction is claimed only for ten or more years and p < 0.05. */
function trendText(m, pts) {
  if (m.trend_eligible === false || pts.length < 3) return "";
  const t = OE.trendOf(pts); if (!t) return "";
  const u = V.unitOf(m) ? " " + esc(V.unitOf(m)) : "", num = (v, o) => v.toLocaleString(OE.locale(), o), sig = v => (v > 0 ? "+" : v < 0 ? "−" : "") + num(Math.abs(v), {maximumSignificantDigits: 2}) + u;
  let c = OE.fmtChange(m, t.endpoint, /°C|%/.test(m.unit) || t.min <= 0 ? null : t.first[1]); if (c.includes("<")) c = sig(t.endpoint);
  const out = [x("tr_change", {a: t.first[0], b: t.last[0], v: esc(c).replace(/^-/, "−")})];
  if (t.slope) out.push(x("tr_slope", {v: sig(t.slope)}));
  out.push(t.mk ? x("tr_test", {t: x(t.mk.p < .05 && t.slope ? t.slope > 0 ? "tr_up" : "tr_down" : "tr_none"), p: t.mk.p < .001 ? "< " + num(.001) : "= " + num(t.mk.p, {minimumFractionDigits: 3, maximumFractionDigits: 3})}) : x("tr_short"));
  return `<ul class="stat">${out.map(a => `<li>${a.replace(/\.$/, "")}.</li>`).join("")}</ul>`;
}
const draw = () => $("rows").innerHTML = groups.map(g => `<section class="grp" id="g-${g.t.id}"><h2>${x("t_" + g.t.id)}</h2>${g.ms.map(row).join("")}</section>`).join("");
function compareBar() { const on = C.length > 1;
  $("compare").innerHTML = `<h2>${x("compare")}</h2>${on ? `<ul>${C.map((c, i) => `<li><i style="background:${COL[i]}"></i>${i ? `<a href="${V.territoryUrl(c)}">${esc(V.nameOf(c))}</a><button data-rm="${c}" aria-label="${esc(x("remove", {n: V.nameOf(c)}))}">×</button>` : esc(V.nameOf(c))}</li>`).join("")}</ul>` : ""}` +
    (C.length < 4 ? `${V.searchBox("cf", x("cmp_add"))}` : `<span class="soft">${x("cmp_max")}</span>`) + (on ? `<button class="lnk" id="cs">${x("cmp_save")}</button>` : "");
  $("exp").textContent = on ? x("cmp_note") : `${x("section")}. ${x(isR ? "dark_r" : "dark_d")}.`;
  $("hd").className = on ? "hd c" : "hd"; $("hd").style.setProperty("--n", C.length);
  $("hd").innerHTML = on ? `<span>${x("col_ind")}</span><span>${x("col_dist")}</span>${C.map((c, i) => `<span><i style="background:${COL[i]}"></i>${esc(V.listName(c))}</span>`).join("")}<span>${x("col_med")}</span>` : `<span>${x("col_ind")}</span><span>${x("col_val")}</span><span>${x("col_dist")}</span><span>${x("col_med")}</span><span class="p">${x("col_trend")}</span>`;
  const set = n => { C = n; const u = new URL(location.href); u.searchParams.delete("cmp"); if (C.length > 1) u.searchParams.set("cmp", C.slice(1).map(c => c.split("+")[0]).join(",")); history.replaceState(null, "", u); draw(); wire(); compareBar(); tab(theme); };
  $("compare").querySelectorAll("[data-rm]").forEach(b => b.onclick = () => set(C.filter(c => c !== b.dataset.rm)));
  if ($("cf")) V.wireSearch($("cf"), c => { const g = groupOf(c); if (g && !C.includes(g)) { set([...C, g]); if ($("cf")) $("cf").focus({preventScroll: true}); } }, c => same(c) && !C.includes(groupOf(c)));
  if ($("cs")) $("cs").onclick = () => V.saveCsv(`ecoatlas-compare-${C.map(c => c.split("+")[0]).join("-")}.csv`, [["indicator_id", "indicator", "territory_code", "territory", "value", "unit", "period", "value_rule", "data_type", "source", "licence"],
    ...shown.filter(m => !V.isNational(m)).flatMap(m => C.map(c => { const r = valueOf(c, m), ys = V.yearsOf(D[m.id]); return [m.id, OE.indLabel(m), c, V.nameOf(c), r.v, m.unit, ys.length > 1 ? ys[ys.length - 1] : m.period, {regional: "published regional value", region_val: "value of the containing region", med_n: `median of ${r.n} districts`, sum_n: `sum of ${r.n} districts`, mode_n: `most common in ${r.n} districts`}[r.how] || "district value", m.measurement_type, m.source, m.licence]; }))]);
}
draw(); compareBar(); V.wireSearch($("find"), c => location.href = V.territoryUrl(c));
const map = V.Sheet($("host"), {region: R, onPick: c => { if (c) location.href = V.territoryUrl(isR && cur && V.isRegional(cur) ? R : c, cur.id); },
  onHover(c) { hov(c); }});
let cur, vals;
function hov(c) { const e = $("hv"); if (e) e.textContent = c && vals.get(V.isRegional(cur) ? R : c) != null ? `${V.nameOf(c)}: ${V.fmt(cur, vals.get(c))} ${V.unitOf(cur)}` : ""; }
function show(m) {
  if (V.isNational(m)) return; cur = m; const reg = V.isRegional(m), lv = reg ? "r" : "d", scale = V.scaleFor(m, D[m.id], lv); vals = V.valuesFor(m, D[m.id], lv);
  map.paint({vals, scale, level: lv, sel: isR ? null : group, fmt: v => `${V.fmt(m, v)} ${V.unitOf(m)}`});
  const ks = scale.cat ? [...new Set([...vals].filter(a => a[0].startsWith(R)).map(a => a[1]))].map(c => `<i style="background:${scale.of(c)};margin-right:6px"></i><span>${OE.fmtInd(m, c)}</span>`).join("")
    : `<span>${V.fmt(m, scale.lo)}</span>${scale.colors.map(c => `<i style="background:${c}"></i>`).join("")}<span class="e">${V.fmt(m, scale.hi)} ${esc(V.unitOf(m))}</span>`;
  $("mcap").innerHTML = `<b>${esc(nm(m))}</b>, ${esc(V.yearsOf(D[m.id]).length > 1 ? V.yearsOf(D[m.id]).pop() : OE.periodOf(m))}${reg ? ". " + x("regional_only") : ""}<div class="key">${ks}</div><div class="soft desk" id="hv" style="min-height:22px"></div>`;
}
function toggle(el) {
  const m = M(el.dataset.id), b = el.querySelector("button"), on = b.getAttribute("aria-expanded") === "true";
  document.querySelectorAll(".more").forEach(e => e.remove()); document.querySelectorAll(".r").forEach(e => { e.removeAttribute("data-on"); e.querySelector("button").setAttribute("aria-expanded", "false"); });
  show(m); if (on) return; el.dataset.on = "1"; b.setAttribute("aria-expanded", "true");
  const num = !OE.isCategorical(m), loc = !V.isNational(m) && !V.isRegional(m) ? [...V.valuesFor(m, D[m.id], "d")].filter(a => a[0].startsWith(R)).sort((a, z) => num ? z[1] - a[1] : 0) : [];
  const sc = V.scaleFor(m, D[m.id], "d"), mx = num && loc.length ? Math.max(...loc.map(a => Math.abs(a[1]))) || 1 : 1, r = get(m), pts = trend(m);
  const bars = loc.length ? `<div><h3>${x("each")}</h3><div class="bars"${num ? "" : ' style="columns:1"'}>${loc.map(([k, v]) => num ? `<a href="${V.territoryUrl(k, m.id)}"><span>${esc(V.listName(k))}</span><i style="width:${Math.max(1, Math.abs(v) / mx * 100)}%;background:${sc.of(v)}"></i><span>${V.fmt(m, v)}</span></a>` : `<a style="grid-template-columns:112px 1fr" href="${V.territoryUrl(k, m.id)}"><span>${esc(V.listName(k))}</span><span style="text-align:left">${OE.fmtInd(m, v)}</span></a>`).join("")}</div></div>` : "<div></div>";
  el.insertAdjacentHTML("beforeend", `<div class="more">${bars}<div>${pts.length > 2 ? `<h3>${x("col_trend")}</h3><div class="tr">${V.spark(pts, 260, 60)}<div><span>${pts[0][0]}: ${V.fmt(m, pts[0][1])}</span><span>${pts[pts.length - 1][0]}: ${V.fmt(m, pts[pts.length - 1][1])}</span></div></div>${trendText(m, pts)}` : ""}<div class="src" style="margin-top:8px">${r.v === 0 && pts.length > 2 && pts.every(p => p[1] === 0) ? `<p>${x("src_zero")}</p>` : ""}<p>${x(V.kind(m)).replace(/^./, a => a.toUpperCase())}, ${esc(OE.T("geo_" + m.spatial_support))}.</p>${m.rankable === false ? `<p>${x("norank")}</p>` : ""}<p>${esc(OE.sourceShort(m))}. <a href="${OE.sourcesUrl(m.id)}">${esc(OE.T("source_method_link"))}</a></p>${V.isNational(m) ? "" : `<p><a href="${V.atlasUrl(m.id, key)}">${x("on_atlas")}</a></p>`}</div></div></div>`);
}
function wire() { document.querySelectorAll(".r").forEach(el => el.querySelector("button").onclick = () => toggle(el)); }
/* Tabs show one theme at a time; "All" shows the whole list. */
let theme = ""; const phone = matchMedia("(max-width:899px)");
function tab(id, move) { if (!$("tab-" + id.slice(2))) id = "g-climate"; theme = id;
  document.querySelectorAll(".grp").forEach(g => { g.classList.toggle("on", id === "g-all" || g.id === id); });
  $("tabs").querySelectorAll("a").forEach(a => { const o = a.hash === "#" + id; a.setAttribute("aria-selected", o); a.tabIndex = o ? 0 : -1; if (o) $("tabs").scrollLeft = a.offsetLeft - 60; });
  $("rows").setAttribute("role", "tabpanel"); $("rows").setAttribute("aria-labelledby", "tab-" + id.slice(2));
  if (move) { const u = new URL(location.href); u.hash = id; history.replaceState(null, "", u); const bar = phone.matches ? $("tabs") : document.querySelector(".bar"); if (bar.getBoundingClientRect().top <= 0) scrollBy(0, $("exp").getBoundingClientRect().top - bar.offsetHeight); } }
$("tabs").onclick = e => { const a = e.target.closest("a"); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); tab(a.hash.slice(1), true); };
$("tabs").onkeydown = e => { const l = [...$("tabs").querySelectorAll("a")], i = l.indexOf(document.activeElement), k = {ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: l.length - 1}[e.key];
  if (k == null || i < 0) { if (e.key === " " && i >= 0) { e.preventDefault(); tab(l[i].hash.slice(1), true); } return; } e.preventDefault(); const a = l[(k + l.length) % l.length]; tab(a.hash.slice(1), true); a.focus(); };
addEventListener("hashchange", () => { if (/^#g-\w+$/.test(location.hash)) tab(location.hash.slice(1)); });
tab("g-climate");
wire();
const want = q.get("ind") && shown.find(m => m.id === q.get("ind"));
show(want && !V.isNational(want) ? want : M("pm25_exposure_population_weighted"));
if (/^#(g-\w+|compare)$/.test(location.hash) && ($(location.hash.slice(1)) || location.hash === "#g-all")) { if (location.hash !== "#compare") tab(location.hash.slice(1)); $("compare").scrollIntoView(); if (location.hash === "#compare" && $("cf")) $("cf").focus({preventScroll: true}); }
else if (want) { tab("g-" + V.themeOf(want.id).id); const el = $("r-" + want.id); toggle(el); el.scrollIntoView({block: "center"}); }
})();
