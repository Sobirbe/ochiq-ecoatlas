# Ochiq EcoAtlas — v1.0 programme progress

Authoritative progress record for the scientific/analytical/technical/visual
upgrade to v1.0 (owner master prompt, 2026-12-26). Ecology-only scope;
context only temperature/population/territory; five languages; no author
credit; missing ≠ zero; Namangan combined preserved; Aral cross-border.

## Phase 0 — baseline (2026-12-26, verified)
- Baseline main SHA `9dbb6e05c7c5aed5bb502286b97cf9cdc32e4a4d` (PR #21 merge),
  live v0.9.4, https://sobirbe.github.io/ochiq-ecoatlas/ HTTP 200.
- 75 registered/on-site series, 42 district-profile, 33 elsewhere;
  205 mapped groups, 206 administrative units, 14 regions, 1,030 static pages.
- Themes: water 25, land 24, hazards 12, air 6, context 5, biodiversity 3.
- Spatial support: district grid 47, point 17, national 3, regional 2,
  modelled basin 2, feature polygon 2, Aral window 1, district measured 1.
- Rankable 49 in registry; rankings page universe 205 groups.
- `water_surface_water_permanent_share`: 205 obs, 7 true zeros,
  46 positive <0.05%, 0 missing — reproduces spec; 53 could render as 0
  under 1-dp rounding (Phase 1 defect).
- PM2.5 2024: 205 groups, 201 distinct raw, 142 distinct at 1 dp,
  min 15.51, max 62.92 µg/m³ — reproduces spec.
- Sizes: app.js 112,652 B; language.js 94,877 B; style.css 22,769 B;
  registry.json 122,275 B; boundaries.geojson 192,441 B; index.html 2,727 B.
- Recovery: revert the v1.0 PR merge commit on GitHub; redeploy via existing
  Pages workflow; verify version.json + live pages in five languages.
  Baseline regression values above are the checker reference.

## Phases
- [x] 0 Baseline and safeguards
- [x] 1 Numerical/statistical correctness
- [x] 2 Registry and geographical integrity
- [x] 3 Data quality and freshness
- [x] 4 Scientific ranking engine
- [x] 5 Historical and trend analysis
- [x] 6 Interactive map upgrade
- [x] 7 Homepage and district profile redesign
- [x] 8 Environmental inequality and exposure
- [x] 9 Environmental hotspots
- [x] 10 Language quality and accessibility
- [x] 11 Automated data maintenance
- [x] 12 Research data and reproducibility
- [x] 13 Advanced spatial analysis
- [x] 14 Climate scenarios
- [x] 15 Final validation and production release

Update this file at each verified milestone with commit/PR/live evidence.
Never mark v1.0 production-ready while critical correctness issues remain.

## v1.0.0 implementation (2026-12-26)
- Phase 1: shared adaptive formatter (`fmtNum`/`fmtInd`/`fmtChange`),
  registry reporting precision, `<0.01` below precision, true zero
  stays 0, missing —; `scripts/test_formatting.js` passes all locales.
- Phase 2: `scripts/enrich_registry.py` — direction, measurement/
  temporal type, dataset type, geography version, aggregation/
  weighting/denominator, precision, trend eligibility, comparability
  group, quality dimensions, limitations, scenario/reference period;
  unknown dates/versions null. Namangan combined preserved.
- Phase 3: multidimensional evidence quality (8 dimensions, separate
  from rankability; official ≠ high), dynamic dataset-type freshness,
  data-status table on Analysis page.
- Phase 4: ranking modes condition/extremes/improvement/deterioration,
  common comparable period + year selector, reporting-precision ties,
  national + within-region ranks, region/quality filters, CSV download,
  small-sample single-table guard, descriptive highest/lowest.
- Phase 5: endpoint vs trend; snapshot/endpoint/limited/exploratory/
  robust tiers; Theil–Sen + Mann–Kendall (tie-corrected; serial
  dependence not modelled — limitation), pp vs relative change,
  n/missing/median/IQR/min–max detail. No interpolation.
- Phase 6: map year selector, fixed (default)/quantile/equal-interval
  classification with breaks in legend, animation (reduced-motion
  respected), region zoom, SVG download, full screen, shareable URL,
  missing ≠ zero styling, table twin retained. Side-by-side period
  comparison and PNG export deferred (change-map code path exists in
  drawChoropleth; not exposed in UI yet).
- Phase 7: homepage search → national headlines (population-weighted
  PM2.5 29.0 µg/m³ 2024, area-weighted permanent water 1.73%,
  median July normal 28.6 °C, population) → map → tasks; profile
  hierarchy retained with compact source/method link per indicator.
- Phase 8: Analysis page inequality (weighted means, P10–P90,
  P90/P10, CV, Gini/Theil non-negative only) + population-above-
  threshold exposure, labelled district-level not individual.
- Phase 9: hotspots count-of-conditions (PM2.5, salinity,
  degradation, water stress, biodiversity), relative/documented
  absolute (PM2.5 WHO 5 µg/m³) thresholds, missing shown, periods
  listed, CSV + map, no composite index/probability.
- Phase 10: 72 new keys × 5 languages, terminology glossary, fixes
  (75 ta körsatkiç, Tuman profili, Yangiyöl şahri), focus-visible,
  reduced motion, 390px/desktop render checks, no overflow/errors.
  Karakalpak native review still pending (labelled).
- Phase 11: source manifest (75) + check_sources.py (offline schema/
  checksum validation; availability check read-only, last-known-good
  retained, quarantine documented in docs/DATA_MAINTENANCE.md).
  No workflow file changed (owner-applied if scheduling is wanted).
- Phase 12: data dictionary, geography crosswalk (206→205),
  source manifest, spatial adjacency downloads; manifest 110 files
  sha256; centralised citations + compact per-indicator link.
- Phase 13: queen adjacency (205 groups, 1 isolated: 1730226),
  Global Moran's I on Analysis page, descriptive only — permutation
  significance / LISA / Gi* deferred, not claimed.
- Phase 14: docs/CLIMATE_SCENARIOS.md audit; normals/reanalysis/
  projections/live separated; SSP1-2.6 gap retained; air vs
  land-surface temperature never combined.
- Phase 15: checker 1,653 ok ALL OK; staging succeeds (72 MB,
  1,030 static pages, sitemap incl. analysis.html); Playwright
  desktop+390px, five languages spot-checked, zero page errors,
  zero horizontal overflow. Initial transfer (gzip): index 0.9 KB,
  app.js 43.1 KB, language.js 36.8 KB, style 6.2 KB, registry
  21.7 KB, boundaries 43.4 KB. Baseline app.js 112,652 B raw →
  143,591 B (new analysis/map/ranking code); no performance gain
  claimed.
- Remaining limitations: Karakalpak native review; candidate (not
  official) boundaries; Mann–Kendall serial dependence; Moran
  permutation/LISA deferred; side-by-side map comparison UI and
  PNG export deferred; source-check scheduling needs owner workflow
  edit; upstream re-verification sample not re-run in this pass
  (registry values unchanged except metadata + Yangiyöl name fix).

## v1.1.0 scientific validation (2026-12-26)
- P0-1 hotspots: exceeded/assessed/unavailable/coverage% per geography;
  all-missing = No Data (never zero risk); none selected disables
  calculation/download; incomplete coverage dashed-outline distinct;
  stale-render token guard. CSV carries assessed/unavailable/coverage.
- P0-2 ranking ties: single tieKey at documented ranking_precision for
  national/regional ranks and top/bottom-ten boundaries; lists never
  overlap after tie extension; rounded positive ("0+") never conflated
  with true zero. Permanent water verified: 205 obs, 20 below 0.005%,
  7 genuine zeros, 2 distinct tie groups below 0.005 (scripts/test_v11.js).
- P0-3 temporal comparability: period modes — contemporary (period end
  >=2023: PM2.5 2024, salinity 2024, degradation 2008–2023) default,
  historical structural vulnerability (biodiversity 2015, water stress
  1979–2019), all-periods mixed explicitly labelled; compatibility
  caption lists each period + class, excluded-by-mode named.
- P0-4 upstream verification: docs/UPSTREAM_VERIFICATION.md — PM2.5,
  permanent water, water stress pass plausibility; salinity/MSA
  plausible not re-verified; land degradation 41.2% vs UNCCD 26% is
  not like-for-like (Band 10 window, variant unrecorded) and must not
  be read as official SDG 15.3.1. No raster re-aggregation this pass.
- P1-5 source monitoring: ACTIVATED 2026-12-27 on Sobir's approval.
  Browser paste attempts committed a similar-but-wrong workflow text
  (hash-verified, not the prepared file), so scripts/check_sources.py
  was adapted to the committed workflow's interface instead (offline
  default, --online, --json <file>, --md <file>; exit codes unchanged,
  no findings silenced). Weekly Mon 03:17 UTC online, read-only data,
  issue on scheduled failure, last-known-good preserved.
- P1-6/7 side-by-side year maps (identical fixed classification/scale,
  same zoom, synced hover highlight) + hi-res PNG (2940×1980) and SVG
  export with legend caption, period, unit, source/licence attribution.
- P1-8 spatial inference: seeded permutation Moran (999, seed 20261226;
  PM2.5 I=0.774, p=0.001), Local Moran + Gi* with BH-FDR, isolated
  counted (1). Gi* hot 31 / cold 38 (|z|>1.96 unadjusted).
- P1-9 trend serial dependence: lag-1 residual autocorrelation,
  Mann–Kendall variance inflation (1+r1)/(1-r1) capped ×4, r1 reported.
- P1-10 inequality eligibility by measurement scale (ratio only;
  °C/score/MSA/elevation/categorical excluded even if positive).
- P2: checker ALL OK; formatting + v1.1 tests pass; Playwright analysis
  page five languages × 360/390/412/768/1024/1440/1920, zero overflow/
  page errors. app.js 156,890 B raw / 47.3 KB gzip (v1.0 143,591/43.1).
- Limitations: Karakalpak native review pending; upstream rasters not
  re-aggregated; MSA variant + LPD variant unrecorded in registry;
  source-monitor first green dispatch verification (see Actions).

## v1.5.0 — 2026-12-29
- Preserved all observations. Fixed 30 map domains, locale-independent
  thresholds, 205-group weighting and change, ranking filters, downloaded
  rows, Namangan report medians, spatial exclusions and hotspot rules.
- Regression targets: 2024 PM2.5 mean 29.154 (rounded), P75 33.23,
  51 groups / 11,716,800 residents above it. Namangan change +262,200
  in 2010–2026. Spatial sample n=204, Moran I 0.77746.
- Added production-script regression tests and a pre-deployment gate.
  Preserved seven repository-only legacy files with deployment exclusion checks.
- Open: original degradation raster variant, band and denominator, 17
  missing source URLs, online monitor confirmation and native Kaa review.

## 2026-12-30 — Source coverage and Karakalpak names
- Added sources for 17 series (75/75, 35 unique URLs). Removed stale
  World Bank links from four downloads. Validated 2,050 PM2.5 records
  against Ochiq Tuman. All 75 observation payloads unchanged.
- Online monitor runs on main for source changes and weekly. Blocking,
  rate limits and temporary failures remain visible in its reports.
- Added regional statistics office names for Karakalpakstan and all
  17 local units. Other 189 use Uzbek Latin. Added mixed-script checks.
- Open: native-speaker review and confirmation of original raster variants.

## 2026-12-30 — Navigation
- Six localized menus across nine interactive pages. Homepage links to
  place profiles, district comparison, reports, hotspots and downloads.
- Grouped the 12 plates by theme. Added report contents, four Data views,
  five Analysis views and hash navigation. Kept legacy source links.
- Chromium fixture checks across five locales and 360–1440 px widths
  covered profile and report entry, rankings, analysis, data and plate
  links. Verified Escape and language changes. External calls mocked out.
- Existing static summaries still link to the interactive profile and report.

## 2026-12-30 — Visitor launch checks
- Exposure cutoffs and hotspot choices survive language switches and
  reloads. Changing indicators clears the previous cutoff. Keyboard
  search supports arrows, Enter and Escape. Long mobile controls wrap.
- Localized method summaries for 75 records, with original technical
  text retained. Source links open in new tabs. Added GitHub file views
  and alternate references for two DOI responses (403/503, monitor #7).
- Source integrity, site checks and all Node suites passed. Staged Chromium
  checks covered all five languages at 320 px and samples up to 1366 px.
  Verified PM2.5 at 20 (178/205 groups, 34,784,300 residents). External
  requests intercepted in fixture tests. Native Karakalpak review pending.

## Defect fixes and data baseline (2026-12-30, merged and deployed at 2af0047)
- Baseline of 239 files in data/ (`scripts/data_baseline.py`,
  `docs/baseline/`). After the changes: none missing; only
  `data/manifest.json` changed (two entries added); two files added.
- Region profiles now summarise districts for every district-level
  series (median, or most common class), matching the report.
- `data/all_series.csv` (47,805 rows, 75 series) and codebook added;
  `data/environment.csv` kept.
- Browser CSV downloads and UNEP atlas downloads carry a byte-order
  mark. Repository CSVs in data/series and data/atlas are unchanged.
- Open: report path for territory 1700; protected-area zeros
  (match SIAT 1570, meaning to confirm with the source);
  `historical_snapshot` labels on 18 multi-year series; Karakalpak
  text of `most_common_district` needs native review; version number
  not bumped.

## Data-type labels (2026-12-30, merged to main)
- `measurement_type` now follows the product family, not the spatial
  support: 50 of 75 labels corrected (CHELSA, CMIP6, ERA5, CAMS,
  Köppen and flood series modelled; Sentinel-2, Landsat, surface
  water and Aral series satellite-derived). No observation, unit,
  source or evidence rating changed.
- Open: re-running `scripts/enrich_registry.py` in full would also
  change 14 evidence ratings, because source details were
  added after the last run. Not applied; needs a decision.

## Version 2.0.0 (2026-12-30)
- Five destinations: index.html (overview), atlas.html,
  territory.html (profiles and comparison of up to four territories),
  data.html (selection, exports, 75 source records), about.html.
  Shared code in assets/v2/. Plates, rankings, analysis, Aral, UNEP,
  authorship and the report keep their 1.x content with the new
  header and full width (assets/v2/legacy.css).
- 1.x links redirect: profiles, `report=analytical` (now
  report.html), `compare=`, `tab=`, map state, `data.html#src-<id>`.
- Verified: 1,280 profile values for 32 territories equal version
  1.5; exports of all 75 series equal data/all_series.csv; internal
  links; five languages at 390 and 1366 px; axe WCAG A/AA rules on
  the five new pages.
- Rollback point: tag v1.5.0.
- Later: native review of new Karakalpak text; removal of unused 1.x
  page code in assets/app.js; decision on 14 evidence ratings.

## After 2.0.0 — released as 2.0.1 (2026-12-31)
- Removed 18 unused version 1 parts from `assets/app.js`
  (201,303 to about 146,000 bytes): old home page, profile, Data and About
  renderers. Shared functions used by plates, rankings, analysis, Aral,
  UNEP, authorship and reports stay.
- Fixed two losses of the 2.0 redesign: place search again accepts all five
  languages, old and new Uzbek spelling, and h/x variants; the Atlas again
  saves the map as PNG and SVG, with legend, source, licence and version.
- Still not carried over from 1.x: two-year side-by-side map, map animation,
  choice of classification, and trend statistics in profiles. The code is in
  git at `d4aa53f`.
- Source monitor failure of 2026-12-28: a dead World Bank catalogue URL was
  removed on 2026-12-29 (v1.4.0). Online runs on 2026-12-30 passed; the next
  scheduled run (2027-01-04) must confirm it.
- Checks that looked for removed code now look for its 2.0 equivalent.

## 2.0.2 — published 2026-12-31 (`07bd683`)
- 2.0.1 published at `03bde94` (first deployment failed at GitHub; a new
  run succeeded).
- P01: the 2026-12-28 failure was two addresses: the dead World Bank page
  (removed) and HTTP 503 from a Nature DOI (now a warning). A failed
  request is repeated once. Scheduled run of 2027-01-04 must confirm.
- P02: phone navigation checked at 320, 360 and 390 px in five languages
  (75 taps, language kept, no clipped labels, targets 44 px or more).
- P03: fonts split; P06: theme tabs, lasting comparison panel, report
  button, trend statistics.
- P07: open: publication date for 55 series, retrieval date for 69,
  source version for 45; 14 evidence ratings need the owner.

## 2.1.0 — published 2026-12-31 (`b45770f`)
- P04 report builder and P05 multi-territory selection done.
- Checked: 2,034 report values against `data/all_series.csv`; Word files
  opened in LibreOffice and python-docx; five languages, phone and desktop.
- Not checked: Microsoft Word itself, and a real phone.

## 2.1.1 — evidence ratings and PM2.5 warning (2026-12-31)
- Owner approved the corrected rating rule, including 23 reductions.
- Open: retrieval dates (69 series), Karakalpak review, custom domain,
  scheduled source check of 2027-01-04, Microsoft Word and phone checks.
