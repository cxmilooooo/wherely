"""Convierte los archivos del DOL en la base que usa la API (SQLite).

Qué cuenta como solicitud aprobada:
  - LCA (H-1B, H-1B1 y E-3) con estado "Certified". Las que se retiraron
    después de aprobadas no cuentan, igual que en las cifras del DOL.
  - PERM (green card por trabajo) con estado "Certified" o "Certified -
    Expired": ambas fueron aprobadas.
Solo PERM informa la ciudadanía de la persona; las cifras por país salen de ahí.
"""
from __future__ import annotations

import json
import re
import sqlite3
from pathlib import Path

import polars as pl

import geo

CONFIG = Path(__file__).parent.parent / "config"
PROFS = json.loads((CONFIG / "professions.json").read_text())["areas"]
COUNTRIES = json.loads((CONFIG / "countries.json").read_text())
STATES = geo.MAP["states"]
REGIONS = geo.MAP["regions"]
ALL = "todas"
YEAR_HOURS = {"Hour": 2080, "Week": 52, "Bi-Weekly": 26, "Month": 12, "Year": 1}
UPPER = {"LLC", "LLP", "LP", "PLLC", "PC", "PA", "NA", "USA", "US", "IT", "IBM", "HCL", "SAP", "TCS", "UPS", "CGI", "EY", "KPMG", "AMD", "NXP", "HP", "HSBC", "UBS", "BNY", "PNC", "ADP", "AIG", "AT&T", "BMW", "GE", "II", "III", "IV", "PLC", "NYU", "UC", "UCLA", "MIT", "SUNY", "CUNY", "ISD", "DBA", "LTD"}
LOWER = {"of", "and", "the", "for", "at", "in", "de", "to", "by", "on", "d/b/a"}


def clean_name(name: str) -> str:
    """'BANK OF AMERICA N.A.' -> 'Bank of America N.A.' Lo que ya viene bien escrito no se toca."""
    name = re.sub(r"\s+", " ", name).strip(" ,;")
    letters = [c for c in name if c.isalpha()]
    if not letters or sum(c.isupper() for c in letters) < 0.8 * len(letters):
        return name
    out = []
    for i, w in enumerate(name.split(" ")):
        bare = re.sub(r"[^A-Za-z&]", "", w)
        if bare.upper() in UPPER or re.fullmatch(r"(?:[A-Za-z]\.){2,},?", w) or (len(bare) <= 3 and bare and not re.search("[AEIOUY]", bare.upper()) and bare.upper() not in {"MR", "DR", "ST", "INC", "CO", "LTD"}):
            out.append("Ltd" + w[len(bare):] if bare.upper() == "LTD" else w.upper())
        elif i and w.lower() in LOWER:
            out.append(w.lower())
        else:
            out.append(re.sub(r"[A-Za-z]+('[A-Za-z]+)?", lambda m: m[0][0].upper() + m[0][1:].lower(), w))
    return " ".join(out)


def soc_table() -> list[tuple[str, str]]:
    """Prefijos de código de ocupación, del más específico al más general."""
    rows = [(code, p["id"]) for a in PROFS for p in a["profs"] for code in p["soc"]]
    return sorted(rows, key=lambda r: -len(r[0]))


def load(files: list[Path], span: list[tuple[int, int]]) -> pl.DataFrame:
    df = pl.concat([pl.read_parquet(f) for f in files], how="diagonal")
    df = df.with_columns(pl.col("date").str.slice(0, 10).str.to_date("%Y-%m-%d", strict=False))
    # Un caso puede salir en dos trimestres (aprobado y luego retirado): vale el último.
    df = df.sort("date", nulls_last=False).unique("case", keep="last", maintain_order=True)
    fy = pl.col("date").dt.year() + (pl.col("date").dt.month() >= 10).cast(pl.Int32)
    fq = ((pl.col("date").dt.month() + 2) % 12) // 3 + 1
    first = span[0][0] * 4 + span[0][1] - 1
    df = df.with_columns((fy * 4 + fq - 1 - first).alias("q")).filter(pl.col("q").is_between(0, len(span) - 1))

    lca = pl.col("program") == "LCA"
    code = pl.col("soc").fill_null("").str.extract(r"(\d\d-\d{4}(?:\.\d\d)?)").fill_null("")
    prof = pl.lit(None, pl.String)
    for prefix, pid in reversed(soc_table()):
        prof = pl.when(code.str.starts_with(prefix)).then(pl.lit(pid)).otherwise(prof)
    pay = pl.col("wage").str.replace_all(r"[$,\s]", "").cast(pl.Float64, strict=False) * pl.col("unit").replace_strict(YEAR_HOURS, default=None, return_dtype=pl.Float64)
    dol = {c["dol"]: c["id"] for c in COUNTRIES}
    df = df.with_columns(
        code.alias("soc"), prof.alias("prof"),
        # Fuera de este rango son errores de quien llenó el formulario.
        pl.when(pay.is_between(15_000, 1_500_000)).then(pay).alias("pay"),
        (pl.when(lca).then(pl.col("status") == "Certified").otherwise(pl.col("status").is_in(["Certified", "Certified - Expired"]))).alias("ok"),
        (pl.col("status") == "Denied").alias("denied"), lca.alias("lca"),
        pl.col("country").str.strip_chars().str.to_uppercase().replace_strict(dol, default=None, return_dtype=pl.String),
        (pl.col("admission") == "Not in USA").fill_null(False).alias("abroad"),
        pl.when(pl.col("state").is_in(list(STATES))).then(pl.col("state")).alias("state"),
        pl.col("city").fill_null("").str.strip_chars().str.replace_all(r"\s+", " ").str.to_uppercase(),
        pl.col("fein").fill_null(pl.col("employer").str.to_uppercase()).alias("fein"),
    )
    # Hogares que contratan a título personal: serían nombres de personas, no de empresas.
    home = pl.col("naics").fill_null("").str.starts_with("814") | (pl.col("household") == "Y").fill_null(False)
    return df.with_columns(home.alias("home"))


def with_areas(df: pl.DataFrame) -> pl.DataFrame:
    """Repite cada caso en su estado, su región y todo el país."""
    reg = {s: r for r, l in REGIONS.items() for s in l}
    us = df.with_columns(pl.lit("US").alias("area"))
    st = df.filter(pl.col("state").is_not_null())
    return pl.concat([us, st.with_columns(pl.col("state").alias("area")), st.with_columns(pl.col("state").replace_strict(reg).alias("area"))])


def with_all(df: pl.DataFrame) -> pl.DataFrame:
    return pl.concat([df.filter(pl.col("prof").is_not_null()), df.with_columns(pl.lit(ALL).alias("prof"))])


def build(files: list[Path], span: list[tuple[int, int]], out: Path, meta: dict) -> dict:
    raw = load(files, span)
    half = len(span) // 2
    ok = raw.filter("ok").drop("status", "wage", "unit", "admission", "household", "visa", "people")

    # --- empresas: un número fiscal, un nombre (el más usado)
    names = (ok.filter(~pl.col("home")).group_by("fein", "employer").len().sort("len", "employer", descending=[True, False]).unique("fein", keep="first", maintain_order=True))
    names = names.with_columns(pl.col("employer").map_elements(clean_name, return_dtype=pl.String).alias("name")).sort("fein").with_row_index("firm", offset=1)
    ok = ok.join(names.select("fein", "firm"), on="fein", how="left").with_columns(pl.when(~pl.col("home")).then(pl.col("firm")).alias("firm"))

    # --- ciudades con lugar en el mapa
    spots = []
    for city, state, n in ok.filter(pl.col("state").is_not_null() & (pl.col("city") != "")).group_by("city", "state").len().sort("len", "city", descending=[True, False]).iter_rows():
        p = geo.locate(city, state)
        if p:
            spots.append((city, state, geo.canon(city, state), p[0], p[1], n))
    cities = pl.DataFrame(spots, schema=["city", "state", "k", "x", "y", "n"], orient="row")
    main = cities.unique(["state", "k"], keep="first", maintain_order=True).with_row_index("cid", offset=1)
    main = main.with_columns(pl.col("city").map_elements(lambda c: clean_name(c).replace("Mc Lean", "McLean").replace("Mclean", "McLean").replace("Mckinney", "McKinney"), return_dtype=pl.String).alias("label"))
    cities = cities.select("city", "state", "k").join(main.select("state", "k", "cid"), on=["state", "k"])
    placed = ok.filter(pl.col("state").is_not_null() & (pl.col("city") != "")).height
    ok = ok.join(cities.select("city", "state", "cid"), on=["city", "state"], how="left")

    P = with_all(ok)
    A = with_areas(P)
    quart = [((pl.col("pay").quantile(q) / 100).round() * 100).cast(pl.Int64).alias(a) for q, a in ((0.25, "p25"), (0.5, "med"), (0.75, "p75"))]

    # --- mapa: estados y ciudades por profesión
    area = A.group_by("prof", "area").agg(
        pl.len().alias("n"), pl.col("lca").sum(), (~pl.col("lca")).sum().alias("perm"), pl.col("abroad").sum(), *quart,
        *[(pl.col("q") == i).sum().alias(f"q{i}") for i in range(len(span))])
    deny = with_areas(with_all(raw.filter(~pl.col("lca") & pl.col("denied")))).group_by("prof", "area").len(name="denied")
    area = area.join(deny, on=["prof", "area"], how="left").with_columns(pl.col("denied").fill_null(0))
    town = P.filter(pl.col("cid").is_not_null()).group_by("prof", "cid").agg(pl.len().alias("n"), quart[1]).sort("n", "cid", descending=[True, False])
    town = town.with_columns(pl.int_range(pl.len()).over("prof").alias("rk")).filter((pl.col("rk") < 200) & (pl.col("n") > 1))
    profs = {}
    for r in area.sort("prof", "area").iter_rows(named=True):
        profs.setdefault(r["prof"], {"areas": {}, "cities": []})["areas"][r["area"]] = [r["n"], r["lca"], r["perm"], r["denied"], r["abroad"], r["p25"], r["med"], r["p75"], [r[f"q{i}"] for i in range(len(span))]]
    for r in town.iter_rows(named=True):
        profs[r["prof"]]["cities"].append([r["cid"], r["n"], r["med"]])
    used = set(town["cid"])

    # Reparto de sueldos por profesión: 18 barras entre los sueldos bajos y altos habituales.
    for (prof,), g in P.filter(pl.col("pay").is_not_null()).group_by("prof"):
        lo, hi = (int(g["pay"].quantile(q) // 1000) * 1000 for q in (0.02, 0.97))
        step = max(1000, round((hi - lo) / 18 / 1000) * 1000)
        bars = [0] * 18
        for b, n in g.select(((pl.col("pay") - lo) // step).clip(0, 17).cast(pl.Int32).alias("b")).group_by("b").len().iter_rows():
            bars[b] = n
        profs[prof]["pay"] = [lo, step, bars]

    # --- por país de ciudadanía (solo PERM)
    C = A.filter(pl.col("country").is_not_null())
    nation = {c["id"]: {} for c in COUNTRIES}
    for r in C.group_by("country", "prof", "area").agg(pl.len().alias("n"), pl.col("abroad").sum()).sort("country", "prof", "area").iter_rows(named=True):
        nation[r["country"]].setdefault(r["prof"], {"areas": {}, "cities": []})["areas"][r["area"]] = [r["n"], r["abroad"]]
    for r in C.filter((pl.col("area") == "US") & pl.col("cid").is_not_null()).group_by("country", "prof", "cid").len(name="n").sort("country", "prof", "n", "cid", descending=[False, False, True, False]).iter_rows(named=True):
        l = nation[r["country"]][r["prof"]]["cities"]
        if len(l) < 60:
            l.append([r["cid"], r["n"]])
            used.add(r["cid"])
    place = {r["cid"]: [r["label"], r["state"], r["x"], r["y"]] for r in main.filter(pl.col("cid").is_in(list(used))).iter_rows(named=True)}

    # --- empresas por profesión y zona
    F = A.filter(pl.col("firm").is_not_null())
    firm = F.group_by("prof", "area", "firm").agg(
        pl.len().alias("n"), pl.col("lca").sum(), (~pl.col("lca")).sum().alias("perm"), pl.col("abroad").sum(),
        (pl.col("q") < half).sum().alias("y1"), (pl.col("q") >= half).sum().alias("y2"), *quart,
        pl.col("date").max().dt.strftime("%Y-%m").alias("last"), pl.col("cid").mode().min().alias("cid"), pl.col("state").n_unique().alias("states"))
    fcity = F.filter((pl.col("area") == "US") & pl.col("cid").is_not_null()).group_by("prof", "cid", "firm").agg(pl.len().alias("n"), quart[1], pl.col("date").max().dt.strftime("%Y-%m").alias("last"))
    fnation = F.filter(pl.col("country").is_not_null()).group_by("prof", "area", "country", "firm").agg(pl.len().alias("n"), pl.col("abroad").sum())

    # --- a disco
    out.parent.mkdir(parents=True, exist_ok=True)
    out.unlink(missing_ok=True)
    db = sqlite3.connect(out)
    db.executescript("""
      PRAGMA page_size = 8192; PRAGMA journal_mode = OFF; PRAGMA synchronous = OFF;
      CREATE TABLE doc (key TEXT PRIMARY KEY, json TEXT NOT NULL) WITHOUT ROWID;
      CREATE TABLE firm (id INTEGER PRIMARY KEY, name TEXT NOT NULL, find TEXT NOT NULL);
      CREATE TABLE city (id INTEGER PRIMARY KEY, name TEXT NOT NULL, state TEXT NOT NULL, x INTEGER NOT NULL, y INTEGER NOT NULL);
      CREATE TABLE firm_area (prof TEXT, area TEXT, firm INTEGER, n INTEGER, lca INTEGER, perm INTEGER, abroad INTEGER, y1 INTEGER, y2 INTEGER, p25 INTEGER, med INTEGER, p75 INTEGER, last TEXT, city INTEGER, states INTEGER, PRIMARY KEY (prof, area, firm)) WITHOUT ROWID;
      CREATE TABLE firm_city (prof TEXT, city INTEGER, firm INTEGER, n INTEGER, med INTEGER, last TEXT, PRIMARY KEY (prof, city, firm)) WITHOUT ROWID;
      CREATE TABLE firm_country (prof TEXT, country TEXT, area TEXT, firm INTEGER, n INTEGER, abroad INTEGER, PRIMARY KEY (prof, country, area, firm)) WITHOUT ROWID;
    """)
    find = lambda n: re.sub(r"[^a-z0-9]+", " ", n.lower()).strip()
    db.executemany("INSERT INTO firm VALUES (?,?,?)", [(i, n, find(n)) for i, n in names.select("firm", "name").iter_rows()])
    db.executemany("INSERT INTO city VALUES (?,?,?,?,?)", main.select("cid", "label", "state", "x", "y").iter_rows())
    db.executemany(f"INSERT INTO firm_area VALUES ({','.join('?' * 15)})", firm.select("prof", "area", "firm", "n", "lca", "perm", "abroad", "y1", "y2", "p25", "med", "p75", "last", "cid", "states").sort("prof", "area", "firm").iter_rows())
    db.executemany("INSERT INTO firm_city VALUES (?,?,?,?,?,?)", fcity.sort("prof", "cid", "firm").iter_rows())
    db.executemany("INSERT INTO firm_country VALUES (?,?,?,?,?,?)", fnation.select("prof", "country", "area", "firm", "n", "abroad").sort("prof", "country", "area", "firm").iter_rows())
    totals = {
        "read": raw.height, "approved": ok.height, "lca": int(ok["lca"].sum()), "perm": int((~ok["lca"]).sum()),
        "firms": names.height, "cities": main.height,
        "withState": round(ok["state"].is_not_null().mean(), 4), "withPay": round(ok["pay"].is_not_null().mean(), 4),
        "withProf": round(ok["prof"].is_not_null().mean(), 4), "placed": round(ok["cid"].is_not_null().sum() / placed, 4),
    }
    meta = {**meta, "quarters": [f"{y}-Q{q}" for y, q in span], "totals": totals}
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(",", ":"))
    docs = {"meta": meta, "map": {"cities": place, "profs": profs}, **{f"country:{k}": v for k, v in nation.items()}}
    db.executemany("INSERT INTO doc VALUES (?,?)", [(k, dump(v)) for k, v in docs.items()])
    db.commit()
    db.execute("ANALYZE")
    db.execute("VACUUM")
    db.close()
    return meta
