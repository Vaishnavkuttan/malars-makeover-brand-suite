import React from 'react';
import { Calendar, Check, FileText, Sparkles, SlidersHorizontal, UserCheck } from 'lucide-react';
import SpotlightCard from './reactbits/SpotlightCard/SpotlightCard';

interface ConsultationProgressCardProps {
  bookingStep: number;
  onSelectStep: (step: number) => void;
  serviceChoice: string;
  guestCount: number;
  eventDate: string;
  venueCity: string;
  homeVisit: boolean;
  includeDraping: boolean;
  includeHair: boolean;
}

const TOTAL_STEPS = 4;

export function ConsultationProgressCard({
  bookingStep,
  onSelectStep,
  serviceChoice,
  guestCount,
  eventDate,
  venueCity,
  homeVisit,
  includeDraping,
  includeHair,
}: ConsultationProgressCardProps) {
  const activeCount = [homeVisit, includeDraping, includeHair].filter(Boolean).length;

  const formattedDate = eventDate
    ? new Date(`${eventDate}T00:00:00`).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
      })
    : '';

  const headerMeta = [
    `${guestCount} ${guestCount === 1 ? 'person' : 'people'}`,
    formattedDate || null,
    venueCity.trim() || null,
    bookingStep >= 4 ? 'Ready to send' : `Step ${bookingStep} of 3`,
  ]
    .filter(Boolean)
    .join(' · ');

  // Rail fills smoothly from node 1 down to the currently active / completed node
  const clampedStep = Math.max(1, Math.min(TOTAL_STEPS, bookingStep));
  const railScale = (clampedStep - 1) / (TOTAL_STEPS - 1);

  const steps = [
    {
      num: 1,
      label: 'Occasion & Guests',
      meta: `${guestCount} ${guestCount === 1 ? 'person' : 'people'}`,
      icon: Sparkles,
    },
    {
      num: 2,
      label: 'Date & Venue',
      meta:
        formattedDate && venueCity.trim()
          ? `${formattedDate} · ${venueCity.trim()}`
          : formattedDate || venueCity.trim() || 'Optional',
      icon: Calendar,
    },
    {
      num: 3,
      label: 'Styling Preferences',
      meta: activeCount > 0 ? `${activeCount} selected` : 'Custom',
      icon: SlidersHorizontal,
    },
    {
      num: 4,
      label: 'WhatsApp Note Preview',
      meta: bookingStep >= 4 ? 'Prepared' : 'Next',
      icon: FileText,
    },
  ];

  return (
    <SpotlightCard
      className="progress-spotlight-card"
      theme="dark"
      spotlightColor="#D4AF37"
      intensity={0.2}
      borderGlow={0.75}
      grain={0.07}
    >
      <div className="mb-flow" style={{ '--mb-progress': railScale } as React.CSSProperties}>
        {/* Header Trigger Tile — inspired by MagicBento AutomationVisual */}
        <div className="mb-flow__trigger">
          <span className="mb-flow__glyph" aria-hidden="true">
            <UserCheck size={16} />
          </span>
          <span className="mb-flow__copy">
            <span className="mb-flow__name">{serviceChoice}</span>
            <span className="mb-flow__meta">{headerMeta}</span>
          </span>
        </div>

        {/* Connected Progressive Vertical Rail */}
        <ol className="mb-flow__steps" aria-label="Consultation progress">
          <span className="mb-flow__rail" aria-hidden="true">
            <span className="mb-flow__rail-fill" />
          </span>

          {steps.map((item) => {
            const state =
              bookingStep > item.num || (item.num === 4 && bookingStep === 4)
                ? 'done'
                : bookingStep === item.num
                  ? 'active'
                  : 'pending';

            return (
              <li key={item.num} className="mb-flow__item" data-state={state}>
                <button
                  type="button"
                  className="mb-flow__step-btn"
                  aria-current={state === 'active' ? 'step' : undefined}
                  onClick={() => onSelectStep(item.num)}
                >
                  <span className="mb-flow__status" aria-hidden="true">
                    {state === 'pending' && <span className="mb-flow__pending" />}
                    {state === 'active' && <span className="mb-flow__spinner" />}
                    {state === 'done' && (
                      <span className="mb-flow__done">
                        <Check size={11} strokeWidth={2.8} />
                      </span>
                    )}
                  </span>

                  <span className="mb-flow__step-label">{item.label}</span>
                  <span className="mb-flow__step-meta">{item.meta}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mb-flow__footer">
          <span className="mb-flow__title">Live Booking Pipeline</span>
          <span className="mb-flow__subtitle">
            Click any stage to jump directly or inspect your live enquiry status.
          </span>
        </div>
      </div>
    </SpotlightCard>
  );
}
