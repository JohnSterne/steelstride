# Steelstride

A VS mech arena game (original cross between Wii Play *Tanks!* and MechWarrior 3050), single-file HTML5 canvas.
Live: https://johnsterne.github.io/steelstride/

## Play
- **WASD** walk - **Space** dashes 4 tiles (2.5 s cooldown) - **mouse** aims the torso - **Left/Right arrows** or gamepad D-pad also rotate the torso
- **Left click / right click / Shift** fire weapons 1 / 2 / 3 (Shift is the charge / lob slot)
- Menu: players (2-4), Human/CPU per seat, terrain (grass / mech / snow / mix). All-CPU seats = spectator mode with a weapon + ammo panel.
- 9 weapons: Beam Cannon, Autocannon, Chain Gun - Swarm Rockets, Flame Jet, Drop Mine - Seeker Missiles, Rail Lance, Plasma Cannon
- Walls are 1-4 tiles tall and hide mechs behind them (visual only; collisions are unchanged)

## Develop
Source lives in `src/` as ordered modules sharing one scope (no imports). `index.html` is the built output that GitHub Pages serves.

    node build.js              # bundle src/*.js + src/template.html -> index.html
    node sim/duel.js 500 Sniper,Sapper,Ghost,Charger   # headless AI duels vs the frozen classic brain

Edit `src/*.js`, run `node build.js`, commit both `src/` and `index.html`. See `docs/ai-sim-results.md` for the AI tuning data.


## Weapon tutorial

The mode screen has a Weapon tutorial button (or press T). It plays a short looping clip for each of the 9 weapons plus the dash, with two clips for Swarm Rockets, Flame Jet, Seeker Missiles, Rail Lance and Plasma Cannon. The clips are scripted scenes that run in the real game engine (`src/14_tutorial.js`), so they always match the current weapon stats. A small preview of the hovered weapon also plays on the weapon select screen.

## Single Player campaign

Pick **Single Player** on the mode screen: 20 levels using the same eight layouts as the Tanks game. Enemies are the Versus bots (same AI, armour, random loadouts and personalities) with one change: their weapon strength climbs in a straight line from 30% at level 1 to 100% at level 20. Levels 1-3 only use the Classic AI. Each level has one enemy; every 5th level is a squad of 3 weaker enemies (60% strength) that start together. Level 1 gives you the main gun only, level 2 adds the tactical, level 3 on gives all three (enemies too). You start with Autocannon, Swarm Rockets and Seeker Missiles and unlock more by level. 3 lives (+1 after levels 5, 10 and 15); losing a life returns you to weapon select to retry. Each kill repairs 30 armour. Furthest level reached is saved in the browser.

Campaign simulator (a bot plays your mech; `node build.js` first):

    node sim/campaign.js levels 40 1 /tmp/a.json     # 40 attempts at every level, in isolation
    node sim/campaign.js runs 40 1 /tmp/r.json       # 40 full 20-level runs with lives and unlocks
    node sim/campaign_report.js /tmp/a.json          # merge files, print stats

## Boss Battle (beta)

A small BOSS BATTLE square in the top right of the main menu (or press B) opens three separate boss fights in big follow-camera arenas with infinite ammo: Tower Warden (break the towers, then the core), Twin Fists (hit the eye after each slam) and Colossus (an oversized mech with cannons, mortars and missiles). Code is in `src/14_boss.js`; it does not touch Versus or Single Player.

Every boss must define four things (checked at load in `BOSS_REQ`): who it is based on (`inspired`), its `timing`, its attack types (`attacks`) and its `weak` spot. King Hippo: Tower Warden. Piston Honda: Twin Fists. Bald Bull: Colossus. Each also has its own hazard weapon: acid pools, ice (slow and reversed controls) and oil (cardinal sliding).
