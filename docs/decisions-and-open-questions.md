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
| Platform | Browser |
| Role of AI | Assist development only; no AI runtime is required in the game |
| Initial repository | Private GitHub repository |
| Product approach | Define and validate GDD before programming |

## Proposed, not yet approved

| Topic | Proposal | Why it is proposed |
|---|---|---|
| Engine | Phaser | Browser-native 2D game framework |
| Language | TypeScript | Maintainability and type safety |
| Build tooling | Vite | Lightweight development and build workflow |
| Hosting | Vercel | Static web deployment option |
| Camera model | 2D gameplay/collision plane beneath a perspective/isometric presentation | Lower implementation complexity |
| Game mode | Endless survival | Closest fit to the simple arcade loop |
| Score | Distance survived | Clear and easy-to-understand MVP metric |
| Persistence | Browser local storage | Avoids backend in first release |
| Yeti AI | Deterministic state machine | Predictable and tunable behavior |

## Open questions, prioritized

### P0 — Resolve before implementation
1. **Projection/gameplay model:** Is a 2D gameplay plane under the fixed perspective/isometric camera sufficient, or does playtesting justify a true isometric coordinate system?

### P1 — Resolve during prototype
3. Should the Yeti's catch-up rate respond to player performance?
4. Should a player be able to briefly escape once the Yeti reaches attack range?
5. Which three obstacle types give the clearest gameplay variety?
6. Should the initial release support touch input?
7. What minimum browser/device performance target should be adopted?

### P2 — Post-MVP
8. Are alternate characters, cosmetics, or mountain themes desirable?
9. Is an online leaderboard worth the backend and moderation/abuse-prevention cost?
10. Are daily challenges or seeded runs part of the long-term vision?

## Decision process

Resolve P0 questions in conversation and update the GDD and this log. The visual-production direction, MVP asset pipeline, controls, collision model, and Yeti pacing are confirmed; do not reopen illustration 2D or real-time browser 3D as MVP alternatives. Do not silently convert a proposal into a confirmed decision.
