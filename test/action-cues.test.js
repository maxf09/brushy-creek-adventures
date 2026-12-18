import test from 'node:test';
import assert from 'node:assert/strict';
import { currentAction, G, ITEMS } from '../client/js/game.js';
import { VEH } from '../client/js/models.js';
import { W } from '../client/js/world.js';

W.entries = [];
G.gear = true;
G.me = { x: 0, z: 0, h: 0, item: 15 };

test('the picture follows each backpack action, including the yo-yo and plane', () => {
  for (let item = 1; item < ITEMS.length; item++) {
    G.me.item = item;
    const action = currentAction();
    assert.equal(action.cue, 'toy');
    assert.equal(action.icon, ITEMS[item].icon);
    assert.ok(action.label);
    assert.equal(typeof action.fn, 'function');
  }
});

test('approaching a ride, boarding and leaving restore the toy cue in order', () => {
  G.me.item = 15;
  const toy = currentAction();
  for (const type of Object.keys(VEH)) {
    const vehicle = { type, n: 0, x: 0, z: 0 };
    G.ents.set('ride', vehicle);
    const ride = currentAction();
    assert.equal(ride.cue, 'ride');
    assert.ok(ride.icon && ride.icon !== toy.icon);
    G.me.veh = vehicle;
    assert.equal(currentAction().cue, 'exit');
    G.me.veh = null;
    G.ents.clear();
    assert.equal(currentAction().label, toy.label);
    assert.equal(currentAction().icon, toy.icon);
  }
});
