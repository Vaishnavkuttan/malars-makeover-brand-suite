import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import SpecularButton from './reactbits/SpecularButton/SpecularButton';
import markLightLogo from '../assets/malars-mark-light.svg';
import { NAV_LINKS, PHONE_DISPLAY } from '../data/studioData';

interface SiteHeaderProps {
  activeSection: string;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  onNavigateSection: (id: string) => void;
  onBookClick: () => void;
  whatsappHref: string;
}

export function SiteHeader({
  activeSection,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  onNavigateSection,
  onBookClick,
  whatsappHref,
}: SiteHeaderProps) {
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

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
          src={markLightLogo}
          alt=""
          aria-hidden="true"
          width={34}
          height={28}
        />
        <span className="header-wordmark" translate="no">
          <span className="header-wordmark__name">Malar’s</span>
          <span className="header-wordmark__descriptor">Makeover · Studio</span>
        </span>
      </a>

      <nav
        className={`primary-nav${menuOpen ? ' is-open' : ''}`}
        id="main-navigation"
        aria-label="Primary"
      >
        {NAV_LINKS.map((item) => {
          const isCurrent = activeSection === item.id;
          return (
            <a
              key={item.href}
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
          );
        })}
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
        <div className="desktop-cta">
          <SpecularButton size="sm" tint="#4a0e17" tintOpacity={0.94} onClick={onBookClick}>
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
