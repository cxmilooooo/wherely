import professions from '../config/professions.json';
import countries from '../config/countries.json';
import mapConfig from '../config/map.json';

export const AREAS = professions.areas;
export const COUNTRIES = countries;
export const PROFS = { todas: { id: 'todas', label: 'Todas las profesiones', area: 'tec' } };
AREAS.forEach((a) => a.profs.forEach((p) => { PROFS[p.id] = { ...p, area: a.id }; }));
export const REGIONS = [
  { id: 'todo', label: 'Me da igual' }, { id: 'oeste', label: 'El oeste' }, { id: 'sur', label: 'El sur' },
  { id: 'medio', label: 'El medio oeste' }, { id: 'noreste', label: 'El noreste' },
];
const IN = Object.fromEntries(Object.entries(mapConfig.regions).map(([k, l]) => [k, new Set(l)]));
export const inRegion = (region, id) => region === 'todo' || IN[region].has(id);

const SPANISH = { 'New York': 'Nueva York', 'Los Angeles': 'Los Ángeles', Philadelphia: 'Filadelfia', Minneapolis: 'Mineápolis', Indianapolis: 'Indianápolis', 'New Orleans': 'Nueva Orleans', 'St. Louis': 'San Luis', 'Saint Louis': 'San Luis' };
export const cityName = (n) => SPANISH[n] || n;

const NONE = { n: 0, lca: 0, perm: 0, denied: 0, abroad: 0, p25: null, pay: null, p75: null, q: [0, 0, 0, 0, 0, 0, 0, 0], up: null, mine: 0, mineAbroad: 0 };
/** Cambio entre los dos años. Con menos de 20 casos el porcentaje no dice nada. */
export const growth = (q) => {
  const half = q.length / 2, a = q.slice(0, half).reduce((x, y) => x + y, 0), b = q.slice(half).reduce((x, y) => x + y, 0);
  return a >= 20 ? Math.round((b / a - 1) * 100) : null;
};

/** Datos del mapa, ya descargados, listos para consultar en cada cuadro. */
export class Atlas {
  constructor(base = '/api/v1') {
    this.base = base;
    this.ready = false;
    this.version = 0;
    this.nations = {};
    this.memo = new Map();
  }
  async get(path, signal) {
    const r = await fetch(this.base + path, { signal });
    if (!r.ok) throw new Error(`${path}: ${r.status}`);
    return r.json();
  }
  async load() {
    const [meta, map] = await Promise.all([this.get('/meta'), this.get('/map')]);
    this.meta = meta;
    this.map = map;
    this.memo.clear();
    this.ready = true;
    this.version++;
  }
  async nation(id) {
    if (id === 'otro' || this.nations[id]) return false;
    this.nations[id] = await this.get(`/country/${id}`);
    this.memo.clear();
    this.version++;
    return true;
  }
  once(key, make) {
    if (!this.memo.has(key)) this.memo.set(key, make());
    return this.memo.get(key);
  }
  /** "a:salud" junta todas las profesiones de un área. */
  ids(prof) { return prof.startsWith('a:') ? AREAS.find((a) => a.id === prof.slice(2)).profs.map((p) => p.id) : [prof]; }

  /** Cifras de un estado ("TX"), una región ("sur") o todo el país ("US"). */
  stat(prof, country, area) {
    if (!this.ready) return NONE;
    return this.once(`s|${prof}|${country}|${area}`, () => {
      const rows = this.ids(prof).map((id) => this.map.profs[id]?.areas[area]).filter(Boolean);
      const own = this.ids(prof).map((id) => this.nations[country]?.[id]?.areas[area]).filter(Boolean);
      if (!rows.length) return NONE;
      const sum = (i) => rows.reduce((t, r) => t + r[i], 0), n = sum(0);
      const mean = (i) => { const l = rows.filter((r) => r[i]); const w = l.reduce((t, r) => t + r[0], 0); return w ? l.reduce((t, r) => t + r[i] * r[0], 0) / w : null; };
      const q = rows[0][8].map((_, i) => rows.reduce((t, r) => t + r[8][i], 0));
      return { n, lca: sum(1), perm: sum(2), denied: sum(3), abroad: sum(4), p25: mean(5), pay: mean(6), p75: mean(7), q, up: growth(q), mine: own.reduce((t, r) => t + r[0], 0), mineAbroad: own.reduce((t, r) => t + r[1], 0) };
    });
  }
  city(id) {
    const c = this.map?.cities[id];
    return c ? { cid: +id, name: cityName(c[0]), id: c[1], x: c[2], y: c[3] } : null;
  }
  /** Ciudades de mayor a menor. Con país, cuenta solo a esa ciudadanía. */
  cities(prof, country = null) {
    if (!this.ready) return [];
    return this.once(`c|${prof}|${country}`, () => {
      const out = new Map();
      this.ids(prof).forEach((id) => ((country ? this.nations[country]?.[id] : this.map.profs[id])?.cities || []).forEach(([cid, n, pay]) => {
        const o = out.get(cid) || { ...this.city(cid), n: 0, w: 0 };
        o.n += n; o.w += n * (pay || 0);
        out.set(cid, o);
      }));
      return [...out.values()].map((c) => ({ ...c, pay: c.w / c.n })).sort((a, b) => b.n - a.n);
    });
  }
  /** Qué tan cargado va cada punto: suma de las ciudades cercanas, de 0 a 1. */
  heat(dots, prof, country = null) {
    return this.once(`h|${prof}|${country}`, () => {
      const list = this.cities(prof, country), out = new Float32Array(dots.length);
      dots.forEach((d, i) => { let v = 0; for (const c of list) { const g = (d.x - c.x) ** 2 + (d.y - c.y) ** 2; if (g < 2600) v += c.n * Math.exp(-g / 300); } out[i] = v; });
      // Unas pocas ciudades se llevan casi todo: la escala se apoya en el cuarto foco, no en el primero.
      const peaks = [];
      for (const c of list) { if (peaks.length > 3) break; if (peaks.every((p) => Math.hypot(p.x - c.x, p.y - c.y) > 60)) peaks.push(c); }
      const top = peaks.map((p) => { let m = 0; dots.forEach((d, i) => { if (Math.hypot(d.x - p.x, d.y - p.y) < 14) m = Math.max(m, out[i]); }); return m; }).sort((a, b) => b - a);
      const ref = top[top.length - 1] || 1;
      return out.map((v) => Math.min(1, v / ref) ** 0.5);
    });
  }
  pays(prof) { return this.map?.profs[prof]?.pay || [30000, 10000, Array(18).fill(0)]; }
  firms(query, signal) {
    const p = new URLSearchParams(Object.entries(query).filter(([, v]) => v || v === 0));
    return this.get(`/firms?${p}`, signal);
  }
}
