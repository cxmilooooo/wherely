# API

Todas las rutas son `GET`, devuelven JSON y se pueden usar desde cualquier sitio. Las respuestas llevan `ETag` y cambian solo cuando hay datos nuevos.

## `/api/v1/firms`

Empresas que patrocinaron, con filtros.

| Parámetro | Valores | Si no lo pones |
| --- | --- | --- |
| `prof` | un id de `config/professions.json` | `todas` |
| `area` | `US`, un estado (`TX`) o una región (`oeste`, `sur`, `medio`, `noreste`) | `US` |
| `city` | id de ciudad, de `/map`; va junto con el estado en `area` | todas |
| `country` | un id de `config/countries.json` (`CO`) | todos |
| `min` | sueldo típico mínimo al año, en dólares | 0 |
| `q` | nombre de la empresa, o el comienzo de una de sus palabras | |
| `sort` | `n` (más solicitudes), `pay` (mejor sueldo), `country` (más gente de ese país) | `n` |
| `limit`, `offset` | hasta 100 por página | 20 y 0 |

```bash
curl "http://localhost:3000/api/v1/firms?prof=software&area=TX&country=CO&limit=2"
```

```json
{
  "scope": "software",
  "total": 9468,
  "rows": [{
    "id": 1, "name": "…",
    "n": 1617, "lca": 1601, "perm": 16, "abroad": 0,
    "y1": 752, "y2": 865,
    "p25": 132300, "med": 154400, "p75": 172600,
    "last": "2026-09", "states": 1,
    "mine": 0, "mineAbroad": 0,
    "city": { "id": 2, "name": "Austin", "state": "TX", "x": 465, "y": 497 }
  }]
}
```

- `n`: solicitudes aprobadas en dos años. `lca` son H-1B, H-1B1 y E-3; `perm`, green cards.
- `y1` y `y2`: las del primer y el segundo año.
- `abroad`: green cards para personas que estaban fuera de EE. UU.
- `mine` y `mineAbroad`: lo mismo, solo para la ciudadanía de `country`.
- `p25`, `med`, `p75`: sueldo al año.
- `states`: en cuántos estados patrocinó.
- `scope`: vale `todas` cuando buscaste una empresa que no patrocinó en esa profesión pero sí en otras.

Con `city`, los campos `n`, `med` y `last` son de esa ciudad; los demás siguen siendo del estado.

Un parámetro inválido responde `400` con `{ "error": "…" }`.

## `/api/v1/map`

Cifras por profesión para pintar el mapa.

- `cities`: `id → [nombre, estado, x, y]`
- `profs[prof].areas[zona]`: `[n, lca, perm, perm negadas, desde fuera, p25, mediana, p75, [n por trimestre]]`
- `profs[prof].cities`: `[[id, n, mediana], …]`, de mayor a menor
- `profs[prof].pay`: `[sueldo inicial, ancho de barra, [casos por barra]]`

## `/api/v1/country/{id}`

Green cards por ciudadanía: `[prof].areas[zona] = [n, desde fuera]` y `[prof].cities = [[id, n], …]`.

## `/api/v1/meta`

Fecha de la base, trimestres fiscales que cubre y totales.
