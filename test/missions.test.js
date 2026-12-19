import test from 'node:test';
import assert from 'node:assert/strict';
import { missions, missionProgress } from '../client/js/missions.js';
import { HINTS } from '../client/js/things.js';
import { DISCOVERIES, ITEMS } from '../client/js/game.js';
import { PLACES } from '../client/js/destinations.js';

const get = (journal, id) => missionProgress(journal, DISCOVERIES).find(mission => mission.id === id);

test('mission steps reference real game activities, tools and destinations', () => {
  const labels = new Set(HINTS.map(([label]) => '✅ ' + label));
  for (const mission of missions) {
    for (const step of mission.steps) {
      assert.ok(step.group ? DISCOVERIES[step.group]?.length : labels.has(step.key), step.title);
      assert.ok(step.item === undefined || ITEMS[step.item], step.title);
      assert.ok(!step.place || PLACES.includes(step.place), step.title);
    }
  }
});

test('missions credit old scrapbook activities, in any order, without changing the save', () => {
  const journal = Object.freeze({ '✅ Throw the plane': 3, '✅ Jump rope': 1 });
  const maker = get(journal, 'maker');
  assert.equal(maker.count, 2);
  assert.equal(maker.next.title, 'Draw with chalk');
  assert.equal(maker.earned, false);
  const all = get({ ...journal, '✅ Draw with chalk': 1, '✅ Do a yo-yo trick': 1 }, 'maker');
  assert.equal(all.count, 4);
  assert.equal(all.earned, true);
  assert.equal(all.next, undefined);
});

test('lake ranger accepts only known finds and real completed activities', () => {
  assert.equal(get({ Mallard: 1, Bluegill: 1, '✅ Follow a fish': 1 }, 'ranger').earned, true);
  assert.equal(get({ 'Turtle on a Log': 1, 'Photo of Mallard': 2, 'Fake Fish': 9 }, 'ranger').count, 0);
  const journal = Object.create({ Mallard: 1 });
  journal.Bluegill = -1;
  journal['✅ Follow a fish'] = 0;
  assert.equal(get(journal, 'ranger').count, 0);
});

test('all four missions can earn a badge from an existing scrapbook', () => {
  const keys = missions.flatMap(m => m.steps.map(step => step.key || DISCOVERIES[step.group][0]));
  const journal = Object.fromEntries(keys.map(key => [key, 1]));
  assert.ok(missionProgress(journal, DISCOVERIES).every(mission => mission.earned));
});
