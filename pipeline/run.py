"""Revisa el DOL y, si hay archivos nuevos, rehace la base.

  python pipeline/run.py            solo trabaja si el DOL publicó algo nuevo
  python pipeline/run.py --force    rehace la base aunque nada haya cambiado

Deja data/wherely.sqlite.gz y data/version.json. Termina con código 0 siempre
que todo esté bien; escribe changed=true|false para GitHub Actions.
"""
from __future__ import annotations

import argparse
import gzip
import hashlib
import json
import os
import shutil
from datetime import datetime, timezone
from pathlib import Path

import build
import extract
import sources

ROOT = Path(__file__).parent.parent
DATA = ROOT / "data"
CACHE = ROOT / ".cache" / "dol"
VERSION = DATA / "version.json"


def check(meta: dict, before: dict | None) -> None:
    """Frena la publicación si la base nueva no se parece a una base sana."""
    t = meta["totals"]
    bad = []
    for k, low in (("withState", 0.95), ("withPay", 0.97), ("withProf", 0.9), ("placed", 0.85)):
        if t[k] < low:
            bad.append(f"{k} = {t[k]} (mínimo {low})")
    if t["lca"] < 300_000 or t["perm"] < 80_000 or t["firms"] < 40_000:
        bad.append(f"muy pocos datos: {t}")
    for k in ("lca", "perm", "firms") if before else ():
        old = before["totals"][k]
        if not 0.6 < t[k] / old < 1.7:
            bad.append(f"{k} pasó de {old} a {t[k]}")
    if bad:
        raise SystemExit("La base no pasó la revisión:\n- " + "\n- ".join(bad))


def output(**kv) -> None:
    print(kv)
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as f:
            f.writelines(f"{k}={v}\n" for k, v in kv.items())


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--keep", action="store_true", help="no borra los Excel descargados")
    args = ap.parse_args()

    before = json.loads(VERSION.read_text()) if VERSION.exists() else None
    found = sources.discover()
    span = sources.window(found)
    need = sources.select(found, span)
    prints = {s.name: sources.fingerprint(s) for s in need}
    if before and before["sources"] == prints and not args.force:
        return output(changed="false")

    files = []
    for s in need:
        done = CACHE / f"{Path(s.name).stem}.parquet"
        if not (args.keep and done.exists()):
            xlsx = sources.download(s, CACHE)
            done = extract.extract(xlsx, s.program, s.year, CACHE)
            if not args.keep:
                xlsx.unlink()
        files.append(done)
        print("listo", s.name)

    now = datetime.now(timezone.utc)
    db = DATA / "wherely.sqlite"
    meta = build.build(files, span, db, {"built": now.strftime("%Y-%m-%dT%H:%M:%SZ")})
    check(meta, before)
    packed = DATA / "wherely.sqlite.gz"
    with db.open("rb") as a, gzip.GzipFile(packed, "wb", compresslevel=9, mtime=0) as b:
        shutil.copyfileobj(a, b, 1 << 20)
    tag = now.strftime("datos-%Y%m%d-%H%M")
    repo = os.environ.get("GITHUB_REPOSITORY", "cxmilooooo/wherely")
    VERSION.write_text(json.dumps({
        **meta, "tag": tag, "url": f"https://github.com/{repo}/releases/download/{tag}/{packed.name}",
        "sha256": hashlib.sha256(packed.read_bytes()).hexdigest(), "sources": prints,
    }, ensure_ascii=False, indent=2) + "\n")
    output(changed="true", tag=tag, period=f'{meta["quarters"][0]} a {meta["quarters"][-1]}')


if __name__ == "__main__":
    main()
