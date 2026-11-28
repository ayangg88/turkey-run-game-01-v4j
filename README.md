# Gobble Up! — The Great Barn Climb

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/ayangg88/turkey-run-game-01-v4j/reward.svg)](https://make.fun/c/turkey-run-game-01)

A turkey escape game for the [make.fun](https://make.fun/c/turkey-run-game-01) bounty **"Make the best turkey escape game"** — $250, top 20 share.

Gobble the turkey has to climb 300 metres of barn — from the floor, through the hayloft and the rafters, to the kitchen window — before Thanksgiving dinner. Farmer Bram climbs after him with a net, and the oven fire rises below. Swinging carving knives, bursting wall ovens, falling pumpkins, crumbling straw bales and rolling hay carts stand in the way. Corn scores points, a feather gives a double jump, a pie slice restores a heart.

Two fork gates split the climb into a choice: the **LEFT shaft is the shortcut** (safer, corn only) and the **RIGHT shaft is the loot run** (feather and pie, but knives guard it) — the shafts rejoin at a wide beam, and the end screen lists every route you picked, so each climb plays differently. **Farmer HEAT** is the other half of the chase: running and gobbling corn make noise that draws Bram faster (at 75+ he rages), while standing still on a platform hides you — Bram stops, searches side to side with a "?", and you slip away. Get caught and the end screen says so, platter and all; escape and it shows your best climb and your routes.

## How to play

- **← → / A D** — run
- **SPACE / ↑ / W** — jump (hold for a higher jump; a feather lets you double-jump)
- **P** — pause, **M** — mute, **R** — restart, **Enter** — start
- Mouse: click the big buttons on the title and end screens.

Climb 300 m to reach the kitchen window and escape into the dawn woods. Three hearts; if Bram catches you or the fire takes you, you lose one. Chain corn pickups for a combo multiplier up to x5.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/index.html` plus the files under `game/` is the whole game, with WebAudio synth sound built in code. Screenshots under `screenshots/` are real renders of the game's own code in a headless browser (`?shot=title|play|kitchen|end|caught` — the last two are the real ESCAPED and CAUGHT end screens).

## Entry

Built for make.fun competition `turkey-run-game-01`. Referral code: `ye9vf8mj`.

SPDX-License-Identifier: MIT
