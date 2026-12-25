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
const BUILD = "0.8.3";  /* cache-busting, matches version.json */
const LOCALES = {uz: "uz-Latn-UZ", "uz-Cyrl": "uz-Cyrl-UZ",
                 kaa: ["kaa", "uz-Latn-UZ"], ru: "ru-RU", en: "en-GB"};
const fmt = new Intl.NumberFormat(LOCALES[LANG] || "en-GB",
  {maximumFractionDigits: 1});
const fmtVal = v => v == null || Number.isNaN(v) ? "—" : fmt.format(v);
const fmtInd = (m, v) => typeof v === "string" ? esc(catLabel(m, v))
  : v == null || Number.isNaN(v) ? "—"
  : (m.unit === "score 0-5" || m.unit === "% of district area")
    ? new Intl.NumberFormat(LOCALES[LANG] || "en-GB",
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
  chelsa_temperature_january_1981_2010: ["#2c7fb8", "#a6bddb", "#fdae61", "#d7301f"],
  chelsa_temperature_july_1981_2010: ["#2c7fb8", "#a6bddb", "#fdae61", "#d7301f"],
  solar_pv_potential: ["#ffffcc", "#fed976", "#fd8d3c", "#bd0026"],
  solar_ghi_point: ["#ffffcc", "#fed976", "#fd8d3c", "#bd0026"],
  wind_capacity_factor_iec3_100m: ["#f1eef6", "#bdc9e1", "#74a9cf", "#0570b0"],
  wind_yield_3mw_theoretical: ["#f1eef6", "#bdc9e1", "#74a9cf", "#0570b0"],
  cmip6_summer_wind_speed_change_2041_2060_ssp245_nex:
    ["#1a9850", "#a6d96a", "#fdae61", "#d7301f"],
  cmip6_summer_wind_speed_change_2041_2060_ssp585_nex:
    ["#1a9850", "#a6d96a", "#fdae61", "#d7301f"],
};
/* Categorical series (Plate XIII): fixed colours, names in five
   languages via language.js keys; Karakalpak ecoregion names fall
   back to Uzbek Latin there, never invented. */
const KOPPEN_COLOURS = {BWh: "#d95f26", BWk: "#d9c27a", BSh: "#e8b04b",
  BSk: "#cdd87a", Csa: "#7fb069", Dsa: "#9b7ebd", Dsb: "#7a9cc6",
  Dsc: "#5b7fa6", ET: "#e8e8e8"};
const ECO_KEYS = {
  "Alai-Western Tian Shan steppe": "eco_alai",
  "Badghyz and Karabil semi-desert": "eco_badghyz",
  "Central Asian northern desert": "eco_north_desert",
  "Central Asian riparian woodlands": "eco_riparian",
  "Central Asian southern desert": "eco_south_desert",
  "Gissaro-Alai open woodlands": "eco_gissaro",
  "Pamir alpine desert and tundra": "eco_pamir",
  "Tian Shan montane steppe and meadows": "eco_tianshan"};
const ECO_COLOURS = {eco_alai: "#a8c686", eco_badghyz: "#d9b380",
  eco_north_desert: "#c9a86a", eco_riparian: "#4a90c2",
  eco_south_desert: "#f2d492", eco_gissaro: "#3d9970",
  eco_pamir: "#b8a9c9", eco_tianshan: "#7a9cc6"};
const isCategorical = m => /categorical/.test(m.unit || "");
function catLabel(m, v) {
  if (v == null) return "—";
  if (m.id.startsWith("koppen")) return T("kop_" + v);
  if (m.id.startsWith("ecoregion")) return T(ECO_KEYS[v] || v);
  return String(v);
}
const TUMAN = "https://sobirbe.github.io/ochiq-tuman/";
const TUMAN_LANG = LANG === "uz-Cyrl" ? "cy" : LANG;  /* Tuman alias */

/* ---------- lazy data ---------- */
const cache = new Map();
function loadJSON(url) {
  if (!cache.has(url))
    cache.set(url, fetch(url + (url.includes("?") ? "&" : "?") + "v=" + BUILD)
      .then(r => {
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
/* Every unit string in data/registry.json has a five-language label
   here (checker-guarded): legend, card, tooltip and data-centre units
   must never fall back to the English registry string. Order:
   uz-Latn, uz-Cyrl, kaa, ru, en. */
const UNITS = {
  "%": ["%", "%", "%", "%", "%"],
  "°C": ["°C", "°C", "°C", "°C", "°C"],
  "% land degraded": ["% (degradatsiyalangan yer)", "% (деградацияланган ер)", "% (degradaciyalanǵan jer)", "% деградированных земель", "% land degraded"],
  "% area ECe>4 dS/m": ["% (ECe>4 dS/m maydon)", "% (ECe>4 дС/м майдон)", "% (ECe>4 dS/m maydan)", "% площади (ECe>4 дСм/м)", "% area ECe>4 dS/m"],
  "% area high/very high": ["% (yuqori/juda yuqori maydon)", "% (юқори/жуда юқори майдон)", "% (joqarı/óte joqarı maydan)", "% площади (высокая/очень высокая)", "% area high/very high"],
  "% of district": ["% (tuman maydoni)", "% (туман майдони)", "% (rayon maydanı)", "% площади района", "% of district"],
  "% of district area": ["% (tuman maydoni)", "% (туман майдони)", "% (rayon maydanı)", "% площади района", "% of district area"],
  "% of district area (valid classified pixels)": ["% (tuman maydoni, tasniflangan piksellar)", "% (туман майдони, таснифланган пикселлар)", "% (rayon maydanı, klassifikaciyalanǵan pikseller)", "% площади района (классифицированные пиксели)", "% of district area (valid classified pixels)"],
  "% of district area in dominant ecoregion": ["% (ustun ekohudud uluşi)", "% (устун экоҳудуд улуши)", "% (ústin ekoaymaq úlesi)", "% площади района (доминантный экорегион)", "% of district area in dominant ecoregion"],
  "MSA 0-1": ["MSA (0–1)", "MSA (0–1)", "MSA (0–1)", "MSA (0–1)", "MSA (0–1)"],
  "MW (design capacity, located plants)": ["MVt (loyihaviy quvvat, joylaşgan stansiyalar)", "МВт (лойиҳавий қувват, жойлашган станциялар)", "MVt (joybar quwatı, jaylasqan stanciyalar)", "МВт (проектная мощность, расположенные станции)", "MW (design capacity, located plants)"],
  "MW (design capacity, located planned plants)": ["MVt (loyihaviy quvvat, joylaşgan rejalaştirilgan stansiyalar)", "МВт (лойиҳавий қувват, жойлашган режалаштирилган станциялар)", "MVt (joybar quwatı, jaylasqan jobarlanǵan stanciyalar)", "МВт (проектная мощность, расположенные планируемые станции)", "MW (design capacity, located planned plants)"],
  "MWh/year": ["MVt·soat/yil", "МВт·соат/йил", "MVt·saat/jıl", "МВт·ч/год", "MWh/year"],
  "W/m²": ["Vt/m²", "Вт/м²", "Vt/m²", "Вт/м²", "W/m²"],
  "days": ["kun", "кун", "kún", "дней", "days"],
  "days/year": ["kun/yil", "кун/йил", "kún/jıl", "дней/год", "days/year"],
  "degrees": ["daraja (°)", "даража (°)", "dáreje (°)", "градусов (°)", "degrees (°)"],
  "dimensionless": ["ölçovsiz", "ўлчовсиз", "ólshemsiz", "безразмерная", "dimensionless"],
  "ecoregion (categorical)": ["ekohudud", "экоҳудуд", "ekoaymaq", "экорегион", "ecoregion"],
  "Köppen-Geiger class (categorical)": ["Köppen-Geiger sinfi", "Köppen-Geiger синфи", "Köppen-Geiger klassı", "класс Кёппена-Гейгера", "Köppen-Geiger class"],
  "kWh/kWp/year": ["kVt·soat/kVt-çöqqi/yil", "кВт·соат/кВт-чоққи/йил", "kVt·saat/kVt-shıń/jıl", "кВт·ч/кВт-пик/год", "kWh/kWp/year"],
  "kWh/m²/year": ["kVt·soat/m²/yil", "кВт·соат/м²/йил", "kVt·saat/m²/jıl", "кВт·ч/м²/год", "kWh/m²/year"],
  "km2": ["km²", "км²", "km²", "км²", "km²"],
  "km²": ["km²", "км²", "km²", "км²", "km²"],
  "lakes/reservoirs intersecting district": ["köl/suv ombori (tuman bilan kesişgan)", "кўл/сув омбори (туман билан кесишган)", "kól/suw saqlaǵıshı (rayon menen kesilisken)", "озёр/водохранилищ (пересекают район)", "lakes/reservoirs intersecting district"],
  "m above sea level (DSM)": ["m (dengiz sathidan, DSM)", "м (денгиз сатҳидан, DSM)", "m (teńiz qáddinen, DSM)", "м над уровнем моря (DSM)", "m above sea level (DSM)"],
  "m/s": ["m/s", "м/с", "m/s", "м/с", "m/s"],
  "m³/m³": ["m³/m³", "м³/м³", "m³/m³", "м³/м³", "m³/m³"],
  "million cubic meters": ["mln m³", "млн м³", "mln m³", "млн м³", "million m³"],
  "million m³": ["mln m³", "млн м³", "mln m³", "млн м³", "million m³"],
  "mm": ["mm", "мм", "mm", "мм", "mm"],
  "mm/day": ["mm/kun", "мм/кун", "mm/kún", "мм/день", "mm/day"],
  "mm/month": ["mm/oy", "мм/ой", "mm/ay", "мм/месяц", "mm/month"],
  "mm/year": ["mm/yil", "мм/йил", "mm/jıl", "мм/год", "mm/year"],
  "people": ["kişi", "киши", "adam", "человек", "people"],
  "percentage points": ["foiz punkti", "фоиз пункти", "procent punkti", "проц. пунктов", "percentage points"],
  "plants (located)": ["stansiya (joylaşgan)", "станция (жойлашган)", "stanciya (jaylasqan)", "станций (расположенных)", "plants (located)"],
  "score 0-5": ["ball (0–5)", "балл (0–5)", "ball (0–5)", "балл (0–5)", "score (0–5)"],
  "t/ha": ["t/ga", "т/га", "t/ga", "т/га", "t/ha"],
  "thousand cubic meters": ["ming m³", "минг м³", "mıń m³", "тыс. м³", "thousand m³"],
  "thousand hectares": ["ming gektar", "минг гектар", "mıń gektar", "тыс. га", "thousand hectares"],
  "thousand m³/km²": ["ming m³/km²", "минг м³/км²", "mıń m³/km²", "тыс. м³/км²", "thousand m³/km²"],
  "thousand tons": ["ming tonna", "минг тонна", "mıń tonna", "тыс. тонн", "thousand tons"],
  "tonne": ["tonna", "тонна", "tonna", "тонн", "tonnes"],
  "units": ["dona", "дона", "dana", "единиц", "units"],
  "µg/m³": ["µg/m³", "мкг/м³", "µg/m³", "мкг/м³", "µg/m³"],
};
const unitLabel = m => (UNITS[m.unit] || [])[
  {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[LANG]] || m.unit;
const geoBadge = m =>
  `<span class="badge">${esc(T("geo_" + m.spatial_support))}</span>`;
const periodOf = m => {
  const p = m.period ||
    (m.years && m.years.length ? `${m.years[0]}–${m.years[m.years.length - 1]}` : "");
  if (/see series/i.test(p)) return "";
  const i = {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[LANG];
  /* Long registry periods are English method notes; the caption/legend
     shows the year span only (method stays in source/note), never a
     raw English sentence. Short periods get their words localised. */
  if (p.length > 48) {
    const years = p.match(/\d{4}\s*[\u2013-]\s*\d{4}|\d{4}/g) || [];
    const circa = /circa/i.test(p)
      ? ["taxminan ", "тахминан ", "shama menen ", "около ", "circa "][i] : "";
    return years.length ? circa + years[0].replace(/\s*-\s*/, "–") : "";
  }
  const words = [
    [/share of dominant class/gi, ["ustun sinf uluşi", "устун синф улуши", "ústin klass úlesi", "доля доминирующего класса", "share of dominant class"]],
    [/long-term mean climatology \(static, no year\)/gi, ["uzoq muddatli örtaça (statik, yilsiz)", "узоқ муддатли ўртача (статик, йилсиз)", "uzaq múddetli ortasha (statik, jılsız)", "долгосрочное среднее (статика, без года)", "long-term mean climatology (static, no year)"]],
    [/modelled susceptibility/gi, ["modellaştirilgan moyillik", "моделлаштирилган мойиллик", "modellestirilgen beyimlilik", "модельная подверженность", "modelled susceptibility"]],
    [/candidate geometry/gi, ["nomzod geometriya", "номзод геометрия", "kandidat geometriya", "кандидатная геометрия", "candidate geometry"]],
    [/gross loss/gi, ["yalpi yöqotiş", "ялпи йўқотиш", "jalpı joǵaltıw", "валовая потеря", "gross loss"]],
    [/\bcirca\b/gi, ["taxminan", "тахминан", "shama menen", "около", "circa"]],
    [/\bwindow\b/gi, ["oyna", "ойна", "ayna", "окно", "window"]],
    [/\bmodelled\b/gi, ["modellaştirilgan", "моделлаштирилган", "modellestirilgen", "модельный", "modelled"]],
    [/\bbaseline\b/gi, ["bazaviy", "базавий", "bazalıq", "базовый", "baseline"]],
    [/\bsummer\b/gi, ["yoz", "ёз", "jaz", "лето", "summer"]],
  ];
  let out = p.replace(/\s+vs\s+/g, " / ").replace(/(\d{4})-(\d{4})/g, "$1–$2");
  for (const [re, w] of words) out = out.replace(re, w[i]);
  return out;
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
/* Map district picking by keyboard as well as mouse/touch: every
   clickable district path is a focusable link, Enter/Space selects. */
function wireMapPaths(svg, selector = "path.district") {
  svg.querySelectorAll(selector).forEach(p => {
    p.setAttribute("tabindex", "0");
    p.setAttribute("role", "link");
    const t = p.querySelector("title");
    if (t) p.setAttribute("aria-label", t.textContent);
    p.addEventListener("click", () => location.href = profileUrl(p.dataset.code));
    p.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault(); location.href = profileUrl(p.dataset.code);
      }
    });
  });
}
const profileUrl = code => `index.html?soato=${code}&lang=${LANG}`;
const pointNote = m => m.spatial_support === "point_station"
  ? `<br><small>${esc(T("point_map_note"))}</small>` : "";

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
    html += `<path class="district" data-code="${codes[0]}" data-group="${f.properties.map_group}" d="${d}" style="fill:${scale.of(v)}"><title>${esc(name)}: ${fmtVal(v)} ${esc(unitLabel(m))}</title></path>`;
  }
  svg.innerHTML = html + aralSvg(proj) +
    regionBorderOverlay(paths, w, h, "choro" + Math.random().toString(36).slice(2, 7), 1.7);
  wireMapPaths(svg);
  return scale;
}

/* ---------- chrome ---------- */
function renderChrome(active) {
  const nav = [["plates.html", "plates"], ["data.html", "data_short"]]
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
  $("foot").innerHTML = `<footer><p>${esc(T("footer_note"))}</p>` +
    `<p>${esc(T("unep_attribution"))}<br>` +
    `Weather/climate data: <a href="https://open-meteo.com/">Open-Meteo</a> ` +
    `(Copernicus/ECMWF, CC BY 4.0) · Solar: ` +
    `<a href="https://globalsolaratlas.info">Global Solar Atlas</a> ` +
    `(Solargis / World Bank ESMAP, CC BY 4.0 + mandatory clause, ` +
    `see LICENSE-DATA.md)</p></footer>`;
  /* page functions set document.title */
}

/* ---------- multi-script search ---------- */
const CYR = {а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"yo",ж:"j",з:"z",и:"i",й:"y",
  к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"x",ц:"ts",
  ч:"ch",ш:"sh",щ:"sh",ъ:"",ы:"i",ь:"",э:"e",ю:"yu",я:"ya",ў:"o",ғ:"g",қ:"q",ҳ:"h",
  ә:"a",ғ:"g",қ:"q",ң:"n",ө:"o",ү:"u",ұ:"u",һ:"h",і:"i"};
/* Old and new Uzbek Latin spellings search alike (ZRU-1184): both the
   query and the index pass through norm(), which folds the new
   letters back to the old digraphs (ö->o', ğ->g', ş->sh, ç->ch)
   before apostrophe variants are dropped, so "Özbekiston",
   "O‘zbekiston", "O'zbekiston" and "Ozbekiston" all match, as do
   "Şaxrixon"/"Shaxrixon" and "Çimboy"/"Chimboy". The fold must run
   before NFD diacritic stripping, which would turn ş into plain s. */
function norm(s) {
  return String(s || "").toLowerCase()
    .split("").map(c => CYR[c] ?? c).join("")
    .replace(/ö/g, "o'").replace(/ğ/g, "g'")
    .replace(/ş/g, "sh").replace(/ç/g, "ch")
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
  input.addEventListener("keydown", e => {
    if (e.key === "Escape") { box.innerHTML = "";
      input.setAttribute("aria-expanded", "false"); }
  });
  input.addEventListener("input", () => {
    const q = norm(input.value);
    if (q.length < 2) { box.innerHTML = ""; return; }
    const hits = entries.filter(e => e.hay.includes(q)).slice(0, 8);
    input.setAttribute("aria-expanded", String(hits.length > 0));
    box.innerHTML = hits.length ? `<div class="searchresults" role="listbox">` + hits.map(e =>
      `<button type="button" role="option" data-code="${e.code}">${esc(e.name)} <span class="sub">${esc(e.sub)}</span></button>`).join("") + `</div>`
      : `<div class="searchresults"><button type="button" disabled>${esc(T("no_results"))}</button></div>`;
    box.querySelectorAll("button").forEach(b =>
      b.addEventListener("click", () => location.href = profileUrl(b.dataset.code)));
  });
}
const searchHtml = () =>
  `<div class="searchwrap"><input id="q" type="search" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="qbox" placeholder="${esc(T("search_ph_short"))}" aria-label="${esc(T("search_ph"))}"><div id="qbox"></div></div>`;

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
  if (!l && !isCategorical(m) && m.spatial_support.startsWith("district")
      && code.length === 4) {
    const vals = NAMES.districts.filter(d => d.region_code === code)
      .map(d => all.get(d.soato_code)).filter(v => v != null);
    if (vals.length) {
      l = {when: periodOf(m), value: median(vals)};
      regionMedianNote = `${T("region")} · ${T("median_district")} (n=${vals.length})`;
    }
  }
  let bench = "";
  if (l && !regionMedianNote && !isCategorical(m)
      && m.spatial_support.startsWith("district")) {
    /* Modelled-basin (Aqueduct water stress + flood risk), coarse
       NEX-GDDP and representative-point series are never ranked —
       registry rankable:false, median with label only. */
    const rk = m.rankable === false ? null : rankOf(all, resolveKey(s, geoCode));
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
  const detail = (isCategorical(m) ? ""
      : trendSvg(points(s, geoCode), unitLabel(m),
             m.id === "drinking_water_provision_share" ? 2020 : null)) +
    extra +
    (m.note_key ? `<div class="meta">${esc(T(m.note_key))}</div>` : "") +
    (m.id === "summer_lst_population_weighted"
      ? `<div class="meta">${esc(T("lst_note"))}</div>` : "");
  return `<article class="row"><div class="rhead">` +
    `<div class="rname">${esc(indLabel(m))}<small>${geoBadge(m)}${combined ? " · " + esc(T("combined_namangan")) : ""} · ${esc(T("source"))}: ${esc(m.source)}</small></div>` +
    `<div class="rval">${l ? fmtInd(m, l.value) + " <small>" + esc(unitLabel(m)) + "</small>" : "—"}</div></div>` +
    `<div class="rmeta">${l ? esc(whenLabel(m, l)) : esc(T("no_data"))}${bench ? " · " + esc(bench) : ""}${regionMedianNote ? " · " + esc(regionMedianNote) : ""}</div>` +
    (detail ? `<details><summary>${esc(T("details"))}</summary>${detail}</details>` : "") +
    `</article>`;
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
    `<th class="num">${esc(unitLabel({unit: "million cubic meters"}))}</th><th class="num">${esc(T("share_of_total"))}</th></tr></thead><tbody>` +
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


/* ---------- landing ---------- */
async function landing() {
  renderChrome("index.html");
  document.title = T("site_name");
  $("app").innerHTML =
    `<h1>${esc(T("site_name"))}</h1><div class="rule"></div>` +
    `<p class="tagline">${esc(T("tagline"))}</p>` +
    searchHtml() +
    `<div class="themes" role="group">` + THEMES.map(th =>
      `<button type="button" data-theme="${th}" aria-pressed="${th === "water"}">${esc(T("theme_" + th))}</button>`).join("") + `</div>` +
    `<div class="mapframe"><svg id="natmap" role="group" aria-label="map"></svg></div>` +
    `<div class="timeline" aria-hidden="true">` +
      [1980, 2020, 2050].map((y, i) =>
        `<i style="left:${[4, 50, 96][i]}%"></i><b style="left:${[4, 50, 96][i]}%">${y}</b>`).join("") +
    `</div>` +
    `<p class="mapcaption" id="mapcap"></p>` +
    `<div class="mapinds" id="mapinds" role="group" aria-label="${esc(T("map_indicator_label"))}"></div>` +
    `<div class="tasks">
       <a href="#q" id="task-profile"><b>${esc(T("task_profile"))}</b>${esc(T("task_profile_d"))}</a>
       <a href="plates.html?lang=${LANG}"><b>${esc(T("plates"))}</b>${esc(T("task_atlas_d"))}</a>
       <a href="data.html?lang=${LANG}"><b>${esc(T("task_data"))}</b>${esc(T("task_data_d"))}</a>
     </div>`;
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
    const scale = drawChoropleth($("natmap"), m, s, 980, 560);
    const pal = IND_PALETTES[m.id] || PALETTES[theme];
    $("mapcap").innerHTML =
      `<b>${esc(indLabel(m))}</b>${periodOf(m) ? " · " + esc(periodOf(m)) : ""} · ` +
      `<span class="legend">${fmtVal(scale.lo)} ` +
      pal.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
      ` ${fmtVal(scale.hi)} ${esc(unitLabel(m))} · ` +
      `<span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}</span>` +
      pointNote(m) +
      `<br><small>${esc(T("source"))}: ${esc(m.source)}</small>`;
  }
  document.querySelectorAll("[data-theme]").forEach(b =>
    b.addEventListener("click", () => showTheme(b.dataset.theme)));
  await showTheme(qs.get("theme") && THEMES.includes(qs.get("theme"))
    ? qs.get("theme") : "water");
}

/* ---------- locator v5 (Ochiq Tuman contract, 2026-12-25) ----------
   Small national map top-left (region highlighted, district orange
   dot), small region map top-right (district highlighted, enclave
   context labelled), district + region names centred between them,
   enlarged district dominant below with muted labelled neighbours;
   no caption under the district panel. */
function locatorHtml(title, regionCode, isDistrict) {
  return `<div class="locator-v5">
    <figure class="loc-nation"><svg id="loc-nation" viewBox="0 0 300 190" role="group" aria-label="${esc(T("nation"))}"></svg><figcaption>${esc(T("nation"))}</figcaption></figure>
    <div class="loc-names"><h1>${esc(title)}</h1>` +
    (isDistrict
      ? `<p class="loc-region-name"><a href="${profileUrl(regionCode)}">${esc(regionName(regionCode))}</a></p>`
      : "") +
    `</div>
    <figure class="loc-region"><svg id="loc-region" viewBox="0 0 300 190" role="group" aria-label="${esc(regionName(regionCode))}"></svg><figcaption>${esc(isDistrict ? regionName(regionCode) : T("districts_in_region"))}</figcaption></figure>
    <figure class="loc-district"><svg id="loc-district" viewBox="0 0 1000 580" role="group" aria-label="${esc(title)}"></svg><div class="loc-tooltip" id="loc-tooltip" hidden></div></figure></div>`;
}
const featBb = f => {
  let a = [180, 90, -180, -90];
  for (const r of rings(f.geometry)) for (const [x, y] of r) {
    a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y);
    a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y);
  }
  return a;
};
function featCentroid(f) {  /* area centroid of the largest polygon */
  const polys = f.geometry.type === "Polygon"
    ? [f.geometry.coordinates] : f.geometry.coordinates;
  let best = null, ba = -1;
  for (const poly of polys) {
    const ring = poly[0];
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < ring.length - 1; i++) {
      const [x1, y1] = ring[i], [x2, y2] = ring[i + 1], cr = x1 * y2 - x2 * y1;
      a += cr; cx += (x1 + x2) * cr; cy += (y1 + y2) * cr;
    }
    if (Math.abs(a) > ba) { ba = Math.abs(a); best = a ? [cx / (3 * a), cy / (3 * a)] : ring[0]; }
  }
  return best;
}
/* Neighbour interactivity (v0.8.3): hovering / focusing / first
   touch-tapping a neighbouring district in the enlarged locator
   panel lifts it (existing hover), enlarges its label and shows a
   tooltip with the ecological headlines — latest annual PM2.5,
   July temperature normal 1981-2010 (allowed temperature context)
   and population (allowed context), each dated. Click / Enter /
   second tap opens that district in the same context and language:
   profile -> profile, analytical report -> analytical report.
   The tooltip itself carries a visible Open link for touch users. */
const LOC_TIP_IDS = ["pm25_exposure_population_weighted",
                     "chelsa_temperature_july_1981_2010",
                     "population_context"];
let locTipData = null, locTipPromise = null, locatorContext = "profile";
const locatorUrl = code => locatorContext === "report"
  ? `index.html?soato=${code}&report=analytical&lang=${LANG}`
  : profileUrl(code);
function neighbourTip(code) {
  const d = locTipData && locTipData[code];
  if (!d) return null;
  const line = (label, item, unit) => item
    ? `${label}${/^\d{4}$/.test(String(item.when)) ? ` (${item.when})` : ""}: ` +
      `${fmtVal(item.value)} ${unit}`
    : `${label}: ${T("no_data")}`;
  const lines = [
    line("PM2.5", d.pm, unitLabel(meta(LOC_TIP_IDS[0]))),
    line(T("loc_july_temp"), d.temp, "°C"),
    line(indLabel(meta(LOC_TIP_IDS[2])), d.pop,
         unitLabel(meta(LOC_TIP_IDS[2]))),
  ];
  return {lines, text: lines.join("; ")};
}
function loadNeighbourTips() {
  if (!locTipPromise) locTipPromise = (async () => {
    const [pm, temp, pop] = await Promise.all(LOC_TIP_IDS.map(series));
    locTipData = {};
    for (const d of NAMES.districts)
      locTipData[d.soato_code] = {pm: latest(pm, d.soato_code),
        temp: latest(temp, d.soato_code), pop: latest(pop, d.soato_code)};
    return locTipData;
  })().catch(() => null);   /* tooltip degrades to name only */
  return locTipPromise;
}
let locatorCode = null, locatorResize = null;
window.addEventListener("resize", () => {
  if (!locatorCode || !$("loc-district")) return;
  clearTimeout(locatorResize);
  locatorResize = setTimeout(() => drawLocator(locatorCode,
    locatorCode.length === 7 ? locatorCode.slice(0, 4) : locatorCode,
    locatorContext), 180);
});
function drawLocator(code, regionCode, context = "profile") {
  locatorCode = code;
  locatorContext = context === "report" ? "report" : "profile";
  const isDistrict = code.length === 7;
  const regionFeats = GEO.features.filter(f =>
    f.properties.map_group.slice(0, 4) === regionCode);
  const selFeat = isDistrict
    ? GEO.features.find(f => f.properties.map_group.split("+").includes(code))
    : null;
  const clickable = svg => svg.querySelectorAll("path.clickable")
    .forEach(p => {
      p.setAttribute("tabindex", "0");
      p.setAttribute("role", "link");
      const t = p.querySelector("title");
      if (t) p.setAttribute("aria-label", t.textContent);
      p.addEventListener("click", () =>
        location.href = locatorUrl(p.dataset.code));
      p.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          location.href = locatorUrl(p.dataset.code);
        }
      });
    });
  /* nation box (top-left): region highlighted darker, thin outline,
     selected district orange dot; districts clickable */
  {
    const svg = $("loc-nation"), proj = projector(GEO.features, 300, 190, {includeAral: true});
    const paths = [];
    let html = "";
    for (const f of GEO.features) {
      const codes = f.properties.map_group.split("+");
      const d = pathFor(f.geometry, proj);
      paths.push({group: f.properties.map_group, d});
      const inReg = f.properties.map_group.slice(0, 4) === regionCode;
      html += `<path class="clickable" data-code="${codes[0]}" d="${d}" style="fill:${inReg ? "#287a86" : "#b9c9d6"};stroke:${inReg ? "#15344e" : "#b6c4d0"};stroke-width:${inReg ? .8 : .4}"><title>${esc(codes.map(districtName).join(" + "))}</title></path>`;
    }
    svg.innerHTML = html + aralSvg(proj, false) +
      paths.map(p => `<path d="${p.d}" style="fill:none;stroke:#b6c4d0;stroke-width:.4;pointer-events:none"/>`).join("") +
      regionBorderOverlay(paths, 300, 190, "locnat", 1.1);
    if (selFeat) {
      const [x, y] = proj(featCentroid(selFeat));
      svg.insertAdjacentHTML("beforeend",
        `<circle class="loc-district-dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" style="fill:#d97706;stroke:#92400e;stroke-width:1;pointer-events:none"/>`);
    }
    clickable(svg);
  }
  /* region box (top-right): siblings clickable, district highlighted,
     enclave other-region territory muted grey + labelled */
  {
    const svg = $("loc-region");
    const proj = projector(regionFeats, 300, 190,
      regionCode === "1735" ? {includeAral: true} : {});
    const sb = regionFeats.map(featBb).reduce((a, b) =>
      [Math.min(a[0], b[0]), Math.min(a[1], b[1]),
       Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
    let ctxHtml = "", labHtml = "";
    const byReg = {};
    for (const f of GEO.features) {
      if (f.properties.map_group.slice(0, 4) === regionCode) continue;
      const b = featBb(f);
      if (b[2] < sb[0] || b[0] > sb[2] || b[3] < sb[1] || b[1] > sb[3]) continue;
      ctxHtml += `<path class="locator-context" d="${pathFor(f.geometry, proj)}" style="fill:#cfd6dc;stroke:#9fb0bd;stroke-width:.5;pointer-events:none"/>`;
      const r = f.properties.map_group.slice(0, 4);
      (byReg[r] = byReg[r] || []).push(f);
    }
    for (const [r, fs] of Object.entries(byReg)) {
      const b = fs.map(featBb).reduce((a, c) =>
        [Math.min(a[0], c[0]), Math.min(a[1], c[1]),
         Math.max(a[2], c[2]), Math.max(a[3], c[3])]);
      if (b[0] > sb[0] && b[2] < sb[2] && b[1] > sb[1] && b[3] < sb[3]) {
        const [x, y] = proj([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]);
        labHtml += `<text class="locator-context-label" x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="font:italic 10px sans-serif;fill:#43525e;stroke:#f2f4f6;stroke-width:3;paint-order:stroke" text-anchor="middle" pointer-events="none">${esc(regionName(r))}</text>`;
      }
    }
    const paths = [];
    let html = ctxHtml, selHtml = "";
    for (const f of regionFeats) {
      const codes = f.properties.map_group.split("+");
      const d = pathFor(f.geometry, proj);
      paths.push({group: f.properties.map_group, d});
      const sel = isDistrict && codes.includes(code);
      const el = `<path class="clickable" data-code="${codes[0]}" d="${d}" style="fill:${sel ? "#d97706" : "#aecadd"};stroke:${sel ? "#92400e" : "#7d97ab"};stroke-width:${sel ? 1.2 : .6}"><title>${esc(codes.map(districtName).join(" + "))}</title></path>`;
      if (sel) selHtml = el; else html += el;
    }
    svg.innerHTML = html + aralSvg(proj, false) +
      paths.map(p => `<path d="${p.d}" style="fill:none;stroke:#7d97ab;stroke-width:.6;pointer-events:none"/>`).join("") +
      regionBorderOverlay(paths, 300, 190, "locreg", 1.4) + labHtml + selHtml;
    clickable(svg);
  }
  /* district enlarged (below, dominant, tight crop): neighbours muted
     edge context with names — same-region neighbour districts labelled,
     other regions labelled once by region name; colliding labels
     dropped. Region profile: region enlarged, districts labelled. */
  {
    const svg = $("loc-district");
    const mobile = window.innerWidth <= 640, W = mobile ? 560 : 1000, H = mobile ? 620 : 580;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let frame, selBb = null;
    if (selFeat) {
      const polys = selFeat.geometry.type === "Polygon"
        ? [selFeat.geometry.coordinates] : selFeat.geometry.coordinates;
      const areas = polys.map(poly => {
        let a = 0; const ring = poly[0];
        for (let i = 0; i < ring.length - 1; i++)
          a += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
        return Math.abs(a / 2);
      });
      const tot = areas.reduce((a, b) => a + b, 0);
      const keep = polys.filter((_, i) => areas[i] >= tot * 0.03);
      selBb = [180, 90, -180, -90];
      for (const poly of (keep.length ? keep : polys))
        for (const ring of poly) for (const [x, y] of ring) {
          selBb[0] = Math.min(selBb[0], x); selBb[1] = Math.min(selBb[1], y);
          selBb[2] = Math.max(selBb[2], x); selBb[3] = Math.max(selBb[3], y);
        }
      const kx = Math.cos((selBb[1] + selBb[3]) / 2 * Math.PI / 180);
      let fw = (selBb[2] - selBb[0]) * kx * 1.16, fh = (selBb[3] - selBb[1]) * 1.16;
      if (fw / fh < W / H) fw = fh * W / H; else fh = fw * H / W;
      const cx = (selBb[0] + selBb[2]) / 2, cy = (selBb[1] + selBb[3]) / 2;
      frame = [cx - fw / (2 * kx), cy - fh / 2, cx + fw / (2 * kx), cy + fh / 2];
    } else {
      const b = regionFeats.map(featBb).reduce((a, c) =>
        [Math.min(a[0], c[0]), Math.min(a[1], c[1]),
         Math.max(a[2], c[2]), Math.max(a[3], c[3])]);
      const px = (b[2] - b[0]) * .04, py = (b[3] - b[1]) * .04;
      frame = [b[0] - px, b[1] - py, b[2] + px, b[3] + py];
    }
    const kx = Math.cos((frame[1] + frame[3]) / 2 * Math.PI / 180);
    const proj = ([x, y]) => [(x - frame[0]) / (frame[2] - frame[0]) * W,
                              (frame[3] - y) / (frame[3] - frame[1]) * H];
    void kx;
    const ctx = GEO.features.filter(f => f !== selFeat && (() => {
      const b = featBb(f);
      return b[2] >= frame[0] && b[0] <= frame[2] && b[3] >= frame[1] && b[1] <= frame[3];
    })());
    const paths = [];
    let html = "", selHtml = "";
    for (const f of [...ctx, ...(selFeat ? [selFeat] : [])]) {
      const codes = f.properties.map_group.split("+");
      const d = pathFor(f.geometry, proj);
      paths.push({group: f.properties.map_group, d});
      const isSel = f === selFeat;
      const sameReg = f.properties.map_group.slice(0, 4) === regionCode;
      const cen = featCentroid(f), [ccx, ccy] = cen ? proj(cen) : [W / 2, H / 2];
      const dName = codes.map(districtName).join(" + ");
      const el = `<path class="clickable loc-hoverable${isSel ? " loc-selected" : ""}" data-code="${codes[0]}" data-cx="${ccx.toFixed(1)}" data-cy="${ccy.toFixed(1)}" data-label="${esc(dName)}" tabindex="0" role="link" aria-label="${esc(dName)}" d="${d}" style="fill:${isSel ? "#d97706" : sameReg ? "#d7e2ea" : "#cfd6dc"};stroke:${isSel ? "#92400e" : "#9fb0bd"};stroke-width:${isSel ? 2 : .8}"><title>${esc(dName)}</title></path>`;
      if (isSel) selHtml = el; else html += el;
    }
    /* neighbour labels with collision dropping */
    const fontPx = mobile ? 15 : 14, placed = [], candidates = [];
    const selRect = selBb ? [...proj([selBb[0], selBb[3]]), ...proj([selBb[2], selBb[1]])] : null;
    for (const f of ctx) {
      const r = f.properties.map_group.slice(0, 4);
      const codes = f.properties.map_group.split("+");
      const label = r === regionCode ? codes.map(districtName).join(" + ") : regionName(r);
      const cls = r === regionCode ? "neighbour-label" : "neighbour-region-label";
      const b = featBb(f);
      const vis = Math.max(0, Math.min(b[2], frame[2]) - Math.max(b[0], frame[0])) *
                  Math.max(0, Math.min(b[3], frame[3]) - Math.max(b[1], frame[1]));
      if (!vis) continue;
      const anchors = [], c = featCentroid(f);
      if (c) anchors.push(proj(c));
      anchors.push(proj([(Math.max(b[0], frame[0]) + Math.min(b[2], frame[2])) / 2,
                         (Math.max(b[1], frame[1]) + Math.min(b[3], frame[3])) / 2]));
      if (c) {
        const [x, y] = proj(c);
        anchors.push([Math.min(Math.max(x, 60), W - 60),
                      Math.min(Math.max(y, 24), H - 24)]);
      }
      candidates.push({label, cls, anchors, vis, code: codes[0]});
    }
    candidates.sort((a, b) => b.vis - a.vis);
    let labOut = "";
    const usedLabels = new Set();
    for (const c of candidates) {
      if (placed.length >= 12) break;
      if (c.cls === "neighbour-region-label" && usedLabels.has(c.label)) continue;
      const wEst = c.label.length * fontPx * .56, hEst = fontPx * 1.25;
      for (const [x, y] of c.anchors) {
        if (x - wEst / 2 < 4 || x + wEst / 2 > W - 4 ||
            y - hEst / 2 < 4 || y + hEst / 2 > H - 4) continue;
        const rect = [x - wEst / 2, y - hEst / 2, x + wEst / 2, y + hEst / 2];
        const hit = placed.some(p => rect[0] < p[2] + 4 && rect[2] > p[0] - 4 &&
                                     rect[1] < p[3] + 3 && rect[3] > p[1] - 3);
        const onSel = selRect && x > selRect[0] + 8 && x < selRect[2] - 8 &&
                      y > selRect[1] + 8 && y < selRect[3] - 8;
        if (hit || onSel) continue;
        placed.push(rect); usedLabels.add(c.label);
        labOut += `<text class="${c.cls}" data-code="${c.code}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="font-size:${fontPx}px" text-anchor="middle" dominant-baseline="middle">${esc(c.label)}</text>`;
        break;
      }
    }
    svg.innerHTML = html + aralSvg(proj, false) +
      paths.map(p => `<path d="${p.d}" style="fill:none;stroke:#93a9ba;stroke-width:.7;pointer-events:none"/>`).join("") +
      regionBorderOverlay(paths, W, H, "locdist", 1.8) + selHtml +
      `<g class="loc-labels">${labOut}</g>`;
    /* Hover/focus (2026-12-25): the district under the pointer
       is chosen separately — lifts a little enlarged around its
       centroid, stronger fill/outline, label in larger bold type,
       the rest muted. Click/tap still selects; Enter/Space too. */
    const labelsG = svg.querySelector(".loc-labels");
    const tooltip = $("loc-tooltip");
    const hoverFont = mobile ? 21 : 20;
    const touchLike = () =>
      window.matchMedia("(hover: none)").matches;
    let activePath = null, armedPath = null, armedAt = 0;
    const showTip = p => {
      if (!tooltip) return;
      const tip = neighbourTip(p.dataset.code);
      const cx = +p.dataset.cx, cy = +p.dataset.cy;
      tooltip.innerHTML = `<b>${esc(p.dataset.label)}</b>` +
        (tip ? tip.lines.map(l => `<span>${esc(l)}</span>`).join("")
             : "") +
        `<a class="loc-tip-open" href="${locatorUrl(p.dataset.code)}">` +
        `${esc(T("loc_open"))}</a>` +
        (touchLike()
          ? `<small>${esc(T("loc_tap_again"))}</small>` : "");
      tooltip.hidden = false;
      /* Anchor near the district centroid, clamped inside panel
         by the tooltip's own width so it never clips on mobile. */
      const figW = tooltip.parentElement.clientWidth || 1;
      const half = tooltip.offsetWidth / 2;
      const leftPx = Math.min(Math.max(cx / W * figW, half + 4),
                              Math.max(half + 4, figW - half - 4));
      tooltip.style.left = leftPx + "px";
      tooltip.style.top = (cy / H * 100) + "%";
      tooltip.classList.toggle("loc-tip-below", cy < H * .45);
    };
    const deactivate = () => {
      activePath = null; armedPath = null;
      svg.classList.remove("has-hover");
      svg.querySelectorAll("path.loc-hovered").forEach(p => {
        p.classList.remove("loc-hovered"); p.style.transform = "";
      });
      svg.querySelectorAll(".loc-hover-label,.loc-label-hidden")
        .forEach(t => t.classList.contains("loc-hover-label")
          ? t.remove() : t.classList.remove("loc-label-hidden"));
      if (tooltip) tooltip.hidden = true;
    };
    const activate = (p, fromFocus = false) => {
      if (activePath === p) { showTip(p); return; }
      deactivate();
      activePath = p;
      const cx = +p.dataset.cx, cy = +p.dataset.cy;
      svg.classList.add("has-hover");
      p.classList.add("loc-hovered");
      p.style.transform =
        `translate(${cx}px,${cy}px) scale(1.07) translate(${-cx}px,${-cy}px)`;
      /* Raise above neighbours — but never move a focused node:
         appendChild drops keyboard focus to <body> and Enter
         would go nowhere. Focus activation keeps DOM order. */
      if (!fromFocus) { svg.appendChild(p); svg.appendChild(labelsG); }
      labelsG.querySelectorAll(`text[data-code="${p.dataset.code}"]`)
        .forEach(t => t.classList.add("loc-label-hidden"));
      const lx = Math.min(Math.max(cx, 90), W - 90);
      const ly = Math.min(Math.max(cy, 26), H - 26);
      labelsG.insertAdjacentHTML("beforeend",
        `<text class="loc-hover-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" style="font-size:${hoverFont}px" text-anchor="middle" dominant-baseline="middle">${esc(p.dataset.label)}</text>`);
      showTip(p);
    };
    /* Enrich native title + aria-label once headline data arrives. */
    const enrich = () => svg.querySelectorAll("path.loc-hoverable")
      .forEach(p => {
        const tip = neighbourTip(p.dataset.code);
        if (!tip) return;
        const full = `${p.dataset.label} — ${tip.text}. ${T("loc_open")}`;
        p.setAttribute("aria-label", full);
        const t = p.querySelector("title");
        if (t) t.textContent = full;
        if (activePath === p) showTip(p);
      });
    loadNeighbourTips().then(enrich);
    svg.querySelectorAll("path.loc-hoverable").forEach(p => {
      p.addEventListener("mouseenter", () => activate(p));
      p.addEventListener("mouseleave", e => {
        if (!tooltip || !tooltip.contains(e.relatedTarget))
          deactivate();
      });
      p.addEventListener("focus", () => activate(p, true));
      p.addEventListener("blur", deactivate);
      p.addEventListener("click", e => {
        /* Touch: first tap shows the tooltip (with a visible Open
           link); a second tap on the same district navigates. A tap
           synthesises mouseenter first, so arming is tracked
           separately from the hover activation. Mouse click
           navigates directly — hover already showed it. */
        if (touchLike() &&
            !(armedPath === p && Date.now() - armedAt < 15000)) {
          e.preventDefault(); activate(p);
          armedPath = p; armedAt = Date.now(); return;
        }
        location.href = locatorUrl(p.dataset.code);
      });
      p.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          location.href = locatorUrl(p.dataset.code);
        }
      });
    });
    if (tooltip) tooltip.addEventListener("mouseleave", deactivate);
    document.addEventListener("pointerdown", e => {
      const loc = svg.closest(".locator-v5");
      if (loc && !loc.contains(e.target)) deactivate();
    });
  }
}

/* ---------- district / region profile ---------- */
/* Context strip only (scope rule): population, area, PM2.5 + live
   temperature. Everything else lives in the theme rows below. */
const HEADLINE = ["population_context", "district_area_context",
                  "pm25_exposure_population_weighted"];
async function profile(code) {
  renderChrome("index.html");
  const isDistrict = code.length === 7;
  const regionCode = isDistrict ? code.slice(0, 4) : code;
  const title = isDistrict ? districtName(code) : regionName(code);
  document.title = `${title} — ${T("site_name")}`;
  $("app").innerHTML =
    `<p class="backline"><a href="index.html?lang=${LANG}">${esc(T("back"))}</a></p>` +
    locatorHtml(title, regionCode, isDistrict) +
    (LANG === "kaa" ? `<p class="note">${esc(T("kaa_names_note"))}</p>` : "") +
    `<p class="reportline"><a class="reportbtn" href="index.html?soato=${code}&report=analytical&lang=${LANG}">${esc(T("report_btn"))}</a></p>` +
    `<div class="context" id="tiles"></div>` +
    `<div class="themes" role="tablist">` + THEMES.map(th =>
      `<button type="button" role="tab" data-tab="${th}" aria-pressed="${th === "water"}">${esc(T("theme_" + th))}</button>`).join("") + `</div>` +
    `<div id="tabbody"></div>` +
    (isDistrict ? "" : `<h2>${esc(T("districts_in_region"))}</h2><div class="tablewrap" id="regtable"></div>`) +
    `<p class="note"><a href="${TUMAN}?soato=${code}&lang=${TUMAN_LANG}">${esc(T("see_tuman"))}</a></p>`;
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
    return `<div class="ctx"><div class="lab">${esc(indLabel(m))}</div>` +
      `<strong>${l ? fmtInd(m, l.value) + " <small>" + esc(unitLabel(m)) + "</small>" : "—"}</strong>` +
      `<div class="meta">${l && !/see series/i.test(whenLabel(m, l)) ? esc(whenLabel(m, l)) : l ? "" : esc(T("no_data"))}` +
      (resolveKey(s, geoCode).includes("+")
        ? " · " + esc(T("combined_namangan")) : "") + `</div></div>`;
  }))).join("");

  /* temperature context tile (allowed context, live Open-Meteo point) */
  if (isDistrict) {
    const feat = GEO.features.find(f => f.properties.map_group.split("+").includes(code));
    if (feat) {
      const ring = rings(feat.geometry)[0];
      const lat = ring.reduce((a,p)=>a+p[1],0)/ring.length;
      const lon = ring.reduce((a,p)=>a+p[0],0)/ring.length;
      $("tiles").insertAdjacentHTML("afterbegin",
        `<div class="ctx"><div class="lab">${esc(T("context_temp"))}</div><strong id="ctemp">—</strong><div class="meta"><a href="https://open-meteo.com/">Open-Meteo</a></div></div>`);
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
    $("tabbody").innerHTML = `<div class="rows">${cards.join("")}</div>`;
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
    `<div class="mapframe"><svg id="aralmap" role="group" aria-label="map"></svg></div>` +
    `<p class="mapcaption"><span class="legend"><span class="sw" style="background:#5b9bd5"></span> ${esc(T("aral_water"))} · ` +
    `<span class="sw" style="background:#e3c98f"></span> ${esc(T("aral_dry"))}</span></p>` +
    `<h2>${esc(T("aral_chart_title"))}</h2><div class="mapframe" id="aralchart"></div>` +
    `<p class="mapcaption" id="aralchartcap"></p>` +
    `<h2>${esc(T("aral_window_title"))}</h2><div id="aralwindow"></div>` +
    `<h2>${esc(T("findings"))}</h2><div class="rows" id="aral-cards"></div>` +
    `<h2>${esc(T("methods"))}</h2><p class="note">${esc(T("aral_methods"))}</p>`;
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
  wireMapPaths(svg);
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
    `<tr><td>${esc(T(k))}</td><td class="num">${fmtVal(v)} ${esc(unitLabel({unit: "km2"}))}</td></tr>`;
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
      pts.map(p => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="3.2" style="fill:${colour}"><title>${p[0]}: ${fmtVal(p[1])} ${esc(unitLabel({unit: "km2"}))}</title></circle>`).join("");
  };
  let grid = "";
  for (const gy of [0, 20000, 40000, 60000])
    grid += `<line x1="${padL}" y1="${Y(gy)}" x2="${w - padR}" y2="${Y(gy)}" style="stroke:#d7dee6"/>` +
      `<text x="${padL - 6}" y="${Y(gy) + 4}" text-anchor="end" style="font:12px sans-serif;fill:#5a7186">${fmtVal(gy)}</text>`;
  for (const gx of [1960, 1980, 2000, 2020])
    grid += `<text x="${X(gx)}" y="${h - 12}" text-anchor="middle" style="font:12px sans-serif;fill:#5a7186">${gx}</text>`;
  const legend =
    `<line x1="${w - 330}" y1="${padT + 6}" x2="${w - 298}" y2="${padT + 6}" style="stroke:#1d5f8a;stroke-width:2.4"/>` +
    `<text x="${w - 292}" y="${padT + 10}" style="font:13px sans-serif;fill:#15344e">${esc(T("aral_kravtsova_legend"))}</text>` +
    `<line x1="${w - 330}" y1="${padT + 28}" x2="${w - 298}" y2="${padT + 28}" style="stroke:#c96a1e;stroke-width:2.4;stroke-dasharray:7 4"/>` +
    `<text x="${w - 292}" y="${padT + 32}" style="font:13px sans-serif;fill:#15344e">${esc(T("aral_chang_legend"))}</text>` +
    `<text x="${w - padR}" y="${padT + 10}" text-anchor="end" style="font:12px sans-serif;fill:#5a7186">${esc(unitLabel({unit: "km2"}))}</text>`;
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(T("aral_chart_title"))}" style="display:block;width:100%;height:auto;background:#fff">` +
    grid + line(krav, "#1d5f8a", false) + line(chang, "#c96a1e", true) + legend + `</svg>`;
}


/* ---------- atlas plates (mirror UNEP/IMRS chapters) ---------- */
/* Plate IX hazard choropleth: fixed 0-100 index scale, same district
   groups and Aral/river overlay as every other plate map. */
function drawHazardMap(svg, values, palette) {
  const w = 980, h = 560;
  const proj = projector(GEO.features, w, h, {includeAral: true});
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const paths = [];
  let html = "";
  for (const f of GEO.features) {
    const codes = f.properties.map_group.split("+");
    const v = values[f.properties.map_group];
    const d = pathFor(f.geometry, proj);
    paths.push({group: f.properties.map_group, d});
    const fill = v == null ? "#d9d9d9"
      : palette[Math.min(palette.length - 1,
                         Math.floor(v / 100 * palette.length))];
    html += `<path class="district" data-code="${codes[0]}" d="${d}" style="fill:${fill}"><title>${esc(codes.map(districtName).join(" + "))}: ${fmtVal(v)}</title></path>`;
  }
  svg.innerHTML = html + aralSvg(proj) +
    regionBorderOverlay(paths, w, h,
      "hz" + Math.random().toString(36).slice(2, 7), 1.7);
  wireMapPaths(svg);
}
async function plates() {
  renderChrome("plates.html");
  document.title = `${T("plates")} — ${T("site_name")}`;
  /* Printed-atlas contents: numbered plates, one map + one source line
     each. Chapter order mirrors UNEP / IMRS-HSE; no internal table
     numbers or filenames on the page. */
  const chapters = [
    ["plate_water", "surface_water_permanent_share", "aral.html"],
    ["plate_land", "land_degradation_share_sdg1531", null],
    ["plate_forest", "tree_cover_ge30_share_2000", null],
    ["plate_biodiversity", "biodiversity_intactness_msa", null],
    ["plate_hazards", "flood_hazard_undefended_100y_area_share", null],
    ["plate_air", "pm25_exposure_population_weighted", null],
    ["plate_climate", "era5_precipitation_normal_1991_2020_point", null],
    ["plate_dust", "cams_dust_concentration_mean_annual_point", null],
  ];
  const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];
  let html = `<h1>${esc(T("plates"))}</h1><div class="rule"></div>` +
    `<p class="tagline">${esc(T("plates_intro"))}</p><nav class="contents">` +
    chapters.map(([key], i) =>
      `<a href="#plate-${i + 1}">${esc(T(key))}<span>${numerals[i]}</span></a>`).join("") +
    `<a href="#plate-9">${esc(T("plate_climate_risk"))}<span>IX</span></a>` +
    `<a href="#plate-10">${esc(T("plate_climate_normals"))}<span>X</span></a>` +
    `<a href="#plate-11">${esc(T("plate_groundwater"))}<span>XI</span></a>` +
    `<a href="#plate-12">${esc(T("plate_solar_wind"))}<span>XII</span></a>` +
    `<a href="#plate-13">${esc(T("plate_zones"))}<span>XIII</span></a>` +
    `</nav>`;
  chapters.forEach(([key, id, link], i) => {
    const m = meta(id);
    html += `<section class="plate" id="plate-${i + 1}"><h2>${numerals[i]}. ${esc(T(key))}</h2>` +
      `<div class="mapframe"><svg id="plate-map-${i}" role="group" aria-label="map"></svg></div>` +
      `<p class="mapcaption" id="plate-cap-${i}"></p>` +
      (link ? `<p><a href="${link}?lang=${LANG}">${esc(T("task_atlas"))}</a></p>` : "") +
      `</section>`;
  });
  /* Plate IX: five IMRS/HSE climate hazards, hazard only. Scenario
     switch offers only views with held open data (baseline, SSP2-4.5,
     SSP5-8.5); SSP1-2.6 is a stated gap, never interpolated. Glacier,
     dust and flood stay on their baseline/current map in every view. */
  const hazards = [
    ["precip_agriculture", "hz_precip", "hz_precip_src", PALETTES.hazards],
    ["glacier_runoff", "hz_glacier", "hz_glacier_src", PALETTES.water],
    ["dust_storms", "hz_dust", "hz_dust_src", PALETTES.hazards],
    ["flood_extreme_precip", "hz_flood", "hz_flood_src", PALETTES.water],
    ["heat_waves", "hz_heat", "hz_heat_src", PALETTES.hazards],
  ];
  html += `<section class="plate" id="plate-9"><h2>IX. ${esc(T("plate_climate_risk"))}</h2>` +
    `<p>${esc(T("hazard_intro"))}</p>` +
    `<div class="themes" role="group" aria-label="SSP">` +
    [["baseline", T("hazard_baseline")], ["ssp245", "SSP2-4.5"],
     ["ssp585", "SSP5-8.5"]].map(([view, label]) =>
      `<button type="button" data-hzview="${view}" aria-pressed="${view === "baseline"}">${esc(label)}</button>`).join("") +
    `</div><p class="note">${esc(T("hazard_ssp126_gap"))}</p>` +
    hazards.map(([id, key, srcKey], i) =>
      `<article class="hazard" id="hazard-${id}"><h3>${esc(T(key))}</h3>` +
      `<div class="mapframe"><svg id="hz-map-${i}" role="group" aria-label="${esc(T(key))}"></svg></div>` +
      `<p class="mapcaption" id="hz-cap-${i}"></p>` +
      `<p id="hz-top-${i}"></p>` +
      `<p><small>${esc(T(srcKey))}</small></p>` +
      `<p><a href="${TUMAN}?sector=environment&amp;lang=${TUMAN_LANG}#imrs-rating">${esc(T("hazard_adaptation"))}</a></p></article>`).join("") +
    `</section>`;
  /* Plates X-XIII (v0.7.0, IMRS/HSE atlas pp. 14-20, 36-37, 48-51):
     climate normals, groundwater context chart, solar/wind resource,
     climate zones and ecoregions. One map + one source line each. */
  const extraPlates = [
    ["plate-10", "X", "plate_climate_normals", "normals_intro", [
      "chelsa_temperature_january_1981_2010",
      "chelsa_temperature_july_1981_2010",
      "chelsa_precipitation_january_1981_2010",
      "chelsa_precipitation_july_1981_2010",
      "era5_precipitation_normal_1991_2020_point"]],
    ["plate-12", "XII", "plate_solar_wind", "solarwind_intro", [
      "solar_pv_potential", "solar_ghi_point",
      "wind_capacity_factor_iec3_100m", "wind_yield_3mw_theoretical",
      "wind_speed_100m_mean",
      "cmip6_summer_wind_speed_change_2041_2060_ssp245_nex",
      "cmip6_summer_wind_speed_change_2041_2060_ssp585_nex"]],
    ["plate-13", "XIII", "plate_zones", "zones_intro", [
      "koppen_geiger_dominant_class_1991_2020",
      "koppen_geiger_dominant_class_2041_2070_ssp245",
      "ecoregion_dominant_name"]],
  ];
  for (const [pid, num, titleKey, introKey, ids] of extraPlates) {
    html += `<section class="plate" id="${pid}"><h2>${num}. ${esc(T(titleKey))}</h2>` +
      `<p>${esc(T(introKey))}</p>` +
      ids.map(id => `<article class="hazard" id="extra-${id}">` +
        `<h3>${esc(indLabel(meta(id)))}</h3>` +
        `<div class="mapframe"><svg id="extra-map-${id}" role="group" aria-label="${esc(indLabel(meta(id)))}"></svg></div>` +
        `<p class="mapcaption" id="extra-cap-${id}"></p></article>`).join("") +
      `</section>`;
    if (pid === "plate-10") {
      html += `<section class="plate" id="plate-11"><h2>XI. ${esc(T("plate_groundwater"))}</h2>` +
        `<p>${esc(T("gw_intro"))}</p>` +
        `<div class="mapframe" id="gw-chart"></div>` +
        `<p class="mapcaption" id="gw-cap"></p>` +
        `<p class="note">${esc(T("gw_book"))}</p></section>`;
    }
  }
  html += `<p class="note">${esc(T("unep_attribution"))}</p>`;
  $("app").innerHTML = html;
  for (let i = 0; i < chapters.length; i++) {
    const m = meta(chapters[i][1]);
    const ser = await series(m.id);
    const scale = drawChoropleth($("plate-map-" + i), m, ser, 980, 560);
    const pal = IND_PALETTES[m.id] || PALETTES[m.theme];
    $("plate-cap-" + i).innerHTML =
      `<b>${esc(indLabel(m))}</b>${periodOf(m) ? " · " + esc(periodOf(m)) : ""} · ` +
      `<span class="legend">${fmtVal(scale.lo)} ` +
      pal.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
      ` ${fmtVal(scale.hi)} ${esc(unitLabel(m))} · ` +
      `<span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}</span>` +
      pointNote(m) + `<br>` +
      `<small>${esc(T("source"))}: ${esc(m.source)}</small>`;
  }
  const hzData = await loadJSON("data/climate_hazards.json");
  const viewLabel = {baseline: T("hazard_baseline"),
                     ssp245: "SSP2-4.5 · 2041–2060",
                     ssp585: "SSP5-8.5 · 2041–2060"};
  function showHazards(view) {
    document.querySelectorAll("[data-hzview]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.hzview === view)));
    hazards.forEach(([id, key, , palette], i) => {
      const hz = hzData.hazards[id];
      const hasView = Boolean(hz.views[view]);
      const values = (hz.views[view] || hz.views.baseline).values;
      drawHazardMap($("hz-map-" + i), values, palette);
      $("hz-cap-" + i).innerHTML =
        `${esc(hasView ? viewLabel[view]
                       : T("hazard_current_only"))} · ` +
        `<span class="legend">${esc(T("hazard_index"))} 0 ` +
        palette.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
        ` 100</span>`;
      const top = Object.entries(values)
        .filter(([, v]) => v != null)
        .sort((a, b) => b[1] - a[1]).slice(0, 5);
      $("hz-top-" + i).innerHTML = `<b>${esc(T("hazard_top"))}:</b> ` +
        top.map(([code, v]) =>
          `<a href="${profileUrl(code.split("+")[0])}">${esc(code.split("+").map(districtName).join(" + "))}</a> (${fmtVal(v)})`).join(" · ");
    });
  }
  document.querySelectorAll("[data-hzview]").forEach(b =>
    b.addEventListener("click", () => showHazards(b.dataset.hzview)));
  showHazards(qs.get("hzview") === "ssp245" || qs.get("hzview") === "ssp585"
    ? qs.get("hzview") : "baseline");
  for (const [, , , , ids] of extraPlates)
    for (const id of ids) {
      const m = meta(id), ser = await series(id);
      if (isCategorical(m)) {
        const present = drawCategorical($("extra-map-" + id), m, ser);
        $("extra-cap-" + id).innerHTML =
          `<span class="legend">` + present.map(([v, colour]) =>
            `<span class="sw" style="background:${colour}"></span> ${esc(catLabel(m, v))}`).join(" · ") +
          (Object.values(ser.values || {}).some(v => v == null)
            ? ` · <span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}` : "") +
          `</span><br><small>${esc(T("source"))}: ${esc(m.source)}</small>`;
      } else {
        const scale = drawChoropleth($("extra-map-" + id), m, ser, 980, 560);
        const pal = IND_PALETTES[m.id] || PALETTES[m.theme] || PALETTES.land;
        $("extra-cap-" + id).innerHTML =
          `<span class="legend">${fmtVal(scale.lo)} ` +
          pal.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
          ` ${fmtVal(scale.hi)} ${esc(unitLabel(m))} · ` +
          `<span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}</span>` +
          pointNote(m) + `<br>` +
          `<small>${esc(T("source"))}: ${esc(m.source)}</small>`;
      }
    }
  const gw = await loadJSON("data/groundwater_g3p.json");
  $("gw-chart").innerHTML = gwChartSvg(gw);
  $("gw-cap").innerHTML =
    `<b>${esc(T("gw_trend"))}: ${fmtVal(gw.trend_2003_2022_mm_per_year)} ± ` +
    `${fmtVal(gw.trend_se_mm_per_year)} ${esc(unitLabel({unit: "mm"}))}</b><br>` +
    `<small>${esc(T("source"))}: ${esc(gw.source)}</small>`;
}

/* Categorical choropleth (Köppen class / ecoregion name): fixed
   colours per category, legend lists only categories present as a
   district dominant. Returns [[value, colour], ...] sorted. */
function drawCategorical(svg, m, s) {
  const vals = latestAll(s);
  const colourOf = v => m.id.startsWith("koppen")
    ? (KOPPEN_COLOURS[v] || "#d9d9d9")
    : (ECO_COLOURS[ECO_KEYS[v]] || "#d9d9d9");
  const w = 980, h = 560;
  const proj = projector(GEO.features, w, h, {includeAral: true});
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const paths = [];
  let html = "";
  for (const f of GEO.features) {
    const codes = f.properties.map_group.split("+");
    const v = vals.get(f.properties.map_group);
    const d = pathFor(f.geometry, proj);
    paths.push({group: f.properties.map_group, d});
    html += `<path class="district" data-code="${codes[0]}" d="${d}" style="fill:${v ? colourOf(v) : "#d9d9d9"}"><title>${esc(codes.map(districtName).join(" + "))}: ${esc(catLabel(m, v))}</title></path>`;
  }
  svg.innerHTML = html + aralSvg(proj) +
    regionBorderOverlay(paths, w, h,
      "cat" + Math.random().toString(36).slice(2, 7), 1.7);
  wireMapPaths(svg);
  return [...new Set(vals.values())].sort().map(v => [v, colourOf(v)]);
}

/* Groundwater storage anomaly chart (Plate XI): monthly G3P territory
   mean with the 2003-2022 OLS trend (seasonal cycle removed in the
   fit, shown in the data). National context, no district map. */
function gwChartSvg(gw) {
  const w = 980, h = 380, pad = 46;
  /* calendar time: GRACE gap months stay gaps, never compressed */
  const cal = lab => (+lab.slice(0, 4)) * 12 + (+lab.slice(5, 7)) - 1;
  const xs = gw.months.map(cal), ys = gw.monthly_anomaly_mm;
  const y0 = Math.min(...ys), y1 = Math.max(...ys);
  const X = i => pad + (w - 2 * pad) * (xs[i] - xs[0]) / (xs[xs.length - 1] - xs[0]);
  const Y = v => h - 30 - (h - 60) * (v - y0) / Math.max(1, y1 - y0);
  const line = ys.map((v, i) =>
    (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("");
  const i03 = gw.months.indexOf("2003-01"), i22 = gw.months.indexOf("2022-12");
  const mid = (xs[i03] + xs[i22]) / 2;
  const meanMid = ys.slice(i03, i22 + 1).reduce((a, b) => a + b, 0)
    / (i22 - i03 + 1);
  const slope = gw.trend_2003_2022_mm_per_year / 12;
  const trend = `M${X(i03).toFixed(1)} ${Y(meanMid + slope * (xs[i03] - mid)).toFixed(1)}` +
    `L${X(i22).toFixed(1)} ${Y(meanMid + slope * (xs[i22] - mid)).toFixed(1)}`;
  const zero = y0 < 0 && y1 > 0
    ? `<line x1="${pad}" y1="${Y(0).toFixed(1)}" x2="${w - pad}" y2="${Y(0).toFixed(1)}" style="stroke:#b6c4d0;stroke-width:1"/>` : "";
  const yearLab = y => {
    const i = gw.months.indexOf(y + "-01");
    return i < 0 ? "" : `<text x="${X(i).toFixed(1)}" y="${h - 8}" style="font:11px sans-serif;fill:#5a7186" text-anchor="middle">${y}</text>`;
  };
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(T("plate_groundwater"))}" style="width:100%;height:auto">` +
    zero +
    `<path d="${line}" style="fill:none;stroke:#4a90c2;stroke-width:1.4"/>` +
    `<path d="${trend}" style="fill:none;stroke:#a8321e;stroke-width:2;stroke-dasharray:6 4"/>` +
    `<text x="${pad}" y="18" style="font:12px sans-serif;fill:#5a7186">${fmtVal(y1)} ${esc(unitLabel({unit: "mm"}))}</text>` +
    `<text x="${pad}" y="${h - 34}" style="font:12px sans-serif;fill:#5a7186">${fmtVal(y0)} ${esc(unitLabel({unit: "mm"}))}</text>` +
    [2005, 2010, 2015, 2020].map(yearLab).join("") + `</svg>`;
}

/* ---------- data centre ---------- */
async function dataCentre() {
  renderChrome("data.html");
  document.title = `${T("data_centre")} — ${T("site_name")}`;
  $("app").innerHTML =
    `<h1>${esc(T("data_centre"))}</h1><div class="rule"></div>` +
    `<p class="tagline">${esc(T("data_intro"))}</p>` +
    `<p class="note"><label>${esc(T("col_theme"))} <select id="themefilter">` +
    `<option value="">${esc(T("all_themes"))}</option>` +
    THEMES.map(th => `<option value="${th}">${esc(T("theme_" + th))}</option>`).join("") +
    `</select></label></p>` +
    `<div class="tablewrap"><table><thead><tr><th>${esc(T("col_indicator"))}</th>` +
    `<th>${esc(T("col_theme"))}</th><th>${esc(T("col_geo"))}</th><th>${esc(T("col_period"))}</th>` +
    `<th>${esc(T("col_unit"))}</th><th>${esc(T("source"))}</th><th>${esc(T("col_download"))}</th></tr></thead>` +
    `<tbody id="catalogue"></tbody></table></div>` +
    `<h2>${esc(T("downloads"))}</h2><p class="downloads">` +
    ["data/environment.csv", "data/registry.json", "data/indicator_registry.json",
     "data/district_names.json", "data/boundaries.geojson", "data/aral_rivers.json",
     "data/gsw_district_surface_water.csv", "data/aqueduct_district_water_stress.csv",
     "data/aral_area_published.csv", "data/aral_gsw_window.csv",
     "data/climate_hazards.json", "data/groundwater_g3p.json", "data/manifest.json",
     "data/atlas/provenance.json", "data/atlas/qa_checks.json"]
      .map(href => `<a href="${href}" download>${esc(href.split("/").pop())}</a>`).join(" · ") +
    `</p>` +
    `<h2>${esc(T("licences"))}</h2><p class="note">${esc(T("footer_note"))}</p>` +
    `<p class="note">${esc(T("unep_attribution"))}</p>` +
    `<p class="note">Weather/climate data: <a href="https://open-meteo.com/">Open-Meteo</a> ` +
    `(Copernicus/ECMWF, CC BY 4.0). Solar data obtained from the ` +
    `<a href="https://globalsolaratlas.info">Global Solar Atlas</a>, ` +
    `developed and operated by Solargis s.r.o. on behalf of the World ` +
    `Bank Group, utilizing Solargis data, funded by ESMAP (CC BY 4.0 ` +
    `with mandatory dispute-resolution clause; no endorsement implied). ` +
    `Full carve-outs: <a href="LICENSE-DATA.md">LICENSE-DATA.md</a>.</p>` +
    `<p class="note">${esc(T("excluded_note"))} <a href="${TUMAN}?lang=${TUMAN_LANG}">${esc(T("see_tuman"))}</a></p>`;
  function render(filter) {
    $("catalogue").innerHTML = REGISTRY.indicators
      .filter(m => !filter || m.theme === filter || (m.also_in || []).includes(filter))
      .map(m => `<tr><td>${esc(indLabel(m))}` +
        (m.note_key ? `<div class="meta">${esc(T(m.note_key))}</div>` : "") +
        (m.id === "summer_lst_population_weighted"
          ? `<div class="meta">${esc(T("lst_note"))}</div>` : "") + `</td>` +
        `<td>${esc(T("theme_" + m.theme))}</td>` +
        `<td>${esc(T("geo_" + m.spatial_support))}</td>` +
        `<td>${esc(periodOf(m))}</td><td>${esc(unitLabel(m))}</td>` +
        `<td>${esc(m.source)}</td>` +
        `<td><a href="${esc(m.series_file)}" download>JSON</a></td></tr>`).join("");
  }
  $("themefilter").addEventListener("change", e => render(e.target.value));
  render("");
}

/* ---------- analytical report module (assets/report.js) ---------- */
/* Ecological-only report builder, lazy-loaded on
   ?soato=<code>&report=analytical so profiles stay light. */
window.OE = {
  T, LANG, esc, fmt, fmtVal, fmtInd,
  locale: () => LOCALES[LANG] || "en-GB",
  names: () => NAMES, geo: () => GEO,
  meta, series, loadJSON, indLabel, unitLabel, periodOf, whenLabel,
  latest, latestAll, points, resolveKey, mapValue, median,
  isCategorical, catLabel, geoBadge, districtName, regionName,
  profileUrl, locatorUrl, renderChrome, locatorHtml, drawLocator,
  drawChoropleth,
  featCentroid, gwChartSvg,
  palette: theme => PALETTES[theme] || PALETTES.land,
  indPalette: id => IND_PALETTES[id],
  tumanUrl: code => `${TUMAN}?soato=${code}&lang=${TUMAN_LANG}`,
};
async function analyticalReport(code) {
  if (!window.OEReport) {
    await new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = "assets/report.js?v=" + BUILD;
      el.onload = resolve; el.onerror = reject;
      document.head.appendChild(el);
    });
  }
  return window.OEReport.render(code);
}

/* ---------- boot ---------- */
window.OIApp = {
  norm,  /* exposed for search-normalisation QA */
  async page(kind) {
    try {
      await loadCore();
      if (kind === "aral") return aral();
      if (kind === "data") return dataCentre();
      if (kind === "plates") return plates();
      const soato = qs.get("soato") || qs.get("region") || "";
      const report = qs.get("report") === "analytical";
      if (/^\d{7}$/.test(soato) && districtObj(soato))
        return report ? await analyticalReport(soato) : await profile(soato);
      if (/^\d{4}$/.test(soato) && regionObj(soato))
        return report ? await analyticalReport(soato) : await profile(soato);
      return landing();
    } catch (e) {
      $("app").innerHTML = `<p class="note">${esc(T("no_data"))}: ${esc(e.message)}</p>`;
    }
  },
};
})();
