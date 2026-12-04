# letterbrew-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/promanusia37/letterbrew-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/promanusia37/letterbrew-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Letterbrew** — an anagram alchemy word game. Two ingredient words go into the cauldron; one hidden potion word comes out. The twist: you already know **every letter** — the two ingredients hold exactly the letters of the hidden word, so the puzzle is their **order**. Type guesses using only the cauldron letters and read the feedback: green means the right letter in the right spot, amber means in the word but misplaced, grey means not in the word. 8 rounds, 4 to 7 letters, 6 guesses a round, hints for a price, streaks for points.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No install, no network: `game/` is plain static files — open `game/index.html` in any desktop browser and play with keyboard or mouse. `node main.ts` hands the game in (copies `game/` and `screenshots/` to `/output` and writes `dossier.json`).

## How to play

1. Read the two ingredient words in the cauldron — together they are exactly the letters of the hidden potion word.
2. Type a guess with those letters only, each once. Press **Enter** to brew it.
3. Green = right letter, right spot. Amber = in the word, wrong spot. Grey = not in the word.
4. Solve the round within 6 guesses. Fewer guesses and a longer win streak mean more points. A **hint** reveals one letter for 25 points (2 per round). **Esc** gives up a round.

## Files

- `game/index.html` + `game/style.css` — the page and its look
- `game/src/words.js` — the 95 brews (ingredient pairs and their potion words)
- `game/src/config.js` — points, seeded random, drawing and shuffling
- `game/src/game.js` — the rules: guesses, feedback, scoring, hints
- `game/src/render.js` — the three screens (title, play, end)
- `game/src/input.js` — keyboard, on-screen keys, screenshot states
- `game/src/main.js` — the controller
- `main.ts` — hands the game in (writes `dossier.json`)
- `screenshots/` — the game as played: how-to-play, a round in progress, the end screen

---

<sub>Entered on [make.fun](https://make.fun/?ref=4zjfgdng&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
