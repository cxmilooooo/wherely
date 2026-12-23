import assert from 'node:assert/strict';
import test from 'node:test';
import { doc } from '../lib/db.js';
import { BadRequest, firms, parse } from '../lib/firms.js';

const ask = (q) => firms(parse(new URLSearchParams(q)));
const map = JSON.parse(doc('map'));

test('el mapa cuadra: estados, regiones y país', () => {
  for (const [id, p] of Object.entries(map.profs)) {
    const at = (k) => p.areas[k]?.[0] ?? 0;
    const states = Object.keys(p.areas).filter((k) => k.length === 2 && k !== 'US').reduce((t, k) => t + at(k), 0);
    assert.equal(['oeste', 'sur', 'medio', 'noreste'].reduce((t, k) => t + at(k), 0), states, id);
    assert.ok(states <= at('US') && states > at('US') * 0.6, id);
    for (const [k, a] of Object.entries(p.areas)) {
      assert.equal(a[1] + a[2], a[0], `${id} ${k}`);
      assert.equal(a[8].reduce((x, y) => x + y, 0), a[0], `${id} ${k}`);
      assert.ok(a[5] <= a[6] && a[6] <= a[7], `${id} ${k}`);
    }
  }
});
test('todas las profesiones tienen datos y ciudades', () => {
  assert.equal(Object.keys(map.profs).length, 36);
  for (const [id, p] of Object.entries(map.profs)) assert.ok(p.cities.length > 5 && p.pay[2].reduce((a, b) => a + b) > 0, id);
});
test('empresas: orden, páginas y totales', () => {
  const a = ask('prof=software&area=TX&limit=10'), b = ask('prof=software&area=TX&limit=10&offset=10');
  assert.ok(a.total > 1000 && a.rows.length === 10);
  assert.ok([...a.rows, ...b.rows].every((r, i, l) => !i || l[i - 1].n >= r.n));
  assert.equal(new Set([...a.rows, ...b.rows].map((r) => r.id)).size, 20);
});
test('empresas por país', () => {
  const r = ask('country=CO&sort=country');
  assert.ok(r.total > 500 && r.rows.every((x) => x.mine > 0));
  const us = JSON.parse(doc('country:CO')).todas.areas.US[0];
  assert.ok(r.rows[0].mine < us);
});
test('sueldo mínimo y ciudad', () => {
  assert.ok(ask('prof=datos&min=150000').rows.every((r) => r.med >= 150000));
  const city = map.profs.software.cities[0], r = ask(`prof=software&area=${map.cities[city[0]][1]}&city=${city[0]}`);
  assert.ok(r.total > 0 && r.rows[0].n <= city[1]);
});
test('buscador: encuentra, y si no es de esa profesión lo dice', () => {
  assert.ok(ask('q=google').rows.some((r) => /^Google LLC$/i.test(r.name)));
  assert.equal(ask('prof=enfermeria&q=google').scope, 'todas');
  assert.equal(ask('q=zzzzqqq').total, 0);
  assert.equal(ask("q=%' OR 1=1 --").total, 0);
});
test('rechaza lo que no entiende', () => {
  for (const q of ['prof=magia', 'area=XX', 'limit=1000', 'sort=country', 'min=-1', 'city=abc', 'country=ZZ']) assert.throws(() => ask(q), BadRequest, q);
});
