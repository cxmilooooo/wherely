import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';

const file = process.env.WHERELY_DB || path.join(process.cwd(), 'data', 'wherely.sqlite');
let db;

/** Una sola conexión de solo lectura por proceso. */
export function open() {
  db ??= new DatabaseSync(file, { readOnly: true });
  return db;
}

const docs = new Map();
/** Documentos ya armados por el pipeline: "meta", "map" y "country:XX". */
export function doc(key) {
  if (!docs.has(key)) docs.set(key, open().prepare('SELECT json FROM doc WHERE key = ?').get(key)?.json ?? null);
  return docs.get(key);
}
