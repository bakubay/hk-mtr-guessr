import { useState, useCallback } from 'react';
import type { GameMode, GameState, GuessOutcome } from '../types';
import { stations } from '../data/stations';
import { getDailyStations } from '../lib/daily';
import { seededShuffle } from '../lib/shuffle';

function pickStations(mode: GameMode) {
  if (mode === 'daily') return getDailyStations();
  // Quickplay: unseeded shuffle, pick 5
  return seededShuffle(stations, Math.floor(Math.random() * 0xffffffff)).slice(0, 5);
}

function scoreForGuesses(wrongGuesses: number): number {
  if (wrongGuesses === 0) return 3;
  if (wrongGuesses === 1) return 2;
  if (wrongGuesses === 2) return 1;
  return 0;
}

export function useGame() {
  const [state, setState] = useState<GameState | null>(null);

  const startGame = useCallback((mode: GameMode) => {
    const picked = pickStations(mode);
    setState({
      mode,
      roundStations: picked.map(station => ({
        station,
        guesses: 0,
        outcome: null,
      })),
      currentIndex: 0,
      phase: 'playing',
      score: 0,
    });
  }, []);

  /** Called when player clicks a station on the map. */
  const submitGuess = useCallback((clickedCode: string) => {
    setState(prev => {
      if (!prev || prev.phase !== 'playing') return prev;

      const current = prev.roundStations[prev.currentIndex];
      if (current.outcome !== null) return prev; // guard: already resolved

      const isCorrect = clickedCode === current.station.code;
      const newGuesses = current.guesses + (isCorrect ? 0 : 1);

      let outcome: GuessOutcome | null = null;
      if (isCorrect) {
        outcome = 'correct';
      } else if (newGuesses >= 3) {
        outcome = 'revealed';
      } else {
        outcome = 'wrong';
      }

      const updatedRound = {
        ...current,
        guesses: isCorrect ? current.guesses : newGuesses,
        outcome,
      };

      const newRoundStations = prev.roundStations.map((rs, i) =>
        i === prev.currentIndex ? updatedRound : rs
      );

      const newScore =
        prev.score + (outcome === 'correct' ? scoreForGuesses(current.guesses) : 0);

      // If outcome resolved (correct or revealed), switch to awaiting_next
      const newPhase = outcome !== null ? 'awaiting_next' : 'playing';

      return {
        ...prev,
        roundStations: newRoundStations,
        phase: newPhase,
        score: newScore,
      };
    });
  }, []);

  /** Called when player clicks "Continue" in the result modal. */
  const advance = useCallback(() => {
    setState(prev => {
      if (!prev || prev.phase !== 'awaiting_next') return prev;

      const current = prev.roundStations[prev.currentIndex];

      // Wrong guess — stay on same station, just reset outcome to null
      if (current.outcome === 'wrong') {
        const newRoundStations = prev.roundStations.map((rs, i) =>
          i === prev.currentIndex ? { ...rs, outcome: null } : rs
        );
        return { ...prev, roundStations: newRoundStations, phase: 'playing' };
      }

      // Correct or revealed — advance to next station
      const nextIndex = prev.currentIndex + 1;
      if (nextIndex >= prev.roundStations.length) {
        return { ...prev, phase: 'complete' };
      }
      return { ...prev, currentIndex: nextIndex, phase: 'playing' };
    });
  }, []);

  const resetGame = useCallback(() => setState(null), []);

  // Derived helpers for components
  const currentRound = state?.roundStations[state.currentIndex];
  const showHints =
    (state?.phase === 'playing' && (currentRound?.guesses ?? 0) > 0) ||
    state?.phase === 'awaiting_next';

  return {
    state,
    startGame,
    submitGuess,
    advance,
    resetGame,
    currentRound,
    showHints,
  };
}
