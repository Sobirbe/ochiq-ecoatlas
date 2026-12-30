(async () => {
"use strict";
const V = window.V2, OE = window.OE, {x} = V, esc = OE.esc, $ = i => document.getElementById(i);
await V.start(); V.chrome("nav_atlas");
const q = new URLSearchParams(location.search);
const S = {id: q.get("ind"), year: q.get("year"), level: q.get("level") === "r" ? "r" : "d", sel: q.get("t")};
if (!OE.registry().indicators.some(m => m.id === S.id) || V.isNational(OE.meta(S.id))) S.id = "pm25_exposure_population_weighted";
const keyOf = c => c.length === 4 ? c : (OE.geo().features.map(f => f.properties.map_group).find(g => g.split("+").includes(c)) || null);
if (S.sel) S.sel = keyOf(S.sel);
$("app").innerHTML = `<aside class="ctl" id="ctl"></aside>
<section class="mapcol"><div class="mhead"><div><h1 id="ttl"></h1><p class="soft" id="subt"></p></div><div class="lvl" role="group" aria-label="${x("level")}"><button data-l="d">${x("lvl_d")}</button><button data-l="r">${x("lvl_r")}</button></div></div>
<div class="mapbox"><div class="host" id="host"></div><div class="zm"><button id="zi" aria-label="${x("zoom_in")}">+</button><button id="zo" aria-label="${x("zoom_out")}">−</button><button id="zr" aria-label="${x("whole")}" title="${x("whole")}"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 6V2h4M12 2h4v4M16 12v4h-4M6 16H2v-4"/></svg></button></div><div class="tip" id="tip" hidden></div></div>
<div class="yr" id="yr" hidden></div><div class="sec" id="sec"></div></section>
<aside class="info" id="info" aria-live="polite"></aside>`;
$("foot").innerHTML = `<p>${x("proto")}</p><p>${esc(OE.T("boundaries_attribution"))}</p>`;
const mobile = matchMedia("(max-width:899px)");
let m, s, scale, vals, order = [], bw = 1, openTheme = V.themeOf(S.id).id;
const pick = c => { S.sel = c && S.level === "r" && c.length > 4 ? c.slice(0, 4) : c; if (S.sel && S.sel.length === 4 && S.level === "d") S.level = "r";
  if (S.sel && S.sel.length > 4 && S.level === "r" && !V.isRegional(m)) S.level = "d"; draw(); };
const map = V.Sheet($("host"), {onPick: pick, onHover(c, e) { tip(c, e); mark(c); }});
$("zi").onclick = () => map.zoomBy(1.7); $("zo").onclick = () => map.zoomBy(1 / 1.7); $("zr").onclick = () => map.reset();
document.querySelectorAll(".lvl button").forEach(b => b.onclick = () => { S.level = b.dataset.l;
  if (S.sel) S.sel = S.level === "r" ? S.sel.slice(0, 4) : S.sel.length === 4 ? null : S.sel; draw(); });
const val = v => `${V.fmt(m, v)}${v == null ? "" : " " + esc(V.unitOf(m))}`;
function tip(c, e) { const t = $("tip"); if (!c || !e || e.pointerType === "touch") { t.hidden = true; return; }
  const r = $("host").getBoundingClientRect(), v = vals.get(c); t.hidden = false;
  t.innerHTML = `<b>${esc(V.nameOf(c))}</b>${v == null ? x("no_data") : val(v)}`;
  const px = e.clientX - r.left, py = e.clientY - r.top; t.style.left = (px > r.width - 250 ? px - t.offsetWidth - 14 : px + 14) + "px"; t.style.top = Math.max(4, py > r.height - 70 ? py - 60 : py + 14) + "px"; }
function mark(c) { const p = $("cur"); if (!p) return; const i = order.findIndex(a => a[0] === c);
  p.setAttribute("d", i < 0 ? "" : `M${(i + .5) * bw - 4} 0h8l-4 6z`); }
function controls() {
  const T = V.themeOf(S.id), F = V.famOf(S.id), mapped = t => t.fam.filter(f => !V.isNational(OE.meta(f.ids[0])));
  const vs = F.ids.length > 1 ? `<select class="sel-in" id="var">${F.ids.map(i => `<option value="${i}"${i === S.id ? " selected" : ""}>${esc(OE.indLabel(OE.meta(i)))}</option>`).join("")}</select>` : "";
  const nat = t => { const n = t.fam.filter(f => V.isNational(OE.meta(f.ids[0]))); return n.length ? `<div class="nat">${x("national_only")}${n.map(f => `<a href="${f.ids[0].startsWith("aral") ? "aral.html" : "plates.html"}?lang=${OE.LANG}">${esc(V.famName(f))}</a>`).join("")}</div>` : ""; };
  const find = `<input class="find wide" id="find" list="fl" placeholder="${x("find")}" aria-label="${x("find")}"><datalist id="fl"></datalist>`;
  $("ctl").innerHTML = mobile.matches ? `<label>${esc(OE.T("col_theme"))}<select class="sel-in" id="mt">${V.THEMES.map(t => `<option value="${t.id}"${t === T ? " selected" : ""}>${x("t_" + t.id)}</option>`).join("")}</select></label>
    <label>${x("col_ind")}<select class="sel-in" id="mi">${mapped(T).map(f => `<option value="${f.ids[0]}"${f === F ? " selected" : ""}>${esc(V.famName(f))}</option>`).join("")}</select></label>${vs ? `<label class="wide">${x("variant")}${vs}</label>` : ""}${find}`
    : find + V.THEMES.map(t => `<button class="th" data-th="${t.id}" aria-expanded="${t.id === openTheme}">${x("t_" + t.id)}<i>${t.ramp.map(c => `<b style="background:${c}"></b>`).join("")}</i></button>` +
      (t.id === openTheme ? `<div class="fams">${mapped(t).map(f => `<button data-id="${f.ids[0]}" aria-pressed="${f === F}">${esc(V.famName(f))}</button>${f === F && vs ? `<label>${x("variant")}${vs}</label>` : ""}`).join("")}${nat(t)}</div>` : "")).join("");
  const set = id => { S.id = id; S.year = null; openTheme = V.themeOf(id).id; load(); };
  $("ctl").querySelectorAll("[data-th]").forEach(b => b.onclick = () => { openTheme = openTheme === b.dataset.th ? "" : b.dataset.th; controls(); document.querySelector(`[data-th="${b.dataset.th}"]`).focus(); });
  $("ctl").querySelectorAll("[data-id]").forEach(b => b.onclick = () => set(b.dataset.id));
  if ($("var")) $("var").onchange = e => set(e.target.value);
  if ($("mt")) { $("mt").onchange = e => set(mapped(V.THEMES.find(t => t.id === e.target.value))[0].ids[0]); $("mi").onchange = e => set(e.target.value); }
  V.wireSearch($("find"), $("fl"), c => { const k = keyOf(c); S.level = k.length === 4 ? "r" : "d"; pick(k); map.focus(S.sel); });
}
async function load() { m = OE.meta(S.id); s = await OE.series(S.id); const ys = V.yearsOf(s); if (!ys.includes(S.year)) S.year = ys.length > 1 ? ys[ys.length - 1] : null; controls(); draw(); }
function draw() {
  const reg = V.isRegional(m), lv = reg ? "r" : S.level, ys = V.yearsOf(s);
  if (reg && S.sel && S.sel.length > 4) S.sel = S.sel.slice(0, 4);
  scale = V.scaleFor(m, s, lv); vals = V.valuesFor(m, s, lv, S.year);
  document.querySelectorAll(".lvl button").forEach(b => { b.setAttribute("aria-pressed", b.dataset.l === lv); b.disabled = reg && b.dataset.l === "d"; });
  $("ttl").textContent = OE.indLabel(m); document.title = OE.indLabel(m) + " | EcoAtlas";
  $("subt").innerHTML = `${esc(S.year || OE.periodOf(m))}${V.unitOf(m) ? ", " + esc(V.unitOf(m)) : ""}${reg ? ". " + x("regional_only") : ""}`;
  map.paint({vals, scale, level: lv, sel: S.sel, fmt: v => `${V.fmt(m, v)} ${V.unitOf(m)}`});
  if (ys.length > 1) { $("yr").hidden = false;
    if (!$("yin") || $("yr").dataset.id !== S.id) { $("yr").dataset.id = S.id; $("yr").innerHTML = `<output id="yo"></output><span class="soft">${ys[0]}</span><input id="yin" type="range" min="0" max="${ys.length - 1}" aria-label="${esc(OE.T("year_label"))}"><span class="soft">${ys[ys.length - 1]}</span>`;
      $("yin").oninput = e => { S.year = ys[e.target.value]; draw(); }; }
    $("yin").value = ys.indexOf(S.year); $("yin").setAttribute("aria-valuetext", S.year); $("yo").textContent = S.year;
  } else $("yr").hidden = true;
  section(lv); info(lv);
  const u = new URL(location.href); u.search = ""; for (const [k, v] of [["ind", S.id], ["year", S.year], ["level", lv === "r" ? "r" : ""], ["t", S.sel], ["lang", OE.LANG]]) if (v) u.searchParams.set(k, v); history.replaceState(null, "", u);
}
function section(lv) {
  const el = $("sec");
  if (scale.cat) { order = []; el.innerHTML = `<div class="cap">${x("section_c")}</div><div class="cats">${scale.cat.map(c => `<span><i style="background:${scale.of(c)}"></i>${OE.fmtInd(m, c)} <b>${[...vals.values()].filter(v => v === c).length}</b></span>`).join("")}</div>`; return; }
  const w = Math.max(200, el.clientWidth - (mobile.matches ? 8 : 46)), h = mobile.matches ? 52 : 74, c = V.sectionSvg(vals, scale, w, h); order = c.order; bw = c.bw;
  let lab = "", lines = "", prev = -99; const put = (px, t) => lab += `<span style="left:${px / w * 100}%">${t}</span>`;
  put(0, V.fmt(m, order[0][1]));
  for (const b of scale.breaks) { const i = order.findIndex(a => a[1] >= b); if (i < 1) continue; const px = i * bw; if (px > 60 && px < w - 48 && px - prev > 48) { put(px, V.fmt(m, b)); lines += `<path d="M${px} 8V${h + 8}" stroke="#16382a" stroke-width=".8" stroke-dasharray="2 2"/>`; prev = px; } }
  put(w, V.fmt(m, order[order.length - 1][1]));
  const si = order.findIndex(a => a[0] === S.sel), miss = (lv === "r" ? 14 : 205) - order.length;
  el.innerHTML = `<div class="cap"><span>${x(lv === "r" ? "section_r" : "section")}</span>${miss ? `<span>${x("no_data")}: ${miss}</span>` : ""}</div><svg id="ssvg" viewBox="0 0 ${w} ${h + 8}" height="${h + 8}" role="img" aria-label="${x("section")}"><g transform="translate(0 8)">${c.svg}</g>${lines}${si >= 0 ? `<path d="M${(si + .5) * bw - 5} 0h10l-5 8z" fill="#0b1f16"/><path d="M${(si + .5) * bw} 6V${h + 8}" stroke="#0b1f16" stroke-width="1.4"/>` : ""}<path id="cur" fill="#53675a"/></svg><div class="scale">${lab}</div>`;
  const hit = e => { const r = $("ssvg").getBoundingClientRect(); return order[Math.max(0, Math.min(order.length - 1, Math.floor((e.clientX - r.left) / r.width * order.length)))][0]; };
  $("ssvg").onpointermove = e => { const k = hit(e); map.hover(k); mark(k); const r = $("host").getBoundingClientRect(); const t = $("tip"); t.hidden = false; t.innerHTML = `<b>${esc(V.nameOf(k))}</b>${val(vals.get(k))}`; t.style.left = Math.min(r.width - 210, Math.max(0, e.clientX - r.left - 60)) + "px"; t.style.top = r.height - 66 + "px"; };
  $("ssvg").onpointerleave = () => { map.hover(null); mark(null); $("tip").hidden = true; };
  $("ssvg").onclick = e => { $("tip").hidden = true; pick(hit(e)); };
}
const how = r => r.how === "regional" || r.how === "none" ? "" : x(r.how, {n: r.n});
function info(lv) {
  const c = S.sel, num = !scale.cat, srcs = `<div class="src"><p>${x(V.kind(m)).replace(/^./, a => a.toUpperCase())}, ${esc(OE.T("geo_" + m.spatial_support))}.</p>${m.rankable === false ? `<p>${x("norank")}</p>` : ""}<p>${esc(OE.sourceShort(m))}. <a href="${OE.sourcesUrl(m.id)}">${esc(OE.T("source_method_link"))}</a></p></div>`;
  const save = `<button class="lnk" id="save">${x("save")}</button>`, med = num && order.length ? V.median(order.map(a => a[1])) : null;
  let h;
  if (c) {
    const r = c.length === 4 ? V.regionValue(m, s, c, S.year) : {v: vals.get(c) ?? null}, v = r.v;
    const greater = order.filter(a => a[1] > v).length, pts = num ? (c.length === 4 ? V.yearsOf(s).map(y => [y, V.regionValue(m, s, c, y).v]).filter(p => p[1] != null) : OE.points(s, c).filter(p => /^\d{4}$/.test(p[0]))) : [];
    const pr = c.length > 4 ? V.regionValue(m, s, c.slice(0, 4), S.year) : null;
    h = `<h2>${esc(V.nameOf(c))}</h2>${c.length > 4 ? `<p class="soft">${esc(OE.regionName(c.slice(0, 4)))}</p>` : ""}<p class="big${num ? "" : " txt"}">${V.fmt(m, v)} <small>${v == null ? x("no_data") : esc(V.unitOf(m))}</small></p>${c.length === 4 && how(r) ? `<p class="soft">${how(r)}</p>` : ""}` +
      (num && v != null ? `${m.rankable === false ? "" : `<p>${x("rank", {r: greater + 1, n: order.length})}</p>`}<dl>${pr && pr.v != null && !V.isSum(m) ? `<dt>${esc(V.short(OE.regionName(c.slice(0, 4))))}, ${x("med_n", {n: pr.n})}</dt><dd>${V.fmt(m, pr.v)}</dd>` : ""}<dt>${x(lv === "r" ? "med_r" : "med_d")}</dt><dd>${V.fmt(m, med)}</dd></dl>` : "") +
      (pts.length > 2 ? `<div class="tr">${V.spark(pts, 280, 62)}<div><span>${pts[0][0]}: ${V.fmt(m, pts[0][1])}</span><span>${pts[pts.length - 1][0]}: ${V.fmt(m, pts[pts.length - 1][1])}</span></div></div>` : "") +
      `<div class="acts"><a class="go" href="${V.territoryUrl(c, S.id)}">${x("open")}</a><button class="lnk" id="clr">${x("clear")}</button>${save}</div>`;
  } else {
    const li = a => a.map(([k, v]) => `<li><button data-c="${k}"><span>${esc(V.listName(k))}</span><span>${V.fmt(m, v)}</span></button></li>`).join("");
    h = `<h2>${x("uz")}</h2>` + (num ? `<p class="big">${V.fmt(m, med)} <small>${esc(V.unitOf(m))}</small></p><p class="soft">${x(lv === "r" ? "med_r" : "med_d")}</p>` +
      `<h3>${x("highest")}</h3><ul class="lst">${li(order.slice(-5).reverse())}</ul><h3>${x("lowest")}</h3><ul class="lst">${li(order.slice(0, 5))}</ul>` : "") + `<div class="acts">${save}</div>`;
  }
  $("info").innerHTML = h + srcs;
  $("info").querySelectorAll("[data-c]").forEach(b => b.onclick = () => pick(b.dataset.c));
  if ($("clr")) $("clr").onclick = () => pick(null);
  $("save").onclick = () => V.saveCsv(`ecoatlas-${m.id}-${S.year || "latest"}.csv`, [["indicator_id", "territory_code", "territory", "year_or_period", "value", "unit", "level", "data_type", "source", "licence"],
    ...[...vals].map(([k, v]) => [m.id, k, V.nameOf(k), S.year || m.period, v, m.unit, lv === "r" ? (V.isRegional(m) ? "region (published)" : V.isSum(m) ? "region (sum of districts)" : "region (median of districts)") : "district", V.kind(m), m.source, m.licence])]);
}
mobile.addEventListener("change", () => { controls(); draw(); });
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => section(V.isRegional(m) ? "r" : S.level), 120); });
await load(); if (S.sel && q.get("zoom")) map.focus(S.sel);
})();
