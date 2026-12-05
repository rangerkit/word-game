# Chainsmith — Forge the Word Chain

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rangerkit/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rangerkit/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original browser word game built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## The game

The forge shows you a word — say **EMBER**. Your next word must start with
its last letter: **R**, so **ROCKET** links on. Then the next word starts
with **T**, and the chain grows link by link.

The twists that make it Chainsmith, not just a word chain:

- **The Spark.** Every turn one letter glows as the Spark. Any word
  containing it scores **double points**, so the best link is often not the
  first one that comes to mind.
- **Cracks.** A word that breaks the rules, a repeat, or a 45-second timer
  running cold cracks the chain. Three cracks and the chain breaks.
- **The forge heats up.** Every four links the minimum word length grows
  (3 → 7 letters), and clean streaks raise your score multiplier up to ×4.
- **Hints with a price.** Stuck? The forge whispers a word that fits — for
  25 points, three times a game.

Your score, links forged, longest word and best streak earn a smith's rank
at the end, from *Spark Starter* to *Grand Wordwright*, and your best forge
is remembered between visits.

## Play it

No build step, no network. Serve the `game/` folder with any static server
and open `index.html`:

```
node serve.ts        # then open http://localhost:8080
```

Type a word and press **Enter** to forge it; the hint and buttons work with
the mouse. The game explains itself on its start screen.

## Layout

- `game/index.html` — the page and its three screens (start, play, end)
- `game/src/words.js` — the word bank, grouped by first letter
- `game/src/chain.js` — the rules engine: validation, scoring, hints, ranks
- `game/src/render.js` — all drawing: tiles, HUD, chain, end recap
- `game/src/input.js` — the guess form and buttons
- `game/src/audio.js` — synthesized forge sounds (Web Audio, no files)
- `game/src/random.js` — a seeded RNG for deterministic scenes
- `game/src/shots.js` — the scripted scenes behind the screenshots
- `game/src/main.js` — boot, the 45-second clock, screen flow
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged
- `tools/` — the maker's screenshotter and automated play-test

## License

MIT — see `LICENSE`.
