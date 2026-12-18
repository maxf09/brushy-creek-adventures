// Under the water: what you see when you dive in the lake with the diving gear.
// Nothing here exists until the camera goes below the surface; then a sandy bottom, water weeds, rocks and fish follow you around.
import * as THREE from 'three';
import { W, cell } from './world.js';
import { hash2, hyp } from './util.js';

const DEEP = new THREE.Color(0x1f8fc4), BED = -3.35, CELL = 2.5, R = 30, FC = [0xff8a3c, 0xffd84a, 0x9fd4e8, 0x7fc97a, 0xff6f91];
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
  // fish: a body and a tail, swimming slow circles
  const fish = [], bodyG = new THREE.SphereGeometry(.2, 10, 8), tailG = new THREE.ConeGeometry(.14, .22, 4);
  for (let i = 0; i < 25; i++) { const f = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ color: FC[i % FC.length] }), b = new THREE.Mesh(bodyG, mat), t = new THREE.Mesh(tailG, mat); b.scale.set(.45, .8, 1.5); t.rotation.x = Math.PI / 2; t.position.z = -.34; t.scale.set(.35, 1, 1); f.add(b, t); g.add(f); fish.push(f); }
  S = { g, top, bed, weed, rock, chest, fish, on: false, at: [1e9, 1e9], scene, sky, fog: null, bg: null };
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
  const cx = Math.floor(me.x / 8), cz = Math.floor(me.z / 8);
  S.fish.forEach((f, i) => { const gx = cx + i % 5 - 2, gz = cz + (i / 5 | 0) - 2, h = hash2(gx * 3 + 1, gz * 3 + 2), h2 = hash2(gx - 40, gz + 11), x0 = (gx + h) * 8, z0 = (gz + h2) * 8;
    if (cell(x0, z0) !== 2 || h2 < .25) { f.visible = false; return; } f.visible = true;
    const r = 1.5 + h * 2.5, sp = (.35 + h2 * .5) * (h > .5 ? 1 : -1), a = t * sp + h * 40, s = .45 + h2 * .55;
    f.position.set(x0 + Math.cos(a) * r, -.9 - h * 1.9 + Math.sin(t * .8 + h * 9) * .15, z0 + Math.sin(a) * r); f.rotation.y = Math.atan2(-Math.sin(a) * sp, Math.cos(a) * sp) + Math.sin(t * 7 + i) * .15; f.scale.setScalar(s); f.children[0].material.color.setHex(FC[(h * 97 | 0) % FC.length]); });
}
