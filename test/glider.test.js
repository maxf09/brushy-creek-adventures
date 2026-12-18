import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { launchPlane, updatePlane, putAwayPlane } from '../client/js/glider.js';

function pilot() {
  const scene = new THREE.Scene(), model = new THREE.Group(), arm = new THREE.Group();
  arm.position.set(.256, 1.02, 0);
  model.add(arm);
  model.userData.arms = [null, arm];
  model.position.set(-6, .2, 19);
  scene.add(model);
  const p = { model, item: 14, h: .73, anim: 0 };
  const step = (dt, calm = false) => updatePlane(p, scene, dt, calm, () => 3);
  step(0);
  return { p, arm, step };
}

test('the folded plane starts in the hand and stays out of swimming and riding poses', () => {
  const { p, arm, step } = pilot();
  const paper = p.plane;
  assert.equal(paper.geometry.getAttribute('position').count, 30);
  assert.ok(paper.position.distanceTo(arm.localToWorld(new THREE.Vector3(0, -.38, 0))) < 1e-6);
  for (const anim of [2, 18, 3, 9]) {
    p.anim = anim;
    step(.05);
    assert.equal(paper.visible, false);
  }
  p.anim = 0;
  step(.05);
  assert.equal(p.plane, paper);
  assert.equal(paper.visible, true);
});

test('jump throws go farther, complete one roll and land once even when changing tools', () => {
  for (const [jump, calm] of [[false, false], [true, false], [true, true]]) {
    const { p, step } = pilot();
    assert.ok(launchPlane(p, jump));
    assert.equal(launchPlane(p, !jump), false);
    step(.18, calm);
    const from = p.plane.position.clone(), paper = p.plane;
    p.item = 0;
    let landed = 0;
    for (let i = 0; i < 320; i++) {
      const result = step(.01, calm);
      if (calm) assert.equal(paper.rotation.z, 0);
      if (!result) continue;
      landed++;
      assert.equal(result.distance, jump ? 22 : 14);
      const delta = paper.position.clone().sub(from);
      assert.ok(Math.abs(Math.hypot(delta.x, delta.z) - result.distance) < 1e-6);
      assert.ok(Math.abs(paper.rotation.z - (jump && !calm ? Math.PI * 2 : 0)) < 1e-6);
    }
    assert.equal(landed, 1);
    assert.equal(paper.parent, null);
  }
});

test('a departing player leaves no plane or shared resources behind', () => {
  const { p, step } = pilot();
  launchPlane(p, true);
  step(.28);
  const paper = p.plane, freed = [];
  for (const key of ['geometry', 'material']) paper[key].addEventListener('dispose', () => freed.push(key));
  putAwayPlane(p);
  putAwayPlane(p);
  assert.deepEqual(freed.sort(), ['geometry', 'material']);
  assert.equal(paper.parent, null);
  assert.equal(p.flight, null);
});

test('the smaller plane leaves tapered trails at both wingtips throughout the roll', () => {
  const { p, step } = pilot();
  const plane = p.plane;
  plane.geometry.computeBoundingBox();
  const span = plane.geometry.boundingBox.getSize(new THREE.Vector3()).x * plane.scale.x;
  assert.ok(span > .85 && span < .95);
  launchPlane(p, true);
  step(.12);
  assert.equal(p.planeTrail, undefined);
  for (let i = 0; i < 24; i++) {
    step(.1);
    assert.equal(p.planeTrail.visible, true);
    const points = p.planeTrail.geometry.attributes.position;
    for (const [index, side] of [[0, -1], [2, 1]]) {
      const tip = plane.localToWorld(new THREE.Vector3(side * .69, .27, -.76));
      const a = new THREE.Vector3().fromBufferAttribute(points, index);
      const b = new THREE.Vector3().fromBufferAttribute(points, index + 1);
      assert.ok(tip.distanceTo(a.lerp(b, .5)) < 1e-5);
      a.fromBufferAttribute(points, points.count - 4 + index);
      b.fromBufferAttribute(points, points.count - 3 + index);
      assert.ok(a.distanceTo(b) < 1e-5);
    }
  }
  step(.28);
  assert.equal(p.planeTrail.visible, false);
});

test('reduced motion skips trails, switching back reuses them and leaving frees both buffers', () => {
  const { p, step } = pilot();
  launchPlane(p, true);
  step(.4, true);
  assert.equal(p.planeTrail, undefined);
  step(.1);
  const trail = p.planeTrail;
  assert.ok(trail.visible);
  step(.1, true);
  assert.equal(trail.visible, false);
  step(.1);
  assert.equal(p.planeTrail, trail);
  assert.ok(trail.visible);
  let disposed = 0;
  for (const key of ['geometry', 'material']) trail[key].addEventListener('dispose', () => disposed++);
  putAwayPlane(p);
  putAwayPlane(p);
  assert.equal(disposed, 2);
  assert.equal(trail.parent, null);
  assert.equal(p.planeTrail, null);
});
