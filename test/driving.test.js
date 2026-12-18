import test from 'node:test';
import assert from 'node:assert/strict';
import { drive, isDriver, rideLabel } from '../client/js/driving.js';
import { THINGS } from '../client/js/things.js';

const parked = () => ({ h: 0, speed: 0 });
function hold(me, x, y, frames, hz = 60) {
  for (let i = 0; i < frames; i++) drive(me, { x, y }, 19, 2, 1 / hz);
}

test('only hand-driven motor vehicles use forward and reverse', () => {
  for (const type of ['car', 'cart', 'firetruck', 'bus']) assert.ok(isDriver(type));
  for (const type of ['kayak', 'bike', 'scooter', 'board', 'trolley', 'cab', undefined]) assert.ok(!isDriver(type));
});

test('a held brake reaches zero before reverse, and releasing stops the car', () => {
  for (const hz of [10, 30, 60, 120]) {
    const me = parked();
    hold(me, .09, 1, hz, hz);
    assert.equal(me.speed, 19);
    hold(me, 0, -1, Math.ceil(hz / 4), hz);
    assert.ok(me.speed < 1e-10 && !me.reversing);
    hold(me, 0, -1, hz, hz);
    assert.equal(me.speed, 5);
    assert.equal(me.reversing, true);
    assert.equal(me.h, 0);
    hold(me, 0, .07, hz, hz);
    assert.equal(me.speed, 0);
    assert.equal(me.reversing, false);
  }
});

test('steering can turn at rest without driving and reverses when backing up', () => {
  const me = parked();
  hold(me, 1, 0, 6);
  assert.ok(me.h < 0);
  assert.equal(me.speed, 0);
  const h = me.h;
  hold(me, 1, -1, 6);
  assert.ok(me.h > h);
});

test('each named ride button fits the space and follows the action list', () => {
  for (const kind of ['bike', 'board', 'scooter', 'trolley', 'cart', 'kayak', 'car', 'bus', 'horn']) {
    const labels = THINGS[kind].list.map((_, i) => rideLabel(kind, i));
    assert.equal(new Set(labels).size, labels.length);
    assert.ok(labels.every(label => label && label.length <= 8));
    assert.equal(rideLabel(kind, labels.length), undefined);
  }
});
