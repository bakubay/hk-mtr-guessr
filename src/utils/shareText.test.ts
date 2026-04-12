import { describe, it, expect } from 'vitest';
import { roundScore, buildShareText } from './shareText';
import type { Round } from '../types';

describe('roundScore', () => {
  it('returns 5 for correct on first try', () => {
    const round: Round = {
      targetCode: 'CEN',
      guesses: [{ code: 'CEN', outcome: 'correct' }],
      done: true,
    };
    expect(roundScore(round)).toBe(5);
  });

  it('returns 3 for correct on third try', () => {
    const round: Round = {
      targetCode: 'CEN',
      guesses: [
        { code: 'ADM', outcome: 'wrong' },
        { code: 'TST', outcome: 'wrong' },
        { code: 'CEN', outcome: 'correct' },
      ],
      done: true,
    };
    expect(roundScore(round)).toBe(3);
  });

  it('returns 0 when all guesses wrong (revealed)', () => {
    const round: Round = {
      targetCode: 'CEN',
      guesses: [
        { code: 'ADM', outcome: 'wrong' },
        { code: 'TST', outcome: 'wrong' },
        { code: 'MOK', outcome: 'wrong' },
        { code: 'HOM', outcome: 'wrong' },
        { code: 'JOR', outcome: 'wrong' },
        { code: 'CEN', outcome: 'revealed' },
      ],
      done: true,
    };
    expect(roundScore(round)).toBe(0);
  });
});

describe('buildShareText', () => {
  it('includes header with score', () => {
    const rounds: Round[] = [
      { targetCode: 'CEN', guesses: [{ code: 'CEN', outcome: 'correct' }], done: true },
    ];
    expect(buildShareText(rounds)).toContain('🚇 MTR Guessr — 5/5');
  });

  it('includes footer URL', () => {
    const rounds: Round[] = [
      { targetCode: 'CEN', guesses: [{ code: 'CEN', outcome: 'correct' }], done: true },
    ];
    expect(buildShareText(rounds)).toContain('mtr.aqllabs.io');
  });

  it('shows green on correct first try: 🟩⬛⬛⬛⬛', () => {
    const rounds: Round[] = [
      { targetCode: 'CEN', guesses: [{ code: 'CEN', outcome: 'correct' }], done: true },
    ];
    expect(buildShareText(rounds)).toContain('🟩⬛⬛⬛⬛');
  });

  it('shows 2 red then green for 3rd-try correct: 🟥🟥🟩⬛⬛', () => {
    const rounds: Round[] = [
      {
        targetCode: 'CEN',
        guesses: [
          { code: 'ADM', outcome: 'wrong' },
          { code: 'TST', outcome: 'wrong' },
          { code: 'CEN', outcome: 'correct' },
        ],
        done: true,
      },
    ];
    expect(buildShareText(rounds)).toContain('🟥🟥🟩⬛⬛');
  });

  it('shows all red for a failed round: 🟥🟥🟥🟥🟥', () => {
    const rounds: Round[] = [
      {
        targetCode: 'CEN',
        guesses: [
          { code: 'ADM', outcome: 'wrong' },
          { code: 'TST', outcome: 'wrong' },
          { code: 'MOK', outcome: 'wrong' },
          { code: 'HOM', outcome: 'wrong' },
          { code: 'JOR', outcome: 'wrong' },
          { code: 'CEN', outcome: 'revealed' },
        ],
        done: true,
      },
    ];
    expect(buildShareText(rounds)).toContain('🟥🟥🟥🟥🟥');
  });
});
