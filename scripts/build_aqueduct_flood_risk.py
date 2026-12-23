"""Ochiq EcoAtlas replicated candidate: WRI Aqueduct 4.0 flood risk by district.

Riverine flood risk (rfr) and coastal flood risk (cfr) from the same
Aqueduct 4.0 baseline_annual layer already cached for water stress
(work/aqueduct/aqueduct-4-0-water-risk-data.zip, 261,527,511 bytes,
CC BY 4.0; https://www.wri.org/data/aqueduct-global-maps-40-data).
The zip is read in place via GDAL /vsizip/; nothing is extracted.

Definitions (Kuzma et al. 2023, Aqueduct 4.0 Technical Note,
doi:10.46830/writn.23.00061): riverine (coastal) flood risk is the
share of a sub-basin's population expected to be affected by riverine
(coastal) flooding in an average year, accounting for existing
flood-protection standards; hazard x exposure x vulnerability, not a
maximum-impact or inundation-extent measure. rfr_raw/cfr_raw are
fractions (0.001 = 1 in 1,000 people per year on average); scores are
the 0-5 remapping; categories: rfr 0 Low (0 to 1 in 1,000),
1 Low-Medium (1-2 in 1,000), 2 Medium-High (2-6 in 1,000),
3 High (6 in 1,000 to 1 in 100), 4 Extremely High (>1 in 100);
cfr -1 = No Risk (landlocked basins), otherwise the same 0-4 scale.
-9999 = No Data. Baseline period 1979-2019.

Method: exact polygon intersection of HydroBASINS level-6 sub-basins
(country-clipped pieces in the Aqueduct file) with the 205 boundary
groups (206 SOATO codes, Namangan city+district combined), areas in
EPSG:6933 (equal-area), as in scripts/build_aqueduct_water_stress.py.
District values are AREA-weighted means of basin values plus the share
of district area lying in basins of each category.

Honest label: "district_aggregated_modelled_basin". The area-weighted
rfr_raw is NOT the share of the district's population expected to be
affected (that would need population weighting inside basins) and NOT
the share of district area that floods. It is a modelled basin
population-share indicator allocated to districts by area. The
category area shares are the defensible "share" form: e.g.
rfr_cat_ge3_area_share_pct = % of district area in basins classed
High or Extremely High. Do not rank districts on the raw mean without
the modelled-basin label.

Boundaries: full-precision ochiq-tuman/data/boundary_source.geojson
(candidate, not official; OSM admin_level=6 ODbL derivative + HDX
COD-AB gap assignment), whose 205 map_groups are asserted identical to
data/boundaries.geojson. The latter is simplified DISPLAY geometry
(12 invalid polygons; district areas differ by up to ~23% for the
smallest city district), so it is not used for aggregation; pass
--display-boundaries to reproduce with it anyway (make_valid applied).

Outputs (this directory): aqueduct_district_flood_risk.csv/.json
Requires: geopandas, pyogrio, shapely (work/venv).
Run: work/venv/bin/python work/replicated/build_aqueduct_flood_risk.py
"""
import argparse
import csv
import hashlib
import json
import time
import urllib.request
import zipfile
from pathlib import Path

import geopandas as gpd
import pyogrio
from shapely import make_valid
from shapely.geometry import shape

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
TUMAN = ROOT.parent / "ochiq-tuman"
URL = "https://files.wri.org/aqueduct/aqueduct-4-0-water-risk-data.zip"
UZ_BBOX = (55.99, 37.17, 73.22, 45.60)
RFR_LABELS = {0: "Low (0 to 1 in 1,000)",
              1: "Low - Medium (1 in 1,000 to 2 in 1,000)",
              2: "Medium - High (2 in 1,000 to 6 in 1,000)",
              3: "High (6 in 1,000 to 1 in 100)",
              4: "Extremely High (more than 1 in 100)"}
CFR_LABELS = {-1: "No Risk", **RFR_LABELS}


def aqueduct_zip():
    cached = ROOT / "work/aqueduct/aqueduct-4-0-water-risk-data.zip"
    if cached.exists() and cached.stat().st_size > 0:
        return cached
    cache = HERE / "cache/aqueduct"
    cache.mkdir(parents=True, exist_ok=True)
    path = cache / "aqueduct-4-0-water-risk-data.zip"
    if not path.exists() or path.stat().st_size == 0:
        req = urllib.request.Request(
            URL, headers={"User-Agent": "Ochiq EcoAtlas research/1.0"})
        tmp = path.with_suffix(".part")
        with urllib.request.urlopen(req, timeout=600) as r, open(tmp, "wb") as f:
            while chunk := r.read(1 << 20):
                f.write(chunk)
        tmp.rename(path)
    return path


def gdb_uri(zip_path):
    with zipfile.ZipFile(zip_path) as z:
        gdbs = sorted({n.split(".gdb/")[0] + ".gdb"
                       for n in z.namelist() if ".gdb/" in n})
    assert gdbs, "no .gdb in Aqueduct zip"
    return f"/vsizip/{zip_path.resolve()}/{gdbs[0]}"


def load_districts(display=False):
    names = json.loads((ROOT / "data/district_names.json").read_text("utf-8"))
    by_code = {d["soato_code"]: d for d in names["districts"]}
    region_en = {r["code"]: r["name_en"] for r in names["regions"]}
    display_geo = json.loads(
        (ROOT / "data/boundaries.geojson").read_text("utf-8"))
    display_groups = {f["properties"]["map_group"]
                      for f in display_geo["features"]}
    if display:
        feats = display_geo["features"]
        rows = [(f["properties"]["map_group"],
                 f["properties"]["map_group"].split("+"),
                 make_valid(shape(f["geometry"]))) for f in feats]
        source = ("data/boundaries.geojson (SIMPLIFIED DISPLAY geometry, "
                  "make_valid applied; not recommended for aggregation)")
    else:
        geo = json.loads(
            (TUMAN / "data/boundary_source.geojson").read_text("utf-8"))
        rows = [(f["properties"]["map_group"],
                 f["properties"]["soato_candidates"],
                 shape(f["geometry"])) for f in geo["features"]]
        source = ("ochiq-tuman/data/boundary_source.geojson (full-precision "
                  "candidate geometry, not official; OSM admin_level=6 ODbL "
                  "derivative + HDX COD-AB gap assignment)")
    assert len(rows) == 205
    assert {r[0] for r in rows} == display_groups, "map_group set mismatch"
    districts = gpd.GeoDataFrame(
        {"map_group": [r[0] for r in rows],
         "soato_codes": ["+".join(r[1]) for r in rows],
         "name_en": [" + ".join(by_code[c]["name_en"] for c in r[1])
                     for r in rows],
         "name_uz_lat": [" + ".join(by_code[c]["name_uz_lat"] for c in r[1])
                         for r in rows],
         "region_code": [r[1][0][:4] for r in rows],
         "region_en": [region_en[r[1][0][:4]] for r in rows]},
        geometry=[r[2] for r in rows], crs="EPSG:4326")
    return districts, source


def r3(x):
    return float(round(float(x), 3))


def flood_block(sub, district_area, prefix, labels):
    """Area-weighted raw/score, category area shares, dominant category."""
    out = {}
    for field in ("raw", "score"):
        col = f"{prefix}_{field}"
        ok = sub[sub[col].notna() & (sub[col] >= 0) & (sub[col] < 9999)]
        out[f"{col}_area_weighted"] = (
            round(float((ok[col] * ok["area_km2"]).sum()
                        / ok["area_km2"].sum()), 6)
            if len(ok) and ok["area_km2"].sum() else None)
        out[f"{col}_valued_area_share_pct"] = r3(
            100 * ok["area_km2"].sum() / district_area)
    raw = out[f"{prefix}_raw_area_weighted"]
    out[f"{prefix}_raw_area_weighted_per_1000"] = (
        round(1000 * raw, 4) if raw is not None else None)
    out[f"{prefix}_nodata_area_share_pct"] = r3(
        100 * sub.loc[sub[f"{prefix}_cat"] <= -9999, "area_km2"].sum()
        / district_area)
    cat_area = sub[sub[f"{prefix}_cat"] >= -1].groupby(
        f"{prefix}_cat")["area_km2"].sum()
    for cat in sorted(labels):
        key = f"{prefix}_cat_{cat}_area_share_pct".replace("-", "minus")
        out[key] = r3(100 * cat_area.get(cat, 0.0) / district_area)
    out[f"{prefix}_cat_ge3_area_share_pct"] = r3(
        100 * sum(cat_area.get(c, 0.0) for c in (3, 4)) / district_area)
    if len(cat_area):
        dom = int(cat_area.idxmax())
        out[f"{prefix}_cat_dominant"] = dom
        out[f"{prefix}_cat_dominant_label"] = labels.get(dom, str(dom))
        out[f"{prefix}_cat_dominant_area_share_pct"] = r3(
            100 * cat_area.max() / district_area)
    else:
        out[f"{prefix}_cat_dominant"] = None
        out[f"{prefix}_cat_dominant_label"] = None
        out[f"{prefix}_cat_dominant_area_share_pct"] = None
    # Highest basin value touching at least 1% of the district, so a
    # small high-risk sliver is visible but a boundary artefact is not.
    big = sub[sub["area_km2"] >= 0.01 * district_area]
    for field in ("raw", "score"):
        col = f"{prefix}_{field}"
        vals = big.loc[big[col].notna() & (big[col] >= 0)
                       & (big[col] < 9999), col]
        out[f"{col}_max_basin_ge1pct_area"] = (
            round(float(vals.max()), 6) if len(vals) else None)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--display-boundaries", action="store_true",
                    help="use simplified data/boundaries.geojson instead "
                         "of full-precision boundary_source.geojson")
    args = ap.parse_args()
    retrieved = time.strftime("%Y-%m-%d")
    zip_path = aqueduct_zip()
    sha = hashlib.sha256(zip_path.read_bytes()).hexdigest()
    print("zip", zip_path, zip_path.stat().st_size, sha, flush=True)
    uri = gdb_uri(zip_path)
    layers = [row[0] for row in pyogrio.list_layers(uri)]
    assert "baseline_annual" in layers, layers
    cols = ["pfaf_id", "aqid", "gid_0", "name_0",
            "rfr_raw", "rfr_score", "rfr_cat", "rfr_label",
            "cfr_raw", "cfr_score", "cfr_cat", "cfr_label"]
    basins = gpd.read_file(uri, layer="baseline_annual", bbox=UZ_BBOX,
                           columns=cols)
    print("basin pieces in bbox", len(basins),
          "distinct pfaf_id", basins["pfaf_id"].nunique(), flush=True)
    for p in ("rfr", "cfr"):
        print(p, basins.groupby([f"{p}_cat", f"{p}_label"]).size().to_dict())

    districts, boundary_source = load_districts(args.display_boundaries)
    d_ea = districts.to_crs("EPSG:6933")
    b_ea = basins.to_crs("EPSG:6933")
    d_ea["district_area_km2"] = d_ea.geometry.area / 1e6
    inter = gpd.overlay(d_ea, b_ea, how="intersection", keep_geom_type=False)
    inter["area_km2"] = inter.geometry.area / 1e6
    inter = inter[inter["area_km2"] > 1e-6]
    print("intersections", len(inter), flush=True)

    records = []
    for _, d in d_ea.iterrows():
        sub = inter[inter["map_group"] == d["map_group"]]
        covered = sub["area_km2"].sum()
        rec = {"map_group": d["map_group"], "soato_codes": d["soato_codes"],
               "name_en": d["name_en"], "name_uz_lat": d["name_uz_lat"],
               "region_code": d["region_code"], "region_en": d["region_en"],
               "spatial_support": "district_aggregated_modelled_basin",
               "district_area_km2": r3(d["district_area_km2"]),
               "basin_covered_area_km2": r3(covered),
               "basin_coverage_share_pct": r3(
                   100 * covered / d["district_area_km2"]),
               "basin_pieces_intersecting": int(len(sub)),
               "basins_intersecting_distinct_pfaf": int(
                   sub["pfaf_id"].nunique())}
        rec.update(flood_block(sub, d["district_area_km2"], "rfr", RFR_LABELS))
        rec.update(flood_block(sub, d["district_area_km2"], "cfr", CFR_LABELS))
        records.append(rec)
    records.sort(key=lambda r: r["soato_codes"])
    assert len(records) == 205

    def stats(key):
        vals = sorted(r[key] for r in records if r[key] is not None)
        return {"n": len(vals), "min": vals[0],
                "median": vals[len(vals) // 2], "max": vals[-1]}

    payload = {
        "source": "WRI Aqueduct 4.0, baseline annual (HydroBASINS level 6)",
        "citation": ("Kuzma et al. (2023), Aqueduct 4.0: Updated "
                     "decision-relevant global water risk indicators, WRI "
                     "Technical Note, doi:10.46830/writn.23.00061"),
        "licence": ("CC BY 4.0; attribute: Source: WRI Aqueduct, accessed "
                    + retrieved),
        "download_url": URL,
        "landing_page": "https://www.wri.org/data/aqueduct-global-maps-40-data",
        "cached_zip": str(zip_path.relative_to(ROOT)),
        "cached_zip_bytes": zip_path.stat().st_size,
        "cached_zip_sha256": sha,
        "retrieved": retrieved,
        "baseline_period": "1979-2019 (modelled)",
        "indicators": {
            "rfr": ("Riverine flood risk: share of sub-basin population "
                    "expected to be affected by riverine flooding in an "
                    "average year, accounting for existing flood-protection "
                    "standards (hazard x exposure x vulnerability; average "
                    "annual impact, not maximum impact or flooded area). "
                    "rfr_raw is a fraction; rfr_score 0-5; rfr_cat 0 Low "
                    "(0 to 1 in 1,000), 1 Low-Medium (1-2 in 1,000), "
                    "2 Medium-High (2-6 in 1,000), 3 High (6 in 1,000 to "
                    "1 in 100), 4 Extremely High (>1 in 100)."),
            "cfr": ("Coastal flood risk, same construction for coastal "
                    "flooding; cfr_cat -1 = No Risk. Uzbekistan is "
                    "landlocked and every basin piece intersecting the "
                    "districts is No Risk (raw 0) in this product - the "
                    "Aral Sea shore is not modelled as coastal flood risk. "
                    "Columns are kept to document that, not as a finding "
                    "that lakeshore flooding cannot occur."),
        },
        "method": ("Exact district x sub-basin polygon intersection, areas "
                   "in EPSG:6933; area-weighted means over basins with "
                   "values; category shares are % of district area lying "
                   "in basins of that category. 205 boundary groups / 206 "
                   "SOATO codes, Namangan city+district combined."),
        "boundary_source": boundary_source,
        "spatial_support": "district_aggregated_modelled_basin",
        "warning": ("Modelled basin values allocated by AREA, not measured "
                    "in the district. The area-weighted rfr_raw is not the "
                    "share of the district population expected to be "
                    "affected (that needs population weighting) and not "
                    "the share of district area that floods. Prefer "
                    "rfr_score_area_weighted and the category area shares "
                    "(e.g. rfr_cat_ge3_area_share_pct) for display, always "
                    "with the modelled-basin label; do not rank districts "
                    "on the raw mean alone. Riverine and coastal risk are "
                    "modelled separately; compound flooding is not modelled."),
        "coverage": {
            "groups": len(records),
            "soato_codes": 206,
            "basin_pieces_in_uzbekistan_bbox": int(len(basins)),
            "distinct_pfaf_in_bbox": int(basins["pfaf_id"].nunique()),
            "intersections": int(len(inter)),
            "min_basin_coverage_share_pct": min(
                r["basin_coverage_share_pct"] for r in records),
            "districts_rfr_no_value": sum(
                r["rfr_raw_area_weighted"] is None for r in records),
            "districts_cfr_all_no_risk": sum(
                r["cfr_cat_minus1_area_share_pct"] >= 99.999
                for r in records),
            "rfr_raw_area_weighted_per_1000_stats": stats(
                "rfr_raw_area_weighted_per_1000"),
            "rfr_score_area_weighted_stats": stats(
                "rfr_score_area_weighted"),
            "rfr_cat_ge3_area_share_pct_stats": stats(
                "rfr_cat_ge3_area_share_pct"),
        },
        "records": records,
    }
    suffix = "_displayboundaries" if args.display_boundaries else ""
    write_csv(HERE / f"aqueduct_district_flood_risk{suffix}.csv", records)
    write_json(HERE / f"aqueduct_district_flood_risk{suffix}.json", payload)
    print("records", len(records))
    print(json.dumps(payload["coverage"], indent=1))


def write_csv(path, records):
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(records[0]))
        w.writeheader()
        w.writerows(records)


def write_json(path, payload):
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=1),
                    "utf-8")


if __name__ == "__main__":
    main()
