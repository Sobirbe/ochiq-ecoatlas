#!/usr/bin/env python3
"""Record source versions and dates that are documented, and only those.

source_version    copied from the wording of the registry `source` field.
publication_date  year (or month) of the release named in `source`; the
                  CHELSA month is from the publisher's record (EnviDat
                  "created June 8, 2021"; chelsa-climate.org "6.2021"),
                  the G3P year from the GFZ Data Services record.
retrieval_date    copied from the `retrieved` field stored with the
                  downloaded data in data/.
Series that are not listed keep null: the date is not known.
Run, then build_catalogue.py, build_full_export.py, build_manifest.py."""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEM = [f"{p}_copernicus_dem_glo90" for p in
       ("elevation_max", "elevation_mean", "elevation_min",
        "slope_mean_250m", "slope_share_ge15deg_250m")]
KOPPEN = ["koppen_geiger_dominant_class_share_1991_2020",
          "koppen_geiger_dominant_class_share_2041_2070_ssp245",
          "koppen_geiger_dominant_class_1991_2020",
          "koppen_geiger_dominant_class_2041_2070_ssp245"]
CHELSA = [f"chelsa_{v}_{m}_1981_2010" for v in
          ("temperature", "precipitation") for m in ("january", "july")]
LAKES = ["lake_reservoir_area_share_hydrolakes",
         "lake_reservoir_count_hydrolakes"]
GSW = ["surface_water_extent_share", "surface_water_permanent_share",
       "aral_exposed_bed_area"]
ARAL = ["aral_sea_remaining_water_area_kravtsova_2005",
        "aral_sea_remaining_water_area_chang_2025"]
ECO = ["ecoregion_dominant_share", "ecoregion_dominant_name"]

VERSION = {**dict.fromkeys(GSW, "v1.5"), "baseline_water_stress": "4.0",
           **dict.fromkeys(LAKES, "v1.0"),
           **dict.fromkeys(DEM, "2021 release"),
           **dict.fromkeys(KOPPEN, "v2"), **dict.fromkeys(ECO, "2017")}
PUBLISHED = {**dict.fromkeys(LAKES, "2016"), **dict.fromkeys(DEM, "2021"),
             **dict.fromkeys(KOPPEN, "2023"), **dict.fromkeys(ECO, "2017"),
             **dict.fromkeys(CHELSA, "2021-06"),
             "groundwater_storage_anomaly_g3p": "2024",
             ARAL[0]: "2005", ARAL[1]: "2025"}
RETRIEVED = {**dict.fromkeys(GSW, "data/gsw_district_surface_water.json"),
             "aral_exposed_bed_area": "data/aral_gsw_window.json",
             "baseline_water_stress":
                 "data/aqueduct_district_water_stress.json",
             **dict.fromkeys(ARAL, "data/aral_area_published.json")}


def load(path):
    with open(os.path.join(ROOT, path), encoding="utf-8") as fh:
        return json.load(fh)


def find_retrieved(obj):
    if isinstance(obj, dict):
        if isinstance(obj.get("retrieved"), str):
            return obj["retrieved"]
        obj = list(obj.values())
    if isinstance(obj, list):
        for item in obj:
            hit = find_retrieved(item)
            if hit:
                return hit
    return None


def main():
    for path in ("data/registry.json",):
        full = os.path.join(ROOT, path)
        with open(full, encoding="utf-8") as fh:
            raw = fh.read()
        reg = json.loads(raw)
        rows = {m.get("id") or m.get("indicator_id"): m
                for m in reg["indicators"]}
        for sid, value in VERSION.items():
            if value not in rows[sid]["source"]:
                raise SystemExit(f"{sid}: {value!r} is not in source text")
            rows[sid]["source_version"] = value
        for sid, value in PUBLISHED.items():
            rows[sid]["publication_date"] = value
        for sid, src in RETRIEVED.items():
            rows[sid]["retrieval_date"] = find_retrieved(load(src))
        text = json.dumps(reg, ensure_ascii=False, indent=1)
        with open(full, "w", encoding="utf-8") as fh:
            fh.write(text + ("\n" if raw.endswith("\n") else ""))
    print(f"versions {len(VERSION)}, publication {len(PUBLISHED)}, "
          f"retrieval {len(RETRIEVED)}")


if __name__ == "__main__":
    main()
