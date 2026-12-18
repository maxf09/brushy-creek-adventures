import test from 'node:test';
import assert from 'node:assert/strict';
import { crossing, editStack, evaluateBoard, loadCreek } from '../client/js/builder.js';

const grid = stacks => Object.assign(Array(25).fill(''), stacks);

test('Pip needs a continuous route, with at most one step up or down', () => {
  const bridge = grid({ 11: 'w', 12: 'sw', 13: 'g' });
  assert.deepEqual(crossing(bridge), [10, 11, 12, 13, 14]);
  assert.deepEqual(crossing(editStack(bridge, 12, 's')), []);
  assert.deepEqual(crossing(grid({ 11: 'w', 7: 'w', 13: 'w' })), []);
  assert.deepEqual(crossing(grid({ 11: 'w', 6: 'g', 7: 's', 8: 's' })), [10, 11, 6, 7, 8, 9, 14]);
});

test('creek steps work in either direction, but not on banks or around corners', () => {
  const steps = stacks => evaluateBoard(grid(stacks)).goals[1];
  assert.equal(steps({ 11: 'w', 12: 'ws', 13: 'wss' }), true);
  assert.equal(steps({ 2: 'ssg', 7: 'ws', 12: 'g' }), true);
  assert.equal(steps({ 0: 's', 1: 'ss', 2: 'sss' }), false);
  assert.equal(steps({ 7: 's', 12: 'ss', 13: 'sss' }), false);
});

test('flower patches can turn corners, but only visible flowers touching at an edge count', () => {
  const garden = stacks => evaluateBoard(grid(stacks)).goals[2];
  assert.equal(garden({ 11: 'f', 12: 'gf', 17: 'f' }), true);
  assert.equal(garden({ 11: 'f', 12: 'ffg', 17: 'f' }), false);
  assert.equal(garden({ 3: 'f', 4: 'f', 5: 'f' }), false);
  assert.equal(garden({ 6: 'f', 12: 'f', 18: 'f' }), false);
});

test('edits preserve previous boards, protect the banks and stop at three blocks', () => {
  const board = grid({ 3: 'ssg', 4: 'w' });
  for (const i of [-1, .5, 3, 10, 14, 25]) assert.equal(editStack(board, i, 'f'), board);
  for (const tool of ['-', 'unknown', 'constructor', ['s']]) assert.equal(editStack(board, 1, tool), board);
  const tall = editStack(board, 4, 'f');
  assert.equal(board[4], 'w');
  assert.equal(tall[4], 'wf');
  assert.deepEqual(editStack(tall, 4, '-'), board);
});

test('the fullest board and all stars fit in one small local save', () => {
  const data = new Map();
  const storage = () => ({ getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) });
  const state = loadCreek(storage);
  state.board = Array.from({ length: 25 }, (_, i) => i === 10 || i === 14 ? '' : 'sgf');
  state.earned = 7;
  state.save();
  assert.equal(data.size, 1);
  assert.ok(data.get('bca_creek_v1').length <= 200);
  const restored = loadCreek(storage);
  assert.deepEqual(restored.board, state.board);
  assert.equal(restored.earned, 7);
  assert.ok(restored.canSave);
});

test('invalid data stays untouched and unavailable storage still allows play', () => {
  const raw = (board, earned = 0) => JSON.stringify({ board, earned });
  for (const value of ['{', 'null', raw([]), raw(grid({ 12: 'gggg' })), raw(grid({ 10: 'f' })),
    raw(grid({ 8: '<x>' })), raw(grid({ 12: 1 })), raw(grid(), -1), raw(grid(), 8), ' '.repeat(250) + raw(grid())]) {
    let wrote = false;
    const state = loadCreek(() => ({ getItem: () => value, setItem: () => { wrote = true; } }));
    assert.equal(state.canSave, false);
    assert.deepEqual(state.board, grid());
    state.save();
    assert.equal(wrote, false);
  }
  const denied = loadCreek(() => { throw new Error('disabled'); });
  assert.equal(denied.canSave, false);
  const full = loadCreek(() => ({ getItem: () => null, setItem: () => { throw new Error('full'); } }));
  full.board = editStack(full.board, 12, 's');
  full.save();
  assert.equal(full.canSave, false);
  assert.equal(full.board[12], 's');
});
