import { removeDrawing } from './effects.js';
import { rng } from './util.js';

const pastels = ['#fff8d4', '#ff739b', '#54e5fe', '#ffe241'];

// Leave space around the picture for chalk dragged out by a shoe. Both
// versions use the same canvas and texture, with no extra scene objects.
export function paintChalk(canvas, icon, direction) {
  const c = canvas.getContext('2d'), random = rng(94);
  const scuffed = direction !== undefined;
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.save();
  c.translate(64, 64);
  c.font = '68px serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (scuffed) {
    // Drag some of the picture's own colors along the walking direction.
    c.globalAlpha = .18;
    for (let i = 21; i > 0; i -= 4) c.fillText(icon, i * Math.cos(direction), 4 + i * Math.sin(direction));
    c.globalAlpha = .48;
  }
  c.fillText(icon, 0, 4);
  c.globalAlpha = 1;
  if (scuffed) {
    c.rotate(direction);
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 14; i++) c.fillRect(-36, -28 + 4 * i, 30 + random() * 48, .8 + random() * 2);
    c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 10; i++) {
      c.fillStyle = pastels[i % pastels.length];
      const x = 7 + random() * 17, y = -24 + i * 5;
      for (let j = 0; j < 4; j++) c.fillRect(x + random() * 8, y + j, 8 + random() * 20, 1);
      for (let j = 0; j < 6; j++) c.fillRect(x + random() * 29, y + random() * 8, 1.5, 1.5);
    }
  }
  // Light gaps give the strokes some pavement grain, even on grass.
  c.globalCompositeOperation = 'destination-out';
  c.globalAlpha = .6;
  for (let i = 0; i < 230; i++) c.fillRect(random() * 72 - 36, random() * 72 - 36, 1 + random(), 1);
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = 1;
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, r = 36 + random() * 8;
    const x = scuffed ? 15 + r * Math.cos(a) : r * Math.cos(a);
    const size = 1 + random() * 3;
    c.fillStyle = pastels[i % pastels.length];
    c.fillRect(x, r * Math.sin(a), size, size);
  }
  c.restore();
}

// Arm the next pass only after stepping clear of the drawing. This keeps a
// pause, a tiny turn, or a little drift near the edge from erasing it twice.
export function walkOnChalk(marks, x, z, dx, dz) {
  if (!dx && !dz) return false;
  let touched = false;
  for (let i = marks.length - 1; i >= 0; i--) {
    const mark = marks[i], chalk = mark.userData;
    if (!chalk.icon) continue; // Flowers share the same bounded list.
    const distanceSq = (x - mark.position.x) ** 2 + (z - mark.position.z) ** 2;
    if (distanceSq > 1.1 ** 2) chalk.underfoot = false;
    if (distanceSq > .92 ** 2 || chalk.underfoot) continue;
    touched = true;
    if (chalk.smudged) {
      marks.splice(i, 1);
      removeDrawing(mark);
    } else {
      chalk.smudged = chalk.underfoot = true;
      const texture = mark.material.map;
      // The drawing faces its maker. Rotate the world step into canvas space.
      paintChalk(texture.image, chalk.icon, Math.atan2(dz, dx) + mark.rotation.z);
      texture.needsUpdate = true;
    }
  }
  return touched;
}
