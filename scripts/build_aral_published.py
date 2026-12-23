"""Aral Sea area: published series transcribed from citable sources.

GSW YearlyHistory (annual) is not in the v1.5 tile download (Google
Earth Engine asset only), so this file does NOT fabricate an annual GSW
series. It transcribes two published tables, kept as separate series
because methods differ and values must not be spliced silently:

1. Kravtsova (ISPRS 2005), Table 1: shoreline interpretation from space
   images, 15 time cuts 1957-2003 (Sep 2003 for the last). Rounded to
   100 km2 except 2003.
   https://www.isprs.org/proceedings/2005/ISRSE/html/papers/264.pdf
2. Chang et al. (Water 2025, 17, 804, CC BY 4.0), Table 1: Landsat 7
   random-forest water extraction on GEE, 2000/2003/2005/2010/2015/2019.
   Note: the article text repeats the North value for South 2019; the
   table value (3,741.02) is used here.
   https://doi.org/10.3390/w17060804

Overlap years differ (2000: 26,700 vs 25,722.76; 2003: 19,370 vs
20,576.01) - that spread is the honest uncertainty. Exposed bed =
reference area (1957 Kravtsova / 2000 Chang) minus current, per series.
Outputs: data/aral_area_published.csv/.json
"""
import csv
import json
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# year, total, big/south, west, east, small/north (km2); None = not split
KRAVTSOVA = [
    (1957, 67100, 61200, None, None, 5900),
    (1961, 66400, 60500, None, None, 5900),
    (1977, 54900, 50600, None, None, 4300),
    (1984, 47400, 43700, None, None, 3700),
    (1989, 41500, 38400, 9400, 29000, 3100),
    (1991, 36600, 33800, 8200, 25600, 2800),
    (1993, 36000, 33000, 7900, 25100, 3000),
    (1996, 31300, 28600, 7100, 21500, 2700),
    (1997, 31200, 28100, 7000, 21100, 3100),
    (1998, 29700, 26500, 6700, 19800, 3000),
    (1999, 29300, 26300, 6500, 19800, 3000),
    (2000, 26700, 23900, 6200, 17700, 2800),
    (2001, 24200, 21400, 5700, 15700, 2800),
    (2002, 19300, 16500, 5000, 11500, 2800),
    (2003, 19370, 16530, 5000, 11530, 2840),
]
# year, total, north, south, east, west
CHANG = [
    (2000, 25722.76, 2888.48, 22843.78, None, None),
    (2003, 20576.01, 2956.46, 17619.42, 12459.56, 5157.48),
    (2005, 19563.94, 2970.82, 16593.13, 11620.71, 4971.18),
    (2010, 14326.93, 3385.83, 10940.89, 7107.82, 3831.45),
    (2015, 9456.32, 3385.09, 6071.21, 2884.92, 3185.98),
    (2019, 7168.68, 3425.62, 3741.02, 1069.87, 2667.16),
]


def main():
    records = []
    ref = KRAVTSOVA[0][1]
    for year, total, big, west, east, small in KRAVTSOVA:
        records.append({
            "series": "kravtsova_2005", "year": year,
            "aral_total_km2": total, "south_big_km2": big,
            "south_west_km2": west, "south_east_km2": east,
            "north_small_km2": small,
            "exposed_since_1957_km2": ref - total,
            "share_of_1957_pct": round(100 * total / ref, 2),
            "method": "shoreline interpretation from space images (ISPRS 2005, Table 1)",
        })
    ref2 = CHANG[0][1]
    for year, total, north, south, east, west in CHANG:
        records.append({
            "series": "chang_2025", "year": year,
            "aral_total_km2": total, "south_big_km2": south,
            "south_west_km2": west, "south_east_km2": east,
            "north_small_km2": north,
            "exposed_since_1957_km2": None,
            "share_of_1957_pct": None,
            "exposed_since_2000_km2": round(ref2 - total, 2),
            "method": "Landsat 7 random-forest water extraction, GEE (Water 2025, Table 1)",
        })
    for r in records:
        r.setdefault("exposed_since_2000_km2", None)
    fields = ["series", "year", "aral_total_km2", "south_big_km2",
              "south_west_km2", "south_east_km2", "north_small_km2",
              "exposed_since_1957_km2", "share_of_1957_pct",
              "exposed_since_2000_km2", "method"]
    path = ROOT / "data/aral_area_published.csv"
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader(); w.writerows(records)
    payload = {
        "retrieved": time.strftime("%Y-%m-%d"),
        "warning": ("Two series, different methods; do not splice. Overlap "
                    "2000: 26,700 vs 25,722.76 km2; 2003: 19,370 vs "
                    "20,576.01 km2. Annual GSW YearlyHistory is GEE-only "
                    "in the v1.5 release, so no annual series is claimed "
                    "here; GSW epoch/window metrics are in "
                    "aral_gsw_window.csv."),
        "sources": [
            {"series": "kravtsova_2005",
             "citation": "Kravtsova, V.I. (2005) The Aral Sea and Coastal Zone Degradation: Monitoring by Space Images, ISPRS proceedings, Table 1",
             "url": "https://www.isprs.org/proceedings/2005/ISRSE/html/papers/264.pdf"},
            {"series": "chang_2025",
             "citation": "Chang, K. et al. (2025) Research on the Method of Extracting Water Body Information in Central Asia Based on Google Earth Engine, Water 17, 804, Table 1 (CC BY 4.0)",
             "url": "https://doi.org/10.3390/w17060804",
             "note": "Article text repeats North value for South 2019; table value 3,741.02 used."},
        ],
        "records": records,
    }
    (ROOT / "data/aral_area_published.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=1), "utf-8")
    print("aral published records", len(records))


if __name__ == "__main__":
    main()
