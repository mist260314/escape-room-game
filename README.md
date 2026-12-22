# ABYSSAL VAULT — a 1920s bathysphere escape

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/mist260314/escape-room-game/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/mist260314/escape-room-game/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

Entry for the make.fun bounty **Make the best escape room game**:
https://make.fun/bounty/best-escape-room-game-20261221-1600

Play it: https://mist260314.github.io/escape-room-game/game/

## The game

You are locked in a sinking 1920s Art Deco bathysphere observatory —
brass and mahogany, deep-sea teal against Edison amber — with air for
perhaps an hour. Three compartments (**Cabin, Engine Bay, Bridge**)
chain four mechanical puzzles into one escape, and every puzzle hands
the next one its tool:

1. **The UV porthole cipher** — the desk lamp has a second filament.
   Switch it to ultraviolet and a Roman cipher glows on the porthole
   glass (IV — II — VII), while something with suckers drifts past
   outside. The cipher opens a brass briefcase with three burning
   Nixie dials; inside is the wrench that frees the jammed bulkhead.
2. **Steam routing** — rotate a 4×4 board of brass pipe tiles to carry
   steam from the boiler to the turbine. Powered tiles glow and
   breathe steam as the flow creeps through; the spinning turbine
   shakes loose a fuse.
3. **Ballast trim** — seat the fuse and three linked sliders wake
   three pressure needles. Every slider moves two needles, so the
   trim is a small system of equations with exactly one solution.
   Settling it clicks open the telegraph key drawer and unlocks the
   Bridge.
4. **Sonar compass** — sound the sonar, read the star chart, and turn
   the escape hatch's two concentric brass rings to THE WHALE and
   THE COMET. Only then will the telegraph key turn — and the launch
   lever come alive.

Around the puzzles: an objective pill that always names the next
concrete step, a two-tier hint button (gentle nudge, then the explicit
answer with the hotspot highlighted) so nobody ever stalls, hover glow
and labels on everything clickable (no pixel-hunting), a five-slot
riveted inventory, Relaxed and Timed 5:00 difficulties, six
achievements, grade seals, a persistent best escape time, and fully
synthesised WebAudio foley — metallic dials, hull groans, steam hiss,
sonar pings, the launch. No assets, no network: `game/index.html` plus
four ES modules, all art drawn procedurally on Canvas 2D.

## Controls

- Click — inspect, take, turn, rotate, pull (everything glows on hover)
- H — hint (twice for the explicit answer) · M — mute · Esc — close panel

## Run it

```sh
node serve.ts                    # http://localhost:8080
node --test tests/engine.test.mjs
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` verifies the escape before handing in: the pipe board starts
unsolved with a working solution, the ballast trim has exactly one
solution, and an autopilot plays the real action API from a fresh cabin
to the pod launch on both difficulties. The dossier it writes is
checked byte-identical across two runs.
