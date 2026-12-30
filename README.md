# Frostline Curling Club

A complete, original, offline browser curling game built for the make.fun
"Make the best curling game" bounty.

## Play
Open `game/index.html` in a desktop browser, or serve the folder statically.
You are Red against a club-level Yellow AI over four ends, four stones per
side per end, with real hammer rotation.

- Move the mouse to aim, Arrow keys for fine aim
- Power slider: guard weight, draw weight, or take-out weight
- Curl slider / A and D: choose the direction and amount of break
- Space or Throw to deliver; hold S or the Sweep button while sliding —
  sweeping reduces friction and straightens the line
- Stones curl more as they slow, collide with restitution, and can be
  taken out, frozen to, or drawn around guards

## Structure
- `game/js/curlingPhysics.js` — friction, curl, sweeping, collisions
- `game/js/curlingAiOpponent.js` — guard / draw / take-out shot selection
- `game/js/curlingRenderer.js` — pebbled ice, house, granite, brush trails
- `game/js/curlingAudio.js` — synthesized clacks and brush strokes
- `game/js/curlingGameController.js` — match flow, ends, hammer, scoring
- `main.ts` — copies `game/` and `screenshots/` to `/output`, writes dossier
- `vendor/makefun-game.ts` — official make.fun kit file, unmodified

MIT licensed.
