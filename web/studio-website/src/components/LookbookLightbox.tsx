import React, { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Instagram, X } from 'lucide-react';
import type { LookbookItem } from '../data/studioData';

interface LookbookLightboxProps {
  items: LookbookItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
  onRequestLook: (preset: string) => void;
}

export function LookbookLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
  onRequestLook,
}: LookbookLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const isOpen = activeIndex !== null && Boolean(items[activeIndex]);
  const activeLook = isOpen ? items[activeIndex!] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, activeIndex, items.length, onClose, onNavigate]);

  if (!activeLook || activeIndex === null) return null;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lightbox-panel" ref={panelRef}>
        <button
          ref={closeBtnRef}
          type="button"
          className="lightbox-close"
          aria-label="Close lookbook preview"
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="lightbox-media">
          <img
            src={activeLook.image}
            alt={activeLook.title}
            width={activeLook.width}
            height={activeLook.height}
          />

          {items.length > 1 && (
            <div className="lightbox-nav">
              <button
                type="button"
                className="lightbox-arrow"
                aria-label="Previous look"
                onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <span className="lightbox-counter">
                {activeIndex + 1} / {items.length}
              </span>
              <button
                type="button"
                className="lightbox-arrow"
                aria-label="Next look"
                onClick={() => onNavigate((activeIndex + 1) % items.length)}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="lightbox-body">
          <p className="lightbox-tag">{activeLook.tag}</p>
          <h3 id="lightbox-title">{activeLook.title}</h3>
          <p className="lightbox-caption">{activeLook.caption}</p>
          <p className="lightbox-details">{activeLook.details}</p>

          <div className="lightbox-actions">
            <button
              type="button"
              className="lightbox-primary-btn"
              onClick={() => {
                onClose();
                onRequestLook(activeLook.preset);
              }}
            >
              Request this look on WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <a
              className="lightbox-secondary-link"
              href={activeLook.igUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={15} aria-hidden="true" /> Open original post on Instagram
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
