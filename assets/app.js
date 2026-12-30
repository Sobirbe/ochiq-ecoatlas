/* Ochiq EcoAtlas front end. Map machinery (projector, regional-border
   overlay, Aral/rivers overlay, locator hierarchy) adapted from Ochiq
   Tuman index.html / language.js. Data is lazy JSON: core files load
   once; each indicator series loads on first use from data/series/.
   Phase 1 water is live: series registered in data/registry.json
   (theme "water", status published in the canonical
   data/indicator_registry.json). v0.9.0: 75 series (ecological only
   + temperature/population/area context; pressure series removed);
   data centre loads registry.json only; plates fetch in parallel;
   hazards/Aqueduct use slim runtime JSON (full files are downloads).
   v0.9.4 citations: figures show period/year + unit only, no
   per-indicator source names; one discreet Sources link per page
   (footer) to the Data page About/Sources, where full
   source/licence/URLs render once and stay in every download.
   Denominator/caveat notes (note_key) stay visible beside figures.
   v1.2.0: discreet UNEP companion page (unep.html, assets/unep.js
   lazy-loaded, 14 digitised UNEP tables in six chapters,
   educational/non-commercial only; no new top navigation, linked
   from Plates contents, homepage and Data Sources).
   v1.3.0 benchmark Phase C: series passports in Data only,
   versioned catalogue + per-series CSVs, bookmarkable state,
   twin/ranking/compare correctness, self-contained export/print,
   guided bundles, SDG/Rio/NDC-NAP context crosswalk.
   v1.4.0: detailed district report (all 75 series, three evidence
   levels, UNEP containing-system context), About page, update
   policy in passports, rankings deterioration comparator fix. */
(() => {
"use strict";
const T = k => window.OI.t(k);
const LANG = window.OI.lang;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g,
  c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const BUILD = "2.0.0";  /* cache-busting, matches version.json */
const LOCALES = {uz: "uz-Latn-UZ", "uz-Cyrl": "uz-Cyrl-UZ",
                 kaa: ["kaa", "uz-Latn-UZ"], ru: "ru-RU", en: "en-GB"};
const fmt = new Intl.NumberFormat(LOCALES[LANG] || "en-GB",
  {maximumFractionDigits: 1});
/* Phase 1 (v1.0): one shared indicator-aware formatter. A positive
   observation never renders as exact zero: below reporting precision
   it reads "<0.01" (sign-aware). True zero stays "0", missing "—".
   Registry reporting_precision is authoritative; raw downloads keep
   exact values. */
const nf = (min, max) => new Intl.NumberFormat(LOCALES[LANG] || "en-GB",
  {minimumFractionDigits: min, maximumFractionDigits: max});
function fmtNum(v, precision) {
  if (v == null || Number.isNaN(v)) return "—";
  if (v === 0) return nf(0, 0).format(0);
  const p = precision == null ? (Math.abs(v) >= 100 ? 1
    : Math.abs(v) >= 1 ? 2 : 2) : precision;
  const step = Math.pow(10, -p);
  if (Math.abs(v) < step)
    return (v > 0 ? "<" : ">-") + nf(p, p).format(step);
  let out = nf(p, p).format(v);
  if (parseFloat(out.replace(/[^0-9.\-]/g, "")) === 0)
    out = (v > 0 ? "<" : ">-") + nf(p, p).format(step);
  return out;
}
const fmtVal = v => Number.isInteger(v) ? nf(0,0).format(v) : fmtNum(v);
const fmtInd = (m, v) => typeof v === "string" ? esc(catLabel(m, v))
  : fmtNum(v, m.reporting_precision);
const fmtChange = (m, delta, base) => {
  /* Percentage-point vs relative change, never confused. */
  if (delta == null || Number.isNaN(delta)) return "—";
  const sign = delta > 0 ? "+" : "";
  const isPct = /%/.test(m.unit || "");
  let out = sign + fmtNum(delta, m.reporting_precision) + " " +
    (isPct ? T("percentage_points") : unitLabel(m));
  if (base) out += ` (${sign}${fmtNum(100 * delta / Math.abs(base), 1)}%)`;
  return out;
};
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
};
/* Categorical series (Plate XII): fixed colours, names in five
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
const textCache = new Map();
function loadText(url) {
  if (!textCache.has(url))
    textCache.set(url, fetch(url + (url.includes("?") ? "&" : "?") +
      "v=" + BUILD).then(r => {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.text();
    }));
  return textCache.get(url);
}
let NAMES, REGISTRY, GEO, ARAL, CATALOGUE;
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
const experimental = m => m.id === "land_degradation_share_sdg1531";
function indLabel(m) {
  const L = m.labels || {};
  return (experimental(m) ? T("experimental_estimate") + " · " : "") + (L[{"uz": "uz-Latn", "uz-Cyrl": "uz-Cyrl", "kaa": "kaa",
            "ru": "ru", "en": "en"}[LANG]] || L.en || m.id);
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
  "days": ["kun", "кун", "kún", "дней", "days"],
  "days/year": ["kun/yil", "кун/йил", "kún/jıl", "дней/год", "days/year"],
  "degrees": ["daraja (°)", "даража (°)", "dáreje (°)", "градусов (°)", "degrees (°)"],
  "dimensionless": ["ölçovsiz", "ўлчовсиз", "ólshemsiz", "безразмерная", "dimensionless"],
  "ecoregion (categorical)": ["ekohudud", "экоҳудуд", "ekoaymaq", "экорегион", "ecoregion"],
  "Köppen-Geiger class (categorical)": ["Köppen-Geiger sinfi", "Köppen-Geiger синфи", "Köppen-Geiger klassı", "класс Кёппена-Гейгера", "Köppen-Geiger class"],
  "km2": ["km²", "км²", "km²", "км²", "km²"],
  "km²": ["km²", "км²", "km²", "км²", "km²"],
  "lakes/reservoirs intersecting district": ["köl/suv ombori (tuman bilan kesişgan)", "кўл/сув омбори (туман билан кесишган)", "kól/suw saqlaǵıshı (rayon menen kesilisken)", "озёр/водохранилищ (пересекают район)", "lakes/reservoirs intersecting district"],
  "m above sea level (DSM)": ["m (dengiz sathidan, DSM)", "м (денгиз сатҳидан, DSM)", "m (teńiz qáddinen, DSM)", "м над уровнем моря (DSM)", "m above sea level (DSM)"],
  "m³/m³": ["m³/m³", "м³/м³", "m³/m³", "м³/м³", "m³/m³"],
  "mm": ["mm", "мм", "mm", "мм", "mm"],
  "mm/day": ["mm/kun", "мм/кун", "mm/kún", "мм/день", "mm/day"],
  "mm/month": ["mm/oy", "мм/ой", "mm/ay", "мм/месяц", "mm/month"],
  "mm/year": ["mm/yil", "мм/йил", "mm/jıl", "мм/год", "mm/year"],
  "people": ["kişi", "киши", "adam", "человек", "people"],
  "percentage points": ["foiz punkti", "фоиз пункти", "procent punkti", "проц. пунктов", "percentage points"],
  "score 0-5": ["ball (0–5)", "балл (0–5)", "ball (0–5)", "балл (0–5)", "score (0–5)"],
  "t/ha": ["t/ga", "т/га", "t/ga", "т/га", "t/ha"],
  "thousand hectares": ["ming gektar", "минг гектар", "mıń gektar", "тыс. га", "thousand hectares"],
  "µg/m³": ["µg/m³", "мкг/м³", "µg/m³", "мкг/м³", "µg/m³"],
};
const unitLabel = m => (UNITS[m.unit] || [])[
  {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[LANG]] || m.unit;
const geoBadge = m =>
  `<span class="badge">${esc(T("geo_" + m.spatial_support))}</span>`;
/* v0.9.4: period/year beside every figure, never the source name.
   Full citations live once on the Data page (About/Sources), reached
   by the one discreet Sources link in the footer (sourcesLink).
   sourceShort stays for the Data catalogue and CSV downloads only.
   periodOf is defined just below; these run after load. */
const sourceShort = m => m.source_short || m.source;
const sourcesUrl = id => `data.html?lang=${LANG}#src-${id}`;
const periodLine = m => esc(periodOf(m));
const sourcesLink = () =>
  `<a class="srclink" href="data.html?lang=${LANG}#sources">${esc(T("sources"))}</a>`;
const authorshipLink = () =>
  `<a class="srclink" href="authorship.html?lang=${LANG}">${esc(T("authorship_rights"))}</a>`;
/* v1.3.0 bookmarkable state: validated values only, replaceState,
   defaults omitted (lang omitted only for the uz default). */
function syncUrl(params, hash) {
  const url = new URL(location.href);
  for (const [k, v] of Object.entries(params)) {
    if (v == null || v === "") url.searchParams.delete(k);
    else url.searchParams.set(k, v);
  }
  if (LANG === "uz") url.searchParams.delete("lang");
  else url.searchParams.set("lang", LANG);
  if (hash !== undefined) url.hash = hash;
  history.replaceState(null, "", url);
  return url;
}
const SITE_URL = "https://sobirbe.github.io/ochiq-ecoatlas/";
function copyCitationHtml(citation) {
  return `<button type="button" class="copybtn" data-copy="${esc(citation)}">` +
    `${esc(T("copy_citation"))}</button> ` +
    `<span class="copy-status" role="status"></span>`;
}
document.addEventListener("click", async e => {
  const b = e.target.closest && e.target.closest(".copybtn");
  if (!b) return;
  const status = b.parentElement.querySelector(".copy-status");
  try {
    await navigator.clipboard.writeText(b.dataset.copy);
    if (status) status.textContent = T("citation_copied");
  } catch (err) {
    const ta = document.createElement("textarea");
    ta.value = b.dataset.copy;
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    ta.remove();
    if (status) status.textContent =
      ok ? T("citation_copied") : T("copy_failed") + ": " + b.dataset.copy;
  }
});
/* Denominator/caveat note stays in place, visible (not in Details). */
const noteLine = m => {
  const note = m.id === "summer_lst_population_weighted" ? T("lst_note")
             : m.note_key ? T(m.note_key) : "";
  return note ? `<div class="meta">${esc(note)}</div>` : "";
};
const periodOf = m => {
  const p = m.period ||
    (m.years && m.years.length ? `${m.years[0]}–${m.years[m.years.length - 1]}` : "");
  if (/see series/i.test(p)) return "";
  const i = {uz: 0, "uz-Cyrl": 1, kaa: 2, ru: 3, en: 4}[LANG];
  /* Long registry periods are English method notes; the caption/legend
     shows the year span only (method stays in source/note), never a
     raw English sentence. Short periods get their words localised. */
  if (p.length > 40) {
    /* Year span(s) only: two spans for change-vs-baseline periods,
       first–last for year lists (Esri 2017, 2020, 2025 -> 2017–2025),
       underscore spans (HighResMIP 2031_2050) read as spans. */
    const spans = p.match(/\d{4}\s*[\u2013_-]\s*\d{4}/g) || [];
    const circa = /circa/i.test(p)
      ? ["taxminan ", "тахминан ", "shama menen ", "около ", "circa "][i] : "";
    if (spans.length)
      return circa + spans.slice(0, 2)
        .map(x => x.replace(/\s*[\u2013_-]\s*/, "–")).join(" / ");
    const years = p.match(/\d{4}/g) || [];
    if (years.length > 1)
      return circa + years[0] + "–" + years[years.length - 1];
    return years.length ? circa + years[0] : "";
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
    [/static ecoregion map/gi, ["statik ekoregion xaritasi", "статик экорегион харитаси", "statik ekoregion kartası", "статичная карта экорегионов", "static ecoregion map"]],
  ];
  let out = p.replace(/\s+vs\s+/g, " / ").replace(/(\d{4})-(\d{4})/g, "$1–$2");
  for (const [re, w] of words) out = out.replace(re, w[i]);
  return out;
};


/* Benchmark A (v0.9.3): state/trend/confidence/freshness chips and
   why/how-to-read microcopy. State is a percentile fifth among the
   published units, never an invented grade; trend only from >=3
   comparable numeric years in the same series; confidence follows
   spatial support and quality flag; freshness follows the period,
   with static normals and modelled futures labelled as such. */
/* Phase 4: direction rules live in the registry (m.direction):
   higher_better / higher_worse are normative; descriptive and
   context_dependent use highest/lowest, never best/worst. */
const directionOf = m => experimental(m) ? "neutral" : ["higher_better", "higher_worse"].includes(m.direction)
  ? m.direction : "neutral";
function percentileOf(value, values) {
  const vals = values.filter(v => typeof v === "number" && !Number.isNaN(v));
  if (typeof value !== "number" || vals.length < 10) return null;
  const below = vals.filter(v => v < value).length;
  const equal = vals.filter(v => v === value).length;
  return Math.round(100 * (below + equal / 2) / vals.length);
}
function stateChip(m, l, all) {
  if (!l || isCategorical(m)) return [T("chip_state"), T("state_na")];
  const pct = percentileOf(l.value, [...all.values()]);
  if (pct == null) return [T("chip_state"), T("state_na")];
  const q = Math.min(5, Math.floor(pct / 20) + 1);
  return [T("chip_state"), `${T("state_q" + q)} · ${pct}%`];
}
/* Phase 5: endpoint change ≠ long-term trend. 1 obs snapshot,
   2 endpoint only, 3–4 descriptive/limited, 5–9 exploratory slope,
   ≥10 Theil–Sen slope + Mann–Kendall (tie-corrected normal approx;
   serial dependence not modelled — stated in methodology).
   No interpolation; irregular spacing handled via calendar years. */
function theilSen(pts) {
  const slopes = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++)
      if (pts[j][0] !== pts[i][0])
        slopes.push((pts[j][1] - pts[i][1]) / (pts[j][0] - pts[i][0]));
  return slopes.length ? median(slopes) : null;
}
function mannKendall(pts) {
  const n = pts.length; let S = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++)
    S += Math.sign(pts[j][1] - pts[i][1]);
  const ties = {};
  pts.forEach(p => ties[p[1]] = (ties[p[1]] || 0) + 1);
  const tieTerm = Object.values(ties)
    .reduce((a, t) => a + t * (t - 1) * (2 * t + 5), 0);
  const varS = (n * (n - 1) * (2 * n + 5) - tieTerm) / 18;
  if (!varS) return null;
  const z = (S - Math.sign(S)) / Math.sqrt(varS);
  const p = 2 * (1 - 0.5 * (1 + erf(Math.abs(z) / Math.SQRT2)));
  return {S, z, p};
}
function erf(x) { /* Abramowitz–Stegun 7.1.26 */
  const t = 1 / (1 + 0.3275911 * x);
  return 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t
    - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
}
/* v1.1: one tie key at documented ranking precision everywhere
   (national/regional ranks, ties, top/bottom boundaries). A rounded
   positive is never conflated with a true zero (permanent water:
   20 obs <0.005% incl. 7 genuine zeros at ranking_precision 2). */
function tieKey(v, rp) {
  const r = Math.round(v * 10 ** rp) / 10 ** rp;
  if (r === 0 && v !== 0) return v > 0 ? "0+" : "0-";
  return String(r);
}
function trendStats(m, s, geoCode) {
  const pts = points(s, geoCode)
    .filter(p => /^\d{4}$/.test(String(p[0])) && typeof p[1] === "number")
    .map(p => [+p[0], p[1]]).sort((a, b) => a[0] - b[0]);
  if (!pts.length) return null;
  const vals = pts.map(p => p[1]);
  const sorted = [...vals].sort((a, b) => a - b);
  const q = f => sorted[Math.min(sorted.length - 1,
    Math.floor(f * sorted.length))];
  const first = pts[0], last = pts[pts.length - 1];
  const span = last[0] - first[0];
  return {pts, n: pts.length, first, last,
    missingYears: span + 1 - pts.length,
    endpoint: last[1] - first[1],
    relative: first[1] ? (last[1] - first[1]) / Math.abs(first[1]) : null,
    annualised: span ? (last[1] - first[1]) / span : null,
    slope: pts.length >= 5 ? theilSen(pts) : null,
    mk: pts.length >= 10 ? mannKendallAdj(pts) : null,
    min: Math.min(...vals), max: Math.max(...vals),
    median: median(vals), iqr: q(.75) - q(.25),
    recent: pts.length >= 3 ? last[1] - pts[pts.length - 3][1] : null};
}
/* v1.1: serial-dependence treatment — lag-1 autocorrelation of
   Theil–Sen-detrended residuals; Mann–Kendall variance inflated by
   (1+r1)/(1-r1) (effective-sample-size approximation, capped ×4)
   when r1>0. Reported, never hidden. */
function mannKendallAdj(pts) {
  const mk = mannKendall(pts); if (!mk) return null;
  const slope = theilSen(pts) || 0;
  const res = pts.map(p => p[1] - slope * p[0]);
  const mean = res.reduce((a, b) => a + b, 0) / res.length;
  let num = 0, den = 0;
  res.forEach((r, i) => { den += (r - mean) ** 2;
    if (i) num += (r - mean) * (res[i - 1] - mean); });
  const r1 = den ? num / den : 0;
  const factor = r1 > 0 ? Math.min(4, (1 + r1) / (1 - r1)) : 1;
  const z = mk.z / Math.sqrt(factor);
  const p = 2 * (1 - 0.5 * (1 + erf(Math.abs(z) / Math.SQRT2)));
  return {...mk, z, p, r1, factor};
}
function trendChip(m, s, geoCode) {
  if (isCategorical(m) || m.trend_eligible === false)
    return [T("chip_trend"), T("trend_na")];
  const st = trendStats(m, s, geoCode);
  if (!st || st.n < 2)
    return [T("chip_trend"), st ? T("snapshot_only") : T("trend_na")];
  if (st.n === 2)
    return [T("chip_trend"), `${T("endpoint_change")} ${st.first[0]}–${st.last[0]} (${fmtChange(m, st.endpoint, st.first[1])})`];
  const slope = st.slope != null ? st.slope : st.annualised;
  const clear = st.mk ? st.mk.p < 0.05 : Math.abs(st.endpoint) > 0;
  const key = !clear ? "trend_flat" : slope > 0 ? "trend_up" : "trend_down";
  const label = st.n >= 10 ? T("robust_trend")
    : st.n >= 5 ? T("exploratory_trend") : T("limited_evidence");
  return [T("chip_trend"),
    `${T(key)} ${st.first[0]}–${st.last[0]} (${fmtChange(m, st.endpoint, st.first[1])}; ${label.toLowerCase()})`];
}
function trendDetailHtml(m, s, geoCode) {
  const st = trendStats(m, s, geoCode);
  if (!st || st.n < 2) return "";
  const rows = [
    [T("observations_n"), st.n], [T("missing_years"), st.missingYears],
    [T("endpoint_change"), fmtChange(m, st.endpoint, st.first[1])],
    ...(st.slope != null ? [[T("trend_slope"),
      fmtNum(st.slope, 3) + " " + unitLabel(m)]] : []),
    ...(st.mk ? [["Mann–Kendall p", fmtNum(st.mk.p, 3) +
      (st.mk.r1 != null ? ` (r1=${fmtNum(st.mk.r1, 2)})` : "")]] : []),
    ["min–max", `${fmtInd(m, st.min)}–${fmtInd(m, st.max)}`],
    [T("median_district").split(" ")[0], fmtInd(m, st.median)],
    ["IQR", fmtNum(st.iqr, m.reporting_precision)],
  ];
  return `<p class="meta">` + rows.map(([k, v]) =>
    `${esc(k)}: <b>${esc(v)}</b>`).join(" · ") + `</p>`;
}
/* Phase 3: multidimensional evidence quality from the registry,
   separate from ranking eligibility; official ≠ automatically high. */
function confidenceChip(m) {
  const q = m.evidence_quality || "medium";
  return [T("evidence_quality"), T("conf_" + q)];
}
function qualityDetailHtml(m) {
  const d = m.quality_dimensions || {};
  const keys = [["provenance", "quality_provenance"],
    ["measurement_method", "quality_method"],
    ["spatial_representativeness", "quality_spatial"],
    ["temporal_completeness", "quality_temporal"],
    ["spatial_coverage", "quality_coverage"],
    ["validation_evidence", "quality_validation"],
    ["comparability", "quality_comparability"],
    ["observation_recency", "quality_recency"]];
  return `<p class="meta"><b>${esc(T("evidence_quality"))}:</b> ` +
    keys.filter(([k]) => d[k]).map(([k, tk]) =>
      `${esc(T(tk))}: ${esc(T("conf_" + d[k]))}`).join(" · ") +
    ` · <a class="srclink" href="${sourcesUrl(m.id)}">${esc(T("source_method_link"))}</a></p>`;
}
/* Phase 3: dynamic, dataset-type-aware freshness — no fixed
   2026/2025/2022 thresholds. Normals/scenarios/static labelled. */
function freshnessChip(m) {
  const type = m.dataset_type || "historical_snapshot";
  const period = periodOf(m);
  if (type === "climate_normal" || type === "static_geography")
    return [T("chip_freshness"), `${T("fresh_static")}${period ? " · " + period : ""}`];
  if (type === "future_scenario")
    return [T("chip_freshness"), `${T("fresh_future")}${period ? " · " + period : ""}`];
  if (type === "live_observation")
    return [T("chip_freshness"), T("fresh_current")];
  const years = (String(m.period || "").match(/\d{4}/g) || []).map(Number);
  const covYears = m.coverage && m.coverage.years;
  const end = years.length ? Math.max(...years) : covYears ? covYears[1] : null;
  const now = new Date().getFullYear();
  const expected = m.expected_update_frequency === "annual" ? 2
    : m.expected_update_frequency === "periodic" ? 5 : 99;
  const key = end == null ? "fresh_older"
    : now - end <= expected ? "fresh_current"
    : now - end <= expected + 3 ? "fresh_recent" : "fresh_older";
  return [T("chip_freshness"), `${T(key)}${period ? " · " + period : ""}`];
}
function chipsHtml(m, s, geoCode, l, all) {
  const chips = [stateChip(m, l, all), trendChip(m, s, geoCode),
                 confidenceChip(m), freshnessChip(m)];
  return `<div class="chips" aria-label="${esc(T("chip_state"))}">` +
    chips.map(([k, v]) =>
      `<span class="chip"><b>${esc(k)}:</b> ${esc(v)}</span>`).join("") +
    `</div>`;
}
function howHtml(m, all) {
  const dir = directionOf(m);
  const howKey = dir === "higher_better" ? "how_higher_better"
    : dir === "higher_worse" ? "how_higher_worse" : "how_neutral";
  const whyKey = "why_" + (THEMES.includes(m.theme) ? m.theme : "context");
  const n = [...all.values()].filter(v => v != null).length;
  const total = m.id === "population_context" ? 206 : m.spatial_support === "regional_context" ? 14
    : m.spatial_support === "national_context" ? 1 : 205;
  return `<div class="howread"><p><b>${esc(T("why_measure"))}:</b> ` +
    `${esc(T(whyKey))}</p><p><b>${esc(T("how_read"))}:</b> ` +
    `${esc(T(howKey))} ${esc(T("how_not_show"))}</p>` +
    `<p class="meta">${esc(T("coverage_n").replace("{n}", n)
      .replace("{total}", total))} · ${esc(T("geo_" + m.spatial_support))}` +
    ` · ${esc(unitLabel(m))}</p></div>`;
}

/* Benchmark B: accessible table twin for every choropleth map.
   Same values as the map, extremes + no-data count, CSV of the
   exact view. Rankings already are a table twin. */
const twinCsv = new Map();
/* v1.3.0: the twin follows the selected year (valuesAt), regional
   series list regions (14 rows, never repeated district rows), and
   header/body columns match exactly. Population combined group is
   summed, never double-counted. */
function twinRows(m, s, year) {
  const vals = year != null ? valuesAt(s, year) : latestAll(s);
  if (m.spatial_support === "regional_context")
    return NAMES.regions.map(r => ({
      code: r.code, group: r.code, name: regionName(r.code),
      region: regionName(r.code),
      value: vals.has(r.code) ? vals.get(r.code) : null,
      regional: true}));
  return GEO.features.map(f => {
    const codes = f.properties.map_group.split("+");
    const key = vals.has(f.properties.map_group)
      ? f.properties.map_group
      : codes.find(c => vals.has(c)) || codes[0];
    let v = vals.has(key) ? vals.get(key) : null;
    if (m.id === "population_context" && codes.length > 1 &&
        codes.every(c => vals.has(c)))
      v = codes.reduce((a, c) => a + vals.get(c), 0);
    return {code: codes[0], group: f.properties.map_group,
      name: codes.map(districtName).join(" + "),
      region: regionName(codes[0].slice(0, 4)), value: v};
  });
}
function tableTwinHtml(title, rows, m, csvKey, opts = {}) {
  const numeric = rows.filter(r => typeof r.value === "number");
  const sorted = [...numeric].sort((a, b) => b.value - a.value);
  const missing = rows.length - rows.filter(r => r.value != null).length;
  const fmtR = r => r ? `${r.name} (${fmtInd(m, r.value)} ${unitLabel(m)})` : "—";
  const summary = numeric.length
    ? T("extremes").replace("{hi}", fmtR(sorted[0]))
        .replace("{lo}", fmtR(sorted[sorted.length - 1]))
        .replace("{missing}", missing)
    : `${T("no_data")}: ${missing}`;
  const period = opts.period || periodOf(m);
  const csv = "district,region,value,unit,period,source\n" + rows.map(r =>
    [r.name, r.region, r.value ?? "", unitLabel(m), period,
     sourceShort(m)].map(x => `"${String(x).replace(/"/g, '""')}"`).join(",")
  ).join("\n");
  twinCsv.set(csvKey, csv);
  const regional = rows.length && rows[0].regional;
  const body = [...rows].sort((a, b) => a.name.localeCompare(b.name))
    .map(r => `<tr><td><a href="${profileUrl(r.code)}">${esc(r.name)}</a></td>` +
      (regional ? "" : `<td>${esc(r.region)}</td>`) +
      `<td class="num">` +
      `${r.value == null ? "—" : fmtInd(m, r.value) + " " + esc(unitLabel(m))}</td></tr>`)
    .join("");
  const head = regional
    ? `<th>${esc(T("region"))}</th><th class="num">${esc(T("value_col"))}</th>`
    : `<th>${esc(T("district"))}</th><th>${esc(T("region"))}</th>` +
      `<th class="num">${esc(T("value_col"))}</th>`;
  return `<details class="twin"><summary>${esc(T("table_twin"))}: ${esc(title)}</summary>` +
    `<p class="meta">${esc(T("table_twin_intro"))}` +
    (opts.note ? `<br>${esc(opts.note)}` : "") +
    `<br>${esc(summary)}</p>` +
    `<p><button type="button" class="csvbtn" data-csv="${esc(csvKey)}">` +
    `${esc(T("download_csv"))}</button></p>` +
    `<div class="tablewrap twinwrap"><table><thead><tr>${head}</tr></thead>` +
    `<tbody>${body}</tbody></table></div></details>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest(".csvbtn");
  if (!b || !twinCsv.has(b.dataset.csv)) return;
  const blob = new Blob(["\ufeff" + twinCsv.get(b.dataset.csv)],
    {type: "text/csv;charset=utf-8"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = b.dataset.csv.replace(/[^a-z0-9_-]+/gi, "_") + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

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
/* Values keyed by the 205 boundary groups (population combined
   group summed from its two districts). Medians/benchmarks use
   this universe, never 206 double-counting Namangan. */
function weightedMean(values, weights) {
  let sum = 0, weight = 0;
  for (const [code, v] of values) {
    const w = weights.get(code);
    if (Number.isFinite(v) && w > 0) { sum += v * w; weight += w; }
  }
  return weight ? sum / weight : null;
}
function populationWeights(s, pop) {
  const obs = seriesYears(s).at(-1);
  const year = pop.years.map(String).includes(String(obs)) ? obs : pop.years.at(-1);
  return {year, weights: groupValues(meta("population_context"), pop, year)};
}
function groupValues(m, s, year) {
  const vals = year != null ? valuesAt(s, year) : latestAll(s);
  const out = new Map();
  for (const f of GEO.features) {
    const group = f.properties.map_group, codes = group.split("+");
    if (m.id === "population_context" && codes.length > 1 &&
        codes.every(c => vals.has(c)))
      out.set(group, codes.reduce((a, c) => a + vals.get(c), 0));
    else if (vals.has(group)) out.set(group, vals.get(group));
    else {
      const hit = codes.find(c => vals.has(c));
      if (hit && codes.length === 1) out.set(group, vals.get(hit));
    }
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
/* Phase 6: documented classification. Fixed breaks (default for
   temporal comparison) use all-years range; quantile and
   equal-interval use the shown year. Missing (#d9d9d9 hatch via
   class) never shares the zero colour. Diverging palette for
   signed change maps. */
const DIVERGING = ["#2166ac", "#92c5de", "#f7f7f7", "#f4a582", "#b2182b"];
function colourScale(values, palette, opts = {}) {
  const vs = [...values].filter(v => v != null && typeof v === "number")
    .sort((a, b) => a - b);
  if (!vs.length) return {lo: null, hi: null, breaks: [], of: () => "#d9d9d9"};
  const lo = vs[0], hi = vs[vs.length - 1];
  const n = palette.length;
  let breaks;
  if (opts.classification === "quantile")
    breaks = Array.from({length: n - 1}, (_, i) =>
      vs[Math.min(vs.length - 1, Math.floor((i + 1) * vs.length / n))]);
  else
    breaks = Array.from({length: n - 1}, (_, i) =>
      lo + (hi - lo) * (i + 1) / n);
  return {lo, hi, breaks, of: v => {
    if (v == null || typeof v !== "number") return "#d9d9d9";
    let idx = breaks.findIndex(b => v <= b);
    if (idx < 0) idx = n - 1;
    return palette[idx];
  }};
}
function valuesAt(s, year) {
  const out = new Map();
  for (const code of Object.keys(s.values || {})) {
    const pts = points(s, code);
    const hit = year == null ? pts[pts.length - 1]
      : pts.find(p => String(p[0]) === String(year));
    if (hit && typeof hit[1] === "number") out.set(code, hit[1]);
  }
  return out;
}
const seriesYears = s => [...new Set(Object.keys(s.values || {})
  .flatMap(c => points(s, c).map(p => p[0]))
  .filter(y => /^\d{4}$/.test(String(y))))].sort();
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
const profileUrl = code => `territory.html?soato=${code}&lang=${LANG}`;
const pointNote = m => m.spatial_support === "point_station"
  ? `<br><small>${esc(T("point_map_note"))}</small>` : "";

/* Choropleth into an <svg>; regional series fill whole regions. */
function fixedDomain(s, vals) {
  const years = seriesYears(s);
  return years.length ? years.flatMap(y => [...valuesAt(s, y).values()]) : [...vals.values()];
}
function drawChoropleth(svg, m, s, w = 860, h = 500, opts = {}) {
  let vals = opts.values || valuesAt(s, opts.year);
  if (opts.changeFrom != null) {
    const base = valuesAt(s, opts.changeFrom), ch = new Map();
    for (const [k, v] of vals) if (base.has(k))
      ch.set(k, opts.relative && base.get(k)
        ? 100 * (v - base.get(k)) / Math.abs(base.get(k)) : v - base.get(k));
    vals = ch;
  }
  const regional = m.spatial_support === "regional_context";
  const palette = opts.palette || (opts.changeFrom != null ? DIVERGING
    : IND_PALETTES[m.id] || PALETTES[m.theme] || PALETTES.land);
  const scaleVals = opts.fixedValues || (opts.classification === "fixed"
    ? fixedDomain(s, vals) : vals.values());
  const scale = colourScale(scaleVals, palette,
    {classification: opts.classification === "quantile" ? "quantile" : "equal"});
  const feats = opts.regionZoom
    ? GEO.features.filter(f => f.properties.map_group.startsWith(opts.regionZoom))
    : GEO.features;
  const proj = projector(feats.length ? feats : GEO.features, w, h,
    {includeAral: !opts.regionZoom});
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const paths = [];
  let html = "";
  for (const f of feats) {
    const codes = f.properties.map_group.split("+");
    const key = regional ? codes[0].slice(0, 4)
                         : vals.has(f.properties.map_group) ? f.properties.map_group
                         : codes.find(c => vals.has(c)) || codes[0];
    let v = vals.get(key);
    if (m.id === "population_context" && codes.length > 1 &&
        codes.every(c => vals.has(c)))
      v = codes.reduce((a, c) => a + vals.get(c), 0); /* combined group */
    const d = pathFor(f.geometry, proj);
    paths.push({group: f.properties.map_group, d});
    const name = regional ? regionName(key) : codes.map(districtName).join(" + ");
    const inc = opts.incomplete && opts.incomplete.has(f.properties.map_group);
    const ttl = opts.titles && opts.titles.get(f.properties.map_group);
    html += `<path class="district${v == null ? " nodata" : ""}${inc ? " incomplete" : ""}" data-code="${codes[0]}" data-group="${f.properties.map_group}" d="${d}" style="fill:${scale.of(v)}"><title>${esc(ttl || (name + ": " + (v == null ? T("no_data") : fmtInd(m, v) + " " + unitLabel(m))))}</title></path>`;
  }
  svg.innerHTML = html + aralSvg(proj) +
    regionBorderOverlay(paths, w, h, "choro" + Math.random().toString(36).slice(2, 7), 1.7);
  wireMapPaths(svg);
  return scale;
}

/* ---------- chrome ---------- */
const analysisViews = [["inequality","nav_inequality"], ["exposure","nav_exposure"],
  ["spatial","spatial_title"], ["hotspots","nav_hotspots"], ["status","data_status_title"]];
const dataViews = [["indicators","nav_catalogue"], ["downloads","downloads"],
  ["about","nav_method"], ["sources","sources"]];
const plateGroups = [
  ["theme_water", [1,11]], ["theme_land", [2,3]], ["theme_air", [6,8]],
  ["theme_biodiversity", [4,12]], ["theme_hazards", [5,9]], ["nav_climate", [7,10]]
];
const routes = [
  ["nav_explore","index", [["nav_map","#map"],["nav_districts","#districts"],
    ["nav_regions","#regions"],["nav_compare","#compare"],["nav_reports","#reports"]]],
  ["nav_atlas","plates", [["plates",""], ...plateGroups.map(([key,[n]]) => [key,"#group-"+n]),
    ["aral_title","","aral"],["nav_unep","","unep"]]],
  ["rankings","rankings", ["condition","extremes","improvement","deterioration"]
    .map(mode => ["rank_"+mode, "&mode="+mode])],
  ["nav_analysis","analysis", analysisViews.map(([id,key]) => [key,"#"+id])],
  ["data_short","data", dataViews.map(([id,key]) => [key,"#"+id])],
  ["about","about", [["nav_project",""],["authorship_rights","","authorship"],
    ["about_limits_t","#about_limits_t"],["about_update_t","#about_update_t"]]]
];
function renderChrome(active) {
  if (window.V2chrome) return window.V2chrome(active);
  const nav = routes.map(([title,page,items]) => {
    const current = items.some(([, ,target=page]) => active === target+".html");
    const links = items.map(([key, suffix, target=page]) => {
      const local = active === target+".html" && suffix.startsWith("#") &&
        (target !== "index" || (!qs.has("soato") && !qs.has("region")));
      const url = local ? suffix : target+".html?lang="+LANG+suffix;
      return `<a href="${esc(url)}">${esc(T(key))}</a>`;
    }).join("");
    return `<details class="nav-group" data-page="${page}"><summary${current ? ' aria-current="page"' : ""}>${esc(T(title))}</summary><div>${links}</div></details>`;
  }).join("");
  const langs = window.OE_LANGS.map(([code, label]) =>
    `<button type="button" data-lang="${code}" aria-pressed="${code === LANG}">${esc(label)}</button>`).join("");
  $("chrome").innerHTML =
    `<header class="top"><a class="brand" href="index.html?lang=${LANG}">${esc(T("site_name"))}</a>` +
    `<button id="menu-toggle" type="button" aria-controls="main-menu" aria-expanded="false">${esc(T("nav_menu"))}</button>` +
    `<nav id="main-menu" aria-label="${esc(T("nav_menu"))}">${nav}</nav><span class="langbar">${langs}</span></header>`;
  const toggle = $("menu-toggle"), groups = $("chrome").querySelectorAll(".nav-group");
  const close = () => {
    groups.forEach(g => g.open = false);
    toggle.setAttribute("aria-expanded","false");
  };
  toggle.addEventListener("click", () => {
    if (toggle.getAttribute("aria-expanded") === "true") close();
    else toggle.setAttribute("aria-expanded","true");
  });
  groups.forEach(g => g.addEventListener("toggle", () => {
    if (g.open) groups.forEach(other => { if (other !== g) other.open = false; });
  }));
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const group = [...groups].find(g => g.open);
    if (group) { group.open = false; group.querySelector("summary").focus(); }
    else if (toggle.getAttribute("aria-expanded") === "true") { close(); toggle.focus(); }
  });
  document.addEventListener("focusin", e => {
    if (!$("chrome").contains(e.target)) close();
    else groups.forEach(g => { if (!g.contains(e.target)) g.open = false; });
  });
  document.addEventListener("click", e => {
    if (!$("chrome").contains(e.target) || e.target.closest("a")) close();
  });

  $("chrome").querySelectorAll("[data-lang]").forEach(b =>
    b.addEventListener("click", () => window.OI.setLang(b.dataset.lang)));
  $("foot").innerHTML = `<footer><p>${esc(T("independent_note"))}</p>` +
    `<p>${esc(T("footer_note"))}</p>` +
    `<p>${esc(T("unep_attribution_short"))} ` +
    `<a href="https://open-meteo.com/">Open-Meteo</a> ` +
    `(Copernicus/ECMWF, CC BY 4.0) · <a class="srclink" href="about.html?lang=${LANG}">${esc(T("about_link"))}</a> · ${sourcesLink()} · ${authorshipLink()}</p></footer>` +
    `<div class="print-footer" id="print-footer"></div>`;
  const fillPrintFooter = () => {
    const el = $("print-footer");
    if (!el) return;
    const date = new Date().toISOString().slice(0, 10);
    el.textContent = `Ochiq EcoAtlas · ${T("print_date_label")}: ${date} · ` +
      `${T("print_version_label")} ${BUILD} · ${location.href} · ` +
      `${T("print_licence_label")} · ${T("footer_note")}`;
  };
  fillPrintFooter();
  if (!window.__oePrintFooter) {
    window.__oePrintFooter = true;
    window.addEventListener("beforeprint", fillPrintFooter);
  }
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
      hay: norm([r.name_uz_lat, r.name_uz_cyrl, r.name_ru, r.name_en, r.name_kaa_lat, r.code].join(" "))})),
  ];
  let active = -1;
  const reset = () => {
    active = -1;
    input.removeAttribute("aria-activedescendant");
    input.setAttribute("aria-expanded", "false");
    box.innerHTML = "";
  };
  input.addEventListener("keydown", e => {
    if (e.isComposing) return;
    if (e.key === "Escape" && box.firstChild) {
      e.preventDefault();
      reset();
      return;
    }
    const options = box.querySelectorAll("[data-code]");
    if (!options.length) return;
    if (e.key === "Enter") {
      e.preventDefault();
      options[Math.max(0, active)].click();
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const step = e.key === "ArrowDown" ? 1 : -1;
    active = active < 0 ? (step > 0 ? 0 : options.length - 1)
      : (active + step + options.length) % options.length;
    options.forEach((option, i) => option.setAttribute("aria-selected", String(i === active)));
    input.setAttribute("aria-activedescendant", options[active].id);
    options[active].scrollIntoView({block: "nearest"});
  });
  input.addEventListener("input", () => {
    reset();
    const q = norm(input.value);
    if (q.length < 2) return;
    const hits = entries.filter(e => e.hay.includes(q)).slice(0, 8);
    input.setAttribute("aria-expanded", String(hits.length > 0));
    box.innerHTML = hits.length ? hits.map(e =>
      `<button type="button" role="option" aria-selected="false" id="place-${e.code}" data-code="${e.code}">${esc(e.name)} <span class="sub">${esc(e.sub)}</span></button>`).join("")
      : `<button type="button" role="option" disabled>${esc(T("no_results"))}</button>`;
    box.querySelectorAll("[data-code]").forEach(b =>
      b.addEventListener("click", () => location.href = profileUrl(b.dataset.code)));
  });
}
const searchHtml = () =>
  `<div class="searchwrap"><input id="q" type="search" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="qbox" placeholder="${esc(T("search_ph_short"))}" aria-label="${esc(T("search_ph"))}"><div id="qbox" class="searchresults" role="listbox" aria-label="${esc(T("search_ph_short"))}"></div></div>`;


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
  /* Region page, series with no region value: summarise the region's
     districts, as assets/report.js does (every spatial support except
     regional, national and Aral-window context). */
  if (!l && code.length === 4 && !["regional_context", "national_context",
      "aral_window_context"].includes(m.spatial_support)) {
    const vals = [...groupValues(m, s).entries()]
      .filter(([k]) => k.slice(0, 4) === code)
      .map(([, v]) => v).filter(v => v != null);
    if (vals.length) {
      const counts = {};
      if (isCategorical(m)) vals.forEach(v => counts[v] = (counts[v] || 0) + 1);
      const when = s.years && s.years.length
        ? String(s.years[s.years.length - 1]) : periodOf(m);
      l = {when, value: isCategorical(m)
        ? Object.entries(counts).sort((x, y) => y[1] - x[1])[0][0]
        : median(vals)};
      regionMedianNote = `${T("region")} · ` +
        `${T(isCategorical(m) ? "most_common_district" : "median_district")} (n=${vals.length})`;
    }
  }
  let bench = "";
  if (l && !regionMedianNote && !isCategorical(m)
      && m.spatial_support.startsWith("district")) {
    /* Modelled-basin (Aqueduct water stress + flood risk), coarse
       NEX-GDDP and representative-point series are never ranked —
       registry rankable:false, median with label only. */
    const rk = experimental(m) || m.id === "population_context" ? null :
      m.rankable === false ? null : rankOf(all, resolveKey(s, geoCode));
    const groups = groupValues(m, s);
    const regVals = [...groups.entries()]
      .filter(([k]) => k.slice(0, 4) === regionCode).map(([, v]) => v);
    bench = [rk ? T("rank_of").replace("{r}", rk.rank).replace("{n}", rk.n) : "",
             `${T("median_district")}: ${fmtVal(median([...groups.values()]))}`,
             `${T("region")} ${T("median_district")}: ${fmtVal(median(regVals))}`]
      .filter(Boolean).join(" · ");
  } else if (l && m.spatial_support === "regional_context") {
    const rk = rankOf(all, geoCode);
    bench = [rk ? T("rank_region").replace("{r}", rk.rank).replace("{n}", rk.n) : "",
             `${T("median_region")}: ${fmtVal(median([...all.values()]))}`]
      .filter(Boolean).join(" · ");
  }
  let extra = "";
  if (m.id === "baseline_water_stress") extra = await aqueductExtra(resolveKey(s, geoCode));
  const combined = resolveKey(s, geoCode).includes("+");
  const detail = (isCategorical(m) ? ""
      : trendSvg(points(s, geoCode), unitLabel(m), null) +
        trendDetailHtml(m, s, geoCode)) + qualityDetailHtml(m) + extra;
  return `<article class="row"><div class="rhead">` +
    `<div class="rname">${esc(indLabel(m))}<small>${geoBadge(m)}${combined ? " · " + esc(T("combined_namangan")) : ""}${periodOf(m) ? " · " + periodLine(m) : ""}</small></div>` +
    `<div class="rval">${l ? fmtInd(m, l.value) + " <small>" + esc(unitLabel(m)) + "</small>" : "—"}</div></div>` +
    `<div class="rmeta">${l ? esc(whenLabel(m, l)) : esc(T("no_data"))}${bench ? " · " + esc(bench) : ""}${regionMedianNote ? " · " + esc(regionMedianNote) : ""}</div>` +
    chipsHtml(m, s, geoCode, l, all) +
    `<div class="meta"><a class="srclink" href="${sourcesUrl(m.id)}">${esc(T("source_method_link"))}</a></div>` +
    noteLine(m) +
    `<details><summary>${esc(T("how_read"))}</summary>${howHtml(m, all)}${detail}</details>` +
    `</article>`;
}
const CAT_KEYS = {"-1": "cat_arid", "0": "cat_low", "1": "cat_lowmed",
                  "2": "cat_medhigh", "3": "cat_high", "4": "cat_extreme"};
async function aqueductExtra(group) {
  try {
    const aq = await loadJSON("data/aqueduct_runtime.json");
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
  "sewage_share"];
const themeIndicators = theme =>
  REGISTRY.indicators
    .filter(m => (m.theme === theme || (m.also_in||[]).includes(theme))
                 && m.show_in_profile !== false)
    .sort((a, b) => theme === "water"
      ? WATER_ORDER.indexOf(a.id) - WATER_ORDER.indexOf(b.id)
      : (b.theme === theme) - (a.theme === theme));


/* ---------- landing ---------- */
function homePaths() {
  const link = (href, key) => `<a href="${href}">${esc(T(key))}</a>`;
  return `<nav class="paths" aria-label="${esc(T("nav_explore"))}">` +
    `<div><b>${esc(T("nav_explore"))}</b>${link("#districts","nav_districts")}${link("#regions","nav_regions")}${link("#compare","nav_compare")}</div>` +
    `<div><b>${esc(T("nav_research"))}</b>${link("#reports","nav_reports")}${link("analysis.html?lang="+LANG+"#hotspots","nav_hotspots")}${link("data.html?lang="+LANG+"#downloads","downloads")}</div></nav>` +
    `<form id="place-picker" hidden><label><span id="place-label"></span> <select id="place-code" required></select></label> ` +
    `<button type="submit">${esc(T("nav_open"))}</button></form>`;
}
function wirePaths() {
  const form = $("place-picker"), select = $("place-code");
  function pick() {
    const view = location.hash.slice(1);
    form.hidden = !["districts","regions","compare","reports"].includes(view);
    if (form.hidden) return;
    $("qbox").innerHTML = "";
    $("q").setAttribute("aria-expanded","false");
    const region = view === "regions";
    $("place-label").textContent = T("nav_"+view);
    select.innerHTML = `<option value="">${esc(T(region ? "nav_choose_region" : "nav_choose"))}</option>` +
      NAMES.regions.map(r => region
        ? `<option value="${r.code}">${esc(pickName(r))}</option>`
        : `<optgroup label="${esc(pickName(r))}">` + NAMES.districts.filter(d => d.region_code === r.code)
          .map(d => `<option value="${d.soato_code}">${esc(pickName(d))}</option>`).join("") + "</optgroup>").join("");
    select.focus({preventScroll:true});
    form.scrollIntoView({block:"nearest"});
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    if (select.value) location.href = profileUrl(select.value) +
      (location.hash === "#reports" ? "&report=analytical" : location.hash === "#compare" ? "#compare-card" : "");
  });
  $("chrome").querySelectorAll('[data-page="index"] a').forEach(a => {
    a.addEventListener("click", () => {
      if (a.hash === location.hash && !form.hidden) select.focus();
    });
  });
  window.addEventListener("hashchange", pick);
  pick();
}


async function landing() {
  renderChrome("index.html");
  document.title = T("site_name");
  /* Phase 6/7: search → validated national headlines (documented
     weighting, never a plain mean of district percentages) → map
     with year/classification/animation/zoom/download/share. */
  const state = {theme: qs.get("theme") && THEMES.includes(qs.get("theme"))
      ? qs.get("theme") : "water",
    ind: qs.get("indicator"), year: qs.get("year"),
    year2: qs.get("year2"),
    classification: ["fixed", "quantile", "equal"].includes(qs.get("class"))
      ? qs.get("class") : "fixed",
    region: NAMES.regions.some(r => r.code === qs.get("region"))
      ? qs.get("region") : "", timer: null, exportMeta: null};
  $("app").innerHTML =
    `<h1>${esc(T("site_name"))}</h1><div class="rule"></div>` +
    `<p class="tagline">${esc(T("tagline"))}</p>` +
    `<p class="home-lead">${esc(T("home_lead"))} ` +
    `<a href="about.html?lang=${LANG}">${esc(T("about_link"))}</a></p>` +
    searchHtml() + homePaths() +
    `<section aria-label="${esc(T("headline_indicators"))}">` +
    `<h2>${esc(T("headline_indicators"))}</h2><div id="headlines" class="headlines"></div></section>` +
    `<div class="themes" id="map" role="group">` + THEMES.map(th =>
      `<button type="button" data-theme="${th}" aria-pressed="${th === state.theme}">${esc(T("theme_" + th))}</button>`).join("") + `</div>` +
    `<div class="mapcontrols">` +
    `<label>${esc(T("year_label"))}<select id="map-year"></select></label>` +
    `<label>${esc(T("classification_label"))}<select id="map-class">` +
    `<option value="fixed">${esc(T("class_fixed"))}</option>` +
    `<option value="quantile">${esc(T("class_quantile"))}</option>` +
    `<option value="equal">${esc(T("class_equal"))}</option></select></label>` +
    `<label>${esc(T("region_zoom"))}<select id="map-region">` +
    `<option value="">${esc(T("all_regions"))}</option>` +
    NAMES.regions.map(r =>
      `<option value="${r.code}">${esc(regionName(r.code))}</option>`).join("") +
    `</select></label>` +
    `<button type="button" id="map-play">${esc(T("play_animation"))}</button>` +
    `<button type="button" id="map-reset">${esc(T("reset_view"))}</button>` +
    `<label>${esc(T("compare_year"))}<select id="map-year2">` +
    `<option value="">—</option></select></label>` +
    `<button type="button" id="map-download">${esc(T("download_map"))}</button>` +
    `<button type="button" id="map-download-png">${esc(T("download_png"))}</button>` +
    `<button type="button" id="map-full">${esc(T("fullscreen"))}</button>` +
    `<button type="button" id="map-share">${esc(T("share_url"))}</button>` +
    `<span id="map-share-msg" role="status"></span></div>` +
    `<div class="map-pair" id="map-pair">` +
    `<figure><figcaption id="mapcap-a"></figcaption>` +
    `<div class="mapframe" id="mapframe"><svg id="natmap" role="group" aria-label="map"></svg></div></figure>` +
    `<figure id="map-fig-b" hidden><figcaption id="mapcap-b"></figcaption>` +
    `<div class="mapframe"><svg id="natmap2" role="group" aria-label="map"></svg></div></figure></div>` +
    `<p class="mapcaption" id="mapcap"></p><div id="landing-twin"></div>` +
    `<div class="mapinds" id="mapinds" role="group" aria-label="${esc(T("map_indicator_label"))}"></div>` +
    `<p class="note"><a href="unep.html?lang=${LANG}">${esc(T("unep_companion"))} (UNEP 2025)</a></p>`;
  wirePaths();
  wireSearch($("q"), $("qbox"));
  /* Headlines: population-weighted PM2.5 (weights = population),
     area-weighted permanent water share, median July temperature
     normal (labelled median), total population. */
  (async () => {
    try {
      const [pm, pop, water, area, temp] = await Promise.all(
        ["pm25_exposure_population_weighted", "population_context",
         "surface_water_permanent_share", "district_area_context",
         "chelsa_temperature_july_1981_2010"].map(series));
      const pmV = groupValues(meta(pm.id), pm, pm.years.at(-1));
      const popV = groupValues(meta(pop.id), pop, pop.years.at(-1));
      const {year, weights} = populationWeights(pm, pop);
      const cards = [
        ["pm25_exposure_population_weighted", weightedMean(pmV, weights),
         T("weighted_mean") + " (" + year + ")"],
        ["surface_water_permanent_share",
         weightedMean(latestAll(water), latestAll(area)), T("area_weighted_mean")],
        ["chelsa_temperature_july_1981_2010",
         median([...latestAll(temp).values()]), T("median_district")],
        ["population_context",
         [...popV.values()].reduce((a, b) => a + b, 0), ""],
      ];
      $("headlines").innerHTML = cards.map(([id, v, how]) => {
        const m = meta(id);
        return `<article class="headline-card"><div class="rname">${esc(indLabel(m))}` +
          `<small>${esc(id === pm.id ? pm.years.at(-1) : id === pop.id ? pop.years.at(-1) : periodOf(m))}${how ? " · " + esc(how) : ""}</small></div>` +
          `<div class="rval">${fmtInd(m, v)} <small>${esc(unitLabel(m))}</small></div>` +
          `<a class="srclink" href="${sourcesUrl(id)}">${esc(T("source_method_link"))}</a></article>`;
      }).join("");
    } catch (e) { $("headlines").innerHTML = ""; }
  })();
  let mapRequest = 0;
  async function showTheme(theme, indId) {
    const request = ++mapRequest;
    state.theme = theme;
    document.querySelectorAll("[data-theme]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.theme === theme)));
    const options = (REGISTRY.map_options || {})[theme] ||
      [REGISTRY.map_indicator[theme]];
    const m = meta(options.includes(indId || state.ind)
      ? (indId || state.ind) : REGISTRY.map_indicator[theme]);
    state.ind = m.id;
    $("mapinds").innerHTML = options.length > 1
      ? options.map(id => `<button type="button" data-mapind="${id}" aria-pressed="${id === m.id}">${esc(indLabel(meta(id)))}</button>`).join("")
      : "";
    $("mapinds").querySelectorAll("[data-mapind]").forEach(b =>
      b.addEventListener("click", () => showTheme(theme, b.dataset.mapind)));
    const s = await series(m.id);
    const years = seriesYears(s);
    if (request !== mapRequest) return;
    const yearSel = $("map-year");
    yearSel.innerHTML = years.length ? years.map(y =>
      `<option value="${y}">${y}</option>`).join("")
      : `<option value="">${esc(periodOf(m))}</option>`;
    yearSel.disabled = years.length < 2;
    if (!years.map(String).includes(String(state.year)))
      state.year = years[years.length - 1];
    yearSel.value = state.year ?? "";
    const year2Sel = $("map-year2");
    const keep2 = state.year2 != null ? String(state.year2)
      : year2Sel.value;
    year2Sel.innerHTML = `<option value="">—</option>` + years.map(y =>
      `<option value="${y}">${y}</option>`).join("");
    year2Sel.value = years.map(String).includes(keep2) &&
      String(keep2) !== String(state.year) ? keep2 : "";
    year2Sel.disabled = years.length < 2;
    state.year2 = year2Sel.value || null;
    /* Side-by-side always uses the effective fixed (all-years)
       classification so panels are comparable; the user's class
       choice is restored when the comparison year is cleared. */
    const sideBySide = Boolean(state.year2);
    const effectiveClass = sideBySide ? "fixed" : state.classification;
    $("map-class").value = effectiveClass;
    $("map-class").disabled = sideBySide;
    $("map-region").value = state.region;
    let scale = drawChoropleth($("natmap"), m, s, 980, 560,
      {year: state.year, classification: effectiveClass,
       regionZoom: state.region || null});
    /* v1.1 side-by-side: identical classification + fixed all-years
       scale, same region zoom; hover highlights both panels. */
    $("mapcap-a").textContent = String(state.year || periodOf(m));
    const figB = $("map-fig-b");
    if (state.year2 && String(state.year2) !== String(state.year)) {
      figB.hidden = false;
      $("mapcap-b").textContent = String(state.year2);
      drawChoropleth($("natmap2"), m, s, 980, 560,
        {year: state.year2, classification: "fixed",
         regionZoom: state.region || null});
      scale = drawChoropleth($("natmap"), m, s, 980, 560,
        {year: state.year, classification: "fixed",
         regionZoom: state.region || null});
      for (const svg of [$("natmap"), $("natmap2")])
        svg.querySelectorAll("path.district").forEach(path => {
          const sync = on => document.querySelectorAll(
            `#map-pair path[data-group="${CSS.escape(path.dataset.group)}"]`)
            .forEach(q => q.classList.toggle("rank-hover", on));
          path.addEventListener("mouseenter", () => sync(true));
          path.addEventListener("mouseleave", () => sync(false));
          path.addEventListener("focus", () => sync(true));
          path.addEventListener("blur", () => sync(false));
        });
    } else figB.hidden = true;
    const pal = IND_PALETTES[m.id] || PALETTES[theme];
    state.exportMeta = {m, scale, palette: pal,
      classification: effectiveClass, sideBySide};
    $("mapcap").innerHTML =
      `<b>${esc(indLabel(m))}</b> · ${esc(state.year || periodOf(m))} · ` +
      `<span class="legend">${fmtInd(m, scale.lo)} ` +
      pal.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
      ` ${fmtInd(m, scale.hi)} ${esc(unitLabel(m))} · ` +
      (scale.breaks.length ? esc(scale.breaks.map(b => fmtInd(m, b)).join(" / ")) + " · " : "") +
      `<span class="sw nodata-sw"></span> ${esc(T("no_data"))}</span> ` +
      `<a class="srclink" href="${sourcesUrl(m.id)}">${esc(T("source_method_link"))}</a>` +
      pointNote(m);
    /* Twin follows the selected (primary) year, labelled as such
       when a comparison year is also shown. */
    const twinTitle = indLabel(m) + " · " +
      (state.year || periodOf(m)) +
      (sideBySide ? ` (${T("primary_year_label")})` : "");
    $("landing-twin").innerHTML = tableTwinHtml(twinTitle,
      twinRows(m, s, state.year), m,
      "landing-" + m.id + "-" + (state.year || "period"),
      {period: state.year || periodOf(m),
       note: sideBySide ? T("compare_primary_note") : ""});
    const latestYear = years[years.length - 1];
    syncUrl({
      theme: theme === "water" && !state.region ? null : theme,
      indicator: m.id === REGISTRY.map_indicator[theme] ? null : m.id,
      year: state.year != null &&
        String(state.year) !== String(latestYear) ? state.year : null,
      year2: state.year2,
      class: effectiveClass === "fixed" ? null : effectiveClass,
      region: state.region || null});
  }
  const redraw = () => showTheme(state.theme, state.ind);
  $("map-year").addEventListener("change", e => {
    state.year = e.target.value; redraw(); });
  $("map-year2").addEventListener("change", e => {
    state.year2 = e.target.value || null; redraw(); });
  $("map-class").addEventListener("change", e => {
    state.classification = e.target.value; redraw(); });
  $("map-region").addEventListener("change", e => {
    state.region = e.target.value; redraw(); });
  $("map-play").addEventListener("click", async () => {
    if (state.timer) { clearInterval(state.timer); state.timer = null;
      $("map-play").textContent = T("play_animation"); return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = await series(state.ind), years = seriesYears(s);
    if (years.length < 2) return;
    $("map-play").textContent = T("pause_animation");
    state.timer = setInterval(() => {
      const i = years.map(String).indexOf(String(state.year));
      state.year = years[(i + 1) % years.length]; redraw();
    }, 1200);
  });
  $("map-reset").addEventListener("click", () => {
    state.year = null; state.year2 = null; state.region = "";
    state.classification = "fixed";
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
    redraw();
  });
  /* v1.3.0 self-contained export: inline styles, legend with
     breaks + no-data, period/unit, classification, region, spatial
     support, candidate-boundary note, date, version, stable URL,
     licence and passport link; both side-by-side panels. */
  function exportFilename(ext) {
    const slug = String(state.year || periodOf(meta(state.ind)) ||
      "period").toLowerCase().replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "period";
    return `ecoatlas-${state.ind}-${slug}` +
      (state.year2 ? `-vs-${state.year2}` : "") + "." + ext;
  }
  function wrapText(text, width) {
    const words = String(text).split(/\s+/), lines = [];
    let line = "";
    for (const w of words) {
      if ((line + " " + w).trim().length > width && line) {
        lines.push(line); line = w;
      } else line = (line + " " + w).trim();
    }
    if (line) lines.push(line);
    return lines;
  }
  async function exportSvg() {
    const m = meta(state.ind);
    const metaEx = state.exportMeta || {};
    const scale = metaEx.scale || {lo: null, hi: null, breaks: []};
    const pal = metaEx.palette || IND_PALETTES[m.id] ||
      PALETTES[state.theme] || PALETTES.land;
    const side = Boolean(state.year2 && !$("map-fig-b").hidden);
    const panelW = 980, panelH = 560;
    const width = side ? panelW * 2 + 24 : panelW;
    const titleY = 34, mapY = 52;
    const legendY = mapY + panelH + 34;
    const date = new Date().toISOString().slice(0, 10);
    const stable = SITE_URL + location.pathname.split("/").pop() +
      location.search;
    const passport = SITE_URL + `data.html?lang=${LANG}#src-${m.id}`;
    const classLabel = T("class_" +
      (metaEx.classification || state.classification));
    const regionLabel = state.region ? regionName(state.region)
      : T("all_regions");
    const infoLines = [
      `${state.year || periodOf(m)}` +
        (side ? ` · ${state.year2}` : "") +
        ` · ${unitLabel(m)} · ${T("classification_label")}: ${classLabel}`,
      `${T("region")}: ${regionLabel} · ${T("geo_" + m.spatial_support)}`,
      T("footer_note"),
      `${T("print_date_label")}: ${date} · ${T("print_version_label")} ${BUILD}`,
      stable,
      `${T("passport")}: ${passport}`,
    ];
    const licenceLines = wrapText(
      `${T("licence_label")}: ${m.licence || ""}`, side ? 150 : 92);
    const height = legendY + 26 + (infoLines.length +
      licenceLines.length) * 21 + 18;
    const panel = (id, x, label) =>
      `<text x="${x + panelW / 2}" y="${mapY - 8}" text-anchor="middle" ` +
      `font-size="19" font-weight="600" fill="#15344e">${esc(label)}</text>` +
      `<g transform="translate(${x},${mapY})">${$(id).innerHTML}</g>`;
    const legendItems = pal.map((c, i) => {
      const lo = i === 0 ? scale.lo : scale.breaks[i - 1];
      const hi = i === pal.length - 1 ? scale.hi : scale.breaks[i];
      const x = 24 + i * 150;
      return `<rect x="${x}" y="${legendY - 13}" width="26" height="14" ` +
        `fill="${c}" stroke="#93a9ba"/>` +
        `<text x="${x + 32}" y="${legendY}" font-size="14" fill="#24384c">` +
        `${esc(fmtInd(m, lo))}–${esc(fmtInd(m, hi))}</text>`;
    }).join("");
    const nodataX = 24 + pal.length * 150;
    const legend = legendItems +
      `<rect x="${nodataX}" y="${legendY - 13}" width="26" height="14" ` +
      `fill="url(#nodata-hatch)" stroke="#93a9ba"/>` +
      `<text x="${nodataX + 32}" y="${legendY}" font-size="14" ` +
      `fill="#24384c">${esc(T("no_data"))} · ${esc(unitLabel(m))}</text>`;
    let y = legendY + 30;
    const textLines = [...infoLines, ...licenceLines].map(line => {
      const out = `<text x="24" y="${y}" font-size="15" ` +
        `fill="#345">${esc(line)}</text>`;
      y += 21;
      return out;
    }).join("");
    const svgText =
      `<svg xmlns="http://www.w3.org/2000/svg" ` +
      `xmlns:xlink="http://www.w3.org/1999/xlink" ` +
      `viewBox="0 0 ${width} ${height}" width="${width}" ` +
      `height="${height}" role="img">` +
      `<title>${esc(indLabel(m))}</title>` +
      `<defs><pattern id="nodata-hatch" width="6" height="6" ` +
      `patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
      `<rect width="6" height="6" fill="#ffffff"/>` +
      `<rect width="3" height="6" fill="#d9d9d9"/></pattern></defs>` +
      `<style>path.district{stroke:#93a9ba;stroke-width:.4}` +
      `path.district.nodata{fill:#d9d9d9;stroke-dasharray:3 2}` +
      `.region-border{fill:none;stroke:#5a7186}` +
      `text{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}</style>` +
      `<rect width="${width}" height="${height}" fill="#ffffff"/>` +
      `<text x="${width / 2}" y="${titleY}" text-anchor="middle" ` +
      `font-size="25" font-weight="600" fill="#15344e">` +
      `${esc(indLabel(m))}</text>` +
      panel("natmap", 0, String(state.year || periodOf(m))) +
      (side ? panel("natmap2", panelW + 24, String(state.year2)) : "") +
      legend +
      `<a href="${esc(passport)}">${textLines}</a></svg>`;
    return {svgText, width, height};
  }
  $("map-download").addEventListener("click", async () => {
    const {svgText} = await exportSvg();
    const blob = new Blob([svgText], {type: "image/svg+xml"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = exportFilename("svg"); a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  $("map-download-png").addEventListener("click", async () => {
    const {svgText, width, height} = await exportSvg();
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," +
      encodeURIComponent(svgText);
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width * 3; canvas.height = height * 3;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(blob => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = exportFilename("png"); a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, "image/png");
  });
  $("map-full").addEventListener("click", () => {
    const el = $("mapframe");
    if (el.requestFullscreen) el.requestFullscreen();
  });
  $("map-share").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(location.href);
      $("map-share-msg").textContent = T("link_copied");
    } catch (e) { $("map-share-msg").textContent = location.href; }
  });
  document.querySelectorAll("[data-theme]").forEach(b =>
    b.addEventListener("click", () => showTheme(b.dataset.theme)));
  await showTheme(state.theme, state.ind);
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
  ? `report.html?soato=${code}&report=analytical&lang=${LANG}`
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


/* Benchmark B: compare tray + one-page printable district card.
   District vs neighbour median vs region median vs national median,
   plus up to two added districts (URL ?compare=code,code). */
const COMPARE_IDS = ["pm25_exposure_population_weighted",
  "vegetation_fraction_sentinel", "land_degradation_share_sdg1531",
  "surface_water_permanent_share", "climatic_water_deficit",
  "biodiversity_intactness_msa", "soil_salinity_share_ece_gt4",
  "summer_lst_population_weighted"];
function neighbourCodes(code) {
  const feat = GEO.features.find(f =>
    f.properties.map_group.split("+").includes(code));
  if (!feat) return [];
  const verts = new Set();
  for (const r of rings(feat.geometry))
    for (const [x, y] of r) verts.add(x.toFixed(4) + "," + y.toFixed(4));
  const out = [];
  for (const f of GEO.features) {
    if (f === feat) continue;
    let shared = 0;
    for (const r of rings(f.geometry))
      for (const [x, y] of r)
        if (verts.has(x.toFixed(4) + "," + y.toFixed(4))) shared++;
    if (shared >= 2) out.push(f.properties.map_group);
  }
  return out;
}
async function compareAndCard(code, regionCode, title) {
  const host = $("compare-card");
  if (!host) return;
  let chosen = (qs.get("compare") || "").split(",")
    .filter(c => /^\d{7}$/.test(c) && districtObj(c) && c !== code)
    .slice(0, 2);
  const neighbours = neighbourCodes(code);
  const data = await Promise.all(COMPARE_IDS.map(async id => {
    const m = meta(id), ser = await series(id);
    return {m, ser, all: latestAll(ser)};
  }));
  const valOf = (d, c) => {
    const l = latest(d.ser, c);
    return l && typeof l.value === "number" ? l.value : null;
  };
  /* Medians over the 205 boundary groups (Namangan combined once,
     population summed), never 206 double-counting. */
  const groupValOf = (d, group) => {
    const codes = group.split("+");
    if (d.m.id === "population_context" && codes.length > 1) {
      const parts = codes.map(c => valOf(d, c));
      return parts.every(v => v != null)
        ? parts.reduce((a, v) => a + v, 0) : null;
    }
    return valOf(d, codes[0]);
  };
  const medOf = (d, groups) => median(groups
    .map(g => groupValOf(d, g)).filter(v => v != null));
  function render(scrollToHash) {
    const regionCodes = GEO.features
      .map(f => f.properties.map_group)
      .filter(g => g.slice(0, 4) === regionCode);
    const allCodes = GEO.features.map(f => f.properties.map_group);
    const cols = [
      {label: title, get: d => valOf(d, code), strong: true},
      ...chosen.map(c => ({label: districtName(c),
        get: d => valOf(d, c), remove: c})),
      {label: T("compare_neighbours"), get: d => medOf(d, neighbours)},
      {label: T("compare_region"), get: d => medOf(d, regionCodes)},
      {label: T("compare_national"), get: d => medOf(d, allCodes)},
    ];
    const rows = data.map(d => {
      const own = valOf(d, code);
      const pct = percentileOf(own, [...d.all.values()]);
      return `<tr><th>${esc(indLabel(d.m))}<br><small>${periodLine(d.m)}</small>` +
        (pct != null ? `<span class="pctbar" role="img" aria-label="${pct}%">` +
          `<i style="width:${pct}%"></i></span>` : "") + `</th>` +
        cols.map(c => {
          const v = c.get(d);
          return `<td class="num">${v == null ? "—" :
            (c.strong ? "<b>" : "") + fmtInd(d.m, v) +
            (c.strong ? "</b>" : "") + " <small>" +
            esc(unitLabel(d.m)) + "</small>"}</td>`;
        }).join("") + `</tr>`;
    }).join("");
    const options = NAMES.districts
      .filter(d => d.soato_code !== code && !chosen.includes(d.soato_code))
      .map(d => `<option value="${d.soato_code}">${esc(pickName(d))} — ` +
        `${esc(regionName(d.region_code))}</option>`).join("");
    const cardRows = data.map(d => {
      const l = latest(d.ser, code);
      return `<div class="cardrow"><div><b>${esc(indLabel(d.m))}</b>` +
        `<small>${periodLine(d.m)}</small></div>` +
        `<div class="cardval">${l ? fmtInd(d.m, l.value) + " <small>" +
          esc(unitLabel(d.m)) + "</small>" : "—"}</div>` +
        chipsHtml(d.m, d.ser, code, l, d.all) + `</div>`;
    }).join("");
    const stable = location.origin + location.pathname +
      `?soato=${code}&lang=${LANG}`;
    host.innerHTML =
      `<section class="compare"><h2>${esc(T("compare_title"))}</h2>` +
      `<p class="note">${esc(T("compare_intro"))}</p>` +
      `<div class="compare-controls">` +
      (chosen.length < 2
        ? `<label>${esc(T("compare_add"))} <select id="compare-add">` +
          `<option value=""></option>${options}</select></label>` : "") +
      chosen.map(c => `<button type="button" class="chipbtn" ` +
        `data-remove="${c}">${esc(districtName(c))} · ${esc(T("compare_remove"))} ×</button>`).join("") +
      `<button type="button" class="reportbtn" id="card-toggle">` +
      `${esc(T("card_btn"))}</button></div>` +
      `<div class="tablewrap comparewrap"><table><thead><tr>` +
      `<th>${esc(T("indicator"))}</th>` +
      cols.map(c => `<th class="num">${esc(c.label)}</th>`).join("") +
      `</tr></thead><tbody>${rows}</tbody></table></div></section>` +
      `<section class="district-card" id="district-card" hidden>` +
      `<h2>${esc(title)}</h2><p class="note">${esc(regionName(regionCode))} · ` +
      `${esc(T("card_title"))}</p>${cardRows}` +
      `<p class="note">${esc(T("card_url"))}: ${esc(stable)}<br>` +
      `${esc(T("independent_note"))} · ${sourcesLink()}</p>` +
      `<p class="no-print"><button type="button" class="reportbtn" ` +
      `id="card-print">${esc(T("print_card"))}</button></p></section>`;
    const add = $("compare-add");
    if (add) add.addEventListener("change", () => {
      if (add.value) { chosen = [...chosen, add.value].slice(0, 2); sync(); }
    });
    host.querySelectorAll("[data-remove]").forEach(b =>
      b.addEventListener("click", () => {
        chosen = chosen.filter(c => c !== b.dataset.remove); sync();
      }));
    $("card-toggle").addEventListener("click", () => {
      const card = $("district-card");
      card.hidden = !card.hidden;
      if (!card.hidden) card.scrollIntoView({behavior: "smooth"});
    });
    $("card-print").addEventListener("click", () => {
      document.body.classList.add("printing-card");
      window.print();
      setTimeout(() => document.body.classList.remove("printing-card"), 500);
    });
  }
  function sync() {
    const url = new URL(location.href);
    if (chosen.length) url.searchParams.set("compare", chosen.join(","));
    else url.searchParams.delete("compare");
    history.replaceState(null, "", url);
    render();
  }
  render();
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
    `<p class="reportline"><a class="reportbtn" href="report.html?soato=${code}&report=analytical&lang=${LANG}">${esc(T("report_btn"))}</a> ` +
    copyCitationHtml(`Sobir Shukurov (2026). Ochiq EcoAtlas — ${title} ` +
      `(${code}). Version ${BUILD}. ${SITE_URL}index.html?soato=${code}` +
      `&lang=${LANG}`) + `</p>` +
    `<div class="context" id="tiles"></div>` +
    (isDistrict ? `<div id="compare-card"></div>` : "") +
    `<div class="themes" role="tablist">` + THEMES.map(th =>
      `<button type="button" role="tab" data-tab="${th}" aria-pressed="${th === (THEMES.includes(qs.get("tab")) ? qs.get("tab") : "water")}">${esc(T("theme_" + th))}</button>`).join("") + `</div>` +
    `<div id="tabbody"></div>` +
    (isDistrict ? "" : `<h2>${esc(T("districts_in_region"))}</h2><div class="tablewrap" id="regtable"></div>`) +
    `<p class="note"><a href="${TUMAN}?soato=${code}&lang=${TUMAN_LANG}">${esc(T("see_tuman"))}</a></p>`;
  drawLocator(code, regionCode);

  /* headline tiles from carry-over data */
  const tileIds = isDistrict ? HEADLINE
    : ["protected_areas", "forest_area"];
  $("tiles").innerHTML = (await Promise.all(tileIds.map(async id => {
    const m = meta(id), s = await series(id);
    const geoCode = m.spatial_support === "regional_context" ? regionCode
                  : m.spatial_support === "national_context" ? "1700" : code;
    const l = latest(s, geoCode);
    return `<div class="ctx"><div class="lab">${esc(indLabel(m))}</div>` +
      `<strong>${l ? fmtInd(m, l.value) + " <small>" + esc(unitLabel(m)) + "</small>" : "—"}</strong>` +
      `<div class="meta">${l && !/see series/i.test(whenLabel(m, l)) ? esc(whenLabel(m, l)) : l ? "" : esc(T("no_data"))}` +
      (resolveKey(s, geoCode).includes("+")
        ? " · " + esc(T("combined_namangan")) : "") +
      `${periodOf(m) ? " · " + periodLine(m) : ""}</div></div>`;
  }))).join("");

  /* temperature context tile (allowed context, live Open-Meteo point) */
  if (isDistrict) {
    const feat = GEO.features.find(f => f.properties.map_group.split("+").includes(code));
    if (feat) {
      const ring = rings(feat.geometry)[0];
      const lat = ring.reduce((a,p)=>a+p[1],0)/ring.length;
      const lon = ring.reduce((a,p)=>a+p[0],0)/ring.length;
      $("tiles").insertAdjacentHTML("afterbegin",
        `<div class="ctx"><div class="lab">${esc(T("context_temp"))}</div><strong id="ctemp">—</strong></div>`);
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m&timezone=Asia%2FTashkent`)
        .then(r=>r.json()).then(d=>{ const el=$("ctemp");
          if (el && Number.isFinite(d.current?.temperature_2m))
            el.innerHTML = fmt.format(d.current.temperature_2m) + " <small>°C</small>"; })
        .catch(()=>{});
    }
  }
  if (isDistrict) compareAndCard(code, regionCode, title).then(() => {
    if (location.hash === "#compare-card") $("compare-card").scrollIntoView();
  });
  async function showTab(theme) {
    if (!THEMES.includes(theme)) theme = "water";
    syncUrl({soato: code, tab: theme === "water" ? null : theme,
             compare: new URLSearchParams(location.search).get("compare") || null});
    document.querySelectorAll("[data-tab]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.tab === theme)));
    const inds = themeIndicators(theme);
    const cards = await Promise.all(inds.map(m => cardHtml(m, code, regionCode)));
    $("tabbody").innerHTML = `<div class="rows">${cards.join("")}</div>`;
  }
  document.querySelectorAll("[data-tab]").forEach(b =>
    b.addEventListener("click", () => showTab(b.dataset.tab)));
  await showTab(THEMES.includes(qs.get("tab")) ? qs.get("tab") : "water");

  if (!isDistrict) {
    const cols = ["vegetation_fraction_sentinel", "climatic_water_deficit", "land_degradation_share_sdg1531"];
    const data = await Promise.all(cols.map(async id =>
      latestAll(await series(id))));
    const rows = NAMES.districts.filter(d => d.region_code === regionCode)
      .map(d => `<tr><td><a href="${profileUrl(d.soato_code)}">${esc(pickName(d))}</a></td>` +
        data.map(mp => `<td class="num">${fmtVal(mp.get(d.soato_code))}</td>`).join("") + `</tr>`)
      .join("");
    $("regtable").innerHTML = `<table><thead><tr><th>${esc(T("district"))}</th>` +
      cols.map(id => `<th class="num">${esc(indLabel(meta(id)))} (${esc(unitLabel(meta(id)))})<br><small>${periodLine(meta(id))}</small></th>`).join("") +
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
    `<small>${esc(T("note_aral_published"))}</small>`;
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
    `</tbody></table></div>`;
  $("aral-cards").innerHTML =
    await cardHtml(meta("aral_sea_remaining_water_area_kravtsova_2005"), "1700", "1700") +
    await cardHtml(meta("aral_sea_remaining_water_area_chang_2025"), "1700", "1700");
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
  const numerals = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"];
  const titles = [...chapters.map(c => c[0]), "plate_climate_risk",
    "plate_climate_normals","plate_groundwater","plate_zones"];
  let html = `<h1>${esc(T("plates"))}</h1><div class="rule"></div>` +
    `<p class="tagline">${esc(T("plates_intro"))}</p><nav class="contents" id="atlas-contents" aria-label="${esc(T("nav_contents"))}">` +
    plateGroups.map(([title, numbers]) =>
      `<section id="group-${numbers[0]}"><h2>${esc(T(title))}</h2>` +
      numbers.map(n => `<a href="#plate-${n}">${esc(T(titles[n-1]))}<span>${numerals[n-1]}</span></a>`).join("") +
      (numbers[0] === 1 ? `<a href="aral.html?lang=${LANG}">${esc(T("aral_title"))} →</a>` : "") +
      `</section>`).join("") +
    `<a href="unep.html?lang=${LANG}">${esc(T("unep_companion"))}<span>UNEP (2025)</span></a></nav>`;
  /* v1.3.0 guided bundles: collapsed routes through existing
     plates/tables only, no new hub pages or data. */
  const bundleLink = (href, label) =>
    `<li><a href="${href}">${esc(label)}</a></li>`;
  const bundles = [
    ["bundle_aral_dust", [
      ["aral.html?lang=" + LANG, T("aral_title")],
      ["#plate-1", T("plate_water")], ["#plate-8", T("plate_dust")],
      ["#plate-9", T("plate_climate_risk")],
      ["unep.html?lang=" + LANG + "#chapter-2", T("unep_companion")]]],
    ["bundle_heat", [
      ["#plate-9", T("plate_climate_risk")],
      ["#plate-10", T("plate_climate_normals")],
      ["data.html?lang=" + LANG + "#src-summer_lst_population_weighted",
       indLabel(meta("summer_lst_population_weighted"))],
      ["unep.html?lang=" + LANG + "#chapter-1", T("unep_companion")]]],
    ["bundle_water_stress", [
      ["#plate-1", T("plate_water")],
      ["#plate-11", T("plate_groundwater")],
      ["data.html?lang=" + LANG + "#src-baseline_water_stress",
       indLabel(meta("baseline_water_stress"))],
      ["unep.html?lang=" + LANG + "#chapter-2", T("unep_companion")]]],
    ["bundle_land_degradation", [
      ["#plate-2", T("plate_land")], ["#plate-3", T("plate_forest")],
      ["data.html?lang=" + LANG + "#src-land_degradation_share_sdg1531",
       indLabel(meta("land_degradation_share_sdg1531"))],
      ["unep.html?lang=" + LANG + "#chapter-3", T("unep_companion")]]],
  ];
  html += `<details class="bundles"><summary>${esc(T("bundles_title"))}</summary>` +
    `<p class="note">${esc(T("bundle_intro"))}</p>` +
    bundles.map(([key, links]) =>
      `<h3>${esc(T(key))}</h3><ul class="bundle-links">` +
      links.map(([href, label]) => bundleLink(href, label)).join("") +
      `</ul>`).join("") + `</details>`;
  chapters.forEach(([key, id, link], i) => {
    const m = meta(id);
    html += `<section class="plate" id="plate-${i + 1}"><h2>${numerals[i]}. ${esc(T(key))}</h2>` +
      `<div class="mapframe"><svg id="plate-map-${i}" role="group" aria-label="map"></svg></div>` +
      `<p class="mapcaption" id="plate-cap-${i}"></p><div id="plate-twin-${i}"></div>` +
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
      `<p class="mapcaption" id="hz-cap-${i}"></p><div id="hz-twin-${i}"></div>` +
      `<p id="hz-top-${i}"></p>` +
      `<p><small>${esc(T(srcKey))}</small></p>` +
      `<p><a href="${TUMAN}?sector=environment&amp;lang=${TUMAN_LANG}#imrs-rating">${esc(T("hazard_adaptation"))}</a></p></article>`).join("") +
    `<details class="bundles" id="hz-sensitivity"><summary>` +
    `${esc(T("plate_ix_sensitivity"))}</summary>` +
    `<p class="note">${esc(T("plate_ix_sensitivity_intro"))}</p>` +
    `<div id="hz-sensitivity-body"></div></details></section>`;
  /* Plates X-XII (v0.7.0, IMRS/HSE atlas pp. 14-20, 36-37):
     climate normals, groundwater context chart, climate zones and
     ecoregions. Former Plate XII solar/wind removed 2026-12-26
     (pressure-scope decision); zones renumbered XIII -> XII. */
  const extraPlates = [
    ["plate-10", "X", "plate_climate_normals", "normals_intro", [
      "chelsa_temperature_january_1981_2010",
      "chelsa_temperature_july_1981_2010",
      "chelsa_precipitation_january_1981_2010",
      "chelsa_precipitation_july_1981_2010",
      "era5_precipitation_normal_1991_2020_point"]],
    ["plate-12", "XII", "plate_zones", "zones_intro", [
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
        `<p class="mapcaption" id="extra-cap-${id}"></p><div id="extra-twin-${id}"></div></article>`).join("") +
      `</section>`;
    if (pid === "plate-10") {
      html += `<section class="plate" id="plate-11"><h2>XI. ${esc(T("plate_groundwater"))}</h2>` +
        `<p>${esc(T("gw_intro"))}</p>` +
        `<div class="mapframe" id="gw-chart"></div>` +
        `<p class="mapcaption" id="gw-cap"></p>` +
        `<p class="note">${esc(T("gw_book"))}</p></section>`;
    }
  }
  html += `<p class="note">${sourcesLink()}</p>`;
  $("app").innerHTML = html;
  function highlightGroup() {
    document.querySelectorAll(".contents section").forEach(section => {
      section.classList.toggle("selected-group", location.hash === "#"+section.id);
    });
  }
  highlightGroup();
  window.addEventListener("hashchange", highlightGroup);
  document.querySelectorAll(".plate").forEach(plate => {
    plate.insertAdjacentHTML("beforeend", `<a class="return-contents no-print" href="#atlas-contents">↑ ${esc(T("nav_contents"))}</a>`);
  });
  /* v0.9.0: all plate series fetch in parallel (was serial awaits);
     every section is already in the DOM, so anchors/print behave
     as before, maps fill in as their series arrives. Hazard and
     groundwater files start loading alongside. */
  const hzPromise = loadJSON("data/climate_hazards_runtime.json");
  const cataloguePromise = loadJSON("data/catalogue.json")
    .catch(() => null);
  const gwPromise = loadJSON("data/groundwater_g3p.json");
  await Promise.all(chapters.map(async (chapter, i) => {
    const m = meta(chapter[1]);
    const ser = await series(m.id);
    const scale = drawChoropleth($("plate-map-" + i), m, ser, 980, 560);
    const pal = IND_PALETTES[m.id] || PALETTES[m.theme] || PALETTES.land;
    $("plate-cap-" + i).innerHTML =
      `<b>${esc(indLabel(m))}</b>${periodOf(m) ? " · " + esc(periodOf(m)) : ""} · ` +
      `<span class="legend">${fmtVal(scale.lo)} ` +
      pal.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
      ` ${fmtVal(scale.hi)} ${esc(unitLabel(m))} · ` +
      `<span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}</span>` +
      pointNote(m);
    $("plate-twin-" + i).innerHTML =
      tableTwinHtml(indLabel(m), twinRows(m, ser), m, "plate-" + m.id);
  }));
  const hzData = await hzPromise;
  const viewLabel = {baseline: T("hazard_baseline"),
                     ssp245: "SSP2-4.5 · 2041–2060",
                     ssp585: "SSP5-8.5 · 2041–2060"};
  let catalogueData = null;
  function renderSensitivity(view) {
    const host = $("hz-sensitivity-body");
    const sens = catalogueData &&
      catalogueData.plate_ix_component_coverage_sensitivity;
    if (!host || !sens) return;
    host.innerHTML = hazards.map(([id, key]) => {
      const h = sens.hazards[id];
      const v = h && (h.views[view] || h.views.baseline);
      if (!v) return "";
      const rows = Object.entries(v.components).map(([name, c]) => {
        const loo = v.leave_one_out[name] || {};
        return `<tr><td><code>${esc(name)}</code></td>` +
          `<td class="num">${c.groups_with_data}/${c.groups_total}</td>` +
          `<td class="num">${loo.median_abs_change ?? "—"}</td>` +
          `<td class="num">${loo.max_abs_change ?? "—"}</td></tr>`;
      }).join("");
      return `<h3>${esc(T(key))}</h3>` +
        `<p class="meta">${esc(T("groups_with_data_label"))}: ` +
        `${v.groups_with_all_components}/${v.groups_total}</p>` +
        `<div class="tablewrap"><table><thead><tr>` +
        `<th>${esc(T("component_label"))}</th>` +
        `<th class="num">${esc(T("groups_with_data_label"))}</th>` +
        `<th class="num">${esc(T("median_abs_change_label"))}</th>` +
        `<th class="num">${esc(T("max_abs_change_label"))}</th>` +
        `</tr></thead><tbody>${rows}</tbody></table></div>`;
    }).join("");
  }
  function showHazards(view) {
    if (!["baseline", "ssp245", "ssp585"].includes(view))
      view = "baseline";
    syncUrl({hzview: view === "baseline" ? null : view});
    document.querySelectorAll("[data-hzview]").forEach(b =>
      b.setAttribute("aria-pressed", String(b.dataset.hzview === view)));
    renderSensitivity(view);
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
      const hzMeta = {id: "hazard_" + id, unit: "dimensionless",
        period: hasView ? viewLabel[view] : T("hazard_baseline"),
        source_short: "IMRS/HSE", spatial_support: "district_aggregated_grid"};
      const hzRows = GEO.features.map(f => {
        const codes = f.properties.map_group.split("+");
        return {code: codes[0], group: f.properties.map_group,
          name: codes.map(districtName).join(" + "),
          region: regionName(codes[0].slice(0, 4)),
          value: values[f.properties.map_group] ?? null};
      });
      $("hz-twin-" + i).innerHTML = tableTwinHtml(
        T(key) + " · " + (hasView ? viewLabel[view] : T("hazard_baseline")),
        hzRows, hzMeta, "hazard-" + id + "-" + view);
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
  catalogueData = await cataloguePromise;
  showHazards(qs.get("hzview") === "ssp245" || qs.get("hzview") === "ssp585"
    ? qs.get("hzview") : "baseline");
  await Promise.all(extraPlates.flatMap(([, , , , ids]) => ids)
    .map(async id => {
      const m = meta(id), ser = await series(id);
      if (isCategorical(m)) {
        const present = drawCategorical($("extra-map-" + id), m, ser);
        $("extra-cap-" + id).innerHTML =
          `<span class="legend">` + present.map(([v, colour]) =>
            `<span class="sw" style="background:${colour}"></span> ${esc(catLabel(m, v))}`).join(" · ") +
          (Object.values(ser.values || {}).some(v => v == null)
            ? ` · <span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}` : "") +
          `</span><br><small>${periodLine(m)}</small>`;
      } else {
        const scale = drawChoropleth($("extra-map-" + id), m, ser, 980, 560);
        const pal = IND_PALETTES[m.id] || PALETTES[m.theme] || PALETTES.land || PALETTES.land;
        $("extra-cap-" + id).innerHTML =
          `<span class="legend">${fmtVal(scale.lo)} ` +
          pal.map(c => `<span class="sw" style="background:${c}"></span>`).join("") +
          ` ${fmtVal(scale.hi)} ${esc(unitLabel(m))} · ` +
          `<span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}</span>` +
          pointNote(m) + `<br>` +
          `<small>${periodLine(m)}</small>`;
      }
      $("extra-twin-" + id).innerHTML =
        tableTwinHtml(indLabel(m), twinRows(m, ser), m, "plate-" + m.id);
    }));
  const gw = await gwPromise;
  $("gw-chart").innerHTML = gwChartSvg(gw);
  $("gw-cap").innerHTML =
    `<b>${esc(T("gw_trend"))}: ${fmtVal(gw.trend_2003_2022_mm_per_year)} ± ` +
    `${fmtVal(gw.trend_se_mm_per_year)} ${esc(unitLabel({unit: "mm"}))}</b><br>` +
    `<small>${periodLine(meta("groundwater_storage_anomaly_g3p"))}</small>`;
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

/* ---------- data centre + About/Sources (v0.9.1) ----------
   The catalogue shows the short source + period; the full citation,
   licence and source URLs for every series render once here, in
   #sources (one anchored entry per series, #src-<id>), with the
   site-level attributions that must be preserved in full: UNEP
   non-commercial educational acknowledgement, OpenStreetMap/HDX
   ODbL boundaries, Open-Meteo/Copernicus CC BY 4.0, IMRS/HSE
   structure. Downloads keep the full attribution in the files. */

/* ---------- rankings: best/worst by indicator (v0.9.2) ----------
   District-level numeric series only: rankable !== false, district
   spatial support, non-categorical. Regional/national/Aral context,
   modelled-basin, coarse NEX and representative-point series are
   excluded (registry rankable:false). Universe is the 205 boundary
   groups (206 units; Namangan city+district combined, population
   summed). Best/worst wording only where direction is normative;
   climate/context/land-cover shares use highest/lowest. Missing
   values are excluded from ranking and counted, never zero. */
/* direction from registry */
const rankDirection = directionOf;
const rankableIndicators = () => REGISTRY.indicators.filter(m =>
  m.rankable !== false && !isCategorical(m) &&
  ["district_aggregated_grid", "district_measured", "feature_polygon"]
    .includes(m.spatial_support));
async function rankings() {
  renderChrome("rankings.html");
  document.title = `${T("rankings")} — ${T("site_name")}`;
  const inds = rankableIndicators();
  const themes = [...THEMES, "context"];
  const themeLabel = th => th === "context" ? T("theme_context")
    : T("theme_" + th);
  const options = themes.map(th => {
    const list = inds.filter(m => m.theme === th);
    return list.length ? `<optgroup label="${esc(themeLabel(th))}">` +
      list.map(m => `<option value="${esc(m.id)}">${esc(indLabel(m))}</option>`)
        .join("") + `</optgroup>` : "";
  }).join("");
  $("app").innerHTML =
    `<h1>${esc(T("rankings"))}</h1><div class="rule"></div>` +
    `<p class="tagline">${esc(T("rankings_intro"))}</p>` +
    `<div class="rank-controls">` +
    `<label>${esc(T("indicator"))}<select id="rank-ind">${options}</select></label>` +
    `<label>${esc(T("region"))}<select id="rank-region">` +
    `<option value="">${esc(T("all_regions"))}</option>` +
    NAMES.regions.map(r =>
      `<option value="${r.code}">${esc(regionName(r.code))}</option>`).join("") +
    `</select></label>` +
    `<label>${esc(T("ranking_mode"))}<select id="rank-mode">` +
    `<option value="condition">${esc(T("rank_condition"))}</option>` +
    `<option value="extremes">${esc(T("rank_extremes"))}</option>` +
    `<option value="improvement">${esc(T("rank_improvement"))}</option>` +
    `<option value="deterioration">${esc(T("rank_deterioration"))}</option>` +
    `</select></label>` +
    `<label>${esc(T("year_label"))}<select id="rank-year"></select></label>` +
    `<label>${esc(T("evidence_quality"))}<select id="rank-quality">` +
    `<option value="">${esc(T("all_quality"))}</option>` +
    [...new Set(inds.map(m => m.evidence_quality))].map(q =>
      `<option value="${esc(q)}">${esc(T("conf_" + q))}</option>`).join("") + "</select></label>" +
    `<button type="button" id="rank-download">${esc(T("download_table"))}</button>` +
    `</div>` +
    `<div id="rank-body" aria-live="polite"></div>`;
  const indSel = $("rank-ind"), regSel = $("rank-region");
  const modeSel = $("rank-mode"), yearSel = $("rank-year"),
        qualSel = $("rank-quality");
  if (["condition", "extremes", "improvement", "deterioration"]
      .includes(qs.get("mode"))) modeSel.value = qs.get("mode");
  if (inds.some(m => m.evidence_quality === qs.get("quality")))
    qualSel.value = qs.get("quality");
  let pendingYear = /^\d{4}$/.test(qs.get("year") || "")
    ? qs.get("year") : null;
  const startInd = qs.get("indicator");
  indSel.value = inds.some(m => m.id === startInd)
    ? startInd : "pm25_exposure_population_weighted";
  if (NAMES.regions.some(r => r.code === qs.get("region")))
    regSel.value = qs.get("region");
  let sortKey = "rank", sortDir = 1, rows = [], metaCur = null;
  const sortParam = (qs.get("sort") || "").split(":");
  if (["rank", "name", "region", "value"].includes(sortParam[0])) {
    sortKey = sortParam[0];
    sortDir = sortParam[1] === "desc" ? -1 : 1;
  }
  const groupName = codes => codes.map(districtName).join(" + ");
  function buildRows(m, s) {
    const dir = rankDirection(m);
    const mode = modeSel.value;
    const years = seriesYears(s);
    /* Common comparable period: chosen year, else latest year with
       coverage; never silently mix years. */
    const year = years.map(String).includes(yearSel.value)
      ? yearSel.value : years[years.length - 1];
    const baseYear = years[0];
    const change = mode === "improvement" || mode === "deterioration";
    const cur = groupValues(m, s, year);
    const base = change ? groupValues(m, s, baseYear) : null;
    const out = GEO.features.map(f => {
      const group = f.properties.map_group, codes = group.split("+");
      const current = cur.get(group);
      const when = change ? `${baseYear}–${year}` : (year || periodOf(m));
      const value = !Number.isFinite(current) ? null : !change ? current
        : baseYear != null && String(baseYear) !== String(year) && Number.isFinite(base.get(group))
          ? current - base.get(group) : null;
      return {group, codes, code: codes[0], name: groupName(codes),
        region: codes[0].slice(0, 4), value, when};
    });
    const ranked = out.filter(r => r.value != null);
    /* Rank 1 = best (normative) or highest (neutral); competition
       ranking, ties share a rank and the next rank skips. */
    /* Improvement = movement in the preferable direction (normative
       only); descriptive indicators rank change highest/lowest. */
    const improvementBetter = mode === "extremes" ? (a, b) => b - a
      : dir === "higher_worse" ? (a, b) => a - b : (a, b) => b - a;
    const better = mode === "deterioration"
      ? (a, b) => -improvementBetter(a, b) : improvementBetter;
    const sorted = [...ranked].sort((a, b) =>
      better(a.value, b.value) || a.name.localeCompare(b.name));
    /* Ties at reporting precision: minor modelled differences are
       not implied significant. */
    const rp = m.ranking_precision == null ? 2 : m.ranking_precision;
    sorted.forEach((r, i) => {
      r.rank = i && tieKey(r.value, rp) === tieKey(sorted[i - 1].value, rp)
        ? sorted[i - 1].rank : i + 1;
    });
    /* Within-region ranks, separately labelled. */
    const byRegion = {};
    sorted.forEach(r => (byRegion[r.region] ||= []).push(r));
    Object.values(byRegion).forEach(list => list.forEach((r, i) => {
      r.regionRank = i && tieKey(r.value, rp) === tieKey(list[i - 1].value, rp)
        ? list[i - 1].regionRank : i + 1;
      r.regionN = list.length;
    }));
    return {rows: out, ranked, sorted, dir, year, mode};
  }
  let rankRequest = 0, exportRows = [];
  const rankUnit = m => ["improvement","deterioration"].includes(modeSel.value) && /^%/.test(m.unit)
    ? T("percentage_points") : unitLabel(m);
  const rowHtml = r => `<tr data-group="${esc(r.group)}">` +
    `<td class="num">${r.rank}</td>` +
    `<td><a href="${profileUrl(r.code)}">${esc(r.name)}</a></td>` +
    `<td>${esc(regionName(r.region))}</td>` +
    `<td class="num"><b>${fmtInd(metaCur, r.value)}</b> ` +
    `<small>${esc(rankUnit(metaCur))}</small></td>` +
    `<td class="num" title="${esc(T("within_region_rank"))}">` +
    `${r.regionRank || "—"}/${r.regionN || "—"}</td></tr>`;
  async function render() {
    const request = ++rankRequest;
    exportRows = []; rows = []; metaCur = null;
    $("rank-download").disabled = true;
    $("rank-body").innerHTML = "";
    const m = meta(indSel.value);
    const s = await series(m.id);
    if (request !== rankRequest) return;
    metaCur = m;
    const years = seriesYears(s);
    const keepYear = yearSel.value || pendingYear || "";
    pendingYear = null;
    yearSel.innerHTML = years.length ? years.map(y =>
      `<option value="${y}">${y}</option>`).join("")
      : `<option value="">${esc(periodOf(m))}</option>`;
    yearSel.disabled = years.length < 2;
    for (const option of modeSel.options)
      if (["improvement", "deterioration"].includes(option.value)) option.disabled = years.length < 2;
    document.querySelectorAll('#main-menu [data-page="rankings"] a').forEach(a => {
      const mode = new URL(a.href).searchParams.get("mode");
      a.setAttribute("aria-disabled", String(years.length < 2 && ["improvement","deterioration"].includes(mode)));
    });
    if (years.length < 2 && ["improvement","deterioration"].includes(modeSel.value))
      modeSel.value = "condition";
    yearSel.value = years.map(String).includes(keepYear)
      ? keepYear : (years.at(-1) ?? "");
    const syncRankUrl = year => syncUrl({
      indicator: m.id === "pm25_exposure_population_weighted"
        ? null : m.id,
      region: regSel.value || null,
      mode: modeSel.value === "condition" ? null : modeSel.value,
      year: year != null && years.length &&
        String(year) !== String(years[years.length - 1])
        ? year : null,
      quality: qualSel.value || null,
      sort: sortKey === "rank" && sortDir === 1 ? null
        : sortKey + ":" + (sortDir < 0 ? "desc" : "asc")});
    if (qualSel.value && m.evidence_quality !== qualSel.value) {
      syncRankUrl(yearSel.value);
      $("rank-body").innerHTML = `<p class="note">${esc(indLabel(m))}: ` +
        `${esc(T("evidence_quality"))} ${esc(T("conf_" + m.evidence_quality))}` +
        `</p>`;
      return;
    }
    const built = buildRows(m, s); rows = built.rows;
    const region = regSel.value;
    const inRegion = r => !region || r.region === region;
    const ranked = built.ranked.filter(inRegion);
    const sorted = built.sorted.filter(inRegion);
    const missing = rows.filter(inRegion).length - ranked.length;
    const normative = built.dir !== "neutral" && built.mode !== "extremes";
    const det = modeSel.value === "deterioration";
    const topTitle = T(det ? (normative ? "worst10" : "lowest10")
      : normative ? "best10" : "highest10");
    const botTitle = T(det ? (normative ? "best10" : "highest10")
      : normative ? "worst10" : "lowest10");
    /* Top/bottom 10, extended for ties at the SAME documented
       ranking precision as ranks (v1.1); lists never overlap —
       bottom extension stops before any top-list group. */
    const rp2 = m.ranking_precision == null ? 2 : m.ranking_precision;
    const smallSample = sorted.length < 20;
    const top = smallSample ? [...sorted] : sorted.slice(0, 10);
    while (!smallSample && top.length < sorted.length &&
           tieKey(sorted[top.length].value, rp2) ===
             tieKey(top[top.length - 1].value, rp2))
      top.push(sorted[top.length]);
    const topGroups = new Set(top.map(r => r.group));
    const bottom = smallSample ? []
      : sorted.slice(-10).filter(r => !topGroups.has(r.group)).reverse();
    while (bottom.length &&
           sorted.length - bottom.length - 1 >= 0 &&
           !topGroups.has(sorted[sorted.length - bottom.length - 1].group) &&
           tieKey(sorted[sorted.length - bottom.length - 1].value, rp2) ===
             tieKey(bottom[bottom.length - 1].value, rp2))
      bottom.push(sorted[sorted.length - bottom.length - 1]);
    syncRankUrl(built.year);
    const compact = smallSample || !bottom.length;
    const tableRows = [...ranked].sort((a, b) => {
      const k = sortKey;
      const cmp = k === "name" ? a.name.localeCompare(b.name)
        : k === "region" ? regionName(a.region).localeCompare(regionName(b.region))
        : k === "value" ? a.value - b.value : a.rank - b.rank;
      return sortDir * (cmp || a.rank - b.rank ||
        a.name.localeCompare(b.name));
    });
    exportRows = tableRows;
    $("rank-download").disabled = !exportRows.length;
    const th = (key, label, num) =>
      `<th${num ? ' class="num"' : ""} aria-sort="` +
      `${sortKey === key ? (sortDir > 0 ? "ascending" : "descending") : "none"}">` +
      `<button type="button" class="sortbtn" data-sort="${key}">` +
      `${esc(label)}${sortKey === key ? (sortDir > 0 ? " ↑" : " ↓") : ""}</button></th>`;
    $("rank-body").innerHTML =
      `<h2>${esc(indLabel(m))}</h2>` +
      `<p class="mapcaption">${geoBadge(m)}${periodOf(m) ? " · " + periodLine(m) : ""}<br>` +
      `${esc(T("ranked_count").replace("{n}", ranked.length)
        .replace("{total}", rows.filter(inRegion).length)
        .replace("{missing}", missing))} · ` +
      `${esc(T(modeSel.value === "deterioration"
        ? (normative ? "direction_deterioration"
                     : "direction_deterioration_neutral")
        : normative && modeSel.value !== "extremes"
          ? "direction_normative" : "direction_neutral"))}` +
      ` · ${esc(T("common_period"))}: ${esc(ranked[0]?.when || built.year || periodOf(m))}` +
      ` · ${esc(T("coverage_excluded"))}: ${ranked.length}/${rows.filter(inRegion).length}` +
      `${region ? " · " + esc(T("national_rank_note")) : ""}</p>` +
      noteLine(m) +
      `<div class="mapframe"><svg id="rankmap" role="group" ` +
      `aria-label="${esc(indLabel(m))}"></svg></div>` +
      (compact ? "" : `<p class="mapcaption"><span class="sw rank-sw-top"></span> ${esc(topTitle)} · ` +
      `<span class="sw rank-sw-bottom"></span> ${esc(botTitle)} · ` +
      `<span class="sw" style="background:#d9d9d9"></span> ${esc(T("no_data"))}</p>` +
      `<div class="rank-cols">` +
      `<section><h3>${esc(topTitle)}</h3><div class="tablewrap"><table>` +
      `<thead><tr><th class="num">${esc(T("rank_col"))}</th><th>${esc(T("district"))}</th>` +
      `<th>${esc(T("region"))}</th><th class="num">${esc(T("value_col"))}</th><th>${esc(T("within_region_rank"))}</th></tr></thead>` +
      `<tbody>${top.map(rowHtml).join("")}</tbody></table></div></section>` +
      `<section><h3>${esc(botTitle)}</h3><div class="tablewrap"><table>` +
      `<thead><tr><th class="num">${esc(T("rank_col"))}</th><th>${esc(T("district"))}</th>` +
      `<th>${esc(T("region"))}</th><th class="num">${esc(T("value_col"))}</th><th>${esc(T("within_region_rank"))}</th></tr></thead>` +
      `<tbody>${bottom.map(rowHtml).join("")}</tbody></table></div></section></div>`) +
      `<h3>${esc(T("full_ranking"))}</h3>` +
      `<div class="tablewrap rank-full"><table><thead><tr>` +
      th("rank", T("rank_col"), true) + th("name", T("district")) +
      th("region", T("region")) + th("value", T("value_col"), true) +
      `<th class="num">${esc(T("within_region_rank"))}</th>` +
      `</tr></thead><tbody>${tableRows.map(rowHtml).join("")}</tbody></table></div>` +
      `<p class="note">${esc(T("ties_note"))}</p>`;
    const changeMode = ["improvement", "deterioration"]
      .includes(modeSel.value);
    const mapVals = new Map(rows.filter(r => r.value != null)
      .map(r => [r.group, r.value]));
    const scale = drawChoropleth($("rankmap"), {...m, unit: rankUnit(m)}, s, 980, 560,
      {values: mapVals,
       palette: changeMode ? DIVERGING : undefined});
    const topSet = new Set(top.map(r => r.group));
    const botSet = new Set(bottom.map(r => r.group));
    $("rankmap").querySelectorAll("path.district").forEach(p => {
      if (!compact && topSet.has(p.dataset.group)) p.classList.add("rank-top");
      if (botSet.has(p.dataset.group)) p.classList.add("rank-bottom");
      if (region && !p.dataset.group.startsWith(region))
        p.classList.add("rank-dim");
    });
    $("rank-body").querySelectorAll("[data-sort]").forEach(b =>
      b.addEventListener("click", () => {
        if (sortKey === b.dataset.sort) sortDir *= -1;
        else { sortKey = b.dataset.sort; sortDir = 1; }
        render();
      }));
    /* Row hover/focus highlights the district on the map. */
    $("rank-body").querySelectorAll("tbody tr[data-group]").forEach(tr => {
      const mark = on => {
        const p = $("rankmap").querySelector(
          `path[data-group="${CSS.escape(tr.dataset.group)}"]`);
        if (p) p.classList.toggle("rank-hover", on);
      };
      tr.addEventListener("mouseenter", () => mark(true));
      tr.addEventListener("mouseleave", () => mark(false));
      tr.addEventListener("focusin", () => mark(true));
      tr.addEventListener("focusout", () => mark(false));
    });
  }
  indSel.addEventListener("change", () => { sortKey = "rank"; sortDir = 1; yearSel.value = ""; render(); });
  regSel.addEventListener("change", render);
  modeSel.addEventListener("change", render);
  document.querySelectorAll('#main-menu [data-page="rankings"] a').forEach(a => {
    a.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const mode = new URL(a.href).searchParams.get("mode");
      if (![...modeSel.options].some(o => o.value === mode && !o.disabled)) {
        e.preventDefault();
        indSel.focus();
        return;
      }
      e.preventDefault();
      modeSel.value = mode;
      modeSel.focus();
      render();
    });
  });
  yearSel.addEventListener("change", render);
  qualSel.addEventListener("change", render);
  $("rank-download").addEventListener("click", () => {
    const m = metaCur; if (!m || !exportRows.length) return;
    const csv = "rank,district,region,value,unit,period,within_region_rank,source,licence,group_id,indicator,mode,region_filter,quality_filter\n" +
      exportRows
        .map(r => [r.rank, r.name, regionName(r.region), r.value,
          rankUnit(m), r.when, `${r.regionRank}/${r.regionN}`,
          sourceShort(m), m.licence || "", r.group, m.id, modeSel.value, regSel.value, qualSel.value]
          .map(x => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], {type: "text/csv;charset=utf-8"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ecoatlas-ranking-${m.id}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  await render();
}


/* ---------- Phases 8/9/13: analysis (inequality, exposure,
   hotspots, spatial clustering) + Phase 3 data status ---------- */
const quantile = (sorted, f) => {
  if (!sorted.length) return null;
  const i = f * (sorted.length - 1), lo = Math.floor(i);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)]
    - sorted[lo]) * (i - lo);
};
/* v1.1: inequality eligibility by measurement scale, not positivity.
   Gini/Theil/CV/P90-P10 require a ratio scale with a true zero.
   Temperatures (°C), scores, bounded MSA, elevation (arbitrary
   datum) and categorical data are interval/ordinal — excluded even
   when all observed values happen to be positive. */
function inequalityEligible(m) {
  const u = (m.unit || "").toLowerCase();
  if (isCategorical(m)) return false;
  if (/°c|score|msa|index|above sea level|category|class/.test(u))
    return false;
  return /%|µg|mm|km2|km²|days|hectare|m³|people|population|tonne|mg/.test(u);
}
function inequalityStats(vals, eligible = true) {
  const a = [...vals].filter(v => typeof v === "number")
    .sort((x, y) => x - y);
  if (a.length < 5) return null;
  const mean = a.reduce((x, y) => x + y, 0) / a.length;
  const sd = Math.sqrt(a.reduce((x, y) => x + (y - mean) ** 2, 0) / a.length);
  const nonNeg = eligible && a[0] >= 0 && mean > 0;
  let gini = null, theil = null;
  if (nonNeg) {
    let cum = 0;
    a.forEach((v, i) => cum += (i + 1) * v);
    gini = (2 * cum) / (a.length * a.reduce((x, y) => x + y, 0))
      - (a.length + 1) / a.length;
    theil = a.reduce((x, v) => v > 0
      ? x + (v / mean) * Math.log(v / mean) : x, 0) / a.length;
  }
  return {n: a.length, mean, median: quantile(a, .5),
    p10: quantile(a, .1), p25: quantile(a, .25), p75: quantile(a, .75),
    p90: quantile(a, .9),
    ratio: eligible && quantile(a, .1) > 0
      ? quantile(a, .9) / quantile(a, .1) : null,
    cv: eligible && mean ? sd / Math.abs(mean) : null, gini, theil};
}
function moransI(vals, adjacency) {
  const keys = [...vals.keys()].filter(k => adjacency[k]?.some(nb => vals.has(nb)));
  const mean = keys.reduce((a, k) => a + vals.get(k), 0) / keys.length;
  let num = 0, den = 0, W = 0;
  for (const k of keys) {
    den += (vals.get(k) - mean) ** 2;
    for (const nb of adjacency[k]) if (vals.has(nb)) {
      num += (vals.get(k) - mean) * (vals.get(nb) - mean); W++;
    }
  }
  if (!den || !W) return null;
  return {I: (keys.length / W) * num / den, n: keys.length,
          expected: -1 / (keys.length - 1)};
}
/* v1.1 spatial inference: seeded permutation (999, mulberry32 seed
   20261226, reproducible), Local Moran + Getis-Ord Gi* with
   Benjamini–Hochberg FDR; isolated geographies excluded & counted. */
function mulberry32(seed) { return function() {
  seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function bhFdr(pvals) {
  const idx = pvals.map((p, i) => [p, i]).sort((a, b) => a[0] - b[0]);
  const q = new Array(pvals.length); let prev = 1;
  for (let i = idx.length - 1; i >= 0; i--) {
    prev = Math.min(prev, idx[i][0] * idx.length / (i + 1));
    q[idx[i][1]] = prev; }
  return q;
}
function spatialInference(vals, adjacency) {
  const keys = [...vals.keys()].filter(k => adjacency[k]?.some(nb => vals.has(nb)));
  const isolated = [...vals.keys()].filter(k =>
    !adjacency[k] || !adjacency[k].some(nb => vals.has(nb))).length;
  const x = keys.map(k => vals.get(k));
  const n = x.length, mean = x.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(x.reduce((a, v) => a + (v - mean) ** 2, 0) / n);
  if (!sd || n < 10) return null;
  const z = x.map(v => (v - mean) / sd);
  const pos = new Map(keys.map((k, i) => [k, i]));
  const nbrs = keys.map(k => adjacency[k]
    .filter(nb => pos.has(nb)).map(nb => pos.get(nb)));
  const moranOf = zz => { let num = 0, W = 0;
    zz.forEach((v, i) => nbrs[i].forEach(j => { num += v * zz[j]; W++; }));
    return W ? (n / W) * num / zz.reduce((a, v) => a + v * v, 0) : 0; };
  const I = moranOf(z);
  const rng = mulberry32(20261226); let ge = 0; const P = 999;
  for (let t = 0; t < P; t++) {
    const zz = [...z];
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [zz[i], zz[j]] = [zz[j], zz[i]]; }
    if (Math.abs(moranOf(zz)) >= Math.abs(I)) ge++;
  }
  const pGlobal = (ge + 1) / (P + 1);
  /* Local Moran (conditional permutation, same seed stream) + Gi*. */
  const local = [], gi = [];
  const sumX = x.reduce((a, b) => a + b, 0);
  keys.forEach((k, i) => {
    const lag = nbrs[i].reduce((a, j) => a + z[j], 0);
    const Ii = z[i] * lag;
    let cnt = 0;
    for (let t = 0; t < 199; t++) {
      const pool = z.filter((_, j) => j !== i);
      let l = 0;
      for (let q = 0; q < nbrs[i].length; q++)
        l += pool.splice(Math.floor(rng() * pool.length), 1)[0];
      if (Math.abs(z[i] * l) >= Math.abs(Ii)) cnt++;
    }
    local.push({k, Ii, lag, zi: z[i], p: (cnt + 1) / 200});
    const w = [i, ...nbrs[i]];
    const sw = w.reduce((a, j) => a + x[j], 0);
    const denom = sd * Math.sqrt((n * w.length - w.length ** 2) / (n - 1));
    gi.push({k, g: denom ? (sw - mean * w.length) / denom : 0});
  });
  const q = bhFdr(local.map(d => d.p));
  local.forEach((d, i) => d.q = q[i]);
  const sig = local.filter(d => d.q < 0.05);
  const quad = d => d.zi > 0 ? (d.lag > 0 ? "HH" : "HL")
                             : (d.lag > 0 ? "LH" : "LL");
  const counts = {HH: 0, LL: 0, HL: 0, LH: 0};
  sig.forEach(d => counts[quad(d)]++);
  return {I, pGlobal, n, isolated, counts,
    giHot: gi.filter(d => d.g > 1.96).length,
    giCold: gi.filter(d => d.g < -1.96).length,
    expected: -1 / (n - 1)};
}
function exposure(vals, pop, thr) {
  let popAbove = 0, groupsAbove = 0, unweighted = 0;
  for (const [k, v] of vals) if (v > thr) {
    groupsAbove++;
    if (pop.has(k)) popAbove += pop.get(k);
    else unweighted++;
  }
  return {popAbove, groupsAbove, unweighted};
}
const exactNumber = n => nf(0, 12).format(n);
function sectionLinks(views, label) {
  return `<nav class="section-links"${views === dataViews ? " data-sticky" : ""} aria-label="${esc(T(label))}">` +
    views.map(([id,key]) => `<a href="#${id}" data-view="${id}">${esc(T(key))}</a>`).join("") + "</nav>";
}
function markView(view) {
  document.querySelectorAll("[data-view]").forEach(a => {
    if (a.dataset.view === view) a.setAttribute("aria-current","location");
    else a.removeAttribute("aria-current");
  });
}
function sourceCode(value) {
  if (!value) return "";
  const key = "src_" + value;
  return T(key) === key ? value : T(key);
}
async function analysis() {
  renderChrome("analysis.html");
  document.title = `${T("analysis_title")} — ${T("site_name")}`;
  const eligible = REGISTRY.indicators.filter(m =>
    m.rankable !== false && !isCategorical(m) &&
    ["district_aggregated_grid", "district_measured", "feature_polygon"]
      .includes(m.spatial_support));
  const opts = eligible.map(m =>
    `<option value="${esc(m.id)}">${esc(indLabel(m))}</option>`).join("");
  const hotspotIds = ["pm25_exposure_population_weighted",
    "soil_salinity_share_ece_gt4", "land_degradation_share_sdg1531",
    "baseline_water_stress", "biodiversity_intactness_msa"]
    .filter(id => meta(id));
  $("app").innerHTML =
    `<h1>${esc(T("analysis_title"))}</h1><div class="rule"></div>` +
    sectionLinks(analysisViews, "analysis_title") +
    `<section id="an-metrics"><h2 id="an-title"></h2>` +
    `<div class="rank-controls"><label>${esc(T("indicator"))}` +
    `<select id="an-ind">${opts}</select></label>` +
    `<label id="an-limit">${esc(T("threshold_label"))}<input id="an-threshold" type="number" step="any"></label>` +
    `<button type="button" id="an-download">${esc(T("download_table"))}</button></div>` +
    `<div id="an-body" aria-live="polite"></div></section>` +
    `<section id="an-hotspots"><h2>${esc(T("hotspots_title"))}</h2>` +
    `<p class="note">${esc(T("no_composite"))}. ${esc(T("missing_not_safe"))}.</p>` +
    `<div class="rank-controls" id="hs-controls">` +
    hotspotIds.map(id => `<label><input type="checkbox" data-hs="${id}"${experimental(meta(id)) ? "" : " checked"}> ${esc(indLabel(meta(id)))}</label>`).join("") +
    `<label>${esc(T("threshold_label"))}<select id="hs-type">` +
    `<option value="relative">${esc(T("threshold_relative"))} (P75/P25)</option>` +
    `<option value="absolute">${esc(T("threshold_absolute"))} (PM2.5)</option>` +
    `<option value="mixed">${esc(T("mixed_rule"))}</option></select></label>` +
    `<label>${esc(T("period_compat"))}<select id="hs-mode">` +
    `<option value="contemporary">${esc(T("contemporary_conditions"))}</option>` +
    `<option value="structural">${esc(T("structural_vulnerability"))}</option>` +
    `<option value="all">${esc(T("all_periods_mixed"))}</option></select></label>` +
    `<button type="button" id="hs-download">${esc(T("download_table"))}</button></div>` +
    `<div class="mapframe"><svg id="hs-map" role="group" aria-label="${esc(T("hotspots_title"))}"></svg></div>` +
    `<div id="hs-body" aria-live="polite"></div></section>` +
    `<section id="an-status"><h2>${esc(T("data_status_title"))}</h2><div id="ds-body"></div></section>`;
  function selectAnalysis() {
    const [view,key] = analysisViews.find(([id]) => "#"+id === location.hash) || analysisViews[0];
    markView(view);
    $("an-title").textContent = T(key);
    $("an-metrics").hidden = ["hotspots","status"].includes(view);
    $("an-metrics").setAttribute("data-analysis", view);
    $("an-hotspots").hidden = view !== "hotspots";
    $("an-status").hidden = view !== "status";
    $("an-limit").hidden = view !== "exposure";
    $("an-download").hidden = view === "spatial";
  }
  window.addEventListener("hashchange", selectAnalysis);
  selectAnalysis();
  const indSel = $("an-ind");
  indSel.value = [...indSel.options].some(o => o.value === qs.get("indicator"))
    ? qs.get("indicator") : "pm25_exposure_population_weighted";
  // A custom cutoff belongs to the selected indicator, including zero.
  const thrInput = $("an-threshold");
  const cutoff = qs.get("threshold");
  if ((!qs.has("indicator") || qs.get("indicator") === indSel.value) &&
      cutoff && cutoff.trim() && Number.isFinite(Number(cutoff)))
    thrInput.value = String(Number(cutoff));
  let lastCsv = "", analysisRequest = 0;
  async function renderInequality() {
    syncUrl({indicator:indSel.value === "pm25_exposure_population_weighted" ? null : indSel.value,
      threshold: thrInput.value || null});
    const request = ++analysisRequest;
    lastCsv = ""; $("an-download").disabled = true;
    $("an-body").innerHTML = "";
    const m = meta(indSel.value);
    const [s, population, areas] = await Promise.all([series(m.id),
      series("population_context"), series("district_area_context")]);
    if (request !== analysisRequest) return;
    const obs = seriesYears(s).at(-1);
    const vals = groupValues(m, s, obs);
    const st = inequalityStats([...vals.values()], inequalityEligible(m));
    if (!st) { $("an-body").textContent = T("no_data"); return; }
    const {year, weights: pop} = populationWeights(s, population);
    const area = latestAll(areas);
    if (thrInput.value === "") thrInput.value = String(Number(st.p75.toPrecision(15)));
    const thr = Number(thrInput.value);
    if (!Number.isFinite(thr)) return;
    const {popAbove, groupsAbove, unweighted} = exposure(vals, pop, thr);
    const row = (k, v) => `<tr><td>${esc(k)}</td><td class="num">${v == null ? "—" : esc(v)}</td></tr>`;
    const f = v => v == null ? null : fmtInd(m, v) + " " + unitLabel(m);
    $("an-body").innerHTML =
      `<p class="mapcaption">${esc(indLabel(m))} · ${esc(obs ?? periodOf(m))} · ` +
      `${esc(T("coverage_excluded"))}: ${vals.size}/205 · ` +
      `<a class="srclink" href="${sourcesUrl(m.id)}">${esc(T("source_method_link"))}</a></p>` +
      qualityDetailHtml(m) +
      `<div class="tablewrap an-table"><table><tbody class="exposure-rows">` +
      row(`${T("weighted_mean")} (${year})`, f(weightedMean(vals, pop))) +
      row(T("area_weighted_mean"), f(weightedMean(vals, area))) +
      `</tbody><tbody class="inequality-rows">` +
      row("P10 / P25 / P50 / P75 / P90",
        [st.p10, st.p25, st.p50 ?? st.median, st.p75, st.p90]
          .map(v => exactNumber(v)).join(" / ")) +
      row("P90/P10", st.ratio == null ? null : fmtNum(st.ratio, 2)) +
      row("CV", st.cv == null ? null : fmtNum(st.cv, 3)) +
      row(T("gini_label"), st.gini == null ? null : fmtNum(st.gini, 3)) +
      row(T("theil_label"), st.theil == null ? null : fmtNum(st.theil, 3)) +
      `</tbody><tbody class="exposure-rows">` +
      row(`${T("population_above")} (${year}, > ${exactNumber(thr)} ${unitLabel(m)})`,
        `${unweighted ? "—" : fmtVal(popAbove)} · ${groupsAbove}/${vals.size}`) +
      `</tbody></table></div>` +
      `<p class="note exposure-rows">${esc(T("not_individual_exposure"))}.</p>` +
      `<p class="note inequality-rows">` +
      (inequalityEligible(m)
        ? esc(T("ratio_scale"))
        : esc(T("inequality_ineligible"))) + `</p>` +
      `<div id="an-spatial"><p class="note">${esc(T("no_data"))}</p></div>`;
    lastCsv = "group_id,value,unit,period,indicator,population_year,population,threshold,above_threshold\n" +
      [...vals.entries()].map(([k,v]) => [k,v,unitLabel(m),obs ?? periodOf(m),
        m.id,year,pop.get(k) ?? "",thr,Number(v > thr)].map(x =>
          '"' + String(x).replaceAll('"','""') + '"').join(",")).join("\n");
    $("an-download").disabled = false;
    try {
      const adj = (await loadJSON("data/spatial_adjacency.json")).adjacency;
      if (request !== analysisRequest) return;
      const mi = spatialInference(vals, adj);
      if (mi) $("an-spatial").innerHTML =
        `<p class="note"><b>${esc(T("spatial_title"))}:</b> ` +
        `${esc(T("moran_label"))} = ${fmtNum(mi.I, 3)} ` +
        `(n=${mi.n}, E[I]=${fmtNum(mi.expected, 3)}, p=${fmtNum(mi.pGlobal, 3)}). ` +
        `${esc(T("spatial_method"))} ${mi.isolated}. ` +
        `Local Moran (BH-FDR q&lt;0.05): HH ${mi.counts.HH} · LL ${mi.counts.LL} · ` +
        `HL ${mi.counts.HL} · LH ${mi.counts.LH}. Gi* (+/−): ${mi.giHot}/${mi.giCold} ` +
        `(|z|&gt;1.96, ${esc(T("unadjusted"))}).</p>`;
    } catch (e) { /* spatial file optional */ }
  }
  indSel.addEventListener("change", () => {
    $("an-threshold").value = ""; renderInequality(); });
  $("an-threshold").addEventListener("change", renderInequality);
  $("an-download").addEventListener("click", () => {
    if (!lastCsv) return;
    const blob = new Blob(["\ufeff" + lastCsv], {type: "text/csv;charset=utf-8"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ecoatlas-analysis-${indSel.value}.csv`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  /* Hotspots: count of exceeded conditions, missing shown, periods
     listed per indicator, never a composite index/probability. */
  let hsCsv = "";
  /* v1.1 P0: unavailable never contributes implicit zero risk.
     Per geography: exceeded / assessed / unavailable / coverage %.
     All-missing renders No Data; none selected disables calculation;
     incomplete coverage is visually distinct (hatched outline).
     Period modes separate contemporary conditions (period end
     >=2023) from historical structural vulnerability. */
  const periodEnd = m => {
    const yrs = String(periodOf(m) || m.period || "")
      .match(/\d{4}/g);
    return yrs ? Math.max(...yrs.map(Number)) : null; };
  const hsFields = [...document.querySelectorAll("[data-hs]")];
  const defaultHs = hsFields.filter(el => el.checked).map(el => el.dataset.hs).join(",");
  const selected = (qs.get("hs") || "").split(",");
  if (qs.get("hs") === "none" || selected.some(id => hotspotIds.includes(id)))
    hsFields.forEach(el => el.checked = selected.includes(el.dataset.hs));
  for (const key of ["hs-type", "hs-mode"]) {
    if ([...$(key).options].some(o => o.value === qs.get(key))) $(key).value = qs.get(key);
  }
  let hsToken = 0;
  async function renderHotspots() {
    const token = ++hsToken;
    hsCsv = ""; $("hs-download").disabled = true;
    const mode = $("hs-mode").value;
    let chosen = [...document.querySelectorAll("[data-hs]:checked")]
      .map(el => el.dataset.hs);
    // Save the explicit choices before period and threshold rules filter them.
    syncUrl({"hs-mode": mode === "contemporary" ? null : mode,
      "hs-type": $("hs-type").value === "relative" ? null : $("hs-type").value,
      hs: chosen.join(",") === defaultHs ? null : chosen.join(",") || "none"});
    const excludedByMode = [];
    if (mode !== "all") chosen = chosen.filter(id => {
      const end = periodEnd(meta(id));
      const contemporary = end != null && end >= 2023;
      const keep = mode === "contemporary" ? contemporary : !contemporary;
      if (!keep) excludedByMode.push(id);
      return keep; });
    const type = $("hs-type").value;
    if (type === "absolute") {
      excludedByMode.push(...chosen.filter(id => !id.startsWith("pm25")));
      chosen = chosen.filter(id => id.startsWith("pm25"));
    }
    if (!chosen.length) {
      $("hs-map").innerHTML = "";
      $("hs-body").innerHTML =
        `<p class="note">${esc(type === "absolute" ? T("absolute_hint") : T("select_indicator_first"))}</p>`;
      hsCsv = ""; return;
    }
    const perInd = [];
    for (const id of chosen) {
      const m = meta(id), source = await series(id);
      const obs = seriesYears(source).at(-1);
      const vals = groupValues(m, source, obs);
      const sorted = [...vals.values()].sort((a, b) => a - b);
      const worseHigh = directionOf(m) !== "higher_better";
      const absolute = type !== "relative" && id.startsWith("pm25");
      const thr = absolute ? 5
        : quantile(sorted, worseHigh ? .75 : .25);
      perInd.push({m, vals, thr, period: obs ?? periodOf(m), worseHigh, rule: absolute ? "absolute" : worseHigh ? "P75" : "P25", end: periodEnd(m)});
    }
    if (token !== hsToken) return; /* stale render */
    const stats = new Map();
    for (const f of GEO.features) {
      const g = f.properties.map_group;
      let exceeded = 0, assessed = 0;
      for (const {vals, thr, worseHigh} of perInd) {
        const v = vals.get(g);
        if (v == null) continue;
        assessed++;
        if (worseHigh ? v > thr : v < thr) exceeded++;
      }
      stats.set(g, {exceeded, assessed,
        unavailable: perInd.length - assessed,
        coverage: perInd.length ? 100 * assessed / perInd.length : 0});
    }
    const counts = new Map([...stats].filter(([, v]) => v.assessed > 0)
      .map(([g, v]) => [g, v.exceeded]));
    const incomplete = new Set([...stats]
      .filter(([, v]) => v.assessed > 0 && v.unavailable > 0)
      .map(([g]) => g));
    const titles = new Map(GEO.features.map(f => {
      const g = f.properties.map_group, st = stats.get(g);
      const name = g.split("+").map(districtName).join(" + ");
      return [g, st.assessed
        ? `${name}: ${T("conditions_exceeded")} ${st.exceeded} · ` +
          `${T("conditions_assessed")} ${st.assessed} · ` +
          `${T("conditions_unavailable")} ${st.unavailable} · ` +
          `${T("coverage_pct")} ${Math.round(st.coverage)}%`
        : `${name}: ${T("no_data")}`]; }));
    const fakeMeta = {id: "hotspots", theme: "hazards", unit: "conditions",
      spatial_support: "district_aggregated_grid", reporting_precision: 0};
    drawChoropleth($("hs-map"), fakeMeta, {values: {}}, 980, 560,
      {values: counts, classification: "equal", incomplete, titles});
    const rows = GEO.features.map(f => {
      const g = f.properties.map_group, codes = g.split("+");
      return {group:g, name: codes.map(districtName).join(" + "),
        region: regionName(codes[0].slice(0, 4)), ...stats.get(g)};
    }).sort((a, b) => (b.assessed ? b.exceeded : -1) -
      (a.assessed ? a.exceeded : -1) || a.name.localeCompare(b.name));
    hsCsv = "district,region,conditions_exceeded,conditions_assessed," +
      "conditions_unavailable,coverage_pct,indicators,reference_periods,period_mode,group_id,threshold_mode,rules,operators,thresholds,units\n" +
      rows.map(r => [r.name, r.region,
        r.assessed ? r.exceeded : "", r.assessed, r.unavailable,
        Math.round(r.coverage),
        perInd.map(x => x.m.id).join(";"),
        perInd.map(x => x.period).join(";"), mode, r.group, type,
        perInd.map(x => x.rule).join(";"), perInd.map(x => x.worseHigh ? ">" : "<").join(";"),
        perInd.map(x => x.thr).join(";"), perInd.map(x => x.m.unit).join(";")]
        .map(x => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n");
    $("hs-download").disabled = false;
    const compat = perInd.map(x =>
      `${esc(indLabel(x.m))} (${esc(x.period)} · ` +
      `${esc(T(x.end >= 2023 ? "contemporary_conditions"
                             : "structural_vulnerability"))}, ` +
      `${x.worseHigh ? ">" : "<"} ${exactNumber(x.thr)} ${x.rule === "absolute" ? "" : "(" + x.rule + ")"} ` +
      `${esc(unitLabel(x.m))})`).join(" · ");
    $("hs-body").innerHTML =
      `<p class="mapcaption">${esc(T("period_compat"))}: ${compat}` +
      (excludedByMode.length
        ? ` · ${esc(T("excluded_settings"))}: ` +
          excludedByMode.map(id => esc(indLabel(meta(id)))).join(", ")
        : "") +
      ` · <span class="sw incomplete-sw"></span> ` +
      `${esc(T("incomplete_coverage"))} · ` +
      `<span class="sw nodata-sw"></span> ${esc(T("no_data"))}</p>` +
      `<div class="tablewrap"><table><thead><tr><th>${esc(T("district"))}</th>` +
      `<th>${esc(T("region"))}</th>` +
      `<th class="num">${esc(T("conditions_exceeded"))}</th>` +
      `<th class="num">${esc(T("conditions_assessed"))}</th>` +
      `<th class="num">${esc(T("conditions_unavailable"))}</th>` +
      `<th class="num">${esc(T("coverage_pct"))}</th></tr></thead><tbody>` +
      rows.slice(0, 30).map(r => `<tr><td>${esc(r.name)}</td>` +
        `<td>${esc(r.region)}</td>` +
        `<td class="num">${r.assessed ? r.exceeded : esc(T("no_data"))}</td>` +
        `<td class="num">${r.assessed}</td>` +
        `<td class="num">${r.unavailable}</td>` +
        `<td class="num">${Math.round(r.coverage)}%</td></tr>`).join("") +
      `</tbody></table></div>`;
  }
  document.querySelectorAll("[data-hs]").forEach(el =>
    el.addEventListener("change", renderHotspots));
  $("hs-type").addEventListener("change", renderHotspots);
  $("hs-mode").addEventListener("change", renderHotspots);
  $("hs-download").addEventListener("click", () => {
    if (!hsCsv) return;
    const blob = new Blob(["\ufeff" + hsCsv], {type: "text/csv;charset=utf-8"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ecoatlas-hotspots.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  /* Data status: coverage, latest period, type, quality, refresh. */
  $("ds-body").innerHTML =
    `<div class="tablewrap"><table><thead><tr><th>${esc(T("indicator"))}</th>` +
    `<th>${esc(T("latest_period"))}</th><th>${esc(T("evidence_quality"))}</th>` +
    `<th>${esc(T("refresh_status"))}</th></tr></thead><tbody>` +
    REGISTRY.indicators.map(m => `<tr><td><a href="${sourcesUrl(m.id)}">${esc(indLabel(m))}</a></td>` +
      `<td>${esc(periodOf(m))}</td><td>${esc(T("conf_" + (m.evidence_quality || "medium")))}</td>` +
      `<td>${esc(sourceCode(m.dataset_type))} · ${esc(sourceCode(m.expected_update_frequency))}</td></tr>`)
      .join("") + `</tbody></table></div>`;
  await renderInequality();
  await renderHotspots();
}

async function dataCentre() {
  renderChrome("data.html");
  document.title = `${T("data_centre")} — ${T("site_name")}`;
  const records = {};
  if (CATALOGUE) for (const r of CATALOGUE.series) records[r.id] = r;
  const langKey = {"uz": "uz-Latn", "uz-Cyrl": "uz-Cyrl",
                   "kaa": "kaa", "ru": "ru", "en": "en"}[LANG];
  const nr = v => v == null || v === "" ? T("not_recorded") : v;
  const dirLabel = m => T("dir_" + directionOf(m));
  const field = (label, value) =>
    `<div><dt>${esc(label)}</dt><dd>${value}</dd></div>`;
  const textField = (label, value) => field(label, esc(nr(value)));
  const translate = window.OESourceText || (value => value);
  const alternatives = new Map([
    ["https://doi.org/10.1038/s41597-023-02549-6", "https://www.nature.com/articles/s41597-023-02549-6.pdf"],
    ["https://doi.org/10.1093/biosci/bix014", "https://developers.google.com/earth-engine/datasets/catalog/RESOLVE_ECOREGIONS_2017"]
  ]);
  function sourceLinks(urls) {
    const link = (url, label) =>
      `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">` +
      `<strong>${esc(T(label))} ↗</strong> ${esc(url)}</a>`;
    return (urls || []).filter(url => url.startsWith("https://")).map(url => {
      let html = link(url, "src_external");
      if (alternatives.has(url)) html += link(alternatives.get(url), "src_alternative");
      if (url.startsWith("https://raw.githubusercontent.com/Sobirbe/ochiq-tuman/main/"))
        html += link(url.replace("raw.githubusercontent.com", "github.com")
          .replace("/main/", "/blob/main/"), "src_github_file");
      return html;
    }).join("") || esc(T("not_recorded"));
  }
  function passportHtml(m) {
    const r = records[m.id];
    if (!r) return "";
    const cov = r.coverage || {};
    const dims = r.quality_dimensions || {};
    const dimKeys = [["provenance", "quality_provenance"],
      ["measurement_method", "quality_method"],
      ["spatial_representativeness", "quality_spatial"],
      ["temporal_completeness", "quality_temporal"],
      ["spatial_coverage", "quality_coverage"],
      ["validation_evidence", "quality_validation"],
      ["comparability", "quality_comparability"],
      ["observation_recency", "quality_recency"]];
    const caveat = m.id === "summer_lst_population_weighted"
      ? T("lst_note") : m.note_key ? T(m.note_key) : null;
    const dl = (label, info) => info
      ? `<a href="${esc(info.path)}" download>${esc(label)}</a> ` +
        `(${info.bytes} ${esc(T("bytes_label"))}, SHA-256 ` +
        `<code>${esc(info.sha256)}</code>)` : esc(T("not_recorded"));
    return `<details class="passport"><summary>${esc(T("passport"))}</summary>` +
      `<dl class="passport-fields">` +
      field(T("source") + " URL", `<div class="source-links">${sourceLinks(r.source_urls)}</div>`) +
      textField(T("definition_label"),
        r.definition && (r.definition[langKey] || r.definition.en)) +
      textField(T("scope_label"), T("scope_" + r.scope_class)) +
      field(T("col_unit"), esc(unitLabel(m)) +
        ` <span class="meta">(${esc(m.unit)})</span>`) +
      textField(T("direction_label"), dirLabel(m)) +
      textField(T("col_geo"), T("geo_" + m.spatial_support)) +
      textField(T("measurement_label"), sourceCode(r.measurement_type)) +
      textField(T("col_period"), periodOf(m)) +
      textField(T("temporal_label"), periodOf({period:r.temporal_support})) +
      textField(T("dataset_type_label"), sourceCode(r.dataset_type)) +
      textField(T("scenario_label"), translate(r.scenario)) +
      textField(T("coverage_label"),
        `${cov.geographies_with_data}/${cov.geographies_total} ` +
        `${T("geographies_label")} · ` +
        `${cov.observations_present}/${cov.observations_total} ` +
        `${T("observations_label")} · ${cov.observations_missing} ` +
        `${T("missing_label")}` +
        (cov.note ? ` · ${translate(cov.note)}` : "")) +
      textField(T("years_label"),
        (cov.years && cov.years.length)
          ? cov.years.join(", ") : periodOf(m)) +
      textField(T("aggregation_label"), translate(r.method.aggregation)) +
      textField(T("weighting_label"), translate(r.method.weighting)) +
      textField(T("denominator_label"), translate(r.method.denominator)) +
      textField(T("calculation_label"), translate(r.method.calculation)) +
      textField(T("caveat_label"), caveat) +
      field(T("evidence_quality"),
        esc(T("conf_" + (r.evidence_quality || "medium"))) +
        `<br><span class="meta">` + dimKeys
          .filter(([k]) => dims[k])
          .map(([k, tk]) => `${esc(T(tk))}: ${esc(T("conf_" + dims[k]))}`)
          .join(" · ") + `</span>`) +
      textField(T("precision_label"),
        `${T("reporting_precision_label")}: ${nr(r.precision.reporting)} · ` +
        `${T("ranking_precision_label")}: ${nr(r.precision.ranking)}`) +
      textField(T("limitations_label"), translate(r.known_limitations)) +
      textField(T("source"), r.source) +
      textField(T("source_version_label"), r.source_version) +
      textField(T("publication_date_label"), r.publication_date) +
      textField(T("retrieval_date_label"), r.retrieval_date) +
      textField(T("last_checked_label"), r.last_checked) +
      textField(T("licence_label"), r.licence) +
      textField(T("cadence_label"),
        r.update.cadence_class
          ? T("cadence_" + r.update.cadence_class) : null) +
      textField(T("trigger_label"),
        r.update.cadence_class
          ? T("trigger_" + r.update.cadence_class) : null) +
      textField(T("reference_period_label"),
        periodOf({period:r.update.reference_period})) +
      textField(T("update_status_label"),
        r.update.status === "last known good retained"
          ? T("status_last_known_good") : r.update.status) +
      textField(T("update_frequency_label"), translate(sourceCode(r.update.frequency))) +
      textField(T("update_path_label"), translate(r.update.path)) +
      field(T("downloads"),
        dl("JSON", r.downloads.json) + "<br>" +
        dl("CSV", r.downloads.csv)) +
      field(T("copy_citation"),
        `<span class="citation-text">${esc(r.citation)}</span><br>` +
        copyCitationHtml(r.citation)) +
      `</dl>` +
      `<details class="original-source"><summary>${esc(T("src_original"))}</summary>` +
      `<dl class="passport-fields">` +
      textField(T("temporal_label"), r.temporal_support) +
      textField(T("col_geo"), m.spatial_support) +
      textField(T("aggregation_label"), r.method.aggregation) +
      textField(T("weighting_label"), r.method.weighting) +
      textField(T("denominator_label"), r.method.denominator) +
      textField(T("calculation_label"), r.method.calculation) +
      textField(T("limitations_label"), r.known_limitations) +
      `</dl></details></details>`;
  }
  const srcEntry = (id, title, short, body) =>
    `<article class="srcitem" id="src-${id}"><h3>${esc(title)}</h3>` +
    (short ? `<p class="meta">${esc(short)}</p>` : "") + body + `</article>`;
  const fullEntry = m => srcEntry(m.id, indLabel(m),
    `${sourceShort(m)}${periodOf(m) ? " · " + periodOf(m) : ""} · ` +
    `${T("geo_" + m.spatial_support)} · ${unitLabel(m)}`,
    passportHtml(m));
  const geoTypes = [...new Set(REGISTRY.indicators
    .map(m => m.spatial_support))].sort();
  $("app").innerHTML =
    `<h1>${esc(T("data_centre"))}</h1><div class="rule"></div>` +
    `<p class="tagline">${esc(T("data_intro"))}</p>` +
    sectionLinks(dataViews,"data_centre") +
    `<div class="data-controls" id="data-filters">` +
    `<label>${esc(T("col_indicator"))} ` +
    `<input id="data-q" type="search" placeholder="${esc(T("data_search_ph"))}"></label>` +
    `<label>${esc(T("col_theme"))} <select id="themefilter">` +
    `<option value="">${esc(T("all_themes"))}</option>` +
    [...THEMES, "context"].map(th =>
      `<option value="${th}">${esc(T("theme_" + th))}</option>`).join("") +
    `</select></label>` +
    `<label>${esc(T("col_geo"))} <select id="geofilter">` +
    `<option value="">${esc(T("all_geographies"))}</option>` +
    geoTypes.map(g =>
      `<option value="${esc(g)}">${esc(T("geo_" + g))}</option>`).join("") +
    `</select></label>` +
    `<span id="data-count" role="status"></span></div>` +
    `<div class="tablewrap" id="indicators"><table><thead><tr><th>${esc(T("col_indicator"))}</th>` +
    `<th>${esc(T("col_theme"))}</th><th>${esc(T("col_geo"))}</th><th>${esc(T("col_period"))}</th>` +
    `<th>${esc(T("col_unit"))}</th><th>${esc(T("source"))}</th><th>${esc(T("col_download"))}</th></tr></thead>` +
    `<tbody id="catalogue"></tbody></table></div>` +
    `<section id="downloads"><h2>${esc(T("downloads"))}</h2><p class="downloads">` +
    ["data/catalogue.json", "data/release_history.json",
     "data/all_series.csv", "data/all_series_codebook.csv",
     "data/environment.csv", "data/registry.json", "data/indicator_registry.json",
     "data/district_names.json", "data/boundaries.geojson", "data/aral_rivers.json",
     "data/gsw_district_surface_water.csv", "data/aqueduct_district_water_stress.csv",
     "data/aqueduct_district_water_stress.json",
     "data/aral_area_published.csv", "data/aral_gsw_window.csv",
     "data/climate_hazards.json", "data/groundwater_g3p.json", "data/manifest.json",
     "data/atlas/provenance.json", "data/atlas/qa_checks.json",
     "data/source_manifest.json", "data/data_dictionary.json",
     "data/geography_crosswalk.json", "data/spatial_adjacency.json"]
      .map(href => `<a href="${href}" download>${esc(href.split("/").pop())}</a>`).join(" · ") +
    `</p><p class="note">${esc(T("downloads_attribution_note"))}</p></section>` +
    `<section id="about"><h2>${esc(T("nav_method"))}</h2>` +
    `<p class="note">${esc(T("about_intro"))}</p>` +
    `<p class="note">${esc(T("cite_this"))} ${authorshipLink()}<br>` +
    copyCitationHtml(T("cite_this") + " " + SITE_URL +
      `data.html?lang=${LANG}`) + `</p>` +
    `<p class="note">${esc(T("excluded_note"))} <a href="${TUMAN}?lang=${TUMAN_LANG}">${esc(T("see_tuman"))}</a></p>` +
    `<h3>${esc(T("crosswalk_title"))}</h3>` +
    `<p class="note">${esc(T("crosswalk_intro"))}</p>` +
    `<ul class="crosswalk">` +
    ["crosswalk_sdg6", "crosswalk_sdg13", "crosswalk_sdg15",
     "crosswalk_rio", "crosswalk_ndc"]
      .map(k => `<li>${esc(T(k))}</li>`).join("") + `</ul></section>` +
    `<section id="sources"><h2>${esc(T("full_citations"))}</h2>` +
    `<p class="note">${esc(T("sources_intro"))}</p>` +
    `<div id="src-entries"></div>` +
    `<p class="note">${esc(T("licences"))}: ` +
    `<a href="LICENSE-DATA.md">LICENSE-DATA.md</a> · ` +
    `<a href="CITATION.cff">CITATION.cff</a></p></section>`;
  const siteEntries =
    srcEntry("boundaries", T("boundaries_attribution"), "OpenStreetMap + HDX (ODbL)",
      `<p>${esc(T("footer_note"))}</p>` +
      `<p><a href="data/boundaries.geojson" download>boundaries.geojson</a> · ` +
      `<a href="LICENSE-DATA.md">LICENSE-DATA.md</a></p>`) +
    srcEntry("unep", "UNEP (2025)", "",
      `<p>${esc(T("unep_attribution"))}</p>` +
      `<p><a href="unep.html?lang=${LANG}">${esc(T("unep_companion"))}</a></p>` +
      `<p><a href="data/atlas/provenance.json" download>provenance.json</a> · ` +
      `<a href="LICENSE-DATA.md">LICENSE-DATA.md</a></p>`) +
    srcEntry("imrs-hse", "IMRS/HSE Atlas (2026)", "",
      `<p>${esc(T("imrs_attribution"))}</p>` +
      `<p><a href="data/climate_hazards.json" download>climate_hazards.json</a></p>`) +
    srcEntry("open-meteo", "Open-Meteo", T("openmeteo_attribution"),
      `<p><a href="https://open-meteo.com/">https://open-meteo.com/</a> ` +
      `(Copernicus/ECMWF, CC BY 4.0)</p>`);
  const qInput = $("data-q"), themeSel = $("themefilter"),
        geoSel = $("geofilter");
  if (qs.get("q")) qInput.value = qs.get("q");
  if ([...THEMES, "context"].includes(qs.get("theme")))
    themeSel.value = qs.get("theme");
  if (geoTypes.includes(qs.get("geo"))) geoSel.value = qs.get("geo");
  function matches(m) {
    if (themeSel.value && m.theme !== themeSel.value &&
        !(m.also_in || []).includes(themeSel.value)) return false;
    if (geoSel.value && m.spatial_support !== geoSel.value)
      return false;
    const q = norm(qInput.value);
    if (!q) return true;
    const hay = norm([m.id, ...Object.values(m.labels || {}),
      m.source_short, m.source, m.theme, m.spatial_support,
      m.unit, m.period].join(" "));
    return q.split(" ").every(w => hay.includes(w));
  }
  function render(scrollToHash) {
    const list = REGISTRY.indicators.filter(matches);
    /* A #src-<id> deep link always resolves, even under filters. */
    const view = location.hash.startsWith("#src-") ? "sources" :
      dataViews.find(([id]) => "#"+id === location.hash)?.[0] || "indicators";
    markView(view);
    $("data-filters").hidden = view !== "indicators" && view !== "sources";
    dataViews.forEach(([id]) => { $(id).hidden = id !== view; });
    const hashId = location.hash.startsWith("#src-")
      ? location.hash.slice(5) : null;
    const shown = [...list];
    if (hashId && !shown.some(m => m.id === hashId)) {
      const target = REGISTRY.indicators.find(m => m.id === hashId);
      if (target) shown.push(target);
    }
    $("data-count").textContent =
      T("results_count").replace("{n}", list.length);
    $("catalogue").innerHTML = list
      .map(m => `<tr><td>${esc(indLabel(m))}` + noteLine(m) + `</td>` +
        `<td>${esc(T("theme_" + m.theme))}</td>` +
        `<td>${esc(T("geo_" + m.spatial_support))}</td>` +
        `<td>${esc(periodOf(m))}</td><td>${esc(unitLabel(m))}</td>` +
        `<td><a class="srclink" href="#src-${esc(m.id)}">${esc(sourceShort(m))}</a></td>` +
        `<td><a href="${esc(m.series_file)}" download>JSON</a> · ` +
        `<a href="data/series/${esc(m.id)}.csv" download>CSV</a></td></tr>`).join("");
    $("src-entries").innerHTML = siteEntries +
      shown.map(fullEntry).join("");
    syncUrl({q: qInput.value.trim() || null,
             theme: themeSel.value || null,
             geo: geoSel.value || null},
            location.hash || undefined);
    if (hashId) {
      const el = document.getElementById("src-" + hashId);
      if (el) {
        const det = el.querySelector("details.passport");
        if (det) det.open = true;
        if (scrollToHash) requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            el.scrollIntoView({block: "start"})));
      }
    }
  }
  qInput.addEventListener("input", () => render(false));
  themeSel.addEventListener("change", () => render(false));
  geoSel.addEventListener("change", () => render(false));
  function showData() {
    render(true);
    if (location.hash && !location.hash.startsWith("#src-"))
      document.querySelector(".section-links").scrollIntoView({block:"nearest"});
  }
  window.addEventListener("hashchange", showData);
  showData();
}

/* ---------- authorship and rights (v1.1.1) ---------- */
function authorshipPage() {
  renderChrome("authorship.html");
  document.title = `${T("authorship_rights")} — ${T("site_name")}`;
  const para = key => `<p>${esc(T(key))}</p>`;
  $("app").innerHTML =
    `<div class="rights"><h1>${esc(T("authorship_rights"))}</h1>` +
    `<div class="rule"></div>` +
    `<p class="rights-author">${esc(T("authorship_author"))}<br>` +
    `ORCID: <a href="https://orcid.org/0000-0002-2561-3589">` +
    `0000-0002-2561-3589</a></p>` +
    `<h2>${esc(T("authorship_responsibility"))}</h2>` +
    para("authorship_independent") + para("authorship_ai") +
    `<h2>${esc(T("authorship_ecoatlas_rights"))}</h2>` +
    para("authorship_original") + para("authorship_licences") +
    `<h2>${esc(T("authorship_third_party_title"))}</h2>` +
    para("authorship_third_party") + para("authorship_unep") +
    para("authorship_imrs") +
    `<h2>${esc(T("authorship_reuse_title"))}</h2>` +
    para("authorship_reuse") +
    `<p><strong>${esc(T("authorship_citation_label"))}:</strong> ` +
    `${esc(T("authorship_citation"))} ` +
    `<a href="https://sobirbe.github.io/ochiq-ecoatlas/">` +
    `https://sobirbe.github.io/ochiq-ecoatlas/</a></p>` +
    `<p>${esc(T("authorship_corrections"))} ` +
    `<a href="https://github.com/Sobirbe/ochiq-ecoatlas/issues">` +
    `GitHub Issues</a></p>` +
    `<p>${esc(T("authorship_full_licences"))} ` +
    `<a href="LICENSE">${esc(T("authorship_code_licence"))}</a> · ` +
    `<a href="LICENSE-DATA.md">${esc(T("authorship_data_licence"))}</a> · ` +
    `<a href="CITATION.cff">${esc(T("authorship_citation_file"))}</a></p>` +
    `</div>`;
}


/* ---------- About page (v1.4.0) ----------
   Introductory page in five languages; discreet homepage/footer
   link only, top navigation unchanged (single row). No author
   name in the body — authorship is linked, not repeated. */
function aboutPage() {
  renderChrome("about.html");
  document.title = `${T("about_link")} — ${T("site_name")}`;
  const sec = (t, b) => `<h2 id="${t}">${esc(T(t))}</h2><p>${esc(T(b))}</p>`;
  $("app").innerHTML =
    `<div class="about-body"><h1>${esc(T("about_link"))}</h1>` +
    `<div class="rule"></div><p class="tagline">${esc(T("about_lead"))}</p>` +
    sec("about_what_t", "about_what_b") +
    sec("about_why_t", "about_why_b") +
    sec("about_who_t", "about_who_b") +
    sec("about_levels_t", "about_levels_b") +
    sec("about_scope_t", "about_scope_b") +
    `<p class="note"><a href="${TUMAN}?lang=${TUMAN_LANG}">Ochiq Tuman</a></p>` +
    sec("about_read_t", "about_read_b") +
    sec("about_update_t", "about_update_b") +
    sec("about_sources_t", "about_sources_b") +
    `<p class="note"><a href="data.html?lang=${LANG}#sources">${esc(T("sources"))}</a> · ` +
    `<a href="unep.html?lang=${LANG}">${esc(T("unep_companion"))} (UNEP 2025)</a> · ` +
    `${authorshipLink()}</p>` +
    sec("about_limits_t", "about_limits_b") +
    `</div>`;
}

/* ---------- analytical report module (assets/report.js) ---------- */
/* Ecological-only report builder, lazy-loaded on
   ?soato=<code>&report=analytical so profiles stay light. */
window.OE = {
  loadCore, registry: () => REGISTRY, aral: () => ARAL, sourceShort, experimental,
  T, LANG, esc, fmt, fmtVal, fmtInd, BUILD, loadText, pickName,
  locale: () => LOCALES[LANG] || "en-GB",
  names: () => NAMES, geo: () => GEO,
  meta, series, loadJSON, indLabel, unitLabel, periodOf, whenLabel,
  latest, latestAll, points, resolveKey, mapValue, median, groupValues,
  isCategorical, catLabel, geoBadge, districtName, regionName,
  periodLine, sourcesUrl, sourcesLink, authorshipLink, noteLine,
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
      el.src = "assets/report.js?v=" + BUILD + "&nav=2";
      el.onload = resolve; el.onerror = reject;
      document.head.appendChild(el);
    });
  }
  return window.OEReport.render(code);
}

/* ---------- UNEP companion module (assets/unep.js) ---------- */
/* Lazy-loaded only on unep.html. Region labels reuse
   district_names.json (assigned to NAMES); no boundaries or
   registry are fetched for this page. */
async function unepPage() {
  if (!NAMES) {
    try { NAMES = await loadJSON("data/district_names.json"); }
    catch (e) { NAMES = {regions: [], districts: []}; }
  }
  if (!window.OEUnep) {
    await new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = "assets/unep.js?v=" + BUILD;
      el.onload = resolve; el.onerror = reject;
      document.head.appendChild(el);
    });
  }
  return window.OEUnep.render();
}

/* ---------- boot ---------- */
window.OIApp = {
  norm,  /* exposed for search-normalisation QA */
  async page(kind) {
    const fragment = location.hash;
    await this.render(kind);
    if (fragment && fragment === location.hash && ["index","about","plates"].includes(kind)) {
      document.getElementById(fragment.slice(1))?.scrollIntoView();
    }
  },
  async render(kind) {
    try {
      /* Data centre needs only the registry (v0.9.0): skip names /
         boundaries / Aral geometry (~268k raw / ~56k gz). */
      if (kind === "authorship") return authorshipPage();
      if (kind === "about") return aboutPage();
      if (kind === "unep") return unepPage();
      if (kind === "data") {
        [REGISTRY, CATALOGUE] = await Promise.all([
          loadJSON("data/registry.json"),
          loadJSON("data/catalogue.json").catch(() => null)]);
        return dataCentre();
      }
      await loadCore();
      if (kind === "aral") return aral();
      if (kind === "plates") return plates();
      if (kind === "rankings") return rankings();
      if (kind === "analysis") return analysis();
      const soato = qs.get("soato") || (qs.has("theme") || qs.has("indicator") || qs.has("class") ? "" : qs.get("region")) || "";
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
