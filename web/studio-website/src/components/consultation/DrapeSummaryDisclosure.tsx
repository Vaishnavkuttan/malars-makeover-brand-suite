import React, { useId, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  BOOKING_ASSUMPTIONS,
  DRAPE_CATEGORIES,
} from '../../config/bookingConfig';
import {
  formatDrapeSelection,
  getTotalDrapes,
  updateDrapeCategoryQty,
  type DrapeSelection,
} from '../../utils/bookingLogic';

interface DrapeSummaryDisclosureProps {
  idPrefix: string;
  labelPrefix?: string;
  drapes: DrapeSelection;
  includedCount: number;
  note: string;
  onChangeDrapes: (next: DrapeSelection) => void;
}

export function DrapeSummaryDisclosure({
  idPrefix,
  labelPrefix,
  drapes,
  includedCount,
  note,
  onChangeDrapes,
}: DrapeSummaryDisclosureProps) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  const totalQty = getTotalDrapes(drapes);
  const extraCount = includedCount > 0 ? Math.max(0, totalQty - includedCount) : 0;
  const summaryText = formatDrapeSelection(drapes);

  return (
    <div className={`drape-disclosure${expanded ? ' is-open' : ''}`}>
      <div className="drape-disclosure__bar">
        <div className="drape-disclosure__summary">
          <span className="drape-disclosure__kicker">
            {labelPrefix ? `${labelPrefix} · Saree Draping:` : 'Saree Draping:'}
          </span>
          <span className="drape-disclosure__value">{summaryText}</span>
          {includedCount > 0 && (
            <span className="drape-disclosure__hint">
              ({includedCount} included{extraCount > 0 ? ` · +${extraCount} extra` : ''})
            </span>
          )}
        </div>

        <button
          type="button"
          className="drape-disclosure__toggle"
          aria-expanded={expanded}
          aria-controls={expanded ? panelId : undefined}
          onClick={() => setExpanded((open) => !open)}
        >
          <span>{expanded ? 'Done' : 'Change category / qty'}</span>
          {expanded ? (
            <ChevronUp size={14} aria-hidden="true" />
          ) : (
            <ChevronDown size={14} aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div id={panelId} className="drape-panel drape-panel--inline drape-disclosure__body">
          <div className="drape-panel__head">
            <p className="drape-panel__note">{note}</p>
            <span className="drape-panel__total">
              Qty: <strong>{totalQty}</strong> / {BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent}
            </span>
          </div>

          <div className="drape-categories-list">
            {DRAPE_CATEGORIES.map((cat) => {
              const qty = drapes[cat.id];
              const canDecrement = qty > 0 && totalQty > BOOKING_ASSUMPTIONS.minSareeQtyPerEvent;
              const canIncrement = totalQty < BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent;

              return (
                <div key={cat.id} className="drape-category-row">
                  <div className="drape-category-row__main">
                    <div className="drape-category-row__info">
                      <span className="drape-category-row__label">{cat.label}</span>
                      <span className="drape-category-row__price">{cat.subtitle}</span>
                    </div>

                    <div className="qty-stepper" role="group" aria-label={`${cat.label} quantity`}>
                      <button
                        type="button"
                        className="qty-stepper__btn"
                        aria-label={`Decrease ${cat.label} quantity`}
                        disabled={!canDecrement}
                        onClick={() =>
                          onChangeDrapes(updateDrapeCategoryQty(drapes, cat.id, qty - 1))
                        }
                      >
                        −
                      </button>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        className="qty-stepper__input"
                        aria-label={`${cat.label} count`}
                        value={String(qty)}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/[^0-9]/g, '');
                          const parsed = digits === '' ? 0 : parseInt(digits, 10);
                          onChangeDrapes(updateDrapeCategoryQty(drapes, cat.id, parsed));
                        }}
                      />
                      <button
                        type="button"
                        className="qty-stepper__btn"
                        aria-label={`Increase ${cat.label} quantity`}
                        disabled={!canIncrement}
                        onClick={() =>
                          onChangeDrapes(updateDrapeCategoryQty(drapes, cat.id, qty + 1))
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {cat.hasCustomText && qty > 0 && (
                    <div className="drape-custom-note">
                      <label className="sr-only" htmlFor={`custom-drape-${idPrefix}-${cat.id}`}>
                        Describe custom drape style
                      </label>
                      <input
                        id={`custom-drape-${idPrefix}-${cat.id}`}
                        type="text"
                        className="text-input text-input--compact"
                        maxLength={120}
                        placeholder="Describe custom drape style (e.g., lehenga-style pallu, double drape…)"
                        value={drapes.customNote}
                        onChange={(e) =>
                          onChangeDrapes({ ...drapes, customNote: e.target.value })
                        }
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {extraCount > 0 && (
            <p className="drape-extra-callout">
              Includes {includedCount} drape; <strong>{extraCount} extra saree{extraCount > 1 ? 's' : ''}</strong>{' '}
              will be factored into your consultation estimate.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
