import test from 'node:test';
import assert from 'node:assert/strict';
import { BOARDS, boardProgress, boardBook, foundKey } from '../client/js/boards.js';
import { TRAILS, distance } from '../client/js/trails.js';
import { HINTS } from '../client/js/things.js';
import { DISCOVERIES, ITEMS } from '../client/js/game.js';

const get = (journal, id) => boardProgress(journal, DISCOVERIES).find(board => board.id === id);

test('board games are real game activities and tools', () => {
  const labels = new Set(HINTS.map(([label]) => '✅ ' + label));
  for (const board of BOARDS) {
    assert.ok(board.steps.length >= 3 && board.steps.length <= 4, board.title);
    for (const step of board.steps) {
      assert.ok(step.group ? DISCOVERIES[step.group]?.length : labels.has(step.key), step.title);
      assert.ok(step.item === undefined || ITEMS[step.item], step.title);
    }
  }
});

test('each board stands along a treasure hunt, but not on top of its chest or another board', () => {
  for (const board of BOARDS) {
    const near = Math.min(...TRAILS.map(t => distance(board, t)));
    assert.ok(near >= 15 && near < 250, `${board.title} is ${Math.round(near)} m from the nearest chest`);
    for (const other of BOARDS) if (other !== board) assert.ok(distance(board, other) > 200, `${board.title} and ${other.title}`);
  }
});

test('boards credit old scrapbook play, in any order, without changing the save', () => {
  const journal = Object.freeze({ '✅ Throw the plane': 3, '✅ Jump rope': 1 });
  const maker = get(journal, 'maker');
  assert.equal(maker.count, 2);
  assert.equal(maker.found, false);
  assert.equal(maker.stamped, false);
  const all = get({ ...journal, '✅ Draw with chalk': 1, '✅ Do a yo-yo trick': 1 }, 'maker');
  assert.equal(all.count, 4);
  assert.equal(all.stamped, true);
});

test('lake ranger accepts only known finds and real completed activities', () => {
  assert.equal(get({ Mallard: 1, Bluegill: 1, '✅ Follow a fish': 1 }, 'ranger').stamped, true);
  assert.equal(get({ 'Turtle on a Log': 1, 'Photo of Mallard': 2, 'Fake Fish': 9 }, 'ranger').count, 0);
  const journal = Object.create({ Mallard: 1 });
  journal.Bluegill = -1;
  journal['✅ Follow a fish'] = 0;
  assert.equal(get(journal, 'ranger').count, 0);
});

test('every board can earn its stamp from an existing scrapbook', () => {
  const keys = BOARDS.flatMap(b => b.steps.map(step => step.key || DISCOVERIES[step.group][0]));
  const journal = Object.fromEntries(keys.map(key => [key, 1]));
  assert.ok(boardProgress(journal, DISCOVERIES).every(board => board.stamped));
});

test('the scrapbook lists only boards already found, with no total to chase', () => {
  const ranger = BOARDS.find(b => b.id === 'ranger');
  assert.deepEqual(boardBook({}, DISCOVERIES), []);
  assert.deepEqual(boardBook({ [foundKey(ranger)]: 1, Mallard: 1 }, DISCOVERIES), ['🪧 Lake Ranger: 1 of 3 tried']);
  assert.deepEqual(boardBook({ [foundKey(ranger)]: 1, Mallard: 1, Bluegill: 1, '✅ Follow a fish': 1 }, DISCOVERIES), ['🐢 Lake Ranger stamp']);
});
