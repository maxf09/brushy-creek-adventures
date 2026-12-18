# The rest of the backpack

**18 December 2026 · Brushy Creek Adventures · tested against [c7325dd](https://github.com/orzelig/brushy-creek-adventures/commit/c7325ddeef7b370bf3491aa2b46ee2fe9e41a0ec)**

[Watch the 48-second tour with sound](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/22f44fe6468afef6f014e1ef5a9acb9fe83e24cc/backpack-tour.mp4) · [Five-page illustrated playtest](backpack-playtest.pdf) · [Combined code for local testing](https://github.com/maxf09/brushy-creek-adventures/tree/3fad71b78d334c266dc64b21ebf6e325cef71bd0) · [Earlier toy and gesture tests](BACKPACK-PLAYTEST.md)

The backpack has 16 choices. I played the 12 outside the previous animation pass and changed 11 of those. I kept Hands as the way to put things away and try an activity where you are standing. The original cartwheel still works at the starting park.

## How to review the four changes

Each branch contains the same [small fix for changing tools](https://github.com/maxf09/brushy-creek-adventures/commit/bb1551607367633a4ccef87ac8eb594a129d576c) followed by one feature commit. Each works alone on the tested base. **Use a regular merge commit for the first PR** to keep the shared fix in the history. I checked all 24 orders with Git merge commits. Each produced the same files as the [combined preview branch](https://github.com/maxf09/brushy-creek-adventures/tree/review/backpack-tour). Squashing or rebasing the first PR can make Git see the shared edits as new changes again. If you prefer a single squash, the [combined diff](https://github.com/maxf09/brushy-creek-adventures/compare/c7325ddeef7b370bf3491aa2b46ee2fe9e41a0ec...3fad71b78d334c266dc64b21ebf6e325cef71bd0) is available for review instead of applying four separate squashes.

The videos use the game's WebGL renderer with a closer camera, fixed time steps, captions and the game's synthesized action sounds. Selected finds and camera placements make the examples repeatable. The ordinary game keeps its chance-based discoveries. The videos, artwork sheets and guide are hosted on the review branch, outside the game download.

## What I saw before and what to try now

### [Kite, bubbles and harmonica · 12 seconds](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/22f44fe6468afef6f014e1ef5a9acb9fe83e24cc/wind-and-music.mp4)

| Choice | Before | Try this |
| --- | --- | --- |
| [Kite](loop-kite.gif) | The sail was off the phone screen. The action said Wave. | Run to lift the four-color kite, then tap Loop the kite. Follow the string from the wrist and the five bows around the turn. Reduced motion uses a smaller lift. |
| [Bubbles](blow-bubbles.gif) | A group of pale spheres appeared together. | Look through the red wand. Nine bubbles grow in sequence with rainbow rims and bright reflections. One instanced mesh draws the cloud. |
| [Harmonica](harmonica.gif) | The explorer danced below a music symbol. | Watch the hands bring a gold and red instrument to the mouth. Each phrase has five visible notes. Play three times to cycle through the tunes. Friends can see the notes without hearing another player's music. |

### [Shovel, bug net and watering can · 11 seconds](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/22f44fe6468afef6f014e1ef5a9acb9fe83e24cc/garden-finds.mp4)

| Choice | Before | Try this |
| --- | --- | --- |
| [Shovel](dig-up.gif) | A small plate on a stick and a text result. | Dig in grass. Two scoops lift clods of dirt, then a successful find rises into view. |
| [Bug net](catch-release.gif) | The generic wave could put the rim below ground. | Sweep the net over a lawn and see the actual insect appear and fly free. |
| [Watering can](grow-flower.gif) | The same bubbles as the bubble toy, with no can. | Watch drops arc from the flower-shaped spout. Move or change tools after pouring and the plant still grows. |

[Inspect the ten insects and ten buried finds](garden-art.png). The first eligible dig and catch still guarantee a discovery. Subsequent attempts can miss. The result pictures and flowers stay local. The existing 40-mark limit covers both chalk and flowers.

### [Binoculars, magnifier and camera · 11 seconds](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/22f44fe6468afef6f014e1ef5a9acb9fe83e24cc/field-cards.mp4)

| Choice | Before | Try this |
| --- | --- | --- |
| [Binoculars](spot-bird.gif) | A telescope symbol appeared. | Scan near the water, then inland. A successful sighting shows an illustrated card with its name. |
| [Magnifier](tiny-find.gif) | A digging pose and a text result. | Watch the explorer lean in, sweep the lens and reveal a tiny discovery. |
| [Camera](park-print.gif) | A white flash with no visible photo. | Frame a view and tap Take a photo. A print of that game scene appears for about three seconds. Change tools before the shutter to cancel the preview. |

[Inspect the 25 field illustrations](field-finds.png). They cover 14 birds, one turtle and ten small finds. The picture is a temporary copy of the game canvas. The camera hides player name tags during capture, restores them immediately and keeps the existing place entry in the journal. It never requests a device camera or stores or sends image pixels.

### [Fishing rod and duck food · 14 seconds](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/22f44fe6468afef6f014e1ef5a9acb9fe83e24cc/lake-life.mp4)

| Choice | Before | Try this |
| --- | --- | --- |
| [Fishing rod](reel-in.gif) | The rod pointed behind the player. No line led to the small bobber. | Cast near open water. Follow the line and watch the striped float dip. Reel in during the 3.2-second bite window. A fish leaps back into the lake. Boots and toy ducks get their own shapes. |
| [Duck food](duck-snacks.gif) | The explorer waved and ducks approached the player. | Face water and toss food. The seeds land with ripples. Nearby ducks turn, gather around them and nibble them away. |

The fishing line, catch display and seeds stay local. Other players see the rod and arm movements. A tap as the bite begins can reel even if the label is still catching up. Repeated taps on a single bite cannot earn two catches.

## Reproduction and checks

With the repository dependencies installed, run `node --test`, then `npm start`. In two browser profiles, join the same local game. Compare the performer and observer, then change tools while an action is still running.

- Play a tune and immediately dig on grass. The shovel should appear at once. Scan for birds and switch immediately to the magnifier. Only the completed inspection should count. Try the net followed by the camera and check the photo entry.
- In Chrome and WebKit, 16 pairs of actions were tested 125 ms apart. Separate touch and keyboard runs reproduced the original dropped actions, then verified the fix. Unfinished searches cancel without late awards. A thrown plane can still land, a flower can finish growing and a spoken gesture keeps its own timer.
- Six runs exercised the 12 choices in Chrome at 390 × 844, 568 × 320 and 1280 × 720, and WebKit at 390 × 844, 320 × 568 and 768 × 1024. Two used reduced motion. The test used real menu controls and scripted positioning on grass and at the shore.
- Five regression runs checked earlier toys, chalk, Say, map zoom and pinning, trail start and pause, six bird questions, three school puzzles, diving, the sunfish and saved progress after reload. A separate check loaded 39 versioned modules on a simulated GitHub Pages path.
- Branch suites passed 50 tests for each of the park, field and garden changes and 49 for the lake. The combined suite passed 61, counting shared tests once. Both browsers verified that a second player saw the field poses but received no print. A stress run released all 15 temporary photo textures. The soap cloud peaked at 60 and returned to zero.
- The code adds no third-party dependencies, tracking, new chat fields, server changes or save keys. The production dependency audit reported no known vulnerabilities. These checks cover the changes above and cannot guarantee the entire game is bug-free.

**Next physical-device check.** The browser runs simulated touch. On a real iPhone, try a quick reel, switch from music to digging, then rotate the phone. Check the readability of the small field cards under the map and the kite against a light sky. Outdoor testing would also help tune the brightness of the bubble rims.

**Ideas for a later round.** Let a child choose a nearby habitat clue from a field card, add an optional spot-the-difference game using two already-discovered birds, or let two children copy a three-note pattern with the harmonica. All three could reuse existing artwork and fixed choices.
