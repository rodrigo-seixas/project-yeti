# PROJECT YETI — Asset sources and licences

Every asset in the game must be listed here. Nothing may come from SkiFree.

| Asset | File | Source | Licence | Notes |
|---|---|---|---|---|
| Tree | `public/sprites/tree.png` | Procedural model `tree` in `tools/sprite-render/procedural-models.js`, made for this project | Project's own | |
| Rock | `public/sprites/rock.png` | Procedural model `rock`, same file | Project's own | |
| Snow mound | `public/sprites/mound.png` | Procedural model `mound`, same file | Project's own | Smooth bright-white drift with a faint blue base, so it reads as soft snow and not as a rock |
| Skier (straight, left, right, crashed) | `public/sprites/skier-*.png` | Procedural model `skier-<pose>`, same file; original design (option A "aventureiro retrô", #15) | Project's own | Rendered with a fixed frame (`frameRadius` 1.0) so all poses share one scale |
| Yeti (run1, run2, catch) | `public/sprites/yeti-*.png` | Procedural model `yeti-<pose>`, same file; original design (icy blue-grey, back fur ridge, dark horns), not based on the SkiFree creature | Project's own | `frameRadius` 1.6 |
| Sounds: crash, Yeti warning, capture | `src/audio/sfx.ts` | Synthesised at runtime with the Web Audio API, made for this project | Project's own | No audio files |
| Slope look, snowbanks, background forest | `src/scenes/GrayboxScene.ts` | Drawn in code; forest reuses the tree sprite with a hazy tint | Project's own | |
| Title font "Luckiest Guy" | `public/fonts/LuckiestGuy-latin.woff2` | Google Fonts (designer: Astigmatic), latin subset | Apache License 2.0 (`public/fonts/LuckiestGuy-LICENSE.txt`) | Used for the start screen title, tagline and prompt |
| Ramp, chairlift tower and chair, lodge | `public/sprites/{ramp,lift-tower,lift-chair,lodge}.png` | Procedural models in `tools/sprite-render/procedural-models.js`, made for this project | Project's own | |
| Start screen cover, title snow, snowfall | `src/scenes/StartScene.ts` | Drawn in code from the game's sprites | Project's own | |
