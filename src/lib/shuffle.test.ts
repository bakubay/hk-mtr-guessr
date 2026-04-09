import { describe, it, expect } from 'vitest';
import { mulberry32, seededShuffle } from './shuffle';

describe('mulberry32', () => {
  it('produces consistent values for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect(a()).toBe(b());
    expect(a()).toBe(b());
    expect(a()).toBe(b());
  });

  it('produces values in [0, 1)', () => {
    const rng = mulberry32(999);
    for (let i = 0; i < 200; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('produces different sequences for different seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });
});

describe('seededShuffle', () => {
  it('returns the same order for the same seed', () => {
    expect(seededShuffle([1, 2, 3, 4, 5], 100))
      .toEqual(seededShuffle([1, 2, 3, 4, 5], 100));
  });

  it('does not mutate the original array', () => {
    const arr = [1, 2, 3, 4, 5];
    seededShuffle(arr, 100);
    expect(arr).toEqual([1, 2, 3, 4, 5]);
  });

  it('contains exactly the original elements', () => {
    const arr = [1, 2, 3, 4, 5];
    const result = seededShuffle(arr, 100);
    expect([...result].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });

  it('produces different order for different seeds (statistically)', () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(seededShuffle(arr, 1)).not.toEqual(seededShuffle(arr, 2));
  });
});
