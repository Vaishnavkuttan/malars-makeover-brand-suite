import React from 'react';
import { ArrowUpRight, Check, Clock } from 'lucide-react';
import SpecularButton from './reactbits/SpecularButton/SpecularButton';
import { BRIDAL_PACKAGES } from '../data/studioData';

interface PackagesSectionProps {
  onSelectPreset: (preset: string) => void;
}

export function PackagesSection({ onSelectPreset }: PackagesSectionProps) {
  return (
    <section className="packages-section" id="packages" aria-labelledby="packages-heading">
      <div className="content-shell">
        <div className="section-heading">
          <p className="section-label">Curated Packages</p>
          <h2 id="packages-heading">Tailored to every ceremony.</h2>
          <p className="section-intro">
            Choose a signature bridal bundle or standalone draping and hairstyling session.
            Introductory studio starting rates are listed transparently below; use Book a
            Consultation to see a combined budget estimate tailored to your ceremonies,
            entourage, and saree count.
          </p>
        </div>

        <div className="packages-grid">
          {BRIDAL_PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className={`package-card${pkg.featured ? ' package-card--featured' : ''}`}
            >
              <div className="package-card__top">
                <span className="package-badge">{pkg.badge}</span>
                <span className="package-duration">
                  <Clock size={13} aria-hidden="true" />
                  <span>{pkg.duration}</span>
                </span>
              </div>

              <div className="package-card__header">
                <h3>{pkg.title}</h3>
                <p>{pkg.idealFor}</p>
              </div>

              <ul className="package-list">
                {pkg.highlights.map((item) => (
                  <li key={item}>
                    <Check size={15} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="package-card__footer">
                <div className="package-price-wrap">
                  <span className="package-quote-note">{pkg.priceCaption}</span>
                  <strong className="package-price-value">{pkg.priceValue}</strong>
                </div>
                <SpecularButton
                  size="sm"
                  radius={10}
                  tint={pkg.featured ? '#d4af37' : '#4a0e17'}
                  tintOpacity={pkg.featured ? 0.96 : 0.95}
                  textColor={pkg.featured ? '#2b070c' : '#faf6f0'}
                  lineColor={pkg.featured ? '#faf6f0' : '#d4af37'}
                  baseColor={pkg.featured ? '#8a6a12' : '#785b0f'}
                  onClick={() => onSelectPreset(pkg.presetValue)}
                >
                  <span>Check availability</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </SpecularButton>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
