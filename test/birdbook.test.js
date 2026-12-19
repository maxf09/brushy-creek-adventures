import test from 'node:test';
import assert from 'node:assert/strict';
import { FACTS, birdPages, NATURE_BOX } from '../client/js/birdbook.js';
import { DISCOVERIES } from '../client/js/game.js';
import { BOARDS } from '../client/js/boards.js';
import { TRAILS, distance } from '../client/js/trails.js';

test('every binocular find has a page with a fact', () => {
  for (const name of DISCOVERIES.bird) assert.ok(FACTS[name], name);
  assert.ok(FACTS['Turtle on a Log']);
});

test('the book shows only birds already spotted, with no blank pages', () => {
  assert.deepEqual(birdPages({}), []);
  assert.deepEqual(birdPages({ Mallard: 2, Bluegill: 1, '✅ Jump rope': 1 }).map(p => p.name), ['Mallard']);
});

test('the nature box stands apart from the chests and play boards', () => {
  for (const thing of [...TRAILS, ...BOARDS]) assert.ok(distance(NATURE_BOX, thing) > 20, thing.id);
});
