import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Instagram,
  Sparkles,
} from 'lucide-react';
import { INSTAGRAM_URL, type LookbookItem } from '../data/studioData';

interface LookbookBookAlbumProps {
  looks: LookbookItem[];
  onOpenLightbox: (index: number, trigger: HTMLButtonElement) => void;
  onPreloadLightbox: () => void;
  onSelectPreset: (preset: string) => void;
}

type FlipDirection = 'next' | 'prev';

interface FlipState {
  fromSpread: number;
  toSpread: number;
  direction: FlipDirection;
}

const FLIP_DURATION_MS = 620;
const REDUCED_FLIP_MS = 140;

function padTwo(n: number): string {
  return String(n).padStart(2, '0');
}

function getPreferredReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function LookbookBookAlbum({
  looks,
  onOpenLightbox,
  onPreloadLightbox,
  onSelectPreset,
}: LookbookBookAlbumProps) {
  const [isSinglePage, setIsSinglePage] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(max-width: 859px)').matches;
  });
  const [currentSpread, setCurrentSpread] = useState(0);
  const [flipState, setFlipState] = useState<FlipState | null>(null);

  const flipTimerRef = useRef<number | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);

  const perSpread = isSinglePage ? 1 : 2;
  const totalSpreads = Math.max(1, Math.ceil(looks.length / perSpread));
  const safeSpread = Math.min(currentSpread, totalSpreads - 1);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(max-width: 859px)');
    const sync = () => setIsSinglePage(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  useEffect(() => {
    if (flipTimerRef.current !== null) {
      window.clearTimeout(flipTimerRef.current);
      flipTimerRef.current = null;
    }
    setCurrentSpread(0);
    setFlipState(null);
  }, [looks]);

  useEffect(() => {
    setCurrentSpread((prev) => Math.min(prev, Math.max(0, totalSpreads - 1)));
    setFlipState(null);
  }, [totalSpreads]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const goToSpread = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(totalSpreads - 1, targetIdx));
      const activeIdx = flipState ? flipState.toSpread : safeSpread;
      if (clamped === activeIdx) return;

      if (flipTimerRef.current !== null) {
        window.clearTimeout(flipTimerRef.current);
        flipTimerRef.current = null;
      }

      const direction: FlipDirection = clamped > activeIdx ? 'next' : 'prev';
      const reduceMotion = getPreferredReducedMotion();

      if (reduceMotion) {
        setCurrentSpread(clamped);
        setFlipState(null);
        return;
      }

      const startIdx = flipState ? flipState.toSpread : safeSpread;
      setCurrentSpread(startIdx);
      setFlipState({ fromSpread: startIdx, toSpread: clamped, direction });

      flipTimerRef.current = window.setTimeout(() => {
        setCurrentSpread(clamped);
        setFlipState(null);
        flipTimerRef.current = null;
      }, FLIP_DURATION_MS);
    },
    [flipState, safeSpread, totalSpreads]
  );

  const activeDisplaySpread = flipState ? flipState.toSpread : safeSpread;
  const canGoPrev = activeDisplaySpread > 0;
  const canGoNext = activeDisplaySpread < totalSpreads - 1;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (canGoNext) goToSpread(activeDisplaySpread + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (canGoPrev) goToSpread(activeDisplaySpread - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSpread(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSpread(totalSpreads - 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipeStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      pointerId: e.pointerId,
    };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.pointerId !== e.pointerId) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < 42 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;

    if (dx < 0 && canGoNext) {
      goToSpread(activeDisplaySpread + 1);
    } else if (dx > 0 && canGoPrev) {
      goToSpread(activeDisplaySpread - 1);
    }
  };

  const handlePointerCancel = () => {
    swipeStartRef.current = null;
  };

  const getSpreadItems = useCallback(
    (spreadIdx: number): { left: LookbookItem | null; leftIdx: number; right: LookbookItem | null; rightIdx: number } => {
      if (isSinglePage) {
        const idx = spreadIdx;
        return {
          left: looks[idx] ?? null,
          leftIdx: idx,
          right: null,
          rightIdx: -1,
        };
      }
      const leftIdx = spreadIdx * 2;
      const rightIdx = leftIdx + 1;
      return {
        left: looks[leftIdx] ?? null,
        leftIdx,
        right: looks[rightIdx] ?? null,
        rightIdx,
      };
    },
    [isSinglePage, looks]
  );

  const renderLookPage = (
    look: LookbookItem | null,
    actualIndex: number,
    side: 'left' | 'right' | 'single',
    isDecorativeBack = false
  ) => {
    const pageNumber = actualIndex >= 0 ? padTwo(actualIndex + 1) : '';
    const sideClass = `book-page book-page--${side}`;

    if (!look) {
      return (
        <div className={`${sideClass} book-page--colophon`} aria-hidden={isDecorativeBack || undefined}>
          <div className="book-page__colophon-inner">
            <span className="book-page__colophon-icon" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <p className="book-page__chapter">Atelier Signature</p>
            <h3 className="book-page__colophon-title">Tailored to Your Silk &amp; Ceremony Light</h3>
            <p className="book-page__colophon-copy">
              Every bridal, engagement, and festive look is custom-blended for your undertone,
              jewellery, and saree drape—calmly timed for your ceremony.
            </p>
            {!isDecorativeBack && (
              <div className="book-page__colophon-actions">
                <button
                  type="button"
                  className="look-card__cta"
                  onClick={() => onSelectPreset('Bridal Muhurtham (Full Package)')}
                >
                  Book a consultation <ArrowUpRight size={14} aria-hidden="true" />
                </button>
                <a
                  className="look-card__ig-link"
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Instagram size={13} aria-hidden="true" />
                  <span>@malarsmakeover</span>
                </a>
              </div>
            )}
          </div>
          <span className="book-page__folio">Atelier Note</span>
        </div>
      );
    }

    return (
      <article className={sideClass} aria-hidden={isDecorativeBack || undefined}>
        <div className="book-page__media-wrap">
          <button
            type="button"
            className="look-card__media-btn book-page__media-btn book-album__media-btn"
            aria-label={`Inspect ${look.title} full size`}
            tabIndex={isDecorativeBack ? -1 : undefined}
            onMouseEnter={onPreloadLightbox}
            onFocus={onPreloadLightbox}
            onClick={(e) => onOpenLightbox(actualIndex, e.currentTarget)}
          >
            <img
              src={look.image}
              alt={look.title}
              width={look.width}
              height={look.height}
              style={{ objectPosition: look.objectPosition }}
              loading="lazy"
              decoding="async"
            />
            <span className="look-card__badge">{look.tag}</span>
            <span className="look-card__zoom-hint" aria-hidden="true">
              <Expand size={14} /> Inspect
            </span>
          </button>
        </div>

        <div className="book-page__content book-album__body">
          <div className="book-page__meta">
            <span className="book-page__chapter">{look.tag}</span>
            <span className="book-page__folio" aria-hidden="true">
              Plate {pageNumber}
            </span>
          </div>

          <div className="book-page__text">
            <h3>{look.title}</h3>
            <p>{look.caption}</p>
          </div>

          <div className="look-breakdown" aria-label="In this look">
            <span className="look-breakdown__label">In This Look</span>
            <ul className="look-breakdown__pills">
              {look.inThisLook.map((item) => (
                <li key={item} className="look-breakdown__pill">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="look-card__footer book-page__footer">
            <button
              type="button"
              className="look-card__cta"
              tabIndex={isDecorativeBack ? -1 : undefined}
              onClick={() => onSelectPreset(look.preset)}
            >
              Book this style <ArrowUpRight size={14} aria-hidden="true" />
            </button>
            <a
              className="look-card__ig-link"
              href={look.igUrl}
              target="_blank"
              rel="noreferrer"
              tabIndex={isDecorativeBack ? -1 : undefined}
            >
              <Instagram size={13} aria-hidden="true" />
              <span>Instagram</span>
            </a>
          </div>
        </div>
      </article>
    );
  };

  const spreadContent = useMemo(() => {
    if (!flipState) {
      const staticSpread = getSpreadItems(safeSpread);
      return {
        baseLeft: staticSpread.left,
        baseLeftIdx: staticSpread.leftIdx,
        baseRight: staticSpread.right,
        baseRightIdx: staticSpread.rightIdx,
        flipping: null as null | {
          direction: FlipDirection;
          frontLook: LookbookItem | null;
          frontIdx: number;
          backLook: LookbookItem | null;
          backIdx: number;
        },
      };
    }

    const from = getSpreadItems(flipState.fromSpread);
    const to = getSpreadItems(flipState.toSpread);

    if (isSinglePage) {
      return {
        baseLeft: to.left,
        baseLeftIdx: to.leftIdx,
        baseRight: null,
        baseRightIdx: -1,
        flipping: {
          direction: flipState.direction,
          frontLook: from.left,
          frontIdx: from.leftIdx,
          backLook: null,
          backIdx: -1,
        },
      };
    }

    if (flipState.direction === 'next') {
      return {
        baseLeft: from.left,
        baseLeftIdx: from.leftIdx,
        baseRight: to.right,
        baseRightIdx: to.rightIdx,
        flipping: {
          direction: 'next' as const,
          frontLook: from.right,
          frontIdx: from.rightIdx,
          backLook: to.left,
          backIdx: to.leftIdx,
        },
      };
    }

    return {
      baseLeft: to.left,
      baseLeftIdx: to.leftIdx,
      baseRight: from.right,
      baseRightIdx: from.rightIdx,
      flipping: {
        direction: 'prev' as const,
        frontLook: from.left,
        frontIdx: from.leftIdx,
        backLook: to.right,
        backIdx: to.rightIdx,
      },
    };
  }, [flipState, getSpreadItems, isSinglePage, safeSpread]);

  const counterLabel = isSinglePage
    ? `Page ${padTwo(activeDisplaySpread + 1)} / ${padTwo(totalSpreads)}`
    : `Spread ${padTwo(activeDisplaySpread + 1)} / ${padTwo(totalSpreads)}`;

  return (
    <div
      className={`book-album${isSinglePage ? ' is-single-page' : ''}`}
      role="region"
      aria-roledescription="bridal album"
      aria-label="Interactive bridal lookbook album"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="book-album__frame">
        <div
          className="book-album__stage"
          style={{ ['--book-flip-ms' as string]: `${FLIP_DURATION_MS || REDUCED_FLIP_MS}ms` }}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          {isSinglePage ? (
            <div className="book-album__single-shell">
              <div className="book-album__slot book-album__slot--single">
                {renderLookPage(spreadContent.baseLeft, spreadContent.baseLeftIdx, 'single')}
              </div>

              {spreadContent.flipping && (
                <div
                  key={`${flipState?.fromSpread}-${flipState?.toSpread}-${spreadContent.flipping.direction}`}
                  className={`book-flip-sheet book-flip-sheet--single book-flip-sheet--${spreadContent.flipping.direction}`}
                  aria-hidden="true"
                >
                  <div className="book-flip-sheet__face book-flip-sheet__face--front">
                    {renderLookPage(
                      spreadContent.flipping.frontLook,
                      spreadContent.flipping.frontIdx,
                      'single',
                      true
                    )}
                  </div>
                  <div className="book-flip-sheet__face book-flip-sheet__face--back book-flip-sheet__face--linen" />
                </div>
              )}
            </div>
          ) : (
            <div className="book-album__spread-shell">
              <div className="book-album__slot book-album__slot--left">
                {renderLookPage(spreadContent.baseLeft, spreadContent.baseLeftIdx, 'left')}
              </div>

              <div className="book-album__spine" aria-hidden="true">
                <span className="book-album__spine-thread" />
              </div>

              <div className="book-album__slot book-album__slot--right">
                {renderLookPage(spreadContent.baseRight, spreadContent.baseRightIdx, 'right')}
              </div>

              {spreadContent.flipping && (
                <div
                  key={`${flipState?.fromSpread}-${flipState?.toSpread}-${spreadContent.flipping.direction}`}
                  className={`book-flip-sheet book-flip-sheet--${spreadContent.flipping.direction}`}
                  aria-hidden="true"
                >
                  <div className="book-flip-sheet__face book-flip-sheet__face--front">
                    {renderLookPage(
                      spreadContent.flipping.frontLook,
                      spreadContent.flipping.frontIdx,
                      spreadContent.flipping.direction === 'next' ? 'right' : 'left',
                      true
                    )}
                  </div>
                  <div className="book-flip-sheet__face book-flip-sheet__face--back">
                    {renderLookPage(
                      spreadContent.flipping.backLook,
                      spreadContent.flipping.backIdx,
                      spreadContent.flipping.direction === 'next' ? 'left' : 'right',
                      true
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="book-album__controls">
        <button
          type="button"
          className="book-album__nav-btn"
          disabled={!canGoPrev}
          aria-label={isSinglePage ? 'Previous page' : 'Previous spread'}
          onClick={() => goToSpread(activeDisplaySpread - 1)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Previous</span>
        </button>

        <div className="book-album__status">
          <span className="book-album__counter" aria-live="polite">
            {counterLabel}
          </span>
          <div className="book-album__dots" role="group" aria-label={isSinglePage ? 'Choose page' : 'Choose spread'}>
            {Array.from({ length: totalSpreads }, (_, idx) => {
              const isActive = idx === activeDisplaySpread;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`book-album__dot${isActive ? ' is-active' : ''}`}
                  aria-label={isSinglePage ? `Go to page ${idx + 1}` : `Go to spread ${idx + 1}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => goToSpread(idx)}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          className="book-album__nav-btn"
          disabled={!canGoNext}
          aria-label={isSinglePage ? 'Next page' : 'Next spread'}
          onClick={() => goToSpread(activeDisplaySpread + 1)}
        >
          <span>Next</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
