import { parse } from 'csv-parse/sync';
import * as cheerio from 'cheerio';
import * as fs from 'fs';
import * as path from 'path';

// ─── Types ────────────────────────────────────────────────────────────────────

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

// Manual overrides: MTR CSV English name → text as it appears in the labeled SVG.
// Add entries here if build warns about unmatched stations.
const NAME_OVERRIDES: Record<string, string> = {
  'AsiaWorld-Expo': 'AsiaWorld-Expo',
  'Lo Wu': 'Lo Wu',
  'Lok Ma Chau': 'Lok Ma Chau',
  'Sunny Bay': 'Sunny Bay',
  'Disneyland Resort': 'Disneyland Resort',
  // SVG uses space-squished forms for these stations:
  'East Tsim Sha Tsui': 'East TsimSha Tsui',
  'Mong Kok East': 'Mong KokEast',
  'Tsim Sha Tsui': 'TsimShaTsui',
  'Shau Kei Wan': 'ShauKeiWan',
  'Quarry Bay': 'QuarryBay',
  'Tiu Keng Leng': 'Tiu KengLeng',
  'Tseung Kwan O': 'TseungKwan O',
  'Cheung Sha Wan': 'CheungShaWan',
  'Lai Chi Kok': 'LaiChiKok',
  'Hong Kong': 'HongKong',
  'North Point': 'NorthPoint',
  'Fortress Hill': 'FortressHill',
  'Yau Tong': 'YauTong',
  'Wong Tai Sin': 'WongTaiSin',
  'Lok Fu': 'LokFu',
  'Long Ping': 'LongPing',
  'Mei Foo': 'MeiFoo',
  'Hang Hau': 'HangHau',
  'Tsuen Wan': 'TsuenWan',
  'Tai Koo': 'TaiKoo',
};

// ─── Fallback: xpfio schematic coords ────────────────────────────────────────
// Always fetched. Used as per-station fallback for any station the SVG does not match.
// Keyed by normalized English name → {x, y} scaled to 1038×950.

async function fetchXpfioCoords(): Promise<Map<string, { x: number; y: number }>> {
  console.log('  Fetching xpfio/mtr-map stations.csv as fallback...');
  const csv = await fetchText(
    'https://raw.githubusercontent.com/xpfio/mtr-map/master/stations.csv'
  );
  const rows = parse(csv, { columns: true, skip_empty_lines: true }) as Array<{
    name: string;
    x_projection: string;
    y_projection: string;
    x_real: string;
    y_real: string;
  }>;

  // Build name → average schematic coord (stations appear once per line)
  const coords = new Map<string, { sumX: number; sumY: number; count: number }>();
  for (const row of rows) {
    const name = row.name.trim();
    const x = parseFloat(row.x_projection);
    const y = parseFloat(row.y_projection);
    if (!coords.has(name)) coords.set(name, { sumX: 0, sumY: 0, count: 0 });
    const c = coords.get(name)!;
    c.sumX += x;
    c.sumY += y;
    c.count += 1;
  }

  // Scale to 1038×950 with 50px padding
  const PAD = 50;
  const W = 1038 - 2 * PAD;
  const H = 950 - 2 * PAD;
  const allX = [...coords.values()].map(c => c.sumX / c.count);
  const allY = [...coords.values()].map(c => c.sumY / c.count);
  const minX = Math.min(...allX), maxX = Math.max(...allX);
  const minY = Math.min(...allY), maxY = Math.max(...allY);

  const result = new Map<string, { x: number; y: number }>();
  for (const [name, c] of coords) {
    const avgX = c.sumX / c.count;
    const avgY = c.sumY / c.count;
    result.set(normalizeName(name), {
      x: Math.round(PAD + ((avgX - minX) / (maxX - minX)) * W),
      y: Math.round(PAD + ((avgY - minY) / (maxY - minY)) * H),
    });
  }
  return result;
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('── Step 1: Fetch MTR lines & stations CSV ──');
  const mtrCsv = await fetchText('https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv');

  // Keep DT rows only to avoid duplicates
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
    const lineCode = row['Line Code'].trim();
    if (!stationMap.get(code)!.lines.includes(lineCode)) {
      stationMap.get(code)!.lines.push(lineCode);
    }
  }
  console.log(`  Parsed ${stationMap.size} unique stations.`);

  // ─── Step 2: Extract station coords from labeled SVG ──────────────────────
  console.log('── Step 2: Fetch labeled Wikimedia SVG for coordinates ──');
  let labeledSvg: string | null = null;
  try {
    labeledSvg = await fetchText(
      'https://upload.wikimedia.org/wikipedia/commons/4/48/Hong_Kong_Railway_Route_Map_en.svg'
    );
  } catch (e) {
    console.warn(`  Could not fetch labeled SVG: ${e}. Will use xpfio fallback.`);
  }

  const textPositions = new Map<string, { x: number; y: number }>();

  if (labeledSvg) {
    const $ = cheerio.load(labeledSvg, { xmlMode: true });

    $('text').each((_, el) => {
      const $el = $(el);
      // Skip non-English language variants (systemLanguage="ta", "ru", etc.)
      if ($el.attr('systemLanguage')) return;
      const rawText = $el.text().trim();
      if (rawText.length < 2) return;

      // Try direct x/y on <text>
      let x = parseFloat($el.attr('x') ?? '');
      let y = parseFloat($el.attr('y') ?? '');

      // Fall back to first <tspan> child
      if (isNaN(x) || isNaN(y) || x === 0) {
        const $tspan = $el.find('tspan').first();
        x = parseFloat($tspan.attr('x') ?? '');
        y = parseFloat($tspan.attr('y') ?? '');
      }

      // Fall back to transform="translate(x,y)" on the <text> element itself
      // (used for rotated labels on Island Line extension etc.)
      if (isNaN(x) || isNaN(y) || x === 0) {
        const transform = $el.attr('transform') ?? '';
        const m = transform.match(/translate\(\s*([-\d.]+)[,\s]+([-\d.]+)\s*\)/);
        if (m) {
          x = parseFloat(m[1]);
          y = parseFloat(m[2]);
        }
      }

      if (!isNaN(x) && !isNaN(y)) {
        textPositions.set(rawText, { x, y });
      }
    });

    console.log(`  Found ${textPositions.size} text elements in labeled SVG.`);
  }

  // ─── Step 3: Match stations → coords ──────────────────────────────────────
  console.log('── Step 3: Match stations to coordinates ──');

  // Always load xpfio coords as per-station fallback for any SVG misses
  console.log('  Loading xpfio coords as per-station fallback...');
  let xpfioCoords: Map<string, { x: number; y: number }> | null = null;
  try {
    xpfioCoords = await fetchXpfioCoords();
  } catch (e) {
    console.warn(`  Could not load xpfio fallback: ${e}`);
  }

  const stations: StationData[] = [];
  const unmatched: string[] = [];
  let svgMatchCount = 0;
  let xpfioMatchCount = 0;

  for (const [, meta] of stationMap) {
    let pos: { x: number; y: number } | undefined;
    let usedXpfio = false;

    // 1. Try SVG match (exact, normalized, then no-spaces)
    if (labeledSvg && textPositions.size >= 50) {
      const nameToSearch = NAME_OVERRIDES[meta.nameEn] ?? meta.nameEn;
      pos = textPositions.get(nameToSearch);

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
        const noSpaceTarget = nameToSearch.toLowerCase().replace(/\s/g, '');
        for (const [text, p] of textPositions) {
          if (text.toLowerCase().replace(/\s/g, '') === noSpaceTarget) {
            pos = p;
            break;
          }
        }
      }
    }

    // 2. Per-station xpfio fallback if SVG didn't match
    if (!pos && xpfioCoords) {
      pos = xpfioCoords.get(normalizeName(meta.nameEn));
      if (pos) usedXpfio = true;
    }

    if (!pos) {
      unmatched.push(`${meta.nameEn} (${meta.code})`);
      continue;
    }

    if (usedXpfio) {
      xpfioMatchCount++;
    } else {
      svgMatchCount++;
    }
    stations.push({ ...meta, x: Math.round(pos.x), y: Math.round(pos.y) });
  }

  if (unmatched.length > 0) {
    console.warn(`\n⚠️  No coordinates for ${unmatched.length} stations:`);
    unmatched.forEach(n => console.warn(`     - ${n}`));
    console.warn('  Add entries to NAME_OVERRIDES in scripts/build-data.ts to fix.\n');
  }

  stations.sort((a, b) => a.code.localeCompare(b.code));
  console.log(`  Matched ${stations.length}/${stationMap.size} stations (${svgMatchCount} from SVG, ${xpfioMatchCount} from xpfio).`);

  // ─── Step 4: Write output files ───────────────────────────────────────────
  console.log('── Step 4: Write output ──');

  const outDir = path.join(process.cwd(), 'src/data');
  fs.mkdirSync(outDir, { recursive: true });

  const stationsOut = `// AUTO-GENERATED by scripts/build-data.ts — do not edit manually
// Run: npm run build:data

import type { Station } from '../types';

export const stations: Station[] = ${JSON.stringify(stations, null, 2)};

export const stationByCode = new Map<string, Station>(
  stations.map(s => [s.code, s])
);
`;
  fs.writeFileSync(path.join(outDir, 'stations.ts'), stationsOut);
  console.log(`  ✓ Wrote src/data/stations.ts (${stations.length} stations)`);

  // ─── Step 5: Download blank SVG ───────────────────────────────────────────
  console.log('── Step 5: Download blank MTR SVG ──');
  const blankSvg = await fetchBuffer(
    'https://upload.wikimedia.org/wikipedia/commons/d/d4/Hong_Kong_Railway_Route_Map_blank.svg'
  );
  const publicDir = path.join(process.cwd(), 'public');
  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(path.join(publicDir, 'mtr-map-blank.svg'), blankSvg);
  console.log(`  ✓ Saved public/mtr-map-blank.svg (${blankSvg.length} bytes)`);

  console.log('\n✅ Data build complete!');
  if (stations.length < 80) {
    console.warn('⚠️  Fewer than 80 stations matched. Check NAME_OVERRIDES or coordinate source.');
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
