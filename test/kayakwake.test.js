import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Vector3 } from 'three';
import { updateKayakWake } from '../client/js/kayakwake.js';

function launch({ reduced = false, surface = () => 2 } = {}) {
  const scene = new Group(), rider = new Group(), boat = new Group();
  scene.add(rider);
  rider.add(boat);
  rider.position.y = .1;
  boat.position.y = -.02;
  const step = (dx, dz, dt) => {
    rider.position.x += dx;
    rider.position.z += dz;
    updateKayakWake(boat, rider, dt, reduced, surface);
  };
  step(0, 0, 0);
  function travel(speed = 6, fps = 60, seconds = 1) {
    for (let i = 0; i < fps * seconds; i++) step(0, speed / fps, 1 / fps);
  }
  return { scene, rider, boat, step, travel, wake: boat.userData.wake };
}

function vertices(mesh) {
  const { attributes, index, drawRange } = mesh.geometry;
  const used = new Set(index.array.subarray(0, drawRange.count));
  return [...used].map(i => ({
    point: mesh.localToWorld(new Vector3().fromBufferAttribute(attributes.position, i)),
    alpha: attributes.color.getW(i),
  }));
}

const brightest = mesh => Math.max(...vertices(mesh).map(v => v.alpha));

test('only travel emits foam, faster motion makes it stronger, and stopping lets it fade', () => {
  const a = launch(), b = launch();
  a.travel(0);
  assert.equal(a.wake.mesh.visible, false);
  a.travel(6);
  b.travel(2);
  const strength = brightest(a.wake.mesh);
  assert.ok(strength > brightest(b.wake.mesh));
  a.travel(0, 60, .5);
  assert.ok(brightest(a.wake.mesh) < strength);
  a.travel(0);
  assert.equal(a.wake.mesh.visible, false);
  assert.equal(a.wake.mesh.geometry.drawRange.count, 0);
});

test('samples follow the same path at 30 and 60 fps and stay on the lake through a spin', () => {
  const a = launch(), b = launch();
  a.travel(6, 30);
  b.travel(6, 60);
  b.rider.rotation.y = .84;
  b.boat.rotation.y = 1.37;
  b.step(0, 0, 0);
  const first = vertices(a.wake.mesh), second = vertices(b.wake.mesh);
  assert.ok(first.length > 0);
  assert.equal(first.length, second.length);
  first.forEach(({ point }, i) => {
    assert.ok(Math.abs(point.y - .186) < 1e-6);
    assert.ok(point.distanceTo(second[i].point) < 1e-5);
  });
});

test('a real turn leaves a curved path but a teleport clears it', () => {
  const { travel, step, wake } = launch();
  travel();
  for (let i = 0; i < 20; i++) step(.1, 0, 1 / 60);
  const trail = vertices(wake.mesh);
  assert.ok(trail.some(v => v.point.z < 3));
  assert.ok(trail.some(v => v.point.x > 1.5 && v.point.z > 6));
  step(45, 0, 1 / 60);
  assert.equal(wake.mesh.visible, false);
});

test('shoreline clipping, reduced motion and a bounded mesh for long trips', () => {
  const bank = x => x > .72 ? 5 : 2;
  const a = launch({ surface: bank }), b = launch({ reduced: true });
  const geometry = a.wake.mesh.geometry;
  a.travel(6, 30, 7);
  b.travel();
  const points = vertices(a.wake.mesh);
  assert.ok(points.length && points.every(v => bank(v.point.x) === 2));
  assert.ok(a.wake.count > b.wake.count);
  assert.ok(brightest(a.wake.mesh) > brightest(b.wake.mesh));
  assert.equal(geometry, a.wake.mesh.geometry);
  assert.ok(geometry.drawRange.count <= geometry.index.count);
  a.step(.8, 0, .1);
  assert.equal(a.wake.mesh.visible, false);
});

test('dismount and peer removal each dispose one trail without disturbing another', () => {
  const a = launch(), b = launch();
  a.travel(); b.travel();
  assert.notEqual(a.wake.mesh.geometry, b.wake.mesh.geometry);
  assert.equal(a.wake.mesh.material, b.wake.mesh.material);
  let disposed = 0;
  for (const { wake } of [a, b]) wake.mesh.geometry.addEventListener('dispose', () => disposed++);
  a.rider.remove(a.boat);
  a.scene.remove(a.rider);
  assert.equal(disposed, 1);
  assert.equal(a.boat.userData.wake, undefined);
  assert.ok(b.wake.mesh.visible);
  b.scene.remove(b.rider);
  assert.equal(disposed, 2);
  assert.equal(b.wake.mesh.parent, null);
});
