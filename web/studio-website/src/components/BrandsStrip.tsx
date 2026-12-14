import React from 'react';
import { STUDIO_BRANDS } from '../data/studioData';

export function BrandsStrip() {
  return (
    <section className="brands-strip" aria-label="Brands we use">
      <div className="content-shell brands-strip__inner">
        <div className="brands-strip__header">
          <p className="brands-strip__eyebrow">BRANDS WE USE</p>
          <p className="brands-strip__subtitle">Curated pro-grade &amp; skin-trusted formulations</p>
        </div>

        <ul className="brands-strip__list">
          {STUDIO_BRANDS.map((brand) => (
            <li
              key={brand.name}
              className={`brands-strip__item brands-strip__item--${brand.styleVariant}`}
            >
              <span className="brands-strip__wordmark">{brand.name}</span>
              {brand.subLabel && (
                <span className="brands-strip__sublabel">{brand.subLabel}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
