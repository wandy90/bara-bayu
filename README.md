[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/wandy90/bara-bayu/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/wandy90/bara-bayu/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# BARA & BAYU — Ember Tactics

Entry for make.fun's [best turn-based tactics game bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).

A volcanic-island tactics skirmish on an 8×6 grid. Four heroes — Bara the
ember knight (melee knockback), Sari the ash archer (range 3), Bayu the wind
monk (push 2) and Wulan the moon healer — face four ember raiders. The twist
is positioning: shove raiders into lava (burns 4) or slam them into basalt
rock (−2), hide in forest for cover (−2 damage taken), and mind the shallows
that slow movement. Blue tiles preview movement, red outlines preview strike
damage, and the side panel shows turn order, unit roles and the battle log.

## How to play

Serve `game/` with any static server and open `index.html` in desktop Chrome.
Click a hero, click a blue tile to move, click a red-outlined foe to strike
(green for Wulan's heal). Press Enter to end your turn — the raiders then
advance and attack — and R to restart. Defeat every raider to win.

## Layout

- `game/index.html` — page shell; `game/src/` splits terrain, units, rules,
  enemy AI, rendering and input into one module each.
- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — three renders of the game itself.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
