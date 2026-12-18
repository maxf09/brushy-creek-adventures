import test from 'node:test';
import assert from 'node:assert/strict';
import { duckPonds, pondClue } from '../client/js/sums.js';
import { THINGS, thingsDone } from '../client/js/things.js';

test('every pond starts below its goal and fits ten ducklings', () => {
  for (const a of [0, .25, .5, .75, .999]) {
    for (const b of [0, .25, .5, .75, .999]) {
      let calls = 0;
      const ponds = duckPonds(() => calls++ % 2 ? b : a);
      assert.equal(ponds.length, 3);
      for (const [i, pond] of ponds.entries()) {
        assert.ok(pond.start > 0 && pond.start < pond.target && pond.target <= 10);
        if (i) assert.ok(pond.target > ponds[i - 1].target);
      }
    }
  }
});

test('clues give the remaining difference in either direction', () => {
  assert.match(pondClue(8, 3), /Add 5/);
  assert.match(pondClue(5, 7), /Take away 2/);
  assert.match(pondClue(10, 10), /Check/);
});

test('the playable sum keeps the original whiteboard order and scrapbook key', () => {
  const board = THINGS.in_board.list;
  assert.deepEqual(board.map(t => t[0]), ['Draw on the whiteboard', 'Solve a sum', 'Write your name']);
  assert.equal(board[1][4], 'sum');
  assert.equal(thingsDone({ '✅ Solve a sum': 5 }), 1);
});
