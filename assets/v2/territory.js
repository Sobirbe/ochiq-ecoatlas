(async () => {
"use strict";
const V = window.V2, OE = window.OE, {x} = V, esc = OE.esc, $ = i => document.getElementById(i);
await V.start(); V.chrome("nav_terr");
const q = new URLSearchParams(location.search); let code = q.get("soato") || "1703";
const isR = code.length === 4, group = isR ? null : OE.geo().features.map(f => f.properties.map_group).find(g => g.split("+").includes(code));
if (!(isR ? V.regions().includes(code) : group)) { code = "1703"; location.replace(V.territoryUrl(code)); return; }
const R = code.slice(0, 4), key = isR ? code : group, n = V.nameOf(key);
document.title = n + " | EcoAtlas";
const shown = OE.registry().indicators.filter(m => m.show_in_profile !== false && !["population_context", "district_area_context"].includes(m.id));
const need = [...new Set([...shown.map(m => m.id), "population_context", "district_area_context"])];
const D = Object.fromEntries(await Promise.all(need.map(async i => [i, await OE.series(i)])));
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
$("app").innerHTML = `<aside class="side"><h1>${esc(n)}</h1><p class="sub">${isR ? `${x("lvl_d")}: ${nd}` : `<a href="${V.territoryUrl(R)}">${esc(OE.regionName(R))}</a>`}</p>
<div class="host" id="host"></div><div class="mcap" id="mcap"></div></aside>
<section class="main"><div class="facts">${facts}</div>
<div class="diff"><h2>${x("stands")}</h2><ul>${gaps.map(g => `<li><b>${esc(OE.indLabel(g.m))}</b>${V.fmt(g.m, g.r.v)} ${esc(V.unitOf(g.m))}, ${x(g.up ? "above" : "below", {p: g.p})}</li>`).join("")}</ul></div>
<nav class="tabs" id="tabs"></nav><p class="soft" style="padding:8px 8px 0;font-size:14px">${x("section")}. ${x(isR ? "dark_r" : "dark_d")}.</p><div class="hd"><span>${x("col_ind")}</span><span>${x("col_val")}</span><span>${x("col_dist")}</span><span>${x("col_med")}</span><span class="p">${x("col_trend")}</span></div><div id="rows"></div>
<p style="margin-top:20px"><a class="go" href="index.html?soato=${code}&report=analytical&lang=${OE.LANG}">${esc(OE.T("report_btn"))}</a></p></section>`;
$("foot").innerHTML = `<p>${x("proto")} ${esc(OE.T("boundaries_attribution"))}</p>`;
const groups = V.THEMES.map(t => ({t, ms: t.fam.flatMap(f => f.ids).map(M).filter(m => shown.includes(m))})).filter(g => g.ms.length);
$("tabs").innerHTML = groups.map(g => `<a href="#g-${g.t.id}">${x("t_" + g.t.id)}</a>`).join("");
const dark = c => isR ? c.startsWith(code) : c === group;
const nm = m => OE.indLabel(m), trend = m => { if (OE.isCategorical(m)) return []; return V.yearsOf(D[m.id]).map(y => [y, get(m, y).v]).filter(p => p[1] != null); };
function row(m) {
  const r = get(m), cat = OE.isCategorical(m), nat = V.isNational(m), reg = V.isRegional(m);
  const vs = nat || cat ? null : V.valuesFor(m, D[m.id], reg ? "r" : "d"), pts = trend(m);
  const sv = vs && vs.size ? `<svg viewBox="0 0 220 36" width="100%" height="36" preserveAspectRatio="none" aria-hidden="true">${V.sectionSvg(vs, null, 220, 36, {dark: reg ? c => c === R : dark}).svg}</svg>` : "";
  return `<article class="r" id="r-${m.id}" data-id="${m.id}"><button aria-expanded="false"><span class="n">${esc(nm(m))}<small>${esc(V.periodKind(m, pts.length > 1 ? pts[pts.length - 1][0] : ""))}</small></span>` +
    `<span class="v${cat ? " t" : ""}">${V.fmt(m, r.v)}<small>${r.v == null ? x("no_data") : esc(V.unitOf(m))}${note(r) ? ` ${cat ? "" : "<br>"}${note(r)}` : ""}</small></span><span class="s">${sv}</span>` +
    `<span class="m">${vs && vs.size ? `<small>${x(reg ? "med_r" : "col_med")}</small>${V.fmt(m, V.median([...vs.values()]))}${reg ? `<em>${x("med_r")}</em>` : ""}` : ""}</span><span class="p">${pts.length > 2 ? V.spark(pts, 92, 30) : ""}</span></button></article>`;
}
$("rows").innerHTML = groups.map(g => `<section class="grp" id="g-${g.t.id}"><h2>${x("t_" + g.t.id)}</h2>${g.ms.map(row).join("")}</section>`).join("");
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
  el.insertAdjacentHTML("beforeend", `<div class="more">${bars}<div>${pts.length > 2 ? `<h3>${x("col_trend")}</h3><div class="tr">${V.spark(pts, 260, 60)}<div><span>${pts[0][0]}: ${V.fmt(m, pts[0][1])}</span><span>${pts[pts.length - 1][0]}: ${V.fmt(m, pts[pts.length - 1][1])}</span></div></div>` : ""}<div class="src" style="margin-top:8px">${r.v === 0 && pts.length > 2 && pts.every(p => p[1] === 0) ? `<p>${x("src_zero")}</p>` : ""}<p>${x(V.kind(m)).replace(/^./, a => a.toUpperCase())}, ${esc(OE.T("geo_" + m.spatial_support))}.</p>${m.rankable === false ? `<p>${x("norank")}</p>` : ""}<p>${esc(OE.sourceShort(m))}. <a href="${OE.sourcesUrl(m.id)}">${esc(OE.T("source_method_link"))}</a></p>${V.isNational(m) ? "" : `<p><a href="${V.atlasUrl(m.id, key)}">${x("on_atlas")}</a></p>`}</div></div></div>`);
}
document.querySelectorAll(".r").forEach(el => el.querySelector("button").onclick = () => toggle(el));
/* Phone: the tabs switch themes, so the page shows one at a time. */
const phone = matchMedia("(max-width:899px)");
function tab(id) { document.querySelectorAll(".grp").forEach(g => g.classList.toggle("on", g.id === id));
  if (phone.matches) $("tabs").querySelectorAll("a").forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }
$("tabs").onclick = e => { const a = e.target.closest("a"); if (!a) return; if (phone.matches) { e.preventDefault(); tab(a.hash.slice(1)); if ($("tabs").getBoundingClientRect().top <= 0) $("rows").scrollIntoView(); } };
tab("g-climate");
const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !phone.matches) $("tabs").querySelectorAll("a").forEach(a => { const on = a.hash === "#" + e.target.id; on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); if (on) $("tabs").scrollLeft = a.offsetLeft - 60; }); }), {rootMargin: "-60px 0px -75% 0px"});
document.querySelectorAll(".grp").forEach(g => spy.observe(g));
const want = q.get("ind") && shown.find(m => m.id === q.get("ind"));
show(want && !V.isNational(want) ? want : M("pm25_exposure_population_weighted"));
if (want) { tab("g-" + V.themeOf(want.id).id); const el = $("r-" + want.id); toggle(el); el.scrollIntoView({block: "center"}); }
})();
