import test from 'node:test';
import assert from 'node:assert/strict';
import { treasureProgress } from '../client/js/treasures.js';

const groups = { dig: ['Shiny Rock'], bug: ['Ladybug'], bird: ['Blue Jay', 'Mallard'], fish: ['Bluegill'] };
const found = journal => treasureProgress(journal, groups).filter(pin => pin.found);

test('treasures use an existing journal without changing it or counting duplicates', () => {
  assert.equal(found({}).length, 0);
  const journal = Object.freeze({ Mallard: 3, 'Blue Jay': 1, '📍 Lake': 2, '📍 School': 1, 'Photo of Lake': 1 });
  assert.equal(found(journal).length, 1);
  assert.match(found(journal)[0].story, /Mallard/);
  assert.equal(found({ ...journal, '📍 Park': 1 }).length, 2);
});

test('every treasure can be credited from an older save', () => {
  const journal = { 'Shiny Rock': 1, Ladybug: 1, 'Blue Jay': 1, Bluegill: 1,
    '📍 A': 1, '📍 B': 1, '📍 C': 1, '✅ Look for treasure': 1 };
  assert.equal(found(journal).length, 6);
});
