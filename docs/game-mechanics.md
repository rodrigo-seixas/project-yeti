# PROJECT YETI — Core Mechanics

- **Status:** Proposal for GDD validation
- **Version:** 0.1

This document expands the proposed core loop. Values are intentionally qualitative until a playable prototype provides evidence.

## 1. Player movement

- The skier moves downhill automatically.
- The player steers horizontally using left/right keyboard input.
- **Confirmed:** steering is direct, with no momentum or inertia in the MVP. Playtest 1 settled lateral speed around 300 px/s (see `playtest-log.md`).
- Movement is constrained to the playable course; boundaries must be communicated visually.
- Any braking, jumping, or trick system is deferred until the basic steering loop feels good.

## 2. Camera and perceived speed

- Keep the skier in a stable lower-middle gameplay region.
- Scroll terrain and scenery toward the player to imply downhill movement.
- Separate gameplay-relevant objects from decorative scenery.
- Use parallax sparingly; it must not imply incorrect collision positions.
- **Graybox depth cues:** the slope is a trapezoid (narrow far, wide near). Objects scale and speed up with the slope width, reaching full size and speed at the skier's row, so lateral spread reads as depth rather than as objects moving on their own.

## 3. Obstacles

Initial candidates:
- Trees: fixed, high-contrast obstacles.
- Rocks: lower, broader silhouettes.
- Snow mounds: terrain hazards that may slow or interrupt the skier. While slowed, the Yeti keeps its pace and closes in faster (+25 px/s), so a mound costs ground in the chase.
- Yeti trips (spec 003): obstacles keep scrolling past the skier into the Yeti's row. When a visible Yeti touches a tree or rock, it is pushed back 60 px (never past its start) and stunned for 1 s, the HUD shows "YETI TROPEÇOU!" and a thud plays. A mound stalls the Yeti for 0.85 s without pushback. No new trip during a stun.

For each obstacle, define visual bounds, collision bounds, spawn weight, and impact result. Decorative foliage should not unexpectedly collide.

**Spawn fairness rules (graybox):**
- Obstacles cover the full playable width; there is no safe lane along the edges.
- Two obstacles per row, at least 0.5 lane units apart (about 90px between edges at the skier's row), so a row is never a wall.
- Rows are about 230px apart, and the skier can move about 285px sideways between rows (about 135px while slowed), more than any single dodge requires.

## 4. Collision response

A collision should be legible and consequential. Proposed baseline: brief hit feedback and loss of momentum or increased Yeti pressure. Avoid chaining multiple penalties from one overlap. Exact response remains an open tuning decision.

## 5. Yeti pursuit state machine

| State | Intent | Candidate transition |
|---|---|---|
| Distant | Establish a looming threat | Triggered by elapsed time or run distance |
| Approaching | Close the gap and signal danger | Enters pursuit range |
| Pursuing | Maintain pressure behind skier | Gap reaches attack threshold |
| Attack | Capture attempt / final warning | Contact or successful escape |
| Caught | End the run | Game-over sequence completes |

The MVP may simplify this to Distant → Pursuing → Caught if the additional states do not improve readability.

## 6. Pursuit fairness

- Give the player readable feedback as the Yeti gets closer.
- Do not allow unavoidable capture immediately after a valid start.
- Test whether good steering can meaningfully delay capture.
- Make collisions and route choices matter without making the Yeti's speed feel arbitrary.
- Prefer a small deterministic rule set over complex black-box behavior.

## 7. Scoring

Primary score candidate: distance survived.

Potential secondary scoring is deferred:
- Near misses.
- Clean turns through obstacle clusters.
- Sustained speed.

The HUD should present one dominant score metric during MVP.

## 8. Difficulty

Potential drivers:
- Base downhill speed.
- Obstacle spawn density.
- Pattern complexity.
- Yeti catch-up rate.

Tune one dimension at a time. Use controlled seeds or repeatable patterns during testing when possible.

## 9. Session lifecycle

1. Ready/start.
2. Active run.
3. Pause: continue, or leave to the start screen (#38).
4. Collision feedback (when relevant).
5. Yeti capture.
6. Results.
7. Restart.

## 10. Prototype questions

- ~~Does direct horizontal steering feel right, or should the skier have inertia?~~ Resolved: direct steering, no inertia.
- Should the Yeti appear after a fixed delay, at a distance milestone, or adapt to player performance?
- Does a collision slow the skier, create a brief stun, or simply increase pursuit pressure?
- ~~Is the game better with one-hit capture at Yeti contact, or a short final escape window?~~ Resolved: capture is inevitable in the MVP, no escape window.

## HUD and Yeti alarm (#23)

- No HUD panels: run stats sit in one outlined row at the top left, and the Yeti status and short messages ("YETI TROPEÇOU!", "NEVE PESADA") sit in outlined text at the top right.
- While the Yeti is chasing but still below the screen, a short alert fires: a red glow along the bottom edge and corners blinks 4 times (about 1 s) and a double siren plays. It fires only once per run, when the Yeti first closes in.

## Jump ramps (spec 004)

- Packed-snow ramps (icy-blue snow wedge facing the skier, snow drifts on the sides, #39, #41) appear from 20 s of run time, one every 7–10 s, in a lane clear of the obstacles near the top of the slope.
- Skiing over a ramp starts a 1.3 s jump (#39): the skier is lifted on an arc (peak 42 px) with a shadow left on the snow, ignores trees, rocks and mounds, and goes downhill × 1.4. Collisions stay off for 150 ms after landing.
- On take-off the Yeti is pushed back 30 px (never past its start), and it does not approach while the skier is in the air. The Yeti runs over ramps with no effect.
- Feedback: "SALTO!" in the message area, a whoosh on take-off and a snow crunch on landing.

## Scenery outside the slope (#33)

Decorative only, with no collision:
- **Powder:** small lumps of fluffy snow scroll on both sides, under the trees, so the off-slope snow reads as softer than the groomed run.
- **Chairlift (right):** two cables follow the slope's perspective, towers scroll down with the scenery, and chairs with two riders climb the cable, slower than the skier descends (#41), so they drift slowly down the screen.
- **Lodge (left):** a log cabin with a snowy roof and lit windows appears every 20 s (the first at 2 s), with the trees around it cleared.

## Pause menu (#38)

- Esc or P pauses (also automatic when the tab or window loses focus). The menu has **Continuar** (selected by default) and **Sair para o início**. ↑/↓ choose, Enter or Space confirm, and the mouse works too. Esc or P again always continues.
- **Sair para o início** asks "Sair da corrida? Esta distância não conta para o recorde." with **Sim, sair** and **Não**. **Não** is selected by default so an extra Enter never ends the run. Não or Esc go back to the menu.
- An abandoned run does not count for the record. The rules live in `src/game/pauseMenu.ts`, with tests.
