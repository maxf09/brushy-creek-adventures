import { clamp } from './util.js';
import { bearing, distance } from './trails.js';
import { howFar, scaleBar } from './units.js';
import { PLACES, destinationCode } from './destinations.js';

import { GROUPS } from './poi.js';

// Keep one frame in world metres for both drawing and picking. A close-up
// spans about 240 m, enough to place a pin on a path with a thumb.

export function mapFrame({ GX, GZ, GW, GH, CS }, center) {
  const zoom = center ? 32 : 1;
  const w = GW * CS / zoom, h = GH * CS / zoom;
  const x = center ? clamp(center.x - w / 2, GX, GX + GW * CS - w) : GX;
  const z = center ? clamp(center.z - h / 2, GZ, GZ + GH * CS - h) : GZ;
  return {
    x, z, w, h,
    project: p => [(p.x - x) / w, (p.z - z) / h],
    pick: (u, v) => ({ x: x + u * w, z: z + v * h }),
  };
}

// The big map is always north-up. Use the same game coordinates as the
// treasure clues, independent of the camera and of the map's zoom.
const directions = ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
export function pinCompass(from, to) {
  const metres = distance(from, to);
  if (metres < 1) return { text: 'Right here' };
  const angle = bearing(from, to);
  const direction = directions[(Math.round(angle * 4 / Math.PI) + 8) % 8];
  return { angle, text: direction + ' · ' + howFar(metres) };
}

function drawBearing(c, frame, from, to, w, h, compass) {
  // The player may still be moving in a cab. Every repaint must measure
  // from the same position as the dot, including after zoom and resize.
  const { angle, text } = pinCompass(from, to);
  compass.className = 'pinCompass';
  compass.replaceChildren();
  if (angle !== undefined) {
    const needle = document.createElement('i');
    needle.setAttribute('aria-hidden', 'true');
    needle.style.transform = 'rotate(' + angle + 'rad)';
    compass.append(needle);
  }
  compass.append(text);
  const [x, y] = frame.project(from), [u, v] = frame.project(to);
  // Draw beneath the labels. The canvas clips the line in close-up views.
  c.save();
  c.beginPath();
  c.moveTo(x * w, y * h);
  c.lineTo(u * w, v * h);
  c.lineCap = 'round';
  c.setLineDash([2, 8]);
  c.strokeStyle = 'white'; c.lineWidth = 6; c.stroke();
  c.strokeStyle = '#174d83'; c.lineWidth = 3; c.stroke();
  c.restore();
}

// A second finger, a cancelled touch or a drag must never move a pin.
function onTap(canvas, pick) {
  let start;
  const cancel = () => { start = null; };
  const moved = e => Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 9;
  canvas.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return cancel();
    start = e;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => { if (start && start.pointerId === e.pointerId && moved(e)) cancel(); };
  canvas.onpointercancel = canvas.onlostpointercapture = cancel;
  canvas.onpointerup = e => {
    if (!start || start.pointerId !== e.pointerId || moved(e)) return cancel();
    cancel();
    const r = canvas.getBoundingClientRect();
    const u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
    if (u >= 0 && v >= 0 && u <= 1 && v <= 1) pick(u, v);
  };
}

// Give the player, pin and friends first choice of space. Never cover an
// earlier marker with a long label or draw half a name at the edge.
export function labelBox(x, y, width, w, h, occupied) {
  const mid = clamp(x - width / 2, 3, w - width - 3);
  const row = clamp(y - 11, 3, h - 25);
  for (const [left, top] of [[x + 8, row], [x - width - 8, row], [mid, y - 31], [mid, y + 9]]) {
    const right = left + width, bottom = top + 22;
    if (left < 3 || right > w - 3 || top < 3 || bottom > h - 3) continue;
    if (!occupied.some(r => left < r.right + 3 && right > r.left - 3 && top < r.bottom + 3 && bottom > r.top - 3)) {
      return { left, top, right, bottom };
    }
  }
}

export function initAtlas(canvas, world, getPlayer, getFriends, placePin, getSpots = () => []) {
  const sheet = document.createElement('div'), bar = document.createElement('div');
  sheet.className = 'mapSheet';
  bar.className = 'mapViews';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Map view');
  canvas.before(sheet);
  const layers = document.createElement('div');
  layers.className = 'mapLayers';
  layers.setAttribute('role', 'group');
  layers.setAttribute('aria-label', 'Show on the map');
  sheet.append(bar, layers, canvas);
  const shown = new Set(GROUPS.map(g => g.id));
  for (const g of GROUPS) {
    const b = document.createElement('button');
    b.textContent = `${g.icon} ${g.label}`;
    b.setAttribute('aria-pressed', 'true');
    b.onclick = () => {
      if (shown.has(g.id)) shown.delete(g.id); else shown.add(g.id);
      b.setAttribute('aria-pressed', String(shown.has(g.id)));
      paint();
    };
    layers.append(b);
  }
  canvas.setAttribute('aria-label', 'Tap a spot or a place name to drop a pin');
  let center, pin, frame, compass;
  const targets = [];
  function select(button, point) {
    center = point;
    for (const b of bar.children) b.setAttribute('aria-pressed', String(b === button));
    paint();
  }
  function view(label, focus) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => select(button, focus?.());
    bar.append(button);
    return button;
  }
  const all = view('Whole map');
  view('Near me', getPlayer);
  const closeUp = view('My pin', () => pin);
  onTap(canvas, (u, v) => {
    const x = u * canvas.clientWidth, y = v * canvas.clientHeight;
    const hit = targets.find(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
    placePin(hit ? hit.point : frame.pick(u, v));
  });

  function paint() {
    const mm = world.minimap, c = canvas.getContext('2d');
    frame = mapFrame(world.grid, center);
    canvas.height = Math.round(canvas.width * frame.h / frame.w);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    c.imageSmoothingQuality = 'high';
    c.drawImage(mm.canvas, mm.X(frame.x), mm.Z(frame.z), frame.w * mm.MS, frame.h * mm.MS, 0, 0, canvas.width, canvas.height);
    c.scale(canvas.width / w, canvas.height / h);
    c.font = '800 13px system-ui';
    c.textBaseline = 'middle';
    const player = getPlayer();
    if (pin) drawBearing(c, frame, player, pin, w, h, compass);
    const bar = scaleBar(center), scale = bar.m / frame.w * w;
    const barWidth = scale + 22 + Math.ceil(c.measureText(bar.label).width);
    c.fillStyle = '#fffdf6';
    c.beginPath(); c.roundRect(7, h - 31, barWidth, 24, 9); c.fill();
    c.fillStyle = '#17384a';
    c.fillRect(15, h - 20, scale, 3);
    c.fillRect(15, h - 24, 2, 6);
    c.fillRect(13 + scale, h - 24, 2, 6);
    c.fillText(bar.label, scale + 21, h - 19);
    const occupied = [{ left: 7, top: h - 31, right: 7 + barWidth, bottom: h - 7 }];
    targets.length = 0;
    function mark(point, label, color, place = false) {
      const [u, v] = frame.project(point);
      if (u < 0 || v < 0 || u > 1 || v > 1) return;
      const x = u * w, y = v * h;
      if (place && occupied.some(r => x > r.left - 6 && x < r.right + 6 && y > r.top - 6 && y < r.bottom + 6)) return;
      const box = labelBox(x, y, c.measureText(label).width + 12, w, h, occupied);
      if (box) {
        occupied.push(box);
        if (place) {
          const pin = { x: point.x, z: point.z, n: point.n };
          targets.push({ ...box, point: pin }, { left: x - 7, top: y - 7, right: x + 7, bottom: y + 7, point: pin });
        }
        c.fillStyle = color;
        c.beginPath(); c.roundRect(box.left, box.top, box.right - box.left, 22, 8); c.fill();
        c.fillStyle = 'white'; c.fillText(label, box.left + 6, box.top + 11);
      } else if (place) return;
      occupied.push({ left: x - 6, top: y - 6, right: x + 6, bottom: y + 6 });
      c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); c.stroke();
    }
    mark(player, 'You', '#bd3817');
    if (pin) mark(pin, 'Pin', '#115ec2');
    for (const friend of getFriends()) mark(friend, friend.name, '#6240b2');
    // Places to play: a round badge each. One that would cover a label or another badge waits for a closer view.
    function badges(first) {
    const r = w < 500 ? 9 : 12;   // smaller on a phone, so a little map isn't all badges
    c.font = (r + 3) + 'px system-ui';
    c.textAlign = 'center';
    for (const spot of getSpots()) {
      if (!shown.has(spot.group) || (spot.group === 'adventure') !== first) continue;
      const [u, v] = frame.project(spot);
      if (u < 0 || v < 0 || u > 1 || v > 1) continue;
      const x = u * w, y = v * h, box = { left: x - r, top: y - r, right: x + r, bottom: y + r };
      const overlaps = occupied.some(o => box.right > o.left && box.left < o.right && box.bottom > o.top && box.top < o.bottom);
      if (overlaps && !first) continue;   // play boards and found chests always show, on top
      occupied.push(box);
      targets[first ? 'unshift' : 'push']({ ...box, point: { x: spot.x, z: spot.z, spot: `${spot.icon} ${spot.label}` } });
      c.fillStyle = spot.group === 'adventure' ? '#ffe7a3' : '#fffdf6'; c.strokeStyle = '#17384a'; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#000'; c.fillText(spot.icon, x, y + 1);
    }
    c.textAlign = 'start';
    c.font = '800 13px system-ui';
    }
    for (const name of PLACES) {
      const l = world.labels.find(l => l.n === name);
      if (l) mark(l, destinationCode(name), '#165949', true);
    }    badges(false);
    badges(true);
  }
  addEventListener('resize', () => { if (canvas.clientWidth) paint(); });
  return (currentPin, reset, readout) => {
    compass = readout;
    pin = currentPin;
    closeUp.disabled = !pin;
    if (reset) {
      select(all);
      all.focus({ preventScroll: true });
    } else paint();
  };
}
