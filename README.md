# Ochiq EcoAtlas

Renamed from **Ochiq Iqlim** on 23 December 2026; repository and site moved to `ochiq-ecoatlas` (GitHub redirects the old repository URL).

**O‘zbekiston tumanlari va hududlarining atrof-muhit va iqlimi**
**Ўзбекистон туманлари ва ҳудудларининг атроф-муҳити ва иқлими**
**Ózbekstan rayonları hám aymaqlarınıń qorshaǵan ortalıǵı hám klimatı**
**Окружающая среда и климат районов и регионов Узбекистана**
**Environment and climate of Uzbekistan's districts and regions**

A dedicated environmental and climate observatory for the districts and
regions of Uzbekistan: water and the Aral Sea, land and vegetation, air
(other than PM2.5), drought and dust, waste and emissions, and living
conditions — at district and region level, in five languages, with every
figure carrying its source, year and honest geography.

Sister site to [Ochiq Tuman](https://sobirbe.github.io/ochiq-tuman/)
(district data observatory) and Ochiq Mahalla. Ochiq Tuman keeps the
summary — including current air temperature and PM2.5, which are
**excluded from Ochiq EcoAtlas by design** and linked, never duplicated.
Land-surface temperature is included here and always labelled
"surface temperature — not air temperature".

Status: **pre-release, version 0.7.0**, live at
https://sobirbe.github.io/ochiq-ecoatlas/ — 111 series, atlas plates I–XIII.
Plate IX (v0.6.0) publishes the five IMRS/HSE climate hazards hazard-only
(baseline + SSP2-4.5/SSP5-8.5 where open data exists; SSP1-2.6 gap stated);
the full adaptation rating lives on Ochiq Tuman. Plates X–XIII (v0.7.0)
add CHELSA January/July climate normals 1981–2010, G3P groundwater
storage anomaly as national context (no district values), solar/wind
potential, and Köppen/ecoregion names. See
[`docs/CLIMATE_HAZARDS.md`](docs/CLIMATE_HAZARDS.md) and
[`docs/IMRS_PLATES_V07.md`](docs/IMRS_PLATES_V07.md). Nothing is announced.
Repository setup steps are in [`docs/REPO_SETUP.md`](docs/REPO_SETUP.md).

## What is registered

**Which registry is canonical?** `data/indicator_registry.json` is the canonical catalogue — every indicator, every status (carry-over, published, candidate, gap), with definitions and licences. `data/registry.json` is the published site view derived from it (carry-over + published only) that the front end renders. `data/water_phase1_hooks.json` is only an integration-status manifest and carries no values. If metadata conflict, the canonical catalogue wins; for values, the series/dataset files win. The checker asserts the three agree.

Every indicator carries its source, unit, spatial-support class, coverage,
licence, update path, status, and five-language labels and definitions
(O‘zbekcha Latin, Ўзбекча Cyrillic, Qaraqalpaqsha, Русский, English).

- **16 carry-over series** from Ochiq Tuman's environment theme, minus air
  temperature and PM2.5: dwellings with sewage / natural gas / hot water /
  heating (district-measured, SIAT); vegetation cover and change, summer
  land-surface temperature (population-weighted), built-up share and
  climatic water deficit (district-aggregated grid); pollutants released,
  protected areas, forest area and three waste series (regional context);
  total water withdrawal (national context).
- **8 Phase 1 water series, published** (`docs/WATER.md`): drinking-water
  provision as % of apartments (houses) by district (SIAT 2631, 2010–2025,
  2020 break flagged, placeholder zeros null); ever-water share 1984–2024
  and permanent-water share 2022–2024 by district group (JRC Global Surface
  Water v1.5); baseline water stress score (WRI Aqueduct 4.0, modelled
  basin, allocated by area); water withdrawal by sector (national only,
  unlisted residual and energy memo item flagged); two published Aral Sea
  area series kept separate (Kravtsova 2005; Chang et al. 2025) and the
  GSW Aral+delta window exposed-bed proxy (window, not sea-only).
- **Later candidates and documented gaps** with status: reservoir/lake
  change, water depletion/variability, irrigated area; groundwater and
  river flow are gaps.

Five of the 24 published series are district-measured (four housing
amenities plus drinking-water provision); the rest are aggregated grid,
modelled basin, regional, national or Aral-window context, labelled as
such wherever they appear. Missing values stay missing, never zero; regional
and national values are never presented as district values.

## Documentation

- [`docs/ROADMAP.md`](docs/ROADMAP.md) — phases 0–8, from foundations and
  water/Aral to release.
- [`docs/METHODS.md`](docs/METHODS.md) — spatial-support classes, the
  admission test, scope decisions, licence/source-terms table.
- [`docs/GAPS.md`](docs/GAPS.md) — what is not published and why,
  including the air-temperature / PM2.5 exclusion.
- [`docs/REPO_SETUP.md`](docs/REPO_SETUP.md) — exact manual steps to create
  the repository and enable GitHub Pages.
- [`version.json`](version.json) — version, counts, limitations.
- [`CITATION.cff`](CITATION.cff) — how to cite.

## Languages and limitations

Five languages from launch. Karakalpak labels and definitions are drafts
pending native review (the Karakalpak subtitle above included), and
Karakalpak district names are not yet sourced — they fall back to Uzbek
Latin and are never invented. District boundaries are candidate research
geometry (OpenStreetMap `admin_level=6` + HDX COD-AB gap assignment, an
ODbL derivative), not official boundaries; grid-aggregated series use 205
district groups with Namangan city + district combined.

## Licence

Code: MIT ([`LICENSE`](LICENSE)). Data compilation: CC BY 4.0, with
boundary geometry under ODbL and underlying sources under their own terms
— see [`LICENSE-DATA.md`](LICENSE-DATA.md) and the per-indicator `licence`
field in the registry. Cite the project as in `CITATION.cff`, and cite the
underlying source of each figure with its year, unit and spatial-support
class.

Corrections via GitHub issues.
