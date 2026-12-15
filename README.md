# Lantern Lane — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/DeBu9/spot-difference-game-peer/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/DeBu9/spot-difference-game-peer/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261215-0400)

A complete, original spot the difference game for the make.fun bounty
“Make the best spot the difference game”, written from scratch in plain
JavaScript and canvas — no engine, no assets, no network, every sound
synthesised with WebAudio.

## The game

Two pictures of the same lane, side by side — and a handful of quiet
changes between them. Click a difference on either picture to ring it on
both, with a tick badge and a satisfying pop. The counter in the middle
always says how many are still hiding, one pip per difference.

Four scenes, each painted object by object in code, each dealt fresh from
a seed so the hunt is never quite the same twice:

- **Harbor Dawn** — 5 differences among boats, gulls and the lighthouse
- **Market Noon** — 7 differences under the bunting and awnings
- **Garden Dusk** — 9 differences by the pond, the fence and the lanterns
- **Night Fair** — 11 differences around the wheel and the striped tents

Differences are fair but not obvious: a sail re-coloured, a cat that
wandered off, a sign quietly re-lettered, a lantern gone dark. The lantern
clock drains while you hunt; wrong clicks cost five seconds and break your
streak. Finds in a row build a streak bonus, hints pulse a dashed ring
where to look (for a price), and leftover seconds pay out when a scene
clears. Finish all four lanes for the full ledger: finds, best streak,
wrong clicks and hints spent.

## Controls

- **Mouse** — click a difference on either picture
- **H** — spend a hint · **M** — mute · **Enter** — start / next scene

## Run it

Serve the folder with any static server and open `game/index.html`, or:

```sh
node serve.ts   # http://localhost:8080
```

`node main.ts` hands the entry in: it copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the
vendored make.fun library.

## Layout

One job per file under `game/src/`: `config` (geometry and rules),
`random` (seeded dealing), `paint` (every object painter), `scenes` (the
four pictures and their difference pools), `game` (state and scoring),
`render` (frame, HUD, markers, overlays), `input`, `audio`, `shots`
(screenshot staging) and `main` (boot and frame loop).

MIT licensed.
