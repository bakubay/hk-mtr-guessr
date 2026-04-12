import { useEffect, useRef } from 'react';
import { MAP_HTML } from '../data/mapHtml';
import { MAP_CSS } from '../data/mapCss';
import { PID_MAP, findPidByCode } from '../data/pidMap';
import type { GuessOutcome } from '../types';

interface Guess {
  code: string;
  outcome: GuessOutcome;
}

interface Props {
  targetCode: string | null;
  hintTargetCode?: string | null;
  guesses: Guess[];
  onGuess: (code: string) => void;
  disabled: boolean;
  showRadiusHint?: boolean;
}

const HINT_RADIUS = 90;

// Overrides to make dragArea work in React (mirrors map-v2.html)
const MAP_OVERRIDES = `
@keyframes mtr-shake {
  0%,100%{transform:translateX(0) scale(1)}
  20%{transform:translateX(-5px) scale(1.1)}
  40%{transform:translateX(5px) scale(1.1)}
  60%{transform:translateX(-4px) scale(1.05)}
  80%{transform:translateX(4px) scale(1.05)}
}
@keyframes mtr-correct {
  0%,100%{transform:scale(2.2);filter:drop-shadow(0 0 6px #22c55e) drop-shadow(0 0 12px #22c55e)}
  50%{transform:scale(2.8);filter:drop-shadow(0 0 12px #22c55e) drop-shadow(0 0 24px #86efac)}
}
@keyframes mtr-revealed {
  0%,100%{transform:scale(2.2);filter:drop-shadow(0 0 6px #ef4444) drop-shadow(0 0 12px #ef4444)}
  50%{transform:scale(2.8);filter:drop-shadow(0 0 12px #ef4444) drop-shadow(0 0 24px #fca5a5)}
}
@keyframes mtr-hint-ring {
  0%,100%{opacity:0.6;transform:scale(1)}
  50%{opacity:1;transform:scale(1.04)}
}
#dragArea { position: relative !important; width: 1180px; height: 783px; overflow: hidden; background: transparent !important; }
.stationPoint { cursor: pointer !important; transition: transform 0.1s; }
.stationPoint:hover:not(.guessed-wrong):not(.guessed-correct):not(.revealed) { filter: brightness(1.4); z-index: 9999 !important; transform: scale(1.6); transform-origin: center center; }
.stationPoint > svg { width: 100% !important; height: 100% !important; }
.stationPoint.guessed-wrong > svg > path { fill: #94a3b8 !important; stroke: #475569 !important; }
.stationPoint.guessed-wrong { cursor: not-allowed !important; animation: mtr-shake 0.4s ease forwards; opacity: 0.5; }
.stationPoint.guessed-correct { animation: mtr-correct 1.4s ease-in-out infinite; z-index: 9999 !important; }
.stationPoint.guessed-correct > svg > path { fill: #22c55e !important; stroke: #16a34a !important; stroke-width: 2 !important; }
.stationPoint.revealed { animation: mtr-revealed 1.4s ease-in-out infinite; z-index: 9999 !important; }
.stationPoint.revealed > svg > path { fill: #ef4444 !important; }
.mtr-hint-ring { animation: mtr-hint-ring 2s ease-in-out infinite; pointer-events: none !important; }
`;

export function MTRMap({ targetCode, hintTargetCode, guesses, onGuess, disabled, showRadiusHint }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; sl: number; st: number } | null>(null);
  const wasDragged = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handlers: Array<[Element, EventListener]> = [];
    el.querySelectorAll('.stationPoint').forEach(dot => {
      const pid = dot.id;
      if (!PID_MAP[pid]) return;
      const handler: EventListener = () => {
        if (disabled) return;
        if (wasDragged.current) return;
        if (dot.classList.contains('guessed-wrong')) return;
        onGuess(PID_MAP[pid].code);
      };
      dot.addEventListener('click', handler);
      handlers.push([dot, handler]);
    });
    return () => handlers.forEach(([dot, h]) => dot.removeEventListener('click', h));
  }, [disabled, onGuess]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Update station dot classes
    el.querySelectorAll('.stationPoint').forEach(dot => {
      dot.classList.remove('guessed-wrong', 'guessed-correct', 'revealed');
    });
    for (const g of guesses) {
      const pid = findPidByCode(g.code);
      if (!pid) continue;
      const dot = el.querySelector(`#${pid}`);
      if (!dot) continue;
      if (g.outcome === 'wrong') dot.classList.add('guessed-wrong');
      else if (g.outcome === 'correct') dot.classList.add('guessed-correct');
      else if (g.outcome === 'revealed') dot.classList.add('revealed');
    }
    if (targetCode) {
      const pid = findPidByCode(targetCode);
      if (pid) {
        const dot = el.querySelector(`#${pid}`);
        if (dot && !dot.classList.contains('guessed-correct')) dot.classList.add('revealed');
      }
    }

    // Radius hint ring — injected directly into #dragArea to avoid stacking context issues
    const dragArea = el.querySelector('#dragArea') as HTMLElement | null;
    if (!dragArea) return;
    const existing = dragArea.querySelector('.mtr-hint-ring');
    if (existing) existing.remove();

    const hintCode = hintTargetCode ?? targetCode;
    if (showRadiusHint && hintCode) {
      const pid = findPidByCode(hintCode);
      if (pid) {
        const dot = dragArea.querySelector(`#${pid}`) as HTMLElement | null;
        if (dot) {
          const x = dot.offsetLeft + dot.offsetWidth / 2;
          const y = dot.offsetTop + dot.offsetHeight / 2;
          // Random offset so the station isn't always centered in the hint ring
          const maxOffset = HINT_RADIUS * 0.7;
          const angle = Math.random() * 2 * Math.PI;
          const dist = Math.random() * maxOffset;
          const cx = x + Math.cos(angle) * dist;
          const cy = y + Math.sin(angle) * dist;
          const ring = document.createElement('div');
          ring.className = 'mtr-hint-ring';
          ring.style.cssText = [
            'position:absolute',
            `left:${cx - HINT_RADIUS}px`,
            `top:${cy - HINT_RADIUS}px`,
            `width:${HINT_RADIUS * 2}px`,
            `height:${HINT_RADIUS * 2}px`,
            'border-radius:50%',
            'border:3px solid rgba(239,68,68,0.85)',
            'background-color:rgba(239,68,68,0.12)',
            'box-shadow:0 0 0 2px rgba(239,68,68,0.3),inset 0 0 20px rgba(239,68,68,0.1)',
            'pointer-events:none',
            'z-index:1',
          ].join(';');
          dragArea.appendChild(ring);
        }
      }
    }
  }, [guesses, targetCode, hintTargetCode, showRadiusHint]);

  const onMouseDown = (e: React.MouseEvent) => {
    const w = wrapperRef.current;
    if (!w) return;
    wasDragged.current = false;
    drag.current = { x: e.clientX, y: e.clientY, sl: w.scrollLeft, st: w.scrollTop };
    w.style.cursor = 'grabbing';
    w.style.userSelect = 'none';
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!drag.current) return;
    const w = wrapperRef.current;
    if (!w) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) wasDragged.current = true;
    w.scrollLeft = drag.current.sl - dx;
    w.scrollTop = drag.current.st - dy;
  };

  const onMouseUp = () => {
    drag.current = null;
    const w = wrapperRef.current;
    if (w) { w.style.cursor = 'grab'; w.style.userSelect = ''; }
    setTimeout(() => { wasDragged.current = false; }, 0);
  };

  return (
    <div
      ref={wrapperRef}
      style={{ width: '100%', height: '100%', overflow: 'auto', cursor: 'grab', backgroundColor: '#c8dff0', isolation: 'isolate' }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    >
      <style>{MAP_CSS}</style>
      <style>{MAP_OVERRIDES}</style>
      <div style={{ width: 1180, height: 783, margin: '0 auto' }}>
        <div
          className="jpcontentmap"
          ref={containerRef}
          style={{ position: 'relative', width: '100%', height: '100%' }}
          dangerouslySetInnerHTML={{ __html: MAP_HTML }}
        />
      </div>
    </div>
  );
}
