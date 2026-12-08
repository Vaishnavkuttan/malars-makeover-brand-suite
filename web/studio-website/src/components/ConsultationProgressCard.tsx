import React from 'react';
import { Calendar, Check, FileText, Sparkles, UserCheck } from 'lucide-react';
import SpotlightCard from './reactbits/SpotlightCard/SpotlightCard';
import { SERVICE_BY_ID } from '../config/bookingConfig';
import type { BookingSummary, ConsultationState } from '../utils/bookingLogic';

interface ConsultationProgressCardProps {
  bookingStep: number;
  onSelectStep: (step: number) => void;
  state: ConsultationState;
  summary: BookingSummary;
}

const TOTAL_STEPS = 3;

export function ConsultationProgressCard({
  bookingStep,
  onSelectStep,
  state,
  summary,
}: ConsultationProgressCardProps) {
  const brideService = SERVICE_BY_ID[state.bride.serviceId];
  const bridesmaidCount = state.includeBridesmaids ? state.bridesmaids.length : 0;
  const customCount = state.includeCustomMakeover ? state.customOccasions.length : 0;

  const activeSectionParts: string[] = [];
  if (state.includeBride) activeSectionParts.push('Bride');
  if (bridesmaidCount > 0) {
    activeSectionParts.push(`${bridesmaidCount} bridesmaid${bridesmaidCount > 1 ? 's' : ''}`);
  }
  if (customCount > 0) {
    activeSectionParts.push(`${customCount} custom`);
  }
  const sectionsLabel =
    activeSectionParts.length > 0 ? activeSectionParts.join(' · ') : 'No service selected';

  const headline = state.includeBride
    ? brideService.name
    : bridesmaidCount > 0
      ? `Bridesmaid Styling (${bridesmaidCount})`
      : customCount > 0
        ? `Custom Makeover (${customCount})`
        : 'Select a service';

  const earliestDateLabel = summary.cancellation.earliestEventDateDisplay;

  const headerMeta = [
    sectionsLabel,
    earliestDateLabel || null,
    state.venueCity.trim() || null,
    bookingStep >= 3 ? 'Step 3 of 3 · Review ready' : `Step ${bookingStep} of 3`,
  ]
    .filter(Boolean)
    .join(' · ');

  const clampedStep = Math.max(1, Math.min(TOTAL_STEPS, bookingStep));
  const railScale = (clampedStep - 1) / (TOTAL_STEPS - 1);

  const steps = [
    {
      num: 1,
      label: 'Services & Occasions',
      meta: summary.validationIssues.some((v) => v.step === 1) ? 'Needs selection' : sectionsLabel,
      icon: Sparkles,
    },
    {
      num: 2,
      label: 'Date & Venue',
      meta:
        earliestDateLabel ||
        state.venueCity.trim() ||
        `${summary.rows.length} event${summary.rows.length === 1 ? '' : 's'}`,
      icon: Calendar,
    },
    {
      num: 3,
      label: 'Review & Confirm',
      meta: bookingStep >= 3 ? summary.actualBudgetDisplay : 'Actual budget on review',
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
            <span className="mb-flow__name">{headline}</span>
            <span className="mb-flow__meta">{headerMeta}</span>
          </span>
        </div>

        <ol className="mb-flow__steps" aria-label="Consultation progress">
          <span className="mb-flow__rail" aria-hidden="true">
            <span className="mb-flow__rail-fill" />
          </span>

          {steps.map((item) => {
            const stateTag =
              bookingStep > item.num || (item.num === 3 && bookingStep === 3)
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
            Click any stage to jump directly or review your actual service budget &amp; 30% confirmation advance.
          </span>
        </div>
      </div>
    </SpotlightCard>
  );
}
