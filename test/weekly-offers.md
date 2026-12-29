# Weekly card offer trials

This experiment follows the removal of destination bonuses. Only five unlockable cards earn weekly offers. All simulation rows below use those rules. **The game still uses the first row of targets.** The simulator changes goals in its own process and replays every run from the draft. Goals affect decisions about spending, banking, travel and unlocks.

## Choosing a curve

The aim is a tough second month on the first attempt and a first Passport win around attempt 11 as the player learns and unlocks more cards. These are design preferences. The bots are not calibrated to human play.

| Targets in thousands of PT, Cruise through Island | Resort booked on first attempt, out of 1,000 | First Passport win by attempt 5 | By 10 | By 20 |
| --- | ---: | ---: | ---: | ---: |
| 150 / 300 / 345 / 390 / 570 | 0 | 0 | 1 | 6 |
| 140 / 235 / 285 / 330 / 415 | 19 | 25 | 98 | 153 |
| 140 / 240 / 290 / 340 / 425 | 15 | 27 | 90 | 149 |
| **140 / 245 / 295 / 345 / 430** | **11** | **19** | **71** | **141** |
| 140 / 250 / 300 / 350 / 440 | 7 | 11 | 70 | 135 |

The three right columns count 160 simulated profiles each, tracked from a fresh collection until the first win or attempt 20. Every curve uses the same profile IDs. The first-attempt column is an independent sample. At 140k, 174 of 1,000 cleared Cruise. One booked all five stops on the recommended curve. On the current curve, 79 cleared Cruise.

With the recommended curve, the median first bookings occurred on attempts 3, 4, 6, 7 and 11. By attempt 5, 93 of 160 profiles had started at least one shopping week holding an offer card and 89 had used an offer. These counts stop at victory. They measure the policy’s buying choices as well as unlock timing.

## Same policy, different collections

Each cell counts campaigns booking that stop out of **500 starts** on seeds 910000–910499. Both profiles use a five-card planner unless marked wide. A fresh collection can have a skilled planner. The learning simulation above also varies planning skill.

| Targets | Collection | Policy | Cruise | Resort | Tour | Rail | Island |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: |
| Current | Fresh | adaptive | 248 | 11 | 0 | 0 | 0 |
| Current | Full | adaptive | 386 | 146 | 66 | 29 | 1 |
| Current | Fresh | earlyVoucher | 248 | 20 | 5 | 1 | 0 |
| Current | Full | earlyVoucher | 386 | 191 | 117 | 71 | 5 |
| Proposed | Fresh | adaptive | 341 | 127 | 62 | 20 | 1 |
| Proposed | Full | adaptive | 425 | 329 | 265 | 169 | 59 |
| Proposed | Fresh | earlyVoucher | 341 | 187 | 104 | 45 | 9 |
| Proposed | Full | earlyVoucher | 425 | 360 | 319 | 245 | 127 |
| Proposed | Full | wide | 405 | 306 | 212 | 120 | 36 |

The wide strategy bought the sixth pocket in 78 runs. It also buys cards more aggressively, so this comparison cannot isolate pocket value. Earlier voucher purchases make a large difference. None of the policies sees hidden stock, future shops or the seed in its purchase decisions. They skip paid calendar changes and standalone sales, and use heuristic card priorities. Ending at Island leaves the Endless difficulty curve untested.

## Reproduction

Run from the repository root with Node 24. The target override accepts five positive integers in Passport order. Omit it to test live goals. The regular modes use the first seed and number of seeds. Each line reports one campaign with its number of booked stops in `cleared`.

```sh
goals=--targets=140000,245000,295000,345000,430000
node test/passport.cjs fresh adaptive 910000 500 5 "$goals"
node test/passport.cjs full adaptive 910000 500 5 "$goals"
node test/passport.cjs fresh earlyVoucher 910000 500 5 "$goals"
node test/passport.cjs full earlyVoucher 910000 500 5 "$goals"
node test/passport.cjs full wide 910000 500 5 "$goals"
node test/passport.cjs fresh learn 2000 1000 5 "$goals"
node test/passport.cjs fresh learn 500 160 5 --attempts=20 "$goals"
```

For `learn`, the first two numbers are the starting profile ID and profile count. Seed = 7,000,000 + 100 × profile ID + attempt, starting at 1. The next attempt includes unlocks earned even on a loss. Group output by player and take the first attempt reaching each stop. Count a profile that never reaches a stop as still waiting at the end of the observation period.

The learning model uses independent, repeatable habit draws. With k prior attempts, it picks the first draft card with probability 0.85 exp(−k/2), otherwise using the adaptive priority list. Each week it searches one sequence at a time with probability exp(−k/4). Otherwise it retains two with probability exp(−k/9), and five in the remaining cases. It limits a shop to one purchase with probability 0.62 exp(−k/2.5), and considers earlier vouchers after Cruise with probability 1 − exp(−k/10). Even on attempt one it knows the point arithmetic. These assumptions can change the pace of progression considerably.

### Trace examples

```sh
# Current goals, full collection, Crown
node test/passport.cjs full earlyVoucher 910356 1 5 trace
# Proposed goals, fresh collection, Exchange
node test/passport.cjs fresh adaptive 910107 1 5 trace "$goals"
# Proposed goals, first attempt, Navigator (seed 7251101)
node test/passport.cjs fresh learn 2511 1 5 trace "$goals"
```
