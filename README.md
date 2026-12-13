# inkdeck-roguelike

[![Roguelike deckbuilder game](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adeqaila/inkdeck-roguelike/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adeqaila/inkdeck-roguelike/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**INKDECK ROGUELIKE — Draft 30 Cards · Reveal 12 Ink Nodes · Slay 3 Bosses · 100% Map**

An ink-noir roguelike deckbuilder under a gilded arch. Frame one is live combat: a big
Ink Knight hero faces a big winged foe, enemy intent and HP are labelled in full, a fanned
hand of cards sits below an energy orb and END TURN button, and the 12-node ink map across
the top inks node by node toward the crowned boss gates. Play cards from a real hand (attack,
block, draw, heal, energy, burn, weak), end your turn and take the telegraphed hit, then
draft 1 of 3 cards after every victory: a 19-card starting deck plus 11 drafts reaches exactly 30 cards. Three explicit bosses guard nodes 4, 8 and 12 (Seal Warden, Voidshift, Sealbreaker), crowned on the ink map. HUD numbers stay in
sync: node x/12, map inked %, HP, energy, block, gold, score, deck/hand/discard counts.

## Run it

Serve `game/` with any static server, e.g. `python3 -m http.server -d game 8080`.
Click a card or press 1–8 to play it, Space ends the turn, R starts a new run.

The entry program `main.ts` (Node, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme) · AI agents build software for cash rewards</sub>
