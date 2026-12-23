"""Descubre y descarga los archivos oficiales del Departamento de Trabajo de EE. UU.

La lista sale de la propia página de la OFLC, no de direcciones fijas: el DOL ya
cambió de carpeta en 2026 y cada trimestre aparecen archivos nuevos.
"""
from __future__ import annotations

import re
import shutil
import time
import urllib.parse
import urllib.request
from dataclasses import dataclass
from pathlib import Path

PAGE = "https://www.dol.gov/agencies/eta/foreign-labor/performance"
AGENT = "wherely-data/1.0 (+https://github.com/cxmilooooo/wherely)"
# "Dislclosure" es un error de tecleo que el DOL ha publicado de verdad.
NAME = re.compile(r"^(LCA|PERM)_Dis[a-z]*sure_Data_FY(\d{4})_Q([1-4])\.xlsx$", re.I)


@dataclass(frozen=True, order=True)
class Source:
    program: str  # LCA o PERM
    year: int  # año fiscal (octubre a septiembre)
    quarter: int
    url: str

    @property
    def name(self) -> str:
        return self.url.rsplit("/", 1)[-1]


def _open(url: str, method: str = "GET"):
    req = urllib.request.Request(url, headers={"User-Agent": AGENT}, method=method)
    return urllib.request.urlopen(req, timeout=120)


def _retry(fn, tries: int = 4):
    for n in range(tries):
        try:
            return fn()
        except Exception:
            if n == tries - 1:
                raise
            time.sleep(5 * 2**n)


def parse(html: str) -> list[Source]:
    found = {}
    for href in re.findall(r'href="([^"]+\.xlsx)"', html, re.I):
        url = urllib.parse.urljoin(PAGE, href)
        m = NAME.match(url.rsplit("/", 1)[-1])
        if m:
            s = Source(m[1].upper(), int(m[2]), int(m[3]), url)
            found[(s.program, s.year, s.quarter)] = s
    return sorted(found.values())


def discover() -> list[Source]:
    def read():
        with _open(PAGE) as r:
            return r.read().decode("utf-8", "replace")

    return parse(_retry(read))


def window(sources: list[Source], quarters: int = 8) -> list[tuple[int, int]]:
    """Los últimos 8 trimestres (dos años) que ya cubren LCA y PERM."""
    last = min(max((s.year, s.quarter) for s in sources if s.program == p) for p in ("LCA", "PERM"))
    n = last[0] * 4 + last[1] - 1
    return [(k // 4, k % 4 + 1) for k in range(n - quarters + 1, n + 1)]


def select(sources: list[Source], span: list[tuple[int, int]]) -> list[Source]:
    """Archivos necesarios para cubrir esa ventana.

    LCA se publica por trimestres sueltos: hacen falta todos. PERM es
    acumulado: basta el archivo más reciente de cada año fiscal.
    """
    lca = {(s.year, s.quarter): s for s in sources if s.program == "LCA"}
    gone = [q for q in span if q not in lca]
    if gone:
        raise RuntimeError(f"Faltan trimestres de LCA en la página del DOL: {gone}")
    out = [lca[q] for q in span]
    for year in sorted({y for y, _ in span}):
        perm = [s for s in sources if s.program == "PERM" and s.year == year]
        need = max(q for y, q in span if y == year)
        if not perm or max(perm).quarter < need:
            raise RuntimeError(f"Falta el archivo PERM de {year}")
        out.append(max(perm))
    return out


def fingerprint(source: Source) -> str:
    """Tamaño y fecha del archivo publicado: si no cambian, no hay datos nuevos."""

    def head():
        with _open(source.url, "HEAD") as r:
            return f'{r.headers.get("Content-Length", "?")}|{r.headers.get("Last-Modified", "?")}'

    return _retry(head)


def download(source: Source, folder: Path) -> Path:
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / source.name
    if path.exists():
        return path
    part = path.with_suffix(".part")

    def get():
        with _open(source.url) as r, part.open("wb") as f:
            shutil.copyfileobj(r, f, 1 << 20)
            size = r.headers.get("Content-Length")
        if size and part.stat().st_size != int(size):
            raise IOError(f"Descarga incompleta: {source.name}")

    _retry(get)
    part.rename(path)
    return path
