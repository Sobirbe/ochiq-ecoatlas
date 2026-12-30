#!/usr/bin/env python3
"""Data integrity baseline for data/.

  python3 scripts/data_baseline.py write   -> docs/baseline/data_baseline.json
  python3 scripts/data_baseline.py check   -> compare data/ with it

check exits 1 if a baselined file is missing or its content changed.
New files are listed but are not a failure."""
import csv, hashlib, io, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, "docs/baseline/data_baseline.json")
ID_COLS = ("indicator_id", "indicator")
CODE_COLS = ("geography_code", "soato_code", "soato", "code", "map_group",
             "region_code")
YEAR_COLS = ("year_or_period", "year")


def describe(path):
    data = open(path, "rb").read()
    rec = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}
    if path.endswith(".csv"):
        rows = list(csv.reader(io.StringIO(data.decode("utf-8-sig"))))
        head, body = (rows[0], rows[1:]) if rows else ([], [])
        rec.update(rows=len(body), columns=head)
        for key, names in (("indicator_ids", ID_COLS),
                           ("territory_codes", CODE_COLS),
                           ("years", YEAR_COLS)):
            col = next((head.index(n) for n in names if n in head), None)
            if col is not None:
                rec[key] = sorted({r[col] for r in body
                                   if len(r) > col and r[col]})
    return rec


def inventory():
    out = {}
    for d, _, files in os.walk(os.path.join(ROOT, "data")):
        for name in files:
            p = os.path.join(d, name)
            out[os.path.relpath(p, ROOT).replace(os.sep, "/")] = describe(p)
    return dict(sorted(out.items()))


def main():
    now = inventory()
    if sys.argv[1:] == ["write"]:
        os.makedirs(os.path.dirname(BASE), exist_ok=True)
        with open(BASE, "w", encoding="utf-8") as fh:
            json.dump(now, fh, ensure_ascii=False, indent=1)
            fh.write("\n")
        print(f"baseline written: {len(now)} files")
        return 0
    if sys.argv[1:] != ["check"]:
        print(__doc__)
        return 2
    old = json.load(open(BASE, encoding="utf-8"))
    missing = [p for p in old if p not in now]
    changed = [p for p in old if p in now
               and old[p]["sha256"] != now[p]["sha256"]]
    added = [p for p in now if p not in old]
    for label, items in (("missing", missing), ("changed", changed),
                         ("added", added)):
        print(f"{label}: {len(items)}")
        for p in items:
            print("  ", p)
    return 1 if missing or changed else 0


if __name__ == "__main__":
    sys.exit(main())
