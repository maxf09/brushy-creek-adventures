import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { makeKid, poseKid } from '../client/js/models.js';
import { SKIP, SKIPS, SKIP_TIME, TRICKS, TRICK_TIME } from '../client/js/stringtoys.js';

const inParent = (mesh, y) => new Vector3(0, y, 0)
  .multiply(mesh.scale).applyQuaternion(mesh.quaternion).add(mesh.position);

test('each yo-yo trick follows a distinct path from the wrist and winds back up', () => {
  const kid = makeKid(), u = kid.userData, paths = new Set();
  for (const { anim } of TRICKS) {
    const path = [];
    for (let i = 0; i <= 80; i++) {
      poseKid(kid, anim, i * TRICK_TIME / 80, 4);
      const wrist = inParent(u.arms[1], -.39);
      assert.ok(inParent(u.line, -.5).distanceTo(wrist) < 1e-6);
      assert.ok(inParent(u.line, .5).distanceTo(u.wheel.position) < 1e-6);
      assert.ok(u.wheel.position.y >= .196);
      path.push(u.line.scale.y);
    }
    assert.ok(Math.max(...path) > .65);
    assert.ok(path.at(-1) < .20);
    paths.add(JSON.stringify(path));
  }
  assert.equal(paths.size, 5);
});

test('one rope revolution clears the head and passes under both shoes once per skip', () => {
  const kid = makeKid({ hat: 3 }), u = kid.userData;
  for (let i = 0; i < SKIPS; i++) {
    poseKid(kid, SKIP, i * SKIP_TIME / SKIPS);
    assert.ok(inParent(u.rope, 1.2).y > 2);
    poseKid(kid, SKIP, (i + .5) * SKIP_TIME / SKIPS);
    const cord = inParent(u.rope, 1.2);
    assert.ok(cord.y < -.1 && cord.y + u.inner.position.y > .04);
    for (const arm of u.arms) {
      const wrist = inParent(arm, -.39);
      assert.ok(Math.abs(wrist.y - u.rope.position.y) < 1e-6);
      assert.ok(Math.abs(wrist.x) > .53 && Math.abs(wrist.x) < .81);
    }
  }
});

test('players reuse shapes with independent poses and hide them on an ordinary hop', () => {
  const a = makeKid(), b = makeKid();
  poseKid(a, SKIP, 2);
  poseKid(b, SKIP, 8);
  const rope = a.userData.rope;
  assert.equal(rope.geometry, b.userData.rope.geometry);
  poseKid(a, TRICKS[0].anim, 3);
  assert.ok(!rope.visible && b.userData.rope.visible);
  poseKid(a, 16, 4);
  assert.ok(!a.userData.wheel.visible && !a.userData.line.visible);
  poseKid(a, SKIP, 5);
  assert.equal(a.userData.rope, rope);
  assert.equal(rope.rotation.x, 0);
});

test('a friend can see consecutive sets even if the idle frame falls between updates', () => {
  const kid = makeKid(), u = kid.userData;
  poseKid(kid, SKIP, 0);
  poseKid(kid, SKIP, SKIP_TIME);
  assert.ok(u.inner.position.y < .01);
  poseKid(kid, SKIP, SKIP_TIME + SKIP_TIME / (2 * SKIPS));
  assert.ok(u.inner.position.y > .4);
});
