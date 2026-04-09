import { lineByCode } from '../data/lines';
import type { Station } from '../types';

interface Props {
  station: Station | null;
  visible: boolean;
}

export function HintsPanel({ station, visible }: Props) {
  if (!visible || !station) return null;

  return (
    <div className="absolute top-3 left-3 bg-white rounded-lg shadow-lg border border-gray-200 px-3 py-2 z-10">
      <div className="text-xs font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
        Hints
      </div>
      <div className="flex flex-wrap gap-1.5">
        {station.lines.map(lineCode => {
          const line = lineByCode.get(lineCode);
          if (!line) return null;
          return (
            <span
              key={lineCode}
              className="px-2 py-0.5 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: line.color }}
            >
              {line.nameEn}
            </span>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-1.5 mt-1">
        {station.lines.map(lineCode => {
          const line = lineByCode.get(lineCode);
          if (!line) return null;
          return (
            <span
              key={lineCode + '-zh'}
              className="px-2 py-0.5 rounded-full text-xs font-medium text-white"
              style={{ backgroundColor: line.color, opacity: 0.85 }}
            >
              {line.nameZh}
            </span>
          );
        })}
      </div>
    </div>
  );
}
