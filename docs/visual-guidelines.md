# PROJECT YETI — Visual and Audio Guidelines

- **Status:** Initial direction; references and production specs pending
- **Version:** 0.1

## 1. Art direction

Selected direction: **2.5D isometric**.

Target mood:
- Playful danger.
- Crisp winter atmosphere.
- Contemporary indie-game polish.
- Strong readability at browser gameplay scale.

## 2. Rendering approach to validate

Preferred production-efficient approach: a 2D gameplay plane with carefully authored isometric/three-quarter assets, unless a true isometric coordinate system proves necessary.

The player, obstacles, and pursuer must share a consistent projection and scale. Gameplay collision geometry must remain independent of decorative visual detail.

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
- Original silhouette and outfit.
- Bright enough to remain visible against snow.
- Readable lean/turn poses.
- Compact animation set for MVP.

### Yeti
- Original creature design; do not reproduce the SkiFree creature sprite.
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

- Keep a source file for editable artwork where practical.
- Use consistent scale, camera angle, lighting, and shadow direction.
- Name assets by role, not by temporary prompt wording.
- Track provenance and license for every external asset.
- AI-generated assets must be reviewed for visual consistency, artifacts, and rights concerns.

## 10. Open visual decisions

- True isometric world vs. 2D plane with isometric art.
- Low-poly 3D rendered to 2D vs. hand-painted/isometric illustration.
- Camera angle and target playfield dimensions.
- Character scale relative to trees and rocks.
- Exact color palette and typography.
