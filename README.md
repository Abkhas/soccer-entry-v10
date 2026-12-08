# HIGHFELL vs DUNMOOR — The Summit Cup Final

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Abkhas/soccer-entry-v10/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Abkhas/soccer-entry-v10/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Built for the [best-soccer-game-20261207-1600 bounty](https://make.fun/bounty/best-soccer-game-20261207-1600) on make.fun.

A 3D 11-a-side full-rules football game in an alpine stadium bowl: snow peaks
behind one end, pine forest behind the other, stands on all four sides, crisp
daylight. HIGHFELL (ice-blue) host DUNMOOR (charcoal + amber) in the Summit
Cup Final.

## The rules that decide it

- **Offside** — a live last-defender line drawn dashed across the pitch. A pass
  to a receiver beyond it is flagged: flag up, "OFFSIDE — NO GOAL", free-kick
  restart. The pass lane itself turns red when the receiver is offside.
- **VAR** — every goal is reviewed (offside / goal-line). The log persists:
  63' offside, goal disallowed; 71' goal stands.
- **Cards** — fouls counted per side; a reckless sprinting tackle is a yellow,
  a second yellow is a red, and a red leaves the team with 10 men.
- **Set pieces** — corners and free kicks with a wall and an aim arrow.
- **Extra time + penalties** — drawn at 90:00 means 2×15, then 5 kicks each.
  The winner came at 112' in extra time.
- **Halftime formation fork** — at 45:00 pick 4-3-3 ATTACK, 4-4-2 BALANCED or
  5-3-2 HOLD, plus 3 named substitutes, each used once and gone.
- **Stamina, passing, pressing, shooting** — charged passes and shots, sprint
  and press drain stamina, drained players slow and misplace passes, a crowd
  meter that spikes on goals.

## Controls

WASD move · Space pass (hold to charge) · X shoot (hold to charge) ·
Shift sprint · Q switch player · T press · U sub · P proof panel ·
1/2/3 formation at halftime · mouse aims, click selects a receiver.

## The match (one save state across all four shots)

23:41 0–0 → 58:12 1–0 (ASHBY) → 63' DUNMOOR goal disallowed by VAR →
79:03 1–1 (ORRIN 71') → 120:00 FULL TIME (AET) 2–1 (FELL 112').

## Run it

`node serve.ts`, then open http://localhost:8080. `?shot=1..4` loads a staged
screenshot state; `?fast=300` runs the clock 300× for testing.

## License

MIT — see LICENSE.
