import { describe, expect, it } from 'vitest';
import {
  MIN_LANE_GAP,
  SAFE_DISTANCE_DURATION_MS,
  YETI_BASE_APPROACH_SPEED,
  formatRunTime,
  pickRowLanes,
  pixelsToMetres,
  yetiApproachSpeed,
  YETI_MOUND_BONUS_SPEED,
  YETI_TRIP_PUSHBACK,
  canYetiTrip,
  pickObstacleKind,
  yetiYAfterTrip,
} from './rules';

describe('formatRunTime', () => {
  it('formats minutes, seconds and tenths', () => {
    expect(formatRunTime(0)).toBe('0:00.0');
    expect(formatRunTime(24_350)).toBe('0:24.3');
    expect(formatRunTime(61_900)).toBe('1:01.9');
  });

  it('never shows negative time', () => {
    expect(formatRunTime(-500)).toBe('0:00.0');
  });
});

describe('pixelsToMetres', () => {
  it('uses 12 px per metre and rounds down', () => {
    expect(pixelsToMetres(0)).toBe(0);
    expect(pixelsToMetres(11)).toBe(0);
    expect(pixelsToMetres(245 * 25)).toBe(510); // a 25 s run ≈ 510 m
  });
});

describe('pickRowLanes', () => {
  it('returns two lanes inside the slope, at least the minimum gap apart', () => {
    let seed = 1;
    const random = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let row = 0; row < 500; row += 1) {
      const lanes = pickRowLanes(random);
      expect(lanes).toHaveLength(2);
      for (const lane of lanes) expect(Math.abs(lane)).toBeLessThanOrEqual(1);
      expect(Math.abs(lanes[0] - lanes[1])).toBeGreaterThanOrEqual(MIN_LANE_GAP);
    }
  });

  it('gives up instead of looping forever when the gap cannot be met', () => {
    expect(pickRowLanes(() => 0.5, 2).length).toBe(1);
  });
});

describe('yetiApproachSpeed', () => {
  it('is zero during the safe opening', () => {
    expect(yetiApproachSpeed(0)).toBe(0);
    expect(yetiApproachSpeed(SAFE_DISTANCE_DURATION_MS - 1)).toBe(0);
  });

  it('starts at the base speed and ramps up, then caps', () => {
    expect(yetiApproachSpeed(SAFE_DISTANCE_DURATION_MS)).toBe(YETI_BASE_APPROACH_SPEED);
    expect(yetiApproachSpeed(SAFE_DISTANCE_DURATION_MS + 10_000)).toBeCloseTo(14);
    expect(yetiApproachSpeed(SAFE_DISTANCE_DURATION_MS + 60_000)).toBe(yetiApproachSpeed(SAFE_DISTANCE_DURATION_MS + 25_000));
  });

  it('closes in faster while the skier is slowed by a mound', () => {
    const t = SAFE_DISTANCE_DURATION_MS + 5_000;
    expect(yetiApproachSpeed(t, true)).toBe(yetiApproachSpeed(t) + YETI_MOUND_BONUS_SPEED);
  });

  it('gets no mound bonus during the safe opening', () => {
    expect(yetiApproachSpeed(0, true)).toBe(0);
  });
});

describe('Yeti trips', () => {
  it('does not approach while stunned', () => {
    expect(yetiApproachSpeed(SAFE_DISTANCE_DURATION_MS + 5_000, false, true)).toBe(0);
    expect(yetiApproachSpeed(SAFE_DISTANCE_DURATION_MS + 5_000, true, true)).toBe(0);
  });

  it('cannot trip again while stunned', () => {
    expect(canYetiTrip(15_000, 15_500)).toBe(false);
    expect(canYetiTrip(15_500, 15_500)).toBe(true);
    expect(canYetiTrip(20_000, 0)).toBe(true);
  });

  it('is pushed back but never past its starting position', () => {
    expect(yetiYAfterTrip(470, 586)).toBe(470 + YETI_TRIP_PUSHBACK);
    expect(yetiYAfterTrip(560, 586)).toBe(586);
  });
});

describe('pickObstacleKind', () => {
  it('maps the whole random range uniformly onto the pool', () => {
    expect(pickObstacleKind(() => 0)).toBe('tree');
    expect(pickObstacleKind(() => 0.39)).toBe('tree');
    expect(pickObstacleKind(() => 0.41)).toBe('rock');
    expect(pickObstacleKind(() => 0.79)).toBe('rock');
    expect(pickObstacleKind(() => 0.81)).toBe('mound');
    expect(pickObstacleKind(() => 0.999999)).toBe('mound');
  });

  it('gives trees and rocks 40% each and mounds 20%', () => {
    const counts = { tree: 0, rock: 0, mound: 0 };
    const steps = 10_000;
    for (let index = 0; index < steps; index += 1) counts[pickObstacleKind(() => index / steps)] += 1;
    expect(counts).toEqual({ tree: 4_000, rock: 4_000, mound: 2_000 });
  });
});
