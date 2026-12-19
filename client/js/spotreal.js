// Spot the real thing.
// In a named public park a small card lists real things that OpenStreetMap volunteers mapped there:
// playgrounds, fields, benches, a history marker... Walk up to one and it gets a tick and a happy sound.
// Nothing to fail, no timer, no score. Only the game's own OpenStreetMap data is used: no photos, no
// Street View, no outside requests. Pools count only inside a park, so backyard pools never show.
import * as THREE from 'three';
import { pip, hyp } from './util.js';

// what to look for, in the order the card lists them: icon, words on the card
const SPORT = { soccer: ['⚽', 'soccer field'], baseball: ['⚾', 'ball field'], softball: ['⚾', 'ball field'], tennis: ['🎾', 'tennis court'], basketball: ['🏀', 'basketball court'], volleyball: ['🏐', 'volleyball court'] };
const LOOK = { playground: ['🛝', 'playground'], pool: ['🏊', 'swimming pool'], pier: ['🎣', 'fishing pier'], marker: ['🪧', 'history marker'], tree: ['🌳', 'special tree'], picnic: ['🧺', 'picnic table'], fitness: ['🏋️', 'exercise station'], disc: ['🥏', 'disc golf basket'], bench: ['🪑', 'bench'] };
// things from the real-things list in map.json (swings and slides are left out: the playground already covers them)
const REAL = { splash: ['💦', 'splash pad'], zip: ['🪢', 'zipline'], merry: ['🎠', 'merry-go-round'], climb: ['🕸️', 'spiderweb climber'], statue: ['🗿', 'statue'], fountain: ['⛲', 'fountain'], bubbler: ['🚰', 'water fountain'], flagpole: ['🚩', 'flagpole'], tower: ['🗼', 'water tower'] };
const MAX = 6, NEAR = 40;       // at most six things on a card; piers and markers may sit just outside the park line

const mid = p => { let x = 0, z = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; z += p[i + 1]; } return [x / (p.length / 2), z / (p.length / 2)]; };
const reach = p => { const [x, z] = mid(p); let r = 0; for (let i = 0; i < p.length; i += 2) r = Math.max(r, hyp(p[i] - x, p[i + 1] - z)); return Math.min(r, 40) + 6; };
function edgeDist(p, x, z) { let d = 1e9; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, ax = p[i], az = p[i + 1], bx = p[j] - ax, bz = p[j + 1] - az, L = bx * bx + bz * bz, t = L ? Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / L)) : 0; d = Math.min(d, hyp(x - ax - bx * t, z - az - bz * t)); } return d; }

// Public parks that can have a card. Golf clubs are left out.
export const parksOf = M => (M.parks || []).filter(k => k.n && !/golf/i.test(k.n));

// The real things in one park, grouped by kind: [{ key, icon, label, n, at: [{ x, z, r }] }]
export function realThings(M, park) {
  const p = park.p, inside = (x, z) => pip(p, x, z), close = (x, z) => inside(x, z) || edgeDist(p, x, z) < NEAR, found = new Map();
  const add = ([icon, label], x, z, r) => { const g = found.get(label) || { key: label, icon, label, n: 0, at: [] }; g.n++; g.at.push({ x, z, r }); found.set(label, g); };
  const pts = (list, kind, ok = inside) => { for (let i = 0; i + 1 < (list || []).length; i += 2) if (ok(list[i], list[i + 1])) add(LOOK[kind], list[i], list[i + 1], 7); };
  for (const g of M.playgrounds || []) { const [x, z] = mid(g.p); if (inside(x, z)) add(LOOK.playground, x, z, reach(g.p)); }
  for (const t of M.real || []) if (REAL[t.k] && close(t.x, t.z)) add(REAL[t.k], t.x, t.z, t.k === 'tower' ? 12 : 7);
  for (const g of M.pitches || []) { const [x, z] = mid(g.p); if (inside(x, z)) add(SPORT[g.s] || ['🏟️', 'sports field'], x, z, reach(g.p)); }
  for (const g of M.pools || []) { const [x, z] = mid(g.p); if (inside(x, z)) add(LOOK.pool, x, z, reach(g.p)); }
  for (const g of M.piers || []) { const [x, z] = mid(g.p); if (close(x, z)) add(LOOK.pier, x, z, reach(g.p)); }
  for (const m of M.markers || []) if (close(m.x, m.z)) add(LOOK.marker, m.x, m.z, 8);
  pts(M.trees, 'tree'); pts(M.picnic, 'picnic'); pts(M.fitness, 'fitness'); pts(M.discgolf, 'disc'); pts(M.benches, 'bench');
  return [...found.values()].slice(0, MAX);
}

// Which park the explorer is standing in, if any.
export const parkAt = (parks, x, z) => parks.find(k => pip(k.p, x, z)) || null;

// Ticks: which kinds were spotted where the explorer stands now.
export const spotted = (things, x, z) => things.filter(t => t.at.some(a => hyp(a.x - x, a.z - z) < a.r)).map(t => t.key);

const plural = (t) => t.n > 1 ? `${t.n} ${t.label === 'bench' ? 'benches' : t.label + 's'}` : `${/^[aeiou]/.test(t.label) ? 'an' : 'a'} ${t.label}`;

export function initSpotReal(scene, G, W) {
  const parks = parksOf(W.M), seen = new Map();   // park name -> Set of kinds spotted
  const card = document.createElement('div'); card.id = 'spotReal'; card.hidden = true; document.getElementById('hud').append(card);
  const css = document.createElement('style'); css.textContent = `#spotReal { top: max(64px, calc(env(safe-area-inset-top) + 50px)); left: max(14px, env(safe-area-inset-left)); width: 230px; background: #fffdf6; border: 3px solid #fff; border-radius: 18px; padding: 10px 12px; box-shadow: 0 0 0 2px #244967, 0 5px 0 #16395040; color: #163950; font-weight: 800; font-size: 14px; pointer-events: none; }
#spotReal h3 { margin: 0 0 4px; font-size: 15px; } #spotReal p { margin: 0 0 6px; font-size: 12px; font-weight: 700; opacity: .8; } #spotReal ul { margin: 0; padding: 0; list-style: none; } #spotReal li { padding: 2px 0; } #spotReal li.got { color: #2f7a4a; } #spotReal li.got::after { content: ' ✔'; }
#toasts { z-index: 11; }
@media (max-width: 720px), (max-height: 520px) { #spotReal { width: 176px; font-size: 12px; padding: 8px 10px; border-radius: 14px; } #spotReal h3 { font-size: 13px; } #spotReal p { display: none; } #spotReal li { padding: 1px 0; } }
@media (max-width: 720px) { #spotReal { top: calc(max(14px, env(safe-area-inset-top)) + 92px); } }`; document.head.append(css);
  // a soft sparkle floats over every thing still to spot in this park
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '48px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✨', 32, 36); return new THREE.CanvasTexture(c); })();
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }), marks = [];
  let park = null, things = [];
  const draw = () => { const got = seen.get(park.n);
    const el = (tag, text, cls) => { const e = document.createElement(tag); e.textContent = text; if (cls) e.className = cls; return e; }, ul = el('ul', '');
    for (const t of things) ul.append(el('li', `${t.icon} ${plural(t)}`, got.has(t.key) ? 'got' : ''));
    card.replaceChildren(el('h3', '🔎 Real things here'), el('p', `People really mapped these in ${park.n}. Can you spot them?`), ul); };
  const place = () => { for (const s of marks) scene.remove(s); marks.length = 0; if (!park) return; const got = seen.get(park.n);
    for (const t of things) if (!got.has(t.key)) for (const a of t.at.slice(0, 3)) { const s = new THREE.Sprite(mat); s.scale.set(2.2, 2.2, 1); s.position.set(a.x, 4, a.z); s.userData.y = 4 + (a.x % 1); scene.add(s); marks.push(s); } };
  return {
    update() {
      const me = G.me; if (!me || G.in) { card.hidden = true; return; }
      const now = parkAt(parks, me.x, me.z);
      if (now !== park) { park = now; things = park ? realThings(W.M, park) : []; if (!things.length) park = null; if (park && !seen.has(park.n)) seen.set(park.n, new Set()); card.hidden = !park; if (park) draw(); place(); }
      if (!park) return;
      for (const s of marks) s.position.y = s.userData.y + Math.sin(G.t * 2 + s.userData.y) * .3;
      const got = seen.get(park.n); let news = 0;
      for (const k of spotted(things, me.x, me.z)) if (!got.has(k)) { got.add(k); news++; const t = things.find(v => v.key === k); G.toast(`You spotted the real ${t.label}! ${t.icon}`); }
      if (news) { G.sfx('win'); draw(); place(); if (got.size === things.length) G.toast(`You found every real thing on the card in ${park.n}!`); }
    },
    get state() { return { park: park?.n || '', things: things.map(t => t.key), seen: park ? [...seen.get(park.n)] : [] }; },
  };
}
