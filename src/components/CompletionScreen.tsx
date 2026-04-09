import type { GameState } from '../types';
import { lineByCode } from '../data/lines';

interface Props {
  state: GameState;
  onPlayAgain: () => void;
  onHome: () => void;
}

export function CompletionScreen({ state, onPlayAgain, onHome }: Props) {
  const maxScore = 15;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="h-1.5 w-full bg-red-600" />
        <div className="px-6 py-6">
          <div className="text-center mb-6">
            <div className="text-4xl font-black text-gray-900">
              {state.score} <span className="text-xl font-medium text-gray-400">/ {maxScore}</span>
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {state.mode === 'daily' ? "Today's score · 今日得分" : 'Your score · 得分'}
            </div>
          </div>

          <div className="space-y-3">
            {state.roundStations.map((rs, i) => {
              const isCorrect = rs.outcome === 'correct';
              const primaryLine = rs.station.lines[0];
              const lineColor = lineByCode.get(primaryLine)?.color ?? '#888';

              return (
                <div
                  key={rs.station.code}
                  className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0"
                >
                  <span className="text-sm font-bold text-gray-400 w-4">{i + 1}</span>
                  <div
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: lineColor }}
                  />
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-900">{rs.station.nameEn}</div>
                    <div className="text-xs text-gray-400">{rs.station.nameZh}</div>
                  </div>
                  <div className="text-sm font-bold">
                    {isCorrect ? (
                      <span className="text-green-600">
                        +{rs.guesses === 0 ? 3 : rs.guesses === 1 ? 2 : 1}
                      </span>
                    ) : (
                      <span className="text-gray-300">+0</span>
                    )}
                  </div>
                  <div className="flex gap-0.5">
                    {[0, 1, 2].map(j => (
                      <div
                        key={j}
                        className={`w-2 h-2 rounded-full ${
                          j < rs.guesses
                            ? 'bg-red-400'
                            : isCorrect && j === rs.guesses
                            ? 'bg-green-500'
                            : 'bg-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-2">
            {state.mode === 'quickplay' && (
              <button
                onClick={onPlayAgain}
                className="w-full bg-gray-900 text-white font-semibold py-2.5 rounded-full hover:bg-gray-700 transition-colors"
              >
                Play Again
              </button>
            )}
            {state.mode === 'daily' && (
              <p className="text-center text-sm text-gray-400">Come back tomorrow for a new challenge!</p>
            )}
            <button
              onClick={onHome}
              className="w-full border-2 border-gray-200 text-gray-600 font-semibold py-2.5 rounded-full hover:bg-gray-50 transition-colors"
            >
              Main Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
