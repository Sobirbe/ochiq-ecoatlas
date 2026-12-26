# Plates X–XII (v0.7.0, renumbered 2026-12-26) — IMRS/HSE Atlas 2026 replication

Built 2026-12-25 from `docs/IMRS_ATLAS_PAGES.md` (transcribed book
pages). Only licence-clear computed data is published; gaps are stated
on the plates themselves. Build: `scripts/build_imrs_plates_v07.py`,
registry integration: `scripts/integrate_v07_registry.py`.
Site series 95 → 111 at build; canonical published 83 → 99,
candidate_later 16 → 13, total registered 118 → 131. **Update
2026-12-26:** former Plate XII (solar/wind) was removed from the
site with all pressure series and former Plate XIII renumbered
XII; plates run I–XII and 75 series are published. The solar/wind
section below is the historical build record.

## Plate X — Climate normals: January and July (book pp. 16–18)

- CHELSA V2.1 climatologies 1981–2010 (Karger et al., EnviDat
  doi:10.16904/envidat.228, **CC0 1.0**), 30 arc-second grid,
  district-area means over the 205 groups (1 km equal-area grid):
  January temperature −10.5…+5.8 °C, July +14.9…+32.8 °C,
  January precipitation 9.5…134.2 mm, July 0.3…45.3 mm.
  Book isotherms (Jan −8…+4 °C, Jul +24…+32 °C) are consistent.
- The existing ERA5 annual precipitation normal 1991–2020 (point) is
  shown as the fifth map. Baselines differ (1981–2010 vs 1991–2020)
  and are stated in the plate intro and source lines; they are never
  mixed or differenced.
- ERA5 January/July monthly normals were the first choice, reusing the
  existing ERA5 district points, but the Open-Meteo free API daily
  limit was exhausted on 2026-12-25 (HTTP 429) — a hard stop for that
  provider in this build. CHELSA is the licence-clear substitute and
  gives true district means instead of point values. WorldClim 2.1
  was rejected: CC BY-NC-SA.

## Plate XI — Groundwater (book pp. 36–37)

- G3P V1.12 (Güntner et al. 2024, GFZ Data Services,
  doi:10.5880/G3P.2024.001, **CC BY 4.0**): monthly groundwater
  storage anomaly 2002-04…2023-09, 0.5° grid with 250 km Gaussian
  filter, cosine-latitude-weighted mean of cells centred inside the
  205 district groups (Uzbekistan territory).
- Published as a national-context chart + annual series
  (`groundwater_storage_anomaly_g3p`, values keyed `1700` only) with
  an OLS trend for 2003–2022: **−3.02 ± 0.26 mm/yr** (calendar-month
  effects, calendar time; 209 of 240 months present, 31 GRACE gap
  months missing not compressed — corrected in v0.7.1 from an
  index-time fit that gave −3.58 ± 0.31; SE ignores autocorrelation,
  so ± is a lower bound). **No district values**:
  effective resolution ~250 km makes district allocation dishonest.
- The book reports −5.2±1.3 mm/yr for the Amu Darya + Syr Darya
  basins 2002–2023 from the same product; the territory footprint
  here differs, so the rates need not match — stated on the plate.
- District groundwater level/salinity (`groundwater_level_salinity`)
  remains a documented gap: no open structured source.

## Former Plate XII — Solar and wind potential (book pp. 48–51; removed 2026-12-26)

- Solar promoted from candidate: Global Solar Atlas 2.2 (World Bank
  ESMAP / Solargis, **CC BY 4.0**) PVOUT_csi and GHI long-term
  averages at district representative points, 205/205.
  PVOUT 1,367…1,699 kWh/kWp/year, GHI 1,502…1,839 kWh/m²/year.
  The country GIS bundle URLs still return 404 after the site rebuild
  (rechecked 2026-12-25; PVGIS was also temporarily unavailable), so
  point values from the atlas data API are published and labelled
  `point_station`, not district means. No exclusion zones are
  applied, unlike the book map (1,209…1,555 kWh/kW with relief/water/
  protected exclusions) — the range difference is explained on the
  plate.
- Wind yield: Global Wind Atlas 4.0 (**CC BY 4.0**) UZB country
  GeoTIFFs, district-area means — IEC3 capacity factor at 100 m
  3.9…52.2 %, power density 26…877 W/m², plus a derived theoretical
  3 MW yield (district-mean CF × 3 MW × 8760 h, 1,022…13,713
  MWh/year). District means hide the best sites and include
  unsuitable land; the book's 440,000…1,700,000 kWh scale applies
  cut-in/exclusion masking, so values are not directly comparable —
  screening context only, stated on the plate.
- Wind change: NEX-GDDP-CMIP6 ensemble-median monthly sfcWind
  (**CC0**), May–September mean 1995–2014 and change to 2041–2060
  under SSP2-4.5 / SSP5-8.5, coarse 0.25° area-weighted to districts.
  This is **mean wind change, not the book's strong-wind (>10 m/s)
  summer day count** (pp. 51): no licence-clear held ensemble gives
  that metric (Open-Meteo Climate API was rate-limited out), so the
  day count stays a stated gap. Ensemble/baseline also differ from
  the book (2041–2060 vs 1995–2014 here; 2041–2060 vs 1981–2010,
  five models, in the book).

## Plate XII — Climate zones and ecoregions (book pp. 14, 20; renumbered from XIII)

- Köppen-Geiger dominant class promoted from candidate_later
  (Beck et al. 2023, **CC BY 4.0**, modal 1 km class by district
  area): 1991–2020 dominant classes BWk 72, BSk 60, Csa 57, Dsb 7,
  BWh 4, Dsa 3, BSh 2 district groups; 2041–2070 SSP2-4.5 projected
  Csa 64, BWk 53, BSk 47, BWh 22, BSh 16, Dsb 3. All nine book-legend
  classes are named in five languages; Dsc and ET occur on summits
  and dominate nowhere.
- Ecoregion dominant name (RESOLVE 2017, **CC BY 4.0**): 8
  ecoregions occur in the territory, 6 dominate some district
  (book counts 7; Pamir alpine desert/tundra and Tian Shan montane
  steppe/meadows occur but never dominate). Names in Uzbek/Russian/
  English; Karakalpak falls back to Uzbek Latin pending native
  review — never invented. Muynak is 48 % covered by terrestrial
  ecoregions in the source (rest Aral water).
- Categorical series render without rank/median in profiles
  (checker-guarded).

## Held / gaps (unchanged unless noted)

- Strong-wind day-count change by scenario — no open ensemble held;
  summer-wind series removed with former Plate XII.
- District groundwater level/salinity — no open source.
- Solar district-area means — GSA country GIS bundle still 404;
  solar series removed from the site 2026-12-26.
- ERA5 January/July normals — Open-Meteo daily limit 2026-12-25;
  CHELSA 1981–2010 published instead, baseline stated.
- Karakalpak native review still pending (class/ecoregion names are
  drafts; ecoregion names fall back to Uzbek Latin).
