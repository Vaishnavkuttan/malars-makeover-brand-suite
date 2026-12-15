import React from 'react';

const STUDIO_SPECIALTIES = [
  'MUHURTHAM BRIDAL',
  'KANJIVARAM DRAPING',
  'JASMINE JADAI',
  'RECEPTION GLAM',
  'GUDUVANCHERY & TRAVEL',
];

function SpecialtyList({ decorative = false }: { decorative?: boolean }) {
  return (
    <ul className="specialty-ticker__list" aria-hidden={decorative || undefined}>
      {STUDIO_SPECIALTIES.map((item) => (
        <li key={item} className="specialty-ticker__item">
          <span>{item}</span>
          <span className="specialty-ticker__sep" aria-hidden="true">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SpecialtyTicker() {
  return (
    <section className="specialty-ticker" aria-label="Studio specialties">
      <div className="specialty-ticker__viewport">
        <div className="specialty-ticker__track">
          <SpecialtyList />
          <SpecialtyList decorative />
        </div>
      </div>
    </section>
  );
}
