"""Ochiq EcoAtlas Phase 1: JRC Global Surface Water district aggregation.

Version: GSW v1.5 (1984-2024), the current release linked from
https://global-surface-water.appspot.com/download (file listing on
CloudFerro S3). The concept note cited v1.4 (1984-2021); v1.4 is now
deprecated and its Google-storage tile URLs return 404, while the old
storage.googleapis.com/global-surface-water/downloads/ tiles are v1.0
(1984-2015). v1.5 occurrence is the corrected layer (see WATER.md).

Layers (10x10 degree tiles, 0.00025 degree ~30 m, uint8):
  occurrence  0-100 % of valid observations water, 255 no data (1984-2024)
  extent      1 = water detected at least once (1984-2024), 255 no data
  seasonality 0-12 months water (2022-2024 epoch), 255 no data
  transitions 0-10 first-vs-last representative year class, 255 no data
Tiles covering Uzbekistan (bbox 55.999-73.215E, 37.182-45.591N):
  50E/60E/70E x 40N/50N (tile name = upper-left corner). Downloads are
  cached under work/gsw/ (gitignored scratch, ~640 MB for 24 tiles);
  only these tiles are fetched.

Method: pixel-centre zonal statistics over the 205 boundary groups in
ochiq-tuman/data/boundary_source.geojson (206 SOATO codes; Namangan city
+ Namangan district share one geometry and are reported as one group,
never split). Pixel area by latitude on a sphere (R=6371008.8 m):
area = R^2 * dlon_rad * (sin(lat_top)-sin(lat_bottom)). Shares use
rasterised district area as denominator; no-data share is reported.

Aral: metrics over a fixed window (57.0-62.5E, 43.2-47.0N) labelled as
window, not sea-only (it includes Amu Darya delta water bodies), plus a
citable published area series in data/aral_area_published.csv written by
hand from the sources cited there. YearlyHistory (annual) is not in the
v1.5 tile download (GEE asset only; monthly history tiles cover
2022-2024 fragments), so no annual GSW series is fabricated.

Outputs: data/gsw_district_surface_water.csv/.json,
         data/aral_gsw_window.csv/.json
Requires: rasterio, shapely, numpy (work/venv).
Run: work/venv/bin/python scripts/build_gsw_surface_water.py
"""
import csv
import json
import math
import time
import urllib.request
from pathlib import Path

import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.transform import Affine
from rasterio.windows import Window
from shapely.geometry import shape

ROOT = Path(__file__).resolve().parent.parent
TUMAN = ROOT.parent / "ochiq-tuman"
CACHE = ROOT / "work/gsw"
BASE = ("https://s3.waw4-1.cloudferro.com/swift/v1/global-surface-water/"
        "download2024/Aggregated/VER1-5")
LAYERS = ["occurrence", "extent", "seasonality", "transitions"]
TILES = [f"{lon}E_{lat}N" for lon in (50, 60, 70) for lat in (40, 50)]
UZ_BBOX = (55.99, 37.17, 73.22, 45.60)          # xmin, ymin, xmax, ymax
ARAL_BBOX = (57.0, 43.2, 62.5, 47.0)
R_EARTH = 6371008.8
CHUNK_ROWS = 500


def tile_url(layer, tile):
    return f"{BASE}/{layer}/{layer}_{tile}_v1_5_2024.tif"


def download(layer, tile):
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / f"{layer}_{tile}_v1_5_2024.tif"
    if path.exists() and path.stat().st_size > 0:
        return path
    req = urllib.request.Request(tile_url(layer, tile),
                                 headers={"User-Agent": "Ochiq EcoAtlas research/1.0"})
    tmp = path.with_suffix(".part")
    with urllib.request.urlopen(req, timeout=300) as r, open(tmp, "wb") as f:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
    tmp.rename(path)
    print("downloaded", path.name, path.stat().st_size, flush=True)
    return path


def row_areas_km2(transform, row0, nrows):
    """Pixel area per row (km2) for a north-up lon/lat grid."""
    dlon = math.radians(abs(transform.a))
    lat_top = np.radians(transform.f + transform.e * (row0 + np.arange(nrows)))
    lat_bot = np.radians(transform.f + transform.e * (row0 + np.arange(nrows) + 1))
    return (R_EARTH ** 2 * dlon * np.abs(np.sin(lat_top) - np.sin(lat_bot))
            / 1e6)


class Accumulator:
    """Area (km2) per zone id per raster value, for each layer."""

    def __init__(self, nzones):
        self.n = nzones
        self.area = np.zeros(nzones + 1)
        self.hist = {layer: np.zeros((nzones + 1, 256)) for layer in LAYERS}

    def add(self, zone_ids, weights_km2, layer_arrays):
        m = zone_ids > 0
        if not m.any():
            return
        z = zone_ids[m]
        w = weights_km2[m]
        self.area += np.bincount(z, weights=w, minlength=self.n + 1)
        for layer, arr in layer_arrays.items():
            key = z.astype(np.int64) * 256 + arr[m].astype(np.int64)
            self.hist[layer] += np.bincount(
                key, weights=w, minlength=(self.n + 1) * 256
            ).reshape(self.n + 1, 256)


def process_window(paths, bbox, geometries):
    """Zonal histograms for geometries (list, id = index+1) over bbox.

    geometries=None means one zone = whole window (Aral)."""
    acc = Accumulator(len(geometries) if geometries else 1)
    for tile in TILES:
        with rasterio.open(paths[("occurrence", tile)]) as ref:
            tr, W, H = ref.transform, ref.width, ref.height
        # window of bbox inside this tile
        c0 = max(0, int((bbox[0] - tr.c) / tr.a))
        c1 = min(W, int(math.ceil((bbox[2] - tr.c) / tr.a)))
        r0 = max(0, int((bbox[3] - tr.f) / tr.e))
        r1 = min(H, int(math.ceil((bbox[1] - tr.f) / tr.e)))
        if c1 <= c0 or r1 <= r0:
            continue
        datasets = {layer: rasterio.open(paths[(layer, tile)])
                    for layer in LAYERS}
        try:
            for rr in range(r0, r1, CHUNK_ROWS):
                nr = min(CHUNK_ROWS, r1 - rr)
                win = Window(c0, rr, c1 - c0, nr)
                arrays = {layer: ds.read(1, window=win)
                          for layer, ds in datasets.items()}
                wtr = Affine(tr.a, 0, tr.c + tr.a * c0, 0, tr.e,
                             tr.f + tr.e * rr)
                if geometries:
                    shapes = [(g, i + 1) for i, g in enumerate(geometries)
                              if g.bounds[2] >= bbox[0] and g.bounds[0] <= bbox[2]
                              and g.bounds[3] >= bbox[1] and g.bounds[1] <= bbox[3]]
                    zid = rasterize(shapes, out_shape=(nr, c1 - c0),
                                    transform=wtr, fill=0, dtype="int32")
                else:
                    zid = np.ones((nr, c1 - c0), dtype="int32")
                weights = np.repeat(row_areas_km2(tr, rr, nr), c1 - c0)
                acc.add(zid.ravel(), weights,
                        {k: v.ravel() for k, v in arrays.items()})
        finally:
            for ds in datasets.values():
                ds.close()
        print("tile done", tile, flush=True)
    return acc


def metrics(acc, zid):
    area = acc.area[zid]
    occ, ext = acc.hist["occurrence"][zid], acc.hist["extent"][zid]
    sea, tra = acc.hist["seasonality"][zid], acc.hist["transitions"][zid]
    valid = area - occ[255]
    occ_mean = (sum(v * occ[v] for v in range(101)) / valid) if valid else None
    def share(x):
        return round(100 * x / area, 4) if area else None
    first_water = tra[[1, 3, 8, 4, 6, 7]].sum()
    last_water = tra[[1, 2, 7, 4, 5, 8]].sum()
    return {
        "area_km2": round(area, 3),
        "nodata_share_pct": share(occ[255]),
        "occurrence_mean_pct": round(occ_mean, 4) if occ_mean is not None else None,
        "occurrence_weighted_water_km2": round(
            sum(v * occ[v] for v in range(101)) / 100, 3),
        "ever_water_km2": round(ext[1], 3),
        "ever_water_share_pct": share(ext[1]),
        "occurrence_ge50_km2": round(occ[50:101].sum(), 3),
        "occurrence_ge50_share_pct": share(occ[50:101].sum()),
        "occurrence_ge90_km2": round(occ[90:101].sum(), 3),
        "occurrence_ge90_share_pct": share(occ[90:101].sum()),
        "seasonality_any_km2": round(sea[1:13].sum(), 3),
        "seasonality_any_share_pct": share(sea[1:13].sum()),
        "seasonality_permanent12_km2": round(sea[12], 3),
        "seasonality_permanent12_share_pct": share(sea[12]),
        "seasonality_seasonal1_11_km2": round(sea[1:12].sum(), 3),
        "seasonality_seasonal1_11_share_pct": share(sea[1:12].sum()),
        "transition_first_year_water_km2": round(first_water, 3),
        "transition_last_year_water_km2": round(last_water, 3),
        "transition_lost_permanent_km2": round(tra[3], 3),
        "transition_new_permanent_km2": round(tra[2], 3),
        "transition_lost_seasonal_km2": round(tra[6], 3),
        "transition_new_seasonal_km2": round(tra[5], 3),
    }


def main():
    retrieved = time.strftime("%Y-%m-%d")
    paths = {(layer, tile): download(layer, tile)
             for layer in LAYERS for tile in TILES}
    tile_bytes = {f"{layer}_{tile}": paths[(layer, tile)].stat().st_size
                  for layer in LAYERS for tile in TILES}

    geo = json.loads((TUMAN / "data/boundary_source.geojson").read_text("utf-8"))
    names = json.loads((TUMAN / "data/district_names.json").read_text("utf-8"))
    by_code = {d["soato_code"]: d for d in names["districts"]}
    feats = geo["features"]
    assert len(feats) == 205
    geometries = [shape(f["geometry"]) for f in feats]

    acc = process_window(paths, UZ_BBOX, geometries)
    records = []
    for i, f in enumerate(feats):
        codes = f["properties"]["soato_candidates"]
        rec = {
            "map_group": f["properties"]["map_group"],
            "soato_codes": "+".join(codes),
            "name_en": " + ".join(by_code[c]["name_en"] for c in codes),
            "name_uz_lat": " + ".join(by_code[c]["name_uz_lat"] for c in codes),
            "region_code": codes[0][:4],
            "spatial_support": "district_aggregated_grid",
            "boundary_status": f["properties"]["status"],
        }
        rec.update(metrics(acc, i + 1))
        records.append(rec)
    records.sort(key=lambda r: r["soato_codes"])
    write_csv(ROOT / "data/gsw_district_surface_water.csv", records)
    total_area = sum(r["area_km2"] for r in records)
    payload = {
        "source": "EC JRC / Google Global Surface Water v1.5 (1984-2024)",
        "attribution": "Source: EC JRC/Google",
        "citation": "Pekel, Cottam, Gorelick & Belward (2016), Nature 540, 418-422, doi:10.1038/nature20584",
        "licence": "Copernicus Programme, free of charge without restriction of use; acknowledgement required",
        "download_page": "https://global-surface-water.appspot.com/download",
        "tile_base": BASE,
        "tiles": TILES, "layers": LAYERS, "tile_bytes": tile_bytes,
        "retrieved": retrieved,
        "resolution": "0.00025 degree (about 30 m), 10x10 degree tiles",
        "periods": {"occurrence_extent_transitions": "1984-2024",
                    "seasonality": "2022-2024 epoch (months of water in a year; 12 = permanent)"},
        "method": ("Pixel-centre zonal statistics over 205 boundary groups "
                   "(206 SOATO codes; Namangan city+district one geometry, "
                   "reported combined). Spherical pixel areas by latitude. "
                   "Shares use rasterised district area; no-data share reported."),
        "boundary_source": "ochiq-tuman/data/boundary_source.geojson (candidate_not_official; OSM admin_level=6 ODbL + HDX COD-AB)",
        "coverage": {"groups": len(records),
                     "soato_codes": sum(len(f['properties']['soato_candidates']) for f in feats),
                     "total_rasterised_area_km2": round(total_area, 1),
                     "max_nodata_share_pct": max(r["nodata_share_pct"] for r in records)},
        "indicator_notes": {
            "ever_water": "extent=1: water detected at least once 1984-2024; includes one-off floods, not current water",
            "occurrence_mean": "mean % of valid observations classified water, over whole district area",
            "occurrence_weighted_water_km2": "sum(occurrence/100 x pixel area): expected water area in a typical observation",
            "seasonality_permanent12": "water in all 12 months of the 2022-2024 epoch: closest to current permanent water",
            "transitions": "first vs last representative year classes; first/last water areas derived from class definitions in Data Users Guide v5",
        },
        "records": records,
    }
    write_json(ROOT / "data/gsw_district_surface_water.json", payload)
    print("districts", len(records), "total area", total_area)

    # Aral window (not sea-only)
    aacc = process_window(paths, ARAL_BBOX, None)
    am = metrics(aacc, 1)
    exposed = round(am["ever_water_km2"] - am["seasonality_any_km2"], 3)
    arow = {"window": "57.0-62.5E, 43.2-47.0N (Aral + Amu delta window, not sea-only)",
            **am,
            "ever_water_minus_seasonality_any_km2": exposed,
            "note": ("Exposed-bed proxy = maximum extent 1984-2024 minus water "
                     "in any month of 2022-2024 epoch, inside the window. "
                     "Includes delta water bodies; do not label as Aral Sea "
                     "area. Sea-only annual areas: aral_area_published.csv.")}
    write_csv(ROOT / "data/aral_gsw_window.csv", [arow])
    write_json(ROOT / "data/aral_gsw_window.json",
               {"source": payload["source"], "attribution": "Source: EC JRC/Google",
                "retrieved": retrieved, "window_bbox": ARAL_BBOX, "record": arow})
    print("aral window", arow)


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
