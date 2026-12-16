import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { WHATSAPP_NUMBER, type LookbookItem } from '../data/studioData';

interface LookbookLightboxProps {
  items: LookbookItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
  onRequestLook?: (preset: string, look?: LookbookItem) => void;
  consultationSectionId?: string;
}

const SWIPE_THRESHOLD_PX = 45;

export function LookbookLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
  onRequestLook,
  consultationSectionId = 'consultation',
}: LookbookLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 24 });
  const [hasSwiped, setHasSwiped] = useState(false);

  const isOpen = activeIndex !== null && Boolean(items[activeIndex]);
  const activeLook = isOpen ? items[activeIndex!] : null;

  useEffect(() => {
    setIsZoomed(false);
    setZoomOrigin({ x: 50, y: 24 });
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setHasSwiped(false);
    const timer = window.setTimeout(() => {
      setHasSwiped(true);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        setHasSwiped(true);
        onNavigate((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        setHasSwiped(true);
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

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleStageTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    didSwipeRef.current = false;
  };

  const handleStageTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || activeIndex === null || items.length <= 1) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      setHasSwiped(true);
      if (dx < 0) {
        onNavigate((activeIndex + 1) % items.length);
      } else {
        onNavigate((activeIndex - 1 + items.length) % items.length);
      }
    }
  };

  const handleRequestClick = (look: LookbookItem) => {
    onClose();
    if (onRequestLook) {
      onRequestLook(look.preset, look);
      return;
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('malars:select-look', {
          detail: {
            preset: look.preset,
            lookId: look.id,
            title: look.title,
            bookingPreset: look.bookingPreset,
          },
        })
      );
    }

    if (typeof document !== 'undefined') {
      const targetEl = document.getElementById(consultationSectionId);
      if (targetEl) {
        const reduceMotion =
          typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        targetEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        return;
      }
    }

    if (typeof window !== 'undefined') {
      const message = `Hello Malar's Makeover Studio, I would like to book "${look.preset}" from your lookbook.`;
      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  return (
    <AnimatePresence>
      {activeLook && activeIndex !== null && (
        <motion.div
          key="lookbook-inspection-backdrop"
          className="lookbook-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className="lookbook-lightbox-shell" ref={panelRef}>
            {items.length > 1 && (
              <button
                type="button"
                className="lookbook-lightbox-arrow lookbook-lightbox-arrow--side"
                aria-label="Previous look"
                onClick={(e) => {
                  e.stopPropagation();
                  setHasSwiped(true);
                  onNavigate((activeIndex - 1 + items.length) % items.length);
                }}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
            )}

            <motion.div
              key={activeLook.id}
              className="lookbook-lightbox-modal"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.14 } }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="lookbook-lightbox-topbar">
                <div className="lookbook-lightbox-meta">
                  <span className="lookbook-lightbox-badge">{activeLook.tag}</span>
                  <span className="lookbook-lightbox-counter">
                    {activeIndex + 1} / {items.length}
                  </span>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  className="lookbook-lightbox-close"
                  aria-label="Close lookbook inspection"
                  onClick={onClose}
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>

              <h3 id="lightbox-title" className="lookbook-lightbox-title">
                {activeLook.title}
              </h3>
              <p className="lookbook-lightbox-caption">{activeLook.caption}</p>

              <div
                className={`lookbook-lightbox-stage${isZoomed ? ' is-zoomed' : ''}`}
                onClick={() => {
                  if (didSwipeRef.current) {
                    didSwipeRef.current = false;
                    return;
                  }
                  setIsZoomed((prev) => !prev);
                }}
                onMouseMove={handleStageMouseMove}
                onTouchStart={handleStageTouchStart}
                onTouchEnd={handleStageTouchEnd}
              >
                <img
                  src={activeLook.image}
                  alt={activeLook.title}
                  width={activeLook.width}
                  height={activeLook.height}
                  style={{
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  }}
                />
                {items.length > 1 && (
                  <span
                    className={`lookbook-lightbox-swipe-pill${hasSwiped ? ' is-hidden' : ''}`}
                    aria-hidden="true"
                  >
                    Swipe to browse looks
                  </span>
                )}
                <button
                  type="button"
                  className="lookbook-lightbox-zoom-pill"
                  aria-pressed={isZoomed}
                  aria-label={isZoomed ? 'Reset image zoom' : 'Zoom in to inspect detail'}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsZoomed((prev) => !prev);
                  }}
                >
                  {isZoomed ? (
                    <>
                      <ZoomOut size={13} aria-hidden="true" />
                      <span>Reset zoom</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn size={13} aria-hidden="true" />
                      <span>Click to zoom</span>
                    </>
                  )}
                </button>
              </div>

              <p className="lookbook-lightbox-details">{activeLook.details}</p>

              <div className="lookbook-lightbox-tags" aria-label="In this look">
                <span className="lookbook-lightbox-tags__label">In This Look</span>
                <div className="lookbook-lightbox-tags__list">
                  {activeLook.inThisLook.map((tag) => (
                    <span key={tag} className="lookbook-lightbox-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lookbook-lightbox-footer">
                <a
                  className="lookbook-lightbox-ig"
                  href={activeLook.igUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Instagram size={15} aria-hidden="true" />
                  <span>View on Instagram</span>
                </a>

                <button
                  type="button"
                  className="lookbook-lightbox-cta"
                  onClick={() => handleRequestClick(activeLook)}
                >
                  <span>Request this look</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            </motion.div>

            {items.length > 1 && (
              <button
                type="button"
                className="lookbook-lightbox-arrow lookbook-lightbox-arrow--side"
                aria-label="Next look"
                onClick={(e) => {
                  e.stopPropagation();
                  setHasSwiped(true);
                  onNavigate((activeIndex + 1) % items.length);
                }}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            )}

            {items.length > 1 && (
              <div className="lookbook-lightbox-mobile-nav">
                <button
                  type="button"
                  className="lookbook-lightbox-arrow"
                  aria-label="Previous look"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHasSwiped(true);
                    onNavigate((activeIndex - 1 + items.length) % items.length);
                  }}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <span className="lookbook-lightbox-counter">
                  {activeIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  className="lookbook-lightbox-arrow"
                  aria-label="Next look"
                  onClick={(e) => {
                    e.stopPropagation();
                    setHasSwiped(true);
                    onNavigate((activeIndex + 1) % items.length);
                  }}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
