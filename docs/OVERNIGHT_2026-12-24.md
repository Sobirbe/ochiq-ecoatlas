# Overnight atlas mirroring — 2026-12-24

> **Internal research notes — not deployed, not licensed for reuse.** Kept in the repository for reproducibility; excluded from the website by the deploy allowlist (`scripts/stage_site.py`). Transcription with attribution is not a licence (see LICENSE-DATA.md carve-outs).


Scope (owner, 2026-12-24): **solely ecological indicators**. Allowed
context only: temperature, population living in the district,
territory/area. PM2.5 included as ecological. Housing amenities
(sewage/gas/hot water/heating) and drinking-water provision removed
from EcoAtlas (stay on Ochiq Tuman); checker guards the scope.

## Digitised from UNEP Atlas 2025 (attributed, non-commercial)
15 tables, 388 rows in `data/atlas/` with provenance + QA checks
(247 checks, 26 flagged source errors — values as printed, flags in
qa_checks.json; do not publish flagged cells without footnotes).
Built-up by region already present, verified.

## Replicated district series (205 groups)
Aqueduct riverine flood risk score; Hansen tree cover ≥30% 2000 and
gross loss 2001–2025 (annual artefact 2015–18 — never chart yearly);
SDG 15.3.1 land degradation share; soil salinity ECe>4 share 2024;
SoilGrids SOC stock (suppressed <50% valid cells); GLOBIO MSA 2015
modelled; landslide high-susceptibility share; PM2.5 exposure
2015–2024. Context: population (SIAT), area (candidate geometry),
temperature live Open-Meteo tile + LST series.
ESA WorldCover assessed, not computed (exact zonal = batch job;
overview shortcut rejected with evidence).

## IMRS/HSE atlas sources
See docs/IMRS_HSE_ATLAS_SOURCES.md — 24 transcribed spatial sources,
P1 queue flood hazard/dust/CROPGRIDS/Sentinel-2 LC/GHS built-up
volume/irrigated areas/land productivity. Book universe 195 units
vs our 206 — recompute, never join directly.

## Plates
plates.html mirrors chapters: Water/Aral, Land, Forest,
Biodiversity, Hazards, Air.
