/* v1.2.0 UNEP companion tests: RFC 4180 CSV parsing,
   printed-precision formatting and the Table 6/10/21 pivots,
   exercised on the shipped module and the real digitised CSVs. */
const fs = require("fs"), assert = require("assert");
const {parseCSV, fmtPrinted, pivot06, pivot10, pivot21, TABLES, S} =
  require("../assets/unep.js");

/* Parser: quoted commas, doubled quotes, embedded newline, CRLF,
   blank missing values, BOM, trailing newline. */
const parsed = parseCSV(
  "\ufeffa,b,c\r\n" +
  '"x,y","say ""hi""",\r\n' +
  '"line1\nline2",>1000,0.0\n');
assert.deepStrictEqual(parsed.header, ["a", "b", "c"]);
assert.strictEqual(parsed.rows.length, 2);
assert.strictEqual(parsed.rows[0].a, "x,y");
assert.strictEqual(parsed.rows[0].b, 'say "hi"');
assert.strictEqual(parsed.rows[0].c, "", "blank stays missing");
assert.strictEqual(parsed.rows[1].a, "line1\nline2");
assert.strictEqual(parsed.rows[1].b, ">1000");
assert.strictEqual(parsed.rows[1].c, "0.0");

/* Formatter: missing is a dash, printed zero/trailing zeros kept,
   scientific notation expanded at printed precision, grouping and
   decimal separator follow the locale, text preserved. */
assert.strictEqual(fmtPrinted("", "en-GB"), "—");
assert.strictEqual(fmtPrinted(null, "en-GB"), "—");
assert.strictEqual(fmtPrinted("0", "en-GB"), "0");
assert.strictEqual(fmtPrinted("0.0", "en-GB"), "0.0");
assert.strictEqual(fmtPrinted("22.0", "en-GB"), "22.0");
assert.strictEqual(fmtPrinted("-34", "en-GB"), "-34");
assert.strictEqual(fmtPrinted(">1000", "en-GB"), ">1,000");
assert.strictEqual(fmtPrinted("-3.5e-05", "en-GB"), "-0.000035");
assert.strictEqual(fmtPrinted("2e-05", "en-GB"), "0.00002");
assert.strictEqual(fmtPrinted("0.000579", "en-GB"), "0.000579");
assert.strictEqual(fmtPrinted("3860559", "en-GB"), "3,860,559");
assert.strictEqual(fmtPrinted("0.0", "uz-Latn-UZ"), "0,0");
assert.strictEqual(fmtPrinted("21015.8", "ru-RU").replace(/[\u00a0\u202f]/g, " "),
                   "21 015,8");

/* Real tables: descriptor row counts match the CSVs. */
const load = file => parseCSV(fs.readFileSync(file, "utf8")).rows;
for (const d of TABLES)
  assert.strictEqual(load(d.file).length, d.rows,
                     `${d.id} row count ${d.rows}`);

/* Pivot Table 6: 7 countries x 3 basins, dashes not applicable. */
const p06 = pivot06(load(
  "data/atlas/table06_aral_runoff_formation_by_country.csv"));
assert.strictEqual(p06.rowKeys.length, 7);
assert.deepStrictEqual(p06.colKeys,
  ["Amu Darya", "Syr Darya", "Amu+Syr total"]);
for (const country of p06.rowKeys)
  for (const basin of p06.colKeys)
    assert.ok(p06.cells[country][basin], `${country}/${basin} cell`);
assert.strictEqual(
  p06.cells.Turkmenistan["Syr Darya"].status,
  "dash_in_source_not_applicable");
assert.strictEqual(p06.cells.Uzbekistan["Amu Darya"].volume, "4.7");
assert.strictEqual(p06.cells.Total["Amu+Syr total"].volume, "115.6");

/* Pivot Table 10: 14 regions x 7 shown classes; the built-up class
   is omitted by ecological scope, printed zeros are kept. */
const rows10 = load(
  "data/atlas/table10_evi_trend_landcover_by_region_2000_2014.csv");
const p10 = pivot10(rows10);
assert.strictEqual(p10.rowKeys.length, 14);
assert.strictEqual(p10.colKeys.length, 7);
assert.ok(!p10.colKeys.includes("built_up_territories"));
let cells10 = 0, zeros10 = 0;
for (const region of p10.rowKeys)
  for (const klass of p10.colKeys) {
    const cell = p10.cells[region][klass];
    assert.ok(cell, `${region}/${klass} cell`);
    cells10 += 1;
    if (cell.value === "0") zeros10 += 1;
  }
assert.strictEqual(cells10, 98);
assert.ok(zeros10 > 0, "printed zeros preserved in pivot");

/* Pivot Table 21: 10 cities x intensities 7-10, dash and >1000. */
const p21 = pivot21(load(
  "data/atlas/table21_seismic_intensity_recurrence_by_city.csv"));
assert.strictEqual(p21.rowKeys.length, 10);
assert.deepStrictEqual(p21.colKeys, ["7", "8", "9", "10"]);
for (const city of p21.rowKeys)
  for (const intensity of p21.colKeys)
    assert.ok(p21.cells[city][intensity], `${city}/${intensity}`);
assert.strictEqual(p21.cells.Tashkent["7"].value, "25");
assert.strictEqual(p21.cells.Shargun["10"].value, ">1000");
assert.strictEqual(p21.cells.Almalyk["8"].status, "dash_in_source");
assert.strictEqual(p21.cells.Almalyk["8"].value, "");

/* String table: five non-empty languages per row. */
for (const [key, row] of Object.entries(S)) {
  assert.strictEqual(row.length, 5, `${key} five languages`);
  assert.ok(row.every(v => typeof v === "string" && v.length),
            `${key} non-empty`);
}
console.log(`unep tests OK (${Object.keys(S).length} string rows, ` +
            `${TABLES.length} tables)`);
