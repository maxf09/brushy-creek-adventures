import test from 'node:test';
import assert from 'node:assert/strict';
import { playSpots, adventureSpots, cluster, GROUPS, KINDS } from '../client/js/poi.js';
import { BOARDS } from '../client/js/boards.js';
import { TRAILS } from '../client/js/trails.js';

const square = (x, z, side) => [x, z, x + side, z, x + side, z + side, x, z + side];

test('every kind belongs to a group the map can switch on and off', () => {
  const ids = new Set(GROUPS.map(g => g.id));
  for (const [kind, [icon, label, group]] of Object.entries(KINDS)) assert.ok(icon && label && ids.has(group), kind);
});

test('close spots of one kind show as one badge, far ones stay apart', () => {
  assert.equal(cluster([{ x: 0, z: 0 }, { x: 30, z: 0 }, { x: 500, z: 0 }], 60).length, 2);
});

test('a backyard pool stays off the map, a park or community pool shows', () => {
  const world = {
    namedParks: [{ n: 'Test Park', p: square(1000, 0, 200) }],
    zones: [
      { k: 'pool', p: square(0, 0, 8) },          // a backyard pool at a home: 64 m²
      { k: 'pool', p: square(300, 0, 20) },       // a community pool: 400 m²
      { k: 'pool', p: square(1100, 100, 8) },     // a small pool inside a named park
    ],
  };
  const pools = playSpots(world).filter(s => s.kind === 'pool');
  assert.equal(pools.length, 2);
  assert.ok(pools.every(p => p.x > 100));
});

test('sports and play spots come from the built world', () => {
  const world = {
    spots: [{ k: 'hoop', x: 0, z: 0 }, { k: 'hoop', x: 20, z: 0 }, { k: 'ramp', x: 900, z: 0 }, { k: 'mail', x: 5, z: 5 }],
    courts: [{ t: 'goal', x: 400, z: 0 }, { t: 'net', x: 600, z: 0 }],
    zones: [{ k: 'play', p: square(200, 200, 10) }, { k: 'woods', p: square(0, 500, 50) }],
    dock: { x: -50, z: 0 },
  };
  const kinds = playSpots(world).map(s => s.kind).sort();
  assert.deepEqual(kinds, ['dock', 'hoops', 'nets', 'playground', 'skate', 'soccer']);
});

test('every play board shows, but a treasure chest only once its hunt is found', () => {
  assert.equal(adventureSpots(BOARDS, TRAILS, {}).length, BOARDS.length);
  const found = adventureSpots(BOARDS, TRAILS, { '🧭 lake': 2, '💎 pool': 1 }).filter(s => s.kind === 'chest');
  assert.deepEqual(found.map(s => s.label).sort(), ['Lake treasure hunt', 'Splash and play hunt']);
});
