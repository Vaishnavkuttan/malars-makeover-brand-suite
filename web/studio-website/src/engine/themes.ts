import { Point2D, StudioState, ThemeKey, ThemePalette } from './types';

export const LOGICAL_SIZE = 400; // Canonical 400x400 coordinate space

export const M_STEM_BOTTOM = 176;
export const M_POINTS: Point2D[] = [
  { x: 162, y: M_STEM_BOTTOM },
  { x: 162, y: 110 },
  { x: 200, y: 146 },
  { x: 238, y: 110 },
  { x: 238, y: M_STEM_BOTTOM }
];

export const state: StudioState = {
  theme: 'maroon',        // 'maroon' | 'ivory' | 'noir' | 'transparent'
  mStyle: 'crest',        // 'editorial' | 'lotus' | 'architectural' | 'crest'
  lockup: 'vertical',     // 'vertical' | 'horizontal' | 'icon'
  motion: 'grand',        // 'organic' | 'sketch' | 'precision' | 'luxury' | 'shimmer' | 'bloom' | 'cascade' | 'construct' | 'grand'
  animStart: performance.now(),
  animDuration: 3400,
  reelAspect: '9:16',
  reelDuration: 4.5,
  isRecording: false
};

export const THEMES: Record<ThemeKey, ThemePalette> = {
  maroon: {
    name: 'Royal Maroon',
    bg: '#4A0E17',
    bgGlow: '#6B1623',
    ink: '#FAF6F0',         // Bridal Ivory for M, outer petals & MALAR'S
    gold: '#D4AF37',        // Imperial Gold for inner petals, tilak, rule & subtitle
    goldText: '#D4AF37',
    goldLight: '#F4DB84',
    isLight: false
  },
  ivory: {
    name: 'Bridal Ivory',
    bg: '#FAF6F0',
    bgGlow: '#FFFFFF',
    ink: '#4A0E17',         // Strict Royal Maroon on light surfaces (NEVER black)
    gold: '#D4AF37',
    goldText: '#8A6A12',
    goldLight: '#E8C54E',
    isLight: true
  },
  noir: {
    name: 'Velvet Noir',
    bg: '#141011',
    bgGlow: '#292022',
    ink: '#FAF6F0',
    gold: '#D4AF37',
    goldText: '#D4AF37',
    goldLight: '#F4DB84',
    isLight: false
  },
  emerald: {
    name: 'Emerald Silk',
    bg: '#0B3B2E',
    bgGlow: '#135946',
    ink: '#FAF6F0',
    gold: '#D4AF37',
    goldText: '#D4AF37',
    goldLight: '#F4DB84',
    isLight: false
  },
  champagne: {
    name: 'Rose Champagne',
    bg: '#F5E6E4',
    bgGlow: '#FFF9F8',
    ink: '#4A0E17',
    gold: '#D4AF37',
    goldText: '#8A6A12',
    goldLight: '#E8C54E',
    isLight: true
  },
  vermilion: {
    name: 'Temple Vermilion',
    bg: '#7A161E',
    bgGlow: '#9C1F2A',
    ink: '#FAF6F0',
    gold: '#F4DB84',
    goldText: '#F4DB84',
    goldLight: '#FFF2B2',
    isLight: false
  },
  transparent: {
    name: 'Transparent',
    bg: null,
    bgGlow: null,
    ink: '#4A0E17',
    gold: '#D4AF37',
    goldText: '#8A6A12',
    goldLight: '#E8C54E',
    isLight: true
  }
};

export function hexToRgba(hex: string, alpha: number): string {
  if (!hex || hex === 'transparent') return 'transparent';
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  let c = hex.replace('#', '');
  if (c.length === 3) c = c.split('').map(x => x + x).join('');
  const num = parseInt(c, 16);
  if (isNaN(num)) return hex;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const STORAGE_KEY = 'malars_brand_studio_prefs_v1';

export function loadPrefs(motionLabels: Record<string, string>) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved.theme && THEMES[saved.theme]) state.theme = saved.theme;
    if (['crest', 'editorial', 'lotus', 'architectural'].includes(saved.mStyle)) state.mStyle = saved.mStyle;
    if (['vertical', 'horizontal', 'icon'].includes(saved.lockup)) state.lockup = saved.lockup;
    if (saved.motion && motionLabels[saved.motion]) state.motion = saved.motion;
    if (['9:16', '1:1', '16:9'].includes(saved.reelAspect)) state.reelAspect = saved.reelAspect;
    if ([3.0, 4.5, 6.5].includes(saved.reelDuration)) state.reelDuration = saved.reelDuration;
  } catch (_) {}
}

export function savePrefs() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      theme: state.theme,
      mStyle: state.mStyle,
      lockup: state.lockup,
      motion: state.motion,
      reelAspect: state.reelAspect,
      reelDuration: state.reelDuration
    }));
  } catch (_) {}
}

export const MOTION_LABELS: Record<string, string> = {
  organic: '1. ORGANIC LOTUS BOUNCE',
  sketch: '2. SKETCH-TO-GRID PRISM',
  precision: '3. PRECISION GUIDE & BRAND SHOWCASE',
  luxury: '4. LUXURY REVEAL',
  shimmer: '5. ROYAL SHIMMER',
  bloom: '6. SOFT BLOOM'
};



