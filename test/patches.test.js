import test from 'node:test';
import assert from 'node:assert/strict';
import { patchRecipes } from '../client/js/patches.js';
import { treasureProgress } from '../client/js/treasures.js';
import { DISCOVERIES } from '../client/js/game.js';

const pairs = [['bird', 'bug'], ['dig', 'place'], ['fish', 'dive']];

test('every pair needs both pins, regardless of pocket order or other discoveries', () => {
  const pins = treasureProgress({}, DISCOVERIES).reverse();
  for (let state = 0; state < 2 ** pins.length; state++) {
    const progress = Object.freeze(pins.map((p, i) => Object.freeze({ ...p, found: !!(state & (1 << i)) })));
    const recipes = patchRecipes(progress);
    assert.deepEqual(recipes.map(r => r.parts.map(p => p.kind)), pairs);
    for (const [i, pair] of pairs.entries()) {
      const ready = pair.every(kind => progress.some(pin => pin.kind === kind && pin.found));
      assert.equal(recipes[i].ready, ready);
      assert.ok(recipes[i].parts.every(pin => progress.includes(pin)));
    }
  }
});

test('repeat discoveries cannot substitute for a missing pin', () => {
  const journal = { Mallard: 9, 'Shiny Rock': 5, Bluegill: 3, '📍 Lake': 5, '📍 Park': 1 };
  const recipes = patchRecipes(treasureProgress(journal, DISCOVERIES));
  assert.deepEqual(recipes.map(r => r.ready), [false, false, false]);
  assert.deepEqual(recipes.map(r => r.parts.find(pin => !pin.found).name), ['Flutter charm', 'Compass', 'Lake coin']);
});

test('an existing scrapbook unlocks all three patches without consuming finds or writing a new key', () => {
  const journal = Object.freeze({
    'Blue Jay': 1, Ladybug: 1, 'Shiny Rock': 1, '📍 Lake': 1, '📍 Park': 1,
    '📍 School': 1, Bluegill: 1, '✅ Look for treasure': 1,
  });
  const progress = treasureProgress(journal, DISCOVERIES);
  const recipes = patchRecipes(progress);
  assert.deepEqual(recipes.filter(r => r.ready).map(r => r.name), ['Glow wings', 'Sun trail', 'Pearl cove']);
  assert.deepEqual(patchRecipes(treasureProgress(journal, DISCOVERIES)), recipes);
});
