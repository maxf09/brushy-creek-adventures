import test from 'node:test';
import assert from 'node:assert/strict';
import { showParked } from '../client/js/game.js';

test('a taken ride stays hidden before the first cab call and after a cancellation', () => {
  const bus = { id: 'g0', holder: -1 };
  for (const summon of [undefined, null, { e: { id: 'x0' } }]) {
    assert.equal(showParked(bus, summon, new Set()), false);
    assert.equal(showParked(bus, summon, new Set([bus.id])), false);
  }
});

test('a summoned cab stays visible until boarding and returns after drop-off', () => {
  const cab = { id: 'x0', holder: 3 }, occupied = new Set();
  assert.equal(showParked(cab, { e: cab }, occupied), true);
  occupied.add(cab.id);
  assert.equal(showParked(cab, { e: cab }, occupied), false);
  cab.holder = 0;
  assert.equal(showParked(cab, null, occupied), false);
  occupied.clear();
  assert.equal(showParked(cab, null, occupied), true);
});
