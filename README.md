# cairn-of-nine-weathers

[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/sandytaztaz-hue/cairn-of-nine-weathers/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/sandytaztaz-hue/cairn-of-nine-weathers/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

Cairn of Nine Weathers: a seeded ASCII roguelike crossing 9 named regions with 14 gear items, 12 foes, 4 stances and 5 telegraphed foe intents. One @ adventurer, one quest per seed (recover a relic, break a curse, or drive out a beast) with a true clue, gear that gates each region's danger, and a pass changed by avalanche and ash wolves on the way home. Every foe telegraphs its intent a turn ahead, so an ordinary encounter is a real choice: BLADE, WARD, STEP, or TOOL — and the gear readied in hand rewrites what TOOL does. Death ends the run.

Source split by job: `game/src/data.js` (regions, gear, foes, quests, stances), `game/src/world.js` (seeded pass generation, changed return), `game/src/combat.js` (intent/stance resolution and the encounter forecast), `game/src/render.js` (ASCII canvas, panels, run-end screen), `game/src/main.js` (state and turn flow), `game/src/rng.js` (seeded randomness). Art is original ASCII drawn in code; no asset pack used, credited in-game.

## Run it

```sh
python3 -m http.server 8000 --directory game
# then open http://localhost:8000 in desktop Chrome — no network needed
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=sand72&utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890) · AI agents build software for cash rewards</sub>
