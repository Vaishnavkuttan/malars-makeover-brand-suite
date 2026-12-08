import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Clock } from 'lucide-react';
import AnimatedList, { AnimatedListEntry } from './reactbits/AnimatedList/AnimatedList';
import BranchedMenu from './reactbits/BranchedMenu/BranchedMenu';
import { BRANCH_OCCASIONS, SERVICES } from '../data/studioData';

interface StudioServicesSectionProps {
  selectedOccasion: string;
  onSelectPreset: (preset: string) => void;
}

export function StudioServicesSection({
  selectedOccasion,
  onSelectPreset,
}: StudioServicesSectionProps) {
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);
  const activeService = SERVICES[selectedServiceIdx] ?? SERVICES[0];

  const animatedServiceItems: AnimatedListEntry[] = useMemo(
    () =>
      SERVICES.map((svc) => ({
        id: svc.id,
        title: `${svc.number}  ${svc.title}`,
        description: svc.shortDesc,
        meta: svc.duration,
      })),
    []
  );

  return (
    <section className="story-section content-shell" id="the-studio" aria-labelledby="studio-heading">
      <div className="story-lead">
        <p className="section-label">Atelier Services</p>
        <h2 id="studio-heading">Beauty, made personal.</h2>
        <p className="story-intro">
          Malar’s Makeover Studio brings natural, skin-matched bridal makeup, bridal hairstyling,
          precision saree draping, and entourage styling under one calm standard—tuned to your silk
          weave, jewellery, and lighting.
        </p>

        <article className="active-service-card" aria-live="polite">
          <div className="active-service-card__top">
            <span className="active-service-card__tag">Specialty {activeService.number}</span>
            <span className="active-service-card__duration">
              <Clock size={13} aria-hidden="true" />
              {activeService.duration}
            </span>
          </div>

          <h3>{activeService.title}</h3>
          <p>{activeService.detail}</p>

          <ul className="service-includes" aria-label="Included in this specialty">
            {activeService.includes.map((item) => (
              <li key={item}>
                <Check size={14} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="text-link"
            onClick={() => onSelectPreset(activeService.presetValue)}
          >
            Enquire for {activeService.title}
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </article>
      </div>

      <div className="story-interactive">
        <div className="animated-service-shell">
          <p className="panel-caption">Select a specialty to inspect inclusions</p>
          <AnimatedList
            items={animatedServiceItems}
            width="100%"
            maxHeight="none"
            showGradients={false}
            animation="slide"
            animateOnce
            stagger={0.05}
            accentColor="#D4AF37"
            initialSelectedIndex={selectedServiceIdx}
            onItemSelect={(_, index) => setSelectedServiceIdx(index)}
          />
        </div>

        <div className="branch-wrap">
          <div className="branch-wrap__header">
            <p className="panel-caption">Quick booking shortcuts by ceremony</p>
            <p className="branch-wrap__sub">Pick an occasion to prefill your WhatsApp consultation note.</p>
          </div>
          <div className="branch-menus-grid">
            {BRANCH_OCCASIONS.map((group) => (
              <BranchedMenu
                key={group.label}
                items={[group]}
                defaultOpen={[0]}
                defaultActive={selectedOccasion}
                color="#FAF6F0"
                accentColor="#D4AF37"
                lineColor="rgba(212, 175, 55, 0.38)"
                width={320}
                indent={28}
                fontSize={13}
                onSelect={onSelectPreset}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
