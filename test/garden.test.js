import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeKid, poseKid } from '../client/js/models.js';
import { gardenTool, poseGarden, startBloom, POUR, SWEEP } from '../client/js/garden.js';
import { liftFind } from '../client/js/finds.js';

function explorer(item, anim) {
  const p = { item, anim, model: makeKid(), hand: gardenTool(item), h: 0 };
  p.hand.position.set(0, -.4, .05);
  p.model.userData.arms[1].add(p.hand);
  return p;
}

function frame(p, t) {
  poseKid(p.model, p.anim, t);
  poseGarden(p, t);
  p.model.updateMatrixWorld();
  return new THREE.Box3().setFromObject(p.hand.children[0], true);
}

test('two scoops reach ground and throw dirt only after each impact', () => {
  const p = explorer(3, 8);
  for (const start of [0, .65]) {
    assert.ok(frame(p, start).min.y > .3);
    assert.ok(!p.hand.children[1].visible);
    assert.ok(Math.abs(frame(p, start + .325).min.y) < .08);
    frame(p, start + .42);
    assert.ok(p.hand.children[1].visible);
  }
  p.anim = 0;
  frame(p, 1.4);
  assert.equal(p.hand.children.filter(m => m.visible).length, 1);
});

test('two explorers share one net shape but sweep independently and stow it to swim', () => {
  const a = explorer(6, SWEEP), b = explorer(6, 0);
  assert.equal(a.hand.children[0].geometry, b.hand.children[0].geometry);
  const top = frame(a, 0).max.y;
  assert.ok(frame(a, .5).max.y < top - .65);
  assert.ok(Math.abs(frame(b, .5).max.y - top) < .02);
  assert.ok(Math.abs(frame(a, 1).max.y - top) < .02);
  a.anim = 2;
  frame(a, 1.1);
  assert.ok(!a.hand.visible);
  assert.ok(b.hand.visible);
});

test('water falls before the bloom, which keeps growing after putting the can away', () => {
  const p = explorer(10, POUR), flower = new THREE.Sprite();
  startBloom(p, flower, 0);
  frame(p, 0);
  p.anim = 0; // ordinary walking clears the emote
  frame(p, .42);
  assert.equal(p.anim, POUR);
  assert.ok(p.hand.children.some((m, i) => i && m.visible));
  assert.equal(flower.scale.x, 0);
  p.hand = null;
  poseGarden(p, .86);
  const small = flower.scale.x;
  poseGarden(p, 1.21);
  assert.ok(small > 0 && small < flower.scale.x);
  assert.equal(p.bloom, null);
});

test('a discovery rises once, stays still with reduced motion and leaves no sprite behind', () => {
  const picture = new THREE.Sprite(), model = new THREE.Group();
  model.add(picture);
  const p = { model, find: { picture, start: 3, bug: false } };
  liftFind(p, 3, false);
  const y = picture.position.y;
  liftFind(p, 3.5, false);
  assert.ok(picture.position.y > y);
  p.find.bug = true;
  liftFind(p, 3.1, true);
  const position = picture.position.clone();
  liftFind(p, 4, true);
  assert.deepEqual(picture.position, position);
  liftFind(p, 5, false);
  assert.equal(p.find, null);
  assert.equal(model.children.length, 0);
});
