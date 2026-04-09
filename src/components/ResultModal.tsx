import type { RoundStation } from '../types';

interface Props {
  roundStation: RoundStation | null;
  onContinue: () => void;
}

export function ResultModal({ roundStation, onContinue }: Props) {
  if (!roundStation || roundStation.outcome === null) return null;

  const { station, outcome, guesses } = roundStation;
  const isCorrect = outcome === 'correct';
  const isRevealed = outcome === 'revealed';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
        <div className={`h-1.5 w-full ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`} />
        <div className="px-6 py-5 text-center">
          {isCorrect && (
            <>
              <div className="text-3xl mb-2">✓</div>
              <div className="text-lg font-bold text-gray-900">Great job!</div>
              <div className="text-sm text-gray-500 mt-1">You found</div>
              <div className="text-xl font-bold text-gray-900 mt-0.5">{station.nameEn}</div>
              <div className="text-base text-gray-500">{station.nameZh}</div>
              <div className="text-sm text-gray-400 mt-1">
                {guesses === 0 ? '3 points — perfect!' : guesses === 1 ? '2 points' : '1 point'}
              </div>
            </>
          )}
          {isRevealed && (
            <>
              <div className="text-3xl mb-2">✗</div>
              <div className="text-lg font-bold text-gray-900">The answer was</div>
              <div className="text-xl font-bold text-gray-900 mt-0.5">{station.nameEn}</div>
              <div className="text-base text-gray-500">{station.nameZh}</div>
            </>
          )}
          {!isCorrect && !isRevealed && (
            <>
              <div className="text-3xl mb-2">✗</div>
              <div className="text-lg font-bold text-gray-900">Not quite!</div>
              <div className="text-sm text-gray-500 mt-1">
                {3 - guesses} {3 - guesses === 1 ? 'guess' : 'guesses'} remaining
              </div>
            </>
          )}
          <button
            onClick={onContinue}
            className="mt-5 w-full bg-gray-900 text-white font-semibold py-2.5 rounded-full hover:bg-gray-700 transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
