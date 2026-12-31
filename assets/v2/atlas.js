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
const mobile = matchMedia("(max-width:899px)");
let m, s, scale, vals, order = [], openTheme = V.themeOf(S.id).id;
const pick = c => { S.sel = c && S.level === "r" && c.length > 4 ? c.slice(0, 4) : c; if (S.sel && S.sel.length === 4 && S.level === "d") S.level = "r";
  if (S.sel && S.sel.length > 4 && S.level === "r" && !V.isRegional(m)) S.level = "d"; draw(); };
const map = V.Sheet($("host"), {onPick: pick, onHover(c, e) { tip(c, e); mark(c); }});
$("zi").onclick = () => map.zoomBy(1.7); $("zo").onclick = () => map.zoomBy(1 / 1.7); $("zr").onclick = () => map.reset();
document.querySelectorAll(".lvl button").forEach(b => b.onclick = () => { S.level = b.dataset.l;
  if (S.sel) S.sel = S.level === "r" ? S.sel.slice(0, 4) : S.sel.length === 4 ? null : S.sel; draw(); });
const val = v => `${V.fmt(m, v)}${v == null ? "" : " " + esc(V.unitOf(m))}`;
const T2 = V.tipper($("tip"), $("host")); const tip = (c, e, low) => T2(c, e, c ? (vals.get(c) == null ? x("no_data") : val(vals.get(c))) : "", low);
let bar = {mark() {}}; const mark = c => bar.mark(c);
function controls() {
  const T = V.themeOf(S.id), F = V.famOf(S.id), mapped = t => t.fam.filter(f => !V.isNational(OE.meta(f.ids[0])));
  const vs = F.ids.length > 1 ? `<select class="sel-in" id="var">${F.ids.map(i => `<option value="${i}"${i === S.id ? " selected" : ""}>${esc(OE.indLabel(OE.meta(i)))}</option>`).join("")}</select>` : "";
  const nat = t => { const n = t.fam.filter(f => V.isNational(OE.meta(f.ids[0]))); return n.length ? `<div class="nat">${x("national_only")}${n.map(f => `<a href="${f.ids[0].startsWith("aral") ? "aral.html" : "plates.html"}?lang=${OE.LANG}">${esc(V.famName(f))}</a>`).join("")}</div>` : ""; };
  const find = `${V.searchBox("find", x("find"), "wide")}`;
  $("ctl").innerHTML = mobile.matches ? `<label>${esc(OE.T("col_theme"))}<select class="sel-in" id="mt">${V.THEMES.map(t => `<option value="${t.id}"${t === T ? " selected" : ""}>${x("t_" + t.id)}</option>`).join("")}</select></label>
    <label>${x("col_ind")}<select class="sel-in" id="mi">${mapped(T).map(f => `<option value="${f.ids[0]}"${f === F ? " selected" : ""}>${esc(V.famName(f))}</option>`).join("")}</select></label>${vs ? `<label class="wide">${x("variant")}${vs}</label>` : ""}${find}`
    : find + V.THEMES.map(t => `<button class="th" data-th="${t.id}" aria-expanded="${t.id === openTheme}">${x("t_" + t.id)}<i>${t.ramp.map(c => `<b style="background:${c}"></b>`).join("")}</i></button>` +
      (t.id === openTheme ? `<div class="fams">${mapped(t).map(f => `<button data-id="${f.ids[0]}" aria-pressed="${f === F}">${esc(V.famName(f))}</button>${f === F && vs ? `<label>${x("variant")}${vs}</label>` : ""}`).join("")}${nat(t)}</div>` : "")).join("");
  const set = id => { S.id = id; S.year = null; openTheme = V.themeOf(id).id; load(); };
  $("ctl").querySelectorAll("[data-th]").forEach(b => b.onclick = () => { openTheme = openTheme === b.dataset.th ? "" : b.dataset.th; controls(); document.querySelector(`[data-th="${b.dataset.th}"]`).focus(); });
  $("ctl").querySelectorAll("[data-id]").forEach(b => b.onclick = () => set(b.dataset.id));
  if ($("var")) $("var").onchange = e => set(e.target.value);
  if ($("mt")) { $("mt").onchange = e => set(mapped(V.THEMES.find(t => t.id === e.target.value))[0].ids[0]); $("mi").onchange = e => set(e.target.value); }
  V.wireSearch($("find"), c => { const k = keyOf(c); S.level = k.length === 4 ? "r" : "d"; pick(k); map.focus(S.sel); });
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
  bar = V.sectionBlock($("sec"), {m, scale, vals, lv, sel: S.sel, h: mobile.matches ? 52 : 74, onPick: k => { $("tip").hidden = true; pick(k); }, onHover: (k, e) => { map.hover(k); tip(k, e, true); }});
  order = bar.order;
}
/* Map image: drawn afresh at a fixed size, with legend, period, unit,
   source, licence, version and address, so it can stand alone. */
const wrap = (t, n) => String(t).split(/\s+/).reduce((a, w) => { const l = a[a.length - 1]; if (l && (l + " " + w).length > n) a.push(w); else a[a.length - 1] = (l + " " + w).trim(); return a; }, [""]);
function mapSvg(lv) {
  const W = 1400, H = 860, box = document.createElement("div"); box.className = "host"; box.style.cssText = `position:absolute;left:-9999px;top:0;width:${W}px;height:${H}px`;
  $("app").append(box);
  V.Sheet(box, {}).paint({vals, scale, level: lv, sel: S.sel, fmt: v => V.fmt(m, v)});
  const svg = box.querySelector("svg");
  svg.querySelectorAll("path,rect,text").forEach(e => { if (e.closest("defs")) return; const c = getComputedStyle(e);
    for (const k of ["fill", "stroke", "stroke-width", "stroke-dasharray", "opacity", "paint-order", "stroke-linejoin", ...(e.tagName === "text" ? ["font-size", "font-weight", "font-style"] : [])]) e.style.setProperty(k, c.getPropertyValue(k));
    if (e.getAttribute("vector-effect") || c.vectorEffect !== "none") e.style.vectorEffect = c.vectorEffect;
    for (const a of ["class", "tabindex", "role", "aria-label", "data-g"]) e.removeAttribute(a); });
  const body = svg.innerHTML; box.remove();
  const t = (px, py, z, str, more = "") => `<text x="${px}" y="${py}" font-size="${z}" fill="#16382a" ${more}>${esc(str)}</text>`;
  const title = wrap(OE.indLabel(m) + (S.sel ? ". " + V.nameOf(S.sel) : ""), 78), top = 30 + title.length * 38;
  let ly = top + 40 + H + 34, lx = 34, leg = "";
  const items = scale.cat ? scale.cat.map(c => [scale.of(c), OE.fmtInd(m, c).replace(/<[^>]+>/g, "")])
    : scale.colors.map((c, i) => [c, `${V.fmt(m, i ? scale.breaks[i - 1] : scale.lo)} – ${V.fmt(m, i < scale.breaks.length ? scale.breaks[i] : scale.hi)}`]);
  for (const [c, l] of [...items, ["url(#nd)", OE.T("no_data")]]) { const w = 50 + l.length * 10; if (lx + w > W - 20) { lx = 34; ly += 30; }
    leg += `<rect x="${lx}" y="${ly - 15}" width="30" height="18" fill="${c}" stroke="#53675a" stroke-width=".6"/>` + t(lx + 38, ly, 18, l); lx += w; }
  const notes = [`${x(V.kind(m)).replace(/^./, a => a.toUpperCase())}, ${OE.T("geo_" + m.spatial_support)}`, `${OE.T("source")}: ${m.source}`, `${OE.T("licence_label")}: ${m.licence || ""}`, OE.T("footer_note"),
    `EcoAtlas ${OE.BUILD}, ${OE.T("print_date_label")}: ${new Date().toISOString().slice(0, 10)}`, location.href].flatMap(a => wrap(a, 165));
  const h = ly + 22 + notes.length * 21 + 16;
  return {w: W, h, text: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" font-family="'Arial Narrow',Arial,'Noto Sans',sans-serif"><title>${esc(OE.indLabel(m))}</title><rect width="${W}" height="${h}" fill="#fff"/>` +
    title.map((l, i) => t(34, 44 + i * 38, 32, l, 'font-weight="700"')).join("") + t(34, top + 24, 21, $("subt").textContent) +
    `<svg x="0" y="${top + 40}" width="${W}" height="${H}">${body}</svg>${leg}${notes.map((l, i) => t(34, ly + 40 + i * 21, 15, l)).join("")}</svg>`};
}
async function saveMap(lv, type) {
  const {w, h, text} = mapSvg(lv); let blob = new Blob([text], {type: "image/svg+xml"});
  if (type === "png") { const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text); await img.decode();
    const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); blob = await new Promise(r => c.toBlob(r, "image/png")); }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `ecoatlas-${m.id}-${S.year || "period"}${S.sel ? "-" + S.sel.split("+")[0] : ""}.${type}`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const how = r => r.how === "regional" || r.how === "none" ? "" : x(r.how, {n: r.n});
function info(lv) {
  const c = S.sel, num = !scale.cat, srcs = `<div class="src"><p>${x(V.kind(m)).replace(/^./, a => a.toUpperCase())}, ${esc(OE.T("geo_" + m.spatial_support))}.</p>${m.rankable === false ? `<p>${x("norank")}</p>` : ""}<p>${esc(OE.sourceShort(m))}. <a href="${OE.sourcesUrl(m.id)}">${esc(OE.T("source_method_link"))}</a></p></div>`;
  const save = `<button class="lnk" id="save">${x("save")}</button><button class="lnk" data-img="png">${esc(OE.T("download_png"))}</button><button class="lnk" data-img="svg">${esc(OE.T("download_map"))}</button>`, med = num && order.length ? V.median(order.map(a => a[1])) : null;
  let h;
  if (c) {
    const r = c.length === 4 ? V.regionValue(m, s, c, S.year) : {v: vals.get(c) ?? null}, v = r.v;
    const greater = order.filter(a => a[1] > v).length, pts = num ? (c.length === 4 ? V.yearsOf(s).map(y => [y, V.regionValue(m, s, c, y).v]).filter(p => p[1] != null) : OE.points(s, c).filter(p => /^\d{4}$/.test(p[0]))) : [];
    const pr = c.length > 4 ? V.regionValue(m, s, c.slice(0, 4), S.year) : null;
    h = `<h2>${esc(V.nameOf(c))}</h2>${c.length > 4 ? `<p class="soft">${esc(OE.regionName(c.slice(0, 4)))}</p>` : ""}<p class="big${num ? "" : " txt"}">${V.fmt(m, v)} <small>${v == null ? x("no_data") : esc(V.unitOf(m))}</small></p>${c.length === 4 && how(r) ? `<p class="soft">${how(r)}</p>` : ""}` +
      (num && v != null ? `${m.rankable === false ? "" : `<p>${x("rank", {r: greater + 1, n: order.length})}</p>`}<dl>${pr && pr.v != null && !V.isSum(m) ? `<dt>${esc(V.short(OE.regionName(c.slice(0, 4))))}, ${x("med_n", {n: pr.n})}</dt><dd>${V.fmt(m, pr.v)}</dd>` : ""}<dt>${x(lv === "r" ? "med_r" : "med_d")}</dt><dd>${V.fmt(m, med)}</dd></dl>` : "") +
      (pts.length > 2 ? `<div class="tr">${V.spark(pts, 280, 62)}<div><span>${pts[0][0]}: ${V.fmt(m, pts[0][1])}</span><span>${pts[pts.length - 1][0]}: ${V.fmt(m, pts[pts.length - 1][1])}</span></div></div>` : "") +
      `<div class="acts"><a class="go" href="${V.territoryUrl(c, S.id)}">${x("open")}</a><a class="lnk" style="line-height:32px" href="${V.territoryUrl(c, S.id)}#compare">${x("compare")}</a><button class="lnk" id="clr">${x("clear")}</button>${save}</div>`;
  } else {
    const li = a => a.map(([k, v]) => `<li><button data-c="${k}"><span>${esc(V.listName(k))}</span><span>${V.fmt(m, v)}</span></button></li>`).join("");
    h = `<h2>${x("uz")}</h2>` + (num ? `<p class="big">${V.fmt(m, med)} <small>${esc(V.unitOf(m))}</small></p><p class="soft">${x(lv === "r" ? "med_r" : "med_d")}</p>` +
      `<h3>${x("highest")}</h3><ul class="lst">${li(order.slice(-5).reverse())}</ul><h3>${x("lowest")}</h3><ul class="lst">${li(order.slice(0, 5))}</ul>` : "") + `<div class="acts">${save}</div>`;
  }
  $("info").innerHTML = h + srcs;
  $("info").querySelectorAll("[data-c]").forEach(b => b.onclick = () => pick(b.dataset.c));
  if ($("clr")) $("clr").onclick = () => pick(null);
  $("info").querySelectorAll("[data-img]").forEach(b => b.onclick = () => saveMap(lv, b.dataset.img));
  $("save").onclick = () => V.saveCsv(`ecoatlas-${m.id}-${S.year || "latest"}.csv`, [["indicator_id", "territory_code", "territory", "year_or_period", "value", "unit", "level", "data_type", "source", "licence"],
    ...[...vals].map(([k, v]) => [m.id, k, V.nameOf(k), S.year || m.period, v, m.unit, lv === "r" ? (V.isRegional(m) ? "region (published)" : V.isSum(m) ? "region (sum of districts)" : "region (median of districts)") : "district", V.kind(m), m.source, m.licence])]);
}
mobile.addEventListener("change", () => { controls(); draw(); });
let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => section(V.isRegional(m) ? "r" : S.level), 120); });
await load(); if (S.sel && q.get("zoom")) map.focus(S.sel);
})();
