// Toy poses travel in the existing animation slot. A spectator can start a
// local clock on the first frame without sharing coordinates for the props.
import * as THREE from 'three';
import { Acc, C, appendExtrude, cyl } from './geo.js';
import { clamp } from './util.js';

export const SKIP = 20, SKIPS = 5, SKIP_TIME = 3.5, TRICK_TIME = 2.5;
export const TRICKS = [
  { name: 'Sleeper', anim: 19 },
  { name: 'Walk the Dog', anim: 21 },
  { name: 'Rock the Baby', anim: 22 },
  { name: 'Around the World', anim: 23 },
  { name: 'Elevator', anim: 24 },
];

const tau = Math.PI * 2, up = new THREE.Vector3(0, 1, 0);
const gold = C(0xffdc37), red = C(0xff3150), ink = C(0x262057);
const painted = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const thread = new THREE.MeshBasicMaterial({ color: 0xfff28a });
let spoolShape, cordShape, ropeShape;

function spool() {
  const a = new Acc();
  cyl(a, 0, -.08, 0, .04, .04, .16, ink);
  for (const side of [-1, 1]) {
    const disc = (y, radius, h, color) => cyl(a, 0, side * y, 0, radius, radius, side * h, color, 24);
    disc(.022, .196, .062, red);
    disc(.084, .188, .014, gold);
    disc(.098, .149, .012, ink);
    // A rotating star makes the spin readable on either face.
    const y = .111 * side, center = a.v(0, y, 0, 0, side, 0, gold);
    for (let i = 0; i <= 10; i++) {
      const t = i * Math.PI / 5, r = i % 2 ? .054 : .129;
      const v = a.v(Math.sin(t) * r, y, Math.cos(t) * r, 0, side, 0, gold);
      if (i) a.idx.push(center, v - 1, v);
    }
  }
  return a.geometry().rotateX(Math.PI / 2);
}

function skippingRope() {
  const a = new Acc();
  // Knee room at the sides, a broad curve above the head and under both feet.
  const path = new THREE.CatmullRomCurve3([
    [-.79, 0], [-.92, .5], [-.74, .99], [-.42, 1.16], [0, 1.20],
    [.42, 1.16], [.74, .99], [.92, .5], [.79, 0],
  ].map(([x, z]) => new THREE.Vector3(x, 0, z)));
  appendExtrude(a, new THREE.TubeGeometry(path, 40, .041, 6), red);
  // Each ring of the tube has six sides plus a vertex at the seam.
  for (let v = 0; v < a.count; v++) {
    const color = Math.floor(v / 7) % 4 < 2 ? gold : red;
    color.toArray(a.col, v * 3);
  }
  for (const s of [-1, 1]) {
    const grip = (x, r, len, color) => appendExtrude(a,
      new THREE.CylinderGeometry(r, r, len, 10).rotateZ(Math.PI / 2).translate(x * s, 0, 0), color);
    grip(.668, .064, .29, ink);
    grip(.755, .07, .11, C(0x00ecdb));
    grip(.81, .075, .04, gold);
  }
  return a.geometry();
}

// All players share the static shapes. Only the transforms change during play.
function prop(parent, geometry, material = painted) {
  const mesh = new THREE.Mesh(geometry, material);
  parent.add(mesh);
  return mesh;
}

const hand = new THREE.Vector3(), delta = new THREE.Vector3();
function yoyo(u, anim, t) {
  const arm = u.arms[1], spin = tau * t;
  const reach = Math.sin(Math.PI * clamp(t * 2, 0, 1));
  const unwind = Math.min(1, t * 5, (1 - t) * 5);
  const open = Math.sin(unwind * Math.PI / 2);
  arm.rotation.x = 0;
  arm.rotation.z = 1.62 + .27 * reach + .11 * Math.cos(spin * 2);
  u.head.rotation.z = -.12 * open;
  hand.set(0, -.39, 0).applyQuaternion(arm.quaternion).add(arm.position);

  const wheel = u.wheel ??= prop(u.inner, spoolShape ??= spool());
  const line = u.line ??= prop(u.inner, cordShape ??= new THREE.CylinderGeometry(.014, .014, 1, 6), thread);
  wheel.visible = line.visible = true;
  const p = wheel.position.copy(hand);
  p.y -= .17 + open * .54;
  p.x += .18 * open;
  switch (anim) {
    case 21: // Unroll along the ground, then tug the toy back.
      p.y += (.205 - p.y) * open;
      p.x += .65 * open * (.5 - .5 * Math.cos(spin));
      break;
    case 22: { // Pendulum in front of the player's outstretched hand.
      const a = .76 * Math.sin(spin * 2);
      p.x += Math.sin(a) * .65 * open;
      p.y += (1 - Math.cos(a)) * .65 * open;
      p.z += .48 * open;
      break;
    }
    case 23: { // Wind out, circle beside the body, then catch.
      const angle = tau * clamp((t - .18) / .64, 0, 1);
      p.y = hand.y - (.17 + .58 * open) * Math.cos(angle);
      p.z = .81 * Math.sin(angle);
      break;
    }
    case 24:
      p.y += .56 * open * Math.sin(1.5 * spin) ** 2;
      break;
  }
  wheel.rotation.set(.18, -.34, anim === 21 ? (hand.x - p.x) / .196 : spin * 3.6);
  line.position.lerpVectors(hand, p, .5);
  delta.subVectors(p, hand);
  line.scale.y = delta.length();
  line.quaternion.setFromUnitVectors(up, delta.normalize());
}

export function poseStringToy(u, anim, time) {
  const active = Number.isInteger(anim) && anim >= 19 && anim <= 24;
  if (!active && !u.toyPose) return;
  if (u.toyPose !== anim) {
    if (u.rope) u.rope.visible = false;
    if (u.wheel) u.wheel.visible = u.line.visible = false;
    u.toyPose = active ? anim : 0;
    if (!active) return;
    u.toyStart = time;
  }
  const elapsed = time - u.toyStart;
  if (anim === SKIP) {
    // A friend may see one continuous pose across two back-to-back sets.
    const angle = tau * SKIPS * elapsed / SKIP_TIME;
    const lift = Math.max(0, -Math.cos(angle));
    u.inner.position.y = .41 * lift;
    u.legs[0].rotation.x = .28 * lift;
    u.legs[1].rotation.x = .2 * lift;
    u.arms[0].rotation.x = u.arms[1].rotation.x = 0;
    u.arms[0].rotation.z = -1.31;
    u.arms[1].rotation.z = 1.31;
    const rope = u.rope ??= prop(u.inner, ropeShape ??= skippingRope());
    rope.position.y = u.arms[0].position.y - .39 * Math.cos(1.31);
    rope.rotation.x = angle;
    rope.visible = true;
  } else yoyo(u, anim, Math.min(1, elapsed / TRICK_TIME));
}
