#!/usr/bin/env python3
"""Build the versioned static catalogue (v1.3.0, benchmark Phase C).

Generates, from the canonical registry + site registry + series files:
  data/series/<id>.csv   tidy per-series CSV for every published series
                         (75; missing = blank value + value_status
                         "missing", never zero; true zeros kept;
                         categorical text in value_text; the combined
                         Namangan group is never split; the Aral
                         exposed-bed record becomes a metric CSV)
  data/catalogue.json    schema_version, catalogue_version and
                         release_date from version.json, languages,
                         scope (70 ecological + 5 context), candidate
                         boundary snapshot (geometry SHA-256, vintage
                         date not recorded), licence carve-outs, 75
                         series passport records (definition in five
                         languages, normalised coverage, public-safe
                         method, quality, precision, source/licence
                         verbatim, downloads with bytes + SHA-256,
                         copy-ready citation), non-series datasets,
                         the UNEP collection (exactly the 14 deployed
                         tables), Plate IX component coverage /
                         leave-one-out sensitivity, and the changelog
                         from data/release_history.json.

Internal document/script references are excluded from public method
and update-path text; unknown source version / publication /
retrieval / last-checked stay null (shown as "not recorded" in the
Data passports), never invented. Existing JSON URLs are preserved:
nothing here renames or removes a published file.

Run after registry/series changes, before scripts/build_manifest.py:
  python3 scripts/build_catalogue.py
"""
import csv
import hashlib
import io
import json
import os
import re
import statistics
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://sobirbe.github.io/ochiq-ecoatlas/"

CSV_COLUMNS = ["indicator_id", "geography_code", "geography_group",
               "geography_type", "geography_name_en", "region_code",
               "year_or_period", "metric", "value", "value_text",
               "value_status", "unit", "spatial_support", "period",
               "source_short", "licence"]

# Trend eligibility derivation (v1.3.0): from the actual series-file
# years, not the sparse registry "years" field. Eligible = numeric,
# non-categorical, at least 3 distinct comparable years, and not a
# future scenario / climate normal / static geography. The G3P
# groundwater annual means are held out: only 11 sparse years
# (2004-2010, 2019-2022) are published, so a district-style trend
# chip would overstate continuity; the Plate XI trend (monthly fit)
# remains the published trend statement.
TREND_HELD = {"groundwater_storage_anomaly_g3p"}


def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return json.load(fh)


def sha256_bytes(data):
    return hashlib.sha256(data).hexdigest()


def file_info(rel):
    data = open(os.path.join(ROOT, rel), "rb").read()
    return {"path": rel, "bytes": len(data), "sha256": sha256_bytes(data)}


_INTERNAL = re.compile(
    r"(docs/|work/|scripts/|\.md\b|\.py\b|internal|batch\s*[A-D]\b|"
    r"pipeline|not yet integrated|Phase \d)", re.I)


def public_safe(text):
    """Strip internal document/script references from method and
    update text. Returns None when nothing public-safe remains
    (shown as not recorded; never invented)."""
    if not text:
        return None
    out = str(text).strip()
    # Drop parentheticals that carry internal references.
    out = re.sub(r"\s*\([^)]*(?:docs/|work/|scripts/|\.md|\.py|"
                 r"pipeline|batch)[^)]*\)", "", out, flags=re.I)
    # Drop clauses (split on ';' and ' / ') with internal references.
    parts = [p.strip() for p in re.split(r";| / ", out)]
    parts = [p for p in parts if p and not _INTERNAL.search(p)]
    out = "; ".join(parts).strip(" ;")
    out = re.sub(r"^(see|re-run|rerun)\s+", "", out, flags=re.I)
    if not out or _INTERNAL.search(out):
        return None
    return out


def trend_derivation(m, series):
    years = sorted({int(y) for y in (series.get("years") or [])
                    if str(y).isdigit()})
    categorical = "categorical" in (m.get("unit") or "")
    eligible = (not categorical and len(years) >= 3
                and m.get("dataset_type") not in
                ("future_scenario", "climate_normal", "static_geography")
                and m["id"] not in TREND_HELD)
    if m["id"] in TREND_HELD:
        rule = ("held: sparse published annual means "
                "(2004-2010, 2019-2022); Plate XI monthly-fit trend "
                "is the published statement")
    elif categorical:
        rule = "categorical series: no numeric trend"
    elif len(years) < 3:
        rule = "fewer than 3 comparable years in the series file"
    elif m.get("dataset_type") in ("future_scenario", "climate_normal",
                                   "static_geography"):
        rule = "scenario/normal/static product: no observed trend"
    else:
        rule = (">=3 comparable numeric years in the series file; "
                "3-4 obs descriptive, 5-9 exploratory, >=10 "
                "Theil-Sen + Mann-Kendall (see Data passport)")
    return {"eligible": eligible, "years": years,
            "years_count": len(years), "rule": rule}


class Geographies:
    def __init__(self):
        names = load("data/district_names.json")
        self.districts = {d["soato_code"]: d for d in names["districts"]}
        self.regions = {r["code"]: r for r in names["regions"]}

    def describe(self, code, m):
        """(geography_type, name_en, region_code) for a series key."""
        if code == "aral":
            return "national_context", "Aral Sea (published series)", ""
        if code == "aral_window":
            return ("aral_window_context",
                    "Aral + Amu delta window (57.0-62.5E, 43.2-47.0N)", "")
        if code == "1700":
            return "national_context", "Uzbekistan (national context)", ""
        if "+" in code:
            parts = code.split("+")
            name = " + ".join(self.districts[p]["name_en"]
                               for p in parts if p in self.districts)
            return "district_group", name, parts[0][:4]
        if len(code) == 4 and code in self.regions:
            return ("region", self.regions[code]["name_en"], code)
        if len(code) == 7 and code in self.districts:
            d = self.districts[code]
            # Population publishes 206 individual districts; every
            # other district series publishes 205 boundary groups.
            gtype = ("district" if m["id"] == "population_context"
                     else "district_group")
            return gtype, d["name_en"], d["region_code"]
        return "other", code, code[:4] if code[:4].isdigit() else ""


def series_rows(m, series, geo):
    """Tidy rows for one series. Missing stays blank + missing."""
    base = {"indicator_id": m["id"], "unit": m["unit"],
            "spatial_support": m["spatial_support"],
            "period": m.get("period") or "",
            "source_short": m.get("source_short") or "",
            "licence": m.get("licence") or ""}
    rows = []
    if m["id"] == "aral_exposed_bed_area":
        # Metric record (no values dict): one row per published
        # window metric, metric name in `metric`, never sea-only.
        record = series.get("record") or {}
        for metric, value in record.items():
            if metric in ("window", "note"):
                continue
            gtype, name, region = geo.describe("aral_window", m)
            rows.append({**base, "geography_code": "aral_window",
                         "geography_group": "aral_window",
                         "geography_type": gtype,
                         "geography_name_en": name, "region_code": region,
                         "year_or_period": m.get("period") or "",
                         "metric": metric,
                         "value": value if isinstance(value, (int, float))
                         else "",
                         "value_text": "" if isinstance(value, (int, float))
                         else str(value),
                         "value_status": "present"})
        return rows
    years = series.get("years") or []
    for code in sorted(series.get("values") or {}):
        raw = series["values"][code]
        gtype, name, region = geo.describe(code, m)
        if isinstance(raw, list):
            if years and len(years) == len(raw):
                points = list(zip(years, raw))
            elif len(raw) == 1:
                points = [(m.get("period") or "", raw[0])]
            else:
                points = [(m.get("period") or "", v) for v in raw]
        else:
            points = [(years[0] if len(years) == 1
                       else (m.get("period") or ""), raw)]
        for when, value in points:
            present = value is not None
            numeric = isinstance(value, (int, float)) \
                and not isinstance(value, bool)
            rows.append({**base, "geography_code": code,
                         "geography_group": code,
                         "geography_type": gtype,
                         "geography_name_en": name,
                         "region_code": region,
                         "year_or_period": when, "metric": "",
                         "value": value if numeric else "",
                         "value_text": "" if numeric or not present
                         else str(value),
                         "value_status": "present" if present
                         else "missing"})
    return rows


def normalised_coverage(m, rows):
    """Coverage in the series' own geography — a regional series is
    13/14 regions, never 0/206 districts."""
    geos = {}
    for r in rows:
        geos.setdefault(r["geography_code"], []).append(r)
    with_data = [c for c, rs in geos.items()
                 if any(r["value_status"] == "present" for r in rs)]
    types = sorted({r["geography_type"] for r in rows})
    years = sorted({int(r["year_or_period"]) for r in rows
                    if str(r["year_or_period"]).isdigit()})
    present = sum(r["value_status"] == "present" for r in rows)
    cov = {
        "geography_type": types[0] if len(types) == 1 else types,
        "geographies_total": len(geos),
        "geographies_with_data": len(with_data),
        "observations_present": present,
        "observations_missing": len(rows) - present,
        "observations_total": len(rows),
        "years": years,
        "year_min": years[0] if years else None,
        "year_max": years[-1] if years else None,
    }
    note = (m.get("coverage") or {}).get("note")
    if note:
        cov["note"] = note
    return cov


def write_csv(rel, rows):
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=CSV_COLUMNS,
                            lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    data = buf.getvalue().encode("utf-8")
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as fh:
        fh.write(data)
    return {"path": rel, "bytes": len(data),
            "sha256": sha256_bytes(data), "rows": len(rows)}


def pct_ranks(values):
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


def plate_ix_sensitivity():
    """Component coverage + leave-one-component-out sensitivity for
    Plate IX, recomputed from the published full hazards file
    (raw components + weights; inverted components are named
    *_inverted). Descriptive only: no ensemble spread, no
    significance, no new composite."""
    hz = load("data/climate_hazards.json")
    out = {"method": ("Equal-weight (glacier snow/ice double-weight) "
                      "mean of component percentile ranks across 205 "
                      "district groups; a missing component "
                      "renormalises weights, never zero-fills. "
                      "Sensitivity = leave-one-component-out "
                      "recomputation from the published components; "
                      "descriptive, not an uncertainty interval."),
           "hazards": {}}
    for hid, h in hz["hazards"].items():
        views = {}
        for view, data in h["views"].items():
            comps = []
            for name, comp in data["components"].items():
                raw = comp["raw"]
                ranks = pct_ranks(raw)
                if name.endswith("_inverted"):
                    ranks = {c: (None if x is None else 100.0 - x)
                             for c, x in ranks.items()}
                comps.append((name, comp["weight"], raw, ranks))
            codes = sorted(data["values"])

            def index_without(skip=None):
                vals = {}
                for code in codes:
                    num = den = 0.0
                    for name, weight, _raw, ranks in comps:
                        if name == skip:
                            continue
                        if ranks.get(code) is not None:
                            num += weight * ranks[code]
                            den += weight
                    vals[code] = round(num / den, 1) if den else None
                return vals

            full = index_without()
            coverage = {}
            for name, weight, raw, _ranks in comps:
                coverage[name] = {
                    "weight": weight,
                    "groups_with_data": sum(
                        v is not None for v in raw.values()),
                    "groups_total": len(raw)}
            groups_full = sum(
                all(raw.get(c) is not None
                    for _n, _w, raw, _r in comps) for c in codes)
            sensitivity = {}
            for name, _w, _raw, _r in comps:
                loo = index_without(skip=name)
                deltas = [abs(loo[c] - full[c]) for c in codes
                          if loo[c] is not None and full[c] is not None]
                sensitivity[name] = {
                    "median_abs_change": round(
                        statistics.median(deltas), 2) if deltas else None,
                    "max_abs_change": round(max(deltas), 2)
                    if deltas else None,
                    "groups_changed_ge5": sum(d >= 5 for d in deltas)}
            views[view] = {
                "components": coverage,
                "groups_with_all_components": groups_full,
                "groups_total": len(codes),
                "leave_one_out": sensitivity}
        out["hazards"][hid] = {"views": views,
                               "gap": h.get("gap")}
    return out


NON_SERIES = [
    ("registry", "data/registry.json",
     "Published site registry (75 series)."),
    ("indicator_registry", "data/indicator_registry.json",
     "Canonical registry (all statuses, definitions, licences)."),
    ("district_names", "data/district_names.json",
     "District/region names; Karakalpak names for 17/206 units "
     "and one region, Uzbek Latin fallback elsewhere."),
    ("boundaries", "data/boundaries.geojson",
     "Candidate research boundary geometry (205 groups / 206 units, "
     "Namangan combined), not official; ODbL derivative."),
    ("aral_rivers", "data/aral_rivers.json",
     "Aral Sea water/exposed-bed rings and Amu/Syr river lines."),
    ("environment_csv", "data/environment.csv",
     "Long-format environment table with attribution columns."),
    ("climate_hazards", "data/climate_hazards.json",
     "Plate IX hazard indices with components, gaps and methods."),
    ("climate_hazards_runtime", "data/climate_hazards_runtime.json",
     "Slim runtime copy of Plate IX values (identical values)."),
    ("aqueduct_district_water_stress_json",
     "data/aqueduct_district_water_stress.json",
     "Aqueduct district water-stress records (full download)."),
    ("aqueduct_district_water_stress_csv",
     "data/aqueduct_district_water_stress.csv",
     "Aqueduct district water-stress records (CSV)."),
    ("aqueduct_runtime", "data/aqueduct_runtime.json",
     "Slim runtime copy of Aqueduct profile fields."),
    ("gsw_district_surface_water_csv",
     "data/gsw_district_surface_water.csv",
     "GSW district surface-water table (CSV download)."),
    ("aral_area_published_csv", "data/aral_area_published.csv",
     "Published Aral Sea area series (kept separate, never spliced)."),
    ("aral_gsw_window_json", "data/aral_gsw_window.json",
     "GSW Aral+delta window metrics (not sea-only)."),
    ("aral_gsw_window_csv", "data/aral_gsw_window.csv",
     "GSW Aral+delta window metrics (CSV)."),
    ("groundwater_g3p", "data/groundwater_g3p.json",
     "G3P groundwater storage anomaly, national context (Plate XI)."),
    ("source_manifest", "data/source_manifest.json",
     "Per-series source/maintenance manifest; last_checked null "
     "until a source is actually checked."),
    ("data_dictionary", "data/data_dictionary.json",
     "Field dictionary for the published series."),
    ("geography_crosswalk", "data/geography_crosswalk.json",
     "Geography crosswalk (206 units, 205 groups, regions)."),
    ("spatial_adjacency", "data/spatial_adjacency.json",
     "District-group adjacency used by spatial statistics."),
    ("release_history", "data/release_history.json",
     "Release history summaries feeding the catalogue changelog."),
    ("unep_provenance", "data/atlas/provenance.json",
     "UNEP digitised-table provenance and licence (14 deployed "
     "tables; educational/non-commercial only, not CC BY)."),
    ("unep_qa_checks", "data/atlas/qa_checks.json",
     "UNEP digitisation QA checks."),
]


def main():
    version = load("version.json")
    catalogue_version = version["version"]
    release_date = version["date"]
    registry = load("data/registry.json")
    canonical = {i["indicator_id"]: i
                 for i in load("data/indicator_registry.json")
                 ["indicators"]}
    source_manifest = {i["id"]: i for i in
                       load("data/source_manifest.json")["indicators"]}
    geo = Geographies()
    series_records = []
    problems = []
    for m in registry["indicators"]:
        series = load(m["series_file"])
        canon = canonical.get(m["id"], {})
        sm = source_manifest.get(m["id"], {})
        rows = series_rows(m, series, geo)
        csv_rel = f"data/series/{m['id']}.csv"
        csv_info = write_csv(csv_rel, rows)
        trend = trend_derivation(m, series)
        if trend["eligible"] != bool(m.get("trend_eligible")):
            problems.append(
                f"{m['id']}: registry trend_eligible="
                f"{m.get('trend_eligible')} != derived "
                f"{trend['eligible']} ({trend['rule']})")
        calculation = public_safe(canon.get("calculation"))
        update_frequency = public_safe(canon.get("update_frequency")) \
            or m.get("expected_update_frequency")
        update_path = public_safe(canon.get("update_path"))
        citation = (
            f"Sobir Shukurov (2026). Ochiq EcoAtlas — "
            f"{m['labels']['en']} ({m.get('period') or ''}). "
            f"Version {catalogue_version}. "
            f"{SITE}data.html?lang=en#src-{m['id']}. "
            f"Underlying source: {m['source']}. "
            f"Licence: {m.get('licence') or ''}")
        series_records.append({
            "id": m["id"],
            "labels": m["labels"],
            "definition": canon.get("definition"),
            "theme": m["theme"],
            "also_in": m.get("also_in") or [],
            "scope_class": m["scope_class"],
            "unit": m["unit"],
            "direction": m.get("direction"),
            "polarity": m.get("polarity"),
            "rankable": m.get("rankable"),
            "show_in_profile": m.get("show_in_profile"),
            "spatial_support": m["spatial_support"],
            "measurement_type": m.get("measurement_type"),
            "period": m.get("period"),
            "temporal_support": m.get("temporal_support"),
            "observation_period": m.get("observation_period"),
            "reference_period": m.get("reference_period"),
            "dataset_type": m.get("dataset_type"),
            "scenario": m.get("scenario"),
            "years": trend["years"],
            "coverage": normalised_coverage(m, rows),
            "method": {
                "aggregation": m.get("aggregation_method"),
                "weighting": m.get("weighting_method"),
                "denominator": m.get("denominator"),
                "calculation": calculation,
                "calculation_status": (
                    "public" if calculation else
                    "not_recorded_public_safe"),
            },
            "caveat": {"note_key": m.get("note_key")},
            "evidence_quality": m.get("evidence_quality"),
            "quality_dimensions": m.get("quality_dimensions"),
            "precision": {
                "reporting": m.get("reporting_precision"),
                "ranking": m.get("ranking_precision")},
            "known_limitations": m.get("known_limitations"),
            "source": m["source"],
            "source_short": m.get("source_short"),
            "source_urls": m.get("source_urls") or [],
            "source_version": m.get("source_version"),
            "publication_date": m.get("publication_date"),
            "retrieval_date": m.get("retrieval_date"),
            "last_checked": sm.get("last_checked"),
            "licence": m.get("licence"),
            "update": {"frequency": update_frequency,
                       "frequency_registry":
                           m.get("expected_update_frequency"),
                       "path": update_path,
                       # v1.4.0 update policy from the source
                       # manifest: cadence class + trigger basis,
                       # reference period/vintage, honest status.
                       # last_checked stays null until a real
                       # check is recorded (never invented).
                       "cadence_class": sm.get("expected_frequency"),
                       "cadence_basis": sm.get("frequency_basis"),
                       "reference_period": sm.get("reference_period"),
                       "latest_observation_period":
                           sm.get("latest_observation_period"),
                       "status": sm.get("update_status")},
            "trend_eligible": trend["eligible"],
            "trend_derivation": trend,
            "downloads": {
                "json": file_info(m["series_file"]),
                "csv": csv_info},
            "citation": citation,
            "passport_url": f"data.html#src-{m['id']}",
        })
    if problems:
        for p in problems:
            print(f"::error::{p}", file=sys.stderr)
        return 1

    boundary_info = file_info("data/boundaries.geojson")
    provenance = load("data/atlas/provenance.json")
    unep_tables = []
    for t in provenance["tables"]:
        rel = f"data/atlas/{t['file']}"
        info = file_info(rel)
        if info["sha256"] != t.get("sha256"):
            print(f"::error::UNEP hash mismatch {rel}", file=sys.stderr)
            return 1
        unep_tables.append({
            "file": rel, "bytes": info["bytes"],
            "sha256": info["sha256"],
            "atlas_table": t.get("atlas_table"),
            "pdf_page": t.get("pdf_page"),
            "printed_page": t.get("printed_page"),
            "title_ru": t.get("title_ru"),
            "geography": t.get("geography"),
            "period": t.get("period"),
            "unit": t.get("units"),
            "rows": t.get("rows"),
            "licence": ("UNEP educational/non-commercial "
                        "reproduction with acknowledgement only; "
                        "not CC BY; commercial use requires UNEP "
                        "permission; underlying terms remain"),
        })
    if len(unep_tables) != 14:
        print(f"::error::UNEP tables {len(unep_tables)} != 14",
              file=sys.stderr)
        return 1

    non_series = []
    for did, rel, desc in NON_SERIES:
        entry = {"id": did, "description": desc, **file_info(rel)}
        non_series.append(entry)
    # Self-referential hashes are recorded as null with the reason:
    # catalogue.json cannot contain its own hash, and manifest.json
    # contains the catalogue hash (circular). Both hashes live in
    # data/manifest.json.
    non_series.append({
        "id": "catalogue", "path": "data/catalogue.json",
        "description": "This versioned static catalogue.",
        "bytes": None, "sha256": None,
        "hash_note": "self-hash recorded in data/manifest.json"})
    non_series.append({
        "id": "manifest", "path": "data/manifest.json",
        "description": "SHA-256 manifest of staged data files.",
        "bytes": None, "sha256": None,
        "hash_note": "contains the catalogue hash; recorded in "
                     "itself, not here (circular)"})

    release_history = load("data/release_history.json")
    catalogue = {
        "schema_version": 1,
        "catalogue_version": catalogue_version,
        "release_date": release_date,
        "site": SITE,
        "title": ("Ochiq EcoAtlas — Environment and climate of "
                  "Uzbekistan's districts and regions"),
        "languages": [
            {"code": "uz", "label": "Uzbek Latin (latest orthography)"},
            {"code": "uz-Cyrl", "label": "Uzbek Cyrillic"},
            {"code": "kaa", "label": "Karakalpak",
             "status": "draft, native review pending; Karakalpak "
                       "district and city names sourced for 17/206, "
                       "Uzbek Latin fallback, never invented"},
            {"code": "ru", "label": "Russian"},
            {"code": "en", "label": "English"}],
        "scope": {
            "ecological": 70, "allowed_context": 5, "total": 75,
            "rule": ("Ecological indicators only, plus allowed "
                     "context only: temperature, population, "
                     "territory area. PM2.5 is ecological. "
                     "Pressure/resource series are not published "
                     "here. Missing is never zero; regional or "
                     "national values are never district values.")},
        "boundary": {
            "status": "candidate_not_official",
            "note": ("Candidate research geometry (OpenStreetMap + "
                     "HDX), not official boundaries. 205 district "
                     "groups / 206 units (Namangan city + district "
                     "combined), 14 regions."),
            "geometry": boundary_info,
            "snapshot_id": "sha256:" + boundary_info["sha256"],
            "vintage_date": None,
            "vintage_status": "not_recorded",
            "licence": ("ODbL 1.0 derivative database "
                        "(OpenStreetMap contributors + HDX COD-AB "
                        "CC BY-IGO components); aggregating values "
                        "over the boundaries does not make the "
                        "values ODbL")},
        "licence": {
            "compilation": ("Data compilation CC BY 4.0 with "
                            "carve-outs; code MIT; per-series "
                            "licence in each series record prevails "
                            "(see LICENSE-DATA.md)"),
            "carve_outs": [
                {"id": "unep_tables",
                 "terms": ("UNEP digitised tables (14 deployed): "
                           "educational/non-commercial reproduction "
                           "with acknowledgement only; not CC BY; "
                           "commercial use requires prior written "
                           "UNEP permission; stock photographs, maps "
                           "and artwork excluded and not reproduced; "
                           "not a UNEP publication, no endorsement; "
                           "underlying-data terms remain. Tables 5 "
                           "and 7 are repository-only, undeployed.")},
                {"id": "boundaries_odbl",
                 "terms": ("Boundary geometry is an ODbL derivative "
                           "database (OpenStreetMap + HDX); "
                           "redistributing the geometry or a "
                           "derivative database requires ODbL "
                           "share-alike with attribution.")},
                {"id": "imrs_hse_carec_notes",
                 "terms": ("IMRS/HSE Atlas and CAREC transcribed "
                           "working notes are internal research "
                           "notes: not deployed, not licensed for "
                           "reuse, no rights granted in the "
                           "underlying material.")},
                {"id": "open_meteo",
                 "terms": ("Open-Meteo data CC BY 4.0 with "
                           "Copernicus/ECMWF attribution "
                           "(https://open-meteo.com/); free-API "
                           "non-commercial terms apply to the API "
                           "service.")}]},
        "series_count": len(series_records),
        "series": series_records,
        "non_series_datasets": non_series,
        "unep_collection": {
            "source": provenance["source"].get("citation"),
            "attribution_line":
                provenance["source"].get("attribution_line"),
            "licence": provenance["source"].get("licence"),
            "geography": ("region/country/basin/city/named area "
                          "only; never district; not in registry, "
                          "profiles, rankings or report"),
            "tables": unep_tables},
        "plate_ix_component_coverage_sensitivity":
            plate_ix_sensitivity(),
        "changelog": release_history["releases"],
        "held": [
            "SSP1-2.6 hazard view: no open ensemble held, never "
            "interpolated.",
            "Ensemble spread / significance for Plate IX: ensemble "
            "members not held (ensemble-median products only).",
            "Land-cover transition matrices and any composite "
            "ecological grade / A-E bands: no policy thresholds; "
            "not published.",
            "Groundwater trend chip: sparse published annual means; "
            "Plate XI monthly-fit trend is the statement."],
    }
    out = os.path.join(ROOT, "data/catalogue.json")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write(json.dumps(catalogue, ensure_ascii=False, indent=1)
                 + "\n")
    total_csv = sum(r["downloads"]["csv"]["bytes"]
                    for r in series_records)
    print(f"catalogue {catalogue_version} ({release_date}): "
          f"{len(series_records)} series, CSVs {total_csv} B, "
          f"UNEP tables {len(unep_tables)}, "
          f"catalogue.json {os.path.getsize(out)} B")
    return 0


if __name__ == "__main__":
    sys.exit(main())
