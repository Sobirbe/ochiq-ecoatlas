# Detailed district ecological report (v1.4.0)

Every district — and every region — has a client-side detailed
ecological report, in the site's five languages (Uzbek Latin in the
latest orthography, Ö/Ğ/Ş/Ç; Uzbek Cyrillic; Karakalpak, with
district names falling back to Uzbek Latin, never invented; Russian;
English). The report is where the atlas's district-level evidence
lives: regional and national atlases give the big picture, and this
report shows how one district sits inside those larger systems
without pretending their values are the district's.

- Deep link: `index.html?soato=<district-or-region-code>&report=analytical`
  (add `&lang=uz|uz-Cyrl|kaa|ru|en`). A Report button on every
  district and region profile opens it.
- Structure: real locator (national + region + enlarged district),
  context strip, **"What is district-level here?"** evidence summary
  near the top, **core argument bullets** generated from the
  strongest district signals (bold claim + evidence number + section
  link, no composite, no causal claims), then chart/map-backed
  thematic sections covering **all 75 series** — Water; Land and
  soils; Air and PM2.5; Hazards; Biodiversity and forest; Climate
  and temperature; Population, area and temperature context — then
  UNEP containing-system context, cross-boundary context
  (neighbours, shared ecoregion), priorities/watchlist and assets,
  data gaps, methods and caveats, and an evidence table
  (downloadable as CSV with `evidence_level` and `theme` columns).
  Charts and real choropleths (205 district groups, chosen
  territory outlined, legend with the selected value and district
  median) throughout.
- Print / PDF is client-side (`@media print`, A4-friendly); no server
  rendering.
- Citations: rows and captions show period/year + unit only; full
  citations live once in Data About/Sources (`data.html#sources`,
  per series `data.html#src-<id>`), reached by the discreet Sources
  link. Caveat notes stay visible beside the figures and the
  evidence CSV download keeps the full source text.

## Three evidence levels

Every figure belongs to one labelled level, used throughout the
report (chips on rows, evidence table, CSV `evidence_level`):

1. **District evidence** (66 series): the district's own value —
   measured, aggregated from a grid, by feature polygons, or a
   representative point. Percentile, median of the region's
   districts, neighbours' median and comparable-year change are
   shown only at this level.
2. **Containing system** (5 series + UNEP region rows): the region,
   modelled basin, ecoregion identity or named place containing or
   affecting the district (protected areas, forest area, Aqueduct
   water stress and flood risk, dominant ecoregion).
3. **National context** (4 series + UNEP national rows): whole
   country or Aral-window values (groundwater, Aral area series,
   exposed-bed proxy).

The summary near the top counts, for this district, how many rows
at each level carry a value and how many are missing (registry
series plus UNEP context rows). Level 2 and 3 values are **never
presented as district measurements and never allocated** to the
district; no regional value is divided, copied or modelled down.
A district sits inside region, basin, ecoregion, airshed and hazard
systems — the nesting is stated, and neighbours/shared systems are
shown in the cross-boundary section without causal overclaim.

## UNEP containing-system context

Rows from the 14 digitised UNEP *Atlas of Environmental Change —
Republic of Uzbekistan* (2025) tables are included as level 2/3
context where they are relevant to the district's region or basin:
a value is shown **only on an exact region match**, labelled with
the region, period and level, with a short acknowledgement and a
link to the full table on `unep.html` (not copied wholesale).
Tashkent city has no row in the 13-region tables and no other
region's value is substituted; the gap is stated. The companion
page's scope omissions stay omitted (Table 9 irrigated-share
column, Table 10 built-up class). Named-reservoir Table 8 has no
district mapping and is not allocated; the seismic city table is
shown only for Tashkent city districts, labelled city context.
UNEP material is educational/non-commercial with acknowledgement,
not CC BY; this is not a UNEP publication.

## Scope (hard rule)

Ecological indicators only. The only context is **population, area
and temperature**. There are no socio-economic indicators or
sections in the report — those live on Ochiq Tuman, which the report
crosslinks only. Pressure/resource series (cropland, built area,
emissions, solar/wind/hydropower potential, water withdrawal) were
removed from the site 2026-12-26 and do not appear. The site checker
guards the report's indicator table against pressure or
socio-economic ids entering it, and guards that the seven themes
cover all 75 series exactly once with the level classification
above.

## Evidence rules

- Latest value at or before the report date, actual year labelled;
  missing stays missing, never zero (an unrecorded protected-area
  value is not 0). Missing rows are listed in the data-gaps section.
- Regional and national values are labelled context, never copied to
  districts. Groundwater (G3P) is national context only; no district
  value exists. In a region report, district indicators are the
  median of the region's districts, labelled with n and range.
- Modelled values are labelled modelled wherever the number travels
  (Aqueduct basin values, CAMS point, ACAG grid, hazard percentile
  composites — order indicative). Land degradation is a modelled
  estimate, not the official SDG 15.3.1 indicator.
- Percentiles and medians use the 205 district groups; Namangan city
  + district stay combined, never split. Change is shown only for
  comparable yearly series (`trend_eligible`), first vs latest with
  years; projections and normals are not a trend.
- **PM2.5:** the latest annual ACAG population-weighted exposure and
  the current CAMS/Open-Meteo snapshot (fetched client-side, hourly
  modelled point, dated) are shown separately, never spliced and
  never in the same chart series.
- Baselines are not mixed (CHELSA 1981–2010 vs ERA5 1991–2020;
  projections 2041–2060 against 1995–2014; SSP1-2.6 is a stated gap).
- Boundaries are candidate research geometry, not official.
  Karakalpak text awaits native review.
