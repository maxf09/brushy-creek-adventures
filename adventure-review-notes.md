# Brushy Creek Adventures · missions, scenery and sports

18 December 2026 · Review of main at `35287de`

The newest author changes already include free play in eleven sport settings, treasure pins and patches, building for Pip, bird quizzes, sunset, and the improved movement and toys. This round proposes five independently reviewable changes to build on those mechanics.

## Design references

| Pattern considered | How it informs the game |
| --- | --- |
| [Roblox experience badges](https://en.help.roblox.com/hc/en-us/articles/203313620-What-are-Badges) | Optional themed achievements with permanent visual recognition. |
| [Minecraft archaeology](https://www.minecraft.net/en-us/article/decorated-pot) | Discovered objects reveal a story when the player works to uncover them. |
| [Animal Crossing exploration](https://animalcrossing.nintendo.com/new-horizons/explore/) | Collect discoveries and learn about them at your own pace. |
| [PBS KIDS Nature Cat scavenger hunt](https://parents.prod.pbskids.org/parents/crafts-and-experiments/nature-cat-scavenger-hunt) | Active observation around familiar places. |
| [National Park Service fossil guide](https://www.nps.gov/subjects/fossils/about-fossils.htm), [fossil mollusks](https://www.nps.gov/articles/000/fossil-mollusks.htm), [impressions](https://www.nps.gov/articles/000/impressions-and-compressions.htm) | Short accurate facts, imaginary fossils and a leave-real-fossils-in-place reminder. |
| [Lady Bird Johnson Wildflower Center](https://www.wildflower.org/expert/show.php?frontpage=true&id=3017), [native plants](https://www.wildflower.org/expert/show.php?frontpage=true&id=5149) | Original low-poly native-inspired flower silhouettes. |

## Proposals

### 1. Adventure Club

[Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/adventure-club.mp4) · [Overview](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/missions-overview.jpg) · [Badge](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/mission-badge.jpg)

Open Backpack → Missions. Lake Ranger, Toy Lab, Ride Rally and Good Neighbor cover 13 real activities. Optional tracking displays the next unfinished step, offering an item or map shortcut. Existing scrapbook progress counts. Missions have no expiry, costs or penalties, and the tracked selection is session-only.

Implementation uses the existing discovery callback without replacing the treasure update. Completion is derived from the player's scrapbook. Tested the Toy Lab on five screen sizes, and the other three missions with two online players. The school bus may take priority as an action near the library; the hint tells kids to approach the other side. Verified actual touch and keyboard movement to the library.

### 2. Fossil field kit

[Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/fossil-field-kit.mp4) · [Collection](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/fossil-collection.png)

Open Backpack → Treasures → Fossil field kit, equip the shovel and dig on open grass. The opt-in kit opens an illustrated tray. Tap or swipe nine soil patches, then identify a spiral shell, a dinosaur tooth or a leaf impression. Each offers a clue and fact. Wrong answers leave the tray available for retry. Completed studies stay in the scrapbook. Partial excavation can resume in the same session. Existing ordinary digging and finds still work.

The tray uses canvas illustrations and semantic buttons with keyboard activation. All three studies were completed and verified after reload. Tests covered invalid tile indices, duplicate brushes, prior ordinary finds, a touch swipe, keyboard/tap brushing, a wrong identification, closing/reopening the tray, ordinary digging, and a second player's independent collection. An integration test placed a bike at the arranged dig position through earlier server tests, causing the contextual action to change. The online retest on a fresh combined server passed.

### 3. Texas spring scenery

[Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/meadow-walk.mp4) · [Matched before and after](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/meadow-comparison.png)

Three original flower silhouettes inspired by bluebonnets, paintbrush and firewheels, varied grass, and a warmer trail surface add interest near the lake. The geometry is instanced, world placements are seeded, and flower placement avoids paved sports areas and shoreline sand. Fast mode omits the new instances. Reduced motion keeps the flowers still.

Matched spawn view in Chrome, 390 × 844, Balanced quality, measured 1,023,703 → 1,085,256 rendered triangles (+6.0%) and 80 draw calls in both. The sampled walk added about two draws. These are rendering counters, not a measured iPhone frame rate. Chrome and WebKit checked the mobile layouts, all graphics modes, live mode switches and sunset.

### 4. Real sports visibility and feedback

[Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/sports-timing.mp4) · [Matched target comparison](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/5208c3c4c6066196abfe44ccba149afd555f18a0/sport-target-comparison.jpg)

Basketball gets a visible ring and net; disc golf gets recognizable chains and basket. Timed activities use a steady Wait/Now label with a visible target cue. This helps when the glow alone is difficult to see, and also supports reduced motion. Races show countdown and distance, with a Stop race action. Map travel cancels an unfinished race or hopscotch instead of crediting it or pulling the player back.

Played basketball, disc golf, baseball, tetherball, hopscotch, race, tennis, volleyball, four square, indoor basketball and ping-pong, and soccer. Tested phone-sized Chrome and WebKit (including reduced motion), peer score visibility without duplicate journal credit, and race cancellation. The clips use staged positions and in some cases fixed frame steps.

### 5. Server reliability

The local review reproduced server exceptions from a malformed URL and an unexpected JSON object type. The fix safely handles path decoding, validates names and appearance field types, rejects invalid entity IDs and position tuples, and uses a prototype-free entity dictionary. It retains historical seven-field player state and the current ten-field state. It does not add new network message types or persistent server data.

The private local replay passed after the fix. Both clients exchanged valid movement, mount/drop and ball updates following invalid requests, and the health endpoint remained available. The production npm audit reported zero known vulnerabilities. This is a focused input review, not a comprehensive security audit or a guarantee against misuse of the public multiplayer world.

## Verification record

- 121 unit tests passed on the final combined build. There were 106 on the original base.
- All 120 merge orders of these five branches produced identical trees on the tested base.
- Six Chrome/WebKit layouts passed all 14 rides and 37 ride actions per layout.
- Five layouts passed walking, sprint, steering and release checks.
- Five regression routes covered map gestures, quizzes, lake and underwater treasures, toys, speech and saved progress/reload.
- The combined build passed two-player mission, sports, fossil, sprint and fishing checks.
- No new dependencies or third-party asset requests. Review assets remain on a separate fork branch.
- Physical iPhone, low-end hardware and children were not available for playtesting. Browser launch and renderer counters cannot establish comfort or actual device frame rate.

## Ideas to investigate after this round

| Idea | Why it could add replay value | Small first version |
| --- | --- | --- |
| Photo bingo | Give camera play a goal without storing real photos | Three illustrated prompts that turn into local stamps when a matching in-game object is seen. |
| Trail nature journal | Give repeated outdoor exploration a reason | A small set of flowers, animal tracks and birds to identify by picture clues. |
| Picnic delivery | Connect travel with small helper activities | Choose a picnic item at H-E-B and bring it to one park. A friendly arrival animation completes the trip. |
| Builder challenge cards | Connect the builder to real locations | Build a bird perch, shade shelter or garden using existing blocks and undo. |
| Pond ecology puzzles | Vary the quiz interaction | Match animals to their habitat, with pictures, hints and time to retry. |

All ideas should remain optional, locally recorded, free, and suitable for solo play.
