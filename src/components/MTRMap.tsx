import { useState } from 'react';
import { stations } from '../data/stations';
import { lineByCode } from '../data/lines';
import type { Station, RoundStation } from '../types';

interface Props {
  /** All round stations (for showing resolved state) */
  resolvedStations: RoundStation[];
  /** The station the player is currently looking for */
  targetStation: Station | null;
  onGuess: (code: string) => void;
  disabled: boolean;
}

export function MTRMap({ resolvedStations, targetStation, onGuess, disabled }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);

  const resolvedMap = new Map(
    resolvedStations
      .filter(rs => rs.outcome !== null)
      .map(rs => [rs.station.code, rs])
  );

  function getCircleColor(station: Station): string {
    const rs = resolvedMap.get(station.code);
    if (!rs) return '#9ca3af'; // neutral grey
    const primaryLine = station.lines[0];
    return lineByCode.get(primaryLine)?.color ?? '#9ca3af';
  }

  function getCircleOpacity(station: Station): number {
    const rs = resolvedMap.get(station.code);
    if (!rs) return 0.35;
    return 1;
  }

  return (
    <div className="relative w-full select-none" style={{ aspectRatio: '1038 / 950' }}>
      {/* Background: Wikimedia blank MTR SVG */}
      <img
        src="/mtr-map-blank.svg"
        className="w-full h-full pointer-events-none"
        alt="HK MTR Network Map"
        draggable={false}
      />

      {/* Interactive station overlay */}
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1038 950"
        style={{ pointerEvents: disabled ? 'none' : 'all' }}
      >
        {stations.map(station => {
          const isResolved = resolvedMap.has(station.code);
          const isHovered = hovered === station.code;
          const isTarget = targetStation?.code === station.code;
          const rs = resolvedMap.get(station.code);
          const isRevealed = rs?.outcome === 'revealed';
          const radius = isHovered || isTarget ? 9 : 7;
          const color = getCircleColor(station);
          const opacity = getCircleOpacity(station);

          return (
            <g
              key={station.code}
              style={{ cursor: disabled ? 'default' : 'pointer' }}
              onClick={() => !disabled && onGuess(station.code)}
              onMouseEnter={() => setHovered(station.code)}
              onMouseLeave={() => setHovered(null)}
            >
              {/* Pulse ring for target station (not yet found) */}
              {isTarget && !isResolved && (
                <circle
                  cx={station.x}
                  cy={station.y}
                  r={14}
                  fill="none"
                  stroke="#fbbf24"
                  strokeWidth={2}
                  opacity={0.7}
                  className="animate-ping"
                  style={{ transformOrigin: `${station.x}px ${station.y}px` }}
                />
              )}

              <circle
                cx={station.x}
                cy={station.y}
                r={radius}
                fill={isRevealed ? '#ef4444' : color}
                fillOpacity={opacity}
                stroke="white"
                strokeWidth={1.5}
                style={{ transition: 'r 0.1s, fill-opacity 0.2s' }}
              />

              {/* Label: show on hover or when resolved */}
              {(isHovered || isResolved) && (
                <text
                  x={station.x}
                  y={station.y - 13}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={600}
                  fill="#1f2937"
                  stroke="white"
                  strokeWidth={3}
                  paintOrder="stroke"
                  style={{ pointerEvents: 'none' }}
                >
                  {station.nameEn}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
