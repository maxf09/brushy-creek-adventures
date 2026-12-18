# Brushy Creek Adventures · movement playtest

*18 December 2026 · Five independent changes for review*

Hold the top of the stick, W or ↑ on open ground. After about one second the explorer runs at twice the usual pace. Turn to get a walking pace back when lining up with a ride or a toy. The action button shows which one a tap will use.

| Change and source | Tests on its branch | Video |
| --- | ---: | --- |
| [Hold to run](https://github.com/maxf09/brushy-creek-adventures/commit/2e54d19c58c18edb77787e68f72f5449fd53f9b1) | 85 | [Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/d13e71d5c1f2cc1e23952f4e06abeb6adcd67f54/hold-to-run.mp4) |
| [Scooter and bicycle](https://github.com/maxf09/brushy-creek-adventures/commit/9096da656be91e8a7ab9cbb12ff5dc1003c324d4) | 83 | [Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/d13e71d5c1f2cc1e23952f4e06abeb6adcd67f54/push-and-pedal.mp4) |
| [Kayak wake](https://github.com/maxf09/brushy-creek-adventures/commit/144a561bc52b50955ce7f5447bb3d244530248eb) | 85 | [Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/d13e71d5c1f2cc1e23952f4e06abeb6adcd67f54/kayak.mp4) |
| [Action cues](https://github.com/maxf09/brushy-creek-adventures/commit/b65e387a290c5e984f5348eaf4cbafb69c01723d) | 82 | [Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/d13e71d5c1f2cc1e23952f4e06abeb6adcd67f54/action-cues.mp4) |
| [Paper plane](https://github.com/maxf09/brushy-creek-adventures/commit/a62f3686077848a07562767cbe6a3f5aa89fbe58) | 82 | [Gameplay](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/d13e71d5c1f2cc1e23952f4e06abeb6adcd67f54/paper-plane.mp4) |

The separate branches start at `8e6f871`. All 120 orders of the five changes produced identical files on `5428156`. The combined build passed **106 tests**, including the builder and treasure patches. Branch test counts overlap. The clips show browser gameplay on a local server, with staged starts, close cameras, captions or fixed frame steps for comparison. Different clips show different combinations of the proposals.

## 1. Outdoor running

- Hold the top of the stick, W or ↑. A tap or partial push stays at walking speed. A turn, release, loss of focus or interrupted touch clears the run. Keep moving to earn it again.
- Charging starts once speed reaches 4 game units per second. The delay is 0.85 seconds from that point. Forward input must reach 0.88. Lateral drift up to 0.35 starts a run and up to 0.45 sustains it. The two thresholds give a thumb some room to wobble.
- Existing acceleration brings full input from 6.2 to 12.4. The five fixed-step browser tests showed the 2× badge at 0.94 seconds, then a return to 6.2 on a turn and zero after release. Frame-rate tests cover 15, 30, 60 and 120 updates per second.
- The run applies only outdoors on foot. The controller checks actual progress and subdivides faster movement for collision checks. Rides and swimmers retain their existing limits. Both players derive stride from the existing speed field.

## 2. Scooter and bicycle

[Side-by-side scooter comparison](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/d13e71d5c1f2cc1e23952f4e06abeb6adcd67f54/scooter-push.mp4)

- Mount the scooter and watch from the side. The support shoe stays on the grip. The pushing shoe reaches the ground, travels backward, lifts and returns. Stop, hop, tailwhip, then step off. Reduced motion uses a coasting pose during travel.
- Ride the bicycle slowly and then increase speed. The seated rider bends each knee as its pedal comes up. Opposing crank positions and level platforms keep both feet attached through a wheelie. Distance governs rotation, so the pedals stop with the bike.
- Tests sample shoe and pedal transforms and verify the ordinary legs return after the ride.

## 3. A wake that follows the turn

- Paddle away from shore, turn a corner and let go. The stern draws a widening pair of foam edges. The curve stays on the path the boat took. It fades after the boat stops.
- A moving kayak uses one dynamic mesh with at most 64 samples. Samples expire after 1.35 seconds, or 0.72 with reduced motion. Parked kayaks allocate no wake geometry. Water checks break the strips at shore. Long interruptions and large jumps reset the path.
- Two connected players saw the same turn and the fade. Disconnecting the paddler removed the other player's wake geometry.

## 4. Reading the next action

[Six views of the button](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/d13e71d5c1f2cc1e23952f4e06abeb6adcd67f54/action-cues.jpg)

| Color | Meaning | Example |
| --- | --- | --- |
| Lavender | Use a backpack item | Do a yo-yo trick |
| Mint | Board or drive | Paddle kayak |
| Peach | Leave a ride | Hop off |
| Gold | Nearby activity | Take the diving gear |
| Orange | Wave | Wave |

The icon, accessible label and displayed text change together. A short ring replaces repeated pulsing, and reduced motion skips it. Walk up to a bicycle with the yo-yo equipped, then walk away. The rider cue takes priority and the original toy returns. The button stays in place.

The button rechecks a tap when a ride becomes unavailable. A bite arriving just before a tap on Stop fishing still reels in the fish. Two-player checks used a 12-character driver name, then boarded and exited with a toy equipped.

## 5. Paper plane

[Matched WebKit flight frames](https://raw.githubusercontent.com/maxf09/brushy-creek-adventures/d13e71d5c1f2cc1e23952f4e06abeb6adcd67f54/plane-comparison.png)

The folded model scale changes from 0.87 to 0.62 on every device. The matched 390 × 844 WebKit frame measured 97 pixels before and 68 after. The apparent size varies with the camera.

Launch from the ground for 14 m. Jump and throw for the existing 22 m roll. New trails follow both wingtips over the preceding 0.24 seconds and fade over the last 0.14 seconds. Both strips share one draw. Reduced motion omits the trails and roll while keeping the longer flight. Checked rapid taps, switching to Hands in flight, same-frame jump and throw, keyboard control, local credit and remote cleanup.

## Verification record

| Pass | Coverage | Result |
| --- | --- | --- |
| Speed and focus | Stick or keyboard in 320 × 568, 568 × 320, 390 × 844, 1280 × 720 and 768 × 1024 | Five passes |
| Action cues | Chrome at 320 × 568, 390 × 844 and 568 × 320. WebKit at 320 × 568, 390 × 844 and 480 × 320 | 44 states per layout, 264 checks |
| Rides | Six Chrome and WebKit layouts, including portrait, landscape, tablet and desktop | 14 rides and 37 actions per layout |
| Full routes | Three WebKit layouts and two Chrome layouts | Five passes covering map, treasure trail, quizzes, underwater finds, toys, gestures, saved progress and reload |
| Multiplayer | Two local browser clients | Running and stopping, the first bite, ride tricks, wake cleanup, flight and independent motion preferences |

For a repeat check, run `npm ci`, `node --test` and `npm start` in a clean checkout. Use two browser sessions on the local server for the multiplayer steps. Try both normal and reduced motion. The browser automation used staged positions to get to each activity quickly.

### Scope and remaining checks

These changes add no dependency, backend endpoint, network message type, saved field, external asset request or user-entered content. The player name stays in text content. The production dependency audit reported zero known vulnerabilities. This was a scoped defensive review, with no claim that the whole game is free of defects.

Phone views were simulated. A real iPhone and a child playtest remain useful for checking thumb comfort, orientation changes, readability outdoors and frame rate near a crowded dock. In the touch simulation a second finger could jump or drag the camera while running. Opening Settings with that second finger was unreliable, so release movement before opening Settings.
