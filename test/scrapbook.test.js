import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL, HINTS, TOOLS, TOTAL, thingsDone } from '../client/js/things.js';

test('one scrapbook entry per label, even for activities shared by several spots', () => {
  const labels = new Set([...ALL.map(a => a.t[0]), ...TOOLS]);
  assert.equal(TOTAL, labels.size);
  assert.deepEqual(new Set(HINTS.map(([label]) => label)), labels);
  assert.equal(thingsDone({ '✅ Play tag': 4, '✅ Retired activity': 1, '📍 Park': 1 }), 1);
  assert.equal(thingsDone(Object.fromEntries([...labels].map(label => ['✅ ' + label, 1]))), TOTAL);
});

test('indoor activities count, with one entry for an exercise shared with the trail', () => {
  const journal = { '✅ Finish a shopping list': 1, '✅ Do jumping jacks': 2, '✅ Play the xylophone': 1 };
  assert.equal(thingsDone(journal), 3);
  assert.equal(HINTS.filter(([label]) => label === 'Do jumping jacks').length, 1);
  assert.ok(HINTS.some(([label, where]) => label === 'Finish a shopping list' && where.includes('grocery')));
});
