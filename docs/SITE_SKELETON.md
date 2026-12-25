# Ochiq EcoAtlas — site skeleton (Phase 0 + Phase 1 water)

Built locally 2026-12-23; Phase 1 water integrated the same day (v0.2.0).
**Historical skeleton — scope superseded 2026-12-25**: ecological +
labelled pressure/resource context + temperature/population/area
context; PM2.5 included as ecological; temperature allowed context.
This file is internal and not deployed (deploy allowlist).

## Pages

- `index.html` — landing (one sentence, multi-script search incl. SOATO,
  national choropleth with theme switcher Water / Land / Air (ex-PM2.5) /
  Drought & waste / Living conditions, three entry tasks). With
  `?soato=<7-digit>` it is the district profile; with `?soato=<4-digit>`
  (or `?region=`) the region profile. `profile.html` redirects here
  preserving the query. `?lang=uz|uz-Cyrl|kaa|ru|en` (`cy` alias accepted),
  `?theme=` preselects a landing theme.
- Profile: locator hierarchy (nation / region / district enlarged,
  neighbours muted, Aral + rivers overlay, regional borders), headline
  tiles (drinking-water, Aqueduct stress, vegetation, LST, sewage,
  built-up), five theme tabs; every card carries value, year/period,
  rank (never for Aqueduct modelled basin), district/region medians,
  trend (2020 break marker for drinking-water), geography badge, warning
  note and source. Water tab: drinking, ever-water, permanent, stress,
  climatic deficit, sewage, withdrawal-by-sector (national, sector table
  with residual + energy memo). Combined Namangan values resolve to the
  combined group with a badge. Region profiles show regional/national
  series in their honest geography, district medians labelled as medians,
  and a district table.
- `aral.html` — atlas plate: cropped Aral-basin map (remaining water
  blue, exposed bed sandy, Amu/Syr lines, regional borders), legend,
  chart of the two published area series drawn separately (Kravtsova
  2005; Chang et al. 2025 — never spliced), GSW v1.5 Aral+delta window
  metrics table (labelled window, not sea-only), findings cards (both
  published series + withdrawal by sector), methods note.
- `data.html` — data centre: 24-series catalogue with theme filter,
  geography badges, warning notes, per-series JSON downloads, bulk
  downloads (environment CSV, registries, all Phase 1 water CSV/JSON
  datasets, names/boundaries/Aral-rivers), licences, Phase 1 hooks table
  (all live).

## Reuse from Ochiq Tuman

Boundary geometry (`data/boundary_source.geojson`, display-simplified to
`data/boundaries.geojson`, 205 groups/206 codes, candidate not official),
`district_names.json` verbatim (Karakalpak names null → Uzbek Latin
fallback, native review pending), Aral/river geometry extracted from
`language.js` (`OT_ARAL`/`OT_RIVERS` → `data/aral_rivers.json`), map
machinery (projector, regional-border clip overlay, locator) adapted
from `index.html`, palette/atlas frame, five-language row pattern
(`assets/language.js`, 106 keys). Centred titles, no duplicated headings,
no author credit, mobile no-overflow (verified in `qa/` screenshots).

## Data

`scripts/build_data.py` regenerates everything from the Ochiq Tuman
workspace copy; values are copied verbatim, never recomputed. The 16 carry-over series are split for lazy loading (`data/series/<id>.json`,
fetched on first use); the 8 Phase 1 water series live in
`data/water_<id>.json` (+ `data/aral_gsw_window.json` for the exposed-bed
proxy) with full datasets alongside as CSV/JSON. `data/environment.csv`
is the 16-series long-format download.

**Which registry is canonical?** `data/indicator_registry.json` is the
canonical catalogue — every indicator, every status (16 carry-over + 8
published + 3 candidate_later + 2 gap = 29), definitions and licences.
`data/registry.json` is the published site view derived from it (24:
carry-over + published) that the front end renders.
`data/water_phase1_hooks.json` is only an integration-status manifest
and carries no values. If metadata conflict, the canonical catalogue
wins; for values, the series/dataset files win. The checker asserts the
three agree.

## Phase 1 water (data/water*) — live

`data/water_phase1_hooks.json` is the integration manifest: 8 entries,
all `status: "live"`, no values. The generic Aral candidate split into
two method-specific published series (Kravtsova 2005 / Chang et al.
2025); the permanent/seasonal candidate became the published permanent
share. Warnings that must travel with the numbers are in `docs/WATER.md`
and in five-language `note_*` strings rendered on cards, map caption and
data centre. To add a future series: add its file in the series shape,
register it in the canonical catalogue as `published` and in
`data/registry.json` under its theme, add a hook entry — the checker
fails until all three agree.

## QA

`python3 scripts/check_site.py` — files, exclusions, LST, canonical/site/
hooks agreement, Phase 1 warnings and spot values (Nukus, Qamashi break,
withdrawal residual/memo, Aral series, GSW window), language parity,
names, boundaries, centred titles, mobile guards, no author credit, no
stale Phase-1-pending text. Screenshots in `qa/`: Phase 0 set plus
`water-*` (landing water / Nukus profile / Aral plate in en/uz/kaa +
mobile). Serve locally with `python3 -m http.server` (fetch of JSON
does not work from `file://`).
