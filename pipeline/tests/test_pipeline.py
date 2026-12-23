import json
import sqlite3
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import polars as pl

import build
import geo
import sources
from sources import Source


def page(*names):
    return "".join(f'<a href="/media/{n}">x</a>' for n in names)


class Sources(unittest.TestCase):
    def test_lee_la_pagina_y_tolera_el_error_de_tecleo(self):
        s = sources.parse(page("LCA_Dislclosure_Data_FY2026_Q1.xlsx", "PERM_Disclosure_Data_FY2026_Q4.xlsx", "LCA_Worksites_FY2026_Q4.xlsx", "PERM_Disclosure_Data_New_Form_FY2024_Q4.xlsx"))
        self.assertEqual([(x.program, x.year, x.quarter) for x in s], [("LCA", 2026, 1), ("PERM", 2026, 4)])
        self.assertEqual(s[0].url, "https://www.dol.gov/media/LCA_Dislclosure_Data_FY2026_Q1.xlsx")

    def listed(self, last=(2026, 4)):
        out = []
        for y in (2024, 2025, 2026, 2027):
            for q in (1, 2, 3, 4):
                if (y, q) <= last:
                    out += [Source("LCA", y, q, f"/L{y}{q}.xlsx"), Source("PERM", y, q, f"/P{y}{q}.xlsx")]
        return out

    def test_dos_anos_completos(self):
        s = self.listed()
        span = sources.window(s)
        self.assertEqual((span[0], span[-1]), ((2025, 1), (2026, 4)))
        self.assertEqual([x.name for x in sources.select(s, span) if x.program == "PERM"], ["P20254.xlsx", "P20264.xlsx"])

    def test_a_mitad_de_ano_sigue_cubriendo_dos_anos(self):
        s = self.listed((2027, 1))
        span = sources.window(s)
        self.assertEqual((span[0], span[-1], len(span)), ((2025, 2), (2027, 1), 8))
        self.assertEqual([x.year for x in sources.select(s, span) if x.program == "PERM"], [2025, 2026, 2027])

    def test_avisa_si_falta_un_trimestre(self):
        s = [x for x in self.listed() if (x.program, x.year, x.quarter) != ("LCA", 2025, 3)]
        with self.assertRaises(RuntimeError):
            sources.select(s, sources.window(s))


class Names(unittest.TestCase):
    def test_nombres(self):
        for a, b in {"BANK OF AMERICA N.A.": "Bank of America N.A.", "Google LLC": "Google LLC", "TATA CONSULTANCY SERVICES LIMITED": "Tata Consultancy Services Limited", "IBM CORPORATION": "IBM Corporation", "DELOITTE & TOUCHE LLP": "Deloitte & Touche LLP", "MCDONALD'S CORP": "Mcdonald's Corp"}.items():
            self.assertEqual(build.clean_name(a), b)

    def test_ciudades(self):
        for city, st in (("NEW YORK CITY", "NY"), ("St. Louis", "MO"), ("Boise", "ID"), ("Edison Township", "NJ"), ("Research Triangle Park", "NC"), ("Honolulu", "HI")):
            self.assertIsNotNone(geo.locate(city, st), city)
        self.assertIsNone(geo.locate("Ciudad Inventada", "TX"))
        x, y = geo.locate("Seattle", "WA")
        self.assertLess(abs(x - 98) + abs(y - 47), 10)

    def test_cada_profesion_tiene_codigos_unicos(self):
        codes = [c for c, _ in build.soc_table()]
        self.assertEqual(len(codes), len(set(codes)))


class Build(unittest.TestCase):
    def test_arma_la_base(self):
        L = dict(status="Certified", date="2025-01-10 00:00:00", visa="H-1B", soc="15-1252.00", soc_title="x", people="1", employer="ACME INC", fein="1", naics="5", city="Austin", state="TX", wage="100000", unit="Year", program="LCA", year=2025)
        P = dict(status="Certified - Expired", date="2026-05-01 00:00:00", soc="35-2014.00", soc_title="x", employer="Acme Inc", fein="1", naics="7", city="Miami", state="FL", wage="$20.00", unit="Hour", country="COLOMBIA", admission="Not in USA", household="N", program="PERM", year=2026)
        rows = [
            {**L, "case": "a"},
            {**L, "case": "b", "soc": "15-1299.09"},
            {**L, "case": "c"}, {**L, "case": "c", "status": "Certified - Withdrawn", "date": "2025-06-01 00:00:00"},  # retirada después
            {**L, "case": "d", "status": "Denied"},
            {**L, "case": "e", "wage": "9000000"},  # error de tecleo: cuenta, pero sin sueldo
            {**L, "case": "f", "date": "2023-01-01 00:00:00"},  # fuera de la ventana
            {**P, "case": "g"},
            {**P, "case": "h", "fein": "2", "employer": "Juana Pérez", "naics": "814110"},  # un hogar, no una empresa
        ]
        with tempfile.TemporaryDirectory() as d:
            f = Path(d) / "x.parquet"
            pl.DataFrame(rows, infer_schema_length=None).write_parquet(f)
            out = Path(d) / "w.sqlite"
            span = [(2025, q) for q in (1, 2, 3, 4)] + [(2026, q) for q in (1, 2, 3, 4)]
            meta = build.build([f], span, out, {"built": "hoy"})
            db = sqlite3.connect(out)
            doc = lambda k: json.loads(db.execute("SELECT json FROM doc WHERE key = ?", (k,)).fetchone()[0])
            m = doc("map")["profs"]
            self.assertEqual((meta["totals"]["lca"], meta["totals"]["perm"]), (3, 2))
            self.assertEqual(m["todas"]["areas"]["US"][0], 5)
            self.assertEqual(m["software"]["areas"]["TX"][0], 2)
            self.assertEqual(m["gestion"]["areas"]["TX"][0], 1)  # gana el código más específico
            self.assertEqual(m["software"]["areas"]["TX"][6], 100000)
            self.assertEqual(m["cocina"]["areas"]["sur"][6], 41600)
            self.assertEqual(doc("country:CO")["cocina"]["areas"]["US"], [2, 2])
            self.assertEqual([r[0] for r in db.execute("SELECT name FROM firm")], ["Acme Inc"])
            db.close()


if __name__ == "__main__":
    unittest.main()
