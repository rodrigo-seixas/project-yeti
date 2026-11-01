# PROJECT YETI — Decisions and Open Questions

This log distinguishes confirmed direction from proposals that still require user validation.

## Confirmed direction

| Topic | Decision |
|---|---|
| Project concept | Modern spiritual successor to a classic skiing pursuit arcade game |
| Working title | PROJECT YETI |
| Visual direction | **Confirmed — Direction A:** Low Poly 3D models rendered through a perspective/isometric camera |
| MVP asset pipeline | **Confirmed:** pre-render the Low Poly 3D models into 2D sprites/sprite sheets for Phaser; real-time browser 3D is out of scope for the MVP |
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
| Controls | Keyboard left/right | Simplest desktop-first control scheme |
| Persistence | Browser local storage | Avoids backend in first release |
| Yeti AI | Deterministic state machine | Predictable and tunable behavior |

## Open questions, prioritized

### P0 — Resolve before implementation
1. **Projection/gameplay model:** Is a 2D gameplay plane under the fixed perspective/isometric camera sufficient, or does playtesting justify a true isometric coordinate system?
2. **Controls:** Direct left/right steering, or steering with momentum/inertia?
3. **Failure model:** Does any collision cause a penalty, or should only some obstacles be immediately fatal?
4. **Yeti pacing:** Does the Yeti arrive after a fixed time/distance, or is it present from the beginning at a safe distance?

### P1 — Resolve during prototype
6. Should the Yeti's catch-up rate respond to player performance?
7. Should a player be able to briefly escape once the Yeti reaches attack range?
8. Which three obstacle types give the clearest gameplay variety?
9. Should the initial release support touch input?
10. What minimum browser/device performance target should be adopted?

### P2 — Post-MVP
11. Are alternate characters, cosmetics, or mountain themes desirable?
12. Is an online leaderboard worth the backend and moderation/abuse-prevention cost?
13. Are daily challenges or seeded runs part of the long-term vision?

## Decision process

Resolve P0 questions in conversation and update the GDD and this log. The visual-production direction and MVP asset pipeline are confirmed; do not reopen illustration 2D or real-time browser 3D as MVP alternatives. Do not silently convert a proposal into a confirmed decision.
