# UNEP Atlas of Environmental Change — source inventory for Ochiq EcoAtlas

> **Internal research notes — not deployed, not licensed for reuse.** Kept in the repository for reproducibility; excluded from the website by the deploy allowlist (`scripts/stage_site.py`). Transcription with attribution is not a licence (see LICENSE-DATA.md carve-outs).


Inspected 2026-12-23 at the project owner's instruction ("use it as one of
sources for our site"; "U can copy. It is open."). Facts and metadata only
are recorded here; no atlas text or map artwork is reproduced in this
document.

## Bibliographic record

- United Nations Environment Programme (2025). *Atlas of Environmental
  Change — Republic of Uzbekistan*. Geneva. (Russian edition:
  *Атлас изменений окружающей среды — Республика Узбекистан*.)
- ISBN 978-92-807-4242-8 · Job number ROE/2724/GA ·
  DOI 10.59117/20.500.11822/48932 ·
  https://wedocs.unep.org/20.500.11822/48932 ·
  https://www.unep.org/resources/report/atlas-environmental-change-republic-uzbekistan
- Copy inspected: https://www.cawater-info.net/library/rus/ecoatlas-uz.pdf
  (221 pages, A3; PDF created 2025-11-20). Page numbers below are PDF
  pages; printed folios run about 4 lower.
- Responsible editors A. A. Medvedev, N. M. Dronin (Institute of Geography,
  Russian Academy of Sciences); lead authors Medvedev, Dronin, V. S.
  Dekhnich; project coordinators M. Billo, O. Atymtaev (UNEP). Partners
  named on the title spread include the Russian Ministry of Science and
  Higher Education, Institute of Geography RAS, Lomonosov Moscow State
  University (Geography Faculty) and Uzbekistan's Ministry of Ecology,
  Environmental Protection and Climate Change.
- Framing: 60 years of satellite observation plus global/national/regional
  data; Rio conventions and SDG 6/15 reporting; sister atlases for
  Kyrgyzstan and Tajikistan.

## Licence — read before copying anything

The disclaimer page (PDF p.3) states, in substance: © 2025 UNEP; the
publication may be reproduced in whole or in part, in any form, for
**educational or non-commercial purposes without special permission,
provided the source is acknowledged**; UNEP appreciates receiving a copy
of any publication using it as source material; **no use for resale or
other commercial purposes without prior written UNEP permission**
(unep-communication-director@un.org). Maps and illustrations are
© as indicated and the author collective. ISS photography © RSC Energia /
Institute of Geography RAS; photographs © Shutterstock — **do not reuse
the photographs**. Names/boundaries carry the standard UN disclaimer.

Consequences for Ochiq EcoAtlas (non-commercial, attributed — compatible):

1. **Copy/digitise with attribution** is permitted for atlas plates,
   tables and derived values, with the citation above on the page and in
   the data manifest, and a note that the site is non-commercial. Sending
   UNEP a copy/link of the resulting publication is requested, not
   required.
2. **Underlying third-party data keeps its own licence.** Many plates are
   redraws of global products (ERA5, TerraClimate, ESA, Hansen, Aqueduct,
   WDPA, Soviet-era atlases, National Atlas of Uzbekistan 2020, Red Data
   Book 2019, "national coordinators"). Where the underlying product is
   open, replicate from the product, not from the printed plate — better
   resolution, updateable, cleaner licence. Where it is not (Shutterstock,
   ISS, some national-coordinator layers), do not copy.
3. The owner's "it is open" instruction is recorded here; the licence
   statement above is what actually governs reuse.

## Structure (contents, PDF p.9)

| Chapter | Printed pp. | Content |
|---|---|---|
| 1 Introduction | 6–11 | goals, audience, methodology/data quality tiers, geoportal |
| 2 Drivers of change | 13–45 | 2.1 climate change; 2.2 demography & infrastructure |
| 3 Water resources | 46–81 | runoff, irrigation, reservoirs, SDG 6, response |
| 4 Land resources | 82–129 | land cover, soils/salinity, degradation, SDG 15.3 |
| 5 Forest resources | 130–153 | forest cover/change, carbon, restoration |
| 6 Biodiversity | 154–191 | vegetation/fauna, Red Book, protected areas, KBA |
| 7 Natural hazards | 192–214 | relief, earthquakes, mudflows, glaciers, floods, drought |
| References | 214–217 | ~110 entries |

Each thematic chapter follows: key aspects → general characterisation
(plates) → towards the SDGs → response measures. **Our atlas plates
should mirror this**: plate = map + "what changed" + honest-geography
badge + response/context, per theme.

## Plate and table inventory, mapped to our registry/roadmap

Registry today: 29 indicators (16 carry-over, 8 water published,
3 candidate-later, 2 gaps). Roadmap phases 2 land, 3 air ex-PM2.5,
4 drought/climate, 5 waste/emissions, 7 live/fire.

### Ch.2 Drivers — climate (PDF pp.17–41)

Plates (source / period): Köppen–Geiger classes now vs 2071–2100 RCP8.5
(Beck et al., 1 km); Local Climate Zones; MODIS time series 2004–2024
(4 plates — snow/vegetation phenology family); ERA5-Land trends 1960–2023
(mean/max/warm-period temperature); TerraClimate trends 1960–2023;
snow-cover depth trend 1960–2024; climatic water deficit (2 plates);
precipitation trends; HadGEM3-GC31-LL SSP1-2.6 expected temperature and
precipitation change by 2040 (100 km). Table: regional climate-trend
rates (national mean, max/min region) 1960–2023 and 1990–2023.

- Air-temperature plates: **excluded by our scope decision** (stays on
  Ochiq Tuman) — cite as historical context only, link out.
- Replicate with open data (Phase 4): precipitation trend/normals,
  climatic water deficit trend (extends our `climatic_water_deficit`
  normal), snow-cover share/season, Köppen class per district
  (categorical context), LCZ for large cities (heat plate, with LST).
- New candidates: expected 2040 precipitation change (modelled,
  100 km — regional context only, never district-ranked); MODIS
  phenology (green-up timing) as priority-2.
- Digitise: regional climate-trend table values (attributed) as
  regional context until our own ERA5/TerraClimate zonal run replaces
  them.

### Ch.2 Drivers — demography & infrastructure (PDF pp.42–49)

Tables: population 2000–2020 by sex/urban-rural; regional population
density; settlement counts; **built-up area by region 1970s vs 2023**
(km², growth %, stable/new/disappeared/expanded settlements — from DLR
World Settlement Footprint 10 m + Soviet General Staff maps). Plates:
settlement footprint, built-up dynamics 1970→2023, OSM infrastructure.

- Maps to `built_up_share_ghsl` (carry-over) and Phase 2 GHSL built-up
  growth 1975–2020. Atlas regional built-up table is directly digitisable
  (attributed) as regional context; district values must come from
  WSF/GHSL zonal stats, not the printed table.
- New candidate: settlement-count change / disappeared settlements
  (regional, historical) — context plate, not a maintained series.

### Ch.3 Water (PDF pp.51–86) — our Phase 1, already live

Tables: Aral basin runoff formation by country (Amu/Syr km³ and %);
agreed withdrawal limits; reservoir inflow sources and forecast decline
2021–30 / 2041–50 (Nurek, Toktogul, Andijan, Charvak…). Plates: FAO
irrigated areas; HydroSHEDS/WaterGAP runoff volume; dams (Global Dam
Watch + digitised); lakes/reservoirs volume (HydroSHEDS/GRanD);
historical hydrography (1963/1981/1999/2020 atlases); OSM water network;
national-coordinator water plates; Aqueduct water stress; water-balance
types (1985); SDG 6 indicators from National Statistics Committee
(nsdg.stat.uz, 2 plates); Freshwater Ecosystems Explorer water-ecosystem
areas (3 plates).

- Already ours: `baseline_water_stress` (Aqueduct), GSW surface water,
  Aral area series, drinking-water share, withdrawal by sector.
- Replicate (priority): Freshwater Ecosystems Explorer / SDG 6.6.1
  water-ecosystem extent change (open, district-aggregable — extends
  GSW); irrigated-area share (`irrigated_area_share`, candidate-later —
  FAO GMIA + modern cropland products); reservoir/lake area change
  (`reservoir_lake_area_change`, candidate-later — GSW per named water
  body); nsdg.stat.uz SDG 6 series check against SIAT.
- Digitise/cite: runoff-formation and withdrawal-limit tables (basin
  context plate); reservoir forecast table (modelled context, labelled).
- Gaps confirmed by atlas: groundwater and river-flow district series
  (`groundwater_level_salinity`, `river_flow_gauges` stay gaps);
  water-quality trends not traceable since 2000 (executive summary) —
  document, do not invent.

### Ch.4 Land (PDF pp.87–134) — our Phase 2

Plates: ESA CCI land cover; GlobCover; **ESA WorldCover 2021 (10 m)**;
historical land use (1963); bare ground 2010 (30 m); soil salinity
chemism (1976, 1:2.5M); soils (1981/2009); pasture types/load/
productivity (1994 forage map + modern); cropland extent/change
(Potapov 2021); CCI land-cover change 2000–2010; salinised soils on
irrigated massifs (1975–82 imagery) and soil-salinity change
(Ivushkin 2019); MODIS 2004–2024; NDVI change, EVI, LAI, land
productivity dynamics (LPD); cropping intensity GCI30; national-
coordinator land plates (3); soil organic carbon GSOC v1.5; forest
carbon fluxes (Harris 2021, also Ch.5). Tables: EVI trend by land-cover
class 2000–2014 (national + Karakalpakstan/Khorezm); cropland
primary-production degradation by region 2001–2020 (weak/medium/strong
ha); pasture degradation by region (area, degraded share, productivity
loss %); EVI trends by pasture vegetation type.

- Replicate Phase 2: WorldCover composition (already planned);
  NDVI/EVI trend and LPD-style productivity-degradation share by
  district (MODIS/GIMMS — new priority-1 candidate
  `land_productivity_degradation_share`, SDG 15.3.1 family);
  soil salinity share (Ivushkin/Global Soil Salinity — candidate
  `soil_salinity_share`); SOC stock (GSOC — candidate, modelled label);
  cropland share/change and cropping intensity (candidate);
  bare-ground share (candidate, desertification plate).
- Digitise: regional degradation tables (cropland, pasture) as
  attributed regional context; replace later with our zonal runs.
- Historical context only: 1963/1976/1981/1994 Soviet plates — cite,
  optionally show as scanned historical plate under the UNEP licence
  with attribution, never as current data.

### Ch.5 Forest (PDF pp.135–157)

Plates: tree cover continuous fields (Sexton 2013); forest cover change
(Hansen); historical forest (1963); national-coordinator forest plates;
forest carbon fluxes; reforestation potential (250 m); canopy height
(ETH Sentinel-2 10 m, in sources list); Forest Landscape Integrity
Index; global land change 1982–2016 (Song). Tables: closed-forest
(>10%) area by region 2000 vs 2010; forest/shrub primary-production
degradation by region 2001–2020.

- Ours: `forest_area` regional carry-over (13 regions, to 2023).
  Atlas warns global vs national forest figures diverge strongly —
  keep both labelled, never splice (already our rule).
- Replicate: Hansen tree-cover loss/gain district aggregates
  (candidate `tree_cover_change`); canopy-height mean (candidate,
  priority-2); FLII (context only).
- Digitise: regional closed-forest 2000/2010 table as attributed
  context.

### Ch.6 Biodiversity (PDF pp.159–195) — mostly new to us

Plates: vegetation zones, landscape structure, geobotanical map (1954),
zoogeographic regions, physico-geographic regionalisation (1963
family); species richness (BiodiversityMapping/IUCN-BirdLife 10 km);
Biodiversity Habitat Index; Biodiversity Intactness Index (Impact
Observatory/PREDICTS 100 m); Red Data Book 2019 species plates (6);
protected areas (WDPA + national coordinators); ecoregions; Key
Biodiversity Areas; nature protection (1989); NatureMap conservation
priority (10 km); bioclimatic ecosystem resilience BERI. Table: EVI
trend inside protected areas 2000–2024 by named area.

- Ours: `protected_areas` regional carry-over. WDPA redistribution
  terms still to verify before district share (docs/GAPS.md) — atlas
  use does not clear WDPA terms for us.
- New candidates (priority-2, modelled/context badges): species
  richness (10 km grid → district aggregate, labelled modelled range
  overlap, not observed); BII; protected-area EVI trend per named area
  (digitise table, attributed); KBA/ecoregion membership as district
  context tags (categorical, no ranking).
- Not reusable: Red Book species range artwork beyond UNEP licence
  terms for the plate itself; underlying ranges are IUCN/BirdLife —
  replicate only under their terms.

### Ch.7 Natural hazards (PDF pp.197–218) — mostly new to us

Plates: relief (SRTM); seismic zoning (1963) + earthquake intensity/
recurrence table (MSK-64); mudflow (sel) hazard; glacier change;
landslide susceptibility (SRTM geomorphometric indices); earthquakes
(USGS); national-coordinator hazard plates; Aqueduct flood risk;
emergency-ministry event database processing; glaciers (GLIMS);
drought (TerraClimate); statistics-committee disaster plates (2).

- New candidates: flood-risk share (Aqueduct — same pipeline as water
  stress, priority-1 candidate `flood_risk_share`); seismic hazard
  class per district (categorical context, digitise zoning with
  attribution or replicate from GEM); mudflow/landslide susceptibility
  (modelled, priority-2); glacier area in upstream basins (GLIMS,
  context); disaster events/affected (SIAT/nsdg check — regional).
- Phase 7 fire (FIRMS) has no atlas counterpart — our addition.

## What we take, in order

1. **Now (attributed digitisation, regional/national context):**
   built-up area by region 1970s→2023; Aral runoff formation +
   withdrawal limits; reservoir inflow forecast; cropland and pasture
   degradation by region; closed-forest area 2000/2010; protected-area
   EVI trends; regional climate-trend rates. Each as a labelled
   `source: UNEP Atlas 2025, table N` context series, replaced by our
   own zonal computation when the phase lands.
2. **Replicate from open products (district-aggregated, maintained):**
   WorldCover composition, NDVI/EVI/LPD degradation, soil salinity,
   SOC, cropland/cropping intensity, Hansen tree-cover change,
   Freshwater Ecosystems extent, irrigated share, reservoir change,
   Aqueduct flood risk, precipitation/deficit/snow trends, species
   richness/BII (modelled badges).
3. **Historical plates as context** (1963–1999 Soviet/National Atlas
   redraws) under UNEP non-commercial licence with attribution, in a
   clearly dated "historical plate" frame — never mixed with live data.
4. **Never:** Shutterstock/ISS photographs; commercial use; presenting
   national-coordinator or Red Book layers as our measurements;
   district-ranking coarse modelled grids (2040 climate, BERI, BHI).

## Proposed plate structure mirroring the atlas

Landing themes stay Water / Land / Air ex-PM2.5 / Drought & waste /
Living. Add atlas plates: **Aral** (live), **Water stress & irrigation**,
**Land degradation & salinity**, **Forest & greening (Yashil Makon)**,
**Biodiversity & protected areas**, **Hazards (flood, mudflow, seismic)**,
each plate: map → what changed (years) → district/region table →
response/context → source & licence line. Chapter order follows the
atlas (drivers → water → land → forest → biodiversity → hazards) so a
reader of the printed atlas recognises the site as its live successor.

## Attribution line to use on site

> Source: United Nations Environment Programme (2025). *Atlas of
> Environmental Change — Republic of Uzbekistan*. Geneva.
> https://wedocs.unep.org/20.500.11822/48932 — reproduced for
> non-commercial educational purposes with acknowledgement, per the
> publication's licence. Ochiq EcoAtlas is not a UNEP publication.
