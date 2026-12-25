#!/usr/bin/env python3
"""Ochiq EcoAtlas site checker. Exit 1 on any failure.

Checks: required files, JSON validity, 16 carry-over + 8 Phase 1 water
series published (24 on site) with temperature/PM2.5 excluded and LST
present, canonical-catalogue consistency (data/indicator_registry.json
is canonical; data/registry.json is the published site view;
data/water_phase1_hooks.json is status-only, all live), Phase 1 water
warnings carried in metadata/labels/notes (drinking % of apartments +
2020 break + placeholder zeros null, withdrawal national-only with
residual/memo, GSW v1.5 ever vs permanent, Aral two published series
not spliced + GSW window labelled, Aqueduct modelled basin), spot
values, five-language parity, names/boundaries, centred/mobile CSS,
no author credit, no stale "Phase 1 pending" text.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FAIL = []


def check(cond, msg):
    print(("ok  " if cond else "FAIL") + " " + msg)
    if not cond:
        FAIL.append(msg)


def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return json.load(fh)


def text(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return fh.read()


WATER_IDS = ["drinking_water_provision_share", "surface_water_extent_share",
             "surface_water_permanent_share", "baseline_water_stress",
             "water_withdrawal_by_sector",
             "aral_sea_remaining_water_area_kravtsova_2005",
             "aral_sea_remaining_water_area_chang_2025",
             "aral_exposed_bed_area"]
REQUIRED = ["index.html", "aral.html", "data.html", "profile.html",
            "assets/style.css", "assets/language.js", "assets/app.js",
            "data/district_names.json", "data/boundaries.geojson",
            "data/aral_rivers.json", "data/registry.json",
            "data/indicator_registry.json", "data/environment.csv",
            "data/water_phase1_hooks.json", "scripts/build_data.py",
            "data/siat_drinking_water.csv", "data/siat_drinking_water.json",
            "data/siat_water_withdrawal_national.csv",
            "data/siat_water_withdrawal_national.json",
            "data/gsw_district_surface_water.csv",
            "data/gsw_district_surface_water.json",
            "data/aqueduct_district_water_stress.csv",
            "data/aqueduct_district_water_stress.json",
            "data/aral_area_published.csv", "data/aral_area_published.json",
            "data/aral_gsw_window.csv", "data/aral_gsw_window.json",
            "docs/WATER.md"]
for rel in REQUIRED:
    check(os.path.isfile(os.path.join(ROOT, rel)), f"exists {rel}")

registry = load("data/registry.json")
inds = registry["indicators"]
ids = [i["id"] for i in inds]
by_id = {i["id"]: i for i in inds}
EXCLUDED = {"temperature_current", "pm25_current",
            "pm25_exposure_population_weighted"}
check(len(inds) == 111, f"111 ecology+context indicators on site (got {len(inds)})")
check(len(ids) == len(set(ids)), "registry ids unique")
check("pm25_exposure_population_weighted" in ids, "PM2.5 included as ecological (2026-12-24)")
check(not (set(ids) & {"sewage_share","gas_share","hot_water_share","heating_share","drinking_water_provision_share"}), "socio-economic/housing amenities removed (ecology-only scope)")
check({"population_context","district_area_context"} <= set(ids), "population+area context present")
check("summer_lst_population_weighted" in ids, "LST included")
check(all(w in by_id and by_id[w]["theme"] == "water" for w in WATER_IDS if w!="drinking_water_provision_share"),
      "8 Phase 1 water series registered under theme water")
check(registry["themes"] == ["water", "land", "air", "hazards", "biodiversity"],
      "five themes in switcher order")
check(registry["map_indicator"]["water"] == "surface_water_permanent_share", "landing water map defaults to permanent surface water")
check("flood_hazard_undefended_100y_area_share" in registry.get("map_options",{}).get("hazards",[]), "hazards map options IMRS flood")
check(not ({"irrigated_area_share_meier","river_network_density_grit","aral_west_east_water_area_cawater_september"} & set(ids)), "NC/no-licence IMRS series held off site")
check({"cams_dust_concentration_mean_annual_point","era5_precipitation_normal_1991_2020_point","wind_speed_100m_mean","crop_cotton_harvested_area_share_cropgrids","landcover_crops_share_esri"} <= set(ids), "IMRS P1 series on site")
for theme, mid in registry["map_indicator"].items():
    check(mid in ids, f"map indicator for {theme}: {mid}")
check("canonical" in registry.get("canonical_note", "")
      and "indicator_registry.json" in registry["canonical_note"],
      "registry.json carries canonical-registry note")
for m in inds:
    check(set(m["labels"]) >= {"uz-Latn", "uz-Cyrl", "kaa", "ru", "en"}
          and all(m["labels"].values()),
          f"{m['id']} labels in five languages")
    s = load(m["series_file"])
    if m["id"] == "aral_exposed_bed_area":
        check(s["record"]["ever_water_minus_seasonality_any_km2"] > 40000,
              "aral_exposed_bed_area window proxy value present")
    else:
        check(s["id"] == m["id"] and bool(s["values"]),
              f"{m['id']} series file has values")

full = load("data/indicator_registry.json")
carry = [i["indicator_id"] for i in full["indicators"]
         if i["status"] == "carry_over"]
published = [i["indicator_id"] for i in full["indicators"]
             if i["status"] == "published"]
check(len(carry) == 12 and set(carry) <= set(ids), "canonical ecological carry_over 12 on site")
check(len(published) == 99, "canonical published 99")
check(sorted(carry + published) == sorted(ids),
      "site registry == canonical carry_over + published")
check(not [i for i in full["indicators"]
           if i["status"] == "candidate_phase_1"],
      "no candidate_phase_1 left (all landed)")
check(full["counts"]["total_registered"] == 131 and full["counts"]["removed_scope"] == 5 and full["counts"]["candidate_later"] == 13, f"canonical counts {full['counts']}")
check("canonical" in full.get("canonical_note", ""),
      "indicator_registry.json declares itself canonical")
check(any(i["indicator_id"]=="pm25_exposure_population_weighted" and i["status"]=="published" for i in full["indicators"]), "catalogue PM2.5 published ecological")
for i in full["indicators"]:
    if i["status"] == "published":
        check(set(i["definition"]) >= {"uz-Latn", "uz-Cyrl", "kaa", "ru", "en"}
              and all(i["definition"].values()),
              f"{i['indicator_id']} definition in five languages")
        check(i["series_file"] == by_id[i["indicator_id"]]["series_file"],
              f"{i['indicator_id']} series_file agrees site/canonical")

hooks = load("data/water_phase1_hooks.json")
check(hooks["status"] == "live", "water hooks manifest status live")
check(sorted(h["id"] for h in hooks["planned_series"]) == sorted(WATER_IDS),
      "hook ids == published water ids")
for h in hooks["planned_series"]:
    check(h["status"] == "live" and os.path.isfile(os.path.join(ROOT, h["file"])),
          f"hook {h['id']} live -> {h['file']}")
    check("values" not in h, f"hook {h['id']} carries no values (status only)")

# --- Phase 1 warnings must travel with the numbers ---
drink = load("data/water_drinking_water_provision_share.json")
check("drinking_water_provision_share" not in by_id, "drinking-water provision removed from ecology-only site (data file retained for Ochiq Tuman)")
vals = [v for row in drink["values"].values() for v in row]
check(0 not in [v for v in vals if v is not None]
      and sum(v is None for v in vals) == 116,
      "drinking placeholder zeros are null (116 cells, no 0% shown)")
check(drink["values"]["1735401"][-1] == 97.6, "Nukus drinking 2025 = 97.6%")
qam = drink["values"]["1710220"]
check(qam[drink["years"].index(2019)] == 95.6
      and qam[drink["years"].index(2020)] == 10.8,
      "Qamashi 2019->2020 break present in data (95.6 -> 10.8)")

wd = load("data/water_water_withdrawal_by_sector.json")
check(by_id["water_withdrawal_by_sector"]["spatial_support"]
      == "national_context" and list(wd["values"]) == ["1700"],
      "withdrawal by sector is national only (1700)")
i25 = wd["years"].index(2025)
resid = (wd["values"]["1700"][i25]
         - wd["sectors"]["water_withdrawal_irrigation"][i25]
         - wd["sectors"]["water_withdrawal_industrial_communal_technical"][i25])
check(abs(resid - (-16.4)) < 0.01, f"withdrawal 2025 residual {resid:.1f} (unlisted)")
check(wd["sectors"]["water_withdrawal_energy_total"][i25] == 3614.6,
      "energy total memo item present (never added)")
check(abs(wd["sectors"]["water_withdrawal_irrigation"][i25]
          / wd["values"]["1700"][i25] * 100 - 89.3) < 0.05,
      "irrigation share 2025 = 89.3%")

for wid, nukus in [("surface_water_extent_share", 4.4732),
                   ("surface_water_permanent_share", 1.653),
                   ("baseline_water_stress", 2.95372)]:
    s = load(by_id[wid]["series_file"])
    check(len(s["values"]) == 205 and "1714401+1714212" in s["values"],
          f"{wid}: 205 groups, Namangan combined")
    check(abs(s["values"]["1735401"][0] - nukus) < 1e-9,
          f"Nukus {wid} = {nukus}")
check("v1.5" in by_id["surface_water_extent_share"]["source"]
      and "1984" in by_id["surface_water_extent_share"]["period"],
      "GSW extent labelled v1.5 ever-water 1984-2024")
check(by_id["surface_water_permanent_share"]["period"] == "2022–2024",
      "GSW permanent labelled 2022-2024 epoch")
check(by_id["baseline_water_stress"]["spatial_support"]
      == "district_aggregated_modelled_basin"
      and "modelled" in by_id["baseline_water_stress"]["labels"]["en"],
      "Aqueduct labelled modelled basin")
aq = load("data/aqueduct_district_water_stress.json")
nuk = [r for r in aq["records"] if r["map_group"] == "1735401"][0]
check(nuk["bws_cat_dominant"] == 2, "Nukus Aqueduct dominant cat medium-high")

krav = load("data/water_aral_sea_remaining_water_area_kravtsova_2005.json")
chang = load("data/water_aral_sea_remaining_water_area_chang_2025.json")
check(krav["values"]["aral"][0] == 67100 and krav["values"]["aral"][-1] == 19370,
      "Kravtsova series 1957 67,100 -> 2003 19,370 km2")
check(chang["values"]["aral"][0] == 25722.76
      and chang["values"]["aral"][-1] == 7168.68,
      "Chang series 2000 25,722.76 -> 2019 7,168.68 km2")
check(krav["id"] != chang["id"], "Aral published series kept separate (not spliced)")
win = load("data/aral_gsw_window.json")["record"]
check(abs(win["ever_water_minus_seasonality_any_km2"] - 45127.477) < 0.01
      and abs(win["seasonality_permanent12_km2"] - 5810.121) < 0.01,
      "GSW window exposed proxy 45,127 / permanent 5,810 km2")
check(by_id["aral_exposed_bed_area"]["spatial_support"] == "aral_window_context",
      "exposed bed badge is Aral+delta window, not sea-only")

app = text("assets/app.js")
for needle, msg in [
        ("aralChartSvg", "Aral plate published-series chart"),
        ("aral_gsw_window.json", "Aral plate GSW window metrics"),
        ("sectorTable", "withdrawal sector hierarchy table"),
        ("residual_unlisted", "withdrawal residual row"),
        ("memo_not_added", "energy memo labelled not added"),
        ("breakYear", "drinking 2020 break marker"),
        ("aqueduct_district_water_stress.json", "Aqueduct dominant category"),
        ("CAT_KEYS", "modelled-basin category labels"),
        ("map_options", "landing water map selector"),
        ("combined_namangan", "combined Namangan badge"),
        ("note_key", "per-indicator warning notes rendered")]:
    check(needle in app, f"front end: {msg}")
check("baseline_water_stress\" ? null : rankOf" in app,
      "Aqueduct districts are not ranked")

names = load("data/district_names.json")
check(len(names["districts"]) == 206 and len(names["regions"]) == 14,
      "206 districts / 14 regions")
check(all(d["name_kaa_lat"] is None for d in names["districts"]),
      "Karakalpak district names unsourced -> Uzbek fallback (never invented)")
geo = load("data/boundaries.geojson")
check(len(geo["features"]) == 205, "205 boundary map groups")
check(any("+" in f["properties"]["map_group"] for f in geo["features"]),
      "combined Namangan group present")
aral = load("data/aral_rivers.json")
check(bool(aral["aral"]["water"]) and bool(aral["aral"]["dry"])
      and bool(aral["rivers"]["amu"]) and bool(aral["rivers"]["syr"]),
      "Aral water/dry rings + Amu/Syr lines present")

lang_js = text("assets/language.js")
rows = re.findall(r'^\["([a-z0-9_]+)",', lang_js, re.M)
check(len(rows) == len(set(rows)) and len(rows) >= 100,
      f"language rows unique ({len(rows)} keys)")
for code in ['"uz"', '"uz-Cyrl"', '"kaa"', '"ru"', '"en"']:
    check(code in lang_js, f"language {code} offered")
for key in ["geo_district_aggregated_modelled_basin", "geo_aral_window_context",
            "note_drinking", "note_surface_extent", "note_surface_permanent",
            "note_baseline_stress", "note_withdrawal_sector",
            "note_aral_published", "note_aral_window", "aral_chart_title",
            "aral_window_title", "sector_irrigation", "cat_extreme"]:
    check(f'["{key}",' in lang_js, f"language key {key}")
for m in inds:
    if m.get("note_key"):
        check(f'["{m["note_key"]}",' in lang_js,
              f"{m['id']} note_key {m['note_key']} translated")
    check(f'["geo_{m["spatial_support"]}",' in lang_js,
          f"{m['id']} geography badge translated")

css = text("assets/style.css")
check("h1,h2,h3{text-align:center" in css, "centred titles")
check("overflow-x:hidden" in css and "@media(max-width:700px)" in css,
      "mobile no-overflow guards")
for page in ["index.html", "aral.html", "data.html"]:
    html = text(page)
    check('name="viewport"' in html and "assets/app.js" in html
          and "assets/language.js" in html, f"{page} shell wired")
check("?soato=" in app and "locator" in app, "profile ?soato= + locator")
check("sobirbe.github.io/ochiq-tuman" in app,
      "temperature/PM2.5 link out to Ochiq Tuman")
site_text = "".join(text(p) for p in
                    ["index.html", "aral.html", "data.html",
                     "assets/app.js", "assets/language.js"])
check("Sobir" not in site_text, "no author credit on the site")
for stale in ["lands in Phase 1", "pending_phase1", "No numbers here yet",
              "16 published series", "Catalogue of 16"]:
    check(stale not in site_text, f"no stale text: {stale!r}")
for doc in ["README.md", "docs/METHODS.md", "docs/SITE_SKELETON.md"]:
    check("canonical" in text(doc), f"{doc} states canonical registry")

# Rename guard (2026-12-23): Ochiq EcoAtlas everywhere user-facing;
# old name only as former-name note in README/version/ROADMAP.
check('"Ochiq EcoAtlas", "Очиқ EcoAtlas", "Ashıq EcoAtlas", "Открытый EcoAtlas"' in lang_js,
      "site_name Ochiq EcoAtlas in five languages")
check("Ochiq Iqlim" not in site_text and "ochiq-iqlim" not in site_text,
      "no old brand in site files")
check("SOATO code" not in lang_js and "SOATO kodi" not in lang_js,
      "search placeholder carries no SOATO code")
ver = load("version.json")
check(ver["repository"].endswith("/ochiq-ecoatlas")
      and ver["site"].endswith("/ochiq-ecoatlas/")
      and "Pages setup pending" not in ver["status"],
      "version.json new repo/site, live status")

# Atlas-cover redesign guard (approved wireframe 2026-12-24): deletion
# list stays deleted, plain chrome/themes, locator v5, contents plates.
for gone in ["hookbox", "waterHookBox", "phase1_water", "air_future",
             "map_click_hint", 'class="cards"', 'class="tile"',
             'T("headline")', "loc-region-cap", "loc-district-cap",
             '["index.html", "home"]', '["aral.html", "atlas"]']:
    check(gone not in app, f"redesign deletion stays gone: {gone}")
for needle, msg in [
        ('[["plates.html", "plates"], ["data.html", "data_short"]]', "chrome nav Plates + Data only"),
        ('class="timeline"', "landing thin timeline"),
        ('class="contents"', "plates contents page"),
        ('plate-map-', "one map per plate"),
        ('class="context" id="tiles"', "profile context strip"),
        ('"population_context", "district_area_context"', "context pop+area"),
        ('<details><summary>', "indicator details behind tap"),
        ('class="rows"', "indicator rows not cards")]:
    check(needle in app, f"redesign: {msg}")
check("🇺🇿" not in lang_js and '"QAA"' in lang_js, "language row plain codes, no flags")
check("background:#15344e" not in css and ".themes button[aria-pressed" in css
      and "border-bottom-color:#5b9bd5" in css, "no dark header/pills; plain theme row")
check(".mapframe{max-width:980px" in css
      and ".mapframe svg{border" not in css,
      "landing map large, no beige box (locator boxes framed)")
check(ver["version"] == "0.7.0", "version 0.7.0 IMRS plates X-XIII")

# Locator v5 guard (2026-12-25, Ochiq Tuman contract): small
# nation box top-left, region box top-right, names centred between,
# enlarged district below, muted labelled neighbours, no caption
# under the district panel.
for needle, msg in [
        ('class="locator-v5"', "locator v5 grid"),
        ('class="loc-nation"', "nation box top-left"),
        ('class="loc-names"', "names centred between boxes"),
        ('class="loc-region"', "region box top-right"),
        ('class="loc-district"', "district enlarged below"),
        ('T("nation")', "nation caption five languages"),
        ("loc-district-dot", "district orange dot on nation box"),
        ("locator-context-label", "enclave context labelled"),
        ("neighbour-label", "neighbour district labels"),
        ("neighbour-region-label", "neighbour region labels"),
        ("placed.length >= 12", "neighbour label collision dropping")]:
    check(needle in app, f"locator v5: {msg}")
order = [app.index(x) for x in ['class="loc-nation"', 'class="loc-names"',
                                 'class="loc-region"', 'class="loc-district"']]
check(order == sorted(order), "locator v5 order nation/names/region/district")
# District hover/focus in enlarged panel (2026-12-25): enlarged
# around centroid, larger label, others muted, keyboard selectable.
for needle, msg in [
        ("loc-hoverable", "hoverable district polygons"),
        ("scale(1.07)", "hover enlarges a little around centroid"),
        ("loc-hover-label", "larger hover label"),
        ("has-hover", "others muted on hover"),
        ('addEventListener("focus"', "focus activates hover state"),
        ('e.key === "Enter"', "keyboard selects district")]:
    check(needle in app, f"locator hover: {msg}")
check(".locator-v5 path.loc-hovered{" in css
      and ".loc-hover-label{" in css
      and "opacity:.5" in css,
      "locator hover CSS lift + larger label + muted rest")
check('id="loc-district" viewBox="0 0 1000 580" role="img" aria-label="${esc(title)}"></svg></figure>'
      in app, "no caption under district panel")
check(".locator-v5{display:grid;grid-template-columns:minmax(0,22%)" in css
      and ".neighbour-label{" in css,
      "locator v5 CSS grid + neighbour labels")

# Plate IX climate-risk hazards guard (v0.6.0): five IMRS/HSE hazards,
# hazard-only; scenario switch only where open data exists (baseline,
# SSP2-4.5, SSP5-8.5; SSP1-2.6 a stated gap, never a view);
# glacier/dust/flood baseline-only with gap notes; adaptation rating
# linked to Ochiq Tuman on every hazard; five languages.
hz = load("data/climate_hazards.json")
check(hz["version"] == "0.6.0" and hz["district_groups"] == 205,
      "hazard plate version/groups")
check(hz["scenarios_published"] == ["baseline", "ssp245", "ssp585"]
      and "not published" in hz["ssp126"],
      "hazard scenarios baseline/SSP2-4.5/SSP5-8.5, SSP1-2.6 gap")
check("1981-2010" in hz["book_difference"]
      and "1995-2014" in hz["book_difference"],
      "hazard ensemble/baseline difference vs book stated")
HAZARDS = ["precip_agriculture", "glacier_runoff", "dust_storms",
           "flood_extreme_precip", "heat_waves"]
check(sorted(hz["hazards"]) == sorted(HAZARDS), "five hazards present")
geo_groups = {f["properties"]["map_group"] for f in geo["features"]}
for hid in HAZARDS:
    h = hz["hazards"][hid]
    for view, data in h["views"].items():
        vals = data["values"]
        check(set(vals) == geo_groups,
              f"{hid}/{view}: values for all 205 groups")
        check(all(v is None or 0 <= v <= 100 for v in vals.values())
              and sum(v is not None for v in vals.values()) == 205,
              f"{hid}/{view}: index 0-100, complete")
        check(bool(data["components"]),
              f"{hid}/{view}: raw components shipped")
    check("ssp126" not in h["views"], f"{hid}: no SSP1-2.6 view")
for hid in ["precip_agriculture", "heat_waves"]:
    check(sorted(hz["hazards"][hid]["views"])
          == ["baseline", "ssp245", "ssp585"],
          f"{hid}: SSP2-4.5/SSP5-8.5 views from open data")
for hid in ["glacier_runoff", "dust_storms", "flood_extreme_precip"]:
    h = hz["hazards"][hid]
    check(sorted(h["views"]) == ["baseline"] and h["scenario_data"] == []
          and len(h.get("gap", "")) > 40,
          f"{hid}: baseline only, gap stated, no fake scenario")
check(hz["hazards"]["heat_waves"]["views"]["ssp585"]
      ["summer_tasmax_change_c"]["1735401"] is not None,
      "heat SSP5-8.5 tasmax change present (Nukus)")
for needle, msg in [
        ('id="plate-9"', "plate IX section"),
        ('href="#plate-9"', "plate IX in contents"),
        ("data/climate_hazards.json", "hazard data loaded"),
        ("drawHazardMap", "hazard choropleth"),
        ('data-hzview="${view}"', "scenario switch buttons"),
        ('["ssp245", "SSP2-4.5"]', "SSP2-4.5 view offered"),
        ('["ssp585", "SSP5-8.5"]', "SSP5-8.5 view offered"),
        ("hazard_current_only", "baseline-only hazards labelled in SSP views"),
        ("hazard_ssp126_gap", "SSP1-2.6 gap note rendered"),
        ("hazard_top", "top districts per hazard"),
        ("?sector=environment&amp;lang=${LANG}#imrs-rating",
         "adaptation rating deep link to Ochiq Tuman #imrs-rating"),
        ("hazard_adaptation", "adaptation link label five languages")]:
    check(needle in app, f"plate IX: {msg}")
check('"ssp126"' not in app and '["ssp126"' not in app,
      "no SSP1-2.6 view/button in front end (gap text only)")
check(app.count("hazard_adaptation") >= 1
      and "?sector=environment&amp;lang=${LANG}#imrs-rating" in app
      and "?sector=environment&amp;lang=${LANG}\">" not in app,
      "adaptation link carries sector + language + #imrs-rating anchor")
for key in ["plate_climate_risk", "hazard_intro", "hazard_baseline",
            "hazard_top", "hazard_current_only", "hazard_ssp126_gap",
            "hazard_adaptation", "hz_precip", "hz_precip_src",
            "hz_glacier", "hz_glacier_src", "hz_dust", "hz_dust_src",
            "hz_flood", "hz_flood_src", "hz_heat", "hz_heat_src"]:
    check(f'["{key}",' in lang_js, f"plate IX language key {key}")
check(os.path.isfile(os.path.join(ROOT, "docs/CLIMATE_HAZARDS.md"))
      and os.path.isfile(os.path.join(
          ROOT, "scripts/build_climate_hazards.py")),
      "hazard docs + build script shipped")
check(".hazard{" in css, "hazard article CSS (mobile inherits plate)")

# Plates X-XIII guard (v0.7.0): CHELSA Jan/Jul normals (CC0, district
# means, 1981-2010 baseline stated, not ERA5 1991-2020), G3P groundwater
# national context only (no district values, book basin rate cited),
# solar PVOUT promoted from candidate via GSA point API (CC BY, point
# labelled, exclusion-zone difference stated), wind yield derived from
# district-mean CF, summer mean-wind change (not strong-wind days),
# Koeppen/ecoregion names categorical with five-language labels.
V07 = ["chelsa_temperature_january_1981_2010",
       "chelsa_temperature_july_1981_2010",
       "chelsa_precipitation_january_1981_2010",
       "chelsa_precipitation_july_1981_2010",
       "solar_pv_potential", "solar_ghi_point",
       "wind_capacity_factor_iec3_100m", "wind_power_density_100m",
       "wind_yield_3mw_theoretical",
       "cmip6_summer_wind_speed_historical_1995_2014_nex",
       "cmip6_summer_wind_speed_change_2041_2060_ssp245_nex",
       "cmip6_summer_wind_speed_change_2041_2060_ssp585_nex",
       "groundwater_storage_anomaly_g3p",
       "koppen_geiger_dominant_class_1991_2020",
       "koppen_geiger_dominant_class_2041_2070_ssp245",
       "ecoregion_dominant_name"]
check(set(V07) <= set(ids), "v0.7.0 series on site (16)")
for sid in V07:
    s7 = load(by_id[sid]["series_file"])
    if sid == "groundwater_storage_anomaly_g3p":
        check(list(s7["values"]) == ["1700"]
              and by_id[sid]["spatial_support"] == "national_context",
              "groundwater national context only, no district values")
    else:
        check(len(s7["values"]) == 205, f"{sid}: 205 district groups")
jan = load(by_id["chelsa_temperature_january_1981_2010"]["series_file"])["values"]
jul = load(by_id["chelsa_temperature_july_1981_2010"]["series_file"])["values"]
check(-12 < min(jan.values()) and max(jan.values()) < 8,
      f"CHELSA January district means plausible ({min(jan.values()):.1f}..{max(jan.values()):.1f} C)")
check(12 < min(jul.values()) and max(jul.values()) < 35,
      f"CHELSA July district means plausible ({min(jul.values()):.1f}..{max(jul.values()):.1f} C)")
check("1981" in by_id["chelsa_temperature_january_1981_2010"]["source"]
      and "ERA5 1991" in by_id["chelsa_temperature_january_1981_2010"]["source"],
      "CHELSA baseline difference vs ERA5 stated in source")
pv = load(by_id["solar_pv_potential"]["series_file"])["values"]
check(1200 < min(pv.values()) and max(pv.values()) < 1800,
      f"solar PVOUT point range plausible ({min(pv.values()):.0f}..{max(pv.values()):.0f})")
check(by_id["solar_pv_potential"]["spatial_support"] == "point_station"
      and "404" in by_id["solar_pv_potential"]["source"],
      "solar promoted as labelled point values, bundle 404 stated")
cf = load(by_id["wind_capacity_factor_iec3_100m"]["series_file"])["values"]
wy = load(by_id["wind_yield_3mw_theoretical"]["series_file"])["values"]
check(all(abs(wy[c] - cf[c] / 100 * 3 * 8760) < 2 for c in cf),
      "wind 3MW yield = district-mean CF x 3MW x 8760h (derived)")
gw = load("data/groundwater_g3p.json")
check(gw["months"][0] == "2002-04" and gw["months"][-1] == "2023-09"
      and len(gw["monthly_anomaly_mm"]) == len(gw["months"]),
      "G3P monthly anomaly 2002-04..2023-09")
check(gw["trend_2003_2022_mm_per_year"] < 0
      and "5.2" in gw["book_comparison"]
      and "250 km" in gw["method"],
      f"G3P territory trend negative ({gw['trend_2003_2022_mm_per_year']} mm/yr), book basin rate + resolution stated")
kop = load(by_id["koppen_geiger_dominant_class_1991_2020"]["series_file"])["values"]
check(set(kop.values()) <= {"BWh", "BWk", "BSh", "BSk", "Csa", "Dsa", "Dsb", "Dsc", "ET"},
      f"Koeppen dominant classes within book legend 9 ({sorted(set(kop.values()))})")
eco = load(by_id["ecoregion_dominant_name"]["series_file"])["values"]
check(len(set(eco.values())) == 6, "6 ecoregions dominate some district")
for needle, msg in [
        ('"plate-10"', "plate X section"),
        ('id="plate-11"', "plate XI groundwater section"),
        ('"plate-12"', "plate XII solar/wind section"),
        ('"plate-13"', "plate XIII zones section"),
        ("drawCategorical", "categorical choropleth"),
        ("gwChartSvg", "groundwater chart"),
        ("data/groundwater_g3p.json", "groundwater data loaded"),
        ("isCategorical", "categorical profile guard (no rank/median)"),
        ("KOPPEN_COLOURS", "fixed Koeppen colours")]:
    check(needle in app, f"plates X-XIII: {msg}")
for key in ["plate_climate_normals", "normals_intro", "plate_groundwater",
            "gw_intro", "gw_trend", "gw_book", "plate_solar_wind",
            "solarwind_intro", "plate_zones", "zones_intro",
            "kop_BWh", "kop_BWk", "kop_BSh", "kop_BSk", "kop_Csa",
            "kop_Dsa", "kop_Dsb", "kop_Dsc", "kop_ET",
            "eco_alai", "eco_badghyz", "eco_north_desert", "eco_riparian",
            "eco_south_desert", "eco_gissaro", "eco_pamir", "eco_tianshan"]:
    check(f'["{key}",' in lang_js, f"plates X-XIII language key {key}")
check(os.path.isfile(os.path.join(ROOT, "docs/IMRS_PLATES_V07.md"))
      and os.path.isfile(os.path.join(
          ROOT, "scripts/build_imrs_plates_v07.py")),
      "v0.7.0 docs + build script shipped")


print(f"\n{'ALL OK' if not FAIL else str(len(FAIL)) + ' FAILURES'}")
sys.exit(1 if FAIL else 0)
