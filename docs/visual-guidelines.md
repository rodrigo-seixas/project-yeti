# PROJECT YETI — Visual and Audio Guidelines

- **Status:** Visual direction and MVP asset pipeline confirmed; references and production specs pending
- **Version:** 0.3

## 1. Art direction

**Confirmed direction: A — Low Poly 3D.**

The game will use original three-dimensional low-poly models, rendered from a fixed perspective/isometric camera. This is not illustrated 2D artwork. The visual language should preserve the clarity and charm of an isometric arcade game while gaining depth, lighting, and silhouette from 3D models.

Target mood:
- Playful danger.
- Crisp winter atmosphere.
- Contemporary indie-game polish.
- Strong readability at browser gameplay scale.

## 2. Camera and rendering approach

The camera uses a consistent perspective/isometric angle across the mountain, skier, Yeti, obstacles, and scenery. Gameplay collision geometry remains independent of decorative visual detail.

**Confirmed MVP asset pipeline:** render the low-poly 3D models offline into 2D sprites/sprite sheets for use in Phaser. This delivers the confirmed low-poly perspective/isometric look with a smaller rendering and performance scope.

Real-time 3D rendering in the browser is out of scope for the MVP and may be reconsidered after the core loop is validated.

The gameplay world may still use a 2D movement/collision plane beneath the rendered perspective. A true isometric coordinate system is not required unless prototype playtesting demonstrates a clear benefit.

## 3. Environment

Candidate visual elements:
- Snow-covered slopes with subtle surface variation.
- Evergreen pine clusters.
- Rocks and snowbanks.
- Distant mountain silhouettes.
- Light atmospheric depth and restrained snowfall.

Avoid excessive decoration in the playable lane.

## 4. Characters

### Skier
- Original low-poly 3D model and outfit.
- Bright enough to remain visible against snow.
- Readable lean/turn poses.
- Compact animation set for MVP.

### Yeti
- Original low-poly 3D creature design; do not reproduce the SkiFree creature sprite.
- Large, recognizable silhouette.
- Expressive pursuit and capture poses.
- Clear distance/threat feedback.

## 5. Palette and contrast

A restrained winter palette is proposed: cool whites and blue-grays for snow and shadows, darker desaturated greens for trees, and a distinct accent color for the skier and important feedback.

Exact color tokens are not yet approved. Always verify contrast at actual gameplay scale.

## 6. Animation priorities

MVP:
- Skier idle/ready and skiing.
- Left/right lean or turn.
- Collision reaction.
- Yeti distant/approach/pursuit and capture cues.
- Obstacle impact feedback.

Prefer a small number of readable, well-timed animations over many low-quality frames.

## 7. UI style

- Clean arcade presentation.
- Large score typography.
- Minimal HUD.
- Clear title, start, pause, and game-over states.
- UI must not obscure hazards or the chase.

## 8. Audio

MVP audio candidates:
- Ski glide / snow ambience.
- Turn or movement accent.
- Collision.
- Yeti warning / approach.
- Capture.
- UI selection and confirmation.
- Short looping music.

All audio must be original or properly licensed. Avoid using recognizable SkiFree recordings or copied effects.

## 9. Asset production rules

- Keep editable source files for the 3D models, materials, and renders where practical.
- Use consistent scale, camera angle, lighting, and shadow direction.
- Name assets by role, not by temporary prompt wording.
- Track provenance and license for every external asset.
- AI-generated assets must be reviewed for visual consistency, artifacts, and rights concerns.

## 10. Open visual decisions

- Camera angle and target playfield dimensions.
- Character scale relative to trees and rocks.
- Exact color palette and typography.
