import { birdArt } from './birdart.js';

// Each trio shares a habitat and a background. The field mark in a question
// should be visible on only one card, even without being able to see colour.
const creek = [
  { id: 'mallard', name: 'Mallard', description: 'A green head, white neck ring and wide yellow bill',
    question: 'Who has a bill shaped like a paddle?',
    hint: 'Look for a flat, wide beak on the water.',
    fact: 'A mallard tips its tail up to reach food underwater.' },
  { id: 'heron', name: 'Great Blue Heron', description: 'Long legs and a tall, curving neck',
    question: 'Whose neck curves like the letter S?',
    hint: 'Find the bird on long, skinny legs.',
    fact: 'A heron can stand still as a statue while it hunts fish.' },
  { id: 'kingfisher', name: 'Belted Kingfisher', description: 'Spiky head feathers, a pointed bill and a band across the chest',
    question: 'Who has a spiky hairdo and a pointy bill?',
    hint: 'Look for a dark belt across a white chest.',
    fact: 'A kingfisher dives headfirst to catch fish!' },
];
const woods = [
  { id: 'cardinal', name: 'Northern Cardinal', description: 'A red crest, black face mask and chunky orange bill',
    question: 'Who wears a mask around a chunky beak?',
    hint: 'Find a short, thick bill shaped like a triangle.',
    fact: 'A cardinal can crack open seeds with that strong bill.' },
  { id: 'jay', name: 'Blue Jay', description: 'A blue crest, a black necklace and a striped tail',
    question: 'Who has a tail with stripes?',
    hint: 'Look for a dark necklace below a white chin.',
    fact: 'Blue jays hide acorns. Some grow into oak trees!' },
  { id: 'owl', name: 'Barn Owl', description: 'A white, heart-shaped face and two big dark eyes',
    question: 'Who has a face shaped like a heart?',
    hint: 'Look for two big eyes facing you.',
    fact: 'A barn owl can find a mouse by sound alone.' },
];

function shuffled(cards, random) {
  const copy = cards.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function birdDeck(random = Math.random) {
  const rounds = [creek, woods].flatMap(group =>
    group.map(answer => ({ answer, choices: shuffled(group, random) })));
  return shuffled(rounds, random);
}

export function initBirdQuiz(resetControls, sound) {
  const $ = id => document.getElementById(id);
  const book = $('birdBook'), question = $('birdQuestion'), choices = $('birdChoices');
  const tip = $('birdTip'), action = $('birdAction');
  book.insertAdjacentHTML('afterbegin', birdArt);

  // Keep a round when the book closes. Only actual sightings belong in the scrapbook.
  let deck, index = 0;

  function hint() {
    tip.textContent = deck[index].answer.hint;
    action.hidden = true;
    choices.querySelector('button:enabled').focus();
  }

  function advance() {
    index++;
    if (index === deck.length) { deck = birdDeck(); index = 0; }
    showRound();
    question.focus();
  }

  function pick(card, bird) {
    if (bird !== deck[index].answer) {
      card.disabled = true;
      hint();
      return;
    }
    for (const b of choices.children) b.disabled = true;
    card.classList.add('spotted');
    const last = index === deck.length - 1;
    tip.textContent = last ? `All ${deck.length} spotted! ${bird.fact}` : `Yes! ${bird.fact}`;
    action.textContent = last ? 'Play again' : 'Next →';
    action.hidden = false;
    action.onclick = advance;
    action.focus();
    sound(last ? 'win' : 'chirp');
  }

  function showRound() {
    const { answer, choices: birds } = deck[index];
    $('birdRound').textContent = `${index + 1} of ${deck.length}`;
    question.textContent = answer.question;
    tip.textContent = 'Pick a picture.';
    action.textContent = 'Hint';
    action.hidden = false;
    action.onclick = hint;
    choices.replaceChildren();
    for (const bird of birds) {
      const card = $('birdCard').content.firstElementChild.cloneNode(true);
      card.querySelector('use').setAttribute('href', `#bca-bird-${bird.id}`);
      card.querySelector('span').textContent = bird.name;
      card.setAttribute('aria-label', `${bird.name}. ${bird.description}.`);
      card.onclick = () => pick(card, bird);
      choices.append(card);
    }
  }

  $('birdQuiz').onclick = () => {
    resetControls();
    if (!deck) { deck = birdDeck(); showRound(); }
    book.showModal();
    question.focus();
  };
  $('closeBirds').onclick = () => book.close();
  $('birdQuiz').onkeydown = e => { if (e.code === 'Space') e.stopPropagation(); };
  book.onkeydown = e => e.stopPropagation(); // Keep map and movement shortcuts out of the quiz.
}
