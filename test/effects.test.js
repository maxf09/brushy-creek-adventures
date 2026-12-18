import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { makeKite } from '../client/js/models.js';
import { removeDrawing, removeKite, removeThrow } from '../client/js/effects.js';

function disposals(...assets) {
  const events = [];
  for (const asset of assets) asset.addEventListener('dispose', () => events.push(asset));
  return events;
}

test('speech bubbles release the drawing and leave sprite geometry alone', () => {
  const texture = new THREE.Texture();
  const bubble = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
  const owner = new THREE.Group();
  owner.add(bubble);
  const disposed = disposals(texture, bubble.material, bubble.geometry);
  removeDrawing(bubble);
  assert.equal(owner.children.length, 0);
  assert.deepEqual(disposed, [texture, bubble.material]);
});

test('putting a kite away releases its line and materials without affecting another kite', () => {
  const m = makeKite(1), line = new THREE.Line(), other = makeKite(2);
  const scene = new THREE.Scene();
  scene.add(m, line, other);
  assert.equal(m.children[0].geometry, other.children[0].geometry);
  const shared = disposals(m.children[0].geometry, other.children[0].material);
  const own = disposals(line.geometry, line.material, ...m.children.map(o => o.material));
  removeKite({ m, line });
  assert.deepEqual(shared, []);
  assert.equal(new Set(own).size, m.children.length + 2);
  assert.deepEqual(scene.children, [other]);
});

test('chalk planes and thrown objects release their own geometry', () => {
  const chalk = new THREE.Mesh(), ball = new THREE.Mesh();
  chalk.material.map = new THREE.Texture();
  const released = disposals(chalk.geometry, chalk.material, chalk.material.map, ball.geometry, ball.material);
  removeDrawing(chalk);
  removeThrow(ball);
  assert.equal(new Set(released).size, 5);
});
