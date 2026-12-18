// Streets that have been given their real-life look, and one home with a backyard pool you can visit.
// Parents: to do your own street, add it to STREETS with the wall and roof colours you see from the kerb.
import { C, box, cyl, blob } from './geo.js';
import { hyp, rng, bbox, pathLen, at } from './util.js';

export const STREETS = {
  // tan and cream brick, grey-brown shingle roofs, dark shutters, a live oak in every front yard, sidewalks both sides
  'Marsala Springs Drive': { walls: [0xcbbda6, 0xd8cab2, 0xbfae94, 0xe4dccb, 0xc9b9a0, 0xd2c0a4], roofs: [0x6f6a64, 0x7d7163, 0x62676e, 0x8a7b68, 0x5d5f66], shutter: 0x2e2e30, garage: [0xf1ede3, 0x4a3528, 0xd9d2c2], door: [0x3a2a22, 0x7a2f2a, 0x2f4a66] },
};
const DRIVEWAY_CARS = [0xf2f2f0, 0xc9ccd1, 0x2f4f9f, 0x6b7078, 0x9a2f2a, 0x1f2428, 0xd8d2c4];

// The home on the corner of Marsala Springs Drive and Albacete Lane. Everything is measured from the middle of
// the house: s metres along the front (towards Albacete), b metres towards the back yard.
const T = [.934, -.357], BK = [.357, .934], HC = [3737.2, 674.6];
const P = (s, b) => [HC[0] + T[0] * s + BK[0] * b, HC[1] + T[1] * s + BK[1] * b];
const oval = (c, ra, rb, n = 18) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * 6.2832; p.push(c[0] + T[0] * Math.cos(a) * ra + BK[0] * Math.sin(a) * rb, c[1] + T[1] * Math.cos(a) * ra + BK[1] * Math.sin(a) * rb); } return p; };
const HOME = { look: { wall: 0xcbbda6, roof: 0x8f7f6a, shutter: 0x232325, garage: 0x4a3528, door: 0x33261f, star: true }, h: 6.6, pool: P(3.5, 12.6) };

export function addHomePool(M) { M.pools.push({ n: '', p: oval(HOME.pool, 4.3, 2.7) }); }

function offset(p, d) { const n = p.length / 2, q = []; for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1) * 2, b = Math.min(n - 1, i + 1) * 2; let dx = p[b] - p[a], dz = p[b + 1] - p[a + 1]; const l = hyp(dx, dz) || 1; q.push(p[i * 2] - dz / l * d, p[i * 2 + 1] + dx / l * d); } return q; }

export function setupStreets(M, env) {
  const { flat, K, ribbon, fill, rasterLine, block, addProp, cell, seeds, spots, oak } = env, o = {};
  for (const [name, st] of Object.entries(STREETS)) for (const r of M.roads) {
    if (r.n !== name || !r.w) continue;
    for (const sd of [-1, 1]) { const q = offset(r.p, sd * (r.w / 2 + 2.3)); ribbon(flat, q, 1.4, .19, K.concrete, false); rasterLine(q, 1.2, 3); }
    const L = pathLen(r.p), pts = []; let side = 1;
    for (let d = 30; d < L; d += 70) { at(r.p, d, o); side = -side; const off = r.w / 2 + 1.2; addProp({ t: 'lamp', x: o.x - o.dz * off * side, z: o.z + o.dx * off * side, r: Math.atan2(o.dz * side, -o.dx * side) }); }
    for (let d = 0; d <= L; d += 4) { at(r.p, d, o); pts.push(o.x, o.z); }
    const bb = bbox(r.p);
    for (const b of M.buildings) {
      if (b.cx === undefined || b.kind || b.big || b.look || b.cx < bb[0] - 45 || b.cx > bb[2] + 45 || b.cz < bb[1] - 45 || b.cz > bb[3] + 45) continue;
      let md = 1e9; for (let i = 0; i < pts.length; i += 2) md = Math.min(md, hyp(pts[i] - b.cx, pts[i + 1] - b.cz)); if (md > 42) continue;
      const R = rng(b.seed * 31 + 7), pk = a => a[Math.floor(R() * a.length)];
      b.look = { wall: pk(st.walls), roof: pk(st.roofs), shutter: st.shutter, garage: pk(st.garage), door: pk(st.door) };
      if (b.front >= 0 && !b.nodrive) { const p = b.p, i = b.front, dx = p[i * 2 + 2] - p[i * 2], dz = p[i * 2 + 3] - p[i * 2 + 1], l = hyp(dx, dz) || 1, nx = dz / l * b.sgn, nz = -dx / l * b.sgn, mx = p[i * 2] + dx * .68, mz = p[i * 2 + 1] + dz * .68, d = 5 + R() * 3; oak(mx + nx * d, mz + nz * d); }
      if (b.drv && R() < .45) { const [gx, gz, ex, ez] = b.drv, l = hyp(ex - gx, ez - gz) || 1; if (l > 7) addProp({ t: 'car', x: gx + (ex - gx) / l * 3.6, z: gz + (ez - gz) / l * 3.6, r: Math.atan2(ex - gx, ez - gz) + (R() < .5 ? Math.PI : 0), c: pk(DRIVEWAY_CARS) }); }
    }
  }
  // ----- the home with the pool -----
  let home = null, hd = 7; for (const b of M.buildings) if (b.cx !== undefined) { const d = hyp(b.cx - HC[0], b.cz - HC[1]); if (d < hd) { hd = d; home = b; } }
  if (!home) return;
  home.look = HOME.look; home.h = HOME.h; home.home = true;
  const face = Math.atan2(T[0], T[1]), prop = (t, s, b, extra) => { const [x, z] = P(s, b); addProp({ t, x, z, r: face, ...extra }); return [x, z]; };
  const fence = [P(12.5, -3), P(12.5, 19), P(-9.5, 19), P(-9.5, 7.05), P(-7.3, 7.05)].flat();
  addProp({ t: 'fence', x: fence[0], z: fence[1], p: fence });
  for (let i = 0; i < fence.length - 2; i += 2) { const l = hyp(fence[i + 2] - fence[i], fence[i + 3] - fence[i + 1]); for (let d = 0; d <= l; d += 1) block(fence[i] + (fence[i + 2] - fence[i]) * d / l, fence[i + 1] + (fence[i + 3] - fence[i + 1]) * d / l); }
  fill(flat, oval(HOME.pool, 5.9, 4.3), .13, K.concrete);
  prop('pergola', 2.5, 8.7); prop('lounger', 9.6, 10); prop('lounger', 9.6, 12); prop('shed', 9.8, 16.4); prop('float', 4.8, 12.2); prop('flowers', 2.6, -8);
  spots.push({ k: 'backyard', x: P(9.6, 11)[0], z: P(9.6, 11)[1], r: 2.6 });
  seeds.balls.push([...P(-1.5, 16), 2]);
  for (const [s, b] of [[4, -13.5], [10.5, -11], [-11, -12]]) oak(...P(s, b));
  if (home.drv) { const [gx, gz, ex, ez] = home.drv, l = hyp(ex - gx, ez - gz) || 1, ux = (ex - gx) / l, uz = (ez - gz) / l;
    addProp({ t: 'car', x: gx + ux * 3.8, z: gz + uz * 3.8, r: Math.atan2(ux, uz) + Math.PI, c: 0x2f4f9f });
    addProp({ t: 'stones', x: gx + T[0] * 2.2, z: gz + T[1] * 2.2, r: Math.atan2(ux, uz), n: Math.min(9, Math.floor(l / 1.1)) });
    const hx = gx + ux * Math.min(7.5, l * .7) - T[0] * 2.6, hz = gz + uz * Math.min(7.5, l * .7) - T[1] * 2.6; addProp({ t: 'hoop', x: hx, z: hz, r: face }); seeds.balls.push([hx + T[0] * 2.5, hz + T[1] * 2.5, 1]); }
  const [sx, sz] = [3752.1 - T[0] * 9 + BK[0] * 5.2, 645.6 - T[1] * 9 + BK[1] * 5.2]; if (cell(sx, sz) !== 1) addProp({ t: 'stop', x: sx, z: sz });
}

// ---------- props for the home ----------
export function drawHomeProp(a, o) {
  const { x, z } = o, r = o.r || 0, cs = Math.cos(r), sn = Math.sin(r), L = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs], wood = C(0x9a5a3c), white = C(0xf4f1e6);
  switch (o.t) {
    case 'fence': { const p = o.p; for (let i = 0; i < p.length - 2; i += 2) { const dx = p[i + 2] - p[i], dz = p[i + 3] - p[i + 1], l = hyp(dx, dz), rot = -Math.atan2(dz, dx); box(a, p[i] + dx / 2, .95, p[i + 1] + dz / 2, l, 1.8, .1, rot, wood); box(a, p[i] + dx / 2, 1.88, p[i + 1] + dz / 2, l, .08, .16, rot, C(0x7d4630)); for (let d = 0; d <= l; d += 2.4) cyl(a, p[i] + dx * d / l, 0, p[i + 1] + dz * d / l, .09, .09, 1.95, C(0x7d4630), 5); } break; }
    case 'pergola': { const dark = C(0x4a4038); for (const s of [-4.2, 4.2]) for (const t of [-1.3, 1.3]) { const [px, pz] = L(t, s); cyl(a, px, 0, pz, .1, .1, 2.6, dark, 6); } for (let i = 0; i < 12; i++) { const [px, pz] = L(0, -4.3 + i * .78); box(a, px, 2.68, pz, 3.2, .1, .22, r, dark); } const [tx, tz] = L(0, -1.5); cyl(a, tx, 0, tz, .08, .08, .7, C(0x555b63), 6); cyl(a, tx, .7, tz, .7, .7, .06, C(0x8a6238), 10); break; }
    case 'lounger': { box(a, x, .32, z, 1.9, .1, .65, r, white); const [hx, hz] = L(-1.1, 0); box(a, hx, .58, hz, .7, .1, .65, r, white); for (const s of [-.8, .8]) { const [px, pz] = L(s, 0); box(a, px, .15, pz, .08, .3, .6, r, C(0x9aa0a8)); } break; }
    case 'shed': box(a, x, 1.1, z, 2.6, 2.2, 2.6, r, C(0xb9a58a)); box(a, x, 2.35, z, 3, .3, 3, r, C(0x6f6a64)); { const [dx, dz] = L(0, -1.32); box(a, dx, 1, dz, .9, 1.9, .06, r, C(0x7d4630)); } break;
    case 'float': { for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283; blob(a, x + Math.cos(an) * .55, .28, z + Math.sin(an) * .55, .26, .2, .26, C(0xff7ab8), 6); } blob(a, x + .75, .62, z, .16, .3, .16, C(0xff7ab8), 5); break; }
    case 'flowers': for (let i = 0; i < 7; i++) { const [fx, fz] = L(0, -3 + i); blob(a, fx, .28, fz, .3, .26, .3, C(i % 3 ? 0x4a9f3f : 0x3f9440), 6); blob(a, fx, .55, fz, .14, .12, .14, C(i % 2 ? 0xe2392f : 0xff7a3c), 5); } { const [px, pz] = L(.3, 1.5); cyl(a, px, 0, pz, .22, .28, .55, C(0x2f5fb0), 8); } break;
    case 'stones': for (let i = 0; i < (o.n || 8); i++) { const [px, pz] = L(0, .8 + i * 1.05); box(a, px, .2, pz, .55, .06, .55, r, C(0xd8d4c8)); } break;
    default: return false;
  }
  return true;
}
