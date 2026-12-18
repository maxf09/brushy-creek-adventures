# Brushy Creek Adventures

A gentle open-world game for kids, set on the real map of Brushy Creek (Austin / Round Rock, Texas).
No tasks, no story, no fighting. Walk, ride, paddle, fish, dig and fly a kite — alone, or in the one online world everyone shares.

**▶ Play now: https://orzelig.github.io/brushy-creek-adventures/**

It runs in the browser on tablets, phones and computers. Nothing to install and no account to make.

This is a community game. Kids just play. Parents and neighbors are welcome to help build it: see [Help build the game](#help-build-the-game).

## For kids: how to play

Pick how your explorer looks, type a name, then choose **Play alone** or **Play online with everyone**.

| | Tablet | Keyboard |
|---|---|---|
| Move | Left thumb stick | WASD or arrow keys |
| Look around | Drag anywhere on the screen | Drag with the mouse |
| Zoom | Pinch | Mouse wheel |
| Action (ride, sit, cast, dig…) | Big orange button | E |
| Jump | Jump button | Space |
| Map | Tap the small map | M |

Things to try:

- Ride bikes, scooters, skateboards and golf carts; paddle a kayak on the lake and creek.
- Swim, sit on benches, swing at the playgrounds, kick balls around.
- Open the backpack for a kite, fishing rod, shovel, duck food or bubbles.
- Fill your scrapbook with fish you caught (and let go) and things you dug up.
- Open the map to jump to a park, the Community Center, Great Oaks Elementary, or a friend.

On an iPad, tap Share → "Add to Home Screen" in Safari to play full screen.

## For parents: what to know

- **No violence.** No weapons, nothing to lose or fail. Cars drive slowly and always stop for players.
- **No accounts, no ads, no tracking.** The game stores only the chosen look, name and scrapbook, and only on the device.
- **No free-text chat.** Players talk with a fixed set of phrases and emotes.
- **The online world is public.** Anyone with the link can join it, and each player's typed name (up to 12 letters and digits) is shown to the others. Ask your kids to use a nickname, or have them choose **Play alone**.
- **The online world naps.** It runs on a free server that sleeps when nobody is online; the first player back waits up to a minute while it wakes up.

## Help build the game

You don't need to be a game developer. Good first changes are small: a new thing to find when digging, a new phrase, a new hat, a missing bench at your park.

1. Read [CONTRIBUTING.md](CONTRIBUTING.md). It walks through your first pull request step by step, including if you have never made one.
2. Look at the [open issues](https://github.com/orzelig/brushy-creek-adventures/issues) for ideas, or open one to suggest your own.
3. Send a pull request. Once it is reviewed and merged, the change is live for every kid within a couple of minutes.

Kids can help too: they are the best source of ideas and the best testers.

## Run it on your own computer

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
```

```bash
npm start
```

Then open `http://localhost:8080`. The server also prints a Wi-Fi address (`http://192.168.x.x:8080`) that iPads on the same network can open, and "Play online" then means everyone on your Wi-Fi.

## How it is built

- `client/` is the whole game: plain JavaScript and three.js, no build step. Edit a file, reload the page.
- `client/data/map.json` is the world, generated from OpenStreetMap by the scripts in `tools/`.
- `server/server.js` is the small server that connects players in the online world.

The streets, parks, water, trails and building footprints are real. The ground is flat and houses share one style.

How the public copy is hosted (GitHub Pages plus a free Render server) is in [docs/HOSTING.md](docs/HOSTING.md).

## Credits

Map data © OpenStreetMap contributors, available under the Open Database License.
3D engine: [three.js](https://threejs.org) (MIT License).
