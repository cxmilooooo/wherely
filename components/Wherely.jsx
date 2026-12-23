'use client';

import { Component } from 'react';
import Link from 'next/link';
import { AREAS, Atlas, COUNTRIES, cityName, PROFS, REGIONS, inRegion } from '../lib/atlas.js';
import { DOTS, GEO, GRID } from '../lib/grid.js';
import { ICON } from '../lib/icons.js';
import { Dock } from './parts/Dock.jsx';
import { Finale } from './parts/Finale.jsx';
import { Header } from './parts/Header.jsx';
import { Intro } from './parts/Intro.jsx';
import { Menu } from './parts/Menu.jsx';
import { Panels } from './parts/Panels.jsx';
import { Quiz } from './parts/Quiz.jsx';
import { Icon } from './ui.jsx';

const RAMP_L = [[-0.1, '#D8DEEA'], [0, '#B4BFD4'], [0.14, '#A9B9F0'], [0.35, '#7C97FA'], [0.55, '#3F5FE8'], [0.8, '#1A33AB'], [0.899, '#1A33AB'], [0.9, '#F2502C'], [1.1, '#F2502C']];
const RAMP_D = [[-0.1, '#1C2740'], [0, '#2E3D60'], [0.14, '#3D549E'], [0.35, '#5B7AF5'], [0.55, '#8FA8FF'], [0.8, '#DDE5FF'], [0.899, '#EEF2FF'], [0.9, '#FFB35C'], [1.1, '#FFC98A']];
const lut = (stops) => Array.from({ length: 121 }, (_, n) => {
  const v = n / 100 - 0.1;
  let i = 0;
  while (i < stops.length - 2 && v >= stops[i + 1][0]) i++;
  const [a, ca] = stops[i], [b, cb] = stops[i + 1], t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  const ch = (h, o) => parseInt(h.slice(1 + o * 2, 3 + o * 2), 16);
  return 'rgb(' + [0, 1, 2].map((o) => Math.round(ch(ca, o) + (ch(cb, o) - ch(ca, o)) * t)).join(',') + ')';
});
const LUTS = { light: lut(RAMP_L), dark: lut(RAMP_D) };
const THEME = {
  light: { scheme: 'light', glass: 'rgba(255,255,255,0.58)', soft2: '0 8px 30px rgba(16,25,43,0.08)', pop: 'rgba(255,255,255,0.9)', bg: '#F4F6FB', ink: '#10192B', sub: '#4E5B74', card: 'rgba(255,255,255,0.8)', solid: 'rgba(255,255,255,0.95)', soft: 'rgba(16,25,43,0.06)', acc: '#1535B8', accInk: '#FFFFFF', line: 'rgba(16,25,43,0.12)', tint: '#DFE7FD', hot: '#F2502C', bar: '#3F5FE8', mute: '#C4D1FF', grip: 'rgba(16,25,43,0.2)', ghost: 'rgba(21,53,184,0.12)', shadow: '0 14px 44px rgba(16,25,43,0.12)', tipBg: '#10192B', tipInk: '#FFFFFF', edge: '#A9B5CC' },
  dark: { scheme: 'dark', glass: 'rgba(25,34,56,0.55)', soft2: '0 10px 34px rgba(0,0,0,0.35)', pop: 'rgba(25,34,56,0.93)', bg: '#0A101E', ink: '#F1F4FB', sub: '#A9B4CB', card: 'rgba(25,34,56,0.8)', solid: 'rgba(22,30,50,0.96)', soft: 'rgba(255,255,255,0.09)', acc: '#A9BBFB', accInk: '#0A101E', line: 'rgba(255,255,255,0.14)', tint: '#1B2A50', hot: '#FFB35C', bar: '#7C97FA', mute: '#3D549E', grip: 'rgba(255,255,255,0.28)', ghost: 'rgba(157,177,248,0.16)', shadow: '0 18px 50px rgba(0,0,0,0.45)', tipBg: '#F1F4FB', tipInk: '#0A101E', edge: '#40527F' }
};
const MARK = [[6.0, 28.2, 3.99], [12.9, 43.5, 4.23], [19.9, 58.9, 4.48], [26.8, 74.2, 4.72], [33.8, 63.5, 4.97], [40.8, 52.7, 5.22], [47.7, 42.0, 5.46], [54.7, 52.7, 5.71], [61.6, 63.5, 5.95], [68.6, 74.2, 6.20], [75.5, 58.9, 6.44], [82.5, 43.5, 6.69], [89.4, 28.2, 8.57]];
const WORD = [['w', -0.0465], ['h', -0.075], ['e', -0.079], ['r', -0.0521], ['e', -0.079], ['l', -0.093], ['y', 0]];
const METRICS = { sol: 'Solicitudes', pay: 'Sueldo', up: 'Crecimiento' };
const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const money = (v) => (v > 0 ? '$' + num(Math.round(v / 1000)) + '.000' : '–');
const pct = (v) => (v === null ? '–' : (v > 0 ? '+' : '') + v + '%');
const NAMES = Object.fromEntries(COUNTRIES.map((x) => [x.id, x.label]));
const flag = (id) => (id === 'otro' ? 'linear-gradient(#C4D1FF, #C4D1FF)' : 'center / cover url(/flags/' + id.toLowerCase() + '.svg)');
const QUESTIONS = ['¿A qué te dedicas?', '¿Cuál se parece más a tu trabajo?', '¿De qué país eres?', '¿Dónde te gustaría vivir?'];
const zoneName = (r) => (r === 'todo' ? 'Todo el país' : REGIONS.find((q) => q.id === r).label);
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const when = (d) => (d ? MONTHS[+d.slice(5) - 1] + ' ' + d.slice(0, 4) : '–');
const DOTS3 = [{ d: 'M3 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', r: 'nonzero', o: 1 }, { d: 'M10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', r: 'nonzero', o: 1 }, { d: 'M17 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', r: 'nonzero', o: 1 }];
const EXTRA = ['sueldo', 'guardadas'];
const FIT = ['resumen', 'sueldo', 'comparar', 'ciudades'];
const PANELS = [
  { id: 'resumen', title: 'Resumen', h: 446 },
  { id: 'empresas', title: 'Empresas', h: 470 },
  { id: 'ciudades', title: 'Ciudades', h: 366 },
  { id: 'sueldo', title: 'Sueldo mínimo', dock: 'Sueldo', h: 248 },
  { id: 'comparar', title: 'Comparar', h: 452 },
  { id: 'guardadas', title: 'Guardadas', h: 290 }
];
const LOOKUP = {};
DOTS.forEach((d) => { LOOKUP[d.r + ',' + d.c] = d.id; });
const BOX = {};
DOTS.forEach((d) => { const b = BOX[d.id] || (BOX[d.id] = [1e4, 1e4, -1e4, -1e4, 0, 0, 0]); b[0] = Math.min(b[0], d.x); b[1] = Math.min(b[1], d.y); b[2] = Math.max(b[2], d.x); b[3] = Math.max(b[3], d.y); b[4] += d.x; b[5] += d.y; b[6]++; });
const IDX = {};
GRID.forEach((s, i) => { IDX[s.id] = i; });
const PHONE = 760; // por debajo de este ancho: un panel a la vez, abajo
const COL = 344, HEAD = 52, GAP = 12, TOP = 78, EDGE = 16;
// de donde sale el vuelo de cada pais, en la escala del mapa
const FROM = { MX: 330, GT: 590, SV: 610, HN: 640, NI: 650, CR: 670, PA: 700, CU: 800, DO: 880, CO: 790, VE: 880, EC: 720, PE: 760, BO: 900, CL: 850, AR: 930, PY: 940, UY: 960, BR: 1040, ES: 1180, otro: 660 };
const clamp = (a, v, b) => Math.max(a, Math.min(b, v));
const slow = (id) => 'transform 0.55s cubic-bezier(0.32, 0.72, 0, 1), width 0.55s cubic-bezier(0.32, 0.72, 0, 1), height 0.55s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.3s, visibility 0.55s, background 0.5s';
export default class Wherely extends Component {
  constructor(props) {
    super(props);
    this.atlas = props.atlas || new Atlas();
    this.state = { step: 0, area: 'tec', prof: 'todas', country: 'otro', region: 'todo', touched: {}, chosen: null, peek: null,
      st: null, city: null, open: null, saved: [], sort: 'n', q: '', firms: { key: null, rows: [], total: 0, scope: null, busy: false }, data: 0, fail: false, metric: 'sol', min: 0, cmpA: 'TX', cmpB: 'CA', hover: null, hl: null, zoomed: false,
      dark: false, w: 1440, h: 860, lay: this.fresh(), drag: null, hint: true, auto: 0, bar: null, dockOn: null, askOn: false, menu: null, menuOpen: false, menuOn: -1, warm: null, rowOn: null, finale: false, intro: 1 };
    this.pts = new Map();
    this.view = null;
    this.manual = false;
    this.font = 'system-ui, sans-serif';
    this.rootRef = (el) => { this.root = el; if (el) this.font = getComputedStyle(el).fontFamily; };
    this.mapRef = (el) => this.bind(el);
    this.tipRef = (el) => { this.tipEl = el; };
  }
  fresh() {
    const l = {};
    PANELS.forEach((p, i) => { l[p.id] = { open: false, side: i % 2 ? 'left' : 'right', ord: i, x: 480, y: 200, w: COL, h: p.h, z: 10 + i }; });
    l.cols = { left: COL, right: COL };
    l.resumen.open = true;
    return l;
  }
  still() { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  // entrada: puntos, punto naranja, palabra; un clic o una tecla la salta
  open() {
    clearTimeout(this.i1); clearTimeout(this.i2);
    if (!this.state.intro || this.gone) return;
    if (!this.atlas.ready) { this.due = true; return; }
    this.from = new Float32Array(DOTS.length).fill(-0.1);
    this.t0 = this.still() ? -1e5 : performance.now() + 120;
    this.setState({ intro: 0 });
  }
  load() {
    this.setState({ fail: false });
    this.atlas.load().then(() => { if (this.gone) return; this.setState({ data: this.atlas.version }); if (this.due) this.open(); }).catch(() => { if (!this.gone) this.setState({ fail: true }); });
  }
  nation(id) { this.atlas.nation(id).then((ok) => { if (ok && !this.gone) this.setState({ data: this.atlas.version }); }).catch(() => {}); }
  // el enlace guarda lo elegido, para compartirlo o volver
  link() {
    const S = this.state;
    if (S.step < 4 || S.finale) return;
    const p = new URLSearchParams();
    if (S.prof !== 'todas') p.set('profesion', S.prof);
    if (S.country !== 'otro') p.set('pais', S.country);
    if (S.region !== 'todo') p.set('zona', S.region);
    if (S.st) p.set('estado', S.st);
    const next = '?' + (p.toString() || 'ver=todo');
    if (next !== location.search) history.replaceState(null, '', next);
  }
  fromLink() {
    const p = new URLSearchParams(location.search), get = (k, ok) => (ok(p.get(k)) ? p.get(k) : null);
    if (![...p.keys()].some((k) => ['profesion', 'pais', 'zona', 'estado', 'ver'].includes(k))) return null;
    const prof = get('profesion', (v) => PROFS[v]) || 'todas';
    return { step: 4, prof, area: PROFS[prof].area, country: get('pais', (v) => NAMES[v]) || 'otro', region: get('zona', (v) => REGIONS.some((r) => r.id === v)) || 'todo', st: get('estado', (v) => IDX[v] !== undefined), touched: { area: 1 } };
  }
  componentDidMount() {
    this.gone = false;
    const at = this.fromLink();
    if (at) { this.setState(at); if (at.country !== 'otro') this.nation(at.country); }
    this.load();
    if (this.state.intro) {
      if (this.still()) this.open();
      else { this.i1 = setTimeout(() => { if (!this.gone && this.state.intro) this.setState({ intro: 2 }); }, 80); this.i2 = setTimeout(() => this.open(), at ? 1500 : 2700); }
    }
    try { const s = JSON.parse(localStorage.getItem('wherely-v1') || 'null'); if (this.sane(s)) this.setState({ lay: s.lay, dark: !!s.dark, saved: Array.isArray(s.saved) ? s.saved.filter((f) => f && f.id && f.name) : [], hint: false }); } catch (e) { /* sin memoria */ }
    const fit = () => { if (!this.root) return; const w = this.root.clientWidth, h = this.root.clientHeight; if (w && h && (w !== this.state.w || h !== this.state.h)) { this.manual = false; this.setState({ w, h, menuOpen: false }); } this.sync(); };
    fit();
    if (typeof ResizeObserver !== 'undefined' && this.root) { this.ro = new ResizeObserver(fit); this.ro.observe(this.root); }
    this.show3 = setInterval(() => { const S = this.state; if (S.step < 4 && !S.intro && !S.peek && !S.chosen && !this.still() && !document.hidden) this.setState({ auto: S.auto + 1 }); }, 2800);
    this.click = (e) => {
      this.kb = false;
      if (!this.state.menuOpen || (e.target.closest && e.target.closest('[data-pop], [data-menu]:not([data-menu=""])'))) return;
      this.shut();
      if (e.target === this.cv) e.stopPropagation();
    };
    this.roll = (e) => { if (this.state.menuOpen && performance.now() - this.openedAt > 300 && !(e.target.closest && e.target.closest('[data-pop]'))) this.shut(); };
    window.addEventListener('scroll', this.roll, true);
    window.addEventListener('pointerdown', this.click, true);
    this.keys = (e) => { this.kb = true; if (this.state.intro) { this.open(); return; } if (this.menuKey(e)) return; if (e.key === 'Escape' && !e.defaultPrevented && this.up(false)) { e.preventDefault(); e.stopImmediatePropagation(); } };
    window.addEventListener('keydown', this.keys, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.kick());
  }
  componentDidUpdate() { this.link(); this.fetchFirms(); if (this.tipEl && this.tipT) this.tipEl.style.transform = this.tipT; this.sync(); }
  componentWillUnmount() { clearTimeout(this.i1); clearTimeout(this.i2); clearTimeout(this.wait); clearTimeout(this.ft); if (this.abort) this.abort.abort(); clearTimeout(this.dt); clearTimeout(this.mt); clearTimeout(this.hintT); clearTimeout(this.bt); window.removeEventListener('keydown', this.keys, true); window.removeEventListener('pointerdown', this.click, true); window.removeEventListener('scroll', this.roll, true); clearInterval(this.show3); if (this.ro) this.ro.disconnect(); cancelAnimationFrame(this.raf); this.raf = 0; this.gone = true; }
  put(lay, more) { this.setState({ lay, ...more }); this.keep({ lay }); }
  keep(patch) { const S = { ...this.state, ...patch }; try { localStorage.setItem('wherely-v1', JSON.stringify({ lay: S.lay, dark: S.dark, saved: S.saved })); } catch (e) { /* sin memoria */ } }
  sane(s) {
    const n = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
    return s && s.lay && s.lay.cols && n(s.lay.cols.left, 260, 700) && n(s.lay.cols.right, 260, 700) && PANELS.every((p) => { const l = s.lay[p.id]; return l && ['left', 'right', 'free'].includes(l.side) && n(l.x, -4000, 9000) && n(l.y, -4000, 9000) && n(l.w, 200, 700) && n(l.h, 100, 2000) && n(l.z, 0, 99) && n(l.ord, -10, 9999); });
  }
  lastOrd(lay, side) { return PANELS.reduce((m, p) => (lay[p.id].open && lay[p.id].side === side ? Math.max(m, lay[p.id].ord) : m), 0) + 1; }
  focus(q) { if (!this.kb || !this.root) return; setTimeout(() => { const el = this.root && this.root.querySelector(q); if (el) el.focus({ preventScroll: true }); }, 90); }
  raise(lay, id) { const out = { ...lay }; PANELS.map((p) => p.id).sort((a, b) => (a === id) - (b === id) || lay[a].z - lay[b].z).forEach((k, n) => { out[k] = { ...lay[k], z: 10 + n }; }); return out; }
  show(id, more, only) { const lay = only ? this.calm(this.state.lay) : this.state.lay; const load = (s) => PANELS.reduce((a, p) => a + (lay[p.id].open && lay[p.id].side === s && p.id !== id ? lay[p.id].h : 0), 0); this.focus('[data-panel="' + id + '"]'); const side = lay[id].open || lay[id].side === 'free' ? lay[id].side : load('left') < load('right') ? 'left' : 'right'; this.put(this.raise({ ...lay, [id]: { ...lay[id], open: true, side, ord: lay[id].open ? lay[id].ord : this.lastOrd(lay, side) } }, id), more); }
  // ---- menu propio: uno solo para todas las listas
  openMenu(id, e, up) {
    if (this.state.menuOpen && this.state.menu.id === id) { this.shut(); return; }
    const el = e.currentTarget, r = el.getBoundingClientRect(), o = this.root.getBoundingClientRect(), k = o.width / this.root.clientWidth || 1, S = this.state;
    const L = (r.left - o.left) / k, T = (r.top - o.top) / k, H = (r.bottom - o.top) / k, W = r.width / k, w = Math.max({ prof: 268, mas: 250 }[id] || 224, Math.min(W, 300)), below = S.h - H - 20, above = T - 20, over = up || (below < 260 && above > below);
    this.opener = el;
    this.openedAt = performance.now();
    this.setState({ menu: { id, over, w, x: clamp(12, up ? L + W / 2 - w / 2 : L, S.w - w - 12), y: over ? S.h - T + (up ? 12 : 6) : H + (up === undefined && S.menu ? 8 : 8), h: Math.min(over ? above - 60 : below, 466) }, menuOpen: true, menuOn: -1, dockOn: null, hover: null, hl: null });
    clearTimeout(this.mt);
    this.mt = setTimeout(() => { const l = this.opts(); if (!l.length) return; const cur = l.find((q) => q.getAttribute('aria-selected') === 'true') || l[0], box = cur.parentElement.closest('[data-pop]'); box.scrollTop = Math.max(0, cur.offsetTop - box.clientHeight / 2 + 22); cur.focus({ preventScroll: true }); }, 40);
  }
  opts() { return this.root ? [...this.root.querySelectorAll('[data-pop] [data-opt]')] : []; }
  shut(back) { clearTimeout(this.mt); if (!this.state.menuOpen) return; this.setState({ menuOpen: false }); if (back && this.opener) this.opener.focus({ preventScroll: true }); }
  menuKey(e) {
    if (!this.state.menuOpen) return false;
    const l = this.opts(), at = l.indexOf(document.activeElement), k = e.key, go = (n) => { e.preventDefault(); e.stopPropagation(); if (l[n]) { l[n].focus({ preventScroll: true }); l[n].scrollIntoView({ block: 'nearest' }); } return true; };
    if (k === 'Escape' || k === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); this.shut(true); return true; }
    if (k === 'ArrowDown') return go(Math.min(l.length - 1, at + 1));
    if (k === 'ArrowUp') return go(Math.max(0, at - 1));
    if (k === 'Home') return go(0);
    if (k === 'End') return go(l.length - 1);
    if (k.length === 1 && k !== ' ' && !e.ctrlKey && !e.metaKey) {
      const flat = (t) => t.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), n = l.map((_, i) => (at + 1 + i) % l.length).find((i) => flat(l[i].textContent).startsWith(flat(k)));
      return n === undefined ? true : go(n);
    }
    return true;
  }
  phone(S = this.state) { return S.w < PHONE; }
  /** En celular solo se ve el panel que quedo encima. */
  front(S = this.state) { return PANELS.filter((p) => S.lay[p.id].open).sort((a, b) => S.lay[b.id].z - S.lay[a.id].z).map((p) => p.id)[0] || null; }
  // ---- acomodo de paneles
  // ancho maximo de una columna sin chocar con la barra de abajo
  wide(S) { return clamp(300, S.w / 2 - 250, 600); }
  room(S, n, side) { return S.h - TOP - (EDGE + this.colW(S, side) > S.w / 2 - 140 ? 78 : EDGE) - GAP * (n - 1); }
  colW(S, side) { return Math.min(S.lay.cols[side || 'left'], this.wide(S)); }
  need(S, id) {
    const l = S.lay[id], w = l.side === 'free' ? l.w : this.colW(S, l.side), f = clamp(0.9, w / COL, 1.5), max = PANELS.find((p) => p.id === id).h;
    if (id === 'ciudades') { const n = this.towns(S).length; return n ? HEAD + 24 + n * 52 * Math.max(1, w / COL) : 164; }
    const list = id === 'empresas' ? S.firms.rows : id === 'guardadas' ? S.saved : null;
    if (!list) return Infinity;
    const tag = id === 'guardadas' ? 'g:' : '', open = list.some((q) => S.open === tag + q.id) ? 190 : 0;
    return HEAD + (Math.max(list.length ? list.length * 62 : 74, 62) + open + (id === 'empresas' ? 112 + (S.city ? 52 : 0) + (S.firms.total > S.firms.rows.length ? 56 : 0) : 0) + 30) * f;
  }
  towns(S) { return this.atlas.cities(S.prof, S.metric === 'pais' && this.atlas.nations[S.country] ? S.country : null).filter((t) => (S.st ? t.id === S.st : inRegion(S.region, t.id)) && this.fits(S, t.id)).slice(0, 10); }
  fits(S, id, prof) { return !S.min || this.stat(prof || S.prof, S.country, id).pay >= S.min; }
  rects(S) {
    const out = {}, d = S.drag;
    if (this.phone(S)) {
      const w = S.w - 16, cap = Math.round(S.h * 0.5);
      PANELS.forEach(({ id, h }) => { const tall = Math.min(cap, h * Math.max(1, w / COL), this.need({ ...S, lay: { ...S.lay, cols: { left: w, right: w } } }, id)), dy = d && d.id === id ? d.dy : 0; out[id] = { x: 8, y: S.h - 76 - tall + dy, w, h: tall, side: 'phone' }; });
      return out;
    }
    ['left', 'right'].forEach((side) => {
      const ids = PANELS.map((p) => p.id).filter((id) => S.lay[id].open && (d && d.id === id ? d.side === side : S.lay[id].side === side));
      const ord = (id) => (d && d.id === id ? d.ord : S.lay[id].ord);
      ids.sort((a, b) => ord(a) - ord(b));
      const room = this.room(S, ids.length, side), cw = this.colW(S, side);
      const tall = Object.fromEntries(ids.map((id) => [id, Math.min(S.lay[id].h, S.sizing === id ? 1e4 : this.need(S, id))])), fixed = ids.length < 5 && ids.includes('sueldo') ? tall.sueldo : 0, sum = ids.reduce((a, id) => a + tall[id], 0) - fixed, f = sum > room - fixed ? (room - fixed) / sum : 1;
      let y = TOP;
      ids.forEach((id) => { const h = Math.max(HEAD, Math.floor(tall[id] * (fixed && id === 'sueldo' ? 1 : f))); out[id] = { x: side === 'left' ? EDGE : S.w - EDGE - cw, y, w: cw, h, side }; y += h + GAP; });
    });
    PANELS.forEach(({ id }) => { const l = S.lay[id]; if (!out[id]) out[id] = { x: clamp(8, l.x, Math.max(8, S.w - l.w - 8)), y: clamp(TOP, l.y, Math.max(TOP, S.h - 78 - HEAD)), w: l.w, h: Math.min(l.h, S.h - TOP - 8, S.sizing === id ? 1e4 : this.need(S, id)), side: 'free' }; });
    return out;
  }
  track(e, move, end) {
    const id = e.pointerId;
    try { e.currentTarget.setPointerCapture(id); } catch (err) { /* sin captura */ }
    const mv = (ev) => { if (ev.pointerId !== id) return; if (ev.pointerType === 'mouse' && !ev.buttons) up(ev); else move(ev); };
    const up = (ev) => { if (ev.pointerId !== id) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); end(ev); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  grab(id, e) {
    if (e.button || e.target.closest('button, select, input')) return;
    e.preventDefault();
    const r = this.rects(this.state)[id], ox = e.clientX, oy = e.clientY;
    let live = false;
    if (this.phone()) {
      this.track(e, (ev) => this.setState({ drag: { id, dy: Math.max(0, ev.clientY - oy), side: 'phone', ...r, y: r.y + Math.max(0, ev.clientY - oy) } }), (ev) => { const S = this.state; if (ev.clientY - oy > 70) this.put({ ...S.lay, ...Object.fromEntries(PANELS.map((p) => [p.id, { ...S.lay[p.id], open: false }])) }, { drag: null, hl: null }); else this.setState({ drag: null }); });
      return;
    }
    this.track(e, (ev) => {
      const dx = ev.clientX - ox, dy = ev.clientY - oy;
      if (!live && Math.hypot(dx, dy) < 5) return;
      live = true;
      const S = this.state, x = r.x + dx, y = clamp(TOP, r.y + dy, Math.max(TOP, S.h - 78 - HEAD));
      const side = x < 70 ? 'left' : x + r.w > S.w - 70 ? 'right' : 'free';
      let ord = 0;
      if (side !== 'free') {
        const mates = PANELS.map((p) => p.id).filter((k) => k !== id && S.lay[k].open && S.lay[k].side === side).sort((a, b) => S.lay[a].ord - S.lay[b].ord);
        let yy = TOP, n = 0;
        mates.forEach((k) => { if (y + 30 > yy + S.lay[k].h / 2) n++; yy += S.lay[k].h + GAP; });
        ord = n === 0 ? -1 : S.lay[mates[n - 1]].ord + 0.5;
      }
      this.setState({ drag: { id, x, y, w: r.w, h: r.h, side, ord } });
    }, () => {
      const S = this.state, d = S.drag;
      if (!live || !d) return;
      const lay = { ...S.lay };
      lay[id] = d.side === 'free' ? { ...lay[id], side: 'free', x: d.x, y: d.y, w: d.w, h: d.h } : { ...lay[id], side: d.side, ord: d.ord };
      ['left', 'right'].forEach((side) => PANELS.map((p) => p.id).filter((k) => lay[k].side === side && lay[k].open).sort((a, b) => lay[a].ord - lay[b].ord).forEach((k, n) => { lay[k] = { ...lay[k], ord: n }; }));
      this.put(this.raise(lay, id), { drag: null, hint: false });
    });
  }
  size(id, e) {
    if (e.button) return;
    e.preventDefault(); e.stopPropagation();
    const r = this.rects(this.state)[id], ox = e.clientX, oy = e.clientY;
    this.setState({ sizing: id });
    const rs = this.rects(this.state), mates = r.side === 'free' ? [] : PANELS.map((p) => p.id).filter((k) => k !== id && this.state.lay[k].open && rs[k].side === r.side);
    const base = PANELS.find((p) => p.id === id).h, fit = FIT.includes(id) && !mates.length, tall = this.room(this.state, mates.length + 1, r.side), sumM = mates.reduce((a, k) => a + rs[k].h, 0);
    this.track(e, (ev) => {
      const S = this.state, l = S.lay[id], dx = (ev.clientX - ox) * (r.side === 'right' ? -1 : 1), dy = ev.clientY - oy;
      let w = clamp(300, r.w + dx, r.side === 'free' ? 600 : this.wide(S)), h = clamp(140, r.h + dy, S.h - TOP - EDGE);
      // estos paneles crecen parejos, con todo su contenido
      if (fit) { const f = clamp(0.87, Math.abs(dx) > Math.abs(dy) ? w / COL : h / base, Math.min(1.75, (S.h - TOP - EDGE) / base)); w = Math.min(Math.round(COL * f), r.side === 'free' ? 600 : this.wide(S)); h = Math.round(HEAD + (base - HEAD) * f); }
      const extra = {};
      if (mates.length) {
        h = clamp(120, h, tall - 120 * mates.length);
        const f = Math.min(1, (tall - h) / sumM);
        mates.forEach((k) => { extra[k] = { ...S.lay[k], h: Math.max(120, Math.floor(rs[k].h * f)) }; });
      }
      this.setState({ lay: { ...S.lay, ...extra, cols: r.side === 'free' ? S.lay.cols : { ...S.lay.cols, [r.side]: w }, [id]: { ...l, w, h } } });
    }, () => this.put(this.state.lay, { sizing: null }));
  }
  // ---- datos
  who(S) {
    const quiz = S.step < 4, still = this.still(), tour = quiz && !S.peek && !still ? this.tour(S) : {};
    const pk = quiz ? S.peek || tour : {}, area = pk.area || S.area;
    return { on: !quiz || !still || !!pk.area || !!pk.prof || !!S.touched.area, prof: pk.prof || (pk.area ? 'a:' + pk.area : S.prof), region: pk.region || (S.step < 3 ? 'todo' : S.region), area, country: pk.country || S.country };
  }
  // mientras nadie toca nada, el mapa va mostrando las opciones
  tour(S) {
    const n = S.auto, a = AREAS.find((q) => q.id === S.area);
    if (S.chosen) return {};
    if (S.step === 0) return { area: AREAS[n % AREAS.length].id };
    if (S.step === 1) return { prof: a.profs[n % a.profs.length].id };
    if (S.step === 2) { return { country: COUNTRIES[n % 9].id }; }
    return { region: REGIONS[n % REGIONS.length].id };
  }
  stat(prof, country, id) { return this.atlas.stat(prof, country, id); }
  // un paso atras: ciudad -> estado -> pais
  up(all) {
    const S = this.state;
    if (S.step < 4) return false;
    if (S.finale) { this.manual = false; this.setState({ finale: false, st: null, city: null }); return true; }
    if (S.city && !all) { this.manual = false; this.setState({ city: null, open: null }); return true; }
    if (S.st || S.city) { this.manual = false; this.setState({ st: null, city: null, open: null, hover: null }); return true; }
    if (S.region !== 'todo') { this.manual = false; this.setState({ region: 'todo', open: null, hover: null }); return true; }
    return false;
  }
  shines(S, prof, region) {
    const cmp = S.step >= 4 && !S.finale && S.lay.comparar.open;
    return (id) => (cmp ? id === S.cmpA || id === S.cmpB : S.st ? id === S.st : inRegion(region, id)) && this.fits(S, id, prof);
  }
  goal(whole, patch) {
    const S = patch ? { ...this.state, ...patch } : whole ? { ...this.state, st: null, region: 'todo', finale: false, lay: { ...this.state.lay, comparar: { ...this.state.lay.comparar, open: false } }, wide: true } : this.state, W = this.who(S), cmp = S.step >= 4 && !S.finale && S.lay.comparar.open;
    const zone = S.step < 4 ? (S.peek && S.peek.region) || 'todo' : S.region, inside = cmp ? (id) => id === S.cmpA || id === S.cmpB : S.st ? (id) => id === S.st : (id) => inRegion(zone, id);
    let b = [1e4, 1e4, -1e4, -1e4];
    Object.keys(BOX).forEach((id) => { if (inside(id) && !(zone === 'oeste' && !cmp && !S.st && (id === 'AK' || id === 'HI'))) { const q = BOX[id]; b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])]; } });
    const R = this.rects({ ...S, drag: null });
    const has = (side) => !S.finale && PANELS.some((p) => S.lay[p.id].open && R[p.id].side === side);
    if (this.phone(S)) {
      const id = S.finale ? null : this.front(S), low = S.step < 4 ? S.h * 0.58 + 16 : S.finale ? 300 : id ? S.h - R[id].y + 8 : 84, up = S.step < 4 ? 56 : S.finale ? 70 : 128;
      const aw = S.w - 24, ah = Math.max(120, S.h - up - low), k = Math.min(aw / (b[2] - b[0] + 24), ah / (b[3] - b[1] + 24), 3.4);
      return { k, x: S.w / 2 - k * (b[0] + b[2]) / 2, y: up + ah / 2 - k * (b[1] + b[3]) / 2, cx: S.w / 2, cy: up + ah / 2 };
    }
    const l = S.step < 4 ? 550 : has('left') ? EDGE + this.colW(S, 'left') + 28 : 36, r = S.step >= 4 && has('right') ? EDGE + this.colW(S, 'right') + 28 : 36;
    const t = S.step < 4 ? 50 : S.finale ? 60 : S.min ? 124 : 92, m = S.step < 4 ? (S.step > 1 ? 150 : 50) : S.finale ? 316 : 84;
    const aw = Math.max(220, S.w - l - r), ah = Math.max(200, S.h - t - m);
    const k = Math.min(aw / (b[2] - b[0] + 24), ah / (b[3] - b[1] + 24), 3.4);
    return { k, x: l + aw / 2 - k * (b[0] + b[2]) / 2, y: t + ah / 2 - k * (b[1] + b[3]) / 2, cx: l + aw / 2, cy: t + ah / 2 };
  }
  values() {
    const S = this.state, W = this.who(S), out = new Float32Array(DOTS.length);
    if (!W.on || !this.atlas.ready) { DOTS.forEach((d, n) => { out[n] = 0.02 + d.j * 0.05; }); return out; }
    const lit = this.shines(S, W.prof, W.region), info = {};
    GRID.forEach((s) => { info[s.id] = this.stat(W.prof, W.country, s.id); });
    const us = this.stat(W.prof, W.country, 'US'), mine = S.step === 2 || S.metric === 'pais' ? (W.country === 'otro' || !this.atlas.nations[W.country] ? null : W.country) : null;
    const heat = this.atlas.heat(DOTS, W.prof, mine);
    DOTS.forEach((d, n) => {
      if (!lit(d.id)) { out[n] = -0.1; return; }
      const q = info[d.id], h = heat[n];
      let v;
      if (S.metric === 'pay' && S.step > 3) v = q.pay ? 0.06 + clamp(0, (q.pay / us.pay - 0.65) / 0.55, 1) * 0.62 + h * 0.26 : 0;
      else if (S.metric === 'up' && S.step > 3) v = q.up === null ? 0 : 0.06 + clamp(0, (q.up + 30) / 60, 1) * 0.66 + h * 0.2;
      else v = 0.05 + h * 0.95;
      out[n] = clamp(0, v * 0.96 + d.j * 0.1, 1);
    });
    return out;
  }
  // ---- mapa
  sync() {
    if (!this.cv || this.gone) return;
    const S = this.state, W = this.who(S);
    const vk = [this.atlas.version, S.step === 2, S.step > 3, W.on, W.prof, W.country, W.region, S.st, S.min, S.metric, S.lay.comparar.open && !S.finale && S.step > 3, S.cmpA, S.cmpB].join('|');
    if (vk !== this.vk) {
      this.vk = vk;
      const now = performance.now();
      this.from = this.from ? this.mix(now) : new Float32Array(DOTS.length).fill(-0.1);
      this.to = this.values();
      this.t0 = this.still() ? -1e5 : now;
    }
    if (S.step < 4 && S.peek) this.manual = false;
    if (!S.drag && !S.sizing && !this.manual) this.aim = this.goal();
    if (S.hint && S.step > 3 && !S.finale && !S.st && S.region === 'todo' && !this.hintT) this.hintT = setTimeout(() => { if (!this.gone) this.setState({ hint: false }); }, 7000);
    if (!this.view) this.view = { ...this.aim };
    this.kick();
  }
  mix(now) {
    const out = new Float32Array(DOTS.length), t = now - this.t0;
    for (let n = 0; n < out.length; n++) { const p = clamp(0, (t - DOTS[n].x * 0.38) / 520, 1), e = 1 - (1 - p) ** 3; out[n] = this.from[n] + (this.to[n] - this.from[n]) * e; }
    return out;
  }
  kick() { if (!this.raf && !this.gone && typeof requestAnimationFrame !== 'undefined') { this.last = performance.now(); this.raf = requestAnimationFrame((t) => this.frame(t)); } }
  frame() {
    this.raf = 0;
    if (!this.cv || !this.to || !this.aim || this.state.intro) return;
    const now = performance.now(), dt = Math.min(50, now - this.last), v = this.view, a = this.aim;
    const f = this.still() || this.direct ? 1 : 1 - Math.exp(-dt / 120);
    v.k *= (a.k / v.k) ** f; v.x += (a.x - v.x) * f; v.y += (a.y - v.y) * f;
    const moving = Math.abs(a.k / v.k - 1) > 0.0006 || Math.hypot(a.x - v.x, a.y - v.y) > 0.25;
    const tween = now - this.t0 < 920;
    this.draw(now, tween ? this.mix(now) : this.to);
    if (moving || tween || (this.state.hl && !this.still()) || (this.state.step < 4 && !this.still()) || now - (this.boom ? this.boom.t : -1e5) < 1500) { this.last = now; this.raf = requestAnimationFrame((t) => this.frame(t)); }
  }
  draw(now, vals) {
    const S = this.state, cv = this.cv, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(S.w * dpr) || cv.height !== Math.round(S.h * dpr)) { cv.width = Math.round(S.w * dpr); cv.height = Math.round(S.h * dpr); }
    const g = cv.getContext('2d'), { k, x: X, y: Y } = this.view, c = THEME[S.dark ? 'dark' : 'light'], L = LUTS[S.dark ? 'dark' : 'light'];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, S.w, S.h);
    g.setTransform(dpr * k, 0, 0, dpr * k, dpr * X, dpr * Y);
    this.shape = this.shape || Object.fromEntries(Object.keys(GEO).map((id) => [id, new Path2D(GEO[id])]));
    const cmp = S.step > 3 && !S.finale && S.lay.comparar.open;
    const tint = cmp ? [S.cmpA, S.cmpB] : S.st ? [S.st] : [];
    if (S.hover) tint.push(S.hover);
    g.fillStyle = c.tint; g.strokeStyle = c.tint; g.lineJoin = 'round'; g.lineWidth = 9;
    tint.forEach((id) => { g.fill(this.shape[id]); g.stroke(this.shape[id]); });
    const edge = clamp(0, (k - 1.5) / 0.6, 1);
    if (edge > 0) { g.globalAlpha = edge * 0.6; g.strokeStyle = c.edge; g.lineWidth = 1 / k; Object.values(this.shape).forEach((s) => g.stroke(s)); g.globalAlpha = 1; }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const live = S.step < 4 && !this.still(), ptr = live ? this.ptr : null, bo = this.boom && now - this.boom.t < 1500 && !this.still() ? this.boom : null;
    const br = bo ? (now - bo.t) * 0.75 : 0, bf = bo ? 1 - (now - bo.t) / 1500 : 0;
    for (let n = 0; n < vals.length; n++) {
      const d = DOTS[n];
      let x = d.x * k + X, y = d.y * k + Y, up = 0;
      if (x < -9 || y < -9 || x > S.w + 9 || y > S.h + 9) continue;
      if (live) up += 0.55 + 0.55 * Math.sin(now * 0.0021 - Math.hypot(d.x - 300, d.y - 640) * 0.021);
      if (ptr) { const dx = x - ptr.x, dy = y - ptr.y, q = Math.hypot(dx, dy); if (q < 130) { const e = (1 - q / 130) ** 2; up += e * 3.2; x += dx / (q + 1) * e * 10; y += dy / (q + 1) * e * 10; } }
      if (bo) { const q = Math.abs(Math.hypot(x - bo.x, y - bo.y) - br); if (q < 70) up += (1 - q / 70) * 5.5 * bf; }
      const v = Math.min(1, vals[n] + (vals[n] < 0 ? 0 : up * 0.035)), r = Math.max(0.6, (1.35 + 3.35 * clamp(0, v, 1) + up * 0.5) * k);
      g.fillStyle = L[clamp(0, Math.round((v + 0.1) * 100), 120)];
      if (S.dark && v > 0.9) { g.globalAlpha = 0.16; g.beginPath(); g.arc(x, y, r * 2.4, 0, 6.2832); g.fill(); g.globalAlpha = 1; }
      g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
    if (S.step === 2 || S.step === 3) this.flights(g, now, c);
    if (S.hl) {
      const x = S.hl.x * k + X, y = S.hl.y * k + Y, p = this.still() ? 0.35 : (now % 1500) / 1500;
      g.strokeStyle = c.hot; g.lineWidth = 3; g.globalAlpha = 1 - p; g.beginPath(); g.arc(x, y, 10 + p * 34, 0, 6.2832); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = c.hot; g.beginPath(); g.arc(x, y, 7, 0, 6.2832); g.fill();
    }
    const spot = S.city && this.atlas.city(S.city);
    if (spot) { const x = spot.x * k + X, y = spot.y * k + Y; g.strokeStyle = c.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 9 + 6 * k, 0, 6.2832); g.stroke(); }
    const W = this.who(S);
    if (W.on) {
      this.tags = [];
      const lit = this.shines(S, W.prof, W.region), done = [];
      const src = this.atlas.cities(W.prof, S.metric === 'pais' && this.atlas.nations[W.country] ? W.country : null);
      const list = src.map((q) => ({ name: q.name, id: q.id, cid: q.cid, x: q.x * k + X, y: q.y * k + Y })).filter((h) => lit(h.id) && h.x > 0 && h.x < S.w && h.y > 20 && h.y < S.h);
      if (S.hl && S.hl.name) list.unshift({ name: S.hl.name, x: S.hl.x * k + X, y: S.hl.y * k + Y });
      g.font = '600 15px ' + this.font; g.textAlign = 'center'; g.lineJoin = 'round';
      list.forEach((h) => {
        if (done.length >= (k > 1.4 ? 12 : S.w < 760 ? 4 : 6) || done.some((o) => Math.abs(o.x - h.x) < 118 && Math.abs(o.y - h.y) < 44)) return;
        done.push(h);
        const y = h.y - 13 - 9 * k, wide = g.measureText(h.name).width / 2 + 6;
        h.x = clamp(wide, h.x, Math.max(wide, S.w - wide));
        g.strokeStyle = c.bg; g.lineWidth = 5; g.strokeText(h.name, h.x, y); g.fillStyle = c.ink; g.fillText(h.name, h.x, y);
        const half = g.measureText(h.name).width / 2 + 5; if (h.id) this.tags.push({ name: h.name, id: h.id, cid: h.cid, x0: h.x - half, x1: h.x + half, y0: y - 17, y1: y + 7 });
      });
    }
  }
  flights(g, now, c) {
    const S = this.state, W = this.who(S), { k, x: X, y: Y } = this.view, lit = this.shines(S, W.prof, W.region), still = this.still();
    const ph = this.phone(S), sx = clamp(ph ? 60 : 570, FROM[W.country] * k + X, S.w - 70);
    this.ox = this.ox === undefined || still ? sx : this.ox + (sx - this.ox) * 0.09;
    const ox = this.ox, oy = ph ? S.h * 0.42 - 40 : S.h - 58;
    const ends = [];
    this.atlas.cities(W.prof, S.step === 2 && this.atlas.nations[W.country] ? W.country : null).some((q) => {
      const h = { x: q.x * k + X, y: q.y * k + Y, id: q.id };
      if (lit(h.id) && h.y < oy - (ph ? 10 : 40) && ends.every((e) => Math.hypot(e.x - h.x, e.y - h.y) > 60)) ends.push(h);
      return ends.length > 6;
    });
    g.lineCap = 'round';
    ends.forEach((h, n) => {
      const mx = (ox + h.x) / 2 + (h.x < ox ? -0.16 : 0.16) * (oy - h.y), my = Math.min(h.y, oy) - 20 + (oy - h.y) * 0.28;
      const at = (t) => [(1 - t) ** 2 * ox + 2 * t * (1 - t) * mx + t * t * h.x, (1 - t) ** 2 * oy + 2 * t * (1 - t) * my + t * t * h.y];
      g.globalAlpha = 0.22; g.strokeStyle = c.acc; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(mx, my, h.x, h.y); g.stroke();
      if (still) { g.globalAlpha = 1; return; }
      const p = ((now + n * 430) % 2600) / 2600 * 1.3, e = Math.min(1, p) ** 1.25;
      if (p < 1) { for (let q = 0; q < 16; q++) { const t = e - q * 0.012; if (t < 0) break; const [px, py] = at(t); g.globalAlpha = (1 - q / 16) * 0.9; g.fillStyle = c.hot; g.beginPath(); g.arc(px, py, 4.2 - q * 0.2, 0, 6.2832); g.fill(); } }
      else { const f = (p - 1) / 0.3; g.globalAlpha = 1 - f; g.strokeStyle = c.hot; g.lineWidth = 2.5; g.beginPath(); g.arc(h.x, h.y, 5 + f * 24, 0, 6.2832); g.stroke(); }
      g.globalAlpha = 1;
    });
    const f = still ? 0.4 : (now % 1800) / 1800;
    g.globalAlpha = (1 - f) * 0.5; g.fillStyle = c.acc; g.beginPath(); g.arc(ox, oy, 8 + f * 22, 0, 6.2832); g.fill();
    g.globalAlpha = 1; g.beginPath(); g.arc(ox, oy, 8, 0, 6.2832); g.fill();
    g.font = '600 16px ' + this.font; g.textAlign = 'center'; g.fillStyle = c.ink; g.fillText(NAMES[W.country] || 'Tu país', ox, oy + 34);
  }
  where(e) { const r = this.cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (this.state.w / r.width), y: (e.clientY - r.top) * (this.state.h / r.height) }; }
  under(p) {
    const x = (p.x - this.view.x) / this.view.k, y = (p.y - this.view.y) / this.view.k;
    let best = null, bd = 90;
    const r0 = Math.round(y / 8.66);
    for (let r = r0 - 1; r <= r0 + 1; r++) for (let q = -1; q <= 1; q++) {
      const c = Math.round((x - (r & 1 ? 5 : 0)) / 10) + q, id = LOOKUP[r + ',' + c];
      if (id) { const d = (c * 10 + (r & 1 ? 5 : 0) - x) ** 2 + (r * 8.66 - y) ** 2; if (d < bd) { bd = d; best = id; } }
    }
    return best;
  }
  pan(v, smooth) {
    const S = this.state, g = this.goal(), home = this.goal(true), out = v.k < this.aim.k * 0.9995;
    // con solo alejarse se suelta el estado y despues la zona: queda todo el pais para explorar
    if (out && S.step > 3) {
      const free = {};
      if ((S.st || S.city) && v.k < g.k * 0.86) Object.assign(free, { st: null, city: null, open: null, finale: false });
      if (S.region !== 'todo' && (!S.st || free.finale === false) && v.k < this.goal(false, { st: null, city: null, finale: false }).k * 0.86) Object.assign(free, { region: 'todo', open: null });
      if (S.lay.comparar.open && !S.finale && v.k < g.k * 0.7 && v.k < home.k * 1.02) free.lay = { ...S.lay, comparar: { ...S.lay.comparar, open: false } };
      if (Object.keys(free).length) this.setState({ hover: null, hl: null, ...free });
    }
    if (v.k <= home.k * 0.985 && out) { this.aim = home; this.manual = false; smooth = true; }
    else { this.manual = true; const k = Math.min(9, v.k); this.aim = { k, x: clamp(g.cx - 975 * k, v.x, g.cx), y: clamp(g.cy - 610 * k, v.y, g.cy) };
      if (out && k < home.k * 2.2) { const e = clamp(0, 1 - (k / home.k - 1) / 1.2, 1) * 0.5, hx = home.cx - (home.cx - home.x) * k / home.k, hy = home.cy - (home.cy - home.y) * k / home.k; this.aim.x += (hx - this.aim.x) * e; this.aim.y += (hy - this.aim.y) * e; }
      const cx = (g.cx - this.aim.x) / k, cy = (g.cy - this.aim.y) / k, keep = 90 / k;
      let near = null, bd = 1e12;
      DOTS.forEach((d) => { const q = (d.x - cx) ** 2 + (d.y - cy) ** 2; if (q < bd) { bd = q; near = d; } });
      const far = Math.sqrt(bd);
      if (far > keep) { const t = (far - keep) / far; this.aim.x -= (near.x - cx) * t * k; this.aim.y -= (near.y - cy) * t * k; } }
    this.direct = !smooth;
    this.kick();
    clearTimeout(this.dt);
    this.dt = setTimeout(() => { this.direct = false; }, 60);
    if (!S.busy && PANELS.filter((p) => S.lay[p.id].open).length > 1) this.setState({ busy: true });
    clearTimeout(this.bt);
    this.bt = setTimeout(() => { if (!this.gone && this.state.busy) this.setState({ busy: false }); }, 260);
  }
  zoom(f, p, smooth) { const a = this.aim, g = p || this.goal(), cx = p ? p.x : g.cx, cy = p ? p.y : g.cy, k = clamp(0.3, a.k * f, 9); this.pan({ k, x: cx - (cx - a.x) * k / a.k, y: cy - (cy - a.y) * k / a.k }, smooth); }
  bind(el) {
    if (el === this.cv) return;
    if (this.cv && this.on) Object.keys(this.on).forEach((n) => this.cv.removeEventListener(n, this.on[n]));
    this.cv = el;
    if (!el) return;
    const drop = (e) => this.pts.delete(e.pointerId);
    this.on = {
      wheel: (e) => { e.preventDefault(); if (this.state.menuOpen) this.shut(); const s = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY; this.zoom(Math.exp(-clamp(-120, s, 120) * (e.ctrlKey ? 0.012 : 0.0022)), this.where(e), Math.abs(s) > 40); this.setState({ hover: null }); },
      pointerdown: (e) => { if (e.button) return; if (!this.pts.size) this.moved = false; const p = this.where(e); this.pts.set(e.pointerId, { ...p, x0: p.x, y0: p.y }); try { el.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ } },
      pointermove: (e) => {
        if (e.pointerType === 'mouse' && !e.buttons && this.pts.size) this.pts.clear();
        const p = this.where(e), q = this.pts.get(e.pointerId);
        if (!q) {
          if (e.pointerType !== 'mouse' || !this.view) return;
          this.ptr = p;
          if (this.state.hl) this.setState({ hl: null });
          const tag = this.state.step > 3 && !this.state.finale && this.tagAt(p), id = tag ? tag.id : this.state.step > 3 ? this.under(p) : null;
          this.tipT = 'translate(' + Math.round(clamp(90, p.x, this.state.w - 90)) + 'px, ' + Math.round(p.y < 130 ? p.y + 24 : p.y - 18) + 'px) translate(-50%, ' + (p.y < 130 ? '0' : '-100%') + ')';
          if (this.tipEl) this.tipEl.style.transform = this.tipT;
          if (id !== this.state.hover) this.setState({ hover: id });
          return;
        }
        if (!this.moved && Math.hypot(p.x - q.x0, p.y - q.y0) < 5) return;
        if (!this.moved) { this.moved = true; if (this.state.hover) this.setState({ hover: null }); }
        const old = [...this.pts.values()].map((o) => ({ x: o.x, y: o.y }));
        q.x = p.x; q.y = p.y;
        const nw = [...this.pts.values()], mid = (l) => ({ x: l.reduce((s, o) => s + o.x, 0) / l.length, y: l.reduce((s, o) => s + o.y, 0) / l.length });
        const A = mid(old), B = mid(nw), a = this.aim;
        const f = nw.length > 1 ? Math.hypot(nw[0].x - nw[1].x, nw[0].y - nw[1].y) / Math.max(1, Math.hypot(old[0].x - old[1].x, old[0].y - old[1].y)) : 1;
        this.pan({ k: a.k * f, x: B.x - (A.x - a.x) * f, y: B.y - (A.y - a.y) * f }, false);
      },
      pointerup: (e) => { const had = this.pts.has(e.pointerId); drop(e); if (had && !this.moved) { if (this.state.step > 3) this.tap(this.where(e)); else { this.boom = { ...this.where(e), t: performance.now() }; this.kick(); } } },
      pointercancel: drop,
      pointerleave: () => { this.ptr = null; if (this.state.hover) this.setState({ hover: null }); }
    };
    Object.keys(this.on).forEach((n) => el.addEventListener(n, this.on[n], { passive: false }));
  }
  tagAt(p) { return this.state.lay.comparar.open ? null : (this.tags || []).find((q) => p.x > q.x0 && p.x < q.x1 && p.y > q.y0 && p.y < q.y1); }
  tap(p) {
    const S = this.state, lit = this.shines(S, S.prof, S.region), v = this.view;
    if (S.finale) { this.pickState(null); return; }
    const now = performance.now();
    if (now - (this.tapped || -1e4) < 380) return;
    this.tapped = now;
    const cmp = S.lay.comparar.open, tag = this.tagAt(p);
    if (tag) { this.pickCity(tag); return; }
    const here = this.under(p), near = this.atlas.cities(S.prof).map((q) => ({ ...q, d: Math.hypot(q.x * v.k + v.x - p.x, q.y * v.k + v.y - p.y) })).filter((h) => lit(h.id) && (!here || h.id === here) && h.d < (v.k > 1.4 ? 16 : 8)).sort((a, b) => b.n - a.n)[0];
    if (near && !cmp) { this.pickCity(near); return; }
    this.pickState(here);
  }
  pickCity(h) { this.manual = false; this.show('empresas', { city: h.cid, st: h.id, open: null, hover: null, hl: null }, true); }
  calm(lay) { return lay.comparar.open ? { ...lay, comparar: { ...lay.comparar, open: false } } : lay; }
  pickState(id) {
    const S = this.state;
    if (!id && !S.st && !S.city && !S.finale) return;
    this.manual = false;
    if (S.finale) { this.setState({ finale: false, st: null }); return; }
    if (id && S.lay.comparar.open) { if (id !== S.cmpA && id !== S.cmpB) this.setState({ cmpA: S.cmpB, cmpB: id, hover: null }); return; }
    if (!id || id === S.st) { this.setState({ st: null, city: null, open: null, hover: null }); return; }
    const more = { st: id, city: null, open: null, hover: null, region: inRegion(S.region, id) ? S.region : 'todo' };
    if (S.lay.resumen.open) this.setState(more); else this.show('resumen', more);
  }
  // ---- empresas: se piden a la API segun los filtros
  ask(S) { return { prof: S.prof, area: S.st || (S.region === 'todo' ? 'US' : S.region), city: S.city || '', country: S.country === 'otro' ? '' : S.country, min: Math.round(S.min) || '', q: S.q.trim(), sort: S.sort }; }
  fetchFirms() {
    const S = this.state;
    if (S.step < 4 || !S.lay.empresas.open) return;
    const ask = this.ask(S), key = JSON.stringify(ask);
    if (key === this.fk) return;
    const typed = this.fq !== ask.q;
    this.fk = key; this.fq = ask.q;
    if (this.abort) this.abort.abort();
    clearTimeout(this.ft);
    const ctl = (this.abort = new AbortController());
    this.setState({ firms: { ...S.firms, busy: true, fail: false } });
    this.ft = setTimeout(() => {
      this.atlas.firms({ ...ask, limit: 20 }, ctl.signal).then((r) => { if (!this.gone && this.fk === key) this.setState({ firms: { key, ...r, busy: false } }); })
        .catch((e) => { if (e.name !== 'AbortError' && !this.gone && this.fk === key) { this.fk = null; this.setState({ firms: { key: null, rows: [], total: 0, scope: null, busy: false, fail: true } }); this.fk = key; } });
    }, typed ? 220 : 0);
  }
  moreFirms() {
    const S = this.state, F = S.firms, key = this.fk;
    if (F.busy || F.rows.length >= F.total) return;
    this.setState({ firms: { ...F, busy: true } });
    this.atlas.firms({ ...this.ask(S), prof: F.scope, city: F.scope === S.prof ? S.city || '' : '', limit: 20, offset: F.rows.length }).then((r) => { if (!this.gone && this.fk === key) this.setState({ firms: { ...F, rows: [...F.rows, ...r.rows], busy: false } }); })
      .catch(() => { if (!this.gone && this.fk === key) this.setState({ firms: { ...F, busy: false } }); });
  }
  view_() {
    const S = this.state, c = THEME[S.dark ? 'dark' : 'light'], quiz = S.step < 4, away = quiz || S.finale;
    const go = (n, patch) => { this.manual = false; clearTimeout(this.wait); this.focus(n < 4 ? '[data-ask]' : patch && patch.finale ? '[data-fin]' : '[data-panel="resumen"]'); this.setState({ step: n, finale: false, hl: null, st: null, city: null, open: null, peek: null, chosen: null, hover: null, ...patch }); };
    const later = (key, n, patch) => { if (S.chosen) return; if (this.cv) { const q = this.goal(); this.boom = { x: q.cx, y: q.cy, t: performance.now() }; } this.setState({ chosen: key }); if (typeof window === 'undefined') go(n, patch); else { clearTimeout(this.wait); this.wait = setTimeout(() => { if (this.state.chosen === key && !this.gone) go(n, patch); }, 260); } };
    const seen = S.touched, area = AREAS.find((a) => a.id === S.area);
    const tour = quiz && !S.peek ? this.tour(S) : {};
    const card = (was, o, peek) => { const src = S.peek || tour, lead = !S.chosen && peek && Object.keys(src).some((q) => peek[q] === src[q]), on = S.chosen ? S.chosen === o.label : was; return { ...o, id: o.label, on, bg: on ? c.acc : lead ? c.tint : 'transparent', ink: on ? c.accInk : c.ink, disc: on || lead ? (S.dark ? 'rgba(10,16,30,0.75)' : '#FFFFFF') : c.tint, gap: o.icon || o.flag ? '0' : '12px', peek: () => { if (!this.state.chosen) this.setState({ peek }); if (peek.country) this.nation(peek.country); }, unpeek: () => { if (!this.state.chosen) this.setState({ peek: null }); } }; };
    const options = S.step === 0 ? AREAS.map((a) => card(!!seen.area && S.area === a.id, { label: a.label, icon: ICON[a.id], pick: () => later(a.label, 1, { area: a.id, prof: a.profs[0].id, touched: { ...seen, area: 1, prof: 0 } }) }, { area: a.id }))
      : S.step === 1 ? area.profs.map((p) => card(!!seen.prof && S.prof === p.id, { label: p.label, icon: ICON[p.id], pick: () => later(p.label, 2, { prof: p.id, touched: { ...seen, prof: 1 } }) }, { prof: p.id }))
      : S.step === 2 ? [...COUNTRIES.map((q) => q.id), 'otro'].map((k) => { const label = NAMES[k] || 'Otro país'; return card(!!seen.country && S.country === k, { label, flag: flag(k), pick: () => { this.nation(k); later(label, 3, { country: k, sort: 'n', metric: 'sol', touched: { ...seen, country: 1 } }); } }, { country: k }); })
      : S.step === 3 ? REGIONS.map((r) => card(false, { label: r.label, pick: () => later(r.label, 4, { region: r.id, finale: true, st: GRID.filter((s) => inRegion(r.id, s.id)).map((s) => ({ id: s.id, n: this.stat(S.prof, S.country, s.id).n })).sort((a, b) => b.n - a.n)[0].id }) }, { region: r.id })) : [];
    // resumen
    const lit = (id) => (S.st ? id === S.st : inRegion(S.region, id)) && this.fits(S, id);
    const all = GRID.map((s) => ({ ...s, ...this.stat(S.prof, S.country, s.id) })), found = all.filter((s) => lit(s.id)), none = !found.length, mine = none ? all.filter((s) => (S.st ? s.id === S.st : inRegion(S.region, s.id))) : found;
    const whole = this.stat(S.prof, S.country, S.st || (S.region === 'todo' ? 'US' : S.region)), exact = !!S.st || !S.min || none;
    const mix = (k) => { const l = mine.filter((s) => s[k]); return l.reduce((a, s) => a + s[k] * s.n, 0) / (l.reduce((a, s) => a + s.n, 0) || 1); };
    const T = exact ? whole : { n: mine.reduce((a, s) => a + s.n, 0), pay: mix('pay'), p25: mix('p25'), p75: mix('p75'), mine: mine.reduce((a, s) => a + s.mine, 0), mineAbroad: mine.reduce((a, s) => a + s.mineAbroad, 0), q: whole.q.map((_, i) => mine.reduce((a, s) => a + s.q[i], 0)) };
    const total = T.n, nat = S.country === 'otro' ? null : NAMES[S.country];
    const rank = S.st ? [...all].sort((a, b) => b.n - a.n).findIndex((s) => s.id === S.st) + 1 : 0;
    const best = [...mine].sort((a, b) => b.n - a.n)[0];
    const half = T.q.length / 2, qm = Math.max(1, ...T.q), first = this.atlas.meta ? this.atlas.meta.quarters[0].split('-Q').map(Number) : [2025, 1];
    const span = (n) => { const k = first[0] * 4 + first[1] - 1 + n * 4, at = (z) => { const y = Math.floor(z / 4), r = z % 4; return ['oct', 'ene', 'abr', 'jul'][r] + ' ' + (r ? y : y - 1); }, e = k + 3, ey = Math.floor(e / 4), er = e % 4; return at(k) + ' a ' + ['dic', 'mar', 'jun', 'sep'][er] + ' ' + (er ? ey : ey - 1); };
    // empresas
    const wrap = (list, tag) => list.map((f) => { const saved = S.saved.some((x) => x.id === f.id), key = (tag || '') + f.id, open = S.open === key, t = f.city; return { ...f, saved, open, bg: open ? c.soft : 'transparent', rows: open ? '1fr' : '0fr', vis: open ? 'visible' : 'hidden',
      place: (t ? cityName(t.name) + ', ' + t.state : 'Varias ciudades') + (f.states > 1 ? ' y ' + (f.states - 1) + (f.states > 2 ? ' estados más' : ' estado más') : ''),
      pay: tag || S.sort === 'n' ? num(f.n) : S.sort === 'pay' ? money(f.med) : num(f.mine || 0), unit: tag || S.sort === 'n' ? 'aprobadas' : S.sort === 'pay' ? 'al año' : 'green cards', heartO: saved || open || S.rowOn === key ? 1 : 0, heart: saved ? ICON.heartOn : ICON.heartOff, saveLabel: (saved ? 'Quitar ' : 'Guardar ') + f.name,
      facts: [['Visas H-1B', num(f.lca)], ['Green cards', num(f.perm)], ['Sueldo típico', money(f.med)], ['La mitad gana', f.p25 === f.p75 ? money(f.p25) : money(f.p25) + ' a ' + money(f.p75)], nat && f.mine !== undefined ? ['De ' + nat, num(f.mine)] : null, f.perm ? ['Desde fuera de EE. UU.', num(f.abroad)] : null, ['Última aprobación', when(f.last)]].filter(Boolean),
      show: () => this.setState({ rowOn: key, hl: t ? { x: t.x, y: t.y, name: cityName(t.name) } : null }), hide: () => this.setState({ rowOn: null, hl: null }), toggle: () => this.setState({ open: open ? null : key }), save: () => { const l = saved ? S.saved.filter((x) => x.id !== f.id) : [...S.saved, f]; this.setState({ hl: null, saved: l }); this.keep({ saved: l }); } }; });
    const companies = wrap(S.firms.rows);
    // ciudades
    const towns = this.towns(S);
    const cities = towns.map((t, i) => ({ id: t.cid, name: t.name, n: num(t.n), w: Math.max(3, Math.round(t.n / towns[0].n * 100)) + '%', bg: i ? c.bar : c.hot, back: S.city === t.cid ? c.soft : 'transparent', show: () => this.setState({ hl: { x: t.x, y: t.y, name: t.name } }), hide: () => this.setState({ hl: null }), fly: () => this.pickCity(t) }));
    // sueldo
    const [lo, stepV, bars] = this.atlas.pays(S.prof), barM = Math.max(1, ...bars), minStep = S.min ? clamp(1, Math.round((S.min - lo) / stepV), 18) : 0;
    const hist = bars.map((b, n) => ({ h: Math.round(5 + 57 * b / barM) + 'px', bg: n >= minStep ? c.bar : c.mute }));
    const okStates = all.filter((s) => inRegion(S.region, s.id) && s.n && this.fits(S, s.id)).length;
    // comparar
    const A = all[IDX[S.cmpA]], B = all[IDX[S.cmpB]];
    const row = (label, a, b, f) => { const m = Math.max(a || 0, b || 0, 1), w = (v) => Math.max(6, Math.round(Math.max(0, v) / m * 86)) + '%'; return { label, a: f(a), b: f(b), aw: w(a), bw: w(b), ai: a >= b ? c.ink : c.sub, bi: b >= a ? c.ink : c.sub, ab: a >= b ? c.hot : c.mute, bb: b >= a && a !== b ? c.hot : c.mute }; };
    const cmpRows = [row('Sueldo típico al año', A.pay, B.pay, money), row('Solicitudes en 2 años', A.n, B.n, num), row('Green cards', A.perm, B.perm, num), row('Crecimiento en un año', A.up === null ? -1e9 : A.up, B.up === null ? -1e9 : B.up, (v) => pct(v === -1e9 ? null : v))].concat(nat ? [row('Green cards de ' + nat, A.mine, B.mine, num)] : []);
    // paneles
    const ph = this.phone(S), front = this.front(S), R = this.rects(S), d = S.drag, dockX = (i) => S.w / 2 - 96 + [0, 1, 2, 4, 3, 4][i] * 48;
    const panels = PANELS.map((p, i) => {
      const l = S.lay[p.id], r = R[p.id], held = d && d.id === p.id, on = l.open && !away && (!ph || p.id === front);
      const x = held ? d.x : r.x, y = held ? d.y : r.y, w = held ? d.w : r.w, h = held ? d.h : r.h;
      const flip = r.side === 'right';
      return { id: p.id, title: p.id === 'guardadas' && S.saved.length ? 'Guardadas · ' + S.saved.length : p.title, is: { [p.id]: true }, w: w + 'px', h: h + 'px', z: held ? 27 : l.z,
        t: on ? 'translate(' + Math.round(x) + 'px, ' + Math.round(y) + 'px) scale(' + (held ? 1.025 : 1) + ')' : 'translate(' + Math.round(away ? S.w + 40 : dockX(i) - w / 2) + 'px, ' + Math.round(away ? r.y : S.h - h - 60) + 'px) scale(' + (away ? 1 : 0.2) + ')',
        o: on ? 1 : 0, vis: on ? 'visible' : 'hidden', move: this.still() ? 'none' : held ? 'transform 0s, opacity 0.3s' : S.sizing === p.id ? 'none' : slow(), cur: held ? 'grabbing' : 'grab',
        warm: () => { if (this.state.warm !== p.id) this.setState({ warm: p.id }); }, cool: () => { if (this.state.warm === p.id) this.setState({ warm: null }); }, swapO: S.warm === p.id && !ph ? 1 : 0, swapV: ph ? 'none' : 'grid',
        front: () => { const L = this.state.lay; if (PANELS.some((q) => q.id !== p.id && L[q.id].open && L[q.id].z > L[p.id].z)) this.setState({ lay: this.raise(L, p.id) }); },
        grab: (e) => this.grab(p.id, e), size: (e) => this.size(p.id, e), hl: flip ? '0' : 'auto', hr: flip ? 'auto' : '0', hf: flip ? 'scaleX(-1)' : 'none', hc: flip ? 'nesw-resize' : 'nwse-resize', zoom: Math.round(100 * (FIT.includes(p.id) ? clamp(0.87, Math.min(w / COL, (h - HEAD) / (p.h - HEAD)), 1.75) : clamp(0.9, w / COL, 1.5))) / 100,
        swap: () => this.put({ ...S.lay, [p.id]: { ...l, side: r.side === 'left' ? 'right' : 'left', ord: this.lastOrd(S.lay, r.side === 'left' ? 'right' : 'left') } }, { hint: false }), swapLabel: r.side === 'left' ? 'Pasar a la derecha' : 'Pasar a la izquierda',
        close: () => { if (p.id === 'comparar') this.manual = false; if (ph) { this.put({ ...S.lay, ...Object.fromEntries(PANELS.map((q) => [q.id, { ...S.lay[q.id], open: false }])) }, { hl: null }); return; } this.focus('[data-dock="' + (EXTRA.includes(p.id) ? 'mas' : p.id) + '"]'); this.put({ ...S.lay, [p.id]: { ...l, open: false } }, { hl: null }); }, closeLabel: 'Cerrar ' + p.title };
    });
    const g = d && d.side !== 'free' ? R[d.id] : null;
    const hov = S.hover ? all[IDX[S.hover]] : null;
    const chg = (patch) => { this.manual = false; this.setState({ st: null, city: null, open: null, ...patch }); };
    const field = (k, name, text, icon) => { const open = S.menuOpen && S.menu.id === k, lit = open || S.bar === k; return { text, icon, open, aria: name + ': ' + text, tap: (e) => this.openMenu(k, e), ring: S.bar === k && this.kb && !open ? '0 0 0 2.5px ' + c.acc : 'none', bg: lit ? c.soft : 'transparent', op: lit ? 1 : 0, mv: open ? 'rotate(180deg)' : lit ? 'none' : 'translateY(-5px)', turn: open ? 'rotate(180deg)' : 'none', over: () => this.setState({ bar: k }), out: () => { if (this.state.bar === k) this.setState({ bar: null }); } }; };
    const F = S.finale && S.st ? all[IDX[S.st]] : best;
    const set = { prof: (e) => this.setState({ prof: e.target.value, area: PROFS[e.target.value].area, min: 0, open: null, ...(S.city ? { city: null } : {}) }), country: (e) => { const id = e.target.value; this.nation(id); this.setState({ country: id, open: null, ...(id === 'otro' ? { sort: S.sort === 'country' ? 'n' : S.sort, metric: S.metric === 'pais' ? 'sol' : S.metric } : {}) }); }, region: (e) => chg({ region: e.target.value, lay: this.calm(S.lay) }), st: (e) => { this.manual = false; const id = e.target.value || null; this.setState({ ...(id && S.lay.comparar.open && id !== S.cmpB ? { cmpA: id } : {}), st: id, city: null, open: null, region: id && !inRegion(S.region, id) ? 'todo' : S.region }); }, cmpA: (e) => { this.manual = false; const v = e.target.value; this.setState(v === S.cmpB ? { cmpA: v, cmpB: S.cmpA } : { cmpA: v }); }, cmpB: (e) => { this.manual = false; const v = e.target.value; this.setState(v === S.cmpA ? { cmpB: v, cmpA: S.cmpB } : { cmpB: v }); }, metric: (e) => this.setState({ metric: e.target.value }) };
    const tidy = () => {
        this.manual = false;
        const out = this.fresh(), sum = { left: 0, right: 0 };
        PANELS.forEach((p) => { const open = S.lay[p.id].open; if (!open) { out[p.id] = { ...out[p.id], open: false }; return; } const side = sum.right <= sum.left ? 'right' : 'left'; out[p.id] = { ...out[p.id], open, side, ord: sum[side] }; sum[side] += p.h; });
        this.put(out, { hint: false });
      };
    const flip = () => { const dark = !S.dark; this.setState({ dark }); this.keep({ dark }); };
    const zin = () => this.zoom(1.6, null, true), zout = () => this.zoom(1 / 1.6, null, true), fit = () => { if (this.manual) { this.manual = false; this.aim = this.goal(); this.kick(); } else this.up(true); };
    const M = S.menu, mid2 = M ? M.id : null, byName = [...all].sort((a, b) => a.name.localeCompare(b.name, 'es'));
    const toggle = (id) => { if (S.lay[id].open) this.put({ ...S.lay, [id]: { ...S.lay[id], open: false } }, { hl: null }); else this.show(id, {}); };
    const list = !M ? [] : mid2 === 'prof' ? [{ v: 'todas', label: 'Todas las profesiones', icon: ICON.todas }].concat(AREAS.flatMap((a) => a.profs.map((p, i) => ({ v: p.id, label: p.label, icon: ICON[p.id], head: i ? '' : a.label }))))
      : mid2 === 'country' ? ['otro', ...COUNTRIES.map((q) => q.id)].map((k) => ({ v: k, label: NAMES[k] || 'Cualquier país', flag: flag(k) }))
      : mid2 === 'region' ? REGIONS.map((r) => ({ v: r.id, label: zoneName(r.id), note: num(this.stat(S.prof, S.country, r.id === 'todo' ? 'US' : r.id).n) }))
      : mid2 === 'metric' ? Object.keys(METRICS).concat(nat ? ['pais'] : []).map((k) => ({ v: k, label: METRICS[k] || 'Gente de ' + nat }))
      : mid2 === 'mas' ? [
        { label: 'Sueldo mínimo', icon: ICON.sueldo, act: () => toggle('sueldo'), on: S.lay.sueldo.open },
        { label: 'Guardadas', icon: ICON.guardadas, note: S.saved.length ? String(S.saved.length) : '', act: () => toggle('guardadas'), on: S.lay.guardadas.open },
        ...(ph ? [] : [{ label: 'Ordenar paneles', icon: ICON.tidy, act: tidy }]),
        { label: S.dark ? 'Modo claro' : 'Modo oscuro', icon: S.dark ? ICON.sun : ICON.moon, act: flip },
        { label: 'Acercar', icon: ICON.zin, act: zin, stay: 1, head: 'Mapa' }, { label: 'Alejar', icon: ICON.zout, act: zout, stay: 1 }, { label: 'Centrar', icon: ICON.fit, act: fit },
        { label: 'Cómo leer los datos', icon: ICON.docencia, act: () => { location.href = '/datos'; }, head: 'Ayuda' }]
      : (mid2 === 'st' ? [{ v: '', label: zoneName(S.region), note: num(this.stat(S.prof, S.country, S.region === 'todo' ? 'US' : S.region).n) }] : []).concat(byName.map((s) => ({ v: s.id, label: s.name, note: num(s.n) })));
    const cur = !M || mid2 === 'mas' ? null : mid2 === 'st' ? S.st || '' : S[mid2];
    const pop = { role: mid2 === 'mas' ? 'menu' : 'listbox', label: { prof: 'Tu profesión', country: 'Vienes de', region: 'Vivirías en', metric: 'El mapa muestra', st: 'Estado', cmpA: 'Primer estado', cmpB: 'Segundo estado', mas: 'Más' }[mid2] || 'Opciones',
      x: (M ? M.x : 0) + 'px', top: M && !M.over ? M.y + 'px' : 'auto', bottom: M && M.over ? M.y + 'px' : 'auto', w: (M ? M.w : 224) + 'px', h: (M ? M.h : 300) + 'px', bg: c.pop, from: M && M.over ? '50% 100%' : '50% 0%', t: S.menuOpen ? 'none' : M && M.over ? 'translateY(8px) scale(0.96)' : 'translateY(-8px) scale(0.96)', o: S.menuOpen ? 1 : 0, vis: S.menuOpen ? 'visible' : 'hidden',
      items: list.map((q, i) => { const on = mid2 === 'mas' ? !!q.on : q.v === cur; return { label: q.label, icon: q.icon || null, flag: q.flag || null, head: q.head || '', note: q.note || '', on, role: mid2 === 'mas' ? 'menuitem' : 'option', gap: q.icon || q.flag ? '0' : '7px', tick: on ? 'block' : 'none', fw: on ? 600 : 500, bg: S.menuOn === i ? (on ? c.tint : c.soft) : on ? c.tint : 'transparent', ink: c.ink, over: () => { if (this.state.menuOn !== i) this.setState({ menuOn: i }); }, pick: () => { if (q.act) { if (!q.stay) this.shut(this.kb); q.act(); } else { this.shut(true); if (!on) set[mid2]({ target: { value: q.v } }); } } }; }) };
    const go1 = S.intro === 2, late = S.intro === 0 || go1;
    const logo = MARK.map(([x, y, r], n) => ({ x, y, r, c: n === 12 ? c.hot : S.dark ? '#8FA8FF' : '#1535B8' }));
    return { logo, hello: { o: S.intro ? 1 : 0, vis: S.intro ? 'visible' : 'hidden', skip: () => this.open(), shift: late && S.intro !== 1 ? 'none' : 'translateX(177px)',
        dots: logo.map((d, n) => ({ ...d, t: late ? 'none' : n === 12 ? 'translateY(-46px) scale(0.4)' : 'scale(0)', o: late ? 1 : 0, tr: n === 12 ? 'transform 0.7s cubic-bezier(0.34, 1.45, 0.5, 1) 0.78s, opacity 0.2s 0.78s' : 'transform 0.5s cubic-bezier(0.34, 1.5, 0.64, 1) ' + (0.05 + n * 0.055).toFixed(3) + 's, opacity 0.15s ' + (0.05 + n * 0.055).toFixed(3) + 's' })),
        word: WORD.map(([ch, k], n) => ({ ch, k: k + 'em', o: late ? 1 : 0, t: late ? 'none' : 'translateX(-22px)', d: (1.32 + n * 0.045).toFixed(3) + 's' })) },
      home: () => { this.manual = false; this.setState({ st: null, city: null, open: null, region: 'todo', lay: this.calm(S.lay) }); },
      ask: { over: () => this.setState({ askOn: true }), out: () => this.setState({ askOn: false }), bg: S.askOn ? c.soft : 'transparent', o: S.askOn ? 1 : 0 },
      fin: { mv: S.finale ? 'translate(-50%, 0) scale(1)' : 'translate(-50%, 60px) scale(0.94)', o: S.finale ? 1 : 0, vis: S.finale ? 'visible' : 'hidden', prof: S.prof === 'todas' ? 'todo EE. UU.' : PROFS[S.prof].label.toLowerCase().replace(/ ia$/, ' IA'), name: F.name, more: S.finale ? all.filter((s) => inRegion(S.region, s.id) && s.id !== S.st).sort((a, b) => b.n - a.n).slice(0, 3).map((s) => ({ name: s.name, pick: () => { this.manual = false; this.setState({ st: s.id }); } })) : [], lead: F.id === [...all].filter((s) => inRegion(S.region, s.id)).sort((a, b) => b.n - a.n)[0].id ? 'Donde más contratan en ' : 'También contratan en ', text: money(F.pay) + ' al año y ' + num(F.n) + ' solicitudes aprobadas en 2 años' + (nat && F.mine ? '. ' + num(F.mine) + (F.mine === 1 ? ' green card fue' : ' green cards fueron') + ' para gente de ' + nat : '') + '.', see: () => { this.manual = false; this.focus('[data-panel="resumen"]'); const lay = this.calm(S.lay); this.put({ ...lay, resumen: { ...lay.resumen, open: true } }, { finale: false }); }, all: () => { this.manual = false; this.setState({ finale: false, st: null, region: 'todo', lay: this.calm(S.lay) }); } },
      blur: S.busy || S.drag || S.sizing ? 'none' : 'blur(26px) saturate(1.7)', card: S.busy || S.drag || S.sizing ? c.solid : c.card,
      c, rootRef: this.rootRef, mapRef: this.mapRef, tipRef: this.tipRef, mapCursor: S.hover ? 'pointer' : 'grab',
      mapLabel: 'Mapa de puntos de Estados Unidos: más grande y oscuro donde hay más solicitudes. Para elegir un estado sin el mouse, usa el menú del panel Resumen',
      tipOp: hov ? 1 : 0, tip: hov ? { name: hov.name, a: num(hov.n) + ' solicitudes en 2 años' + (nat && hov.mine ? ', ' + num(hov.mine) + ' de ' + nat : ''), b: money(hov.pay) + ' al año' + (hov.up === null ? '' : ', ' + pct(hov.up)) } : { name: '', a: '', b: '' },
      question: QUESTIONS[Math.min(S.step, 3)], options, ph, dens: ph ? { h: '46px', i: '36px', f: '26px', m: '8px 0 10px', p: '12px 16px 16px', g: '2px' } : S.h < 700 ? { h: '46px', i: '36px', f: '30px', m: '14px 0 14px', p: '18px 20px', g: '6px' } : { h: '58px', i: '44px', f: '38px', m: '26px 0 20px', p: '24px', g: '8px' }, noteOn: !S.intro, noteX: quiz ? 'auto' : '20px', noteR: quiz ? '20px' : 'auto', noteT: quiz ? '66px' : 'auto', noteB: quiz ? 'auto' : '16px', quizCols: S.step === 2 ? '1fr 1fr' : '1fr', stepLabel: 'Pregunta ' + Math.min(4, S.step + 1) + ' de 4', bars: [0, 1, 2, 3].map((n) => ({ bg: n <= S.step ? c.acc : c.soft })),
      first: S.step === 0, backOp: S.step === 0 ? 0.35 : 1, back: () => go(Math.max(0, S.step - 1), {}), skip: () => go(4, { ...(S.step === 0 ? { prof: 'todas' } : {}), touched: { ...seen, area: 1 } }), restart: () => go(0, { askOn: false, min: 0 }),
      quizMove: ph ? (quiz && !S.intro ? 'none' : 'translateY(110%)') : quiz && !S.intro ? 'translate(0, -50%)' : 'translate(-560px, -50%)', quizOp: quiz && !S.intro ? 1 : 0, quizVis: quiz && !S.intro ? 'visible' : 'hidden', brandO: quiz && !S.intro ? 1 : 0, appOp: away ? 0 : 1, appVis: away ? 'hidden' : 'visible', topMove: away ? 'translate(-50%, -90px)' : 'translate(-50%, 0)', dockMove: away ? 'translate(-50%, 120px)' : 'translate(-50%, 0)',
      prof: S.prof, country: S.country, region: S.region, 
      bar: { prof: field('prof', 'Tu profesión', PROFS[S.prof].label, ICON[S.prof]), country: field('country', 'Vienes de', nat || 'Cualquier país', flag(S.country)), region: field('region', 'Vivirías en', zoneName(S.region), ''), metric: field('metric', 'El mapa muestra', METRICS[S.metric] || 'Gente de ' + nat, ''), st: field('st', 'Estado', S.st ? all[IDX[S.st]].name : zoneName(S.region), ''), cmpA: field('cmpA', 'Primer estado', A.name, ''), cmpB: field('cmpB', 'Segundo estado', B.name, '') },
      glass: S.busy ? c.solid : c.glass, blurT: S.busy ? 'none' : 'blur(26px) saturate(1.7)', pop,
      chip: { o: S.min > 0 && !away ? 1 : 0, vis: S.min > 0 && !away ? 'visible' : 'hidden' }, minChip: 'Desde ' + money(S.min), dropMin: () => this.setState({ min: 0 }),

      ghost: g ? { w: g.w + 'px', h: g.h + 'px', t: 'translate(' + g.x + 'px, ' + g.y + 'px)', o: 1 } : { w: COL + 'px', h: '300px', t: 'translate(' + (d && d.x > S.w / 2 ? S.w - EDGE - this.colW(S, 'right') : EDGE) + 'px, ' + TOP + 'px)', o: 0 },
      panels, dock: PANELS.filter((p) => !EXTRA.includes(p.id)).map((p) => { const on = S.lay[p.id].open && (!ph || p.id === front); return { id: p.id, menu: '', label: p.dock || p.title, icon: ICON[p.id], on, ink: on ? c.acc : c.sub, dot: on ? 1 : 0, tip: S.dockOn === p.id && !ph ? 1 : 0, tipMv: S.dockOn === p.id ? 'translate(-50%, 0)' : 'translate(-50%, 6px) scale(0.92)', grow: S.dockOn === p.id ? 'translateY(-3px) scale(1.24)' : 'none', over: () => this.setState({ dockOn: p.id }), out: () => { if (this.state.dockOn === p.id) this.setState({ dockOn: null }); }, pick: () => { if (p.id === 'comparar') this.manual = false; if (on && ph) this.put({ ...S.lay, ...Object.fromEntries(PANELS.map((q) => [q.id, { ...S.lay[q.id], open: false }])) }, { hl: null }); else if (on) this.put({ ...S.lay, [p.id]: { ...S.lay[p.id], open: false } }, { hl: null }); else this.show(p.id, p.id === 'comparar' && S.st ? { cmpA: S.st, cmpB: S.st === S.cmpB ? (S.st === 'TX' ? 'CA' : 'TX') : S.cmpB } : {}); } }; }).concat((() => { const on = EXTRA.some((q) => S.lay[q].open && (!ph || q === front)), open = S.menuOpen && S.menu.id === 'mas'; return [{ id: 'mas', menu: 'mas', label: 'Más', icon: DOTS3, on: open, ink: on || open ? c.acc : c.sub, dot: on ? 1 : 0, tip: S.dockOn === 'mas' && !open && !ph ? 1 : 0, tipMv: S.dockOn === 'mas' ? 'translate(-50%, 0)' : 'translate(-50%, 6px) scale(0.92)', grow: S.dockOn === 'mas' ? 'translateY(-3px) scale(1.24)' : 'none', over: () => this.setState({ dockOn: 'mas' }), out: () => { if (this.state.dockOn === 'mas') this.setState({ dockOn: null }); }, pick: (e) => this.openMenu('mas', e, true) }]; })()),
      hintOp: S.hint && !ph && !away && !S.st && S.region === 'todo' ? 1 : 0,
      allName: S.region === 'todo' ? 'Todo el país' : REGIONS.find((r) => r.id === S.region).label,
      noteO: ph ? 0 : !quiz && PANELS.some((p) => S.lay[p.id].open && R[p.id].side === 'left') && !S.finale ? 0 : 1,
      stSel: S.st || '', 
      salary: money(T.pay), low: money(T.p25), high: money(T.p75), trendLabel: 'Solicitudes aprobadas por trimestre: ' + T.q.map(num).join(', '),
      years: [0, 1].map((n) => ({ id: n, n: num(T.q.slice(n * half, (n + 1) * half).reduce((a, b) => a + b, 0)), y: span(n), bars: T.q.slice(n * half, (n + 1) * half).map((v) => ({ h: Math.round(5 + v / qm * 43) + 'px', bg: n ? c.bar : c.mute })) })),
      sentence: none ? (S.st ? all[IDX[S.st]].name + ' no llega' : 'Ningún estado llega') + ' a tu sueldo mínimo de ' + money(S.min) + '. Aquí ves los datos sin ese filtro.' : !total ? 'No hay solicitudes aprobadas aquí en los últimos dos años.' : S.st ? all[IDX[S.st]].name + ' es el n.º ' + rank + ' del país, con ' + num(total) + (total === 1 ? ' solicitud aprobada' : ' solicitudes aprobadas') + ' en 2 años.' : 'Donde más contratan es ' + best.name + ', con ' + num(best.n) + ' de las ' + num(total) + ' solicitudes aprobadas en 2 años.',
      own: nat && total ? (T.mine ? num(T.mine) + (T.mine === 1 ? ' green card fue para una persona de ' : ' green cards fueron para gente de ') + nat + (T.mineAbroad ? ', ' + num(T.mineAbroad) + ' desde fuera de EE. UU.' : '.') : 'Sin green cards para gente de ' + nat + ' aquí en estos dos años.') + (S.country === 'MX' ? ' México también tiene la visa TN, que no pasa por estos datos.' : S.country === 'CL' ? ' Chile tiene su propio cupo, la visa H-1B1.' : '') : '',
      openFirms: () => this.show('empresas', {}), openCmp: () => { this.manual = false; const a = S.st || best.id; this.show('comparar', { cmpA: a, cmpB: a === S.cmpB ? (a === 'TX' ? 'CA' : 'TX') : S.cmpB }); },
      sorts: [['n', 'Más patrocinan'], ['pay', 'Mejor sueldo']].concat(nat ? [['country', 'De ' + nat]] : []).map(([id, label]) => ({ id, label, on: S.sort === id, bg: S.sort === id ? c.acc : c.soft, ink: S.sort === id ? c.acc : c.sub, pick: () => this.setState({ sort: id }) })),
      companies, busy: S.firms.busy, noFirms: S.firms.busy || companies.length ? '' : S.firms.fail ? 'No pudimos cargar las empresas. Revisa tu conexión e intenta otra vez.' : S.q ? 'Ninguna empresa con ese nombre patrocinó aquí en los últimos dos años.' : S.sort === 'country' ? 'Ninguna empresa patrocinó aquí a gente de ' + nat + ' con estos filtros.' : S.min ? 'Ninguna empresa llega a ese sueldo. Baja el mínimo para ver más.' : 'No hay empresas con estos filtros.', wider: S.firms.scope && S.firms.scope !== S.prof && companies.length ? 'No patrocinó en ' + PROFS[S.prof].label.toLowerCase() + '. Esto es en todas las profesiones.' : '', find: { q: S.q, set: (e) => this.setState({ q: e.target.value, open: null }), clear: () => this.setState({ q: '', open: null }) }, more: { on: companies.length > 0 && S.firms.total > companies.length, go: () => this.moreFirms(), text: 'Ver más de ' + num(S.firms.total) }, fail: S.fail, retry: () => this.load(), cityName: S.city ? (this.atlas.city(S.city) || {}).name : '', dropCity: () => this.setState({ city: null, open: null }), savedList: wrap(S.saved, 'g:'), noSaved: !S.saved.length, cities, noCities: !cities.length,
      minText: S.min ? money(S.min) + ' o más' : 'Cualquiera', minNote: okStates + (okStates === 1 ? ' estado' : ' estados'), hist, minStep, setMin: (e) => { const n = +e.target.value; this.setState({ min: n ? lo + n * stepV : 0 }); },
      cmpA: S.cmpA, cmpB: S.cmpB, cmpRows,

      crumb: { top: ph ? '122px' : 'auto', bottom: ph ? 'auto' : '84px', o: !away && (S.st || S.city || S.region !== 'todo') && !S.lay.comparar.open ? 1 : 0, vis: !away && (S.st || S.city || S.region !== 'todo') && !S.lay.comparar.open ? 'visible' : 'hidden', text: S.city ? all[IDX[S.st]].name : S.st && S.region !== 'todo' ? REGIONS.find((r) => r.id === S.region).label : 'Todo el país', go: () => this.up(false) } };
  }

  render() {
    const v = this.view_();
    return (
      <div ref={v.rootRef} style={{ position: 'relative', boxSizing: 'border-box', height: '100dvh', minHeight: '480px', overflow: 'clip', userSelect: 'none', WebkitUserSelect: 'none', background: v.c.bg, color: v.c.ink, colorScheme: v.c.scheme, fontFamily: 'var(--font-onest), system-ui, sans-serif', WebkitTapHighlightColor: 'transparent', transition: 'background 0.5s, color 0.5s' }}>
        <canvas ref={v.mapRef} role="img" aria-label={v.mapLabel} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', touchAction: 'none', cursor: v.mapCursor }} />
        <div ref={v.tipRef} style={{ position: 'absolute', left: 0, top: 0, zIndex: 60, pointerEvents: 'none', opacity: v.tipOp, transition: 'opacity 0.18s', background: v.c.tipBg, color: v.c.tipInk, borderRadius: '18px', padding: '10px 16px', whiteSpace: 'nowrap', fontSize: '14px', lineHeight: 1.45 }}>
          <strong style={{ fontSize: '16px', fontWeight: 600 }}>{v.tip.name}</strong>
          <br />
          {v.tip.a}
          <br />
          {v.tip.b}
        </div>
        <div style={{ position: 'absolute', left: '50%', top: v.crumb.top, bottom: v.crumb.bottom, zIndex: 27, padding: '4px', borderRadius: '26px', background: v.card, backdropFilter: v.blur, WebkitBackdropFilter: v.blur, boxShadow: v.c.shadow, transform: 'translateX(-50%)', opacity: v.crumb.o, visibility: v.crumb.vis, transition: 'opacity 0.35s, visibility 0.35s' }}>
          <button type="button" onClick={v.crumb.go} style={{ height: '40px', padding: '0 16px 0 8px', border: 0, borderRadius: '20px', background: 'transparent', color: v.c.ink, font: 'inherit', fontSize: '14px', fontWeight: 600, whiteSpace: 'nowrap', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Icon of={ICON.back} size={22} />
            {v.crumb.text}
          </button>
        </div>
        <div aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, zIndex: 9, boxSizing: 'border-box', width: v.ghost.w, height: v.ghost.h, borderRadius: '30px', background: v.c.ghost, transform: v.ghost.t, opacity: v.ghost.o, pointerEvents: 'none', transition: 'transform 0.35s cubic-bezier(0.32, 0.72, 0, 1), height 0.35s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.25s' }} />
        <div style={{ position: 'absolute', left: '50%', bottom: '92px', zIndex: 28, padding: '10px 18px', borderRadius: '22px', background: v.card, backdropFilter: v.blur, WebkitBackdropFilter: v.blur, boxShadow: v.c.shadow, fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap', pointerEvents: 'none', transform: 'translateX(-50%)', opacity: v.hintOp, transition: 'opacity 0.5s' }}>Arrastra un panel por arriba y suéltalo en un borde para encajarlo</div>
        <Link href="/datos" style={{ maxWidth: 'calc(50% - 160px)', position: 'absolute', left: v.noteX, right: v.noteR, top: v.noteT, bottom: v.noteB, opacity: v.noteO, visibility: v.noteO ? 'visible' : 'hidden', transition: 'opacity 0.3s', zIndex: 5, fontSize: '13px', color: v.c.sub, textDecoration: 'none' }}>Datos oficiales de EE. UU. Cómo leerlos</Link>
        <Intro v={v} />
        <Quiz v={v} />
        <Header v={v} />
        <Finale v={v} />
        <Panels v={v} />
        <Dock v={v} />
        <Menu v={v} />
        {v.fail && (
          <div role="alert" style={{ position: 'absolute', left: '50%', top: '50%', zIndex: 95, transform: 'translate(-50%, 110px)', display: 'flex', alignItems: 'center', gap: '14px', color: v.c.ink, fontSize: '15px' }}>
            No pudimos cargar los datos.
            <button type="button" onClick={v.retry} style={{ minHeight: '44px', padding: '0 18px', border: 0, borderRadius: '22px', background: v.c.acc, color: v.c.accInk, font: 'inherit', fontWeight: 600, cursor: 'pointer' }}>Reintentar</button>
          </div>
        )}
      </div>
    );
  }
}
