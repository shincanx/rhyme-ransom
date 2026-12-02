# rhyme-ransom

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/shincanx/rhyme-ransom/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/shincanx/rhyme-ransom/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Rhyme Ransom** — the punchline word has been kidnapped, and the ransom is paid in rhymes, not money. Type words that rhyme with the target word; every good rhyme frees one letter of the hidden hostage word. Chain rhymes in a row to multiply your points, guess the hostage once all its letters are free for a +30 bonus — and do it all before the 60-second clock runs out. 3 rounds, new targets and new hostages every game.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network, just static files under `game/`.

## How to play

- **Rhyme the target.** LIGHT? Try NIGHT, RIGHT, BRIGHT… any word ending in `-IGHT` counts (a hand-curated rhyme list plus a tail rule, so a good rhyme the list forgot still counts).
- **Free letters.** Each good rhyme frees one letter of the hidden hostage word (a funny phrase like PURPLE MONKEY).
- **Chain rhymes** in a row to multiply points: +10, +20, +30… up to ×5. A wrong word, or a repeat, snaps the chain.
- **Guess the hostage** once every letter is free: +30 bonus. 60 seconds per round, 3 rounds per game.
- **Controls:** type a rhyme + `Enter` to send it · `H` for a hint (−5 points) · `Enter` to start and advance · mouse works too.

## The wordplay at its heart

The twist is the ransom itself: you are not guessing a word, you are *paying for one* with rhymes, under a clock. Every rhyme is a coin, every freed letter is progress you can see, and the chain multiplier makes the third rhyme in a row worth three times the first — so the game rewards fluency, not just vocabulary.

---

<sub>Entered on [make.fun](https://make.fun/?ref=shincanx&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
