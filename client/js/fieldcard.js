// Fleeting field-guide prints. One canvas per find, cleaned up by the same
// path as a speech bubble. None of the pixels enter the journal or network.
import * as THREE from 'three';
import { removeDrawing } from './effects.js';

const ink = '#163853', white = '#fffdf1', gold = '#ffb222', green = '#409642';
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

// Head, wing and breast colours. Tail, bill and profile distinguish species
// with similar palettes. Keys follow the existing scrapbook names.
const birds = {
  'Northern Cardinal': ['#f43438', '#bc1e32', '#fa4241'],
  'Blue Jay': ['#429aff', '#235cbd', white],
  'Mockingbird': ['#9ba6b7', '#526071', '#f0eadd'],
  'Carolina Chickadee': [ink, '#6b819d', '#f1d9bd'],
  'Red-tailed Hawk': ['#87502b', '#8f4b29', '#f8e4bb'],
  'Roadrunner': ['#896444', '#754129', '#ffe6bb'],
  'Scissor-tailed Flycatcher': ['#ccd1db', '#5b697e', '#ffc499'],
  'Painted Bunting': ['#2562d1', '#8ab83f', '#ff513e'],
  'Barn Owl': ['#bb804c', '#a3703e', white],
  'Mallard': ['#00845b', '#81523f', '#d6d8ca'],
  'Great Egret': [white, '#c9e7ec', white],
  'Great Blue Heron': ['#cedce7', '#5885ae', '#aed0e3'],
  'Belted Kingfisher': ['#4585a5', '#376b95', white],
  'Osprey': [white, '#7a5741', white],
};

export function illustrate(c, name) {
  c.lineJoin = c.lineCap = 'round';
  function oval(x, y, w, h, fill, angle = 0, edge = ink) {
    c.beginPath(); c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
    if (edge) { c.lineWidth = 3; c.strokeStyle = edge; c.stroke(); }
  }
  function line(color, width, ...xy) {
    c.beginPath();
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function eye(x, y) {
    oval(x, y, 9, 9, white); oval(x - 1, y, 6, 6, ink, 0, null);
    oval(x - 3, y - 3, 2.5, 2.5, 'white', 0, null);
  }
  const bird = birds[name], turtle = name === 'Turtle on a Log';
  const shore = turtle || ['Great Blue Heron', 'Great Egret', 'Osprey', 'Mallard', 'Belted Kingfisher'].includes(name);
  c.fillStyle = shore ? '#afeaff' : '#e4f7af'; c.fillRect(0, 0, 400, 228);
  oval(315, 44, 31, 31, '#fff5ab', 0, null);
  oval(297, 200, 250, 78, shore ? '#50cadd' : '#98d76c', -.12, null);
  oval(80, 223, 174, 89, shore ? '#2bafcc' : '#56ba71', .3, null);
  if (bird || turtle) {
    line('#86502d', 19, 21, 201, 385, 172);
    line('#e59543', 6, 31, 196, 371, 169);
    oval(57, 171, 28, 12, green, .61); oval(339, 152, 26, 12, green, -.91);
  }
  if (turtle) {
    oval(162, 177, 14, 12, green); oval(246, 169, 14, 12, green);
    oval(206, 132, 79, 45, '#326744', -.1);
    for (const x of [168, 205, 242]) oval(x, 131, 17, 27, '#89b236');
    oval(122, 140, 32, 24, '#93d657'); eye(113, 134);
  } else if (bird) {
    const [head, wing, chest] = bird;
    const tall = name === 'Great Egret' || name === 'Great Blue Heron';
    const fork = name === 'Scissor-tailed Flycatcher';
    for (const x of [177, 203]) {
      line(ink, 6, x, 138, x, 179, x - 9, 182);
      if (name === 'Osprey') {
        line(ink, 4, x + 5, 185, x + 5, 178, x, 176, x - 12, 178, x - 15, 186);
        line(ink, 4, x - 5, 180, x - 8, 188);
      }
    }
    line(name === 'Red-tailed Hawk' ? '#c74e2a' : wing, fork ? 9 : 19, 215, 123, 305, fork ? 98 : 155);
    if (fork) line(wing, 9, 215, 123, 309, 162);
    oval(198, 122, 64, 41, chest, .26);
    oval(224, 117, 50, 23, wing, .32);
    if (name === 'Mockingbird') {
      line(white, 10, 236, 105, 225, 130);
    } else {
      line(white, 6, 218, 108, 244, 117);
    }
    if (tall) {
      for (const [color, width] of [[ink, 25], [chest, 19]]) {
        c.beginPath(); c.moveTo(163, 124); c.bezierCurveTo(98, 100, 188, 87, 156, 51);
        c.lineWidth = width; c.strokeStyle = color; c.stroke();
      }
    }
    const y = tall ? 48 : 79;
    if (['Northern Cardinal', 'Blue Jay', 'Roadrunner', 'Belted Kingfisher'].includes(name)) {
      line(head, 15, 146, 55, 185, 25, 176, 62);
    }
    if (name === 'Barn Owl') {
      oval(168, 76, 56, 50, head);
      c.beginPath(); c.moveTo(169, 57);
      c.bezierCurveTo(137, 20, 99, 79, 169, 113);
      c.bezierCurveTo(239, 79, 201, 20, 169, 57);
      c.fillStyle = white; c.fill(); c.stroke();
      eye(154, 77); eye(184, 77); oval(169, 94, 5, 10, gold);
    } else {
      const long = tall || name === 'Belted Kingfisher';
      if (name === 'Mallard') {
        oval(98, 91, 30, 11, gold); line('#bc5f20', 3, 69, 94, 111, 92);
      } else {
        const h = name === 'Northern Cardinal' ? 17 : long ? 6 : 10;
        c.beginPath(); c.moveTo(132, y + 9 - h); c.lineTo(long ? 57 : 84, y + 10);
        c.lineTo(132, y + 9 + h); c.closePath();
        c.fillStyle = name === 'Northern Cardinal' ? '#ff8021' : gold;
        c.fill(); c.lineWidth = 3; c.strokeStyle = ink; c.stroke();
      }
      oval(153, y, tall ? 30 : 41, tall ? 23 : 38, head);
      if (['Northern Cardinal', 'Osprey', 'Blue Jay'].includes(name)) line(ink, 17, 121, y + 5, 158, y - 3);
      if (name === 'Carolina Chickadee') oval(161, y + 16, 21, 9, white, -.36, null);
      eye(142, y - 4);
    }
  } else {
    oval(198, 144, 136, 50, '#4ba84b', -.29);
    line('#afe560', 6, 70, 181, 325, 109);
    switch (name) {
      case 'Four Ants Carrying a Crumb':
      case 'Ant Trail':
        for (let i = 0; i < 4; i++) {
          const x = 125 + i * 48, y = 149 - i * 13;
          for (const d of [-9, 8]) line(ink, 4, x + d, y + 13, x, y, x + d, y - 13);
          for (const dx of [-11, 0, 11]) oval(x + dx, y, 6, 5, '#68372c');
        }
        if (name.startsWith('Four')) oval(191, 88, 79, 23, gold, -.28);
        break;
      case 'Dewdrop':
        oval(198, 109, 44, 47, '#56dfff'); oval(183, 91, 13, 10, white, -.45, null); break;
      case 'Tiny Mushroom':
        oval(192, 127, 20, 43, white); oval(192, 83, 69, 35, '#fa4732');
        for (const x of [151, 190, 228]) oval(x, x === 190 ? 71 : 89, 10, 9, white, 0, null);
        break;
      case 'Tiny Frog':
        oval(198, 132, 66, 34, green); oval(198, 120, 52, 39, '#90d93f');
        for (const x of [171, 225]) { oval(x, 93, 19, 22, '#90d93f'); eye(x, 91); }
        line(ink, 4, 183, 128, 197, 134, 212, 128); break;
      case 'Snail':
        oval(197, 145, 70, 17, gold);
        for (const x of [126, 146]) { line(ink, 5, 137, 142, x, 99); eye(x, 98); }
        oval(212, 111, 45, 44, '#f79045'); oval(212, 111, 24, 23, '#ffcb64'); oval(212, 111, 7, 7, gold); break;
      case 'Spider Web':
        for (const r of [26, 48, 70]) {
          const points = [];
          for (let i = 0; i <= 8; i++) {
            const x = 198 + r * Math.cos(i * Math.PI / 4), y = 110 + r * Math.sin(i * Math.PI / 4);
            points.push(x, y);
            if (r === 70) line(ink, 3, 198, 110, x, y);
          }
          line(ink, 3, ...points);
        }
        break;
      case 'Blue Feather':
        oval(198, 110, 33, 81, '#2e8ae9', .85);
        line(white, 6, 123, 176, 247, 68); line(white, 4, 199, 109, 229, 104); break;
      case 'Seed Pod':
        oval(198, 110, 79, 26, '#32932e', -.4);
        for (let i = -1; i <= 1; i++) oval(198 + 38 * i, 110 - 16 * i, 17, 17, '#c9ed56');
        break;
      case 'Sparkly Pebble':
        oval(197, 130, 62, 44, '#b8a6fe', -.24);
        for (const [x,y] of [[137, 78], [224, 101], [264, 60]]) {
          line(white, 8, x - 14, y, x + 14, y); line(white, 8, x, y - 19, x, y + 19);
        }
    }
  }
}

export function showFieldCard(p, time, name, frame) {
  const card = document.createElement('canvas');
  const portrait = frame && frame.width < frame.height;
  const width = portrait ? 245 : 400;
  card.width = width; card.height = 284;
  const c = card.getContext('2d');
  c.fillStyle = white; c.fillRect(0, 0, width, 284);
  c.strokeStyle = ink; c.lineWidth = 8; c.strokeRect(4, 4, width - 8, 276);
  c.save(); c.translate(15, 15); c.scale(.925, .925);
  if (frame) {
    // Keep the horizon on tall phones. The HUD isn't part of the WebGL canvas.
    const target = (width - 30) / .925;
    const ratio = Math.min(frame.width / target, frame.height / 228);
    const w = ratio * target, h = ratio * 228;
    c.drawImage(frame, (frame.width - w) / 2, (frame.height - h) * (portrait ? .33 : .5), w, h, 0, 0, target, 228);
  } else {
    c.beginPath(); c.rect(0, 0, 400, 228); c.clip();
    illustrate(c, name);
  }
  c.restore();
  c.fillStyle = ink; c.font = 'bold 29px system-ui'; c.textAlign = 'center';
  c.fillText(name, width / 2, 263, width - 30);
  const map = new THREE.CanvasTexture(card);
  map.colorSpace = THREE.SRGBColorSpace;
  if (p.bub) removeDrawing(p.bub);
  const print = p.bub = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthWrite: false }));
  print.name = 'Field print';
  // Leave room for discovery messages on the left of small touch screens.
  if (globalThis.innerWidth < 560 && innerWidth < innerHeight) print.center.x = .32;
  print.userData.develop = time;
  p.model.add(print);
  p.bubUntil = time + 3;
  developPrint(print, time);
}

export function developPrint(print, time) {
  const start = print?.userData.develop;
  if (start === undefined) return;
  const up = calm?.matches ? 1 : THREE.MathUtils.smoothstep(time - start, 0, .25);
  const size = (.65 + .35 * up) * .0053;
  const { width, height } = print.material.map.image;
  print.position.y = 2.62 + up * .28;
  print.scale.set(width * size, height * size, 1);
  print.material.rotation = calm?.matches ? 0 : .14 - .185 * up;
  if (up === 1) delete print.userData.develop;
}
