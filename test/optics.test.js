import test from 'node:test';
import assert from 'node:assert/strict';
import { makeKid, poseKid } from '../client/js/models.js';
import { poseOptic, SCAN, SNAP, INSPECT } from '../client/js/optics.js';
import { developPrint, illustrate } from '../client/js/fieldcard.js';

function pose(p, time) {
  poseKid(p.model, p.anim, time);
  poseOptic(p, time);
  p.model.updateMatrixWorld();
  return p.model.userData.optic;
}

test('each tool has a distinct shape and action but uses one mesh per explorer', () => {
  const p = { model: makeKid(), item: 7, anim: 0 }, other = { ...p, model: makeKid() };
  const mesh = pose(p, 0), shapes = new Set();
  const spectator = pose(other, 0);
  assert.notEqual(spectator, mesh);
  assert.equal(spectator.geometry, mesh.geometry);
  for (const [item, anim] of [[7, SCAN], [9, SNAP], [11, INSPECT]]) {
    p.item = item;
    p.anim = 0;
    assert.equal(pose(p, 0), mesh);
    const rest = mesh.matrixWorld.clone();
    p.anim = anim;
    pose(p, .1); pose(p, .55);
    assert.ok(mesh.visible && !mesh.matrixWorld.equals(rest));
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    shapes.add(mesh.geometry);
  }
  assert.equal(shapes.size, 3);
  for (const anim of [2, 3, 5, 6, 8, 18]) {
    p.anim = anim;
    assert.equal(pose(p, 1).visible, false);
  }
  p.item = p.anim = 0;
  assert.equal(pose(p, 2).visible, false);
  assert.equal(spectator.visible, true);
});

test('looking through the magnifier pivots at the hips and keeps both feet planted', () => {
  const p = { model: makeKid(), item: 11, anim: INSPECT };
  pose(p, 0);
  const hips = p.model.userData.legs.map(leg => leg.matrixWorld.clone());
  pose(p, .5);
  p.model.userData.legs.forEach((leg, i) => {
    const before = hips[i].elements;
    assert.ok(leg.matrixWorld.elements.every((n, j) => Math.abs(n - before[j]) < 1e-6));
  });
});

test('a print develops once and leaves regular speech bubbles alone', () => {
  const print = { userData: { develop: 4 }, position: {}, scale: { set(x, y) { this.x = x; this.y = y; } },
    material: { map: { image: { width: 400, height: 284 } } } };
  developPrint(print, 4);
  const start = print.scale.x;
  developPrint(print, 4.3);
  assert.ok(print.scale.x > start);
  assert.equal(print.userData.develop, undefined);
  const bubble = { userData: {} };
  developPrint(bubble, 4);
  assert.deepEqual(bubble, { userData: {} });
});

test('all ten small discoveries and fifteen sightings have distinct artwork', () => {
  const names = [
    'Ant Trail', 'Dewdrop', 'Tiny Mushroom', 'Snail', 'Spider Web', 'Sparkly Pebble',
    'Blue Feather', 'Four Ants Carrying a Crumb', 'Seed Pod', 'Tiny Frog',
    'Mockingbird', 'Northern Cardinal', 'Blue Jay', 'Carolina Chickadee', 'Red-tailed Hawk',
    'Roadrunner', 'Scissor-tailed Flycatcher', 'Painted Bunting', 'Barn Owl', 'Mallard',
    'Great Egret', 'Great Blue Heron', 'Turtle on a Log', 'Belted Kingfisher', 'Osprey',
  ];
  const images = new Set();
  for (const name of names) {
    const strokes = [];
    const c = { beginPath() {}, closePath() {}, fillRect() {}, stroke() {}, fill() { strokes.push(this.fillStyle); },
      moveTo(...args) { strokes.push(args); }, bezierCurveTo(...args) { strokes.push(args); },
      ellipse(...args) { strokes.push(args); }, lineTo(...args) { strokes.push(args); } };
    illustrate(c, name);
    images.add(JSON.stringify(strokes));
  }
  assert.equal(images.size, names.length);
});
