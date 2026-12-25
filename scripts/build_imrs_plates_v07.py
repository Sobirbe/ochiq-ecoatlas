#!/usr/bin/env python3
"""v0.7.0 IMRS/HSE atlas plates data build (2026-12-25).

New licence-clear series, all computed here from open sources:
- CHELSA V2.1 Jan/Jul temperature + precipitation climatologies
  1981-2010, district-area means from the 30 arc-second grid
  (Karger et al., EnviDat doi:10.16904/envidat.228, CC0 1.0).
  ERA5 monthly normals via Open-Meteo were blocked 2026-12-25 by the
  free API daily limit (HTTP 429); CHELSA is the licence-clear
  substitute and gives true district means. Baseline differs from the
  existing ERA5 1991-2020 annual normals - stated wherever shown.
- Solar PV yield: Global Solar Atlas (World Bank ESMAP / Solargis,
  CC BY 4.0) PVOUT_csi long-term annual kWh/kWp at district points via
  the atlas data API (country GIS bundle URLs still 404; PVGIS was
  temporarily unavailable). Point/modelled.
- Wind yield: Global Wind Atlas 4.0 (DTU/World Bank ESMAP, CC BY 4.0)
  UZB country GeoTIFFs capacity-factor IEC3 + power-density 100 m,
  district-area means; 3 MW theoretical yield derived from district-mean
  capacity factor (labelled derived, screening only).
- Summer mean wind change: NEX-GDDP-CMIP6 ensemble-median monthly
  sfcWind COGs (CC0), May-Sep mean 1995-2014 vs 2041-2060 SSP2-4.5 /
  SSP5-8.5, coarse 0.25deg area-weighted to districts. This is mean
  wind, not the book's strong-wind (>10 m/s) day count - that metric
  has no licence-clear held ensemble and stays a stated gap.
- Groundwater: G3P V1.12 (GFZ, CC BY 4.0, doi:10.5880/G3P.2024.001)
  monthly GWSA 0.5deg/250 km-filtered; Uzbekistan-territory mean only
  (basin/national context, never district values), trend 2003-2022.
- Koeppen dominant class (promoted candidate) + ecoregion dominant name
  from already-held CC BY 4.0 computations in work/imrs/.

Raw downloads cache under work/v07/ (gitignored). Outputs: data/series/*.json
+ data/groundwater_g3p.json. Run with work/venv/bin/python.
"""
import json, os, statistics, sys, time, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORK = os.path.join(ROOT, "work", "v07")
os.makedirs(WORK, exist_ok=True)
UA = {"User-Agent": "OchiqEcoAtlas research (non-commercial)"}


def get_json(url, retries=4):
    for i in range(retries):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.load(r)
        except Exception as e:
            print("retry", i, e, url[:140], flush=True)
            time.sleep(6 * (i + 1))
    raise RuntimeError(url)


def download(url, path):
    if os.path.isfile(path) and os.path.getsize(path) > 1000:
        print("cached", path)
        return path
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=600) as r, open(path, "wb") as f:
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
    print("downloaded", path, os.path.getsize(path))
    return path


def points():
    import geopandas as gpd
    g = gpd.read_file(os.path.join(ROOT, "data", "boundaries.geojson"))
    rows = []
    for _, r in g.iterrows():
        geom = r.geometry
        c = geom.centroid
        pt = c if geom.contains(c) else geom.representative_point()
        rows.append({"code": str(r["map_group"]), "lon": round(pt.x, 5),
                     "lat": round(pt.y, 5)})
    return rows


def write_series(sid, unit, support, years, period, values, extra=None):
    d = {"id": sid, "unit": unit, "spatial_support": support,
         "years": years, "period": period, "values": values}
    if extra:
        d.update(extra)
    p = os.path.join(ROOT, "data", "series", sid + ".json")
    with open(p, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    flat = [v for v in values.values() if isinstance(v, (int, float))]
    print(sid, "n=", len(values),
          "range=", (round(min(flat), 2), round(max(flat), 2)) if flat else None,
          flush=True)
    return d


D = points()
assert len(D) == 205
BATCHES = [D[i:i + 10] for i in range(0, len(D), 10)]


def coords(b):
    return (",".join(str(x["lat"]) for x in b),
            ",".join(str(x["lon"]) for x in b))


# ---------- 1. CHELSA Jan/Jul climatologies 1981-2010 ----------
sys.path.insert(0, os.path.join(ROOT, "work", "context-indicators", "scripts"))
import numpy as np
import rasterio
import zonal
from rasterio.warp import Resampling as _Resampling
CHELSA = ("https://zhc-c.s3.cloud.switch.ch/chelsa02/chelsa/global/"
          "climatologies/{var}/1981-2010/CHELSA_{var}_{mm:02d}_1981-2010_V.2.1.tif")
zc_codes = [str(c) for c in zonal.DISTRICTS["map_group"]]


def chelsa_district_mean(var, mm):
    url = CHELSA.format(var=var, mm=mm)
    with rasterio.Env(**zonal.GDAL_ENV):
        with rasterio.open("/vsicurl/" + url) as src:
            scale, offset = src.scales[0], src.offsets[0]
            print(var, mm, "scale/offset/nodata", scale, offset, src.nodata,
                  src.dtypes, flush=True)
            arr = zonal.warp_to_grid(src, 1000, resampling=_Resampling.average)
    arr = arr.astype("float64") * scale + offset
    if var == "tas":  # stored as Kelvin x10, offset not in tags
        arr = arr - 273.15
    mean, cnt, tot = zonal.zonal_mean(arr, 1000)
    print(var, mm, "coverage min", float((cnt / np.maximum(tot, 1)).min()),
          "range", float(np.nanmin(mean)), float(np.nanmax(mean)), flush=True)
    return {c: (round(float(mean[i]), 2) if np.isfinite(mean[i]) else None)
            for i, c in enumerate(zc_codes)}


CHELSA_PERIOD = ("1981–2010 climatology, CHELSA V2.1 30 arc-second grid, "
                 "district-area mean (modelled/downscaled, not station "
                 "observation)")
for mm, mname in [(1, "january"), (7, "july")]:
    write_series(f"chelsa_temperature_{mname}_1981_2010", "°C",
                 "district_aggregated_grid", [], CHELSA_PERIOD,
                 chelsa_district_mean("tas", mm))
    pr = chelsa_district_mean("pr", mm)
    write_series(f"chelsa_precipitation_{mname}_1981_2010", "mm/month",
                 "district_aggregated_grid", [], CHELSA_PERIOD,
                 {c: (round(v, 1) if v is not None else None)
                  for c, v in pr.items()})

# ---------- 2. Global Solar Atlas PVOUT at district points ----------
def gsa_point(x):
    u = (f"https://api.globalsolaratlas.info/data/lta"
         f"?loc={x['lat']},{x['lon']}")
    d = get_json(u)
    a = d["annual"]["data"]
    return x["code"], {"PVOUT_csi": a.get("PVOUT_csi"), "GHI": a.get("GHI")}


cache = os.path.join(WORK, "gsa_pvout_points.json")
if os.path.isfile(cache):
    gsa = json.load(open(cache))
else:
    with ThreadPoolExecutor(4) as ex:
        gsa = dict(ex.map(gsa_point, D))
    json.dump(gsa, open(cache, "w"))
assert all(v["PVOUT_csi"] for v in gsa.values()), "GSA PVOUT missing"
write_series("solar_pv_potential", "kWh/kWp/year", "point_station", [],
             "long-term average (Global Solar Atlas 2.2, Solargis model "
             "to 2025) at district representative point (modelled point, "
             "not district mean)",
             {c: round(gsa[c]["PVOUT_csi"], 1) for c in gsa})
write_series("solar_ghi_point", "kWh/m²/year", "point_station", [],
             "long-term average (Global Solar Atlas 2.2, Solargis model "
             "to 2025) at district representative point (modelled point, "
             "not district mean)",
             {c: round(gsa[c]["GHI"], 1) for c in gsa})

# ---------- 3. Global Wind Atlas 4.0 yield (district-area means) ----------
import numpy as np
import geopandas as gpd
import rasterio
from rasterio.features import rasterize

districts = gpd.read_file(os.path.join(ROOT, "data", "boundaries.geojson"))
codes = [str(c) for c in districts["map_group"]]


def zonal_mean(tif):
    with rasterio.open(tif) as src:
        arr = src.read(1).astype("float64")
        nodata = src.nodata
        shapes = [(geom, i + 1) for i, geom in enumerate(districts.geometry)]
        zones = rasterize(shapes, out_shape=arr.shape,
                          transform=src.transform, fill=0, dtype="int32")
    valid = np.isfinite(arr) & (arr != nodata) & (arr > -9990)
    out = {}
    for i, code in enumerate(codes):
        sel = valid & (zones == i + 1)
        out[code] = float(arr[sel].mean()) if sel.any() else None
    return out


for fname, sid, unit, scale, nd in [
        ("UZB_capacity-factor_IEC3.tif", "wind_capacity_factor_iec3_100m",
         "%", 100.0, 2),
        ("UZB_power-density_100m.tif", "wind_power_density_100m",
         "W/m²", 1.0, 1)]:
    tif = download(f"https://gwa.cdn.nazkamapps.com/country_tifs_v4/{fname}",
                   os.path.join(WORK, fname))
    vals = zonal_mean(tif)
    assert all(v is not None for v in vals.values()), sid
    write_series(sid, unit, "district_aggregated_grid", [],
                 "long-term mean climatology (Global Wind Atlas 4.0 "
                 "modelled, 2008–2017; district-area mean, screening only)",
                 {c: round(v * scale, nd) for c, v in vals.items()})
    if sid == "wind_capacity_factor_iec3_100m":
        cf = vals
# Derived theoretical yield of a 3 MW turbine at district-mean CF.
write_series("wind_yield_3mw_theoretical", "MWh/year",
             "district_aggregated_grid", [],
             "derived: district-mean IEC3 capacity factor × 3 MW × 8760 h "
             "(Global Wind Atlas 4.0 climatology; theoretical screening "
             "value, not a site yield)",
             {c: round(cf[c] * 3 * 8760) for c in cf})

# ---------- 4. Summer mean wind change, NEX-GDDP-CMIP6 ----------
def nex_wind_month(args):
    scen, y, m = args
    u = (f"https://nex-gddp-cmip6-cog.s3.us-west-2.amazonaws.com/monthly/"
         f"CMIP6_ensemble_median/sfcWind/"
         f"sfcWind_month_ensemble-median_{scen}_{y}{m:02d}.tif")
    with rasterio.Env(**zonal.GDAL_ENV):
        with rasterio.open("/vsicurl/" + u) as src:
            a = zonal.warp_to_grid(src, 2000, resampling=_Resampling.nearest)
    mean, _, _ = zonal.zonal_mean(a, 2000)
    return scen, y, m, mean


cache = os.path.join(WORK, "nex_sfcwind_summer.json")
if os.path.isfile(cache):
    wind = {k: np.array(v) for k, v in json.load(open(cache)).items()}
else:
    jobs = [(scen, y, m) for scen, years in
            [("historical", range(1995, 2015)),
             ("ssp245", range(2041, 2061)), ("ssp585", range(2041, 2061))]
            for y in years for m in (5, 6, 7, 8, 9)]
    sums, counts = {}, {}
    with ThreadPoolExecutor(8) as ex:
        for scen, y, m, mean in ex.map(nex_wind_month, jobs):
            sums[scen] = sums.get(scen, 0) + np.where(
                np.isfinite(mean), mean, 0)
            counts[scen] = counts.get(scen, 0) + np.isfinite(mean)
    wind = {scen: sums[scen] / counts[scen] for scen in sums}
    json.dump({k: [float(x) for x in v] for k, v in wind.items()},
              open(cache, "w"))
WIND_PERIOD = ("NEX-GDDP-CMIP6 ensemble-median monthly near-surface wind, "
               "May–September mean, 0.25° coarse grid area-weighted to "
               "district; modelled projection context, do not rank "
               "districts; mean wind, not strong-wind day count")


def wind_dict(arr, nd=3):
    return {c: (round(float(arr[i]), nd) if np.isfinite(arr[i]) else None)
            for i, c in enumerate(zc_codes)}


write_series("cmip6_summer_wind_speed_historical_1995_2014_nex", "m/s",
             "district_aggregated_grid", [],
             WIND_PERIOD + "; 1995–2014", wind_dict(wind["historical"]))
for scen in ("ssp245", "ssp585"):
    write_series(f"cmip6_summer_wind_speed_change_2041_2060_{scen}_nex",
                 "m/s", "district_aggregated_grid", [],
                 WIND_PERIOD + f"; change 2041–2060 {scen} minus 1995–2014",
                 wind_dict(wind[scen] - wind["historical"]))

# ---------- 5. G3P groundwater storage anomaly, territory mean ----------
g3p_zip = download(
    "https://datapub.gfz-potsdam.de/download/"
    "10.5880.G3P.2024.001-CWAniu/G3P_v1.12.zip",
    os.path.join(WORK, "G3P_v1.12.zip"))
with zipfile.ZipFile(g3p_zip) as z:
    names = [n for n in z.namelist() if "gwsa" in n.lower()
             and n.endswith(".nc")]
    print("G3P gwsa members", names)
    member = names[0]
    nc_path = os.path.join(WORK, os.path.basename(member))
    if not os.path.isfile(nc_path):
        with z.open(member) as src, open(nc_path, "wb") as f:
            f.write(src.read())
print("nc", nc_path, os.path.getsize(nc_path))

# Read via GDAL netCDF driver through rasterio (subdatasets).
with rasterio.open(nc_path) as src:
    subs = src.subdatasets
print("subdatasets", subs)
gwsa_sub = [s for s in subs if "gwsa" in s.lower()
            and "uncert" not in s.lower()][0]
with rasterio.open(gwsa_sub) as src:
    print("gwsa", src.count, src.width, src.height, src.transform,
          src.nodata, src.tags())
    cube = src.read().astype("float64")  # (months, lat, lon)
    transform = src.transform
    nodata = src.nodata
    tags = src.tags()
if nodata is not None:
    cube[cube == nodata] = np.nan
cube[np.abs(cube) > 1e5] = np.nan
n_months, nlat, nlon = cube.shape
# Cell centres from transform; territory mask from district union.
union = districts.geometry.make_valid().union_all()
xs = transform.c + (np.arange(nlon) + 0.5) * transform.a
ys = transform.f + (np.arange(nlat) + 0.5) * transform.e
from shapely.geometry import Point
mask = np.zeros((nlat, nlon), dtype=bool)
for i, y in enumerate(ys):
    if not (36 < y < 47):
        continue
    for j, x in enumerate(xs):
        if 55 < x < 74 and union.contains(Point(x, y)):
            mask[i, j] = True
print("territory cells", int(mask.sum()), "months", n_months)
weights = np.cos(np.deg2rad(ys))[:, None] * mask
monthly = []
for k in range(n_months):
    layer = cube[k]
    ok = mask & np.isfinite(layer)
    monthly.append(float(np.average(layer[ok], weights=weights[ok])))
# Actual month per band from the NetCDF time axis (days since
# 2002-04-18); GRACE/GRACE-FO gaps mean months are NOT contiguous.
import datetime as _dt
_tvals = [float(x) for x in tags["NETCDF_DIM_time_VALUES"]
          .strip("{}").split(",")]
assert len(_tvals) == n_months, (len(_tvals), n_months)
labels = [(_dt.date(2002, 4, 18) + _dt.timedelta(days=int(round(v))))
          .strftime("%Y-%m") for v in _tvals]
assert len(set(labels)) == len(labels), "duplicate G3P months"
print("G3P months", labels[0], labels[-1])
annual = {}
for lab, v in zip(labels, monthly):
    annual.setdefault(int(lab[:4]), []).append(v)
full_years = {y: round(statistics.mean(v), 1)
              for y, v in sorted(annual.items()) if len(v) == 12}
# OLS trend on monthly anomalies, full years 2003-2022, with annual cycle.
sel = [(i, v) for i, (lab, v) in enumerate(zip(labels, monthly))
       if 2003 <= int(lab[:4]) <= 2022]
# Calendar time, NOT observation index: 31 GRACE/GRACE-FO gap months
# in 2003-2022 are missing and must not be compressed (index time
# overstated the trend as -3.58; calendar OLS is -3.02 +- 0.26).
t = np.array([((int(labels[i][:4]) - 2003) * 12 + int(labels[i][5:7]) - 1)
              for i, _ in sel], dtype=float) / 12.0
v = np.array([v for _, v in sel])
month_of = np.array([int(labels[i][5:7]) for i, _ in sel])
X = [np.ones_like(t), t]
for mm in range(2, 13):
    X.append((month_of == mm).astype(float))
X = np.column_stack(X)
beta, *_ = np.linalg.lstsq(X, v, rcond=None)
resid = v - X @ beta
dof = len(v) - X.shape[1]
sigma2 = float(resid @ resid) / dof
cov = sigma2 * np.linalg.inv(X.T @ X)
slope, slope_se = float(beta[1]), float(np.sqrt(cov[1, 1]))
print(f"G3P territory trend 2003-2022: {slope:.2f} ± {slope_se:.2f} mm/yr")
gw = {
    "id": "groundwater_storage_anomaly_g3p",
    "version": "0.7.1",
    "source": ("Güntner et al. (2024) Global Gravity-based Groundwater "
               "Product (G3P) V.1.12, GFZ Data Services, "
               "doi:10.5880/G3P.2024.001 (CC BY 4.0)"),
    "method": ("Monthly groundwater storage anomaly (mm equivalent water "
               "height), 0.5° grid, 250 km Gaussian filter; "
               "cosine-latitude-weighted mean of grid cells whose centres "
               "fall inside the 205 district groups (Uzbekistan "
               "territory). Basin/national context only — the effective "
               "resolution is ~250 km, so no district values are "
               "published. Trend: OLS on monthly anomalies 2003–2022 "
               "with calendar-month effects and calendar time (209 of 240 "
               "months present; gap months missing, not compressed); "
               "standard error does not "
               "account for autocorrelation, so treat ± as a lower bound."),
    "book_comparison": ("IMRS/HSE Atlas 2026 (pp. 36–37) reports "
                        "−5.2±1.3 mm/yr for the Amu Darya and Syr Darya "
                        "basins 2002–2023 from the same G3P product; the "
                        "territory mean here is a different footprint, "
                        "so the two rates need not match."),
    "months": labels,
    "monthly_anomaly_mm": [round(v, 1) for v in monthly],
    "annual_mean_mm": {str(y): v for y, v in full_years.items()},
    "trend_2003_2022_mm_per_year": round(slope, 2),
    "trend_se_mm_per_year": round(slope_se, 2),
    "territory_grid_cells": int(mask.sum()),
}
with open(os.path.join(ROOT, "data", "groundwater_g3p.json"), "w",
          encoding="utf-8") as f:
    json.dump(gw, f, ensure_ascii=False, indent=1)
write_series("groundwater_storage_anomaly_g3p", "mm", "national_context",
             sorted(full_years),
             "2003–2022 annual mean anomaly, Uzbekistan-territory mean "
             "of G3P grid (basin/national context, not district values)",
             {"1700": [full_years[y] for y in sorted(full_years)]})

# ---------- 6. Koeppen class + ecoregion name (held CC BY computations) ----------
for sid in ["koppen_geiger_dominant_class_1991_2020",
            "koppen_geiger_dominant_class_2041_2070_ssp245"]:
    src = os.path.join(ROOT, "work", "imrs", "batchC", "series",
                       sid + ".json")
    d = json.load(open(src))
    assert len(d["values"]) == 205
    write_series(sid, d["unit"], d["spatial_support"], d["years"],
                 d["period"], d["values"],
                 {"legend": d.get("legend")})
tags = json.load(open(os.path.join(
    ROOT, "work", "imrs", "batchD", "series",
    "context_ecoregion_tags_resolve2017.json")))
print("ecoregion tags keys", list(tags)[:8])
# Structure printed for the integrator; dominant name extraction below is
# adjusted to the actual schema if this assert fires.
dist = tags.get("districts") or tags.get("values") or tags.get("tags")
assert dist, tags.keys()
eco = {}
for code, rec in dist.items():
    eco[code] = rec["dominant"]["eco_name"]
assert len(eco) == 205, len(eco)
write_series("ecoregion_dominant_name", "ecoregion (categorical)",
             "district_aggregated_grid", [],
             "2017 static ecoregion map (RESOLVE Ecoregions 2017); "
             "dominant ecoregion by district area, English source name",
             eco)
print("DONE v07 data build")
