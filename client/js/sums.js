// Three small groups, from counting on one hand to filling a ten-frame.
export function duckPonds(random = Math.random) {
  return [4, 6, 9].map((min, i) => ({
    target: min + Math.floor(random() * (i === 1 ? 3 : 2)),
    start: 1 + i + Math.floor(random() * (2 + i)),
  }));
}

export function pondClue(target, count) {
  const n = Math.abs(target - count);
  if (!n) return 'Ready? Tap Check.';
  return count < target ? `Add ${n} more. Look for the rings.`
    : `Take away ${n}. Try the minus button.`;
}

export function initSums(resetControls, sound) {
  const $ = id => document.getElementById(id);
  const book = $('duckMath'), pond = $('duckGroup'), check = $('duckCheck');
  const plus = $('duckPlus'), minus = $('duckMinus'), clue = $('duckClue');
  const water = $('duckPond'), cells = [];
  for (let i = 0; i < 10; i++) {
    const duck = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    duck.setAttribute('x', 10 + i % 5 * 92);
    duck.setAttribute('y', i < 5 ? 54 : 128);
    pond.append(duck);
    cells.push(duck);
  }
  let rounds, index, count, solved, hint, credit;

  function paint() {
    const { start, target } = rounds[index];
    cells.forEach((cell, i) => {
      const ring = hint && i < target;
      cell.setAttribute('href', i < count ? '#duckling' : ring ? '#duckRing' : '#duckRipple');
      cell.style.color = i < start ? '#fffbee' : '#ffd137';
    });
    $('duckSum').textContent = `${start} + ${count - start} = ${count}`;
    const focused = document.activeElement;
    minus.disabled = solved || count === start;
    water.disabled = plus.disabled = solved || count === cells.length;
    if (focused === minus && minus.disabled) plus.focus();
    if ((focused === water || focused === plus) && plus.disabled) check.focus();
    if (solved) clue.textContent = index === rounds.length - 1 ? 'You solved all three ponds!' : 'All together!';
    else if (hint || count === cells.length) clue.textContent = pondClue(target, count);
    else clue.textContent = count === start ? 'Tap + or the pond to add a duckling.' : 'Count your group, then tap Check.';
  }

  function showRound() {
    const round = rounds[index];
    count = round.start;
    solved = hint = false;
    $('duckRound').textContent = `${index + 1} of ${rounds.length}`;
    $('duckGoal').textContent = `Make a group of ${round.target}.`;
    check.textContent = 'Check';
    paint();
    $('duckGoal').focus();
  }

  water.onclick = plus.onclick = () => { count++; paint(); sound('plop'); };
  minus.onclick = () => { count--; paint(); sound('pop'); };
  $('duckClose').onclick = () => book.close();
  check.onclick = () => {
    if (solved) {
      if (++index === rounds.length) book.close();
      else showRound();
      return;
    }
    solved = count === rounds[index].target;
    hint = !solved;
    paint();
    if (!solved) return;
    // The whiteboard has one scrapbook entry, even if all three rounds are played.
    if (index === 0) credit();
    else sound('win');
    check.textContent = index === rounds.length - 1 ? 'Done' : 'Next pond';
  };
  return onSolve => {
    resetControls();
    credit = onSolve;
    rounds = duckPonds();
    index = 0;
    book.showModal();
    showRound();
  };
}
