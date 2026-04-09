import { useState, useCallback } from 'react';
import { stations, PID_MAP } from './data/pidMap';
import { MTRMap } from './components/MTRMap';
import { LINES, STATION_LINES } from './data/lineData';
import type { Round, Guess } from './types';

const MAX_GUESSES = 5;
const TOTAL_ROUNDS = 10;

function pickRandom(exclude: string[] = []): string {
  const pool = stations.filter(s => !exclude.includes(s.code));
  const src = pool.length ? pool : stations;
  return src[Math.floor(Math.random() * src.length)].code;
}

function newRound(exclude: string[] = []): Round {
  return { targetCode: pickRandom(exclude), guesses: [], done: false };
}

function roundScore(round: Round): number {
  const wrong = round.guesses.filter(g => g.outcome === 'wrong').length;
  const correct = round.guesses.some(g => g.outcome === 'correct');
  return correct ? MAX_GUESSES - wrong : 0;
}

export default function App() {
  const [round, setRound] = useState<Round>(() => newRound());
  const [pastRounds, setPastRounds] = useState<Round[]>([]);
  const [gameOver, setGameOver] = useState(false);

  const roundNum = pastRounds.length + 1; // 1-indexed current round
  const totalScore = pastRounds.reduce((s, r) => s + roundScore(r), 0);

  const target = PID_MAP[Object.keys(PID_MAP).find(p => PID_MAP[p].code === round.targetCode)!];

  const handleGuess = useCallback((code: string) => {
    if (round.done) return;
    const correct = code === round.targetCode;
    const outcome = correct ? 'correct' : 'wrong';
    const newGuess: Guess = { code, outcome };
    const wrongCount = round.guesses.filter(g => g.outcome === 'wrong').length + (correct ? 0 : 1);
    const outOfGuesses = !correct && wrongCount >= MAX_GUESSES;

    const guesses: Guess[] = [...round.guesses, newGuess];
    if (outOfGuesses) guesses.push({ code: round.targetCode, outcome: 'revealed' });

    setRound({ ...round, guesses, done: correct || outOfGuesses });
  }, [round]);

  const handleNext = useCallback(() => {
    const finished = [...pastRounds, round];
    if (finished.length >= TOTAL_ROUNDS) {
      setPastRounds(finished);
      setGameOver(true);
      return;
    }
    const played = finished.map(r => r.targetCode);
    setPastRounds(finished);
    setRound(newRound(played));
  }, [round, pastRounds]);

  const handleRestart = () => {
    setPastRounds([]);
    setRound(newRound());
    setGameOver(false);
  };

  const wrongGuesses = round.guesses.filter(g => g.outcome === 'wrong');
  const guessesLeft = MAX_GUESSES - wrongGuesses.length;
  const correct = round.guesses.some(g => g.outcome === 'correct');
  const targetCode = round.done ? round.targetCode : null;
  const wrongCount = wrongGuesses.length;
  const lineHint = wrongCount >= 2 ? (STATION_LINES[round.targetCode] ?? []) : [];
  const showRadiusHint = wrongCount >= 4;

  // Game over screen
  if (gameOver) {
    const maxScore = TOTAL_ROUNDS * MAX_GUESSES;
    const pct = Math.round((totalScore / maxScore) * 100);
    const grade =
      pct >= 90 ? 'MTR Master 🏆' :
      pct >= 70 ? 'Local Expert 🎯' :
      pct >= 50 ? 'Regular Commuter 🚇' :
      pct >= 30 ? 'Occasional Rider 🎫' :
      'Tourist 🗺️';
    return (
      <div className="h-screen bg-slate-900 text-white flex flex-col items-center justify-center gap-6 p-8">
        <h1 className="text-3xl font-black tracking-tight">MTR Guessr</h1>
        <div className="text-center">
          <div className="text-6xl font-black text-white mb-1">
            {totalScore}<span className="text-slate-500 text-3xl">/{maxScore}</span>
          </div>
          <div className="text-xl text-slate-300 font-semibold">{grade}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
          {pastRounds.map((r, i) => {
            const s = roundScore(r);
            const pid = Object.keys(PID_MAP).find(p => PID_MAP[p].code === r.targetCode);
            const name = pid ? PID_MAP[pid].nameEn : r.targetCode;
            const isCorrect = r.guesses.some(g => g.outcome === 'correct');
            return (
              <div key={i} className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${isCorrect ? 'bg-slate-800' : 'bg-red-950/40'}`}>
                <span className="text-slate-300 truncate max-w-[120px]">{name}</span>
                <span className={`font-bold ml-2 ${s === MAX_GUESSES ? 'text-green-400' : s > 0 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {s}/{MAX_GUESSES}
                </span>
              </div>
            );
          })}
        </div>
        <button
          onClick={handleRestart}
          className="px-6 py-3 bg-white text-slate-900 rounded-xl font-bold text-base hover:bg-slate-200 transition-colors"
        >
          Play Again
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-900 text-white flex flex-col overflow-hidden">

      {/* Row 1: Title bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700 shrink-0">
        <h1 className="text-base font-black tracking-tight text-white">MTR Guessr</h1>
        <div className="flex items-center gap-3">
          {/* Pip indicators */}
          <div className="flex gap-1">
            {Array.from({ length: MAX_GUESSES }).map((_, i) => {
              const guess = round.guesses.filter(g => g.outcome !== 'revealed')[i];
              let color = 'bg-slate-600';
              if (guess?.outcome === 'correct') color = 'bg-green-400';
              else if (guess?.outcome === 'wrong') color = 'bg-red-400';
              return <span key={i} className={`w-3 h-3 rounded-full ${color}`} />;
            })}
          </div>
          <span className="text-slate-400 text-xs">
            Score <span className="text-white font-bold">{totalScore}</span>
            <span className="mx-1 text-slate-600">·</span>
            <span className="text-white font-bold">{roundNum}</span><span className="text-slate-500">/{TOTAL_ROUNDS}</span>
          </span>
        </div>
      </div>

      {/* Row 2: Station name + status */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-600 shrink-0">
        <div className="flex items-center gap-4">
          <div>
            <span className="text-xs text-slate-400 uppercase tracking-widest">Find </span>
            <span className="text-xl font-bold">{target?.nameEn ?? '—'}</span>
            <span className="text-slate-400 text-sm ml-2">{target?.nameZh}</span>
          </div>
          {/* Line hints */}
          {lineHint.map(id => {
            const line = LINES[id];
            return (
              <span key={id} className="text-xs font-semibold px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: line.color }}>
                {line.name}
              </span>
            );
          })}
          {/* Area hint badge */}
          {showRadiusHint && !round.done && (
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
              Area hint on map
            </span>
          )}
          {/* Wrong guesses inline */}
          {wrongGuesses.map(g => {
            const pid = Object.keys(PID_MAP).find(p => PID_MAP[p].code === g.code);
            const name = pid ? PID_MAP[pid].nameEn : g.code;
            return (
              <span key={g.code} className="text-xs text-slate-500 line-through">
                {name}
              </span>
            );
          })}
        </div>

        {/* Right side: guesses left or result */}
        {!round.done && (
          <span className={`text-sm font-bold ${guessesLeft <= 1 ? 'text-red-400' : 'text-slate-300'}`}>
            {guessesLeft} left
          </span>
        )}
        {round.done && (
          <div className="flex items-center gap-3">
            <span className={correct ? 'text-green-400 font-bold text-sm' : 'text-red-400 font-bold text-sm'}>
              {correct ? `+${roundScore(round)} pts` : `It was ${target?.nameEn}`}
            </span>
            <button
              onClick={handleNext}
              className="px-3 py-1 bg-white text-slate-900 rounded-lg font-bold text-sm hover:bg-slate-200 transition-colors"
            >
              {roundNum >= TOTAL_ROUNDS ? 'Results →' : 'Next →'}
            </button>
          </div>
        )}
      </div>

      {/* Row 3: Map — takes all remaining space */}
      <div className="flex-1 overflow-hidden">
        <MTRMap
          targetCode={targetCode}
          hintTargetCode={round.targetCode}
          guesses={round.guesses}
          onGuess={handleGuess}
          disabled={round.done}
          showRadiusHint={showRadiusHint && !round.done}
        />
      </div>
    </div>
  );
}
