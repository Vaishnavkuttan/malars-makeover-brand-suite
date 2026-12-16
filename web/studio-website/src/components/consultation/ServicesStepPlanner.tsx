import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { DrapeSummaryDisclosure } from './DrapeSummaryDisclosure';
import {
  BOOKING_ASSUMPTIONS,
  BRIDESMAID_EVENT_OPTIONS,
  BRIDE_SERVICES,
  CUSTOM_MAKEOVER_OCCASIONS,
  CUSTOM_OCCASION_BY_ID,
  EVENT_LABELS,
  GROOM_DHOTI_PLEATING_ADDON_INR,
  GROOM_EVENT_OPTIONS,
  GROOM_SERVICES,
  GROOM_SERVICE_BY_ID,
  SERVICE_BY_ID,
  formatInr,
  type BookingSectionId,
  type BridesmaidEventKey,
  type CustomOccasionId,
  type EventKey,
  type GroomEventKey,
  type ServiceId,
  type StylingOptionKey,
} from '../../config/bookingConfig';
import {
  clampInt,
  createDefaultActiveDrapes,
  createEmptyDrapes,
  createEventEntry,
  getGroomBasePriceInr,
  getTotalDrapes,
  isReceptionSangeetSameDate,
  setBrideService,
  setBridesmaidCount,
  setGroomDhotiCount,
  setGroomService,
  setGroomSingleEvent,
  setIncludeBride,
  setIncludeBridesmaids,
  setIncludeGroom,
  toggleBridesmaidEvent,
  toggleCustomOccasion,
  updateCustomOccasion,
  updatePersonEvent,
  setCustomOccasionAddonQty,
  type ConsultationState,
  type CustomOccasionBooking,
  type DrapeSelection,
  type EventStylingState,
  type PersonBooking,
} from '../../utils/bookingLogic';

interface ServicesStepPlannerProps {
  state: ConsultationState;
  onStateChange: React.Dispatch<React.SetStateAction<ConsultationState>>;
  activeTab?: BookingSectionId;
  onActiveTabChange?: (tab: BookingSectionId) => void;
  activeBridesmaidIdx?: number;
  onActiveBridesmaidIdxChange?: (idx: number) => void;
}

type BridesmaidRadioId =
  | 'all-3'
  | 'makeup-hair'
  | 'makeup-only'
  | 'hair-only'
  | 'drape-only';

const BRIDESMAID_RADIO_OPTIONS: {
  id: BridesmaidRadioId;
  label: string;
  serviceId: ServiceId;
  styling: EventStylingState;
}[] = [
  {
    id: 'all-3',
    label: 'All 3 Included: Makeup + Hair + Drape',
    serviceId: 'bridesmaid-makeover',
    styling: { makeup: true, hairstyling: true, sareeDraping: true },
  },
  {
    id: 'makeup-hair',
    label: 'Makeup & Hair Only',
    serviceId: 'bridesmaid-only-makeup',
    styling: { makeup: true, hairstyling: true, sareeDraping: false },
  },
  {
    id: 'makeup-only',
    label: 'Makeup Only',
    serviceId: 'bridesmaid-only-makeup',
    styling: { makeup: true, hairstyling: false, sareeDraping: false },
  },
  {
    id: 'hair-only',
    label: 'Hairstyling Only',
    serviceId: 'bridesmaid-only-hair',
    styling: { makeup: false, hairstyling: true, sareeDraping: false },
  },
  {
    id: 'drape-only',
    label: 'Saree Draping Only',
    serviceId: 'bridesmaid-only-draping',
    styling: { makeup: false, hairstyling: false, sareeDraping: true },
  },
];

const BRIDE_CARD_SUBTITLES: Record<string, string> = {
  'bridal-muhurtham': 'HD Bridal Makeup, Hair, 1 Saree Draping',
  'two-look-combo': 'Muhurtham + Reception · Full Looks',
  'reception-sangeet': 'HD Reception Makeup, Advanced Hair, 1 Saree Drape',
  'bridal-trial': 'Full Consultation, Makeup Trial',
  'bridal-engagement': 'HD Engagement Makeup, Hair, 1 Saree Drape',
  'party-makeup-hair': 'Party Makeup & Hairstyling (No Draping)',
};

const GROOM_CARD_SUBTITLES: Record<string, string> = {
  'groom-hd': 'HD Matte Face, Hair Styling, Beard Neatening',
  'groom-combo': 'Muhurtham + Reception · Full Grooming',
  'groom-party': 'Natural grooming, haircut styling, subtle finish',
};

const ROLE_TAB_ORDER: BookingSectionId[] = ['bride', 'bridesmaid', 'groom', 'custom'];

function getBridesmaidRadioId(bm: PersonBooking): BridesmaidRadioId {
  if (bm.serviceId === 'bridesmaid-makeover') return 'all-3';
  if (bm.serviceId === 'saree-draping') return 'drape-only';
  const ev = bm.events[0];
  if (!ev) return 'all-3';
  const { makeup, hairstyling, sareeDraping } = ev.styling;
  if (makeup && hairstyling && sareeDraping) return 'all-3';
  if (makeup && hairstyling) return 'makeup-hair';
  if (makeup && !hairstyling && !sareeDraping) return 'makeup-only';
  if (!makeup && hairstyling && !sareeDraping) return 'hair-only';
  if (!makeup && !hairstyling && sareeDraping) return 'drape-only';
  if (bm.serviceId === 'bridesmaid-only-hair') return 'hair-only';
  if (bm.serviceId === 'bridesmaid-only-draping') return 'drape-only';
  return 'makeup-only';
}

function adjustDrapesByDelta(
  drapes: DrapeSelection,
  delta: number,
  minTotal: number
): DrapeSelection {
  const maxTotal = BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent;
  const currentTotal = getTotalDrapes(drapes);
  const targetTotal = clampInt(currentTotal + delta, minTotal, maxTotal);
  if (targetTotal === currentTotal) return drapes;
  if (targetTotal > currentTotal) {
    return {
      ...drapes,
      traditional: drapes.traditional + (targetTotal - currentTotal),
    };
  }
  let toRemove = currentTotal - targetTotal;
  let { custom, bridalModern, traditional, customNote } = drapes;
  const take = (val: number) => {
    const used = Math.min(val, toRemove);
    toRemove -= used;
    return val - used;
  };
  custom = take(custom);
  bridalModern = take(bridalModern);
  traditional = take(traditional);
  if (custom === 0) customNote = '';
  return { traditional, bridalModern, custom, customNote };
}

function useIsMobileCardStack(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isMobile;
}

export function ServicesStepPlanner({
  state,
  onStateChange,
  activeTab: controlledTab,
  onActiveTabChange,
  activeBridesmaidIdx: controlledBmIdx,
  onActiveBridesmaidIdxChange,
}: ServicesStepPlannerProps) {
  const [internalTab, setInternalTab] = useState<BookingSectionId>('bride');
  const [internalBmIdx, setInternalBmIdx] = useState<number>(0);
  const [activeBrideDrapeEventKey, setActiveBrideDrapeEventKey] = useState<EventKey>('muhurtham');
  const [activeCustomId, setActiveCustomId] = useState<CustomOccasionId>('babyshower');
  const isMobileStack = useIsMobileCardStack();

  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (next: BookingSectionId) => {
    setInternalTab(next);
    onActiveTabChange?.(next);
  };

  const activeBridesmaidIdx = controlledBmIdx ?? internalBmIdx;
  const setActiveBridesmaidIdx = (next: number) => {
    setInternalBmIdx(next);
    onActiveBridesmaidIdxChange?.(next);
  };

  // Keep activeBridesmaidIdx in bounds if count shrinks
  useEffect(() => {
    if (state.bridesmaids.length > 0 && activeBridesmaidIdx >= state.bridesmaids.length) {
      setActiveBridesmaidIdx(state.bridesmaids.length - 1);
    }
  }, [state.bridesmaids.length, activeBridesmaidIdx]);

  // Keep activeBrideDrapeEventKey valid when bride service changes
  useEffect(() => {
    const firstDrapeEvent = state.bride.events.find((e) => e.styling.sareeDraping);
    if (
      firstDrapeEvent &&
      !state.bride.events.some(
        (e) => e.eventKey === activeBrideDrapeEventKey && e.styling.sareeDraping
      )
    ) {
      setActiveBrideDrapeEventKey(firstDrapeEvent.eventKey);
    }
  }, [state.bride.serviceId, state.bride.events, activeBrideDrapeEventKey]);

  // Keep activeCustomId valid
  useEffect(() => {
    if (
      state.customOccasions.length > 0 &&
      !state.customOccasions.some((o) => o.occasionId === activeCustomId)
    ) {
      setActiveCustomId(state.customOccasions[0].occasionId);
    }
  }, [state.customOccasions, activeCustomId]);

  const brideSvc = SERVICE_BY_ID[state.bride.serviceId];
  const groomSvc = GROOM_SERVICE_BY_ID[state.groom.serviceId];
  const sameDateRecSangeet = isReceptionSangeetSameDate(state.bride, state.includeBride);

  const anySectionSelected =
    state.includeBride ||
    state.includeGroom ||
    (state.includeBridesmaids && state.bridesmaids.length > 0) ||
    (state.includeCustomMakeover && state.customOccasions.length > 0);

  const bmCount = state.includeBridesmaids ? state.bridesmaids.length : 0;
  const activeBridesmaid =
    bmCount > 0
      ? state.bridesmaids[Math.min(activeBridesmaidIdx, state.bridesmaids.length - 1)]
      : null;

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % ROLE_TAB_ORDER.length;
    else if (e.key === 'ArrowLeft')
      nextIdx = (idx - 1 + ROLE_TAB_ORDER.length) % ROLE_TAB_ORDER.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = ROLE_TAB_ORDER.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      setActiveTab(ROLE_TAB_ORDER[nextIdx]);
    }
  };

  const applyBridesmaidRadio = (
    bmIdx: number,
    option: (typeof BRIDESMAID_RADIO_OPTIONS)[number]
  ) => {
    onStateChange((prev) => {
      const target = prev.bridesmaids[bmIdx];
      if (!target) return prev;
      const existingEvents =
        target.events.length > 0 && SERVICE_BY_ID[target.serviceId]?.allowMultipleEvents
          ? target.events
          : [createEventEntry(option.serviceId, 'muhurtham', true)];

      const nextEvents = existingEvents.map((ev) => {
        const nextDrapes = option.styling.sareeDraping
          ? getTotalDrapes(ev.drapes) > 0
            ? ev.drapes
            : createDefaultActiveDrapes()
          : createEmptyDrapes();
        return {
          ...ev,
          styling: { ...option.styling },
          drapes: nextDrapes,
        };
      });

      const nextList = prev.bridesmaids.map((bm, i) =>
        i === bmIdx
          ? {
              ...bm,
              serviceId: option.serviceId,
              events: nextEvents,
            }
          : bm
      );
      return { ...prev, bridesmaids: nextList };
    });
  };

  const renderBrideDrawer = (inlineMobile = false) => {
    if (!state.includeBride) return null;
    const drapeableEvents = state.bride.events.filter((e) => {
      if (!e.styling.sareeDraping) return false;
      if (sameDateRecSangeet && e.eventKey === 'sangeet') return false;
      return true;
    });

    const activeDrapeEntry =
      drapeableEvents.find((e) => e.eventKey === activeBrideDrapeEventKey) ??
      drapeableEvents[0] ??
      null;

    const extraDrapesCount = activeDrapeEntry
      ? Math.max(0, getTotalDrapes(activeDrapeEntry.drapes) - 1)
      : 0;

    return (
      <div
        className={`cb-connected-drawer${inlineMobile ? ' cb-connected-drawer--inline-mobile' : ''}`}
      >
        <div className="cb-included-strip" aria-label="Included styling for Bride">
          <span className="cb-included-strip__label">Included (1 Person):</span>
          {brideSvc.stylingRules.makeup !== 'disabled' && (
            <span className="cb-included-item">
              <Check size={13} aria-hidden="true" />
              <span>Makeup</span>
            </span>
          )}
          {brideSvc.stylingRules.hairstyling !== 'disabled' && (
            <span className="cb-included-item">
              <Check size={13} aria-hidden="true" />
              <span>Hairstyle</span>
            </span>
          )}
          {brideSvc.stylingRules.sareeDraping !== 'disabled' && (
            <span className="cb-included-item">
              <Check size={13} aria-hidden="true" />
              <span>1 Saree Draping</span>
            </span>
          )}
        </div>

        {activeDrapeEntry && (
          <>
            <hr className="cb-drawer-divider" />

            <div className="cb-drawer-head">
              <div>
                <div className="cb-drawer-kicker">Extra Saree Draping (For Bride)</div>
                <div className="cb-stepper-row__sub">
                  Additional saree / pleat change on event day
                </div>
              </div>

              {drapeableEvents.length > 1 && (
                <div className="cb-subtabs-row" role="tablist" aria-label="Bride drape ceremony">
                  {drapeableEvents.map((ev) => {
                    const isCurrent = ev.eventKey === activeDrapeEntry.eventKey;
                    return (
                      <button
                        key={ev.eventKey}
                        type="button"
                        role="tab"
                        aria-selected={isCurrent}
                        className={`cb-subtab-btn${isCurrent ? ' is-active' : ''}`}
                        onClick={() => setActiveBrideDrapeEventKey(ev.eventKey)}
                      >
                        {EVENT_LABELS[ev.eventKey]} Drape
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="cb-stepper-row">
              <div className="cb-stepper-row__copy">
                <span className="cb-stepper-row__title">
                  Extra Saree Draping (Traditional / Modern)
                </span>
                <span className="cb-stepper-row__sub">
                  1 included with package · {extraDrapesCount} extra selected
                </span>
              </div>

              <div
                className="cb-qty-stepper"
                role="group"
                aria-label="Extra saree draping for Bride"
              >
                <button
                  type="button"
                  className="cb-qty-stepper__btn"
                  aria-label="Decrease extra saree draping"
                  disabled={extraDrapesCount <= 0}
                  onClick={() =>
                    onStateChange((prev) =>
                      updatePersonEvent(prev, state.bride.id, activeDrapeEntry.eventKey, (cur) => ({
                        ...cur,
                        drapes: adjustDrapesByDelta(cur.drapes, -1, 1),
                      }))
                    )
                  }
                >
                  −
                </button>
                <span className="cb-qty-stepper__val" aria-live="polite">
                  {extraDrapesCount}
                </span>
                <button
                  type="button"
                  className="cb-qty-stepper__btn"
                  aria-label="Increase extra saree draping"
                  disabled={
                    getTotalDrapes(activeDrapeEntry.drapes) >=
                    BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent
                  }
                  onClick={() =>
                    onStateChange((prev) =>
                      updatePersonEvent(prev, state.bride.id, activeDrapeEntry.eventKey, (cur) => ({
                        ...cur,
                        drapes: adjustDrapesByDelta(cur.drapes, 1, 1),
                      }))
                    )
                  }
                >
                  +
                </button>
              </div>
            </div>

            <details className="cb-drape-details">
              <summary>Customize drape category (Traditional / Bridal / Custom)</summary>
              <div className="cb-drape-details__body">
                <DrapeSummaryDisclosure
                  idPrefix={`bride-${activeDrapeEntry.eventKey}`}
                  labelPrefix={
                    drapeableEvents.length > 1
                      ? EVENT_LABELS[activeDrapeEntry.eventKey]
                      : undefined
                  }
                  drapes={activeDrapeEntry.drapes}
                  includedCount={1}
                  note="1 drape included · Extra sarees added to actual budget"
                  onChangeDrapes={(nextDrapes) =>
                    onStateChange((prev) =>
                      updatePersonEvent(prev, state.bride.id, activeDrapeEntry.eventKey, (cur) => ({
                        ...cur,
                        drapes: nextDrapes,
                      }))
                    )
                  }
                />
              </div>
            </details>
          </>
        )}
      </div>
    );
  };

  const renderGroomDrawer = (inlineMobile = false) => {
    if (!state.includeGroom) return null;
    const dhotiCount = state.groom.dhotiCount ?? (state.groom.dhotiPleating ? 1 : 0);

    return (
      <div
        className={`cb-connected-drawer${inlineMobile ? ' cb-connected-drawer--inline-mobile' : ''}`}
      >
        <div className="cb-included-strip" aria-label="Included grooming for Groom">
          <span className="cb-included-strip__label">Included (1 Person):</span>
          {groomSvc.includedServices.map((item) => (
            <span key={item} className="cb-included-item">
              <Check size={13} aria-hidden="true" />
              <span>{item === 'HD Matte Makeup' ? 'HD Matte Grooming' : item}</span>
            </span>
          ))}
          <span className="cb-included-item">
            <Check size={13} aria-hidden="true" />
            <span>Beard &amp; Brow Neatening</span>
          </span>
        </div>

        {groomSvc.allowSingleEventSwitch && (
          <div className="cb-chip-group">
            <span className="cb-chip-group__label">Ceremony</span>
            <div className="cb-chips-row" role="group" aria-label="Groom ceremony">
              {GROOM_EVENT_OPTIONS.filter(
                (evOpt) => !groomSvc.eventOptions || groomSvc.eventOptions.includes(evOpt.key)
              ).map((evOpt) => {
                const isSelected = state.groom.events[0]?.eventKey === evOpt.key;
                return (
                  <button
                    key={evOpt.key}
                    type="button"
                    className={`cb-choice-chip${isSelected ? ' is-active' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() =>
                      onStateChange((prev) =>
                        setGroomSingleEvent(prev, evOpt.key as GroomEventKey)
                      )
                    }
                  >
                    <span className="cb-choice-chip__box" aria-hidden="true">
                      {isSelected && <Check size={10} strokeWidth={3} />}
                    </span>
                    <span>{evOpt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <hr className="cb-drawer-divider" />

        <div className="cb-drawer-kicker">Optional Add-On: Silk Veshti / Dhoti Draping</div>

        <div className="cb-stepper-row">
          <div className="cb-stepper-row__copy">
            <span className="cb-stepper-row__title">
              Silk Veshti / Dhoti Draping (Traditional pleating &amp; setting)
            </span>
            <span className="cb-stepper-row__sub">
              {formatInr(GROOM_DHOTI_PLEATING_ADDON_INR)} / drape per event · Active package rate:{' '}
              {formatInr(getGroomBasePriceInr(state.groom.serviceId, state.includeBride))}
              {groomSvc.pairedWithBridePriceInr < groomSvc.standalonePriceInr && state.includeBride
                ? ' (Paired with Bride rate)'
                : ''}
            </span>
          </div>

          <div
            className="cb-qty-stepper"
            role="group"
            aria-label="Silk Veshti and Dhoti Draping count"
          >
            <button
              type="button"
              className="cb-qty-stepper__btn"
              aria-label="Decrease Silk Veshti draping count"
              disabled={dhotiCount <= 0}
              onClick={() =>
                onStateChange((prev) => setGroomDhotiCount(prev, dhotiCount - 1))
              }
            >
              −
            </button>
            <span className="cb-qty-stepper__val" aria-live="polite">
              {dhotiCount}
            </span>
            <button
              type="button"
              className="cb-qty-stepper__btn"
              aria-label="Increase Silk Veshti draping count"
              disabled={dhotiCount >= 5}
              onClick={() =>
                onStateChange((prev) => setGroomDhotiCount(prev, dhotiCount + 1))
              }
            >
              +
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderCustomDrawer = (entry: CustomOccasionBooking, inlineMobile = false) => {
    const cfg = CUSTOM_OCCASION_BY_ID[entry.occasionId];
    const addons = entry.guestAddons ?? { makeup: 0, hairstyling: 0, sareeDraping: 0 };

    const addonRows: {
      key: StylingOptionKey;
      title: string;
      subtitle: string;
      qty: number;
    }[] = [
      {
        key: 'makeup',
        title: 'Additional Makeup',
        subtitle: 'Natural party / festive finish',
        qty: addons.makeup,
      },
      {
        key: 'hairstyling',
        title: 'Additional Hairstyling',
        subtitle: 'Braids, sleek buns, or waves',
        qty: addons.hairstyling,
      },
      {
        key: 'sareeDraping',
        title: 'Additional Saree Draping',
        subtitle: 'Traditional, bridal, or modern pleating',
        qty: addons.sareeDraping,
      },
    ];

    return (
      <div
        className={`cb-connected-drawer${inlineMobile ? ' cb-connected-drawer--inline-mobile' : ''}`}
      >
        <div className="cb-drawer-head">
          <span className="cb-drawer-kicker">
            {cfg.name} · Included &amp; Guest Add-Ons
          </span>

          {!inlineMobile && state.customOccasions.length > 1 && (
            <div className="cb-subtabs-row" role="tablist" aria-label="Selected custom occasions">
              {state.customOccasions.map((item) => {
                const itemCfg = CUSTOM_OCCASION_BY_ID[item.occasionId];
                const isCurrent = item.occasionId === entry.occasionId;
                return (
                  <button
                    key={item.occasionId}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    className={`cb-subtab-btn${isCurrent ? ' is-active' : ''}`}
                    onClick={() => setActiveCustomId(item.occasionId)}
                  >
                    {itemCfg.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="cb-included-strip">
          <span className="cb-included-strip__label">Base Package Included (1 Person):</span>
          <span className="cb-included-item">
            <Check size={13} aria-hidden="true" />
            <span>Makeup</span>
          </span>
          <span className="cb-included-item">
            <Check size={13} aria-hidden="true" />
            <span>Hairstyling</span>
          </span>
          <span className="cb-included-item">
            <Check size={13} aria-hidden="true" />
            <span>Saree Draping</span>
          </span>
        </div>

        <div className="cb-drawer-kicker">Add-On Services (By Head Count)</div>

        {addonRows.map((row) => (
          <div key={row.key} className="cb-stepper-row">
            <div className="cb-stepper-row__copy">
              <span className="cb-stepper-row__title">{row.title}</span>
              <span className="cb-stepper-row__sub">{row.subtitle}</span>
            </div>

            <div
              className="cb-qty-stepper"
              role="group"
              aria-label={`${cfg.name} ${row.title}`}
            >
              <button
                type="button"
                className="cb-qty-stepper__btn"
                aria-label={`Decrease ${row.title}`}
                disabled={row.qty <= 0}
                onClick={() =>
                  onStateChange((prev) =>
                    setCustomOccasionAddonQty(prev, entry.occasionId, row.key, row.qty - 1)
                  )
                }
              >
                −
              </button>
              <span className="cb-qty-stepper__val" aria-live="polite">
                {row.qty}
              </span>
              <button
                type="button"
                className="cb-qty-stepper__btn"
                aria-label={`Increase ${row.title}`}
                disabled={row.qty >= 10}
                onClick={() =>
                  onStateChange((prev) =>
                    setCustomOccasionAddonQty(prev, entry.occasionId, row.key, row.qty + 1)
                  )
                }
              >
                +
              </button>
            </div>
          </div>
        ))}

        {entry.styling.sareeDraping && (
          <details className="cb-drape-details">
            <summary>Customize base saree drape category</summary>
            <div className="cb-drape-details__body">
              <DrapeSummaryDisclosure
                idPrefix={`custom-${entry.occasionId}`}
                drapes={entry.drapes}
                includedCount={1}
                note="1 drape included in base package · Extra sarees added to actual budget"
                onChangeDrapes={(nextDrapes) =>
                  onStateChange((prev) =>
                    updateCustomOccasion(prev, entry.occasionId, (cur) => ({
                      ...cur,
                      drapes: nextDrapes,
                    }))
                  )
                }
              />
            </div>
          </details>
        )}
      </div>
    );
  };

  const tabMeta: {
    id: BookingSectionId;
    label: string;
    count: number;
  }[] = [
    { id: 'bride', label: 'Bride', count: state.includeBride ? 1 : 0 },
    {
      id: 'bridesmaid',
      label: 'Bridesmaid',
      count: state.includeBridesmaids ? state.bridesmaids.length : 0,
    },
    { id: 'groom', label: 'Groom', count: state.includeGroom ? 1 : 0 },
    {
      id: 'custom',
      label: 'Custom Makeover',
      count: state.includeCustomMakeover ? state.customOccasions.length : 0,
    },
  ];

  const desktopCustomEntry =
    state.customOccasions.find((o) => o.occasionId === activeCustomId) ??
    state.customOccasions[0] ??
    null;

  return (
    <div className="cb-section-stack">
      {!anySectionSelected && (
        <div className="booking-alert booking-alert--error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>
            Select at least one service across <strong>Bride</strong>,{' '}
            <strong>Bridesmaid</strong>, <strong>Groom</strong>, or{' '}
            <strong>Custom Makeover</strong> to proceed.
          </span>
        </div>
      )}

      {/* Unified Single-Row Role Tablist */}
      <div
        className="cb-role-tablist"
        role="tablist"
        aria-label="Consultation service categories"
      >
        {tabMeta.map((tab, idx) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`cb-tab-${tab.id}`}
              aria-controls={`cb-panel-${tab.id}`}
              aria-selected={isActive}
              className={`cb-role-tab${isActive ? ' is-active' : ''}${
                tab.count > 0 ? ' is-has-items' : ''
              }`}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              {isActive && <span className="cb-role-tab__dot" aria-hidden="true" />}
              <span>{tab.label}</span>
              {tab.count > 0 && <span className="cb-role-tab__badge">{tab.count}</span>}
            </button>
          );
        })}
      </div>

      {/* Active Role Tabpanel */}
      <div
        id={`cb-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`cb-tab-${activeTab}`}
        className="cb-section-stack"
      >
        {/* TAB 1: BRIDE */}
        {activeTab === 'bride' && (
          <>
            <p className="cb-panel-eyebrow">Bride · Choose Package</p>
            <div className="cb-cards-grid cb-cards-grid--2col">
              {BRIDE_SERVICES.map((svc) => {
                const isSelected = state.includeBride && state.bride.serviceId === svc.id;
                return (
                  <React.Fragment key={svc.id}>
                    <button
                      type="button"
                      className={`cb-service-card${isSelected ? ' is-selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() =>
                        onStateChange((prev) =>
                          isSelected ? setIncludeBride(prev, false) : setBrideService(prev, svc.id)
                        )
                      }
                    >
                      <div className="cb-service-card__top">
                        <span className="cb-service-card__title">{svc.name}</span>
                        {isSelected && (
                          <span className="cb-service-card__badge">
                            <Check size={11} strokeWidth={3} aria-hidden="true" />
                            <span>Added</span>
                          </span>
                        )}
                      </div>
                      <span className="cb-service-card__sub">
                        {BRIDE_CARD_SUBTITLES[svc.id] ?? svc.shortTag}
                      </span>
                    </button>
                    {isMobileStack && isSelected && renderBrideDrawer(true)}
                  </React.Fragment>
                );
              })}
            </div>
            {!isMobileStack && renderBrideDrawer(false)}
          </>
        )}

        {/* TAB 2: BRIDESMAID */}
        {activeTab === 'bridesmaid' && (
          <>
            <p className="cb-panel-eyebrow">Bridesmaid &amp; Guest Makeover</p>

            <div className="cb-bm-headcount-bar">
              <span className="cb-bm-headcount-bar__label">
                Number of Bridesmaids / Guests:
              </span>
              <div
                className="cb-qty-stepper"
                role="group"
                aria-label="Number of bridesmaids or guests"
              >
                <button
                  type="button"
                  className="cb-qty-stepper__btn"
                  aria-label="Decrease number of bridesmaids"
                  disabled={bmCount <= 0}
                  onClick={() =>
                    onStateChange((prev) => {
                      if (!prev.includeBridesmaids || prev.bridesmaids.length <= 1) {
                        return setIncludeBridesmaids(prev, false);
                      }
                      return setBridesmaidCount(prev, prev.bridesmaids.length - 1);
                    })
                  }
                >
                  −
                </button>
                <span className="cb-qty-stepper__val" aria-live="polite">
                  {bmCount}
                </span>
                <button
                  type="button"
                  className="cb-qty-stepper__btn"
                  aria-label="Increase number of bridesmaids"
                  disabled={bmCount >= BOOKING_ASSUMPTIONS.maxBridesmaids}
                  onClick={() =>
                    onStateChange((prev) => {
                      if (!prev.includeBridesmaids) {
                        return setIncludeBridesmaids({ ...prev, bridesmaidCount: 1 }, true);
                      }
                      return setBridesmaidCount(prev, prev.bridesmaids.length + 1);
                    })
                  }
                >
                  +
                </button>
              </div>
            </div>

            {bmCount === 0 || !activeBridesmaid ? (
              <div className="cb-connected-drawer">
                <p className="cb-stepper-row__sub" style={{ margin: 0 }}>
                  No bridesmaids or guests added yet. Increase the count above (1–3) to configure
                  each person’s services and ceremonies.
                </p>
                <button
                  type="button"
                  className="cb-btn-secondary"
                  onClick={() => {
                    onStateChange((prev) =>
                      setIncludeBridesmaids({ ...prev, bridesmaidCount: 1 }, true)
                    );
                    setActiveBridesmaidIdx(0);
                  }}
                >
                  + Add Bridesmaid (Person 1)
                </button>
              </div>
            ) : (
              <>
                <div
                  className="cb-person-tabs"
                  role="tablist"
                  aria-label="Select bridesmaid person"
                >
                  {state.bridesmaids.map((bm, idx) => {
                    const isSelected = idx === activeBridesmaidIdx;
                    return (
                      <button
                        key={bm.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        className={`cb-person-tab${isSelected ? ' is-active' : ''}`}
                        onClick={() => setActiveBridesmaidIdx(idx)}
                      >
                        {isSelected && <span className="cb-person-tab__dot" aria-hidden="true" />}
                        <span>Person {idx + 1}</span>
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const bmIdx = Math.min(activeBridesmaidIdx, state.bridesmaids.length - 1);
                  const bm = state.bridesmaids[bmIdx];
                  const bmSvc = SERVICE_BY_ID[bm.serviceId];
                  const activeRadioId = getBridesmaidRadioId(bm);
                  const drapeEvents = bm.events.filter((e) => e.styling.sareeDraping);
                  const isDrapeOnly = activeRadioId === 'drape-only';

                  return (
                    <div className="cb-connected-drawer">
                      <div className="cb-drawer-kicker">
                        Person {bmIdx + 1} Services &amp; Ceremonies
                      </div>

                      <div className="cb-chip-group">
                        <span className="cb-chip-group__label">Service Type (Choose One)</span>
                        <div
                          className="cb-chips-row"
                          role="radiogroup"
                          aria-label={`Person ${bmIdx + 1} service type`}
                        >
                          {BRIDESMAID_RADIO_OPTIONS.map((opt) => {
                            const isSelected = activeRadioId === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                role="radio"
                                aria-checked={isSelected}
                                className={`cb-choice-chip${isSelected ? ' is-active' : ''}`}
                                onClick={() => applyBridesmaidRadio(bmIdx, opt)}
                              >
                                <span className="cb-choice-chip__box" aria-hidden="true">
                                  {isSelected && <Check size={10} strokeWidth={3} />}
                                </span>
                                <span>{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {bmSvc.allowMultipleEvents && (
                        <div className="cb-chip-group">
                          <span className="cb-chip-group__label">
                            Ceremonies (Multi-Select)
                          </span>
                          <div
                            className="cb-chips-row"
                            role="group"
                            aria-label={`Person ${bmIdx + 1} ceremonies`}
                          >
                            {BRIDESMAID_EVENT_OPTIONS.map((evOpt) => {
                              const isSelected = bm.events.some((e) => e.eventKey === evOpt.key);
                              return (
                                <button
                                  key={evOpt.key}
                                  type="button"
                                  className={`cb-choice-chip${isSelected ? ' is-active' : ''}`}
                                  aria-pressed={isSelected}
                                  onClick={() =>
                                    onStateChange((prev) =>
                                      toggleBridesmaidEvent(
                                        prev,
                                        bmIdx,
                                        evOpt.key as BridesmaidEventKey
                                      )
                                    )
                                  }
                                >
                                  <span className="cb-choice-chip__box" aria-hidden="true">
                                    {isSelected && <Check size={10} strokeWidth={3} />}
                                  </span>
                                  <span>{evOpt.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {drapeEvents.length > 0 && (
                        <>
                          <hr className="cb-drawer-divider" />
                          <div className="cb-drawer-kicker">
                            {isDrapeOnly ? 'Saree Draping Count' : 'Extra Saree Draping'}
                          </div>
                          {drapeEvents.map((ev) => {
                            const included =
                              bm.serviceId === 'saree-draping' || isDrapeOnly ? 0 : 1;
                            const total = getTotalDrapes(ev.drapes);
                            const displayedCount =
                              included > 0 ? Math.max(0, total - included) : total;
                            const minTotal = included > 0 ? 1 : 1;

                            return (
                              <div key={ev.eventKey} className="cb-stepper-row">
                                <div className="cb-stepper-row__copy">
                                  <span className="cb-stepper-row__title">
                                    {drapeEvents.length > 1
                                      ? `${EVENT_LABELS[ev.eventKey]} · ${
                                          isDrapeOnly ? 'Sarees' : 'Extra Sarees'
                                        }`
                                      : isDrapeOnly
                                        ? 'Sarees to drape on event day'
                                        : 'Additional saree / pleat styling on event day'}
                                  </span>
                                  <span className="cb-stepper-row__sub">
                                    {included > 0
                                      ? '1 drape included in bundle'
                                      : 'Each saree billed per drape category'}
                                  </span>
                                </div>

                                <div
                                  className="cb-qty-stepper"
                                  role="group"
                                  aria-label={`Person ${bmIdx + 1} ${EVENT_LABELS[ev.eventKey]} saree count`}
                                >
                                  <button
                                    type="button"
                                    className="cb-qty-stepper__btn"
                                    aria-label="Decrease saree count"
                                    disabled={total <= minTotal}
                                    onClick={() =>
                                      onStateChange((prev) =>
                                        updatePersonEvent(prev, bm.id, ev.eventKey, (cur) => ({
                                          ...cur,
                                          drapes: adjustDrapesByDelta(cur.drapes, -1, minTotal),
                                        }))
                                      )
                                    }
                                  >
                                    −
                                  </button>
                                  <span className="cb-qty-stepper__val" aria-live="polite">
                                    {displayedCount}
                                  </span>
                                  <button
                                    type="button"
                                    className="cb-qty-stepper__btn"
                                    aria-label="Increase saree count"
                                    disabled={total >= BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent}
                                    onClick={() =>
                                      onStateChange((prev) =>
                                        updatePersonEvent(prev, bm.id, ev.eventKey, (cur) => ({
                                          ...cur,
                                          drapes: adjustDrapesByDelta(cur.drapes, 1, minTotal),
                                        }))
                                      )
                                    }
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </>
                      )}
                    </div>
                  );
                })()}
              </>
            )}
          </>
        )}

        {/* TAB 3: GROOM */}
        {activeTab === 'groom' && (
          <>
            <p className="cb-panel-eyebrow">Groom · Choose Package</p>
            <div className="cb-cards-grid cb-cards-grid--3col">
              {GROOM_SERVICES.map((svc) => {
                const isSelected = state.includeGroom && state.groom.serviceId === svc.id;
                return (
                  <React.Fragment key={svc.id}>
                    <button
                      type="button"
                      className={`cb-service-card${isSelected ? ' is-selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() =>
                        onStateChange((prev) =>
                          isSelected ? setIncludeGroom(prev, false) : setGroomService(prev, svc.id)
                        )
                      }
                    >
                      <div className="cb-service-card__top">
                        <span className="cb-service-card__title">{svc.name}</span>
                        {isSelected && (
                          <span className="cb-service-card__badge">
                            <Check size={11} strokeWidth={3} aria-hidden="true" />
                            <span>Added</span>
                          </span>
                        )}
                      </div>
                      <span className="cb-service-card__sub">
                        {GROOM_CARD_SUBTITLES[svc.id] ?? svc.subtitle}
                      </span>
                    </button>
                    {isMobileStack && isSelected && renderGroomDrawer(true)}
                  </React.Fragment>
                );
              })}
            </div>
            {!isMobileStack && renderGroomDrawer(false)}
          </>
        )}

        {/* TAB 4: CUSTOM MAKEOVER */}
        {activeTab === 'custom' && (
          <>
            <p className="cb-panel-eyebrow">Custom Makeover · Choose Occasions</p>
            <div className="cb-cards-grid cb-cards-grid--2col">
              {CUSTOM_MAKEOVER_OCCASIONS.map((occ) => {
                const activeEntry = state.customOccasions.find((o) => o.occasionId === occ.id);
                const isSelected = state.includeCustomMakeover && Boolean(activeEntry);
                return (
                  <React.Fragment key={occ.id}>
                    <button
                      type="button"
                      className={`cb-service-card${isSelected ? ' is-selected' : ''}`}
                      aria-pressed={isSelected}
                      onClick={() => {
                        onStateChange((prev) => toggleCustomOccasion(prev, occ.id));
                        if (!isSelected) setActiveCustomId(occ.id);
                      }}
                    >
                      <div className="cb-service-card__top">
                        <span className="cb-service-card__title">{occ.name}</span>
                        {isSelected && (
                          <span className="cb-service-card__badge">
                            <Check size={11} strokeWidth={3} aria-hidden="true" />
                            <span>Selected</span>
                          </span>
                        )}
                      </div>
                      <span className="cb-service-card__sub">
                        Base Package: Makeup · Hair · Draping
                      </span>
                    </button>
                    {isMobileStack && activeEntry && renderCustomDrawer(activeEntry, true)}
                  </React.Fragment>
                );
              })}
            </div>
            {!isMobileStack && desktopCustomEntry && renderCustomDrawer(desktopCustomEntry, false)}
          </>
        )}
      </div>
    </div>
  );
}
