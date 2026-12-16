# PROJECT YETI — Asset pipeline (3D model → sprite → game)

Status: spike (spec 001, task 2). One asset (tree) goes through the full pipeline.

## Why this pipeline

Confirmed decision: low-poly 3D models are rendered offline to 2D sprites for Phaser. No 3D runs in the player's browser, which keeps the game light and the collision simple.

## Steps

1. **Model.** Either a `.glb`/`.gltf` file (CC0 pack or our own Blender export) or a procedural placeholder in `tools/sprite-render/procedural-models.js`.
2. **Render.** `node tools/sprite-render/render.mjs <model> public/sprites/<name>.png [size]`
   - Loads the model in three.js inside headless Chromium (Playwright).
   - Fixed orthographic camera at 35° elevation, the same for every asset, so all sprites share the game's perspective.
   - Same soft winter lighting for every asset.
   - Transparent background, empty margins trimmed so the sprite's bottom edge is the model's base.
3. **Game.** `preload()` loads `sprites/<name>.png`. The sprite's origin sits near its base (tree: `0.5, 0.8`) so the base lands on the collision point. Its size at the skier's row is set by a constant (tree: `TREE_SPRITE_WIDTH = 52`), and depth scaling shrinks it further up the slope. **Collision is unchanged**: art never changes gameplay.

## Requirements

- Node.js and the project's dev dependencies (`npm install`, includes `three`).
- Playwright with Chromium (`npm i -D playwright && npx playwright install chromium` on a local machine).

## Spike results (2026-12-16)

- Rendering one sprite takes about 1.5 s; re-rendering the whole set will be seconds.
- Setting up the pipeline (renderer, trimming, game integration) took roughly 15–20 minutes of work. Each new asset should now be: get model → one command → one line in `preload()` plus its size constant.
- The tree is a **procedural placeholder**. The CC0 model from Kenney's Nature Kit replaces it when the pack is available (kenney.nl blocks automated downloads from the build environment, so the pack must be downloaded in a browser).

## Open points

- Rotation angles: one angle is enough while the camera is fixed (Q2 in spec 001).
- Animated characters (skier lean, Yeti run) will need several renders per model; the same command with a pose parameter is the likely next step.
