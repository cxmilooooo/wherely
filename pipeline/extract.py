"""Pasa cada Excel del DOL a una tabla pequeña con solo las columnas que se usan.

Los archivos traen nombres, correos y teléfonos de contactos y abogados. Aquí no
se leen: solo pasan las columnas de la lista.
"""
from __future__ import annotations

from pathlib import Path

import fastexcel
import polars as pl

LCA = {
    "CASE_NUMBER": "case", "CASE_STATUS": "status", "DECISION_DATE": "date", "VISA_CLASS": "visa",
    "SOC_CODE": "soc", "SOC_TITLE": "soc_title", "TOTAL_WORKER_POSITIONS": "people",
    "EMPLOYER_NAME": "employer", "EMPLOYER_FEIN": "fein", "NAICS_CODE": "naics",
    "WORKSITE_CITY": "city", "WORKSITE_STATE": "state",
    "WAGE_RATE_OF_PAY_FROM": "wage", "WAGE_UNIT_OF_PAY": "unit",
}
PERM = {
    "CASE_NUMBER": "case", "CASE_STATUS": "status", "DECISION_DATE": "date",
    "PWD_SOC_CODE": "soc", "PWD_SOC_TITLE": "soc_title",
    "EMP_BUSINESS_NAME": "employer", "EMP_FEIN": "fein", "EMP_NAICS": "naics",
    "PRIMARY_WORKSITE_CITY": "city", "PRIMARY_WORKSITE_STATE": "state",
    "JOB_OPP_WAGE_FROM": "wage", "JOB_OPP_WAGE_PER": "unit",
    "COUNTRY_OF_CITIZENSHIP": "country", "CLASS_OF_ADMISSION": "admission",
    "OTHER_REQ_IS_LIVEIN_HOUSEHOLD": "household",
}


def extract(xlsx: Path, program: str, year: int, out: Path) -> Path:
    path = out / f"{xlsx.stem}.parquet"
    if path.exists():
        return path
    cols = LCA if program == "LCA" else PERM
    book = fastexcel.read_excel(xlsx)
    head = book.load_sheet(0, n_rows=0).to_polars().columns
    missing = [c for c in cols if c not in head]
    if missing:
        raise RuntimeError(f"{xlsx.name}: el DOL cambió las columnas, faltan {missing}")
    df = book.load_sheet(0, use_columns=list(cols), dtypes={c: "string" for c in cols}).to_polars()
    df = df.rename(cols).with_columns(pl.lit(year).cast(pl.Int16).alias("year"), pl.lit(program).alias("program"))
    out.mkdir(parents=True, exist_ok=True)
    df.write_parquet(path)
    return path
