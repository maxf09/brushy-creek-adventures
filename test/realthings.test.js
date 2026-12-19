import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { THINGS } from '../client/js/things.js';

const M = JSON.parse(readFileSync(new URL('../client/data/map.json', import.meta.url)));

test('the map keeps the park things people really mapped', () => {
  const kinds = new Set(M.real.map(t => t.k));
  for (const k of ['swing', 'slide', 'merry', 'climb', 'zip', 'splash', 'bubbler', 'statue', 'bleachers', 'flagpole']) assert.ok(kinds.has(k), k);
  for (const t of M.real) assert.ok(Number.isFinite(t.x) && Number.isFinite(t.z), JSON.stringify(t));
});

test('a zipline runs from one real end to the other', () => {
  for (const zip of M.real.filter(t => t.k === 'zip')) assert.ok(Math.hypot(zip.e[0] - zip.x, zip.e[1] - zip.z) >= 10);
});

test('every new park thing has something gentle to do', () => {
  for (const k of ['merry', 'climb', 'bubbler', 'fountain', 'statue', 'bleachers']) assert.ok(THINGS[k]?.list.length >= 2, k);
});

test('both historical markers are on the map once', () => {
  const names = M.markers.filter(m => m.h).map(m => m.n);
  assert.deepEqual(names.sort(), ['Champion Cemetery', 'Granite for the State Capitol']);
});

test('trail names come from the map, not made up', () => {
  assert.ok(M.trails.includes('Brushy Creek Regional Trail'));
});
