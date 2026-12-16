# AI simulation notes

~1,000 duels per variant versus the frozen `classic` brain (1v1, same random loadout, sides swapped, limited ammo, seeded RNG).
Reproduce with `node sim/duel.js 500 <brains>`.

| Variant | Win % vs classic | Flame loadouts only |
|---|---|---|
| fire faster (cooldown x1.1 instead of x1.7) | 72.0 | 74.0 |
| kite (stay 230-420 px away) | 57.3 | 56.4 |
| break blocks after 60 ticks without line of sight | 51.5 | 57.8 |
| break blocks immediately | 51.2 | 51.7 |
| break blocks after 180 ticks | 53.0 | 51.5 |
| retreat from seekers (back away + wall repel) | 48.8 | 46.8 |
| dash to flame range | 49.4 | 49.5 |
| push toward enemy when no line of sight | 45.3 | 43.7 |
| rush (stay 110-230 px) | 36.4 | 38.2 |
| fire slower (x2.6) | 28.4 | 30.0 |

Combos (fire faster + kite + break blocks, with/without retreat or dash) land at ~80-81% vs classic and ~58-60% vs fire-faster alone.

Takeaways: fire rate dominates and ammo is rarely the limit; break blocks only after ~1 s without line of sight
(rockets from >95 px, flame <105 px, mines when next to a block); dash-to-flame did not help because the enemy backs off.

Personalities used in all-bot "watch" mode: Classic (frozen original), Sniper, Sapper, Ghost, Charger (see `src/10_AI.js`).
Matches that include a human always use the classic brain.

## Round 2: dash skills and mine laying (limited ammo, ~1000 duels per row unless noted)

| Variant | Win % vs classic | Dashes per round |
|---|---|---|
| dash-dodge heavy shots and shells | 74.5 | 2.7 |
| dash to cover when hurt and exposed | 53.7 | 1.4 |
| dash in when far away | 51.9 | 0.1 |
| all three dash skills | 76.1 | 3.6 |
| mine layer (mine loadouts only), first version | 47.0 | 1.0 |
| mine layer, spots biased toward the enemy, only when enemy > 380 px away | 50.2 | 0.8 |

Mine layer: picks a floor tile beside a block, 110+ px from other mines and 200+ px from enemies, walks or dashes there and drops a mine.
Watch-mode personalities now include all dash skills plus the mine layer: ~88% vs classic, ~74% vs the previous personalities,
2.5-4 dashes per round. Matches with a human still use the frozen classic brain (no dash skills).

Anti-standoff: after 15 s with no damage and no shots, every bot switches to the `hunter` brain (closes in, breaks walls).

## Round 3: volley fire (all weapons together when they have line of sight)

On shots taken with a clear line of sight, how often the other two weapons fire together with the heavy slot:

| Brain | all 3 together | 2+ together |
|---|---|---|
| classic | 29% | 79% |
| volley (window 70 ticks, rate-neutral) | 75% | 100% |

When any weapon fires, every other weapon that is within `volleyWin` ticks of ready and in range fires with it; the weapon pays the saved time back on its next cooldown, so long-run fire rate is unchanged.
Volley also loosens rocket (>90 px) and seeker (>100 px) minimum range and lets mines drop while shooting. Win rate vs classic stays ~87-88% for the personalities; vs the previous generation it is about even (45-49%).
