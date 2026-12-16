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
