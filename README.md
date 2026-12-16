# PROJECT YETI

A modern 2.5D isometric arcade skiing-survival game for the browser.

> The mountain is yours. Until it starts chasing you.

## Project status

**Phase:** Core-loop validation (roadmap step 3 of 6)  
**Current milestone:** Tune pace, fairness and chase readability through playtests of the graybox prototype  
**Implementation status:** Playable graybox prototype (placeholder shapes, no art or audio yet). See [playtest log](docs/playtest-log.md).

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

## Technology (used by the prototype, formal approval pending)

- Phaser for 2D browser-game rendering and gameplay systems
- TypeScript for application and game logic
- Vite for local development and production builds
- GitHub for source control and project documentation
- Vercel as a potential hosting target

The graybox prototype is built on this stack. It stays listed as a proposal in the decisions log until it is formally approved.

## Running locally

```bash
npm install
npm run dev
```

## Scope discipline

The first playable MVP should prove the core loop: steer, descend, avoid hazards, experience the chase, get caught or survive, see a score, and restart. Online accounts, leaderboards, monetization, and advanced progression are outside the initial MVP.

## Copyright and originality

PROJECT YETI is an original project inspired by broad arcade skiing and pursuit mechanics. Do not reuse SkiFree source code, artwork, sound, names, or other protected assets. All project assets and character designs should be original or properly licensed.

## Contributing and workflow

All material design changes should be reflected in the documentation before or alongside implementation. Prefer small, reviewable changes and clear commit messages.
