import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { walkOnChalk } from '../client/js/chalk.js';
import { THINGS, TOOLS, thingsDone } from '../client/js/things.js';

function drawing() {
  const mark = new THREE.Mesh();
  mark.userData.icon = '⭐';
  const brush = {
    clearRect() {}, fillRect() {}, fillText() {}, translate() {}, save() {}, restore() {},
    rotate(angle) { this.angle = angle; },
  };
  mark.material.map = new THREE.CanvasTexture({ getContext: () => brush });
  return { mark, brush };
}

test('a moving foot smudges once, aligned with the step on a turned drawing', () => {
  const { mark, brush } = drawing(), marks = [mark], texture = mark.material.map;
  const initial = texture.version;
  mark.rotation.z = Math.PI / 2;
  assert.equal(walkOnChalk(marks, 0, 0, 0, 0), false);
  assert.equal(texture.version, initial);
  assert.equal(walkOnChalk(marks, 0, .6, 0, -.2), true);
  assert.equal(brush.angle, 0);
  for (const z of [.3, 0, -.3, -.9, -.8]) assert.equal(walkOnChalk(marks, 0, z, 0, -.1), false);
  assert.equal(mark.material.map, texture);
  assert.equal(texture.version, initial + 1);
  assert.equal(marks.length, 1);
});

test('stepping clear and back releases every overlapping drawing but keeps the flower', () => {
  const a = drawing().mark, b = drawing().mark, flower = new THREE.Sprite();
  const marks = [a, flower, b], scene = new THREE.Scene();
  scene.add(...marks);
  let disposals = 0;
  for (const m of [a, b]) {
    for (const resource of [m.geometry, m.material, m.material.map]) {
      resource.addEventListener('dispose', () => disposals++);
    }
  }
  walkOnChalk(marks, -.5, 0, .3, 0);
  walkOnChalk(marks, 1.2, 0, .5, 0);
  assert.equal(disposals, 0);
  assert.equal(walkOnChalk(marks, .7, 0, -.5, 0), true);
  assert.equal(disposals, 6);
  assert.deepEqual(marks, [flower]);
  assert.deepEqual(scene.children, [flower]);
});

test('the bell and backpack keep one shared chalk entry', () => {
  const [label, , , , action] = THINGS.bell.list[0];
  assert.equal(action, 'chalk');
  assert.equal(label, TOOLS[0]);
  assert.equal(thingsDone({ ['✅ ' + label]: 2 }), 1);
});
