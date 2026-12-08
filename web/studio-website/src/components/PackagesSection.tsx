import React from 'react';
import { BRIDAL_PACKAGES } from '../data/studioData';
import { SerifTiers } from './spectrum-ui/SerifTiers';

interface PackagesSectionProps {
  onSelectPreset: (preset: string) => void;
}

export function PackagesSection({ onSelectPreset }: PackagesSectionProps) {
  return (
    <section className="packages-section" id="packages" aria-labelledby="packages-heading">
      <div className="content-shell">
        <SerifTiers
          packages={BRIDAL_PACKAGES}
          eyebrow="Curated Packages"
          heading="Tailored to every ceremony."
          subheading="Transparent studio rates listed below. Select any look to prefill Book a Consultation with your exact actual budget and 30% order confirmation advance."
          onSelectPreset={onSelectPreset}
        />
      </div>
    </section>
  );
}
