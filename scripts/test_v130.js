/* v1.3.0 benchmark Phase C tests: catalogue, per-series CSV
   semantics, passport labels, bookmarkable state, export/print,
   scope guards. Run: node scripts/test_v130.js */
const fs = require("fs"), path = require("path"),
      crypto = require("crypto");
const ROOT = path.join(__dirname, "..");
const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const json = p => JSON.parse(read(p));
let fail = 0;
const check = (cond, msg) => {
  console.log((cond ? "ok  " : "FAIL") + " " + msg);
  if (!cond) fail++;
};
const sha = buf => crypto.createHash("sha256").update(buf).digest("hex");

const cat = json("data/catalogue.json");
const reg = json("data/registry.json");
const ver = json("version.json");
check(cat.schema_version === 1 && cat.catalogue_version === "2.0.0"
  && ver.version === "2.0.0" && cat.release_date === ver.date,
  "catalogue/version 2.0.0");
check(cat.scope.ecological === 70 && cat.scope.allowed_context === 5
  && cat.series.length === 75, "scope 70+5, 75 series");
check(cat.boundary.status === "candidate_not_official"
  && cat.boundary.vintage_date === null
  && cat.boundary.snapshot_id.startsWith("sha256:"),
  "boundary candidate snapshot, vintage not recorded");
check(cat.unep_collection.tables.length === 14
  && cat.unep_collection.tables.every(t =>
    !/table0[57]/.test(t.file) && t.licence.includes("not CC BY")),
  "UNEP collection exactly 14, not CC BY, no table05/07");
check(cat.changelog[0].version === "2.0.0", "changelog from release history");

const byId = Object.fromEntries(reg.indicators.map(m => [m.id, m]));
let bad = [];
for (const r of cat.series) {
  const m = byId[r.id];
  if (!m || r.source !== m.source || r.licence !== m.licence) bad.push(r.id);
  if (Object.keys(r.definition).length !== 5) bad.push(r.id + ":def");
  if (r.source_version !== (m.source_version ?? null) || (r.source_version &&
      ![r.licence, r.source].some(s => s.includes(r.source_version))) || r.last_checked !== null)
    bad.push(r.id + ":nulls");
  for (const kind of ["json", "csv"]) {
    const info = r.downloads[kind];
    const buf = fs.readFileSync(path.join(ROOT, info.path));
    if (buf.length !== info.bytes || sha(buf) !== info.sha256)
      bad.push(r.id + ":" + kind);
  }
  const csv = read(r.downloads.csv.path);
  const head = csv.split("\n")[0];
  if (!head.startsWith("indicator_id,geography_code,geography_group,")
      || !head.includes("value_status") || !head.includes("licence"))
    bad.push(r.id + ":header");
  if (/,missing,/.test(csv) && /,0,[^,]*,missing,/.test(csv))
    bad.push(r.id + ":missing-zero");
}
check(bad.length === 0, "passport records + downloads verify " + bad.slice(0, 5));

const forest = read("data/series/forest_area.csv");
check(/1726,1726,region,[^,]*,1726,\d{4},,,,missing,/.test(forest),
  "forest missing region blank + missing");
const prot = read("data/series/protected_areas.csv");
check(/,\d{4},,0\.0,,present,/.test(prot), "protected true zero kept");
const koppen = read("data/series/koppen_geiger_dominant_class_1991_2020.csv");
check(/,,[A-Za-z]+,present,/.test(koppen), "categorical value_text");
check(read("data/series/pm25_exposure_population_weighted.csv")
  .includes("1714401+1714212"), "Namangan combined not split");
check(read("data/series/aral_exposed_bed_area.csv")
  .includes("ever_water_minus_seasonality_any_km2"),
  "Aral metric CSV");
const regional = cat.series.filter(
  r => r.spatial_support === "regional_context");
check(regional.every(r => r.coverage.geographies_total === 14),
  "regional coverage 14, never 0/206");
const trend = Object.fromEntries(cat.series.map(r => [r.id, r.trend_eligible]));
check(trend.pm25_exposure_population_weighted && trend.population_context
  && !trend.groundwater_storage_anomaly_g3p,
  "trend derivation, groundwater held");

const v2 = ["core", "atlas", "data"].map(n => read(`assets/v2/${n}.js`)).join("");
const app = read("assets/app.js"), lang = read("assets/language.js"),
      css = read("assets/style.css");
for (const [needle, msg] of [
  ['const BUILD = "2.0.0"', "BUILD 2.0.0"],
  ["function syncUrl(params, hash)", "URL state helper"],
  ["values: mapVals", "rankings map values"],
  ["groupValues(m, s)", "205-group medians"],
  ["bundles_title", "guided bundles"],
  ["plate_ix_sensitivity", "Plate IX sensitivity"],
])
  check(app.includes(needle), "app: " + msg);
for (const [needle, msg] of [
  ["`ecoatlas-${m.id}-${S.year || \"period\"}", "map image filename"],
  ['["url(#nd)", OE.T("no_data")]', "map image no-data key"],
  ["print-footer", "print footer"],
  ['T1("definition_label")', "source records"],
  ["crosswalk_title", "crosswalk"],
  ["data-cite", "copy citations"],
  ['["unep.html", "unep_companion"]', "UNEP link"]])
  check(v2.includes(needle), "2.0: " + msg);
for (const key of ["passport", "not_recorded", "copy_citation",
                   "crosswalk_intro", "bundles_title",
                   "plate_ix_sensitivity_intro"])
  check(lang.includes(`["${key}",`), "language key " + key);
check(lang.split("2.0.0").length - 1 >= 10, "citations 2.0.0 five languages");
check(css.includes(".passport-fields{") && css.includes("@media print")
  && css.includes(".print-footer{"), "CSS passport/print");
const sens = cat.plate_ix_component_coverage_sensitivity;
check(sens.method.includes("not an uncertainty")
  && Object.keys(sens.hazards).length === 5,
  "Plate IX sensitivity descriptive");
check(!/SSP1-2\.6.*(view|map|index)/i.test(app.replace(/no SSP1-2\.6/g, "")),
  "no SSP1-2.6 view invented");

console.log(fail ? `\n${fail} FAILURES` : "\nALL OK");
process.exit(fail ? 1 : 0);
