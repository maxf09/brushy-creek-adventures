// The screen inside the self-driving Cybercab: pick a place, play a mini game, music and lights.
// Parents: to add a mini game, write a function like stars() below and add it to GAMES.
import { G, cabGo, cabStop, cabInfo, cabThing } from './game.js';

const TUNES = [['do', 'mi', 'sol', 'mi', 'do', 'mi', 'sol', 'la'], ['sol', 'sol', 'la', 'sol', 'mi', 'do', 're', 'mi'], ['la', 'sol', 'mi', 're', 'do', 're', 'mi', 'sol']];
const GLOW = [0x7fd8ff, 0xff7ab8, 0x8aff8a, 0xffd23f, 0xb79bff, 0xffffff];
export function initCab({ W, places, getPin }) {
  const el = document.getElementById('cab'), joy = document.getElementById('joy'); let timers = [], view = 'home', tune = 0, glow = 0, tick = 0;
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; }, clear = () => { timers.forEach(clearTimeout); timers = []; };
  const mk = (tag, cls, text, on) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; if (on) e.onclick = on; return e; };
  const frame = (title, back) => { clear(); el.textContent = ''; el.append(mk('h2', '', title)); const st = mk('div', 'st'); el.append(st); const body = mk('div'); el.append(body); if (back) el.append(mk('button', 'back', '‹ Back', () => show('home'))); return { st, body }; };
  const dests = () => { const list = [['🌊 The lake', W.spawn.x, W.spawn.z, 'the lake']]; const pin = getPin(); if (pin) list.unshift(['📍 My map pin', pin.x, pin.z, 'your pin']);
    for (const n of places) { const l = W.labels.find(v => v.n === n); if (!l) continue; const d = W.doors.get(n); list.push([n, d ? d[0] : l.x, d ? d[1] : l.z, n]); } return list; };
  const go = d => { if (cabGo(d[1], d[2], d[3])) { G.sfx('blip'); G.toast(`Buckle up! Driving to ${d[3]}.`); show('home'); } };
  const status = st => { const a = cabInfo(); st.textContent = a ? `Driving to ${a.name} · ${Math.max(0, Math.round(a.left / 10) * 10)} m to go` : 'No steering wheel. Just tell me where to go!'; return !!a; };

  const VIEWS = {
    home() { const { st, body } = frame('Cybercab'); const g = mk('div', 'g'); body.append(g); let was = status(st);
      g.append(mk('button', 'go', '🗺 Take me to…', () => show('places')), mk('button', '', '🎮 Mini games', () => show('games')),
        mk('button', '', '🎵 Music', () => { const t = TUNES[tune++ % TUNES.length]; t.forEach((n, i) => later(() => G.sfx(n), i * 230)); cabThing(4); }),
        mk('button', '', '🌈 Lights', () => { const m = G.me.vehModel && G.me.vehModel.userData.glow; if (m) m.material.color.setHex(GLOW[++glow % GLOW.length]); G.sfx('pop'); cabThing(5); }));
      const stop = mk('button', 'wide', '⏹ Stop here', () => { cabStop(); G.toast('The cab pulls over.'); show('home'); }); stop.hidden = !was; g.append(stop);
      tick = setInterval(() => { const on = status(st); if (on !== was) { was = on; stop.hidden = !on; } }, 500); },
    places() { const { body } = frame('Take me to…', true); const l = mk('div', 'rows'); body.append(l); const all = dests();
      l.append(mk('button', 'go', '🎲 Surprise me', () => go(all[1 + Math.floor(Math.random() * (all.length - 1))]))); for (const d of all) l.append(mk('button', '', d[0], () => go(d))); },
    games() { const { st, body } = frame('Mini games', true); st.textContent = 'Something to play on the way.'; const l = mk('div', 'rows'); body.append(l);
      l.append(mk('button', '', '⭐ Pop the Stars', () => show('stars')), mk('button', '', '🃏 Memory Match', () => show('match')), mk('button', '', '🎹 Copy the Tune', () => show('simon'))); },
    // tap the star before it moves – 10 in 20 seconds wins
    stars() { const { st, body } = frame('Pop the Stars', true); const g = mk('div', 'g g3'); body.append(g); let score = 0, at = -1, left = 20, over = false; const cells = [];
      const move = () => { if (over) return; if (at >= 0) cells[at].textContent = ''; let n; do n = Math.floor(Math.random() * 9); while (n === at); at = n; cells[at].textContent = '⭐'; later(move, 950); };
      for (let i = 0; i < 9; i++) { const b = mk('button', 'cell', '', () => { if (over || i !== at) return; score++; G.sfx('pop'); b.textContent = ''; at = -1; st.textContent = `${score} stars · ${left} s`; }); cells.push(b); g.append(b); }
      const sec = () => { left--; st.textContent = `${score} stars · ${left} s`; if (left > 0) return later(sec, 1000); over = true; if (at >= 0) cells[at].textContent = ''; st.textContent = score >= 10 ? `You popped ${score} stars. You win!` : `You popped ${score} stars. Pop 10 to win.`; if (score >= 10) { G.sfx('win'); cabThing(1); } body.append(mk('button', 'go wide', 'Play again', () => show('stars'))); };
      st.textContent = 'Tap the star! Pop 10 to win.'; later(move, 500); later(sec, 1000); },
    // find the six pairs
    match() { const { st, body } = frame('Memory Match', true); const g = mk('div', 'g g4'); body.append(g); const pics = ['🐢', '🦆', '🚲', '🛶', '🌳', '⭐'], deck = [...pics, ...pics]; for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      let open = [], found = 0, moves = 0, lock = false; st.textContent = 'Find the six pairs.';
      deck.forEach(pic => { const b = mk('button', 'cell', '❔', () => { if (lock || b.dataset.up) return; b.dataset.up = 1; b.textContent = pic; open.push(b); G.sfx('blip'); if (open.length < 2) return; moves++; const [a, c] = open; open = [];
        if (a.textContent === c.textContent) { found++; a.classList.add('lit'); c.classList.add('lit'); st.textContent = `${found} of 6 pairs`; if (found === 6) { st.textContent = `All six pairs in ${moves} turns!`; G.sfx('win'); cabThing(2); body.append(mk('button', 'go wide', 'Play again', () => show('match'))); } }
        else { lock = true; later(() => { for (const x of [a, c]) { x.textContent = '❔'; delete x.dataset.up; } lock = false; }, 800); } }); g.append(b); }); },
    // watch the pads light up, then tap them in the same order – five rounds wins
    simon() { const { st, body } = frame('Copy the Tune', true); const g = mk('div', 'g'); body.append(g); const notes = ['do', 'mi', 'sol', 'la'], cols = ['#e2392f', '#3f8fe0', '#4fb043', '#ffc93c'], seq = [], pads = []; let pos = 0, mine = false;
      const flash = i => { pads[i].classList.add('lit'); G.sfx(notes[i]); later(() => pads[i].classList.remove('lit'), 300); };
      const round = () => { mine = false; pos = 0; seq.push(Math.floor(Math.random() * 4)); st.textContent = `Round ${seq.length - 1} of 5: watch…`; seq.forEach((n, i) => later(() => flash(n), 600 + i * 520)); later(() => { mine = true; st.textContent = `Round ${seq.length - 1} of 5: your turn!`; }, 600 + seq.length * 520); };
      for (let i = 0; i < 4; i++) { const b = mk('button', 'cell pad', '', () => { if (!mine) return; flash(i); if (seq[pos] !== i) { mine = false; st.textContent = 'Oops! That was a different note.'; body.append(mk('button', 'go wide', 'Try again', () => show('simon'))); return; }
        if (++pos < seq.length) return; if (seq.length >= 6) { mine = false; st.textContent = 'Perfect! You copied the whole tune.'; G.sfx('win'); cabThing(3); body.append(mk('button', 'go wide', 'Play again', () => show('simon'))); } else later(round, 700); }); b.style.background = cols[i]; pads.push(b); g.append(b); }
      seq.push(Math.floor(Math.random() * 4)); round(); },
  };
  function show(v) { clearInterval(tick); view = v; VIEWS[v](); }
  G.onCab = inside => { clear(); clearInterval(tick); el.hidden = !inside; joy.style.visibility = inside ? 'hidden' : ''; if (inside) show('home'); };
}
