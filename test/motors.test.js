import test from 'node:test';
import assert from 'node:assert/strict';
import { makeKid, makeVehicle, poseKid } from '../client/js/models.js';
import { poseMotorSeat, updateMotor } from '../client/js/motors.js';
import { THINGS } from '../client/js/things.js';

function driver(type, n = 0) {
  return { x: 0, z: 0, h: 0, speed: 0, model: makeKid(), vehModel: makeVehicle(type, n) };
}

test('all eight road vehicles roll by signed travel, including cabs, then stop at walls', () => {
  for (const key of [0, 1, 2, 3, 4, 'cab', 'bus', 'firetruck']) {
    const p = typeof key === 'number' ? driver('car', key) : driver(key);
    const rig = p.vehModel.userData.motor;
    updateMotor(p, 0, .05, false);
    p.z = rig.r;
    updateMotor(p, .05, .05, false);
    for (const w of rig.wheels) assert.equal(w.rotation.x, 1);
    p.x += 1; // side slip
    updateMotor(p, .1, .05, false);
    assert.equal(rig.wheels[0].rotation.x, 1);
    p.z = 0;
    updateMotor(p, .15, .05, false);
    p.z = 400; // cab skipped part of its route
    updateMotor(p, .2, .05, false);
    for (const w of rig.wheels) assert.equal(w.rotation.x, 0);
  }
});

test('braking is rider-local, even with shared geometry and reduced motion', () => {
  const p = driver('bus'), other = driver('bus');
  const r = p.vehModel.userData.motor, s = other.vehModel.userData.motor;
  assert.equal(r.brake.geometry, s.brake.geometry);
  assert.equal(r.wheels[0].geometry, s.wheels[1].geometry);
  p.speed = 9;
  updateMotor(p, 0, .05, true);
  p.speed = 6;
  p.z = .3;
  updateMotor(p, .05, .05, true);
  assert.equal(r.wheels[0].rotation.x, 0);
  assert.equal(r.brake.visible, true);
  assert.equal(s.brake.visible, false);
  updateMotor(p, .7, .05, true);
  assert.equal(r.brake.visible, false);
  p.vehModel = null;
  poseKid(p.model, 0, 1);
  updateMotor(p, 1, .05, true);
  assert.equal(p.model.userData.legs[0].rotation.x, 0);
});

test('ride actions reuse a bounded set of models, respect reduced motion and expire', () => {
  for (const [type, group, index] of [
    ['firetruck', 'horn', 0], ['firetruck', 'horn', 1], ['firetruck', 'horn', 2],
    ['bus', 'bus', 0], ['bus', 'bus', 1], ['car', 'car', 1], ['car', 'car', 2], ['car', 'car', 3],
  ]) {
    const p = driver(type), rig = p.vehModel.userData.motor;
    p.vehModel.userData.rideTrick = { name: THINGS[group].list[index][0], start: 1 };
    updateMotor(p, 1.1, .05, true);
    const effect = rig.effect, count = p.vehModel.children.length;
    assert.ok(effect.visible);
    const transforms = () => {
      effect.updateMatrixWorld(true);
      return [effect, ...effect.children].map(m => m.matrixWorld.toArray());
    };
    const start = transforms();
    updateMotor(p, 1.75, .05, true);
    assert.deepEqual(transforms(), start);
    updateMotor(p, 4, .05, false);
    assert.equal(effect.visible, false);
    p.vehModel.userData.rideTrick.start = 4;
    updateMotor(p, 4.18, .05, false);
    assert.equal(rig.effect, effect);
    assert.equal(p.vehModel.children.length, count);
    assert.ok(effect.visible);
    assert.notDeepEqual(transforms(), start);
  }
});

test('passenger seat pose resets on exit and never moves the player in the world', () => {
  const model = makeKid();
  model.position.set(4, .06, -6);
  poseKid(model, 3, 1);
  poseMotorSeat(model, 'car');
  assert.ok(model.userData.inner.position.y < -.28);
  assert.deepEqual(model.position.toArray(), [4, .06, -6]);
  const walking = makeKid();
  poseKid(walking, 0, 2);
  poseKid(model, 0, 2);
  assert.equal(model.userData.inner.position.y, walking.userData.inner.position.y);
  assert.equal(model.userData.legs[0].rotation.x, walking.userData.legs[0].rotation.x);
});
