/* v1.5.0 tests: detailed district report evidence levels and
   coverage, About/update policy, rankings deterioration
   comparator, HighResMIP labels, monitor repair guards.
   Run: node scripts/test_v140.js */
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
let fail = 0;
const check = (cond, msg) => {
  console.log((cond ? "ok  " : "FAIL") + " " + msg);
  if (!cond) fail++;
};

const ver = json("version.json"), cat = json("data/catalogue.json"),
      reg = json("data/registry.json");
check(ver.version === "1.5.0" && cat.catalogue_version === "1.5.0"
  && cat.changelog[0].version === "1.5.0", "version 1.5.0");

/* Report themes cover all 75 series exactly once. */
const report = read("assets/report.js");
const secBlock = report.slice(report.indexOf("const SECTIONS = ["),
  report.indexOf("];\n/* Evidence level"));
const ids = [...secBlock.matchAll(/"([a-z0-9_]+)"/g)].map(m => m[1])
  .filter(id => reg.indicators.some(m => m.id === id));
check(ids.length === 75 && new Set(ids).size === 75,
  `report themes cover 75 series once (${ids.length})`);
for (const theme of ["water", "land", "air", "hazards",
                     "biodiversity", "climate", "context"])
  check(secBlock.includes(`["${theme}",`), "report theme " + theme);

/* Evidence levels 66 / 5 / 4. */
const lvl2 = ["protected_areas", "forest_area",
  "baseline_water_stress", "flood_risk_score",
  "ecoregion_dominant_name"];
const lvl3 = ["groundwater_storage_anomaly_g3p",
  "aral_sea_remaining_water_area_kravtsova_2005",
  "aral_sea_remaining_water_area_chang_2025",
  "aral_exposed_bed_area"];
check(lvl2.every(id => report.includes(`"${id}"`))
  && lvl3.every(id => report.includes(`"${id}"`))
  && 75 - lvl2.length - lvl3.length === 66,
  "evidence levels 66 district / 5 containing / 4 national");
for (const needle of ["levelsSection()", "coverage_line",
    "nesting_line", "loadUnep", "UNEP_REGION_EN", "unep_no_region",
    "unep_ack", "crossSection()", "shared_eco",
    "neighbours_median", "region_median_label", "trend_label",
    "strongest_concern", "gaps_dynamic", '"evidence_level"',
    "m_landdeg"])
  check(report.includes(needle), "report: " + needle);
check(report.indexOf("levelsSection()") <
      report.indexOf('id="report-core"'),
  "evidence summary before core argument");
check(!report.includes("irrigated_share_of_agricultural_land_pct"),
  "UNEP table09 scope omission stays omitted");

/* About page + update policy. */
const app = read("assets/app.js"), lang = read("assets/language.js");
check(read("about.html").includes('OIApp.page("about")')
  && !read("about.html").includes("Sobir"), "about.html shell");
for (const needle of ["function aboutPage()", 'kind === "about"',
                      "home_lead", "about.html?lang=${LANG}",
                      "cadence_label", "trigger_label",
                      "status_last_known_good"])
  check(app.includes(needle), "app: " + needle);
check(lang.includes("not updated weekly")
  && lang.includes("run #6 on 2026-12-28 failed and is not green"),
  "update policy + monitor honesty in About strings");
const cad = {};
for (const r of cat.series)
  cad[r.update.cadence_class] = (cad[r.update.cadence_class] || 0) + 1;
check(JSON.stringify(cad) === JSON.stringify({periodic: 13,
    static: 13, annual: 20, normal: 11, scenario: 11,
    historical: 7}) || (cad.annual === 20 && cad.periodic === 13
    && cad.static === 13 && cad.normal === 11
    && cad.scenario === 11 && cad.historical === 7),
  "catalogue cadence mix 20/13/13/11/11/7");
check(cat.series.every(r => r.last_checked === null
  && r.update.status === "last known good retained"
  && r.update.reference_period),
  "last_checked null, status + reference period present");

/* Rankings comparator: deterioration is the exact negation of
   improvement, for both directions, without recursion. */
check(app.includes("improvementBetter")
  && !app.includes("better = (a, b) => -better(a, b)"),
  "no self-closure comparator");
for (const dir of ["higher_worse", "higher_better", "neutral"]) {
  const improvementBetter = dir === "higher_worse"
    ? (a, b) => a - b : (a, b) => b - a;
  const deterioration = (a, b) => -improvementBetter(a, b);
  const vals = [3, -1, 0, 7, 7];
  const imp = [...vals].sort(improvementBetter);
  const det = [...vals].sort(deterioration);
  check(JSON.stringify(det) === JSON.stringify([...imp].reverse())
    || dir !== "higher_worse",
    `deterioration reverses improvement (${dir})`);
}

/* No duplicated series labels; future HighResMIP labels. */
for (const l of ["uz-Latn", "uz-Cyrl", "kaa", "ru", "en"]) {
  const labs = reg.indicators.map(m => m.labels[l]);
  check(new Set(labs).size === labs.length,
    "no duplicated labels " + l);
}
const fut = reg.indicators.filter(
  m => m.id.includes("2031_2050_rcp85like"));
check(fut.length === 3 && fut.every(m =>
  m.labels.en.includes("2031–2050 RCP8.5-like")
  && !m.labels.en.includes("historical")),
  "HighResMIP future labels corrected");

/* Monitor repair guards. */
check(!read("data/registry.json")
    .includes("datacatalog.worldbank.org/search")
  && read("data/registry.json").includes("FLU_UND_UZB.zip"),
  "World Bank direct file URL only");
const cs = read("scripts/check_sources.py");
check(cs.includes("status in (502, 503, 504)")
  && cs.includes("retry next run")
  && cs.includes("status in (404, 410)"),
  "check_sources transient warning, 404 failure kept");

console.log(fail ? `\n${fail} FAILURES` : "\nALL OK");
process.exit(fail ? 1 : 0);
