import React, { useCallback, useEffect, useRef, useState } from 'react';
import HTMLFlipBook, { type HTMLFlipBookRef } from 'react-pageflip';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { INSTAGRAM_URL, type LookbookItem } from '../data/studioData';
import './LookbookFlipAlbum.css';

interface LookbookBookAlbumProps {
  filterKey: string;
  looks: LookbookItem[];
  onOpenLightbox: (index: number, trigger: HTMLButtonElement) => void;
  onPreloadLightbox: () => void;
  onSelectPreset: (preset: string, look?: LookbookItem) => void;
}

interface PlateProps {
  look: LookbookItem;
  index: number;
  isLeftPage: boolean;
  isSinglePage: boolean;
  onZoom: (index: number, trigger: HTMLButtonElement) => void;
  onPreloadLightbox: () => void;
  onBookStyle: (preset: string, look: LookbookItem) => void;
}

interface ColophonProps {
  isSinglePage: boolean;
  onBookConsultation: () => void;
}

function padTwo(n: number): string {
  return String(n).padStart(2, '0');
}

function formatPlateLabel(look: LookbookItem, index: number): string {
  if (look.plateNumber) {
    return look.plateNumber.startsWith('Plate') ? look.plateNumber : `Plate ${look.plateNumber}`;
  }
  return `Plate ${padTwo(index + 1)}`;
}

function stopFlipDrag(e: React.SyntheticEvent) {
  e.stopPropagation();
}

/**
 * Mandatory React.forwardRef wrapper with data-density="soft" required by
 * StPageFlip (react-pageflip) to measure and curl pages cleanly.
 */
const LookbookPlate = React.forwardRef<HTMLDivElement, PlateProps>(
  ({ look, index, isLeftPage, isSinglePage, onZoom, onPreloadLightbox, onBookStyle }, ref) => {
    const pageClass = isSinglePage
      ? 'lookbook-plate lookbook-plate--single'
      : `lookbook-plate ${isLeftPage ? 'lookbook-plate--left' : 'lookbook-plate--right'}`;

    return (
      <div ref={ref} data-density="soft" className={pageClass}>
        <div className="lookbook-plate__top">
          <div className="lookbook-plate__arch">
            <img
              src={look.image}
              alt={look.title}
              width={look.width}
              height={look.height}
              className="lookbook-plate__img"
              draggable={false}
              loading="lazy"
              decoding="async"
            />

            <span className="lookbook-plate__badge">{look.tag}</span>

            <button
              type="button"
              className="lookbook-plate__zoom-btn"
              aria-label={`Inspect ${look.title} up close`}
              onMouseEnter={onPreloadLightbox}
              onFocus={onPreloadLightbox}
              onMouseDown={stopFlipDrag}
              onTouchStart={stopFlipDrag}
              onPointerDown={stopFlipDrag}
              onClick={(e) => {
                e.stopPropagation();
                onZoom(index, e.currentTarget);
              }}
            >
              <ZoomIn size={13} aria-hidden="true" />
              <span>Tap to Zoom</span>
            </button>
          </div>

          <div className="lookbook-plate__meta">
            <span className="lookbook-plate__category">{look.tag}</span>
            <span className="lookbook-plate__number">{formatPlateLabel(look, index)}</span>
          </div>

          <h3 className="lookbook-plate__title">{look.title}</h3>
          <p className="lookbook-plate__caption">{look.caption}</p>

          <div className="lookbook-plate__breakdown" aria-label="In this look">
            <span className="lookbook-plate__breakdown-label">In This Look</span>
            <ul
              className="lookbook-plate__pills"
              onMouseDown={stopFlipDrag}
              onTouchStart={stopFlipDrag}
              onPointerDown={stopFlipDrag}
            >
              {look.inThisLook.map((item) => (
                <li key={item} className="lookbook-plate__pill">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lookbook-plate__footer">
          <button
            type="button"
            className="lookbook-plate__cta"
            onMouseDown={stopFlipDrag}
            onTouchStart={stopFlipDrag}
            onPointerDown={stopFlipDrag}
            onClick={(e) => {
              e.stopPropagation();
              onBookStyle(look.preset, look);
            }}
          >
            <span>Book this style</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </button>

          <a
            href={look.igUrl}
            target="_blank"
            rel="noreferrer"
            className="lookbook-plate__ig"
            onMouseDown={stopFlipDrag}
            onTouchStart={stopFlipDrag}
            onPointerDown={stopFlipDrag}
            onClick={(e) => e.stopPropagation()}
          >
            <Instagram size={13} aria-hidden="true" />
            <span>Instagram</span>
          </a>
        </div>
      </div>
    );
  }
);

LookbookPlate.displayName = 'LookbookPlate';

const AtelierColophonPlate = React.forwardRef<HTMLDivElement, ColophonProps>(
  ({ isSinglePage, onBookConsultation }, ref) => (
    <div
      ref={ref}
      data-density="soft"
      className={`lookbook-plate lookbook-plate--colophon ${
        isSinglePage ? 'lookbook-plate--single' : 'lookbook-plate--right'
      }`}
    >
      <div className="lookbook-plate__meta">
        <span className="lookbook-plate__category">Atelier Signature</span>
        <span className="lookbook-plate__number">Atelier Note</span>
      </div>

      <div className="lookbook-plate__colophon-card">
        <span className="lookbook-plate__colophon-icon" aria-hidden="true">
          <Sparkles size={18} />
        </span>
        <h3 className="lookbook-plate__title">Tailored to Your Silk &amp; Ceremony Light</h3>
        <p className="lookbook-plate__colophon-copy">
          Every bridal, engagement, and reception look is custom-blended for your undertone,
          temple gold, and saree drape—calmly timed for your ceremony.
        </p>
      </div>

      <div className="lookbook-plate__footer">
        <button
          type="button"
          className="lookbook-plate__cta"
          onMouseDown={stopFlipDrag}
          onTouchStart={stopFlipDrag}
          onPointerDown={stopFlipDrag}
          onClick={(e) => {
            e.stopPropagation();
            onBookConsultation();
          }}
        >
          <span>Book a consultation</span>
          <ArrowUpRight size={13} aria-hidden="true" />
        </button>

        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noreferrer"
          className="lookbook-plate__ig"
          onMouseDown={stopFlipDrag}
          onTouchStart={stopFlipDrag}
          onPointerDown={stopFlipDrag}
          onClick={(e) => e.stopPropagation()}
        >
          <Instagram size={13} aria-hidden="true" />
          <span>@malarsmakeover</span>
        </a>
      </div>
    </div>
  )
);

AtelierColophonPlate.displayName = 'AtelierColophonPlate';

export function LookbookBookAlbum({
  filterKey,
  looks,
  onOpenLightbox,
  onPreloadLightbox,
  onSelectPreset,
}: LookbookBookAlbumProps) {
  const bookRef = useRef<HTMLFlipBookRef | null>(null);
  const albumRef = useRef<HTMLDivElement>(null);
  const looksKey = looks.map((l) => l.id).join('-');

  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [currentPage, setCurrentPage] = useState<number>(0);
  const [hasFlipped, setHasFlipped] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;

    const viewportMq = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobile(viewportMq.matches);
    syncViewport();

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPrefersReducedMotion(motionMq.matches);
    syncMotion();

    if (typeof viewportMq.addEventListener === 'function') {
      viewportMq.addEventListener('change', syncViewport);
      motionMq.addEventListener('change', syncMotion);
      return () => {
        viewportMq.removeEventListener('change', syncViewport);
        motionMq.removeEventListener('change', syncMotion);
      };
    }

    viewportMq.addListener(syncViewport);
    motionMq.addListener(syncMotion);
    return () => {
      viewportMq.removeListener(syncViewport);
      motionMq.removeListener(syncMotion);
    };
  }, []);

  useEffect(() => {
    setCurrentPage(0);
  }, [filterKey, isMobile, looksKey]);

  const totalSpreads = Math.max(1, isMobile ? looks.length : Math.ceil(looks.length / 2));
  const activeSpread = Math.min(
    totalSpreads,
    Math.max(1, isMobile ? currentPage + 1 : Math.floor(currentPage / 2) + 1)
  );
  const canGoPrev = activeSpread > 1;
  const canGoNext = activeSpread < totalSpreads;

  const handleFlip = useCallback((e: { data: number }) => {
    setCurrentPage(e.data);
    setHasFlipped(true);
  }, []);

  const goToSpread = useCallback(
    (spreadIndex: number) => {
      const clampedSpread = Math.max(0, Math.min(totalSpreads - 1, spreadIndex));
      const targetPage = isMobile ? clampedSpread : clampedSpread * 2;

      if (prefersReducedMotion) {
        setCurrentPage(targetPage);
        setHasFlipped(true);
        return;
      }

      bookRef.current?.pageFlip()?.flip(targetPage);
    },
    [isMobile, prefersReducedMotion, totalSpreads]
  );

  const flipPrev = useCallback(() => {
    if (!canGoPrev) return;
    if (prefersReducedMotion) {
      goToSpread(activeSpread - 2);
      return;
    }
    bookRef.current?.pageFlip()?.flipPrev();
  }, [activeSpread, canGoPrev, goToSpread, prefersReducedMotion]);

  const flipNext = useCallback(() => {
    if (!canGoNext) return;
    if (prefersReducedMotion) {
      goToSpread(activeSpread);
      return;
    }
    bookRef.current?.pageFlip()?.flipNext();
  }, [activeSpread, canGoNext, goToSpread, prefersReducedMotion]);

  useEffect(() => {
    const handleWindowKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        activeEl?.isContentEditable
      ) {
        return;
      }

      const albumEl = albumRef.current;
      if (!albumEl) return;
      const rect = albumEl.getBoundingClientRect();
      const isVisible = rect.bottom > 80 && rect.top < window.innerHeight - 80;
      const isFocusedInside = activeEl ? albumEl.contains(activeEl) : false;
      if (!isVisible && !isFocusedInside) return;

      if (e.key === 'ArrowRight' && canGoNext) {
        e.preventDefault();
        flipNext();
      } else if (e.key === 'ArrowLeft' && canGoPrev) {
        e.preventDefault();
        flipPrev();
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => window.removeEventListener('keydown', handleWindowKeyDown);
  }, [canGoNext, canGoPrev, flipNext, flipPrev]);

  const counterLabel = isMobile
    ? `PLATE ${padTwo(activeSpread)} / ${padTwo(totalSpreads)}`
    : `SPREAD ${padTwo(activeSpread)} / ${padTwo(totalSpreads)}`;

  const microHint = isMobile
    ? 'Swipe left or tap Next to turn the page'
    : 'Drag a page corner or tap Next to turn the page';

  const reducedStartIdx = isMobile ? activeSpread - 1 : (activeSpread - 1) * 2;
  const reducedLeftLook = looks[reducedStartIdx] ?? null;
  const reducedRightLook = isMobile ? null : (looks[reducedStartIdx + 1] ?? null);

  const flipPages: React.ReactElement[] = looks.map((look, index) => (
    <LookbookPlate
      key={look.id}
      look={look}
      index={index}
      isLeftPage={index % 2 === 0}
      isSinglePage={isMobile}
      onZoom={onOpenLightbox}
      onPreloadLightbox={onPreloadLightbox}
      onBookStyle={onSelectPreset}
    />
  ));

  if (!isMobile && looks.length % 2 === 1) {
    flipPages.push(
      <AtelierColophonPlate
        key="atelier-colophon"
        isSinglePage={false}
        onBookConsultation={() => onSelectPreset('Bridal Muhurtham (Full Package)')}
      />
    );
  }

  return (
    <div
      ref={albumRef}
      className="lookbook-flip-album"
      role="region"
      aria-roledescription="bridal lookbook"
      aria-label="Interactive bridal lookbook album"
      tabIndex={0}
    >
      <div className="lookbook-hardcover">
        {prefersReducedMotion ? (
          <div
            key={`${filterKey}-${activeSpread}-${isMobile ? 'm' : 'd'}`}
            className={`lookbook-reduced-spread${isMobile ? ' is-mobile' : ''}`}
          >
            {reducedLeftLook && (
              <LookbookPlate
                look={reducedLeftLook}
                index={reducedStartIdx}
                isLeftPage={!isMobile}
                isSinglePage={isMobile}
                onZoom={onOpenLightbox}
                onPreloadLightbox={onPreloadLightbox}
                onBookStyle={onSelectPreset}
              />
            )}
            {!isMobile &&
              (reducedRightLook ? (
                <LookbookPlate
                  look={reducedRightLook}
                  index={reducedStartIdx + 1}
                  isLeftPage={false}
                  isSinglePage={false}
                  onZoom={onOpenLightbox}
                  onPreloadLightbox={onPreloadLightbox}
                  onBookStyle={onSelectPreset}
                />
              ) : (
                <AtelierColophonPlate
                  isSinglePage={false}
                  onBookConsultation={() => onSelectPreset('Bridal Muhurtham (Full Package)')}
                />
              ))}
          </div>
        ) : (
          <HTMLFlipBook
            key={`${filterKey}-${isMobile ? 'mobile' : 'desktop'}-${looksKey}`}
            ref={bookRef}
            width={460}
            height={690}
            size="stretch"
            minWidth={290}
            maxWidth={540}
            minHeight={540}
            maxHeight={760}
            usePortrait={true}
            showCover={false}
            drawShadow={!prefersReducedMotion}
            maxShadowOpacity={0.45}
            flippingTime={prefersReducedMotion ? 250 : 850}
            showPageCorners={!prefersReducedMotion}
            mobileScrollSupport={true}
            onFlip={handleFlip}
            className="lookbook-flipbook"
          >
            {flipPages}
          </HTMLFlipBook>
        )}
      </div>

      <div className="lookbook-flip-controls">
        <button
          type="button"
          className="lookbook-flip-nav-btn"
          disabled={!canGoPrev}
          aria-label={isMobile ? 'Previous plate' : 'Previous spread'}
          onClick={flipPrev}
        >
          <ChevronLeft size={15} aria-hidden="true" />
          <span>Previous</span>
        </button>

        <div className="lookbook-flip-status">
          <span className="lookbook-flip-counter" aria-live="polite">
            {counterLabel}
          </span>

          <div
            className="lookbook-flip-dots"
            role="group"
            aria-label={isMobile ? 'Select plate' : 'Select spread'}
          >
            {Array.from({ length: totalSpreads }, (_, idx) => {
              const isActive = idx + 1 === activeSpread;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`lookbook-flip-dot${isActive ? ' is-active' : ''}`}
                  aria-label={isMobile ? `Go to plate ${idx + 1}` : `Go to spread ${idx + 1}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => goToSpread(idx)}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="lookbook-flip-nav-btn"
          disabled={!canGoNext}
          aria-label={isMobile ? 'Next plate' : 'Next spread'}
          onClick={flipNext}
        >
          <span>Next</span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      </div>

      <p className={`lookbook-flip-hint${hasFlipped ? ' is-hidden' : ''}`}>{microHint}</p>
    </div>
  );
}
