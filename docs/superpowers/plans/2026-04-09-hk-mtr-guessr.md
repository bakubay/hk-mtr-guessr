# HK MTR Guessr Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone React SPA game where players identify HK MTR stations by clicking their location on the network map.

**Architecture:** Vite + React + TypeScript SPA with no backend. Station positions are extracted from the Wikimedia labeled SVG at build time. Game state lives in a single `useGame` hook. Daily Challenge uses date-seeded deterministic shuffle.

**Tech Stack:** Vite, React 18, TypeScript, Tailwind CSS v3, Vitest (tests), tsx (build script), csv-parse + cheerio (data pipeline)

---

## File Map

```
hk-mtr-guessr/
  scripts/
    build-data.ts        # One-time data pipeline: fetches CSVs + SVG, emits src/data/*
  src/
    types.ts             # Station, Line, GameState, etc.
    data/
      stations.ts        # Auto-generated: ~100 stations with code, names, lines, x, y
      lines.ts           # Hand-authored: 9 MTR lines with official colors
    lib/
      shuffle.ts         # mulberry32 PRNG + seededShuffle
      daily.ts           # Date string → 5 station codes (deterministic)
    hooks/
      useGame.ts         # Game state machine
    components/
      MTRMap.tsx          # SVG background + interactive station overlay
      GameBar.tsx         # Bottom bar: found counter, station prompt, lives
      HintsPanel.tsx      # Expandable line badge hints
      ResultModal.tsx     # Correct / wrong / reveal popup
      MenuScreen.tsx      # Landing screen (mode selection)
      WelcomeModal.tsx    # First-visit tutorial
      CompletionScreen.tsx # End-of-round score summary
    App.tsx              # Screen router + useGame wiring
    main.tsx
    index.css
  public/
    mtr-map-blank.svg    # Downloaded Wikimedia blank SVG (background)
  index.html
  vite.config.ts
  tailwind.config.js
  tsconfig.json
```

---

## Task 1: Scaffold project

**Files:**
- Create: all root config files + `src/main.tsx`, `src/App.tsx`, `src/index.css`, `index.html`

- [ ] **Step 1: Scaffold Vite inside existing repo**

```bash
cd ~/projects/hk-mtr-guessr
npm create vite@latest . -- --template react-ts
# When prompted "Current directory is not empty. Remove existing files and continue?" → type n / select "Ignore files and continue"
```

- [ ] **Step 2: Install runtime deps**

```bash
cd ~/projects/hk-mtr-guessr
npm install
npm install clsx
```

- [ ] **Step 3: Install Tailwind v3**

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

- [ ] **Step 4: Install build-script deps**

```bash
npm install -D tsx csv-parse cheerio node-fetch@3
npm install -D @types/cheerio
```

- [ ] **Step 5: Configure Tailwind**

Replace `tailwind.config.js` with:

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // MTR official line colors
        'mtr-ael': '#1C7A45',
        'mtr-tcl': '#F7943F',
        'mtr-tml': '#923011',
        'mtr-eal': '#5EB6E4',
        'mtr-isl': '#0860A8',
        'mtr-ktl': '#1D9143',
        'mtr-twl': '#E2231A',
        'mtr-sil': '#CBD300',
        'mtr-drl': '#F260A1',
      },
    },
  },
  plugins: [],
}
```

- [ ] **Step 6: Set up index.css**

Replace `src/index.css` with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  background-color: #d8eef5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
```

- [ ] **Step 7: Stub App.tsx to verify it builds**

Replace `src/App.tsx` with:

```tsx
export default function App() {
  return <div className="min-h-screen flex items-center justify-center text-xl font-bold">HK MTR Guessr</div>;
}
```

- [ ] **Step 8: Verify dev server starts**

```bash
npm run dev
```

Expected: server running at `http://localhost:5173`, browser shows "HK MTR Guessr" text.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + React + TypeScript + Tailwind"
```

---

## Task 2: Data pipeline script

**Files:**
- Create: `scripts/build-data.ts`

The script fetches three sources and outputs `src/data/stations.ts` and downloads `public/mtr-map-blank.svg`.

**Sources:**
- `https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv` — station codes, EN/ZH names, line membership (Direction=DT rows only, to deduplicate)
- `https://upload.wikimedia.org/wikipedia/commons/5/5f/Hong_Kong_Railway_Route_Map_en.svg` — labeled SVG; parse `<text>` elements for station x/y coordinates in the 1038×950 coordinate space
- `https://upload.wikimedia.org/wikipedia/commons/d/d4/Hong_Kong_Railway_Route_Map_blank.svg` — saved directly to `public/mtr-map-blank.svg`

- [ ] **Step 1: Create scripts/build-data.ts**

```typescript
import { parse } from 'csv-parse/sync';
import * as cheerio from 'cheerio';
import * as fs from 'fs';
import * as path from 'path';

// ─── Types ───────────────────────────────────────────────────────────────────

interface MtrCsvRow {
  'Line Code': string;
  Direction: string;
  'Station Code': string;
  'Station ID': string;
  'Chinese Name': string;
  'English Name': string;
  Sequence: string;
}

interface StationData {
  code: string;
  nameEn: string;
  nameZh: string;
  lines: string[];
  x: number;
  y: number;
}

// ─── Fetch helpers ────────────────────────────────────────────────────────────

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed ${res.status}: ${url}`);
  return res.text();
}

async function fetchBuffer(url: string): Promise<Buffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed ${res.status}: ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

// ─── Name normalization ───────────────────────────────────────────────────────

function normalizeName(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ');
}

// Manual overrides: MTR CSV name → labeled SVG text as it appears
// Add entries here if the build script warns about unmatched stations.
const NAME_OVERRIDES: Record<string, string> = {
  'AsiaWorld-Expo': 'AsiaWorld-Expo',
  'Lo Wu': 'Lo Wu',
  'Lok Ma Chau': 'Lok Ma Chau',
};

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('Fetching MTR lines and stations CSV...');
  const mtrCsv = await fetchText('https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv');

  // Parse CSV, keep DT rows only (one direction, avoids duplicates)
  const allRows = parse(mtrCsv, { columns: true, skip_empty_lines: true }) as MtrCsvRow[];
  const rows = allRows.filter(r => r['Direction'] === 'DT');

  // Build station map: code → metadata + lines[]
  const stationMap = new Map<string, StationData>();
  for (const row of rows) {
    const code = row['Station Code'].trim();
    if (!stationMap.has(code)) {
      stationMap.set(code, {
        code,
        nameEn: row['English Name'].trim(),
        nameZh: row['Chinese Name'].trim(),
        lines: [],
        x: 0,
        y: 0,
      });
    }
    stationMap.get(code)!.lines.push(row['Line Code'].trim());
  }
  console.log(`Parsed ${stationMap.size} unique stations.`);

  // ─── Fetch labeled SVG for coordinates ──────────────────────────────────────
  console.log('Fetching labeled Wikimedia SVG...');
  const labeledSvg = await fetchText(
    'https://upload.wikimedia.org/wikipedia/commons/5/5f/Hong_Kong_Railway_Route_Map_en.svg'
  );

  const $ = cheerio.load(labeledSvg, { xmlMode: true });

  // Build a map of text content → {x, y}
  // We look at both <text> elements with direct x/y and <tspan> children.
  const textPositions = new Map<string, { x: number; y: number }>();

  $('text').each((_, el) => {
    const $el = $(el);
    const rawText = $el.text().trim();
    const x = parseFloat($el.attr('x') ?? '0');
    const y = parseFloat($el.attr('y') ?? '0');
    if (rawText.length >= 2 && x > 0 && y > 0) {
      textPositions.set(rawText, { x, y });
    }
    // Also try first tspan if text element has no direct x/y
    const $tspan = $el.find('tspan').first();
    if ($tspan.length) {
      const tx = parseFloat($tspan.attr('x') ?? '0');
      const ty = parseFloat($tspan.attr('y') ?? '0');
      if (rawText.length >= 2 && tx > 0 && ty > 0 && !textPositions.has(rawText)) {
        textPositions.set(rawText, { x: tx, y: ty });
      }
    }
  });

  console.log(`Found ${textPositions.size} text elements in SVG.`);

  // ─── Match stations to SVG positions ────────────────────────────────────────
  const stations: StationData[] = [];
  const unmatched: string[] = [];

  for (const [, meta] of stationMap) {
    const nameToSearch = NAME_OVERRIDES[meta.nameEn] ?? meta.nameEn;

    // Try exact match first, then normalized match
    let pos = textPositions.get(nameToSearch);

    if (!pos) {
      const normTarget = normalizeName(nameToSearch);
      for (const [text, p] of textPositions) {
        if (normalizeName(text) === normTarget) {
          pos = p;
          break;
        }
      }
    }

    if (!pos) {
      unmatched.push(`${meta.nameEn} (${meta.code})`);
      continue;
    }

    stations.push({ ...meta, x: Math.round(pos.x), y: Math.round(pos.y) });
  }

  if (unmatched.length > 0) {
    console.warn(`\n⚠️  Could not find SVG coordinates for ${unmatched.length} stations:`);
    unmatched.forEach(n => console.warn(`   - ${n}`));
    console.warn('\nAdd entries to NAME_OVERRIDES in scripts/build-data.ts to fix.\n');
  }

  // Sort by code for stable output
  stations.sort((a, b) => a.code.localeCompare(b.code));

  // ─── Write src/data/stations.ts ─────────────────────────────────────────────
  const stationsOut = `// AUTO-GENERATED by scripts/build-data.ts — do not edit manually
// Run: npx tsx scripts/build-data.ts

import type { Station } from '../types';

export const stations: Station[] = ${JSON.stringify(stations, null, 2)};

export const stationByCode = new Map<string, Station>(
  stations.map(s => [s.code, s])
);
`;

  const outDir = path.join(process.cwd(), 'src/data');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'stations.ts'), stationsOut);
  console.log(`✓ Wrote src/data/stations.ts (${stations.length} stations)`);

  // ─── Download blank SVG ──────────────────────────────────────────────────────
  console.log('Downloading blank MTR SVG...');
  const blankSvg = await fetchBuffer(
    'https://upload.wikimedia.org/wikipedia/commons/d/d4/Hong_Kong_Railway_Route_Map_blank.svg'
  );
  const publicDir = path.join(process.cwd(), 'public');
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'mtr-map-blank.svg'), blankSvg);
  console.log('✓ Saved public/mtr-map-blank.svg');

  console.log('\n✅ Data build complete!');
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 2: Add build-data script to package.json**

In `package.json`, add to `"scripts"`:

```json
"build:data": "npx tsx scripts/build-data.ts"
```

- [ ] **Step 3: Commit the script**

```bash
git add scripts/ package.json
git commit -m "feat: add build-data pipeline script"
```

---

## Task 3: Run data pipeline and verify output

**Files:**
- Creates: `src/data/stations.ts`, `public/mtr-map-blank.svg`

- [ ] **Step 1: Run the script**

```bash
npm run build:data
```

Expected output (approximate):
```
Fetching MTR lines and stations CSV...
Parsed 98 unique stations.
Fetching labeled Wikimedia SVG...
Found 150+ text elements in SVG.
✓ Wrote src/data/stations.ts (95+ stations)
✓ Saved public/mtr-map-blank.svg
✅ Data build complete!
```

If there are unmatched stations, add them to `NAME_OVERRIDES` in `scripts/build-data.ts` and re-run. Common issues:
- Multi-line labels in SVG (e.g., "Tsim Sha\nTsui" — cheerio may join them or not)
- Station names with special characters (e.g., hyphens, parentheses)

- [ ] **Step 2: Verify stations.ts looks correct**

```bash
head -40 src/data/stations.ts
```

Expected: array of objects with `code`, `nameEn`, `nameZh`, `lines[]`, `x`, `y`. Spot-check a few:
- `{ code: "CEN", nameEn: "Central", nameZh: "中環", lines: ["ISL","TWL"], x: ~560, y: ~780 }` — coordinates should place it in the lower-right area of the 1038×950 SVG
- `{ code: "LOW", nameEn: "Lo Wu", nameZh: "羅湖", lines: ["EAL"], x: ~..., y: ~... }` — should be near the top of the map

- [ ] **Step 3: Verify blank SVG saved**

```bash
wc -c public/mtr-map-blank.svg
```

Expected: ~23,000–25,000 bytes.

- [ ] **Step 4: Commit generated data**

```bash
git add src/data/stations.ts public/mtr-map-blank.svg
git commit -m "feat: add generated station data and blank MTR map SVG"
```

---

## Task 4: Types and line constants

**Files:**
- Create: `src/types.ts`
- Create: `src/data/lines.ts`

- [ ] **Step 1: Write src/types.ts**

```typescript
export interface Station {
  code: string;
  nameEn: string;
  nameZh: string;
  lines: string[];
  x: number; // pixels in 1038×950 SVG space
  y: number;
}

export interface Line {
  code: string;
  nameEn: string;
  nameZh: string;
  color: string;
}

export type GameMode = 'quickplay' | 'daily';

export type GuessOutcome = 'correct' | 'wrong' | 'revealed';

export interface RoundStation {
  station: Station;
  guesses: number;        // how many wrong guesses so far (0–3)
  outcome: GuessOutcome | null; // null = still in play
}

export interface GameState {
  mode: GameMode;
  roundStations: RoundStation[];
  currentIndex: number;  // 0–4
  phase: 'playing' | 'awaiting_next' | 'complete';
  // 'awaiting_next' = result modal shown, waiting for "Continue" click
  score: number;
}
```

- [ ] **Step 2: Write src/data/lines.ts**

```typescript
import type { Line } from '../types';

export const lines: Line[] = [
  { code: 'AEL', nameEn: 'Airport Express',        nameZh: '機場快綫',    color: '#1C7A45' },
  { code: 'TCL', nameEn: 'Tung Chung Line',         nameZh: '東涌線',      color: '#F7943F' },
  { code: 'TML', nameEn: 'Tuen Ma Line',            nameZh: '屯馬線',      color: '#923011' },
  { code: 'EAL', nameEn: 'East Rail Line',          nameZh: '東鐵線',      color: '#5EB6E4' },
  { code: 'ISL', nameEn: 'Island Line',             nameZh: '港島線',      color: '#0860A8' },
  { code: 'KTL', nameEn: 'Kwun Tong Line',          nameZh: '觀塘線',      color: '#1D9143' },
  { code: 'TWL', nameEn: 'Tsuen Wan Line',          nameZh: '荃灣線',      color: '#E2231A' },
  { code: 'SIL', nameEn: 'South Island Line',       nameZh: '南港島線',    color: '#CBD300' },
  { code: 'DRL', nameEn: 'Disneyland Resort Line',  nameZh: '迪士尼線',    color: '#F260A1' },
];

export const lineByCode = new Map<string, Line>(lines.map(l => [l.code, l]));
```

- [ ] **Step 3: Commit**

```bash
git add src/types.ts src/data/lines.ts
git commit -m "feat: add types and MTR line definitions"
```

---

## Task 5: Game utilities (shuffle + daily) with tests

**Files:**
- Create: `src/lib/shuffle.ts`
- Create: `src/lib/shuffle.test.ts`
- Create: `src/lib/daily.ts`
- Create: `src/lib/daily.test.ts`

- [ ] **Step 1: Write src/lib/shuffle.ts**

```typescript
/** Mulberry32 seeded PRNG. Returns a function that yields floats in [0, 1). */
export function mulberry32(seed: number): () => number {
  return function () {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates shuffle using a seeded RNG. Does not mutate the input array. */
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  const rng = mulberry32(seed);
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
```

- [ ] **Step 2: Write the shuffle test**

Create `src/lib/shuffle.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { mulberry32, seededShuffle } from './shuffle';

describe('mulberry32', () => {
  it('produces consistent values for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    expect(a()).toBe(b());
    expect(a()).toBe(b());
    expect(a()).toBe(b());
  });

  it('produces values in [0, 1)', () => {
    const rng = mulberry32(999);
    for (let i = 0; i < 200; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('produces different sequences for different seeds', () => {
    expect(mulberry32(1)()).not.toBe(mulberry32(2)());
  });
});

describe('seededShuffle', () => {
  it('returns the same order for the same seed', () => {
    expect(seededShuffle([1, 2, 3, 4, 5], 100))
      .toEqual(seededShuffle([1, 2, 3, 4, 5], 100));
  });

  it('does not mutate the original array', () => {
    const arr = [1, 2, 3, 4, 5];
    seededShuffle(arr, 100);
    expect(arr).toEqual([1, 2, 3, 4, 5]);
  });

  it('contains exactly the original elements', () => {
    const arr = [1, 2, 3, 4, 5];
    const result = seededShuffle(arr, 100);
    expect([...result].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });

  it('produces different order for different seeds (statistically)', () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    expect(seededShuffle(arr, 1)).not.toEqual(seededShuffle(arr, 2));
  });
});
```

- [ ] **Step 3: Run the shuffle tests to confirm they fail (no implementation yet — already written above, should pass)**

```bash
npx vitest run src/lib/shuffle.test.ts
```

Expected: All 5 tests PASS.

- [ ] **Step 4: Write src/lib/daily.ts**

```typescript
import { seededShuffle } from './shuffle';
import { stations } from '../data/stations';
import type { Station } from '../types';

/** Converts a YYYY-MM-DD date string to a deterministic integer seed. */
export function dateToSeed(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return y * 10000 + m * 100 + d;
}

/**
 * Returns 5 stations for the given date (or today if omitted).
 * Same date always returns the same 5 stations in the same order.
 */
export function getDailyStations(date?: string): Station[] {
  const d = date ?? new Date().toISOString().slice(0, 10);
  const seed = dateToSeed(d);
  return seededShuffle(stations, seed).slice(0, 5);
}
```

- [ ] **Step 5: Write the daily test**

Create `src/lib/daily.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { dateToSeed, getDailyStations } from './daily';

describe('dateToSeed', () => {
  it('returns consistent seed for same date', () => {
    expect(dateToSeed('2026-04-09')).toBe(dateToSeed('2026-04-09'));
  });

  it('returns different seeds for different dates', () => {
    expect(dateToSeed('2026-04-09')).not.toBe(dateToSeed('2026-04-10'));
    expect(dateToSeed('2026-04-09')).not.toBe(dateToSeed('2026-05-09'));
    expect(dateToSeed('2026-04-09')).not.toBe(dateToSeed('2027-04-09'));
  });
});

describe('getDailyStations', () => {
  it('returns exactly 5 stations', () => {
    expect(getDailyStations('2026-04-09')).toHaveLength(5);
  });

  it('returns same stations for same date', () => {
    const a = getDailyStations('2026-04-09').map(s => s.code);
    const b = getDailyStations('2026-04-09').map(s => s.code);
    expect(a).toEqual(b);
  });

  it('returns different stations for different dates', () => {
    const a = getDailyStations('2026-04-09').map(s => s.code);
    const b = getDailyStations('2026-04-10').map(s => s.code);
    expect(a).not.toEqual(b);
  });

  it('has no duplicate station codes', () => {
    const stations = getDailyStations('2026-04-09');
    const codes = stations.map(s => s.code);
    expect(new Set(codes).size).toBe(5);
  });

  it('each returned station exists in the stations list', () => {
    const { stations: allStations } = require('../data/stations');
    const codes = new Set(allStations.map((s: any) => s.code));
    getDailyStations('2026-04-09').forEach(s => {
      expect(codes.has(s.code)).toBe(true);
    });
  });
});
```

- [ ] **Step 6: Run daily tests**

```bash
npx vitest run src/lib/daily.test.ts
```

Expected: All 5 tests PASS.

- [ ] **Step 7: Commit**

```bash
git add src/lib/
git commit -m "feat: add seeded shuffle and daily station picker with tests"
```

---

## Task 6: useGame hook

**Files:**
- Create: `src/hooks/useGame.ts`

- [ ] **Step 1: Write src/hooks/useGame.ts**

```typescript
import { useState, useCallback } from 'react';
import type { GameMode, GameState, GuessOutcome } from '../types';
import { stations } from '../data/stations';
import { getDailyStations } from '../lib/daily';
import { seededShuffle } from '../lib/shuffle';

function pickStations(mode: GameMode) {
  if (mode === 'daily') return getDailyStations();
  // Quickplay: unseeded shuffle, pick 5
  return seededShuffle(stations, Math.floor(Math.random() * 0xffffffff)).slice(0, 5);
}

function scoreForGuesses(wrongGuesses: number): number {
  if (wrongGuesses === 0) return 3;
  if (wrongGuesses === 1) return 2;
  if (wrongGuesses === 2) return 1;
  return 0;
}

export function useGame() {
  const [state, setState] = useState<GameState | null>(null);

  const startGame = useCallback((mode: GameMode) => {
    const picked = pickStations(mode);
    setState({
      mode,
      roundStations: picked.map(station => ({
        station,
        guesses: 0,
        outcome: null,
      })),
      currentIndex: 0,
      phase: 'playing',
      score: 0,
    });
  }, []);

  /** Called when player clicks a station on the map. */
  const submitGuess = useCallback((clickedCode: string) => {
    setState(prev => {
      if (!prev || prev.phase !== 'playing') return prev;

      const current = prev.roundStations[prev.currentIndex];
      if (current.outcome !== null) return prev; // guard: already resolved

      const isCorrect = clickedCode === current.station.code;
      const newGuesses = current.guesses + (isCorrect ? 0 : 1);

      let outcome: GuessOutcome | null = null;
      if (isCorrect) {
        outcome = 'correct';
      } else if (newGuesses >= 3) {
        outcome = 'revealed';
      }
      // outcome === null means wrong but still has guesses

      const updatedRound = {
        ...current,
        guesses: isCorrect ? current.guesses : newGuesses,
        outcome,
      };

      const newRoundStations = prev.roundStations.map((rs, i) =>
        i === prev.currentIndex ? updatedRound : rs
      );

      const newScore =
        prev.score + (outcome === 'correct' ? scoreForGuesses(current.guesses) : 0);

      // If outcome resolved (correct or revealed), switch to awaiting_next
      const newPhase = outcome !== null ? 'awaiting_next' : 'playing';

      return {
        ...prev,
        roundStations: newRoundStations,
        phase: newPhase,
        score: newScore,
      };
    });
  }, []);

  /** Called when player clicks "Continue" in the result modal. */
  const advance = useCallback(() => {
    setState(prev => {
      if (!prev || prev.phase !== 'awaiting_next') return prev;
      const nextIndex = prev.currentIndex + 1;
      if (nextIndex >= 5) {
        return { ...prev, phase: 'complete' };
      }
      return { ...prev, currentIndex: nextIndex, phase: 'playing' };
    });
  }, []);

  const resetGame = useCallback(() => setState(null), []);

  // Derived helpers for components
  const currentStation = state?.roundStations[state.currentIndex];
  const currentRound = currentStation;
  const wrongGuessesForCurrent = currentRound?.guesses ?? 0;
  const showHints =
    state?.phase === 'playing' && wrongGuessesForCurrent > 0 ||
    state?.phase === 'awaiting_next';

  return {
    state,
    startGame,
    submitGuess,
    advance,
    resetGame,
    currentRound,
    showHints,
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/
git commit -m "feat: add useGame hook with state machine"
```

---

## Task 7: MTRMap component

**Files:**
- Create: `src/components/MTRMap.tsx`

- [ ] **Step 1: Write src/components/MTRMap.tsx**

```tsx
import { useState } from 'react';
import { stations } from '../data/stations';
import { lineByCode } from '../data/lines';
import type { Station, RoundStation } from '../types';

interface Props {
  /** Codes of stations that have been found or revealed this round */
  resolvedStations: RoundStation[];
  /** The station the player is currently looking for (shown as pulsing target) */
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
              {/* Pulse ring for target station */}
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
```

- [ ] **Step 2: Add CSS for the ping animation in index.css**

Tailwind's `animate-ping` uses `@keyframes ping`. If it doesn't render (Tailwind v3 includes it by default), add this to `src/index.css`:

```css
@keyframes ping {
  75%, 100% {
    transform: scale(2);
    opacity: 0;
  }
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/MTRMap.tsx src/index.css
git commit -m "feat: add interactive MTR map component"
```

---

## Task 8: GameBar and HintsPanel

**Files:**
- Create: `src/components/GameBar.tsx`
- Create: `src/components/HintsPanel.tsx`

- [ ] **Step 1: Write src/components/GameBar.tsx**

```tsx
import type { Station } from '../types';

interface Props {
  foundCount: number;
  totalCount: number;
  targetStation: Station | null;
  wrongGuesses: number; // 0–3 (number of wrong guesses for current station)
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
```

- [ ] **Step 2: Write src/components/HintsPanel.tsx**

```tsx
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
```

- [ ] **Step 3: Commit**

```bash
git add src/components/GameBar.tsx src/components/HintsPanel.tsx
git commit -m "feat: add GameBar and HintsPanel components"
```

---

## Task 9: ResultModal, WelcomeModal, MenuScreen, CompletionScreen

**Files:**
- Create: `src/components/ResultModal.tsx`
- Create: `src/components/WelcomeModal.tsx`
- Create: `src/components/MenuScreen.tsx`
- Create: `src/components/CompletionScreen.tsx`

- [ ] **Step 1: Write src/components/ResultModal.tsx**

```tsx
import type { RoundStation } from '../types';

interface Props {
  roundStation: RoundStation | null; // the just-resolved station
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
            // wrong but still has guesses (this modal shouldn't show in this case,
            // but guard for completeness)
            <>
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
```

- [ ] **Step 2: Write src/components/WelcomeModal.tsx**

```tsx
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
```

- [ ] **Step 3: Write src/components/MenuScreen.tsx**

```tsx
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
```

- [ ] **Step 4: Write src/components/CompletionScreen.tsx**

```tsx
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
```

- [ ] **Step 5: Commit**

```bash
git add src/components/
git commit -m "feat: add ResultModal, WelcomeModal, MenuScreen, CompletionScreen"
```

---

## Task 10: Wire up App.tsx

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Write src/App.tsx**

```tsx
import { useState } from 'react';
import { useGame } from './hooks/useGame';
import { MTRMap } from './components/MTRMap';
import { GameBar } from './components/GameBar';
import { HintsPanel } from './components/HintsPanel';
import { ResultModal } from './components/ResultModal';
import { MenuScreen } from './components/MenuScreen';
import { WelcomeModal } from './components/WelcomeModal';
import { CompletionScreen } from './components/CompletionScreen';
import type { GameMode } from './types';

const WELCOME_KEY = 'mtr-guessr-welcomed';

export default function App() {
  const { state, startGame, submitGuess, advance, resetGame, currentRound, showHints } = useGame();
  const [showWelcome, setShowWelcome] = useState(
    () => !localStorage.getItem(WELCOME_KEY)
  );
  const [pendingMode, setPendingMode] = useState<GameMode | null>(null);

  function handleModeSelect(mode: GameMode) {
    if (showWelcome) {
      setPendingMode(mode);
    } else {
      startGame(mode);
    }
  }

  function handleWelcomeDone() {
    localStorage.setItem(WELCOME_KEY, '1');
    setShowWelcome(false);
    if (pendingMode) {
      startGame(pendingMode);
      setPendingMode(null);
    }
  }

  // ─── No game started → Menu ────────────────────────────────────────────────
  if (!state) {
    return (
      <>
        <MenuScreen onSelect={handleModeSelect} />
        {showWelcome && <WelcomeModal onStart={handleWelcomeDone} />}
      </>
    );
  }

  // ─── Game complete ─────────────────────────────────────────────────────────
  if (state.phase === 'complete') {
    return (
      <CompletionScreen
        state={state}
        onPlayAgain={() => startGame('quickplay')}
        onHome={resetGame}
      />
    );
  }

  // ─── Active game ───────────────────────────────────────────────────────────
  const foundCount = state.roundStations.filter(rs => rs.outcome === 'correct').length;
  const target = currentRound?.station ?? null;
  const mapDisabled = state.phase !== 'playing';

  // Show result modal when awaiting_next
  const modalRound =
    state.phase === 'awaiting_next' ? state.roundStations[state.currentIndex] : null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Map area */}
      <div className="flex-1 relative overflow-hidden">
        <MTRMap
          resolvedStations={state.roundStations}
          targetStation={target}
          onGuess={submitGuess}
          disabled={mapDisabled}
        />
        <HintsPanel station={target} visible={showHints} />
      </div>

      {/* Bottom bar */}
      <GameBar
        foundCount={foundCount}
        totalCount={5}
        targetStation={target}
        wrongGuesses={currentRound?.guesses ?? 0}
        onHome={resetGame}
      />

      {/* Result modal */}
      {modalRound && (
        <ResultModal roundStation={modalRound} onContinue={advance} />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Update index.html title**

In `index.html`, replace the `<title>` tag:

```html
<title>HK MTR Guessr · 港鐵猜猜樂</title>
```

- [ ] **Step 3: Verify the app runs end-to-end**

```bash
npm run dev
```

Walk through the full game flow manually:
1. Menu screen appears ✓
2. First-visit welcome modal appears ✓
3. Click "Let's go!" → modal closes ✓
4. Click "Quickplay" → game starts ✓
5. Station name shown in bottom bar ✓
6. Click wrong station → wrong visual feedback, hints panel shows ✓
7. Click wrong station twice more → revealed modal ✓
8. Click Continue → next station ✓
9. After 5 stations → completion screen with score ✓
10. Click "Play Again" → new round ✓

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx index.html
git commit -m "feat: wire up App.tsx with full game flow"
```

---

## Task 11: Build verification and polish

**Files:**
- Modify: `vite.config.ts` (base path if deploying to subpath)
- Modify: `src/App.tsx` (add wrong-guess shake animation)

- [ ] **Step 1: Add shake animation for wrong guesses**

In `src/index.css`, add:

```css
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

.shake {
  animation: shake 0.3s ease-in-out;
}
```

In `src/App.tsx`, track the last-wrong-guess station to apply the shake class to the map:

```tsx
// Add to App component state:
const [shakingCode, setShakingCode] = useState<string | null>(null);

// Wrap submitGuess to track wrong guesses:
function handleGuess(code: string) {
  const before = state?.roundStations[state.currentIndex];
  submitGuess(code);
  // Check after state update if it was wrong
  setTimeout(() => {
    const after = state?.roundStations[state.currentIndex];
    if (before && after && after.guesses > before.guesses) {
      setShakingCode(code);
      setTimeout(() => setShakingCode(null), 350);
    }
  }, 0);
}
```

> **Note:** React state update timing makes this tricky. A simpler approach: in `MTRMap.tsx`, track a `shakingCode` prop and apply a CSS class to the wrong-guess circle. Pass `shakingCode` down from `App.tsx` based on last wrong guess. Implement when the basic flow is working.

- [ ] **Step 2: Run full test suite**

```bash
npx vitest run
```

Expected: All tests PASS (shuffle + daily).

- [ ] **Step 3: Production build**

```bash
npm run build
```

Expected: `dist/` directory created, no TypeScript errors.

- [ ] **Step 4: Preview build**

```bash
npm run preview
```

Open `http://localhost:4173` — verify the game works identically to dev mode.

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: complete HK MTR Guessr MVP — all game modes working"
```

---

## Troubleshooting: Unmatched Stations

If `npm run build:data` prints unmatched station warnings:

1. Open `public/mtr-map-blank.svg` in a browser and zoom in to find the station visually.
2. Fetch the labeled SVG and search for the station's text: `grep -i "station name" /tmp/labeled.svg`
3. If the label text differs (e.g., uses a hyphen, parenthesis, or abbreviation), add the mapping to `NAME_OVERRIDES` in `scripts/build-data.ts`:

```typescript
const NAME_OVERRIDES: Record<string, string> = {
  'AsiaWorld-Expo': 'AsiaWorld–Expo', // en-dash in SVG
  'Lo Wu':          'Lo Wu',
};
```

4. Re-run `npm run build:data`.

If >10 stations are unmatched, the labeled SVG may use a different coordinate system or the text elements may be inside transformed groups. In that case, switch to parsing the `x_real`/`y_real` columns from `xpfio/mtr-map`'s `stations.csv` and scale them to the 1038×950 viewBox:

```typescript
// Fallback: scale xpfio coords to 1038×950
const PAD = 50;
const W = 1038 - 2 * PAD, H = 950 - 2 * PAD;
const minX = Math.min(...rows.map(r => r.x_real));
const maxX = Math.max(...rows.map(r => r.x_real));
const minY = Math.min(...rows.map(r => r.y_real));
const maxY = Math.max(...rows.map(r => r.y_real));
const x = PAD + ((station.x_real - minX) / (maxX - minX)) * W;
const y = PAD + ((station.y_real - minY) / (maxY - minY)) * H;
```

This won't align with the blank SVG lines but will give a correct relative layout for the station overlay.
