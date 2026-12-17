import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText as GSAPSplitText } from 'gsap/SplitText';

gsap.registerPlugin(GSAPSplitText);

export interface SplitTextProps {
  text: string;
  id?: string;
  className?: string;
  tag?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';
  delay?: number;
  duration?: number;
  ease?: string;
  splitType?: 'chars' | 'words' | 'lines';
  from?: gsap.TweenVars;
  to?: gsap.TweenVars;
  textAlign?: React.CSSProperties['textAlign'];
}

export function SplitText({
  text,
  id,
  className = '',
  tag = 'p',
  delay = 40,
  duration = 0.85,
  ease = 'power3.out',
  splitType = 'chars',
  from = { opacity: 0, y: 28 },
  to = { opacity: 1, y: 0 },
  textAlign = 'left',
}: SplitTextProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    let cancelled = false;
    let splitInstance: GSAPSplitText | null = null;
    let tween: gsap.core.Tween | null = null;

    const runSplit = async () => {
      try {
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Proceed even if font readiness check rejects
      }
      if (cancelled || !ref.current) return;

      splitInstance = new GSAPSplitText(ref.current, {
        type: splitType,
        smartWrap: true,
        autoSplit: false,
      });

      const targets =
        splitType === 'lines'
          ? splitInstance.lines
          : splitType === 'words'
            ? splitInstance.words
            : splitInstance.chars;

      if (!targets.length) return;

      tween = gsap.fromTo(
        targets,
        { ...from },
        {
          ...to,
          duration,
          ease,
          stagger: delay / 1000,
          clearProps: 'transform,opacity',
        }
      );
    };

    void runSplit();

    return () => {
      cancelled = true;
      tween?.kill();
      splitInstance?.revert();
    };
  }, [text, splitType, delay, duration, ease]);

  const Tag = tag as React.ElementType;

  return (
    <Tag
      ref={ref}
      id={id}
      className={className}
      style={{ textAlign }}
    >
      {text}
    </Tag>
  );
}

export default SplitText;
