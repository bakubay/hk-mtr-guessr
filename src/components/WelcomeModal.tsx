interface Props {
  onStart: () => void;
}

export function WelcomeModal({ onStart }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
        <div className="h-1.5 w-full bg-red-600" />
        <div className="px-6 py-6 text-center">
          <div className="text-2xl font-black text-gray-900 mb-1">HK MTR Guessr</div>
          <div className="text-lg font-bold text-gray-700 mb-1">港鐵猜猜樂</div>
          <p className="text-sm text-gray-500 mt-3 leading-relaxed">
            How well do you know Hong Kong's MTR stations?
            <br />
            You'll see a station name — click where it is on the map.
            <br />
            <br />
            <span className="text-gray-700 font-medium">3 guesses per station · 5 stations per round</span>
          </p>
          <button
            onClick={onStart}
            className="mt-6 w-full bg-gray-900 text-white font-semibold py-2.5 rounded-full hover:bg-gray-700 transition-colors"
          >
            Let's go!
          </button>
        </div>
      </div>
    </div>
  );
}
