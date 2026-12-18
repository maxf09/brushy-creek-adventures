// World-space samples keep the wake in place when the kayak turns.
// One bounded trail per occupied kayak. Parked boats allocate no wake geometry.
import * as THREE from 'three';
import { cell } from './world.js';

const spacing = .16, lifetime = 1.35, capacity = 64;
const lanes = 6; // a wash, a white crest and a broken inner ripple on each side
const waterPaint = new THREE.MeshBasicMaterial({
  vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
});

function makeWake(boat, rider) {
  const geometry = new THREE.BufferGeometry();
  // Two vertices per ribbon sample plus a nine-point arc every seven samples.
  const vertices = capacity * lanes * 2 + Math.ceil(capacity / 7) * 18;
  geometry.setDrawRange(0, 0);
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(vertices * 4), 4).setUsage(THREE.DynamicDrawUsage));
  geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(vertices * 3), 1).setUsage(THREE.DynamicDrawUsage));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);
  const mesh = new THREE.Mesh(geometry, waterPaint);
  mesh.visible = false;
  mesh.name = 'Paddle wake';
  boat.add(mesh);
  // Dismount removes the boat. A disconnect or outfit change removes its parent.
  function release() {
    boat.removeEventListener('removed', release);
    rider.removeEventListener('removed', release);
    boat.remove(mesh);
    geometry.dispose();
    delete boat.userData.wake;
  }
  boat.addEventListener('removed', release);
  rider.addEventListener('removed', release);
  const { x, z } = rider.position;
  return { mesh, x, z, time: 0, distance: 0, next: spacing, head: 0, count: 0,
    points: Array.from({ length: capacity }, () => ({})) };
}

function sample(w, i) {
  return w.points[(w.head - w.count + i + capacity) % capacity];
}

export function updateKayakWake(boat, rider, dt, reduced, surface = cell) {
  const w = boat.userData.wake ??= makeWake(boat, rider);
  const { x, y, z } = rider.position, dx = x - w.x, dz = z - w.z;
  const d = Math.hypot(dx, dz), { mesh } = w;
  w.time += dt;
  w.x = x; w.z = z;
  if (surface(x, z) !== 2 || d > Math.max(1, 14 * dt) || dt > .35) {
    w.count = w.distance = 0;     // shore, teleport or tab resume
    w.next = spacing;
  } else if (d > 0 && dt > 0) {
    // Space samples by actual travel, even with a held stick against a bank.
    const strength = Math.min(1, d / dt / 5);
    for (; w.next <= w.distance + d; w.next += spacing) {
      const back = w.distance + d - w.next, p = w.points[w.head];
      p.x = x - dx * back / d; p.z = z - dz * back / d;
      p.nx = dz / d; p.nz = -dx / d;
      p.time = w.time - back * dt / d;
      p.strength = strength;
      p.distance = w.next;
      w.head = (w.head + 1) % capacity;
      w.count = Math.min(capacity, w.count + 1);
    }
    w.distance += d;
  }
  const duration = reduced ? .72 : lifetime;
  while (w.count && w.time - sample(w, 0).time >= duration) w.count--;
  mesh.visible = w.count > 1;
  if (!mesh.visible) { mesh.geometry.setDrawRange(0, 0); return; }
  mesh.position.y = .186 - y - boat.position.y;
  mesh.quaternion.copy(rider.quaternion).multiply(boat.quaternion).invert();
  draw(w, duration, reduced, surface);
}

function draw(w, duration, reduced, surface) {
  const geometry = w.mesh.geometry, { position, color } = geometry.attributes;
  const indices = geometry.index.array;
  let vertex = 0, index = 0, connected = false, lastX, lastZ;
  function pair(ax, az, bx, bz, alpha, wash) {
    // Clip each side independently and never bridge a gap on a bank or pier.
    if (surface(ax, az) !== 2 || surface(bx, bz) !== 2) { connected = false; return; }
    position.setXYZ(vertex, ax - w.x, 0, az - w.z);
    position.setXYZ(vertex + 1, bx - w.x, 0, bz - w.z);
    for (let j = vertex; j <= vertex + 1; j++) color.setXYZW(j, wash ? .13 : .92, 1, 1, alpha);
    if (connected && (ax - lastX) ** 2 + (az - lastZ) ** 2 < .65 ** 2) {
      indices[index++] = vertex - 2; indices[index++] = vertex - 1; indices[index++] = vertex;
      indices[index++] = vertex; indices[index++] = vertex - 1; indices[index++] = vertex + 1;
    }
    lastX = ax; lastZ = az;
    connected = true;
    vertex += 2;
  }
  const activeLanes = reduced ? 4 : lanes;
  for (let lane = 0; lane < activeLanes; lane++) {
    const side = lane % 2 ? -1 : 1, wash = lane < 2, ripple = lane >= 4;
    connected = false;
    for (let i = 0; i < w.count; i++) {
      const p = sample(w, i);
      const age = (w.time - p.time) / duration;
      const fade = p.strength * (1 - age) * Math.min(1, age * 14);
      const wave = reduced ? 0 : Math.sin(p.distance * 4.2 + side * .5 + age * 3);
      const spread = .43 + age * (reduced ? 1 : 1.85) + wave * .045;
      const radius = (ripple ? spread * .55 : spread) * side;
      const width = (wash ? .23 : ripple ? .058 : .092 + wave * .032) * (1 - age * .65);
      const alpha = fade * (reduced ? .6 : 1) * (wash ? .42 : ripple ? Math.max(0, wave) : .98);
      const ax = p.x + p.nx * (radius - width), az = p.z + p.nz * (radius - width);
      const bx = p.x + p.nx * (radius + width), bz = p.z + p.nz * (radius + width);
      pair(ax, az, bx, bz, alpha, wash);
    }
  }
  // Each rolling crescent widens in place as the stern glides past it.
  if (!reduced) for (let i = 0; i < w.count; i++) {
    const p = sample(w, i);
    const age = (w.time - p.time) / duration;
    if (Math.round(p.distance / spacing) % 7 || age < .19) continue;
    const fade = Math.min(1, (age - .19) * 6) * (1 - age) * p.strength;
    connected = false;
    for (let j = -4; j <= 4; j++) {
      const u = j / 4, lateral = u * (.14 + age * .82), bend = u * u * .23;
      const x = p.x + p.nx * lateral - p.nz * bend;
      const z = p.z + p.nz * lateral + p.nx * bend;
      const width = .07 * (1 - u * u);
      pair(x - p.nz * width, z + p.nx * width, x + p.nz * width, z - p.nx * width, fade * .86, false);
    }
  }
  geometry.setDrawRange(0, index);
  geometry.index.needsUpdate = position.needsUpdate = color.needsUpdate = true;
  w.mesh.visible = index > 0;
}
