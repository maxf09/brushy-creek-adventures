import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { makeKid, poseKid } from '../client/js/models.js';
import { G, EMOTES, emote } from '../client/js/game.js';

test('every spoken preset has its own gesture without changing the shared menu order', () => {
  assert.deepEqual(EMOTES.map(e => e.label), ['Wave', 'Dance', 'Cheer', 'Hi!', 'Follow me', 'Look!', 'Race you', 'Thanks']);
  const poses = new Set();
  for (const phrase of EMOTES.filter(e => e.say)) {
    const kid = makeKid(), u = kid.userData;
    u.gesture = { name: phrase.gesture, start: 3 };
    poseKid(kid, 0, 3.5);
    assert.ok(u.palm.visible);
    poses.add(u.arms[0].quaternion.toArray().join(','));
    poseKid(kid, 0, 6);
    assert.equal(u.gesture, null);
    assert.equal(u.palm.visible, false);
    assert.equal(u.arms[0].rotation.z, -.22);
  }
  assert.equal(poses.size, 5);
});

test('beckoning while running keeps the stride and heading, and gives way to a dive', () => {
  const kid = makeKid(), u = kid.userData;
  kid.rotation.y = 1;
  poseKid(kid, 0, .4, 5);
  const stride = u.legs[0].rotation.x;
  u.gesture = { name: 'beckon', start: 0 };
  poseKid(kid, 0, .4, 5);
  assert.equal(u.legs[0].rotation.x, stride);
  assert.equal(kid.rotation.y, 1);
  const hand = u.palm, reach = hand.rotation.z;
  poseKid(kid, 0, .75, 5);
  assert.equal(u.palm, hand);
  assert.ok(Math.abs(hand.rotation.z - reach) > 1);
  poseKid(kid, 18, .8);
  assert.equal(hand.visible, false);
  assert.equal(u.head.rotation.x, -1.15);
});

test('a bow pivots at the hips without lifting a foot', () => {
  const kid = makeKid(), u = kid.userData;
  u.gesture = { name: 'bow', start: 0 };
  const soles = () => u.legs.map(l => l.localToWorld(new Vector3(0, -.52, 0)).y);
  for (const t of [.3, .7, 1.1, 1.6, 2]) {
    poseKid(kid, 0, t);
    const idle = Math.sin(t * 2) * .01;
    assert.ok(soles().every(y => Math.abs(y - idle) < 1e-6));
  }
});

test('Wave keeps the running stride and the tool arm, even at double speed', () => {
  const wave = EMOTES[0], kid = makeKid(), other = makeKid(), u = kid.userData;
  assert.equal(wave.anim, undefined);
  u.gesture = { name: wave.gesture, start: 0 };
  const sweep = [];
  for (const t of [.45, .78, 1.11]) {
    poseKid(kid, 0, t, 12.4);
    poseKid(other, 0, t, 12.4);
    for (const i of [0, 1]) assert.deepEqual(u.legs[i].rotation.toArray(), other.userData.legs[i].rotation.toArray());
    assert.deepEqual(u.arms[1].rotation.toArray(), other.userData.arms[1].rotation.toArray());
    assert.ok(u.palm.visible);
    sweep.push(u.arms[0].rotation.z);
  }
  assert.ok(Math.max(...sweep) - Math.min(...sweep) > 1);
  poseKid(kid, 9, 1.3);
  assert.equal(u.palm.visible, false);
  poseKid(kid, 0, 3);
  assert.equal(u.gesture, null);
});

test('a dance or cheer cannot take over a trick locally or for friends', () => {
  for (const toy of [5, 7]) {
    const trick = { toy, until: 22 };
    const old = { me: G.me, toast: G.toast, net: G.net };
    try {
      G.me = { emote: trick };
      G.toast = text => assert.match(text, /trick/);
      G.net = { send: () => assert.fail('sent a full-body emote during a trick') };
      emote(1);
      emote(2);
      assert.equal(G.me.emote, trick);
    } finally { Object.assign(G, old); }
  }
});
