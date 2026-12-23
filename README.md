# Wherely

Un mapa que muestra qué empresas de Estados Unidos patrocinan visas de trabajo, según tu profesión, tu país y la zona donde quieras vivir. Usa datos oficiales de los últimos dos años.

- 1,34 millones de solicitudes aprobadas (visas H-1B y green cards)
- 122.000 empresas y 9.800 ciudades
- 35 profesiones y 20 países

## Abrirlo en tu computador

Necesitas [Node](https://nodejs.org) 22.13 o más nuevo.

```bash
git clone https://github.com/cxmilooooo/wherely
cd wherely
npm install
npm run dev
```

Abre <http://localhost:3000>. La primera vez descarga la base (unos 30 MB).

Para probarlo igual que en producción: `npm run local`.

## De dónde salen los datos

| Fuente | Qué aporta |
| --- | --- |
| [LCA, Departamento de Trabajo](https://www.dol.gov/agencies/eta/foreign-labor/performance) | Solicitudes H-1B, H-1B1 y E-3: empresa, puesto, ciudad y sueldo |
| [PERM, Departamento de Trabajo](https://www.dol.gov/agencies/eta/foreign-labor/performance) | Green cards por trabajo: lo mismo, más la ciudadanía de la persona |
| [Gazetteer, Oficina del Censo](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html) | Dónde queda cada ciudad |

Los archivos originales traen nombres, correos y teléfonos de contactos. El programa no lee esas columnas, y deja fuera de la lista de empresas a los hogares que contratan a título personal.

La app explica cómo se cuentan las cifras en `/datos`.

## Se actualiza solo

El flujo [Datos](.github/workflows/datos.yml) revisa la página del Departamento de Trabajo cada lunes. Si hay archivos nuevos o corregidos:

1. Los descarga y arma la base con los últimos ocho trimestres.
2. Comprueba que las cifras sean razonables. Si algo no cuadra, se detiene y deja la base anterior.
3. Guarda la base como release y actualiza `data/version.json`.

Ese último cambio hace que el hosting vuelva a publicar la web con los datos nuevos. El Departamento de Trabajo suele publicar cada tres meses.

Para rehacerla a mano: pestaña Actions, flujo Datos, "Run workflow". O en tu computador, con Python 3.11 o más nuevo:

```bash
pip install -r pipeline/requirements.txt
python pipeline/run.py --force
```

## Cómo está organizado

```
app/          páginas y API (Next.js)
components/   la interfaz: el mapa y sus paneles
lib/          consultas a la base y datos del mapa
config/       profesiones, países, estados y regiones
pipeline/     descarga y procesa los archivos oficiales (Python)
data/         version.json dice qué base usar; la base no va en git
design/       el boceto original
docs/         la API
```

Para agregar una profesión, edita `config/professions.json` con sus [códigos SOC](https://www.bls.gov/soc/) y ponle un ícono en `lib/icons.js`. Al subir el cambio, la base se rehace sola.

La API está en [docs/API.md](docs/API.md).

## Publicarlo

Está hecho para [Vercel](https://vercel.com/new): importas este repo y no hay que configurar nada. Cada cambio en `main`, también los de datos, se publica solo.

## Pruebas

```bash
npm test                                      # API contra la base real
python -m unittest discover -s pipeline/tests # programa de datos
```

## Créditos

Datos del gobierno de Estados Unidos, de dominio público. Íconos [Solar](https://www.figma.com/community/file/1166831539721848736), de 480 Design, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Banderas [circle-flags](https://github.com/HatScripts/circle-flags), con licencia MIT. Wherely no tiene relación con el gobierno de Estados Unidos y no da asesoría legal.
