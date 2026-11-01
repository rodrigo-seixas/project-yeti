# PROJECT YETI — Decisions and Open Questions

This log distinguishes confirmed direction from proposals that still require user validation.

## Confirmed direction

| Topic | Decision |
|---|---|
| Project concept | Modern spiritual successor to a classic skiing pursuit arcade game |
| Working title | PROJECT YETI |
| Visual direction | 2.5D isometric |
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
| Camera model | 2D gameplay plane with isometric art | Lower implementation complexity |
| Game mode | Endless survival | Closest fit to the simple arcade loop |
| Score | Distance survived | Clear and easy-to-understand MVP metric |
| Controls | Keyboard left/right | Simplest desktop-first control scheme |
| Persistence | Browser local storage | Avoids backend in first release |
| Yeti AI | Deterministic state machine | Predictable and tunable behavior |

## Open questions, prioritized

### P0 — Resolve before implementation
1. **Projection:** Should the game use a true isometric coordinate system or a 2D gameplay plane with isometric-rendered assets?
2. **Visual production style:** Low-poly 3D rendered to 2D images, or illustrated isometric 2D artwork?
3. **Controls:** Direct left/right steering, or steering with momentum/inertia?
4. **Failure model:** Does any collision cause a penalty, or should only some obstacles be immediately fatal?
5. **Yeti pacing:** Does the Yeti arrive after a fixed time/distance, or is it present from the beginning at a safe distance?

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

Resolve P0 questions in conversation and update the GDD and this log. Do not silently convert a proposal into a confirmed decision.
