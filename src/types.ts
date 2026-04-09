export type GuessOutcome = 'correct' | 'wrong' | 'revealed';

export interface Guess {
  code: string;
  outcome: GuessOutcome;
}

export interface Round {
  targetCode: string;
  guesses: Guess[];
  done: boolean;
}
