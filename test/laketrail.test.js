import test from 'node:test';
import assert from 'node:assert/strict';
import { bearing, expedition, lakeTrail } from '../client/js/laketrail.js';

const world = {
  spawn: { x: 0, z: 0 },
  dock: { x: -30, z: 0, inx: -1, inz: 0 },
  splash: { x: -8, z: -17 },
  sitSpots: [{ x: 1, z: 1 }, { tbl: 1, x: 90, z: 5 }, { tbl: 1, x: -49, z: -66 }],
};
const stops = lakeTrail(world);
const [dock, splash, table] = stops;
const play = (journal = {}) => expedition(stops, journal, key => { journal[key] = (journal[key] || 0) + 1; });

test('the route starts on shore and ends by the closest picnic table, ignoring benches', () => {
  assert.equal(dock.x, -25);
  assert.equal(table.x, -49);
  assert.deepEqual(lakeTrail({ ...world, sitSpots: [] }), []);
});

test('the needle points straight up when the camera faces the chest', () => {
  for (const yaw of [-2.7, -1.5, 0, 1.2, 3]) {
    const target = { x: -Math.sin(yaw), z: -Math.cos(yaw) };
    assert.ok(Math.abs(bearing(world.spawn, target) + yaw) < 1e-8);
  }
});

test('only the active chest opens within four metres on foot', () => {
  const hunt = play();
  assert.equal(hunt.visit(dock), undefined);
  hunt.start();
  for (const other of [table, splash, { ...dock, x: dock.x + 4.1 }]) assert.equal(hunt.visit(other), undefined);
  for (const key of ['veh', 'ride', 'sit', 'dive']) assert.equal(hunt.visit({ ...dock, [key]: true }), undefined);
  assert.equal(hunt.visit({ ...dock, x: dock.x + 4 }), dock.prize);
  assert.equal(hunt.visit(dock), undefined);
  hunt.pause();
  assert.equal(hunt.visit(splash), undefined);
  hunt.start();
  assert.equal(hunt.visit(splash), splash.prize);
});

test('a partial scrapbook resumes, and a replay never duplicates a prize or erases progress', () => {
  const journal = { [dock.prize]: 1, Mallard: 2 };
  const hunt = play(journal);
  assert.equal(hunt.next, splash);
  assert.equal(hunt.active, false);
  hunt.start();
  hunt.visit(splash);
  hunt.visit(table);
  assert.equal(hunt.active, false);
  assert.equal(hunt.count, 3);
  const replay = play(journal);
  assert.equal(replay.next, undefined);
  replay.start();
  for (const stop of stops) assert.equal(replay.visit(stop), stop.prize);
  assert.deepEqual(journal, { Mallard: 2, 'Dock key': 1, 'Splash crystal': 1, 'Golden acorn': 1 });
});
