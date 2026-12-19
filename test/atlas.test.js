import test from 'node:test';
import assert from 'node:assert/strict';
import { setUnits } from '../client/js/units.js';
import { mapFrame, labelBox, pinCompass } from '../client/js/atlas.js';

const grid = { GX: -1820, GZ: -2620, GW: 3820, GH: 2470, CS: 2 };

test('overview and close-up project and pick the same outdoor point', () => {
  const player = { x: -63.15, z: 99.575 };
  const all = mapFrame(grid), near = mapFrame(grid, player);
  assert.equal(all.w / near.w, 32);
  assert.equal(near.w / near.h, all.w / all.h);
  assert.deepEqual(near.project(player), [.5, .5]);
  for (const frame of [all, near]) {
    for (const p of [player, { x: -71.23, z: 82.41 }, { x: -88, z: 106 }]) {
      const picked = frame.pick(...frame.project(p));
      assert.ok(Math.hypot(picked.x - p.x, picked.z - p.z) < 1e-9);
    }
  }
});

test('close-ups at the edges stay inside the map image', () => {
  const all = mapFrame(grid);
  for (const u of [0, 1]) for (const v of [0, 1]) {
    const point = all.pick(u, v), near = mapFrame(grid, point);
    assert.deepEqual(near.pick(u, v), point);
    assert.ok(near.x >= all.x && near.x + near.w <= all.x + all.w);
    assert.ok(near.z >= all.z && near.z + near.h <= all.z + all.h);
  }
});

test('a crowded map shifts or hides a label instead of clipping or overlapping it', () => {
  const occupied = [];
  for (const [x, y] of [[120, 80], [120, 80], [20, 5], [240, 155]]) {
    const label = labelBox(x, y, 80, 244, 158, occupied);
    assert.ok(label && label.left >= 0 && label.top >= 0 && label.right <= 244 && label.bottom <= 158);
    for (const r of occupied) {
      assert.ok(label.left >= r.right || label.right <= r.left || label.top >= r.bottom || label.bottom <= r.top);
    }
    occupied.push(label);
  }
  assert.equal(labelBox(122, 79, 250, 244, 158, occupied), undefined);
});

test('a map visit and an exit use opposite views of the same reachable doorstep', async () => {
  const { G } = await import('../client/js/game.js');
  const { W } = await import('../client/js/world.js');
  const { nearEntry, standAtDoor } = await import('../client/js/indoor.js');
  const entry = { x: 10, z: 20, ox: 10, oz: 22, h: 0 };
  G.me = {};
  W.entries = [entry];
  standAtDoor(entry, true);
  assert.equal(nearEntry(), entry);
  assert.equal(G.cam.yaw, 0);
  assert.equal(G.me.h, Math.PI);
  standAtDoor(entry);
  assert.equal(nearEntry(), entry);
  assert.equal(G.cam.yaw, Math.PI);
  assert.equal(G.me.h, 0);
});

test('pin directions match the compass rose, including west of north', () => {
  const from = { x: 501, z: -902 };
  const directions = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
  for (let i = 0; i < directions.length; i++) {
    const a = i * Math.PI / 4;
    const to = { x: from.x + 80 * Math.sin(a), z: from.z - 80 * Math.cos(a) };
    const { angle, text } = pinCompass(from, to);
    assert.equal(text, directions[i] + ' · 80 m');
    assert.ok(Math.abs(Math.cos(angle - a) - 1) < 1e-9);
  }
  assert.deepEqual(pinCompass(from, from), { text: 'Right here' });
  setUnits('imperial');
  try {
    assert.equal(pinCompass(from, { x: 501, z: -98 }).text, 'South · ½ mile');
  } finally { setUnits('metric'); }
});
