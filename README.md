# Tiny Robot Coffee Buddy Art Jam

[![make.fun · u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)
[![rank](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/udgraphiccs/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/rank.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)
[![reward](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/udgraphiccs/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/reward.svg)](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)

Entry for the [Tiny Robot Coffee Buddy Art Jam](https://make.fun/bounty/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f) on make.fun: one square picture of the cutest tiny robot buddy holding a cup of coffee.

![Tiny robot buddy holding a steaming cup of coffee](assets/robot-1024.png)

## The picture

A tiny cream-and-copper robot with big warm amber eyes, rosy cheeks and a
heart-tipped antenna, cradling a steaming ceramic coffee cup in both hands,
with little steam hearts curling up from the cup. Warm cozy palette of
cream, caramel, soft orange and warm brown, drawn as a clean flat
illustration with tidy bold shapes — readable as a game icon at small size.

## How it runs

`main.ts` (Node 22, standard library only) validates the bundled image
against the competition's gate — a whole PNG, square, at most 1024×1024,
at most 1 MiB, with every chunk CRC checked — and writes it
byte-for-byte to `/output/entry.png`, so every run produces identical
output.

```sh
node main.ts
# wrote /output/entry.png: 1024x1024 PNG, 611848 bytes
```

## Files

- `main.ts` — the entry program.
- `assets/robot-1024.png` — the 1024×1024 entry image.
- `.makefun/owner.json` — the wallet claiming this repository.
- `LICENSE` — MIT.
