// Friendly ready-made names, and the filter that keeps rude words out of typed names.
// Used by the game (to ask for another name) and by the server (which swaps in a friendly name as a backstop).
// The filter only knows rude words. It cannot tell whether a name is someone's real name.
export const NAMES = ['Bluebonnet', 'Armadillo', 'Roadrunner', 'Firefly', 'Pecan', 'Cricket', 'Maverick', 'Sunny', 'Dash', 'Pepper', 'Scout', 'Rocket', 'Ziggy', 'Comet', 'Clover', 'Bandit', 'Pickle', 'Noodle', 'Maple', 'Otter'];
export const randomName = () => NAMES[Math.floor(Math.random() * NAMES.length)];

// Blocked wherever they appear inside a name.
const INSIDE = ['fuck', 'fuk', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'faggot', 'whore', 'slut', 'penis', 'vagina', 'porn', 'rape', 'rapist', 'nazi', 'hitler', 'asshole', 'dick', 'bastard', 'pussy', 'wank', 'jizz', 'boob', 'dildo', 'retard', 'twat', 'piss', 'cock', 'poop', 'damn', 'butthead', 'butthole', 'buttface', 'poophead', 'poopy', 'dumbass', 'jackass', 'badass', 'sexy', 'murder', 'suicide', 'kike', 'tranny', 'pedo', 'molest'];
// Blocked only as a whole word, because they also sit inside ordinary names (Cassie, Butterfly, Killian…).
const WHOLE = ['ass', 'arse', 'fag', 'spic', 'chink', 'kill', 'killer', 'anus', 'crap', 'crappy', 'butt', 'butts', 'hell', 'die', 'cum', 'tit', 'tits', 'hoe', 'sex', 'suck', 'sucks', 'sucker', 'stupid', 'idiot', 'dumb', 'loser', 'hate', 'hater', 'kys', 'fu', 'wtf', 'stfu', 'fck', 'fuc', 'sht', 'btch', 'thot', 'gun', 'guns', 'drug', 'drugs', 'weed', 'beer', 'vodka', 'poo', 'pee', 'fart', 'farts', 'turd', 'ugly', 'fat', 'fatty'];
// Ordinary words that happen to contain something from the first list.
const FINE = ['peacock', 'cockatoo', 'hancock', 'cockapoo', 'dickens', 'dickinson', 'grape', 'drape', 'scrape', 'trapeze', 'skyscraper'];
// Words that turn into something innocent when doubled letters are squeezed (boob → bob), so they are only matched as typed.
const FRAGILE = new Set(['boob', 'poop', 'nigger', 'piss']);

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '!': 'i' };
const plain = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[013457 8@$!]/g, c => c === ' ' ? ' ' : LEET[c]);
const squeeze = s => s.replace(/(.)\1+/g, '$1');            // fuuuck → fuck

export function nameOk(name) {
  const words = plain(name).split(/[^a-z]+/).filter(Boolean);
  if (!words.length) return true;
  let joined = words.join('');
  for (const w of words) if (WHOLE.includes(w) || WHOLE.includes(squeeze(w)) && w !== squeeze(w)) return false;
  if (WHOLE.includes(joined)) return false;
  for (const f of FINE) joined = joined.split(f).join(' ');
  const tight = squeeze(joined);
  for (const b of INSIDE) {
    if (joined.includes(b)) return false;
    if (!FRAGILE.has(b) && tight.includes(squeeze(b))) return false;
  }
  return true;
}
