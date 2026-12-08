import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Clock } from 'lucide-react';
import type { BridalPackage } from '../../data/studioData';

export type PackageGroupId = 'bridal' | 'events' | 'all';

interface SerifTiersProps {
  packages: BridalPackage[];
  eyebrow?: string;
  heading: string;
  subheading?: string;
  onSelectPreset: (preset: string) => void;
}

const BRIDAL_IDS = new Set([
  'pkg-muhurtham',
  'pkg-combo',
  'pkg-engagement',
  'pkg-reception',
]);

const TABS: Array<{ id: PackageGroupId; label: string }> = [
  { id: 'bridal', label: 'Bridal Signatures' },
  { id: 'events', label: 'Events, Draping & Trials' },
  { id: 'all', label: 'All Packages' },
];

function FourPointStar({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden="true"
      className={`serif-tiers__star${className ? ` ${className}` : ''}`}
    >
      <path
        d="M8 0c.6 4.4 3 6.8 8 8-5 1.2-7.4 3.6-8 8-.6-4.4-3-6.8-8-8 5-1.2 7.4-3.6 8-8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SerifTiers({
  packages,
  eyebrow = 'Curated Packages',
  heading,
  subheading,
  onSelectPreset,
}: SerifTiersProps) {
  const [group, setGroup] = useState<PackageGroupId>('bridal');

  const visiblePackages = useMemo(() => {
    if (group === 'bridal') {
      return packages.filter((pkg) => BRIDAL_IDS.has(pkg.id));
    }
    if (group === 'events') {
      return packages.filter((pkg) => !BRIDAL_IDS.has(pkg.id));
    }
    return packages;
  }, [packages, group]);

  return (
    <div className="serif-tiers">
      <div className="serif-tiers__header">
        <span className="serif-tiers__eyebrow">{eyebrow}</span>
        <h2 id="packages-heading" className="serif-tiers__heading">
          {heading}
        </h2>
        {subheading && <p className="serif-tiers__subheading">{subheading}</p>}

        <div
          className="serif-tiers__toggle"
          role="tablist"
          aria-label="Filter studio packages by category"
        >
          {TABS.map((tab) => {
            const active = group === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`serif-tiers__tab${active ? ' is-active' : ''}`}
                onClick={() => setGroup(tab.id)}
              >
                {active && (
                  <motion.span
                    layoutId="serif-tiers-tab-pill"
                    className="serif-tiers__tab-glider"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.85 }}
                  />
                )}
                <span className="serif-tiers__tab-text">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={group}
          className={`serif-tiers__grid${
            group === 'all' ? ' serif-tiers__grid--all' : ''
          }`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.14 } }}
          transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.85 }}
        >
          {visiblePackages.map((pkg, idx) => {
            const isFeatured =
              Boolean(pkg.featured) || (group === 'events' && pkg.id === 'pkg-bridesmaid');

            return (
              <motion.article
                key={pkg.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 380,
                  damping: 30,
                  delay: Math.min(idx * 0.045, 0.2),
                }}
                className={`serif-tier-card${isFeatured ? ' serif-tier-card--featured' : ''}`}
              >
                {isFeatured && (
                  <>
                    <span className="serif-tier-card__ember-primary" aria-hidden="true" />
                    <span className="serif-tier-card__ember-secondary" aria-hidden="true" />
                  </>
                )}

                <div className="serif-tier-card__inner">
                  <div className="serif-tier-card__top">
                    <span
                      className={`serif-tier-card__badge${
                        isFeatured ? ' serif-tier-card__badge--ember' : ''
                      }`}
                    >
                      {pkg.badge}
                    </span>
                    <span className="serif-tier-card__duration">
                      <Clock size={12} aria-hidden="true" />
                      <span>{pkg.duration}</span>
                    </span>
                  </div>

                  <h3 className="serif-tier-card__title">{pkg.title}</h3>
                  <p className="serif-tier-card__tagline">{pkg.idealFor}</p>

                  <div className="serif-tier-card__price-row">
                    <span className="serif-tier-card__price-caption">{pkg.priceCaption}</span>
                    <strong className="serif-tier-card__price">{pkg.priceValue}</strong>
                  </div>

                  <button
                    type="button"
                    className={`serif-tier-card__cta${
                      isFeatured ? ' serif-tier-card__cta--featured' : ''
                    }`}
                    onClick={() => onSelectPreset(pkg.presetValue)}
                  >
                    <span>Check availability</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>

                  <p className="serif-tier-card__list-label">What&rsquo;s included</p>
                  <ul className="serif-tier-card__features">
                    {pkg.highlights.map((feature) => (
                      <li key={feature}>
                        <FourPointStar />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default SerifTiers;
