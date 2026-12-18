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
