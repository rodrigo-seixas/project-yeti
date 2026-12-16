# Spec 002 — MVP completion: menus, best score, pause and tests

- **Status:** Implemented (tasks 1–7); playtest pending
- **Roadmap step:** 5 of 6 (MVP completion)
- **Depends on:** spec 001 (vertical slice), closed 2026-12-16

## Problem

The core loop and the look are validated, but the game is still a prototype: it starts instantly with no context, a run ends with a line of text, nothing is remembered between visits, and nothing is tested automatically. We also do not know whether players want to beat their own record, which decides how urgent the parked "make runs last longer" mechanics are.

## Goal (outcome)

A complete, shareable MVP that meets the GDD acceptance criteria (§17), and a first signal on replay motivation: **do players restart to beat their best distance?**

## Non-goals

- New mechanics (Yeti vs. obstacles, jump ramps): parked until this spec's playtest.
- Online leaderboard, accounts, touch controls, music, settings menu.
- Art polish of skier, mound and sounds (logged for later).

## User stories

1. As a new player, I see a start screen with the game's name, how to play and how to start, so I am not thrown straight into a run.
2. As a player, when a run ends I see why it ended, my distance and time, and my best distance, so I know how I did.
3. As a returning player, my best distance is still there after I reload the page, so I have a record to beat.
4. As a player, I can restart quickly from the end screen with one key.
5. As a player, the game pauses if I switch tabs or press Esc/P, so I don't lose a run to an interruption.
6. As the maker, core rules are covered by automated tests, so changes don't silently break the game.

## Acceptance criteria

1. Start screen: title, one-line pitch, controls (← → ski, Space start/restart, Esc/P pause), "press Space to start". The run starts only after Space.
2. End screen: cause (crash or caught by the Yeti), distance (m), time, best distance, "NEW RECORD" when beaten, "Space to play again".
3. Best distance persists in `localStorage` across reloads; the game still works if storage is unavailable (no crash, best shown only for the session).
4. Restart starts a clean run with no state from the previous one (GDD criterion 9).
5. Pause on Esc/P and automatically when the tab loses focus; resume with the same key or Space; timer and Yeti stop while paused.
6. HUD shows the best distance during the run.
7. Unit tests (Vitest) cover: time formatting, distance conversion, spawn fairness (lane gap), Yeti pacing, best-score storage (including unavailable storage). `npm test` passes.
8. No console errors in a representative session; performance target still met.
9. Playtest with 3–5 people: record best run, whether they restarted to beat their record without being asked, and how many runs they played.

## Open questions

- Q1: Should the start screen show the best distance too? **Resolved:** yes, if there is one (Rodrigo approved the spec 2026-12-16).
- Q2: Keep "PROJECT YETI" as a working title on the start screen? **Resolved:** yes.

## Tasks (small, reviewable)

1. ~~Extract pure rules (time format, distance, spawn lanes, Yeti speed) into `src/game/rules.ts`; add Vitest and tests.~~ Done.
2. ~~Best-score storage module with safe fallback, plus tests.~~ Done.
3. ~~Start screen scene.~~ Done.
4. ~~End screen (cause, distance, time, best, new record) and restart.~~ Done.
5. ~~Pause (Esc/P, focus loss) and resume.~~ Done.
6. ~~Best distance in the HUD.~~ Done.
7. ~~Check console errors and performance again.~~ Done.
8. Playtest and record results.
