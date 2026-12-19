// Patch recipes only read the six pins. The choice of patch on the pocket
// belongs to this play session, even when storage is unavailable.
const patterns = [
  {
    name: 'Glow wings', needs: ['bird', 'bug'],
    rim: '#964077', field: '#413677', thread: '#ffdb9c',
    edge: 'M80 6Q96 0 109 14Q135 12 139 37Q159 54 149 75Q158 97 137 111Q131 134 107 132Q86 150 66 139Q42 145 30 124Q5 118 9 91Q-3 70 12 53Q10 30 34 23Q49 2 66 9Q73 5 80 6Z',
    picture: `
      <path fill="#ff8cb7" d="M78 77C68 43 25 25 27 49Q28 76 53 82C33 99 54 126 77 95L80 81Z"/>
      <path fill="#fc629b" d="M82 77C92 43 135 25 133 49Q132 76 107 82C127 99 106 126 83 95L80 81Z"/>
      <path fill="#ffda66" d="M69 73Q35 67 37 50Q56 53 69 73M91 73Q125 67 123 50Q104 53 91 73"/>
      <path fill="#72e5da" d="M69 88Q48 87 56 104Q66 101 69 88M91 88Q112 87 104 104Q94 101 91 88"/>
      <path fill="none" stroke="#ffe9a6" stroke-width="3" d="M80 68Q78 51 66 48M80 68Q82 51 94 48"/>
      <rect fill="#fff1ac" x="75" y="60" width="10" height="41" rx="5"/>
      <path fill="#fff4ae" d="M80 20L84 30L94 34L84 38L80 48L76 38L66 34L76 30ZM39 88L46 95L39 102L32 95ZM121 88L128 95L121 102L114 95Z"/>
      <path fill="#79e2d5" d="M51 118Q78 101 109 118Q79 111 51 118"/> `,
  },
  {
    name: 'Sun trail', needs: ['dig', 'place'],
    rim: '#873b32', field: '#ff9658', thread: '#ffe4a4',
    edge: 'M70 8Q80 3 90 8L136 29Q146 34 146 45V105Q146 115 137 119L90 140Q80 145 70 140L23 119Q14 115 14 105V45Q14 34 24 29Z',
    picture: `
      <circle fill="#ffe181" cx="79" cy="57" r="26"/>
      <path stroke="#fff4b6" stroke-width="4" d="M79 22V27M48 32L53 37M105 37L110 32M39 52H45M113 52H119"/>
      <path fill="#466a79" d="M24 84L54 44L83 81L104 52L136 89V107L80 132L24 107Z"/>
      <path fill="#fff4d5" d="M38 65L54 44L70 65L56 60L51 66L46 61ZM92 69L104 52L117 68L105 64L101 69L97 65Z"/>
      <path fill="#164d51" d="M24 84Q48 73 80 89Q103 75 136 87V107L80 132L24 107Z"/>
      <path fill="#49a573" d="M24 97Q61 79 98 101Q112 108 136 96V107L80 132L24 107Z"/>
      <path fill="#fff1bd" d="M77 88Q95 92 77 99Q66 104 86 108Q108 113 98 124L80 132Q95 119 71 113Q50 104 71 97Q86 92 77 88"/>
      <path fill="#153f40" d="M34 97L44 79L54 97H48L56 107H32L40 97ZM109 96L118 78L127 96H122L129 106H107L114 96Z"/> `,
  },
  {
    name: 'Pearl cove', needs: ['fish', 'dive'],
    rim: '#155568', field: '#14989e', thread: '#adf4e3',
    edge: 'M80 5Q106 21 141 20Q153 20 151 34L145 79Q141 120 80 144Q19 120 15 79L9 34Q7 20 19 20Q54 21 80 5Z',
    picture: `
      <path fill="#19587b" d="M22 59Q38 49 56 58T90 58T124 58L138 65Q135 111 80 132Q26 110 22 59Z"/>
      <path fill="#ffabbf" d="M78 100Q46 90 43 71Q40 58 51 55Q54 42 67 45Q80 31 93 45Q106 42 109 55Q120 58 117 71Q114 90 82 100Z"/>
      <path stroke="#c74982" stroke-width="3" fill="none" d="M51 55L73 89L67 45M109 55L87 89L93 45"/>
      <circle fill="#fff9d6" stroke="#ffda65" stroke-width="4" cx="80" cy="80" r="17"/>
      <path fill="none" stroke="white" stroke-width="6" d="M73 75Q76 70 81 71"/>
      <path fill="#fc779c" d="M41 84Q80 103 119 84Q116 109 80 111Q44 109 41 84Z"/>
      <path stroke="#7ff2d5" stroke-width="3" fill="none" d="M62 117Q70 112 80 117T98 117"/>
      <path fill="#ffe78d" d="M121 31L124 40L133 43L124 46L121 55L118 46L109 43L118 40Z"/>
      <circle fill="#b1f6e4" cx="39" cy="42" r="6"/><circle fill="#b1f6e4" cx="33" cy="56" r="3"/> `,
  },
];

export function patchRecipes(pins) {
  return patterns.map(({ name, needs }) => {
    const parts = needs.map(kind => pins.find(pin => pin.kind === kind));
    return { name, parts, ready: parts.every(pin => pin?.found) };
  });
}

// Only the fixed artwork above is parsed as SVG. Scrapbook text never enters it.
function patchArt({ rim, field, edge, thread, picture }) {
  return `<svg viewBox="0 0 160 150" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
    <path fill="${field}" d="${edge}"/>
    ${picture}
    <path fill="none" stroke="${rim}" stroke-width="10" d="${edge}"/>
    <path class="stitches" fill="none" stroke="${thread}" stroke-width="2.5" stroke-dasharray="5 6" d="${edge}"/>
  </svg>`;
}

export function initPatches(game, showClue) {
  const $ = id => document.getElementById(id);
  const dialog = $('patchBook'), patternsBox = $('patchPatterns'), stitch = $('stitchPatch');
  const pinsBox = $('patchPins'), preview = $('patchPreview'), hint = $('patchHint');
  const slots = pinsBox.querySelectorAll('button');
  const icons = $('charms').querySelectorAll('button svg');
  let pins, recipes, selected = -1;
  const art = patterns.map(patchArt);
  $('pocketPatch').innerHTML = `<svg viewBox="0 0 48 44" aria-hidden="true">
    <path fill="#194f5c" d="M24 1L44 12V32L24 43L4 32V12Z"/>
    <path stroke="#b6f3d6" stroke-width="1.5" stroke-dasharray="4 3" fill="none" d="M24 5L40 14V30L24 39L8 30V14Z"/>
    <path fill="#ffd057" d="M24 10L27 19L36 22L27 25L24 34L21 25L12 22L21 19Z"/>
  </svg>`;

  const cards = patterns.map((pattern, i) => {
    const card = document.createElement('button');
    card.innerHTML = art[i] + '<strong></strong><span></span>';
    card.querySelector('strong').textContent = pattern.name;
    card.onclick = () => { selected = i; show(); game.sfx('blip'); };
    patternsBox.append(card);
    return card;
  });

  function clue(pin) {
    dialog.close();
    showClue(pins.indexOf(pin));
  }

  function show(reveal = false) {
    const { parts, name, ready } = recipes[selected];
    cards.forEach((card, i) => card.setAttribute('aria-pressed', i === selected));
    pinsBox.hidden = reveal;
    preview.hidden = !reveal;
    if (reveal) {
      preview.innerHTML = art[selected];
      hint.textContent = `You made ${name}! Pin it for this game.`;
      stitch.textContent = 'Pin to pocket';
      return;
    }
    parts.forEach((pin, i) => {
      const button = slots[i];
      const icon = icons[pins.indexOf(pin)].cloneNode(true);
      const title = document.createElement('strong'), state = document.createElement('span');
      title.textContent = pin.name;
      state.textContent = pin.found ? '✓ Found' : 'Get clue';
      button.classList.toggle('found', pin.found);
      button.replaceChildren(icon, title, state);
      button.onclick = () => clue(pin);
    });
    hint.textContent = ready ? 'Both charms are here!' : 'Choose a missing charm for a clue.';
    stitch.textContent = ready ? 'Stitch ' + name : 'Find ' + parts.find(pin => !pin.found).name;
  }

  stitch.onclick = () => {
    const recipe = recipes[selected];
    if (!recipe.ready) return clue(recipe.parts.find(pin => !pin.found));
    if (preview.hidden) {
      show(true);
      game.sfx('win');
    } else {
      $('pocketPatch').innerHTML = art[selected];
      $('pocketPatch').setAttribute('role', 'img');
      $('pocketPatch').setAttribute('aria-label', 'Wearing ' + recipe.name);
      dialog.close();
      game.sfx('pop');
    }
  };

  $('makePatches').onclick = () => {
    if (selected < 0) selected = Math.max(0, recipes.findIndex(r => r.ready));
    show();
    dialog.showModal();
    cards[selected].focus();
  };
  $('closePatches').onclick = () => dialog.close();
  dialog.onkeydown = e => e.stopPropagation();

  return progress => {
    pins = progress;
    recipes = patchRecipes(pins);
    const count = recipes.filter(r => r.ready).length;
    $('patchReady').textContent = count ? count + ' ready' : '3 patterns';
    cards.forEach((card, i) => {
      const { parts, ready } = recipes[i];
      const state = ready ? 'Ready' : parts.filter(pin => pin.found).length + ' of 2';
      card.lastElementChild.textContent = state;
      card.setAttribute('aria-label', recipes[i].name + ', ' + state);
    });
    if (dialog.open) show(!preview.hidden);
  };
}
