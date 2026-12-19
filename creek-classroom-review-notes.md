# Brushy Creek Adventures · Learning along the creek

Reviewed against [c653786](https://github.com/orzelig/brushy-creek-adventures/commit/c653786719000b2830d69e35ccac71820dc19003) on 19 December 2026. All eight proposals are independently reviewable. No merge or deployment was performed.

## What matters most

The most important fix is a missed second-finger tap while steering. The most noticeable obstruction was a full park checklist sitting over a phone control. The strongest learning opportunity was already in the world. A child who finds an animal, a school or a familiar place can now ask a question about it while it is still in front of them.

I would review the three interaction fixes first. For the first play session with children, start with the Bird book, Mirror Lake and the optional duck stories. Then try the pin compass and monarchs outdoors.

## Review sequence

### 1. Let a second thumb use menus while steering

[Gameplay recording](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/second-thumb.mp4) · [Animated preview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/second-thumb.gif) · [Change ebd193f](https://github.com/maxf09/brushy-creek-adventures/commit/ebd193f0fc6f2db2a4fd8d0ede15ce22ca738257)

Hold the top arrow and use another finger to open Settings, the map, Say or the backpack. Opening a full panel releases the stick. Choosing a phrase or a tool still works on the move.

I reproduced a missed Settings tap in both phone orientations. Jump worked, but the menu depended on a click that the second touch never generated. The fallback tracks one menu touch, rejects drags over 12 pixels, cancellation, extra fingers and off-target releases, then suppresses any duplicate activation. The pocket also releases the movement controls.

**Checks performed** — 171 tests passed. Chrome touch sequences at 390 × 844 and 844 × 390 covered a held stick, Jump, a cancelled drag, Settings, Say, equipment and map. The combined run also opened My pocket while running. WebKit covered ordinary taps at 320 × 568 and 568 × 320. I checked the two-player case locally.

**Try it** — On iPhone, keep a thumb on ↑ while tapping Say, then Hi! with the other thumb. Try Settings, then lift both fingers and close it. The explorer should stay stopped. Scroll the backpack without selecting anything.

### 2. Wave while running and keep credit for toy tricks

[Gameplay recording](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/trail-wave.mp4) · [Animated preview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/trail-wave.gif) · [Change 64fdbf3](https://github.com/maxf09/brushy-creek-adventures/commit/64fdbf30eaa05e231d824d002853a47f7b3d4eb7)

Wave now sweeps the free hand above the shoulder while the explorer walks or runs. Trying to dance or cheer in the middle of a yo-yo or jump rope trick gives a short reminder to finish first.

The previous full-body wave stopped on movement. Dance and Cheer could replace the timer that awards a trick. The new Wave uses the existing gesture layer, preserves the stride and tool arm, yields to rides and swimming, and respects reduced motion. The toy guard runs before a multiplayer message is sent. No menu indices changed.

**Checks performed** — 172 tests passed. On the same yo-yo and Cheer sequence, the previous build gave zero credit and the fix gave one. Two WebKit players verified the moving palm on the other screen. Chrome and WebKit phone layouts covered wave expiry, the toy and spoken gestures.

**Try it** — Run, Wave, stop, then use Follow me and Thanks. Start a yo-yo trick and press Cheer before the catch. Check for a single scrapbook credit and no delayed cheer on another screen.

### 3. Keep the park checklist clear of phone controls

[Gameplay recording](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/park-list.mp4) · [Animated preview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/park-list.gif) · [Change bff2536](https://github.com/maxf09/brushy-creek-adventures/commit/bff25368b9823fed9785ce88c206106102e419a3)

On small screens, tap the magnifying glass beside the player count to open the park checklist. Larger screens keep the list visible. A trip indoors no longer leaves the checklist hidden when you return to the same park.

The full card competed with messages and covered the upper part of the stick on a short phone. Both layouts now use the same list and checks. Changing area removes old sparkles. Empty parks no longer rebuild an empty list on each update. The pocket notice also says “Flutter charm” just once.

**Checks performed** — 170 tests passed. In Chrome and WebKit I checked the count, list, splash pad tick, pocket message and return from an indoor state. I checked phone portrait, short landscape, a 768 × 1024 tablet view and two local players. The other player did not inherit the tick.

**Try it** — Open the list in Brushy Creek Lake Park. Close it, find the splash pad and open it again. Rotate the screen and confirm that the movement stick and checklist remain usable.

### 4. Add three optional duckling story problems at school

[Gameplay recording](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/pond-stories.mp4) · [Animated preview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/pond-stories.gif) · [Change bbe939d](https://github.com/maxf09/brushy-creek-adventures/commit/bbe939d5359328c9ae9d55a9f65231318277ee91)

Finish the three ponds at a school whiteboard and choose Story quiz. Add two groups, count the ducks that stayed and work out how many swam home. Bright ripples, a math clue and an equation help explain each answer.

The quiz reuses the ten-frame. The first group total varies from four to six, and each story offers three distinct possible answers. A missed answer suggests trying more or fewer. Children can still tap Done immediately. The school hunt and scrapbook still receive one credit at the first solved pond.

**Checks performed** — 171 tests passed. I played the classroom route with 320 × 568 and 390 × 844 portraits and 568 × 320 landscape. I checked all three stories, a wrong answer, clues, recovery, a fresh board and one credit. A second player stayed out of the quiz.

**Try it** — Travel to Great Oaks Elementary School. Enter the classroom and cycle from Draw on the whiteboard to Solve a sum. Try both Done and Story quiz after the third pond. Ask the child to show what each bright wake means.

### 5. Add 15 illustrated Look closer questions to the Bird book

[Gameplay recording](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/bird-lens.mp4) · [Animated preview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/bird-lens.gif) · [Change 5a3280e](https://github.com/maxf09/brushy-creek-adventures/commit/5a3280e9dcbccfd519da07ee2ea13da38459cf86)

Tap a sighting to answer a question about a visible detail. Which part of the cardinal cracks seeds? Which feathers form a jay’s crown? Each of the 14 birds and the turtle has a hint, a correct detail and a short explanation.

The book still opens only the pages a player has earned. No locked silhouettes, score or extra saved progress. The illustrations and labeled touch areas share the field card drawing code. The video starts with four staged discoveries. A fresh explorer also earned a sighting with binoculars and kept it after reload. References include [Cornell Lab](https://dl.allaboutbirds.org/hubfs/Bird%20Academy/WonderfulWorldOwlsPoster_July%202024.pdf), [NPS tracks](https://www.nps.gov/whsa/learn/nature/common-tracks-and-scat.htm) and [Ducks Unlimited](https://www.ducks.org/conservation/waterfowl-research-science/the-scoop-on-duck-bills).

**Checks performed** — 172 tests passed. Checked a wrong tap followed by a correct one on all 15 pages in Chrome and WebKit, including phone landscape and two local tabs. Chrome keyboard navigation passed. WebKit mobile skipped buttons with Tab, so I checked Enter after setting focus directly.

**Try it** — Find the lake nature box, spot an animal with binoculars and reopen Bird book in the backpack. Try a ring, follow its hint and tap the correct detail. Return to My pages.

### 6. Help Pip complete three reflection puzzles in Mirror Lake

[Gameplay recording](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/mirror-lake.mp4) · [Animated preview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/mirror-lake.gif) · [Change ad1dc2e](https://github.com/maxf09/brushy-creek-adventures/commit/ad1dc2eae2badd79ebf57036cc3f30589ab48ddd)

In Backpack → Creek Builder → Mirror, complete a pine tree, a water lily and a butterfly. The child finds the matching tile across a line and sees a star land there. Pip appears when all three pictures are complete.

The 15 matches move from right to below to left. Hints show how to count the same number of squares on each side. Mistakes cost nothing. Children can pause, resume or replay. The puzzle lasts for the tab and leaves the saved build, stars and undo history alone.

**Checks performed** — 174 tests passed. Played all 15 moves in Chrome and WebKit, tested hints, a wrong tap, replay, reduced motion, keyboard control, a saved bridge and undo. The combined game also loaded offline and accepted the first move. A two-player check passed on a fresh local server after a shared room retained earlier players for reconnection.

**Try it** — Build a bridge first. Try Mirror, tap an incorrect square, use Hint, then close and return. Complete all three pictures. Check that the original bridge is intact and Undo still works.

### 7. Teach compass directions and distance with map pins

[Gameplay recording](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/pin-compass.mp4) · [Animated preview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/pin-compass.gif) · [Change 1837957](https://github.com/maxf09/brushy-creek-adventures/commit/1837957e23b2ee885247ef4b4c2c2fc1062b1490)

When a child drops a pin, a small needle names the direction and shows the distance. A dotted line connects the explorer and pin under the map labels. The trip button still works as before.

The needle uses the treasure hunt bearing and the explorer’s outdoor map position. It describes straight-line distance in the game, follows the existing miles or kilometres setting and says “Right here” for a pin less than a metre away. Changing the map view redraws the needle and line from the same position.

**Checks performed** — 171 tests passed. Verified the eight compass sectors, coincident points, both unit systems, several pins, zoom, recentring, drag rejection, travel and clearing the pin. Chrome and WebKit covered portrait, landscape and two local players. The second player did not receive the pin.

**Try it** — Tap Near me and predict northeast before pinning the upper right of the map. Try west, switch distance units, then visit the pin. Reopen the map and check that the old pin is gone.

### 8. Follow animated monarchs among the meadow flowers

[Gameplay recording](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/monarch-meadow.mp4) · [Animated preview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/bc5c6990ece5ae3b0f1b0a84d574e47d4d2a651c/monarch-meadow.gif) · [Change 97554bb](https://github.com/maxf09/brushy-creek-adventures/commit/97554bbffb269174940eea4c387754da2e16f6d4)

On Balanced and Pretty, watch orange-and-black butterflies visit wildflowers. Equip the net and look for the Monarch! cue. A visible monarch follows the sweep of the net, then flies free. The release shares a fact about nectar or milkweed.

Previously, sweeping the net near a flower could award an unrelated insect. Only a visible monarch within reach changes the catch. The patch reuses the existing collectible and multiplayer event. A single instanced mesh draws up to 20 butterflies. Fast mode keeps the ordinary catch system. The nature facts follow the [U.S. Fish & Wildlife Service](https://www.fws.gov/species/monarch-danaus-plexippus).

**Checks performed** — 173 tests passed. I checked a cancelled sweep, two catches and peer feedback in Chrome, static wings under reduced motion in WebKit and phone landscape. The sampled meadow drew 22 wings in one batch. Fast mode hid them. Device frame rates still need measurement.

**Try it** — Equip the bug net on the grass near the lake flowers. Approach a butterfly, watch the cue, then catch and release it. Try switching tools mid-sweep. Repeat with reduced motion and the Fast quality setting.

## Combined validation

| Pass | What was checked | Result |
| --- | --- | --- |
| Current game | Read the latest merged work, played locally and ran the Node test suite | 170 passed. Reproduced lost menu taps and lost yo-yo credit. |
| Each proposal | Separate local branches, unit checks, phone-sized browser interaction and footage | All eight branches passed their suites. See each section above. |
| Combined play | Five complete routes covering toys, speaking, map taps, classroom credit, diving, following a fish and reload | Passed WebKit 390 × 844, 320 × 568 and 768 × 1024, plus Chrome 568 × 320 and 1280 × 720. |
| Rides | Mount, move, trigger actions and dismount, with reversing checks on eight vehicles | All 14 vehicles and 37 actions passed on each of six layouts. Chrome 390 × 844 was the sixth. |
| Multiplayer | Local two-tab checks on all eight features plus sprint, stopping and a fishing bite | Passed. Mirror Lake’s initial exact player-count assertion failed on a reused room. The server keeps connections for 20 seconds for rejoining. The identical test passed in a clean two-player room. |
| Offline play | Generated the offline file list, installed the service worker, turned off Chrome networking and reloaded | 77 files cached. Play alone opened and the first correct Mirror Lake tile registered. |
| Merge compatibility | Combined tests and file comparisons across alternative merge orders | 184 passed. Comparing every possible last change for each subset required 1,016 Git merge transitions. All 40,320 orderings lead to the same files on this base. |

The order check compares file trees with the original commits as parents. It does not predict future upstream edits, conflict resolutions or squash merges. The browser routes use the actual local game with automated touch and keyboard inputs. Long journeys and some prior discoveries were staged through the game's local hooks. The vehicle run steps the simulation and checks movement, state and rendered frames. It does not measure long-term driving comfort. Some clips include other proposals from the combined build.

## Code, privacy and risk

The eight changes stay in the client, tests and README. No new package, server handler, player-entered text, tracking or external game asset was introduced. The combined dependency audit reported zero known vulnerabilities. The existing tests for server input, reconnect behavior and offline file coverage passed. Additional checks used local test players and disposable browser profiles. The game loads its own artwork. The reference links in the review are for readers only.

The review covered feature behavior and changed code. It cannot establish that the production service is free of security issues. The largest remaining uncertainties are actual iPhone multi-touch behavior, browser-specific accessibility, performance on inexpensive tablets and whether young children understand the wording. No physical-device or child playtest was performed.

## Recommended next playtest

1. **Make a prediction.** Let a child pin a nearby landmark and predict the direction. Ask them to walk a little, reopen the map and explain the change in distance. Consider a distance comparison after a short walk if the child needs help noticing it.
2. **Try the question without reading it aloud.** Watch whether a child can use the owl picture and the bright duck wakes independently. If reading is the obstacle, consider a short locally recorded hint for the hardest prompts.
3. **Watch the thumbs.** Try running, selecting a tool, jumping and opening the checklist in both orientations on an iPhone. Confirm that an interrupted touch never leaves the explorer moving. Check reach with one small hand on each side.
4. **Follow one butterfly.** On a low-powered tablet, switch quality during play. Compare movement with and without the meadow and look for missed taps. Keep the existing Fast mode available.
5. **Check the child’s own build.** Make something before starting Mirror Lake. Ask the child to return to it and change one piece. A future open-ended challenge could let the child design one side of a pattern for Pip to reflect, entirely on the device.
