// One batched mesh per explorer. Each shape is built once and shared.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Acc, C, appendExtrude, blob } from './geo.js';

const shapes = new Map(), paint = new THREE.MeshLambertMaterial({ vertexColors: true });
const ink = 0x183452, gold = 0xffbd31, coral = 0xff583e, teal = 0x10c2b8;
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const { smoothstep, lerp } = THREE.MathUtils;

function build(item) {
  const a = new Acc();
  function part(shape, color, x, y, z) {
    // appendExtrude takes coordinates in x, -z, up order.
    appendExtrude(a, shape.translate(x, y, z).rotateX(Math.PI / 2), C(color));
  }
  function block(w, h, d, color, x, y, z) {
    part(new RoundedBoxGeometry(w, h, d, 1, .035), color, x, y, z);
  }
  function barrel(radius, depth, color, x, z) {
    part(new THREE.CylinderGeometry(radius, radius, depth, 18).rotateX(Math.PI / 2), color, x, 0, z);
  }
  function lens(x, z, radius) {
    barrel(radius, .045, ink, x, z);
    barrel(radius * .81, .025, 0x62e5ff, x, z + .024);
    barrel(radius * .66, .015, 0x2055b5, x, z + .041);
    blob(a, x + .028, .032, z + .05, .028, .028, .012, C(0xffffff));
  }
  if (item === 7) {
    block(.35, .09, .14, ink, 0, 0, 0);
    for (const x of [-.153, .153]) {
      barrel(.103, .18, ink, x, -.11);
      barrel(.128, .255, teal, x, .05);
      barrel(.146, .088, gold, x, .145);
      lens(x, .2, .145);
    }
  } else if (item === 9) {
    block(.62, .34, .18, coral, 0, 0, 0);
    block(.63, .08, .185, gold, 0, .125, 0);
    block(.2, .1, .15, ink, 0, .178, 0);
    block(.125, .05, .04, 0xddffff, 0, .18, .075);
    block(.09, .055, .09, ink, .214, .174, 0);
    block(.38, .24, .04, ink, 0, 0, -.1);
    block(.34, .2, .04, 0x56d9ff, 0, 0, -.11);
    barrel(.15, .14, ink, 0, .137);
    barrel(.154, .04, gold, 0, .18);
    lens(0, .21, .139);
  } else {
    block(.094, .38, .085, coral, 0, .02, 0);
    block(.105, .09, .095, ink, 0, .165, 0);
    part(new THREE.TorusGeometry(.237, .044, 8, 24), gold, 0, .42, 0);
    part(new THREE.TorusGeometry(.193, .018, 6, 24), ink, 0, .42, 0);
    // Leave the lens open so the world shows through it.
    part(new THREE.TorusGeometry(.155, .015, 6, 10, 1.05).rotateZ(.43), 0xe4ffff, 0, .42, 0);
  }
  return a.geometry();
}

export const SCAN = 27, SNAP = 28, INSPECT = 29;
export function poseOptic(p, time) {
  const u = p.model.userData, item = p.item;
  const pose = item === 7 ? SCAN : item === 9 ? SNAP : item === 11 ? INSPECT : 0;
  if (!pose || (p.anim && p.anim !== pose) || p.ride || p.slide) {
    if (u.optic) {
      u.optic.visible = false;
      u.optic.userData.start = undefined;
    }
    return;
  }
  if (!shapes.has(item)) shapes.set(item, build(item));
  if (!u.optic) {
    u.optic = new THREE.Mesh(shapes.get(item), paint);
    u.inner.add(u.optic);
  }
  const m = u.optic, [left, right] = u.arms;
  m.visible = true;
  if (m.geometry !== shapes.get(item)) {
    m.geometry = shapes.get(item);
    m.userData.start = undefined;
  }
  if (!p.anim) {
    m.userData.start = undefined;
    right.rotation.set(-.58, 0, .58);
    m.position.set(.51, .71, .21);
    m.rotation.set(-.14, .64, pose === INSPECT ? -.67 : .16);
    return;
  }
  const duration = pose === SNAP ? .95 : pose === SCAN ? 1.4 : 1.2;
  // Two uses can share a pose when the idle frame falls between updates.
  if (m.userData.start == null || time - m.userData.start >= duration) m.userData.start = time;
  const t = time - m.userData.start;
  const up = calm?.matches ? 1 : smoothstep(t, 0, .28) * (1 - smoothstep(t, duration - .24, duration));
  const sweep = calm?.matches ? 0 : Math.sin(t * 5.7) * up;
  if (pose === INSPECT) {
    // Lean at the hips, leaving the feet planted.
    const lean = .51 * up;
    u.inner.rotation.x = lean;
    u.inner.position.set(0, .52 * (1 - Math.cos(lean)), -.52 * Math.sin(lean));
    for (const leg of u.legs) leg.rotation.x = -lean;
    u.head.rotation.set(.17 * up, .46 * up, .08 * sweep);
    right.rotation.set(-.58 - up * .12, 0, .58 + .12 * sweep);
    m.position.set(.51 + .04 * sweep, .71, .21);
    m.rotation.set(-.14 + 1.35 * up, .64 + .28 * sweep, -.67 + .26 * up);
  } else {
    u.inner.rotation.y = pose === SCAN ? sweep * .56 : up * .75;
    left.rotation.set(-2.28 * up, 0, -.22 * (1 - up));
    right.rotation.set(lerp(-.58, -2.28, up), 0, .58 * (1 - up));
    m.position.set(.51 * (1 - up), lerp(.71, pose === SCAN ? 1.45 : 1.38, up), .21 + .267 * up + .14 * Math.sin(Math.PI * up));
    m.rotation.set(-.14 + .08 * up, .64 * (1 - up), .16 * (1 - up));
  }
}
