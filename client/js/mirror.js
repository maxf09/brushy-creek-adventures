// The water on the other side of the line is a reflection. Keep these little
// pictures separate from the child's own building, stars and undo stack.
import { mirrorTile, turtle, stars } from './builderart.js';

export const pictures = [
  { title: 'Pine tree', side: 'right', rows: ['..g', '.gg', '..g', '.gg', 'ggg', '..w'],
    gaps: [3, 10, 29], fact: 'The tree has two matching halves. That’s symmetry!' },
  { title: 'Water lily', side: 'bottom', rows: ['..ff..', '.fwwf.', 'fwggwf'],
    gaps: [20, 28, 18, 33, 25], fact: 'Each pair is the same distance from the line.' },
  { title: 'Butterfly', side: 'left', rows: ['f..', 'fgs', '.fs', '.gs', 'gfs', 'f..'],
    gaps: [7, 26, 0, 19, 14, 30, 24], fact: 'You helped Pip! Can you spot more symmetry in the park?' }
];

export function twin(i, side) {
  const row = Math.floor(i / 6), col = i % 6;
  return side === 'bottom' ? (5 - row) * 6 + col : row * 6 + 5 - col;
}

// A dot is water. Unfinished squares look just like the rest of the lake.
export function pictureAt({ rows, gaps, side }, step) {
  return Array.from({ length: 36 }, (_, i) => {
    if (gaps.includes(i, step)) return '.';
    const j = Math.min(i, twin(i, side));
    return rows[Math.floor(j / 6)][j % 6];
  });
}

function position(i) {
  return 'Row ' + (1 + Math.floor(i / 6)) + ', column ' + (1 + i % 6);
}

export function initMirror(sound) {
  const $ = id => document.getElementById(id), book = $('mirrorBook'), grid = $('mirrorGrid');
  const help = $('mirrorHelp'), cells = [];
  let level = 0, step = 0, target;

  function draw() {
    const picture = pictures[level], { title, side, gaps, fact } = picture;
    const blocks = pictureAt(picture, step);
    const across = side !== 'bottom', done = step === gaps.length;
    target = gaps[step];
    const source = done ? null : twin(target, side);
    const count = level + Number(done);
    $('mirrorStars').innerHTML = stars((1 << count) - 1);
    $('mirrorStars').setAttribute('aria-label', count + ' of 3 pictures');
    $('mirrorPip').toggleAttribute('hidden', count !== pictures.length);
    $('mirrorTask').textContent = title + (done ? ' complete!' : ' · ' + step + ' of ' + gaps.length);
    $('mirrorHint').textContent = done ? fact : 'Tap the star’s twin on the ' + side + '. Stay in the same ' + (across ? 'row.' : 'column.');
    $('mirrorPosition').textContent = done ? '' : 'Star at ' + position(source);
    help.textContent = !done ? 'Hint' : count < pictures.length ? 'Next →' : 'Replay';
    grid.classList.toggle('horizontal', !across);
    for (const [i, cell] of cells.entries()) {
      const reflected = i > twin(i, side);
      const playable = side === 'left' ? !reflected : reflected;
      cell.disabled = done || blocks[i] !== '.' || !playable;
      cell.classList.toggle('source', i === source);
      cell.classList.toggle('reflected', reflected);
      cell.classList.remove('answer', 'matched');
      if (cell.dataset.material !== blocks[i]) {
        cell.dataset.material = blocks[i];
        cell.innerHTML = mirrorTile(blocks[i]);
      }
    }
    if (done) help.focus({ preventScroll: true });
  }

  function hint() {
    const side = pictures[level].side;
    const axis = side === 'bottom' ? Math.floor(target / 6) : target % 6;
    const distance = Math.ceil(Math.abs(axis - 2.5));
    $('mirrorHint').textContent = 'Count ' + distance + (distance === 1 ? ' tile' : ' tiles') + ' from the line on each side.';
    $('mirrorPosition').textContent = 'Twin at ' + position(target);
    cells[target].classList.add('answer');
  }

  function choose(i) {
    if (i !== target) return hint();
    const from = cells[twin(i, pictures[level].side)], to = cells[i];
    step++;
    sound(step === pictures[level].gaps.length ? 'win' : 'plop');
    draw();
    to.style.setProperty('--dx', from.offsetLeft - to.offsetLeft + 'px');
    to.style.setProperty('--dy', from.offsetTop - to.offsetTop + 'px');
    to.classList.add('matched');
  }

  function open() {
    if (!cells.length) {
      $('mirrorPip').innerHTML = turtle;
      for (let i = 0; i < 36; i++) {
        const cell = document.createElement('button');
        cell.setAttribute('aria-label', position(i));
        cell.onclick = () => choose(i);
        grid.append(cell);
        cells.push(cell);
      }
      draw();
    }
    book.showModal();
  }

  help.onclick = () => {
    if (target !== undefined) return hint();
    level = (level + 1) % pictures.length;
    step = 0;
    draw();
  };
  $('mirrorClose').onclick = () => book.close();
  return open;
}
