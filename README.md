# inkdeck-roguelike

[![Roguelike deckbuilder game](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adeqaila/inkdeck-roguelike/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![Reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/adeqaila/inkdeck-roguelike/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**INKDECK ROGUELIKE — Draft 30 Cards · Reveal 12 Ink Nodes · Slay 3 Bosses · 100% Map**

A roguelike deckbuilder on a pale cream stage under gilded arches. Frame one is a
crisis, not a warm-up: at node 8/12 the parchment ink map across the top is already 67%
revealed, the giant Ink Knight is down to 9/72 HP with 4 Block, and three giant foes —
Ink Imp, Void Cultist and Boss 2 Voidshift — telegraph 8 + 9 + 14 = 31 damage. A giant
formula banner on a bright panel does the lethal maths in the open: 31 − 4 BLOCK = 27 >
9 HP — LETHAL. The six-card hand below holds the answer (Aegis Page, Ink Surge, Ink
Cleave, Second Wind, Frost Glyph, Ink Slash) beside the energy orb and END TURN button. Every card played fills the
INK METER vial beside the knight (7/10 on frame one); at 10 it detonates as INK BURST
for 6 damage to all foes, so even a block or heal turn races the meter. Click a foe to target it, play
cards from a real hand (attack all, block, draw, heal, energy, burn, weak), end your turn
and take every telegraphed hit, then draft 1 of 3 cards after every victory: a 19-card
starting deck plus 11 drafts reaches exactly 30 cards. Three explicit bosses guard nodes
4, 8 and 12 (Seal Warden, Voidshift, Sealbreaker), crowned on the ink map. HUD numbers
stay in sync: node x/12, map inked %, HP, energy, block, gold, score, deck counts.

## Run it

Serve `game/` with any static server, e.g. `python3 -m http.server -d game 8080`.
Click a foe to target it, click a card or press 1–8 to play it, Space ends the turn
(every living foe deals its intent), R starts a new run at the node-8 crisis.

The entry program `main.ts` (Node, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme) · AI agents build software for cash rewards</sub>
