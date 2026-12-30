# Gaps register — Ochiq EcoAtlas

Indicators that are not published here, and why. A gap is documented, never
filled by invention, interpolation or a substituted regional value. In the
UI these show as "not published", never zero. Registry entries with
`status: "gap"` are the machine-readable part of this register; the rest is
recorded here until a candidate is concrete enough to register.

## Scope (narrowed 2026-12-26) and excluded by decision

Ecological indicators only, plus allowed context only (temperature,
population, territory area). Pressure/resource series, water
withdrawal and Plate XII solar/wind were removed 2026-12-26 (below).
Temperature and PM2.5 are **included** (temperature as context, PM2.5
as ecological). Excluded socio-economic series live on Ochiq Tuman;
their historical files remain in Git and are excluded from the published site.

| Indicator | Where it lives | Note |
|---|---|---|
| Housing amenities: sewage/gas/hot water/heating (`sewage_share` etc.) | Ochiq Tuman environment | `removed_scope` in the registry; not deployed from EcoAtlas. |
| Drinking-water provision % of apartments | Ochiq Tuman environment | `removed_scope`; 2020 break and placeholder-zero handling documented there. |
| Current-weather headline tiles | Ochiq Tuman headline | EcoAtlas shows a credited live temperature context tile only. |

## Removed in the v0.9.0 optimisation (2026-12-26)

Owner instruction: "optimize EcoAtlas today — remove anything
unnecessary". The ecological core (analytical report, 1,030 static
district pages, neighbour hover/click, five languages, latest Uzbek
Latin) is preserved. Fifteen series were removed from the site
(111 → 96), recorded as `removed_optimisation` in
`data/indicator_registry.json`:

- 10 data-centre-only per-crop CROPGRIDS shares (alfalfa, barley,
  grape, maize, potato, rice, sunflower, tomato, all-173 physical
  area, major-10);
- `built_volume_total_ghsl` and `hydropower_operating_plant_count`;
- the three regional waste series (`solid_waste_removed`,
  `waste_to_recycling`, `waste_collection_points`) — regional only,
  no district waste series exists.

Decision: their series files are **retained in the repository for
provenance** but are not in the site registry, `environment.csv` or
the manifest, and `scripts/stage_site.py` excludes them from staging
(checker-guarded), so they are not deployed. Restoring one is a
registry edit, not a rebuild.

Also unstaged (repo-only, not deployed): `gsw_district_surface_water.json`
and `aral_area_published.json` (the CSVs are the downloads),
`water_phase1_hooks.json` (integration record), and
`unep_atlas2025_built_up_area_region.csv` (built-up table).

### Pressure removal — owner decision taken (2026-12-26)

The owner then decided: remove **all** pressure series, then ship.
Twenty-one more series left the site (96 → 75; 42 in a district
profile, 33 elsewhere), recorded as `removed_scope` in the canonical
registry, files retained in the repository, not staged/deployed
(stage-site exclusion, checker-guarded):

- all 16 `pressure_or_resource_context` series: built-up share and
  built-volume density, pollutant emissions, cropland shares
  (all-173 harvested, cotton, wheat), Esri built/crops land-cover
  shares, hydropower operating/planned capacity, wind speed,
  solar PV/GHI, wind capacity factor/power density/yield;
- both water-withdrawal series (total and by sector) — Aqueduct
  baseline water stress stays (ecological, modelled basin);
- **Plate XII entirely** (solar/wind), including the 3 CMIP6 summer
  wind series (historical + SSP2-4.5/SSP5-8.5 change). Former
  Plate XIII (climate zones/ecoregions) is renumbered **Plate XII**;
  plates run I–XII. The other Esri land-cover classes stay (6 of 9
  published; shares do not sum to 100%).
- Pressure atlas downloads unstaged: UNEP Table 5 (built-up area)
  and Table 7 (Aral withdrawal limits) in `data/atlas/` are now
  repo-only; their provenance/QA entries were removed from the
  public `provenance.json`/`qa_checks.json`. Cropland-degradation
  Tables 11–12 stay — land degradation is ecological state, not a
  cropland-share pressure series. SIAT withdrawal downloads were
  already repo-only and stay so.

Still open for the owner:

- **Inset de-linking / sprite** — static pages keep all ~232 locator
  links with titles and aria-labels (nation inset 205 + region inset
  + enlarged panel). De-linking the nation inset or moving insets to
  a shared SVG sprite would cut static pages far further (audit
  prototype: ~21 KB/page mean vs ~66 KB now) but changes picking
  behaviour/accessibility, so it needs an owner decision.
- **Plate IX hazard component** — the precipitation-regime hazard
  index still contains a labelled cropland-share exposure component
  (not a published series). Recomputing the index without it is a
  methodological change, not done here.

## Documented gaps

| Indicator | Theme | Where it exists | Why not published | Roadmap |
|---|---|---|---|---|
| Groundwater level / salinity (`groundwater_level_salinity`) | Water | National monitoring | No open structured source found; no reuse terms. G3P storage anomaly is published as national context only (Plate XI, v0.7.0) — not a district level/salinity substitute | Revisit only if an open source with terms appears |
| Strong-wind (>10 m/s) summer day-count change by SSP | Hazards | IMRS/HSE Atlas p. 51 (5-model CMIP6) | No licence-clear held ensemble for the day-count metric; mean-wind change series removed with Plate XII 2026-12-26 | Out of scope unless scope changes |
| Solar PVOUT district-area means | Land | Global Solar Atlas country GIS bundle | Bundle URLs 404; solar series removed from the site 2026-12-26 (pressure scope) | Out of scope unless scope changes |
| ERA5 January/July monthly normals | Context | Open-Meteo archive | Free API daily limit exhausted 2026-12-25; CHELSA 1981–2010 district means published instead (Plate X) | Optional later; baselines must stay labelled |
| River flow, Amu Darya / Syr Darya gauges (`river_flow_gauges`) | Water | Uzhydromet / CAWater stations | No reuse terms published; station flow is not a district value in any case | Negotiate a data agreement; do not scrape |
| Station air-quality readings | Air | Uzhydromet automatic stations (~14+2 known) | No reuse terms published | Negotiate; Phase 3 uses CAMS modelled points meanwhile, labelled modelled |
| Station climate normals | Climate | Uzhydromet (~120 stations) | Archives not openly structured | Negotiate; gridded normals (Phase 4) are the interim, labelled modelled |
| District waste-collection coverage | Waste | — | No district series in SIAT section 3; the regional waste series were removed in v0.9.0 | If SIAT publishes a district series |
| District air/water quality measurements | Air / water | — | Does not exist openly at district level | If an official district series appears |
| Soil salinity (district level/salinity monitoring) | Land/Water | National monitoring | Modelled ECe share published (Wang et al., CC BY); measured district salinity still no open source | Revisit if monitoring data opens |
| Protected-area share of district | Land | WDPA polygons ∩ districts | WDPA redistribution terms unverified; regional SIAT protected areas are published as context meanwhile | Verify terms before building |
| SO₂ / CO columns (Sentinel-5P) | Air | TROPOMI monthly, ~7 km | Signal weak outside point sources; watch-list, not a launch indicator | Phase 3 watch |
| Runoff (modelled) | Climate | TerraClimate / ERA5 | Watch-list: build only if a plate or profile needs it | Phase 4 watch |
| Urban land area, street lighting / LED share, gas network length | Living conditions | SIAT regional, catalogued | Watch-list regional context; low environmental signal per maintenance cost | Phase 5 watch |

## Known limitations of what is published

- **District-measured official series live mainly on Ochiq Tuman.**
  EcoAtlas series are aggregated grid, modelled basin,
  representative-point, regional, national or Aral-window context
  (75 published; 42 in a district profile, 33 data-centre/plates/
  Aral/region only), labelled as such.
- **Phase 1 water warnings** (`docs/WATER.md`): GSW ever-water
  (1984–2024) is not current water; the two published Aral series disagree
  by ~1,000–1,200 km² in overlap years and are never spliced; GSW window
  metrics include the delta; Aqueduct stress is modelled basin context and
  districts are not ranked on it. Annual GSW Aral shoreline is still a gap
  (YearlyHistory Earth-Engine-only).
- **Summer LST coverage:** 177 of 205 district groups pass the source
  coverage gate; the rest stay missing.
- **Forest area** is regional, 13 regions, and ends in 2023 — a stale
  layer, badged with its year.
- **Vegetation cover includes cropland** (Sentinel-2 fraction); it is not
  a forest or greening-only measure.
- **Climatic water deficit** is a modelled 1991–2020 water-balance normal,
  not irrigation or drinking-water availability.
- **Boundaries are candidate research geometry** (OSM `admin_level=6` +
  HDX COD-AB gap assignment, ODbL derivative), not official boundaries;
  Namangan city + district are one combined group in grid-aggregated
  series and are never split.
- **Karakalpak** labels/definitions are drafts pending native review, and
  Karakalpak district names are unsourced (0/206) — Uzbek Latin fallback,
  never invented.
- **Source methodological definitions** for official SIAT series are not
  yet reproduced; registry definitions describe the published series and
  say so (`definition_status`).
- **Modelled-as-measured creep** is the standing risk: CAMS ~45 km,
  Aqueduct basins, SPEI 0.5°, EDGAR proxy downscaling. Badges and
  plain-language notes travel with every figure; districts are not ranked
  on coarse modelled fields without the label attached.

Admission test for closing a gap: district granularity or an honest
spatial-support class, identifiable source and licence, definition and
unit, stated coverage, an update path, five-language labels or a marked
translation gap — and no scope conflict with the ecological-only +
temperature/population/area rule. See `docs/METHODS.md`.

## Benchmark Phase D held items (v1.3.0, 2026-12-29)

Published in v1.3.0 (defensible from held data): comparable-year
change (landing side-by-side, rankings improvement/deterioration)
and Plate IX component coverage with leave-one-component-out
sensitivity, recomputed from the published components and
labelled descriptive — not an uncertainty interval.

Held, not published and never interpolated or invented:

- **SSP1-2.6 hazard view** — no open ensemble held.
- **Ensemble spread / significance** for Plate IX — ensemble
  members are not held (ensemble-median products only).
- **Land-cover transition matrices** — only three Esri snapshots
  are held; transitions would overstate class stability.
- **Composite ecological grade / A–E bands** — no policy
  thresholds exist; percentile state chips remain descriptive.
- **Groundwater trend chip** — published annual means are sparse
  (2004–2010, 2019–2022); the Plate XI monthly-fit trend is the
  published statement.
- **Plate IX cropland-share exposure component** stays inside the
  precipitation hazard, labelled; recomputing without it is an
  owner methodology decision.
