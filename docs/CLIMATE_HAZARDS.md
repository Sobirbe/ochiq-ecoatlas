# Plate IX — Climate risk hazards (v0.6.0, 2026-12-25)

Five hazards from the IMRS/HSE Atlas *Impact of changing water-climate
conditions on the economic development of Uzbekistan* (2026),
published on EcoAtlas as hazard indices with **one labelled exposure
component** (Esri cropland share in the precipitation-regime hazard:
what the hazard falls on, not the hazard itself), under the
ecological-only + temperature/population/area scope. The component
is inside the index, not a published series; recomputing the index
without it would be a methodological change (not done 2026-12-26,
when pressure series were removed — see `docs/GAPS.md`).
The book's full hazard × exposure × vulnerability adaptation rating
is socio-economic
and lives on Ochiq Tuman; every hazard on plate IX links to it
(`https://sobirbe.github.io/ochiq-tuman/?sector=environment&lang=<lang>#imrs-rating`,
with the reader's EcoAtlas language carried over).

## Index method

`data/climate_hazards.json`, built by
`scripts/build_climate_hazards.py` from series already published in
`data/series/` plus one new open download (below). Each index is
0–100: the equal-weight mean of its components' percentile ranks
across the 205 district groups (ties averaged; a missing component
renormalises weights, never zero-fills). Higher = stronger
hazard (plus the cropland exposure component above). Coarse modelled grids (0.25° NEX, ~45 km CAMS) are
shared by neighbouring districts, so the order is indicative, not a
measured ranking. Raw component values ship inside the JSON.

## Scenario honesty

- Views published: **baseline/current, SSP2-4.5, SSP5-8.5** — and
  SSP views only for precipitation regime and heat, where open data
  exists. Glacier, dust and flood maps stay baseline/current in
  every view and say so.
- **SSP1-2.6 is not published**: no open ensemble for it is held and
  the NEX-GDDP-CMIP6 ensemble-median product does not carry it. It
  is never interpolated from other scenarios. The book publishes it.
- Ensemble/baseline differences vs the book: book = 5-model CMIP6,
  2040–2059 vs 1981–2010, 195 units. Here = NEX-GDDP-CMIP6 ensemble
  median 2041–2060 vs 1995–2014 (precipitation, summer tasmax) and
  HighResMIP 7-model median 2031–2050 vs 1995–2014, RCP8.5-like
  forcing (dry spell, Rx1day — labelled RCP8.5-like, never SSP),
  205 district groups. Values are therefore not the book's hazard
  component and must not be cited as such.

## Per hazard: computed / cited / gap

1. **Precipitation regime and agriculture** — computed. Baseline:
   HighResMIP longest dry spell 1995–2014, climatic water deficit,
   ERA5 precipitation normal (inverted), Esri cropland share.
   SSP2-4.5/SSP5-8.5: NEX summer (Jun–Aug) precipitation change and
   annual precipitation change % 2041–2060 vs 1995–2014 (both
   inverted: less gain = stronger hazard), water deficit, cropland
   share. Summer precipitation change is near zero to negative
   (median −0.2 mm both SSPs) while annual totals rise — the regime
   story. Dry-spell lengthening +5.2 days median is HighResMIP
   RCP8.5-like context, not an SSP layer.
2. **Glacier runoff** — baseline source context only, gap stated.
   Esri snow/ice share 2025 (double weight) + Copernicus DEM max/mean
   elevation. No open district glacier-runoff projection is held
   (PyGEM-OGGM via NSIDC is login-walled); the map shows in-district
   snow/ice source context, not downstream dependence, and has no
   scenario. Transboundary upstream glaciers are not counted.
3. **Dust storms** — current modelled baseline only, gap stated.
   CAMS dust days >50 µg/m³ and dust concentration, 2023–2025 mean at
   district representative points, Global Wind Atlas mean wind,
   Esri bare-land share. No scenario dust projection; NASA MODIS
   dust-storm frequency is Earthdata-login-walled and not held.
   CAMS thresholds are descriptive, not official storm criteria.
4. **Extreme precipitation and floods** — current climate, gap
   stated. World Bank undefended flood hazard (100-year area share,
   depth ≥1 m share, 10-year area share; modelled, current climate)
   + HighResMIP Rx1day and >20 mm days 1995–2014. No SSP flood
   layer held. Rx1day +2.1 mm median by 2031–2050 is RCP8.5-like
   context, not an SSP.
5. **Heat waves** — computed. Baseline: ERA5 mean temperature
   2015–2024 (district point, temperature context), summer
   land-surface temperature 2025 (177/205 groups; missing
   renormalises), ET₀ normal 1991–2020. SSP2-4.5/SSP5-8.5: NEX
   summer tasmax change 2041–2060 vs 1995–2014 (median +2.3 °C /
   +3.0 °C) + ERA5 temperature + summer LST. No warm-spell duration
   (WSDI) series held; tasmax change is the book's other heat
   hazard indicator family, different ensemble/baseline.

## New download

NASA NEX-GDDP-CMIP6 ensemble-median monthly COGs (public AWS
bucket, no login): summer precipitation total and summer tasmax for
historical 1995–2014, SSP2-4.5 and SSP5-8.5 2041–2060,
area-weighted to district groups at 2 km equal-area. Aggregates are
cached in `work/nex_summer_cache.json` (not shipped); the district
values ship inside `data/climate_hazards.json` under `nex_summer`.
SSP1-2.6 ensemble-median files do not exist in that product
(verified 404, 2026-12-25).

## Checker guards

`scripts/check_site.py` asserts: plate IX in contents and page,
scenario switch offers exactly baseline/SSP2-4.5/SSP5-8.5 (no
SSP1-2.6 view), hazard JSON has five hazards × 205 groups with
values in 0–100, SSP views only for precipitation/heat, gap notes
present for glacier/dust/flood, adaptation link on every hazard,
five-language keys for all plate IX strings, the adaptation
deep link (`#imrs-rating`, language preserved), version 0.6.1.
