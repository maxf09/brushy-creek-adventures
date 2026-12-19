import test from 'node:test';
import assert from 'node:assert/strict';
import { nameOk, FIRST, SECOND } from '../client/js/names.js';

test('mean names, threats and pretend grown-ups are caught, even with numbers or look-alike letters', () => {
  for (const name of ['Loser1', 'Idiot0', 'Crybaby', 'Ihateyou', 'I hate you', 'Killyou', 'K1llyou', 'Stinky',
    'Admin', 'Admin2', 'Teacher', 'Moderator', 'Police', 'Аdmin', 'Аdmіn', 'Fuuuck', 'Sh1t'])
    assert.equal(nameOk(name), false, name);
});

test('ordinary names still work', () => {
  for (const name of ['Maya', 'Killian', 'Cassie', 'Butterfly', 'Modesto', 'Adam', 'Admiral', 'Teagan', 'Liam2',
    'Ava 7', 'José', 'Zoë', 'Hatem', 'Dorothy', 'Clownfish', 'Peacock', 'Dickens'])
    assert.equal(nameOk(name), true, name);
});

test('every ready-made name passes', () => {
  for (const a of FIRST) for (const b of SECOND) {
    const name = a + ' ' + b;
    if (name.length <= 12) assert.ok(nameOk(name), name);
  }
});
