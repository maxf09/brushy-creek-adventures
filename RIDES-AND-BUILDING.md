# Brushy Creek Adventures · Rides and building

**Maintainer playtest · 18 December 2026 · Baseline [c7325dd](https://github.com/orzelig/brushy-creek-adventures/commit/c7325ddeef7b370bf3491aa2b46ee2fe9e41a0ec)**

Start with the [duplicate bus comparison](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/one-school-bus.mp4), the [47-second tour with game sounds](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/creek-rides.mp4) or the [illustrated guide](./creek-rides-and-building.pdf). There are five independent changes. The first three address rides and the last two add optional activities from the backpack. All images, videos and this report live on the review fork, outside the game build.

## What a child experiences

One short outing ties these ideas together. Ride a bike to the lake, ring the bell and lift the front wheel. Try a kayak spin and come back to shore. Spot a bird with the binoculars, catch a bug on grass, then open **Backpack → Treasures → Make patches**. The bird and bug can become a patch. **Backpack → Creek Builder** is available immediately, even with an empty scrapbook.

The game remains open-ended. Every builder goal is optional. There are no penalties, accounts, currencies, countdowns or shared construction that could obstruct another explorer.

## 1 · Seeing two buses

On the original build, drive a school bus away from its parking spot and look over your shoulder after a second. A second body may remain, obscuring the vehicle you are driving. The same problem can appear on a bike, cart or car.

The scene keeps a parked mesh and attaches a separate ride mesh to the child. After the initial hide, the periodic entity refresh could assign null or undefined to the parked mesh's visibility when no summoned cab existed. Three.js skips only a literal false. Comparing the optional summoned entity directly keeps the result boolean. Occupancy still wins over summons. The parked model returns at the new location after dismounting.

**Regression check.** Wait for the parked model to be drawn before mounting. Drive for more than the 0.35-second entity refresh interval. Verify the parked copy is strictly hidden, including after cancelling a cab call. Exit and verify one visible parked model at the new coordinates. [See both views at the same time.](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/one-school-bus.mp4)

## 2 · Stop, steer and back out

Up drives forward. Left and Right steer relative to the nose. Hold Down to brake, then reverse slowly. Release to stop. A quiet area in the center filters thumb drift. The stick shows GO, STOP or BACK. Pressing left or right from a standstill turns slowly enough to line up an exit. The automatic cab retains its destination panel. On smaller human-powered rides the camera no longer rotates toward a held stick.

The round control names the next trick. Space does the same thing and holding the key cannot cycle through a vehicle's actions. Cab riders and passengers lose an unusable button. The orange action is checked again before it runs, so an old label cannot board a ride from a place the player has left.

### Measured Model 3 behavior

The local engine was stepped at 60 Hz at the same parked Model 3, with the view aligned behind it. Measurements are game-world distances. These numbers do not measure hardware latency. [Watch the controls.](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/drive-and-reverse.mp4)

| Trial | Original | New controls |
|---|---|---|
| Hold Down from rest for 0.75 s | Turned 88°, ended 4.81 m forward on the original axis | No turn, 3.38 m backward |
| Accelerate for 46 frames, then release for 1 s | Traveled 5.20 m, still moving at 0.79 m/s | Traveled 3.80 m, stopped |
| Same acceleration, then Down for 0.25 s | Speed rose from 17.21 to 18.17 m/s | Speed fell from 19 to 0 m/s |

The two acceleration curves differ. The last two tests used the same input duration, so the initial speeds differ. The ball game still aims kicks along the rider's heading. A future playtest could compare that rule with sending the ball in the direction of reverse travel.

## 3 · Every ride, with a replay checklist

Each row represents a separate ride in the local game. Vehicle IDs identify seeded test locations for developers. The main tour shows a selection of actions. The test loop exercised the full sequences below. [Six park rides](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/trail-rides.mp4) · [Eight road rides](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/road-rides.mp4)

| Ride | Test ID | Try in sequence | What to look for |
|---|---|---|---|
| Bike | w_home | Bell, Wheelie | Feet follow the crank and the front wheel lifts about the rear tire. The bell keeps the tires down. |
| Scooter | v_home | Hop, Tailwhip | Watch the deck rotate around the stem, with the hands holding the bar. |
| Skateboard | b2 | Ollie, Kickflip | The child rides side-on. The deck tips for the ollie, then flips under the feet. |
| Shopping cart | t1 | Hop on, Spin | The child leans onto the handle. The loaded basket spins without changing course. |
| Golf cart | c_home | Honk, Lights | The seated driver nods and lamps respond without launching the vehicle. Try reversing. |
| Kayak | k87 | Splash, Spin | Watch the hands follow the paddle. A full turn keeps the heading. Return to shore to get out. |
| Model 3 | a34 | Honk, Lights, Frunk, Camp | Watch wheel direction through a stop and reverse. Check that a passenger fits below the roof. |
| Model Y | a35 | Honk, Lights, Frunk, Camp | Look for the light pattern against both grass and pavement. |
| Model S | a142 | Honk, Lights, Frunk, Camp | From the front, check the hinged lid and the picnic basket. |
| Model X | a32 | Honk, Lights, Frunk, Camp | Look for stars above the taller roof and their cleanup when the action ends. |
| Cybertruck | a33 | Honk, Lights, Frunk, Camp | Slow down and check the rear brake light on the angular body. |
| School bus | g0 | Driver, Song | The stop paddle swings out. Music notes rise above the bus. Check both passenger views. |
| Fire engine | g8 | Helmet, Spray, Ladder | Look for the helmet over the cab, an arc of water, then a two-stage extending ladder. |
| Cybercab | x0 | Lights, Take me to…, Great Oaks Elementary School, Stop here | The route drives itself. The wheels roll, the passenger sees the destination and either rider can leave. |

The animation models use existing Three.js geometry and shared rigid pieces. Wheels, pedals, decks, props and other articulated parts move separately. Road wheels use signed displacement. The ride action belongs to the attached model and uses the existing action index for peers. Removing the vehicle removes that action with it. Reduced motion limits spins and decorative movement. It does not freeze the entire game.

## 4 · What to borrow from Minecraft

Brushy Creek starts with a real, recognizable neighborhood. It already offers a useful map, local wildlife, tools, collectibles and cooperative rides. The biggest opportunity is to let a discovery change what a child can make or try next. The comparison below uses five official sources. It is a design review, with playtesting in Brushy Creek and no claim of a comparative child study.

| Reference and design question | Brushy Creek opportunity | Decision and evidence to seek |
|---|---|---|
| [Creative and Survival modes](https://www.minecraft.net/en-us/article/creative-vs-survival-mode) · When should materials become available? | An empty backpack should still invite construction. | **Implemented.** Wood, stone, grass and flowers are immediately available. Check whether a new player can place and undo a first block without reading a tutorial. |
| [Education build challenges](https://education.minecraft.net/en-us/blog/buildchallenges) · Can many builds satisfy one idea? | The bird and math games already ask questions. A spatial puzzle can accept a family of answers. | **Implemented.** Pip follows any side-connected walkable route. Try a straight bridge and a winding detour. A disconnected diagonal should earn no crossing star. |
| [Crafting and the recipe book](https://www.minecraft.net/en-us/article/how-craft) · What makes a collection useful? | Existing treasure pins are ends in themselves. A missing ingredient can point back into the world. | **Implemented.** Three patterns show their ingredients and clues. Nothing is spent. Watch whether a child can identify the next tool from a locked pattern. |
| [Block palettes and surface detail](https://www.minecraft.net/en-us/article/raeyzeus-top-5-building-tips) · Can a child read materials at phone scale? | Similar flat areas can blur together. | **Partly implemented.** The builder uses distinct top and side faces, plank grain, stone joints, flowers and a top view. Next, try the same material cues on a single dock and examine low-quality and evening views. |
| [Exploration and navigation](https://www.minecraft.net/en-us/article/exploring-minecraft) · How does a player return to a favorite spot? | A child can leave a kayak or bike, follow a clue and lose sight of the starting place. | **Proposed.** Give the existing map an optional local return marker. Compare finding the dock after a detour with and without it. Keep position history off the server. |

The artwork and code are original to these changes. The blocks, creek, turtle and patches use the game's own setting. There are no imported Minecraft textures, characters or game files.

### Creek Builder

[Watch all three goals and undo.](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/creek-builder.mp4) Open Backpack → Creek Builder. Number rows from the top and columns from the left in Top view. The turtle and flag stay on the banks in row 3. Pick a block and tap a tile to add it. A stack can be three blocks high.

1. **A bridge for Pip.** Place wood at row 3, columns 2, 3 and 4. Pip should cross. On a cleared board, try following row 2 instead. The route algorithm checks shared edges and allows a height change of at most one. It rejects holes and diagonal shortcuts.
2. **Creek stairs.** From that straight bridge, add one block to its middle tile and two to the last tile. The resulting stacks are 1, 2 and 3 high. The challenge works along either axis in either direction. An earlier star stays earned even if the bridge is no longer walkable.
3. **Flower patch.** Place flowers side by side on three tiles. Try a corner as well. Goals are checked together, so one design can satisfy more than one idea.
4. **Free build.** Toggle Top view, remove the top block, undo, confirm Clear twice, then undo again. Close and reopen. Try the arrow keys and Enter or Space. Escape should return focus without triggering the character.

There is one local key, `bca_creek_v1`. The loader bounds size, validates 25 stacks, allowed codes, height, fixed tiles and three star bits. The last 40 edits can be undone during a session. Unsupported, blocked or malformed storage leaves a playable in-memory board. Board data is never sent to friends.

### Trail patches

[Earn the first patch with an empty collection](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/first-patch.mp4) · [Preview all three patterns with a prepared collection](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/0c1835314d9e68a71244885ac6a131e87183369e/creek-patches.mp4)

| Pattern | Required pins | How to earn them |
|---|---|---|
| Glow wings | Sky plume + Flutter pin | Spot a bird with binoculars and use the bug net on grass. |
| Sun trail | Sunstone + Compass | Dig on grass and discover three different places. |
| Pearl cove | River pearl + Lake coin | Reel in a catch and look for treasure underwater. |

Choose a pattern in **Backpack → Treasures → Make patches**. Tap a missing pin to open its existing clue. When both are earned, stitch the patch and pin it to the pocket. The decoration lasts for this play session. Recipes use existing scrapbook progress and never reduce or rewrite it. A first-time player can still use every underlying tool.

## 5 · More challenges worth prototyping

| Priority | Experiment | How to decide whether it helps |
|---|---|---|
| 1 | Return to my ride. Mark the last parked ride locally and remove the marker if it moves. | Can a child find the right landing after following a wildlife clue? Avoid a marker that leads to an empty spot. |
| 2 | Two-stop bus planner. Show landmark cards and let a child choose the order of visits. | Can a child explain the route and recognize the next stop? Keep every stop skippable. |
| 3 | Creek detours. Fix one lily pad in place and invite two different crossings. | Accept any valid route. Check that Undo and free building are still obvious. |
| 4 | A dock materials study. Repeat the builder's wood grain, stone seams and water edge around one launch point. | Compare silhouette, evening contrast and rendering cost on a physical phone before extending it across the map. |
| 5 | Field notebook quiz. Use two actual discoveries and ask which habitat they share. Point a wrong answer toward a place to investigate. | Can the player explain the clue after visiting the location? Never lock a vehicle or take a pin away. |
| 6 | A tiny waterwheel. Let kids connect a stream to a wheel and send its motion to a bell. | Can a child trace cause and effect by removing one piece? Keep the circuit private, bounded and reversible. |

## Verification and limits

- **Code.** Run `npm start` and `node --test` after installing the repository dependencies. The independent suites passed 46, 48, 55, 50 and 47 tests respectively for parked visibility, controls, vehicle animation, Creek Builder and patches. All 70 passed together. All 120 merge orders produced the same tree on the stated baseline. The four earlier Backpack proposals (#19 through #22) landed while this review was in progress. On the updated [main branch](https://github.com/orzelig/brushy-creek-adventures/commit/15ef8703e37338da997735f436e6fa04c288eb87), all 120 merge orders again matched the tested result. All 87 tests passed on that combined build.
- **Rides.** Chrome at 390×844, 568×320 and 1280×720. WebKit at 320×568, 390×844 and 768×1024. Each pass exercised 14 configurations, 37 named ride actions, eight driver reversals and an automatic cab route. The browser runs used touch taps plus pointer drags on the actual stick or keyboard controls. Test setup moved the explorer beside parked rides and returned the kayak to shore for reliable exits. A second fixed-step run on the finalized code confirmed the action sequences, parked-model lifecycle and movement in both the five-change and nine-change combinations.
- **Wider game.** Five additional browser runs covered toys, speech, map zoom and pinning, the trail, six bird rounds, school sums including a wrong answer, diving, sunfish and reload. Six integrated builder trials checked three goals, both views, clear, undo and reopen. Patch tests covered all 64 combinations of six pins, several small screens and an empty-save path.
- **Two players.** Local WebSocket sessions checked the 12 small-ride actions, nine road action types, passenger seats, reboarding, driver departure, cab destination and independent workshop progress. During a builder sample, 26 outgoing frames contained only ordinary player state. There were no new network message types.
- **Privacy and security.** Scoped code review covered the save parser, UI inputs, fixed SVG artwork and existing peer action indices. No new dependencies, outbound services, typed chat, analytics or permissions were added. The production dependency audit returned zero known advisories at review time. This does not establish that every part of the existing game is secure.
- **Footage.** The ride tour uses the game's renderer, chosen locations, close camera angles, fixed time steps and synchronized game sounds. The controls and bus comparison use the real HUD with captions and fixed steps. The two workshop demos show browser interactions with tap indicators. The all-recipes recording uses a prepared local collection. The separate first-patch recording starts empty.
- **Remaining fieldwork.** A physical iPhone, thermal behavior over a long session, network latency outside the local test and children's comprehension have not been measured. On a device, try reversing under a thumb, rotating while steering, taking a ride with a friend and opening the workshops in landscape. Ask what the child expects the next button to do before offering a hint.
