import type { GameMode } from '../types';

interface Props {
  onSelect: (mode: GameMode) => void;
}

export function MenuScreen({ onSelect }: Props) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background map (faded) */}
      <img
        src="/mtr-map-blank.svg"
        className="absolute inset-0 w-full h-full object-cover opacity-10 pointer-events-none"
        alt=""
        aria-hidden
      />

      <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-xs">
        <div className="text-center">
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">HK MTR Guessr</h1>
          <p className="text-xl font-bold text-gray-500 mt-1">港鐵猜猜樂</p>
        </div>

        <div className="w-full flex flex-col gap-3">
          <button
            onClick={() => onSelect('daily')}
            className="w-full bg-red-600 text-white font-bold py-3.5 rounded-full text-lg hover:bg-red-700 transition-colors shadow-md"
          >
            Daily Challenge · 每日挑戰
          </button>
          <button
            onClick={() => onSelect('quickplay')}
            className="w-full bg-gray-900 text-white font-bold py-3.5 rounded-full text-lg hover:bg-gray-700 transition-colors shadow-md"
          >
            Quickplay · 快速遊戲
          </button>
        </div>

        <p className="text-xs text-gray-400 mt-2">
          Data © MTR Corporation · Map © Wikimedia Commons (CC0)
        </p>
      </div>
    </div>
  );
}
