import React from 'react';
import { Calendar, Check, FileText, Sparkles, SlidersHorizontal, UserCheck } from 'lucide-react';
import SpotlightCard from './reactbits/SpotlightCard/SpotlightCard';
import { SERVICE_BY_ID, formatInr } from '../config/bookingConfig';
import type { BookingSummary, ConsultationState } from '../utils/bookingLogic';

interface ConsultationProgressCardProps {
  bookingStep: number;
  onSelectStep: (step: number) => void;
  state: ConsultationState;
  summary: BookingSummary;
}

const TOTAL_STEPS = 4;

export function ConsultationProgressCard({
  bookingStep,
  onSelectStep,
  state,
  summary,
}: ConsultationProgressCardProps) {
  const brideService = SERVICE_BY_ID[state.bride.serviceId];
  const bridesmaidCount = state.includeBridesmaids ? state.bridesmaids.length : 0;
  const peopleLabel =
    bridesmaidCount > 0
      ? `Bride + ${bridesmaidCount} bridesmaid${bridesmaidCount > 1 ? 's' : ''}`
      : 'Bride only';

  const earliestDateLabel = summary.cancellation.earliestEventDateDisplay;

  const headerMeta = [
    peopleLabel,
    earliestDateLabel || null,
    state.venueCity.trim() || null,
    bookingStep >= 4 ? 'Review ready' : `Step ${bookingStep} of 3`,
  ]
    .filter(Boolean)
    .join(' · ');

  const clampedStep = Math.max(1, Math.min(TOTAL_STEPS, bookingStep));
  const railScale = (clampedStep - 1) / (TOTAL_STEPS - 1);

  const reviewMeta = summary.hasKnownPrices
    ? `Est. ${formatInr(summary.knownTotalInr)}${summary.hasPriceOnRequest ? '+' : ''}`
    : 'Price on request';

  const steps = [
    {
      num: 1,
      label: 'Service & Occasion',
      meta: peopleLabel,
      icon: Sparkles,
    },
    {
      num: 2,
      label: 'Date & Venue',
      meta: earliestDateLabel || state.venueCity.trim() || `${summary.rows.length} event${summary.rows.length > 1 ? 's' : ''}`,
      icon: Calendar,
    },
    {
      num: 3,
      label: 'Styling Preferences',
      meta:
        summary.validationIssues.some((v) => v.step === 3)
          ? 'Needs selection'
          : `${summary.rows.length} look${summary.rows.length > 1 ? 's' : ''}`,
      icon: SlidersHorizontal,
    },
    {
      num: 4,
      label: 'Review & Confirm',
      meta: bookingStep >= 4 ? reviewMeta : 'Next',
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
        <div className="mb-flow__trigger">
          <span className="mb-flow__glyph" aria-hidden="true">
            <UserCheck size={16} />
          </span>
          <span className="mb-flow__copy">
            <span className="mb-flow__name">{brideService.name}</span>
            <span className="mb-flow__meta">{headerMeta}</span>
          </span>
        </div>

        <ol className="mb-flow__steps" aria-label="Consultation progress">
          <span className="mb-flow__rail" aria-hidden="true">
            <span className="mb-flow__rail-fill" />
          </span>

          {steps.map((item) => {
            const stateTag =
              bookingStep > item.num || (item.num === 4 && bookingStep === 4)
                ? 'done'
                : bookingStep === item.num
                  ? 'active'
                  : 'pending';

            return (
              <li key={item.num} className="mb-flow__item" data-state={stateTag}>
                <button
                  type="button"
                  className="mb-flow__step-btn"
                  aria-current={stateTag === 'active' ? 'step' : undefined}
                  onClick={() => onSelectStep(item.num)}
                >
                  <span className="mb-flow__status" aria-hidden="true">
                    {stateTag === 'pending' && <span className="mb-flow__pending" />}
                    {stateTag === 'active' && <span className="mb-flow__spinner" />}
                    {stateTag === 'done' && (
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
            Click any stage to jump directly or review your live consultation estimate.
          </span>
        </div>
      </div>
    </SpotlightCard>
  );
}
