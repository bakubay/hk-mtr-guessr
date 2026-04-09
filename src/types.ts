export interface Station {
  code: string;
  nameEn: string;
  nameZh: string;
  lines: string[];
  x: number; // pixels in 1038×950 SVG space
  y: number;
}

export interface Line {
  code: string;
  nameEn: string;
  nameZh: string;
  color: string;
}

export type GameMode = 'quickplay' | 'daily';

export type GuessOutcome = 'correct' | 'wrong' | 'revealed';

export interface RoundStation {
  station: Station;
  guesses: number;        // how many wrong guesses so far (0–3)
  outcome: GuessOutcome | null; // null = still in play
}

export interface GameState {
  mode: GameMode;
  roundStations: RoundStation[];
  currentIndex: number;  // 0–4
  phase: 'playing' | 'awaiting_next' | 'complete';
  // 'awaiting_next' = result modal shown, waiting for "Continue" click
  score: number;
}
