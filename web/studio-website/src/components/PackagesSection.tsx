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
          subheading="Introductory studio starting rates listed transparently below. Select any look to prefill Book a Consultation with a tailored combined budget estimate."
          onSelectPreset={onSelectPreset}
        />
      </div>
    </section>
  );
}
