# Methods — Ochiq EcoAtlas

How a figure earns its place here, what its geography badge means, and under
what terms the underlying data may be reused.

**Which registry is canonical?** `data/indicator_registry.json` is the canonical catalogue — every indicator, every status (carry-over, published, candidate, gap), with definitions and licences. `data/registry.json` is the published site view derived from it (carry-over + published only) that the front end renders. `data/water_phase1_hooks.json` is only an integration-status manifest and carries no values. If metadata conflict, the canonical catalogue wins; for values, the series/dataset files win. The checker asserts the three agree.

The canonical catalogue is the machine-readable version of this document:
every indicator carries its source, unit, spatial-support class, coverage,
licence and update path there first, before any page shows it.

## Scope decisions (23 December 2026)

- **Name:** Ochiq EcoAtlas — environment and climate of Uzbekistan's districts
  and regions. Sister site to Ochiq Tuman and Ochiq Mahalla.
- **Land-surface temperature (LST) is in scope.** It is a surface
  temperature, not air temperature, and is always labelled
  "surface temperature — not air temperature" wherever it appears.
  Heat-exposure derivatives (population in high-LST areas, urban
  heat-island intensity) may follow in Phase 4.
- **Air temperature is excluded.** Current temperature stays a headline on
  Ochiq Tuman; Ochiq EcoAtlas links to it and never duplicates it.
  Air-temperature series (normals, anomalies, degree-days, heatwave days)
  are excluded even where gridded sources would make them easy to build.
- **PM2.5 is excluded.** Current PM2.5 and the 2015–2024
  population-weighted PM2.5 exposure series stay on Ochiq Tuman, linked,
  never duplicated. Other air pollutants (PM10, NO₂, SO₂, O₃, CO, dust,
  aerosol optical depth) remain candidates for Phase 3.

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
2026-12-23 and its 8 series carry status `published` (see `docs/WATER.md`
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
7. No scope conflict: air temperature and PM2.5 are excluded by decision,
   however easy a source makes them.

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
| CAMS via Open-Meteo | CAMS CC BY 4.0; Open-Meteo free tier non-commercial, attribution | Phase 3 live pollutants/dust. The site is non-commercial; revisit if that changes. |
| ERA5 / ERA5-Land | CC BY 4.0 (since July 2025); CDS account required | Phase 4 candidates. Air-temperature fields remain excluded by scope decision. |
| SPEIbase | ODbL (share-alike) | Phase 4 drought index: isolate this layer so share-alike does not contaminate the CC BY compilation; attribute and keep it separable in downloads. |
| EDGAR (JRC) | EU reuse with attribution (verify current terms at build) | Phase 5; national totals downscaled by proxies — label hard. |
| WDPA protected-area polygons | Terms to verify before any redistribution | Do not publish district shares until redistribution terms are confirmed. |
| Uzhydromet station data (air, climate, river gauges) | No reuse terms published | Documented gap (`docs/GAPS.md`). Negotiate; do not scrape. |
| NASA FIRMS / Black Marble / MODIS | NASA open science; FIRMS API key for the API | Phase 7 fire detections; night lights Phase 2 candidate. |

Attribution format and the CC BY / ODbL boundary are spelled out in
`LICENSE-DATA.md`. When in doubt, the registry `licence` field for the
specific indicator wins over this summary.

## Languages

Five from launch: O‘zbekcha (Latin), Ўзбекча (Cyrillic), Qaraqalpaqsha,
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

Hazard-only percentile-rank composites (0-100) for the five IMRS/HSE
Atlas climate risks; exposure/vulnerability and the adaptation
rating stay on Ochiq Tuman. Scenario views only where open data
exists (SSP2-4.5/SSP5-8.5 for precipitation regime and heat;
SSP1-2.6 not published, never interpolated; glacier/dust/flood
baseline-current only). Temperature enters as hazard/context under
the ecological-only scope rule. Full method, per-hazard
computed/cited/gap account and ensemble/baseline differences vs the
book: `docs/CLIMATE_HAZARDS.md`. The canonical registry remains
`data/indicator_registry.json`; hazard indices are a derived plate
dataset (`data/climate_hazards.json`), not registered series.
