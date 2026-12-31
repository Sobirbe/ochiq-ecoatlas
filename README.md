# Ochiq EcoAtlas

Renamed from **Ochiq Iqlim** on 23 December 2026; repository and site moved to `ochiq-ecoatlas` (GitHub redirects the old repository URL).

**Özbekiston tumanlari va hududlarining atrof-muhit va iqlimi**
**Ўзбекистон туманлари ва ҳудудларининг атроф-муҳити ва иқлими**
**Ózbekstan rayonları hám aymaqlarınıń qorshaǵan ortalıǵı hám klimatı**
**Окружающая среда и климат районов и регионов Узбекистана**
**Environment and climate of Uzbekistan's districts and regions**

A dedicated environmental and climate observatory for the districts and
regions of Uzbekistan: water and the Aral Sea, land and vegetation, air
(including PM2.5 as an ecological indicator), drought and dust — at district and region level, in five languages, with
every figure carrying its source, year and honest geography.

Sister site to [Ochiq Tuman](https://sobirbe.github.io/ochiq-tuman/)
(district data observatory) and Ochiq Mahalla. Scope (narrowed
2026-12-26): **ecological indicators only** (see `scope_class` in
the registry: 70 ecological, 5 allowed context) **and allowed
context only: temperature, population, territory area**. All
pressure/resource series, water withdrawal and Plate XII solar/wind
were removed from the site that day (files retained in the
repository, not deployed). Temperature is allowed context (live
Open-Meteo tile, land-surface temperature always labelled "surface
temperature — not air temperature", CHELSA/ERA5 normals); PM2.5 is
included as ecological. Housing amenities (sewage/gas/hot
water/heating) and drinking-water provision are socio-economic and
live on Ochiq Tuman; their data files were deleted from this
repository on 2026-12-25.

Status: **version 2.1.1**, live at
https://sobirbe.github.io/ochiq-ecoatlas/ — 75 series (42 shown in a
district profile; 33 in the data centre / plates / Aral / region context
only), atlas plates I–XII, plus a Rankings page (best/worst 10 and full sortable ranking by indicator across 205 district groups). Version 0.9.4 (2026-12-26) removes per-indicator source names (period/year + unit beside figures; full citations once in Data About/Sources). Version 0.9.3 (2026-12-26) adds benchmark A+B: state/trend/confidence/freshness chips, why/how-to-read, independent disclaimer, compare tray, one-page printable district card and table twins with CSV for maps. Version 0.9.2 (2026-12-26) adds rankings; version 0.9.1 (2026-12-26) is a citations release: full citation/reference repetition is removed from every district, profile, plate, static and report page — each figure shows only its short source and period, linked to the full citation, licence and URLs rendered once in the Data page About/Sources section (`data.html#sources`, per series `data.html#src-<id>`); denominator and caveat notes stay visible beside the figures, and downloads retain the full attribution (registry, series JSON, `environment.csv`, evidence CSV, UNEP provenance). Version 0.9.0 is an optimisation release
(2026-12-26, "remove anything unnecessary"): 15 series removed from
the site (10 data-only per-crop shares, built-volume total, hydropower
plant count, three regional waste series), then all pressure series
removed by owner decision (21 more: cropland/built/emissions/
hydropower/solar/wind, water withdrawal, Plate XII; files retained in
the repository for provenance, not deployed — see `docs/GAPS.md`), static
district pages rebuilt with Douglas–Peucker-simplified locator paths
(166 MB → about 68 MB for 1,030 pages), data centre loads only the
registry, plates fetch in parallel, and hazards/Aqueduct use slim
runtime JSON (full files stay as downloads). The ecological core —
plates I–XII, analytical report, static pages, neighbour
interactivity, five languages — is preserved. Version 0.8.3 made
neighbouring districts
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
the full adaptation rating lives on Ochiq Tuman. Plates X–XII (v0.7.0,
renumbered 2026-12-26) add CHELSA January/July climate normals
1981–2010, G3P groundwater storage anomaly as national context (no
district values), and Köppen/ecoregion names. See
[`docs/CLIMATE_HAZARDS.md`](docs/CLIMATE_HAZARDS.md) and
[`docs/IMRS_PLATES_V07.md`](docs/IMRS_PLATES_V07.md). Nothing is announced.
Repository setup steps are in [`docs/REPO_SETUP.md`](docs/REPO_SETUP.md).

Authorship and rights: Sobir Shukurov is the author, editor and
project owner (ORCID 0000-0002-2561-3589). The site's
[Authorship & rights](https://sobirbe.github.io/ochiq-ecoatlas/authorship.html)
page states editorial responsibility, the independent-project
position, the licence split and third-party carve-outs. Version
1.1.1 (2026-12-29) adds that page in five languages; data and
licence grants are unchanged.

Version 1.2.0 (2026-12-29) adds a discreet UNEP companion page
(`unep.html`, linked from the Plates contents, the homepage Plates
task and Data Sources; no new top navigation): the 14 deployed
digitised tables from UNEP *Atlas of Environmental Change —
Republic of Uzbekistan* (2025) in six ecological chapters and five
languages, with original synthesis, per-table geography, period,
unit, caveats/quality markers and CSV downloads. The tables are
reproduced for educational/non-commercial purposes with
acknowledgement only — not CC BY, not a UNEP publication, no
endorsement, commercial use requires UNEP permission, underlying
terms remain, and no photographs, maps or artwork are reproduced.
For ecological scope the Table 9 irrigated-share column and the
Table 10 built-up class are omitted from display (the faithful
CSVs retain them); Tables 5 and 7 remain repository-only and
undeployed. Values stay at region/country/basin/city/named-area
level and are not added to the registry, profiles, rankings or
report except as labelled level 2/3 containing-system context in
the v1.4.0 district report; the 75 series are unchanged.

Version 2.1.1 (2026-12-31) — corrected evidence ratings and a warning on
PM2.5 trends.

Version 2.1.0 (2026-12-31) — report builder (Word, PDF, Excel) and several
territories at once on the Data page.

Version 2.0.2 (2026-12-31) — theme tabs, lasting comparison panel and trend
statistics in profiles, faster loading, documented source dates.

Version 2.0.1 (2026-12-31) — place search in all languages and spellings,
map download as PNG and SVG, unused version 1 code removed.

Version 2.0.0 (2026-12-30) — new interface with five destinations
(Overview, Atlas, Territories, Data, About), comparison, data
selection and export; see `CHANGELOG.md`. The code is in
`assets/v2/`; plates, rankings, analysis, Aral, UNEP, authorship and
the report still render from `assets/app.js`. Links from 1.x redirect.

Version 1.5.0 (2026-12-29) — Corrected map scales, PM2.5 exposure and population weights, Namangan aggregation, ranking labels and CSV filters, hotspot methods and spatial exclusions. No observation values changed.

Version 1.4.0 (2026-12-29) is the detailed district ecological
report: all 75 series in seven themes under three labelled
evidence levels (1 district, 2 containing region/basin/
ecoregion/named place, 3 national — levels 2/3 never a district
measurement, never allocated), per-district evidence counts,
UNEP (2025) context rows on exact region match only,
cross-boundary neighbours and shared ecoregion, risks/assets,
dynamic data gaps and an evidence CSV with `evidence_level`.
It adds an About page (`about.html`, five languages) with the
update policy (annual 20, periodic 13, static 13, normal 11,
scenario 11, historical 7; the Monday monitor is read-only and
its run #6 on 2026-12-28 failed, not green yet), passport and
catalogue cadence/trigger/reference-period/status, and fixes
the rankings deterioration comparator, three HighResMIP
2031–2050 RCP8.5-like labels, a dead World Bank catalogue URL
and transient-5xx handling in the source checker. No series
values changed.

Version 1.3.0 (2026-12-29) is benchmark Phase C: series passports
in Data only (`data.html#src-<id>`; five-language definition and
field labels, normalised coverage, public-safe method, evidence
quality, precision, limitations, source/licence verbatim,
not-recorded nulls, JSON+CSV downloads with bytes/SHA-256,
copy-ready citation), Data search with theme/geography filters, a
versioned static catalogue (`data/catalogue.json`, schema 1) with
`data/release_history.json` and tidy per-series CSVs for all 75
series (missing blank, never zero; Namangan combined not split),
bookmarkable landing/rankings/plates/profile/Data state,
table-twin/ranking-map/compare-median correctness fixes,
self-contained SVG/PNG export and print footer, guided bundles on
Plates, an SDG/Rio/NDC-NAP context crosswalk in Data About (not
official reporting; land-degradation 15.3.1 modelled, not
official), a discreet homepage UNEP companion link, and Plate IX
component coverage with leave-one-out sensitivity. No new series;
scope stays 70 ecological + 5 context.

## What is registered

**Which registry is canonical?** `data/indicator_registry.json` is the canonical catalogue — every indicator, every status (carry-over, published, candidate, gap), with definitions and licences. `data/registry.json` is the published site view derived from it (carry-over + published only) that the front end renders. `data/water_phase1_hooks.json` is a repo-only integration-status record (not deployed since v0.9.0) and carries no values. If metadata conflict, the canonical catalogue wins; for values, the series/dataset files win. The checker asserts the three agree.

Every indicator carries its source, unit, spatial-support class, coverage,
licence, update path, status, and five-language labels and definitions
(Özbekça Latin, Ўзбекча Cyrillic, Qaraqalpaqsha, Русский, English).

- **6 ecological carry-over series** from Ochiq Tuman's environment
  theme (housing amenities, drinking-water provision, built-up share,
  pollutants and total withdrawal removed by the scope rule; three
  regional waste series removed in the v0.9.0 optimisation):
  vegetation cover and change, summer land-surface temperature
  (population-weighted) and climatic water deficit
  (district-aggregated grid); protected areas and forest area
  (regional context).
- **6 Phase 1 water series, published** (`docs/WATER.md`; drinking-water
  provision and water withdrawal were removed by the scope rule):
  ever-water share 1984–2024
  and permanent-water share 2022–2024 by district group (JRC Global Surface
  Water v1.5); baseline water stress score (WRI Aqueduct 4.0, modelled
  basin, allocated by area); two published Aral Sea
  area series kept separate (Kravtsova 2005; Chang et al. 2025) and the
  GSW Aral+delta window exposed-bed proxy (window, not sea-only).
- **Later candidates and documented gaps** with status: reservoir/lake
  change, water depletion/variability, irrigated area; groundwater and
  river flow are gaps.

Of the 75 published series, 42 appear in a district profile and 33 in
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
pending native review. The [regional statistics office](https://qrstat.uz/kk/haqida-2/hududiy-boshqarmalar)
and its [district table](https://qrstat.uz/kk/malimleme-x-zmeti/qo-mita-yangiliklar/15862-den-sawliqti-saqlaw-ham-socialliq-xizmetler-korsetiw-tarawinda-i-karxanalar-sani-2)
supply the Karakalpak names for Karakalpakstan and its 17 districts and
cities. Other places retain the Uzbek Latin fallback. District boundaries are candidate research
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
field in the registry. Cite Sobir Shukurov as in `CITATION.cff`, and cite the
underlying source of each figure by its short source and period
(full citation, licence and URLs once in the Data page
About/Sources section and in the registry downloads).

Corrections via GitHub issues.
