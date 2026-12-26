# Analytical ecological report (v0.8.0)

Every district — and every region — has a client-side analytical
ecological report, in the site's five languages (Uzbek Latin in the
latest orthography, Ö/Ğ/Ş/Ç; Uzbek Cyrillic; Karakalpak, with
district names falling back to Uzbek Latin, never invented; Russian;
English).

- Deep link: `index.html?soato=<district-or-region-code>&report=analytical`
  (add `&lang=uz|uz-Cyrl|kaa|ru|en`). A Report button on every
  district and region profile opens it.
- Structure: real locator (national + region + enlarged district),
  context strip, **core argument bullets first** (bold claim +
  evidence number + section link, no causal claims), then detailed
  sections — Water, Land, Air, Hazards, Biodiversity, Climate and
  groundwater — then priorities and watchlist, methods and caveats, and an
  evidence table (downloadable as CSV). Charts and real choropleths
  (205 district groups, chosen territory outlined, legend with the
  selected value and district median) throughout.
- Print / PDF is client-side (`@media print`, A4-friendly); no server
  rendering.
- Citations (v0.9.1): rows, chart/map captions and the evidence
  table show the short source + period linked to
  `data.html#src-<id>` (full citations once in Data About/Sources);
  caveat notes stay visible beside the figures and the evidence
  CSV download keeps the full source text.

## Scope (hard rule)

Ecological indicators only. The only context is **population, area
and temperature**. There are no socio-economic indicators or
sections in the report — those live on Ochiq Tuman, which the report
crosslinks only. Pressure/resource series (cropland, built area,
emissions, solar/wind/hydropower potential, water withdrawal) were
removed from the site 2026-12-26 and do not appear. The site checker
guards the report's indicator table against pressure or
socio-economic ids entering it.

## Evidence rules

- Latest value at or before the report date, actual year labelled;
  missing stays missing, never zero (an unrecorded protected-area
  value is not 0).
- Regional and national values are labelled context, never copied to
  districts. Groundwater (G3P) is national context only; no district
  value exists. In a region report, district indicators are the
  median of the region's districts, labelled with n and range.
- Modelled values are labelled modelled wherever the number travels
  (Aqueduct basin allocation, CAMS point, ACAG grid, hazard
  percentile composites — order indicative).
- Percentiles and medians use the 205 district groups; Namangan city
  + district stay combined, never split.
- **PM2.5:** the latest annual ACAG population-weighted exposure and
  the current CAMS/Open-Meteo snapshot (fetched client-side, hourly
  modelled point, dated) are shown separately, never spliced and
  never in the same chart series.
- Baselines are not mixed (CHELSA 1981–2010 vs ERA5 1991–2020;
  projections 2041–2060 against 1995–2014; SSP1-2.6 is a stated gap).
- Boundaries are candidate research geometry, not official.
  Karakalpak text awaits native review.
