import React from 'react';
import { ArrowUpRight, Check, Clock } from 'lucide-react';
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
            Starting rates are listed transparently below; final quotes are confirmed on WhatsApp
            based on venue location and look count.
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
                  <span className="package-quote-note">Starting from</span>
                  <strong className="package-price-value">{pkg.startingFrom}</strong>
                </div>
                <button
                  type="button"
                  className="package-cta"
                  onClick={() => onSelectPreset(pkg.presetValue)}
                >
                  <span>Check availability</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
