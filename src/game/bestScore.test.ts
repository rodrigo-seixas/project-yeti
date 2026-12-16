import { describe, expect, it } from 'vitest';
import { BEST_DISTANCE_KEY, createBestScoreStore } from './bestScore';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    data,
  };
}

describe('createBestScoreStore', () => {
  it('starts at zero with empty storage', () => {
    expect(createBestScoreStore(memoryStorage()).get()).toBe(0);
  });

  it('reads a saved best', () => {
    expect(createBestScoreStore(memoryStorage({ [BEST_DISTANCE_KEY]: '512' })).get()).toBe(512);
  });

  it('ignores corrupt values', () => {
    expect(createBestScoreStore(memoryStorage({ [BEST_DISTANCE_KEY]: 'abc' })).get()).toBe(0);
  });

  it('saves a new record and reports it', () => {
    const storage = memoryStorage({ [BEST_DISTANCE_KEY]: '300' });
    const store = createBestScoreStore(storage);
    expect(store.submit(450)).toEqual({ best: 450, isNewRecord: true });
    expect(storage.data.get(BEST_DISTANCE_KEY)).toBe('450');
    expect(createBestScoreStore(storage).get()).toBe(450);
  });

  it('keeps the best when a run is shorter or equal', () => {
    const store = createBestScoreStore(memoryStorage({ [BEST_DISTANCE_KEY]: '300' }));
    expect(store.submit(200)).toEqual({ best: 300, isNewRecord: false });
    expect(store.submit(300)).toEqual({ best: 300, isNewRecord: false });
  });

  it('works for the session when storage is unavailable', () => {
    const store = createBestScoreStore(null);
    expect(store.submit(120)).toEqual({ best: 120, isNewRecord: true });
    expect(store.get()).toBe(120);
  });

  it('survives storage that throws', () => {
    const throwing = {
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('blocked'); },
    };
    const store = createBestScoreStore(throwing);
    expect(store.get()).toBe(0);
    expect(store.submit(80)).toEqual({ best: 80, isNewRecord: true });
  });
});
