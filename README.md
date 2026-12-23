# Ordeal

A top-down arcade dungeon crawler for one to four players, in one self-contained file: open `index.html` in any current browser. No network, no installs.

It is an original game in the tradition of 1980s coin-op dungeon crawlers. Its name, heroes, monsters, art, floors, music and script are its own.

## Modes

- **Classic**: the old rules. Health drains every second, one throw in the air at a time, eight directions, and you stand still to throw. Food, keys, gates, storm jars, hidden walls, thieves, and a timed treasure recess every sixth floor. Nine floors are hand-drawn; the rest are generated.
- **Mayhem**: free aim, dash, kill streaks, 18 stackable perks, elites, barrels, a boss every fifth floor, and a random house rule on most floors.

## Controls

| | Move | Throw | Dash (Mayhem) | Storm jar |
|---|---|---|---|---|
| Touch | left thumb, anywhere | right side; aims in Mayhem | button | button |
| Keyboard and mouse | WASD or arrows | Space, or hold the mouse in Mayhem | Shift | E |
| Gamepad or arcade stick | stick, d-pad or hat | button 1, right stick | button 2 | button 3 |

Co-op: press `2` on hero select for a second keyboard player, or any button on another controller at any time.

Floors are laid out for the screen they start on: tall for portrait phones, wide for desktops, smaller on small screens.

## Working on it

```
node tools/build.mjs      # src/ -> index.html (re-bakes sprites only if the models changed)
node test/levels.mjs      # 1,500 floors: can each one be finished?
node test/input.mjs       # keyboard, mouse, touch, gamepad, arcade stick, co-op (needs Playwright)
node test/smoke.mjs       # every sound, line, screen, boss and house rule
node test/play.mjs mayhem phone 11 2   # a bot plays; reports crashes and difficulty
```

- `tools/models.mjs`: every figure, described as simple solids; `tools/sdf.mjs` renders them to 8-direction pixel sprites.
- `tools/glyphs.txt`: the hand-drawn font (`python3 tools/font.py` rebuilds it).
- `src/03-lines.js`: the Proctor's script. `src/02-data.js`: heroes, monsters, perks and numbers to tune.
