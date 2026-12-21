// Pure game rules: no Phaser, so they can be unit-tested.

// Converts scrolled pixels into displayed metres: 245 px/s ≈ 20 m/s ≈ 73 km/h, a fast but believable skier.
export const PIXELS_PER_METRE = 12;

export const SAFE_DISTANCE_DURATION_MS = 12_000;
export const YETI_BASE_APPROACH_SPEED = 6;
export const YETI_APPROACH_RAMP = 0.8;
export const YETI_RAMP_CAP_SECONDS = 25;
// Extra approach speed while the skier is slowed by a snow mound: the Yeti keeps running at
// full pace, so the mound costs the player ground instead of slowing the whole chase.
// One mound (~0.85 s) gives the Yeti ~21 px, roughly 2–3 s of normal chase.
export const YETI_MOUND_BONUS_SPEED = 25;

// Yeti trips (spec 003): leading the Yeti into a tree or rock pushes it back and stuns it.
// 60 px is about 4–5 s of chase at mid-pursuit speeds.
export const YETI_TRIP_PUSHBACK = 60;
export const YETI_TRIP_STUN_MS = 1_000;
// A snow mound stalls the Yeti (no pushback) for as long as it slows the skier.
export const YETI_MOUND_STALL_MS = 850;

export const OBSTACLES_PER_ROW = 2;
// Obstacle mix per spawn: tree 40%, rock 40%, mound 20%.
export const OBSTACLE_KIND_POOL = ['tree', 'tree', 'rock', 'rock', 'mound'] as const;
export type ObstacleKind = (typeof OBSTACLE_KIND_POOL)[number];
// Minimum lane distance between obstacles of the same row. At the skier's row this leaves
// a gap of roughly 90px between obstacle edges, wide enough for the skier to pass.
export const MIN_LANE_GAP = 0.5;

/** Formats elapsed run time as m:ss.d, e.g. 0:24.3. */
export function formatRunTime(elapsedMs: number): string {
  const tenths = Math.floor(Math.max(elapsedMs, 0) / 100);
  const minutes = Math.floor(tenths / 600);
  const seconds = Math.floor((tenths % 600) / 10);
  return `${minutes}:${String(seconds).padStart(2, '0')}.${tenths % 10}`;
}

/** Whole metres shown to the player for a scrolled distance in pixels. */
export function pixelsToMetres(pixels: number): number {
  return Math.floor(Math.max(pixels, 0) / PIXELS_PER_METRE);
}

/**
 * Picks lane positions (-1 to 1) for one row of obstacles, keeping every pair at least
 * `minGap` apart so a row is never a wall. `random` returns numbers in [0, 1).
 */
export function pickRowLanes(random: () => number, count = OBSTACLES_PER_ROW, minGap = MIN_LANE_GAP): number[] {
  const lanes: number[] = [];
  for (let attempt = 0; lanes.length < count && attempt < 200; attempt += 1) {
    const lane = random() * 2 - 1;
    if (lanes.every((other) => Math.abs(other - lane) >= minGap)) lanes.push(lane);
  }
  return lanes;
}

/**
 * Yeti approach speed (px/s) for a run time; 0 during the safe opening.
 * While the skier is slowed by a mound, the Yeti closes in faster.
 * While the Yeti is stunned (tripped or stalled), it does not approach at all.
 */
export function yetiApproachSpeed(runElapsedMs: number, isSkierSlowed = false, isYetiStunned = false): number {
  if (runElapsedMs < SAFE_DISTANCE_DURATION_MS || isYetiStunned) return 0;
  const pursuitSeconds = (runElapsedMs - SAFE_DISTANCE_DURATION_MS) / 1_000;
  const baseSpeed = YETI_BASE_APPROACH_SPEED + Math.min(pursuitSeconds, YETI_RAMP_CAP_SECONDS) * YETI_APPROACH_RAMP;
  return isSkierSlowed ? baseSpeed + YETI_MOUND_BONUS_SPEED : baseSpeed;
}

/** The Yeti can trip or stall only when it is not already stunned. */
export function canYetiTrip(runElapsedMs: number, stunnedUntilMs: number): boolean {
  return runElapsedMs >= stunnedUntilMs;
}

/** Screen y after a trip: pushed back down, but never past where it started. */
export function yetiYAfterTrip(yetiY: number, startY: number, pushback = YETI_TRIP_PUSHBACK): number {
  return Math.min(yetiY + pushback, startY);
}

/**
 * Picks an obstacle kind uniformly from OBSTACLE_KIND_POOL. `random` returns numbers in [0, 1).
 * (Phaser's RND.weightedPick is biased toward the start of the array, which made trees 57%,
 * rocks 31% and mounds 12%.)
 */
export function pickObstacleKind(random: () => number): ObstacleKind {
  const index = Math.min(Math.floor(random() * OBSTACLE_KIND_POOL.length), OBSTACLE_KIND_POOL.length - 1);
  return OBSTACLE_KIND_POOL[index];
}

// Jump ramps (spec 004).
export const RAMP_START_MS = 20_000;
export const RAMP_MIN_INTERVAL_MS = 7_000;
export const RAMP_MAX_INTERVAL_MS = 10_000;
export const JUMP_AIR_MS = 1300;
// After landing, collisions stay off a moment so touching down on an obstacle's edge is fair.
export const JUMP_LANDING_GRACE_MS = 150;
export const JUMP_SPEED_MULTIPLIER = 1.4;
// Half of a trip's pushback, so luring the Yeti stays the main skill.
export const YETI_JUMP_PUSHBACK = 30;
// Downhill and steering multiplier while a snow mound slows the skier.
export const MOUND_SPEED_MULTIPLIER = 0.48;

/** Run time (ms) of the next ramp: never before RAMP_START_MS, then every 7–10 s. */
export function nextRampAt(previousMs: number | null, random: () => number): number {
  if (previousMs === null) return RAMP_START_MS;
  return previousMs + RAMP_MIN_INTERVAL_MS + random() * (RAMP_MAX_INTERVAL_MS - RAMP_MIN_INTERVAL_MS);
}

/** Whether the skier is in the air. `jumpEndsAtMs` is when the current (or last) jump lands. */
export function isAirborne(runElapsedMs: number, jumpEndsAtMs: number): boolean {
  return runElapsedMs < jumpEndsAtMs;
}

/** Collisions are off while airborne and for a short grace after landing. */
export function isCollisionImmune(runElapsedMs: number, jumpEndsAtMs: number): boolean {
  return runElapsedMs < jumpEndsAtMs + JUMP_LANDING_GRACE_MS;
}

/** Downhill speed multiplier: a jump's boost beats a mound's slowdown. */
export function downhillMultiplier(isSkierSlowed: boolean, isSkierAirborne: boolean): number {
  if (isSkierAirborne) return JUMP_SPEED_MULTIPLIER;
  return isSkierSlowed ? MOUND_SPEED_MULTIPLIER : 1;
}

/** Height (px) of the skier above the snow during a jump: a smooth arc that peaks mid-air. */
export const JUMP_PEAK_PX = 42;

export function jumpHeight(runElapsedMs: number, jumpEndsAtMs: number, peakPx = JUMP_PEAK_PX): number {
  const remaining = jumpEndsAtMs - runElapsedMs;
  if (remaining <= 0 || remaining > JUMP_AIR_MS) return 0;
  const progress = 1 - remaining / JUMP_AIR_MS;
  return Math.sin(progress * Math.PI) * peakPx;
}
