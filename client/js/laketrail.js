// All distances are in game metres. Use the same landmarks as the scenery.
export const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
export const bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z);

export function lakeTrail({ dock, splash, spawn, sitSpots }) {
  let table;
  for (const seat of sitSpots) {
    if (seat.tbl && (!table || distance(seat, spawn) < distance(table, spawn))) table = seat;
  }
  if (!dock || !splash || !table) return [];
  return [
    { x: dock.x - 5 * dock.inx, z: dock.z - 5 * dock.inz,
      clue: 'Find the wooden path that stretches into the lake.', prize: 'Dock key' },
    // Sit on the yellow disc between the centre fountain and its ring of jets.
    { x: splash.x - 1.6, y: .22, z: splash.z + .7,
      clue: 'Where does water jump out of a yellow sun?', prize: 'Splash crystal' },
    { x: table.x, z: table.z + 3.1,
      clue: 'Find the picnic table beside a bench.', prize: 'Golden acorn' },
  ];
}

// Credit each keepsake once. Replays never erase or multiply scrapbook entries.
export function expedition(stops, journal, note) {
  let index = 0, active = false;
  while (index < stops.length && journal[stops[index].prize]) index++;
  return {
    get active() { return active; },
    get count() { return index; },
    get next() { return stops[index]; },
    start() {
      if (index === stops.length) index = 0;
      active = stops.length > 0;
    },
    pause() { active = false; },
    visit(me) {
      const stop = stops[index];
      if (!active || me.veh || me.ride || me.sit || me.dive || distance(me, stop) > 4) return;
      if (!journal[stop.prize]) note(stop.prize);
      index++;
      active = index < stops.length;
      return stop.prize;
    },
  };
}
