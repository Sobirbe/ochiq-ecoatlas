# Uzbek Latin orthography (v0.7.5)

Law **ZRU-1184** of 21 October 2026, effective **22 April 2027**, changes
four Uzbek Latin letters. This site adopts the new spelling early
(v0.7.5, 25 December 2026):

| Old | New | Example |
|---|---|---|
| Oʻ / O‘ / O' | **Ö** | O‘zbekiston → Özbekiston |
| Gʻ / G‘ / G' | **Ğ** | G‘arbiy → Ğarbiy, yog‘in → yoğin |
| Sh / sh | **Ş / ş** | shamol → şamol, Toshkent → Toşkent |
| Ch / ch | **Ç / ç** | cho‘l → çöl, Chirchiq → Çirçiq |

- **ng** is no longer a separate letter; its spelling is unchanged
  (dengiz, yangi, Qönğirot — the ğ there is the old g‘).
- The **tutuq belgisi stays**, written **ʼ** (U+02BC): maʼlumot,
  sanʼat, eʼlon. Apostrophe variants (‘ ’ ` ʻ) in Uzbek Latin text
  were normalised to it where they are not part of ö/ğ.

## What was converted

Uzbek Latin display text only, everywhere it is shown or downloaded:

- UI strings (`assets/language.js`, Uzbek column) — including the
  Uzbek display name of the site itself, **Oçiq EcoAtlas**, and
  references to the sister site in Uzbek sentences (Oçiq Tuman).
  The English proper name stays "Ochiq EcoAtlas"; the repository,
  URLs and slugs (`ochiq-ecoatlas`, `ochiq-tuman`) are unchanged.
- District and region names (`name_uz_lat` in
  `data/district_names.json` and in the Aqueduct/GSW download
  JSON+CSV files), so map, locator and legend labels follow.
- Indicator labels and definitions (`uz-Latn` in
  `data/registry.json` and `data/indicator_registry.json`), plate
  titles/introductions and legend/unit labels (`assets/app.js`).
- The Uzbek subtitle in `README.md` and the language list in
  `docs/METHODS.md`; Uzbek label literals in build scripts
  (`scripts/integrate_v07_registry.py`, `scripts/build_siat_water.py`).
- Ecoregion names in the Karakalpak column of `language.js`: those
  entries are the documented Uzbek Latin fallback (Karakalpak names
  not yet sourced), so they convert with the Uzbek text they fall
  back to.

Converter: `scripts/uz_latn.py` (`convert()`), so future data imports
can be normalised the same way. Note that some build scripts copy
district names from the Ochiq Tuman repository; until that site
converts, a rebuild would reintroduce old spellings there — the
checker guard below fails if that happens.

## What was not touched

- **Karakalpak** text (its own Latin orthography keeps sh/ch and
  ǵ/ó/á/ı/ń/ú), **Russian**, **English** and **Uzbek Cyrillic** —
  verified value-for-value unchanged outside the Uzbek Latin fields.
  English `sh`/`ch` is never converted.
- **Identifiers**: URLs, slugs, SOATO codes, series ids and file
  names (`surface_water_permanent_share`, `chelsa_…`,
  `aral_sea_remaining_water_area_chang_2025`), theme ids, unit keys.
- **Verbatim citations and foreign names** inside Uzbek strings,
  protected as documented exceptions in `scripts/uz_latn.py`:
  `CHELSA` (acronym), `Chang` only as a surname in citation context
  ("Chang va boshq. (2025)" — the dust word chang converts to çang),
  `Change` (UNEP *Atlas of Environmental Change* title), `BSh`
  (Köppen–Geiger class code), `Qaraqalpaqsha` (Karakalpak endonym),
  and English method fragments embedded in some registry definitions
  (`English`, `checked`, `figshare`, `published`, `share`, `shared`).
- The `kaa_names_note` row: Karakalpak text shown only in Karakalpak
  mode, in every column.
- Historical names in English prose (e.g. "Ochiq Iqlim (until
  2026-12-23)" in `version.json`, the rename note in `README.md`).

## Search

District/region search accepts both spellings. Query and index both
pass through `norm()` in `assets/app.js`, which folds the new letters
back to the old digraphs (ö→o', ğ→g', ş→sh, ç→ch) and drops
apostrophe variants, so `Özbekiston`, `O‘zbekiston`, `O'zbekiston`
and `Ozbekiston` match alike, as do `Şaxrixon`/`Shaxrixon` and
`Çimboy`/`Chimboy`. Cyrillic input keeps working (ў/ғ fold to the
same forms).

## Guard

`scripts/check_site.py` fails if any Uzbek Latin string in
`language.js` (Uzbek column, plus the ecoregion fallback), the
registries, district/region names, the download files or the
`app.js` unit/period arrays still contains Oʻ/Gʻ/Sh/Ch (any
apostrophe variant, either case) outside the exceptions above, and
checks that the search fold is present in `norm()`.
