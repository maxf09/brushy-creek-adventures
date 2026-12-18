import * as THREE from 'three';
import { Acc, C } from './geo.js';

const ink = C(0x193456), gold = C(0xffca29), cream = C(0xfffae1);
const colors = [0xfc5451, 0x12cab5, 0x387ff0, 0xff942b].map(C);
const tau = 2 * Math.PI;
const wrist = new THREE.Vector3();
export const LOOP = 32, LOOP_TIME = 2.4;

// Two-sided fabric. Inset each panel to leave a continuous dark seam.
function panel(a, color, ...points) {
  const i = a.count;
  for (const [x, y] of points) a.v(x, y, 0, 0, 0, 1, color);
  for (let j = 2; j < points.length; j++) a.idx.push(i, i + j - 1, i + j);
}

function sail() {
  const a = new Acc(), corners = [[0, .89], [.81, 0], [0, -1.03], [-.81, 0]];
  for (let i = 0; i < 4; i++) {
    const b = corners[i], c = corners[(i + 1) % 4];
    const inset = ([x, y]) => [x * .93, y * .93];
    panel(a, ink, b, c, inset(c), inset(b));
    panel(a, colors[i], inset(b), inset(c), [0, 0]);
  }
  return a.geometry();
}

function ribbon() {
  const a = new Acc();
  panel(a, cream, [-.018, 0], [.018, 0], [.018, -.29], [-.018, -.29]);
  for (const side of [-1, 1]) {
    panel(a, gold, [.018 * side, -.24], [.2 * side, -.14], [.2 * side, -.34]);
  }
  return a.geometry();
}

const cloth = sail(), bow = ribbon();
export function makeKite(n = 0) {
  const kite = new THREE.Group();
  kite.name = 'Pinwheel kite';
  for (let i = 0; i <= 5; i++) {
    const part = new THREE.Mesh(i ? bow : cloth, new THREE.MeshBasicMaterial({
      vertexColors: true, side: THREE.DoubleSide, color: i && (i + n) % 2 ? 0xff7569 : 0xffffff
    }));
    kite.add(part);
  }
  return kite;
}

export function launchKite(p, scene, m) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9 * 3), 3));
  const line = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0xfff8cd }));
  line.frustumCulled = false;
  m.position.set(p.x, p.y + 2, p.z);
  scene.add(m, line);
  return { m, line, start: -Infinity };
}

export function flyKite(k, p, t, dt, calm) {
  const { m, line } = k;
  const loop = p.anim === LOOP;
  if (loop && (!k.loop || t - k.start >= LOOP_TIME)) k.start = t;
  k.loop = loop;
  const age = Math.min(1, (t - k.start) / LOOP_TIME);
  const angle = tau * THREE.MathUtils.smoothstep(age, 0, 1);
  const lift = THREE.MathUtils.clamp((p.speed || 0) / 6, 0, 1);
  // Keep the sail in the normal rear view on narrow screens. The loop
  // starts and ends at the same point, even when the flyer is running.
  const wave = calm ? 0 : Math.sin(t * 1.7);
  const side = -.38 + .18 * wave - (calm ? 0 : 1.03 * Math.sin(angle));
  const up = 2.98 + .54 * lift + .12 * wave + (calm ? .18 : .37) * (1 - Math.cos(angle));
  const s = Math.sin(p.h), c = Math.cos(p.h), reach = 2.6 + lift;
  const f = 1 - Math.exp(-dt * 10);
  const x = p.x + s * reach + c * side, z = p.z + c * reach - s * side;
  if (Math.hypot(m.position.x - x, m.position.z - z) > 12) m.position.set(x, p.y + up, z);
  m.position.x += (x - m.position.x) * f;
  m.position.y += (p.y + up - m.position.y) * f;
  m.position.z += (z - m.position.z) * f;
  m.rotation.set(.2, p.h, .15 * wave + (calm ? 0 : .52 * Math.sin(angle)), 'YXZ');

  let tx = 0, ty = -1.03;
  for (let i = 1; i < m.children.length; i++) {
    const part = m.children[i], bend = -.58 + (calm ? 0 : .53 * Math.sin(t * 4 - i * .73));
    part.position.set(tx, ty, 0);
    part.rotation.z = bend;
    tx += .29 * Math.sin(bend);
    ty -= .29 * Math.cos(bend);
  }

  const arm = p.model.userData.arms[0];
  if (!p.anim || loop) arm.rotation.set(-1.94 - .42 * Math.sin(angle / 2), 0, -.55);
  arm.localToWorld(wrist.set(0, -.37, 0));
  const points = line.geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const u = i / (points.count - 1);
    points.setXYZ(i, wrist.x + (m.position.x - wrist.x) * u,
      wrist.y + (m.position.y - wrist.y) * u - .42 * u * (1 - u), wrist.z + (m.position.z - wrist.z) * u);
  }
  points.needsUpdate = true;
}
