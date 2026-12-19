// A little independent tabletop world. Only a 5 × 5 grid of block codes and
// three earned stars belong in this browser. No player or world state is sent.
import { landscape, tileArt, toolArt, turtle, stars } from './builderart.js';
import { initMirror } from './mirror.js';

const size = 5, cells = size * size, start = 10, finish = 14;
const tools = { w: 'Wood', s: 'Stone', g: 'Grass', f: 'Flower', '-': 'Remove' };
const creek = i => i % size !== 0 && i % size !== size - 1;
const fixed = i => i === start || i === finish;
const height = (board, i) => board[i].length + (creek(i) ? 0 : 1);
const empty = () => Array(cells).fill('');

function neighbors(i) {
  const result = [];
  if (i % size) result.push(i - 1);
  if (i % size < size - 1) result.push(i + 1);
  if (i >= size) result.push(i - size);
  if (i < cells - size) result.push(i + size);
  return result;
}

// Pip can walk around a bend, but can't jump over a gap or up a cliff.
export function crossing(board) {
  const queue = [start], previous = new Map([[start, null]]);
  for (const here of queue) {
    if (here === finish) {
      const path = [];
      for (let i = here; i !== null; i = previous.get(i)) path.push(i);
      return path.reverse();
    }
    for (const next of neighbors(here)) {
      if (previous.has(next) || !height(board, next)) continue;
      if (Math.abs(height(board, next) - height(board, here)) > 1) continue;
      previous.set(next, here);
      queue.push(next);
    }
  }
  return [];
}

export function evaluateBoard(board) {
  const route = crossing(board);
  const flowers = i => board[i].endsWith('f');
  const bed = board.some((_, i) => flowers(i) && neighbors(i).filter(flowers).length >= 2);
  // Look in both directions along either axis from the middle step.
  const stairs = board.some((stack, i) => stack.length === 2 && creek(i) &&
    [1, -1, size, -size].some(d => creek(i - d) && creek(i + d) &&
      board[i - d]?.length === 1 && board[i + d]?.length === 3));
  return { route, goals: [route.length > 0, stairs, bed] };
}

export function editStack(board, i, tool) {
  if (!Number.isInteger(i) || i < 0 || i >= cells || fixed(i) || typeof tool !== 'string' || !Object.hasOwn(tools, tool)) return board;
  const stack = board[i], remove = tool === '-';
  if (remove ? !stack : stack.length >= 3) return board;
  const next = board.slice();
  next[i] = remove ? stack.slice(0, -1) : stack + tool;
  return next;
}

export function loadCreek(storage = () => localStorage) {
  const key = 'bca_creek_v1';
  let canSave = true, board = empty(), earned = 0;
  try {
    const raw = storage().getItem(key);
    if (raw !== null) {
      const saved = raw.length <= 200 && JSON.parse(raw);
      if (Array.isArray(saved.board) && saved.board.length === cells &&
          saved.board.every((s, i) => typeof s === 'string' && /^[wsgf]{0,3}$/.test(s) && (!fixed(i) || !s)) &&
          Number.isInteger(saved.earned) && saved.earned >= 0 && saved.earned <= 7) {
        board = saved.board;
        earned = saved.earned;
      } else canSave = false;
    }
  } catch { canSave = false; }
  return {
    board, earned,
    get canSave() { return canSave; },
    save() {
      if (!canSave) return;
      try { storage().setItem(key, JSON.stringify({ board: this.board, earned: this.earned })); }
      catch { canSave = false; }
    }
  };
}

const ideas = [
  ['A bridge for Pip', 'Tap water tiles to link the turtle to the flag.', 'Pip made it across!'],
  ['Creek stairs', 'On water, stack 1, 2 and 3 blocks in a line.', 'Three steps up!'],
  ['Flower patch', 'Put flowers on three tiles that touch at the sides.', 'A garden in bloom!'],
  ['Free build', 'Try mixing blocks. Stack up to three on each tile.']
];

export function initBuilder(resetControls, sound) {
  const $ = id => document.getElementById(id), book = $('buildBook'), board = $('buildBoard');
  const ns = board.namespaceURI, tiles = [], history = [], reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let state, result, selected = 'w', flat = false, idea = 0, cursor = 12, confirming = false, walk = 0;

  function status(message) {
    // Stars are keepsakes. A cleared board should still explain how to play again.
    const [title, hint, success] = ideas[idea], done = result.goals[idea];
    const tall = idea === 0 && state.board.some(stack => stack.length > 1);
    const tip = tall ? 'Pip climbs one step at a time. No diagonal jumps.' : hint;
    $('buildTask').textContent = done ? success : title;
    $('buildHint').textContent = message || (done ? 'Star earned! Keep building or try the next idea.' : tip);
    $('buildStars').innerHTML = stars(state.earned);
    $('buildStars').setAttribute('aria-label', [1, 2, 4].filter(bit => state.earned & bit).length + ' of 3 stars');
    $('buildOffline').hidden = state.canSave;
    $('clearBuild').textContent = confirming ? 'Clear now?' : 'Clear';
    $('clearBuild').disabled = !state.board.some(Boolean);
    $('undoBuild').disabled = !history.length;
    $('viewBuild').textContent = flat ? '3D view' : 'Top view';
  }

  function point(i) {
    const x = i % size, y = Math.floor(i / size);
    return flat ? [104 + x * 78, 55 + y * 78] : [260 + (x - y) * 48, 102 + (x + y) * 30 - (height(state.board, i) - 1) * 23];
  }

  function placePip([x, y]) {
    $('buildPip').setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  }

  function cross(path) {
    if (reduced.matches) return placePip(point(finish));
    const begin = performance.now(), steps = Math.min(290, 2000 / path.length);
    function hop(now) {
      const t = Math.max(0, (now - begin) / steps), i = Math.floor(t), f = t - i;
      if (i >= path.length - 1) return placePip(point(finish));
      const [x, y] = point(path[i]), [tx, ty] = point(path[i + 1]);
      placePip([x + (tx - x) * f, y + (ty - y) * f - Math.sin(Math.PI * f) * 15]);
      walk = requestAnimationFrame(hop);
    }
    walk = requestAnimationFrame(hop);
  }

  function draw(changed = -1, celebrate = false) {
    cancelAnimationFrame(walk);
    for (let i = 0; i < cells; i++) {
      if (changed !== -1 && i !== changed) continue;
      const cell = tiles[i], stack = state.board[i];
      const [x, y] = point(i);
      cell.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      const label = i === start ? 'Turtle bank' : i === finish ? 'Flag' : stack ? tools[stack.at(-1)] + ', ' + stack.length + ' high' : creek(i) ? 'Water' : 'Meadow';
      cell.setAttribute('aria-label', 'Row ' + (1 + Math.floor(i / size)) + ', column ' + (1 + i % size) + '. ' + label);
      cell.innerHTML = tileArt(i, stack, creek(i), flat, changed === i && !reduced.matches);
    }
    const { route } = result;
    placePip(point(route.length && !celebrate ? finish : start));
    if (route.length && celebrate) cross(route);
    status();
  }

  function change(next, i) {
    confirming = false;
    const hadRoute = result.route.length > 0;
    history.push(state.board);
    if (history.length > 40) history.shift();
    state.board = next;
    result = evaluateBoard(next);
    const starsBefore = state.earned;
    result.goals.forEach((complete, j) => { if (complete) state.earned |= 1 << j; });
    state.save();
    sound(starsBefore !== state.earned ? 'win' : selected === '-' ? 'blip' : 'plop');
    draw(i, !hadRoute);
  }

  function build(i) {
    const next = editStack(state.board, i, selected);
    confirming = false;
    if (next === state.board) {
      if (fixed(i)) return status('Keep the turtle and flag spaces free.');
      return status(selected === '-' ? 'Tap a block you built to remove it.' : 'Three high! Top view helps you reach hidden tiles.');
    }
    change(next, i);
  }

  function focus(i) {
    tiles[cursor].setAttribute('tabindex', -1);
    cursor = i;
    tiles[i].setAttribute('tabindex', 0);
    tiles[i].focus({ preventScroll: true });
  }

  function setup() {
    state = loadCreek();
    result = evaluateBoard(state.board);
    idea = ideas.findIndex((_, j) => !(state.earned & (1 << j)));
    board.innerHTML = landscape;
    // Paint distant columns first so the near faces cover them correctly.
    const depth = i => i % size + Math.floor(i / size);
    const order = state.board.map((_, i) => i).sort((a, b) => depth(a) - depth(b));
    for (const i of order) {
      const cell = document.createElementNS(ns, 'g');
      cell.dataset.cell = i;
      cell.setAttribute('role', 'button');
      cell.setAttribute('tabindex', i === cursor ? 0 : -1);
      cell.onclick = () => { focus(i); build(i); };
      cell.onkeydown = e => {
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -size, ArrowDown: size }[e.key];
        if (offset && neighbors(i).includes(i + offset)) focus(i + offset);
        else if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) build(i);
        else if (!offset) return;
        e.preventDefault();
      };
      tiles[i] = cell;
      board.append(cell);
    }
    const pip = document.createElementNS(ns, 'g');
    pip.id = 'buildPip';
    pip.setAttribute('pointer-events', 'none');
    pip.setAttribute('aria-hidden', 'true');
    pip.innerHTML = turtle;
    board.append(pip);

    for (const [code, label] of Object.entries(tools)) {
      const button = document.createElement('button');
      button.innerHTML = toolArt(code);
      button.append(label);
      button.dataset.block = code;
      button.setAttribute('aria-pressed', code === selected);
      button.onclick = () => {
        selected = code;
        for (const tool of $('buildTools').children) tool.setAttribute('aria-pressed', tool === button);
        confirming = false;
        status(code === '-' ? 'Tap a stack to take off its top block.' : '');
      };
      $('buildTools').append(button);
    }
  }

  const openMirror = initMirror(sound);
  $('mirrorStart').onclick = () => { confirming = false; status(); openMirror(); };
  $('creekBuilder').onclick = () => {
    resetControls();
    if (!state) setup();
    confirming = false;
    draw();
    book.showModal();
  };
  $('creekBuilder').onkeydown = e => { if (e.code === 'Space') e.stopPropagation(); };
  $('closeBuild').onclick = () => book.close();
  book.onclose = () => { cancelAnimationFrame(walk); $('creekBuilder').focus({ preventScroll: true }); };
  book.onkeydown = e => e.stopPropagation();
  $('nextBuild').onclick = () => { idea = (idea + 1) % ideas.length; confirming = false; status(); };
  $('viewBuild').onclick = () => { flat = !flat; confirming = false; draw(); };
  $('undoBuild').onclick = () => {
    state.board = history.pop();
    result = evaluateBoard(state.board);
    confirming = false;
    state.save();
    sound('blip');
    draw();
  };
  $('clearBuild').onclick = () => {
    if (confirming) return change(empty());
    confirming = true;
    status('Clear your blocks? Your stars will stay.');
  };
}
