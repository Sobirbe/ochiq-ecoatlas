# Gaps register — Ochiq EcoAtlas

Indicators that are not published here, and why. A gap is documented, never
filled by invention, interpolation or a substituted regional value. In the
UI these show as "not published", never zero. Registry entries with
`status: "gap"` are the machine-readable part of this register; the rest is
recorded here until a candidate is concrete enough to register.

## Excluded by decision (not gaps)

These exist and are published — on Ochiq Tuman, by decision of
23 December 2026. Ochiq EcoAtlas links to them and never duplicates them, so
the two sites cannot drift apart on the same figure.

| Indicator | Where it lives | Note |
|---|---|---|
| Current air temperature (`temperature_current`) | Ochiq Tuman headline | Air temperature is out of scope here. Land-surface temperature is in scope and always labelled "surface temperature — not air temperature". |
| Current PM2.5 (`pm25_current`) | Ochiq Tuman headline | PM2.5 is out of scope here; other pollutants (PM10, NO₂, SO₂, O₃, CO, dust, AOD) are Phase 3 candidates. |
| PM2.5 exposure, population-weighted 2015–2024 (`pm25_exposure_population_weighted`) | Ochiq Tuman environment | Not comparable with current modelled PM2.5; the two series must not be spliced anywhere. |
| Air-temperature series (normals, anomalies, degree-days, heatwave days) | Not built | ERA5/TerraClimate would make these easy; they are excluded by the same decision. If the decision is ever reversed they slot into Phase 4 at priority 1. |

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
| Soil salinity | Land | Published salinity maps | Licence unverified | Verify licence, then Phase 2+ candidate |
| Protected-area share of district | Land | WDPA polygons ∩ districts | WDPA redistribution terms unverified; regional SIAT protected areas are published as context meanwhile | Verify terms before building |
| SO₂ / CO columns (Sentinel-5P) | Air | TROPOMI monthly, ~7 km | Signal weak outside point sources; watch-list, not a launch indicator | Phase 3 watch |
| Runoff (modelled), wind, solar radiation | Climate | TerraClimate / ERA5 | Watch-list: build only if a plate or profile needs them | Phase 4 watch |
| Urban land area, street lighting / LED share, gas network length | Living conditions | SIAT regional, catalogued | Watch-list regional context; low environmental signal per maintenance cost | Phase 5 watch |

## Known limitations of what is published

- **Only five published series are district-measured** (sewage, natural
  gas, hot water, heating, and drinking-water provision as % of
  apartments/houses). Everything else is aggregated grid, modelled basin,
  regional, national or Aral-window context. The site deepens those layers
  honestly; it does not pretend district measurement exists where it does
  not.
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
translation gap — and no scope conflict with the air-temperature / PM2.5
exclusion. See `docs/METHODS.md`.
