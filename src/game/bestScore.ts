// Best distance, kept in the browser's localStorage. If storage is missing or blocked
// (private mode, disabled cookies), the best is kept in memory for the session only.

export const BEST_DISTANCE_KEY = 'project-yeti.best-distance';

export interface BestScoreStore {
  get(): number;
  /** Records a finished run's distance (metres). Returns the best and whether this run set it. */
  submit(distance: number): { best: number; isNewRecord: boolean };
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

export function createBestScoreStore(storage: StorageLike | null = safeLocalStorage()): BestScoreStore {
  let memoryBest = read(storage);

  return {
    get: () => memoryBest,
    submit(distance) {
      const isNewRecord = distance > memoryBest;
      if (isNewRecord) {
        memoryBest = distance;
        try {
          storage?.setItem(BEST_DISTANCE_KEY, String(distance));
        } catch {
          // Storage full or blocked: keep the in-memory best.
        }
      }
      return { best: memoryBest, isNewRecord };
    },
  };
}

function read(storage: StorageLike | null): number {
  try {
    const value = Number(storage?.getItem(BEST_DISTANCE_KEY) ?? 0);
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

function safeLocalStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}
