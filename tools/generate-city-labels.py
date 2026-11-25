"""Build the offline city labels from a local GeoNames alternateNamesV2.zip.

Usage: python tools/generate-city-labels.py path/to/alternateNamesV2.zip
Source: https://download.geonames.org/export/dump/alternateNamesV2.zip

Emits js/city-labels.js: window.KIICityLabels = { "country\0city": [sorani, arabic] }
so labels resolve without downloading the city catalogue itself.
"""
import csv
import io
import json
from pathlib import Path
import re
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
# Keep in sync with countryNames in js/application-locations.js.
COUNTRY_NAMES = {
    "Czechia": "Czech Republic", "Türkiye": "Turkey", "Côte d'Ivoire": "Ivory Coast",
    "Congo Republic": "Congo", "Republic of the Congo": "Congo",
    "State of Palestine": "Palestine", "Palestinian Territory": "Palestine",
    "Palestine, State of": "Palestine",
    "Bolivia, Plurinational State of": "Bolivia", "Iran, Islamic Republic of": "Iran",
    "Korea, Democratic People's Republic of": "North Korea",
    "Korea, Republic of": "South Korea",
    "Lao People's Democratic Republic": "Laos", "Moldova, Republic of": "Moldova",
    "Russian Federation": "Russia", "Syrian Arab Republic": "Syria",
    "Taiwan, Province of China": "Taiwan",
    "Tanzania, United Republic of": "Tanzania",
    "Venezuela, Bolivarian Republic of": "Venezuela", "Viet Nam": "Vietnam",
}
with (root / "js/world-cities.csv").open(encoding="utf-8") as source:
    places = {}
    for row in csv.DictReader(source):
        country = COUNTRY_NAMES.get(row["country"], row["country"])
        if country and country != "Iraq":  # Iraqi cities translate through the KII dictionary
            places[row["geonameid"]] = (country, row["name"])

names = {}
with zipfile.ZipFile(sys.argv[1]) as archive, archive.open("alternateNamesV2.txt") as raw:
    for line in io.TextIOWrapper(raw, encoding="utf-8"):
        fields = line.rstrip("\r\n").split("\t")
        _, place, language, name, preferred, short, colloquial, historic = fields[:8]
        if place not in places or language not in ("ckb", "ku", "ar") or colloquial or historic:
            continue
        if not re.search("[\u0621-\u064a\u0671-\u06d3]", name):
            continue
        slot = 1 if language == "ar" else 0
        rank = (language != "ku", bool(preferred), not short)
        pair = names.setdefault(place, [None, None])
        if pair[slot] is None or rank > pair[slot][0]:
            pair[slot] = (rank, name)

with (root / "js/city-labels.js").open("w", encoding="utf-8", newline="\n") as out:
    out.write("/* GeoNames alternate names, CC BY 4.0 (https://www.geonames.org/).\n")
    out.write("   Filtered by tools/generate-city-labels.py. Key: country\\0city; value: [Sorani, Arabic]. */\n")
    out.write("window.KIICityLabels = {\n")
    for key in sorted(names, key=int):
        country, city = places[key]
        labels = [item[1] if item else "" for item in names[key]]
        if labels[0] or labels[1]:
            out.write(f'  {json.dumps(country + chr(0) + city, ensure_ascii=False)}: {json.dumps(labels, ensure_ascii=False)},\n')
    out.write("};\n")
