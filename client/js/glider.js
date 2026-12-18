import * as THREE from 'three';
import { removeThrow } from './effects.js';

// A folded sheet with a deep center crease and two swept wings. The origin
// sits on the keel where the player grips it. The nose points along local +Z.
function foldPlane() {
  const points = [], colors = [], nose = [0, .16, .94];
  function fold(a, b, color) {
    points.push(...nose, ...a, ...b);
    const c = new THREE.Color(color);
    for (let i = 0; i < 3; i++) colors.push(c.r, c.g, c.b);
  }
  for (const side of [-1, 1]) {
    const keel = [0, -.04, -.46], seam = [side * .08, .19, -.46];
    const paper = [side * .49, .24, -.66], stripe = [side * .57, .25, -.7];
    const tip = [side * .69, .27, -.76], fin = [side * .72, .37, -.74];
    fold(keel, seam, side < 0 ? 0x26519d : 0x518cdf);
    fold(seam, paper, side < 0 ? 0xd7f1ff : 0xfffdf0);
    fold(paper, stripe, 0xff502c);
    fold(stripe, tip, 0xffc52f);
    fold(tip, fin, 0x187ad9);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const mesh = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  mesh.name = 'Paper plane';
  mesh.scale.setScalar(.87);
  return mesh;
}

const RELEASE = .18;
export function launchPlane(p, jump) {
  if (p.flight && !p.flight.landed) return false;
  p.flight = { jump, distance: jump ? 22 : 14, duration: jump ? 2.6 : 2, age: 0 };
  return true;
}

export function putAwayPlane(p) {
  if (p.plane) removeThrow(p.plane);
  p.plane = p.flight = null;
}

function hold(p, windup) {
  const arm = p.model.userData.arms[1], plane = p.plane;
  arm.rotation.set(-1.65 - windup * .72, 0, 1.22 - windup * .49);
  arm.localToWorld(plane.position.set(0, -.38, 0));
  plane.rotation.set(-.46, p.h + .75 - .85 * windup, .48 * (1 - windup), 'YXZ');
}

function glide(plane, flight, t, calm) {
  const { from, heading, distance, jump, floor } = flight;
  const s = Math.sin(heading), c = Math.cos(heading);
  const arc = jump ? 2.2 : 1.65, sweep = calm ? 0 : -1.6;
  const roll = jump && !calm ? THREE.MathUtils.smoothstep(t, .1, .72) * Math.PI * 2 : 0;
  // Fly a small corkscrew during the roll, rejoining the glide path upright.
  const sideways = sweep * Math.sin(Math.PI * t) - .32 * Math.sin(roll), forward = distance * t;
  const height = from.y + (floor - from.y) * t * t * (3 - 2 * t) + arc * 4 * t * (1 - t) ** 2;
  plane.position.set(from.x + s * forward + c * sideways, height + .32 * (1 - Math.cos(roll)), from.z + c * forward - s * sideways);

  // Follow the slope of the glide and level out at touchdown.
  const rise = (floor - from.y) * 6 * t * (1 - t) + arc * 4 * (1 - t) * (1 - 3 * t);
  const yaw = Math.atan2(sweep * Math.PI * Math.cos(Math.PI * t), distance);
  const bank = calm ? 0 : -.48 * Math.sin(t * Math.PI);
  // Keep a little lift in the nose so the wings read from the rear camera.
  const pitch = -(.3 + .5 * Math.atan2(rise, distance)) * (1 - THREE.MathUtils.smoothstep(t, .84, 1));
  plane.rotation.set(pitch, heading + yaw, bank + roll, 'YXZ');
}

// Each player reuses a single mesh. Report a landing to the caller once,
// so watching a friend fly a plane never changes the local scrapbook.
export function updatePlane(p, scene, dt, calm, cell) {
  const f = p.flight;
  if (!f && p.item !== 14) {
    if (p.plane) putAwayPlane(p);
    return;
  }
  // Other players describe swimming and sitting through their ordinary pose.
  const canHold = p.item === 14 && !p.veh && !p.v && !p.ride && !p.anim;
  if (!f && !canHold) {
    if (p.plane) p.plane.visible = false;
    return;
  }
  if (!p.plane) {
    p.plane = foldPlane();
    scene.add(p.plane);
  }
  p.plane.visible = true;
  if (!f) return hold(p, 0);
  f.age += dt;
  if (!f.from) {
    hold(p, Math.min(1, f.age / RELEASE));
    if (f.age < RELEASE) return;
    f.from = p.plane.position.clone();
    f.heading = p.h;
    const end = cell(f.from.x + Math.sin(p.h) * f.distance, f.from.z + Math.cos(p.h) * f.distance);
    f.floor = end === 5 ? .72 : end === 3 ? .27 : .09;
  }
  const elapsed = f.age - RELEASE;
  if (elapsed < .32 && canHold) {
    const arm = p.model.userData.arms[1], follow = 1 - THREE.MathUtils.smoothstep(elapsed, 0, .32);
    arm.rotation.x += (-2.37 - arm.rotation.x) * follow;
    arm.rotation.z += (.73 - arm.rotation.z) * follow;
  }
  glide(p.plane, f, Math.min(1, elapsed / f.duration), calm);
  if (elapsed > f.duration + .35) p.flight = null;
  if (!f.landed && elapsed >= f.duration) {
    f.landed = true;
    return f;
  }
}
