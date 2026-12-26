#!/usr/bin/env python3
"""HISTORICAL bootstrap (2026-12-23) — do not rerun; it would
overwrite the current registry. Kept for provenance. The waste trio
below was removed from the site in v0.9.0 (docs/GAPS.md).

Build Ochiq EcoAtlas data files from the Ochiq Tuman workspace copy.

Carry-over: the 16 environmental series that remain after Sobir's
2026-12-23 scope decision excludes air temperature and PM2.5
(temperature_current, pm25_current, pm25_exposure_population_weighted).
Land-surface temperature stays in, labelled surface-not-air.
No figure is recomputed here; values are copied verbatim.

Outputs (data/):
  district_names.json   copied verbatim (Karakalpak names null -> uz fallback)
  boundaries.geojson    display-simplified district geometry (205 groups)
  aral_rivers.json      Aral dry/water rings + Amu/Syr lines, extracted from
                        Ochiq Tuman language.js (OT_ARAL / OT_RIVERS)
  registry.json         16-indicator catalogue metadata (no values)
  series/<id>.json      one lazy-loadable file per indicator (values)
  environment.csv       long-format download of all 16 series
  water_phase1_hooks.json  PHASE 1 WATER HOOKS - schema only, no values yet
"""
import csv
import json
import math
import os
import re
import shutil

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SRC = os.path.expanduser("~/workspace/ochiq-tuman")
DATA = os.path.join(ROOT, "data")

EXCLUDED = {"temperature_current", "pm25_current",
            "pm25_exposure_population_weighted"}

# Theme assignment (site switcher: Water / Land / Air ex-PM2.5 /
# Drought & waste / Living). `also` = shown in that theme tab too.
THEMES = {
    "climatic_water_deficit": ("water", ["drought_waste"]),
    "water_withdrawal_total": ("water", []),
    "vegetation_fraction_sentinel": ("land", []),
    "vegetation_change": ("land", []),
    "protected_areas": ("land", []),
    "forest_area": ("land", []),
    "built_up_share_ghsl": ("land", ["living"]),
    "air_pollutant_emissions": ("air", []),
    "summer_lst_population_weighted": ("drought_waste", ["land"]),
    "solid_waste_removed": ("drought_waste", []),
    "waste_to_recycling": ("drought_waste", []),
    "waste_collection_points": ("drought_waste", []),
    "sewage_share": ("living", ["water"]),
    "gas_share": ("living", []),
    "hot_water_share": ("living", []),
    "heating_share": ("living", []),
}
# Representative choropleth indicator per theme on the landing map.
MAP_INDICATOR = {
    "water": "climatic_water_deficit",
    "land": "vegetation_fraction_sentinel",
    "air": "air_pollutant_emissions",          # regional context, region fill
    "drought_waste": "summer_lst_population_weighted",
    "living": "sewage_share",
}


def simplify_ring(ring, tol):
    """Douglas-Peucker on a lon/lat ring; keeps closure."""
    if len(ring) < 4:
        return ring
    pts = ring[:-1] if ring[0] == ring[-1] else ring[:]
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2:
            continue
        ax, ay = pts[a]
        bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        norm = math.hypot(dx, dy) or 1e-12
        worst, wi = tol, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            dist = abs(dy * px - dx * py + bx * ay - by * ax) / norm
            if dist > worst:
                worst, wi = dist, i
        if wi > 0:
            keep[wi] = True
            stack.append((a, wi))
            stack.append((wi, b))
    out = [[round(x, 3), round(y, 3)] for (x, y), k in zip(pts, keep) if k]
    if len(out) < 3:
        out = [[round(x, 3), round(y, 3)] for x, y in pts[:: max(1, len(pts) // 8)]]
    out.append(out[0][:])
    return out


def simplify_geom(geom, tol=0.006):
    if geom["type"] == "Polygon":
        return {"type": "Polygon",
                "coordinates": [simplify_ring(r, tol) for r in geom["coordinates"]]}
    return {"type": "MultiPolygon",
            "coordinates": [[simplify_ring(r, tol) for r in poly]
                            for poly in geom["coordinates"]]}


def extract_js_object(js, marker):
    """Pull a JSON object literal assigned after `marker` (balanced braces)."""
    start = js.index(marker) + len(marker)
    assert js[start] == "{"
    depth, i, in_str = 0, start, False
    while i < len(js):
        c = js[i]
        if in_str:
            if c == "\\":
                i += 1
            elif c == '"':
                in_str = False
        elif c == '"':
            in_str = True
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return json.loads(js[start:i + 1])
        i += 1
    raise ValueError(marker)


def main():
    os.makedirs(os.path.join(DATA, "series"), exist_ok=True)

    # 1. District/region names, verbatim.
    shutil.copyfile(os.path.join(SRC, "data/district_names.json"),
                    os.path.join(DATA, "district_names.json"))

    # 2. Display boundaries (full-precision source stays in Ochiq Tuman).
    geo = json.load(open(os.path.join(SRC, "data/boundary_source.geojson")))
    feats = []
    for f in geo["features"]:
        feats.append({
            "type": "Feature",
            "properties": {"map_group": f["properties"]["map_group"],
                           "status": f["properties"].get("status")},
            "geometry": simplify_geom(f["geometry"]),
        })
    json.dump({"type": "FeatureCollection",
               "note": "Display geometry simplified from Ochiq Tuman "
                       "boundary_source.geojson (OSM admin_level=6 + HDX "
                       "COD-AB gap assignment, ODbL derivative; candidate, "
                       "not official). 205 map groups / 206 SOATO codes.",
               "features": feats},
              open(os.path.join(DATA, "boundaries.geojson"), "w"),
              ensure_ascii=False, separators=(",", ":"))

    # 3. Aral + rivers overlay geometry from Ochiq Tuman language.js.
    js = open(os.path.join(SRC, "language.js")).read()
    aral = extract_js_object(js, "window.OT_ARAL=")
    rivers = extract_js_object(js, "window.OT_RIVERS=")
    json.dump({"note": "Aral remaining-water (blue) / exposed-bed (sandy) "
                       "rings and Amu Darya / Syr Darya lines, reused from "
                       "Ochiq Tuman language.js. Dated shoreline series "
                       "lands with Phase 1 (see water_phase1_hooks.json).",
               "aral": aral, "rivers": rivers},
              open(os.path.join(DATA, "aral_rivers.json"), "w"),
              separators=(",", ":"))

    # 4. The 16 carry-over series.
    dash = json.load(open(os.path.join(SRC, "data/environment_dashboard.json")))
    registry, csv_rows = [], []
    for ind in dash["indicators"]:
        if ind["id"] in EXCLUDED:
            continue
        theme, also = THEMES[ind["id"]]
        meta = {
            "id": ind["id"], "theme": theme, "also_in": also,
            "labels": ind["labels"], "unit": ind["unit"],
            "spatial_support": ind["spatial_support"],
            "quality_flag": ind.get("quality_flag"),
            "polarity": ind.get("polarity"),
            "source": ind["source"], "source_urls": ind.get("source_urls", []),
            "years": ind.get("years", []), "period": ind.get("period"),
            "coverage": ind.get("coverage"),
            "series_file": f"data/series/{ind['id']}.json",
        }
        if ind["id"] == "summer_lst_population_weighted":
            meta["note"] = ("Land-surface temperature, not air temperature "
                            "(Sobir's ruling: LST in, air temperature out).")
        registry.append(meta)
        json.dump({"id": ind["id"], "unit": ind["unit"],
                   "spatial_support": ind["spatial_support"],
                   "years": ind.get("years", []), "period": ind.get("period"),
                   "values": ind.get("values", {})},
                  open(os.path.join(DATA, "series", ind["id"] + ".json"), "w"),
                  separators=(",", ":"))
        for code, v in (ind.get("values") or {}).items():
            if isinstance(v, list):
                for year, val in zip(ind.get("years", []), v):
                    if val is not None:
                        csv_rows.append([ind["id"], code, year, val, ind["unit"],
                                         ind["spatial_support"]])
            elif v is not None:
                csv_rows.append([ind["id"], code, ind.get("period") or "", v,
                                 ind["unit"], ind["spatial_support"]])
    assert len(registry) == 16, len(registry)
    assert not ({r["id"] for r in registry} & EXCLUDED)
    json.dump({"generated_from": "Ochiq Tuman data/environment_dashboard.json "
                                 "via scripts/build_data.py",
               "excluded_by_decision": sorted(EXCLUDED),
               "excluded_note": "Air temperature and PM2.5 stay on Ochiq "
                                "Tuman; this site links to them, never "
                                "duplicates them. LST is included.",
               "themes": ["water", "land", "air", "drought_waste", "living"],
               "map_indicator": MAP_INDICATOR,
               "indicators": registry},
              open(os.path.join(DATA, "registry.json"), "w"),
              ensure_ascii=False, indent=1)
    with open(os.path.join(DATA, "environment.csv"), "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["indicator", "geography_code", "year_or_period", "value",
                    "unit", "spatial_support"])
        w.writerows(sorted(csv_rows))

    # 5. PHASE 1 WATER HOOKS — schema only. The Phase 1 data workstream
    #    fills values in files matching data/water_*.json; the front end
    #    probes this manifest and renders hook boxes until status="live".
    hooks = {
        "status": "pending_phase1",
        "note": "INTEGRATION HOOKS for the Phase 1 water/Aral data "
                "workstream. No values yet - do not render numbers from "
                "this file. When a series lands, add data/water_<id>.json "
                "in the same shape as data/series/<id>.json, register it "
                "in registry.json under theme 'water', and flip its "
                "status here to 'live'.",
        "planned_series": [
            # ids match data/indicator_registry.json candidate_phase_1 rows
            {"id": "surface_water_extent_share", "file": "data/water_surface_water_extent_share.json",
             "source": "JRC Global Surface Water v1.4 (30 m, 1984-2021)",
             "spatial_support": "district_aggregated_grid", "status": "pending"},
            {"id": "aral_sea_remaining_water_area", "file": "data/water_aral_sea_remaining_water_area.json",
             "source": "JRC GSW + Sentinel-2 dated shoreline",
             "spatial_support": "national_context", "status": "pending"},
            {"id": "aral_exposed_bed_area", "file": "data/water_aral_exposed_bed_area.json",
             "source": "JRC GSW max extent minus current",
             "spatial_support": "national_context", "status": "pending"},
            {"id": "baseline_water_stress", "file": "data/water_baseline_water_stress.json",
             "source": "WRI Aqueduct 4.0 (HydroBASINS-6, modelled)",
             "spatial_support": "district_aggregated_grid", "status": "pending"},
            {"id": "water_withdrawal_by_sector", "file": "data/water_water_withdrawal_by_sector.json",
             "source": "SIAT national series by sector (catalogued)",
             "spatial_support": "national_context", "status": "pending"},
            {"id": "drinking_water_provision_share", "file": "data/water_drinking_water_provision_share.json",
             "source": "SIAT district series (catalogued)",
             "spatial_support": "district_measured", "status": "pending"},
        ],
    }
    json.dump(hooks, open(os.path.join(DATA, "water_phase1_hooks.json"), "w"),
              ensure_ascii=False, indent=1)

    for name in sorted(os.listdir(DATA)):
        p = os.path.join(DATA, name)
        if os.path.isfile(p):
            print(f"{name:28s} {os.path.getsize(p):>9,} B")
    print("series files:", len(os.listdir(os.path.join(DATA, 'series'))),
          "| csv rows:", len(csv_rows), "| indicators:", len(registry))


if __name__ == "__main__":
    main()
