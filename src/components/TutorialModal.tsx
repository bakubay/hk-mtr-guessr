import { useState, useEffect, useCallback } from 'react';

export const TUTORIAL_STORAGE_KEY = 'mtr-guessr-tutorial-seen';

interface TutorialModalProps {
  onClose: () => void;
}

const SLIDES = [
  {
    icon: '🗺️',
    title: 'Find the Station',
    body: "Find the hidden MTR station by tapping it on the map. You have 10 stations to find each game.",
  },
  {
    icon: null, // rendered as pip dots
    title: '5 Tries Per Station',
    body: 'Each wrong guess turns a pip red. Guess correctly before you run out!',
  },
  {
    icon: '💡',
    title: 'Hints Unlock Automatically',
    body: 'After 2 wrong guesses, the MTR line(s) appear. After 4 wrong guesses, an area ring highlights the map.',
  },
  {
    icon: '🏆',
    title: 'Score Points',
    body: 'Fewer guesses = more points. Max 5 pts per station × 10 stations = 50 total. Reach 45+ to become an MTR Master!',
  },
] as const;

export function TutorialModal({ onClose }: TutorialModalProps) {
  const [slide, setSlide] = useState(0);

  const close = useCallback(() => {
    localStorage.setItem(TUTORIAL_STORAGE_KEY, '1');
    onClose();
  }, [onClose]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') setSlide(s => Math.min(s + 1, SLIDES.length - 1));
      if (e.key === 'ArrowLeft') setSlide(s => Math.max(s - 1, 0));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [close]);

  const isLast = slide === SLIDES.length - 1;
  const current = SLIDES[slide];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={close}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#E2231A] px-5 py-4 flex items-center justify-between">
          <span className="font-display text-white font-extrabold tracking-widest text-sm">
            🚇 MTR GUESSR
          </span>
          <button
            onClick={close}
            className="text-white/80 hover:text-white text-sm font-semibold cursor-pointer transition-colors"
          >
            Skip
          </button>
        </div>

        {/* Slide content */}
        <div className="px-6 pt-8 pb-4 text-center min-h-[200px] flex flex-col items-center justify-center gap-3">
          {current.icon ? (
            <div className="text-5xl">{current.icon}</div>
          ) : (
            /* Pip dots illustration for slide 2 */
            <div className="flex gap-2 justify-center">
              {(['#E2231A', '#E2231A', '#22c55e', '#E8E6E1', '#E8E6E1'] as const).map((bg, i) => (
                <div
                  key={i}
                  className="w-5 h-5 rounded-full"
                  style={{ background: bg }}
                />
              ))}
            </div>
          )}
          <div className="font-display text-xl font-extrabold text-[#1A1A1A]">
            {current.title}
          </div>
          <div className="text-[#3A3835] text-sm leading-relaxed">
            {current.body}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex flex-col items-center gap-4">
          {/* Dot indicator */}
          <div className="flex gap-1.5">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlide(i)}
                className="rounded-full transition-all duration-200 cursor-pointer"
                style={{
                  width: i === slide ? 20 : 8,
                  height: 8,
                  background: i === slide ? '#E2231A' : '#E8E6E1',
                }}
              />
            ))}
          </div>

          <button
            onClick={() => (isLast ? close() : setSlide(s => s + 1))}
            className="font-display bg-[#E2231A] text-white rounded-[14px] px-8 py-3 text-sm font-bold cursor-pointer w-full hover:bg-[#c41e17] transition-colors"
          >
            {isLast ? "Let's Play →" : 'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}
