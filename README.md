# Endless Swarm

A 2D endless swarm shooter built with Phaser 4 and Vite. You are a lone ship in the middle of a dark grid arena; enemies pour in from every edge of the screen, and every kill feeds a weapon progression loop.

## Run

```bash
cd game
npm install
npm run dev
```

Open the URL Vite prints (default `http://localhost:5173`).

## Controls

- **WASD / Arrow keys** — move. Movement uses acceleration, drag, and a speed cap, so it has weight and glide without feeling sluggish.
- **Mouse** — aim. Your weapon fires automatically.
- **Click a card** — pick an upgrade when you level up.
- **R** — restart after game over.
- **M** — mute / unmute sound.

## Gameplay

- Enemies spawn just outside all four edges and home in on you. A small colored pulse at the screen edge warns where they are coming in.
- Enemies come in three flavors: **Grunts** (baseline), **Swifts** (fast and fragile), and **Brutes** (tanky and heavy-hitting).
- Killing enemies drops **XP orbs** that drift toward you and are yanked in faster by your magnet radius. Fill the XP bar to level up.
- Leveling up pauses the action and offers **three upgrade cards** drawn from a weighted pool: bullet damage, fire rate, split shot (+1 projectile), piercing rounds, move speed, acceleration, bullet speed, bullet size, magnet range, crit chance, and max HP.
- A **wave** ticks over every 30 seconds. Spawn rate ramps up, enemies get tougher and faster, and later waves mix in more Swifts and Brutes.
- Kills have a small chance (6%) to drop a health pickup while you are below max HP. Contact damage has brief invulnerability frames with a blink.

## Project layout

```
src/
  main.js                  Phaser config + boot
  config.js                Tunable numbers, enemy table, upgrade pool
  scenes/GameScene.js      Main loop, combat, pickups, progression wiring
  scenes/UpgradeScene.js   Paused 3-card level-up overlay
  entities/Player.js       Momentum movement and aiming
  entities/Enemy.js        Steering, health scaling, hit flash
  systems/waves.js         Pure spawn/difficulty/wave math
  systems/progression.js   Pure XP curve and upgrade math
  systems/weapons.js       Pure shot pattern math
  systems/Spawner.js       Edge spawning and wave director
  systems/Juice.js         Screen shake, particles, damage numbers, WebAudio
  ui/Hud.js                Health, XP, score, wave, banners, game over
  utils/textures.js        Procedurally generated textures (no asset files)
tests/                     Node test runner tests for the pure logic
```

## Scripts

- `npm run dev` — start the Vite dev server
- `npm run build` — production build to `dist/`
- `npm run preview` — preview the production build
- `npm test` — run the pure-logic tests with Node's built-in test runner
