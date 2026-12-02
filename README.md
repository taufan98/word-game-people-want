# CHAINWORD — every word catches the last letter

[![make.fun · Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/taufan98/word-game-people-want/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/taufan98/word-game-people-want/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

CHAINWORD is a small, complete word game that runs in desktop Chrome from
static files, with no install and no network. Its twist: words are links in
one long chain — every word you play must **start with the last letter** of
the word before it (APPLE → ELEPHANT → TIGER → RABBIT …), and you can only
spell it with the 7 tiles on your rack. Long words score their length
squared, rare letters (J, Q, X, Z) pay a bonus, the chain bonus grows the
longer the snake gets, and every 5th link earns a ★ wild tile that plays as
any letter. Each word you play adds +4 seconds to a 90-second clock.

## How to play

1. The chain opens with a seed word. Your word must start with its last letter.
2. Type letters on your keyboard, or click the rack tiles, then press Enter.
3. A word must be 3+ letters, in the built-in dictionary, and spelled from your rack — each tile once.
4. When the clock hits zero, the chain stops. How long can you keep it alive?

## Play it

```sh
# serve game/ with any static server, then open http://localhost:8080
python3 -m http.server 8080 --directory game
```

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=va8excfs&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
