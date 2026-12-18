// Local effects for the angler and the ducks. One reusable rig and one
// handful of seeds per lake, even if a child taps repeatedly.
import * as THREE from 'three';
import { Acc, C, blob, cyl } from './geo.js';
import { fishShape } from './shoal.js';

const motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
const SURFACE = .19, CAST = .6, LEAP = 1.35;
const red = C(0xff3928), gold = C(0xffd331), ink = C(0x143752), ivory = C(0xfffbed);

function floatShape() {
  const a = new Acc();
  blob(a, 0, 0, 0, .22, .21, .22, ivory, 12);
  cyl(a, 0, .04, 0, .23, .19, .1, red, 12);
  cyl(a, 0, .14, 0, .19, .04, .09, red, 12);
  cyl(a, 0, .21, 0, .035, .035, .2, ink);
  blob(a, 0, .43, 0, .085, .085, .085, gold);
  return a.geometry();
}

function bootShape() {
  const a = new Acc();
  cyl(a, 0, -.2, -.11, .17, .2, .54, C(0x145966));
  cyl(a, 0, .31, -.11, .23, .23, .07, gold);
  cyl(a, 0, .38, -.11, .19, .19, .01, ink);
  blob(a, 0, -.15, .03, .19, .17, .38, C(0x168687));
  blob(a, 0, -.26, .03, .2, .07, .4, gold);
  return a.geometry();
}

function ripple(parent) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(.91, 1, 32),
    new THREE.MeshBasicMaterial({ color: 0xf2fffe, transparent: true, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  parent.add(ring);
  return (x, z, phase, radius) => {
    ring.visible = phase >= 0 && phase < 1;
    if (!ring.visible) return;
    ring.position.set(x, SURFACE, z);
    ring.scale.setScalar(.28 + radius * phase);
    ring.material.opacity = 1 - phase;
  };
}

export function fishingRig(scene, rubberDuck) {
  const rig = new THREE.Group();
  rig.visible = false;
  scene.add(rig);
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const bobber = new THREE.Mesh(floatShape(), material);
  const fish = new THREE.Mesh(fishShape(C(0x24e3ce), C(0x115ca9), gold), material);
  const boot = new THREE.Mesh(bootShape(), material);
  const points = new THREE.BufferAttribute(new Float32Array(13 * 3), 3);
  const line = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', points),
    new THREE.LineBasicMaterial({ color: 0xfff9bb }));
  line.frustumCulled = false;
  rig.add(line, bobber, fish, boot, rubberDuck);
  const tip = new THREE.Vector3(), ring = ripple(rig);
  return function draw(me, t) {
    const f = me.fish;
    rig.visible = !!(f && me.hand && me.item === 2);
    if (!rig.visible) return;
    const bite = f.state === 'bite', calm = motion?.matches;
    const cast = Math.min(1, (t - f.castAt) / CAST);
    const elapsed = f.caughtAt === undefined ? -1 : t - f.caughtAt;
    const leap = elapsed / LEAP, show = leap >= 0 && leap < 1;
    const tug = calm ? 0 : show ? .48 * Math.sin(Math.PI * leap) : bite ? .09 * Math.sin(t * 13) : 0;
    // Derive the start of the thread from the moving tip, even during the cast.
    me.hand.rotation.x = 2.22 - tug - (calm ? 0 : .95 * (1 - cast) ** 3);
    me.hand.localToWorld(tip.set(0, 2.4, 0));
    const y = SURFACE + .09 + (calm ? 0 : bite ? -.1 + .09 * Math.sin(t * 13) : .035 * Math.sin(t * 3));
    const p = bobber.position.set(f.x, y, f.z);
    if (cast < 1 && !calm) { p.lerp(tip, 1 - cast); p.y += 3 * cast * (1 - cast); }
    for (let i = 0; i < points.count; i++) {
      const u = i / (points.count - 1);
      points.setXYZ(i, tip.x + (p.x - tip.x) * u, tip.y + (p.y + .43 - tip.y) * u - u * (1 - u) * cast, tip.z + (p.z - tip.z) * u);
    }
    points.needsUpdate = true;
    const splash = (elapsed - LEAP) / .7;
    const phase = bite ? (calm ? .2 : t * 2 % 1) : splash >= 0 ? splash : (t - f.castAt - CAST) / .9;
    ring(f.x, f.z, phase, bite ? 1.25 : .9);
    fish.visible = boot.visible = rubberDuck.visible = false;
    if (show) {
      const catchModel = f.catchName === 'Old Boot' ? boot : f.catchName === 'Rubber Duck' ? rubberDuck : fish;
      const turn = calm ? .5 : leap, lift = Math.sin(Math.PI * turn);
      catchModel.visible = true;
      catchModel.scale.setScalar(1.34);
      catchModel.position.set(f.x - .18 * Math.cos(me.h) * lift, SURFACE + 1.8 * lift - .3, f.z + .18 * Math.sin(me.h) * lift);
      catchModel.rotation.set(catchModel === fish ? (turn - .5) * 2.4 : 0, me.h + Math.PI / 2, 0, 'YXZ');
    }
  };
}

export function duckSnacks(scene, isWater) {
  const group = new THREE.Group(), splash = ripple(group);
  group.visible = false;
  scene.add(group);
  const grains = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.085, 1),
    new THREE.MeshLambertMaterial(), 16);
  grains.frustumCulled = false;
  group.add(grains);
  const pose = new THREE.Object3D(), from = new THREE.Vector3();
  const seeds = Array.from({ length: grains.count }, (_, i) => {
    grains.setColorAt(i, i % 2 ? gold : ivory);
    return { x: 0, z: 0 };
  });
  let start;
  function toss(me, x, z, t) {
    start = t;
    me.model.userData.arms[1].localToWorld(from.set(0, -.4, 0));
    for (const [i, seed] of seeds.entries()) {
      const a = i * 2.4, radius = .35 + i * .07;
      seed.x = x + radius * Math.cos(a);
      seed.z = z + radius * Math.sin(a);
      seed.eaten = false;
      if (!isWater(seed.x, seed.z)) { seed.x = x; seed.z = z; }
    }
  }
  function draw(t, ducks, feeding) {
    const age = t - start;
    group.visible = !!feeding;
    if (!group.visible) return;
    const calm = motion?.matches;
    splash(feeding.x, feeding.z, age - .72, 1.4);
    grains.count = 0;
    for (const [i, seed] of seeds.entries()) {
      if (seed.eaten) continue;
      const u = calm ? 1 : Math.min(1, age / (.65 + .015 * i));
      if (u === 1 && ducks.some(d => d.on && (d.x - seed.x) ** 2 + (d.z - seed.z) ** 2 < .42)) {
        seed.eaten = true;
        continue;
      }
      pose.position.set(seed.x, SURFACE + .035, seed.z).lerp(from, 1 - u);
      pose.position.y += 5 * u * (1 - u);
      pose.scale.setScalar(Math.min(1, feeding.until - t));
      pose.updateMatrix();
      grains.setMatrixAt(grains.count++, pose.matrix);
    }
    grains.instanceMatrix.needsUpdate = true;
  }
  return { toss, draw };
}
