import professions from '../config/professions.json' with { type: 'json' };
import countries from '../config/countries.json' with { type: 'json' };
import map from '../config/map.json' with { type: 'json' };
import { open } from './db.js';

const PROFS = new Set(['todas', ...professions.areas.flatMap((a) => a.profs.map((p) => p.id))]);
const COUNTRIES = new Set(countries.map((c) => c.id));
const AREAS = new Set(['US', ...Object.keys(map.regions), ...Object.keys(map.states)]);
export const SORTS = ['n', 'pay', 'country'];

export class BadRequest extends Error {}

const pick = (value, set, name, fallback) => {
  if (value === null || value === undefined || value === '') return fallback;
  if (!set.has(value)) throw new BadRequest(`Valor desconocido en "${name}": ${value}`);
  return value;
};
const int = (value, name, min, max, fallback) => {
  if (value === null || value === undefined || value === '') return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) throw new BadRequest(`"${name}" debe ser un entero entre ${min} y ${max}`);
  return n;
};
/** Mismo trato que el pipeline le da a los nombres: minúsculas y sin signos. */
export const simplify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function parse(params) {
  const country = pick(params.get('country'), COUNTRIES, 'country', null);
  const sort = pick(params.get('sort'), new Set(SORTS), 'sort', 'n');
  if (sort === 'country' && !country) throw new BadRequest('Para ordenar por país hace falta "country"');
  return {
    prof: pick(params.get('prof'), PROFS, 'prof', 'todas'),
    area: pick(params.get('area'), AREAS, 'area', 'US'),
    city: int(params.get('city'), 'city', 1, 1e7, null),
    country, sort,
    min: int(params.get('min'), 'min', 0, 2e6, 0),
    q: simplify((params.get('q') || '').slice(0, 80)),
    limit: int(params.get('limit'), 'limit', 1, 100, 20),
    offset: int(params.get('offset'), 'offset', 0, 1e5, 0),
  };
}

function run(o) {
  const args = [], where = ['a.prof = ?', 'a.area = ?'];
  let from = 'firm_area a JOIN firm f ON f.id = a.firm LEFT JOIN city c ON c.id = a.city';
  let n = 'a.n', med = 'a.med', last = 'a.last';
  if (o.city) {
    from += ' JOIN firm_city t ON t.prof = a.prof AND t.city = ? AND t.firm = a.firm';
    args.push(o.city);
    [n, med, last] = ['t.n', 't.med', 't.last'];
  }
  if (o.country) {
    from += `${o.sort === 'country' ? '' : ' LEFT'} JOIN firm_country m ON m.prof = a.prof AND m.country = ? AND m.area = a.area AND m.firm = a.firm`;
    args.push(o.country);
  }
  args.push(o.prof, o.area);
  if (o.min) { where.push(`${med} >= ?`); args.push(o.min); }
  if (o.q) { where.push("(' ' || f.find) LIKE ?"); args.push(`% ${o.q}%`); }
  // Con uno o dos casos el sueldo dice poco: esas empresas van después.
  const order = { n: `${n} DESC, f.name`, pay: `(${n} >= 3) DESC, ${med} DESC, f.name`, country: 'm.n DESC, a.n DESC, f.name' }[o.sort];
  const sql = `FROM ${from} WHERE ${where.join(' AND ')}`;
  const db = open();
  const total = db.prepare(`SELECT count(*) AS k ${sql}`).get(...args).k;
  const rows = db.prepare(`SELECT f.id, f.name, ${n} AS n, a.lca, a.perm, a.abroad, a.y1, a.y2, a.p25, ${med} AS med, a.p75, ${last} AS last, a.states,
    c.id AS cid, c.name AS cname, c.state AS cstate, c.x, c.y${o.country ? ', coalesce(m.n, 0) AS mine, coalesce(m.abroad, 0) AS mineAbroad' : ''}
    ${sql} ORDER BY ${order} LIMIT ? OFFSET ?`).all(...args, o.limit, o.offset);
  return {
    total,
    rows: rows.map(({ cid, cname, cstate, x, y, ...r }) => ({ ...r, city: cid ? { id: cid, name: cname, state: cstate, x, y } : null })),
  };
}

export function firms(o) {
  const out = run(o);
  // Si la empresa existe pero no en esa profesión, se responde con todas.
  if (o.q && !out.total && o.prof !== 'todas') {
    const wide = run({ ...o, prof: 'todas', city: null });
    if (wide.total) return { scope: 'todas', ...wide };
  }
  return { scope: o.prof, ...out };
}
