# KESTREL — The Veyl Reach (best-space-exploration-game-20261204-1200, v30)

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/mekzibnn/best-space-exploration-game-v30/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/mekzibnn/best-space-exploration-game-v30/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A playable space storybook: chart ten worlds, trade, land, decode derelicts,
sing with the Pale Choir, rescue the stranded, and fly the four finale gates.
Every number on screen comes from one real playthrough — the win ledger
re-adds exactly.

- **Play:** open `game/index.html` (or `node serve.ts`, then
  `http://localhost:8901/`). Keys: `1–0` select a world, `T` fly, `E` scan,
  `Y/S` buy/sell FE, `J/K` buy/sell HE, `H` hire, `B` man the bridge,
  `V` fit upgrades, `R` refuel, `L` land, `D` enter a derelict, `G` fly the
  gates, `A/D` walk the EVA, `1/2/3` sing, `4/5/6` choose a stance, `O`
  return to orbit. The mouse selects chart worlds and answers the rescue
  choice.
- **Build the dossier:** `node main.ts` writes `out/dossier.json`.
- **Test:** `node tools/wintest.mjs` (full playthrough, real keys),
  `node tools/shoot.mjs` (the four 1280×720 screenshots),
  `node tools/audit.mjs` (ledger + chronology replay),
  `node tools/audit-images.mjs` (screenshot checks).

The game is offline, keyboard + mouse, with synthesised WebAudio. No network
requests, no external assets.
