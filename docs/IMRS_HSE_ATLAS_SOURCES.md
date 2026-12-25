# IMRS/HSE Atlas — spatial-data sources inventory

> **Internal research notes — not deployed, not licensed for reuse.** Kept in the repository for reproducibility; excluded from the website by the deploy allowlist (`scripts/stage_site.py`). Transcription with attribution is not a licence (see LICENSE-DATA.md carve-outs).


Source book photographed by the project owner 2026-12-24: *Атлас.
Влияние изменений водно-климатических условий на развитие экономики
Узбекистана* (Atlas: Impact of changing water-climate conditions on
Uzbekistan's economic development), timeline 1980–2020–2050, IMRS with
HSE (Institute of Natural Resource Economics and Climate Change;
Faculty of Geography and Geoinformation Technologies). The owner
instructed: use the sources used in this book; open sources.

Transcribed from the book's "Источники пространственных данных"
(Spatial data sources) spread. Access dates printed as 2026. Licence
column is our assessment to verify at build time, not printed in book.

**Administrative universe warning:** the book's final rating includes
**195 administrative units of an initial 199**; Denau city counted
inside Denau district, Davlatobod and Yangi Namangan inside Namangan
city, Uchquduq city inside Uchquduq district, because socio-economic
data were missing for those units. Our universe is **206 districts /
205 grid groups**. Book values must never be joined to our districts
without a crosswalk; prefer recomputing from the open source on our
boundaries.

## Transcribed source list

### 1. General geographic data (all maps)
1. **Natural Earth** 1:10m free vector/raster — naturalearthdata.com.
   Public domain. Already our Aral/rivers base.

### 2. Thematic data
2. **Central Asia Equal Area Projection and Model Grid** — USGS
   ScienceBase item 6851c9bdd4be027dac17e7e7. US gov, public.
   Modelling grid, not an indicator.
3. **Central Asia Flood Hazard: Fluvial Flood Hazard Maps
   (Undefended)** — World Bank Data Catalog 2023, dataset 0064236.
   Open (CC BY family, verify). **District-extractable: flood hazard
   depth/extent by return period — priority 1, complements Aqueduct
   flood risk with regional modelling.**
4. **Climate extreme indices and heat stress indicators from CMIP6**
   — Copernicus C3S Climate Data Store 2022, DOI 10.24381/cds.776e08bd.
   Copernicus licence, free registration. Heat-stress is air-
   temperature family: **excluded scope** except precipitation
   extremes (priority 2, modelled, regional context).
5. **Climatological Monthly Frequency of Dust Storm over Land** —
   NASA Earthdata GES DISC MODIS. NASA open. **District dust-storm
   frequency — priority 1 for Air ex-PM2.5 plate.**
6. **CMIP6 global climate projections** — Copernicus C3S CDS.
   Precipitation change 2050 context only, coarse, never district-ranked.
7. **Copernicus Global DEM** — OpenTopography OT.032021.4326.1.
   Free. Elevation/slope district context, mudflow susceptibility input.
8. **CROPGRIDS** 173 crops — Figshare DOI 10.6084/m9.figshare.22491997.
   CC BY. **Crop-area composition by district — priority 1 land.**
9. **ERA5 monthly averaged single levels 1940–present** — ECMWF C3S,
   DOI 10.24381/cds.f17050d7. Precipitation/evaporation/soil moisture
   district trends (temperature excluded); registration/API key.
10. **Esri Sentinel-2 Land Cover** — ArcGIS Living Atlas. CC BY 4.0
    (verify). Annual 10 m land cover — alternative/complement to ESA
    WorldCover, district composition priority 1.
11. **GEBCO gridded bathymetry** — gebco.net. Open. Aral basin depth
    context plate only.
12. **GHS-BUILT-V R2023A** built-up volume 1975–2030 — JRC,
    DOI 10.2905/AB2F107A-03CD-47A3-85E5-139D8EC63283. CC BY.
    **Built-up volume/height growth by district — priority 1.**
13. **Global Irrigated Areas** — PANGAEA DOI 10.1594/PANGAEA.884744.
    CC BY. **Irrigated-area share (our candidate_later) — priority 1.**
14. **Global Land Productivity Dynamic Dataset** — Science Data Bank
    dataSetId 847558246402097152. Verify licence. **Land productivity
    dynamics / degradation share SDG 15.3 family — priority 1.**
15. **Global PyGEM-OGGM Glacier Projections RCP/SSP v1** — NSIDC
    hma2_ggp. Open. Upstream glacier volume context, not district.
16. **Global River Topology (GRIT)** — Zenodo 17435232 (2025).
    CC BY. River network density/length by district, basin context.
17. **High-resolution 1 km Köppen-Geiger 1901–2099 constrained CMIP6**
    — Figshare 21789074. CC BY. District climate-class context tag
    (categorical; temperature-derived but class label, owner decision
    if scope-excluded — default context only).
18. **HP-CA Hydropower Plants in Central Asia** — Zenodo 13320645
    (2025). CC BY. Point layer, capacity by district/region.
19. **HydroLAKES** — HydroSHEDS. Free for non-commercial/research
    (verify). Lake/reservoir area by district, named water bodies.
20. **OpenStreetMap** — ODbL. Already our boundaries/infrastructure.
21. **OSM-Boundaries** — osm-boundaries.com. ODbL derivative; our
    boundary cross-check.
22. **RESOLVE Ecoregions and Biomes 2017** — ArcGIS Hub. CC BY.
    District ecoregion context tags, biodiversity plate.
23. **Temporal Study of the Aral Sea 1974–2015** — ArcGIS Dashboard
    ced66d62c2814c4ca770acdefc3c0a66. Dashboard, underlying data
    access to verify; Aral shoreline history candidate.
24. **CAWater-Info monitoring of Aral water surface and wetlands** —
    cawater-info.net/aral/data/monitoring_amu.htm. Access/licence to
    verify; Aral area time series candidate, cite SIC ICWC.

## Contents/plates visible in photograph (right page, titles truncated)

Pages: 6 administrative-territorial; 12 physical map; 14 climatic
zones; 16–17 mean temperature (excluded scope); 18 annual
precipitation; 20 natural landscapes; 22 degradation of agricultural
lands; 24 dust-storm frequency; 26 potentially flooded areas; 30
river basins; 32 Aral area change; 34 water resources volume; 38
glacier runoff; 42 arable-land boundaries; 43 water use; 44 water
intake level; 46 hydraulic structures; 48 solar energy resources;
50 wind energy resources; 51 expected changes; 52 population
distribution; 56 expected annual changes; 56 expected number changes;
58 expected summer changes; 58 expected index changes.
Titles beyond the photograph edge are **not transcribed — do not
guess**; ask owner for contents page photo if exact plate titles needed.
Solar/wind resource plates (pp.48/50) suggest Global Solar Atlas /
Global Wind Atlas sources not visible on this spread — candidates.

## Priority district-extractable queue

P1: flood hazard (3), dust-storm frequency (5), CROPGRIDS (8),
Sentinel-2 land cover (10), GHS built-up volume (12), irrigated
areas (13), land productivity dynamics (14).
P2: ERA5 precipitation/soil moisture (9), DEM terrain (7), GRIT
rivers (16), hydropower points (18), HydroLAKES (19), ecoregions
(22), Aral temporal/CAWater (23/24), Köppen class (17).
Context only: CMIP6/extremes (4/6), glaciers (15), GEBCO (11).
Excluded: air-temperature/heat-stress series.
