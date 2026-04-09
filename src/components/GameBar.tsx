import type { Station } from '../types';

interface Props {
  foundCount: number;
  totalCount: number;
  targetStation: Station | null;
  wrongGuesses: number; // 0–3
  onHome: () => void;
}

export function GameBar({ foundCount, totalCount, targetStation, wrongGuesses, onHome }: Props) {
  return (
    <div className="w-full bg-white border-t-2 border-red-600 px-4 py-3 flex items-center gap-4">
      {/* Found counter */}
      <div className="text-sm font-bold text-gray-600 whitespace-nowrap min-w-[70px]">
        FOUND {foundCount}/{totalCount}
      </div>

      {/* Station name prompt */}
      <div className="flex-1 flex flex-col items-center">
        {targetStation ? (
          <>
            <div className="bg-gray-100 rounded-full px-4 py-1 text-center">
              <div className="text-base font-bold text-gray-900 leading-tight">
                {targetStation.nameEn}
              </div>
              <div className="text-sm text-gray-500 leading-tight">
                {targetStation.nameZh}
              </div>
            </div>
            {/* Life dots */}
            <div className="flex gap-1.5 mt-1.5">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full border-2 ${
                    i < wrongGuesses
                      ? 'bg-red-500 border-red-500'
                      : 'bg-transparent border-gray-400'
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="text-gray-400 text-sm italic">—</div>
        )}
      </div>

      {/* Home button */}
      <button
        onClick={onHome}
        className="text-gray-500 hover:text-gray-800 transition-colors p-1"
        aria-label="Back to menu"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
        </svg>
      </button>
    </div>
  );
}
