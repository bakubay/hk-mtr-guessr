import { useRef, useState, forwardRef } from 'react';
import html2canvas from 'html2canvas';
import { PID_MAP, findPidByCode } from '../data/pidMap';
import type { Round } from '../types';
import { buildShareText, roundScore } from '../utils/shareText';
import { track } from '../utils/analytics';

const MAX_GUESSES = 5;

interface RankInfo {
  label: string;
  emoji: string;
}

// ── Hidden card rendered off-screen for html2canvas ───────────────
export const ShareCardImage = forwardRef<
  HTMLDivElement,
  { rounds: Round[]; totalScore: number; rank: RankInfo }
>(({ rounds, totalScore, rank }, ref) => {
  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left: '-9999px',
        top: 0,
        width: '480px',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
        background: '#ffffff',
        borderRadius: '16px',
        overflow: 'hidden',
      }}
    >
      {/* Card header */}
      <div
        style={{
          background: '#E2231A',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ color: 'white', fontWeight: 900, fontSize: '14px', letterSpacing: '0.08em' }}>
          🚇 MTR GUESSR
        </span>
        <span style={{ color: 'white', fontWeight: 700, fontSize: '22px' }}>
          {totalScore}
          <span style={{ fontWeight: 400, fontSize: '14px', opacity: 0.8 }}>
            /{rounds.length * MAX_GUESSES}
          </span>
        </span>
      </div>

      {/* Round rows */}
      <div style={{ padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {rounds.map((r, i) => {
          const pid = findPidByCode(r.targetCode);
          const name = pid ? PID_MAP[pid].nameEn : r.targetCode;
          const score = roundScore(r);
          const isWon = r.guesses.some(g => g.outcome === 'correct');
          const wrongCount = r.guesses.filter(g => g.outcome === 'wrong').length;

          return (
            <div
              key={i}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                borderRadius: '8px',
                background: isWon ? '#f0fdf4' : '#fef2f2',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: 500, color: '#1A1A1A' }}>{name}</span>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                {Array.from({ length: MAX_GUESSES }).map((_, j) => {
                  let bg = '#E8E6E1';
                  if (j < wrongCount) bg = '#E2231A';
                  else if (j === wrongCount && isWon) bg = '#22c55e';
                  return (
                    <div
                      key={j}
                      style={{ width: 10, height: 10, borderRadius: '50%', background: bg }}
                    />
                  );
                })}
                <span style={{ fontSize: '12px', color: '#9A9690', marginLeft: '6px' }}>
                  {score}/{MAX_GUESSES}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Card footer */}
      <div style={{ padding: '10px 16px 16px', textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: '#F5F3EF',
            borderRadius: '999px',
            padding: '6px 14px',
            fontSize: '13px',
            fontWeight: 600,
            color: '#1A1A1A',
            marginBottom: '6px',
          }}
        >
          {rank.emoji} {rank.label}
        </div>
        <div style={{ fontSize: '11px', color: '#9A9690' }}>mtr.aqllabs.io</div>
      </div>
    </div>
  );
});

ShareCardImage.displayName = 'ShareCardImage';

// ── Share buttons ─────────────────────────────────────────────────
export function ShareButtons({
  rounds,
  totalScore,
  rank,
}: {
  rounds: Round[];
  totalScore: number;
  rank: RankInfo;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const [imgState, setImgState] = useState<'idle' | 'generating'>('idle');

  const handleCopy = async () => {
    const text = buildShareText(rounds);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers without clipboard API
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    track('share_copy', { score: totalScore });
    setCopyState('copied');
    setTimeout(() => setCopyState('idle'), 2000);
  };

  const handleSave = async () => {
    if (!cardRef.current || imgState === 'generating') return;
    track('share_image', { score: totalScore });
    setImgState('generating');
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      canvas.toBlob(async blob => {
        if (!blob) return;
        const file = new File([blob], 'mtr-guessr.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: 'MTR Guessr' });
        } else {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'mtr-guessr.png';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        }
      }, 'image/png');
    } finally {
      setImgState('idle');
    }
  };

  return (
    <>
      <ShareCardImage ref={cardRef} rounds={rounds} totalScore={totalScore} rank={rank} />
      <div className="flex gap-2 w-full max-w-sm">
        <button
          onClick={handleCopy}
          className="font-display bg-white border border-[#E8E6E1] text-[#1A1A1A] rounded-[14px] px-4 py-3 text-sm font-bold cursor-pointer shadow-sm flex-1 hover:bg-[#F5F3EF] transition-colors"
        >
          {copyState === 'copied' ? '✓ Copied!' : '📋 Copy result'}
        </button>
        <button
          onClick={handleSave}
          disabled={imgState === 'generating'}
          className="font-display bg-white border border-[#E8E6E1] text-[#1A1A1A] rounded-[14px] px-4 py-3 text-sm font-bold cursor-pointer shadow-sm flex-1 hover:bg-[#F5F3EF] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {imgState === 'generating' ? 'Generating...' : '🖼 Save card'}
        </button>
      </div>
    </>
  );
}
