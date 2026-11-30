# SOLARIS DUEL: CHRONO CLASH

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/rouzu-data/solaris-duel-chrono-clash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/rouzu-data/solaris-duel-chrono-clash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Original two-player browser fighting game built for the [make.fun “Make the best two-player fighting game” bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200).

## Overview

**SOLARIS DUEL: CHRONO CLASH** is a pure static Canvas 2D + Web Audio fighting game with two original fighters:

- **Vane** (Crimson/Gold): agile glaive duelist — fast jab, long-reach sweep, dash thrust special.
- **Kora** (Cobalt/Silver): heavy hydraulic brawler — quick hook, armored uppercut, seismic wave special.

Features: 2P local and 1P vs CPU modes, fixed 60 FPS simulation, hitbox/hurtbox combat, block/guard, whiff punish/counter, combo counter, hitstop, round/match flow, HUD with damage trail/guard/timer, and procedural SFX.

## Controls

- **P1 (Vane)**: `A/D` move, `W` jump, `S` block, `F` jab, `G` glaive sweep, `H` dash thrust
- **P2 (Kora)**: `←/→` move, `↑` jump, `↓` block, `J` hook, `K` uppercut, `L` seismic wave
- **P2 Mouse**: cursor move, wheel jump, `LMB` hook, `RMB` uppercut, `MMB` seismic wave
- **Global**: `Enter` start/rematch, `P` pause, `M` mode toggle

## Run locally

```bash
node serve.ts
# open http://localhost:8080
```

## Build / determinism

```bash
mkdir -p out
MAKEFUN_OUTPUT_DIR=out node main.ts
# run twice and compare out/game, out/screenshots, out/dossier.json
```

## Layout

- `game/` - static game source (no build step, no network requests)
- `screenshots/` - submission screenshots
- `main.ts` - deterministic output/dossier builder
- `serve.ts` - local static server
- `vendor/makefun-game.ts` - vendored make.fun dossier helper
