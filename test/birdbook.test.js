import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOSE_UPS } from '../client/js/birdlens.js';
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

test('each close-up has one answer, a hint and a reason for an animal already in the guide', () => {
  assert.deepEqual(Object.keys(CLOSE_UPS).sort(), Object.keys(FACTS).sort());
  for (const [name, { parts, answer, ask, hint, explain }] of Object.entries(CLOSE_UPS)) {
    assert.ok(ask && hint && explain, name);
    assert.ok(parts.length >= 2 && parts.includes(answer), name);
    assert.equal(new Set(parts.map(([label]) => label)).size, parts.length, name);
  }
});

test('circles fit the print and stay separate even on a narrow phone', () => {
  const scale = 256 / 400;
  for (const [name, { parts }] of Object.entries(CLOSE_UPS)) {
    const circles = parts.map(([, x, y, width = 64]) => ({ x, y, r: Math.max(44 / scale, width) / 2 }));
    for (const a of circles) {
      assert.ok(a.x >= a.r && a.x <= 400 - a.r && a.y >= a.r && a.y <= 228 - a.r, name);
      for (const b of circles) {
        if (b !== a) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r, name);
      }
    }
  }
});
