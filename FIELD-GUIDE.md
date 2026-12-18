# Brushy Creek Adventures · Three ways to explore

[Four-page illustrated guide](brushy-creek-field-guide.pdf) · [Earlier gameplay review](REVIEW.md) · [Earlier PDF](brushy-creek-review.pdf) · [More play ideas](PLAY-IDEAS.md)

These are three optional activities built against `orzelig/brushy-creek-adventures` at `aeb226e`. Each branch can be reviewed separately. The screenshots come from local game builds. The research used published game descriptions, creator notes and field guides. We have yet to observe children playing these changes.

## 1. Follow a clue around the lake

Open **Map → Treasure trail → Start the hunt**. Follow the needle, which turns with the view. A nearby chest opens automatically on foot. Tap the compass to see the current clue, pause or face the next chest. When far from the route, the start button explicitly offers a trip back to the lake.

<img width="226" alt="Illustrated route from the dock to the picnic area" src="lake-card.png"> <img width="226" alt="Explorer approaching the chest beside the dock" src="lake-near1.png"> <img width="226" alt="All three stops marked complete" src="lake-done.png">

| Landmark | What a child can recognize | Scrapbook prize |
| --- | --- | --- |
| Dock | Planks stretching into the water | Dock key |
| Splash pad | Water jumping out of a yellow sun | Splash crystal |
| Picnic spot | Table beside a bench | Golden acorn |

[Find the Monkeys on Roblox](https://www.roblox.com/games/9213521026/Find-the-Monkeys) rewards searching a map. [Geocaching’s hint guidance](https://www.geocaching.com/blog/2023/11/take-the-hint-give-a-clue/) informed the clues. Here each clue also has a picture and a way to turn the view toward the destination. The route uses game coordinates only. No GPS, timers or competition are involved.

**For review.** The distances and progression live in `client/js/laketrail.js`. The interface in `client/js/trail.js` reuses one mesh. A four-metre radius leaves the action button free for activities at the dock and table. First-time rewards use the existing scrapbook. Reloading resumes at the first missing prize when storage is available. Replaying never duplicates an entry. The six original backpack pins are unchanged.

**Try it.** Open a second player, walk the route with the thumb stick, pause after the first stop and reopen the clue. Check that the second player receives no reward. Finish, reload and replay. The next player must still be able to collect each prize in their own browser profile.

## 2. Look closely at a bird

Choose **Backpack → Bird quiz**. Compare the three pictures. Each of the six birds gets one turn, with the card order and correct position shuffled. A wrong answer removes one option and offers a clue. A correct answer explains one fact, then waits for the player.

<img width="248" alt="Three illustrated water birds in Bird detective" src="bird-phone.png"> <img width="248" alt="A second clue after a missed answer" src="bird-hint.png">

[Cornell Lab’s Merlin](https://www.merlinbirds.org/) narrows a match using observations. [Play Nintendo](https://play.nintendo.com/activities/skill-quizzes/) demonstrates short skill quizzes. The original questions here emphasize bill, neck, face and tail shapes, so a child can reason from the pictures without relying on color alone.

**For review.** The deck and the dialog live in `client/js/birds.js`. Questions use the same species as the existing binocular activity. The quiz keeps its place when closed, then resets on reload. Only real in-game sightings count toward the scrapbook. The quiz uses no microphone, camera or location permissions.

**Try it.** Choose both incorrect cards in a round. Check the hint, close the quiz, open Treasures, then return. Finish all six rounds using the keyboard or touch. Confirm that the scrapbook has no new bird records. Test the same steps on a small screen in landscape.

## 3. Choose an evening by the lake

In **Settings → Sky**, select **Sunset**. Day remains the default. The sun, shadows, clouds, fog and reflection belong to the same scene. Look over the grass for fireflies on Balanced or Pretty. Fast skips the particles. On short landscape displays the location label may cover the sun until the player looks up.

![Evening at the dock with fireflies](sky-horizon.png)

[Roblox’s lighting tutorial](https://create.roblox.com/docs/tutorials/curriculums/core/building/customize-global-lighting) helped frame a coordinated sky and lighting change. [Minecraft’s Spring to Life release notes](https://feedback.minecraft.net/hc/en-us/articles/35298208390797-Minecraft-Java-Edition-1-21-5-Spring-to-Life) inspired small local signs of life. The artwork and shader code here were created for Brushy Creek.

**For review.** `client/js/evening.js` restores daylight on demand. The sky is a local preference. The fireflies use one point cloud, updated when the player crosses a grid boundary. At the starting view, the sampled cloud added one draw call and zero triangles on Balanced and Pretty and no draw call on Fast. These measurements do not predict an iPhone’s battery use or frame rate.

**Try it.** Change the sky with Space and Enter, then use an arrow key immediately after Done. Try reduced motion, all three graphics levels, a shop and a dive. Change the sky underwater and check it after surfacing. A second player should be able to keep daylight while walking alongside.

## What was validated

Run `npm ci`, `node --test` and `npm start` from the checkout. Use two browser profiles for multiplayer so they have separate local storage.

- The combined build passed 19 Node tests. The browser checks used WebKit and Chrome with simulated mobile sizes and a local multiplayer server.
- Touch input completed the route, including a run at sunset with a quiz break. The map pin and passenger tests covered moving to a destination, leaving a ride from the map and returning to the lake.
- The new features add no package dependencies, tracking, external services, chat, player-supplied text or networking protocol. Each uses local game data. The existing public multiplayer environment still needs parental judgment. These checks cover the changes and do not certify the whole service.
- A physical iPhone test and a supervised playtest with children remain open. Ask the child to find one chest without coaching, notice what they try after a wrong answer and see whether they can return to Day. Try both orientations and interrupt a thumb-stick drag.

## What to try next

1. **Take a bird clue outdoors.** After a question, let the child choose shore or woods, equip binoculars and look for any matching species. Give a clue after an unsuccessful sighting. First observe whether children can explain why they chose the habitat. [Fisch’s creator describes how different places reward exploration](https://devforum.roblox.com/t/creator-spotlight-woozynate-makes-a-splash-with-fisch/3269481).
2. **Make a private souvenir shelf.** Let kids arrange three favorite discoveries at the community center and swap them freely. Check whether they can tell the story of a find. [Geocaching’s small treasure collections](https://www.geocaching.com/blog/2025/02/the-first-treasure-collections-coming-march-17th/) offer a reference for a collection with a clear finish.
