#!/usr/bin/env python3
"""Build data/climate_hazards.json — plate IX hazard indices (v0.6.0).

Five ecological hazard indices (0-100) for the 205 district groups,
following the five climate risks of the IMRS/HSE Atlas (2026) but
hazard-only: no exposure/vulnerability socio-economics (that rating
lives on Ochiq Tuman). Each index is the equal-weight mean of the
percentile ranks (0-100, ties averaged) of its components; a missing
component renormalises the remaining weights, never zero-fills.

Scenario honesty: SSP2-4.5 / SSP5-8.5 views exist only where held or
freely downloadable open data exists (precipitation regime, heat —
NASA NEX-GDDP-CMIP6 ensemble-median monthly COGs, public AWS bucket,
2041-2060 vs 1995-2014). The NEX ensemble-median product has no
SSP1-2.6, so no SSP1-2.6 view is published. Glacier, dust and flood
are baseline/current-climate only, with the gap stated in the output.
The IMRS/HSE book used a 5-model CMIP6 ensemble, 2040-2059 vs
1981-2010; our ensembles/baselines differ and are labelled as such.

NEX summer aggregates are cached in work/nex_summer_cache.json;
delete it to refetch (needs rasterio/geopandas, e.g. work/venv).
Everything else reads series already published in data/series/.
"""
import json
import os
import statistics
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, "work", "nex_summer_cache.json")
OUT = os.path.join(ROOT, "data", "climate_hazards.json")


def load_series(sid):
    with open(os.path.join(ROOT, "data", "series", sid + ".json"),
              encoding="utf-8") as fh:
        return json.load(fh)


def latest(sid):
    s = load_series(sid)
    out = {}
    for code, v in s["values"].items():
        x = v[-1] if isinstance(v, list) and v else v
        out[code] = x if isinstance(x, (int, float)) else None
    return out


def mean_years(sid, years=None):
    s = load_series(sid)
    idx = [i for i, y in enumerate(s["years"])
           if years is None or y in years]
    out = {}
    for code, v in s["values"].items():
        vals = [v[i] for i in idx if isinstance(v[i], (int, float))]
        out[code] = round(statistics.mean(vals), 3) if vals else None
    return out


def fetch_nex_summer():
    """Summer (Jun-Aug) pr total and tasmax mean, district area-weighted
    from NEX-GDDP-CMIP6 ensemble-median monthly COGs (0.25 deg)."""
    if os.path.isfile(CACHE):
        with open(CACHE, encoding="utf-8") as fh:
            return json.load(fh)
    sys.path.insert(0, os.path.join(
        ROOT, "work", "context-indicators", "scripts"))
    import numpy as np
    import rasterio
    import zonal
    from concurrent.futures import ThreadPoolExecutor
    from rasterio.warp import Resampling

    codes = list(zonal.DISTRICTS["map_group"])

    def read(args):
        var, scen, y, m = args
        url = ("https://nex-gddp-cmip6-cog.s3.us-west-2.amazonaws.com/"
               f"monthly/CMIP6_ensemble_median/{var}/"
               f"{var}_month_ensemble-median_{scen}_{y}{m:02d}.tif")
        with rasterio.Env(**zonal.GDAL_ENV):
            with rasterio.open("/vsicurl/" + url) as src:
                a = zonal.warp_to_grid(src, 2000,
                                       resampling=Resampling.nearest)
        mean, _, _ = zonal.zonal_mean(a, 2000)
        return var, scen, mean

    jobs = [(var, scen, y, m)
            for var in ("pr", "tasmax")
            for scen, years in (("historical", range(1995, 2015)),
                                ("ssp245", range(2041, 2061)),
                                ("ssp585", range(2041, 2061)))
            for y in years for m in (6, 7, 8)]
    acc = {}
    with ThreadPoolExecutor(8) as ex:
        for var, scen, mean in ex.map(read, jobs):
            acc.setdefault((var, scen), []).append(mean)
    out = {"codes": codes}
    for (var, scen), arrs in sorted(acc.items()):
        clim = np.nanmean(arrs, axis=0)
        if var == "pr":
            clim = clim * 3  # mean monthly mm -> summer total mm
        out[f"{var}_summer_{scen}"] = [
            None if not np.isfinite(v) else round(float(v), 3)
            for v in clim]
    os.makedirs(os.path.dirname(CACHE), exist_ok=True)
    with open(CACHE, "w", encoding="utf-8") as fh:
        json.dump(out, fh)
    return out


def pct_ranks(values):
    """Percentile rank 0-100 per code, ties averaged; None stays None."""
    items = sorted((v, c) for c, v in values.items() if v is not None)
    n = len(items)
    out = {c: None for c in values}
    i = 0
    while i < n:
        j = i
        while j + 1 < n and items[j + 1][0] == items[i][0]:
            j += 1
        rank = 100.0 * (i + j) / 2 / max(1, n - 1)
        for k in range(i, j + 1):
            out[items[k][1]] = rank
        i = j + 1
    return out


def index(components):
    """components: list of (name, values, weight, invert)."""
    codes = sorted(set().union(*[set(v) for _, v, _, _ in components]))
    ranks = []
    for name, vals, weight, invert in components:
        r = pct_ranks(vals)
        if invert:
            r = {c: (None if x is None else 100.0 - x)
                 for c, x in r.items()}
        ranks.append((name, vals, weight, r))
    values = {}
    for code in codes:
        num = den = 0.0
        for _, _, weight, r in ranks:
            if r.get(code) is not None:
                num += weight * r[code]
                den += weight
        values[code] = round(num / den, 1) if den else None
    return {
        "values": values,
        "components": {name: {"weight": weight, "raw": vals}
                       for name, vals, weight, _ in ranks},
    }


def diff(a, b):
    return {c: (None if a.get(c) is None or b.get(c) is None
                else round(a[c] - b[c], 3))
            for c in set(a) | set(b)}


def main():
    nex = fetch_nex_summer()
    codes = nex["codes"]

    def nexmap(key, offset=0.0):
        return {c: (None if v is None else round(v + offset, 3))
                for c, v in zip(codes, nex[key])}

    pr_base = nexmap("pr_summer_historical")
    tas_base = nexmap("tasmax_summer_historical", -273.15)

    # --- held series -------------------------------------------------
    dry_hist = latest(
        "cmip6_highresmip_precip_extreme_max_dry_spell_"
        "historical_1995_2014_point")
    dry_fut = latest(
        "cmip6_highresmip_precip_extreme_max_dry_spell_"
        "2031_2050_rcp85like_point")
    rx_hist = latest(
        "cmip6_highresmip_precip_extreme_rx1day_"
        "historical_1995_2014_point")
    rx_fut = latest(
        "cmip6_highresmip_precip_extreme_rx1day_"
        "2031_2050_rcp85like_point")
    deficit = latest("climatic_water_deficit")
    precip_normal = latest("era5_precipitation_normal_1991_2020_point")
    cropland = latest("landcover_crops_share_esri")
    snow_ice = latest("landcover_snow_ice_share_esri")
    elev_max = latest("elevation_max_copernicus_dem_glo90")
    elev_mean = latest("elevation_mean_copernicus_dem_glo90")
    dust_days = mean_years("cams_dust_days_daily_mean_gt50ug_annual_point")
    dust_conc = mean_years("cams_dust_concentration_mean_annual_point")
    wind = latest("wind_speed_100m_mean")
    bare = latest("landcover_bare_share_esri")
    flood100 = latest("flood_hazard_undefended_100y_area_share")
    flood_depth = latest(
        "flood_hazard_undefended_100y_depth_ge1m_area_share")
    flood10 = latest("flood_hazard_undefended_10y_area_share")
    heavy_hist = latest(
        "cmip6_highresmip_precip_extreme_days_gt20mm_"
        "historical_1995_2014_point")
    era5_temp = mean_years(
        "era5_air_temperature_mean_annual_point_context",
        years=range(2015, 2025))
    lst = latest("summer_lst_population_weighted")
    et0 = latest("era5_reference_evapotranspiration_et0_normal_"
                 "1991_2020_point")

    hazards = {}

    # 1. Precipitation regime / agriculture ---------------------------
    precip_views = {"baseline": index([
        ("dry_spell_hist_days", dry_hist, 1, False),
        ("climatic_water_deficit_mm", deficit, 1, False),
        ("precip_normal_mm_inverted", precip_normal, 1, True),
        ("cropland_share_pct", cropland, 1, False),
    ])}
    for scen in ("ssp245", "ssp585"):
        summer_change = diff(nexmap(f"pr_summer_{scen}"), pr_base)
        annual_change_pct = latest(
            f"cmip6_precipitation_change_pct_2041_2060_vs_1995_2014_"
            f"{scen}_nex")
        precip_views[scen] = index([
            ("summer_precip_change_mm_inverted", summer_change, 1, True),
            ("annual_precip_change_pct_inverted",
             annual_change_pct, 1, True),
            ("climatic_water_deficit_mm", deficit, 1, False),
            ("cropland_share_pct", cropland, 1, False),
        ])
        precip_views[scen]["summer_precip_change_mm"] = summer_change
    hazards["precip_agriculture"] = {
        "views": precip_views,
        "scenario_data": ["ssp245", "ssp585"],
        "dry_spell_change_rcp85like_days": diff(dry_fut, dry_hist),
    }

    # 2. Glacier runoff — baseline source context only ----------------
    hazards["glacier_runoff"] = {
        "views": {"baseline": index([
            ("snow_ice_share_pct", snow_ice, 2, False),
            ("elevation_max_m", elev_max, 1, False),
            ("elevation_mean_m", elev_mean, 1, False),
        ])},
        "scenario_data": [],
        "gap": "No open district glacier-runoff projection held "
               "(PyGEM-OGGM via NSIDC is login-walled); snow/ice and "
               "elevation show in-district source context only, not "
               "downstream dependence or runoff change.",
    }

    # 3. Dust storms — current modelled baseline only -----------------
    hazards["dust_storms"] = {
        "views": {"baseline": index([
            ("cams_dust_days_gt50_2023_2025", dust_days, 1, False),
            ("cams_dust_conc_2023_2025", dust_conc, 1, False),
            ("wind_speed_100m_ms", wind, 1, False),
            ("bare_land_share_pct", bare, 1, False),
        ])},
        "scenario_data": [],
        "gap": "CAMS modelled dust 2023-2025 at district points; no "
               "open scenario dust projection and no MODIS "
               "dust-storm frequency (Earthdata login) held.",
    }

    # 4. Extreme precipitation / flood — current climate --------------
    hazards["flood_extreme_precip"] = {
        "views": {"baseline": index([
            ("flood_100y_area_share_pct", flood100, 1, False),
            ("flood_100y_depth_ge1m_share_pct", flood_depth, 1, False),
            ("flood_10y_area_share_pct", flood10, 1, False),
            ("rx1day_hist_mm", rx_hist, 1, False),
            ("days_gt20mm_hist", heavy_hist, 1, False),
        ])},
        "scenario_data": [],
        "gap": "World Bank undefended flood hazard is current-climate "
               "modelled; no SSP flood layer held. Future extreme "
               "precipitation context is HighResMIP RCP8.5-like "
               "2031-2050 vs 1995-2014, not an SSP.",
        "rx1day_change_rcp85like_mm": diff(rx_fut, rx_hist),
    }

    # 5. Heat waves ----------------------------------------------------
    heat_views = {"baseline": index([
        ("era5_temp_mean_2015_2024_c", era5_temp, 1, False),
        ("summer_lst_2025_c", lst, 1, False),
        ("et0_normal_mm", et0, 1, False),
    ])}
    for scen in ("ssp245", "ssp585"):
        tas_change = diff(nexmap(f"tasmax_summer_{scen}", -273.15),
                          tas_base)
        heat_views[scen] = index([
            ("summer_tasmax_change_c", tas_change, 1, False),
            ("era5_temp_mean_2015_2024_c", era5_temp, 1, False),
            ("summer_lst_2025_c", lst, 1, False),
        ])
        heat_views[scen]["summer_tasmax_change_c"] = tas_change
    hazards["heat_waves"] = {
        "views": heat_views,
        "scenario_data": ["ssp245", "ssp585"],
    }

    out = {
        "plate": "IX Climate risk hazards",
        "version": "0.6.0",
        "district_groups": 205,
        "index_scale": "0-100, equal-weight mean of component "
                       "percentile ranks across 205 district groups; "
                       "higher = stronger hazard/context. Modelled "
                       "coarse-grid inputs share cells between "
                       "neighbouring districts: order is indicative, "
                       "not a measured ranking.",
        "scenarios_published": ["baseline", "ssp245", "ssp585"],
        "ssp126": "not published: no SSP1-2.6 ensemble held or in the "
                  "NEX-GDDP-CMIP6 ensemble-median product; never "
                  "interpolated from other scenarios.",
        "book_difference": "IMRS/HSE Atlas (2026) hazard: 5-model "
                           "CMIP6, 2040-2059 vs 1981-2010, 195 units, "
                           "hazard x exposure x vulnerability rating. "
                           "Here: hazard only, 205 groups, NEX-GDDP-"
                           "CMIP6 ensemble median 2041-2060 vs "
                           "1995-2014 and HighResMIP 7-model median "
                           "2031-2050 vs 1995-2014 (RCP8.5-like). "
                           "Full adaptation rating: Ochiq Tuman.",
        "nex_summer": {
            "source": "NASA NEX-GDDP-CMIP6 ensemble-median monthly "
                      "COGs, public AWS bucket, 0.25 deg, area-"
                      "weighted to district groups; summer = Jun-Aug; "
                      "pr = summer total mm, tasmax = mean of monthly "
                      "tasmax, degC.",
            "pr_summer_mm": {
                "historical_1995_2014": pr_base,
                "ssp245_2041_2060": nexmap("pr_summer_ssp245"),
                "ssp585_2041_2060": nexmap("pr_summer_ssp585")},
            "tasmax_summer_c": {
                "historical_1995_2014": tas_base,
                "ssp245_2041_2060": nexmap("tasmax_summer_ssp245",
                                           -273.15),
                "ssp585_2041_2060": nexmap("tasmax_summer_ssp585",
                                           -273.15)},
        },
        "hazards": hazards,
    }
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1, sort_keys=True)
    for name, hz in hazards.items():
        for view, data in hz["views"].items():
            vals = [v for v in data["values"].values() if v is not None]
            top = sorted(data["values"].items(),
                         key=lambda kv: -(kv[1] or -1))[:5]
            print(name, view, "n=", len(vals),
                  "top=", [(c, v) for c, v in top])
    print("wrote", OUT)


if __name__ == "__main__":
    main()
