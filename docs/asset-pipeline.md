# PROJECT YETI — Asset pipeline (3D model → sprite → game)

Status: in use (spec 001). Tree, rock and snow mound go through the full pipeline.

## Why this pipeline

Confirmed decision: low-poly 3D models are rendered offline to 2D sprites for Phaser. No 3D runs in the player's browser, which keeps the game light and the collision simple.

## Steps

1. **Model.** Either a `.glb`/`.gltf` file (CC0 pack or our own Blender export) or a procedural placeholder in `tools/sprite-render/procedural-models.js`.
2. **Render.** `node tools/sprite-render/render.mjs <model> public/sprites/<name>.png [size]`
   - Loads the model in three.js inside headless Chromium (Playwright).
   - Fixed orthographic camera at 35° elevation, the same for every asset, so all sprites share the game's perspective.
   - Same soft winter lighting for every asset.
   - Transparent background, empty margins trimmed so the sprite's bottom edge is the model's base.
3. **Depth sorting.** Every world object's draw order follows its screen y, so the skier passes behind objects closer to the camera and in front of farther ones. HUD text always draws on top.
4. **Game.** `preload()` loads `sprites/<name>.png`. The sprite's origin sits near its base (tree: `0.5, 0.8`) so the base lands on the collision point. Its size and anchor at the skier's row are set in `OBSTACLE_SPRITES`, and depth scaling shrinks it further up the slope. **Collision is unchanged**: art never changes gameplay.

## Requirements

- Node.js and the project's dev dependencies (`npm install`, includes `three`).
- Playwright with Chromium (`npm i -D playwright && npx playwright install chromium` on a local machine).

## Spike results (2026-12-16)

- Rendering one sprite takes about 1.5 s; re-rendering the whole set will be seconds.
- Setting up the pipeline (renderer, trimming, game integration) took roughly 15–20 minutes of work. Each new asset is now: model → one command → one entry in `OBSTACLE_SPRITES`. Rock and mound took about 10 minutes together.
- Rodrigo approved the procedural tree's look, and decided (2026-12-16) to keep obstacles as our own procedural models instead of a CC0 pack.

## Open points

- Rotation angles: one angle is enough while the camera is fixed (Q2 in spec 001).
- **Poses:** a model name can carry a pose (`skier-left`). Pass a fixed `frameRadius` so every pose of one model renders at the same scale:
  `for pose in straight left right crashed; do node tools/sprite-render/render.mjs skier-$pose public/sprites/skier-$pose.png 256 1.0; done`
