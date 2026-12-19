// Missions are optional stories woven from activities the explorer can already do.
// The scrapbook is the only saved state. There are no timers, lost rewards or
// messages to other players.
const activity = (label, title, hint, icon, item, place) => ({
  key: '✅ ' + label, title, hint, icon, item, place,
});
const lake = 'Brushy Creek Lake Park';
const school = 'Great Oaks Elementary School';

export const missions = [
  {
    id: 'ranger', title: 'Lake Ranger', icon: '🐢', color: 'teal',
    story: 'Help Pip learn who lives around the lake.',
    steps: [
      { group: 'bird', title: 'Spot a bird', hint: 'Use binoculars anywhere outside. Look near the lake for water birds.', icon: '🐦', item: 7 },
      { group: 'fish', title: 'Reel in a catch', hint: 'Stand near the water, cast your fishing line and tap Reel in! when a fish bites.', icon: '🎣', item: 2, place: lake },
      activity('Follow a fish', 'Follow a fish', 'Find the red diving bag at the end of the lake dock. Dive with empty hands and try the underwater actions.', '🐠', 0, lake),
    ],
  },
  {
    id: 'maker', title: 'Toy Lab', icon: '🎨', color: 'purple',
    story: 'Give four of your favorite backpack toys a spin.',
    steps: [
      activity('Draw with chalk', 'Draw with chalk', 'Make a chalk picture on land. Try walking across it to smudge the colors.', '🖍️', 8),
      activity('Jump rope', 'Jump rope', 'Find a clear spot on land and finish a set of skips.', '🪢', 13),
      activity('Throw the plane', 'Fly your plane', 'Throw your plane and watch it land. Try jumping as you throw!', '✈️', 14),
      activity('Do a yo-yo trick', 'Do a yo-yo trick', 'Try a trick on land and let the yo-yo return to your hand.', '🪀', 15),
    ],
  },
  {
    id: 'rider', title: 'Ride Rally', icon: '🛴', color: 'blue',
    story: 'Try three rides and make them do something cool.',
    steps: [
      activity('Ring the bell', 'Ring a bike bell', 'Ride a bike near Lake Park. Tap Bell to ring it.', '🚲', undefined, lake),
      activity('Bunny hop', 'Hop your scooter', 'Get on a scooter and tap Hop. Both wheels lift up!', '🛴', undefined, lake),
      activity('Splash your paddle', 'Splash your paddle', 'Get in a kayak near the lake and tap Splash to try a paddle trick.', '🛶', undefined, lake),
    ],
  },
  {
    id: 'helper', title: 'Good Neighbor', icon: '🌱', color: 'orange',
    story: 'Leave the neighborhood even nicer than you found it.',
    steps: [
      activity('Throw away litter', 'Tidy the park', 'With empty hands, walk up to a green bin beside a park path and tap Throw away litter.', '♻️', 0, lake),
      activity('Water the school garden', 'Water the school garden', 'Find the raised garden beds on the front lawn of Great Oaks Elementary. Use empty hands and tap Water the school garden.', '💧', 0, school),
      activity('Leave a book for a friend', 'Share a book', 'Find the little library in front of Great Oaks Elementary. Walk around it away from the school bus. With empty hands, tap Borrow a book, then Leave a book for a friend.', '📚', 0, school),
    ],
  },
];

export function missionProgress(journal, discoveries) {
  const has = key => Object.hasOwn(journal, key) && Number.isSafeInteger(journal[key]) && journal[key] > 0;
  return missions.map(mission => {
    const steps = mission.steps.map(step => ({
      ...step,
      done: step.group ? discoveries[step.group].some(has) : has(step.key),
    }));
    const count = steps.filter(step => step.done).length;
    return { ...mission, steps, count, earned: count === steps.length, next: steps.find(step => !step.done) };
  });
}

export function initMissions(game, discoveries, items, resetControls, equip, travel) {
  const $ = id => document.getElementById(id);
  const book = $('missionBook'), guide = $('missionGuide'), launcher = $('missionBtn');
  const list = $('missionList'), detail = $('missionDetail'), pin = $('missionPin');
  const cardFor = mission => list.querySelector(`[data-mission="${mission.id}"]`);
  let progress = missionProgress(game.journal, discoveries), selected = null, tracked = null;

  function element(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }

  function badge(mission) {
    const art = element('span', 'missionBadge', mission.icon);
    art.dataset.color = mission.color;
    art.setAttribute('aria-hidden', 'true');
    if (mission.earned) art.classList.add('earned');
    return art;
  }

  function bars(mission) {
    const strip = element('span', 'missionPips');
    strip.setAttribute('aria-hidden', 'true');
    for (const step of mission.steps) strip.append(element('i', step.done ? 'done' : ''));
    return strip;
  }

  function renderList() {
    const count = progress.filter(mission => mission.earned).length;
    launcher.textContent = `🏅 Missions ${count}/${missions.length}`;
    $('missionCount').textContent = `${count} of ${missions.length} badges earned`;
    for (const mission of progress) {
      let card = cardFor(mission);
      if (!card) {
        card = element('button', 'missionCard');
        card.dataset.mission = mission.id;
        card.onclick = () => show(mission.id);
        list.append(card);
      }
      card.dataset.color = mission.color;
      card.classList.toggle('done', mission.earned);
      card.replaceChildren(
        badge(mission),
        element('strong', '', mission.title),
        bars(mission),
        element('span', 'missionCardStatus', mission.earned ? '✓ Badge earned!' : `${mission.count} of ${mission.steps.length}`),
      );
      card.setAttribute('aria-label', `${mission.title}, ${mission.earned ? 'badge earned' : `${mission.count} of ${mission.steps.length} steps`}`);
    }
  }

  function leaveBook() {
    book.close();
    $('packMenu').hidden = true;
  }

  function renderDetail() {
    const mission = progress.find(entry => entry.id === selected);
    if (!mission) return;
    $('missionHero').replaceChildren(badge(mission));
    $('missionName').textContent = mission.title;
    $('missionStory').textContent = mission.earned ? 'Badge earned! Brilliant exploring.' : mission.story;
    $('missionStepCount').textContent = `${mission.count} of ${mission.steps.length} complete`;
    $('missionSteps').replaceChildren(...mission.steps.map(step => {
      const row = element('li', step.done ? 'done' : '');
      const mark = element('span', 'missionMark', step.done ? '✓' : step.icon);
      mark.setAttribute('aria-hidden', 'true');
      const words = element('div', 'missionWords');
      words.append(element('strong', '', step.title),
        element('p', '', step.done ? 'Complete!' : step.hint));
      const shortcuts = element('div', 'missionShortcuts');
      if (!step.done && step.item !== undefined) {
        const tool = element('button', '', step.item === 0 ? 'Free my hands' : items[step.item].icon + ' Use ' + items[step.item].label.toLowerCase());
        tool.onclick = () => { leaveBook(); equip(step.item); };
        shortcuts.append(tool);
      }
      if (!step.done && step.place) {
        const go = element('button', '', '📍 Go to ' + (step.place === school ? 'Great Oaks' : 'Lake Park'));
        go.onclick = () => { leaveBook(); travel(step.place); };
        shortcuts.append(go);
      }
      if (shortcuts.childElementCount) words.append(shortcuts);
      row.append(mark, words);
      return row;
    }));
    pin.hidden = mission.earned && tracked !== selected;
    pin.textContent = tracked === selected ? 'Stop following' : 'Follow mission';
  }

  function renderGuide() {
    const mission = progress.find(entry => entry.id === tracked);
    guide.hidden = !mission;
    if (!mission) return;
    $('missionGuideText').textContent = mission.earned ? `${mission.title}: Badge earned!` :
      `${mission.count}/${mission.steps.length} · ${mission.next.title}`;
    $('missionGuideIcon').textContent = mission.earned ? '🏅' : mission.icon;
    guide.setAttribute('aria-label', `Read ${mission.title} mission. ${$('missionGuideText').textContent}`);
  }

  function update() {
    const before = progress.find(entry => entry.id === tracked);
    progress = missionProgress(game.journal, discoveries);
    const after = progress.find(entry => entry.id === tracked);
    if (before && after?.earned && !before.earned) {
      game.toast(`🏅 ${after.title} badge earned!`);
    }
    renderList();
    if (book.open && selected) {
      const hadFocus = book.contains(document.activeElement);
      renderDetail();
      if (hadFocus && !book.contains(document.activeElement)) $('missionName').focus({ preventScroll: true });
    }
    renderGuide();
  }

  function show(id) {
    selected = id;
    list.hidden = !!id;
    detail.hidden = !id;
    $('missionIntro').hidden = !!id;
    $('missionBack').hidden = !id;
    if (id) renderDetail();
    $('missionScroll').scrollTop = 0;
    (id ? $('missionName') : list.querySelector('button')).focus({ preventScroll: true });
  }

  function open(id) {
    resetControls();
    update();
    book.showModal();
    show(id);
  }

  const onDiscovery = game.onDiscovery;
  game.onDiscovery = () => { onDiscovery?.(); update(); };
  launcher.onclick = () => open(null);
  launcher.onkeydown = e => { if (e.code === 'Space') e.stopPropagation(); };
  guide.onclick = () => open(tracked);
  guide.onkeydown = launcher.onkeydown;
  book.onkeydown = e => e.stopPropagation();
  $('missionClose').onclick = () => book.close();
  $('missionBack').onclick = () => show(null);
  pin.onclick = () => {
    tracked = tracked === selected ? null : selected;
    renderGuide();
    leaveBook();
    $('packBtn').focus({ preventScroll: true });
  };
  renderList();
}
