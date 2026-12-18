// Real ball games: soccer goals, basketball shots, rallies over a net and ping-pong.
// Alone, the ball comes back by itself. With a friend at the same court you play each other.
// Nobody loses: goals, baskets and rallies are counted, and the next serve is always yours to take.
// Friends hear about a goal, a shot or a hit through the small 'fx' numbers the server already passes on.
import * as THREE from 'three';
import { THINGS } from './things.js';
import { hyp, clamp } from './util.js';

export const FX = { goal: 20, save: 21, shot: 22, hit: 23, miss: 24 };
let G, W, scene, thing, note, EAST = 1e9;
const tally = new Map(), best = new Map(), rallies = new Map(), shots = [];
let aim = null, ring = null, touches = 0, lastTouch = 0, lastBall = null, jumped = 0, hinted = 0;

export function initSports(o) { ({ G, W, scene, thing, note } = o); EAST = o.east; }
const send = (k, d) => G.net && G.online && G.net.send({ t: 'fx', k, d });
const tick = (kind, i) => { if (!G.journal['✅ ' + THINGS[kind].list[i][0]]) thing(kind, i); };
function count(key, who) { let m = tally.get(key); if (!m) tally.set(key, m = new Map()); m.set(who, (m.get(who) || 0) + 1); return [...m].map(([n, c]) => `${n} ${c}`).join(' · '); }
const lam = c => new THREE.MeshLambertMaterial({ color: c });
function ball(r, c) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), lam(c)); m.castShadow = true; scene.add(m); return m; }
function gone(m) { if (!m) return; scene.remove(m); m.geometry.dispose(); m.material.dispose(); }

// ---------- soccer ----------
// A ball that rolls between the posts is a goal for whoever touched it last. Stand still in its way to make a save.
export function kicked(b) { b.mine = 1; if (b.kind) return; touches = lastBall === b && G.t - lastTouch < 3 ? touches + 1 : 1; lastBall = b; lastTouch = G.t; if (touches === 7) tick('goal', 2); }
function soccer(balls) {
  const me = G.me;
  for (const b of balls) {
    if (b.kind) continue;
    if (b.back && G.t > b.back) { b.back = 0; b.x = b.hx; b.z = b.hz; b.vx = b.vz = 0; G.net && G.online && G.net.send({ t: 'ball', id: b.id, x: b.x, z: b.z, vx: 0, vz: 0 }); }
    if (b.back) { b.vx = b.vz = 0; continue; }                                   // it stays in the net until it goes back to the middle
    const sp = Math.abs(b.vx) + Math.abs(b.vz); if (sp < .3) continue;
    if (sp > 4 && !b.cool && b.by < 1.6 && me.speed <= 1 && !me.veh && !me.ride && hyp(b.x - me.x, b.z - me.z) < .8) {       // a save
      b.vx *= -.45; b.vz *= -.45; b.cool = .4; b.mine = 1; G.sfx('kick'); G.net && G.online && G.net.send({ t: 'ball', id: b.id, x: b.x, z: b.z, vx: b.vx, vz: b.vz });
      if (W.courts.some(g => g.t === 'goal' && hyp(g.x - me.x, g.z - me.z) < 9)) { if (G.journal['✅ ' + THINGS.goal.list[1][0]]) G.toast('What a save!'); else thing('goal', 1); send(FX.save, 0); }
      continue;
    }
    for (const g of W.courts) {
      if (g.t !== 'goal') continue; const dx = b.x - g.x, dz = b.z - g.z; if (Math.abs(dx) > 5 || Math.abs(dz) > 5) continue;
      const cs = Math.cos(g.r), sn = Math.sin(g.r), u = dx * cs - dz * sn, v = dx * sn + dz * cs;
      if (Math.abs(u) > 2.9 || v > -.15 || v < -1.7 || b.by > 2.2 || b.vx * sn + b.vz * cs > 0) continue;
      b.vx = b.vz = 0;                                                         // the net catches it
      if (b.mine) { b.back = G.t + 2.5; const n = count(b.id, 'You'); G.sfx('win'); if (G.journal['✅ ' + THINGS.goal.list[0][0]]) { G.toast(`GOAL! ⚽ ${n}`); me.emote = { anim: 7, until: G.t + 1.5 }; } else thing('goal', 0); send(FX.goal, +b.id.slice(1) || 0); }
      break;
    }
  }
}

// ---------- basketball ----------
// Tap once and a ring starts to pulse over the hoop; tap again while it is green and the ball drops in.
const hoopKey = s => 'h' + Math.round(s.tx) + ',' + Math.round(s.tz);
function indoorHoop() { const R = G.in; if (!R) return null; if (R.hoop === undefined) R.hoop = R.kind === 'center' ? { tx: R.ox + 7, tz: R.oz + .72, ty: 2.62, ind: 'in_court' } : R.kind === 'school' ? { tx: R.ox + 14.38, tz: R.oz + 16.5, ty: 2.62, ind: 'in_gym' } : null; return R.hoop; }
const pulse = () => 1.55 + Math.cos((G.t - aim.t0) * 3);
export function hoopTap(s) {
  const me = G.me;
  if (aim) { const err = pulse() - 1, hit = Math.abs(err) < .4; throwBall(me, aim.s, hit, err > 0, true); send(FX.shot, (hit ? 1 : 0) + (err > 0 ? 2 : 0)); me.emote = { anim: 7, until: G.t + .7 }; G.sfx('kick'); stopAim(); return; }
  aim = { s, t0: G.t, x: me.x, z: me.z }; me.h = Math.atan2(s.tx - me.x, s.tz - me.z); me.speed = 0;
  if (!ring) { ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .035, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffffff })); ring.rotation.x = Math.PI / 2; scene.add(ring); }
  ring.visible = true; ring.position.set(s.tx, s.ty + .05, s.tz);
  if (!hinted) { hinted = 1; G.toast('Tap “Throw!” when the ring over the hoop turns green.'); }
}
function stopAim() { aim = null; if (ring) ring.visible = false; }
function throwBall(p, s, hit, long, mine) {
  const d = hyp(s.tx - p.x, s.tz - p.z) || 1, nx = (s.tx - p.x) / d, nz = (s.tz - p.z) / d, off = hit ? 0 : long ? .55 : -.5;
  shots.push({ m: ball(.2, 0xff8a2c), s, hit, mine, who: mine ? 'You' : p.name, t: 0, dur: .75 + d * .04, from: [p.x, (p.y || 0) + 1.7, p.z], to: [s.tx + nx * off, s.ty + (hit ? 0 : .1), s.tz + nz * off], out: [nx * (long ? -1 : -1.6), nz * (long ? -1 : -1.6)] });
}
function basketball(dt) {
  if (aim) { const me = G.me, f = pulse(); ring.scale.setScalar(f); ring.material.color.setHex(Math.abs(f - 1) < .4 ? 0x39d353 : 0xffffff); if (hyp(me.x - aim.x, me.z - aim.z) > 1.2 || G.t - aim.t0 > 12 || me.veh) stopAim(); }
  for (let i = shots.length - 1; i >= 0; i--) {
    const q = shots[i], was = q.t; q.t += dt / q.dur; const t = Math.min(1, q.t), e = q.t - 1;
    if (e <= 0) q.m.position.set(q.from[0] + (q.to[0] - q.from[0]) * t, q.from[1] + (q.to[1] - q.from[1]) * t + 2.2 * 4 * t * (1 - t), q.from[2] + (q.to[2] - q.from[2]) * t);
    else if (q.hit) q.m.position.set(q.to[0], Math.max(.2, q.to[1] - e * e * 9), q.to[2]);
    else q.m.position.set(q.to[0] + q.out[0] * e * 1.6, Math.max(.2, q.to[1] + e * 2.2 - e * e * 9), q.to[2] + q.out[1] * e * 1.6);
    if (was < 1 && q.t >= 1) {
      const near = hyp(q.to[0] - G.me.x, q.to[2] - G.me.z) < 30;
      if (q.hit) { const n = count(hoopKey(q.s), q.who); if (q.mine) { note('Basketball Shot'); G.sfx('win'); if (q.s.ind && !G.journal['✅ ' + THINGS[q.s.ind].list[0][0]]) thing(q.s.ind, 0); else G.toast(`Swish! 🏀 ${n}`); } else if (near) G.toast(`${q.who} scored a basket! 🏀 ${n}`); }
      else if (q.mine) { G.toast('Off the rim! So close. Try again.'); G.sfx('plop'); }
    }
    if (q.t > 2.2) { gone(q.m); shots.splice(i, 1); }
  }
}

// ---------- tennis, pickleball, volleyball and ping-pong ----------
// A court has a net across its middle. u runs along the net, v away from it; the two players stand on opposite signs of v.
function court(p) { return p.c || (p.c = { key: 'n' + Math.round(p.x) + ',' + Math.round(p.z), x: p.x, z: p.z, cs: Math.cos(p.r || 0), sn: Math.sin(p.r || 0), hw: clamp((p.w || 10) / 2, 2.5, 5.5), D: clamp((p.l || 22) / 2 - 1, 4, 11), hi: p.hi, q: .25, arc: p.hi ? 3.6 : 2.2, y: 1.2, r: p.hi ? .2 : .13, col: p.hi ? 0xffffff : 0xd8f03a, kind: 'net' }); }
function table() { const R = G.in; if (!R || R.kind !== 'center') return null; return R.table || (R.table = { key: 'p' + R.ox + ',' + R.oz, x: R.ox - 8, z: R.oz + 9.4, cs: 1, sn: 0, hw: .7, D: 1.3, tap: 1, q: .05, arc: .32, y: 1.05, r: .06, col: 0xffffff, kind: 'in_pingpong' }); }
const local = (c, x, z) => [(x - c.x) * c.cs - (z - c.z) * c.sn, (x - c.x) * c.sn + (z - c.z) * c.cs];
const world = (c, u, v) => [c.x + u * c.cs + v * c.sn, c.z - u * c.sn + v * c.cs];
const onCourt = (c, x, z) => { const [u, v] = local(c, x, z), a = Math.abs(v); return c.tap ? Math.abs(u) < 1.7 && a > 1.25 && a < 3.4 : Math.abs(u) < c.hw + 1.5 && a > .8 && a < c.D + 2.5; };
function courtAt(x, z) { if (x >= EAST) { const c = table(); return c && hyp(c.x - x, c.z - z) < 6 ? c : null; } let bd = 26, b = null; for (const p of W.courts) if (p.t === 'net') { const d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } return b && court(b); }
function myCourt() { const me = G.me; if (me.veh || me.ride || me.sit) return null; const c = courtAt(me.x, me.z); return c && onCourt(c, me.x, me.z) ? c : null; }
function partner(c, side) { let b = null, bd = 1e9; for (const o of G.others.values()) { if (!o.has || o.v || !onCourt(c, o.x, o.z)) continue; const [u, v] = local(c, o.x, o.z); if (Math.sign(v) !== side) continue; const d = Math.abs(u) + Math.abs(v); if (d < bd) { bd = d; b = o; } } return b; }
function land(c, side, near) {                           // where the next ball comes down: somewhere the receiver can run to
  let u, v; if (c.tap) { u = (Math.random() - .5) * c.hw * 1.4; v = side * (.35 + Math.random() * .75); }
  else if (near) { const a = Math.random() * 6.28, d = 1 + Math.random() * 3.2; u = near[0] + Math.cos(a) * d; v = near[1] + Math.sin(a) * d; }
  else { u = (Math.random() - .5) * 2 * c.hw; v = side * c.D * (.4 + Math.random() * .5); }
  return [clamp(u, -c.hw + .4, c.hw - .4), side * clamp(Math.abs(v), c.tap ? .3 : 1.8, c.D - (c.tap ? .15 : .6))];
}
function fly(c, from, uv, n, o) {                       // start one flight of the ball over the net
  let R = rallies.get(c.key); if (!R) { R = { c, m: ball(c.r, c.col), mark: null }; rallies.set(c.key, R); }
  const [x, z] = world(c, uv[0], uv[1]); Object.assign(R, { from, to: [x, c.tap ? .82 : .25, z], uv, n, t: 0, dur: c.tap ? Math.max(.62, .95 - n * .02) : Math.max(1.15, 1.75 - n * .04), mine: false, solo: false, auto: false, owner: 0, rest: 0 }, o);
  if (!c.tap) { if (!R.mark) { R.mark = new THREE.Mesh(new THREE.RingGeometry(.9, 1.15, 28), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: .85, side: THREE.DoubleSide })); R.mark.rotation.x = -Math.PI / 2; scene.add(R.mark); } R.mark.position.set(x, .24, z); R.mark.visible = !!R.mine; }
  return R;
}
const far = (c, side) => { const [x, z] = world(c, 0, side * c.D * .7); return [x, c.y, z]; };
const pack = (c, uv, n, solo, auto) => (clamp(Math.round(uv[0] / c.q) + 64, 0, 127)) | (clamp(Math.round(uv[1] / c.q) + 64, 0, 127) << 7) | (Math.min(n, 255) << 14) | (solo ? 1 << 22 : 0) | (auto ? 1 << 23 : 0);
function hit(c, n) {                                    // I serve or return
  const me = G.me, [, v] = local(c, me.x, me.z), side = -Math.sign(v) || 1, p = partner(c, side), uv = land(c, side, p && local(c, p.x, p.z));
  fly(c, [me.x, (me.y || 0) + c.y, me.z], uv, n + 1, { solo: !p, owner: -1 }); send(FX.hit, pack(c, uv, n + 1, !p, 0));
  me.h = Math.atan2(c.x - me.x, c.z - me.z); me.emote = { anim: 6, until: G.t + .35 }; G.sfx('kick');
  if (!n) tick(c.kind, c.tap ? 1 : 0); cheer(c, n + 1);
}
function cheer(c, n) { if (n === (c.tap ? 6 : 5)) tick(c.kind, c.tap ? 0 : 1); }
function over(R, mine) {                                 // the rally ends; anyone may serve again
  const c = R.c, n = R.n, top = Math.max(best.get(c.key) || 0, n); best.set(c.key, top);
  if (mine || onCourt(c, G.me.x, G.me.z)) { G.toast(n >= 2 ? `A rally of ${n}! ${top > n ? `Best today: ${top}. ` : n >= 4 ? 'That is the best today! ' : ''}Serve again.` : 'Serve again!'); G.sfx(n >= 4 ? 'win' : 'plop'); }
  gone(R.m); gone(R.mark); rallies.delete(c.key);
}
function rally(dt) {
  const me = G.me;
  for (const R of rallies.values()) {
    const c = R.c, was = R.t; R.t += dt / R.dur; const t = Math.min(1, R.t);
    R.m.position.set(R.from[0] + (R.to[0] - R.from[0]) * t, R.from[1] + (R.to[1] - R.from[1]) * t + c.arc * 4 * t * (1 - t), R.from[2] + (R.to[2] - R.from[2]) * t);
    if (R.t < 1) continue;
    if (R.t > 1) R.m.position.y = R.to[1] + Math.abs(Math.sin((R.t - 1) * 5)) * Math.max(0, .5 - (R.t - 1) * .4) * (c.tap ? .3 : 1);
    if (R.mine) {
      if (c.tap) { if (R.t > 1.16) { send(FX.miss, R.n); over(R, true); } }
      else if (was < 1) { if (hyp(me.x - R.to[0], me.z - R.to[2]) < 2.3 && !me.veh) hit(c, R.n); else { send(FX.miss, R.n); over(R, true); } }
    } else if (R.owner === -1 && R.solo) {                // playing alone: the ball comes back to a spot near me
      if (!onCourt(c, me.x, me.z)) { over(R, false); continue; }
      const [u, v] = local(c, me.x, me.z), uv = land(c, Math.sign(v) || 1, [u, v]); fly(c, R.to.slice(), uv, R.n, { mine: true, auto: true, owner: -1, solo: true }); send(FX.hit, pack(c, uv, R.n, 1, 1));
    } else { R.rest += dt; if (R.rest > 3) { gone(R.m); gone(R.mark); rallies.delete(c.key); } }
  }
  if (!me.veh && me.y > .55 && G.t > jumped) { const c = courtAt(me.x, me.z); if (c && !c.tap && !c.hi) { const [u, v] = local(c, me.x, me.z); if (Math.abs(v) < .9 && Math.abs(u) < c.hw) { jumped = G.t + 6; tick('net', 2); } } }
}
function tapHit(R) { if (R.t > .5 && R.t < 1.16) hit(R.c, R.n); }

// ---------- the orange button ----------
// while something is in play
export function sportBusy() {
  if (aim) return { label: 'Throw!', hot: Math.abs(pulse() - 1) < .4, fn: () => hoopTap(aim.s) };
  const c = rallies.size ? myCourt() : null, R = c && rallies.get(c.key); if (!R) return null;
  if (R.mine && c.tap) return { label: 'Hit!', hot: R.t > .5, fn: () => tapHit(R) };
  return { label: R.mine ? 'Run to the ring!' : 'Nice hit!', fn: () => {} };
}
// when you could start something here
export function sportAction() {
  const me = G.me, c = myCourt(); if (c) return { label: c.tap ? 'Serve the ping-pong ball' : c.hi ? 'Serve the volleyball' : 'Serve', hot: true, fn: () => hit(c, 0) };
  const h = indoorHoop(); if (h && !me.veh && !me.sit) { const d = hyp(h.tx - me.x, h.tz - me.z); if (d > 1.6 && d < 5.8) return { label: 'Shoot!', hot: true, fn: () => hoopTap(h) }; }
  return null;
}

// ---------- what friends are doing ----------
export function sportFx(o, k, d) {
  if (!Number.isInteger(d) || d < 0) return; const me = G.me, near = hyp(o.x - me.x, o.z - me.z) < 90;
  if (k === FX.goal) { const b = G.ents.get('s' + d); if (!b || b.type !== 'ball' || !near) return; b.vx = b.vz = 0; G.toast(`${o.name} scored! ⚽ ${count(b.id, o.name)}`); G.sfx('win'); o.emote = { anim: 7, until: G.t + 1.5 }; }
  else if (k === FX.save) { if (near) G.toast(`What a save by ${o.name}!`); }
  else if (k === FX.shot) {
    let s = null; if (o.x >= EAST) { s = indoorHoop(); if (s && hyp(s.tx - o.x, s.tz - o.z) > 8) s = null; } else { let bd = 9; for (const q of W.spots) if (q.k === 'hoop') { const dd = hyp(q.tx - o.x, q.tz - o.z); if (dd < bd) { bd = dd; s = q; } } }
    if (s && near) { throwBall(o, s, !!(d & 1), !!(d & 2), false); o.emote = { anim: 7, until: G.t + .7 }; }
  } else if (k === FX.hit) {
    const c = courtAt(o.x, o.z); if (!c || !near) return; const n = (d >> 14) & 255, solo = !!(d & 1 << 22), auto = !!(d & 1 << 23), side = ((d >> 7) & 127) >= 64 ? 1 : -1;
    const uv = [clamp(((d & 127) - 64) * c.q, -c.hw, c.hw), side * clamp(Math.abs((((d >> 7) & 127) - 64) * c.q), .2, c.D)], old = rallies.get(c.key);
    const [, mv] = local(c, me.x, me.z), mine = !solo && !auto && onCourt(c, me.x, me.z) && Math.sign(mv) === side && !me.veh;
    fly(c, auto ? (old ? old.to.slice() : far(c, -side)) : [o.x, (o.y || 0) + c.y, o.z], uv, n, { mine, solo, auto, owner: o.id });
    if (!auto) o.emote = { anim: 6, until: G.t + .35 }; if (mine) cheer(c, n);
  } else if (k === FX.miss) { const c = courtAt(o.x, o.z), R = c && rallies.get(c.key); if (R && !(R.owner === -1 && R.solo)) over(R, false); }
}

export function updateSports(dt, balls) { soccer(balls); basketball(dt); rally(dt); }
