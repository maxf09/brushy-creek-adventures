# Brushy Creek Adventures · Game review and playtest guide

**18 December 2026** · [Illustrated review, 6 pages](brushy-creek-review.pdf) · [Offline HTML edition](brushy-creek-review.html) · [Five more play ideas](PLAY-IDEAS.md)

The lake, shops, schools and trails make this a place where children can pick their own adventure. The first goal is simple. Can a child get moving, choose something interesting and bring back a memory of it without an adult giving directions?

The PDF preserves the first review, including its seven-test result and the screenshots from that build. This guide adds the second review after the indoor and vehicle updates. The combined version now passes **10 Node tests**. Each PR has its own scope and can be reviewed separately. GitHub shows the latest merge status.

![The lake path with a bright backpack, a marked dock and controls on opposite sides](combined-844.png)

## 1. Steer with one thumb

[PR #1 · Phone controls](https://github.com/orzelig/brushy-creek-adventures/pull/1)

At 390 × 844, a transparent part of the action-button row intercepted touches in the middle of the joystick. Sampling a 3-pixel grid across the visible circle in WebKit showed that 19% of the points reached the joystick before the change and 100% reached it afterward. This measures touch routing on the simulated layout. A physical iPhone playtest is still important.

<img width="230" alt="Previous button row crossing the stick" src="safari-base-390.png"> <img width="230" alt="New separated thumb controls" src="controls-390.png">

**Try it.** Grab each arrow, then drag diagonally. While moving, turn the camera with another finger, tap Jump and let go outside the circle. Switch apps, come back and rotate. The explorer should stop after release, with no continuing drift. Verify the white arrows stay clear of Backpack, Say, Jump and the orange button.

## 2. Find the first treasure

[PR #2 · Backpack treasures](https://github.com/orzelig/brushy-creek-adventures/pull/2)

Start on the path with **Backpack → Treasures → Spot birds → Use binoculars → Look for birds**. Return to the pocket to see the Sky plume and the name of the bird. Each missing picture gives a clue. The first valid search for a bird, bug or dig find succeeds.

| Keepsake | What to try |
| --- | --- |
| Sky plume | Look for birds outdoors. A turtle stays in the scrapbook and does not earn a feather. |
| Flutter pin | Stand on grass and use the bug net. |
| Sunstone | Dig on grass with the shovel. |
| River pearl | Cast by the lake. Tap Reel in when the button lights up. |
| Compass | Discover three different named places. Map visits count. |
| Lake coin | Pick up the red bag on the dock. Swim into deep water, dive and use Look for treasure with empty hands. The underwater boxes are scenery in this version. |

<img width="245" alt="All six earned pins in the backpack" src="all-earned.png">

**Second review.** An older scrapbook still earns credit. Browser storage can be full or unavailable. The game now lets the player keep exploring in memory and shows a warning in the backpack when new finds cannot be saved. It leaves any unreadable original in place. There is no cloud sync. On a shared browser, players share that browser’s scrapbook.

Five activities appear in more than one place, so there are 199 distinct saved names across 204 entries. Three picnic pavilions now offer the previously missing birthday party, charades and story actions. The order of the original online activity identifiers stays the same.

## 3. Find the way back

[PR #3 · Explorer and map visibility](https://github.com/orzelig/brushy-creek-adventures/pull/3)

The pack and brighter lake help separate the explorer from the ground. The small map shows north, the player’s heading and the camera’s view. Its radius changes from 90 game meters on foot to 210 on a ride. At a 390-pixel screen width the full map’s “You” label now renders at 13 CSS pixels, up from about 4. At the dock, the gear sign stays readable until pickup.

**Try it.** Drop a pin, rotate the screen and use Go to my pin. Go into a shop. The map should locate the entrance and the exit sign should be visible when you face the door. With two local players, open the map and have the other explorer go indoors or leave. Tapping their name should keep you in place and explain what happened. Try again when both are outdoors away from the map edge. Visiting should work again.

## 4. Leave a ride

[PR #4 · Passenger travel](https://github.com/orzelig/brushy-creek-adventures/pull/4)

Start two local players. Have the driver choose Great Oaks Elementary School. The passenger should see the full stop name, be able to get out, or use the map to go to H-E-B while the driver keeps the cab. Reboard and repeat with the return-to-lake button in Settings. The passenger should stay at the new location.

The driver and passenger use short preset destination codes. An ambiguous older label falls back to a general ride message. The client works with the prior server. The additional server check takes effect on the next multiplayer server deployment. The vehicle reconnect changes from the owner are preserved.

**Next improvement.** Five of 13 route calculations from the starter cab ended more than 100 game meters from the requested landmark. The largest gap was 245 meters to Granite for the State Capitol. That is straight-line distance from the road endpoint, not a measured walking path. Show a final direction arrow and offer a shortcut to the landmark.

## Verification and remaining checks

| Area | What was checked locally |
| --- | --- |
| Touch and display | Chrome and WebKit across 10 layout sizes. Multiple fingers in Chrome. Three graphics settings, dive and surface, map rotation and pin travel. |
| Progress | Six earned treasures after reload. Twelve browser checks covering clean and existing saves, disabled or full storage, unreadable data and an empty JSON value in each engine. |
| Multiplayer | Two local players, passenger exit, indoor friend visits, stale map selections and rejoining outdoors. Eight ride layouts. |
| Indoor areas | Grocery store, fire station, school, community center and restaurant. The map returns to the outdoor world. |
| Code and packaging | All 10 combined Node tests passed. JavaScript syntax and whitespace checks passed. A local copy with GitHub Pages asset versions also loaded, awarded a pin and restored saved progress. |
| Privacy | The four changes add no trackers, new permissions or free-text chat. The pocket stays local. In online play, other players can still see preset discovery events, nicknames and in-game activity. |

To repeat the checks in a checkout containing these changes, run the following from the game directory.

```sh
npm ci --ignore-scripts
node --test
npm start
```

Open the local address printed by the server. Use separate browser profiles to simulate two children with separate scrapbooks. The browser walkthroughs above also used scripted positioning to reach distant landmarks. These were local checks with simulated touch layouts. Physical iPhone testing, a supervised child playtest and completing every scrapbook entry are still outstanding. The review did not test the public multiplayer service.

## A five-minute family playtest

1. Ask the child to walk to the lake, turn and jump. Watch the first attempt without pointing at the screen.
2. Ask “What would you like to keep in your backpack?” Let them choose a clue and try a tool.
3. Ask them to show you their find and choose a second place to visit.
4. In a private test browser, reload the game. See whether they can find their pin again.
5. Write down the first place they needed help. Avoid recording names, photos or location information.

Read the [next five experiments](PLAY-IDEAS.md). They build on the game’s existing tools and places, with no shop currency, streak penalties or new chat.
