import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, BookOpen, Instagram, LayoutGrid, ZoomIn } from 'lucide-react';
import {
  INSTAGRAM_URL,
  LOOKBOOK_FILTERS,
  LOOKBOOK_ITEMS,
  WHATSAPP_NUMBER,
  type LookCategory,
  type LookbookItem,
} from '../data/studioData';
import { LookbookBookAlbum } from './LookbookBookAlbum';

const LazyLookbookLightbox = React.lazy(() =>
  import('./LookbookLightbox').then((m) => ({ default: m.LookbookLightbox }))
);

export interface LookbookSectionProps {
  looks?: LookbookItem[];
  onSelectPreset?: (preset: string) => void;
  consultationSectionId?: string;
}

const VALID_CATEGORIES = new Set<LookCategory>(LOOKBOOK_FILTERS.map((f) => f.key));

function readInitialFilter(): LookCategory {
  if (typeof window === 'undefined') return 'all';
  const param = new URLSearchParams(window.location.search).get('look') as LookCategory | null;
  return param && VALID_CATEGORIES.has(param) ? param : 'all';
}

export function LookbookSection({
  looks = LOOKBOOK_ITEMS,
  onSelectPreset,
  consultationSectionId = 'consultation',
}: LookbookSectionProps) {
  const [lookFilter, setLookFilter] = useState<LookCategory>(readInitialFilter);
  const [viewMode, setViewMode] = useState<'book' | 'grid'>('book');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [hasOpenedLightbox, setHasOpenedLightbox] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const preloadLightbox = () => {
    void import('./LookbookLightbox');
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (lookFilter === 'all') {
      url.searchParams.delete('look');
    } else {
      url.searchParams.set('look', lookFilter);
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, [lookFilter]);

  const filteredLooks = useMemo(
    () =>
      lookFilter === 'all' ? looks : looks.filter((item) => item.category === lookFilter),
    [lookFilter, looks]
  );

  const handleBookLook = useCallback(
    (preset: string, look?: LookbookItem) => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('malars:select-look', {
            detail: {
              preset,
              lookId: look?.id,
              title: look?.title,
              bookingPreset: look?.bookingPreset,
            },
          })
        );
      }

      if (onSelectPreset) {
        onSelectPreset(preset);
        return;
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
        const message = `Hello Malar's Makeover Studio, I would like to book "${preset}" from your lookbook.`;
        window.open(
          `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
          '_blank',
          'noopener,noreferrer'
        );
      }
    },
    [consultationSectionId, onSelectPreset]
  );

  const openLightbox = (index: number, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setHasOpenedLightbox(true);
    setLightboxIdx(index);
  };

  const closeLightbox = () => {
    setLightboxIdx(null);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return (
    <section className="lookbook-section" id="lookbook" aria-labelledby="lookbook-heading">
      <div className="content-shell">
        <div className="section-header-bar">
          <div className="section-heading">
            <p className="section-label">Real Brides &amp; Showcase</p>
            <h2 id="lookbook-heading">Crafted for silk, gold &amp; light.</h2>
            <p className="section-intro">
              Explore recent client work from{' '}
              <a className="inline-gold-link" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
                @malarsmakeover
              </a>
              —tap any portrait to inspect bridal finish, hairstyling, and saree pleating
              up close.
            </p>
          </div>

          <div className="filter-group">
            <div
              className="filter-pills lookbook-filter-pills"
              role="tablist"
              aria-label="Filter lookbook by specialty"
            >
              {LOOKBOOK_FILTERS.map(({ key, label }) => {
                const count =
                  key === 'all'
                    ? looks.length
                    : looks.filter((item) => item.category === key).length;
                const isActive = lookFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="lookbook-gallery"
                    className={`filter-pill${isActive ? ' is-active' : ''}`}
                    onClick={(e) => {
                      setLookFilter(key);
                      const reduceMotion =
                        typeof window !== 'undefined' &&
                        typeof window.matchMedia === 'function' &&
                        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                      e.currentTarget.scrollIntoView({
                        behavior: reduceMotion ? 'auto' : 'smooth',
                        block: 'nearest',
                        inline: 'center',
                      });
                    }}
                  >
                    {isActive && <span className="filter-pill__indicator" aria-hidden="true" />}
                    <span>{label}</span>
                    <span className="filter-pill__count">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="lookbook-view-toggle" role="group" aria-label="Lookbook view mode">
              <button
                type="button"
                className={`lookbook-view-btn${viewMode === 'book' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'book'}
                onClick={() => setViewMode('book')}
              >
                <BookOpen size={14} aria-hidden="true" />
                <span>Book</span>
              </button>
              <button
                type="button"
                className={`lookbook-view-btn${viewMode === 'grid' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'grid'}
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid size={14} aria-hidden="true" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        <div
          id="lookbook-gallery"
          className={viewMode === 'grid' && filteredLooks.length > 0 ? 'lookbook-grid' : 'lookbook-album-host'}
          aria-live="polite"
        >
          {filteredLooks.length === 0 ? (
            <div className="empty-state-box" role="status">
              <h3>No looks match this filter</h3>
              <p>Reset to view all recent bridal makeup, hairstyling, and draping portraits.</p>
              <button
                type="button"
                className="filter-pill is-active"
                onClick={() => setLookFilter('all')}
              >
                Show all looks
              </button>
            </div>
          ) : viewMode === 'book' ? (
            <LookbookBookAlbum
              filterKey={lookFilter}
              looks={filteredLooks}
              onOpenLightbox={openLightbox}
              onPreloadLightbox={preloadLightbox}
              onSelectPreset={handleBookLook}
            />
          ) : (
            filteredLooks.map((look, idx) => (
              <article className="look-card" key={look.id}>
                <button
                  type="button"
                  className="look-card__media-btn"
                  aria-label={`Inspect ${look.title} full size`}
                  onMouseEnter={preloadLightbox}
                  onFocus={preloadLightbox}
                  onClick={(e) => openLightbox(idx, e.currentTarget)}
                >
                  <img
                    src={look.image}
                    alt={look.title}
                    width={look.width}
                    height={look.height}
                    style={{ objectPosition: 'top' }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="look-card__badge">{look.tag}</span>
                  <span className="look-card__zoom-hint" aria-hidden="true">
                    <ZoomIn size={13} /> <span>Tap to Zoom</span>
                  </span>
                </button>

                <div className="look-card__body">
                  <div>
                    <div className="look-card__meta">
                      <span className="look-card__category">{look.tag}</span>
                      <span className="look-card__plate">
                        {look.plateNumber
                          ? look.plateNumber.startsWith('Plate')
                            ? look.plateNumber
                            : `Plate ${look.plateNumber}`
                          : `Plate ${String(idx + 1).padStart(2, '0')}`}
                      </span>
                    </div>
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

                  <div className="look-card__footer">
                    <button
                      type="button"
                      className="look-card__cta"
                      onClick={() => handleBookLook(look.preset, look)}
                    >
                      Book this style <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                    <a
                      className="look-card__ig-link"
                      href={look.igUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Instagram size={13} aria-hidden="true" />
                      <span>Instagram</span>
                    </a>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {hasOpenedLightbox && (
        <React.Suspense fallback={null}>
          <LazyLookbookLightbox
            items={filteredLooks}
            activeIndex={lightboxIdx}
            onClose={closeLightbox}
            onNavigate={setLightboxIdx}
            onRequestLook={handleBookLook}
            consultationSectionId={consultationSectionId}
          />
        </React.Suspense>
      )}
    </section>
  );
}

export const LookbookFlipSection = LookbookSection;
