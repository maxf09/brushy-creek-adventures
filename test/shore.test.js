import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { currentAction, G } from '../client/js/game.js';
import { makeDuck, makeKid, makeRod, poseKid } from '../client/js/models.js';
import { duckSnacks, fishingRig } from '../client/js/shore.js';

test('a bite between HUD updates reels once, even with another tap', () => {
  const me = G.me = { fish: { state: 'wait' } };
  const waiting = currentAction();
  assert.equal(waiting.label, 'Stop fishing');
  me.fish.state = 'bite';
  const bite = currentAction();
  assert.equal(bite.label, 'Reel in!');
  waiting.fn();
  assert.equal(me.fish.state, 'wait');
  assert.equal(G.journal[me.fish.catchName], 1);
  bite.fn();
  assert.deepEqual(Object.values(G.journal), [1]);
});

test('a cast stays attached to the moving tip and the float, then clears on a tool switch', () => {
  const scene = new THREE.Group(), draw = fishingRig(scene, makeDuck(0));
  const model = makeKid(), hand = makeRod(), fish = { x: 4, z: 6, castAt: 0, state: 'wait' };
  const me = { model, hand, item: 2, h: 0, fish };
  model.userData.arms[1].add(hand);
  poseKid(model, 11, 0);
  const [rig] = scene.children, [line, bobber, catchFish, boot, duck, ring] = rig.children;
  const points = line.geometry.attributes.position;
  for (const t of [0, .3, .8, 2]) {
    model.rotation.y = t;
    draw(me, t);
    const tip = hand.localToWorld(new THREE.Vector3(0, 2.4, 0));
    assert.ok(tip.distanceTo(new THREE.Vector3().fromBufferAttribute(points, 0)) < 1e-5);
    assert.ok(Math.abs(points.getX(points.count - 1) - bobber.position.x) < 1e-5);
    assert.ok([...points.array].every(Number.isFinite));
  }
  assert.equal(bobber.position.z, fish.z);
  fish.state = 'bite';
  draw(me, 3.1);
  assert.ok(ring.visible);
  fish.state = 'wait';
  fish.caughtAt = 4;
  for (const [name, expected] of [['Sunfish', catchFish], ['Old Boot', boot], ['Rubber Duck', duck]]) {
    fish.catchName = name;
    draw(me, 4.65);
    assert.deepEqual([catchFish, boot, duck].filter(m => m.visible), [expected]);
    assert.ok(expected.position.y > 1);
    draw(me, 5.45);
    assert.ok(!expected.visible && ring.visible);
  }
  me.item = 0;
  draw(me, 6);
  assert.ok(!rig.visible);
});

test('seeds land only on water, disappear when eaten and reuse one batch', () => {
  const scene = new THREE.Group(), me = { model: makeKid() };
  const snacks = duckSnacks(scene, (x, z) => x === 2 && z === 3);
  const [group] = scene.children, grains = group.children.find(m => m.isInstancedMesh);
  const feeding = { x: 2, z: 3, until: 14 };
  for (let i = 0; i < 3; i++) {
    snacks.toss(me, 2, 3, i);
    snacks.draw(i + 1, [], feeding);
    assert.equal(grains.count, 16);
    assert.equal(scene.children.length, 1);
    snacks.draw(i + 1.1, [{ x: 2, z: 3, on: true }], feeding);
    assert.equal(grains.count, 0);
  }
  snacks.draw(14, [], null);
  assert.ok(!group.visible);
});
