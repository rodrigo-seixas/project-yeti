# Spec 003: Longer runs, where skill moves the record

- **Status:** Phase 1 implemented (2026-12-16); designer playtest pending
- **Approved by designer (2026-12-16):** start with phase 1 only; mounds stall the Yeti; no lure hint at first.
- **Issue:** #13
- **Depends on:** spec 002 (MVP), playtest session 6

## Problem

Every run ends at the same place. The designer and two external players all topped out at about 26 s (525–527 m). The Yeti's approach depends only on time, so nothing the player does buys ground. The only skill is "don't crash". Players restart a few times, find the ceiling, and leave. Replay intent scored 2/10 and 3/10, and both players named the cause: "not possible to go beyond", "no way to get an advantage".

## Goal (outcome)

A player's record grows with their skill. A good player should regularly beat a first-time player, and the playtest should show it.

**Success metrics (next playtest, 3 or more players):**
- Best run varies between players by at least 30% (today: 525 vs. 527 m).
- The average best run lands in the 30–90 s core-loop exit range (today: ~26 s).
- Replay intent averages 6/10 or more (today: 2.5).
- Still zero deaths reported as unfair.

## Decided constraints

- Capture stays inevitable (P1 #2). Runs get longer, not endless.
- Keyboard only (← →). No new controls.
- One new mechanic at a time, with a playtest between them.

## Proposal: two phases

### Phase 1: Yeti trips on obstacles (proposal, recommended first)

Obstacles keep scrolling past the skier until they reach the Yeti's row. The Yeti follows the skier's x with a lag. A player who skims close to a tree or rock can lead the Yeti into it.

Why first: it uses obstacles that already exist, adds no new art, and turns the hazard the player already reads into a tool. That is pure skill.

**User stories**
1. As a player, I can lure the Yeti into a tree or rock so it trips and falls back, which gives me more time.
2. As a player, I clearly see and hear when the Yeti trips, so I learn the trick without a tutorial.
3. As a player, I see a different result between a careful run and a clever run, so I have a reason to try again.

**Acceptance criteria**
1. When the Yeti, while visible and pursuing, touches a tree or rock, it trips. It is pushed back down the screen by `YETI_TRIP_PUSHBACK` (proposal: 60 px, about 4–5 s of chase) and stops approaching for `YETI_TRIP_STUN` (proposal: 1 s).
2. A tripped Yeti cannot trip again during the stun, so one obstacle can't push it off-screen in one pass.
3. The Yeti never goes further back than its starting position (just below the screen).
4. Feedback: a trip pose or a short shake, the HUD shows "YETI TROPEÇOU!" for about 1 s, and a short trip sound plays.
5. Snow mounds don't trip the Yeti. Proposal: a mound slows it the same way it slows the skier, which keeps the rule symmetrical. Decide during the build.
6. Rules live in `src/game/rules.ts` and are covered by unit tests (pushback limit, stun, no double trip).
7. No regressions: spawn fairness, pause, restart and best score keep working, `npm test` passes, and performance stays at about 60 fps.

### Phase 2: Jump ramps (proposal, only if phase 1 misses the goal)

A ramp is a new slope element. Passing over it launches the skier: about 1 s of air, immune to obstacles and mounds, and the Yeti is pushed back.

Kept for later because it needs a new sprite, a jump pose and spawn rules. It also risks adding a second trick before we know whether the first one is enough.

## Non-goals

- Power-ups, lives, shields or any way to escape for good.
- Online leaderboard, accounts, music.
- Art passes for mound and skier (#14, #15) and sound redesign (#16).
- Adaptive Yeti (#17): revisit only if phase 1 makes runs feel monotonous.

## Open questions

1. Pushback and stun values: tune in the designer's own play before the external playtest.
2. Should the Yeti's ramp keep its 25 s cap, or keep growing slowly so very long runs still end? Proposal: keep the cap and watch run length in the playtest.
3. Do trips need a visible "lure" hint, for example the Yeti's shadow or its row marked on the slope? Proposal: no hint at first. Add one only if players don't discover the trick.

## Tasks (phase 1)

1. Rules: `yetiTripPushback` / stun state in `rules.ts`, with tests.
2. Collision between the Yeti and trees or rocks in `RunScene`, with pushback and stun.
3. Feedback: HUD text, a short trip sound in `sfx.ts`, and a trip pose or shake.
4. Tune the values with a bot run and the designer's play, then record them in `game-mechanics.md`.
5. Publish and playtest with 3 or more players using the same 8 questions. Record session 7.

## Build notes (phase 1)

- The Yeti trips only once it is on screen, so trips read as the player's doing, not as luck off-screen.
- A bot that only dodges was caught at 24.7–32.5 s (0–2 trips). A bot that skims obstacles reached 28–39 s (1–4 trips). Without trips, the ceiling is still ~25 s. The bot ran with skier crashes disabled to isolate the Yeti, so these are upper bounds: real players also have to dodge.
