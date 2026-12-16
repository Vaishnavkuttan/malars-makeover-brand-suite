import React from 'react';
import { X } from 'lucide-react';
import {
  CUSTOM_OCCASION_BY_ID,
  EVENT_LABELS,
  GROOM_SERVICE_BY_ID,
  SERVICE_BY_ID,
  type BookingSectionId,
} from '../../config/bookingConfig';
import {
  getTotalDrapes,
  isReceptionSangeetSameDate,
  type ConsultationState,
  type PersonBooking,
} from '../../utils/bookingLogic';

interface LiveConsultationPlanCardProps {
  state: ConsultationState;
  step?: number;
  activeTab: BookingSectionId;
  activeBridesmaidIdx: number;
  onJumpToSection: (section: BookingSectionId, bridesmaidIndex?: number) => void;
  onRemoveSection?: (section: BookingSectionId) => void;
  hideTitle?: boolean;
}

export function countConsultationPlanItems(state: ConsultationState): number {
  return (
    (state.includeBride ? 1 : 0) +
    (state.includeBridesmaids ? state.bridesmaids.length : 0) +
    (state.includeGroom ? 1 : 0) +
    (state.includeCustomMakeover ? state.customOccasions.length : 0)
  );
}

export function countConsultationOccasions(state: ConsultationState): number {
  const brideCount = state.includeBride ? state.bride.events.length : 0;
  const bmEvents = new Set(
    state.includeBridesmaids ? state.bridesmaids.flatMap((b) => b.events.map((e) => e.eventKey)) : []
  ).size;
  const groomCount = state.includeGroom ? state.groom.events.length : 0;
  const customCount = state.includeCustomMakeover ? state.customOccasions.length : 0;
  return brideCount + bmEvents + groomCount + customCount;
}

function getBridesmaidShortLabel(bm: PersonBooking): string {
  if (bm.serviceId === 'bridesmaid-makeover') return 'All 3 Included';
  if (bm.serviceId === 'saree-draping') return 'Saree Draping Only';
  const ev = bm.events[0];
  if (!ev) return SERVICE_BY_ID[bm.serviceId].shortTag;
  const { makeup, hairstyling, sareeDraping } = ev.styling;
  if (makeup && hairstyling && sareeDraping) return 'All 3 Included';
  if (makeup && hairstyling) return 'Makeup & Hair Only';
  if (makeup && sareeDraping) return 'Makeup & Drape';
  if (hairstyling && sareeDraping) return 'Hair & Drape';
  if (makeup) return 'Makeup Only';
  if (hairstyling) return 'Hairstyling Only';
  if (sareeDraping) return 'Saree Draping Only';
  return SERVICE_BY_ID[bm.serviceId].shortTag;
}

export function LiveConsultationPlanCard({
  state,
  step = 1,
  activeTab,
  activeBridesmaidIdx,
  onJumpToSection,
  onRemoveSection,
  hideTitle = false,
}: LiveConsultationPlanCardProps) {
  const brideSvc = SERVICE_BY_ID[state.bride.serviceId];
  const groomSvc = GROOM_SERVICE_BY_ID[state.groom.serviceId];
  const itemCount = countConsultationPlanItems(state);
  const occasionCount = countConsultationOccasions(state);

  const sameDateRecSangeet = isReceptionSangeetSameDate(state.bride, state.includeBride);
  const brideExtraDrapes = state.includeBride
    ? state.bride.events.reduce((sum, ev) => {
        if (!ev.styling.sareeDraping) return sum;
        if (sameDateRecSangeet && ev.eventKey === 'sangeet') return sum;
        return sum + Math.max(0, getTotalDrapes(ev.drapes) - 1);
      }, 0)
    : 0;

  const groomDhotiCount = state.groom.dhotiCount ?? (state.groom.dhotiPleating ? 1 : 0);

  return (
    <aside className="cb-plan-card" aria-label="Your Consultation Plan">
      {!hideTitle && <h3 className="cb-plan-card__title">Your Consultation Plan</h3>}

      <div className="cb-plan-card__list">
        {itemCount === 0 && (
          <div className="cb-plan-card__empty" role="status">
            No services selected yet. Choose any option from <strong>Bride</strong>,{' '}
            <strong>Bridesmaid</strong>, <strong>Groom</strong>, or{' '}
            <strong>Custom Makeover</strong> to build your consultation plan.
          </div>
        )}

        {state.includeBride && (
          <div className={`cb-plan-item${step === 1 && activeTab === 'bride' ? ' is-current' : ''}`}>
            <button
              type="button"
              className="cb-plan-item__btn"
              onClick={() => onJumpToSection('bride')}
            >
              <strong>Bride:</strong> {brideSvc.name}
              {brideExtraDrapes > 0 ? ` (+${brideExtraDrapes} Extra Drape${brideExtraDrapes > 1 ? 's' : ''})` : ''}
            </button>
            {onRemoveSection && (
              <button
                type="button"
                className="cb-plan-item__remove"
                aria-label="Remove Bride package"
                onClick={() => onRemoveSection('bride')}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {state.includeBridesmaids && state.bridesmaids.length > 0 && (
          <div
            className={`cb-plan-item${
              step === 1 && activeTab === 'bridesmaid' ? ' is-current' : ''
            }`}
          >
            <div className="cb-plan-item__btn" style={{ cursor: 'default' }}>
              <strong>Bridesmaid ({state.bridesmaids.length}):</strong>
              <ul className="cb-plan-item__sublist">
                {state.bridesmaids.map((bm, idx) => {
                  const ceremonies = bm.events.map((e) => EVENT_LABELS[e.eventKey]).join(', ');
                  const extraDrapes = bm.events.reduce((sum, ev) => {
                    if (!ev.styling.sareeDraping) return sum;
                    const allThree =
                      ev.styling.makeup && ev.styling.hairstyling && ev.styling.sareeDraping;
                    const included = bm.serviceId === 'saree-draping' ? 0 : allThree ? 1 : 0;
                    return sum + Math.max(0, getTotalDrapes(ev.drapes) - included);
                  }, 0);
                  const isCurrentPerson =
                    step === 1 && activeTab === 'bridesmaid' && activeBridesmaidIdx === idx;
                  return (
                    <li key={bm.id}>
                      <button
                        type="button"
                        className="cb-plan-item__subbtn"
                        onClick={() => onJumpToSection('bridesmaid', idx)}
                      >
                        {isCurrentPerson ? '▸ ' : ''}
                        Person {idx + 1}: {getBridesmaidShortLabel(bm)} ({ceremonies}
                        {extraDrapes > 0 ? `, +${extraDrapes} Extra Drape${extraDrapes > 1 ? 's' : ''}` : ''})
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            {onRemoveSection && (
              <button
                type="button"
                className="cb-plan-item__remove"
                aria-label="Remove Bridesmaid section"
                onClick={() => onRemoveSection('bridesmaid')}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {state.includeGroom && (
          <div className={`cb-plan-item${step === 1 && activeTab === 'groom' ? ' is-current' : ''}`}>
            <button
              type="button"
              className="cb-plan-item__btn"
              onClick={() => onJumpToSection('groom')}
            >
              <strong>Groom:</strong> {groomSvc.name}
              {groomDhotiCount > 0
                ? ` (+${groomDhotiCount} Veshti Drape${groomDhotiCount > 1 ? 's' : ''})`
                : ''}
            </button>
            {onRemoveSection && (
              <button
                type="button"
                className="cb-plan-item__remove"
                aria-label="Remove Groom package"
                onClick={() => onRemoveSection('groom')}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {state.includeCustomMakeover && state.customOccasions.length > 0 && (
          <div className={`cb-plan-item${step === 1 && activeTab === 'custom' ? ' is-current' : ''}`}>
            <button
              type="button"
              className="cb-plan-item__btn"
              onClick={() => onJumpToSection('custom')}
            >
              <strong>Custom:</strong>{' '}
              {state.customOccasions
                .map((occ) => {
                  const cfg = CUSTOM_OCCASION_BY_ID[occ.occasionId];
                  const addons = occ.guestAddons ?? { makeup: 0, hairstyling: 0, sareeDraping: 0 };
                  const addonCount = addons.makeup + addons.hairstyling + addons.sareeDraping;
                  return addonCount > 0
                    ? `${cfg.name} (+${addonCount} Add-On${addonCount > 1 ? 's' : ''})`
                    : cfg.name;
                })
                .join(', ')}
            </button>
            {onRemoveSection && (
              <button
                type="button"
                className="cb-plan-item__remove"
                aria-label="Remove Custom Makeover"
                onClick={() => onRemoveSection('custom')}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="cb-plan-card__footer">
        <span className="cb-plan-card__count">
          {step === 2
            ? `${occasionCount} ${occasionCount === 1 ? 'Occasion' : 'Occasions'} · Budget & 30% Advance on Step 3`
            : `${itemCount} ${itemCount === 1 ? 'Item' : 'Items'} Selected · Actual Budget & 30% Advance on Step 3`}
        </span>
        <span className="cb-plan-card__note">No immediate payment required · Consultation only</span>
      </div>
    </aside>
  );
}
