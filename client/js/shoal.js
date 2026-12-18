// Bright fish with a forked tail, dark eyes and bands a child can spot at a distance.
import * as THREE from 'three';
import { Acc, C, blob } from './geo.js';
import { hash2 } from './util.js';

export function fishShape(body, stripe, fin) {
  const mesh = new Acc(), eye = C(0x142e45), white = C(0xfffdf4);
  // Rings run from the tail to the nose along +Z. Bake highlights into the
  // scales so the stripe and the eyes are still readable in the lake fog.
  const rings = [[-.37, 0], [-.25, .68], [-.20, .8], [-.13, .94],
    [-.06, 1], [.02, 1], [.1, .97], [.23, .8], [.33, .48], [.38, 0]];
  for (const [i, [z, r]] of rings.entries()) {
    const band = i === 2 || i === 5;
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4, x = Math.cos(a), y = Math.sin(a);
      const color = (band ? stripe : body).clone().multiplyScalar(.85 + y * .25);
      if (y < -.6) color.lerp(white, .4);
      const v = mesh.v(.145 * x * r, .235 * y * r, z, x, y, 0, color);
      if (i) {
        const next = j === 7 ? v - 7 : v + 1;
        mesh.idx.push(v - 8, next - 8, v, next - 8, next, v);
      }
    }
  }
  function triangle(x, y, z, y1, z1, y2, z2) {
    const v = mesh.v(x, y, z, 1, 0, 0, fin);
    mesh.v(0, y1, z1, 1, 0, 0, fin);
    mesh.v(0, y2, z2, 1, 0, 0, fin);
    mesh.idx.push(v, v + 1, v + 2);
  }
  for (const s of [-1, 1]) {
    triangle(0, .22 * s, -.58, 0, -.49, 0, -.26);
    triangle(s * .22, -.085, -.16, .09, .17, -.16, .13);
    blob(mesh, s * .113, .055, .204, .04, .078, .082, white, 6);
    blob(mesh, s * .142, .064, .22, .026, .049, .052, eye, 6);
    blob(mesh, s * .166, .084, .236, .009, .014, .015, white, 4);
  }
  triangle(0, .32, -.17, .12, -.22, .185, .12);
  return mesh.geometry();
}

const SIDE = 5, GROUP = 3;
export function createShoal(parent, isWater) {
  const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  function school(body, stripe, fin) {
    const shape = fishShape(C(body), C(stripe), C(fin));
    // One draw per pattern, including space for the player's companion.
    const fish = new THREE.InstancedMesh(shape, material, SIDE * SIDE * GROUP + 1);
    fish.frustumCulled = false;
    fish.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    parent.add(fish);
    return fish;
  }
  const gold = school(0xffc527, 0xfd532d, 0xff7c18);
  const blue = school(0x37eaca, 0x17569e, 0x1786ba);
  // InstancedMesh normally culls a whole batch. Skip individual fish outside
  // the view so a narrow phone pays only for the ones it can see.
  const pose = new THREE.Object3D(), view = new THREE.Frustum(), projection = new THREE.Matrix4();
  const bounds = new THREE.Sphere(pose.position, .8);
  function put(fish, x, y, z, heading, size) {
    pose.position.set(x, y, z);
    if (!view.intersectsSphere(bounds) || !isWater(x, z)) return;
    pose.rotation.y = heading;
    pose.scale.set(size, size * (fish === blue ? .72 : 1), size);
    pose.updateMatrix();
    fish.setMatrixAt(fish.count++, pose.matrix);
  }

  return function swim(t, me, camera) {
    camera.updateMatrixWorld();
    view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    gold.count = blue.count = 0;
    const left = Math.floor(me.x / 8) - 2, top = Math.floor(me.z / 8) - 2;
    for (let gx = left; gx < left + SIDE; gx++) for (let gz = top; gz < top + SIDE; gz++) {
      const h = hash2(gx * 3 + 1, gz * 3 + 2), phase = hash2(gx - 40, gz + 11);
      if (phase < .25) continue;
      const x = (gx + h) * 8, z = (gz + phase) * 8;
      if (!isWater(x, z)) continue;
      const fish = h > .5 ? blue : gold;
      const speed = (.28 + phase * .28) * (h > .5 ? 1 : -1);
      for (let i = 0; i < GROUP; i++) {
        const r = 1.5 + h * 2 + i * .25, a = t * speed + h * 40 - i * .55;
        const yaw = Math.atan2(-Math.sin(a) * speed, Math.cos(a) * speed);
        const y = -1.05 - phase * 1.1 + (i - 1) * .36 + Math.sin(t + h * 9 + i) * .1;
        put(fish, x + Math.cos(a) * r, y, z + Math.sin(a) * r, yaw + Math.sin(t * 6 + i) * .12, 1.1 - .14 * i);
      }
    }
    if (me.sunfish) {
      // Swim alongside, then turn towards the explorer when they stop.
      const forward = .4 + .2 * Math.cos(t), dx = Math.sin(me.h), dz = Math.cos(me.h);
      const side = isWater(me.x + dz * .9 + dx * forward, me.z - dx * .9 + dz * forward) ? .9 : -.9;
      const heading = me.h - Math.sign(side) * Math.max(0, 1.3 - me.speed) + .12 * Math.sin(t * 6);
      put(gold, me.x + dz * side + dx * forward, -1.5 + .11 * Math.sin(t * 2),
        me.z - dx * side + dz * forward, heading, 1.12);
    }
    gold.visible = gold.count > 0;
    blue.visible = blue.count > 0;
    gold.instanceMatrix.needsUpdate = blue.instanceMatrix.needsUpdate = true;
  };
}
