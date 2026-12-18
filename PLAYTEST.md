# Five playthroughs at Brushy Creek

[Illustrated field notes (PDF)](brushy-creek-five-passes.pdf) · [Earlier treasure trail, bird quiz and sunset guide](FIELD-GUIDE.md) · [Original game review](REVIEW.md)

**18 December 2026** · Reviewed against [the game at ece53ab](https://github.com/orzelig/brushy-creek-adventures/tree/ece53ab41cf670a91d2109855c17ea7361b00310). Each change can land independently. The first three I'd try with a family are the map, Duckling Math and the live outfit preview. The renderer cleanup is a small, separate maintenance change. The underwater art has the most important device check.

## What a child can do now

| Stop | What we found | What to try | Independent tests passed |
| --- | --- | --- | ---: |
| [Start screen](outfit-preview.png) | The picker hid the face and feet at four small sizes. At 320 × 568 the panel had 335 pixels of vertical overflow. | Try a yellow shirt, turn to see the backpack and mix clothes. | 21 |
| [Lake map](map-near.png) | At a 390 pixel viewport, a pixel in the overview spans about 24.3 game metres. Dragging could leave a pin. | Use Near me, tap the dock and check My pin. Each pixel now covers about 0.76 metres in this view. | 23 |
| [Great Oaks](duck-math.png) | The whiteboard announced the answer and awarded credit on a single tap. | Add or remove ducklings. Check too early, then go past the goal to see both hints. | 22 |
| [Underwater](sunfish.png) | Follow a fish gave brief feedback and left no companion to follow. | Swim alongside a striped gold sunfish until surfacing. | 21 |
| Repeated play | Changing speech and kites retained graphics resources. | Repeat the same actions, then have a second player leave while both effects are active. | 22 |

The counts include the 19 tests shared by the current game. **33 distinct tests passed together.** On the earlier build without the trail, bird quiz and sunset, all 24 applicable tests and two extra replays passed. All 120 merge orders on each baseline produced one identical set of files per baseline. The current integrated Git tree is `8bf9a9c92cdd05ec576114f7cdda76440e705c26`.

## Five complete scripted replays

| Run | Browser | Simulated viewport | Graphics | Sky | Result |
| --- | --- | --- | --- | --- | --- |
| 1 | WebKit | 390 × 844 | Balanced | Sunset | Passed |
| 2 | Chrome | 568 × 320 | Fast | Day | Passed |
| 3 | WebKit | 320 × 568 | Fast | Sunset | Passed |
| 4 | Chrome | 1280 × 720 | Balanced | Day | Passed |
| 5 | WebKit | 768 × 1024 | Balanced | Sunset | Passed |

Each run started with a new browser profile on a local server. The tests used reduced motion and checked for page exceptions, red console messages and off-origin page requests. None appeared in the final runs. The script drove movement through the game update loop for the classroom walk. It positioned the explorer at the gear and in deep water to make the dive repeatable. It used the actual controls for gear pickup, diving, treasure, the companion and surfacing. These are browser results. No children or physical devices participated.

### Replay from a clean checkout

Run `npm ci`, `node --test` and `npm start`. Use a fresh browser profile at the local address printed by the server. Keep an existing family's save intact. For the multiplayer checks, open two separate profiles and choose online play on the same local server.

1. Choose a cap and change shirts. Turn twice and play alone. Confirm that the camera is centered again, and movement stops on release.
2. Choose Near me. Drag across the map without leaving a pin. Tap a point and inspect My pin. Close the map. Reopen it and start the treasure trail, then pause it using the guide.
3. Open Bird Detective in the backpack. Ask for a hint. Check that all six questions display three illustrations and that the round can finish.
4. Visit Great Oaks Elementary School. Go inside, turn left from the corridor into the classroom, walk up to the board, draw and then choose Solve a sum. Check below and above the first goal. Solve all three ponds and look for one activity credit.
5. Use Settings to return to the lake. Take the red diving bag. Swim out with empty hands, dive, look for treasure and choose Follow a fish. Turn, stop, then surface. The fish should leave. Open the treasure pocket, use a Say gesture, wait for it to fade and reload. Check the outfit, diving gear and scrapbook.

## What to inspect in each change

### 1. Keep the explorer visible

[Before](outfit-before.png) · [Front](outfit-preview.png) · [Back](outfit-back.png)

`client/js/outfit.js` reuses the live scene. A resize observer frames the character in the available space. Starting play disconnects it and clears the camera offset. The seven layout checks covered 320 × 568 through 1280 × 720, including 568 × 320. All seven kept the face and feet clear with zero panel overflow. Chrome and WebKit exercised all 29 choices, out-of-range saved options, shuffle, reload, blocked storage and a second player's view. Mix outfit preserves skin and hair.

[Roblox's character appearance guide](https://create.roblox.com/docs/characters/appearance) informed the separation of clothing from personal features. The explorer uses this game's existing model and palette.

### 2. Make a map tap count

[Whole map](map-whole.png) · [Close-up](map-near.png) · [Pinned view](map-pin.png) · [Short landscape](map-landscape.png)

`client/js/atlas.js` shares a projection between drawing and picking. Near me and My pin use fixed 32× views. The child can switch back to the whole map at any time. A crowded marker may lose its label. All 13 named stops remain in the list. The map uses game coordinates and requests no device location.

Both browsers checked 12 layouts from 320 × 480 through 1280 × 720. At 568 × 320, Close map moved from y 460–509 to y 246–295. At 768 × 1024 the map changed from a stretched 458 × 635 to a proportional 458 × 296. A drag, cancellation and a second finger were checked. After a tap, E and arrow keys stay out of gameplay, Escape closes and Enter reopens the map.

The community center, Great Oaks, H-E-B, Cedar Valley and fire station previously placed players 7–11 metres from the entrance. Both engines entered each building from two metres away using the existing outdoor step in `indoor.js`. Separate multiplayer checks covered travel to a friend and leaving a shared ride. Touch checks sampled 17 points on the movement pad at ten sizes and covered cancellation, blur, camera pinch and steering while turning.

### 3. Make a wrong answer useful

[First pond](duck-start.png) · [Hint](duck-math.png) · [Finish](duck-done.png)

`client/js/sums.js` generates three groups with goals of 4–5, 6–8 and 9–10. It uses a two-row frame inspired by the Math Learning Center's [Number Frames](https://www.mathlearningcenter.org/apps/number-frames). A shortfall draws rings. An excess shows how many to remove. The first correct answer awards one existing activity entry per visit. Leaving early before a correct answer gives none. No timer, points lost or public score.

Controls measured at least 44 × 44 CSS pixels across six layouts. Try holding a direction while opening the board, dismiss with Escape, and repeat. With the keyboard, add to ten, remove back to the initial count and try M and E each time. Focus moves to a usable control at each limit. The revised gameplay handler also ignores keys while a dialog is open if focus falls on the page body.

### 4. Give the lake a recognizable resident

[Original view](fish-before.png) · [Sunfish](sunfish.png) · [Wide view](fish-wide.png)

`client/js/shoal.js` builds two original fish shapes with color bands and fins. Instanced meshes are created on the first dive and reused on later dives. Reduced motion holds the schools still. The companion stays local and leaves on surfacing. The second multiplayer profile received neither the fish nor credit. [Roblox's Fisch creator interview](https://devforum.roblox.com/t/creator-spotlight-woozynate-makes-a-splash-with-fisch/3269481) describes giving different locations their own discoveries.

| WebKit view | Draw calls before → after | Triangles before → after |
| --- | ---: | ---: |
| 390 × 844 | 4 → 1 | 304 → 1,556 |
| 1280 × 720 | 14 → 2 | 1,064 → 8,558 |

Each sample isolates fish by comparing the same frame with and without their meshes. The camera used the spawn heading in Balanced mode, 34 game metres out from the dock. School positions vary over time. The new model submits fewer draws and more triangles in these views. **Check frame time and heat on an older iPhone before judging the trade-off.**

### 5. Stop temporary graphics from accumulating

`client/js/effects.js` releases the unique texture and material behind a drawing, retains shared sprite geometry and frees unique chalk planes. The kite line, kite materials and thrown meshes get separate cleanup. The [Three.js disposal guide](https://threejs.org/manual/pages/how-to-dispose-of-objects.html) explains why removing an object alone can leave its graphics resources allocated.

At 390 × 844 in Fast mode, warm the lake scene with a kite and one emote. Read `BCA.renderer.info.memory` in a local test session. Replace the emote 24 times and let the renderer draw each one. Compare the texture count. Equip and put away a kite 12 times, allowing a frame for each change, then compare geometries.

| Counter change | Original Chrome | Updated Chrome | Updated WebKit |
| --- | ---: | ---: | ---: |
| Textures after 24 emotes | +24 | 0 | 0 |
| Geometries after 12 kite cycles | +12 | 0 | 0 |

These are live object counters. They do not measure bytes or prove that every possible leak is gone. Three join-and-leave cycles with another player's speech and kite active returned the observed texture count from five to three each time. Reconnect and natural emote expiry also passed.

## Defensive review and remaining checks

The changes affect the client and tests only. No server protocol, new save keys, dependencies, analytics, typed messages, external assets or permissions were added. Review covered saved appearance validation, the quiz reward path, message contents, local resource ownership and control focus. Online success still shares the existing activity effect. The two-profile classroom check found no puzzle answers in 294 outgoing messages, and the second player's journal stayed unchanged. A production dependency audit with `npm audit --omit=dev` reported zero known vulnerabilities. The local Pages simulation loaded 30 versioned client modules from the repository subpath. This review covers the five changes and makes no claim about production infrastructure or the absence of all vulnerabilities.

## Next ideas to try with a family

1. **A picture clue at the dock.** Show a striped fin in the backpack. Ask which of two fish a child saw, then offer a clearer landmark clue on request. Follow [Geocaching's guidance for first-time finders](https://www.geocaching.com/blog/2023/11/take-the-hint-give-a-clue/). Watch whether the child can find the dock and recognize the fish unaided.
2. **A shopping trip at H-E-B.** Show three illustrations on a reusable list. Let children choose the order and cross off each item. Try a two-item version for younger players. No currency or timers.
3. **A quiz you can hear.** Offer a speaker button for a few short, bundled recordings. Keep sound optional. Ask an early reader to complete the first pond using only pictures and the recording.
4. **A private display shelf.** Let a child arrange three favorite backpack finds in the community center. Start with an unsaved prototype and watch which objects they revisit before adding any storage.

For the next physical test, use Safari in both orientations. Have a child steer with one thumb, turn with the other, rotate the phone, interrupt a drag and resume. Check for stuck movement, missed taps and whether they reach the dock without an adult taking the phone. Keep the observation offline and anonymous.
