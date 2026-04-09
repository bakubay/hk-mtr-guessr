import { seededShuffle } from './shuffle';
import { stations } from '../data/stations';
import type { Station } from '../types';

/** Converts a YYYY-MM-DD date string to a deterministic integer seed. */
export function dateToSeed(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return y * 10000 + m * 100 + d;
}

/**
 * Returns 5 stations for the given date (or today if omitted).
 * Same date always returns the same 5 stations in the same order.
 */
export function getDailyStations(date?: string): Station[] {
  const d = date ?? new Date().toISOString().slice(0, 10);
  const seed = dateToSeed(d);
  return seededShuffle(stations, seed).slice(0, 5);
}
