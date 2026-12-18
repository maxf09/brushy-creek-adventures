# Brushy Creek Adventures

A gentle open-world game for kids, set in the real Brushy Creek neighborhood (Austin / Round Rock, Texas).
No tasks, no story, no fighting. Walk, ride, paddle, fish, dig, fly a kite — alone, or in the one online world that everyone shares.

## Play at home

You need Node.js 18 or newer.

```bash
npm install
npm start
```

The server prints two kinds of address:

- `http://localhost:8080` for the computer it runs on.
- `http://192.168.x.x:8080` for iPads and other devices on the same Wi-Fi.

On each iPad, open the Wi-Fi address in Safari. For full screen, tap Share, then "Add to Home Screen", and open the game from the new icon.

Each player picks **Play alone** or **Play online with everyone**. Everyone who plays online is in the same world (up to 40 at once; set the `MAX_PLAYERS` environment variable to change that).

If an iPad can't connect, check that it is on the same Wi-Fi as the computer and that the computer's firewall allows incoming connections for Node.

## Controls

| | Tablet | Keyboard |
|---|---|---|
| Move | Left thumb stick | WASD or arrow keys |
| Look around | Drag anywhere on the screen | Drag with the mouse |
| Zoom | Pinch | Mouse wheel |
| Action (ride, sit, cast, dig…) | Big orange button | E |
| Jump | Jump button | Space |
| Map | Tap the small map | M |

## What kids can do

- Ride bikes, scooters, skateboards and golf carts; paddle kayaks on the lake and creek.
- Swim, sit on benches, swing at playgrounds, kick soccer balls and beach balls around.
- Pull a kite, fishing rod, shovel, duck food or bubbles out of the backpack.
- Fill a scrapbook with fish caught (and released) and things dug up.
- Jump to parks, the Community Center, Great Oaks Elementary, or straight to a friend from the map.
- Talk with preset phrases and emotes only. There is no free-text chat.

## Safety choices

- No violence, no weapons, nothing to lose or fail.
- No accounts and no personal data. Names are limited to 12 letters and digits.
- Cars drive slowly and always stop for players.
- The online world is open to anyone who can reach the server's address. Things left around it reset 30 minutes after the last player leaves.

## How it is built

- `server/server.js` serves the game and runs the multiplayer rooms over WebSockets (`/ws`).
- `client/` is the game: three.js, no build step.
- `client/data/map.json` is the world, generated from OpenStreetMap.
- `tools/fetch_map.sh` and `tools/build_map.py` rebuild that file (`sh tools/fetch_map.sh && npm run map`).

The ground is flat (no real elevation) and houses share one style; streets, parks, water, trails and building footprints are real.

## Host the game on GitHub Pages

The `client/` folder is a complete static site (three.js is bundled in `client/vendor`; run `npm run vendor` after upgrading three).
`.github/workflows/pages.yml` publishes it on every push to `main`. In the repository, set Settings → Pages → Source to "GitHub Actions".

Pages can only serve files, so **Play alone** works there by itself. **Play online** needs the small server from `server/` running somewhere else:

1. Run the server on any host that supports Node and WebSockets (the Dockerfile works as is).
2. Put its address in `client/config.js`, for example `window.BCA_SERVER = 'https://your-server.example.com';`
3. Optionally set the server's `ALLOWED_ORIGINS` environment variable to the Pages address (for example `https://yourname.github.io`) so only your page can connect.

A free server that sleeps when idle is fine: the first player to go online waits while it wakes up.

### The server on Render (free plan)

`render.yaml` describes the service, so Render needs no manual settings.

1. Push this project to a GitHub repository.
2. At render.com, sign in with GitHub, choose New → Blueprint, and pick the repository. When asked for `ALLOWED_ORIGINS`, leave it empty for now.
3. When the service is live, copy its address (it looks like `https://brushy-creek-adventures.onrender.com`) into `client/config.js` and push. GitHub Pages republishes by itself.
4. In the Render dashboard, set `ALLOWED_ORIGINS` to your Pages origin, for example `https://yourname.github.io` (no path after it).

The free plan puts the server to sleep after about 15 minutes with nobody online, and the shared world's state resets when it does.

## Run on Google Cloud (Cloud Run)

Game rooms live in the server's memory, so run exactly one instance.

```bash
gcloud run deploy brushy-creek-adventures --source . --region us-central1 --allow-unauthenticated --min-instances 1 --max-instances 1 --timeout 3600 --session-affinity --cpu 1 --memory 512Mi --no-cpu-throttling
```

- `--max-instances 1` keeps every player on the same server, so there really is one world.
- `--timeout 3600` lets a connection stay open for up to an hour; the game reconnects by itself after that.
- `--allow-unauthenticated` makes the address public: anyone who has it can join the online world.

To try the container locally first:

```bash
docker build -t brushy-creek-adventures .
```

```bash
docker run --rm -p 8080:8080 brushy-creek-adventures
```

## Credits

Map data © OpenStreetMap contributors, available under the Open Database License.
