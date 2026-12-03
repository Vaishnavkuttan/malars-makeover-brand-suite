import React, { useEffect, useRef, useState } from 'react';
import './App.css';

import SpecularButton from './components/reactbits/SpecularButton/SpecularButton';
import LineSidebar from './components/reactbits/LineSidebar/LineSidebar';
import AnimatedList, { AnimatedListEntry } from './components/reactbits/AnimatedList/AnimatedList';
import MagicBento, { MagicBentoItem } from './components/reactbits/MagicBento/MagicBento';
import PixelCard from './components/reactbits/PixelCard/PixelCard';
import Carousel, { CarouselItem } from './components/reactbits/Carousel/Carousel';
import BranchedMenu, { BranchedMenuItem } from './components/reactbits/BranchedMenu/BranchedMenu';
import GlideSelect, { GlideSelectOption } from './components/reactbits/GlideSelect/GlideSelect';
import ScrubField from './components/reactbits/ScrubField/ScrubField';
import SquishSwitch from './components/reactbits/SquishSwitch/SquishSwitch';

import { EmblemStyle, LockupMode, MotionPreset, ThemeKey } from './engine/types';
import { LOGICAL_SIZE, MOTION_LABELS, THEMES, state } from './engine/themes';
import { clamp01, setupRetinaCanvas } from './engine/utils';
import { renderBrandScene } from './engine/motion-engine';
import { exportHdReelVideo, exportPng, exportRaster, exportSvg } from './engine/exporters';

const NAV_ITEMS = ['Visual Studio', 'Brand Bento', 'Lockup Carousel', 'Palette & Specs'];

const MOTION_OPTIONS: GlideSelectOption[] = [
  { value: 'grand', label: '9. Signature Grand Reveal', tag: '6-Stage' },
  { value: 'organic', label: '1. Organic Lotus Bounce', tag: 'Spring' },
  { value: 'sketch', label: '2. Sketch-to-Grid Prism', tag: 'CAD' },
  { value: 'precision', label: '3. Precision Guide', tag: '7-Cut' },
  { value: 'luxury', label: '4. Luxury Reveal', tag: 'Trace' },
  { value: 'shimmer', label: '5. Royal Shimmer', tag: 'Gold' },
  { value: 'bloom', label: '6. Soft Bloom', tag: 'Aura' },
  { value: 'cascade', label: '7. Petal Cascade', tag: 'Flight' },
  { value: 'construct', label: '8. Golden Construction', tag: 'Pen' },
];

const BRANCH_ITEMS: BranchedMenuItem[] = [
  {
    label: 'Emblem Style',
    children: [
      { label: 'Butterfly Crest (Ribbon)', value: 'style:crest' },
      { label: 'Editorial Serif M', value: 'style:editorial' },
      { label: 'Lotus Arch M', value: 'style:lotus' },
      { label: 'Architectural M', value: 'style:architectural' },
    ],
  },
  {
    label: 'Lockup Layout',
    children: [
      { label: 'Vertical Stack', value: 'lockup:vertical' },
      { label: 'Horizontal Banner', value: 'lockup:horizontal' },
      { label: 'Icon Mark Only', value: 'lockup:icon' },
    ],
  },
];

const BENTO_ITEMS: MagicBentoItem[] = [
  {
    id: 'package',
    label: 'Logopack Delivery Tree',
    title: '01_Primary_Logo • 02_Logo_Mark • 03_Favicon_and_App_Icons',
    description: 'Tight-cropped SVG, 4 PNG/WEBP tiers (512–4096px), 14 contrast JPGs (+0.1X pad), CMYK EPS/PDF, and 16-page Malars_Logo_Guide.pdf.',
    colSpan: 2,
  },
  {
    id: 'clearspace',
    label: 'Clear Space Rule',
    title: '0.1X Exclusion Zone',
    description: 'Keep at least 10% of the logo width (0.1X) clear on every side. Minimum size: 120px digital / 30mm print.',
  },
  {
    id: 'palette',
    label: 'HEX • RGB • CMYK',
    title: 'Maroon • Ivory • Gold',
    description: 'Maroon #4A0E17 (CMYK 0,81,69,71) • Ivory #FAF6F0 (CMYK 0,2,4,2) • Gold #D4AF37 (CMYK 0,17,74,17).',
  },
  {
    id: 'guardrails',
    label: 'Integrity & Applications',
    title: 'Zero Distortion • 5 Atelier Collateral Sets',
    description: 'Never stretch, rotate, glow, or recolor. Approved mockups: Tote Bags, Drinkware, Business Cards, Folders & Apparel.',
    colSpan: 2,
  },
];

const CAROUSEL_ITEMS: CarouselItem[] = [
  {
    id: 'c1',
    title: '01_Primary_Logo — Original Dark & Light',
    description: 'SVG + 4 resolution tiers (01_Small 512 .. 04_Extra_Large 4096) + 14 contrast-safe 0.1X-padded JPGs.',
  },
  {
    id: 'c2',
    title: '02_Logo_Mark — Standalone Butterfly Crest',
    description: 'Isolated symbol without wordmark in RGB (SVG/PNG/JPG/WEBP) and CMYK (EPS/PDF).',
  },
  {
    id: 'c3',
    title: '03_Favicon_and_App_Icons — Web Icon Kit',
    description: 'favicon.ico (16/32/48), favicon-96.png, favicon.svg, apple-touch-icon.png (180), icon-1024.png & setup.html.',
  },
];

const CMYK_SPECS: Partial<Record<ThemeKey, string>> = {
  maroon: 'CMYK 0, 81, 69, 71 • RGB 74, 14, 23',
  ivory: 'CMYK 0, 2, 4, 2 • RGB 250, 246, 240',
  noir: 'CMYK 0, 20, 15, 92 • RGB 20, 16, 17',
};

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [theme, setTheme] = useState<ThemeKey>(state.theme);
  const [mStyle, setMStyle] = useState<EmblemStyle>(state.mStyle);
  const [lockup, setLockup] = useState<LockupMode>(state.lockup);
  const [motion, setMotion] = useState<MotionPreset>(state.motion);
  const [durationSec, setDurationSec] = useState<number>(4.8);
  const [autoLoop, setAutoLoop] = useState<boolean>(false);
  const [showClearSpace, setShowClearSpace] = useState<boolean>(false);
  const durationRef = useRef<number>(4.8);

  // Sync React state -> shared engine state
  useEffect(() => {
    state.theme = theme;
    state.mStyle = mStyle;
    state.lockup = lockup;
    state.motion = motion;
    durationRef.current = durationSec;
  }, [theme, mStyle, lockup, motion, durationSec]);

  const replay = () => {
    state.animStart = performance.now();
  };

  // Live 60fps Retina Canvas animation loop
  useEffect(() => {
    if (activeTab !== 0 || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = setupRetinaCanvas(canvas, LOGICAL_SIZE, LOGICAL_SIZE);
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - state.animStart;
      const durMs = durationRef.current * 1000;
      let progress = clamp01(elapsed / durMs);
      if (autoLoop && elapsed > durMs + 900) {
        state.animStart = now;
        progress = 0;
      }
      renderBrandScene(ctx, {
        themeKey: state.theme,
        lockup: state.lockup,
        motion: state.motion,
        progress,
        elapsedMs: elapsed,
        drawBg: state.theme !== 'transparent',
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, autoLoop]);

  const themeItems: AnimatedListEntry[] = (Object.keys(THEMES) as ThemeKey[]).map((key) => ({
    id: key,
    title: THEMES[key].name,
    description: `Ink: ${THEMES[key].ink} • Gold: ${THEMES[key].gold}${CMYK_SPECS[key] ? ` • ${CMYK_SPECS[key]}` : ''}`,
    meta: THEMES[key].bg || 'Alpha',
  }));

  const handleBranchSelect = (val: string) => {
    if (val.startsWith('style:')) {
      setMStyle(val.replace('style:', '') as EmblemStyle);
      replay();
    } else if (val.startsWith('lockup:')) {
      setLockup(val.replace('lockup:', '') as LockupMode);
      replay();
    }
  };

  return (
    <div className="studio-shell">
      {/* Top Bar with SpecularButton CTAs */}
      <header className="studio-topbar">
        <div className="brand-id">
          <div className="brand-badge">M</div>
          <div>
            <div className="brand-title">MALAR&apos;S MAKEOVER STUDIO</div>
            <div className="brand-sub">REACT BITS • BRAND IDENTITY STUDIO</div>
          </div>
        </div>

        <div className="topbar-actions">
          <SpecularButton size="sm" tint="#d4af37" tintOpacity={0.18} onClick={replay}>
            Replay
          </SpecularButton>
          <SpecularButton size="sm" tint="#d4af37" tintOpacity={0.14} onClick={exportSvg}>
            SVG
          </SpecularButton>
          <SpecularButton size="sm" tint="#d4af37" tintOpacity={0.14} onClick={() => exportPng(2048, false)}>
            PNG
          </SpecularButton>
          <SpecularButton size="sm" tint="#d4af37" tintOpacity={0.14} onClick={() => exportRaster('jpeg', 2048)}>
            JPG
          </SpecularButton>
          <SpecularButton size="sm" tint="#d4af37" tintOpacity={0.14} onClick={() => exportRaster('webp', 2048)}>
            WEBP
          </SpecularButton>
          <SpecularButton size="sm" tint="#d4af37" tintOpacity={0.14} onClick={() => exportPng(1080, true)}>
            DP (1:1)
          </SpecularButton>
          <SpecularButton size="sm" tint="#f4db84" tintOpacity={0.28} onClick={exportHdReelVideo}>
            Reel Video
          </SpecularButton>
        </div>
      </header>

      <div className="studio-body">
        {/* Left Navigation: LineSidebar + BranchedMenu */}
        <aside className="sidebar-rail">
          <div>
            <div className="rail-heading">Workspace</div>
            <LineSidebar
              items={NAV_ITEMS}
              defaultActive={activeTab}
              accentColor="#D4AF37"
              textColor="#FAF6F0"
              markerColor="#F4DB84"
              onItemClick={(idx) => setActiveTab(idx)}
            />
          </div>

          <div>
            <div className="rail-heading">Quick Switch</div>
            <BranchedMenu
              items={BRANCH_ITEMS}
              defaultOpen={[0, 1]}
              defaultActive={`style:${mStyle}`}
              color="#FAF6F0"
              accentColor="#D4AF37"
              lineColor="rgba(212, 175, 55, 0.35)"
              width={190}
              onSelect={handleBranchSelect}
            />
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-workspace">
          {activeTab === 0 && (
            <div className="studio-stage-grid">
              <div>
                <div
                  className="stage-card"
                  onClick={replay}
                  style={{ backgroundColor: THEMES[theme].bg || '#EFECE6' }}
                  title="Tap stage to replay"
                >
                  <canvas ref={canvasRef} id="studioCanvas" />
                  {showClearSpace && (
                    <div className="clearspace-overlay" aria-hidden="true">
                      <span className="cs-tag top">0.1X</span>
                      <span className="cs-tag bottom">0.1X</span>
                      <span className="cs-tag left">0.1X</span>
                      <span className="cs-tag right">0.1X</span>
                    </div>
                  )}
                </div>
                <div style={{ textAlign: 'center', marginTop: 10, fontSize: 10, letterSpacing: '0.14em', color: 'rgba(250,246,240,0.65)' }}>
                  {MOTION_LABELS[motion]} • TAP STAGE TO REPLAY
                </div>
              </div>

              <div className="controls-panel">
                <div>
                  <div className="ctrl-label">Color Theme ({THEMES[theme].name})</div>
                  <div className="swatch-row">
                    {(Object.keys(THEMES) as ThemeKey[]).map((key) => (
                      <button
                        key={key}
                        className={`theme-swatch ${theme === key ? 'active' : ''}`}
                        style={{
                          background:
                            THEMES[key].bg ||
                            'linear-gradient(45deg, #ccc 25%, #fff 25%, #fff 75%, #ccc 75%)',
                        }}
                        title={THEMES[key].name}
                        onClick={() => setTheme(key)}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <div className="ctrl-label">Motion Choreography (GlideSelect)</div>
                  <GlideSelect
                    options={MOTION_OPTIONS}
                    value={motion}
                    accentColor="#D4AF37"
                    surfaceColor="#1F080D"
                    highlightColor="rgba(212, 175, 55, 0.18)"
                    textColor="#FAF6F0"
                    onChange={(val) => {
                      setMotion(val as MotionPreset);
                      replay();
                    }}
                  />
                </div>

                <div className="ctrl-row">
                  <div>
                    <div className="ctrl-label">Reveal Speed (ScrubField)</div>
                    <ScrubField
                      label="Duration"
                      suffix="s"
                      value={durationSec}
                      min={1.5}
                      max={6.5}
                      step={0.1}
                      accent="#D4AF37"
                      onChange={(v) => setDurationSec(Number(v.toFixed(1)))}
                    />
                  </div>

                  <div>
                    <div className="ctrl-label">Auto-Loop (SquishSwitch)</div>
                    <SquishSwitch
                      checked={autoLoop}
                      onChange={setAutoLoop}
                      label="Loop Reveal"
                      trackColor="rgba(255,255,255,0.12)"
                      trackOnColor="#D4AF37"
                      thumbColor="#FAF6F0"
                      thumbOnColor="#140508"
                    />
                  </div>

                  <div>
                    <div className="ctrl-label">Guidelines Grid</div>
                    <SquishSwitch
                      checked={showClearSpace}
                      onChange={setShowClearSpace}
                      label="0.1X Clear Space"
                      trackColor="rgba(255,255,255,0.12)"
                      trackOnColor="#D4AF37"
                      thumbColor="#FAF6F0"
                      thumbOnColor="#140508"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 1 && (
            <>
              <div>
                <h2 className="section-title">Brand Architecture (MagicBento &amp; PixelCard)</h2>
                <p className="section-sub">Interactive spotlight bento grid and shimmer cards for your emblem variants.</p>
              </div>
              <MagicBento
                items={BENTO_ITEMS}
                theme="dark"
                glowColor="212, 175, 55"
                enableSpotlight
                enableBorderGlow
                enableStars
              />
              <div className="pixel-grid">
                {(['crest', 'editorial', 'lotus'] as EmblemStyle[]).map((styleKey) => (
                  <div
                    key={styleKey}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      setMStyle(styleKey);
                      setActiveTab(0);
                      replay();
                    }}
                  >
                    <PixelCard
                      variant="yellow"
                      colors="#D4AF37,#F4DB84,#FAF6F0"
                    >
                      <div className="pixel-card-inner">
                        <div className="pixel-card-title">
                          {styleKey === 'crest'
                            ? 'Butterfly Crest'
                            : styleKey === 'editorial'
                            ? 'Editorial Serif M'
                            : 'Lotus Arch M'}
                        </div>
                        <div className="pixel-card-desc">Click to activate in Visual Studio</div>
                      </div>
                    </PixelCard>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeTab === 2 && (
            <>
              <div>
                <h2 className="section-title">Responsive Lockup Showcase (Carousel)</h2>
                <p className="section-sub">Drag or step through your primary lockup orientations.</p>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0' }}>
                <Carousel
                  items={CAROUSEL_ITEMS}
                  baseWidth={540}
                  autoplay
                  autoplayDelay={3200}
                  loop
                  theme="dark"
                />
              </div>
            </>
          )}

          {activeTab === 3 && (
            <>
              <div>
                <h2 className="section-title">Brand Themes &amp; Palettes (AnimatedList)</h2>
                <p className="section-sub">Select any palette below to apply it live to your studio stage.</p>
              </div>
              <AnimatedList
                items={themeItems}
                initialSelectedIndex={(Object.keys(THEMES) as ThemeKey[]).indexOf(theme)}
                onItemSelect={(item) => {
                  const entry = item as AnimatedListEntry;
                  setTheme(entry.id as ThemeKey);
                  setActiveTab(0);
                  replay();
                }}
              />
            </>
          )}
        </main>
      </div>

      {/* Hidden elements expected by exporters.ts HD Reel overlay */}
      <div id="renderOverlay" className="render-overlay" style={{ display: 'none' }}>
        <div id="renderSubtitle" />
        <div id="renderBarFill" />
        <div id="renderPercent" />
      </div>
    </div>
  );
}

export default App;
