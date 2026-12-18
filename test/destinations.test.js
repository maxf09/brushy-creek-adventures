import test from 'node:test';
import assert from 'node:assert/strict';
import { PLACES, destinationCode, destinationName } from '../client/js/destinations.js';

test('every map stop fits in a multiplayer update and has its own full passenger label', () => {
  for (const name of [...PLACES, 'the lake', 'your pin']) {
    const code = destinationCode(name);
    assert.ok(code.length > 0 && code.length <= 16);
    assert.equal(destinationName(code), name === 'your pin' ? 'a map pin' : name);
  }
});

test('only known, unambiguous destinations appear on the passenger display', () => {
  assert.equal(destinationName('Great Oaks Elem…'), 'Great Oaks Elementary School');
  assert.equal(destinationName('Brushy Creek Co…'), ''); // Community Center or Community Park
  assert.equal(destinationName(1), ''); // seat number
  assert.equal(destinationName('unknown stop'), '');
  assert.equal(destinationCode('unknown stop'), 0);
});
