import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeKid, poseKid } from '../client/js/models.js';
import { flyKite, launchKite, makeKite, LOOP, LOOP_TIME } from '../client/js/kite.js';
import { startTune, poseBreathToy } from '../client/js/breath.js';

function player() {
  return { model: makeKid({}), id: 1, item: 1, anim: 0, h: 0, speed: 0, x: 0, y: 0, z: 0 };
}

test('a steady grip, connected bows and a full kite loop at two frame rates', () => {
  for (const fps of [24, 60]) {
    const p = player(), k = launchKite(p, new THREE.Scene(), makeKite(p.id));
    for (let i = -fps; i <= 3 * fps; i++) {
      p.anim = i < 0 || i / fps > LOOP_TIME ? 0 : LOOP;
      flyKite(k, p, i / fps, 1 / fps, false);
      const wrist = p.model.userData.arms[0].localToWorld(new THREE.Vector3(0, -.37, 0));
      const line = k.line.geometry.attributes.position;
      assert.ok(wrist.distanceTo(new THREE.Vector3().fromBufferAttribute(line, 0)) < 1e-5);
      assert.ok(k.m.position.distanceTo(new THREE.Vector3().fromBufferAttribute(line, line.count - 1)) < 1e-5);
      for (let j = 2; j < k.m.children.length; j++)
        assert.ok(Math.abs(k.m.children[j].position.distanceTo(k.m.children[j - 1].position) - .29) < 1e-5);
      if (i === fps) assert.ok(k.m.position.x < -.75);
      if (i === Math.round(fps * 1.3)) assert.ok(k.m.position.y > 3.6);
      if (i === Math.round(fps * 1.65)) assert.ok(k.m.position.x > .35);
    }
    assert.ok(k.m.position.y < 3.2);
  }
});

test('calm flight rises without a sideways loop and follows a map jump', () => {
  const p = player(), k = launchKite(p, new THREE.Scene(), makeKite(p.id));
  p.anim = LOOP;
  for (let i = 0; i < 120; i++) flyKite(k, p, i / 60, 1 / 60, true);
  p.x = 200;
  flyKite(k, p, 2, 1 / 60, true);
  assert.ok(Math.abs(k.m.position.x - 199.62) < .001);
  assert.equal(k.m.rotation.z, 0);
});

test('a harmonica phrase is five local notes, with the same visible beats for a friend', () => {
  const p = player(), q = player(), sounds = [], songs = [];
  p.item = q.item = 12;
  for (let j = 0; j < 4; j++) {
    assert.ok(startTune(p, j * 3));
    assert.equal(startTune(p, j * 3 + .1), false);
    p.anim = q.anim = p.emote.anim;
    for (let i = 0; i < 100; i++) {
      const t = j * 3 + i / 50;
      for (const a of [p,q]) {
        poseKid(a.model, a.anim, t);
        poseBreathToy(a, t, a === q, a === p ? n => sounds.push(n) : null);
      }
      assert.deepEqual(p.model.userData.notes.map(m => m.visible), q.model.userData.notes.map(m => m.visible));
      assert.equal(q.model.userData.inner.rotation.y, 0);
    }
    songs.push(sounds.splice(0).join('-'));
    assert.equal(songs[j].split('-').length, 5);
    p.emote = null;
  }
  assert.equal(new Set(songs).size, 3);
  assert.equal(songs[0], songs[3]);
});

test('a wand yields to a full-body action and disappears when put away', () => {
  const p = player();
  p.item = 5;
  poseBreathToy(p, 1);
  const wand = p.model.userData.wand;
  assert.ok(wand.visible);
  p.anim = 3;
  poseBreathToy(p, 2);
  assert.equal(wand.visible, false);
  p.item = p.anim = 0;
  poseBreathToy(p, 3);
  assert.equal(wand.visible, false);
});
