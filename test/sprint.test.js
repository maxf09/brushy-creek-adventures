import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOT, RUN_DELAY, runTime, runBoost, TURN_BOOST } from '../client/js/sprint.js';
import { makeKid, poseKid } from '../client/js/models.js';

const forward = { x: 0, y: 1 };
test('holding forward uses elapsed time and caps the boost at every frame rate', () => {
  for (const fps of [15, 30, 60, 120]) {
    const me = { speed: FOOT };
    let ticks = 0;
    while (me.runTime !== RUN_DELAY && ticks < fps * 2) {
      me.runTime = runTime(me, forward, false, false, 1 / fps);
      ticks++;
    }
    assert.ok(Math.abs(ticks / fps - RUN_DELAY) <= 1 / fps + 1e-9);
    assert.equal(runTime(me, forward, false, false, 1 / fps), RUN_DELAY);
  }
});

test('a turn keeps the run at an eased speed, but easing off, pulling back or releasing starts a fresh hold', () => {
  const me = { speed: FOOT, runTime: RUN_DELAY };
  const hold = (x, y) => runTime(me, { x, y }, false, false, .05);
  assert.equal(hold(.4, .91), RUN_DELAY);
  for (const [x, y] of [[1, 1], [-.6, .8], [1, 0], [-.9, -.2]]) assert.equal(hold(x, y), RUN_DELAY);
  assert.equal(runBoost({ x: 0, y: 1 }), 2);
  for (const [x, y] of [[1, 1], [-.6, .8], [1, 0]]) assert.equal(runBoost({ x, y }), TURN_BOOST);
  assert.ok(TURN_BOOST > 1 && TURN_BOOST < 2);
  for (const [x, y] of [[0, .5], [0, -1], [0, 0]]) assert.equal(hold(x, y), 0);
  me.runTime = 0;
  assert.equal(hold(.4, .91), 0);
  assert.equal(hold(-.32, .94), .05);
});

test('sprint is available only when moving freely on foot outdoors', () => {
  const me = { speed: FOOT, runTime: RUN_DELAY };
  for (const state of [{ veh: {} }, { ride: {} }, { slide: {} }, { sit: {} }, { busy: 1 },
    { fish: {} }, { emote: { toy: true } }, { speed: 0 }]) {
    assert.equal(runTime({ ...me, ...state }, forward, false, false, .05), 0);
  }
  assert.equal(runTime(me, forward, true, false, .05), 0);
  assert.equal(runTime(me, forward, false, true, .05), 0);
});

test('running takes more strides and comes back to rest without snapping between steps', () => {
  const steps = speed => {
    const kid = makeKid(), [left, right] = kid.userData.legs;
    let last = 0, count = 0;
    for (let i = 0; i <= 180; i++) {
      poseKid(kid, 0, 100 + i / 60, Math.min(speed, FOOT + i / 6));
      const angle = left.rotation.x;
      assert.equal(angle + right.rotation.x, 0);
      if (i) assert.ok(Math.abs(angle - last) < .26);
      if (last < 0 && angle >= 0) count++;
      last = angle;
    }
    poseKid(kid, 0, 104, 0);
    assert.equal(Math.abs(left.rotation.x), 0);
    return count;
  };
  assert.ok(steps(FOOT * 2) > steps(FOOT));
});

test('a ride that uses the walking pose never picks up the sprint animation', () => {
  const walker = makeKid(), rider = makeKid();
  for (let i = 0; i < 60; i++) {
    poseKid(walker, 0, i / 60, FOOT);
    poseKid(rider, 0, i / 60, FOOT * 2, false);
    assert.equal(walker.userData.legs[0].rotation.x, rider.userData.legs[0].rotation.x);
  }
});
