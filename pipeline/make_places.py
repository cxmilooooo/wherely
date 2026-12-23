"""Rehace places.csv.gz a partir del Gazetteer del Censo (solo hace falta si salen ciudades nuevas).

Uso: python pipeline/make_places.py 2025_Gaz_place_national.txt 2025_Gaz_cousubs_national.txt
"""
import csv
import gzip
import re
import sys
from pathlib import Path

from geo import key

TAIL = re.compile(r"\s+(city and borough|consolidated government|metropolitan government|metro government|unified government|charter township|city|town|village|borough|township|CDP|municipality|plantation|CCD|UT|urban county)\b.*$", re.I)

best = {}
for rank, path in enumerate(sys.argv[1:]):
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f, delimiter="|"):
            r = {k.strip(): v.strip() for k, v in r.items()}
            name = TAIL.sub("", r["NAME"]).replace(" (balance)", "")
            for n in {name, re.split(r"[-/]", name)[0]}:
                k = (r["USPS"], key(n))
                area = int(r["ALAND"])
                if k not in best or (rank, -area) < best[k][0]:
                    best[k] = ((rank, -area), r["INTPTLAT"], r["INTPTLONG"])
with gzip.GzipFile(Path(__file__).with_name("places.csv.gz"), "wb", mtime=0) as z:
    for (st, k), (_, lat, lon) in sorted(best.items()):
        z.write(f"{st},{k},{float(lat):.3f},{float(lon):.3f}\n".encode())
print(len(best), "lugares")
