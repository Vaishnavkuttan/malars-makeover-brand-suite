import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Expand, Instagram } from 'lucide-react';
import MagicBento from './reactbits/MagicBento/MagicBento';
import {
  BENTO_FEATURES,
  BRIDAL_TIMELINE,
  INSTAGRAM_URL,
  LOOKBOOK_FILTERS,
  LOOKBOOK_ITEMS,
  type LookCategory,
} from '../data/studioData';

const LazyLookbookLightbox = React.lazy(() =>
  import('./LookbookLightbox').then((m) => ({ default: m.LookbookLightbox }))
);

interface LookbookSectionProps {
  onSelectPreset: (preset: string) => void;
}

const VALID_CATEGORIES = new Set<LookCategory>(LOOKBOOK_FILTERS.map((f) => f.key));

function readInitialFilter(): LookCategory {
  if (typeof window === 'undefined') return 'all';
  const param = new URLSearchParams(window.location.search).get('look') as LookCategory | null;
  return param && VALID_CATEGORIES.has(param) ? param : 'all';
}

export function LookbookSection({ onSelectPreset }: LookbookSectionProps) {
  const [lookFilter, setLookFilter] = useState<LookCategory>(readInitialFilter);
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
      lookFilter === 'all'
        ? LOOKBOOK_ITEMS
        : LOOKBOOK_ITEMS.filter((item) => item.category === lookFilter),
    [lookFilter]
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
          <div className="section-heading section-heading--light">
            <p className="section-label section-label--gold">Real Brides &amp; Showcase</p>
            <h2 id="lookbook-heading">Crafted for silk, gold &amp; light.</h2>
            <p className="section-intro">
              Explore recent client work from{' '}
              <a className="inline-gold-link" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
                @malarsmakeover
              </a>
              —click any portrait to inspect skin finish, jasmine braiding, and saree pleating
              up close.
            </p>
          </div>

          <div className="filter-group">
            <div className="filter-pills" role="tablist" aria-label="Filter lookbook by specialty">
              {LOOKBOOK_FILTERS.map(({ key, label }) => {
                const count =
                  key === 'all'
                    ? LOOKBOOK_ITEMS.length
                    : LOOKBOOK_ITEMS.filter((item) => item.category === key).length;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={lookFilter === key}
                    aria-controls="lookbook-gallery"
                    className={`filter-pill${lookFilter === key ? ' is-active' : ''}`}
                    onClick={() => setLookFilter(key)}
                  >
                    <span>{label}</span>
                    <span className="filter-pill__count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div id="lookbook-gallery" className="lookbook-grid" aria-live="polite">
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
                    style={{ objectPosition: look.objectPosition }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="look-card__badge">{look.tag}</span>
                  <span className="look-card__zoom-hint" aria-hidden="true">
                    <Expand size={14} /> Inspect
                  </span>
                </button>

                <div className="look-card__body">
                  <div>
                    <h3>{look.title}</h3>
                    <p>{look.caption}</p>
                  </div>

                  <div className="look-card__footer">
                    <button
                      type="button"
                      className="look-card__cta"
                      onClick={() => onSelectPreset(look.preset)}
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

        {/* Chronological 4-Step Bridal Process (Where 01-04 Numbering Belongs) */}
        <div className="process-block" id="process">
          <div className="section-heading section-heading--light">
            <p className="section-label section-label--gold">How a Booking Unfolds</p>
            <h2>Calm preparation. Lasting finish.</h2>
            <p className="section-intro">
              Every bridal appointment follows four unhurried stages—from early saree colour
              coordination to final Muhurtham touch-ups.
            </p>
          </div>

          <ol className="timeline-grid">
            {BRIDAL_TIMELINE.map((item) => (
              <li className="timeline-card" key={item.step}>
                <div className="timeline-card__head">
                  <span className="timeline-step-num">{item.step}</span>
                  <span className="timeline-phase">{item.phase}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </li>
            ))}
          </ol>

          <div className="bento-showcase">
            <MagicBento
              items={BENTO_FEATURES}
              theme="dark"
              glowColor="212, 175, 55"
              enableSpotlight
              enableBorderGlow
              enableStars
            />
          </div>
        </div>
      </div>

      {hasOpenedLightbox && (
        <React.Suspense fallback={null}>
          <LazyLookbookLightbox
            items={filteredLooks}
            activeIndex={lightboxIdx}
            onClose={closeLightbox}
            onNavigate={setLightboxIdx}
            onRequestLook={onSelectPreset}
          />
        </React.Suspense>
      )}
    </section>
  );
}
