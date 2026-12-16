# Spec 001 — Vertical slice: real art on the validated core loop

- **Status:** Implemented; closing after the mound re-check
- **Roadmap step:** 4 of 6 (Vertical slice)
- **Depends on:** core-loop validation (playtests 1–3, see `docs/playtest-log.md`)

## Problem

The graybox proved the loop works: players found obstacles, lateral movement and the Yeti chase OK, and no death felt unfair (avg. run ~25 s). But it is made of shapes. We do not yet know whether the confirmed look (low-poly 3D pre-rendered to sprites, trapezoid 2.5D slope) keeps the game readable, nor how hard it is for us to produce that art. Both are risks for the MVP.

## Goal (outcome)

Answer two questions with the smallest possible build:
1. **Readability:** with real art, can a player still instantly tell skier, Yeti, obstacles and safe snow apart at gameplay speed?
2. **Production cost:** can we produce one complete set of sprites with the confirmed pipeline in a reasonable time, so the MVP's art is not a bottleneck?

## Non-goals

- New mechanics (Yeti vs. obstacles, jump ramps: parked, see decisions log).
- Start/game-over screens, best score persistence, menus (roadmap step 5).
- Music, decorative scenery beyond the slope, multiple biomes, mobile.
- Real-time 3D in the browser.

## User stories

1. As a player, I see a recognisable skier that leans when I steer, so the controls feel like skiing.
2. As a player, I recognise trees, rocks and snow mounds at a glance, with mounds clearly "softer" than trees and rocks.
3. As a player, I see an original Yeti whose approach is obvious before it catches me.
4. As a player, I hear distinct sounds for a crash, the Yeti getting close and being caught.
5. As the designer, I have a repeatable, documented way to go from a 3D model to a sprite in the game.

## Scope (asset list)

| Asset | Frames / variants | Notes |
|---|---|---|
| Skier | straight, lean left, lean right; crashed | Bright accent colour |
| Yeti | run (2–4 frames); catch pose | Original design, not the SkiFree creature |
| Tree | 2 variants | Ends the run |
| Rock | 2 variants | Ends the run |
| Snow mound | 1 variant | Slows down; must read as soft |
| Slope | snow texture/tint for the trapezoid | Keep the playable lane clean |
| Audio | crash, Yeti warning, capture | Original or properly licensed |

## Acceptance criteria

1. All placeholder shapes are replaced by sprites from the confirmed pipeline (3D model → offline render → sprite sheet → Phaser).
2. Collision boxes stay the same as the graybox; art does not change gameplay. Visual bounds of each sprite match its collision area closely enough that no playtester reports "I didn't touch it".
3. Sprites scale with depth on the trapezoid slope, as in the graybox.
4. The three sounds play on their events.
5. Every asset has a recorded source and licence in `docs/asset-sources.md`; nothing comes from SkiFree.
6. Game still meets the performance target (60 fps on desktop Chrome, Edge, Firefox; load < 3 s).
7. Playtest with 3–5 people: nobody confuses a mound with a rock/tree, everyone notices the Yeti before capture, and average run time does not drop compared to the graybox (~25 s).
8. The pipeline is written down in `docs/asset-pipeline.md` so it can be repeated for the MVP.

## Open questions

- **Q1 — Asset source: decided 2026-12-16 → option (a).** Free CC0 low-poly packs for trees, rocks and mound (licence checked and recorded per pack); original skier and Yeti modelled by us in Blender with AI help. Can be replaced by commissioned art later. **Revised 2026-12-16:** obstacles are our own procedural models (Rodrigo liked the tree); CC0 packs are a fallback.
  - (a) Free CC0 low-poly packs for trees/rocks/mound, plus original skier and Yeti made by us in Blender with AI help. Cheapest; licence must be checked pack by pack.
  - (b) Commission an artist for everything. Most consistent; costs money and time.
  - (c) AI text-to-3D tools for everything, then clean up in Blender. Fast; quality and licence terms vary by tool.
- **Q2:** sprite resolution and number of rotation angles (likely 1 angle, since the camera is fixed).
- **Q3 — Audio source: resolved 2026-12-16.** Synthesised in code (Web Audio), consistent with the own-assets decision.

## Tasks (small, reviewable)

1. ~~Decide Q1 (asset source).~~ Done: CC0 packs + our own skier and Yeti.
2. ~~Pipeline spike with one tree: model → render → sprite → in game. Document the steps.~~ Done with a procedural placeholder tree; see `docs/asset-pipeline.md`. Swap for the CC0 tree when the pack is available.
3. ~~Trees, rocks and mound in the game.~~ Done with our own procedural models.
4. ~~Skier with lean poses.~~ Done: straight, left, right and crashed poses.
5. ~~Yeti run + catch.~~ Done: two-frame run cycle, catch pose, grows when close to the camera.
6. ~~Slope look.~~ Done: atmospheric gradient, soft snowbanks, decorative forest outside the slope (no collision, hazy tint), HUD panels.
7. ~~Three sounds.~~ Done: crash, Yeti warning (when pursuit starts), capture, synthesised with Web Audio.
8. Asset sources and licences doc.
9. ~~Measure performance.~~ Done on Chromium: ~60 fps, load ≈1 s estimated; Firefox/Edge still to confirm (see `docs/performance.md`).
10. ~~Playtest and record results.~~ Done (playtest log, session 5). Mound/rock confusion fixed; re-check pending.
