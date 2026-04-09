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
  { code: 'TKL', nameEn: 'Tseung Kwan O Line',      nameZh: '將軍澳線',    color: '#7D499D' },
];

export const lineByCode = new Map<string, Line>(lines.map(l => [l.code, l]));
