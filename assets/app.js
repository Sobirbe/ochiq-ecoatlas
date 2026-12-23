/* Ochiq EcoAtlas front end. Map machinery (projector, regional-border
   overlay, Aral/rivers overlay, locator hierarchy) adapted from Ochiq
   Tuman index.html / language.js. Data is lazy JSON: core files load
   once; each indicator series loads on first use from data/series/.
   Phase 1 water is live: 8 series registered in data/registry.json
   (theme "water", status published in the canonical
   data/indicator_registry.json); data/water_phase1_hooks.json is the
   integration-status manifest (all live, no values). */
(() => {
"use strict";
const T = k => window.OI.t(k);
const LANG = window.OI.lang;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g,
  c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const fmt = new Intl.NumberFormat(LANG === "en" ? "en-GB" : "ru-RU",
  {maximumFractionDigits: 1});
const fmtVal = v => v == null || Number.isNaN(v) ? "—" : fmt.format(v);
const fmtInd = (m, v) => v == null || Number.isNaN(v) ? "—"
  : (m.unit === "score 0-5" || m.unit === "% of district area")
    ? new Intl.NumberFormat(LANG === "en" ? "en-GB" : "ru-RU",
        {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(v)
    : fmt.format(v);
const whenLabel = (m, l) => /^\d{4}$/.test(String(l.when)) ? String(l.when) : periodOf(m);
const qs = new URLSearchParams(location.search);
const THEMES = ["water", "land", "air", "hazards", "biodiversity"];
const PALETTES = {
  water: ["#e3f0f7", "#9cc8e2", "#4a90c2", "#1d5f8a"],
  land: ["#eef3e2", "#b5d99c", "#5da85f", "#1e6b34"],
  air: ["#f3e8f7", "#d3a6e0", "#9b59b6", "#5e2a72"],
  hazards: ["#fdf0c0", "#f5c04e", "#e07b2a", "#a8321e"],
  biodiversity: ["#e6f4ea", "#8fd0a0", "#3d9970", "#14532d"],
};
const IND_PALETTES = {  /* higher = worse stays warm even in the water theme */
  baseline_water_stress: ["#fdf0c0", "#f5c04e", "#e07b2a", "#a8321e"],
  climatic_water_deficit: ["#f7e8c9", "#e8b04b", "#c96a1e", "#8a3b12"],
};
const TUMAN = "https://sobirbe.github.io/ochiq-tuman/";

/* ---------- lazy data ---------- */
const cache = new Map();
function loadJSON(url) {
  if (!cache.has(url))
    cache.set(url, fetch(url).then(r => {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.json();
    }));
  return cache.get(url);
}
let NAMES, REGISTRY, GEO, ARAL;
async function loadCore() {
  if (NAMES) return;
  [NAMES, REGISTRY, GEO, ARAL] = await Promise.all([
    loadJSON("data/district_names.json"),
    loadJSON("data/registry.json"),
    loadJSON("data/boundaries.geojson"),
    loadJSON("data/aral_rivers.json"),
  ]);
}
const meta = id => REGISTRY.indicators.find(i => i.id === id);
const series = id => loadJSON(meta(id).series_file);

/* ---------- names & labels ---------- */
function pickName(o) {
  if (!o) return "";
  if (LANG === "uz-Cyrl") return o.name_uz_cyrl || o.name_uz_lat;
  if (LANG === "ru") return o.name_ru || o.name_uz_lat;
  if (LANG === "en") return o.name_en || o.name_uz_lat;
  if (LANG === "kaa") return o.name_kaa_lat || o.name_uz_lat; /* fallback, never invented */
  return o.name_uz_lat;
}
const districtObj = code => NAMES.districts.find(d => d.soato_code === code);
const regionObj = code => NAMES.regions.find(r => r.code === code);
const districtName = code => pickName(districtObj(code)) || code;
const regionName = code => pickName(regionObj(code)) || code;
function indLabel(m) {
  const L = m.labels || {};
  return L[{"uz": "uz-Latn", "uz-Cyrl": "uz-Cyrl", "kaa": "kaa",
            "ru": "ru", "en": "en"}[LANG]] || L.en || m.id;
}
const UNITS = {
  "%": ["%", "%", "%", "%", "%"], "°C": ["°C", "°C", "°C", "°C", "°C"],
  "mm/year": ["mm/yil", "мм/йил", "mm/jıl", "мм/год", "mm/year"],
  "thousand tons": ["ming tonna", "минг тонна", "mıń tonna", "тыс. тонн", "thousand tons"],
  "thousand hectares": ["ming gektar", "минг гектар", "mıń gektar", "тыс. га", "thousand hectares"],
  "thousand cubic meters": ["ming m³", "минг м³", "mıń m³", "тыс. м³", "thousand m³"],
  "million cubic meters": ["mln m³", "млн м³", "mln m³", "млн м³", "million m³"],
  "tonne": ["tonna", "тонна", "tonna", "тонн", "tonnes"],
  "units": ["dona", "дона", "dana", "единиц", "units"],
  "percentage points": ["foiz punkti", "фоиз пункти", "procent punkti", "проц. пунктов", "percentage points"],
  "km2": ["km²", "км²", "km²", "км²", "km²"],
  "% of district area": ["% (tuman maydoni)", "% (туман майдони)", "% (rayon maydanı)", "% площади района", "% of district area"],
  "score 0-5": ["ball (0–5)", "балл (0–5)", "ball (0–5)", "балл (0–5)", "score (0–5)"],
};
const unitLabel = m => (UNITS[m.unit] || [])[
  {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[LANG]] || m.unit;
const geoBadge = m =>
  `<span class="badge">${esc(T("geo_" + m.spatial_support))}</span>`;
const periodOf = m => {
  const p = m.period ||
    (m.years && m.years.length ? `${m.years[0]}–${m.years[m.years.length - 1]}` : "");
  const words = {summer: ["yoz", "ёз", "jaz", "лето", "summer"],
                 baseline: ["bazaviy", "базавий", "bazalıq", "базовый", "baseline"]};
  const i = {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[LANG];
  return p.replace(/summer|baseline/g, w => words[w][i]);
};

/* ---------- series values ---------- */
function resolveKey(s, code) {
  const vals = s.values || {};
  if (code in vals) return code;
  const combined = Object.keys(vals).find(k => k.split("+").includes(code));
  if (combined) return combined;               /* Namangan city+district */
  const keys = Object.keys(vals);
  if (keys.length === 1) return keys[0];       /* national / Aral series */
  return code;
}
function points(s, code) {
  const v = (s.values || {})[resolveKey(s, code)];
  if (v == null) return [];
  if (Array.isArray(v)) {
    if (v.length === 1 && s.period) return [[s.period, v[0]]].filter(p => p[1] != null);
    return s.years.map((y, i) => [y, v[i]]).filter(p => p[1] != null);
  }
  return [[s.period || "", v]];
}
const mapValue = (map, code) => map.has(code) ? map.get(code)
  : map.get([...map.keys()].find(k => k.split("+").includes(code)));
function latest(s, code) {
  const p = points(s, code);
  return p.length ? {when: p[p.length - 1][0], value: p[p.length - 1][1]} : null;
}
function latestAll(s) {
  const out = new Map();
  for (const code of Object.keys(s.values || {})) {
    const l = latest(s, code);
    if (l) out.set(code, l.value);
  }
  return out;
}
const median = arr => {
  if (!arr.length) return null;
  const a = [...arr].sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
function rankOf(map, code) {
  const v = map.get(code);
  if (v == null) return null;
  let r = 1;
  for (const x of map.values()) if (x > v) r++;
  return {rank: r, n: map.size};
}

/* ---------- map machinery (from Ochiq Tuman) ---------- */
function rings(geom) {
  const polys = geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;
  return polys.flatMap(p => p);
}
function pathFor(geom, proj) {
  let d = "";
  for (const ring of rings(geom)) {
    const step = Math.max(1, Math.floor(ring.length / 260));
    ring.forEach((pt, i) => {
      if (i % step && i !== ring.length - 1) return;
      const [x, y] = proj(pt);
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    });
    d += "Z";
  }
  return d;
}
function projector(features, w, h, opts = {}) {
  let [minX, minY, maxX, maxY] = opts.bbox || [180, 90, -180, -90];
  if (!opts.bbox) {
    const eat = ring => { for (const [x, y] of ring) {
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y); } };
    for (const f of features) for (const r of rings(f.geometry)) eat(r);
    if (opts.includeAral && ARAL)
      for (const r of [...ARAL.aral.dry, ...ARAL.aral.water]) eat(r);
  }
  const kx = Math.cos((minY + maxY) / 2 * Math.PI / 180);
  const sc = Math.min((w - 16) / Math.max(.01, (maxX - minX) * kx),
                      (h - 16) / Math.max(.01, maxY - minY));
  const ox = (w - (maxX - minX) * kx * sc) / 2, oy = (h - (maxY - minY) * sc) / 2;
  return ([x, y]) => [ox + (x - minX) * kx * sc, oy + (maxY - y) * sc];
}
/* Regional borders: district outlines stroked thick, clipped to each
   region's exterior (even-odd), so only the outer half shows. */
function regionBorderOverlay(paths, w, h, uid, sw) {
  const byRegion = new Map();
  for (const p of paths) {
    const r = p.group.slice(0, 4);
    byRegion.set(r, (byRegion.get(r) || "") + p.d);
  }
  let defs = "", overlay = "";
  for (const [r, d] of byRegion) {
    const id = uid + "-reg-" + r;
    defs += `<clipPath id="${id}"><path clip-rule="evenodd" d="M-60 -60H${w + 60}V${h + 60}H-60Z${d}"/></clipPath>`;
    overlay += `<path class="region-border" d="${d}" style="stroke-width:${sw}px" stroke-linejoin="round" clip-path="url(#${id})" pointer-events="none"/>`;
  }
  return `<defs>${defs}</defs>` + overlay;
}
function aralSvg(proj, labels = true) {
  if (!ARAL) return "";
  const path = rs => rs.map(r => r.map((pt, i) => {
    const [x, y] = proj(pt);
    return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
  }).join("") + "Z").join("");
  const line = ls => ls.map(r => r.map((pt, i) => {
    const [x, y] = proj(pt);
    return (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
  }).join("")).join("");
  const lab = (pt, k) => {
    const [x, y] = proj(pt);
    return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="font:italic 11px sans-serif;fill:#2f6da3" text-anchor="middle">${esc(T(k))}</text>`;
  };
  return `<g pointer-events="none">` +
    `<path d="${path(ARAL.aral.dry)}" style="fill:#e3c98f;fill-opacity:.98;stroke:#a8894f;stroke-width:1;stroke-dasharray:4 2.5"><title>${esc(T("aral_dry"))}</title></path>` +
    `<path d="${path(ARAL.aral.water)}" style="fill:#5b9bd5;fill-opacity:.98;stroke:#2f6da3;stroke-width:1"><title>${esc(T("aral_water"))}</title></path>` +
    `<path d="${line(ARAL.rivers.amu)}" style="fill:none;stroke:#5b9bd5;stroke-width:1.6;stroke-opacity:.85;stroke-linecap:round"/>` +
    `<path d="${line(ARAL.rivers.syr)}" style="fill:none;stroke:#5b9bd5;stroke-width:1.6;stroke-opacity:.85;stroke-linecap:round"/>` +
    (labels ? lab([63.4, 37.85], "amu") + lab([67.6, 40.55], "syr") : "") +
    `</g>`;
}
function colourScale(values, palette) {
  const vs = [...values].filter(v => v != null);
  const lo = Math.min(...vs), hi = Math.max(...vs);
  return {lo, hi, of: v => {
    if (v == null) return "#d9d9d9";
    const t = hi === lo ? .5 : (v - lo) / (hi - lo);
    return palette[Math.min(palette.length - 1, Math.floor(t * palette.length))];
  }};
}
const profileUrl = code => `index.html?soato=${code}&lang=${LANG}`;

/* Choropleth into an <svg>; regional series fill whole regions. */
function drawChoropleth(svg, m, s, w = 860, h = 500) {
  const vals = latestAll(s);
  const regional = m.spatial_support === "regional_context";
  const scale = colourScale(vals.values(), IND_PALETTES[m.id] || PALETTES[m.theme]);
  const proj = projector(GEO.features, w, h, {includeAral: true});
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const paths = [];
  let html = "";
  for (const f of GEO.features) {
    const codes = f.properties.map_group.split("+");
    const key = regional ? codes[0].slice(0, 4)
                         : vals.has(f.properties.map_group) ? f.properties.map_group
                         : codes.find(c => vals.has(c)) || codes[0];
    const v = vals.get(key);
    const d = pathFor(f.geometry, proj);
    paths.push({group: f.properties.map_group, d});
    const name = regional ? regionName(key) : codes.map(districtName).join(" + ");
    html += `<path class="district" data-code="${codes[0]}" d="${d}" style="fill:${scale.of(v)}"><title>${esc(name)}: ${fmtVal(v)} ${esc(unitLabel(m))}</title></path>`;
  }
  svg.innerHTML = html + aralSvg(proj) +
    regionBorderOverlay(paths, w, h, "choro" + Math.random().toString(36).slice(2, 7), 1.7);
  svg.querySelectorAll("path.district").forEach(p =>
    p.addEventListener("click", () => location.href = profileUrl(p.dataset.code)));
  return scale;
}

/* ---------- chrome ---------- */
function renderChrome(active) {
  const nav = [["index.html", "home"], ["aral.html", "atlas"], ["plates.html", "plates"],
               ["data.html", "data_centre"]]
    .map(([href, k]) =>
      `<a href="${href}?lang=${LANG}"${active === href ? ' aria-current="page"' : ""}>${esc(T(k))}</a>`)
    .join("");
  const langs = window.OE_LANGS.map(([code, label]) =>
    `<button type="button" data-lang="${code}" aria-pressed="${code === LANG}">${esc(label)}</button>`).join("");
  $("chrome").innerHTML =
    `<header class="top"><a class="brand" href="index.html?lang=${LANG}">${esc(T("site_name"))}</a>` +
    `<nav>${nav}<span class="langbar">${langs}</span></nav></header>`;
  $("chrome").querySelectorAll("[data-lang]").forEach(b =>
    b.addEventListener("click", () => window.OI.setLang(b.dataset.lang)));
  $("foot").innerHTML = `<footer><p>${esc(T("footer_note"))}</p></footer>`;
  document.title = T("site_name");
}

/* ---------- multi-script search ---------- */
const CYR = {а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"j",з:"z",и:"i",й:"y",
  к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"x",ц:"ts",
  ч:"ch",ш:"sh",щ:"sh",ъ:"",ы:"i",ь:"",э:"e",ю:"yu",я:"ya",ў:"o",ғ:"g",қ:"q",ҳ:"h",
  ә:"a",ғ:"g",қ:"q",ң:"n",ө:"o",ү:"u",ұ:"u",һ:"h",і:"i"};
function norm(s) {
  return String(s || "").toLowerCase()
    .split("").map(c => CYR[c] ?? c).join("")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[‘’'`ʻʼ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}
function wireSearch(input, box) {
  const entries = [
    ...NAMES.districts.map(d => ({code: d.soato_code, name: pickName(d),
      sub: regionName(d.region_code),
      hay: norm([d.name_uz_lat, d.name_uz_cyrl, d.name_ru, d.name_en,
                 d.name_kaa_lat, d.soato_code].join(" "))})),
    ...NAMES.regions.map(r => ({code: r.code, name: pickName(r),
      sub: T("region"),
      hay: norm([r.name_uz_lat, r.name_uz_cyrl, r.name_ru, r.name_en, r.code].join(" "))})),
  ];
  input.addEventListener("input", () => {
    const q = norm(input.value);
    if (q.length < 2) { box.innerHTML = ""; return; }
    const hits = entries.filter(e => e.hay.includes(q)).slice(0, 8);
    box.innerHTML = hits.length ? `<div class="searchresults">` + hits.map(e =>
      `<button type="button" data-code="${e.code}">${esc(e.name)} <span class="sub">${esc(e.sub)} · ${e.code}</span></button>`).join("") + `</div>` : "";
    box.querySelectorAll("button").forEach(b =>
      b.addEventListener("click", () => location.href = profileUrl(b.dataset.code)));
  });
}
const searchHtml = () =>
  `<div class="searchwrap"><input id="q" type="search" autocomplete="off" placeholder="${esc(T("search_ph"))}" aria-label="${esc(T("search_ph"))}"><div id="qbox"></div></div>`;

/* ---------- indicator card ---------- */
function trendSvg(pts, unit, breakYear) {
  if (pts.length < 2) return "";
  const w = 320, h = 90, pad = 6;
  const xs = pts.map(p => +p[0]), ys = pts.map(p => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs),
                            Math.min(...ys), Math.max(...ys)];
  const X = x => pad + (w - 2 * pad) * (x - x0) / Math.max(1, x1 - x0);
  const Y = y => h - 18 - (h - 30) * (y - y0) / Math.max(1e-9, y1 - y0);
  const line = pts.map((p, i) =>
    (i ? "L" : "M") + X(+p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("");
  const brk = breakYear && breakYear > x0 && breakYear < x1
    ? `<line x1="${X(breakYear - .5).toFixed(1)}" y1="4" x2="${X(breakYear - .5).toFixed(1)}" y2="${h - 18}" style="stroke:#a8321e;stroke-width:1.2;stroke-dasharray:4 3"/>` +
      `<text x="${(X(breakYear - .5) + 3).toFixed(1)}" y="13" style="font:10px sans-serif;fill:#a8321e">${breakYear} ${esc(T("break_label"))}</text>`
    : "";
  return `<svg class="trend" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(unit)}">` + brk +
    `<path d="${line}" style="fill:none;stroke:#287a86;stroke-width:2"/>` +
    pts.map(p => `<circle cx="${X(+p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="2.4" style="fill:#15344e"><title>${p[0]}: ${fmtVal(p[1])} ${esc(unit)}</title></circle>`).join("") +
    `<text x="${pad}" y="${h - 4}" style="font:11px sans-serif;fill:#5a7186">${x0}</text>` +
    `<text x="${w - pad}" y="${h - 4}" text-anchor="end" style="font:11px sans-serif;fill:#5a7186">${x1}</text></svg>`;
}
async function cardHtml(m, code, regionCode) {
  const s = await series(m.id);
  const geoCode = m.spatial_support === "regional_context" ? regionCode
                : m.spatial_support === "national_context" ? "1700" : code;
  let l = latest(s, geoCode);
  const all = latestAll(s);
  let regionMedianNote = "";
  if (!l && m.spatial_support.startsWith("district") && code.length === 4) {
    const vals = NAMES.districts.filter(d => d.region_code === code)
      .map(d => all.get(d.soato_code)).filter(v => v != null);
    if (vals.length) {
      l = {when: periodOf(m), value: median(vals)};
      regionMedianNote = `${T("region")} · ${T("median_district")} (n=${vals.length})`;
    }
  }
  let bench = "";
  if (l && !regionMedianNote && m.spatial_support.startsWith("district")) {
    /* Aqueduct is modelled basin context: median with label, never a rank */
    const rk = m.id === "baseline_water_stress" ? null : rankOf(all, resolveKey(s, geoCode));
    const regVals = [...all.entries()]
      .filter(([k]) => k.slice(0, 4) === regionCode).map(([, v]) => v);
    bench = [rk ? T("rank_of").replace("{r}", rk.rank).replace("{n}", rk.n) : "",
             `${T("median_district")}: ${fmtVal(median([...all.values()]))}`,
             `${T("region")} ${T("median_district")}: ${fmtVal(median(regVals))}`]
      .filter(Boolean).join(" · ");
  } else if (l && m.spatial_support === "regional_context") {
    const rk = rankOf(all, geoCode);
    bench = [rk ? T("rank_region").replace("{r}", rk.rank).replace("{n}", rk.n) : "",
             `${T("median_region")}: ${fmtVal(median([...all.values()]))}`]
      .filter(Boolean).join(" · ");
  }
  let extra = "";
  if (m.id === "water_withdrawal_by_sector" && s.sectors) extra = sectorTable(s);
  if (m.id === "baseline_water_stress") extra = await aqueductExtra(resolveKey(s, geoCode));
  const combined = resolveKey(s, geoCode).includes("+");
  return `<article class="card"><h3>${esc(indLabel(m))}</h3>` +
    (l ? `<div class="big">${fmtInd(m, l.value)} <small>${esc(unitLabel(m))}</small></div>
          <div class="meta">${esc(whenLabel(m, l))}${bench ? " · " + esc(bench) : ""}${regionMedianNote ? " · " + esc(regionMedianNote) : ""}</div>`
       : `<div class="big">—</div><div class="meta">${esc(T("no_data"))}</div>`) +
    trendSvg(points(s, geoCode), m.unit,
             m.id === "drinking_water_provision_share" ? 2020 : null) +
    extra +
    `<div>${geoBadge(m)}${combined ? ` <span class="badge">${esc(T("combined_namangan"))}</span>` : ""}</div>` +
    (m.note_key ? `<div class="meta">${esc(T(m.note_key))}</div>` : "") +
    (m.id === "summer_lst_population_weighted"
      ? `<div class="meta">${esc(T("lst_note"))}</div>` : "") +
    `<div class="meta">${esc(T("source"))}: ${esc(m.source)}</div></article>`;
}
/* Withdrawal hierarchy as published: irrigation + industrial/communal/
   technical + unlisted residual = total; energy total is a memo item. */
function sectorTable(s) {
  const i = s.years.length - 1, year = s.years[i];
  const get = k => (s.sectors[k] || [])[i];
  const total = s.values["1700"][i];
  const residual = total - get("water_withdrawal_irrigation")
                       - get("water_withdrawal_industrial_communal_technical");
  const row = (lab, v, cls = "") =>
    `<tr class="${cls}"><td>${esc(lab)}</td><td class="num">${fmtVal(v)}</td>` +
    `<td class="num">${v == null ? "—" : fmtVal(Math.abs(v / total * 100) < 0.05 ? 0 : v / total * 100)}%</td></tr>`;
  return `<div class="tablewrap sectortable"><table><thead><tr><th>${year}</th>` +
    `<th class="num">mln m³</th><th class="num">${esc(T("share_of_total"))}</th></tr></thead><tbody>` +
    row(T("sector_total"), total, "sectortotal") +
    row(T("sector_irrigation"), get("water_withdrawal_irrigation")) +
    row(T("sector_ict"), get("water_withdrawal_industrial_communal_technical")) +
    row("· " + T("sector_communal"), get("water_withdrawal_communal_services"), "sub") +
    row("· " + T("sector_industry"), get("water_withdrawal_industry"), "sub") +
    row("· " + T("sector_fish"), get("water_withdrawal_fish_farming"), "sub") +
    row("· " + T("sector_energy_irrev"), get("water_withdrawal_energy_irrevocable"), "sub") +
    row("· " + T("sector_other"), get("water_withdrawal_other"), "sub") +
    row(T("residual_unlisted"), residual) +
    row(T("sector_energy_total") + " (" + T("memo_not_added") + ")",
        get("water_withdrawal_energy_total"), "memo") +
    `</tbody></table></div>`;
}
const CAT_KEYS = {"-1": "cat_arid", "0": "cat_low", "1": "cat_lowmed",
                  "2": "cat_medhigh", "3": "cat_high", "4": "cat_extreme"};
async function aqueductExtra(group) {
  try {
    const aq = await loadJSON("data/aqueduct_district_water_stress.json");
    const r = aq.records.find(x => x.map_group === group);
    if (!r) return "";
    let out = `<div class="meta">${esc(T("dominant_category"))}: ` +
      `<b>${esc(T(CAT_KEYS[String(r.bws_cat_dominant)]))}</b></div>`;
    if (r.bws_score_valued_area_share_pct < 100)
      out += `<div class="meta">${esc(T("valued_area"))}: ${fmtVal(r.bws_score_valued_area_share_pct)}%</div>`;
    if (r.bws_raw_capped9999_area_share_pct > 0)
      out += `<div class="meta">${esc(T("capped_area"))}: ${fmtVal(r.bws_raw_capped9999_area_share_pct)}%</div>`;
    return out;
  } catch (e) { return ""; }
}
const WATER_ORDER = ["drinking_water_provision_share", "surface_water_extent_share",
  "surface_water_permanent_share", "baseline_water_stress", "climatic_water_deficit",
  "sewage_share", "water_withdrawal_by_sector"];
const themeIndicators = theme =>
  REGISTRY.indicators
    .filter(m => (m.theme === theme || (m.also_in||[]).includes(theme))
                 && m.show_in_profile !== false)
    .sort((a, b) => theme === "water"
      ? WATER_ORDER.indexOf(a.id) - WATER_ORDER.indexOf(b.id)
      : (b.theme === theme) - (a.theme === theme));

/* Phase 1 water live note (hooks manifest: data/water_phase1_hooks.json,
   all statuses live). Cards below carry badge/year/source per series. */
const waterHookBox = async () =>
  `<div class="hookbox" data-phase1-water-live>${esc(T("phase1_water"))}</div>`;

/* ---------- landing ---------- */
async function landing() {
  renderChrome("index.html");
  $("app").innerHTML =
    `<h1>${esc(T("site_name"))}</h1><p class="tagline">${esc(T("tagline"))}</p>` +
    searchHtml() +
    `<div class="themes" role="group">` + THEMES.map(th =>
      `<button type="button" data-theme="${th}" aria-pressed="${th === "water"}">${esc(T("theme_" + th))}</button>`).join("") + `</div>` +
    `<div class="themes mapinds" id="mapinds" role="group" aria-label="${esc(T("map_indicator_label"))}"></div>` +
    `<div class="mapframe"><svg id="natmap" role="img"></svg></div>` +
    `<div class="legend" id="legend"></div><p class="mapcaption" id="mapcap"></p>` +
    `<div class="tasks">
       <a class="task" href="#q" id="task-profile"><b>${esc(T("task_profile"))}</b>${esc(T("task_profile_d"))}</a>
       <a class="task" href="aral.html?lang=${LANG}"><b>${esc(T("task_atlas"))}</b>${esc(T("task_atlas_d"))}</a>
       <a class="task" href="data.html?lang=${LANG}"><b>${esc(T("task_data"))}</b>${esc(T("task_data_d"))}</a>
     </div>
     <p class="note">${esc(T("excluded_note"))}
       <a href="${TUMAN}?lang=${LANG}">${esc(T("see_tuman"))}</a></p>
     <p class="note">${esc(T("map_click_hint"))}</p>`;
  wireSearch($("q"), $("qbox"));
  $("task-profile").addEventListener("click", e => {
    e.preventDefault(); $("q").focus(); window.scrollTo({top: 0, behavior: "smooth"});
  });
  async function showTheme(theme, indId) {
    document.querySelectorAll("[data-theme]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.theme === theme)));
    const options = (REGISTRY.map_options || {})[theme] || [REGISTRY.map_indicator[theme]];
    const m = meta(options.includes(indId) ? indId : REGISTRY.map_indicator[theme]);
    $("mapinds").innerHTML = options.length > 1
      ? options.map(id => `<button type="button" data-mapind="${id}" aria-pressed="${id === m.id}">${esc(indLabel(meta(id)))}</button>`).join("")
      : "";
    $("mapinds").querySelectorAll("[data-mapind]").forEach(b =>
      b.addEventListener("click", () => showTheme(theme, b.dataset.mapind)));
    const s = await series(m.id);           /* lazy per-theme series */
    const scale = drawChoropleth($("natmap"), m, s);
    const pal = IND_PALETTES[m.id] || PALETTES[theme];
    $("legend").innerHTML =
      `<span>${fmtVal(scale.lo)}</span>` +
      pal.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
      `<span>${fmtVal(scale.hi)} ${esc(unitLabel(m))}</span>` +
      `<span class="sw" style="background:#d9d9d9"></span><span>${esc(T("no_data"))}</span>`;
    $("mapcap").innerHTML =
      `<b>${esc(indLabel(m))}</b> · ${esc(periodOf(m))}${s.years && s.years.length > 1 ? " · " + esc(T("latest")) + " " + s.years[s.years.length - 1] : ""} ${geoBadge(m)}<br>` +
      (m.note_key ? `<small>${esc(T(m.note_key))}</small><br>` : "") +
      `<small>${esc(T("source"))}: ${esc(m.source)}</small>` +
      (m.id === "summer_lst_population_weighted"
        ? `<br><small>${esc(T("lst_note"))}</small>` : "");
  }
  document.querySelectorAll("[data-theme]").forEach(b =>
    b.addEventListener("click", () => showTheme(b.dataset.theme)));
  await showTheme(qs.get("theme") && THEMES.includes(qs.get("theme"))
    ? qs.get("theme") : "water");
}

/* ---------- locator (nation / region / district enlarged) ---------- */
function locatorHtml() {
  return `<div class="locator">
    <figure><svg id="loc-nation" viewBox="0 0 300 200"></svg>
      <figcaption>${esc(T("nation"))}</figcaption></figure>
    <figure><svg id="loc-region" viewBox="0 0 340 240"></svg>
      <figcaption id="loc-region-cap"></figcaption></figure>
    <figure class="loc-district"><svg id="loc-district" viewBox="0 0 460 340"></svg>
      <figcaption id="loc-district-cap"></figcaption></figure></div>`;
}
function drawLocator(code, regionCode) {
  const isDistrict = code.length === 7;
  const regionFeats = GEO.features.filter(f =>
    f.properties.map_group.slice(0, 4) === regionCode);
  const selFeat = isDistrict
    ? GEO.features.find(f => f.properties.map_group.split("+").includes(code))
    : null;
  /* nation: region highlighted, district dot */
  {
    const svg = $("loc-nation"), proj = projector(GEO.features, 300, 200, {includeAral: true});
    const paths = [];
    let html = "";
    for (const f of GEO.features) {
      const d = pathFor(f.geometry, proj);
      paths.push({group: f.properties.map_group, d});
      const inReg = f.properties.map_group.slice(0, 4) === regionCode;
      html += `<path d="${d}" style="fill:${inReg ? "#f3c98b" : "#aecadd"}"/>`;
    }
    svg.innerHTML = html + aralSvg(proj, false) +
      regionBorderOverlay(paths, 300, 200, "locnat", 1.1);
    if (selFeat) {
      const ring = rings(selFeat.geometry)[0];
      const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length;
      const cy = ring.reduce((a, p) => a + p[1], 0) / ring.length;
      const [x, y] = proj([cx, cy]);
      svg.insertAdjacentHTML("beforeend",
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" style="fill:#d97706;stroke:#92400e;stroke-width:1"/>`);
    }
  }
  /* region: siblings clickable, selected highlighted */
  {
    const svg = $("loc-region"), proj = projector(regionFeats, 340, 240);
    const paths = [];
    let html = "";
    for (const f of regionFeats) {
      const codes = f.properties.map_group.split("+");
      const d = pathFor(f.geometry, proj);
      paths.push({group: f.properties.map_group, d});
      const sel = isDistrict && codes.includes(code);
      html += `<path class="clickable" data-code="${codes[0]}" d="${d}" style="fill:${sel ? "#d97706" : "#aecadd"}"><title>${esc(codes.map(districtName).join(" + "))}</title></path>`;
    }
    svg.innerHTML = html + aralSvg(proj, false) +
      regionBorderOverlay(paths, 340, 240, "locreg", 1.4);
    svg.querySelectorAll("path.clickable").forEach(p =>
      p.addEventListener("click", () => location.href = profileUrl(p.dataset.code)));
    $("loc-region-cap").textContent = regionName(regionCode);
  }
  /* district enlarged (or region enlarged for a region profile) */
  {
    const svg = $("loc-district");
    const focus = selFeat ? [selFeat] : regionFeats;
    let bbox = null;
    if (selFeat) {  /* tight crop on the district, neighbours as context */
      let [a, b, c, d] = [180, 90, -180, -90];
      for (const r of rings(selFeat.geometry)) for (const [x, y] of r) {
        a = Math.min(a, x); c = Math.max(c, x);
        b = Math.min(b, y); d = Math.max(d, y);
      }
      const px = Math.max(.25, (c - a) * .9), py = Math.max(.2, (d - b) * .9);
      bbox = [a - px, b - py, c + px, d + py];
    }
    const proj = projector(focus, 460, 340, bbox ? {bbox} : {});
    let html = "";
    for (const f of GEO.features) {           /* neighbours, muted context */
      const codes = f.properties.map_group.split("+");
      const sel = selFeat && codes.includes(code);
      const inReg = f.properties.map_group.slice(0, 4) === regionCode;
      html += `<path d="${pathFor(f.geometry, proj)}" style="fill:${sel ? "#f3c98b" : inReg ? "#cfe0ec" : "#e6e2d6"};stroke:${sel ? "#92400e" : "#93a9ba"};stroke-width:${sel ? 1.6 : .5}"/>`;
    }
    svg.innerHTML = html + aralSvg(proj, false);
    $("loc-district-cap").textContent =
      isDistrict ? districtName(code) : regionName(regionCode);
  }
}

/* ---------- district / region profile ---------- */
const HEADLINE = ["population_context", "district_area_context",
                  "pm25_exposure_population_weighted", "baseline_water_stress",
                  "land_degradation_share_sdg1531", "flood_risk_score"];
async function profile(code) {
  renderChrome("index.html");
  const isDistrict = code.length === 7;
  const regionCode = isDistrict ? code.slice(0, 4) : code;
  const title = isDistrict ? districtName(code) : regionName(code);
  document.title = `${title} — ${T("site_name")}`;
  $("app").innerHTML =
    `<p class="note"><a href="index.html?lang=${LANG}">${esc(T("back"))}</a></p>` +
    `<h1>${esc(title)}</h1>` +
    (isDistrict ? `<p class="tagline"><a href="${profileUrl(regionCode)}">${esc(regionName(regionCode))}</a></p>` : "") +
    searchHtml() + locatorHtml() +
    `<h2>${esc(T("headline"))}</h2><div class="tiles" id="tiles"></div>` +
    `<div class="themes" role="tablist">` + THEMES.map(th =>
      `<button type="button" role="tab" data-tab="${th}" aria-pressed="${th === "water"}">${esc(T("theme_" + th))}</button>`).join("") + `</div>` +
    `<div id="tabbody"></div>` +
    (isDistrict ? "" : `<h2>${esc(T("districts_in_region"))}</h2><div class="tablewrap" id="regtable"></div>`) +
    `<p class="note">${esc(T("excluded_note"))}
       <a href="${TUMAN}?soato=${code}&lang=${LANG}">${esc(T("see_tuman"))}</a></p>`;
  wireSearch($("q"), $("qbox"));
  drawLocator(code, regionCode);

  /* headline tiles from carry-over data */
  const tileIds = isDistrict ? HEADLINE
    : ["air_pollutant_emissions", "protected_areas", "forest_area",
       "solid_waste_removed", "water_withdrawal_total"];
  $("tiles").innerHTML = (await Promise.all(tileIds.map(async id => {
    const m = meta(id), s = await series(id);
    const geoCode = m.spatial_support === "regional_context" ? regionCode
                  : m.spatial_support === "national_context" ? "1700" : code;
    const l = latest(s, geoCode);
    return `<div class="tile"><div class="lab">${esc(indLabel(m))}</div>` +
      `<strong>${l ? fmtInd(m, l.value) + " <small>" + esc(unitLabel(m)) + "</small>" : "—"}</strong>` +
      `<div class="meta">${l ? esc(whenLabel(m, l)) : esc(T("no_data"))}</div>` +
      geoBadge(m) +
      (resolveKey(s, geoCode).includes("+")
        ? ` <span class="badge">${esc(T("combined_namangan"))}</span>` : "") +
      (id === "summer_lst_population_weighted"
        ? `<div class="meta">${esc(T("lst_note"))}</div>` : "") + `</div>`;
  }))).join("");

  /* temperature context tile (allowed context, live Open-Meteo point) */
  if (isDistrict) {
    const feat = GEO.features.find(f => f.properties.map_group.split("+").includes(code));
    if (feat) {
      const ring = rings(feat.geometry)[0];
      const lat = ring.reduce((a,p)=>a+p[1],0)/ring.length;
      const lon = ring.reduce((a,p)=>a+p[0],0)/ring.length;
      $("tiles").insertAdjacentHTML("beforeend",
        `<div class="tile"><div class="lab">${esc(T("context_temp"))}</div><strong id="ctemp">—</strong><div class="meta">Open-Meteo</div></div>`);
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&timezone=Asia%2FTashkent`)
        .then(r=>r.json()).then(d=>{ const el=$("ctemp");
          if (el && Number.isFinite(d.current?.temperature_2m))
            el.innerHTML = fmt.format(d.current.temperature_2m) + " <small>°C</small>"; })
        .catch(()=>{});
    }
  }
  async function showTab(theme) {
    document.querySelectorAll("[data-tab]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.tab === theme)));
    const inds = themeIndicators(theme);
    const cards = await Promise.all(inds.map(m => cardHtml(m, code, regionCode)));
    let extra = "";
    if (theme === "water") extra = await waterHookBox();   /* Phase 1 live note */
    if (theme === "air")
      extra = `<div class="hookbox">${esc(T("air_future"))}</div>`;
    $("tabbody").innerHTML = extra + `<div class="cards">${cards.join("")}</div>`;
  }
  document.querySelectorAll("[data-tab]").forEach(b =>
    b.addEventListener("click", () => showTab(b.dataset.tab)));
  await showTab("water");

  if (!isDistrict) {
    const cols = ["vegetation_fraction_sentinel", "climatic_water_deficit", "land_degradation_share_sdg1531"];
    const data = await Promise.all(cols.map(async id =>
      latestAll(await series(id))));
    const rows = NAMES.districts.filter(d => d.region_code === regionCode)
      .map(d => `<tr><td><a href="${profileUrl(d.soato_code)}">${esc(pickName(d))}</a></td>` +
        data.map(mp => `<td class="num">${fmtVal(mp.get(d.soato_code))}</td>`).join("") + `</tr>`)
      .join("");
    $("regtable").innerHTML = `<table><thead><tr><th>${esc(T("district"))}</th>` +
      cols.map(id => `<th class="num">${esc(indLabel(meta(id)))} (${esc(unitLabel(meta(id)))})</th>`).join("") +
      `</tr></thead><tbody>${rows}</tbody></table>`;
  }
}

/* ---------- Aral atlas plate ---------- */
async function aral() {
  renderChrome("aral.html");
  document.title = `${T("aral_title")} — ${T("site_name")}`;
  $("app").innerHTML =
    `<h1>${esc(T("aral_title"))}</h1><p class="tagline">${esc(T("aral_intro"))}</p>` +
    `<div class="mapframe"><svg id="aralmap" role="img"></svg></div>` +
    `<div class="legend"><span class="sw" style="background:#5b9bd5"></span><span>${esc(T("aral_water"))}</span>` +
    `<span class="sw" style="background:#e3c98f"></span><span>${esc(T("aral_dry"))}</span></div>` +
    `<h2>${esc(T("aral_chart_title"))}</h2><div class="mapframe" id="aralchart"></div>` +
    `<p class="mapcaption" id="aralchartcap"></p>` +
    `<h2>${esc(T("aral_window_title"))}</h2><div id="aralwindow"></div>` +
    `<h2>${esc(T("findings"))}</h2><div class="cards" id="aral-cards"></div>` +
    `<h2>${esc(T("methods"))}</h2><p class="note">${esc(T("aral_methods"))}</p>` +
    `<p class="note"><a href="data.html?lang=${LANG}">${esc(T("task_data"))}</a></p>` +
    `<p class="note">${esc(T("excluded_note"))} <a href="${TUMAN}?lang=${LANG}">${esc(T("see_tuman"))}</a></p>`;
  const svg = $("aralmap"), w = 860, h = 560;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  /* atlas plate crop: Aral basin + Karakalpakstan/Khorezm context */
  const proj = projector(GEO.features, w, h, {bbox: [55.8, 41.6, 64.6, 46.6]});
  const paths = [];
  let html = "";
  for (const f of GEO.features) {
    const codes = f.properties.map_group.split("+");
    const d = pathFor(f.geometry, proj);
    paths.push({group: f.properties.map_group, d});
    html += `<path class="district" data-code="${codes[0]}" d="${d}" style="fill:#dfe8dd"><title>${esc(codes.map(districtName).join(" + "))}</title></path>`;
  }
  svg.innerHTML = html + aralSvg(proj) + regionBorderOverlay(paths, w, h, "aralplate", 1.7);
  svg.querySelectorAll("path.district").forEach(p =>
    p.addEventListener("click", () => location.href = profileUrl(p.dataset.code)));
  const [krav, chang, win] = await Promise.all([
    series("aral_sea_remaining_water_area_kravtsova_2005"),
    series("aral_sea_remaining_water_area_chang_2025"),
    loadJSON("data/aral_gsw_window.json"),
  ]);
  $("aralchart").innerHTML = aralChartSvg(krav, chang);
  $("aralchartcap").innerHTML =
    `<small>${esc(T("note_aral_published"))}<br>${esc(T("source"))}: ` +
    `${esc(meta("aral_sea_remaining_water_area_kravtsova_2005").source)}; ` +
    `${esc(meta("aral_sea_remaining_water_area_chang_2025").source)}</small>`;
  const r = win.record;
  const metric = (k, v) =>
    `<tr><td>${esc(T(k))}</td><td class="num">${fmtVal(v)} km²</td></tr>`;
  $("aralwindow").innerHTML =
    `<p class="note">${geoBadge(meta("aral_exposed_bed_area"))} ${esc(T("note_aral_window"))}</p>` +
    `<div class="tablewrap"><table><tbody>` +
    metric("gsw_max_extent", r.ever_water_km2) +
    metric("gsw_first_year", r.transition_first_year_water_km2) +
    metric("gsw_last_year", r.transition_last_year_water_km2) +
    metric("gsw_any_month", r.seasonality_any_km2) +
    metric("gsw_permanent", r.seasonality_permanent12_km2) +
    metric("gsw_exposed_proxy", r.ever_water_minus_seasonality_any_km2) +
    metric("gsw_lost_permanent", r.transition_lost_permanent_km2) +
    `</tbody></table></div>` +
    `<p class="note"><small>${esc(T("source"))}: ${esc(meta("aral_exposed_bed_area").source)}</small></p>`;
  $("aral-cards").innerHTML =
    await cardHtml(meta("aral_sea_remaining_water_area_kravtsova_2005"), "1700", "1700") +
    await cardHtml(meta("aral_sea_remaining_water_area_chang_2025"), "1700", "1700") +
    await cardHtml(meta("water_withdrawal_by_sector"), "1700", "1700");
}

/* Two published Aral area series, drawn separately — never spliced. */
function aralChartSvg(krav, chang) {
  const w = 860, h = 420, padL = 64, padR = 16, padT = 18, padB = 36;
  const [x0, x1, y1] = [1955, 2022, 70000];
  const X = x => padL + (w - padL - padR) * (x - x0) / (x1 - x0);
  const Y = y => h - padB - (h - padT - padB) * y / y1;
  const line = (s, colour, dash) => {
    const pts = points(s, "aral");
    return `<path d="${pts.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("")}" ` +
      `style="fill:none;stroke:${colour};stroke-width:2.4${dash ? ";stroke-dasharray:7 4" : ""}"/>` +
      pts.map(p => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.2" style="fill:${colour}"><title>${p[0]}: ${fmtVal(p[1])} km²</title></circle>`).join("");
  };
  let grid = "";
  for (const gy of [0, 20000, 40000, 60000])
    grid += `<line x1="${padL}" y1="${Y(gy)}" x2="${w - padR}" y2="${Y(gy)}" style="stroke:#d7dee6"/>` +
      `<text x="${padL - 6}" y="${Y(gy) + 4}" text-anchor="end" style="font:12px sans-serif;fill:#5a7186">${fmtVal(gy)}</text>`;
  for (const gx of [1960, 1980, 2000, 2020])
    grid += `<text x="${X(gx)}" y="${h - 12}" text-anchor="middle" style="font:12px sans-serif;fill:#5a7186">${gx}</text>`;
  const legend =
    `<line x1="${w - 330}" y1="${padT + 6}" x2="${w - 298}" y2="${padT + 6}" style="stroke:#1d5f8a;stroke-width:2.4"/>` +
    `<text x="${w - 292}" y="${padT + 10}" style="font:13px sans-serif;fill:#15344e">Kravtsova 2005 (1957–2003)</text>` +
    `<line x1="${w - 330}" y1="${padT + 28}" x2="${w - 298}" y2="${padT + 28}" style="stroke:#c96a1e;stroke-width:2.4;stroke-dasharray:7 4"/>` +
    `<text x="${w - 292}" y="${padT + 32}" style="font:13px sans-serif;fill:#15344e">Chang et al. 2025 (2000–2019)</text>` +
    `<text x="${w - padR}" y="${padT + 10}" text-anchor="end" style="font:12px sans-serif;fill:#5a7186">km²</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(T("aral_chart_title"))}" style="display:block;width:100%;height:auto;background:#fff">` +
    grid + line(krav, "#1d5f8a", false) + line(chang, "#c96a1e", true) + legend + `</svg>`;
}


/* ---------- atlas plates (mirror UNEP/IMRS chapters) ---------- */
async function plates() {
  renderChrome("plates.html");
  document.title = `${T("plates")} — ${T("site_name")}`;
  const chapters = [
    ["plate_water", "surface_water_permanent_share", "Aral, runoff formation, withdrawal limits, reservoir forecasts (UNEP Tables 6-8 digitised)."],
    ["plate_land", "land_degradation_share_sdg1531", "Cropland/pasture degradation, salinity, SOC (UNEP Tables 9-16; SDG 15.3.1 district)."],
    ["plate_forest", "tree_cover_ge30_share_2000", "Closed forest 2000/2010, forest degradation (UNEP Tables 17-19; Hansen district)."],
    ["plate_biodiversity", "biodiversity_intactness_msa", "Protected-area EVI trends (UNEP Table 20); GLOBIO MSA modelled district."],
    ["plate_hazards", "flood_risk_score", "Seismic recurrence by city (UNEP Table 21); Aqueduct flood + landslide district."],
    ["plate_air", "pm25_exposure_population_weighted", "PM2.5 ecological exposure 2015-2024; dust-storm frequency queued (IMRS/HSE source 5)."],
  ];
  let html = `<h1>${esc(T("plates"))}</h1><p class="tagline">${esc(T("plates_intro"))}</p>`;
  for (const [key, id, note] of chapters) {
    const m = meta(id);
    html += `<section class="plate"><h2>${esc(T(key))}</h2><p>${esc(note)}</p>` +
      `<p><a href="index.html?theme=${m.theme}&lang=${LANG}">${esc(indLabel(m))}</a> · ${esc(m.source)}</p></section>`;
  }
  html += `<h2>${esc(T("downloads"))}</h2><p class="note">` +
    ["provenance.json","qa_checks.json"].map(f=>`<a href="data/atlas/${f}" download>${f}</a>`).join(" · ") +
    ` · <a href="docs/ECOATLAS_SOURCE.md">ECOATLAS_SOURCE.md</a> · <a href="docs/IMRS_HSE_ATLAS_SOURCES.md">IMRS_HSE_ATLAS_SOURCES.md</a></p>` +
    `<p class="note">${esc(T("unep_attribution"))}</p>`;
  $("app").innerHTML = html;
}

/* ---------- data centre ---------- */
async function dataCentre() {
  renderChrome("data.html");
  document.title = `${T("data_centre")} — ${T("site_name")}`;
  const hooks = await loadJSON("data/water_phase1_hooks.json").catch(() => null);
  $("app").innerHTML =
    `<h1>${esc(T("data_centre"))}</h1><p class="tagline">${esc(T("data_intro"))}</p>` +
    `<p class="note"><label>${esc(T("col_theme"))} <select id="themefilter">` +
    `<option value="">${esc(T("all_themes"))}</option>` +
    THEMES.map(th => `<option value="${th}">${esc(T("theme_" + th))}</option>`).join("") +
    `</select></label></p>` +
    `<div class="tablewrap"><table><thead><tr><th>${esc(T("col_indicator"))}</th>` +
    `<th>${esc(T("col_theme"))}</th><th>${esc(T("col_geo"))}</th><th>${esc(T("col_period"))}</th>` +
    `<th>${esc(T("col_unit"))}</th><th>${esc(T("source"))}</th><th>${esc(T("col_download"))}</th></tr></thead>` +
    `<tbody id="catalogue"></tbody></table></div>` +
    `<h2>${esc(T("downloads"))}</h2><p class="note">` +
    [["data/environment.csv", "environment.csv (16 carry-over series, long format)"],
     ["data/registry.json", `registry.json (${REGISTRY.indicators.length} published series)`],
     ["data/indicator_registry.json", "indicator_registry.json (canonical catalogue: carry-over + published + candidates/gaps)"],
     ["data/water_phase1_hooks.json", "water_phase1_hooks.json (Phase 1 integration status, all live)"],
     ["data/siat_drinking_water.csv", "siat_drinking_water.csv"],
     ["data/siat_drinking_water.json", "siat_drinking_water.json"],
     ["data/siat_water_withdrawal_national.csv", "siat_water_withdrawal_national.csv"],
     ["data/siat_water_withdrawal_national.json", "siat_water_withdrawal_national.json"],
     ["data/gsw_district_surface_water.csv", "gsw_district_surface_water.csv"],
     ["data/gsw_district_surface_water.json", "gsw_district_surface_water.json"],
     ["data/aqueduct_district_water_stress.csv", "aqueduct_district_water_stress.csv"],
     ["data/aqueduct_district_water_stress.json", "aqueduct_district_water_stress.json"],
     ["data/aral_area_published.csv", "aral_area_published.csv"],
     ["data/aral_area_published.json", "aral_area_published.json"],
     ["data/aral_gsw_window.csv", "aral_gsw_window.csv"],
     ["data/aral_gsw_window.json", "aral_gsw_window.json"],
     ["data/district_names.json", "district_names.json"],
     ["data/boundaries.geojson", "boundaries.geojson"],
     ["data/aral_rivers.json", "aral_rivers.json"]]
      .map(([href, lab]) => `<a href="${href}" download>${esc(lab)}</a>`).join(" · ") +
    `</p><div id="datahook"></div>` +
    (hooks ? `<div class="tablewrap"><table><thead><tr><th>Phase 1 water (live)</th>` +
      `<th>${esc(T("col_geo"))}</th><th>${esc(T("source"))}</th><th>status</th></tr></thead><tbody>` +
      hooks.planned_series.map(h =>
        `<tr><td><code>${esc(h.file)}</code></td><td>${esc(T("geo_" + h.spatial_support))}</td>` +
        `<td>${esc(h.source)}</td><td>${esc(h.status)}</td></tr>`).join("") +
      `</tbody></table></div>` : "") +
    `<h2>${esc(T("licences"))}</h2><p class="note">${esc(T("footer_note"))}</p>` +
    `<p class="note">${esc(T("excluded_note"))} <a href="${TUMAN}?lang=${LANG}">${esc(T("see_tuman"))}</a></p>`;
  function render(filter) {
    $("catalogue").innerHTML = REGISTRY.indicators
      .filter(m => !filter || m.theme === filter || (m.also_in||[]).includes(filter))
      .map(m => `<tr><td>${esc(indLabel(m))}` +
        (m.note_key ? `<div class="meta">${esc(T(m.note_key))}</div>` : "") +
        (m.id === "summer_lst_population_weighted"
          ? `<div class="meta">${esc(T("lst_note"))}</div>` : "") + `</td>` +
        `<td>${esc(T("theme_" + m.theme))}</td><td>${geoBadge(m)}</td>` +
        `<td>${esc(periodOf(m))}</td><td>${esc(unitLabel(m))}</td>` +
        `<td>${esc(m.source)}</td>` +
        `<td><a href="${esc(m.series_file)}" download>JSON</a></td></tr>`).join("");
  }
  $("themefilter").addEventListener("change", e => render(e.target.value));
  render("");
  $("datahook").innerHTML = await waterHookBox();          /* Phase 1 live note */
}

/* ---------- boot ---------- */
window.OIApp = {
  async page(kind) {
    try {
      await loadCore();
      if (kind === "aral") return aral();
      if (kind === "data") return dataCentre();
      if (kind === "plates") return plates();
      const soato = qs.get("soato") || qs.get("region") || "";
      if (/^\d{7}$/.test(soato) && districtObj(soato)) return profile(soato);
      if (/^\d{4}$/.test(soato) && regionObj(soato)) return profile(soato);
      return landing();
    } catch (e) {
      $("app").innerHTML = `<p class="note">${esc(T("no_data"))}: ${esc(e.message)}</p>`;
    }
  },
};
})();
