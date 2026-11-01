# PROJECT YETI — Game Design Document

- **Document status:** Draft 0.7
- **Production phase:** Pre-production
- **Working title:** PROJECT YETI
- **Genre:** Arcade / endless descent / survival
- **Platform:** Web browser (desktop-first; responsive behavior to be validated)
- **Presentation:** 2.5D isometric, stylized low-poly
- **Session model:** Short, replayable single-player runs
- **Technology direction:** Phaser + TypeScript + Vite (proposed)

## 1. High concept

PROJECT YETI is a browser-based arcade skiing-survival game. The player steers a skier down a seemingly endless snowy mountain, weaving between natural and human-made hazards while a mysterious creature closes in from behind. The run ends when the skier is caught or otherwise fails to survive.

The experience should be immediately understandable, responsive, tense, humorous, and rewarding to replay.

## 2. Product vision

Create a modern spiritual successor to the feeling of classic skiing arcade games, not a remake. Preserve the satisfying descent and sudden pursuit, while introducing original art direction, characters, game feel, obstacle patterns, and presentation.

**Player fantasy:** "I can out-ski the mountain—and maybe outrun what lives on it."

## 3. Design pillars

1. **Immediate fun:** the player can understand the objective and begin moving within seconds.
2. **Readable danger:** obstacle silhouettes, collision areas, and the pursuer's distance are easy to interpret.
3. **Escalating tension:** the mountain gets harder and the pursuer becomes more threatening in a fair, learnable way.
4. **Replayability:** a run is short enough to retry, while score and mastery encourage improvement.
5. **Coherent visual identity:** a charming, original isometric winter world with clear visual hierarchy.

## 4. Target audience and play context

- Casual and arcade-game players.
- Players who enjoy score chasing, quick sessions, and mastery through repetition.
- People discovering the game through a direct browser link.
- Initial design target: desktop keyboard play; mobile/touch support is an open decision.

No age, monetization, or market-size assumptions are fixed in this draft.

## 5. Core gameplay loop

1. Start a run.
2. Descend automatically while steering left and right.
3. Read the terrain and avoid obstacles.
4. Accumulate distance and score; optionally perform controlled risk/reward maneuvers.
5. The creature enters or becomes more aggressive according to defined pacing rules.
6. Maintain enough distance to avoid capture.
7. End the run on capture or a defined failure condition.
8. Review score and best result; restart.

## 6. Camera, world, and movement model

**Confirmed direction:** a low-poly 3D visual presentation, shown through a controlled perspective/isometric camera and a continuous downhill world.

The camera should keep the player in a stable, readable region of the screen while terrain and scenery move to communicate forward motion. The projection must not compromise collision readability or make steering feel unintuitive.

The low-poly 3D models will use a consistent camera angle and lighting. **Confirmed MVP pipeline:** render those models offline into 2D sprites/sprite sheets and use a 2D gameplay plane in Phaser. Movement, collision, and world placement use this 2D plane beneath the fixed perspective/isometric presentation; a true isometric coordinate system is out of scope for the MVP. This preserves the selected 3D appearance while keeping controls, collision, asset loading, and browser performance within a practical MVP scope. Real-time 3D rendering in the browser is out of scope for the MVP and may be evaluated only after the core loop is validated.

## 7. Player character

The player controls one original skier character.

### Proposed MVP behavior
- Automatic downhill movement.
- **Confirmed controls:** direct left/right keyboard steering, with no momentum or inertia in the MVP.
- Clear visual feedback for turns and collisions.
- Temporary recovery or hit response only if it improves the core feel and remains easy to understand.

### Candidate later features
- Braking or carving.
- Jumping.
- Tricks and combo scoring.
- Unlockable outfits or skis.

These later features are not MVP commitments.

## 8. Pursuer: the Yeti

The Yeti is the signature threat and the emotional center of the game.

### Design goals
- Communicate presence and intent clearly.
- Apply pressure without unavoidable or arbitrary capture.
- Make the chase feel dynamic while remaining deterministic enough to learn and balance.
- Use original character design, animation, audio, and effects.

### Confirmed MVP behavior model
The run begins with a short safe distance before the Yeti becomes a direct threat. After that opening window, the Yeti appears behind the player and applies progressively increasing pressure as the run continues.

A small state machine:
1. **Dormant / distant:** preserves the initial safe distance.
2. **Approaching:** appears behind the player and begins closing distance.
3. **Pursuing:** progressively increases pressure based on run progression.
4. **Attack window:** becomes close enough to threaten capture.
5. **Caught:** triggers the end-of-run sequence.

Exact timing, movement rules, catch distance, and escape opportunities are to be playtested. The Yeti does not require a language model; conventional game AI/state logic is preferred.

## 9. Obstacles and environment

### MVP obstacle candidates
- Pine trees.
- Snow-covered rocks.
- Snow mounds or uneven patches.

**Confirmed MVP collision model:**
- Pine trees and snow-covered rocks are fatal obstacles: a collision ends the run.
- Snow mounds or uneven patches are non-fatal: a collision causes a brief, clearly communicated slowdown.

Each obstacle needs:
- A distinct silhouette and visual contrast.
- A defined collision area.
- Consistent spawn and fairness rules.
- A clear response on impact.

### Later candidates
- Other skiers.
- Fences and trail markers.
- Narrow passages.
- Ramps, crevasses, and moving hazards.
- Weather and visibility variation.

Procedural placement must avoid impossible patterns and preserve reaction time.

## 10. Scoring and difficulty

### Proposed MVP scoring
- Primary score: distance survived.
- Optional small bonus: successful near-miss or other skill event, only if reliably detectable and easy to explain.
- Best score stored locally in the browser.

### Difficulty progression
Difficulty may increase through a controlled combination of:
- Downhill speed.
- Obstacle density.
- Obstacle pattern complexity.
- Yeti approach pressure.

Change one or two variables at a time during balancing. Difficulty must feel progressive rather than random or unfair. Exact curves are open until playtesting.

## 11. Game modes and progression

**MVP:** one endless survival mode.

**Potential post-MVP additions:**
- Daily or seeded challenge.
- Alternate mountain biomes.
- Character and equipment cosmetics.
- Missions and achievements.
- Online leaderboard, requiring backend and abuse prevention.

No progression system beyond local best score is required for the first playable MVP.

## 12. User experience and interface

### MVP screens/states
- Title/start screen with concise instructions.
- Active gameplay HUD: current score/distance and clear chase feedback.
- Pause state, if required for desktop usability.
- Game-over screen with final score, best score, and restart action.

### UX principles
- Keep the gameplay area dominant.
- Avoid dense HUD elements.
- Make start, capture, collision, and restart states unmistakable.
- Provide a first-run control hint.
- Do not rely only on color to communicate danger.

## 13. Art direction

**Confirmed direction: A — Low Poly 3D.**

The game will use original stylized low-poly 3D models rendered from a consistent perspective/isometric camera. This decision removes illustration 2D as a visual-production alternative. The treatment includes readable chunky silhouettes, soft snow lighting, evergreen forests, atmospheric depth, and expressive original characters. A restrained winter palette should maintain contrast between the player, obstacles, and pursuer.

For the Phaser MVP, the confirmed pipeline is to pre-render these 3D models to 2D sprites/sprite sheets. This is the selected path to the visual target without adding a real-time 3D rendering pipeline.

Detailed references, palette, scale, animation requirements, and asset pipeline are documented in `visual-guidelines.md`.

## 14. Audio direction

### MVP
- Short original or properly licensed gameplay music loop.
- Skiing/slide ambience.
- Distinct obstacle collision cue.
- Yeti warning/approach cue.
- Capture and game-over stinger.
- UI confirmation sounds.

Audio should reinforce distance and urgency without masking useful cues. All audio must be original or properly licensed.

## 15. Technical direction

Proposed stack:
- Phaser: game loop, rendering, input, camera, collision and scene lifecycle.
- TypeScript: typed game systems and configuration.
- Vite: local development and build.
- Browser storage: local best-score persistence for MVP.
- GitHub: source and documentation.
- Vercel: possible static deployment target.

No backend or generative AI runtime is required for the MVP. AI may assist the development process with design exploration, code generation, asset ideation, and test authoring; generated assets must be reviewed for consistency and usage rights.

## 16. MVP definition

The MVP is a complete, playable browser experience that proves the central skiing-and-chase loop.

### Included
- Start screen and basic instructions.
- One controllable skier.
- Automatic downhill movement.
- Low-poly 3D-styled scrolling environment, presented through a perspective/isometric camera.
- At least three obstacle types, subject to asset feasibility.
- Collision detection: trees and rocks end the run; snow mounds briefly slow the skier.
- Yeti appearance and pursuit with a small state machine.
- Capture and game-over flow.
- Distance-based score.
- Local best-score persistence.
- Restart flow.
- Basic sound effects.
- Keyboard controls.
- Responsive layout sufficient for common desktop browser sizes.

### Explicitly excluded
- Online multiplayer.
- Accounts, cloud saves, and online leaderboards.
- In-game purchases or monetization.
- Complex unlock trees or inventory.
- Multiple playable characters.
- Multiple mountain biomes.
- Mobile touch controls unless added after desktop prototype validation.
- LLM-powered NPC behavior.
- 3D physics simulation or complex simulation systems.

## 17. MVP acceptance criteria

The MVP can be considered ready for external playtesting when:
1. A player can start a run without setup.
2. Steering responds consistently to keyboard input.
3. The world scrolls smoothly and communicates downhill movement.
4. Obstacles spawn without unavoidable collisions under normal play.
5. Collisions are detected consistently and provide clear feedback.
6. The Yeti appears and transitions through understandable pursuit states.
7. Capture ends the run and displays the final score.
8. Best score persists across page reloads on the same browser.
9. Restart begins a fresh run without stale state from the previous run.
10. The game loads and runs in the agreed target desktop browsers.
11. No critical console errors occur during a representative play session.

## 18. Quality attributes

- Smooth, stable gameplay on typical modern desktop hardware.
- Fast initial load and modest asset sizes.
- No server dependency for core gameplay.
- Keyboard input that remains responsive and predictable.
- Clear contrast and non-color-only cues.
- Graceful handling of browser resize, focus loss, and pause/resume.
- Maintainable, modular code once implementation begins.

Performance targets (frame rate, load time, supported browser versions) must be measured and agreed during the prototype phase rather than asserted prematurely.

## 19. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Perspective/isometric low-poly visuals make collision judgment unclear | Use generous readable hitboxes and test with placeholder shapes early |
| Pursuit feels unfair | Make distance and threat cues visible; tune using repeatable test runs |
| Procedural terrain creates impossible patterns | Add spawn constraints and minimum reaction-time rules |
| Asset production becomes a bottleneck | Limit MVP asset count; establish reusable style and scale rules |
| Scope grows before the core loop is fun | Freeze MVP exclusions and validate the smallest playable loop first |
| Browser performance varies | Profile early on representative hardware and browsers |

## 20. Testing strategy

- Unit-test deterministic rules such as score calculation, difficulty progression, spawn constraints, and pursuer state transitions.
- Use browser automation for start, input, game-over, restart, and persistence flows.
- Playtest manually for control feel, readability, fairness, and tension.
- Test multiple viewport sizes and focus/visibility changes.
- Record short runs and use observed failure points to tune difficulty.

## 21. Roadmap

1. **Pre-production:** validate this GDD, mechanics, and visual direction.
2. **Graybox prototype:** movement, scrolling, obstacles, collision, and a basic pursuer.
3. **Core-loop validation:** tune pace, fairness, chase readability, and replay value.
4. **Vertical slice:** replace placeholders with representative art, animation, and audio.
5. **MVP completion:** score, persistence, menus, polish, and test coverage.
6. **Release candidate:** browser compatibility, performance, and public deployment.

## 22. Open decisions

See `decisions-and-open-questions.md`. Do not silently treat proposed values as approved design decisions.

## 23. Change log

- **0.1:** Initial draft created from the agreed project direction. No implementation has started.
- **0.2:** Confirmed visual direction A: Low Poly 3D models rendered through a perspective/isometric camera. Recommended pre-rendered sprites for the Phaser MVP; real-time browser 3D remains open.
- **0.3:** Confirmed the MVP asset pipeline: pre-rendered 2D sprites/sprite sheets generated from the Low Poly 3D models. Real-time browser 3D is out of scope for the MVP.
- **0.4:** Confirmed direct left/right keyboard steering without momentum or inertia for the MVP.
- **0.5:** Confirmed collision model: trees and rocks end the run; snow mounds cause a brief slowdown.
- **0.6:** Confirmed Yeti pacing: a short safe opening distance, followed by progressively increasing pursuit pressure.
- **0.7:** Confirmed the 2D gameplay and collision plane beneath the fixed perspective/isometric camera; a true isometric coordinate system is out of scope for the MVP.
