# HK MTR Guessr — Design Spec
**Date:** 2026-04-09
**Status:** Approved

## Overview

A browser-based geography game where players identify Hong Kong MTR stations by clicking their location on the network map. Inspired by [mrt.eiti.dev](https://mrt.eiti.dev). Standalone static SPA — no backend, no accounts.

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build:** Vite
- **Styling:** Tailwind CSS + shadcn/ui
- **Deployment:** Static files (can be hosted on Vercel/Netlify/GitHub Pages)

## Project Structure

```
hk-mtr-guessr/
  scripts/
    build-data.ts        # One-time data pipeline script (Node/tsx)
  src/
    data/
      stations.ts        # Merged station data (committed output of build-data)
      lines.ts           # Line definitions with official colors
    components/
      MTRMap.tsx          # Inline SVG map + clickable station overlay
      GameBar.tsx         # Bottom bar: found counter, station prompt, lives
      HintsPanel.tsx      # Expandable line badge hints
      ResultModal.tsx     # Correct / wrong / reveal popups
      MenuScreen.tsx      # Landing screen with mode selection
      WelcomeModal.tsx    # First-visit tutorial overlay
    hooks/
      useGame.ts          # Game state machine and logic
    lib/
      daily.ts            # Date-seeded daily station picker
      shuffle.ts          # Mulberry32 seeded PRNG
    App.tsx
    main.tsx
```

## Data Sources

All data is resolved at build time via `scripts/build-data.ts` and committed as TypeScript source. Not fetched at runtime.

| Source | What it provides |
|--------|-----------------|
| `xpfio/mtr-map` `stations.csv` on GitHub | Station codes + schematic x/y pixel coordinates (mapped to the Wikimedia SVG viewBox) |
| `data.gov.hk` MTR Lines & Stations CSV | Station codes, line membership, sequence |
| Lifehome gist (hardcoded fallback) | Traditional Chinese station names keyed by station code |
| Wikimedia blank MTR SVG | Map background (public domain, inline in component) |

### Station Data Shape

```typescript
interface Station {
  code: string;        // e.g. "CEN"
  nameEn: string;      // e.g. "Central"
  nameZh: string;      // e.g. "中環"
  lines: string[];     // e.g. ["ISL", "TWL"]
  x: number;           // schematic x coord (0–1038 range of Wikimedia SVG)
  y: number;           // schematic y coord (0–950 range)
}
```

### Line Data Shape

```typescript
interface Line {
  code: string;        // e.g. "ISL"
  nameEn: string;      // e.g. "Island Line"
  nameZh: string;      // e.g. "港島線"
  color: string;       // e.g. "#0860A8" (official MTR hex)
}
```

### Line Color Reference (Official MTR)

| Code | Line | Color |
|------|------|-------|
| AEL | Airport Express | #1C7A45 |
| TCL | Tung Chung Line | #F7943F |
| TML | Tuen Ma Line | #923011 |
| EAL | East Rail Line | #5EB6E4 |
| ISL | Island Line | #0860A8 |
| KTL | Kwun Tong Line | #1D9143 |
| TWL | Tsuen Wan Line | #E2231A |
| SIL | South Island Line | #CBD300 |
| DRL | Disneyland Resort Line | #F260A1 |

## Map Implementation

The Wikimedia blank MTR SVG (`Hong_Kong_Railway_Route_Map_blank.svg`, public domain) is inlined directly in `MTRMap.tsx` as a React SVG component. Station nodes are overlaid as `<circle>` elements positioned using each station's `x`/`y` coordinates from the data file — they share the same SVG `viewBox`.

**Interaction:**
- All stations render as small circles (default: neutral grey, semi-transparent)
- Hover: tooltip with EN + ZH name
- Click: fires guess attempt for current target
- Correct/revealed: circle fills with the station's primary line color + label appears
- Wrong guess: brief shake animation on the clicked node

**Mobile:** SVG container has `overflow: auto`, `touch-action: pan-x pan-y` for pinch-zoom on mobile.

## Game Logic (`useGame.ts`)

### State Machine

```
idle → playing → guessing → result → (next station or complete)
```

### Round Structure

- **5 stations per round**, randomly selected from the full station list (no repeats)
- **Quickplay:** shuffled fresh each session using `Math.random()`
- **Daily Challenge:** same 5 stations for all players on a given calendar date, using mulberry32 PRNG seeded from `YYYY-MM-DD` string hash

### Per-Station Flow

1. Station name (EN + ZH) shown in bottom prompt
2. Player clicks a station on the map
3. **Correct:** success modal → next station
4. **Wrong (guesses 1 or 2):** wrong modal, hints panel auto-opens showing line badges, life dot consumed
5. **3 wrong:** answer revealed on map, 0 points, next station

### Scoring

| Result | Points |
|--------|--------|
| Correct on 1st guess | 3 |
| Correct on 2nd guess | 2 |
| Correct on 3rd guess | 1 |
| Revealed (0 correct) | 0 |

Total score shown on completion screen (max 15).

### Hints Panel

Shown automatically after a wrong guess. Displays colored line badge(s) for the target station — e.g., Central shows ISL blue + TWL red badges.

## UI Components

### MenuScreen
- Title: "HK MTR Guessr" / "港鐵猜猜樂"
- Two mode buttons: Daily Challenge, Quickplay
- Faded MTR map in background

### WelcomeModal
- Shown on first visit (localStorage flag)
- Brief explanation of game rules
- "Let's go!" CTA + "Skip" link

### GameBar (bottom)
- Left: `FOUND X/5`
- Center: Station name pill (EN large, ZH small below)
- Right: Life dots (3 circles, filled red as consumed) + home button

### HintsPanel
- Top-left overlay, collapsed by default
- Opens automatically on wrong guess
- Shows colored line name badges

### ResultModal
- Correct: green check, "Great job! You found [EN] [ZH]!" + Continue
- Wrong: "That's not [EN]! X guesses left." + Continue
- Revealed: "The answer was [EN] [ZH]." + Continue

### CompletionScreen
- Score out of 15
- Summary of all 5 stations (found/missed, guesses used)
- "Play Again" (Quickplay) or "Come back tomorrow" (Daily)

## Out of Scope

- Backend / API
- User accounts / leaderboards
- Singapore Tour / Speedrun modes
- Custom challenges
- Animations beyond CSS transitions and shake effect
- Light Rail or MTR Bus routes (heavy rail only)
