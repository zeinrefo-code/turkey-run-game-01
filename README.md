# Gobble Dash — The Turkey's Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zeinrefo-code/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zeinrefo-code/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A Thanksgiving escape runner for [make.fun's `turkey-run-game-01` bounty](https://make.fun/bounty/turkey-run-game-01).
The turkey has one job: outrun the farmer, jump the fences, duck the
carving knife, dodge the oven — and reach the forest gate at 1000 m before
becoming dinner.

## How to play

- **Space / ↑ / click** — jump (also starts the game, restarts after the end)
- **↓ / S** — duck under the swinging carving knife
- **P** — pause, **M** — mute, **R** — restart
- Grab corn for +10 points, clear hazards for +5, every metre is +1
- Three lives: each stumble lets the farmer gain on you. Lose all three —
  or let him catch you — and it's Thanksgiving dinner. Reach 1000 m and
  the turkey escapes to the forest.

Three stages, each harder and faster: the **Farmyard** (fences, hay bales,
crates), the **Barn** (the carving knife joins in), and the **Kitchen**
(ovens and bubbling pots).

## The build

Plain static files, no library, no network, no assets — everything is
drawn on canvas and every sound is synthesized with WebAudio:

- `game/index.html` — the page and canvas
- `game/src/config.js` — tuning: speeds, stages, lives, scoring
- `game/src/random.js` — seeded RNG so screenshot scenes are deterministic
- `game/src/audio.js` — synthesized gobbles, clucks, thuds and fanfares
- `game/src/input.js` — keyboard + mouse
- `game/src/world.js` — physics, hazards, corn, the chasing farmer
- `game/src/render.js` — all the autumn art, HUD, title and end screens
- `game/src/shots.js` — the staged screenshot scenes (`?shot=cover|play|kitchen|end`)
- `game/src/main.js` — boot and the fixed-step game loop

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json`.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

## Screenshots

`shots.json` lists the four staged scenes; each is a real render of the
game's own code at a fixed seed (7), taken in headless Chrome.
