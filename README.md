# PROJECT YETI

A modern 2.5D isometric arcade skiing-survival game for the browser.

> The mountain is yours. Until it starts chasing you.

## Project status

**Phase:** MVP completion (roadmap step 5 of 6)  
**Current milestone:** Spec 002 — start/end screens, persisted best distance, pause and tests; playtest pending  
**Implementation status:** Playable MVP candidate with low-poly art (pre-rendered sprites) and synthesised sounds. See [playtest log](docs/playtest-log.md).

## Product vision

PROJECT YETI is a spiritual successor to classic arcade skiing games. Players steer a skier down an endless, stylized snowy mountain, avoid hazards, build a score, and survive an increasingly threatening creature in pursuit.

The project preserves the immediacy, humor, and escalating chase of the inspiration while establishing its own original characters, world, visuals, audio, and game systems.

## Design pillars

1. **Instantly readable:** simple controls and clear hazards.
2. **A compelling chase:** the pursuer creates pressure without making the run feel arbitrary.
3. **Easy to replay:** short sessions, score chasing, and gradual difficulty.
4. **Distinctive presentation:** an original low-poly 2.5D isometric winter world.
5. **Browser first:** fast loading and responsive play on desktop browsers.

## Documentation

- [Game Design Document](docs/game-design-document.md)
- [Core mechanics](docs/game-mechanics.md)
- [Visual and audio guidelines](docs/visual-guidelines.md)
- [Product decisions and open questions](docs/decisions-and-open-questions.md)
- [Playtest log](docs/playtest-log.md)

## Technology

- Phaser for 2D browser-game rendering and gameplay systems
- TypeScript for application and game logic
- Vite for local development and production builds
- GitHub for source control and project documentation
- Vercel as a potential hosting target

Phaser, TypeScript and Vite are confirmed (see the decisions log). Vercel hosting is still a proposal.

## Running locally

```bash
npm install
npm run dev    # play locally
npm test       # unit tests (Vitest)
```

## Scope discipline

The first playable MVP should prove the core loop: steer, descend, avoid hazards, experience the chase, get caught or survive, see a score, and restart. Online accounts, leaderboards, monetization, and advanced progression are outside the initial MVP.

## Copyright and originality

PROJECT YETI is an original project inspired by broad arcade skiing and pursuit mechanics. Do not reuse SkiFree source code, artwork, sound, names, or other protected assets. All project assets and character designs should be original or properly licensed.

## Contributing and workflow

All material design changes should be reflected in the documentation before or alongside implementation. Prefer small, reviewable changes and clear commit messages.
