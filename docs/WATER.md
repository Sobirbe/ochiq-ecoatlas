# Ochiq EcoAtlas Phase 1 — Water data

Built 2026-12-23. **Update 2026-12-26:** scope is ecological only
(+ temperature/population/area context); drinking-water provision
lives on Ochiq Tuman and water withdrawal was removed from the site
(files retained in the repository, not deployed). The drinking/
withdrawal sections below are the historical build record.
Boundaries/names shared with Ochiq Tuman: 205 boundary groups / 206 SOATO
codes (`ochiq-tuman/data/boundary_source.geojson`, candidate not
official; Namangan city + Namangan district share one geometry and are
always reported combined, never split). No GitHub writes were made.

## Outputs

| File | Content | Geography label |
|---|---|---|
| `data/siat_drinking_water.csv/.json` | SIAT 2631 drinking-water provision, 2010–2025 | district_measured (+ region/national context rows) |
| `data/siat_water_withdrawal_national.csv/.json` | SIAT 3505–3513 withdrawal by sector, 2013–2025 | national_context only |
| `data/gsw_district_surface_water.csv/.json` | JRC GSW v1.5 occurrence/extent/seasonality/transitions per district group | district_aggregated_grid |
| `data/aral_gsw_window.csv/.json` | GSW epoch metrics, Aral+delta window | window, not sea-only |
| `data/aral_area_published.csv/.json` | Published Aral area series (2 methods) | sea, dated cuts |
| `data/aqueduct_district_water_stress.csv/.json` | WRI Aqueduct 4.0 baseline water stress per district group | district_aggregated_modelled_basin |

Scripts: `scripts/build_siat_water.py` (stdlib),
`build_gsw_surface_water.py`, `build_aqueduct_water_stress.py`
(rasterio/shapely/geopandas in `work/venv`), `build_aral_published.py`.
Download caches live in `work/` (GSW tiles, Aqueduct zip) and are not
deliverables.

## 1. SIAT water

Access pattern (as `ochiq-tuman/scripts/build_siat_environment.py`):
`GET https://api.siat.stat.uz/sdmx/{id}/table/download/?download_format=json`,
then the returned `file` JSON. Verified live 2026-12-23 for 2631 and
3505–3513. Licence: official aggregate statistics with attribution
(Ochiq Tuman data policy).

### Drinking-water provision (2631)

- Geography verified: 221 rows = 206 districts + 14 regions + 1 national,
  no duplicate codes, years 2010–2025, no missing cells, nothing >100%.
- Unit is **% of apartments (houses) at year end**, not population share
  and not water quality. SIAT methodology counts a centralised
  connection in the house or street network near the house (~15 m), a
  street standpipe, or delivery by motor transport (O'zsuvta'minot).
  Label must carry that definition; "access to safe drinking water"
  would overclaim.
- **Placeholder zeros:** 13 districts report exactly 0% in early years
  (13 districts 2010–2016, falling to 0 by 2022) — newly created
  districts/cities backfilled before they report (e.g. Kukdala 0%
  2010–2021, Yangikhayot and Tuprakkala 0% 2010–2020, Khiva city 0%
  2010–2017). Published `value_pct` is null for these; the reported 0
  is kept in `value_reported_pct` with flag
  `zero_placeholder_treated_missing`. No all-zero placeholder year.
- **2020 break:** district median falls 79.9% (2019) → 70.8% (2020) and
  districts at 100% collapse 37 → 2; some districts fall off a cliff
  (Qamashi 95.6% in 2019 → 10.8% in 2020, recovering only to 27.0% by
  2025). Treat 2010–2019 and 2020–2025 as not cleanly comparable;
  chart with a break marker, do not headline 2019→2020 change as real.
- Spot checks: Nukus city 97.6% (2025), Zangiota 91.6% (2025) with
  volatile history (98.4% in 2013, 78.1% in 2014), Qamashi 27.0% (2025).

### Water withdrawal by sector (3505–3513) — removed from site 2026-12-26

- Geography verified: **national row only** (1700) in every dataset,
  2013–2025, million m³, January–December, preparer Ministry of Water
  Resources. Never allocate to districts/regions.
- Reconciled hierarchy (arithmetic in JSON validation block): 3507
  (industrial/communal/technical) = 3509+3510+3511+3512+3513 exactly in
  2013–2021 and 2024. 3508 (total withdrawal for energy) is an
  overlapping memo item — it exceeds 3507 in several years and must
  never be added to it.
- Total 3505 exceeds irrigation + 3507 by an unlisted residual
  (~735 million m³ in 2018–2021, 2023–2024; 0 in 2022; −16 in 2025):
  a category is missing from the published split or the total is
  compiled separately. Shares of total are given per series; they will
  not sum to 100% — that is the data, flagged not adjusted.
- 2022 and 2025 break the component identity; 2025 "other" jumps
  401 → 2,229 million m³ while energy/industry fall. Reclassification
  or reporting break; SIAT methodology field is literally "x". Flag in
  any chart; do not headline 2024→2025 sector change.
- Headline-safe: irrigation share of total (89.3% in 2025:
  40,681 / 45,534 million m³) and total trend with the residual note.

## 2. JRC Global Surface Water

Version decision: the concept cited v1.4 (1984–2021). As of 2026-12-23
v1.5 (1984–2024) is the current release on the JRC download page, v1.4
is deprecated, its guessed Google-storage tile URLs return 404, and the
old `storage.googleapis.com/global-surface-water/downloads/` tiles are
v1.0 (1984–2015, Last-Modified 2016). We therefore used **v1.5** from
the official file listing linked by JRC (CloudFerro S3):
`download2024/Aggregated/VER1-5/{layer}/{layer}_{tile}_v1_5_2024.tif`.
Occurrence in v1.5 is also the corrected layer (v1.2–v1.4 occurrence
had a processing inconsistency). Licence: Copernicus, free without
restriction, acknowledgement "Source: EC JRC/Google", cite Pekel et al.
2016 (doi:10.1038/nature20584).

Tiles: 50E/60E/70E × 40N/50N (upper-left naming), layers occurrence,
extent, seasonality, transitions — 24 tiles, ~640 MB, cached in
`work/gsw/`. Resolution 0.00025° (~30 m). Periods: occurrence / extent /
transitions 1984–2024; seasonality is the 2022–2024 epoch (months of
water in a year, 12 = permanent). Method: pixel-centre zonal
statistics, spherical pixel areas by latitude, shares over rasterised
district area, no-data share reported per district.

Indicator reading (labels must travel with numbers):
- `ever_water_share_pct` — water detected at least once in 41 years;
  includes one-off floods. Not current water.
- `seasonality_permanent12_share_pct` — closest to current permanent
  water (2022–2024 epoch).
- `occurrence_weighted_water_km2` — expected water area in a typical
  observation.
- transitions first/last-year water — first vs last representative
  year classes, not 1984 vs 2024 snapshots.

Results: 205/205 groups, rasterised area 446,923 km², no-data share
0% in every district. National sums: ever-water 44,838 km²,
any-month water 2022–2024 13,501 km², permanent (12-month) 7,750 km².
District median ever-water share 2.87%, permanent share 0.28%.
Highest ever-water: Muynak 69.4% (former Aral bed), then Khorezm /
Fergana irrigation districts (Gurlan 61.7%, Buvayda 49.8%) — ever and
seasonal water there is largely flooded irrigated land (rice) at some
point in 41 years, not lakes; occurrence ≥50% for Gurlan is only
0.94%. Highest permanent share: Farish 22.4% (Aydar-Arnasay lakes).
Aral window: maximum extent 54,689 km², first-representative-year
water 47,471 km² (cf. Kravtsova 1984 total 47,400 km² — independent
agreement), last-representative-year 9,533 km², any-month 2022–2024
9,561 km², permanent 5,810 km², exposed-bed proxy 45,127 km²,
lost-permanent 34,428 km².

### Aral

Annual GSW YearlyHistory is **not** in the v1.5 tile download (Google
Earth Engine asset only; monthly-history tiles cover 2022–2024
fragments), and the JRC FTP archive was temporarily unavailable
(checked 2026-12-23, notice until 3–4 Jan). So no annual GSW shoreline
series is claimed. Instead:
- `aral_gsw_window` — GSW epoch metrics over a fixed window
  (57.0–62.5E, 43.2–47.0N). Includes Amu Darya delta water bodies:
  label window, never "Aral Sea area". Exposed-bed proxy = maximum
  extent 1984–2024 minus any-month water in 2022–2024, in-window.
- `aral_area_published` — two transcribed published series, kept
  separate (methods differ, overlap years disagree by ~1,000–1,200 km²,
  which is the honest uncertainty): Kravtsova 2005 shoreline
  interpretation, 15 cuts 1957–2003 (67,100 → 19,370 km²); Chang et al.
  2025 Landsat-7 extraction, 2000–2019 (25,722.76 → 7,168.68 km², North
  growing 2,888 → 3,426 km²). Do not splice into one line without
  showing both.
- Next step for a true annual series: GEE export of
  `JRC/GSW1_4/YearlyHistory` merged with v1.5 YearlyHistory 2016–2021
  and 2022–2024 assets (per JRC merge note), or JRC FTP when back.
  Pipeline script is ready to consume yearly tiles the same way.

## 3. WRI Aqueduct 4.0 baseline water stress

Download verified live: `https://files.wri.org/aqueduct/aqueduct-4-0-water-risk-data.zip`
(261,527,511 bytes, CC BY 4.0). File geodatabase, layer
`baseline_annual`, HydroBASINS level-6 sub-basins, baseline 1979–2019
modelled (PCR-GLOBWB 2). `bws_raw` = withdrawals / available renewable
blue water; `bws_score` 0–5; `bws_cat` −1 arid/low use, 0 low (<10%),
1 low-medium, 2 medium-high, 3 high, 4 extremely high (>80%).

Method: exact district × sub-basin intersection, areas EPSG:6933,
area-weighted means, category area shares, dominant category.
Label `district_aggregated_modelled_basin`: modelled basin values
allocated by area, not district measurement; do not rank districts
without the label. Arid/low-use basins have no ratio — check
`bws_raw_valued_area_share_pct` before quoting a district mean.
`bwd_raw` (baseline water depletion) is carried as a roadmap extra.

Results: 741 basin/province polygons in the Uzbekistan bbox, 1,055
district intersections, basin coverage 100% for every district group.
Dominant category by area: extremely high 100 districts, medium-high
65, low 23, low-medium 12, arid/low-use 4, high 1. Median district
score 3.34/5. Sentinel handling matters: `bws_raw=9999` is Aqueduct's
cap for extremely high stress (16 polygons in bbox) and `-9999` is
No Data (3) — both excluded from raw means; 17 districts have capped
area, and Gazgan city is entirely capped (raw mean null, score 5,
category extremely high). Raw ratios above 1 are real in this model
(withdrawals exceeding renewable supply; district max valued mean
5.66, Qamashi 3.48) — quote score/category for the public, raw only
with explanation.

## Spot checks

| District | Drinking water 2025 (SIAT) | GSW ever / permanent share | Aqueduct score / dominant cat |
|---|---|---|---|
| Nukus city (1735401) | 97.6% | 4.47% / 1.65% | 2.95 / medium-high (raw 0.387) |
| Zangiota (1727237) | 91.6% | 1.70% / 1.37% | 0.52 / low (raw 0.091) |
| Qamashi (1710220) | 27.0% (95.6% in 2019 — 2020 break) | 1.88% / 0.63% | 5.00 / extremely high (raw 3.48) |

Integration hooks: `data/water_<id>.json` files in the
`data/series/<id>.json` shape were emitted by
`scripts/build_water_series_hooks.py` (drinking water, withdrawal by
sector, surface-water extent/permanent share, baseline water stress,
Aral published series ×2). Combined Namangan keeps key
`1714401+1714212`.

## Site integration (2026-12-23)

Done locally (no GitHub writes, nothing announced/deployed):
`data/water_phase1_hooks.json` statuses all `live` (8 entries incl. the
GSW window exposed-bed proxy); the 8 series are registered theme `water`
in `data/registry.json` (24 published on site) and status `published` in
the canonical `data/indicator_registry.json` (29 registered: 16
carry-over + 8 published + 3 candidate_later + 2 gap). Canonical note:
the indicator registry is the catalogue of record, `registry.json` is
the published site view derived from it, and the hooks file is
status-only with no values; the checker asserts they agree. The generic
`aral_sea_remaining_water_area` candidate was split into the two
method-specific published series, and `permanent_and_seasonal_water_share`
became the published `surface_water_permanent_share` (seasonal share
stays in the GSW dataset download, not a separate card).

Wiring: landing Water theme map defaults to drinking-water with a
selector (drinking / ever-water / permanent / stress / climatic deficit);
district Water tab and headline tiles carry the new cards with geography
badge, year/period, source and the warnings above in five languages
(drinking 2020 break marker on the trend; withdrawal sector table with
residual and memo rows; Aqueduct dominant category, no district rank);
Aral plate charts both published series separately plus labelled GSW
window metrics; data centre lists all 24 with notes and the water
dataset downloads. Karakalpak strings remain drafts pending native
review.

## Gaps and next steps

- Annual Aral shoreline from GSW YearlyHistory (GEE export or JRC FTP).
- SIAT: ask/verify 2631 zero-placeholder and 2020-break explanations,
  and the withdrawal residual/reclassification, before public release.
- Aqueduct future projections (2030/2050/2080) not extracted; same
  pipeline applies to `future_annual`.
- Five-language labels/definitions/notes written 2026-12-23; native review pending, Karakalpak especially.
