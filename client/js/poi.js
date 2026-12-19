// Places to play, for the maps: sports, playgrounds and pools, and the play boards.
// Everything comes from the world that is already built, so a new field or court in
// the map data shows up by itself. Backyard pools at private homes are left out.

export const GROUPS = [
  { id: 'sports', icon: '⚽', label: 'Sports' },
  { id: 'play', icon: '🛝', label: 'Play' },
  { id: 'adventure', icon: '🪧', label: 'Adventures' },
];

// kind: icon, name on the map, group, and how close two of a kind must be to show as one.
export const KINDS = {
  soccer: ['⚽', 'Soccer', 'sports', 90],
  baseball: ['⚾', 'Baseball', 'sports', 90],
  hoops: ['🏀', 'Basketball', 'sports', 60],
  nets: ['🎾', 'Tennis and volleyball', 'sports', 60],
  track: ['👟', 'Running track', 'sports', 120],
  golf: ['⛳', 'Golf course', 'sports', 1500],
  disc: ['🥏', 'Disc golf', 'sports', 200],
  skate: ['🛹', 'Skate park', 'sports', 60],
  fitness: ['🏋️', 'Fitness trail', 'sports', 300],
  playground: ['🛝', 'Playground', 'play', 50],
  pool: ['🏊', 'Swimming pool', 'play', 60],
  splash: ['💦', 'Splash pad', 'play', 30],
  dock: ['🎣', 'Fishing dock', 'play', 30],
  school: ['🏫', 'School games', 'play', 120],
  board: ['🪧', 'Play board', 'adventure', 1],
  chest: ['💎', 'Treasure hunt', 'adventure', 1],
};

const PUBLIC_POOL = 200;   // m². Community and park pools are bigger than backyard ones.

export function area(p) {
  let a = 0;
  for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; }
  return Math.abs(a / 2);
}
export function middle(p) {
  let x = 0, z = 0;
  for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; }
  return { x: x / (p.length / 2), z: z / (p.length / 2) };
}
function inside(p, x, z) {
  let c = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i], zi = p[i + 1], xj = p[j], zj = p[j + 1];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  }
  return c;
}

// Join spots of one kind that are close together into one, in the middle of the group.
export function cluster(points, reach) {
  const groups = [];
  for (const p of points) {
    const g = groups.find(g => Math.hypot(g.x - p.x, g.z - p.z) < reach);
    if (!g) { groups.push({ x: p.x, z: p.z, n: 1 }); continue; }
    g.x = (g.x * g.n + p.x) / (g.n + 1); g.z = (g.z * g.n + p.z) / (g.n + 1); g.n++;
  }
  return groups;
}

// world: W from world.js. Returns [{ kind, icon, label, group, x, z }].
export function playSpots(world) {
  const raw = Object.fromEntries(Object.keys(KINDS).map(k => [k, []]));
  const parks = world.namedParks || [];
  const inPark = ({ x, z }) => parks.some(park => inside(park.p, x, z));
  const spotKind = { hoop: 'hoops', disc: 'disc', ramp: 'skate', fitness: 'fitness', hopscotch: 'school', foursquare: 'school', tether: 'school', slide: 'playground', zip: 'playground', merry: 'playground', climb: 'playground' };
  for (const s of world.spots || []) if (spotKind[s.k]) raw[spotKind[s.k]].push(s);
  for (const c of world.courts || []) raw[c.t === 'goal' ? 'soccer' : 'nets'].push(c);
  const zoneKind = { ball: 'baseball', track: 'track', golf: 'golf', play: 'playground', recess: 'school' };
  for (const z of world.zones || []) {
    if (zoneKind[z.k]) raw[zoneKind[z.k]].push(middle(z.p));
    else if (z.k === 'pool') { const m = middle(z.p); if (area(z.p) >= PUBLIC_POOL || inPark(m)) raw.pool.push(m); }
  }
  if (world.splash) raw.splash.push(world.splash);
  if (world.dock) raw.dock.push(world.dock);
  const out = [];
  for (const [kind, points] of Object.entries(raw)) {
    const [icon, label, group, reach] = KINDS[kind];
    for (const p of cluster(points, reach)) out.push({ kind, icon, label, group, x: p.x, z: p.z });
  }
  return out;
}

// The adventures change as you play: every play board, but a treasure chest only
// once you have found it, so the hunts stay a surprise.
export function adventureSpots(boards, trails, journal) {
  const [bIcon, , group] = KINDS.board, [cIcon] = KINDS.chest;
  return [
    ...boards.map(b => ({ kind: 'board', icon: bIcon, label: b.title, group, x: b.x, z: b.z })),
    ...trails.filter(t => journal['🧭 ' + t.id] || journal['💎 ' + t.id])
      .map(t => ({ kind: 'chest', icon: cIcon, label: t.name, group, x: t.x, z: t.z })),
  ];
}
