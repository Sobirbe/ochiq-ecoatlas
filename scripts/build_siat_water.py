"""Ochiq EcoAtlas Phase 1: SIAT water datasets.

- 2631 drinking-water provision of apartments (houses), %: district rows
  (206 SOATO codes) plus region/national context rows, kept labelled and
  never copied into districts.
- 3505-3513 water withdrawal by sector: national row only (1700).

Pattern follows ochiq-tuman/scripts/build_siat_environment.py:
GET https://api.siat.stat.uz/sdmx/{id}/table/download/?download_format=json
then GET the returned "file" JSON. Missing stays missing; zeros are
reported in validation, not silently dropped or published as measured
without a flag.
Outputs: data/siat_drinking_water.csv/.json,
         data/siat_water_withdrawal_national.csv/.json
Run: python3 scripts/build_siat_water.py
"""
import csv
import json
import time
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path
from statistics import median

ROOT = Path(__file__).resolve().parent.parent
TUMAN = ROOT.parent / "ochiq-tuman"
UA = {"User-Agent": "Ochiq EcoAtlas research/1.0"}
REGION_CODES = {"1735", "1703", "1706", "1708", "1710", "1712", "1714",
                "1718", "1722", "1724", "1727", "1730", "1733", "1726"}

WITHDRAWAL = {
    3505: ("water_withdrawal_total", "Total water withdrawal"),
    3506: ("water_withdrawal_irrigation", "Total water withdrawal: for irrigation"),
    3507: ("water_withdrawal_industrial_communal_technical",
           "Total water withdrawal: for industrial, communal and technical needs"),
    3508: ("water_withdrawal_energy_total",
           "of which (as named by SIAT): total withdrawal for energy"),
    3509: ("water_withdrawal_energy_irrevocable",
           "of which (as named by SIAT): used irrevocably in the energy sector"),
    3510: ("water_withdrawal_industry", "of which (as named by SIAT): industry"),
    3511: ("water_withdrawal_communal_services",
           "of which (as named by SIAT): communal services"),
    3512: ("water_withdrawal_fish_farming", "of which (as named by SIAT): fish farming"),
    3513: ("water_withdrawal_other", "of which (as named by SIAT): other"),
}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=120) as r:
        if not r.geturl().startswith("https://api.siat.stat.uz/"):
            raise ValueError(f"unexpected redirect {r.geturl()}")
        return json.loads(r.read())


def fetch(dataset_id):
    meta = get(f"https://api.siat.stat.uz/sdmx/{dataset_id}/table/download/"
               "?download_format=json")
    obj = get(meta["file"])[0]
    md = {m.get("name_en"): m.get("value_en")
          for m in obj["metadata"] if m.get("value_en")}
    return meta, obj, md


def year_values(row):
    out = {}
    for k, v in row.items():
        if len(k) == 4 and k.isdigit():
            if v is None or str(v).strip() in ("", "-", "—", "…"):
                out[int(k)] = None
            else:
                out[int(k)] = float(str(v).replace(",", "."))
    return out


def main():
    names = json.loads((TUMAN / "data/district_names.json").read_text("utf-8"))
    district = {d["soato_code"]: d for d in names["districts"]}
    region = {r["code"]: r for r in names["regions"]}
    assert len(district) == 206 and len(region) == 14
    retrieved = time.strftime("%Y-%m-%d")

    # ---- 2631 drinking water -------------------------------------------
    meta, obj, md = fetch(2631)
    rows = obj["data"]
    codes = [str(r.get("Code", "")).strip() for r in rows]
    assert len(codes) == len(set(codes)), "duplicate geography codes in 2631"
    levels = Counter()
    records, validation_years = [], {}
    per_year_district = defaultdict(list)
    for row in rows:
        code = str(row.get("Code", "")).strip()
        if code in district:
            level, support = "district", "district_measured"
            nm = district[code]
        elif code in region:
            level, support = "region", "regional_context"
            nm = region[code]
        elif code == "1700":
            level, support = "national", "national_context"
            nm = {"name_en": "Republic of Uzbekistan",
                  "name_uz_lat": "O‘zbekiston Respublikasi"}
        else:
            raise ValueError(f"2631: unexpected geography code {code!r}")
        levels[level] += 1
        for year, val in sorted(year_values(row).items()):
            if level == "district":
                per_year_district[year].append(val)
            records.append({
                "indicator_id": "drinking_water_provision_share",
                "siat_dataset_id": 2631,
                "geography_level": level,
                "spatial_support": support,
                "geography_code": code,
                "name_en": nm.get("name_en"),
                "name_uz_lat": nm.get("name_uz_lat"),
                "year": year,
                # Zero is a placeholder (newly created districts/cities are
                # backfilled with 0 for years before they report; a city at
                # exactly 0% is not a measurement). Publish missing, keep
                # the reported value alongside for audit.
                "value_pct": None if val == 0 else val,
                "value_reported_pct": val,
                "unit": "% of apartments (houses), at end of year",
                "quality_flag": ("missing" if val is None else
                                 "zero_placeholder_treated_missing" if val == 0
                                 else "reported"),
            })
    assert levels == {"district": 206, "region": 14, "national": 1}, levels
    for year, vals in sorted(per_year_district.items()):
        present = [v for v in vals if v is not None]
        validation_years[str(year)] = {
            "districts": len(vals), "present": len(present),
            "missing": len(vals) - len(present),
            "zeros": sum(v == 0 for v in present),
            "over_100": sum(v > 100 for v in present),
            "min": min(present) if present else None,
            "median": median(present) if present else None,
            "max": max(present) if present else None,
            "all_zero_placeholder_year": bool(present) and all(v == 0 for v in present),
        }
    records.sort(key=lambda r: (r["geography_level"], r["geography_code"], r["year"]))
    write_csv(ROOT / "data/siat_drinking_water.csv", records)
    latest = {}
    for r in records:
        if r["value_pct"] is not None:
            k = (r["geography_level"], r["geography_code"])
            if k not in latest or r["year"] > latest[k][0]:
                latest[k] = [r["year"], r["value_pct"]]
    payload = {
        "indicator_id": "drinking_water_provision_share",
        "label_en": "Apartments (houses) provided with drinking water",
        "label_note": ("Share of apartments (houses), not share of population and "
                       "not water quality/safety. SIAT methodology counts a "
                       "centralised connection in the house or street network "
                       "near the house, a street standpipe, or delivery by "
                       "motor transport (O'zsuvta'minot)."),
        "siat_dataset_id": 2631,
        "siat_code": md.get("Indicator identification number (code)"),
        "source": "SIAT, National Statistics Committee of Uzbekistan",
        "source_url": "https://siat.stat.uz/data/2631/",
        "api_url": "https://api.siat.stat.uz/sdmx/2631/table/download/?download_format=json",
        "retrieved": retrieved,
        "siat_updated_at": meta.get("updated_at"),
        "unit": md.get("Unit of measurement"),
        "periodicity": md.get("Periodicity"),
        "primary_source": md.get("Primary source of information"),
        "methodology_en": md.get("Calculation methodology (briefly)"),
        "licence": "Official aggregate statistics reusable with attribution (as Ochiq Tuman data policy)",
        "geography": {"district_rows": 206, "region_rows": 14, "national_rows": 1,
                      "note": "Region/national rows are context at native geography; never copy into districts."},
        "years": [min(per_year_district), max(per_year_district)],
        "validation_by_year_districts": validation_years,
        "latest_by_geography": {f"{k[0]}:{k[1]}": v for k, v in sorted(latest.items())},
        "records": records,
    }
    write_json(ROOT / "data/siat_drinking_water.json", payload)
    print("2631", levels, "records", len(records),
          "years", payload["years"])
    for y, v in validation_years.items():
        print(" ", y, v)

    # ---- 3505-3513 withdrawal, national only ---------------------------
    wrecords, wmeta, series = [], {}, {}
    for sid, (iid, label) in WITHDRAWAL.items():
        meta, obj, md = fetch(sid)
        rows = obj["data"]
        codes = [str(r.get("Code", "")).strip() for r in rows]
        assert codes == ["1700"], f"{sid}: expected national row only, got {codes}"
        vals = year_values(rows[0])
        series[iid] = vals
        wmeta[iid] = {
            "siat_dataset_id": sid, "label_en": label,
            "siat_name_en": md.get("Indicator name"),
            "siat_code": md.get("Indicator identification number (code)"),
            "source_url": f"https://siat.stat.uz/data/{sid}/",
            "siat_updated_at": meta.get("updated_at"),
            "unit": md.get("Unit of measurement"),
            "preparer": md.get("Official statistics preparer"),
            "primary_source": md.get("Primary source of information"),
            "note": md.get("Note"),
        }
        for year, val in sorted(vals.items()):
            total = series.get("water_withdrawal_total", {}).get(year)
            wrecords.append({
                "indicator_id": iid, "siat_dataset_id": sid,
                "geography_level": "national",
                "spatial_support": "national_context",
                "geography_code": "1700", "year": year,
                "value_million_m3": val,
                "share_of_total_pct": (round(100 * val / total, 3)
                                       if val is not None and total else None),
                "unit": "million cubic meters per year (January-December)",
                "quality_flag": "missing" if val is None else "reported",
            })
    # Arithmetic validation: do NOT force a hierarchy SIAT names imply.
    checks = {}
    for year in sorted(series["water_withdrawal_total"]):
        g = lambda iid: series[iid].get(year)  # noqa: E731
        checks[str(year)] = {
            "total": g("water_withdrawal_total"),
            "irrigation_plus_industrial_communal_technical":
                round(g("water_withdrawal_irrigation")
                      + g("water_withdrawal_industrial_communal_technical"), 2),
            "residual_total_minus_irrigation_minus_ict":
                round(g("water_withdrawal_total") - g("water_withdrawal_irrigation")
                      - g("water_withdrawal_industrial_communal_technical"), 2),
            "other_3513": g("water_withdrawal_other"),
            "energy_total_3508_minus_parent_3507":
                round(g("water_withdrawal_energy_total")
                      - g("water_withdrawal_industrial_communal_technical"), 2),
            "named_components_3509_to_3513_sum": round(sum(
                g(f"water_withdrawal_{s}") for s in
                ("energy_irrevocable", "industry", "communal_services",
                 "fish_farming", "other")), 2),
            "parent_3507": g("water_withdrawal_industrial_communal_technical"),
        }
    write_csv(ROOT / "data/siat_water_withdrawal_national.csv", wrecords)
    wpayload = {
        "source": "SIAT (preparer: Ministry of Water Resources of Uzbekistan)",
        "retrieved": retrieved,
        "geography": "national_context only; no district or regional rows exist in 3505-3513",
        "unit": "million cubic meters, January-December",
        "licence": "Official aggregate statistics reusable with attribution (as Ochiq Tuman data policy)",
        "hierarchy_warning": (
            "Publish as reported. Reconciled hierarchy from validation: "
            "3507 equals 3509+3510+3511+3512+3513 exactly in 2013-2021 and "
            "2024 (nearly in 2023), so those five are its components. 3508 "
            "(total withdrawal for energy) is an overlapping memo item, not "
            "a component: it can exceed 3507 and must never be added to it. "
            "Total 3505 exceeds irrigation + 3507 by an unlisted residual "
            "(about 735 million m3 in 2018-2021 and 2023-2024, 0 in 2022, "
            "-16 in 2025), so a category is missing from the published "
            "split or the total is compiled separately. 2022 and 2025 break "
            "the component identity (2025: other jumps to 2,229 while "
            "energy/industry fall), consistent with reclassification or a "
            "reporting break; SIAT metadata gives no methodology text "
            "('x') to explain it. Flag, do not adjust."),
        "indicators": wmeta,
        "validation_arithmetic_by_year": checks,
        "records": wrecords,
    }
    write_json(ROOT / "data/siat_water_withdrawal_national.json", wpayload)
    print("withdrawal records", len(wrecords))
    for y, c in checks.items():
        print(" ", y, c)


def write_csv(path, records):
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(records[0]))
        w.writeheader()
        w.writerows(records)


def write_json(path, payload):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=1), "utf-8")


if __name__ == "__main__":
    main()
