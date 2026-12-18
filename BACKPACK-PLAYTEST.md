# Brushy Creek Adventures in motion

**18 December 2026 · Backpack and Say playtest**  
[Watch all the actions in 42 seconds](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/038257b0d07fb56850b5ee2f4b84afc7954ba166/brushy-creek-in-motion.mp4) · [Illustrated guide (PDF)](brushy-creek-in-motion.pdf) · [Earlier five playtests](PLAYTEST.md) · [Original review](REVIEW.md)

Try the three changes separately or together. Start in an open patch of park with a friend nearby. The video uses the game's 3D renderer with a close camera, fixed time steps and captions. The phone views in the guide show the normal controls. The media lives on the review branch and adds no download to the game.

## 1. Take turns with the backpack

| Try this | What to watch for |
| --- | --- |
| [Do a yo-yo trick](motion-yoyo.gif) | Watch the string unwind from the wrist, then wait for the catch. Play five times to see Sleeper, Walk the Dog, Rock the Baby, Around the World and Elevator. A tap during a trick leaves it running. |
| [Jump rope](motion-rope.gif) | Count the striped rope passing under both feet. Five turns in 3.5 seconds earn five skips. Start again right away and have a friend count ten across both sets. |
| [Throw the plane](motion-flight.gif) | Find the center fold, blue edges and warm stripes while holding it. Throw once from the ground. After landing, tap Jump and throw again before touching down. On a keyboard, press Space then E. |

The old plane used a flattened sphere and a random distance. The folded model glides 14 game metres forward from the release point. A jump gives it 22 metres and a barrel roll. Reduced motion keeps the extra distance and removes the roll and sideways sweep. Try switching to Hands during flight. The plane should finish the trip and award credit once. Switching tools before a yo-yo catch or the end of a rope set cancels that trick.

**Limits.** The plane follows a set path. It can pass through scenery. Each browser animates from its own view of the player, so a friend's timing and landing position can differ a little. Aim for open grass when comparing throws.

**Two timing fixes.** On the old build, selecting a plane and immediately tapping the action button could still trigger a cartwheel. The button now refreshes on selection. In a separate two-player test, consecutive sets could leave a friend's rope stuck overhead if the idle update went missing. The observer now sees the next turns even without that update.

## 2. Make a disappearing chalk trail

[Watch a rainbow smudge and disappear](motion-chalk.gif). Choose **Chalk** and draw. Walk through the picture, stop, then step clear and double back. One pass drags colour in the direction of the step. The next removes it. Pausing or turning on the same spot should leave the streaks in place.

Try drawing three pictures along a path. Jump over the first, smudge the second, and erase the third. Ask another player to cross the path. Chalk stays on the artist's device for this session, so other players cannot erase it. The watering can's flowers stay put. The school chalk activity uses the same drawing behaviour.

The contact radius is 0.92 game metres. Walking beyond 1.1 metres enables another pass. A smudge reuses the drawing's texture. Erasing and trimming the existing 40-mark list release the drawing resources.

## 3. Talk with your hands

Open **Say**. Face a friend and try [Hi!](motion-hello.gif) for a wrist wave. Start running, then choose [Follow me](motion-follow.gif). The explorer looks back and curls a hand inward while moving. The other player decides whether to follow.

**Look!** points to one side. **Race you** takes a runner's stance. **Thanks** brings a hand inward for a bow. The three existing actions, Wave, Dance and Cheer, still work. A spoken phrase keeps its bubble during a full-body trick. Reduced motion holds poses and avoids repeated beckoning.

## What passed

Tested against upstream `2951414`. Each branch starts from that revision. From a checkout with dependencies installed, run `node --test` and `npm start`. Use two separate browser profiles on the same local server to compare the sender and observer.

| Check | Result |
| --- | --- |
| Each branch alone | Backpack toys 38/38, chalk 34/34, Say 34/34. Each count includes the base suite. |
| Combined builds | 44/44 together. 46/46 with the outfit preview from [#12](https://github.com/orzelig/brushy-creek-adventures/pull/12). All six merge orders produced the same files, as did all 24 orders including the preview. |
| Two players | The observer saw five distinct yo-yo poses and ten lifts in two rope sets, with no spectator credit. Both clients showed the two flight distances. Checked all eight Say choices and bubble expiry. |
| Rapid input | Chrome and WebKit reproduced the stale action before the fix. Both then launched the long flight on the same frame as Jump and started the first yo-yo trick after a quick switch. |
| Regression checks | Map drag, zoom, pin and recentre, trail start and pause, six bird questions, a wrong answer and three pond puzzles, diving, sunfish, backpack and saved progress after reload. Separate checks covered hoop and disc throws, resource cleanup and a simulated GitHub Pages subpath. |
| Privacy and dependencies | No new dependencies, free text, tracking, external requests, save keys or server changes. Toy poses reuse the movement field, the plane uses a fixed effect and one jump flag, and gestures reuse preset choices. The production dependency audit reported zero known advisories. This is a scoped check, not a security guarantee. |

All five automated browser runs completed without recorded browser errors. WebKit used 320 × 568, 390 × 844 and 768 × 1024. Chrome used 568 × 320 and 1280 × 720. The tests used simulated touch and scripted positioning to reach distant activities. They do not establish performance or thumb comfort on a physical phone.

**Next device check.** On an iPhone, try Jump and Throw with two thumbs, then switch quickly from the plane to the yo-yo. Rotate the phone and try the rope at the usual camera distance. Check whether the cord stays visible against both the sky and the path, and whether another player can read the beckon from behind.
