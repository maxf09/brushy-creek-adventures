import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene, Matrix4, Vector3 } from 'three';
import { createMonarchs } from '../client/js/monarchs.js';
import { createMeadow } from '../client/js/meadow.js';
import { gardenTool } from '../client/js/garden.js';
import { currentAction, G } from '../client/js/game.js';
import { W } from '../client/js/world.js';

test('each monarch has two wings in one bounded batch and needs an actual flower', () => {
  const scene = new Scene(), butterflies = createMonarchs(scene);
  const meadow = createMeadow(scene, () => 0, {}, {}, butterflies);
  const wings = scene.getObjectByName('Monarch butterflies');
  for (const limit of [2500, 0, 6000, 0]) {
    meadow(-63, 100, 0, limit);
    butterflies.draw(-63, 100, 0);
    assert.equal(wings.visible, !!limit);
    assert.equal(wings.count > 0, !!limit);
    assert.equal(wings.count % 2, 0);
    assert.ok(wings.count <= wings.instanceMatrix.count);
  }
  butterflies.draw(0, 0, 0);
  assert.equal(wings.visible, false);
});

test('the butterfly follows a moving net, returns when it is stowed and rests after release', () => {
  const scene = new Scene(), butterflies = createMonarchs(scene);
  const wings = scene.getObjectByName('Monarch butterflies');
  const position = () => {
    const matrix = new Matrix4();
    wings.getMatrixAt(0, matrix);
    return new Vector3().setFromMatrixPosition(matrix);
  };
  butterflies.perch(0, 0, 0, 1);
  butterflies.draw(0, 0, 0);
  assert.equal(butterflies.near({ x: 5, z: 0 }), null);
  const target = butterflies.near({ x: 1, z: 0 });
  const hand = gardenTool(6);
  scene.add(hand);
  butterflies.sweep(target, hand, 0);
  hand.position.set(1, 1, 1);
  butterflies.draw(0, 0, .6);
  assert.ok(position().distanceTo(hand.userData.rim.getWorldPosition(new Vector3())) < .0001);
  hand.removeFromParent();
  butterflies.draw(0, 0, .7);
  assert.ok(position().y < 1);
  target.away = 5;
  butterflies.draw(0, 0, 3);
  assert.equal(wings.visible, false);
  assert.equal(butterflies.near({ x: 0, z: 0 }), null);
  butterflies.draw(0, 0, 6);
  assert.equal(wings.visible, true);
  butterflies.draw(100, 100, 7);
  assert.equal(wings.count, 0);
});

test('only a visible monarch cues the net, and a hunt still takes priority', () => {
  const butterflies = W.monarchs = createMonarchs(new Scene());
  W.entries = [];
  G.gear = true;
  G.me = { x: 0, z: 0, item: 6 };
  butterflies.perch(0, 0, 0, 1);
  butterflies.draw(0, 0, 0);
  assert.equal(currentAction().status, 'Monarch!');
  G.trailAction = () => ({ label: 'Read the clue' });
  assert.equal(currentAction().label, 'Read the clue');
  G.trailAction = null;
  butterflies.reset();
  butterflies.draw(0, 0, 0);
  assert.equal(currentAction().label, 'Catch a bug');
  assert.equal(currentAction().status, '');
});
