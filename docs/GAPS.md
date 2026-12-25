# Gaps register — Ochiq EcoAtlas

Indicators that are not published here, and why. A gap is documented, never
filled by invention, interpolation or a substituted regional value. In the
UI these show as "not published", never zero. Registry entries with
`status: "gap"` are the machine-readable part of this register; the rest is
recorded here until a candidate is concrete enough to register.

## Scope (restated 2026-12-25) and excluded by decision

Ecological indicators, plus labelled pressure/resource context, plus
allowed context only (temperature, population, territory area).
Temperature and PM2.5 are **included** (temperature as context, PM2.5
as ecological). Excluded socio-economic series live on Ochiq Tuman;
their EcoAtlas data files were deleted 2026-12-25.

| Indicator | Where it lives | Note |
|---|---|---|
| Housing amenities: sewage/gas/hot water/heating (`sewage_share` etc.) | Ochiq Tuman environment | `removed_scope` in the registry; not deployed from EcoAtlas. |
| Drinking-water provision % of apartments | Ochiq Tuman environment | `removed_scope`; 2020 break and placeholder-zero handling documented there. |
| Current-weather headline tiles | Ochiq Tuman headline | EcoAtlas shows a credited live temperature context tile only. |

## Documented gaps

| Indicator | Theme | Where it exists | Why not published | Roadmap |
|---|---|---|---|---|
| Groundwater level / salinity (`groundwater_level_salinity`) | Water | National monitoring | No open structured source found; no reuse terms. G3P storage anomaly is published as national context only (Plate XI, v0.7.0) — not a district level/salinity substitute | Revisit only if an open source with terms appears |
| Strong-wind (>10 m/s) summer day-count change by SSP | Hazards | IMRS/HSE Atlas p. 51 (5-model CMIP6) | No licence-clear held ensemble for the day-count metric; NEX-GDDP mean-wind change published instead (Plate XII) | Revisit if CDS/Open-Meteo access allows |
| Solar PVOUT district-area means | Land | Global Solar Atlas country GIS bundle | Bundle URLs 404 after site rebuild (rechecked 2026-12-25); point values published instead | Revisit on refreshed catalog resource |
| ERA5 January/July monthly normals | Context | Open-Meteo archive | Free API daily limit exhausted 2026-12-25; CHELSA 1981–2010 district means published instead (Plate X) | Optional later; baselines must stay labelled |
| River flow, Amu Darya / Syr Darya gauges (`river_flow_gauges`) | Water | Uzhydromet / CAWater stations | No reuse terms published; station flow is not a district value in any case | Negotiate a data agreement; do not scrape |
| Station air-quality readings | Air | Uzhydromet automatic stations (~14+2 known) | No reuse terms published | Negotiate; Phase 3 uses CAMS modelled points meanwhile, labelled modelled |
| Station climate normals | Climate | Uzhydromet (~120 stations) | Archives not openly structured | Negotiate; gridded normals (Phase 4) are the interim, labelled modelled |
| District waste-collection coverage | Waste | — | No district series in SIAT section 3; waste series are regional context only | If SIAT publishes a district series |
| District air/water quality measurements | Air / water | — | Does not exist openly at district level | If an official district series appears |
| Soil salinity (district level/salinity monitoring) | Land/Water | National monitoring | Modelled ECe share published (Wang et al., CC BY); measured district salinity still no open source | Revisit if monitoring data opens |
| Protected-area share of district | Land | WDPA polygons ∩ districts | WDPA redistribution terms unverified; regional SIAT protected areas are published as context meanwhile | Verify terms before building |
| SO₂ / CO columns (Sentinel-5P) | Air | TROPOMI monthly, ~7 km | Signal weak outside point sources; watch-list, not a launch indicator | Phase 3 watch |
| Runoff (modelled), wind, solar radiation | Climate | TerraClimate / ERA5 | Watch-list: build only if a plate or profile needs them | Phase 4 watch |
| Urban land area, street lighting / LED share, gas network length | Living conditions | SIAT regional, catalogued | Watch-list regional context; low environmental signal per maintenance cost | Phase 5 watch |

## Known limitations of what is published

- **District-measured official series live mainly on Ochiq Tuman.**
  EcoAtlas series are aggregated grid, modelled basin,
  representative-point, regional, national or Aral-window context
  (111 published; 63 in a district profile, 48 data-centre/plates/
  Aral/region only), labelled as such.
- **Phase 1 water warnings** (`docs/WATER.md`): drinking-water % is
  apartments, not population or safety, with a 2020 break and placeholder
  zeros shown as missing; withdrawal by sector is national only with an
  unlisted residual and an overlapping energy memo item; GSW ever-water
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
translation gap — and no scope conflict with the ecological + pressure/resource +
temperature/population/area rule. See `docs/METHODS.md`.
