// The bird book: a field guide a child finds in a little nature box by Brushy Creek Lake.
// Every bird spotted with the binoculars gets a page with its picture and one fun fact.
// There are no blank pages to fill and no total to chase: the book only shows what you saw.
// The scrapbook is the only saved state ('📖 Bird book' once found), so birds spotted
// before the book was found are in it straight away.
import * as THREE from 'three';
import { Acc, C, box } from './geo.js';
import { CLOSE_UPS } from './birdlens.js';
import { illustrate } from './fieldcard.js';

export const BOOK_KEY = '📖 Bird book';
// x, z: the nature box on the lake shore, close to where a new explorer starts.
export const NATURE_BOX = { x: -110, z: 88, title: 'Bird book' };
const REACH = 2.8, SEE = 160;

// One fact per bird. Keys are the scrapbook names of binocular finds.
export const FACTS = {
  'Mockingbird': 'A mockingbird can copy the songs of lots of other birds.',
  'Northern Cardinal': 'A cardinal can crack open seeds with its strong, chunky bill.',
  'Blue Jay': 'Blue jays hide acorns. Some of them grow into oak trees!',
  'Carolina Chickadee': 'It sings its own name: chick-a-dee-dee-dee!',
  'Red-tailed Hawk': 'It circles high in the sky, looking for mice in the grass.',
  'Roadrunner': 'A roadrunner would rather run than fly. It is very fast on its feet!',
  'Scissor-tailed Flycatcher': 'Its long tail opens and shuts like scissors while it catches bugs in the air.',
  'Painted Bunting': 'The boy bird is blue, green and red, like a box of crayons.',
  'Barn Owl': 'A barn owl can find a mouse by sound alone.',
  'Mallard': 'A mallard tips its tail up to reach food underwater.',
  'Great Egret': 'A great egret is all white. It wades slowly to catch fish and frogs.',
  'Great Blue Heron': 'A heron can stand as still as a statue while it hunts fish.',
  'Belted Kingfisher': 'A kingfisher dives headfirst into the water to catch fish!',
  'Osprey': 'An osprey dives feet first into the water to grab a fish.',
  'Turtle on a Log': 'Not a bird! Turtles climb onto logs to warm up in the sun.',
};

// The pages for the birds already spotted, in the book's own order.
export function birdPages(journal) {
  return Object.keys(FACTS).filter(name => journal[name] > 0).map(name => ({ name, fact: FACTS[name], seen: journal[name] }));
}

function makeBox() {
  const a = new Acc(), wood = C(0x8a5a33), green = C(0x3f8f52), cream = C(0xfff4d6);
  box(a, 0, .55, 0, .14, 1.1, .14, 0, wood);                  // the post
  box(a, 0, 1.3, 0, .8, .55, .55, 0, green);                  // the box
  box(a, 0, 1.3, .29, .5, .32, .02, 0, cream);                // a little window with a book behind it
  box(a, 0, 1.64, 0, .95, .1, .7, 0, wood);                   // the lid
  const m = a.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.visible = false;
  return m;
}

export function initBirdBook({ game, scene, note, resetControls }) {
  const $ = id => document.getElementById(id);
  const me = game.me, book = $('birdBook'), pages = $('birdPages'), launcher = $('birdBtn');
  const crate = makeBox();
  crate.position.set(NATURE_BOX.x, 0, NATURE_BOX.z);
  crate.rotation.y = Math.PI / 2;
  scene.add(crate);
  let hinted = false;
  const has = () => game.journal[BOOK_KEY] > 0;

  const lens = $('birdLens'), print = $('birdPrint'), ask = $('birdAsk'), message = $('birdAnswer');
  const intro = $('birdIntro'), next = $('birdNext');
  function showPages() {
    lens.hidden = true;
    pages.hidden = intro.hidden = false;
  }

  function illustration(name) {
    const art = document.createElement('canvas');
    art.width = 400; art.height = 228;
    art.setAttribute('aria-hidden', 'true');
    illustrate(art.getContext('2d'), name);
    return art;
  }

  function look(list, index, opener, scroll = book.scrollTop) {
    const name = list[index].name, clue = CLOSE_UPS[name];
    pages.hidden = intro.hidden = true;
    lens.hidden = false;
    const picture = illustration(name);
    print.replaceChildren(picture);
    $('birdName').textContent = name;
    $('birdQuestion').textContent = clue.ask;
    message.textContent = 'Tap a circle on the picture.';
    next.hidden = list.length < 2;
    next.onclick = () => look(list, (index + 1) % list.length, opener, scroll);
    $('birdBack').onclick = () => {
      showPages();
      opener.focus({ preventScroll: true });
      book.scrollTop = scroll;
    };

    let found = false;
    for (const part of clue.parts) {
      const [label, x, y, diameter] = part, ring = document.createElement('button');
      ring.setAttribute('aria-label', label);
      ring.style.left = x / picture.width * 100 + '%';
      ring.style.top = y / picture.height * 100 + '%';
      if (diameter) ring.style.width = diameter / picture.width * 100 + '%';
      ring.onclick = () => {
        if (found) return;
        found = part === clue.answer;
        if (found) {
          ring.className = 'found';
          message.textContent = label + '! ' + clue.explain;
          for (const button of print.querySelectorAll('button')) {
            button.setAttribute('aria-disabled', 'true');
            button.tabIndex = -1;
          }
          game.sfx('win');
        } else {
          message.textContent = label + '. ' + clue.hint;
        }
      };
      print.append(ring);
    }
    ask.focus();
    book.scrollTop = 0;
  }

  function render() {
    const list = birdPages(game.journal);
    const playable = list.filter(({ name }) => CLOSE_UPS[name]);
    intro.textContent = list.length ? 'Every bird you spot with your binoculars gets a page.'
      : 'Your book is ready! Look with your binoculars to spot your first bird.';
    pages.replaceChildren(...list.map(entry => {
      const { name, fact } = entry;
      const page = document.createElement('figure'), words = document.createElement('figcaption');
      const title = document.createElement('strong'), text = document.createElement('p');
      title.textContent = name; text.textContent = fact;
      words.append(title, text);
      if (CLOSE_UPS[name]) {
        const button = document.createElement('button');
        button.textContent = 'Look closer';
        button.setAttribute('aria-label', 'Look closer at ' + name);
        button.onclick = () => look(playable, playable.indexOf(entry), button);
        words.append(button);
      }
      page.append(illustration(name), words);
      return page;
    }));
  }

  function open() {
    resetControls();
    showPages();
    render();
    if (!book.open) book.showModal();
    $('closeBirds').focus();
  }

  game.bookAction = () => {
    if (game.in || me.veh || me.ride || me.dive) return null;
    if (Math.hypot(me.x - NATURE_BOX.x, me.z - NATURE_BOX.z) > REACH) return null;
    return has() ? { label: 'Read the bird book', icon: '🪶', fn: open }
      : { label: 'Take the bird book', icon: '📖', hot: true, fn: () => { note(BOOK_KEY); game.toast('📖 A bird book! Birds you spot will go in it. It is in your backpack now.'); game.sfx('win'); open(); } };
  };

  const onDiscovery = game.onDiscovery;
  game.onDiscovery = () => {
    onDiscovery?.();
    // A first bird before the book: say once where the book is.
    if (!has() && !hinted && birdPages(game.journal).length) { hinted = true; setTimeout(() => game.toast('Tip: a bird book waits in a little nature box by Brushy Creek Lake.'), 2500); }
    // A binocular search can finish with the book open. Keep unrelated
    // discoveries (like entering a park) from replacing the focused page.
    launcher.hidden = !has();
    if (book.open && lens.hidden && pages.childElementCount !== birdPages(game.journal).length) render();
  };
  launcher.onclick = open;
  launcher.onkeydown = e => { if (e.code === 'Space') e.stopPropagation(); };
  book.onkeydown = e => e.stopPropagation();
  $('closeBirds').onclick = () => book.close();
  launcher.hidden = !has();

  return {
    update() { crate.visible = !game.in && Math.hypot(me.x - NATURE_BOX.x, me.z - NATURE_BOX.z) < SEE; },
  };
}
