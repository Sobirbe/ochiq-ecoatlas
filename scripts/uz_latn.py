#!/usr/bin/env python3
"""Uzbek Latin orthography conversion (Law ZRU-1184, 21 Oct 2026,
effective 22 Apr 2027), adopted on this site in v0.7.5.

    Oʻ / O‘ / O'  ->  Ö      Gʻ / G‘ / G'  ->  Ğ
    Sh / sh       ->  Ş / ş  Ch / ch       ->  Ç / ç
    ng is no longer a separate letter; its spelling is unchanged.
    The tutuq belgisi stays, written ʼ (U+02BC): maʼlumot, sanʼat.

Apply ONLY to Uzbek Latin display strings. Never to Karakalpak,
Russian, English or Uzbek Cyrillic text, and never to URLs, slugs,
SOATO codes or other identifiers (series ids keep e.g. ``_share_``,
``chelsa_`` and ``_chang_2025``). English ``sh``/``ch`` inside an
Uzbek string (verbatim titles, source fragments) is protected by
EXCEPTIONS below; see docs/ORTHOGRAPHY.md for the full list and why.

Usage as a library:  from uz_latn import convert, violations
Usage as a filter:   python3 scripts/uz_latn.py < in.txt > out.txt
"""
import re
import sys

APOSTROPHES = "‘’'`ʻʼ"          # every variant seen in the data
TUTUQ = "ʼ"                     # U+02BC, the letter that remains

# Whole words inside Uzbek Latin strings that must NOT convert:
# foreign proper names, acronyms, classification codes, verbatim
# English title/source fragments, and the Karakalpak endonym.
EXCEPTIONS = [
    "CHELSA",           # acronym (CHELSA V2.1 climate data)
    "Change",           # verbatim UNEP title "Atlas of Environmental Change"
    "English",          # English method fragment in registry definitions
    "checked", "figshare", "published", "share", "shared",  # ditto
    "BSh",              # Koeppen-Geiger class code, not Uzbek spelling
    "Qaraqalpaqsha",    # Karakalpak endonym in Karakalpak spelling
]
_EXC_RE = re.compile(r"\b(?:" + "|".join(map(re.escape, EXCEPTIONS)) + r")\b")
# Surname only in citation context ("Chang va boshq. (2025)"); the
# Uzbek word for dust, chang, converts to çang like any other word.
_SURNAME_RE = re.compile(r"\bChang(?=\s+(?:va\s+(?:boşq|boshq)|et\s+al))")
_PLACEHOLDER = "\ue000{}\ue001"


def convert(text):
    """Old Uzbek Latin -> new Uzbek Latin, exceptions untouched."""
    if not text:
        return text
    held = []

    def hold(match):
        held.append(match.group(0))
        return _PLACEHOLDER.format(len(held) - 1)

    out = _SURNAME_RE.sub(hold, _EXC_RE.sub(hold, text))
    out = re.sub(r"O[" + APOSTROPHES + r"]", "Ö", out)
    out = re.sub(r"o[" + APOSTROPHES + r"]", "ö", out)
    out = re.sub(r"G[" + APOSTROPHES + r"]", "Ğ", out)
    out = re.sub(r"g[" + APOSTROPHES + r"]", "ğ", out)
    out = out.replace("SH", "Ş").replace("Sh", "Ş").replace("sh", "ş")
    out = out.replace("CH", "Ç").replace("Ch", "Ç").replace("ch", "ç")
    # Any apostrophe left is the tutuq belgisi (or an English
    # possessive inside a protected fragment): write it as ʼ.
    out = re.sub("[" + APOSTROPHES + "]", TUTUQ, out)
    for i, word in enumerate(held):
        out = out.replace(_PLACEHOLDER.format(i), word)
    return out


_OLD = re.compile(r"[OoGg][" + APOSTROPHES + r"]|[Ss][Hh]|[Cc][Hh]")


def violations(text):
    """Old-orthography fragments left in an Uzbek Latin string,
    ignoring the documented exceptions. Empty list means clean."""
    if not text:
        return []
    return _OLD.findall(_SURNAME_RE.sub("", _EXC_RE.sub("", text)))


if __name__ == "__main__":
    sys.stdout.write(convert(sys.stdin.read()))
