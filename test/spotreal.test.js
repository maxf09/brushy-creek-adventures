import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { realThings, parksOf, parkAt, spotted } from '../client/js/spotreal.js';

const square = (x, z, side) => [x, z, x + side, z, x + side, z + side, x, z + side];
const park = { n: 'Test Park', p: square(0, 0, 200) };
const M = {
  parks: [park, { n: 'Test Golf Club', p: square(500, 0, 100) }],
  playgrounds: [{ p: square(10, 10, 10) }],
  pitches: [{ s: 'soccer', p: square(50, 50, 40) }, { s: 'soccer', p: square(100, 50, 40) }],
  pools: [{ p: square(150, 150, 10) }, { p: square(300, 300, 8) }],     // the second is a backyard pool outside the park
  piers: [{ p: square(210, 100, 4) }],                                    // just outside the park line, still counts
  markers: [{ n: 'Old mill', x: 900, z: 900 }],                           // far away, never counts
  benches: [20, 20, 30, 30], trees: [], picnic: [], fitness: [], discgolf: [],
};

test('a park card lists what is really mapped there, grouped by kind', () => {
  const t = realThings(M, park), by = Object.fromEntries(t.map(v => [v.key, v.n]));
  assert.deepEqual(by, { playground: 1, 'soccer field': 2, 'swimming pool': 1, 'fishing pier': 1, bench: 2 });
});

test('golf clubs get no card and only named parks count', () => {
  assert.deepEqual(parksOf({ parks: [...M.parks, { n: '', p: square(0, 0, 5) }] }).map(p => p.n), ['Test Park']);
  assert.equal(parkAt(parksOf(M), 50, 50), park); assert.equal(parkAt(parksOf(M), 550, 50), null);
});

test('walking up to a thing spots it, being far away does not', () => {
  const t = realThings(M, park);
  assert.deepEqual(spotted(t, 17, 17), ['playground', 'bench']);
  assert.deepEqual(spotted(t, 190, 30), []);
});

test('Brushy Creek Lake Park in the real map has a card, with no backyard pools', () => {
  const real = JSON.parse(readFileSync(new URL('../client/data/map.json', import.meta.url)));
  const lake = parksOf(real).find(p => p.n === 'Brushy Creek Lake Park');
  const t = realThings(real, lake);
  assert.ok(t.length >= 3 && t.length <= 6);
  for (const p of parksOf(real)) for (const v of realThings(real, p)) if (v.key === 'swimming pool') for (const a of v.at) assert.ok(parkAt([p], a.x, a.z));
});

test('real park things mapped in OpenStreetMap show on the card too', () => {
  const real = JSON.parse(readFileSync(new URL('../client/data/map.json', import.meta.url)));
  const keys = n => realThings(real, parksOf(real).find(p => p.n === n)).map(t => t.key);
  assert.ok(keys('Pepper Rock Park').includes('zipline'));
  assert.ok(keys('Brushy Creek Lake Park').includes('splash pad'));
});
