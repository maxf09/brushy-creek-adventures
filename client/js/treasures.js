// Small enamel charms for the pocket (called pins in the code). A charm is a view of an existing scrapbook
// entry, so old explorers get credit too and there is nothing extra to save.
import { initPatches } from './patches.js';
import { trailBook } from './trails.js';

const pins = [
  { kind: 'dig', name: 'Sunstone', label: 'Dig', item: 3,
    clue: 'Stand on grass and tap “Dig” with your shovel.',
    story: 'A tiny sunset trapped in a stone!',
    art: '<path fill="#ff943b" d="M6 25 18 11h28l12 14-26 30Z"/><path fill="#ffe472" d="m6 25 26 30-11-30 11-14 11 14-11 30 26-30Z"/><path d="M7 25h50" fill="none"/><path stroke="white" d="m15 21 5-6h5"/>' },
  { kind: 'bug', name: 'Flutter charm', label: 'Catch bugs', item: 6,
    clue: 'Take your bug net to the grass. Tap “Catch a bug”.',
    story: 'The bug flew free. Its tiny wings inspired this charm.',
    art: '<path fill="#f188bc" d="M32 30C22 5 1 4 7 23q2 8 10 10C1 51 25 61 32 39c7 22 31 12 15-6q8-2 10-10C63 4 42 5 32 30Z"/><path fill="#ffe76b" d="m32 29-11-9-3 5Zm0 0 11-9 3 5Z"/><path fill="none" d="m27 12 5 11 5-11M32 34l-12 7m12-7 12 7"/><rect fill="#7459a3" x="29" y="22" width="6" height="21" rx="3"/>' },
  { kind: 'bird', name: 'Sky plume', label: 'Spot birds', item: 7,
    clue: 'Use your binoculars. Tap “Look for birds” anywhere outside.',
    story: 'This feather changes colour with the sky.',
    art: '<path fill="#51d9ef" d="M14 49Q7 14 54 7q4 11-2 22l-12 4 8 2-7 8-14 1 6 4q-8 4-19 1Z"/><path fill="#478edc" d="m14 49 31-32-5 16 8 2-7 8-14 1 6 4q-8 4-19 1Z"/><path fill="none" d="m8 56 37-39"/><path stroke="white" d="m21 30 7-8"/>' },
  { kind: 'fish', name: 'River pearl', label: 'Go fishing', item: 2,
    clue: 'By the lake, tap “Cast line”. When the button lights up, tap “Reel in!”',
    story: 'A smooth pearl with a little ripple inside.',
    art: '<path fill="#b994fb" d="M11 40Q1 27 12 22q0-11 12-10 8-10 16 0 12-1 12 10 11 5 1 18L39 51H25Z"/><path fill="none" d="m12 22 20 23-8-33m28 10L32 45l8-33"/><circle fill="#efffff" cx="32" cy="34" r="12"/><path stroke="#60c7da" fill="none" d="M26 34q2-6 8-6"/><path fill="#ecb3ff" d="M8 38q24 12 48 0-2 19-24 19T8 38Z"/>' },
  { kind: 'place', name: 'Compass', label: 'Explore', item: null,
    clue: 'Find 3 different places. Tap a place on the map to visit it.',
    story: 'The needle points to your next adventure.',
    art: '<circle fill="#faba48" cx="32" cy="10" r="7"/><circle fill="#ffcf58" cx="32" cy="35" r="24"/><circle fill="#ecfeff" cx="32" cy="35" r="18"/><path fill="#e95a41" d="m20 47 7-17 17-7-7 17Z"/><path fill="#45c4c7" d="m20 47 7-17 10 10Z"/>' },
  { kind: 'dive', name: 'Lake coin', label: 'Dive', item: 0,
    clue: 'Get the red diving bag at the end of the lake dock. Swim out, tap “Dive”, then “Look for treasure” with empty hands.',
    story: 'A copy of the coin you left for the next diver.',
    art: '<ellipse fill="#e58a2d" cx="32" cy="35" rx="24" ry="23"/><circle fill="#ffcf47" cx="32" cy="30" r="24"/><circle fill="#ffa939" cx="32" cy="30" r="18"/><path fill="#fff5ac" d="m32 16 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z"/>' },
];

export function treasureProgress(journal, groups) {
  const keys = Object.keys(journal).filter(k => journal[k] > 0);
  const places = keys.filter(k => k.startsWith('📍 '));
  return pins.map(pin => {
    if (pin.kind === 'place') return { ...pin, found: places.length >= 3, clue: `${places.length} of 3 found. ${pin.clue}` };
    if (pin.kind === 'dive') return { ...pin, found: keys.includes('✅ Look for treasure') };
    const first = keys.find(k => groups[pin.kind].includes(k));
    return { ...pin, found: !!first, story: `${pin.story} First find: ${first}.` };
  });
}

export function initTreasures(game, groups, items, equip, openMap) {
  const $ = id => document.getElementById(id);
  const dialog = $('treasures'), buttons = $('charms'), action = $('tryClue');
  let progress = treasureProgress(game.journal, groups);
  // The path at the start is paved, but binoculars work there straight away.
  let selected = pins.findIndex(p => p.kind === 'bird');
  const count = () => progress.filter(p => p.found).length;
  function show(i) {
    selected = i;
    const pin = progress[i];
    for (const b of buttons.children) b.setAttribute('aria-pressed', b === buttons.children[i]);
    $('clueTitle').textContent = pin.found ? pin.name : 'Your clue';
    $('clueText').textContent = pin.found ? pin.story : pin.clue;
    action.textContent = pin.found ? 'Back to backpack' : pin.item === null ? 'Open map' : pin.item === 0 ? 'Free my hands' : 'Use ' + items[pin.item].label.toLowerCase();
  }
  for (const [i, pin] of pins.entries()) {
    const b = document.createElement('button');
    b.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#233959" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${pin.art}</svg><span></span>`;
    b.onclick = () => { show(i); game.sfx('blip'); };
    buttons.append(b);
  }
  const updatePatches = initPatches(game, i => {
    show(i);
    buttons.children[i].focus();
    action.scrollIntoView({ block: 'nearest' });
  });
  function update() {
    updatePatches(progress);
    const won = trailBook(game.journal);
    $('prizes').replaceChildren(...(won.prizes.length ? won.prizes.map(t => {
      const tile = document.createElement('div'), icon = document.createElement('b'), name = document.createElement('strong'), story = document.createElement('p');
      icon.textContent = t.icon; name.textContent = t.name; story.textContent = t.story;
      tile.append(icon, name, story);
      return tile;
    }) : [Object.assign(document.createElement('p'), { textContent: 'Find a treasure chest out in the world and solve its hunt. The prize goes here.' })]));
    $('treasureCount').textContent = count() === pins.length ? 'You found every charm!' : 'Tap a mystery charm for a clue.';
    progress.forEach((p, i) => {
      const b = buttons.children[i];
      b.classList.toggle('found', p.found);
      b.lastElementChild.textContent = p.found ? p.name : p.label;
      b.setAttribute('aria-label', p.found ? p.name + ', found' : p.label + ', get a clue');
    });
    show(selected);
  }
  update();
  game.onDiscovery = () => {
    const next = treasureProgress(game.journal, groups);
    const won = next.findIndex((p, i) => p.found && !progress[i].found);
    progress = next;
    if (won >= 0) {
      if (!dialog.open) selected = won;
      game.toast(`✨ ${progress[won].name} charm added to your pocket!`);
    }
    update();
  };
  $('pocket').onclick = () => { dialog.showModal(); buttons.children[selected].focus(); };
  $('backToPack').onclick = () => dialog.close();
  dialog.onkeydown = e => e.stopPropagation(); // Let Space press a pin without jumping.
  action.onclick = () => {
    const pin = progress[selected];
    dialog.close();
    if (pin.found) return;
    if (pin.item === null) openMap();
    else equip(pin.item);
  };
}
