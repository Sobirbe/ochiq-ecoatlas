# Changelog — Ochiq EcoAtlas

## 2.1.1 — 2026-12-31

No observation values changed.

- Evidence quality ratings follow a corrected rule (docs/METHODS.md):
  9 raised, 23 lowered. A source link no longer counts as validation,
  and modelled data score low on method.
- PM2.5 trends say that the 2019-2020 rise is not confirmed by World
  Bank data: in profiles, the Atlas, reports and source records.

## 2.1.0 — 2026-12-31

No observation values changed.

- `reports.html`: brief factsheet, full report or comparison of two to
  six territories, with chosen themes and years, in five languages.
  Saved as Word (.docx), PDF through printing, or Excel tables. Reports
  are made in the browser; nothing is sent to a server.
- A value published only for a region is marked in district reports and
  is not charted or tested as a district series.
- Data page: any number of districts and regions at once. A notice names
  indicators that are not published for the chosen districts. Links with
  `region=` still work.
- The interactive analytical report is unchanged.

## 2.0.2 — 2026-12-31

No observation values changed.

- Territory profiles: one tab per theme on desktop and phone, with an
  "All" tab; the comparison panel stays visible while scrolling; the
  report button is beside the territory name.
- Trend statistics in profiles: change, Theil–Sen slope from five years,
  and a Mann–Kendall test from ten years. A direction is stated only
  when p < 0.05.
- Pages load about 25% less: Uzbek and Karakalpak letters have their own
  small font files.
- Source versions recorded for 14 more series, publication dates for 20 and
  retrieval dates for 6, only where documented
  (`scripts/apply_source_dates.py`). The rest stay blank.
- Source monitor repeats a failed request once before reporting it.

## 2.0.1 — 2026-12-31

No observation values changed.

- Place search accepts names in all five languages, old and new Uzbek
  spelling, and h/x variants. Version 2.0.0 matched only the current
  language and spelling.
- The Atlas saves the map as PNG or SVG again, with legend, period,
  source, licence and version.
- Unused version 1 code removed; the main script is 27% smaller.

## 2.0.0 — 2026-12-30

New interface. No observation values changed.

- Five destinations: Overview, Atlas, Territories, Data, About, at full
  width on desktop and one theme at a time on phones.
- Atlas: 71 mapped series, years, districts or regions, and a legend
  that shows every district in order of value.
- Territories: a profile for every region, district and city, and a
  comparison of up to four territories of the same level.
- Data: choose indicators, territory, years and table shape; export to
  CSV, Excel, JSON or GeoJSON with a codebook. Source records for all
  75 series are on the same page.
- `data/all_series.csv` holds all 75 series with a codebook.
- Region profiles show the median of the region's districts, or the
  most common class, where no official regional value exists.
- `measurement_type` corrected for 50 series.
- Overview shows six national figures, each with its calculation rule.
- Links from version 1.x redirect. The report is now `report.html`.
- New Karakalpak interface text awaits native review.

## 1.5.0 — 2026-12-29

Corrected map scales, PM2.5 exposure and population weights, Namangan aggregation, ranking labels and CSV filters, hotspot methods and spatial exclusions. No observation values changed.

Land degradation is experimental and descriptive. Two source DOI links were transcribed from existing licence records. See docs/METHODS.md for reference years and thresholds.

## 1.4.0 — 2026-12-29

Detailed district ecological report: all 75 series classified
into seven report themes (water; land/soils; air/PM2.5; hazards;
biodiversity/forest; climate/temperature; population/territory
context) under three labelled evidence levels — 1 district's own
value (66 series), 2 containing region/basin/ecoregion/named
place (5), 3 national/Aral-window (4). Near the top, "What is
district-level here?" gives per-district present/missing counts
per level (missing never zero) and the nesting of the district
inside region and ecoregion. Level 2/3 values are never shown as
district measurements and never allocated; percentiles, region
and neighbour medians and comparable-year change are shown only
for level 1. Core argument bullets are generated from the
strongest district signals (no composite, no causal claims),
then chart/map-backed thematic sections, UNEP (2025)
containing-system context rows on exact region match only
(Tashkent city has no 13-region row and none is substituted;
acknowledged, linked to `unep.html`, educational/non-commercial,
not copied wholesale), cross-boundary neighbours and shared
ecoregion, risks/assets, dynamic data gaps, methods/caveats,
print/PDF, and an evidence table + CSV with `evidence_level`
and `theme` columns. PM2.5 annual vs current snapshot stays
separate; land degradation stays modelled, not official
SDG 15.3.1; ecology-only, pressure series stay out.

About page (`about.html`, five languages, discreet homepage
lead and footer link, top navigation unchanged and single-row):
what the atlas is, why district level (modest contribution, no
first/only claim, not a copy of the UNEP atlas), who it serves,
the three evidence levels, scope with Ochiq Tuman cross-link,
how to read it, sources/licences/authorship/corrections,
limitations, and the update policy — no weekly update claim:
annual 20 (after source release), periodic 13, static 13,
normal 11, scenario 11, historical 7 (corrections only); live
temperature/current air are separate runtime fetches. The
weekly Monday monitor is a read-only source/integrity check,
never automatic replacement; candidate vintages are
quarantined, validated, diffed and approved before replacing
the last known good copy. Monitor run #6 failed on 2026-12-28
and is not green yet; it needs a rerun after merge (workflow
file untouched). Series passports and `data/catalogue.json`
now carry cadence class, trigger, reference period and update
status from the source manifest; `last_checked` stays null /
"not recorded" until a real check is recorded.

Fixes: rankings deterioration mode no longer recurses
(comparator captured before negation; all modes bookmarkable);
three `cmip6_highresmip_*_2031_2050_rcp85like_point` series
relabelled 2031–2050 RCP8.5-like in five languages (registry,
canonical registry, catalogue, passports; no duplicated series
labels per language); dead World Bank Data Catalog search URL
removed from the four `flood_hazard_*` series, direct file URL
kept; `scripts/check_sources.py` treats 502/503/504 as a
"temporarily unavailable, retry next run" warning like 403/429
(404/410 and other 5xx remain failures). No series values
changed. Scope unchanged: 70 ecological + 5 context.

## 1.3.0 — 2026-12-29

Benchmark Phase C. Series passports in Data only under
`data.html#src-<id>` (canonical five-language definition, unit /
direction / scope, spatial support, period / temporal support /
dataset type / scenario, normalised coverage — regional series
never shown as 0/206 — public-safe method without internal
document references, caveat, evidence quality and dimensions,
precision, limitations, source and URLs, source version /
publication / retrieval / last-checked shown not recorded when
null, licence verbatim, update frequency/path, JSON+CSV downloads
with bytes and SHA-256, copy-ready citation; field labels in five
languages). Data search plus theme/geography filters with URL
state `q/theme/geo/lang`; `#src-` anchors resolve under filters.
Versioned static catalogue `data/catalogue.json` (schema 1,
catalogue 1.3.0) generated by `scripts/build_catalogue.py` with
`data/release_history.json`, candidate boundary snapshot SHA-256
(vintage date not recorded), licence carve-outs (UNEP
educational/non-commercial, not CC BY; ODbL boundaries;
IMRS/HSE/CAREC no reuse; Open-Meteo), 75 series records,
non-series datasets and the UNEP collection of exactly 14 tables.
Tidy per-series CSVs `data/series/<id>.csv` for all 75 series
(missing blank with `value_status=missing`, true zero kept,
categorical text, Namangan combined not split, Aral exposed-bed
metric CSV); existing JSON URLs preserved; stage allowlist admits
CSVs only via validated catalogue paths (Tables 5/7 and removed
series never staged); manifest reads version/date from
`version.json`. Bookmarkable state: landing `year2` and effective
fixed classification in side-by-side, rankings
mode/year/quality/sort, Plates `hzview`, profile tab, Data
filters — validated, `replaceState`, defaults omitted.
Correctness: landing table twin follows the selected year
(primary year labelled in comparison), twin columns match,
regional twin lists regions, rankings map uses selected
year/mode values, compare medians over 205 groups,
`trend_eligible` derived from series-file years (groundwater
held), reset clears `year2`. Self-contained SVG/PNG export
(legend breaks, no-data, period/unit, classification, region,
spatial support, candidate-boundary note, date, version, stable
URL, licence/passport link, both side-by-side panels; filename
never null) and print footer with controls hidden. Guided
bundles collapsed on Plates (Aral/dust, heat, water stress, land
degradation; existing links only), SDG/Rio/NDC-NAP context
crosswalk once in Data About (not official reporting or district
targets; 15.3.1 modelled, not official), copy citations for
passport/Data/place, discreet homepage UNEP companion link.
Plate IX component coverage and leave-one-out sensitivity from
published components; no ensemble spread, significance, SSP1-2.6,
transitions or composite grade. Scope unchanged: 70 ecological +
5 context.

## 1.2.0 — 2026-12-29

UNEP companion page (`unep.html`, lazy `assets/unep.js`, no new top
navigation; linked from Plates contents, homepage Plates task and
Data Sources): the 14 deployed digitised tables from UNEP *Atlas
of Environmental Change — Republic of Uzbekistan* (2025) integrated
in six ecological chapters (climate/precipitation/snow; Aral basin
water; land, soils and vegetation productivity; forest and
shrubland; protected areas; seismic hazard) and five languages,
with original synthesis, native details per table (title, context,
geography, period, unit, caveats/quality markers, CSV download),
descriptor-driven rendering with pivots for Tables 6, 10 and 21,
printed-precision formatting (missing never zero, printed zero
kept, source errors preserved and marked). Educational/
non-commercial reproduction with acknowledgement only: not CC BY,
not a UNEP publication, no endorsement, commercial use requires
UNEP permission, underlying terms remain, no photographs, maps or
artwork. Ecological scope omissions in display: Table 9
irrigated-share column and Table 10 built-up class (faithful CSVs
retain them); Tables 5 and 7 stay repository-only and undeployed.
No registry, profile, ranking or report change; 75 series
unchanged. Sitemap 1,038 URLs.

## 1.1.1 — 2026-12-29

Authorship and rights page (`authorship.html`) in five languages:
Sobir Shukurov named as author, editor and project owner with ORCID;
independent-project/no-endorsement statement; digital/AI assistance
disclosed with editorial responsibility retained by the author;
original-work, code (MIT), data-compilation (CC BY 4.0 with
carve-outs), boundary-geometry (ODbL) and per-indicator licence
split stated without changing any licence grant; third-party,
UNEP non-commercial educational and IMRS/HSE/CAREC no-reuse
carve-outs restated; reuse, suggested citation and GitHub-issues
corrections route. Discreet footer, Data About and static-page
links; staged and in the sitemap. No data change.

## 1.1.0 — 2026-12-26

Scientific validation and production completion: hotspot
missing-data semantics (exceeded/assessed/unavailable/coverage per
geography; all-missing = No Data; incomplete coverage visually
distinct; none selected disables calculation); period-compatibility
modes separating contemporary conditions from historical structural
vulnerability; ranking tie precision unified across national/
regional ranks and top/bottom-ten boundaries with no overlapping
lists and rounded positives never conflated with true zeros;
spatial inference (seeded permutation Moran's I, Local Moran and
Gi* with Benjamini–Hochberg FDR, isolated geographies counted);
trend serial-dependence adjustment; inequality eligibility by
measurement scale; side-by-side year maps with identical fixed
classification; high-resolution PNG/SVG export with legend, period,
unit and attribution; upstream verification documented; scheduled
source-monitoring workflow proposed for owner application (not
merged). Ecology-only scope unchanged, no new indicators, no
composite index.

## 1.0.0 — 2026-12-26

Scientific, analytical, technical and visual upgrade (Phases 0–15,
see PROJECT_PROGRESS.md): adaptive indicator-aware formatting
(positive values never render as exact zero; `<0.01` below reporting
precision); registry-authoritative direction, precision, trend
eligibility, dataset type and multidimensional evidence quality
(separate from ranking eligibility); dynamic freshness; ranking
modes (condition / highest-lowest / improvement / deterioration)
with common comparable period, reporting-precision ties,
within-region ranks and CSV download; Theil–Sen + Mann–Kendall
trends with endpoint/relative/percentage-point distinction; map
year selector, fixed/quantile/equal-interval classification,
animation, region zoom, SVG download, full screen and shareable
URLs; national headlines with documented weighting; new Analysis
page (environmental inequality and population exposure, multi-
indicator hotspots without a composite index, Moran's I spatial
clustering, data-status table); source manifest, data dictionary
and geography crosswalk downloads; five-language quality pass and
accessibility improvements. Ecology-only scope unchanged: 75 series,
42 in district profile, 205 mapped groups / 206 units.

## 0.9.4 — 2026-12-26

No per-indicator source names: profile, plates, rankings, report,
static district pages, district card and table twins show
period/year + unit (with caveats/chips) only. One discreet Sources
link per page leads to the full citations once in Data
About/Sources; downloads keep full attribution; footer keeps only
minimal licence credits.


## 0.9.3 — 2026-12-26

Benchmark A+B: state/trend/confidence/freshness chips on district
indicator cards; why-we-measure/how-to-read microcopy per series;
independent-project disclaimer (not state/UNEP); compare tray
(district vs neighbour/region/national medians, up to two added
districts); one-page printable district ecological card; accessible
table twin with extremes, no-data count and CSV for landing and
plate maps. Ecological-only scope unchanged (75 series).

## 0.9.2 — 2026-12-26 (rankings)

- New Rankings page (`rankings.html`, nav + landing): best/worst
  districts by ecological indicator among the 205 boundary groups
  (206 units; Namangan city+district combined, population summed).
  Indicator selector (40 district-level numeric series), region
  filter with national ranks retained, top/bottom 10 (ties at the
  cut shown in full), full sortable table, choropleth with
  top/bottom map highlight and row-hover highlight, district click
  to profile, deep link `rankings.html?indicator=<id>&region=<code>`.
- Directionality: best/worst only for normative indicators
  (PM2.5, degradation, salinity, tree-cover loss, landslide and
  flood hazard, water deficit, land-surface temperature lower is
  better; vegetation, tree cover, soil carbon and biodiversity
  intactness higher is better). Climate/context/land-cover shares
  use highest/lowest. Regional/national/Aral context, modelled
  basin, coarse NEX, representative-point and categorical series
  are not ranked. Missing values excluded and counted, never
  zero; tied values share a competition rank. Short source +
  period beside the ranking; full citations stay in Data
  About/Sources. Five languages, latest Uzbek Latin.

## 0.9.1 — 2026-12-26 (citations)

- Full citation/reference repetition removed from every district,
  profile, plate, static district and analytical-report page. Each
  figure now shows only its short source (`source_short`, new
  registry field in both registries) and period, discreetly linked
  to `data.html#src-<id>`.
- Full citations moved to one place: the Data page About/Sources
  section (`data.html#about`, `data.html#sources`) — per series the
  full source, licence, source URLs and JSON download, plus the
  site-level entries for OpenStreetMap/HDX ODbL boundaries, the
  UNEP (2025) non-commercial educational acknowledgement, the
  IMRS/HSE Atlas (2026) structure and Open-Meteo (Copernicus/ECMWF,
  CC BY 4.0). The footer keeps only those short credits and a
  discreet Sources link.
- Denominator and caveat notes stay in place and are now visible
  beside the figure (geography badge, unit denominator, `note_key`
  caveats such as modelled point/basin, not-a-station, gross-loss
  artefact, Esri residual, Aral window), in five languages with the
  latest Uzbek Latin orthography.
- Downloads retain full attribution: `registry.json` now also
  carries `licence` and `source_urls` synced from the canonical
  registry; every series JSON carries
  `source_short`/`source`/`licence`/`source_urls`;
  `environment.csv` gained `source_short`/`source`/`licence`
  columns; the report evidence CSV keeps the full source; UNEP
  tables keep `data/atlas/provenance.json`. Licence-required
  attribution (UNEP acknowledgement, ODbL, CC BY/CC0 and the
  per-series licence text) is preserved in full in About/Sources
  and in the downloads — only on-page repetition was removed.
- Scope unchanged: ecological only, 75 series (42 in district
  profile, 33 elsewhere), plates I–XII, five languages.

## 0.9.0 — 2026-12-26 (optimisation and scope)

- Optimisation release: 15 series removed from the site, then all
  pressure/resource series, water withdrawal and Plate XII
  solar/wind removed by owner decision (111 → 96 → 75 series;
  files retained in the repository, not deployed; former Plate
  XIII zones renumbered XII).
- Static district pages rebuilt with Douglas–Peucker-simplified
  locator paths (1,030 pages, about 166 MB → 68 MB); data centre
  loads only the registry; plates fetch in parallel; hazards and
  Aqueduct use slim runtime JSON with the full files as downloads.

Earlier history is in `version.json`, `README.md` and `docs/`.
