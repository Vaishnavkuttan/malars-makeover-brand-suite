import React, { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Monitor, Moon, Sun } from 'lucide-react';

export type ThemeSelection = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type WipeDirection = 'ttb' | 'btt' | 'ltr' | 'rtl';

const STORAGE_KEY = 'malars-studio-theme';
const THEME_CYCLE: ThemeSelection[] = ['light', 'dark', 'system'];

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readStoredTheme(): ThemeSelection {
  if (typeof window === 'undefined') return 'light';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // Ignore storage access restrictions
  }
  return 'light';
}

function resolveTheme(selection: ThemeSelection): ResolvedTheme {
  return selection === 'system' ? getSystemTheme() : selection;
}

function applyThemeToDom(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', resolved === 'dark' ? '#160408' : '#4A0E17');
  }
}

function getClipKeyframes(direction: WipeDirection): [string, string] {
  switch (direction) {
    case 'btt':
      return ['inset(100% 0 0 0)', 'inset(0 0 0 0)'];
    case 'ltr':
      return ['inset(0 100% 0 0)', 'inset(0 0 0 0)'];
    case 'rtl':
      return ['inset(0 0 0 100%)', 'inset(0 0 0 0)'];
    case 'ttb':
    default:
      return ['inset(0 0 100% 0)', 'inset(0 0 0 0)'];
  }
}

export function useStudioTheme() {
  const [theme, setThemeState] = useState<ThemeSelection>(() => readStoredTheme());
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(readStoredTheme())
  );

  useEffect(() => {
    const resolved = resolveTheme(theme);
    setResolvedTheme(resolved);
    applyThemeToDom(resolved);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const next = mql.matches ? 'dark' : 'light';
      setResolvedTheme(next);
      applyThemeToDom(next);
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, [theme]);

  const setThemeWithTransition = useCallback(
    (next: ThemeSelection, direction: WipeDirection = 'ttb') => {
      const nextResolved = resolveTheme(next);
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };
      const reduceMotion =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      const shouldWipe =
        !reduceMotion &&
        typeof doc.startViewTransition === 'function' &&
        nextResolved !== resolvedTheme;

      const commit = () => {
        setThemeState(next);
        setResolvedTheme(nextResolved);
        applyThemeToDom(nextResolved);
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
          // Ignore storage errors
        }
      };

      if (!shouldWipe) {
        commit();
        return;
      }

      const transition = doc.startViewTransition!(() => {
        flushSync(commit);
      });

      transition.ready
        .then(() => {
          const [fromClip, toClip] = getClipKeyframes(direction);
          document.documentElement.animate(
            { clipPath: [fromClip, toClip] },
            {
              duration: 560,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {
          // Graceful fallback if transition was skipped
        });
    },
    [resolvedTheme]
  );

  return {
    theme,
    resolvedTheme,
    setTheme: setThemeWithTransition,
  };
}

interface ThemeTogglerButtonProps {
  theme: ThemeSelection;
  resolvedTheme: ResolvedTheme;
  onSelectTheme: (next: ThemeSelection, direction?: WipeDirection) => void;
  direction?: WipeDirection;
  className?: string;
}

const MODE_LABELS: Record<ThemeSelection, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export function ThemeTogglerButton({
  theme,
  resolvedTheme,
  onSelectTheme,
  direction = 'ttb',
  className = '',
}: ThemeTogglerButtonProps) {
  const nextIndex = (THEME_CYCLE.indexOf(theme) + 1) % THEME_CYCLE.length;
  const nextTheme = THEME_CYCLE[nextIndex];

  const handleClick = () => {
    onSelectTheme(nextTheme, direction);
  };

  const label = `Theme: ${MODE_LABELS[theme]}${
    theme === 'system' ? ` (${MODE_LABELS[resolvedTheme]})` : ''
  }. Switch to ${MODE_LABELS[nextTheme]} mode`;

  return (
    <button
      type="button"
      className={`theme-toggler-btn${className ? ` ${className}` : ''}`}
      onClick={handleClick}
      aria-label={label}
      title={`Theme: ${MODE_LABELS[theme]} — click for ${MODE_LABELS[nextTheme]}`}
      data-theme-mode={theme}
    >
      <span className="theme-toggler-btn__icon-slot" aria-hidden="true">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={theme}
            className="theme-toggler-btn__icon"
            initial={{ opacity: 0, y: -8, rotate: -30, scale: 0.78 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, rotate: 30, scale: 0.78 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28, mass: 0.7 }}
          >
            {theme === 'light' ? (
              <Sun size={16} strokeWidth={2.1} />
            ) : theme === 'dark' ? (
              <Moon size={16} strokeWidth={2.1} />
            ) : (
              <Monitor size={16} strokeWidth={2.1} />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="theme-toggler-btn__label">{MODE_LABELS[theme]}</span>
    </button>
  );
}
