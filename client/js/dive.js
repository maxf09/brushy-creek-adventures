// Under the water: what you see when you dive in the lake with the diving gear.
// Nothing here exists until the camera goes below the surface; then a sandy bottom, water weeds, rocks and fish follow you around.
import * as THREE from 'three';
import { createShoal } from './shoal.js';
import { W, cell } from './world.js';
import { hash2, hyp } from './util.js';

const DEEP = new THREE.Color(0x1f8fc4), BED = -3.35, CELL = 2.5, R = 30;
const WEED = [0x3f9d4a, 0x57b85a, 0x2f8a56], ROCK = [0x8d8674, 0x7a7466, 0xa39a84], BANK = [0x6b6657, 0x5d5a4e, 0x77705f];
let S = null;
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color();
function put(mesh, x, y, z, ry, sx, sy, sz, col) { if (mesh.count >= mesh.userData.max) return; _p.set(x, y, z); _q.setFromEuler(_e.set(0, ry, 0)); _s.set(sx, sy, sz); mesh.setMatrixAt(mesh.count, _m.compose(_p, _q, _s)); mesh.setColorAt(mesh.count++, _c.setHex(col)); }
const inst = (geo, max, group) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), max); m.userData.max = max; m.count = 0; m.frustumCulled = false; group.add(m); return m; };

export function initDive(scene, sky) {
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  // the surface seen from below (the same shimmering water) and the sandy bottom; both slide along with you
  const cg = new THREE.CircleGeometry(80, 28); cg.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(cg.attributes.position.count * 3).fill(1), 3));
  const top = new THREE.Mesh(cg, W.waterMat); top.rotation.x = Math.PI / 2; g.add(top);
  const bed = new THREE.Mesh(new THREE.CircleGeometry(70, 28), new THREE.MeshLambertMaterial({ color: 0xd8c690 })); bed.rotation.x = -Math.PI / 2; g.add(bed);
  const weedG = new THREE.ConeGeometry(.13, 1, 5); weedG.translate(0, .5, 0);
  const weed = inst(weedG, 900, g), rock = inst(new THREE.IcosahedronGeometry(1, 1), 900, g), chest = inst(new THREE.BoxGeometry(.8, .5, .55), 12, g);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  S = { g, top, bed, weed, rock, chest, reducedMotion, on: false, at: [1e9, 1e9], scene, sky, fog: null, bg: null };
}
// what is on the bottom near (px, pz): the same every time you come back, because it is worked out from the place itself
function lay(px, pz) {
  const { weed, rock, chest } = S; weed.count = rock.count = chest.count = 0; S.at = [px, pz];
  for (let gz = Math.floor((pz - R) / CELL); gz <= (pz + R) / CELL; gz++) for (let gx = Math.floor((px - R) / CELL); gx <= (px + R) / CELL; gx++) {
    const h = hash2(gx, gz), h2 = hash2(gx + 31, gz - 17), x = (gx + h2) * CELL, z = (gz + hash2(gx - 9, gz + 23)) * CELL; if (hyp(x - px, z - pz) > R) continue;
    if (cell(x, z) !== 2) { put(rock, x, -1.7, z, h * 6, 2 + h * 1.4, 3.4 + h2, 2 + h2 * 1.4, BANK[(h * 31 | 0) % 3]); continue; }      // the bank: big boulders up to the surface
    if (h < .2) for (let k = 0; k < 3; k++) put(weed, x + (hash2(gx + k, gz) - .5) * .7, BED, z + (hash2(gx, gz + k) - .5) * .7, h * 9 + k, 1 + h2, .8 + hash2(gx + k * 7, gz) * 1.7, 1 + h2, WEED[(h * 50 + k | 0) % 3]);
    else if (h < .33) put(rock, x, BED + .05, z, h * 9, .3 + h2 * .6, .2 + h2 * .35, .3 + h * .9, ROCK[(h * 40 | 0) % 3]);
    else if (h < .36) put(rock, x, BED + .03, z, h * 9, .16, .07, .2, 0xf6d9d0);                                  // a mussel shell
    else if (h > .994) put(chest, x, BED + .25, z, h * 50, 1, 1, 1, 0xc9962b);                                   // very rarely, a treasure chest
  }
  for (const m of [weed, rock, chest]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
}
export function updateDive(t, me, camera) {
  if (!S) return; const { scene, sky } = S, under = camera.position.y < 0 && me.depth > .3;
  if (under !== S.on) { S.on = under; S.g.visible = under; sky.visible = !under; const f = scene.fog; document.body.classList.toggle('under', under);
    if (under) { S.fog = [f.color.getHex(), f.near, f.far]; S.bg = scene.background; f.color.copy(DEEP); f.near = 1; f.far = 32; scene.background = DEEP; S.at = [1e9, 1e9]; }
    else { f.color.setHex(S.fog[0]); f.near = S.fog[1]; f.far = S.fog[2]; scene.background = S.bg; } }
  if (!under) return;
  S.top.position.set(camera.position.x, -.04, camera.position.z); S.bed.position.set(camera.position.x, BED, camera.position.z);
  if (hyp(me.x - S.at[0], me.z - S.at[1]) > 6) lay(me.x, me.z);
  if (!S.swim) S.swim = createShoal(S.g, (x, z) => cell(x, z) === 2);
  S.swim(S.reducedMotion.matches ? 0 : t, me, camera);
}
