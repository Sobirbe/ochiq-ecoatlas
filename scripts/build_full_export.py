#!/usr/bin/env python3
"""Complete long-format export of every published series.

  data/all_series.csv           all rows of data/series/<id>.csv
  data/all_series_codebook.csv  one row per indicator

Values are copied as text from the per-series CSVs (no recalculation,
missing stays blank). Both files are UTF-8 with a byte-order mark so
Excel reads them correctly. data/environment.csv is left unchanged.

Run after scripts/build_catalogue.py and before build_manifest.py.
  python3 scripts/build_full_export.py [--check]"""
import csv, io, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CODEBOOK = ["indicator_id", "label_en", "theme", "unit", "spatial_support",
            "measurement_type", "quality_flag", "dataset_type", "period",
            "years", "source", "source_short", "source_urls", "licence",
            "rows"]


def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return json.load(fh)


def encode(columns, rows):
    buf = io.StringIO()
    w = csv.DictWriter(buf, fieldnames=columns, lineterminator="\n")
    w.writeheader()
    w.writerows(rows)
    return buf.getvalue().encode("utf-8-sig")


def build():
    columns, rows, book = None, [], []
    for m in load("data/registry.json")["indicators"]:
        path = os.path.join(ROOT, f"data/series/{m['id']}.csv")
        with open(path, encoding="utf-8-sig", newline="") as fh:
            reader = csv.DictReader(fh)
            if columns is None:
                columns = reader.fieldnames
            elif reader.fieldnames != columns:
                raise SystemExit(f"column mismatch: {m['id']}")
            part = list(reader)
        rows += part
        rec = {k: m.get(k) for k in CODEBOOK}
        rec.update(indicator_id=m["id"], label_en=m["labels"]["en"],
                   years=";".join(str(y) for y in m.get("years") or []),
                   source_urls=" ".join(m.get("source_urls") or []),
                   rows=len(part))
        book.append(rec)
    return {"data/all_series.csv": encode(columns, rows),
            "data/all_series_codebook.csv": encode(CODEBOOK, book)}, len(rows), len(book)


def main():
    files, n, k = build()
    bad = 0
    for rel, data in files.items():
        path = os.path.join(ROOT, rel)
        if "--check" in sys.argv:
            if not os.path.isfile(path) or open(path, "rb").read() != data:
                print("stale:", rel)
                bad = 1
        else:
            with open(path, "wb") as fh:
                fh.write(data)
    print(f"full export: {n} rows, {k} indicators")
    return bad


if __name__ == "__main__":
    sys.exit(main())
