"""Ochiq EcoAtlas replicated candidate: Hansen tree-cover change by district.

Source: Hansen/UMD/Google/USGS/NASA Global Forest Change
GFC-2025-v1.13 (2000-2025), CC BY 4.0, credit
"Source: Hansen/UMD/Google/USGS/NASA".
Download page: https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13/download.html
Viewer: https://glad.earthengine.app/view/global-forest-change
Citation: Hansen et al. (2013), Science 342, 850-853,
doi:10.1126/science.1244693.

Layers (10x10 degree tiles, 0.00025 degree = 1 arc-second, ~30 m):
  treecover2000  canopy closure % in 2000, vegetation taller than 5 m
  lossyear       0 = no loss; 1-25 = gross loss detected primarily in
                 2001-2025 (stand-replacement disturbance, forest to
                 non-forest)
  gain           1 = forest gain 2000-2012 ONLY (not updated since;
                 never net against 2001-2025 loss)
  datamask       0 = no data, 1 = mapped land surface, 2 = water body
Tiles covering Uzbekistan: top-left corners 40N/50N x 050E/060E/070E.
Downloads are cached under work/replicated/cache/hansen/ (~0.5 GB for
24 files); only these tiles/layers are fetched, no account needed.

Method: pixel-centre zonal statistics at native resolution over the
205 boundary groups (206 SOATO codes, Namangan city+district one
geometry, reported combined, never split), as in
scripts/build_gsw_surface_water.py. Spherical pixel areas by latitude
(R=6371008.8 m). One joint (zone x treecover2000 x lossyear x gain x
datamask) area histogram is accumulated, so every metric below is
derived from the same pixel accounting. Shares use rasterised
district area as denominator unless stated; no-data/water mask shares
are reported.

Boundaries: full-precision ochiq-tuman/data/boundary_source.geojson
(candidate, not official; OSM admin_level=6 ODbL derivative + HDX
COD-AB gap assignment), map_groups asserted identical to the
simplified display geometry in data/boundaries.geojson (not used for
aggregation; see build_aqueduct_flood_risk.py header).

Honest labels: spatial_support "district_aggregated_grid";
classification is Landsat-derived, not a forest inventory. Tree cover
is canopy of vegetation >5 m - in Uzbekistan this can include orchards,
plantations and shelterbelts and excludes low saxaul/shrub cover;
"loss" is stand-replacement disturbance, not necessarily
deforestation or loss of legally defined forest, and pixel-count areas
are map areas, not sample-based area estimates. The publisher warns
that loss from 2011 onward was reprocessed with Landsat 8/9 and the
integrated 2001-2012 / 2011-2025 record should be used with caution
(method break; a v2.0 reprocessing is planned). Annual loss in a
district with little tree cover is dominated by classification noise:
read loss as a share of the 2000 tree-cover area (ge30 columns) and
over multi-year periods, not as precise year-to-year change.

Outputs (this directory): hansen_district_tree_cover_change.csv/.json
(one row per boundary group) and hansen_district_loss_by_year_long.csv
(one row per group x year, 2001-2025).
Requires: rasterio, shapely, numpy (work/venv).
Run: work/venv/bin/python work/replicated/build_hansen_tree_cover_change.py
"""
import csv
import hashlib
import shutil
import subprocess
import json
import math
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.transform import Affine
from rasterio.windows import Window
from shapely.geometry import shape

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
TUMAN = ROOT.parent / "ochiq-tuman"
CACHE = HERE / "cache/hansen"
BASE = "https://storage.googleapis.com/earthenginepartners-hansen/GFC-2025-v1.13"
VERSION = "GFC-2025-v1.13"
LAYERS = ["treecover2000", "lossyear", "gain", "datamask"]
TILES = [f"{lat}N_{lon}E" for lat in (40, 50) for lon in ("050", "060", "070")]
UZ_BBOX = (55.99, 37.17, 73.22, 45.60)          # xmin, ymin, xmax, ymax
R_EARTH = 6371008.8
CHUNK_ROWS = 250
NLOSS = 26                                      # lossyear 0..25 (2001-2025)
# joint histogram axes: zone x tc(0-100) x loss(0-25) x gain(0-1) x mask(0-2)


def tile_url(layer, tile):
    return f"{BASE}/Hansen_{VERSION}_{layer}_{tile}.tif"


def expected_size(url):
    # HEAD requests also get dropped by this environment's proxy
    # (RemoteDisconnected observed); retry before giving up.
    last = None
    for attempt in range(6):
        head = urllib.request.Request(
            url, method="HEAD",
            headers={"User-Agent": "Ochiq EcoAtlas research/1.0",
                     "Accept-Encoding": "identity"})
        try:
            with urllib.request.urlopen(head, timeout=120) as r:
                return int(r.headers["Content-Length"])
        except Exception as e:
            last = e
            time.sleep(2 * (attempt + 1))
    raise last


def download(layer, tile):
    """Download with size verification.

    The first run of this script silently received truncated files via
    urllib (~60% of stored size, connection closed without error in
    this environment), which only surfaced when a window read reached
    the missing strips; Range resume via urllib also stalled near EOF.
    curl (with --retry and resume) transfers complete files here, so it
    is used when available, with a urllib resume loop as fallback.
    Every file is checked against the server Content-Length, and a
    cached file is revalidated by HEAD before use.
    """
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / f"Hansen_{VERSION}_{layer}_{tile}.tif"
    url = tile_url(layer, tile)
    expected = expected_size(url)
    if path.exists() and path.stat().st_size == expected:
        return path
    tmp = path.with_suffix(".part")
    if tmp.exists() and tmp.stat().st_size > expected:
        tmp.unlink()
    if shutil.which("curl"):
        subprocess.run(
            ["curl", "-sL", "--fail", "--retry", "8",
             "--retry-all-errors", "-C", "-", "-o", str(tmp), url],
            check=True, timeout=1800)
    else:
        for attempt in range(40):
            have = tmp.stat().st_size if tmp.exists() else 0
            if have == expected:
                break
            headers = {"User-Agent": "Ochiq EcoAtlas research/1.0",
                       "Accept-Encoding": "identity"}
            if have:
                headers["Range"] = f"bytes={have}-"
            req = urllib.request.Request(url, headers=headers)
            try:
                with urllib.request.urlopen(req, timeout=600) as r:
                    mode = "ab" if (have and r.status == 206) else "wb"
                    with open(tmp, mode) as f:
                        while chunk := r.read(1 << 20):
                            f.write(chunk)
            except Exception as e:
                print("retry", path.name, attempt, repr(e)[:200], flush=True)
            if tmp.exists() and tmp.stat().st_size > expected:
                tmp.unlink()
    got = tmp.stat().st_size if tmp.exists() else 0
    assert got == expected, (path.name, got, expected)
    tmp.rename(path)
    print("downloaded", path.name, expected, flush=True)
    return path


def download_all():
    jobs = [(layer, tile) for layer in LAYERS for tile in TILES]
    results, failed = {}, []
    with ThreadPoolExecutor(max_workers=8) as ex:
        futures = {ex.submit(download, *job): job for job in jobs}
        for fut, job in futures.items():
            try:
                results[job] = fut.result()
            except Exception as e:
                print("download failed, will retry", job, repr(e)[:200],
                      flush=True)
                failed.append(job)
    for job in failed:  # serial retry; cached files revalidate by HEAD
        results[job] = download(*job)
    return results


def load_districts():
    names = json.loads((ROOT / "data/district_names.json").read_text("utf-8"))
    by_code = {d["soato_code"]: d for d in names["districts"]}
    region_en = {r["code"]: r["name_en"] for r in names["regions"]}
    display = json.loads((ROOT / "data/boundaries.geojson").read_text("utf-8"))
    geo = json.loads((TUMAN / "data/boundary_source.geojson").read_text("utf-8"))
    feats = geo["features"]
    assert len(feats) == 205
    assert ({f["properties"]["map_group"] for f in feats}
            == {f["properties"]["map_group"] for f in display["features"]})
    districts = []
    for f in feats:
        codes = f["properties"]["soato_candidates"]
        districts.append({
            "map_group": f["properties"]["map_group"],
            "soato_codes": "+".join(codes),
            "name_en": " + ".join(by_code[c]["name_en"] for c in codes),
            "name_uz_lat": " + ".join(by_code[c]["name_uz_lat"] for c in codes),
            "region_code": codes[0][:4],
            "region_en": region_en[codes[0][:4]],
            "geometry": shape(f["geometry"]),
        })
    return districts


def row_areas_km2(transform, row0, nrows):
    dlon = math.radians(abs(transform.a))
    lat_top = np.radians(transform.f + transform.e * (row0 + np.arange(nrows)))
    lat_bot = np.radians(
        transform.f + transform.e * (row0 + np.arange(nrows) + 1))
    return (R_EARTH ** 2 * dlon
            * np.abs(np.sin(lat_top) - np.sin(lat_bot)) / 1e6)


def accumulate(paths, geometries):
    nz = len(geometries)
    hist = np.zeros((nz + 1, 101, NLOSS, 2, 3), dtype=np.float64)
    bounds = [g.bounds for g in geometries]
    for tile in TILES:
        with rasterio.open(paths[("treecover2000", tile)]) as ref:
            tr, W, H = ref.transform, ref.width, ref.height
            assert abs(tr.a - 0.00025) < 1e-9 and abs(tr.e + 0.00025) < 1e-9
        c0 = max(0, int((UZ_BBOX[0] - tr.c) / tr.a))
        c1 = min(W, int(math.ceil((UZ_BBOX[2] - tr.c) / tr.a)))
        r0 = max(0, int((UZ_BBOX[3] - tr.f) / tr.e))
        r1 = min(H, int(math.ceil((UZ_BBOX[1] - tr.f) / tr.e)))
        if c1 <= c0 or r1 <= r0:
            continue
        datasets = {layer: rasterio.open(paths[(layer, tile)])
                    for layer in LAYERS}
        try:
            for rr in range(r0, r1, CHUNK_ROWS):
                nr = min(CHUNK_ROWS, r1 - rr)
                win = Window(c0, rr, c1 - c0, nr)
                wtr = Affine(tr.a, 0, tr.c + tr.a * c0, 0, tr.e,
                             tr.f + tr.e * rr)
                # chunk bbox in degrees, for shape filtering
                x0, x1 = wtr.c, wtr.c + tr.a * (c1 - c0)
                y1, y0 = wtr.f, wtr.f + tr.e * nr
                shapes = [(geometries[i], i + 1) for i in range(nz)
                          if bounds[i][2] >= x0 and bounds[i][0] <= x1
                          and bounds[i][3] >= y0 and bounds[i][1] <= y1]
                if not shapes:
                    continue
                zid = rasterize(shapes, out_shape=(nr, c1 - c0),
                                transform=wtr, fill=0, dtype="int32")
                m = zid > 0
                if not m.any():
                    continue
                arrays = {layer: ds.read(1, window=win)
                          for layer, ds in datasets.items()}
                tc = np.clip(arrays["treecover2000"][m].astype(np.int64), 0, 100)
                loss = np.clip(arrays["lossyear"][m].astype(np.int64), 0, 25)
                gain = (arrays["gain"][m] > 0).astype(np.int64)
                mask = np.clip(arrays["datamask"][m].astype(np.int64), 0, 2)
                z = zid[m].astype(np.int64)
                weights = np.repeat(row_areas_km2(tr, rr, nr), c1 - c0)
                w = weights[m.ravel()]
                key = ((((z * 101 + tc) * NLOSS + loss) * 2 + gain) * 3 + mask)
                hist += np.bincount(
                    key, weights=w,
                    minlength=(nz + 1) * 101 * NLOSS * 2 * 3,
                ).reshape(nz + 1, 101, NLOSS, 2, 3)
        finally:
            for ds in datasets.values():
                ds.close()
        print("tile done", tile, flush=True)
    return hist


def r3(x):
    return float(round(float(x), 3))


def metrics(h):
    """h: (101 tc, 26 loss, 2 gain, 3 mask) area km2 for one district."""
    area = h.sum()
    by_tc = h.sum(axis=(1, 2, 3))                    # per canopy %
    by_loss = h.sum(axis=(0, 2, 3))                  # per lossyear code
    by_mask = h.sum(axis=(0, 1, 2))
    land = by_mask[1]
    tc_vals = np.arange(101)
    canopy_km2 = float((by_tc * tc_vals).sum() / 100)
    ge10 = float(by_tc[10:].sum())
    ge30 = float(by_tc[30:].sum())
    gt0 = float(by_tc[1:].sum())
    loss_total = float(by_loss[1:].sum())
    loss_ge10 = float(h[10:, 1:, :, :].sum())
    loss_ge30 = float(h[30:, 1:, :, :].sum())
    gain = float(h[:, :, 1, :].sum())

    def share(x, denom=area):
        return r3(100 * x / denom) if denom else None

    rec = {
        "area_rasterised_km2": r3(area),
        "datamask_nodata_share_pct": share(by_mask[0]),
        "datamask_land_share_pct": share(by_mask[1]),
        "datamask_water_share_pct": share(by_mask[2]),
        "treecover2000_mean_pct": r3(100 * canopy_km2 / area) if area else None,
        "treecover2000_mean_land_pct": (
            r3(100 * float((h[:, :, :, 1].sum(axis=(1, 2)) * tc_vals).sum()
                           / 100) / land) if land else None),
        "treecover2000_canopy_weighted_km2": r3(canopy_km2),
        "treecover2000_gt0_km2": r3(gt0),
        "treecover2000_gt0_share_pct": share(gt0),
        "treecover2000_ge10_km2": r3(ge10),
        "treecover2000_ge10_share_pct": share(ge10),
        "treecover2000_ge30_km2": r3(ge30),
        "treecover2000_ge30_share_pct": share(ge30),
        "loss_2001_2025_km2": r3(loss_total),
        "loss_2001_2025_share_district_pct": share(loss_total),
        "loss_2001_2025_ge10_km2": r3(loss_ge10),
        "loss_2001_2025_ge30_km2": r3(loss_ge30),
        "loss_2001_2025_ge30_share_of_ge30_2000_pct": share(loss_ge30, ge30),
        "loss_2001_2010_km2": r3(by_loss[1:11].sum()),
        "loss_2011_2020_km2": r3(by_loss[11:21].sum()),
        "loss_2021_2025_km2": r3(by_loss[21:26].sum()),
        "gain_2000_2012_km2": r3(gain),
        "gain_2000_2012_share_district_pct": share(gain),
    }
    for code in range(1, 26):
        rec[f"loss_{2000 + code}_km2"] = r3(by_loss[code])
    return rec, by_loss


def main():
    retrieved = time.strftime("%Y-%m-%d")
    paths = download_all()
    tile_meta = {}
    for (layer, tile), p in sorted(paths.items()):
        tile_meta[f"{layer}_{tile}"] = {
            "url": tile_url(layer, tile),
            "bytes": p.stat().st_size,
            "sha256": hashlib.sha256(p.read_bytes()).hexdigest(),
        }
    districts = load_districts()
    hist = accumulate(paths, [d["geometry"] for d in districts])

    records, long_rows = [], []
    for i, d in enumerate(districts):
        m, by_loss = metrics(hist[i + 1])
        rec = {k: d[k] for k in ("map_group", "soato_codes", "name_en",
                                 "name_uz_lat", "region_code", "region_en")}
        rec["spatial_support"] = "district_aggregated_grid"
        rec.update(m)
        records.append(rec)
        for code in range(1, 26):
            long_rows.append({
                "map_group": d["map_group"], "soato_codes": d["soato_codes"],
                "name_en": d["name_en"], "region_code": d["region_code"],
                "year": 2000 + code, "loss_km2": r3(by_loss[code]),
                "loss_share_district_pct": (
                    r3(100 * by_loss[code] / m["area_rasterised_km2"])
                    if m["area_rasterised_km2"] else None),
            })
    records.sort(key=lambda r: r["soato_codes"])
    long_rows.sort(key=lambda r: (r["soato_codes"], r["year"]))
    assert len(records) == 205 and len(long_rows) == 205 * 25

    total_area = sum(r["area_rasterised_km2"] for r in records)

    def stats(key):
        vals = sorted(r[key] for r in records if r[key] is not None)
        return {"n": len(vals), "min": vals[0],
                "median": vals[len(vals) // 2], "max": vals[-1]}

    payload = {
        "source": ("Hansen/UMD/Google/USGS/NASA Global Forest Change "
                   "GFC-2025-v1.13 (2000-2025)"),
        "attribution": "Source: Hansen/UMD/Google/USGS/NASA",
        "citation": ("Hansen et al. (2013), High-resolution global maps of "
                     "21st-century forest cover change, Science 342, "
                     "850-853, doi:10.1126/science.1244693"),
        "licence": "CC BY 4.0",
        "download_page": f"{BASE}/download.html",
        "viewer": "https://glad.earthengine.app/view/global-forest-change",
        "retrieved": retrieved,
        "tiles": TILES, "layers": LAYERS, "tile_files": tile_meta,
        "resolution": "0.00025 degree (1 arc-second, about 30 m), EPSG:4326",
        "periods": {"treecover2000": "canopy closure % in 2000, vegetation "
                                     "taller than 5 m",
                    "lossyear": "gross loss detected primarily in 2001-2025 "
                                "(codes 1-25)",
                    "gain": "forest gain 2000-2012 only; not updated since",
                    "datamask": "0 no data, 1 mapped land, 2 water body"},
        "method": ("Pixel-centre zonal statistics at native resolution over "
                   "205 boundary groups (206 SOATO codes; Namangan "
                   "city+district combined). Spherical pixel areas by "
                   "latitude. Joint zone x treecover2000 x lossyear x gain "
                   "x datamask area histogram; all metrics derived from it. "
                   "Shares use rasterised district area unless stated."),
        "boundary_source": ("ochiq-tuman/data/boundary_source.geojson "
                            "(full-precision candidate geometry, not "
                            "official; OSM admin_level=6 ODbL derivative + "
                            "HDX COD-AB gap assignment); map_groups "
                            "identical to data/boundaries.geojson display "
                            "geometry, which is not used for aggregation"),
        "spatial_support": "district_aggregated_grid",
        "warning": ("Landsat-derived classification, not a forest inventory. "
                    "Tree cover is canopy of vegetation >5 m: orchards, "
                    "plantations and shelterbelts can count, low "
                    "saxaul/shrub cover does not. Loss is stand-replacement "
                    "disturbance, not necessarily deforestation or loss of "
                    "legally defined forest; areas are pixel-count map "
                    "areas, not sample-based estimates. Gain covers "
                    "2000-2012 only and must never be netted against "
                    "2001-2025 loss (no net-change column is provided, "
                    "deliberately). Publisher caution: loss from 2011 "
                    "onward was reprocessed with Landsat 8/9; the "
                    "integrated 2001-2012 / 2011-2025 record has a method "
                    "break. In districts with little tree cover, annual "
                    "loss is classification-noise dominated - use "
                    "multi-year periods and loss as a share of the 2000 "
                    "ge30 area. Annual values are not a comparable time "
                    "series here: national loss is 3.58 km2 in 2001 and "
                    "3.49 km2 in 2002 but 0.000 km2 in 2015, 0.004 in "
                    "2016 and 0.017 in 2018 (raw lossyear pixel counts "
                    "in the Uzbekistan bbox confirm near-zero detection "
                    "in 2015-2018) - a detection/method artefact in this "
                    "low-cover arid region, not evidence that loss "
                    "stopped. Do not chart year-to-year change or "
                    "compare period totals as a trend without "
                    "investigating the break."),
        "coverage": {
            "groups": len(records), "soato_codes": 206,
            "total_rasterised_area_km2": r3(total_area),
            "max_datamask_nodata_share_pct": max(
                r["datamask_nodata_share_pct"] for r in records),
            "national_canopy_weighted_km2_2000": r3(sum(
                r["treecover2000_canopy_weighted_km2"] for r in records)),
            "national_ge30_km2_2000": r3(sum(
                r["treecover2000_ge30_km2"] for r in records)),
            "national_loss_2001_2025_km2": r3(sum(
                r["loss_2001_2025_km2"] for r in records)),
            "national_loss_ge30_2001_2025_km2": r3(sum(
                r["loss_2001_2025_ge30_km2"] for r in records)),
            "national_gain_2000_2012_km2": r3(sum(
                r["gain_2000_2012_km2"] for r in records)),
            "treecover2000_mean_pct_stats": stats("treecover2000_mean_pct"),
            "loss_ge30_share_of_ge30_stats": stats(
                "loss_2001_2025_ge30_share_of_ge30_2000_pct"),
        },
        "records": records,
    }
    write_csv(HERE / "hansen_district_tree_cover_change.csv", records)
    write_csv(HERE / "hansen_district_loss_by_year_long.csv", long_rows)
    write_json(HERE / "hansen_district_tree_cover_change.json", payload)
    print("records", len(records), "total area", total_area)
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
