# Methods — Ochiq EcoAtlas

How a figure earns its place here, what its geography badge means, and under
what terms the underlying data may be reused.

**Which registry is canonical?** `data/indicator_registry.json` is the canonical catalogue — every indicator, every status (carry-over, published, candidate, gap), with definitions and licences. `data/registry.json` is the published site view derived from it (carry-over + published only) that the front end renders. `data/water_phase1_hooks.json` is a repo-only integration-status record (not deployed since v0.9.0) and carries no values. If metadata conflict, the canonical catalogue wins; for values, the series/dataset files win. The checker asserts the three agree.

The canonical catalogue is the machine-readable version of this document:
every indicator carries its source, unit, spatial-support class, coverage,
licence and update path there first, before any page shows it.

## Scope decisions (23 December 2026, narrowed 26 December 2026)

**Rule: ecological indicators only, plus allowed context only
(temperature, population, territory area).** Every published series
carries a `scope_class` in both registries: `ecological` (70),
`allowed_context` (5 — population, area, temperature series). All
16 `pressure_or_resource_context` series (cropland shares,
hydropower capacity, built share/volume density, pollutant
emissions, solar/wind potential), both water-withdrawal series and
the 3 CMIP6 summer-wind series of former Plate XII were removed
from the site on 2026-12-26 (`removed_scope`; files retained in the
repository, not staged). Former Plate XIII (climate zones) is now
Plate XII; plates run I–XII.
Housing amenities (sewage/gas/hot water/heating) and drinking-water
provision are socio-economic, live on Ochiq Tuman, and their data
files were deleted from this repository on 2026-12-25; the registry
keeps them as `removed_scope` records.

- **Name:** Ochiq EcoAtlas — environment and climate of Uzbekistan's districts
  and regions. Sister site to Ochiq Tuman and Ochiq Mahalla.
- **Land-surface temperature (LST) is in scope.** It is a surface
  temperature, not air temperature, and is always labelled
  "surface temperature — not air temperature" wherever it appears.
  Heat-exposure derivatives (population in high-LST areas, urban
  heat-island intensity) may follow in Phase 4.
- **Temperature is allowed context.** Live temperature (Open-Meteo
  representative point, credited on the profile), land-surface
  temperature, and CHELSA/ERA5 temperature normals are published as
  context, labelled by kind (surface vs air, point vs district mean,
  baseline years). Current-weather headline tiles stay on Ochiq Tuman.
- **PM2.5 is included as ecological** (decision 2026-12-24):
  population-weighted exposure 2015–2024 (ACAG via Ochiq Mahalla) is
  published here and in the profile context strip; it is not
  comparable with current modelled PM2.5 and the two are never spliced.

## Spatial support — honest geography

Every figure carries one spatial-support class. The class is part of the
figure: it travels with the number into charts, downloads and reports, and
it decides what comparisons are allowed.

| Class | Meaning | Rules |
|---|---|---|
| `district_measured` | Official series published for each district / district-level city (206 units) | May be ranked and mapped by district. Placeholder all-zero years are dropped and documented, never shown as data. |
| `district_aggregated_grid` | Gridded or modelled data aggregated over district boundaries (205 groups; Namangan city + Namangan district combined, never split) | Labelled modelled/aggregated, with source resolution in the registry. Ranking is allowed only with the label attached; coarse fields (e.g. ~45 km CAMS, 0.5° SPEI) must not be ranked as if they were district measurements. |
| `district_aggregated_modelled_basin` | Modelled sub-basin values (WRI Aqueduct 4.0, HydroBASINS-6) allocated to district groups by area | Labelled modelled basin wherever the number travels; districts are **not ranked** on it (median with label only). |
| `aral_window_context` | GSW epoch metrics over the fixed Aral+delta window (57.0–62.5E, 43.2–47.0N) | Labelled window, never "Aral Sea area": delta water bodies are included. |
| `point_station` | A single station or reference-point value | Never a district mean. Shown as a point with its location named. |
| `feature_polygon` | An individual named feature (reservoir, lake) | Shown per feature, never converted into a district value. |
| `regional_context` | Published only at region level (14 regions) | Context for a district profile, never copied into districts, never used to rank districts. |
| `national_context` | Published only at national level, or a national atlas quantity (e.g. Aral Sea area) | Context only; no district or regional split is implied. |

Standing rules, inherited from Ochiq Tuman:

- Missing values stay missing, never zero. A district that fails a coverage
  gate (e.g. summer LST, published for 177 of 205 groups) shows
  "not published", not an estimate.
- Regional and national values are never substituted for district values.
- Modelled is labelled modelled; a forecast is never presented as an
  observation. Live/seasonal layers carry a freshness badge with their date.
- Stale layers are badged with their year/period (e.g. forest area ends
  2023; GSW ever-water is 1984–2024 and permanent water the 2022–2024
  epoch — ever-water is never presented as current water).
- District boundaries are candidate research geometry — OpenStreetMap
  `admin_level=6` tiling with HDX COD-AB gap assignment, an ODbL
  derivative — not official boundaries. Area/density derived from them
  inherit that status.
- One shared pipeline writes the environmental JSON for both Ochiq Tuman
  and Ochiq EcoAtlas; no figure is computed twice, and a checker fails if the
  two sites' values for a shared indicator diverge.

## Admission test

An indicator is published only when all of the following hold; until then it
sits in the canonical registry as `candidate_phase_1`, `candidate_later`,
`watch` or `gap`, with its status stated. Phase 1 water passed this test on
2026-12-23 and its 6 remaining series carry status `published` (see `docs/WATER.md`
for the warnings that travel with each figure).

1. District granularity, or an honest spatial-support class from the table
   above that the presentation can actually carry.
2. Identifiable source, with reuse terms verified and recorded in the
   registry `licence` field (see licence table below). "No terms published"
   means negotiate first — never scrape silently.
3. Definition and unit stated; for official series, whether the source's
   own methodological definition has been reproduced is stated in
   `definition_status`.
4. Coverage stated: units with data, years, known placeholder years,
   coverage gates.
5. An update path: who/what refreshes it, at what cadence, and what happens
   when the source stops (badge the last year, do not extrapolate).
6. Five-language labels and definitions, or a marked translation gap.
   Karakalpak strings are drafts pending native review; Karakalpak district
   names are unsourced (0/206), fall back to Uzbek Latin, and are never
   invented.
7. No scope conflict: ecological, or allowed context
   (temperature/population/area) only; pressure/resource and
   socio-economic series do not belong on this site.

Data changes never merge without explicit approval; each phase is
registry-first, then data, then presentation, and is verified on the live
site before it is reported done.

## Licences and source terms

Code is MIT (`LICENSE`). The Ochiq EcoAtlas data compilation is CC BY 4.0
(`LICENSE-DATA.md`). Underlying sources keep their own terms; the registry
records the terms per indicator. Summary:

| Source | Terms | Notes |
|---|---|---|
| Boundary GeoJSON (OSM + HDX COD-AB) | ODbL 1.0 derivative (HDX COD-AB CC BY-IGO component) | Share-alike applies to the boundary database itself, not to indicator values aggregated over it; attribution required. Candidate geometry, not official. |
| SIAT / stat.uz official aggregates | Reusable with attribution | Official series reproduced unmodified except documented placeholder-year exclusions. |
| Ochiq Mahalla layers (Sentinel-2, Landsat, GHSL, TerraClimate via mahalla aggregation) | CC BY 4.0 (compilation); provider terms underneath | Copernicus Sentinel data free with attribution; Landsat/NASA open; GHSL open with attribution; TerraClimate CC0/CC BY depending on version — record the version used. |
| JRC Global Surface Water | Free, no restriction; cite EC JRC/Google | Phase 1 surface-water and Aral indicators. |
| WRI Aqueduct 4.0 | CC BY 4.0 | Basin-level modelled water risk; attribution and modelled label required. |
| ESA WorldCover | CC BY 4.0 | 2020/2021 only, discontinued; CLMS successor watch (Phase 2). |
| CAMS/ERA5 via Open-Meteo | CC BY 4.0 data licence; Copernicus/ECMWF attribution; free API non-commercial terms | Credit link to open-meteo.com on the site (footer + temperature tile). The site is non-commercial; revisit if that changes. |
| ERA5 / ERA5-Land | CC BY 4.0 (since July 2025) | Temperature/precipitation/ET0/soil-moisture representative-point series published, labelled point values. |
| UNEP Atlas of Environmental Change — Uzbekistan (2025), digitised tables in `data/atlas/` | Non-commercial educational reuse with acknowledgement; commercial use needs UNEP permission; stock photos excluded | **Carve-out from the CC BY compilation** (see LICENSE-DATA.md). Attribution on the companion page (`unep.html`), plates page and data centre. |
| IMRS/HSE Atlas (2026) and CAREC material | No reuse licence stated in the book; transcription with attribution is not a licence | Book structure/components cited; only licence-clear recomputed data published. Transcribed notes (`docs/IMRS_*.md`) are internal, not deployed, not licensed for reuse. |
| Global Solar Atlas 2.2 (Solargis / World Bank ESMAP) | CC BY 4.0 **with mandatory addition** (WIPO mediation, then UNCITRAL arbitration at licensor seat) | Solar series removed from the site 2026-12-26; terms retained here for the repo-only files. No endorsement implied. |
| SPEIbase | ODbL (share-alike) | Phase 4 drought index: isolate this layer so share-alike does not contaminate the CC BY compilation; attribute and keep it separable in downloads. |
| EDGAR (JRC) | EU reuse with attribution (verify current terms at build) | Phase 5; national totals downscaled by proxies — label hard. |
| WDPA protected-area polygons | Terms to verify before any redistribution | Do not publish district shares until redistribution terms are confirmed. |
| Uzhydromet station data (air, climate, river gauges) | No reuse terms published | Documented gap (`docs/GAPS.md`). Negotiate; do not scrape. |
| NASA FIRMS / Black Marble / MODIS | NASA open science; FIRMS API key for the API | Phase 7 fire detections; night lights Phase 2 candidate. |

Attribution format and the CC BY / ODbL boundary are spelled out in
`LICENSE-DATA.md`. When in doubt, the registry `licence` field for the
specific indicator wins over this summary.

## Languages

Five from launch: Özbekça (Latin), Ўзбекча (Cyrillic), Qaraqalpaqsha,
Русский, English. Registry language keys are `uz-Latn`, `uz-Cyrl`, `kaa`,
`ru`, `en`. Environmental vocabulary (dust storm, water deficit, land
degradation, surface water) goes into the shared glossary with native
review pending, Karakalpak first. Uncertain terms are flagged in
`translation_status`, never silently presented as reviewed.

## Corrections

Corrections via GitHub issues on the project repository. A correction that
changes a published value is a data change: it is documented in the
registry (calculation/coverage notes) and never merged without approval.


## Plate IX hazard indices (v0.6.0)

Percentile-rank composites (0-100) for the five IMRS/HSE Atlas
climate risks. Mostly hazard components, with one labelled exposure
component: cropland share in the precipitation-regime hazard (what
the hazard falls on, not the hazard itself). The full
exposure/vulnerability adaptation rating stays on Ochiq Tuman. Scenario views only where open data
exists (SSP2-4.5/SSP5-8.5 for precipitation regime and heat;
SSP1-2.6 not published, never interpolated; glacier/dust/flood
baseline-current only). Temperature enters as hazard/context under
the ecological-only scope rule. Full method, per-hazard
computed/cited/gap account and ensemble/baseline differences vs the
book: `docs/CLIMATE_HAZARDS.md`. The canonical registry remains
`data/indicator_registry.json`; hazard indices are a derived plate
dataset (`data/climate_hazards.json`), not registered series.

## Runtime files (v0.9.0 optimisation)

The front end fetches slim runtime copies —
`data/climate_hazards_runtime.json` (only `hazards[].views[].values`)
and `data/aqueduct_runtime.json` (map group + the three fields the
profile card shows) — generated from the full files by
`scripts/build_slim_runtime.py` and committed so local dev without
staging works. The full `climate_hazards.json` and
`aqueduct_district_water_stress.json`/`.csv` stay staged as
downloads; the checker verifies the slim values are identical to
the full files. Regenerate after rebuilding either full file, then
regenerate `data/manifest.json` (`scripts/build_manifest.py`).
Static district locator paths are Douglas–Peucker-simplified in
panel units (nation 0.75, region 0.75, district 0.5) with integer
coordinates; tiny rings that would collapse fall back to the full
rounded ring.

## Citations (v0.9.1)

Full citation/reference text is not repeated on district, profile,
plate, static or report pages. Beside every figure the site shows
only `source_short` + period (registry field, both registries,
checker-guarded), discreetly linked to `data.html#src-<id>`, plus the
geography badge, the unit denominator and the visible `note_key`
caveat where one applies. The full source, licence and `source_urls`
for all 75 series render once in the Data page About/Sources section
(`data.html#about`, `data.html#sources`), together with the
site-level attributions preserved in full there: UNEP (2025)
non-commercial educational acknowledgement, OpenStreetMap
contributors + HDX COD-AB boundary geometry under ODbL 1.0,
Open-Meteo (Copernicus/ECMWF, CC BY 4.0) and the IMRS/HSE Atlas
(2026) structure note. The footer carries only those short credits
plus a discreet Sources link. Downloads retain the full attribution:
`registry.json` and `indicator_registry.json` carry
`source`/`source_short`/`licence`/`source_urls`, every series JSON
carries the same fields, `environment.csv` has
`source_short`/`source`/`licence` columns, the report evidence CSV
keeps the full source, and the UNEP tables keep
`data/atlas/provenance.json`. CC BY/CC0 and other licence-required
attribution is therefore preserved in full in About/Sources and in
every download; only the on-page repetition was removed.

## Rankings (v0.9.2)

`rankings.html` ranks the 205 boundary groups (206 units; Namangan
city+district combined, population summed across the group) for the
40 district-level numeric series that are not `rankable: false`.
Regional/national/Aral context, modelled-basin, coarse NEX-grid,
representative-point and categorical series are excluded. Rank 1 is
the best value for normative indicators and the highest value for
neutral climate/context/land-cover indicators, labelled
highest/lowest rather than best/worst. Competition ranking: ties
share a rank, the next rank skips, and ties at the top/bottom-10 cut
are shown in full. Missing values are excluded and counted, never
zero. Region filtering keeps national ranks. Each ranking shows the
short source and period; full citations remain in Data
About/Sources.

## Benchmark A+B (v0.9.3)

State chip is the district percentile fifth among published units,
not a grade. Trend is shown only from at least three comparable
numeric years in the same series (first-to-last change); otherwise
"insufficient series". Confidence follows spatial support and
quality flag (point/modelled-basin/regional/national = low).
Freshness follows the series period, with static normals/baselines
and modelled futures labelled. Compare tray medians use neighbour
districts sharing boundary vertices, region districts and all
districts; added districts are URL state (`?compare=`). Table twins
repeat the exact map values with extremes, no-data count and CSV.


## UNEP companion tables (v1.2.0)

`unep.html` (lazy `assets/unep.js`) presents the 14 deployed
digitised tables from UNEP *Atlas of Environmental Change —
Republic of Uzbekistan* (2025) in six ecological chapters and five
languages, with original synthesis written for the page (no
wholesale prose, photographs, maps or artwork reproduced). The
full UNEP acknowledgement appears once on the page; each table
carries a short "UNEP (2025), Table N" credit, and the full
citation stays in Data Sources and `data/atlas/provenance.json`.
Reproduction is educational/non-commercial with acknowledgement
only: the tables are not CC BY, Ochiq EcoAtlas is not a UNEP
publication and no endorsement is implied, commercial use requires
prior written UNEP permission, and underlying-data terms remain.
Method: values are shown as printed at region/country/basin/city/
named-area level (never district, never added to the registry,
profiles, rankings or report); missing/dash stays missing, printed
zero stays zero, modelled/forecast/historical values are labelled,
and source errors are preserved with translated caveats and row
markers rather than corrected or renormalised. For ecological
scope, the Table 9 irrigated-share column and the Table 10
built-up class are omitted from display while the faithful CSV
downloads retain them; Tables 5 (built-up) and 7 (withdrawal)
remain repository-only and undeployed. Names are translated or
transliterated for reading (region names reuse
`data/district_names.json`, Karakalpak falling back to Uzbek Latin
and never invented); CSVs retain the printed Russian names and
full quality-flag text.

## Series passports and catalogue (v1.3.0)

Full citations live once in Data, as a passport under
`data.html#src-<id>` per series: five-language definition, unit /
direction / scope, spatial support, period and dataset type,
normalised coverage in the series' own geography (a regional
series is 13/14 regions, never 0/206 districts), public-safe
method (internal document references excluded), caveat, evidence
quality and dimensions, precision, limitations, source and
licence verbatim, source version / publication / retrieval /
last-checked shown "not recorded" when null (never invented),
update frequency/path, and JSON+CSV downloads with bytes and
SHA-256. `scripts/build_catalogue.py` generates the versioned
static catalogue `data/catalogue.json` (schema 1) and tidy
per-series CSVs `data/series/<id>.csv` for all 75 series
(missing = blank value with `value_status=missing`, never zero;
true zeros kept; categorical text in `value_text`; the combined
Namangan group never split). The catalogue records the candidate
boundary geometry SHA-256 snapshot (vintage date not recorded)
and licence carve-outs, including the UNEP tables as
educational/non-commercial only, not CC BY. `trend_eligible` is
derived from actual series-file years (at least three comparable
numeric years, not scenario/normal/static/categorical;
groundwater held for sparse annual means).

## Version 1.5.0 — analytical conventions

The homepage and Analysis use the same 205 geographical groups.
Population totals are summed within groups before calculating changes or
weights, requiring both Namangan observations. Individual district reports
retain their own population. A regional median counts the combined group once.
National PM2.5 uses annual district estimates and population from the same
year. For a period or an unavailable weight year, population is dated
separately and uses the latest available population snapshot. This estimates
residents of areas over a threshold, not individual exposure.

Analysis uses the unrounded 75th percentile by default. The threshold
comparison is strict. Relative hotspots use P75 (higher is worse) or P25
(lower is worse). Absolute mode uses only annual PM2.5 above 5 µg/m³.
Mixed mode combines that rule with relative rules. Experimental land
degradation is opt-in and descriptive only. The exact input variant,
raster band and denominator remain unverified.

The spatial graph approximates neighbours using at least two shared
vertices rounded to 0.001 degrees. It has not been validated as exact
queen contiguity. Groups lacking an observed neighbour are excluded
before centring, permutations, local tests and Gi*. Global Moran uses
999 permutations and local Moran uses 199 with BH adjustment. Gi* counts
are exploratory, with unadjusted |z| > 1.96.

## Evidence quality ratings (corrected in v2.1.1)

`scripts/enrich_registry.py` scores eight dimensions per series (high 2,
medium 1, low 0): provenance, measurement method, spatial
representativeness, temporal completeness, spatial coverage, validation,
comparability and recency. A total of 12 or more is high, 6 to 11 medium,
below 6 low. The rating is separate from ranking eligibility and is not
a measured error.

- A source link counts for provenance only. Validation stays low until a
  documented check is recorded in `validation_record`; none is recorded.
- Modelled estimates, reanalysis, projections and Köppen classes score
  low on method. Satellite-derived shares score medium.
- Coverage is the share of the series' own geographies with a value.
- A published 30-year climate normal counts as complete in time.
- Land degradation is held at low: it is experimental and about 15
  percentage points above the share reported to the UNCCD.

This raised 9 ratings and lowered 23. No observation values changed.

PM2.5: the 2019-2020 rise in the source product is not confirmed by World
Bank data (docs/UPSTREAM_VERIFICATION.md). The site says so wherever a
range containing 2020 is shown as a trend.
