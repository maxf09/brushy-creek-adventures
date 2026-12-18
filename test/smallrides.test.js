import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { makeKid, makeVehicle, poseKid, VEH } from '../client/js/models.js';
import { poseSmallRide } from '../client/js/smallrides.js';

function mount(type, trick) {
  const model = makeKid(), vehModel = makeVehicle(type, 2);
  model.add(vehModel);
  vehModel.position.y = -VEH[type].seat;
  if (trick) vehModel.userData.rideTrick = { name: trick, start: 0 };
  return { model, vehModel, vehType: type, speed: 0, h: .4 };
}

function tick(p, time, dt = 0, reduced = false) {
  poseKid(p.model, VEH[p.vehType]?.anim || 0, time, p.speed);
  poseSmallRide(p, time, dt, reduced);
}
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' != ' + b);

test('rides share baked geometry, never animation state, and have at most six draw calls', () => {
  for (const type of ['board', 'bike', 'kayak', 'scooter', 'trolley', 'cart']) {
    const meshes = () => {
      const result = [];
      makeVehicle(type, 2).traverse(m => { if (m.isMesh) result.push(m); });
      return result;
    };
    const a = meshes(), b = meshes();
    assert.ok(a.length > 1 && a.length <= 6, type);
    a.forEach((m, i) => {
      assert.notEqual(m, b[i]);
      assert.equal(m.geometry, b[i].geometry);
      assert.equal(m.material, b[i].material);
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    });
  }
});

test('bike pedals and wheels follow distance at different frame rates and stop at rest', () => {
  const a = mount('bike'), b = mount('bike');
  a.speed = b.speed = 7;
  for (const [rider, fps] of [[a, 30], [b, 60]]) {
    for (let i = 0; i < fps; i++) tick(rider, i / fps, 1 / fps);
    const { crank, wheels } = rider.vehModel.userData;
    close(wheels[0].rotation.x, 7 / .36);
    rider.speed = 0;
    tick(rider, 3, 2);
    close(wheels[0].rotation.x, 7 / .36);
    const legs = rider.model.userData.rideLegs.children;
    close(legs[5].position.y - legs[2].position.y, .29 * Math.cos(crank.rotation.x));
  }
  close(a.vehModel.userData.crank.rotation.x, b.vehModel.userData.crank.rotation.x);
});

test('wheelie plants the rear axle, lifts the front and restores walking legs on dismount', () => {
  const p = mount('bike', 'Pop a wheelie'), u = p.model.userData;
  const [rear, front] = p.vehModel.userData.wheels;
  const start = rear.getWorldPosition(new Vector3());
  tick(p, .47);
  close(start.distanceTo(rear.getWorldPosition(new Vector3())), 0);
  assert.ok(front.getWorldPosition(new Vector3()).y > start.y + .5);
  assert.ok(u.rideLegs.visible && u.legs.every(l => !l.visible));
  p.model.remove(p.vehModel);
  p.vehType = p.vehModel = null;
  tick(p, .5);
  assert.ok(!u.rideLegs.visible && u.legs.every(l => l.visible));
});

test('kickflip and tailwhip rotate just the deck and settle by landing', () => {
  for (const [type, name, axis] of [['board', 'Kickflip', 'z'], ['scooter', 'Tailwhip', 'y']]) {
    const p = mount(type, name), { deck } = p.vehModel.userData;
    tick(p, .23);
    assert.ok(Math.abs(deck.rotation[axis] - Math.PI) < .1);
    close(p.h, .4);
    tick(p, .23, 0, true);
    close(deck.rotation[axis], 0);
    tick(p, .6);
    close(Math.cos(deck.rotation[axis]), 1);
  }
});

test('kayak dips opposite paddle tips into the water in turn and rests level', () => {
  const p = mount('kayak'), { paddle } = p.vehModel.userData;
  const tip = side => paddle.localToWorld(new Vector3(side * 1.5, 0, 0)).y;
  p.speed = 6;
  const quarter = Math.PI / (2 * .88 * p.speed);
  tick(p, quarter, quarter);
  assert.ok(tip(-1) < 0 && tip(1) > 1);
  tick(p, quarter * 3, quarter * 2);
  assert.ok(tip(1) < 0 && tip(-1) > 1);
  p.speed = 0;
  tick(p, 4);
  close(tip(1), tip(-1));
});

test('kayak and trolley spins are cosmetic, finite and optional', () => {
  for (const [type, trick] of [['kayak', 'Spin the kayak'], ['trolley', 'Spin the cart']]) {
    const p = mount(type, trick), g = p.vehModel, start = g.position.clone();
    tick(p, .48);
    assert.ok(g.quaternion.w < .1);
    close(p.h, .4);
    tick(p, .48, 0, true);
    close(g.quaternion.w, 1);
    tick(p, 1);
    close(g.quaternion.w, 1);
    close(g.position.distanceTo(start), 0);
  }
});

test('golf cart lamps turn off after the trick and wheels roll backwards in reverse', () => {
  const p = mount('cart', 'Flash the lights'), { lights, wheels } = p.vehModel.userData;
  p.speed = 3;
  p.reversing = true;
  tick(p, .2, .2);
  assert.ok(lights.visible && wheels[0].rotation.x < 0);
  tick(p, 1);
  assert.ok(!lights.visible);
});

function shoePosition(p, i) {
  const shoe = p.model.userData.rideLegs.children[3 * i + 2];
  return p.vehModel.worldToLocal(shoe.getWorldPosition(new Vector3()));
}

test('scooter plants one sole on the grip while the other pushes, lifts and returns', () => {
  const p = mount('scooter');
  p.speed = 6;
  for (let i = 0; i <= 54; i++) {
    tick(p, i / 60, i ? 1 / 60 : 0);
    const front = shoePosition(p, 0), rear = shoePosition(p, 1);
    close(front.x, -.012);
    close(front.y - .078, .215);
    close(front.z, .12);
    assert.ok(rear.x - .13 > .15);
    if (i <= 5) {
      close(rear.y - .078, 0);
      close(rear.z + i / 10, .23);
    }
    if (i === 20) assert.ok(rear.y > .3 && rear.z < -.45);
    if (i === 54) close(rear.z, .23);
  }
  p.speed = 0;
  tick(p, 2, .1);
  close(shoePosition(p, 1).y, .078);
});

test('a tailwhip clears both feet, lands on the deck and supports a quiet coasting pose', () => {
  const p = mount('scooter', 'Tailwhip');
  p.speed = 6;
  tick(p, .23, .1);
  for (const i of [0, 1]) assert.ok(shoePosition(p, i).y > .4);
  tick(p, .6, .1);
  close(shoePosition(p, 0).y, .293);
  for (const time of [1.1, 1.5, 2.2]) {
    tick(p, time, .1, true);
    const rear = shoePosition(p, 1);
    close(rear.y, .293);
    close(rear.z, -.25);
  }
  p.model.remove(p.vehModel);
  p.vehType = p.vehModel = null;
  tick(p, 3);
  assert.ok(!p.model.userData.rideLegs.visible && p.model.userData.legs.every(l => l.visible));
});

test('bike soles follow opposite, level pedal platforms for a full turn and a wheelie', () => {
  const p = mount('bike', 'Pop a wheelie');
  p.speed = 7;
  for (let i = 0; i < 60; i++) {
    tick(p, i / 60, 1 / 60);
    for (const [j, pedal] of p.vehModel.userData.pedals.entries()) {
      const pos = p.vehModel.worldToLocal(pedal.getWorldPosition(new Vector3()));
      const shoe = shoePosition(p, j);
      close(shoe.x, pos.x);
      close(shoe.y - .078, pos.y + .025);
      close(shoe.z - .025, pos.z);
      close(pedal.rotation.x + p.vehModel.userData.crank.rotation.x, 0);
    }
  }
});
