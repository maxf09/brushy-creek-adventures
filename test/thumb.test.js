import test from 'node:test';
import assert from 'node:assert/strict';
import { initThumbTaps } from '../client/js/thumb.js';

test('only the second thumb on a menu control gets a replacement click', () => {
  const handlers = {};
  let hits = 0, blocked = 0, steering = false, over = true;
  const button = { click: () => hits++, contains: () => over };
  const page = { addEventListener(type, fn) { handlers[type] = fn; }, elementFromPoint() {} };
  const reset = initThumbTaps(page, () => steering);
  const touch = (type, x = 1, id = 2, count = 2) => handlers['touch' + type]({
    target: { closest: () => button }, touches: { length: count }, cancelable: true,
    changedTouches: [{ identifier: id, clientX: x, clientY: 2 }], preventDefault: () => blocked++,
  });
  touch('start'); touch('end');
  steering = true;
  touch('start', 1, 1, 1); touch('end', 1, 1);
  touch('start'); touch('move', 17); touch('end');
  touch('start'); touch('cancel'); touch('end');
  touch('start'); reset(); touch('end');
  touch('start'); touch('start', 1, 3, 3); touch('end');
  over = false;
  touch('start'); touch('end');
  assert.equal(hits, 0);
  over = true;
  touch('start'); touch('move', 50, 1); touch('end', 1, 1);
  assert.equal(hits, 0);
  touch('end', 6); touch('end');
  assert.equal(hits, 1);
  assert.equal(blocked, 1);
});
