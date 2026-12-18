import test from 'node:test';
import assert from 'node:assert/strict';
import { G, setItem } from '../client/js/game.js';

test('changing tools cancels pending discoveries and releases movement', () => {
  const player = G.me = { item: 7, busy: 1.2, then: () => assert.fail('stale discovery'), emote: { fromTool: true } };
  setItem(7);
  assert.ok(player.then, 'selecting the same tool keeps the search');
  setItem(0);
  assert.equal(player.then, null);
  assert.equal(player.emote, null);
  assert.equal(player.busy, 0);
  Object.assign(player, { item: 3, digging: true, busy: .6 });
  setItem(0);
  assert.equal(player.digging, false);
  assert.equal(player.busy, 0);
});

test('a change of tool leaves other actions and released planes alone', () => {
  const wave = { anim: 6, fromSay: true }, flight = { distance: 22 };
  const player = G.me = { item: 14, emote: wave, flight, busy: .5 };
  setItem(0);
  assert.equal(player.emote, wave);
  assert.equal(player.busy, .5);
  assert.equal(player.flight, flight);
});
