[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Adnanhasim8/makefun-turkey-run-game-20261129/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Adnanhasim8/makefun-turkey-run-game-20261129/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Run: 7 Zones, 12 Dishes, 1 Great Escape

A complete turkey escape game that plays offline in a desktop browser from static
files. You are the turkey. Thanksgiving is coming, Farmer Jed has the oven hot and
the carving knife out, and the only way out is a 3,000 m run through the farm to
Freedom Woods — or dinner.

## Named systems (depth, counted)

- **7 Escape Zones** — Farmyard, Cornfield, Pumpkin Patch, Hay Barn, Kitchen Garden,
  The Kitchen, Freedom Woods. Each zone raises the speed and the hazard mix; the
  palette, ground and verge dressing change with it.
- **12 Feast Foods** — Corn on the Cob, Pumpkin Slice, Cranberries, Dinner Roll,
  Gravy Boat, Stuffing, Sweet Potato, Green Beans, Apple Pie Slice, Golden
  Drumstick, Harvest Salad, Apple Cider. Eating a food scores +50 and pushes Farmer
  Jed back; collecting all 12 types in one run pays the **Full Feast bonus (+500)**.
- **5 Hazards, each with its own counter** — Carving Knife (jump it), Oven Blast
  (jump it), Rolling Pumpkin (switch lane), Farmer's Net (Gobble Burst through it),
  Gravy Slick (switch lane). Every hazard carries its counter on screen.
- **Farmer Jed's 4 Moods** — Searching, Spotted, Chasing, Cornered — driven by the
  live gap in metres between turkey and farmer, shown as a bar in the HUD with his
  taunt. Food and near misses push him back; hits and dawdling let him close in.
- **3 Feathers** — the turkey's lives. A hit costs one feather and lets Jed close
  6 m. Lose all three, or let the gap close to zero, and you are **CAUGHT**.
- **Gobble Burst** — a Space dash on a 3-second cooldown that smashes straight
  through any hazard in your lane.
- **One deep mechanic, done well**: a 3-lane runner where every row is survivable,
  speed and density grow by zone, and the chase is a resource — distance, food and
  near misses are all ways to buy room from the farmer. Reach 3,000 m and you are
  **ESCAPED**.

## Screens

Title screen (with the counts, the controls and the best score) → a run in play
(HUD: score, distance / 3,000 m, feathers, feast 0–12, zone, farmer gap bar,
Gobble Burst meter, toast messages) → a **CAUGHT** or **ESCAPED** end screen with
full run stats and a restart (click RUN AGAIN or press R).

## Controls

- **← → / A D** — switch lane (or click the ◀ ▶ buttons)
- **↑ / W** — jump the knife and the oven (or click JUMP)
- **SPACE** — Gobble Burst dash (or click DASH)
- **P** — pause, **M** — mute, **R** — restart, **Enter** — start

Sound is synthesised live with WebAudio (gobble, pickup chirp, thud, farmer shout,
escape fanfare, a quiet music loop) — no audio files, no network requests.

## How to run

No build step, no dependencies, no network. Serve `game/` with any static server
and open `game/index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Screenshot scenes are staged deterministically from the real rules:
`?shot=start`, `?shot=play`, `?shot=caught`, `?shot=escaped` (with `&seed=1`).

## Hand-in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `/output/dossier.json` with the
vendored `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page; `game/src/main.js` — loop and screens
- `game/src/config.js` — the 7 zones, 12 foods, 5 hazards, 4 moods, tuning
- `game/src/world.js` — the run: spawning, collisions, the farmer chase, endings
- `game/src/render.js` — all canvas art: turkey, Farmer Jed, hazards, zones, HUD
- `game/src/input.js` — keyboard and mouse; `game/src/audio.js` — synth sound
- `game/src/shots.js` — deterministic screenshot staging; `game/src/random.js` — seeded RNG

Original art, sounds and names; no copy of any commercial game. MIT licensed.
