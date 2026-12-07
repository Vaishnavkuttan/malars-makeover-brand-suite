export type ThemeKey =
  | 'maroon'
  | 'ivory'
  | 'noir'
  | 'emerald'
  | 'champagne'
  | 'vermilion'
  | 'transparent';

export type EmblemStyle = 'editorial' | 'lotus' | 'architectural' | 'crest';
export type LockupMode = 'vertical' | 'horizontal' | 'icon';
export type MotionPreset =
  | 'organic'
  | 'sketch'
  | 'precision'
  | 'luxury'
  | 'shimmer'
  | 'bloom'
  | 'cascade'
  | 'construct'
  | 'grand';

export type ReelAspect = '9:16' | '1:1' | '16:9';

export interface Point2D {
  x: number;
  y: number;
}

export interface ThemePalette {
  name: string;
  bg: string | null;
  bgGlow: string | null;
  ink: string;
  gold: string;
  goldText: string;
  goldLight: string;
  isLight: boolean;
}

export interface StudioState {
  theme: ThemeKey;
  mStyle: EmblemStyle;
  lockup: LockupMode;
  motion: MotionPreset;
  animStart: number;
  animDuration: number;
  reelAspect: ReelAspect;
  reelDuration: number;
  isRecording: boolean;
}

export interface ButterflyCrestOpts {
  palette: ThemePalette;
  brushProg?: number;
  upperWingProg?: number;
  lowerWingProg?: number;
  haloProg?: number;
  tilakProg?: number;
  wingSpread?: number;
  tilakDropY?: number;
  rippleProg?: number;
  sketchMode?: boolean;
  shimmerSweep?: number;
}

export interface EmblemDrawOpts {
  palette: ThemePalette;
  mProg?: number;
  outerLotusProg?: number;
  innerLotusProg?: number;
  tilakProg?: number;
  petalSpread?: number;
  tilakDropY?: number;
  rippleProg?: number;
  sketchMode?: boolean;
  bevelFlash?: number;
  shimmerSweep?: number;
}

export interface RenderSceneOpts {
  themeKey?: ThemeKey;
  lockup?: LockupMode;
  motion?: MotionPreset;
  progress?: number;
  elapsedMs?: number;
  drawBg?: boolean;
  skipBgFill?: boolean;
}

export interface PetalDef {
  c: 'ink' | 'gold';
  lw: number;
  fillAlpha?: number;
  pivot: [number, number];
  q: number[][];
}

export interface OutlineFontDef {
  upm: number;
  g: Record<string, any>;
}

declare global {
  interface Window {
    downloadCustomAsset: (lockup: LockupMode, themeKey: ThemeKey, format: 'svg' | 'png') => void;
    downloadFrameSpecimen: (shape: 'square' | 'circle', themeKey: ThemeKey) => void;
    copyColorHex: (hex: string) => void;
    previewMotionInStudio: (motionKey: MotionPreset) => void;
  }
}
