# Spec 004: Jump ramps

- **Status:** Draft, awaiting designer review
- **Issue:** #31 (continues spec 003, phase 2)
- **Depends on:** spec 003 phase 1 (Yeti trips), playtest session 9

## Problem

Round 2 players stopped after about 5 runs because the game "got repetitive, without many options". Once the Yeti shows up, the only thing to do is dodge and lure it into obstacles. Three testers asked for the same thing without being prompted: go over something to speed up, an ice ramp to fly off, and a way to jump. One also noticed that once the Yeti is close, there is no time to lure it into a rock.

## Goal (outcome)

Give the player a second, distinct action during the chase, so runs feel less repetitive, **without making escape easy**.

Ramps ship **alone, without the angry Yeti (#25)**, so the next playtest measures their effect in isolation (designer decision, 2026-12-20).

**Success metrics (next playtest, 3 or more players):**
- Players mention ramps unprompted as something to do (target: most players).
- "Repetitive" is no longer the main reason to stop.
- Runs per player stay at 5 or more. Share intent stays at 7/10 or more.
- Nobody says it got too easy ("pular é roubado"), and there are still zero unfair deaths.

## Decided constraints

- Capture stays inevitable. A ramp buys time, never escape.
- Keyboard only (← →). Hitting a ramp triggers the jump automatically, with no new key.
- The ramp gain is smaller than a Yeti trip, so luring the Yeti stays the main skill.

## User stories

1. As a player, I see ice ramps on the slope that clearly differ from obstacles and mounds, so I know I can ski over them.
2. As a player, when I ski over a ramp I jump, fly over everything for a moment and gain some ground on the Yeti.
3. As a player, I clearly see and hear the jump and the landing, so it feels good and I want to find the next ramp.
4. As a player, I still have to choose: going for a ramp may cost me a good line for luring the Yeti.

## Proposal (values to tune in the designer's own play)

| Rule | Proposal |
|---|---|
| Frequency | One ramp every 7–10 s, from the start of the run |
| Placement | Its own row lane, at least `MIN_LANE_GAP` from the obstacles in that row, so it is never blocked |
| Trigger | The skier passes over the ramp (same hit test as obstacles) |
| Air time | 900 ms. The skier is immune to trees, rocks and mounds while airborne |
| Landing | 150 ms grace after landing, so landing on an obstacle's edge is not an instant crash |
| Boost | While airborne, downhill speed × 1.4 (more distance) |
| Yeti | Pushed back 30 px on take-off (half a trip's 60 px) and does not approach while the skier is airborne |
| Yeti and ramps | The Yeti runs over ramps with no effect |
| Steering | Works normally in the air |

## Acceptance criteria

1. Ramps spawn at the frequency above, never overlap obstacles in their row, and use depth scale and sorting like other objects.
2. Passing over a ramp starts a jump. During the jump the skier ignores collisions, goes faster downhill and the Yeti does not gain.
3. On take-off the Yeti is pushed back 30 px, never past its starting position.
4. Feedback: a new ramp sprite (pale ice-blue wedge, clearly different from the white puffy mound), a jump look (skier lifted with a shadow on the snow), "SALTO!" in the HUD message area, and a take-off whoosh plus a landing thud.
5. Rules (air time, grace, boost, pushback) live in `src/game/rules.ts` with unit tests.
6. No regressions: the obstacle mix stays 40/40/20, trips, pause, restart, best score and alarm keep working, `npm test` passes, and performance stays at about 60 fps.

## Non-goals

- Angry Yeti (#25): next, after this playtest.
- Score bonuses, coins or tricks in the air.
- New controls or a jump key.
- Mobile (#30), skier redesign (#15), sound redesign (#16).

## Open questions

1. Should ramps start from second 0 or only once the Yeti appears (12 s)? Proposal: from 0, so players learn them before the pressure starts.
2. Is 30 px of pushback too much with ramps every 7–10 s? To tune in play. If it gets "roubado", lower the pushback first, then the frequency.

## Tasks

1. Rules and tests: ramp timing, air time, grace, boost multiplier and Yeti pushback in `rules.ts`.
2. Ramp model in `procedural-models.js`, rendered to `public/sprites/ramp.png`.
3. Ramp spawn in `RunScene`: its own timer and lane, avoiding the row's obstacles.
4. Jump state in `RunScene`: trigger, immunity, boost, Yeti pause and pushback, landing grace.
5. Feedback: jump visual (lift and shadow), "SALTO!" message, whoosh and thud in `sfx.ts`.
6. Tune with a bot run and the designer's play, record the values in `game-mechanics.md`, then publish.
7. Playtest with 3 or more players using the round 2 questions. Record session 10.
