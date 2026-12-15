import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Instagram, Move3d, X } from 'lucide-react';
import { CardBody, CardContainer, CardItem } from './aceternity/ThreeDCard';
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

  return (
    <AnimatePresence>
      {activeLook && activeIndex !== null && (
        <motion.div
          key="lookbook-3d-backdrop"
          className="lightbox-backdrop lightbox-backdrop--3d"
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
          <div className="lightbox-3d-shell" ref={panelRef}>
            {items.length > 1 && (
              <button
                type="button"
                className="lightbox-3d-side-arrow lightbox-3d-side-arrow--prev"
                aria-label="Previous look"
                onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
            )}

            <motion.div
              key={activeLook.id}
              className="lightbox-3d-card-wrap"
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
              transition={{ type: 'spring', stiffness: 400, damping: 30, mass: 0.85 }}
            >
              <CardContainer>
                <CardBody className="lightbox-3d-card">
                  <div className="lightbox-3d-card__topbar">
                    <CardItem translateZ={30} className="lightbox-3d-card__tag-wrap">
                      <span className="lightbox-3d-card__tag">{activeLook.tag}</span>
                      <span className="lightbox-3d-card__counter">
                        {activeIndex + 1} / {items.length}
                      </span>
                    </CardItem>

                    <button
                      ref={closeBtnRef}
                      type="button"
                      className="lightbox-3d-card__close"
                      aria-label="Close lookbook preview"
                      onClick={onClose}
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>

                  <CardItem as="h3" id="lightbox-title" translateZ={42} className="lightbox-3d-card__title">
                    {activeLook.title}
                  </CardItem>

                  <CardItem as="p" translateZ={26} className="lightbox-3d-card__caption">
                    {activeLook.caption}
                  </CardItem>

                  <CardItem translateZ={64} className="lightbox-3d-card__media">
                    <img
                      src={activeLook.image}
                      alt={activeLook.title}
                      width={activeLook.width}
                      height={activeLook.height}
                      style={{ objectPosition: activeLook.objectPosition }}
                    />
                    <span className="lightbox-3d-card__tilt-badge" aria-hidden="true">
                      <Move3d size={13} />
                      <span>3D Inspect</span>
                    </span>
                  </CardItem>

                  <CardItem as="p" translateZ={24} className="lightbox-3d-card__details">
                    {activeLook.details}
                  </CardItem>

                  <CardItem translateZ={28} className="look-breakdown look-breakdown--lightbox" aria-label="In this look">
                    <span className="look-breakdown__label">In This Look</span>
                    <ul className="look-breakdown__pills">
                      {activeLook.inThisLook.map((item) => (
                        <li key={item} className="look-breakdown__pill">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardItem>

                  <div className="lightbox-3d-card__footer">
                    <CardItem translateZ={34}>
                      <a
                        className="lightbox-3d-card__ig"
                        href={activeLook.igUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Instagram size={15} aria-hidden="true" />
                        <span>View on Instagram</span>
                      </a>
                    </CardItem>

                    <CardItem translateZ={44}>
                      <button
                        type="button"
                        className="lightbox-3d-card__cta"
                        onClick={() => {
                          onClose();
                          onRequestLook(activeLook.preset);
                        }}
                      >
                        <span>Request this look</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </button>
                    </CardItem>
                  </div>
                </CardBody>
              </CardContainer>
            </motion.div>

            {items.length > 1 && (
              <button
                type="button"
                className="lightbox-3d-side-arrow lightbox-3d-side-arrow--next"
                aria-label="Next look"
                onClick={() => onNavigate((activeIndex + 1) % items.length)}
              >
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            )}

            {items.length > 1 && (
              <div className="lightbox-3d-mobile-nav">
                <button
                  type="button"
                  className="lightbox-arrow"
                  aria-label="Previous look"
                  onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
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
