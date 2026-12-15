import React from 'react';
import { Pencil } from 'lucide-react';
import {
  CUSTOM_OCCASION_BY_ID,
  EVENT_LABELS,
  GROOM_DHOTI_PLEATING_ADDON_INR,
  GROOM_SERVICE_BY_ID,
  SERVICE_BY_ID,
  formatInr,
  type BookingSectionId,
} from '../../config/bookingConfig';
import {
  formatDrapeSelection,
  formatStylingSelection,
  getGroomBasePriceInr,
  getTotalDrapes,
  type ConsultationState,
} from '../../utils/bookingLogic';

interface LiveConsultationPlanCardProps {
  state: ConsultationState;
  activeTab: BookingSectionId;
  activeBridesmaidIdx: number;
  onJumpToSection: (section: BookingSectionId, bridesmaidIndex?: number) => void;
}

export function LiveConsultationPlanCard({
  state,
  activeTab,
  activeBridesmaidIdx,
  onJumpToSection,
}: LiveConsultationPlanCardProps) {
  const brideSvc = SERVICE_BY_ID[state.bride.serviceId];
  const groomSvc = GROOM_SERVICE_BY_ID[state.groom.serviceId];
  const hasAny =
    state.includeBride ||
    state.includeGroom ||
    (state.includeBridesmaids && state.bridesmaids.length > 0) ||
    (state.includeCustomMakeover && state.customOccasions.length > 0);

  return (
    <aside className="live-plan-card" aria-label="Your Consultation Plan">
      <div className="live-plan-card__head">
        <h3>Your Consultation Plan</h3>
        <p>Click any item to jump &amp; edit · Actual budget &amp; 30% advance on Review</p>
      </div>

      <div className="live-plan-card__body">
        {!hasAny && (
          <div className="live-plan-empty" role="status">
            No services turned on yet. Enable <strong>Bride</strong>, <strong>Groom</strong>,{' '}
            <strong>Bridesmaid</strong>, or <strong>Custom Makeover</strong> on the left to start
            your plan.
          </div>
        )}

        {/* Bride Block */}
        {state.includeBride && (
          <button
            type="button"
            className={`live-plan-block${activeTab === 'bride' ? ' is-current' : ''}`}
            onClick={() => onJumpToSection('bride')}
          >
            <div className="live-plan-block__top">
              <span className="live-plan-block__kicker">
                Bride{activeTab === 'bride' ? ' · Editing' : ''}
              </span>
              <span className="live-plan-block__edit">
                <Pencil size={11} aria-hidden="true" />
                <span>Edit</span>
              </span>
            </div>
            <div className="live-plan-block__title">{brideSvc.name}</div>
            <div className="live-plan-block__meta">
              {state.bride.events.map((ev) => {
                const styling = formatStylingSelection(ev.styling);
                const drapeCount = ev.styling.sareeDraping ? getTotalDrapes(ev.drapes) : 0;
                return (
                  <span key={ev.eventKey} className="live-plan-meta-line">
                    {state.bride.events.length > 1 ? `${EVENT_LABELS[ev.eventKey]}: ` : ''}
                    {styling}
                    {drapeCount > 0 ? ` (${formatDrapeSelection(ev.drapes)})` : ''}
                  </span>
                );
              })}
            </div>
          </button>
        )}

        {/* Groom Block */}
        {state.includeGroom && (
          <button
            type="button"
            className={`live-plan-block${activeTab === 'groom' ? ' is-current' : ''}`}
            onClick={() => onJumpToSection('groom')}
          >
            <div className="live-plan-block__top">
              <span className="live-plan-block__kicker">
                Groom{activeTab === 'groom' ? ' · Editing' : ''}
              </span>
              <span className="live-plan-block__edit">
                <Pencil size={11} aria-hidden="true" />
                <span>Edit</span>
              </span>
            </div>
            <div className="live-plan-block__title">
              {groomSvc.name} ·{' '}
              {formatInr(
                getGroomBasePriceInr(state.groom.serviceId, state.includeBride) +
                  (state.groom.dhotiPleating
                    ? GROOM_DHOTI_PLEATING_ADDON_INR * state.groom.events.length
                    : 0)
              )}
            </div>
            <div className="live-plan-block__meta">
              <span className="live-plan-meta-line">
                {state.groom.events.map((ev) => EVENT_LABELS[ev.eventKey]).join(' & ')} ·{' '}
                {groomSvc.includedServices.join(', ')}
                {state.groom.dhotiPleating ? ' + Dhoti Pleating' : ''}
              </span>
            </div>
          </button>
        )}

        {/* Bridesmaids Block */}
        {state.includeBridesmaids && state.bridesmaids.length > 0 && (
          <div
            className={`live-plan-block live-plan-block--group${
              activeTab === 'bridesmaid' ? ' is-current' : ''
            }`}
          >
            <div className="live-plan-block__top">
              <span className="live-plan-block__kicker">
                Bridesmaids ({state.bridesmaids.length})
                {activeTab === 'bridesmaid' ? ` · Editing Person ${activeBridesmaidIdx + 1}` : ''}
              </span>
            </div>

            <div className="live-plan-person-list">
              {state.bridesmaids.map((bm, idx) => {
                const svc = SERVICE_BY_ID[bm.serviceId];
                const isEditingThis = activeTab === 'bridesmaid' && activeBridesmaidIdx === idx;
                const ceremonyNames = bm.events.map((e) => EVENT_LABELS[e.eventKey]).join(', ');
                const firstEv = bm.events[0];
                const styling = firstEv ? formatStylingSelection(firstEv.styling) : '';
                const drapeSummary =
                  firstEv?.styling.sareeDraping && getTotalDrapes(firstEv.drapes) > 0
                    ? ` · ${formatDrapeSelection(firstEv.drapes)}`
                    : '';

                return (
                  <button
                    key={bm.id}
                    type="button"
                    className={`live-plan-person-row${isEditingThis ? ' is-active' : ''}`}
                    onClick={() => onJumpToSection('bridesmaid', idx)}
                  >
                    <div className="live-plan-person-row__head">
                      <strong>
                        {isEditingThis ? '▸ ' : ''}Person {idx + 1}: {svc.name}
                      </strong>
                      <span className="live-plan-block__edit">
                        <Pencil size={10} aria-hidden="true" />
                      </span>
                    </div>
                    <span className="live-plan-meta-line">
                      {ceremonyNames} · {styling}
                      {drapeSummary}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Custom Makeover Block */}
        {state.includeCustomMakeover && (
          <button
            type="button"
            className={`live-plan-block${activeTab === 'custom' ? ' is-current' : ''}`}
            onClick={() => onJumpToSection('custom')}
          >
            <div className="live-plan-block__top">
              <span className="live-plan-block__kicker">
                Custom Makeover ({state.customOccasions.length})
                {activeTab === 'custom' ? ' · Editing' : ''}
              </span>
              <span className="live-plan-block__edit">
                <Pencil size={11} aria-hidden="true" />
                <span>Edit</span>
              </span>
            </div>

            {state.customOccasions.length === 0 ? (
              <div className="live-plan-block__meta">No occasions selected yet</div>
            ) : (
              <div className="live-plan-block__meta">
                {state.customOccasions.map((entry) => {
                  const cfg = CUSTOM_OCCASION_BY_ID[entry.occasionId];
                  const styling = formatStylingSelection(entry.styling);
                  const drapeSummary =
                    entry.styling.sareeDraping && getTotalDrapes(entry.drapes) > 0
                      ? ` (${formatDrapeSelection(entry.drapes)})`
                      : '';
                  return (
                    <span key={entry.occasionId} className="live-plan-meta-line">
                      <strong>{cfg.name}:</strong> {styling}
                      {drapeSummary}
                    </span>
                  );
                })}
              </div>
            )}
          </button>
        )}
      </div>
    </aside>
  );
}
