"""Emit data/water_<id>.json in the data/series/<id>.json shape
({id, unit, spatial_support, years, period, values:{code:[...]}})
from the Phase 1 water CSVs, for site integration. District values are
keyed by SOATO code; the combined Namangan geometry keeps the key
"1714401+1714212" (never split or duplicated into both codes).
Run after the four build_*_water / build_gsw / build_aqueduct scripts.
"""
import csv
import json
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"


def rows(name):
    return list(csv.DictReader(open(DATA / name, encoding="utf-8")))


def write(payload):
    (DATA / f"water_{payload['id']}.json").write_text(
        json.dumps(payload, ensure_ascii=False), "utf-8")
    print(payload["id"], len(payload["values"]))


def main():
    # Drinking water: district rows only in values; context stays in CSV.
    recs = [r for r in rows("siat_drinking_water.csv")
            if r["geography_level"] == "district"]
    years = sorted({int(r["year"]) for r in recs})
    values = defaultdict(dict)
    for r in recs:
        values[r["geography_code"]][int(r["year"])] = (
            float(r["value_pct"]) if r["value_pct"] else None)
    write({"id": "drinking_water_provision_share", "unit": "%",
           "spatial_support": "district_measured", "years": years,
           "period": f"{years[0]}–{years[-1]}",
           "values": {c: [values[c][y] for y in years]
                      for c in sorted(values)}})

    # Withdrawal: national, one series per sector indicator.
    recs = rows("siat_water_withdrawal_national.csv")
    years = sorted({int(r["year"]) for r in recs})
    by_ind = defaultdict(dict)
    for r in recs:
        by_ind[r["indicator_id"]][int(r["year"])] = float(r["value_million_m3"])
    write({"id": "water_withdrawal_by_sector",
           "unit": "million cubic meters",
           "spatial_support": "national_context", "years": years,
           "period": f"{years[0]}–{years[-1]}",
           "values": {"1700": [by_ind["water_withdrawal_total"][y]
                               for y in years]},
           "sectors": {iid: [by_ind[iid][y] for y in years]
                       for iid in sorted(by_ind)}})

    # GSW surface water extent share (ever water 1984-2024) + permanent.
    recs = rows("gsw_district_surface_water.csv")
    for iid, field, period in [
            ("surface_water_extent_share", "ever_water_share_pct", "1984–2024"),
            ("surface_water_permanent_share",
             "seasonality_permanent12_share_pct", "2022–2024")]:
        write({"id": iid, "unit": "% of district area",
               "spatial_support": "district_aggregated_grid",
               "years": [2024], "period": period,
               "values": {r["soato_codes"]: [float(r[field])]
                          for r in recs}})

    # Aqueduct baseline water stress score (0-5), area-weighted.
    recs = rows("aqueduct_district_water_stress.csv")
    write({"id": "baseline_water_stress", "unit": "score 0-5",
           "spatial_support": "district_aggregated_modelled_basin",
           "years": [2019], "period": "1979–2019 baseline",
           "values": {r["soato_codes"]: [
               float(r["bws_score_area_weighted"])
               if r["bws_score_area_weighted"] else None] for r in recs}})

    # Aral published area (two series kept separate).
    recs = rows("aral_area_published.csv")
    for series in ("kravtsova_2005", "chang_2025"):
        sub = [r for r in recs if r["series"] == series]
        write({"id": f"aral_sea_remaining_water_area_{series}",
               "unit": "km2", "spatial_support": "national_context",
               "years": [int(r["year"]) for r in sub],
               "period": f"{sub[0]['year']}–{sub[-1]['year']}",
               "values": {"aral": [float(r["aral_total_km2"]) for r in sub]}})


if __name__ == "__main__":
    main()
