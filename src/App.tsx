import { useState, useCallback, useEffect } from 'react';
import { stations, PID_MAP } from './data/pidMap';
import { MTRMap } from './components/MTRMap';
import { LINES, STATION_LINES } from './data/lineData';
import { TutorialModal, TUTORIAL_STORAGE_KEY } from './components/TutorialModal';
import { roundScore } from './utils/shareText';
import { ShareButtons } from './components/ShareCard';
import type { Round, Guess } from './types';
import { track } from './utils/analytics';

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

export default function App() {
  const [round, setRound] = useState<Round>(() => newRound());
  const [pastRounds, setPastRounds] = useState<Round[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [showTutorial, setShowTutorial] = useState(
    () => !localStorage.getItem(TUTORIAL_STORAGE_KEY)
  );

  useEffect(() => { track('game_start'); }, []);

  const roundNum = pastRounds.length + 1;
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
    const done = correct || outOfGuesses;
    if (done) {
      track('round_complete', {
        round: roundNum,
        correct,
        guesses_used: guesses.filter(g => g.outcome !== 'revealed').length,
        score: correct ? MAX_GUESSES - wrongCount : 0,
      });
    }
    setRound({ ...round, guesses, done });
  }, [round, roundNum]);

  const handleNext = useCallback(() => {
    const finished = [...pastRounds, round];
    if (finished.length >= TOTAL_ROUNDS) {
      const finalScore = finished.reduce((s, r) => s + roundScore(r), 0);
      const pct = Math.round((finalScore / (TOTAL_ROUNDS * MAX_GUESSES)) * 100);
      const rank =
        pct >= 90 ? 'MTR Master' :
        pct >= 70 ? 'Local Expert' :
        pct >= 50 ? 'Regular Commuter' :
        pct >= 30 ? 'Occasional Rider' :
        'Tourist';
      track('game_complete', { score: finalScore, pct, rank });
      setPastRounds(finished);
      setGameOver(true);
      return;
    }
    setPastRounds(finished);
    setRound(newRound(finished.map(r => r.targetCode)));
  }, [round, pastRounds]);

  const handleRestart = () => {
    track('game_start');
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

  // ── End screen ──────────────────────────────────────────────────
  if (gameOver) {
    const maxScore = TOTAL_ROUNDS * MAX_GUESSES;
    const pct = Math.round((totalScore / maxScore) * 100);
    const { label, emoji } =
      pct >= 90 ? { label: 'MTR Master', emoji: '🏆' } :
      pct >= 70 ? { label: 'Local Expert', emoji: '🎯' } :
      pct >= 50 ? { label: 'Regular Commuter', emoji: '🚇' } :
      pct >= 30 ? { label: 'Occasional Rider', emoji: '🎫' } :
      { label: 'Tourist', emoji: '🗺️' };

    return (
      <div className="font-sans min-h-screen bg-[#F5F3EF] flex flex-col items-center justify-center gap-6 px-4 py-8">
        <div className="font-display text-sm font-extrabold text-[#E2231A] tracking-widest">🚇 MTR GUESSR</div>
        <div className="text-center">
          <div className="font-display text-8xl font-extrabold text-[#1A1A1A] leading-none">{totalScore}</div>
          <div className="text-base text-[#9A9690] mt-1">out of {maxScore} points</div>
          <div className="mt-3 inline-flex items-center gap-1.5 bg-white rounded-full px-4 py-2 text-base font-semibold shadow-sm">
            {emoji} {label}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
          {pastRounds.map((r, i) => {
            const sc = roundScore(r);
            const pid = Object.keys(PID_MAP).find(p => PID_MAP[p].code === r.targetCode);
            const name = pid ? PID_MAP[pid].nameEn : r.targetCode;
            const isOk = r.guesses.some(g => g.outcome === 'correct');
            return (
              <div key={i} className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm border ${isOk ? 'bg-white border-[#E8E6E1]' : 'bg-[#FEF2F2] border-[#FECACA]'}`}>
                <span className="text-[#3A3835] font-medium truncate max-w-[120px]">{name}</span>
                <span className={`font-bold ml-2 shrink-0 ${sc === MAX_GUESSES ? 'text-green-600' : sc > 0 ? 'text-amber-600' : 'text-[#E2231A]'}`}>
                  {sc}/{MAX_GUESSES}
                </span>
              </div>
            );
          })}
        </div>
        <ShareButtons rounds={pastRounds} totalScore={totalScore} rank={{ label, emoji }} />
        <button
          onClick={handleRestart}
          className="font-display bg-[#E2231A] text-white rounded-[14px] px-9 py-3.5 text-base font-bold cursor-pointer tracking-wide"
        >
          Play Again
        </button>
      </div>
    );
  }

  // ── Game screen ─────────────────────────────────────────────────
  return (
    <div className="font-sans h-screen flex flex-col overflow-hidden bg-[#F5F3EF]">

      {/* ── Header ── */}
      <div className="bg-white border-b border-[#E8E6E1] shadow-[0_1px_6px_rgba(0,0,0,0.06)] shrink-0 px-5 pt-2 pb-2.5">

        {/* Row 1: logo · round track · score */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center mb-2">
          <div className="flex items-center gap-2">
            <div className="font-display text-xs font-extrabold text-[#E2231A] tracking-[0.05em]">🚇 MTR GUESSR</div>
            <button
              onClick={() => setShowTutorial(true)}
              className="w-5 h-5 rounded-full bg-[#F5F3EF] border border-[#E8E6E1] text-[#9A9690] text-[10px] font-bold cursor-pointer hover:bg-[#E8E6E1] transition-colors flex items-center justify-center shrink-0"
              title="How to play"
            >
              ?
            </button>
          </div>
          <div className="grid gap-1 items-center" style={{ gridTemplateColumns: `repeat(${TOTAL_ROUNDS}, auto)` }}>
            {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => {
              const done = i < pastRounds.length;
              const current = i === pastRounds.length;
              const won = pastRounds[i]?.guesses.some(g => g.outcome === 'correct');
              return (
                <div
                  key={i}
                  className="h-[7px] rounded-[4px] transition-all duration-300"
                  style={{
                    width: current ? 20 : 7,
                    background: current ? '#E2231A' : done ? (won ? '#22c55e' : '#fca5a5') : '#E8E6E1',
                  }}
                />
              );
            })}
          </div>
          <div className="font-display text-xl font-bold text-[#1A1A1A] text-right">
            {totalScore}<span className="text-[#C0BCB6] font-medium text-sm"> /{TOTAL_ROUNDS * MAX_GUESSES}</span>
          </div>
        </div>

        {/* Row 2: pips+hints | station name | status */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">

          {/* Left: pips + hints */}
          <div className="flex flex-col gap-1.5">
            <div className="flex gap-1.5">
              {Array.from({ length: MAX_GUESSES }).map((_, i) => {
                const guess = round.guesses.filter(g => g.outcome !== 'revealed')[i];
                const bg = guess?.outcome === 'correct' ? '#22c55e' : guess?.outcome === 'wrong' ? '#E2231A' : '#E8E6E1';
                return <div key={i} className="w-3.5 h-3.5 rounded-full transition-colors duration-200" style={{ background: bg }} />;
              })}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {lineHint.map(id => {
                const line = LINES[id];
                return (
                  <span key={id} className="text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white" style={{ background: line.color }}>
                    {line.name}
                  </span>
                );
              })}
              {showRadiusHint && !round.done && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full text-[#E2231A] bg-[#FEF2F2] border border-[#FECACA]">
                  📍 Area hint
                </span>
              )}
              {wrongGuesses.map(g => {
                const pid = Object.keys(PID_MAP).find(p => PID_MAP[p].code === g.code);
                return (
                  <span key={g.code} className="text-[11px] text-[#C0BCB6] line-through">
                    {pid ? PID_MAP[pid].nameEn : g.code}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Center: station name */}
          <div className="text-center">
            <div className="font-display text-[40px] font-extrabold text-[#1A1A1A] leading-none">
              {target?.nameEn ?? '—'}
            </div>
            <div className="text-base text-[#A0A09A] mt-0.5">{target?.nameZh}</div>
          </div>

          {/* Right: tries left / result */}
          <div className="flex flex-col items-end gap-1">
            {!round.done && (
              <span className={`text-[17px] font-semibold ${guessesLeft <= 1 ? 'text-[#E2231A]' : 'text-[#9A9690]'}`}>
                {guessesLeft} {guessesLeft === 1 ? 'try' : 'tries'} left
              </span>
            )}
            {round.done && (
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold ${correct ? 'text-green-600' : 'text-[#E2231A]'}`}>
                  {correct ? `+${roundScore(round)} pts` : `It was ${target?.nameEn}`}
                </span>
                <button
                  onClick={handleNext}
                  className="font-display bg-[#E2231A] text-white rounded-lg px-4 py-1.5 text-sm font-bold cursor-pointer"
                >
                  {roundNum >= TOTAL_ROUNDS ? 'Results →' : 'Next →'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Map ── */}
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
      {showTutorial && (
        <TutorialModal onClose={() => setShowTutorial(false)} />
      )}
    </div>
  );
}
