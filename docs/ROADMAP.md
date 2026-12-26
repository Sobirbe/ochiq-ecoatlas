# Roadmap — Ochiq EcoAtlas

Phases 0–8. Each phase: registry first, five-language labels/definitions,
honest-geography badges, QA in every language as it actually renders, and
deploy verified live before the phase is reported done. Data changes never
merge without explicit approval; approval cards are batched.

Scope narrowed 26 December 2026 (supersedes earlier wording below
in phase notes): **ecological indicators only + allowed context
only (temperature, population, territory area); PM2.5 included as
ecological; temperature allowed context**. Housing
amenities/drinking-water removed to Ochiq Tuman; all
pressure/resource series, water withdrawal and Plate XII solar/wind
removed from the site (files retained in repo). Name Ochiq EcoAtlas (renamed from Ochiq
Iqlim on 23 December 2026); land-surface temperature always labelled
"surface temperature — not air temperature".

Current state (2026-12-26): v0.9.0 optimisation (15 series removed
from the site, then 21 pressure/withdrawal/Plate XII series removed,
static pages Douglas–Peucker-simplified, slim runtime
JSON, parallel plate fetches; see docs/GAPS.md); v0.8.3 neighbour
interactivity in the
locator — hover/focus/first-tap headline tooltip, same-language
same-context navigation on static pages, profile and analytical
report; v0.8.2 static district pages 206×5; v0.8.1 analytical ecological report
builder for every district and region, five languages, ecological
only; see docs/REPORT.md; Uzbek Latin orthography ZRU-1184 from
v0.7.5), 75 series published (42 in a district profile, 33
data-centre/plates/Aral/region only), plates I–XII. Phase notes below are historical; their counts (16 carry-over,
24 series) describe the phase, not the current site.

Catalogue arithmetic from the concept inventory: 16 carry-over series +
50 assessed candidates (16 priority 1, 21 priority 2, 13 watch/gap) —
about 32 indicators at launch scope, about 53 across the full roadmap.

## Phase 0 — Foundations

- Repository, shared boundary geometry / district names / five-language
  system with Ochiq Tuman; registry with spatial-support badges
  (`data/indicator_registry.json`, 16 carry-over + Phase 1 water
  candidates with status); checker and cache-busting build versions.
- Port the 16 carry-over series from the shared pipeline (one pipeline
  writes both sites' environmental JSON; no figure computed twice).
- Landing (one sentence, multi-script district search, national map with
  theme switcher, three entry tasks), district environmental profile and
  data-centre skeleton, five languages.
- Status: registry and documentation prepared locally (version 0.1.0);
  repository creation and Pages setup are manual steps —
  see `docs/REPO_SETUP.md`.

## Phase 1 — Water and the Aral

- Status: **integrated locally 2026-12-23** (version 0.2.0; not announced,
  not deployed). 8 series status `published` in the canonical registry,
  24 series on site; hooks manifest all `live`. Data and warnings:
  `docs/WATER.md`.
- JRC Global Surface Water **v1.5** (1984–2024; v1.4 deprecated) zonal
  statistics: ever-water share (`surface_water_extent_share`, not current
  water) and permanent-water share 2022–2024
  (`surface_water_permanent_share`) by district group.
- Aral plate: two published area series drawn separately, never spliced
  (Kravtsova 2005, 1957–2003; Chang et al. 2025, 2000–2019), plus GSW
  Aral+delta window metrics incl. exposed-bed proxy
  (`aral_exposed_bed_area`, window not sea-only). Annual GSW shoreline
  remains a gap (YearlyHistory is Earth-Engine-only in v1.5).
- WRI Aqueduct 4.0 baseline water stress, basin→district by area, labelled
  modelled basin, districts not ranked (`baseline_water_stress`).
- SIAT water withdrawal by sector and district drinking-water
  provision were built in this phase and later removed by the scope
  rule (withdrawal 2026-12-26; drinking-water to Ochiq Tuman).
- Later water candidates (reservoir/lake change, depletion/variability,
  irrigated area) and gaps (groundwater, river flow) stay registered with
  status alongside them.
- Proof point: if the Aral plate and district water profile do not feel
  clearly deeper than Ochiq Tuman's Environment tab, stop and fold the
  work back.

## Phase 2 — Land

- ESA WorldCover land-cover composition (11 classes) and derived
  cropland/grassland/shrubland/bare-land shares, district-aggregated.
- NDVI seasonal profile (Sentinel-2 / MODIS); vegetation productivity
  anomaly and land-degradation proxy as priority-2 follow-ons.
- GHSL built-up growth 1975–2020 by epoch; tree cover / forest change
  (Hansen) and night-lights radiance as priority-2 follow-ons.
- Land atlas plate (greening / desertification). Protected-area district
  share only after WDPA redistribution terms are verified
  (`docs/GAPS.md`).

## Phase 3 — Air without PM2.5

- CAMS via Open-Meteo live district points: PM10, NO₂, SO₂, O₃, CO, dust
  concentration and aerosol optical depth — modelled, ~45 km, labelled as
  such; never a district mean, never spliced with Ochiq Tuman's PM2.5.
- Dust and salt-storm plate; dust-event days and salt-storm exposure as
  priority-2 modelled derivatives.
- Sentinel-5P TROPOMI NO₂ column, monthly district aggregates. SO₂/CO
  columns stay watch-list (weak signal outside point sources).
- Uzhydromet station readings remain a documented gap until reuse terms
  exist.

## Phase 4 — Drought and climate

- TerraClimate precipitation normals/anomaly and climatic-water-deficit
  trend (extending the 1991–2020 normal); evapotranspiration and soil
  moisture as priority-2.
- SPEI-6 / SPEI-12 drought index, ODbL layer isolated from the CC BY
  compilation, coarse-grid label attached.
- Snow cover share / season length; drought atlas plate.
- Heat, on the LST ruling (in): population in high-LST areas and urban
  heat-island intensity from Landsat LST. Air-temperature series remain
  excluded by decision.

## Phase 5 — Waste, emissions, official depth (out of scope since 2026-12-26)

Pressure/resource series were removed from the site on 2026-12-26;
this phase is retained as history only and is not planned work.

- Derived regional waste indicators: waste removed per capita, recycling
  share; catalogued SIAT regional series (containers, special vehicles,
  cleaned area) as context.
- EDGAR sector emissions, hard-labelled modelled (national totals
  downscaled by proxies); licence terms re-verified at build.
- Waste and emissions atlas plate. District waste/air/water quality
  remain documented gaps — no district series exists to publish.

## Phase 6 — Reports and research tools

- Territory (district / region / national) × year × theme PDF reports,
  five languages, reusing the Ochiq Tuman report builder.
- Data centre depth: catalogue, codebook, CSV/Excel/GeoJSON downloads,
  panel export, descriptive statistics and correlation with caveats
  (spatial-support aware; no correlating context values across districts).
- Static district/region pages and sitemap.

## Phase 7 — Live/seasonal and fire

- NASA FIRMS active-fire detections and burned area; seasonal vegetation
  and surface-water snapshots; freshness badges on every live layer.
- Update cadence joined with Ochiq Tuman's monthly check (around the 5th):
  live CAMS/FIRMS client-side or cached, seasonal satellite quarterly,
  annual SIAT/source releases checked monthly, static baselines refreshed
  on new editions only. Stale layers badged with year.

## Phase 8 — Release

- 1.0.0, quiet or announced — a decision for the project owner, not a
  default. Licences page, citation (`CITATION.cff`), limitations stated
  (Karakalpak native review and district names, candidate boundaries,
  documented gaps), announcement drafts in five languages only on
  approval.
- Nothing is announced or published as "released" before the live site is
  verified in all five languages.
