import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { initEvening } from '../client/js/evening.js';

function park() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xcdeaff);
  const material = { uniforms: { uT: { value: 0 } } };
  const sky = { visible: true, material };
  const world = { ground: { visible: true }, waterMat: { uniforms: { uT: { value: 0 } } }, quality: { tufts: 0 } };
  const sun = new THREE.DirectionalLight(), sunDir = new THREE.Vector3(0, 1, 0);
  const ambient = new THREE.HemisphereLight();
  const render = initEvening({ scene, sky, sun, sunDir, ambient, world });
  const update = enabled => render(enabled, { x: 0, z: 0 }, 12, 1);
  return { scene, sky, world, sunDir, update };
}

test('a sky change at depth preserves diving fog and applies when the player surfaces', () => {
  const { scene, sky, world, sunDir, update } = park();
  const daylight = scene.fog.color.clone();
  update(true);
  assert.ok(!daylight.equals(scene.fog.color));
  const saved = scene.fog.color.clone();
  sky.visible = false;
  scene.fog.color.setHex(0x123456);
  update(true);
  update(false);
  assert.equal(scene.fog.color.getHex(), 0x123456);
  scene.fog.color.copy(saved);
  sky.visible = true;
  update(false);
  assert.deepEqual(scene.fog.color, daylight);
  assert.deepEqual(sunDir.toArray(), [0, 1, 0]);
  assert.equal(world.waterMat.uniforms.uSunset.value.length(), 0);
});

test('Fast skips the firefly buffer and leaving the park hides it for reuse', () => {
  const { scene, sky, world, update } = park();
  update(true);
  assert.equal(scene.children.length, 0);
  world.quality.tufts = 2500;
  update(true);
  const cloud = scene.children[0];
  assert.ok(cloud.isPoints && cloud.visible);
  sky.visible = world.ground.visible = false;
  update(true);
  assert.equal(cloud.visible, false);
  assert.equal(scene.fog.color.getHex(), 0xcdeaff);
  sky.visible = world.ground.visible = true;
  update(true);
  assert.ok(cloud.visible);
  assert.equal(scene.children.length, 1);
});
