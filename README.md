# Ochiq EcoAtlas

Renamed from **Ochiq Iqlim** on 23 December 2026; repository and site moved to `ochiq-ecoatlas` (GitHub redirects the old repository URL).

**Özbekiston tumanlari va hududlarining atrof-muhit va iqlimi**
**Ўзбекистон туманлари ва ҳудудларининг атроф-муҳити ва иқлими**
**Ózbekstan rayonları hám aymaqlarınıń qorshaǵan ortalıǵı hám klimatı**
**Окружающая среда и климат районов и регионов Узбекистана**
**Environment and climate of Uzbekistan's districts and regions**

A dedicated environmental and climate observatory for the districts and
regions of Uzbekistan: water and the Aral Sea, land and vegetation, air
(including PM2.5 as an ecological indicator), drought and dust, waste
and emissions — at district and region level, in five languages, with
every figure carrying its source, year and honest geography.

Sister site to [Ochiq Tuman](https://sobirbe.github.io/ochiq-tuman/)
(district data observatory) and Ochiq Mahalla. Scope (restated
2026-12-25): **ecological indicators, plus labelled environmental
pressure/resource context** (cropland shares, hydropower, built
share/volume, waste, pollutant emissions, solar/wind potential — see
`scope_class` in the registry: 75 ecological, 31 pressure/resource
context, 5 allowed context) **and allowed context only: temperature,
population, territory area**. Temperature is allowed context (live
Open-Meteo tile, land-surface temperature always labelled "surface
temperature — not air temperature", CHELSA/ERA5 normals); PM2.5 is
included as ecological. Housing amenities (sewage/gas/hot
water/heating) and drinking-water provision are socio-economic and
live on Ochiq Tuman; their data files were deleted from this
repository on 2026-12-25.

Status: **pre-release, version 0.8.3**, live at
https://sobirbe.github.io/ochiq-ecoatlas/ — 111 series (63 shown in a
district profile; 48 in the data centre / plates / Aral / region context
only), atlas plates I–XIII. Version 0.8.3 makes neighbouring districts
interactive everywhere the locator appears (static district pages,
profile, analytical report): hover, keyboard focus or a first touch tap
lifts and enlarges the neighbour, enlarges its label and shows a tooltip
with dated headlines (latest annual PM2.5, mean July temperature
1981–2010, population) and a visible Open link; click, Enter or a second
tap opens that district in the same language and context (static →
static, profile → profile, report → report). Version 0.8.2 added the
1,030 static district pages (206 × 5 languages). Version 0.8.1 adds an analytical ecological
report for every district and region (five languages, core argument
first, ecological only — context population/area/temperature only, no
socio-economic indicators; latest annual ACAG PM2.5 and the current
CAMS/Open-Meteo snapshot separate and dated; client-side print/PDF;
deep link `?soato=<code>&report=analytical`, Report button on profiles;
see [`docs/REPORT.md`](docs/REPORT.md)).
Plate IX (v0.6.0) publishes the five IMRS/HSE climate hazards as
hazard indices with one labelled exposure component (cropland share
in the precipitation-regime hazard); the full exposure/vulnerability
(baseline + SSP2-4.5/SSP5-8.5 where open data exists; SSP1-2.6 gap stated);
the full adaptation rating lives on Ochiq Tuman. Plates X–XIII (v0.7.0)
add CHELSA January/July climate normals 1981–2010, G3P groundwater
storage anomaly as national context (no district values), solar/wind
potential, and Köppen/ecoregion names. See
[`docs/CLIMATE_HAZARDS.md`](docs/CLIMATE_HAZARDS.md) and
[`docs/IMRS_PLATES_V07.md`](docs/IMRS_PLATES_V07.md). Nothing is announced.
Repository setup steps are in [`docs/REPO_SETUP.md`](docs/REPO_SETUP.md).

## What is registered

**Which registry is canonical?** `data/indicator_registry.json` is the canonical catalogue — every indicator, every status (carry-over, published, candidate, gap), with definitions and licences. `data/registry.json` is the published site view derived from it (carry-over + published only) that the front end renders. `data/water_phase1_hooks.json` is only an integration-status manifest and carries no values. If metadata conflict, the canonical catalogue wins; for values, the series/dataset files win. The checker asserts the three agree.

Every indicator carries its source, unit, spatial-support class, coverage,
licence, update path, status, and five-language labels and definitions
(Özbekça Latin, Ўзбекча Cyrillic, Qaraqalpaqsha, Русский, English).

- **12 ecological carry-over series** from Ochiq Tuman's environment
  theme (housing amenities and drinking-water provision removed by the
  scope rule): vegetation cover and change, summer land-surface
  temperature (population-weighted), built-up share and climatic water
  deficit (district-aggregated grid); pollutants released, protected
  areas, forest area and three waste series (regional context); total
  water withdrawal (national context).
- **7 Phase 1 water series, published** (`docs/WATER.md`; drinking-water
  provision was removed by the scope rule and lives on Ochiq Tuman):
  ever-water share 1984–2024
  and permanent-water share 2022–2024 by district group (JRC Global Surface
  Water v1.5); baseline water stress score (WRI Aqueduct 4.0, modelled
  basin, allocated by area); water withdrawal by sector (national only,
  unlisted residual and energy memo item flagged); two published Aral Sea
  area series kept separate (Kravtsova 2005; Chang et al. 2025) and the
  GSW Aral+delta window exposed-bed proxy (window, not sea-only).
- **Later candidates and documented gaps** with status: reservoir/lake
  change, water depletion/variability, irrigated area; groundwater and
  river flow are gaps.

Of the 111 published series, 63 appear in a district profile and 48 in
the data centre / plates / Aral / region context only. Almost all are
aggregated grid, modelled basin, representative-point, regional,
national or Aral-window context, labelled as such wherever they
appear; district-measured official series live mainly on Ochiq Tuman. Missing values stay missing, never zero; regional
and national values are never presented as district values.

## Documentation

- [`docs/ROADMAP.md`](docs/ROADMAP.md) — phases 0–8, from foundations and
  water/Aral to release.
- [`docs/METHODS.md`](docs/METHODS.md) — spatial-support classes, the
  admission test, scope decisions, licence/source-terms table.
- [`docs/GAPS.md`](docs/GAPS.md) — what is not published and why,
  including the air-temperature / PM2.5 exclusion.
- [`docs/ORTHOGRAPHY.md`](docs/ORTHOGRAPHY.md) — Uzbek Latin spelling
  (Law ZRU-1184: Ö/Ğ/Ş/Ç, tutuq ʼ), what was converted, the documented
  exceptions, and old+new search normalisation.
- [`docs/REPO_SETUP.md`](docs/REPO_SETUP.md) — exact manual steps to create
  the repository and enable GitHub Pages.
- [`version.json`](version.json) — version, counts, limitations.
- [`CITATION.cff`](CITATION.cff) — how to cite.

## Languages and limitations

Five languages from launch. Uzbek Latin uses the new orthography of
Law ZRU-1184 (Ö/Ğ/Ş/Ç, tutuq ʼ; see `docs/ORTHOGRAPHY.md`); search
accepts old and new spellings. Karakalpak labels and definitions are drafts
pending native review (the Karakalpak subtitle above included), and
Karakalpak district names are not yet sourced — they fall back to Uzbek
Latin and are never invented. District boundaries are candidate research
geometry (OpenStreetMap `admin_level=6` + HDX COD-AB gap assignment, an
ODbL derivative), not official boundaries; grid-aggregated series use 205
district groups with Namangan city + district combined.

## Licence

Code: MIT ([`LICENSE`](LICENSE)). Data compilation: CC BY 4.0 **with
carve-outs** — UNEP digitised tables are non-commercial educational
only, IMRS/CAREC transcribed notes are not licensed for reuse (and are
not deployed), Global Solar Atlas data carries its mandatory
dispute-resolution clause, boundary geometry is ODbL, and underlying
sources keep their own terms — see [`LICENSE-DATA.md`](LICENSE-DATA.md) and the per-indicator `licence`
field in the registry. Cite the project as in `CITATION.cff`, and cite the
underlying source of each figure with its year, unit and spatial-support
class.

Corrections via GitHub issues.
