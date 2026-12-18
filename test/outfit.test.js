import test from 'node:test';
import assert from 'node:assert/strict';
import { explorerLook, mixOutfit } from '../client/js/outfit.js';
import { SKIN, HAIR, SHIRT, PANTS, HATS } from '../client/js/models.js';

const parts = { skin: SKIN, hair: HAIR, shirt: SHIRT, pants: PANTS, hat: HATS };

test('invalid and old saves keep usable choices without passing extra fields to a join', () => {
  const saved = Object.freeze({ skin: 2, hair: -1, shirt: '3', pants: 1.5, hat: HATS.length, extra: true });
  assert.deepEqual(explorerLook(saved, parts), { skin: 2, hair: 0, shirt: 0, pants: 0, hat: 0 });
  assert.deepEqual(explorerLook(null, parts), { skin: 0, hair: 0, shirt: 0, pants: 0, hat: 0 });
});

test('mixing clothes changes every garment, leaves skin and hair alone and stays in the palette', () => {
  const look = { skin: 3, hair: 2, shirt: 0, pants: 0, hat: 0 };
  for (const draw of [0, .2, .5, .99, 0]) {
    const before = { ...look };
    mixOutfit(look, parts, () => draw);
    assert.equal(look.skin, 3);
    assert.equal(look.hair, 2);
    for (const item of ['shirt', 'pants', 'hat']) {
      assert.notEqual(look[item], before[item]);
      assert.ok(look[item] >= 0 && look[item] < parts[item].length);
    }
  }
});
