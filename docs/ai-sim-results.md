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
