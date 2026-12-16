# PROJECT YETI — Playtest log

Findings from graybox playtests. Observations only: decisions are recorded in `decisions-and-open-questions.md`.

## 2026-12-15 — Session 1 (designer playtest, desktop keyboard)

**Build:** graybox prototype, branch `claude/project-thread-1p1kmn`.

| Round | Tuning | Observation |
|---|---|---|
| 1 | Original values (steering 420, Yeti at 7s) | Died in ~10s. Space did not restart (bug: run state not reset on scene restart). Steering felt too fast. |
| 2 | Restart fixed; steering 260 | Steering felt too slow. Average run ~10s; the Yeti arrives too fast. Designer suggested a speed boost. |
| 3 | Steering 300; Yeti appears at 12s, approach 6 px/s + 0.8 px/s² (cap 25s) | Steering "much better". Later Yeti adds dynamism. Obstacle spacing lets the player weave between obstacles and use them while trying to escape. Escaping the Yeti is impossible with current mechanics; designer considers the format good as is. |

### Takeaways
- Lateral steering around 300 feels right on desktop keyboard (one tester).
- Delaying the Yeti to 12s improves pacing.
- Current obstacle spacing is readable and creates route choices.
- Capture is currently inevitable: input for P1 #2. **Decision (2026-12-16):** keep it inevitable in the MVP.

### Hypotheses parked for later
- **Speed boost:** does an active way to gain distance increase tension and sense of control? Test only after the base loop is validated, and only if "nothing to do when the Yeti is close" shows up in playtests.

### Known issues
- ~~Drawn slope narrows downward while the playable area widens: the skier can leave the drawn snow.~~ Fixed: the slope is drawn from the steering limits.
- Distance label counts pixels as metres.
- ~~Safe lane: obstacles only spawned in the central strip, so holding ← or → avoided every obstacle (only the Yeti ended the run, ~24s).~~ Fixed 2026-12-16: obstacles use a lane position across the full slope width; two obstacles per row with a minimum gap so the skier can always pass. Automated check holding ←: 6 of 6 runs now end on an obstacle between ~6s and ~13s.

## 2026-12-16 — Session 2 (designer playtest)

- Obstacle distribution across the full width: better.
- With the widening (perspective) slope, obstacles drifted sideways as they came down and felt like they were "coming at" the player instead of the player skiing past them.
- Tried a straight corridor (constant width): felt worse and too close to a flat top-down skiing game. Rejected: the trapezoid slope is the intended 2.5D look.
- Fix kept: trapezoid slope with consistent depth cues. Obstacles and snow lines are smaller and slower far up the slope and reach full size and speed at the skier's row, so the sideways spread reads as perspective. Collision at the skier's row is unchanged.
