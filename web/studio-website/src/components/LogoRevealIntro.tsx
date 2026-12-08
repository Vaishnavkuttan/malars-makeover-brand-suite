import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import SpecularButton from './reactbits/SpecularButton/SpecularButton';
import { renderBrandScene } from '../engine/motion-engine';
import { LOGICAL_SIZE } from '../engine/themes';

interface LogoRevealIntroProps {
  onEnter: () => void;
}

const REVEAL_DURATION_MS = 3000;

export function LogoRevealIntro({ onEnter }: LogoRevealIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [revealed, setRevealed] = useState(false);
  const [exiting, setExiting] = useState(false);
  const revealedRef = useRef(false);

  const handleEnter = () => {
    if (exiting) return;
    // Position the Hero section at the top immediately so the 520ms crossfade reveals Hero cleanly
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    setExiting(true);
    window.setTimeout(onEnter, 520);
  };

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setRevealed(true);
      return undefined;
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderScale = dpr * 1.6;
    canvas.width = Math.round(LOGICAL_SIZE * renderScale);
    canvas.height = Math.round(LOGICAL_SIZE * renderScale);

    let raf = 0;
    const start = performance.now();

    const drawFrame = (now: number) => {
      const elapsedMs = reduceMotion ? REVEAL_DURATION_MS : now - start;
      const progress = reduceMotion ? 1 : Math.min(1, elapsedMs / REVEAL_DURATION_MS);

      ctx.save();
      ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);
      ctx.clearRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);
      renderBrandScene(ctx, {
        themeKey: 'maroon',
        lockup: 'vertical',
        motion: 'grand',
        progress,
        elapsedMs,
        drawBg: false,
        skipBgFill: true,
      });
      ctx.restore();

      if (progress >= 0.86 && !revealedRef.current) {
        revealedRef.current = true;
        setRevealed(true);
      }

      if (!reduceMotion && progress < 1) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    // Wait briefly for Cinzel/Montserrat webfont metrics if available so brand typography renders crisply
    let cancelled = false;
    const kickOff = () => {
      if (cancelled) return;
      raf = requestAnimationFrame(drawFrame);
    };

    if (document.fonts?.ready) {
      Promise.race([document.fonts.ready, new Promise((res) => setTimeout(res, 450))]).then(kickOff);
    } else {
      kickOff();
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Enter' || e.key === ' ') && revealed) {
        e.preventDefault();
        handleEnter();
      } else if (e.key === 'Escape') {
        handleEnter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <div
      className={`intro-splash${exiting ? ' is-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Malar’s Makeover Studio welcome animation"
    >
      <button type="button" className="intro-skip-btn" onClick={handleEnter}>
        Skip intro
      </button>

      <div className="intro-stage">
        <canvas
          ref={canvasRef}
          className="intro-canvas"
          aria-label="Malar’s Makeover Studio animated emblem reveal"
        />

        <div className={`intro-cta-wrap${revealed ? ' is-visible' : ''}`}>
          <SpecularButton
            size="md"
            tint="#d4af37"
            tintOpacity={0.95}
            lineColor="#faf6f0"
            baseColor="#2b070c"
            onClick={handleEnter}
            disabled={!revealed}
          >
            Enter Studio <ArrowRight size={17} aria-hidden="true" />
          </SpecularButton>
          <p className="intro-hint">Bridal Makeup · Saree Draping · Chennai</p>
        </div>
      </div>
    </div>
  );
}
