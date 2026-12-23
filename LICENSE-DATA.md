# Data licence — Ochiq EcoAtlas

The Ochiq EcoAtlas **data compilation** — the indicator registry, codebook,
derived tables, documentation and the selection/arrangement of published
tables — is licensed under the **Creative Commons Attribution 4.0
International (CC BY 4.0)** licence:
https://creativecommons.org/licenses/by/4.0/

Attribution: cite **"Ochiq EcoAtlas project (2026), Ochiq EcoAtlas — Environment
and climate of Uzbekistan's districts and regions, version 0.1.0"** with
the site/repository URL, and cite the underlying source of each figure
(named in the registry) with its year, unit and spatial-support class.

## The CC BY / ODbL boundary

Two different licences sit side by side in this project, and the boundary
between them matters:

- **CC BY 4.0** covers the compilation named above and the indicator
  values derived from CC BY / open sources, as documented per indicator in
  the registry `licence` field. Reuse with attribution; no share-alike.
- **ODbL 1.0** covers the **boundary database**: district boundary GeoJSON
  is a derivative database of OpenStreetMap under the Open Database
  License, with HDX COD-AB (CC BY-IGO) gap-assignment components. Anyone
  redistributing the boundary geometry, or a derivative database of it,
  must attribute OpenStreetMap contributors and license the derivative
  database under ODbL. Aggregating indicator values over the boundaries
  does not make those values ODbL — the values keep the licence recorded
  in the registry — but the geometry itself, and district area derived
  directly from it, carry the ODbL terms. The boundaries are candidate
  research geometry, not official boundaries.
- **SPEIbase drought data (Phase 4)** is also ODbL. That layer is kept
  isolated and separable in downloads so its share-alike terms do not
  attach to the CC BY compilation around it.

## Underlying-source terms

No licence is claimed over third-party data beyond the compilation rights
above. Per source (the registry `licence` field for a specific indicator
wins over this summary):

- **SIAT / stat.uz** official aggregate statistics: reusable with
  attribution; series reproduced unmodified except documented
  placeholder-year exclusions.
- **Ochiq Mahalla** compilation layers: CC BY 4.0. Underneath them:
  Copernicus Sentinel data free with attribution; Landsat / NASA open;
  GHSL open with attribution; TerraClimate CC0/CC BY depending on version
  (the version used is recorded in the registry).
- **JRC Global Surface Water**: free, no restriction; cite EC JRC/Google.
- **WRI Aqueduct 4.0**: CC BY 4.0, attribution required; basin-level
  modelled values must keep their modelled label.
- **ESA WorldCover**: CC BY 4.0 (2020/2021 editions).
- **CAMS via Open-Meteo** (Phase 3): CAMS CC BY 4.0; Open-Meteo free tier
  is non-commercial with attribution — this site is non-commercial, and
  the terms must be revisited if that ever changes.
- **ERA5 / ERA5-Land** (Phase 4 candidates): CC BY 4.0 since July 2025;
  CDS account required for retrieval.
- **EDGAR** (Phase 5): EU reuse with attribution; current terms to be
  re-verified at build time before publication.
- **NASA FIRMS / Black Marble / MODIS**: NASA open science; FIRMS API key
  required for API access.
- **WDPA** protected-area polygons: redistribution terms not yet verified
  — no WDPA-derived district values are published until they are.
- **Uzhydromet** station data (air quality, climate normals, river
  gauges): no reuse terms published — not used; documented as a gap in
  `docs/GAPS.md` pending negotiation.

Code is MIT-licensed; see `LICENSE`. Methods and the full source-terms
table are in `docs/METHODS.md`.
