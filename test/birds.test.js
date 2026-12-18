import test from 'node:test';
import assert from 'node:assert/strict';
import { birdArt } from '../client/js/birdart.js';
import { birdDeck } from '../client/js/birds.js';
import { DISCOVERIES } from '../client/js/game.js';

test('each pictured bird is an actual binocular find and gets exactly one turn', () => {
  const ids = [...birdArt.matchAll(/<symbol id="bca-bird-([^"]+)"/g)].map(m => m[1]);
  const deck = birdDeck();
  assert.equal(deck.length, ids.length);
  assert.deepEqual(new Set(deck.map(r => r.answer.id)), new Set(ids));
  assert.equal(new Set(deck.map(r => r.answer.question)).size, deck.length);
  for (const { answer, choices } of deck) {
    assert.ok(DISCOVERIES.bird.includes(answer.name));
    assert.ok(answer.description && answer.hint && answer.fact);
    assert.equal(choices.length, 3);
    assert.equal(new Set(choices.map(b => b.id)).size, 3);
    assert.equal(choices.filter(b => b === answer).length, 1);
  }
});

test('all bird artwork references resolve within a single, namespaced sprite', () => {
  const ids = [...birdArt.matchAll(/id="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(id => id.startsWith('bca-bird-')));
  for (const [, href] of birdArt.matchAll(/href="([^"]+)"/g)) {
    assert.ok(href.startsWith('#') && ids.includes(href.slice(1)), href);
  }
});

test('shuffling varies both the order and the correct position without changing the source cards', () => {
  const original = birdDeck(() => 0.99);
  const shuffled = birdDeck(() => 0);
  assert.notEqual(original[0].answer, shuffled[0].answer);
  for (const { answer, choices } of original) {
    const other = shuffled.find(r => r.answer === answer);
    assert.deepEqual(new Set(other.choices), new Set(choices));
    assert.notEqual(other.choices.indexOf(answer), choices.indexOf(answer));
  }
  assert.deepEqual(birdDeck(() => 0.99), original);
});
