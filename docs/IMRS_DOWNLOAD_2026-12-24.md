# IMRS/HSE sources — download integration 2026-12-24 (v0.5.0)

> **Internal research notes — not deployed, not licensed for reuse.** Kept in the repository for reproducibility; excluded from the website by the deploy allowlist (`scripts/stage_site.py`). Transcription with attribution is not a licence (see LICENSE-DATA.md carve-outs).


Owner instruction: "Download all." All 24 spatial sources in
`IMRS_HSE_ATLAS_SOURCES.md` were attempted. **65 new series published**
(site 30 → 95; canonical registry 40 → 118, published 83). Ecological
only; temperature/population/area context; PM2.5 ecological. Profile
shows a curated subset (`show_in_profile`); every published series is in
the data centre and downloadable. Karakalpak labels draft, native
review pending.

## Published by source
- Flood hazard WB 0064236 (CC BY): 10/100/500-yr flooded share +
  100-yr depth ≥1 m. National 100-yr flooded 22,281 km²; Bektemir
  53.0% top. Undefended modelled, not observed.
- Dust: NASA MODFDS/MCD19A2 Earthdata-login blocker (401/403) —
  CAMS modelled dust concentration, days >50/>100 µg/m³ (descriptive
  cut-offs, not storm criteria), AOD 2023–2025 points published,
  labelled not MODIS, do not trend.
- CROPGRIDS (CC BY): 10 crops + major-10 + all-173 harvested/physical
  shares c.2020. Cotton 902,271 ha, wheat 1,277,858 ha nationally.
  Alfalfa/maize totals flagged low in source.
- ERA5 via Open-Meteo (CC BY): precipitation annual + 1991–2020
  normal (90–1,373 mm), FAO-56 ET0 (not ERA5 evaporation — API nulls
  verified), soil moisture, mean temperature context. Point/modelled.
- Esri Sentinel-2 LULC (CC BY): 8 class shares 2017/2020/2025 from
  160 m overview sample, not full 10 m census; 2017 vintage flagged.
- GHS-BUILT-V (CC BY): volume density/total 1975–2020 (projections
  excluded), 8.07 → 19.22 bn m³.
- CMIP6: NEX-GDDP (CC0) precip 2041–2060 vs 1995–2014 SSP2-4.5
  +6.3% / SSP5-8.5 +7.5% ensemble median, coarse, do not rank;
  HighResMIP extremes Rx1day/>20 mm days/dry spell points.
- Copernicus DEM GLO-90: mean/min/max elevation, slope, ≥15° share.
- Köppen-Geiger (CC BY): dominant-class share 1991–2020 and
  2041–2070 SSP2-4.5 (class labels held categorical).
- Hydropower HP-CA (CC BY): operating capacity/count, planned
  capacity; unlocated/outside plants never allocated (Tuyamuyun Main
  150 MW outside polygons excluded, documented).
- HydroLAKES (CC BY 4.0 verified — not non-commercial): area share +
  count; Muynak 38.5% old Aral shoreline polygon.
- RESOLVE Ecoregions (CC BY): dominant share; 8 ecoregions present;
  Muynak 48% covered (Aral water in source).
- Global Wind Atlas (CC BY): 100 m mean 2.3–7.8 m/s, Nukus 7.1.
- Natural Earth / OSM verified base layers; USGS grid reconstructed
  from parameters (ScienceBase 403). OSM verify flags Yangi Toshkent
  tumani not in 206 universe — owner decision, not added.

## Held — downloaded/computed, NOT published
- Irrigated areas (Meier) **CC BY-NC 3.0**; GRIT rivers **CC BY-NC
  4.0** — non-commercial, excluded from CC BY release.
- CAWater Aral Sep 2020–2026 (2,614.6 → 1,826.4 km²) — no licence
  stated, pending SIC ICWC permission.
- Land productivity dynamics — trend window unverified.
- GEBCO Aral window subset obtained (context, not district).
- Solar PVOUT — licence CC BY but download URLs 404 after rebuild.
- PyGEM glaciers — NSIDC Earthdata login blocker, upstream context.
- ArcGIS Aral Temporal — inaccessible (CONT_0001), not substituted.
- CDS ERA5/CMIP6 direct — registration blocker; open alternatives used
  and labelled.
