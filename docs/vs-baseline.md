# Versus baseline (1,400 four-player free-for-all rounds, `node sim/ffa.js`)

Measured after the Single Player campaign was added. Chance is 25%. Differences under about 2 points are noise (95% CI is about +-2).

| Weapon | Win % | | Personality | Win % |
|---|---|---|---|---|
| Plasma | 30.7 | | Ghost | 29.9 |
| Mine | 29.0 | | Sniper | 29.0 |
| Rockets | 26.7 | | Sapper | 28.2 |
| Rail | 25.6 | | Charger | 26.7 |
| Chain | 25.6 | | Classic | 11.4 |
| Beam | 25.3 | | | |
| Auto | 24.0 | | | |
| Flame | 19.4 | | | |
| Seeker | 18.7 | | | |

Round length: average 26.2 s, median 21 s, p90 43 s. No draws.

Before the campaign (1,600 rounds): Plasma 31.0, Rockets 29.2, Mine 27.5, Beam 26.5, Auto 24.3, Rail 24.3, Chain 24.2, Seeker 19.5, Flame 18.2; Sniper 30.0, Sapper 27.6, Ghost 27.5, Charger 27.0, Classic 13.3.

## After the 3-second mine arming (1,000 four-player rounds, seeds 5000+13i, `node sim/ffa.js 1000 5000 out.json; node sim/ffa_report.js out.json`)

A landed mine now blinks 2 s, sinks underground 1 s, and is armed 3 s after landing (it was 1/3 s). Chance is 25%, 95% CI about +-2.5.

| Weapon | Win % | | Personality | Win % |
|---|---|---|---|---|
| Plasma | 32.0 | | Ghost | 30.9 |
| Rockets | 28.5 | | Sniper | 29.6 |
| Mine | 26.3 | | Sapper | 26.5 |
| Beam | 25.5 | | Charger | 26.0 |
| Chain | 25.1 | | Classic | 12.1 |
| Rail | 25.0 | | | |
| Auto | 24.4 | | | |
| Flame | 20.2 | | | |
| Seeker | 18.1 | | | |

Mines: 5.0 laid per round, 1.37 detonated per round (27% of laid mines ever blow). Same seeds with the old timing: 4.9 laid, 1.50 detonated (31%). Win rate of mine owners: 26.3% now vs 27.2% before (inside noise). Round length: mean 26.8 s, median 21.6 s, p90 44.4 s, 4 timeouts of 1,000.

Seat bias (random terrain, 4 players): seat 1 25.8%, seat 2 20.3%, seat 3 45.2%, seat 4 8.7%. Spawn position matters a lot on these maps.
