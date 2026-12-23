"""Ubica una ciudad de EE. UU. en el mapa de puntos de la app."""
from __future__ import annotations

import gzip
import json
import math
import re
import unicodedata
from pathlib import Path

HERE = Path(__file__).parent
MAP = json.loads((HERE.parent / "config" / "map.json").read_text())

# Proyección Albers (la usual para EE. UU.) llevada a la escala del mapa. Los
# coeficientes salen de ajustar 45 ciudades conocidas; el error medio es de 1,5
# unidades en un mapa de unas 950 de ancho.
_K = ((1294.40210138, -2.57221174), (-1.35690461, -1300.42425228), (498.41931387, 332.98636459))
_ALIAS = {
    ("NY", "newyorkcity"): "newyork", ("NY", "nyc"): "newyork", ("NY", "manhattan"): "newyork",
    ("DC", "washingtondc"): "washington",
    ("NC", "researchtrianglepark"): "durham", ("NC", "rtp"): "durham", ("CA", "lajolla"): "sandiego",
    ("NY", "longislandcity"): "queens", ("NY", "flushing"): "queens",

}
_FIX = {
    ("CA", "sanfrancisco"): (37.77, -122.42),  # el centro del Censo incluye islas mar adentro
    ("HI", "honolulu"): (21.31, -157.86),
}


def key(name: str) -> str:
    s = unicodedata.normalize("NFD", name).encode("ascii", "ignore").decode().lower()
    s = re.sub(r"\bst\.?\s", "saint ", s)
    s = re.sub(r"\bft\.?\s", "fort ", s)
    s = re.sub(r"\bmt\.?\s", "mount ", s)
    s = re.sub(r"\btwp\.?$|\btownship$", "", s)
    return re.sub(r"[^a-z]", "", s)


def _places():
    out = dict(_FIX)
    with gzip.open(HERE / "places.csv.gz", "rt") as f:
        for line in f:
            st, k, lat, lon = line.rstrip().split(",")
            out.setdefault((st, k), (float(lat), float(lon)))
    return out


PLACES = _places() if (HERE / "places.csv.gz").exists() else {}


def project(state: str, lat: float, lon: float) -> tuple[float, float]:
    if state == "AK":
        return 113 + (lon + 149.9) * 4.5, 544 - (lat - 61.2) * 7
    if state == "HI":
        return 268 + (lon + 157.85) * 22, 548 - (lat - 21.32) * 25
    rad = math.radians
    n = (math.sin(rad(29.5)) + math.sin(rad(45.5))) / 2
    c = math.cos(rad(29.5)) ** 2 + 2 * n * math.sin(rad(29.5))
    rho = lambda p: math.sqrt(c - 2 * n * math.sin(rad(p))) / n
    t = n * rad(lon + 96)
    u, v = rho(lat) * math.sin(t), rho(37.5) - rho(lat) * math.cos(t)
    return u * _K[0][0] + v * _K[1][0] + _K[2][0], u * _K[0][1] + v * _K[1][1] + _K[2][1]


def canon(city: str, state: str) -> str:
    """Un solo nombre por ciudad: 'NYC' y 'New York City' son 'newyork'."""
    k = key(city)
    return _ALIAS.get((state, k), k)


def locate(city: str, state: str) -> tuple[int, int] | None:
    """Posición de la ciudad, sin salirse nunca de los puntos de su estado."""
    spot = PLACES.get((state, canon(city, state)))
    if not spot or state not in MAP["dots"]:
        return None
    x, y = project(state, *spot)
    dx, dy = min(MAP["dots"][state], key=lambda d: (d[0] - x) ** 2 + (d[1] - y) ** 2)
    far = math.hypot(dx - x, dy - y)
    if far > 7:
        x, y = dx, dy
    return round(x), round(y)
