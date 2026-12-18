// Small illustrated finds in a 64-unit square. Key by scrapbook name so
// changing the order of the catch tables never changes the picture.
import * as THREE from 'three';

const ink = '#20304b', gold = '#ffbf27', red = '#ff5943', leaf = '#7dcf4c', mint = '#a1f4f6', white = '#fffdf2';
const stickers = new Map();

function illustrate(c, name) {
  c.lineWidth = 2.6;
  c.strokeStyle = ink;
  c.lineJoin = c.lineCap = 'round';
  function draw(color, path) {
    if (color) { c.fillStyle = color; c.fill(path); }
    c.stroke(path);
  }
  const path = (color, d) => draw(color, new Path2D(d));
  function oval(color, x, y, w, h = w, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, angle, 0, 2 * Math.PI);
    draw(color, p);
  }
  switch (name) {
    case 'Old Coin':
      oval('#eb7624', 32, 35, 24); oval(gold, 32, 30, 24);
      path('#fff5a0', 'M32 12l5 11 12 2-9 9 2 12-10-6-11 6 2-12-9-9 13-2Z'); break;
    case 'Shiny Rock':
      path('#39cbee', 'M4 26l14-15h28l14 15-28 29Z');
      path(mint, 'M18 11l4 15h20l4-15-14 15Z');
      path(null, 'M4 26h56M22 26l10 29 10-29'); break;
    case 'Fossil Shell':
      path('#fda0b5', 'M32 56Q-8 33 11 22Q11 10 22 13Q32 3 42 13Q53 10 53 22Q72 33 32 56Z');
      path(null, 'M11 22l17 27M22 13l9 36M42 13l-9 36M53 22L36 49'); break;
    case 'Dinosaur Tooth':
      path(white, 'M12 18Q10 4 42 10Q56 28 27 57Q34 33 12 18Z');
      path('#eda352', 'M12 21Q5 3 41 7L47 16Q25 13 12 21Z'); break;
    case 'Arrowhead':
      path('#b6bed3', 'M32 5L9 47l15-4-1 12h18l-1-12 15 4Z');
      path('#7089b6', 'M32 5v35l23 7Z'); break;
    case 'Bottle Cap':
      for (let i = 0; i < 12; i++) oval(red, 32 + 20 * Math.sin(i * Math.PI / 6), 32 + 20 * Math.cos(i * Math.PI / 6), 6);
      oval(red, 32, 32, 20); path(white, 'M34 16L21 34h9l-2 15 15-21h-10Z'); break;
    case 'Lost Marble':
      oval('#528efc', 32, 32, 24);
      path(mint, 'M9 37Q29 46 35 8Q62 48 18 51Z');
      oval(white, 20, 21, 5); break;
    case 'Acorn':
      oval('#ce7431', 32, 34, 18, 21);
      path('#86462d', 'M10 29Q9 14 30 13V6h6v7Q55 15 54 29Z'); break;
    case 'Tiny Toy Car':
      path(red, 'M5 44V28l12-2 8-12h18l7 12 9 4v14Z');
      path(mint, 'M22 26l5-9h13l6 9Z');
      for (const x of [17, 47]) { oval(ink, x, 44, 8); oval(white, x, 44, 4); } break;
    case 'Wiggly Worm': case 'Fuzzy Caterpillar':
      for (let i = 0; i < 6; i++) oval(name === 'Wiggly Worm' ? '#ff98b4' : leaf, 10 + i * 8, 36 + Math.sin(i * 1.6) * 7, 7);
      oval(gold, 49, 24, 10); oval(ink, 53, 22, 1); break;
    case 'Monarch Butterfly':
      for (const s of [-1, 1]) {
        oval('#ff8027', 32 + 13 * s, 23, 10, 19, .8 * s);
        oval(gold, 32 + 11 * s, 42, 10, 13, -.68 * s);
        oval(white, 32 + 19 * s, 17, 3);
      }
      path(null, 'M26 13l6 10 6-10'); oval(ink, 32, 34, 3, 13); break;
    case 'Ladybug':
      oval(ink, 32, 17, 11); oval(red, 32, 36, 20, 21);
      path(null, 'M32 15v41');
      for (const x of [22, 42]) for (const y of [29, 43]) oval(ink, x, y, 3); break;
    case 'Honeybee':
      oval(mint, 23, 20, 9, 14, -.6); oval(mint, 41, 20, 9, 14, .6);
      oval(gold, 32, 38, 23, 14); path(ink, 'M20 26h7v25h-7ZM33 24h7v27h-7Z'); oval(ink, 48, 36, 1); break;
    case 'Roly-Poly':
      oval('#92a3ba', 32, 33, 24, 20);
      for (const x of [18, 27, 36]) path(null, 'M' + x + ' 17q-10 16 0 32');
      oval(ink, 46, 30, 2); break;
    case 'Walking Stick': case 'Grasshopper':
      path(null, 'M6 48l10-32 15 22 6 12M24 38l-3 14M43 35l10 14M46 26l-6-17M48 26l9-14');
      oval(name === 'Grasshopper' ? leaf : '#c98c4e', 29, 33, 23, name === 'Grasshopper' ? 8 : 3, -.2);
      oval(leaf, 46, 26, 8); oval(ink, 49, 24, 1); break;
    case 'Firefly': case 'Dragonfly': case 'Cicada':
      for (const s of [-1, 1]) {
        oval(mint, 32 + s * 12, 24, 15, 6, -.42 * s);
        oval(mint, 32 + s * 11, 35, 14, 5, .52 * s);
      }
      oval(name === 'Cicada' ? '#9c6137' : '#4a81fc', 32, 35, name === 'Dragonfly' ? 3 : 7, 20);
      oval(ink, 32, 15, 7);
      if (name === 'Firefly') oval('#ffed50', 32, 50, 9);
      break;
    default: return false;
  }
  return true;
}

// Only local, fixed game discoveries reach this cache. One texture per
// distinct design, shared by every later sighting of the same thing.
export function showFind(p, name, t, bug) {
  if (!stickers.has(name)) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 192;
    const c = cv.getContext('2d');
    c.scale(3, 3);
    if (!illustrate(c, name)) return;
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace;
    stickers.set(name, new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }));
  }
  p.find?.picture.removeFromParent();
  const picture = new THREE.Sprite(stickers.get(name));
  picture.name = name;
  p.model.add(picture);
  p.find = { picture, start: t, bug };
}

export function liftFind(p, t, calm) {
  const { picture, start, bug } = p.find, age = t - start;
  if (age >= 1.7 || picture.parent !== p.model) {
    picture.removeFromParent();
    p.find = null;
    return;
  }
  const up = THREE.MathUtils.smoothstep(age, 0, .4), out = THREE.MathUtils.smoothstep(age, 1.26, 1.7);
  const rise = calm ? 1 : up, drift = calm ? 0 : out;
  if (bug) {
    // Start in the rim, hover clear of the mesh, then drift away.
    const flutter = calm ? 0 : Math.sin(age * 9) * .07;
    picture.position.set(1.27 - .48 * rise - .32 * drift, 1.74 + .57 * rise + flutter + .32 * drift, 1 - .6 * rise);
    picture.position.x += flutter;
  } else {
    picture.position.set(.89 + drift * .22, .32 + rise * 1.16 + drift * .33, .90);
  }
  picture.scale.setScalar(.84 * (calm ? 1 : .42 + .58 * up) * (1 - out));
}
