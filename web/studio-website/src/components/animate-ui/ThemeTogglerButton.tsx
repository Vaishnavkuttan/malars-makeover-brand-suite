import React, { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Moon, Sun } from 'lucide-react';

export type ThemeSelection = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type WipeDirection = 'ttb' | 'btt' | 'ltr' | 'rtl';

const STORAGE_KEY = 'malars-studio-theme';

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
  const isDark = resolvedTheme === 'dark';
  const nextTheme: ThemeSelection = isDark ? 'light' : 'dark';

  const handleToggle = () => {
    onSelectTheme(nextTheme, direction);
  };

  const label = `Theme: ${MODE_LABELS[theme]}${
    theme === 'system' ? ` (${MODE_LABELS[resolvedTheme]})` : ''
  }. Switch to ${MODE_LABELS[nextTheme]} mode`;

  return (
    <label
      className={`theme-toggle-switch${className ? ` ${className}` : ''}`}
      title={`Switch to ${MODE_LABELS[nextTheme]} mode`}
      data-theme-mode={theme}
    >
      <input
        type="checkbox"
        className="theme-toggle-switch__input"
        checked={isDark}
        onChange={handleToggle}
        aria-label={label}
      />
      <span className="theme-toggle-switch__icon theme-toggle-switch__icon--light" aria-hidden="true">
        <Sun size={18} strokeWidth={2.1} />
      </span>
      <span className="theme-toggle-switch__icon theme-toggle-switch__icon--dark" aria-hidden="true">
        <Moon size={18} strokeWidth={2.1} />
      </span>
    </label>
  );
}
