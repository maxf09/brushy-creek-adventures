// Boot, rendering, camera, touch controls and all the menus.
import * as THREE from 'three';
import { W, initWorld, updateWorld, whereAmI, cell, BOUNDS, coverAt } from './world.js';
import { TOTAL, ALL, THINGS } from './things.js';
import { initCab } from './cab.js';
import { thingsDone, G, initGame, updateGame, onNet, setLook, setItem, emote, teleport, currentAction, EMOTES, ITEMS } from './game.js';
import { SKIN, HAIR, SHIRT, PANTS, HATS } from './models.js';
import { Net } from './net.js';
import { randomName, nameOk } from './names.js';
import { hyp, clamp, angDiff } from './util.js';

const $ = id => document.getElementById(id);
const touch = matchMedia('(pointer: coarse)').matches;
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };

// ---------- renderer, sky, light ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.domElement.id = 'game'; document.body.prepend(renderer.domElement);
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xcdeaff, 200, 600);
const camera = new THREE.PerspectiveCamera(50, 1, 1, 3200);
const sunDir = new THREE.Vector3(0.45, 0.78, 0.43).normalize();
const sun = new THREE.DirectionalLight(0xfff3dc, 2.5);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 500 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.4;
scene.add(sun, sun.target, new THREE.HemisphereLight(0xe2f2ff, 0xa6d77a, 1.25));
const sky = new THREE.Mesh(new THREE.SphereGeometry(2900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 } },
  vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec3 vDir; uniform float uT;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
    float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a*n2(p); p = p*2.03 + 7.; a *= .5; } return s; }
    void main(){ vec3 d = normalize(vDir); float h = max(d.y, 0.0);
      vec3 col = mix(vec3(0.80, 0.92, 1.0), vec3(0.25, 0.60, 0.98), pow(h, 0.55));
      vec2 uv = d.xz / (d.y + 0.18) * 0.8 + uT * 0.003;
      float c = smoothstep(0.60, 0.64, fb(uv)) * smoothstep(0.02, 0.16, d.y);
      col = mix(col, mix(vec3(1.0), vec3(0.86, 0.92, 1.0), smoothstep(0.64, 0.80, fb(uv + vec2(0.05, 0.08)))), c);
      gl_FragColor = vec4(col, 1.0);
#include <colorspace_fragment>
    }` }));
scene.add(sky);

// ---------- graphics quality ----------
const QUALITY = { low: { pr: 1, shadow: 0, radius: 1, tufts: 0, label: 'Fast' }, medium: { pr: 1.5, shadow: 1024, radius: 2, tufts: 2500, label: 'Balanced' }, high: { pr: 2, shadow: 2048, radius: 2, tufts: 6000, label: 'Pretty' } };
let qName = store('bca_quality') || (touch ? 'medium' : 'high'), qManual = !!store('bca_quality');
function applyQuality(name) {
  const q = QUALITY[name] || QUALITY.medium; qName = name;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.pr)); renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = !!q.shadow; sun.castShadow = !!q.shadow; if (q.shadow) { sun.shadow.mapSize.set(q.shadow, q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  W.quality.radius = q.radius; W.quality.tufts = q.tufts; if (W.tuftAt) W.tuftAt = [1e9, 1e9];
  const far = (q.radius + .5) * W.CH; scene.fog.near = far * .42; scene.fog.far = far; camera.far = 3200;
  scene.traverse(o => { if (o.material && o.material.isMeshLambertMaterial) o.material.needsUpdate = true; });
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  for (const b of $('qual').children) b.classList.toggle('on', b.dataset.q === name);
}
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

// ---------- sound (tiny synth, no audio files) ----------
let actx = null, soundOn = store('bca_sound') !== false;
const SFX = { pop: [520, 760, .09, 'sine'], blip: [660, 880, .1, 'triangle'], jump: [300, 520, .12, 'sine'], kick: [180, 90, .1, 'triangle'], plop: [420, 160, .16, 'sine'], bite: [880, 1320, .22, 'square'], win: [660, 1320, .3, 'triangle'], dig: [140, 90, .25, 'sawtooth'], bell: [1568, 1540, .7, 'sine'], horn: [233, 220, .4, 'sawtooth'], do: [523, 523, .18, 'triangle'], re: [587, 587, .18, 'triangle'], mi: [659, 659, .18, 'triangle'], sol: [784, 784, .18, 'triangle'], la: [880, 880, .18, 'triangle'] };
G.sfx = name => { if (!soundOn || !actx) return; const s = SFX[name]; if (!s) return; const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.type = s[3]; o.frequency.setValueAtTime(s[0], t); o.frequency.exponentialRampToValueAtTime(s[1], t + s[2]); g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + s[2] + .05); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + s[2] + .06); };
addEventListener('pointerdown', () => { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} } else if (actx.state === 'suspended') actx.resume(); }, { passive: true });

// ---------- toasts ----------
G.toast = text => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = text; const box = $('toasts'); box.append(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.remove(), 3800); };

// ---------- lobby ----------
let look = store('bca_look') || { skin: 0, hair: 0, shirt: 0, pants: 0, hat: 0 }, playing = false, online = false;
$('nameIn').value = store('bca_name') || '';
function swatches(id, key, list, colors = true) {
  const box = $(id); box.textContent = '';
  list.forEach((v, i) => { const b = document.createElement('button'); if (colors) b.style.background = '#' + v.toString(16).padStart(6, '0'); else { b.className = 'txt'; b.textContent = v; } b.setAttribute('aria-label', key + ' ' + (i + 1)); if (look[key] === i) b.classList.add('on');
    b.onclick = () => { look[key] = i; store('bca_look', look); for (const c of box.children) c.classList.remove('on'); b.classList.add('on'); if (G.me) setLook({ ...look }); }; box.append(b); });
}
swatches('lookSkin', 'skin', SKIN); swatches('lookHair', 'hair', HAIR); swatches('lookShirt', 'shirt', SHIRT); swatches('lookPants', 'pants', PANTS); swatches('lookHat', 'hat', HATS, false);
$('btnRandom').onclick = () => { $('nameIn').value = randomName(); $('err').textContent = ''; };
const net = new Net(m => { if (m.t === 'closed' && playing && online) retry(); onNet(m); });
async function start(wantOnline) {
  const name = ($('nameIn').value || '').trim() || randomName(); $('err').textContent = '';
  if (!nameOk(name)) { $('err').textContent = 'Please pick a different name. Try “Surprise me”!'; return; }
  store('bca_name', name);
  let joined = false;
  if (wantOnline) {
    $('btnSolo').disabled = $('btnOnline').disabled = true;
    const slow = setTimeout(() => { $('err').textContent = 'Waking up the online world. This can take a minute…'; }, 2500);
    const r = await net.connect({ t: 'join', name, look }); clearTimeout(slow); $('err').textContent = '';
    $('btnSolo').disabled = $('btnOnline').disabled = false;
    if (r.t === 'err') { net.close(); $('err').textContent = r.m === 'offline' ? "Can't reach the online world right now. You can still play alone." : r.m; return; }
    joined = true;
  }
  online = joined; G.net = joined ? net : null; G.me.name = name; playing = true; $('lobby').hidden = true; $('hud').hidden = false; G.onPlayers();
  G.toast(joined ? 'You are in the online world. Say hi with the Say button!' : 'You are exploring on your own.');
  G.toast(touch ? 'Left thumb moves. Drag the screen to look around.' : 'Move with WASD or arrow keys. Drag to look around. E = action, Space = jump.');
}
let retries = 0;
function retry() { if (retries++ > 6) return; setTimeout(async () => { const r = await net.connect({ t: 'join', name: G.me.name, look, re: 1 }); if (r.t === 'joined') { retries = 0; G.toast('Back online!'); } else if (r.m === 'offline') retry(); }, 3000); }
$('btnSolo').onclick = () => start(false); $('btnOnline').onclick = () => start(true);

// ---------- panels ----------
function openPanel(id) { for (const p of ['codePanel', 'mapPanel', 'settings']) $(p).hidden = p !== id; $('emoteMenu').hidden = $('packMenu').hidden = true; if (id === 'mapPanel') drawBigMap(); if (id === 'codePanel') G.onPlayers(); }
for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => { b.closest('.overlay').hidden = true; };
$('friendsPill').onclick = () => openPanel('codePanel'); $('map').onclick = () => openPanel('mapPanel'); $('gear').onclick = () => openPanel('settings');
G.onPlayers = () => { const n = G.others.size; $('friendsPill').textContent = !online ? 'Playing alone' : n ? `Online · ${n} other${n > 1 ? 's' : ''}` : 'Online · just you'; $('whoMsg').textContent = online ? 'Everyone playing online shares this world.' : 'You are playing alone. Leave this world from Settings to go online.'; const who = $('who'); who.textContent = ''; for (const nm of [G.me.name + ' (you)', ...[...G.others.values()].map(o => o.name)]) { const s = document.createElement('span'); s.textContent = nm; who.append(s); } };
EMOTES.forEach((e, i) => { const b = document.createElement('button'); b.innerHTML = `<b>${e.icon}</b>`; b.append(e.label); b.onclick = () => { emote(i); $('emoteMenu').hidden = true; }; $('emoteMenu').append(b); });
ITEMS.forEach((it, i) => { const b = document.createElement('button'); b.innerHTML = `<b>${it.icon}</b>`; b.append(it.label); if (!i) b.classList.add('on'); b.onclick = () => { setItem(i); for (const c of $('items').children) c.classList.remove('on'); b.classList.add('on'); $('packMenu').hidden = true; if (i === 1) G.toast('Run or ride to make your kite climb!'); if (i === 2) G.toast('Stand by the water and tap “Cast line”.'); if (i === 8) G.toast('Draw anywhere. Pavement works best.'); if (i === 14) G.toast('Face an open space and throw.'); if (i === 6) G.toast('Stand on the grass and tap “Catch a bug”.'); if (i === 7) G.toast('Look for birds anywhere. Different ones live by the water.'); }; $('items').append(b); });
$('emoteBtn').onclick = () => { $('packMenu').hidden = true; $('emoteMenu').hidden = !$('emoteMenu').hidden; };
$('packBtn').onclick = () => { $('emoteMenu').hidden = true; const box = $('journal'); box.textContent = ''; const all = Object.keys(G.journal), found = all.filter(k => k.startsWith('📍')), keys = all.filter(k => !k.startsWith('📍') && !k.startsWith('✅')); { const s = document.createElement('span'); s.className = 'head'; s.textContent = `Things done: ${thingsDone()} of ${TOTAL}`; box.append(s); const left = ALL.filter(a => !G.journal['✅ ' + a.t[0]]), off = Math.floor(Math.random() * Math.max(1, left.length)), kinds = new Set(); for (let j = 0; j < left.length && kinds.size < 3; j++) { const a = left[(off + j * 7) % left.length]; if (kinds.has(a.k)) continue; kinds.add(a.k); const h = document.createElement('span'); h.className = 'hint'; h.textContent = `Try: ${a.t[0]} (${THINGS[a.k].where})`; box.append(h); } } { const s = document.createElement('span'); s.className = 'head'; s.textContent = `Places found: ${found.length} of ${W.placeNames.size}`; box.append(s); } if (!keys.length) { const s = document.createElement('span'); s.textContent = 'Go fishing, digging or exploring to fill your scrapbook.'; box.append(s); } for (const k of keys) { const s = document.createElement('span'); s.textContent = `${k} × ${G.journal[k]}`; box.append(s); } for (const k of found) { const s = document.createElement('span'); s.textContent = k; box.append(s); } $('packMenu').hidden = !$('packMenu').hidden; };
for (const [n, q] of Object.entries(QUALITY)) { const b = document.createElement('button'); b.textContent = q.label; b.dataset.q = n; b.onclick = () => { qManual = true; store('bca_quality', n); applyQuality(n); }; $('qual').append(b); }
for (const on of [true, false]) { const b = document.createElement('button'); b.textContent = on ? 'On' : 'Off'; if (on === soundOn) b.classList.add('on'); b.onclick = () => { soundOn = on; store('bca_sound', on); for (const c of $('snd').children) c.classList.toggle('on', c === b); }; $('snd').append(b); }
$('unstuck').onclick = () => { teleport(W.spawn.x, W.spawn.z); $('settings').hidden = true; };
$('leave').onclick = () => location.reload();
const PLACES = ['Brushy Creek Lake Park', 'Champion Park', 'Brushy Creek Community Center', 'Great Oaks Elementary School', 'H-E-B', 'Cedar Valley Middle School', 'Sam Bass Fire Department Station 2', 'Granite for the State Capitol', 'Cat Hollow Park', 'Brushy Creek Sports Park', 'Olson Meadows Park', 'Creekside Park', 'Brushy Creek Community Park'];
// tap the big map to drop a pin, then "Go to my pin" takes you there
let pin = null;
$('bigMap').addEventListener('pointerdown', e => { const cv = $('bigMap'), mm = W.minimap, r = cv.getBoundingClientRect(), k = cv.width / mm.canvas.width * mm.MS, x = (e.clientX - r.left) * cv.width / r.width / k + W.grid.GX, z = (e.clientY - r.top) * cv.height / r.height / k + W.grid.GZ, B = W.BOUNDS;
  if (x < B[0] + 10 || x > B[2] - 10 || z < B[1] + 10 || z > B[3] - 10) { G.toast('That spot is outside the play area.'); return; } pin = { x, z }; G.sfx('pop'); drawBigMap(); });
function drawBigMap() {
  const mm = W.minimap, cv = $('bigMap'), c = cv.getContext('2d'), s = cv.width / mm.canvas.width; cv.height = Math.round(mm.canvas.height * s); c.drawImage(mm.canvas, 0, 0, cv.width, cv.height);
  const dot = (x, z, col, name) => { const px = mm.X(x) * s, pz = mm.Z(z) * s; c.fillStyle = col; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(px, pz, 9, 0, 6.3); c.fill(); c.stroke(); if (name) { c.font = '800 15px system-ui'; c.lineWidth = 4; c.strokeText(name, px + 12, pz + 5); c.fillStyle = '#26331f'; c.fillText(name, px + 12, pz + 5); } };
  for (const o of G.others.values()) if (o.has) dot(o.x, o.z, '#7d6fe0', o.name); dot(G.me.x, G.me.z, '#ff5a2f', 'You'); if (pin) dot(pin.x, pin.z, '#2f6fe0', 'Pin');
  const pl = $('places'); pl.textContent = ''; { const b = document.createElement('button'); b.className = 'pin'; b.textContent = pin ? '📍 Go to my pin' : '📍 Tap the map to drop a pin'; b.disabled = !pin; b.onclick = () => { teleport(pin.x, pin.z); pin = null; $('mapPanel').hidden = true; G.toast('Here you are!'); }; pl.append(b); } for (const n of PLACES) { const l = W.labels.find(v => v.n === n); if (!l) continue; const b = document.createElement('button'); b.textContent = n; b.onclick = () => { const d = W.doors.get(n); teleport(d ? d[0] : l.x, d ? d[1] : l.z); $('mapPanel').hidden = true; G.toast('Welcome to ' + n + '!'); }; pl.append(b); }
  const fl = $('friendList'); fl.textContent = ''; if (!G.others.size) { const p = document.createElement('p'); p.className = 'muted'; p.textContent = online ? 'Nobody else is online right now.' : 'You are playing alone.'; fl.append(p); }
  for (const o of G.others.values()) { const b = document.createElement('button'); b.textContent = o.name; b.onclick = () => { if (o.has) teleport(o.x + 2, o.z + 2); $('mapPanel').hidden = true; }; fl.append(b); }
}

// ---------- controls ----------
const keys = {}, joy = { x: 0, y: 0, id: null }, joyEl = $('joy'), knob = $('knob');
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keys[e.code] = true; if (!playing) return; if (e.code === 'Space') { G.input.jump = true; e.preventDefault(); } if (e.code === 'KeyE' && !e.repeat) doAction(); if (e.code === 'KeyM' && !e.repeat) openPanel('mapPanel'); });
addEventListener('keyup', e => { keys[e.code] = false; });
const jmove = e => { const r = joyEl.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * .7), y = (e.clientY - r.top - R) / (R * .7); const l = hyp(x, y); if (l > 1) { x /= l; y /= l; } joy.x = x; joy.y = y; knob.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
joyEl.addEventListener('pointerdown', e => { joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); jmove(e); e.preventDefault(); });
joyEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) jmove(e); });
const jend = e => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; } }; joyEl.addEventListener('pointerup', jend); joyEl.addEventListener('pointercancel', jend);
const cv = renderer.domElement, ptrs = new Map(); let lastDrag = -9, pinch = 0;
cv.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture(e.pointerId); $('emoteMenu').hidden = $('packMenu').hidden = true; });
cv.addEventListener('pointermove', e => { const p = ptrs.get(e.pointerId); if (!p || !playing) return;
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; p.x = e.clientX; p.y = e.clientY; const d = hyp(a.x - b.x, a.y - b.y); if (pinch) G.cam.dist = clamp(G.cam.dist * pinch / d, 4.5, 18); pinch = d; return; }
  G.cam.yaw -= (e.clientX - p.x) * .006; G.cam.pitch = clamp(G.cam.pitch + (e.clientY - p.y) * .004, .06, 1.25); p.x = e.clientX; p.y = e.clientY; lastDrag = G.t; });
const pend = e => { ptrs.delete(e.pointerId); pinch = 0; }; cv.addEventListener('pointerup', pend); cv.addEventListener('pointercancel', pend);
cv.addEventListener('wheel', e => { G.cam.dist = clamp(G.cam.dist * (1 + Math.sign(e.deltaY) * .08), 4.5, 18); e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
let camDist = 8.5, action = null; function doAction() { if (action) action.fn(); }
const tap = (el, fn) => el.addEventListener('pointerdown', e => { e.preventDefault(); fn(); });
tap($('act'), doAction); tap($('jump'), () => { G.input.jump = true; });

// ---------- main loop ----------
const clock = new THREE.Clock(); let frame = 0, lastPlace = '', fpsT = 0, fpsN = 0, slow = 0; const seen = new Set(), mctx = $('map').getContext('2d');
function loop() {
  const dt = Math.min(.1, clock.getDelta()), me = G.me; frame++;
  if (playing) { G.input.x = clamp(joy.x + (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), -1, 1); G.input.y = clamp(-joy.y + (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0), -1, 1); } else G.input.x = G.input.y = 0;
  updateGame(dt); updateWorld(me.x, me.z, G.t);
  sky.material.uniforms.uT.value = G.t; sky.position.copy(camera.position);
  // camera
  if (!playing) { const a = me.h + Math.sin(G.t * .3) * .25; camera.position.set(me.x + Math.sin(a) * 4.6, me.y + 1.7, me.z + Math.cos(a) * 4.6); const rx = Math.cos(me.h), rz = -Math.sin(me.h); const sh = innerWidth > 700 ? -1.5 : 0; camera.lookAt(me.x + rx * sh, me.y + 1.15, me.z + rz * sh); }
  else { const mag = hyp(G.input.x, G.input.y), cam = G.cam;
    if (mag > .2 && G.t - lastDrag > 1.5 && !ptrs.size) { const dy = angDiff(me.h + Math.PI, cam.yaw); if (Math.abs(dy) < 2.6) cam.yaw += dy * Math.min(1, dt * (me.veh ? 2 : 1.1)); }
    const want = cam.dist + (me.veh ? (me.veh.type === 'car' || me.veh.type === 'cab' ? 5.5 : 2.5) : 0), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw); let free = want; for (let d = .8; d <= want; d += .5) { const qx = me.x + sy * cp * d, qz = me.z + cy * cp * d, qy = me.y + 1.6 + sp * d, roof = coverAt(qx, qz); if (cell(qx, qz) === 1 && qy < 12 || roof && qy > roof - .5 && me.y < roof) { free = d - .8; break; } } camDist += (Math.max(1.1, free) - camDist) * Math.min(1, dt * (free < camDist ? 30 : 4)); const px = me.x + sy * cp * camDist, pz = me.z + cy * cp * camDist, py = me.y + 1.6 + sp * camDist;
    camera.position.set(px, Math.max(.6, py), pz); camera.lookAt(me.x, me.y + 1.7, me.z); }
  sun.target.position.set(me.x, 0, me.z); sun.position.set(me.x, 0, me.z).addScaledVector(sunDir, 220);
  // HUD
  if (playing && frame % 8 === 0) { action = currentAction(); const b = $('act'); if (b.textContent !== action.label) b.textContent = action.label; b.classList.toggle('hot', !!action.hot); }
  if (playing && frame % 30 === 0) { const p = whereAmI(me.x, me.z); if (p !== lastPlace) { lastPlace = p; $('place').textContent = p; }
    if (me.x < BOUNDS[0] + 12 || me.x > BOUNDS[2] - 12 || me.z < BOUNDS[1] + 12 || me.z > BOUNDS[3] - 12) G.toast('This is the edge of the map. Turn around to keep exploring.'); }
  if (playing && frame % 3 === 0) { const mm = W.minimap, R = 210 * mm.MS; mctx.drawImage(mm.canvas, mm.X(me.x) - R, mm.Z(me.z) - R, R * 2, R * 2, 0, 0, 300, 300);
    for (const o of G.others.values()) if (o.has) { const dx = clamp((o.x - me.x) / 210, -1, 1) * 140 + 150, dz = clamp((o.z - me.z) / 210, -1, 1) * 140 + 150; mctx.fillStyle = '#7d6fe0'; mctx.strokeStyle = '#fff'; mctx.lineWidth = 4; mctx.beginPath(); mctx.arc(dx, dz, 10, 0, 6.3); mctx.fill(); mctx.stroke(); }
    mctx.save(); mctx.translate(150, 150); mctx.rotate(-me.h + Math.PI); mctx.fillStyle = '#ff5a2f'; mctx.strokeStyle = '#fff'; mctx.lineWidth = 4; mctx.beginPath(); mctx.moveTo(0, -16); mctx.lineTo(11, 12); mctx.lineTo(0, 6); mctx.lineTo(-11, 12); mctx.closePath(); mctx.fill(); mctx.stroke(); mctx.restore(); }
  renderer.render(scene, camera);
  // step graphics down automatically on slower tablets
  fpsT += dt; fpsN++; if (fpsT > 3) { const fps = fpsN / fpsT; fpsT = fpsN = 0; if (playing && !qManual && fps < 24 && qName !== 'low') { if (++slow >= 2) { slow = 0; applyQuality(qName === 'high' ? 'medium' : 'low'); G.toast('Graphics set to ' + QUALITY[qName].label + ' so the game runs smoothly.'); } } else slow = 0; }
}

// ---------- go ----------
(async () => {
  applyQuality(qName);
  try {
    await initWorld(scene, msg => { $('loadmsg').textContent = msg; });
    initGame(scene); setLook({ ...look }); updateWorld(G.me.x, G.me.z, 0, true);
    $('loadmsg').textContent = 'Pick your explorer, then play alone or with everyone online.'; $('btnSolo').disabled = $('btnOnline').disabled = false;
    initCab({ W, places: PLACES, getPin: () => pin });
    window.BCA = { G, W, teleport, renderer, scene, camera, updateGame, updateWorld };
    renderer.setAnimationLoop(loop);
  } catch (err) { console.error(err); $('loadmsg').textContent = "The map didn't load. Check the connection and reload the page."; }
})();
