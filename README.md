[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zzz134679/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zzz134679/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# 镜湖茶馆 — Mirror Lake Teahouse

An original spot-the-difference game for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
**6 hand-drawn scenes × 8 differences each = 48 differences** to find:
a teahouse interior, a lotus pond, a night market, a harbour at dawn,
a mountain temple, and a snow village at night. Every picture is drawn
in code on canvas — no image assets, no libraries, no network requests.

## How to play

Serve `game/` with any static HTTP server and open `game/index.html` in a
desktop browser — the game runs fully offline:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

- **Spot:** two near-identical pictures sit side by side. Click a
  difference in either picture — found ones get a gold ring and a check
  on both sides, and the counter shows how many remain.
- **Differences:** colour swaps, missing or extra items, moved objects,
  changed counts, signs and clocks — 8 per scene, 48 in all.
- **Pressure:** a countdown per level and a three-mistake limit. Wrong
  clicks cost points and break your combo; chained finds build a combo
  bonus, and leftover time converts to score.
- **Tools:** 3 hints per level (a pulsing ring, −60 points) and a
  magnifier lens for close inspection. Keys: H hint, G magnifier,
  R restart, M mute, Esc level select, 1–6 pick a level.
- **Progress:** level select with live scene previews and a 3-star
  rating per scene; win and fail screens recap what you found and what
  was still hiding.

## What's inside

- `game/index.html` + `game/src/*.js` — the whole game, plain canvas:
  `config.js` (the 6 levels and all 48 difference spots), `scenes.js`
  (the six hand-drawn scene painters; left and right share one painter
  and diverge only at the differences), `main.js` (menus, timer, combo
  scoring, hints, magnifier, particles, win/fail), `audio.js`
  (synthesized WebAudio sounds)
- `screenshots/` — four real renders of the game in a browser: the
  teahouse mid-hunt, the night market, a hint with the magnifier on the
  temple, and the victory screen
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`

## License

MIT — see [LICENSE](LICENSE).
