// Trae la base de datos que corresponde a data/version.json. Si ya está, no hace nada.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`Wherely necesita Node 22.13 o más nuevo y tienes ${process.version}. Instálalo desde https://nodejs.org`);
  process.exit(1);
}
const at = (f) => new URL(`../data/${f}`, import.meta.url);
if (process.env.WHERELY_DB) process.exit(0);
if (!existsSync(at('version.json'))) {
  if (existsSync(at('wherely.sqlite'))) process.exit(0);
  console.error('Falta data/version.json. Corre el flujo "Datos" en GitHub Actions o: python pipeline/run.py');
  process.exit(1);
}
const { url, sha256 } = JSON.parse(readFileSync(at('version.json'), 'utf8'));
const mark = at('.installed');
if (existsSync(at('wherely.sqlite')) && existsSync(mark) && readFileSync(mark, 'utf8') === sha256) process.exit(0);

console.log('Descargando los datos oficiales (unos 30 MB)...');
try {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`respuesta ${r.status}`);
  const packed = Buffer.from(await r.arrayBuffer());
  if (createHash('sha256').update(packed).digest('hex') !== sha256) throw new Error('el archivo llegó incompleto o cambiado');
  writeFileSync(at('wherely.tmp'), gunzipSync(packed));
  renameSync(at('wherely.tmp'), at('wherely.sqlite'));
  writeFileSync(mark, sha256);
  console.log('Datos listos.');
} catch (e) {
  if (existsSync(at('wherely.sqlite'))) console.warn(`No se pudo actualizar la base (${e.message}). Sigo con la que ya tienes.`);
  else { console.error(`No se pudo descargar la base: ${e.message}`); process.exit(1); }
}
