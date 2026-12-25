#!/usr/bin/env python3
"""Static ecological district pages: 206 districts x 5 languages = 1,030.

Generated in CI by scripts/stage_site.py into _site/district/ (not
committed), plus the full sitemap.xml. Canonical page is Uzbek Latin
(latest orthography, Law ZRU-1184); variants .uzc/.kaa/.ru/.en.
Karakalpak district names unsourced (0/206): Uzbek Latin fallback,
never invented. Namangan city+district grid values are combined and
labelled. Boundaries candidate research geometry, not official.
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://sobirbe.github.io/ochiq-ecoatlas"
LANGS = [  # key, suffix, hreflang, html lang, name field, label key
    ("uz", "", "uz", "uz", "name_uz_lat", "uz-Latn"),
    ("uzc", ".uzc", "uz-Cyrl", "uz-Cyrl", "name_uz_cyrl", "uz-Cyrl"),
    ("kaa", ".kaa", "kaa", "kaa", "name_uz_lat", "kaa"),
    ("ru", ".ru", "ru", "ru", "name_ru", "ru"),
    ("en", ".en", "en", "en", "name_en", "en"),
]
HEADLINES = [  # indicator id, decimals
    ("pm25_exposure_population_weighted", 1),
    ("chelsa_temperature_july_1981_2010", 1),
    ("vegetation_fraction_sentinel", 1),
    ("land_degradation_share_sdg1531", 1),
    ("baseline_water_stress", 2),
    ("population_context", 0),
    ("district_area_context", 0),
]
T = {
 "site": ["Oçiq EcoAtlas", "Очиқ EcoAtlas", "Ashıq EcoAtlas", "Открытый EcoAtlas", "Ochiq EcoAtlas"],
 "env": ["atrof-muhiti", "атроф-муҳити", "qorshaǵan ortalıǵı", "окружающая среда", "environment"],
 "headline": ["Asosiy ekologik körsatkiçlar", "Асосий экологик кўрсаткичлар", "Tiykarǵı ekologiyalıq kórsetkishler", "Ключевые экологические показатели", "Headline ecological indicators"],
 "profile": ["Interaktiv profil", "Интерактив профил", "Interaktiv profil", "Интерактивный профиль", "Interactive profile"],
 "report": ["Ekologik tahliliy hisobot", "Экологик таҳлилий ҳисобот", "Ekologiyalıq analitikalıq esabat", "Экологический аналитический отчёт", "Ecological analytical report"],
 "source": ["Manba", "Манба", "Derek", "Источник", "Source"],
 "period": ["Davr", "Давр", "Dáwir", "Период", "Period"],
 "nodata": ["Maʼlumot yöq", "Маълумот йўқ", "Maǵlıwmat joq", "Нет данных", "No data"],
 "combined": ["Namangan şahri va tumani birlaştirilgan (setka yiğindisi)", "Наманган шаҳри ва тумани бирлаштирилган (сетка йиғиндиси)", "Namangan qalası hám rayonu birlestirilgen (setka jıyındısı)", "Город Наманган и район объединены (агрегация по сетке)", "Namangan city and district combined (grid aggregate)"],
 "kaa_note": ["", "", "Rayon atları ózbek latınında: qaraqalpaqsha atlar ele dereklenbegen (0/206), oylap tabılmaydı.", "", ""],
 "cite": ["Iqtibos", "Иқтибос", "Sıltama", "Цитирование", "Citation"],
 "note": ["Har bir raqamda davr va manba körsatilgan. Çegaralar tadqiqot geometriyasi, rasmiy emas. Yetişmayotgan maʼlumot nol bilan töldirilmaydi.",
          "Ҳар бир рақамда давр ва манба кўрсатилган. Чегаралар тадқиқот геометрияси, расмий эмас. Етишмаётган маълумот ноль билан тўлдирилмайди.",
          "Hár bir sanda dáwir hám derek kórsetilgen. Shegaralar izertlew geometriyası, rásmiy emes. Jetispeytuǵın maǵlıwmat nol menen toltırılmaydı.",
          "У каждой цифры указаны период и источник. Границы — исследовательская геометрия, не официальная. Отсутствующие данные не заменяются нулями.",
          "Every figure shows its period and source. Boundaries are candidate research geometry, not official. Missing data is never filled with zero."],
 "nation": ["Özbekiston", "Ўзбекистон", "Ózbekstan", "Узбекистан", "Uzbekistan"],
}

def slugify(s):
    s = s.lower()
    for a, b in [("ö", "o"), ("ğ", "g"), ("ş", "sh"), ("ç", "ch")]:
        s = s.replace(a, b)
    s = re.sub(r"['‘’ʼʻ]", "", s)
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")

def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as fh:
        return json.load(fh)

def rings(geom):
    if geom["type"] == "Polygon":
        return [geom["coordinates"][0]]
    return [p[0] for p in geom["coordinates"]]

def paths(feats, bbox, W, H, step_div=160):
    x0, x1, y0, y1 = bbox
    sc = min(W / (x1 - x0 or 1), H / (y1 - y0 or 1)) * 0.96
    ox, oy = (W - (x1 - x0) * sc) / 2, (H - (y1 - y0) * sc) / 2
    out = {}
    for f in feats:
        seg_all = []
        for r in rings(f["geometry"]):
            step = max(1, len(r) // step_div)
            seg = r[::step]
            if seg[-1] != r[-1]:
                seg = seg + [r[-1]]
            seg_all.append("M" + "L".join(
                f"{ox+(p[0]-x0)*sc:.1f},{H-(oy+(p[1]-y0)*sc):.1f}" for p in seg) + "Z")
        out[f["properties"]["map_group"]] = "".join(seg_all)
    return out

def bbox_of(feats, pad=0.0):
    pts = [p for f in feats for r in rings(f["geometry"]) for p in r]
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    dx, dy = (max(xs) - min(xs)) * pad, (max(ys) - min(ys)) * pad
    return (min(xs) - dx, max(xs) + dx, min(ys) - dy, max(ys) + dy)

_LOC_CACHE = {}
def locator(geo, code, region_code, li):
    if code in _LOC_CACHE:
        return _LOC_CACHE[code].replace("{NATION}", html.escape(T["nation"][li]))
    html_out = _locator(geo, code, region_code)
    _LOC_CACHE[code] = html_out
    return html_out.replace("{NATION}", html.escape(T["nation"][li]))

def _locator(geo, code, region_code):
    feats = geo["features"]
    mine = [f for f in feats if code in f["properties"]["map_group"].split("+")]
    sibs = [f for f in feats if f["properties"]["map_group"][:4] == region_code]
    nat = paths(feats, bbox_of(feats), 220, 140, 16)
    reg = paths(sibs, bbox_of(sibs), 220, 140, 40)
    bb = bbox_of(mine, 0.55)
    near = [f for f in feats
            if not (bbox_of([f])[1] < bb[0] or bbox_of([f])[0] > bb[1]
                    or bbox_of([f])[3] < bb[2] or bbox_of([f])[2] > bb[3])]
    big = paths(near, bb, 560, 340, 80)
    def svg(W, H, pd, cls):
        parts = []
        for g, d in pd.items():
            codes = g.split("+")
            if code in codes:
                fill, stroke, sw = "#e07b24", "#10283d", "1.4"
            elif cls == "nat" and g[:4] == region_code:
                fill, stroke, sw = "#7fa8c9", "#5a7186", "0.5"
            elif g[:4] == region_code:
                fill, stroke, sw = "#aecadd", "#5a7186", "0.7"
            else:
                fill, stroke, sw = "#e3ddd0", "#9aa7b4", "0.5"
            parts.append(f'<path d="{d}" style="fill:{fill};stroke:{stroke};stroke-width:{sw}"/>')
        return (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{{NATION}}" '
                f'style="width:100%;height:auto;background:#ede9df;border:1px solid #5a7186;border-radius:6px">'
                + "".join(parts) + "</svg>")
    return (f'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
            f'<figure style="margin:0">{svg(220,140,nat,"nat")}<figcaption style="text-align:center;font-size:.85em">{{NATION}}</figcaption></figure>'
            f'<figure style="margin:0">{svg(220,140,reg,"reg")}</figure></div>'
            f'<div style="margin-top:8px">{svg(560,340,big,"big")}</div>')

def value(series, code):
    vals = series["values"]
    key = code if code in vals else next(
        (k for k in vals if code in k.split("+")), None)
    if key is None:
        return None, False
    v = vals[key]
    if isinstance(v, list):
        years = series.get("years") or []
        for i in range(len(v) - 1, -1, -1):
            if v[i] is not None:
                return (v[i], years[i] if i < len(years) else None), "+" in key
        return None, "+" in key
    return (v, None), "+" in key

def fmt(v, dec, li):
    s = f"{float(v):,.{dec}f}"
    if li in (0, 1, 2, 3):
        s = s.replace(",", " ").replace(".", ",")
    return s

def generate(out_root):
    names = load("data/district_names.json")
    registry = {i["id"]: i for i in load("data/registry.json")["indicators"]}
    geo = load("data/boundaries.geojson")
    regions = {r["code"]: r for r in names["regions"]}
    districts = names["districts"]
    assert len(districts) == 206
    series = {hid: load(registry[hid]["series_file"]) for hid, _ in HEADLINES}
    slugs, seen = {}, {}
    for d in districts:
        s = slugify(d["name_en"])
        if s in seen:
            s = f"{s}-{slugify(regions[d['region_code']]['name_en'])}"
        if s in seen:
            s = f"{s}-{d['soato_code']}"
        seen[s] = d["soato_code"]; slugs[d["soato_code"]] = s
    out = os.path.join(out_root, "district")
    os.makedirs(out, exist_ok=True)
    urls = []
    for d in districts:
        code, slug = d["soato_code"], slugs[d["soato_code"]]
        reg = regions[d["region_code"]]
        for li, (lk, suffix, hreflang, hlang, field, label_key) in enumerate(LANGS):
            name = d[field] or d["name_uz_lat"]
            rname = reg[field] or reg["name_uz_lat"]
            title = f"{name} — {T['env'][li]} | {T['site'][li]}"
            canon = f"{BASE}/district/{slug}.html"
            self_url = f"{BASE}/district/{slug}{suffix}.html"
            alts = "".join(
                f'<link rel="alternate" hreflang="{h}" href="{BASE}/district/{slug}{suf}.html">'
                for _, suf, h, *_ in LANGS)
            alts += f'<link rel="alternate" hreflang="x-default" href="{canon}">'
            rows, combined_any = [], False
            for hid, dec in HEADLINES:
                ind = registry[hid]
                got, combined = value(series[hid], code)
                combined_any = combined_any or combined
                if got is None:
                    val = T["nodata"][li]
                else:
                    v, yr = got
                    val = f"{fmt(v, dec, li)} {html.escape(ind['unit'])}"
                    if yr:
                        val += f" ({yr})"
                rows.append(
                    f"<tr><th style='text-align:left;padding:6px 8px'>{html.escape(ind['labels'][label_key])}</th>"
                    f"<td style='padding:6px 8px'>{val}</td>"
                    f"<td style='padding:6px 8px;font-size:.85em'>{html.escape(ind['period'])} · "
                    f"{T['source'][li]}: {html.escape(ind['source'])}</td></tr>")
            lang_q = "uz" if lk == "uz" else ("uz-Cyrl" if lk == "uzc" else lk)
            desc = f"{name}, {rname}: PM2.5, temperature, vegetation, land degradation, water stress — {T['site'][li]}."
            page = f"""<!doctype html>
<html lang="{hlang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{self_url}">
{alts}
<meta property="og:type" content="website">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{self_url}">
<meta property="og:image" content="{BASE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="../assets/style.css?v=0.8.1">
</head><body><main style="max-width:760px;margin:0 auto;padding:16px">
<p style="text-align:center"><a href="../index.html?lang={lang_q}">{html.escape(T['site'][li])}</a></p>
<h1 style="text-align:center">{html.escape(name)}</h1>
<p style="text-align:center">{html.escape(rname)}</p>
{locator(geo, code, d['region_code'], li)}
<h2 style="text-align:center">{html.escape(T['headline'][li])}</h2>
<table style="width:100%;border-collapse:collapse">{''.join(rows)}</table>
{('<p>' + html.escape(T['combined'][li]) + '</p>') if combined_any else ''}
{('<p>' + html.escape(T['kaa_note'][li]) + '</p>') if T['kaa_note'][li] else ''}
<p><a href="../index.html?soato={code}&amp;lang={lang_q}">{html.escape(T['profile'][li])}</a> ·
<a href="../index.html?soato={code}&amp;report=analytical&amp;lang={lang_q}">{html.escape(T['report'][li])}</a></p>
<p style="font-size:.9em">{html.escape(T['note'][li])}</p>
<p style="font-size:.9em">{html.escape(T['cite'][li])}: {html.escape(T['site'][li])}, {html.escape(name)} ({code}), {self_url} (2026-12-25).</p>
</main></body></html>
"""
            with open(os.path.join(out, f"{slug}{suffix}.html"), "w", encoding="utf-8") as fh:
                fh.write(page)
            urls.append((self_url, slug))
    # Sitemap: main pages + all 1,030 district pages with alternates.
    sm = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
          'xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for path in ["", "plates.html", "data.html", "aral.html"]:
        loc = f"{BASE}/{path}"
        alt = "".join(
            f'<xhtml:link rel="alternate" hreflang="{h}" href="{loc}?lang={q}"/>'
            for q, h in [("uz", "uz"), ("uz-Cyrl", "uz-Cyrl"), ("kaa", "kaa"),
                         ("ru", "ru"), ("en", "en")])
        sm.append(f"<url><loc>{loc}</loc><lastmod>2026-12-25</lastmod>{alt}"
                  f'<xhtml:link rel="alternate" hreflang="x-default" href="{loc}"/></url>')
    for self_url, slug in urls:
        alt = "".join(
            f'<xhtml:link rel="alternate" hreflang="{h}" href="{BASE}/district/{slug}{suf}.html"/>'
            for _, suf, h, *_ in LANGS)
        sm.append(f"<url><loc>{self_url}</loc><lastmod>2026-12-25</lastmod>{alt}"
                  f'<xhtml:link rel="alternate" hreflang="x-default" href="{BASE}/district/{slug}.html"/></url>')
    sm.append("</urlset>")
    with open(os.path.join(out_root, "sitemap.xml"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(sm) + "\n")
    return len(urls)

if __name__ == "__main__":
    n = generate(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "_site"))
    print(f"Generated {n} static district pages + sitemap.xml")
