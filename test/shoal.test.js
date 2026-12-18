import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createShoal } from '../client/js/shoal.js';

function lake(isWater) {
  const group = new THREE.Group(), camera = new THREE.PerspectiveCamera(50, 1.6, 1, 80);
  camera.position.set(0, -.5, 8);
  camera.lookAt(0, -2, 0);
  const swim = createShoal(group, isWater);
  const me = { x: 0, z: 0, h: Math.PI, speed: 0 };
  function positions(t) {
    swim(t, me, camera);
    const matrix = new THREE.Matrix4();
    return group.children.flatMap(batch => {
      assert.ok(batch.isInstancedMesh && batch.count <= batch.instanceMatrix.count);
      return Array.from({ length: batch.count }, (_, i) => {
        batch.getMatrixAt(i, matrix);
        return new THREE.Vector3().setFromMatrixPosition(matrix);
      });
    });
  }
  return { group, positions, me };
}

test('schools stay in water and a fixed clock reproduces the same view', () => {
  const water = (x, z) => x < 2 && z > -10;
  const { group, positions } = lake(water);
  const snapshot = positions(0);
  assert.ok(snapshot.length > 0);
  for (let t = 1; t < 16; t++) for (const { x, y, z } of positions(t)) {
    assert.ok(water(x, z));
    assert.ok(y < 0 && y > -3.35);
  }
  assert.deepEqual(positions(0), snapshot);
  assert.equal(group.children.length, 2);
});

test('a sunfish swims beside the diver, switches sides at a bank and leaves on request', () => {
  // A narrow strip of water isolates the companion from distant schools.
  const { me, positions } = lake((x, z) => Math.abs(x - 1) < .4 && Math.abs(z) < 1);
  assert.deepEqual(positions(0), []);
  me.sunfish = true;
  for (const heading of [0, Math.PI]) {
    me.h = heading;
    const [fish] = positions(0);
    assert.ok(fish.x > .8 && fish.x < 1.2);
    assert.ok(Math.abs(fish.z) < 1);
  }
  me.sunfish = false;
  assert.deepEqual(positions(0), []);
});
