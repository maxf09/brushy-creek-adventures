import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { G, note, teleport } from './game.js';
import { W } from './world.js';
import { Acc, C, appendExtrude, cyl } from './geo.js';
import { bearing, distance, lakeTrail, expedition } from './laketrail.js';

// One reusable mesh, including the hovering gold diamond. No physics or network entity.
function makeChest() {
  const a = new Acc(), gold = C(0xffc928), wood = C(0xd34821), ink = C(0x612533);
  function panel(x, y, width, height, depth, radius, color) {
    const shape = new RoundedBoxGeometry(width, height, depth, 1, radius);
    appendExtrude(a, shape.translate(x, y, 0).rotateX(Math.PI / 2), color);
  }
  panel(0, .43, 1.9, .84, 1.28, .08, wood);
  panel(0, .97, 1.9, .64, 1.28, .26, wood);
  for (const x of [-.72, .72]) panel(x, .65, .18, 1.3, 1.35, .04, gold);
  for (const y of [.12, .78]) panel(0, y, 1.96, .14, 1.38, .04, ink);
  panel(0, .78, .44, .48, 1.44, .06, gold);
  panel(0, .78, .12, .2, 1.46, .03, ink);
  cyl(a, 0, 1.8, 0, 0, .52, .7, gold, 5);
  cyl(a, 0, 2.5, 0, .52, .25, .35, C(0xffef72), 5);
  return a.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }));
}

export function initTrail(scene, resetControls) {
  const $ = id => document.getElementById(id);
  const stops = lakeTrail(W);
  if (!stops.length) return;
  const hunt = expedition(stops, G.journal, note);
  document.querySelector('#mapPanel .side').prepend($('trailEntry').content);
  const entry = $('trailBtn'), guide = $('trailGuide'), card = $('trailCard');
  const me = G.me, needle = $('trailNeedle'), meter = $('trailDistance');
  let chest;
  const onFoot = () => !G.in && !me.veh && !me.ride && !me.dive;
  const away = () => !onFoot() || distance(me, W.spawn) > 110;

  function placeChest() {
    const target = hunt.next;
    chest.position.set(target.x, target.y || 0, target.z);
    chest.rotation.y = -bearing(stops[hunt.count - 1] || W.spawn, target);
  }

  function refresh() {
    $('trailScore').textContent = hunt.count + ' / ' + stops.length;
    $('trailStep').textContent = hunt.next ? 'Clue ' + (hunt.count + 1) + ' of ' + stops.length : 'All three treasures found!';
    $('trailClue').textContent = hunt.next?.clue ?? 'Look in your backpack for the dock key, splash crystal and golden acorn.';
    let action = hunt.count ? 'Keep hunting' : 'Start the hunt';
    if (away()) action = 'Go to the lake & play';
    else if (!hunt.next) action = 'Play again';
    else if (hunt.active) action = 'Face the chest';
    $('trailStart').textContent = action;
    $('trailPause').hidden = !hunt.active;
    for (const [i, stamp] of [...card.querySelectorAll('.stamp')].entries()) {
      stamp.classList.toggle('found', i < hunt.count);
      stamp.classList.toggle('current', i === hunt.count);
      stamp.querySelector('text').textContent = i < hunt.count ? '✓' : i + 1;
    }
  }
  function open() {
    resetControls();
    refresh();
    card.showModal();
  }
  entry.onclick = guide.onclick = open;
  card.onkeydown = e => e.stopPropagation();
  guide.onkeydown = entry.onkeydown = e => { if (e.key === ' ') e.stopPropagation(); };
  $('trailClose').onclick = () => card.close();
  $('trailPause').onclick = () => {
    hunt.pause();
    chest.visible = false;
    guide.hidden = true;
    card.close();
  };
  $('trailStart').onclick = () => {
    if (away()) teleport(W.spawn.x, W.spawn.z);
    if (!hunt.active) G.toast('Walk up to the chest to open it!');
    if (!chest) {
      chest = makeChest();
      scene.add(chest);
    }
    hunt.start();
    placeChest();
    G.cam.yaw = -bearing(me, hunt.next);
    G.cam.pitch = .32;
    card.close();
    $('mapPanel').hidden = true;
    refresh();
  };
  refresh();

  // The compass matches the camera-relative thumb stick, even after a turn.
  return function updateTrail() {
    if (!hunt.active) return;
    const hide = !onFoot();
    if (guide.hidden !== hide) guide.hidden = hide;
    chest.visible = !hide;
    if (hide || card.open || !$('mapPanel').hidden) return;
    const prize = hunt.visit(me);
    if (prize) {
      G.sfx(hunt.next ? 'blip' : 'win');
      G.toast(hunt.next ? prize + '! ' + hunt.next.clue : 'Golden acorn! All three treasures are in your backpack.');
      refresh();
      if (!hunt.active) {
        guide.hidden = true;
        chest.visible = false;
        return;
      }
      placeChest();
    }
    const target = hunt.next;
    needle.style.transform = 'rotate(' + (bearing(me, target) + G.cam.yaw) + 'rad)';
    const label = (hunt.count + 1) + '/' + stops.length + ' · ' + Math.round(distance(me, target)) + ' m';
    if (meter.textContent !== label) meter.textContent = label;
  };
}
