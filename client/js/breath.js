import * as THREE from 'three';
import { Acc, C, blob, box, appendExtrude } from './geo.js';

const paint = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
const gold = C(0xffce32), blue = C(0x184690), red = C(0xf43c59);
const songs = [
  ['do', 'mi', 'sol', 'mi', 'do'],
  ['sol', 'la', 'sol', 'mi', 'do'],
  ['do', 're', 'mi', 'sol', 'la']
];
const pitches = ['do', 're', 'mi', 'sol', 'la'];
const beat = .26, firstTune = 34;
export const BUBBLE_LIMIT = 60;

export function startTune(p, time) {
  if (p.emote?.anim >= firstTune && p.emote.anim < firstTune + songs.length) return false;
  const index = p.nextTune || 0;
  p.nextTune = (index + 1) % songs.length;
  p.emote = { fromTool: true, anim: firstTune + index, until: time + 2 };
  return true;
}

function harmonica() {
  const a = new Acc();
  box(a, 0, 0, 0, .66, .16, .14, 0, red);
  for (const side of [-1, 1]) {
    box(a, 0, side * .08, 0, .69, .045, .17, 0, gold);
    box(a, side * .334, 0, 0, .04, .13, .14, 0, blue);
  }
  for (let i = -3; i <= 3; i++) box(a, i * .085, 0, .072, .056, .068, .02, 0, blue);
  return a.geometry();
}

function wand() {
  const a = new Acc();
  box(a, 0, .135, 0, .05, .34, .05, 0, gold);
  blob(a, 0, -.04, 0, .068, .13, .068, blue);
  // appendExtrude maps Three's Y axis to -Z.
  const ring = new THREE.TorusGeometry(.17, .036, 8, 24).rotateX(Math.PI / 2).translate(0, 0, .46);
  appendExtrude(a, ring, red);
  ring.dispose();
  return a.geometry();
}

function note(color) {
  const a = new Acc();
  blob(a, -.035, 0, 0, .115, .09, .07, color);
  box(a, .046, .15, 0, .058, .32, .05, 0, color);
  box(a, .11, .284, 0, .15, .075, .05, 0, color);
  return a.geometry();
}

const harp = harmonica(), hoop = wand();
const notes = [blue, red, C(0x823fc0), C(0x09856e), C(0xf06115)].map(note);

function play(u, song, age, calm, sound) {
  const lift = THREE.MathUtils.smoothstep(age, 0, .21) - THREE.MathUtils.smoothstep(age, 1.68, 2);
  // Turn to play to the child behind the camera. The physical heading
  // stays put, so walking after the last note keeps the same direction.
  if (!calm) u.inner.rotation.y = 2.48 * (THREE.MathUtils.smoothstep(age, 0, .49) - THREE.MathUtils.smoothstep(age, 1.48, 2));
  const sway = calm ? 0 : Math.sin(age * 8) * lift;
  for (const arm of u.arms) arm.rotation.set(-1.1 - lift * 1.2, 0, .1 * sway);
  u.harp.position.set(.045 * sway, .84 + .49 * lift, .39);
  u.harp.rotation.z = .09 * sway;
  u.head.rotation.z = .08 * sway;
  for (let i = 0; i < song.length; i++) {
    const t = age - .21 - beat * i, pitch = pitches.indexOf(song[i]);
    if (i === u.nextBeat && t >= 0) { sound?.(song[i]); u.nextBeat++; }
    const m = u.notes[i];
    m.visible = t >= 0 && t < .69;
    if (!m.visible) continue;
    m.geometry = notes[pitch];
    const drift = calm ? .22 : t;
    m.position.set((i % 2 ? -1 : 1) * (.49 + .64 * drift), 1.54 + pitch * .11 + drift * 1.35, .14);
    m.scale.setScalar(calm ? 1 : Math.min(1, t * 12, (.69 - t) * 8));
    m.rotation.z = i % 2 ? -.25 : .25;
  }
}

// Attach on first use. Models share the underlying shapes and material, but
// have independent clocks and notes. Only the performer hears the tune.
export function poseBreathToy(p, time, calm, sound) {
  const u = p.model.userData;
  const free = !p.anim && !p.veh && !p.v && !p.ride;
  if (p.item === 5 && free) {
    if (!u.wand) { u.wand = new THREE.Mesh(hoop, paint); u.inner.add(u.wand); }
    u.wand.visible = true;
    const blow = (p.blowUntil || 0) - time;
    const lift = THREE.MathUtils.smoothstep(blow, 0, .24) * (1 - THREE.MathUtils.smoothstep(blow, .78, 1));
    u.arms[1].rotation.set(-1.31 - .33 * lift, 0, .42 - .6 * lift);
    u.wand.position.set(.42 - .24 * lift, .91 + .12 * lift, .38);
    u.wand.rotation.z = -.37 + .61 * lift;
  } else if (u.wand) u.wand.visible = false;

  const song = Number.isInteger(p.anim) ? songs[p.anim - firstTune] : null;
  if (p.item !== 12 || !(free || song)) {
    if (u.harp) { u.harp.visible = false; for (const m of u.notes) m.visible = false; }
    u.song = null;
    return;
  }
  if (!u.harp) {
    u.harp = new THREE.Mesh(harp, paint);
    u.notes = notes.map(shape => new THREE.Mesh(shape, paint));
    u.inner.add(u.harp, ...u.notes);
  }
  u.harp.visible = true;
  if (song !== u.song) { u.song = song; u.begin = time; u.nextBeat = 0; }
  if (song) play(u, song, time - u.begin, calm, sound);
  else {
    for (const m of u.notes) m.visible = false;
    u.arms[0].rotation.x = u.arms[1].rotation.x = -1.1;
    u.harp.position.set(0, .84, .39);
    u.harp.rotation.z = 0;
  }
}

// One draw for the whole cloud. A rim, thin bands of colour and two
// reflected highlights move with the view, even against a pale sky.
export function soapFilm() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      varying vec3 vNormal;
      void main() {
        vec3 n = normalize(vNormal);
        float edge = 1. - max(n.z, 0.);
        vec3 film = .55 + .45 * cos(5. * n.y + 3. * edge + vec3(.4, 2.5, 4.6));
        float glint = 1. - smoothstep(.12, .18, distance(n.xy, vec2(-.36, .53)));
        glint += 1. - smoothstep(.05, .09, distance(n.xy, vec2(-.09, .66)));
        float rim = smoothstep(.46, .76, edge);
        vec3 color = mix(film, vec3(.95, 1., 1.), glint + rim);
        gl_FragColor = vec4(color, clamp(.19 + edge * 1.2 + glint, 0., 1.));
        #include <colorspace_fragment>
      }`
  });
}
