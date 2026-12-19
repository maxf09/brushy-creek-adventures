// Monarchs visit flowers already accepted by the meadow. One instanced mesh
// draws both wings of every butterfly, including the white marks on the tips.
import * as THREE from 'three';
import { Acc, C, disc, fill } from './geo.js';
import { hash2 } from './util.js';

const LIMIT = 20, RANGE = 22;
const heights = [.58, .58, .39]; // bluebonnet, paintbrush, firewheel

function wing() {
  const a = new Acc(), ink = C(0x19132c), cream = C(0xfff7da);
  const orange = C(0xff7919), gold = C(0xffac21);
  // The hinge runs along +Z. Rotate the same wing over for the other side.
  fill(a, [0,-.19, .023,-.084, .123,-.25, .208,-.24, .277,-.15, .274,-.06,
    .353,.034, .40,.2, .37,.272, .28,.264, .029,.108, .083,.21, .008,.13, 0,.14], 0, ink);
  for (const y of [-.003, .003]) {
    fill(a, [.036,.077, .263,.216, .209,.134], y, gold);
    fill(a, [.039,.053, .233,.12, .334,.151, .311,.073], y, orange);
    fill(a, [.045,.028, .301,.05, .239,-.033], y, orange);
    fill(a, [.033,.003, .234,-.059, .218,-.149], y, gold);
    fill(a, [.028,-.025, .192,-.18, .129,-.202], y, orange);
    disc(a, .339, y, .218, .029, cream, 6);
    disc(a, .379, y, .173, .013, cream, 5);
    disc(a, .246, y, -.141, .014, cream, 5);
  }
  return a.geometry();
}

export function createMonarchs(scene) {
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const wings = new THREE.InstancedMesh(wing(), material, LIMIT * 2);
  wings.name = 'Monarch butterflies';
  wings.frustumCulled = false;
  wings.visible = false;
  wings.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(wings);
  const pose = new THREE.Object3D(), rim = new THREE.Vector3(), flowers = [];
  const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  let sweep = null;

  function perch(species, x, z, size) {
    const seed = hash2(x * 100, z * 100);
    if (seed < .036) flowers.push({ x, z, y: .10 + size * heights[species], phase: seed * 180, away: 0 });
  }

  function draw(px, pz, t) {
    const time = calm?.matches ? 0 : t;
    wings.count = 0;
    if (sweep && (!sweep.hand.parent || t - sweep.start >= 1)) sweep = null;
    for (const f of flowers) {
      const d2 = (f.x - px) ** 2 + (f.z - pz) ** 2;
      f.visible = d2 < RANGE ** 2 && t >= f.away && wings.count < LIMIT * 2;
      if (!f.visible) continue;
      // Pause at the bloom, then lift off, turn in a loop and settle again.
      const a = time * .97 + f.phase, lift = Math.max(0, .25 - .75 * Math.cos(a));
      const beat = Math.sin(time * 16 + f.phase);
      f.cx = f.x + lift * .94 * Math.sin(2 * a);
      f.cz = f.z + lift * .72 * Math.cos(2 * a);
      pose.position.set(f.cx, f.y + lift * (1.23 + .068 * beat), f.cz);
      // Follow the actual rim as the explorer swings. Changing tools detaches
      // the hand and cancels the sweep without losing the butterfly.
      if (sweep?.target === f && !calm?.matches) {
        sweep.hand.userData.rim.getWorldPosition(rim);
        pose.position.lerp(rim, THREE.MathUtils.smoothstep(t - sweep.start, 0, .55));
      }
      pose.scale.setScalar(Math.min(1, (RANGE ** 2 - d2) / 130));
      const fold = .58 + .19 * Math.sin(2 * a) + .58 * lift * beat;
      for (let i = 0; i < 2; i++) {
        pose.rotation.set(-.28, f.phase - 2 * a, i ? Math.PI - fold : fold, 'YXZ');
        pose.updateMatrix();
        wings.setMatrixAt(wings.count++, pose.matrix);
      }
    }
    wings.visible = wings.count > 0;
    if (wings.visible) wings.instanceMatrix.needsUpdate = true;
  }

  function near(me) {
    let closest = null, best = 3 ** 2;
    for (const f of flowers) {
      if (!f.visible) continue;
      const d2 = (f.cx - me.x) ** 2 + (f.cz - me.z) ** 2;
      if (d2 < best) { best = d2; closest = f; }
    }
    return closest;
  }

  return {
    reset() { flowers.length = 0; sweep = null; },
    perch, draw, near,
    sweep(target, hand, start) { sweep = { target, hand, start }; }
  };
}
