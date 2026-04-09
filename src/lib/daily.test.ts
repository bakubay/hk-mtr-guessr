import { describe, it, expect } from 'vitest';
import { dateToSeed, getDailyStations } from './daily';
import { stations as allStations } from '../data/stations';

describe('dateToSeed', () => {
  it('returns consistent seed for same date', () => {
    expect(dateToSeed('2026-04-09')).toBe(dateToSeed('2026-04-09'));
  });

  it('returns different seeds for different dates', () => {
    expect(dateToSeed('2026-04-09')).not.toBe(dateToSeed('2026-04-10'));
    expect(dateToSeed('2026-04-09')).not.toBe(dateToSeed('2026-05-09'));
    expect(dateToSeed('2026-04-09')).not.toBe(dateToSeed('2027-04-09'));
  });
});

describe('getDailyStations', () => {
  it('returns exactly 5 stations', () => {
    expect(getDailyStations('2026-04-09')).toHaveLength(5);
  });

  it('returns same stations for same date', () => {
    const a = getDailyStations('2026-04-09').map(s => s.code);
    const b = getDailyStations('2026-04-09').map(s => s.code);
    expect(a).toEqual(b);
  });

  it('returns different stations for different dates', () => {
    const a = getDailyStations('2026-04-09').map(s => s.code);
    const b = getDailyStations('2026-04-10').map(s => s.code);
    expect(a).not.toEqual(b);
  });

  it('has no duplicate station codes', () => {
    const result = getDailyStations('2026-04-09');
    const codes = result.map(s => s.code);
    expect(new Set(codes).size).toBe(5);
  });

  it('each returned station exists in the full station list', () => {
    const codes = new Set(allStations.map((s: any) => s.code));
    getDailyStations('2026-04-09').forEach(s => {
      expect(codes.has(s.code)).toBe(true);
    });
  });
});
