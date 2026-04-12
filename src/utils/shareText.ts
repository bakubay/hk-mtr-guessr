import { PID_MAP, findPidByCode } from '../data/pidMap';
import type { Round } from '../types';

const MAX_GUESSES = 5;

export function roundScore(round: Round): number {
  const wrong = round.guesses.filter(g => g.outcome === 'wrong').length;
  const correct = round.guesses.some(g => g.outcome === 'correct');
  return correct ? MAX_GUESSES - wrong : 0;
}

function roundEmojis(round: Round): string {
  const wrongCount = round.guesses.filter(g => g.outcome === 'wrong').length;
  const correct = round.guesses.some(g => g.outcome === 'correct');
  return Array.from({ length: MAX_GUESSES }, (_, i) => {
    if (i < wrongCount) return '🟥';
    if (i === wrongCount && correct) return '🟩';
    return '⬛';
  }).join('');
}

export function buildShareText(rounds: Round[]): string {
  const total = rounds.reduce((s, r) => s + roundScore(r), 0);
  const max = rounds.length * MAX_GUESSES;
  const lines = rounds.map(r => {
    const pid = findPidByCode(r.targetCode);
    const name = pid ? PID_MAP[pid].nameEn : r.targetCode;
    return `${roundEmojis(r)}  ${name}  ${roundScore(r)}/${MAX_GUESSES}`;
  });
  return [`🚇 MTR Guessr — ${total}/${max}`, '', ...lines, '', 'mtr.aqllabs.io'].join('\n');
}
