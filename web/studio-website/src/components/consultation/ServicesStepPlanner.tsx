import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Crown,
  Flower2,
  Home,
  Layers,
  Palette,
  PartyPopper,
  Plus,
  Scissors,
  Sparkles,
  UserCheck,
  Users,
  Wand2,
} from 'lucide-react';
import GlideSelect from '../reactbits/GlideSelect/GlideSelect';
import GooeySwitch from '../uiverse/GooeySwitch/GooeySwitch';
import { DrapeSummaryDisclosure } from './DrapeSummaryDisclosure';
import { LiveConsultationPlanCard } from './LiveConsultationPlanCard';
import { MultipleSelector } from '../spectrum-ui/MultipleSelector';
import {
  ConnectSourceEmptyState,
  type ConnectSourceOption,
} from '../spectrum-ui/ConnectSourceEmptyState';
import {
  BOOKING_ASSUMPTIONS,
  BRIDESMAID_EVENT_OPTIONS,
  BRIDESMAID_SERVICE_OPTIONS,
  BRIDE_SERVICES,
  CUSTOM_MAKEOVER_OCCASIONS,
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
  type GroomEventKey,
  type GroomServiceId,
  type ServiceId,
  type StylingOptionKey,
} from '../../config/bookingConfig';
import {
  getGroomBasePriceInr,
  isReceptionSangeetSameDate,
  setBrideService,
  setBridesmaidCount,
  setBridesmaidService,
  setGroomDhotiPleating,
  setGroomService,
  setGroomSingleEvent,
  setIncludeBride,
  setIncludeBridesmaids,
  setIncludeCustomMakeover,
  setIncludeGroom,
  toggleBridesmaidEvent,
  toggleCustomOccasion,
  toggleCustomOccasionStyling,
  toggleEventStyling,
  updateCustomOccasion,
  updatePersonEvent,
  type ConsultationState,
} from '../../utils/bookingLogic';

const STYLING_OPTION_LABELS: { key: StylingOptionKey; label: string }[] = [
  { key: 'makeup', label: 'Makeup' },
  { key: 'hairstyling', label: 'Hairstyle' },
  { key: 'sareeDraping', label: 'Saree Draping' },
];

interface ServicesStepPlannerProps {
  state: ConsultationState;
  onStateChange: React.Dispatch<React.SetStateAction<ConsultationState>>;
  activeTab?: BookingSectionId;
  onActiveTabChange?: (tab: BookingSectionId) => void;
}

export function ServicesStepPlanner({
  state,
  onStateChange,
  activeTab: controlledTab,
  onActiveTabChange,
}: ServicesStepPlannerProps) {
  const [internalTab, setInternalTab] = useState<BookingSectionId>('bride');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = (next: BookingSectionId) => {
    setInternalTab(next);
    onActiveTabChange?.(next);
  };
  const [activeBridesmaidIdx, setActiveBridesmaidIdx] = useState<number>(0);

  // Keep activeBridesmaidIdx in bounds if bridesmaid count shrinks
  useEffect(() => {
    if (state.bridesmaids.length > 0 && activeBridesmaidIdx >= state.bridesmaids.length) {
      setActiveBridesmaidIdx(state.bridesmaids.length - 1);
    }
  }, [state.bridesmaids.length, activeBridesmaidIdx]);

  const brideSvc = SERVICE_BY_ID[state.bride.serviceId];
  const groomSvc = GROOM_SERVICE_BY_ID[state.groom.serviceId];
  const sameDateRecSangeet = isReceptionSangeetSameDate(state.bride, state.includeBride);

  const anySectionSelected =
    state.includeBride ||
    state.includeGroom ||
    (state.includeBridesmaids && state.bridesmaids.length > 0) ||
    (state.includeCustomMakeover && state.customOccasions.length > 0);

  const handleToggleSection = (section: BookingSectionId, enabled: boolean) => {
    if (section === 'bride') {
      onStateChange((prev) => setIncludeBride(prev, enabled));
    } else if (section === 'groom') {
      onStateChange((prev) => setIncludeGroom(prev, enabled));
    } else if (section === 'bridesmaid') {
      onStateChange((prev) => setIncludeBridesmaids(prev, enabled));
      if (enabled) setActiveBridesmaidIdx(0);
    } else {
      onStateChange((prev) => setIncludeCustomMakeover(prev, enabled));
    }
    if (enabled) {
      setActiveTab(section);
    }
  };

  const handleJumpToSection = (section: BookingSectionId, bridesmaidIndex?: number) => {
    setActiveTab(section);
    if (section === 'bridesmaid' && typeof bridesmaidIndex === 'number') {
      setActiveBridesmaidIdx(bridesmaidIndex);
    }
  };

  const handleConnectBrideLook = (serviceId: string) => {
    onStateChange((prev) => setBrideService(setIncludeBride(prev, true), serviceId as ServiceId));
    setActiveTab('bride');
  };

  const handleConnectGroomLook = (serviceId: string) => {
    onStateChange((prev) => setGroomService(setIncludeGroom(prev, true), serviceId as GroomServiceId));
    setActiveTab('groom');
  };

  const handleConnectBridesmaidLook = (serviceId: string) => {
    onStateChange((prev) => {
      const enabled = setIncludeBridesmaids(prev, true);
      return setBridesmaidService(enabled, 0, serviceId as ServiceId);
    });
    setActiveBridesmaidIdx(0);
    setActiveTab('bridesmaid');
  };

  const handleConnectCustomOccasion = (occasionId: string) => {
    onStateChange((prev) => {
      const enabled = setIncludeCustomMakeover(prev, true);
      const alreadyHas = enabled.customOccasions.some((o) => o.occasionId === occasionId);
      if (alreadyHas && enabled.customOccasions.length === 1) return enabled;
      const withTarget = alreadyHas
        ? enabled
        : toggleCustomOccasion(enabled, occasionId as CustomOccasionId);
      if (
        !prev.includeCustomMakeover &&
        occasionId !== 'babyshower' &&
        withTarget.customOccasions.length > 1
      ) {
        return toggleCustomOccasion(withTarget, 'babyshower');
      }
      return withTarget;
    });
    setActiveTab('custom');
  };

  const brideQuickSources: ConnectSourceOption[] = BRIDE_SERVICES.map((svc) => ({
    id: svc.id,
    title: svc.name,
    subtitle: svc.shortTag,
    icon: svc.id === 'bridal-trial' ? <Wand2 size={15} /> : <Crown size={15} />,
  }));

  const bridesmaidQuickSources: ConnectSourceOption[] = BRIDESMAID_SERVICE_OPTIONS.map((opt) => {
    const svc = SERVICE_BY_ID[opt.value as ServiceId];
    const icon =
      opt.value === 'bridesmaid-only-hair' ? (
        <Scissors size={15} />
      ) : opt.value === 'bridesmaid-only-draping' || opt.value === 'saree-draping' ? (
        <Layers size={15} />
      ) : opt.value === 'bridesmaid-only-makeup' ? (
        <Palette size={15} />
      ) : (
        <Users size={15} />
      );
    return {
      id: opt.value,
      title: (svc?.name ?? String(opt.label ?? '')).replace('Bridesmaid Looks › ', ''),
      subtitle: svc?.shortTag ?? 'Optional extra',
      icon,
    };
  });

  const customQuickSources: ConnectSourceOption[] = CUSTOM_MAKEOVER_OCCASIONS.map((occ) => ({
    id: occ.id,
    title: occ.name,
    subtitle: 'Makeup · Hair · Draping',
    icon:
      occ.id === 'housewarming' ? (
        <Home size={15} />
      ) : occ.id === 'custom-party' ? (
        <PartyPopper size={15} />
      ) : occ.id === 'babyshower' ? (
        <Flower2 size={15} />
      ) : (
        <Sparkles size={15} />
      ),
  }));

  const groomQuickSources: ConnectSourceOption[] = GROOM_SERVICES.map((svc) => ({
    id: svc.id,
    title: svc.name,
    subtitle:
      svc.id === 'groom-hd'
        ? state.includeBride
          ? `${formatInr(svc.pairedWithBridePriceInr)} with Bride (${formatInr(svc.standalonePriceInr)} solo)`
          : `${formatInr(svc.standalonePriceInr)} solo · ${formatInr(svc.pairedWithBridePriceInr)} with Bride`
        : `${formatInr(svc.standalonePriceInr)} · Muhurtham + Reception`,
    icon: <UserCheck size={15} />,
  }));

  const activeBridesmaid =
    state.includeBridesmaids && state.bridesmaids.length > 0
      ? state.bridesmaids[Math.min(activeBridesmaidIdx, state.bridesmaids.length - 1)]
      : null;

  return (
    <div className="stepper-fields-stack">
      {!anySectionSelected && (
        <div className="booking-alert booking-alert--error" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>
            Select at least one service overall across <strong>Bride</strong>,{' '}
            <strong>Groom</strong>, <strong>Bridesmaid</strong>, or{' '}
            <strong>Custom Makeover</strong>.
          </span>
        </div>
      )}

      <div className="split-planner-grid">
        {/* LEFT COLUMN: Category Tabs + Focused Editor */}
        <div className="split-planner-editor">
          {/* Category Switcher Bar */}
          <div
            className="planner-cat-tabs"
            role="tablist"
            aria-label="Consultation service categories"
          >
            {/* Tab 1: Bride */}
            <div
              className={`planner-cat-tab${activeTab === 'bride' ? ' is-active' : ''}${
                state.includeBride ? ' is-enabled' : ''
              }`}
              data-section="bride"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'bride'}
                className="planner-cat-tab__main"
                onClick={() => setActiveTab('bride')}
              >
                <span className="planner-cat-tab__icon" aria-hidden="true">
                  <Crown size={15} />
                </span>
                <span className="planner-cat-tab__copy">
                  <span className="planner-cat-tab__title-row">
                    <span className="planner-cat-tab__title">Bride</span>
                    <span
                      className={`planner-cat-tab__dot${state.includeBride ? ' is-live' : ''}`}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="planner-cat-tab__sub">
                    {state.includeBride ? brideSvc.shortTag : 'Off'}
                  </span>
                </span>
              </button>
              <GooeySwitch
                checked={state.includeBride}
                onChange={(checked) => handleToggleSection('bride', checked)}
                label={state.includeBride ? 'On' : 'Off'}
              />
            </div>

            {/* Tab 2: Bridesmaid */}
            <div
              className={`planner-cat-tab${activeTab === 'bridesmaid' ? ' is-active' : ''}${
                state.includeBridesmaids ? ' is-enabled' : ''
              }`}
              data-section="bridesmaid"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'bridesmaid'}
                className="planner-cat-tab__main"
                onClick={() => setActiveTab('bridesmaid')}
              >
                <span className="planner-cat-tab__icon" aria-hidden="true">
                  <Users size={15} />
                </span>
                <span className="planner-cat-tab__copy">
                  <span className="planner-cat-tab__title-row">
                    <span className="planner-cat-tab__title">Bridesmaid</span>
                    <span
                      className={`planner-cat-tab__dot${state.includeBridesmaids ? ' is-live' : ''}`}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="planner-cat-tab__sub">
                    {state.includeBridesmaids
                      ? `${state.bridesmaids.length} ${
                          state.bridesmaids.length === 1 ? 'person' : 'people'
                        }`
                      : 'Optional'}
                  </span>
                </span>
              </button>
              <GooeySwitch
                checked={state.includeBridesmaids}
                onChange={(checked) => handleToggleSection('bridesmaid', checked)}
                label={state.includeBridesmaids ? 'On' : 'Off'}
              />
            </div>

            {/* Tab 3: Custom Makeover */}
            <div
              className={`planner-cat-tab${activeTab === 'custom' ? ' is-active' : ''}${
                state.includeCustomMakeover ? ' is-enabled' : ''
              }`}
              data-section="custom"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'custom'}
                className="planner-cat-tab__main"
                onClick={() => setActiveTab('custom')}
              >
                <span className="planner-cat-tab__icon" aria-hidden="true">
                  <Sparkles size={15} />
                </span>
                <span className="planner-cat-tab__copy">
                  <span className="planner-cat-tab__title-row">
                    <span className="planner-cat-tab__title">Custom Makeover</span>
                    <span
                      className={`planner-cat-tab__dot${
                        state.includeCustomMakeover ? ' is-live' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="planner-cat-tab__sub">
                    {state.includeCustomMakeover
                      ? `${state.customOccasions.length} selected`
                      : 'Optional'}
                  </span>
                </span>
              </button>
              <GooeySwitch
                checked={state.includeCustomMakeover}
                onChange={(checked) => handleToggleSection('custom', checked)}
                label={state.includeCustomMakeover ? 'On' : 'Off'}
              />
            </div>

            {/* Tab 4: Groom */}
            <div
              className={`planner-cat-tab${activeTab === 'groom' ? ' is-active' : ''}${
                state.includeGroom ? ' is-enabled' : ''
              }`}
              data-section="groom"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'groom'}
                className="planner-cat-tab__main"
                onClick={() => setActiveTab('groom')}
              >
                <span className="planner-cat-tab__icon" aria-hidden="true">
                  <UserCheck size={15} />
                </span>
                <span className="planner-cat-tab__copy">
                  <span className="planner-cat-tab__title-row">
                    <span className="planner-cat-tab__title">Groom</span>
                    <span
                      className={`planner-cat-tab__dot${state.includeGroom ? ' is-live' : ''}`}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="planner-cat-tab__sub">
                    {state.includeGroom ? groomSvc.shortTag : 'Optional'}
                  </span>
                </span>
              </button>
              <GooeySwitch
                checked={state.includeGroom}
                onChange={(checked) => handleToggleSection('groom', checked)}
                label={state.includeGroom ? 'On' : 'Off'}
              />
            </div>
          </div>

          {/* ACTIVE TAB PANEL */}
          <div key={activeTab} className="planner-stage-card planner-stage-card--spring" role="tabpanel">
            {/* PANEL 1: BRIDE */}
            {activeTab === 'bride' && (
              <div className="planner-panel-stack">
                <ConnectSourceEmptyState
                  hubIcon={<Crown size={16} />}
                  eyebrow={state.includeBride ? brideSvc.shortTag : 'Connect a Bride Service'}
                  heading={
                    state.includeBride
                      ? 'Bride · Choose One Service'
                      : 'Choose your bridal look to begin'
                  }
                  description={
                    state.includeBride
                      ? 'Your active bridal look is connected below. Tap any other look to switch instantly.'
                      : 'Pick a primary bridal package or trial session below to connect it directly to your consultation plan.'
                  }
                  sources={brideQuickSources}
                  connectedIds={state.includeBride ? [state.bride.serviceId] : []}
                  compact={state.includeBride}
                  onConnectSource={handleConnectBrideLook}
                />

                {state.includeBride && (
                  <>
                    <div className="planner-inline-row">
                      <span className="field-label field-label--sub">Included Styling</span>
                      <div className="inline-pills-row" aria-label="Included styling for Bride">
                        {STYLING_OPTION_LABELS.map((opt) => {
                          const rule = brideSvc.stylingRules[opt.key];
                          if (rule === 'disabled') return null;
                          return (
                            <span key={opt.key} className="service-chip is-locked">
                              <Check size={12} aria-hidden="true" />
                              <span>{opt.label}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {state.bride.events.map((entry) => {
                      if (!entry.styling.sareeDraping) return null;
                      if (sameDateRecSangeet && entry.eventKey === 'sangeet') return null;
                      const drapeNote =
                        state.bride.serviceId === 'reception-sangeet' && sameDateRecSangeet
                          ? 'Reception & Sangeet (same date) · 1 drape included · Extra sarees added to actual budget'
                          : `${EVENT_LABELS[entry.eventKey]} · 1 drape included · Extra sarees added to actual budget`;

                      return (
                        <DrapeSummaryDisclosure
                          key={entry.eventKey}
                          idPrefix={`bride-${entry.eventKey}`}
                          labelPrefix={
                            state.bride.events.length > 1 && !sameDateRecSangeet
                              ? EVENT_LABELS[entry.eventKey]
                              : undefined
                          }
                          drapes={entry.drapes}
                          includedCount={1}
                          note={drapeNote}
                          onChangeDrapes={(nextDrapes) =>
                            onStateChange((prev) =>
                              updatePersonEvent(prev, state.bride.id, entry.eventKey, (cur) => ({
                                ...cur,
                                drapes: nextDrapes,
                              }))
                            )
                          }
                        />
                      );
                    })}
                  </>
                )}
              </div>
            )}

            {/* PANEL 2: BRIDESMAID */}
            {activeTab === 'bridesmaid' && (
              <div className="planner-panel-stack">
                {!state.includeBridesmaids || !activeBridesmaid ? (
                  <ConnectSourceEmptyState
                    hubIcon={<Users size={16} />}
                    eyebrow="Connect Bridesmaid Looks"
                    heading="Add 1 to 3 bridesmaids to your plan"
                    description="Start with a full makeover, standalone draping, or an 'Only' look—then add up to 3 people with independent choices."
                    sources={bridesmaidQuickSources}
                    onConnectSource={handleConnectBridesmaidLook}
                  />
                ) : (
                  <>
                    <div className="planner-bm-topbar">
                      <div className="bridesmaid-count-inline">
                        <span className="field-label field-label--sub">Number of bridesmaids</span>
                        <div className="qty-stepper" role="group" aria-label="Number of bridesmaids">
                          <button
                            type="button"
                            className="qty-stepper__btn"
                            aria-label="Decrease bridesmaids"
                            disabled={state.bridesmaidCount <= BOOKING_ASSUMPTIONS.minBridesmaids}
                            onClick={() =>
                              onStateChange((prev) =>
                                setBridesmaidCount(prev, prev.bridesmaidCount - 1)
                              )
                            }
                          >
                            −
                          </button>
                          <span className="qty-stepper__val" aria-live="polite">
                            {state.bridesmaidCount}
                          </span>
                          <button
                            type="button"
                            className="qty-stepper__btn"
                            aria-label="Increase bridesmaids"
                            disabled={state.bridesmaidCount >= BOOKING_ASSUMPTIONS.maxBridesmaids}
                            onClick={() =>
                              onStateChange((prev) =>
                                setBridesmaidCount(prev, prev.bridesmaidCount + 1)
                              )
                            }
                          >
                            +
                          </button>
                        </div>
                        <span className="bridesmaid-max-hint">max 3</span>
                      </div>
                      <span className="planner-tab-tip">Tap a person tab to edit without scrolling</span>
                    </div>

                    {/* Horizontal Person 1 / Person 2 / Person 3 Pill Tabs */}
                    <div
                      className="person-pill-tabs"
                      role="tablist"
                      aria-label="Select bridesmaid person to edit"
                    >
                      {state.bridesmaids.map((bm, idx) => {
                        const svc = SERVICE_BY_ID[bm.serviceId];
                        const isSelected = idx === activeBridesmaidIdx;
                        return (
                          <button
                            key={bm.id}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            className={`person-pill-tab${isSelected ? ' is-active' : ''}`}
                            onClick={() => setActiveBridesmaidIdx(idx)}
                          >
                            <span className="person-pill-tab__name">
                              Person {idx + 1}
                              {isSelected ? '' : ' ✓'}
                            </span>
                            <span className="person-pill-tab__tag">{svc.shortTag}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Bridesmaid Editor */}
                    {(() => {
                      const bm = activeBridesmaid;
                      const bmIdx = Math.min(activeBridesmaidIdx, state.bridesmaids.length - 1);
                      const bmSvc = SERVICE_BY_ID[bm.serviceId];

                      return (
                        <div key={bmIdx} className="active-person-editor active-person-editor--spring">
                          <div className="active-person-grid">
                            <div className="field-group field-group--dropdown">
                              <span className="field-label field-label--sub">
                                Person {bmIdx + 1} Service
                              </span>
                              <GlideSelect
                                options={BRIDESMAID_SERVICE_OPTIONS}
                                value={bm.serviceId}
                                ariaLabel={`Select service for ${bm.label}`}
                                accentColor="#D4AF37"
                                surfaceColor="#26070C"
                                highlightColor="rgba(212, 175, 55, 0.22)"
                                textColor="#FAF6F0"
                                menuWidth={304}
                                onChange={(val) =>
                                  onStateChange((prev) =>
                                    setBridesmaidService(prev, bmIdx, val as ServiceId)
                                  )
                                }
                              />
                            </div>

                            {bmSvc.allowMultipleEvents && (
                              <div className="field-group">
                                <span className="field-label field-label--sub">
                                  Ceremonies (1 or more)
                                </span>
                                <MultipleSelector
                                  options={BRIDESMAID_EVENT_OPTIONS.map((evOpt) => ({
                                    value: evOpt.key,
                                    label: evOpt.label,
                                  }))}
                                  selectedValues={bm.events.map((e) => e.eventKey)}
                                  minSelected={1}
                                  placeholder="Add ceremony…"
                                  ariaLabel={`${bm.label} ceremonies`}
                                  onToggleValue={(val) =>
                                    onStateChange((prev) =>
                                      toggleBridesmaidEvent(
                                        prev,
                                        bmIdx,
                                        val as BridesmaidEventKey
                                      )
                                    )
                                  }
                                />
                              </div>
                            )}
                          </div>

                          <div className="active-person-events-stack">
                            {bm.events.map((entry) => {
                              const allThree =
                                entry.styling.makeup &&
                                entry.styling.hairstyling &&
                                entry.styling.sareeDraping;
                              const includedDrapes =
                                bm.serviceId === 'saree-draping' ? 0 : allThree ? 1 : 0;
                              const drapeNote =
                                bm.serviceId === 'saree-draping'
                                  ? 'Standalone saree draping · Each saree added to actual budget'
                                  : includedDrapes === 1
                                    ? '1 drape included in full bundle · Extra sarees added to actual budget'
                                    : 'Each saree added to your actual budget';

                              return (
                                <div key={entry.eventKey} className="bridesmaid-inline-event">
                                  <div className="bridesmaid-inline-event__head">
                                    <span className="bridesmaid-inline-event__title">
                                      {bm.events.length > 1
                                        ? `${EVENT_LABELS[entry.eventKey]} · Styling`
                                        : bm.serviceId === 'bridesmaid-makeover'
                                          ? 'All Three Included'
                                          : bm.serviceId === 'saree-draping'
                                            ? 'Standalone Saree Draping'
                                            : 'Styling & Optional Extras (tap + to add)'}
                                    </span>
                                  </div>

                                  <div
                                    className="inline-pills-row"
                                    role="group"
                                    aria-label={`${bm.label} ${EVENT_LABELS[entry.eventKey]} styling`}
                                  >
                                    {STYLING_OPTION_LABELS.map((opt) => {
                                      const rule = bmSvc.stylingRules[opt.key];
                                      if (rule === 'disabled') return null;
                                      const active = entry.styling[opt.key];
                                      if (rule === 'included_locked' || rule === 'selected_locked') {
                                        return (
                                          <span key={opt.key} className="service-chip is-locked">
                                            <Check size={12} aria-hidden="true" />
                                            <span>{opt.label}</span>
                                          </span>
                                        );
                                      }
                                      return (
                                        <button
                                          key={opt.key}
                                          type="button"
                                          className={`service-chip service-chip--toggle${
                                            active ? ' is-active' : ''
                                          }`}
                                          aria-pressed={active}
                                          onClick={() =>
                                            onStateChange((prev) =>
                                              updatePersonEvent(
                                                prev,
                                                bm.id,
                                                entry.eventKey,
                                                (cur) =>
                                                  toggleEventStyling(
                                                    cur,
                                                    bm.serviceId,
                                                    opt.key,
                                                    !active
                                                  )
                                              )
                                            )
                                          }
                                        >
                                          {active ? (
                                            <Check size={12} aria-hidden="true" />
                                          ) : (
                                            <Plus size={12} aria-hidden="true" />
                                          )}
                                          <span>{opt.label}</span>
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {entry.styling.sareeDraping && (
                                    <DrapeSummaryDisclosure
                                      idPrefix={`${bm.id}-${entry.eventKey}`}
                                      labelPrefix={
                                        bm.events.length > 1
                                          ? EVENT_LABELS[entry.eventKey]
                                          : undefined
                                      }
                                      drapes={entry.drapes}
                                      includedCount={includedDrapes}
                                      note={drapeNote}
                                      onChangeDrapes={(nextDrapes) =>
                                        onStateChange((prev) =>
                                          updatePersonEvent(prev, bm.id, entry.eventKey, (cur) => ({
                                            ...cur,
                                            drapes: nextDrapes,
                                          }))
                                        )
                                      }
                                    />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </>
                )}
              </div>
            )}

            {/* PANEL 3: CUSTOM MAKEOVER */}
            {activeTab === 'custom' && (
              <div className="planner-panel-stack">
                {!state.includeCustomMakeover ? (
                  <ConnectSourceEmptyState
                    hubIcon={<Sparkles size={16} />}
                    eyebrow="Connect a Custom Occasion"
                    heading="Add non-bridal celebrations to your plan"
                    description="Select any celebration below to connect it with independent Makeup, Hairstyle, and Saree Draping controls."
                    sources={customQuickSources}
                    onConnectSource={handleConnectCustomOccasion}
                  />
                ) : (
                  <>
                    <div className="planner-panel-head">
                      <div>
                        <h3>Custom Makeover · Choose One or More Occasions</h3>
                        <p>
                          Tick any occasion below, then choose Makeup, Hairstyle, and/or Saree
                          Draping for each.
                        </p>
                      </div>
                    </div>

                    <div className="custom-occasions-grid">
                      {CUSTOM_MAKEOVER_OCCASIONS.map((occ) => {
                        const activeEntry = state.customOccasions.find(
                          (o) => o.occasionId === occ.id
                        );
                        const isChecked = Boolean(activeEntry);
                        const noneSelected =
                          activeEntry &&
                          !activeEntry.styling.makeup &&
                          !activeEntry.styling.hairstyling &&
                          !activeEntry.styling.sareeDraping;
                        const allThree =
                          activeEntry &&
                          activeEntry.styling.makeup &&
                          activeEntry.styling.hairstyling &&
                          activeEntry.styling.sareeDraping;

                        return (
                          <div
                            key={occ.id}
                            className={`custom-occasion-card${isChecked ? ' is-selected' : ''}`}
                          >
                            <button
                              type="button"
                              className={`custom-occasion-card__toggle connect-source-tile connect-source-tile--embedded${
                                isChecked ? ' is-connected' : ''
                              }`}
                              aria-pressed={isChecked}
                              onClick={() =>
                                onStateChange((prev) =>
                                  toggleCustomOccasion(prev, occ.id as CustomOccasionId)
                                )
                              }
                            >
                              <span className="connect-source-tile__icon" aria-hidden="true">
                                {occ.id === 'housewarming' ? (
                                  <Home size={15} />
                                ) : occ.id === 'custom-party' ? (
                                  <PartyPopper size={15} />
                                ) : occ.id === 'babyshower' ? (
                                  <Flower2 size={15} />
                                ) : (
                                  <Sparkles size={15} />
                                )}
                              </span>
                              <span className="connect-source-tile__copy">
                                <strong>{occ.name}</strong>
                                <span>Makeup · Hair · Draping</span>
                              </span>
                              <span className="connect-source-tile__action" aria-hidden="true">
                                {isChecked ? (
                                  <>
                                    <Check size={12} strokeWidth={2.6} />
                                    <span>Added</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus size={12} />
                                    <span>Add</span>
                                  </>
                                )}
                              </span>
                            </button>

                            {activeEntry && (
                              <div className="custom-occasion-card__body">
                                <div
                                  className="inline-pills-row"
                                  role="group"
                                  aria-label={`${occ.name} services`}
                                >
                                  {STYLING_OPTION_LABELS.map((opt) => {
                                    const active = activeEntry.styling[opt.key];
                                    return (
                                      <button
                                        key={opt.key}
                                        type="button"
                                        className={`service-chip service-chip--toggle${
                                          active ? ' is-active' : ''
                                        }`}
                                        aria-pressed={active}
                                        onClick={() =>
                                          onStateChange((prev) =>
                                            updateCustomOccasion(prev, occ.id, (cur) =>
                                              toggleCustomOccasionStyling(cur, opt.key, !active)
                                            )
                                          )
                                        }
                                      >
                                        {active ? (
                                          <Check size={12} aria-hidden="true" />
                                        ) : (
                                          <Plus size={12} aria-hidden="true" />
                                        )}
                                        <span>{opt.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>

                                {noneSelected && (
                                  <p className="inline-error-note" role="alert">
                                    Select at least one option (Makeup, Hairstyle, or Saree
                                    Draping).
                                  </p>
                                )}

                                {activeEntry.styling.sareeDraping && (
                                  <DrapeSummaryDisclosure
                                    idPrefix={`custom-${occ.id}`}
                                    drapes={activeEntry.drapes}
                                    includedCount={allThree ? 1 : 0}
                                    note={
                                      allThree
                                        ? '1 drape included in full 3-service selection · Extra sarees added to actual budget'
                                        : 'Each saree added to your actual budget'
                                    }
                                    onChangeDrapes={(nextDrapes) =>
                                      onStateChange((prev) =>
                                        updateCustomOccasion(prev, occ.id, (cur) => ({
                                          ...cur,
                                          drapes: nextDrapes,
                                        }))
                                      )
                                    }
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* PANEL 4: GROOM */}
            {activeTab === 'groom' && (
              <div className="planner-panel-stack">
                <ConnectSourceEmptyState
                  hubIcon={<UserCheck size={16} />}
                  eyebrow={state.includeGroom ? groomSvc.shortTag : 'Connect Groom Styling'}
                  heading={
                    state.includeGroom
                      ? 'Groom · HD Matte & Hairstyling'
                      : 'Add Groom HD Matte styling to your plan'
                  }
                  description={
                    state.includeGroom
                      ? 'Sweat-resistant matte finish and hairstyling active below. Switch package, ceremony, or add Dhoti pleating anytime.'
                      : 'Choose single-event HD Matte Makeover (₹3,999 paired with Bride / ₹4,500 solo) or the 2-Look Wedding Combo.'
                  }
                  sources={groomQuickSources}
                  connectedIds={state.includeGroom ? [state.groom.serviceId] : []}
                  compact={state.includeGroom}
                  onConnectSource={handleConnectGroomLook}
                />

                {state.includeGroom && (
                  <>
                    <div className="planner-inline-row">
                      <span className="field-label field-label--sub">Included Styling</span>
                      <div className="inline-pills-row" aria-label="Included styling for Groom">
                        {groomSvc.includedServices.map((label) => (
                          <span key={label} className="service-chip is-locked">
                            <Check size={12} aria-hidden="true" />
                            <span>{label}</span>
                          </span>
                        ))}
                      </div>
                    </div>

                    {groomSvc.allowSingleEventSwitch && (
                      <div className="planner-inline-row">
                        <span className="field-label field-label--sub">Ceremony</span>
                        <div className="inline-pills-row" role="group" aria-label="Groom ceremony">
                          {GROOM_EVENT_OPTIONS.filter(
                            (evOpt) =>
                              !groomSvc.eventOptions || groomSvc.eventOptions.includes(evOpt.key)
                          ).map((evOpt) => {
                            const isSelected = state.groom.events[0]?.eventKey === evOpt.key;
                            return (
                              <button
                                key={evOpt.key}
                                type="button"
                                className={`service-chip service-chip--toggle${
                                  isSelected ? ' is-active' : ''
                                }`}
                                aria-pressed={isSelected}
                                onClick={() =>
                                  onStateChange((prev) =>
                                    setGroomSingleEvent(prev, evOpt.key as GroomEventKey)
                                  )
                                }
                              >
                                {isSelected && <Check size={12} aria-hidden="true" />}
                                <span>{evOpt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="planner-inline-row">
                      <span className="field-label field-label--sub">Optional Add-On</span>
                      <div className="inline-pills-row">
                        <button
                          type="button"
                          className={`service-chip service-chip--toggle${
                            state.groom.dhotiPleating ? ' is-active' : ''
                          }`}
                          aria-pressed={state.groom.dhotiPleating}
                          onClick={() =>
                            onStateChange((prev) =>
                              setGroomDhotiPleating(prev, !prev.groom.dhotiPleating)
                            )
                          }
                        >
                          {state.groom.dhotiPleating ? (
                            <Check size={12} aria-hidden="true" />
                          ) : (
                            <Plus size={12} aria-hidden="true" />
                          )}
                          <span>
                            Dhoti / Veshti &amp; Angavastram Pleating (+{' '}
                            {formatInr(GROOM_DHOTI_PLEATING_ADDON_INR)} / event)
                          </span>
                        </button>
                      </div>
                    </div>

                    <p className="inline-helper-note">
                      Active rate:{' '}
                      <strong>
                        {formatInr(
                          getGroomBasePriceInr(state.groom.serviceId, state.includeBride)
                        )}
                      </strong>
                      {groomSvc.pairedWithBridePriceInr < groomSvc.standalonePriceInr &&
                      state.includeBride
                        ? ' (Paired with Bride rate applied)'
                        : groomSvc.pairedWithBridePriceInr < groomSvc.standalonePriceInr
                          ? ` (Standalone rate · ${formatInr(
                              groomSvc.pairedWithBridePriceInr
                            )} when paired with Bride)`
                          : ' (Muhurtham + Reception)'}
                      {state.groom.dhotiPleating
                        ? ` + ${formatInr(
                            GROOM_DHOTI_PLEATING_ADDON_INR * state.groom.events.length
                          )} Dhoti pleating`
                        : ''}
                      .
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Live Consultation Plan */}
        <LiveConsultationPlanCard
          state={state}
          activeTab={activeTab}
          activeBridesmaidIdx={activeBridesmaidIdx}
          onJumpToSection={handleJumpToSection}
        />
      </div>
    </div>
  );
}
