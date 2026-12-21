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
- ~~Distance label counts pixels as metres.~~ Fixed 2026-12-16: 12 px = 1 m, so the skier goes about 20 m/s (~73 km/h); a 25 s run is about 500 m.
- ~~Safe lane: obstacles only spawned in the central strip, so holding ← or → avoided every obstacle (only the Yeti ended the run, ~24s).~~ Fixed 2026-12-16: obstacles use a lane position across the full slope width; two obstacles per row with a minimum gap so the skier can always pass. Automated check holding ←: 6 of 6 runs now end on an obstacle between ~6s and ~13s.

## 2026-12-16 — Session 2 (designer playtest)

- Obstacle distribution across the full width: better.
- With the widening (perspective) slope, obstacles drifted sideways as they came down and felt like they were "coming at" the player instead of the player skiing past them.
- Tried a straight corridor (constant width): felt worse and too close to a flat top-down skiing game. Rejected: the trapezoid slope is the intended 2.5D look.
- Fix kept: trapezoid slope with consistent depth cues. Obstacles and snow lines are smaller and slower far up the slope and reach full size and speed at the skier's row, so the sideways spread reads as perspective. Collision at the skier's row is unchanged.

## 2026-12-16 — Session 3 (external playtest, 3–5 players)

Build: trapezoid slope with depth cues, full-width fair spawn, Yeti at 12s. Instructions given: "← → to ski, Space to restart".

**Validated (players' verdict):**
- Obstacles: OK.
- Yeti pursuit and capture: OK.
- Lateral movement: OK.

**Improvement ideas from players (not scheduled):**
- Make the Yeti hit obstacles: when the player lures it into an obstacle, it loses speed and the player survives longer.
- Jump ramps: passing over a ramp gives a speed boost and pushes the Yeti further back.

Both aim at longer runs and more reason to chase the distance record. Neither lets the player escape for good, so both fit the "capture is inevitable" decision (P1 #2).

**Data not collected this round:** best-run duration per player, which deaths felt unfair, and whether they asked for another run. Collect these in the next playtest to compare against the core-loop exit criteria.

**Data collected after the timer was added:**
- Average run until death: ~25 s (exit criterion: 30–90 s, slightly below).
- Deaths perceived as unfair: none.
- Distance feels unrealistic: it grows far too fast (the HUD counts pixels as metres, ~245 "m/s").

**Follow-up:** players lost track of how long their runs lasted, so the graybox HUD now shows a run timer (m:ss.d) under the distance. It freezes when the run ends. Score is still distance; the timer is a playtest aid.

## 2026-12-16 — Session 4 (designer, low-poly obstacles)

- Tree, rock and mound sprites: "very good". Depth sorting works.
- Snow mound: acceptable for now, to be improved later (readability vs. snow).
- Runs still cap around 26 s: with current mechanics the Yeti always wins around then. Designer wants this to change later; the parked ideas (Yeti slowed by obstacles, jump ramps) are the candidates. Kept out of the vertical slice to follow the roadmap order.
- Skier sprite (2026-12-16): OK for the vertical slice; its look needs a design pass later.
- Sounds (2026-12-16): OK for the vertical slice; to be improved later.

## 2026-12-16 — Session 5 (vertical slice playtest)

Build: low-poly obstacles, skier and Yeti, slope look, background forest, synthesised sounds.

| Spec 001 criterion 7 | Result |
|---|---|
| Nobody confuses a mound with a rock/tree | **Failed:** the mound was confused with a rock |
| Everyone notices the Yeti before capture | Passed |
| Average run time does not drop vs. graybox (~25 s) | Passed: best run 27.2 s |
| Browser / stutter | No stutter reported (browser not recorded) |

**Fix (same day):** the mound is now a smooth, bright-white drift with a faint blue base, clearly different from the dark, faceted rock. Needs a quick re-check in the next play.

## 2026-12-16 — Session 6 (MVP playtest, external players)

Build: MVP published on GitHub Pages (https://rodrigo-seixas.github.io/project-yeti/). Questions sent after play, without prompting a replay.

| Player | Runs | Best | Why they stopped | Unfair death | Confusing obstacle | Stutter | Browser / machine | Play again tomorrow (0–10) |
|---|---|---|---|---|---|---|---|---|
| 1 | 5 | 525 m | "Not possible to go beyond these numbers" | No | Snow mound | No | Chrome, desktop PC (Ryzen 5) | 2 |
| 2 | 3 | 527 m | "I can't get any advantage to win" | No | None | No | Chrome, Intel i7 laptop | 3 |

**Other notes from player 1:**
- The game looked blown up in the browser: the canvas scaled to fill a large monitor. **Fixed:** upscale is capped at 1.33× (1280×720).
- Hitting a snow mound slowed both the skier and the Yeti, which made no sense. Cause: the whole scene slows while the Yeti's approach speed stays the same, so the mound cost nothing. **Fixed:** while the skier is slowed, the Yeti closes in faster (+25 px/s, about 2–3 s of chase per mound).

**Player 2 note:** "It really looks like an MVP, but it has the potential to be an interesting pastime."

**Reading after 2 players:** both restarted on their own (5 and 3 runs), both stopped at the same ceiling (525 m and 527 m, ~26 s, same as the designer), and both said there is no way to gain an edge. Replay intent 2 and 3 out of 10. No unfair deaths, no stutter. The pattern is consistent: the ceiling is fixed by the Yeti's timing, so skill does not move the record. This is the main blocker for replay motivation.

**Early reading after player 1 (kept for history):** the player restarted on their own (5 runs) but stopped because they felt they had hit a ceiling, and rated replay intent 2/10. This matches the designer's own ~26 s ceiling and points to #13 (longer runs) before publishing. The mound is still confused (#14). Wait for more players before deciding.

## 2026-12-16 — Session 7 (designer, spec 003 phase 1)

Build: Yeti trips on trees and rocks (PR 22).

- Best run went from ~525 m to **1548 m**. "The Yeti hits the obstacles and loses some speed, so the game gets more interesting and makes me play longer."
- The skill ceiling now moves with play, which is the spec 003 goal. Still the designer's view only: external players are next.
- **HUD:** the translucent white panels hide part of the slope. Left panel (distance, time, best) replaced the same day with one compact outlined row and no panel. Right panel (Yeti status) is logged as #23.

## 2026-12-16 — Session 8 (designer, alarm and new mound)

- New best: **2258 m in 1:50**.
- Alarm and glow repeated after every trip and got in the way. Changed: they fire once per run, when the Yeti first appears.
- Puffy mound reads much better, but had too many puffs. Changed: one big puff, two smaller side puffs and a flat base, after the designer's second reference.

## 2026-12-20 — Session 9 (MVP round 2, external players, consolidated)

Build: Yeti trips, panel-free HUD, alarm, puffy mound. Answers consolidated by the designer.

| Question | Consolidated answer |
|---|---|
| Runs per player | About 5, then stopped |
| Why they stopped | "It got repetitive, without many options" |
| What they felt they could do once the Yeti appeared | "Only keep dodging it using the obstacles" |
| Unfair deaths | None |
| Would send the link to a friend (0–10) | 7 |

**Reading:** replay and share intent rose (2–3 → 7). The Yeti now takes longer to catch the skier, and escaping is possible but not for long. The new limit is variety: one trick (lure the Yeti) and nothing else to do. Mobile does not work (keyboard only), out of scope for the MVP.

**Player notes:**
- P1: "In some turns it seems to slow down." Checked: downhill speed does not change with steering. Only a mound slows the skier (and its steering). Likely perception from the lean pose; not changed.
- P1: go over something to speed up or score points; jump off an ice ramp to fly and speed up. Matches parked jump ramps (spec 003 phase 2).
- P2: once the Yeti is close, it's over; only a jump could help (and might be too strong); a boost for players who pay to remove ads (joke).
- P2: "sometimes the Yeti was coming and no rock showed up, only trees and snow." **Bug confirmed:** Phaser's `RND.weightedPick` is biased toward the start of the list, so trees were 57%, rocks 31% and mounds 12% instead of 40/40/20. Fixed with a uniform pick. Note that trees also trip the Yeti; P2 assumed only rocks did.

## 2026-12-21 — Session 10 (ramps round, external players)

Build: jump ramps (spec 004, revised in #39 and #41), new start screen, pause menu, new skier (option A). Answers sent by the designer.

| Player | Best run | Runs | Ramps |
|---|---|---|---|
| P1 | 1264 m | 5 | Used them; "they balanced the game a bit" |
| P2 | 2096 m | 7 | Used them; believes they could escape for longer |

**Reading:** both players found and used the ramps without being told, which meets the spec 004 goal. Nobody said the ramps made the game too easy. The record now separates players (1264 vs. 2096 m, a 66% spread, above spec 003's 30% target). Runs per player held at 5 and went up to 7. P2's comment reads as a wish to keep going, not as a complaint.

**Not collected this round:** why they stopped, unfair deaths, and the 0–10 replay score.

**Decision (designer, 2026-12-21):** close v1.0 with the ramps as they are. The angry Yeti (#25) moves to v1.1.
