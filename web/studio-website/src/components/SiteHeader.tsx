import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import SpecularButton from './reactbits/SpecularButton/SpecularButton';
import { Highlight, HighlightItem } from './animate-ui/Highlight';
import {
  ThemeTogglerButton,
  type ResolvedTheme,
  type ThemeSelection,
  type WipeDirection,
} from './animate-ui/ThemeTogglerButton';
import markLightLogo from '../assets/malars-mark-light.svg';
import markDarkLogo from '../assets/malars-mark-dark.svg';
import { NAV_LINKS, PHONE_DISPLAY } from '../data/studioData';
import { BrandWordmarkName } from './BrandWordmarkName';

interface SiteHeaderProps {
  activeSection: string;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onNavigateSection: (id: string) => void;
  onBookClick: () => void;
  whatsappHref: string;
  theme: ThemeSelection;
  resolvedTheme: ResolvedTheme;
  onSelectTheme: (next: ThemeSelection, direction?: WipeDirection) => void;
}

export function SiteHeader({
  activeSection,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  onNavigateSection,
  onBookClick,
  whatsappHref,
  theme,
  resolvedTheme,
  onSelectTheme,
}: SiteHeaderProps) {
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseMenu();
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, onCloseMenu]);

  return (
    <header className="site-header">
      <a className="header-brand" href="#top" aria-label="Malar’s Makeover Studio home">
        <img
          className="header-mark"
          src={isDark ? markDarkLogo : markLightLogo}
          alt=""
          aria-hidden="true"
          width={34}
          height={28}
        />
        <span className="header-wordmark" translate="no">
          <span className="header-wordmark__name">
            <BrandWordmarkName />
          </span>
          <span className="header-wordmark__descriptor">Makeover · Studio</span>
        </span>
      </a>

      <nav
        className={`primary-nav${menuOpen ? ' is-open' : ''}`}
        id="main-navigation"
        aria-label="Primary"
      >
        <Highlight value={activeSection || null} hover className="primary-nav__highlight">
          {NAV_LINKS.map((item) => {
            const isCurrent = activeSection === item.id;
            return (
              <HighlightItem key={item.href} value={item.id} className="primary-nav__item">
                <a
                  href={item.href}
                  aria-current={isCurrent ? 'location' : undefined}
                  className={isCurrent ? 'is-active' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection(item.id);
                  }}
                >
                  {item.label}
                </a>
              </HighlightItem>
            );
          })}
        </Highlight>
        <a
          className="mobile-booking"
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          onClick={onCloseMenu}
        >
          WhatsApp {PHONE_DISPLAY} <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </nav>

      <div className="header-actions">
        <ThemeTogglerButton
          theme={theme}
          resolvedTheme={resolvedTheme}
          onSelectTheme={onSelectTheme}
          direction="ttb"
        />

        <div className="desktop-cta">
          <SpecularButton
            size="sm"
            tint={isDark ? '#d4af37' : '#4a0e17'}
            tintOpacity={0.95}
            textColor={isDark ? '#2b070c' : '#faf6f0'}
            lineColor={isDark ? '#faf6f0' : '#d4af37'}
            baseColor={isDark ? '#8a6a12' : '#785b0f'}
            onClick={onBookClick}
          >
            Book Consultation
          </SpecularButton>
        </div>

        <button
          ref={toggleBtnRef}
          type="button"
          aria-controls="main-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="menu-toggle"
          onClick={onToggleMenu}
        >
          {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>
    </header>
  );
}
