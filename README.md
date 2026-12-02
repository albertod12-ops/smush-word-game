# smush-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/albertod12-ops/smush-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/albertod12-ops/smush-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**SMUSH SPLICER** — an original offline browser word game. Slice two source words and weld the seam into the portmanteau the clue describes: pick 2 of 3 words, slide each cut blade, press WELD. 10 seeded rounds, 3 lives, 3 cuts per round, head/tail diagnostic feedback on every miss, streak bonus and rank.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network. Keyboard: `1–3` pick a word, `Tab` switch cut, `←` `→` slide the blade, `Enter` weld, `H` rules, `R` restart, `M` mute. Mouse works for everything too.

## Files

- `game/index.html` — the shell; `game/styles/theme.css` — editorial letterpress theme
- `game/src/main.js` — bootstrap; `game/src/gameState.js` — state machine; `game/src/wordRules.js` — weld, score, rank; `game/src/feedback.js` — diagnostic feedback; `game/src/renderer.js` — DOM render; `game/src/input.js` — keyboard + mouse; `game/src/audio.js` — WebAudio synth; `game/src/rng.js` — seeded PRNG; `game/src/puzzles.js` — 47 portmanteau puzzles
- `main.ts` — the make.fun hand-in (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`)
- `screenshots/` — 4 real renders of the game in a browser

---

<sub>Entered on [make.fun](https://make.fun/?ref=XRBG44&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
