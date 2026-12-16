# PROJECT YETI — Decisions and Open Questions

This log distinguishes confirmed direction from proposals that still require user validation.

## Confirmed direction

| Topic | Decision |
|---|---|
| Project concept | Modern spiritual successor to a classic skiing pursuit arcade game |
| Working title | PROJECT YETI |
| Visual direction | **Confirmed — Direction A:** Low Poly 3D models rendered through a perspective/isometric camera |
| MVP asset pipeline | **Confirmed:** pre-render the Low Poly 3D models into 2D sprites/sprite sheets for Phaser; real-time browser 3D is out of scope for the MVP |
| MVP controls | **Confirmed:** direct left/right keyboard steering with no momentum or inertia |
| MVP collision model | **Confirmed:** trees and rocks end the run; snow mounds cause a brief slowdown |
| MVP Yeti pacing | **Confirmed:** a short safe opening distance, then progressively increasing pursuit pressure |
| MVP gameplay model | **Confirmed:** 2D movement and collision plane beneath the fixed perspective/isometric camera; no true isometric coordinate system |
| MVP Yeti escape | **Confirmed (2026-12-16, after playtest 1):** no escape once the Yeti reaches the player; capture is inevitable and the score measures how long the player survived. A speed boost remains a post-validation hypothesis (see `playtest-log.md`) |
| Tech stack | **Confirmed (2026-12-16):** Phaser 3, TypeScript and Vite, as used by the graybox prototype |
| MVP score | **Confirmed (2026-12-16):** distance survived |
| MVP obstacles | **Confirmed (2026-12-16, after playtest 1):** trees and rocks (end the run) and snow mounds (slow down) |
| MVP input | **Confirmed (2026-12-16):** keyboard only (desktop-first); touch is revisited only after the core loop is validated |
| MVP performance target | **Confirmed (2026-12-16):** stable 60 fps on current desktop Chrome, Edge and Firefox; initial load under 3 s. To be measured before the release candidate |
| Vertical slice asset source | **Confirmed (2026-12-16, revised same day):** obstacles are our own procedural low-poly models rendered with `tools/sprite-render` (Rodrigo approved the tree). CC0 packs stay as a fallback. Skier and Yeti are original models |
| Next step after vertical slice | **Confirmed (2026-12-16):** complete the MVP (spec 002: menus, persisted best score, pause, tests) before new mechanics; the best-score playtest decides how urgent the parked mechanics are |
| Platform | Browser |
| Role of AI | Assist development only; no AI runtime is required in the game |
| Initial repository | Private GitHub repository |
| Product approach | Define and validate GDD before programming |

## Proposed, not yet approved

| Topic | Proposal | Why it is proposed |
|---|---|---|
| Hosting | Vercel | Static web deployment option |
| Game mode | Endless survival | Closest fit to the simple arcade loop |
| Persistence | Browser local storage | Avoids backend in first release |
| Yeti AI | Deterministic state machine | Predictable and tunable behavior |

## Open questions, prioritized

### P0 — Resolve before implementation

No P0 decisions remain. The design is ready for the graybox prototype.

### P1 — Resolve during prototype
1. Should the Yeti's catch-up rate respond to player performance?
2. ~~Should a player be able to briefly escape once the Yeti reaches attack range?~~ **Resolved:** no escape in the MVP (see Confirmed direction).
3. ~~Which three obstacle types give the clearest gameplay variety?~~ **Resolved:** trees, rocks and snow mounds.
4. ~~Should the initial release support touch input?~~ **Resolved:** no, keyboard only in the MVP.
5. ~~What minimum browser/device performance target should be adopted?~~ **Resolved:** 60 fps on desktop Chrome, Edge and Firefox; load under 3 s.

### Parked ideas — revisit after the vertical slice
Player-suggested mechanics from playtest 3 (see `playtest-log.md`). Not approved; each needs a small spec and its own playtest.
- **Yeti vs. obstacles:** the Yeti slows down when it hits an obstacle the player lured it into. Related to P1 #1 (catch-up that reacts to play).
- **Jump ramps / boost:** a ramp gives the skier a speed boost and widens the gap to the Yeti. Supersedes the earlier boost hypothesis from playtest 1.

### P2 — Post-MVP
6. Are alternate characters, cosmetics, or mountain themes desirable?
7. Is an online leaderboard worth the backend and moderation/abuse-prevention cost?
8. Are daily challenges or seeded runs part of the long-term vision?

## Decision process

Resolve P0 questions in conversation and update the GDD and this log. The visual-production direction, MVP asset pipeline, controls, collision model, Yeti pacing, and 2D gameplay model are confirmed; do not reopen illustration 2D, real-time browser 3D, or a true isometric coordinate system as MVP alternatives. Do not silently convert a proposal into a confirmed decision.
