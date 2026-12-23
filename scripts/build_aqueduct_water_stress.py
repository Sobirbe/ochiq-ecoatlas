"""Ochiq EcoAtlas Phase 1: WRI Aqueduct 4.0 baseline water stress by district.

Source: https://files.wri.org/aqueduct/aqueduct-4-0-water-risk-data.zip
(261,527,511 bytes, CC BY 4.0; landing page
https://www.wri.org/data/aqueduct-global-maps-40-data). The zip holds a
file geodatabase; layer "baseline_annual" is HydroBASINS level-6
sub-basins with bws_raw (withdrawals / available blue water, ratio),
bws_score (0-5) and bws_cat (-1 arid/low water use, 0 low ... 4
extremely high). Baseline period 1979-2019 (Kuzma et al. 2023).

Method: exact polygon intersection of sub-basins with the 205 boundary
groups (206 SOATO codes, Namangan combined), areas in EPSG:6933
(equal-area). District value = area-weighted mean over intersecting
basins; also dominant category by area and area shares per category.
This is a modelled basin indicator allocated to districts by area -
label "district_aggregated_modelled_basin", never district-measured.
Basins with bws_cat=-1 (arid and low water use) or missing raw/score are
kept in category shares; weighted means use only basins with a value,
and the valued-area share is reported.

Download cached in work/aqueduct/ (~262 MB zip).
Outputs: data/aqueduct_district_water_stress.csv/.json
Requires: geopandas, pyogrio, shapely (work/venv).
Run: work/venv/bin/python scripts/build_aqueduct_water_stress.py
"""
import csv
import json
import time
import urllib.request
import zipfile
from pathlib import Path

import geopandas as gpd
import pyogrio
from shapely.geometry import shape

ROOT = Path(__file__).resolve().parent.parent
TUMAN = ROOT.parent / "ochiq-tuman"
CACHE = ROOT / "work/aqueduct"
URL = "https://files.wri.org/aqueduct/aqueduct-4-0-water-risk-data.zip"
UZ_BBOX = (55.99, 37.17, 73.22, 45.60)
CAT_LABELS = {-1: "Arid and low water use", 0: "Low (<10%)",
              1: "Low-medium (10-20%)", 2: "Medium-high (20-40%)",
              3: "High (40-80%)", 4: "Extremely high (>80%)"}


def download():
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / "aqueduct-4-0-water-risk-data.zip"
    if not path.exists() or path.stat().st_size == 0:
        req = urllib.request.Request(URL, headers={"User-Agent": "Ochiq EcoAtlas research/1.0"})
        tmp = path.with_suffix(".part")
        with urllib.request.urlopen(req, timeout=600) as r, open(tmp, "wb") as f:
            while True:
                chunk = r.read(1 << 20)
                if not chunk:
                    break
                f.write(chunk)
        tmp.rename(path)
    print("zip bytes", path.stat().st_size, flush=True)
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        print("zip entries", len(names))
        for n in names[:40]:
            print(" ", n)
        gdb_dirs = sorted({n.split("/")[0] for n in names if ".gdb" in n})
        print("gdb candidates", gdb_dirs)
        z.extractall(CACHE / "extracted")
    return path


def find_gdb():
    gdbs = sorted((CACHE / "extracted").rglob("*.gdb"))
    assert gdbs, "no .gdb in Aqueduct zip"
    return gdbs[0]


def main():
    retrieved = time.strftime("%Y-%m-%d")
    download()
    gdb = find_gdb()
    layers = pyogrio.list_layers(gdb)
    print("layers", layers.tolist())
    layer = "baseline_annual"
    assert layer in [row[0] for row in layers], layers
    info = pyogrio.read_info(gdb, layer=layer)
    print("features", info["features"], "crs", info["crs"])
    print("fields", info["fields"].tolist())
    cols = [c for c in info["fields"] if c.lower().startswith(("bws", "bwd", "pfaf", "hybas", "aq30", "gid", "name"))]
    print("candidate cols", cols)
    basins = gpd.read_file(gdb, layer=layer, bbox=UZ_BBOX,
                           columns=cols if cols else None)
    print("basins in bbox", len(basins), basins.columns.tolist())
    basins = basins.rename(columns={c: c.lower() for c in basins.columns})
    for c in ("bws_raw", "bws_score", "bws_cat"):
        assert c in basins.columns, basins.columns.tolist()
    print(basins[["bws_raw", "bws_score", "bws_cat"]].describe(include="all"))

    geo = json.loads((TUMAN / "data/boundary_source.geojson").read_text("utf-8"))
    names = json.loads((TUMAN / "data/district_names.json").read_text("utf-8"))
    by_code = {d["soato_code"]: d for d in names["districts"]}
    districts = gpd.GeoDataFrame(
        {"map_group": [f["properties"]["map_group"] for f in geo["features"]],
         "soato_codes": ["+".join(f["properties"]["soato_candidates"])
                         for f in geo["features"]],
         "name_en": [" + ".join(by_code[c]["name_en"]
                                for c in f["properties"]["soato_candidates"])
                     for f in geo["features"]],
         "name_uz_lat": [" + ".join(by_code[c]["name_uz_lat"]
                                    for c in f["properties"]["soato_candidates"])
                         for f in geo["features"]]},
        geometry=[shape(f["geometry"]) for f in geo["features"]],
        crs="EPSG:4326")
    assert len(districts) == 205

    d_ea = districts.to_crs("EPSG:6933")
    b_ea = basins.to_crs("EPSG:6933")
    d_ea["district_area_km2"] = d_ea.geometry.area / 1e6
    inter = gpd.overlay(d_ea, b_ea, how="intersection", keep_geom_type=False)
    inter["area_km2"] = inter.geometry.area / 1e6
    inter = inter[inter["area_km2"] > 1e-6]
    print("intersections", len(inter))

    records = []
    for _, d in d_ea.iterrows():
        sub = inter[inter["map_group"] == d["map_group"]]
        covered = sub["area_km2"].sum()
        rec = {"map_group": d["map_group"], "soato_codes": d["soato_codes"],
               "name_en": d["name_en"], "name_uz_lat": d["name_uz_lat"],
               "region_code": d["soato_codes"][:4],
               "spatial_support": "district_aggregated_modelled_basin",
               "district_area_km2": round(d["district_area_km2"], 3),
               "basin_covered_area_km2": round(covered, 3),
               "basin_coverage_share_pct": round(
                   100 * covered / d["district_area_km2"], 3),
               "basins_intersecting": int(len(sub))}
        for field in ("bws_raw", "bws_score"):
            # 9999 is Aqueduct's sentinel cap (score capped at 5) and
            # -9999 is No Data; neither is a ratio to average.
            ok = sub[sub[field].notna() & (sub[field] >= 0)
                     & (sub[field] < 9999)]
            rec[f"{field}_area_weighted"] = (
                round(float((ok[field] * ok["area_km2"]).sum()
                            / ok["area_km2"].sum()), 5)
                if len(ok) and ok["area_km2"].sum() else None)
            rec[f"{field}_valued_area_share_pct"] = round(
                100 * ok["area_km2"].sum() / d["district_area_km2"], 3)
        rec["bws_raw_capped9999_area_share_pct"] = round(
            100 * sub.loc[sub["bws_raw"] >= 9999, "area_km2"].sum()
            / d["district_area_km2"], 3)
        rec["bws_cat_nodata_area_share_pct"] = round(
            100 * sub.loc[sub["bws_cat"] < -1, "area_km2"].sum()
            / d["district_area_km2"], 3)
        cat_area = sub[sub["bws_cat"] >= -1].groupby("bws_cat")["area_km2"].sum()
        for cat in (-1, 0, 1, 2, 3, 4):
            rec[f"bws_cat_{cat}_area_share_pct"] = round(
                100 * cat_area.get(cat, 0.0) / d["district_area_km2"], 3)
        if len(cat_area):
            dom = int(cat_area.idxmax())
            rec["bws_cat_dominant"] = dom
            rec["bws_cat_dominant_label"] = CAT_LABELS.get(dom, str(dom))
        else:
            rec["bws_cat_dominant"] = None
            rec["bws_cat_dominant_label"] = None
        # bwd (depletion) if present, same treatment, roadmap indicator
        if "bwd_raw" in sub.columns:
            ok = sub[sub["bwd_raw"].notna() & (sub["bwd_raw"] >= 0)
                     & (sub["bwd_raw"] < 9999)]
            rec["bwd_raw_area_weighted"] = (
                round(float((ok["bwd_raw"] * ok["area_km2"]).sum()
                            / ok["area_km2"].sum()), 5) if len(ok) else None)
        records.append(rec)
    records.sort(key=lambda r: r["soato_codes"])
    write_csv(ROOT / "data/aqueduct_district_water_stress.csv", records)
    payload = {
        "source": "WRI Aqueduct 4.0, baseline annual (HydroBASINS level 6)",
        "citation": "Kuzma et al. (2023), Aqueduct 4.0, WRI Technical Note, doi:10.46830/writn.23.00061",
        "licence": "CC BY 4.0; attribute: Source: WRI Aqueduct, accessed " + retrieved,
        "download_url": URL,
        "landing_page": "https://www.wri.org/data/aqueduct-global-maps-40-data",
        "retrieved": retrieved,
        "baseline_period": "1979-2019 (modelled, PCR-GLOBWB 2)",
        "indicator": ("Baseline water stress: total water withdrawals as a "
                      "share of available renewable blue water (bws_raw "
                      "ratio; bws_score 0-5; bws_cat -1 arid/low use, "
                      "0 low <10%, 1 low-medium 10-20%, 2 medium-high "
                      "20-40%, 3 high 40-80%, 4 extremely high >80%)"),
        "method": ("Exact district x sub-basin polygon intersection, areas "
                   "in EPSG:6933; area-weighted means over basins with "
                   "values; category area shares over district area. "
                   "205 boundary groups / 206 SOATO codes, Namangan combined."),
        "spatial_support": "district_aggregated_modelled_basin",
        "warning": ("Modelled basin values allocated by area, not measured "
                    "in the district. Do not rank districts without the "
                    "label. Arid/low-use basins (cat -1) have no stress "
                    "ratio; valued-area share shows how much of the "
                    "district the weighted mean actually covers. "
                    "bws_raw=9999 is Aqueduct's sentinel cap for "
                    "extremely high stress (score 5): excluded from "
                    "raw means, reported as capped-area share; "
                    "-9999 is No Data."),
        "coverage": {"groups": len(records),
                     "basins_in_uzbekistan_bbox": int(len(basins)),
                     "intersections": int(len(inter)),
                     "min_basin_coverage_share_pct": float(min(
                         r["basin_coverage_share_pct"] for r in records)),
                     "districts_no_valued_bws_raw": sum(
                         r["bws_raw_area_weighted"] is None for r in records)},
        "records": records,
    }
    write_json(ROOT / "data/aqueduct_district_water_stress.json", payload)
    print("records", len(records), payload["coverage"])


def write_csv(path, records):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(records[0]))
        w.writeheader(); w.writerows(records)


def write_json(path, payload):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=1), "utf-8")


if __name__ == "__main__":
    main()
