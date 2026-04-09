import { useState } from 'react';
import { useGame } from './hooks/useGame';
import { MTRMap } from './components/MTRMap';
import { GameBar } from './components/GameBar';
import { HintsPanel } from './components/HintsPanel';
import { ResultModal } from './components/ResultModal';
import { MenuScreen } from './components/MenuScreen';
import { WelcomeModal } from './components/WelcomeModal';
import { CompletionScreen } from './components/CompletionScreen';
import type { GameMode } from './types';

const WELCOME_KEY = 'mtr-guessr-welcomed';

export default function App() {
  const { state, startGame, submitGuess, advance, resetGame, currentRound, showHints } = useGame();
  const [showWelcome, setShowWelcome] = useState(
    () => !localStorage.getItem(WELCOME_KEY)
  );
  const [pendingMode, setPendingMode] = useState<GameMode | null>(null);

  function handleModeSelect(mode: GameMode) {
    if (showWelcome) {
      setPendingMode(mode);
    } else {
      startGame(mode);
    }
  }

  function handleWelcomeDone() {
    localStorage.setItem(WELCOME_KEY, '1');
    setShowWelcome(false);
    if (pendingMode) {
      startGame(pendingMode);
      setPendingMode(null);
    }
  }

  // ─── No game started → Menu ────────────────────────────────────────────────
  if (!state) {
    return (
      <>
        <MenuScreen onSelect={handleModeSelect} />
        {showWelcome && <WelcomeModal onStart={handleWelcomeDone} />}
      </>
    );
  }

  // ─── Game complete ─────────────────────────────────────────────────────────
  if (state.phase === 'complete') {
    return (
      <CompletionScreen
        state={state}
        onPlayAgain={() => startGame('quickplay')}
        onHome={resetGame}
      />
    );
  }

  // ─── Active game ───────────────────────────────────────────────────────────
  const foundCount = state.roundStations.filter(rs => rs.outcome === 'correct').length;
  const target = currentRound?.station ?? null;
  const mapDisabled = state.phase !== 'playing';

  // Show result modal when awaiting_next
  const modalRound =
    state.phase === 'awaiting_next' ? state.roundStations[state.currentIndex] : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Map area */}
      <div className="flex-1 relative overflow-hidden">
        <MTRMap
          resolvedStations={state.roundStations}
          targetStation={target}
          onGuess={submitGuess}
          disabled={mapDisabled}
        />
        <HintsPanel station={target} visible={showHints} />
      </div>

      {/* Bottom bar */}
      <GameBar
        foundCount={foundCount}
        totalCount={5}
        targetStation={target}
        wrongGuesses={currentRound?.guesses ?? 0}
        onHome={resetGame}
      />

      {/* Result modal */}
      {modalRound && (
        <ResultModal roundStation={modalRound} onContinue={advance} />
      )}
    </div>
  );
}
