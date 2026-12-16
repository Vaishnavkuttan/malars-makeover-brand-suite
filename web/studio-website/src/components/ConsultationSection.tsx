import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Download,
  Info,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react';
import {
  ServicesStepPlanner,
} from './consultation/ServicesStepPlanner';
import {
  LiveConsultationPlanCard,
  countConsultationOccasions,
  countConsultationPlanItems,
} from './consultation/LiveConsultationPlanCard';
import { CalendarDatePicker } from './spectrum-ui/CalendarDatePicker';
import { useToastStack } from './spectrum-ui/ToastStack';
import { PHONE_DISPLAY, WHATSAPP_NUMBER } from '../data/studioData';
import {
  CUSTOM_OCCASION_BY_ID,
  EVENT_LABELS,
  GROOM_SERVICE_BY_ID,
  SERVICE_BY_ID,
  TIME_SLOTS,
  formatInr,
  type BookingSectionId,
  type CustomOccasionId,
  type EventKey,
  type GroomEventKey,
  type TimeSlotId,
} from '../config/bookingConfig';
import {
  buildWhatsAppNoteModel,
  getBookingFingerprint,
  getTodayIstIso,
  isReceptionSangeetSameDate,
  resolveEventSchedule,
  setIncludeBride,
  setIncludeBridesmaids,
  setIncludeCustomMakeover,
  setIncludeGroom,
  updateCustomOccasion,
  updateGroomEvent,
  updatePersonEvent,
  type BookingSummary,
  type ConsultationState,
  type SummaryRow,
} from '../utils/bookingLogic';
import './ConsultationBuilder.css';

interface ConsultationSectionProps {
  state: ConsultationState;
  onStateChange: React.Dispatch<React.SetStateAction<ConsultationState>>;
  summary: BookingSummary;
  whatsappMessage: string;
  whatsappHref: string;
  bookingStep: number;
  onBookingStepChange: (step: number) => void;
  plannerTab?: BookingSectionId;
  onPlannerTabChange?: (tab: BookingSectionId) => void;
}

interface ScheduleCardModel {
  id: string;
  title: string;
  eventLabel: string;
  date: string;
  slot: TimeSlotId;
  readyBy: string;
  isGroupedBridesmaid?: boolean;
  bridesmaidEventKey?: EventKey;
  bridesmaidMemberIndices?: number[];
  hasDifferentSchedules?: boolean;
  onUpdateDate: (nextDate: string) => void;
  onUpdateSlot: (nextSlot: TimeSlotId) => void;
  onUpdateReadyBy: (nextReadyBy: string) => void;
}

interface ReviewDisplayCard {
  key: string;
  title: string;
  metaLine: string;
  subLine: string;
  priceDisplay: string;
}

const STEP_META = [
  { num: 1, desktop: 'Services & Occasions', mobile: 'Services' },
  { num: 2, desktop: 'Date & Venue', mobile: 'Date' },
  { num: 3, desktop: 'Review & Confirm', mobile: 'Review' },
] as const;

export function ConsultationSection({
  state,
  onStateChange,
  summary,
  whatsappMessage,
  whatsappHref,
  bookingStep,
  onBookingStepChange,
  plannerTab,
  onPlannerTabChange,
}: ConsultationSectionProps) {
  const [internalPlannerTab, setInternalPlannerTab] = useState<BookingSectionId>('bride');
  const [activeBridesmaidIdx, setActiveBridesmaidIdx] = useState<number>(0);
  const [mobilePlanDrawerOpen, setMobilePlanDrawerOpen] = useState(false);
  const [syncedFirstDateIds, setSyncedFirstDateIds] = useState<Record<string, boolean>>({});
  const [expandedBmGroupKeys, setExpandedBmGroupKeys] = useState<Record<string, boolean>>({});

  const [ackServices, setAckServices] = useState(false);
  const [ackCancellation, setAckCancellation] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const { pushToast, updateToast } = useToastStack();
  const downloadTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const effectiveTab = plannerTab ?? internalPlannerTab;
  const setEffectiveTab = (next: BookingSectionId) => {
    setInternalPlannerTab(next);
    onPlannerTabChange?.(next);
  };

  const todayIst = useMemo(() => getTodayIstIso(), []);
  const fingerprint = useMemo(() => getBookingFingerprint(state), [state]);
  const waPreviewModel = useMemo(() => buildWhatsAppNoteModel(summary), [summary]);

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current !== null) window.clearTimeout(downloadTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  // Mandatory rule: if ANY booking selection changes, untick BOTH confirmation checkboxes
  useEffect(() => {
    setAckServices(false);
    setAckCancellation(false);
  }, [fingerprint]);

  // Close mobile plan drawer when moving to Step 3
  useEffect(() => {
    if (bookingStep >= 3) {
      setMobilePlanDrawerOpen(false);
    }
  }, [bookingStep]);

  const handleJumpToSection = (section: BookingSectionId, bridesmaidIndex?: number) => {
    setEffectiveTab(section);
    if (section === 'bridesmaid' && typeof bridesmaidIndex === 'number') {
      setActiveBridesmaidIdx(bridesmaidIndex);
    }
    setMobilePlanDrawerOpen(false);
    if (bookingStep !== 1) {
      onBookingStepChange(1);
    }
  };

  const handleRemoveSection = (section: BookingSectionId) => {
    onStateChange((prev) => {
      if (section === 'bride') return setIncludeBride(prev, false);
      if (section === 'bridesmaid') return setIncludeBridesmaids(prev, false);
      if (section === 'groom') return setIncludeGroom(prev, false);
      return setIncludeCustomMakeover(prev, false);
    });
  };

  const handleCopyWhatsAppNote = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopyStatus('copied');
      pushToast({
        status: 'success',
        title: 'WhatsApp note copied',
        description: 'Paste it anytime in WhatsApp to share your booking summary.',
      });
    } catch {
      setCopyStatus('failed');
      pushToast({
        status: 'error',
        title: 'Could not copy note',
        description: 'Please expand the preview and copy the text manually.',
      });
    }
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2400);
  };

  const handleDownloadImage = async () => {
    if (downloadingPng) return;
    setDownloadingPng(true);
    setDownloadStatus(null);
    const toastId = pushToast({
      status: 'loading',
      title: 'Preparing summary PNG…',
      description: 'Rendering your full consultation summary image.',
    });
    try {
      const { downloadSummaryAsPng } = await import('../utils/exportSummaryImage');
      await downloadSummaryAsPng(summary);
      setDownloadStatus('Summary PNG saved');
      updateToast(toastId, {
        status: 'success',
        title: 'Summary image downloaded',
        description: 'Saved as a crisp PNG ready to share on WhatsApp.',
      });
      if (downloadTimerRef.current !== null) window.clearTimeout(downloadTimerRef.current);
      downloadTimerRef.current = window.setTimeout(() => setDownloadStatus(null), 2600);
    } catch {
      setDownloadStatus('Could not export image — try again');
      updateToast(toastId, {
        status: 'error',
        title: 'Could not export image',
        description: 'Please try downloading again in a moment.',
      });
    } finally {
      setDownloadingPng(false);
    }
  };

  // Build Step 2 Schedule Cards (grouping bridesmaids sharing a ceremony)
  const scheduleCards: ScheduleCardModel[] = useMemo(() => {
    const cards: ScheduleCardModel[] = [];

    if (state.includeBride) {
      const brideSvc = SERVICE_BY_ID[state.bride.serviceId];
      state.bride.events.forEach((entry) => {
        const title =
          state.bride.events.length === 1
            ? `BRIDE · ${brideSvc.name.toUpperCase()}`
            : `BRIDE · ${EVENT_LABELS[entry.eventKey].toUpperCase()}`;
        cards.push({
          id: `bride-${entry.eventKey}`,
          title,
          eventLabel: EVENT_LABELS[entry.eventKey],
          date: entry.date,
          slot: entry.slot,
          readyBy: entry.readyBy,
          onUpdateDate: (nextDate) => {
            onStateChange((prev) => {
              let next = updatePersonEvent(prev, prev.bride.id, entry.eventKey, (cur) => ({
                ...cur,
                date: nextDate,
              }));
              // Propagate to any other cards synced to card #0 if this is card #0
              if (cards[0]?.id === `bride-${entry.eventKey}`) {
                next = syncAllFlaggedCardsToDate(next, nextDate, syncedFirstDateIds);
              }
              return next;
            });
          },
          onUpdateSlot: (nextSlot) => {
            onStateChange((prev) =>
              updatePersonEvent(prev, prev.bride.id, entry.eventKey, (cur) => {
                const nextCfg = TIME_SLOTS[nextSlot];
                const nextReadyBy = nextCfg.times.includes(cur.readyBy)
                  ? cur.readyBy
                  : nextCfg.defaultTime;
                return { ...cur, slot: nextSlot, readyBy: nextReadyBy };
              })
            );
          },
          onUpdateReadyBy: (nextReadyBy) => {
            onStateChange((prev) =>
              updatePersonEvent(prev, prev.bride.id, entry.eventKey, (cur) => ({
                ...cur,
                readyBy: nextReadyBy,
              }))
            );
          },
        });
      });
    }

    if (state.includeBridesmaids && state.bridesmaids.length > 0) {
      const eventOrder: EventKey[] = ['muhurtham', 'reception', 'sangeet', 'draping'];
      const presentKeys = Array.from(
        new Set(state.bridesmaids.flatMap((bm) => bm.events.map((e) => e.eventKey)))
      ).sort((a, b) => eventOrder.indexOf(a) - eventOrder.indexOf(b));

      for (const evKey of presentKeys) {
        const memberIndices: number[] = [];
        const resolvedList: { date: string; slot: TimeSlotId; readyBy: string }[] = [];

        state.bridesmaids.forEach((bm, idx) => {
          const entry = bm.events.find((e) => e.eventKey === evKey);
          if (entry) {
            memberIndices.push(idx);
            const resolved = resolveEventSchedule(bm, entry, state.bride, state.includeBride);
            resolvedList.push({
              date: resolved.date,
              slot: resolved.slot,
              readyBy: resolved.readyBy,
            });
          }
        });

        if (memberIndices.length === 0) continue;
        const primary = resolvedList[0];
        const hasDifferentSchedules = resolvedList.some(
          (r) =>
            r.date !== primary.date || r.slot !== primary.slot || r.readyBy !== primary.readyBy
        );

        const cardId = `bm-group-${evKey}`;
        const title =
          memberIndices.length > 1
            ? `BRIDESMAID (${memberIndices.length} GUESTS) · ${EVENT_LABELS[evKey].toUpperCase()}`
            : `BRIDESMAID · ${EVENT_LABELS[evKey].toUpperCase()}`;

        cards.push({
          id: cardId,
          title,
          eventLabel: EVENT_LABELS[evKey],
          date: primary.date,
          slot: primary.slot,
          readyBy: primary.readyBy,
          isGroupedBridesmaid: true,
          bridesmaidEventKey: evKey,
          bridesmaidMemberIndices: memberIndices,
          hasDifferentSchedules,
          onUpdateDate: (nextDate) => {
            onStateChange((prev) => {
              let next = {
                ...prev,
                bridesmaids: prev.bridesmaids.map((bm, idx) => {
                  if (!memberIndices.includes(idx)) return bm;
                  return {
                    ...bm,
                    events: bm.events.map((ev) =>
                      ev.eventKey === evKey
                        ? { ...ev, inheritBrideSchedule: false, date: nextDate }
                        : ev
                    ),
                  };
                }),
              };
              if (cards[0]?.id === cardId) {
                next = syncAllFlaggedCardsToDate(next, nextDate, syncedFirstDateIds);
              }
              return next;
            });
          },
          onUpdateSlot: (nextSlot) => {
            onStateChange((prev) => ({
              ...prev,
              bridesmaids: prev.bridesmaids.map((bm, idx) => {
                if (!memberIndices.includes(idx)) return bm;
                return {
                  ...bm,
                  events: bm.events.map((ev) => {
                    if (ev.eventKey !== evKey) return ev;
                    const resolved = resolveEventSchedule(bm, ev, prev.bride, prev.includeBride);
                    const nextCfg = TIME_SLOTS[nextSlot];
                    const nextReadyBy = nextCfg.times.includes(resolved.readyBy)
                      ? resolved.readyBy
                      : nextCfg.defaultTime;
                    return {
                      ...ev,
                      inheritBrideSchedule: false,
                      date: resolved.date,
                      slot: nextSlot,
                      readyBy: nextReadyBy,
                    };
                  }),
                };
              }),
            }));
          },
          onUpdateReadyBy: (nextReadyBy) => {
            onStateChange((prev) => ({
              ...prev,
              bridesmaids: prev.bridesmaids.map((bm, idx) => {
                if (!memberIndices.includes(idx)) return bm;
                return {
                  ...bm,
                  events: bm.events.map((ev) => {
                    if (ev.eventKey !== evKey) return ev;
                    const resolved = resolveEventSchedule(bm, ev, prev.bride, prev.includeBride);
                    return {
                      ...ev,
                      inheritBrideSchedule: false,
                      date: resolved.date,
                      slot: resolved.slot,
                      readyBy: nextReadyBy,
                    };
                  }),
                };
              }),
            }));
          },
        });
      }
    }

    if (state.includeGroom) {
      const groomSvc = GROOM_SERVICE_BY_ID[state.groom.serviceId];
      state.groom.events.forEach((entry) => {
        const cardId = `groom-${entry.eventKey}`;
        const title =
          state.groom.events.length === 1
            ? `GROOM · ${groomSvc.name.toUpperCase()}`
            : `GROOM · ${EVENT_LABELS[entry.eventKey].toUpperCase()}`;
        cards.push({
          id: cardId,
          title,
          eventLabel: EVENT_LABELS[entry.eventKey],
          date: entry.date,
          slot: entry.slot,
          readyBy: entry.readyBy,
          onUpdateDate: (nextDate) => {
            onStateChange((prev) => {
              let next = updateGroomEvent(prev, entry.eventKey, (cur) => ({
                ...cur,
                date: nextDate,
              }));
              if (cards[0]?.id === cardId) {
                next = syncAllFlaggedCardsToDate(next, nextDate, syncedFirstDateIds);
              }
              return next;
            });
          },
          onUpdateSlot: (nextSlot) => {
            onStateChange((prev) =>
              updateGroomEvent(prev, entry.eventKey, (cur) => {
                const nextCfg = TIME_SLOTS[nextSlot];
                const nextReadyBy = nextCfg.times.includes(cur.readyBy)
                  ? cur.readyBy
                  : nextCfg.defaultTime;
                return { ...cur, slot: nextSlot, readyBy: nextReadyBy };
              })
            );
          },
          onUpdateReadyBy: (nextReadyBy) => {
            onStateChange((prev) =>
              updateGroomEvent(prev, entry.eventKey, (cur) => ({
                ...cur,
                readyBy: nextReadyBy,
              }))
            );
          },
        });
      });
    }

    if (state.includeCustomMakeover) {
      state.customOccasions.forEach((entry) => {
        const cfg = CUSTOM_OCCASION_BY_ID[entry.occasionId];
        const cardId = `custom-${entry.occasionId}`;
        cards.push({
          id: cardId,
          title: `CUSTOM · ${cfg.name.toUpperCase()}`,
          eventLabel: cfg.name,
          date: entry.date,
          slot: entry.slot,
          readyBy: entry.readyBy,
          onUpdateDate: (nextDate) => {
            onStateChange((prev) => {
              let next = updateCustomOccasion(prev, entry.occasionId, (cur) => ({
                ...cur,
                date: nextDate,
              }));
              if (cards[0]?.id === cardId) {
                next = syncAllFlaggedCardsToDate(next, nextDate, syncedFirstDateIds);
              }
              return next;
            });
          },
          onUpdateSlot: (nextSlot) => {
            onStateChange((prev) =>
              updateCustomOccasion(prev, entry.occasionId, (cur) => {
                const nextCfg = TIME_SLOTS[nextSlot];
                const nextReadyBy = nextCfg.times.includes(cur.readyBy)
                  ? cur.readyBy
                  : nextCfg.defaultTime;
                return { ...cur, slot: nextSlot, readyBy: nextReadyBy };
              })
            );
          },
          onUpdateReadyBy: (nextReadyBy) => {
            onStateChange((prev) =>
              updateCustomOccasion(prev, entry.occasionId, (cur) => ({
                ...cur,
                readyBy: nextReadyBy,
              }))
            );
          },
        });
      });
    }

    return cards;
  }, [state, syncedFirstDateIds, onStateChange]);

  // Build numbered Review & Confirm cards (grouping matching bridesmaid rows cleanly)
  const reviewCards: ReviewDisplayCard[] = useMemo(() => {
    const result: ReviewDisplayCard[] = [];
    const bridesmaidBuckets = new Map<string, SummaryRow[]>();
    const emittedBuckets = new Set<string>();

    for (const row of summary.rows) {
      if (row.sectionId === 'bridesmaid') {
        const sig = `${row.eventKey}|${row.dateIso}|${row.slotLabel}|${row.readyBy}|${row.stylingDisplay}|${row.drapeDisplay}`;
        const existing = bridesmaidBuckets.get(sig) ?? [];
        existing.push(row);
        bridesmaidBuckets.set(sig, existing);
      }
    }

    for (const row of summary.rows) {
      const slotCfg =
        row.slotLabel === TIME_SLOTS.morning.label ? TIME_SLOTS.morning : TIME_SLOTS.evening;
      const timeLine = `${row.dateDisplay} · ${row.slotLabel} ${slotCfg.rangeLabel} · Ready by ${row.readyBy}`;

      if (row.sectionId === 'bridesmaid') {
        const sig = `${row.eventKey}|${row.dateIso}|${row.slotLabel}|${row.readyBy}|${row.stylingDisplay}|${row.drapeDisplay}`;
        if (emittedBuckets.has(sig)) continue;
        emittedBuckets.add(sig);
        const group = bridesmaidBuckets.get(sig) ?? [row];
        const count = group.length;
        const totalInr = group.reduce((sum, item) => sum + item.amountInr, 0);
        const title =
          count > 1
            ? `BRIDESMAID (${count} GUESTS) · ${row.event.toUpperCase()}`
            : `BRIDESMAID · ${row.event.toUpperCase()}`;
        const subLine =
          row.drapeDisplay !== '—'
            ? `${row.stylingDisplay} · ${row.drapeDisplay}${count > 1 ? ` for ${count} Guests` : ''}`
            : `${row.stylingDisplay}${count > 1 ? ` for ${count} Guests` : ''}`;

        result.push({
          key: `bm-group-${sig}`,
          title,
          metaLine: timeLine,
          subLine,
          priceDisplay: totalInr > 0 ? formatInr(totalInr) : row.amountDisplay,
        });
        continue;
      }

      if (row.sectionId === 'custom') {
        const occEntry = state.customOccasions.find((o) => o.occasionId === row.eventKey);
        const addons = occEntry?.guestAddons ?? { makeup: 0, hairstyling: 0, sareeDraping: 0 };
        const totalAddons = addons.makeup + addons.hairstyling + addons.sareeDraping;
        result.push({
          key: row.rowKey,
          title: `CUSTOM · ${row.event.toUpperCase()}${
            totalAddons > 0 ? ` + ${totalAddons} ADD-ON${totalAddons > 1 ? 'S' : ''}` : ''
          }`,
          metaLine: timeLine,
          subLine: row.stylingDisplay,
          priceDisplay: row.amountDisplay,
        });
        continue;
      }

      if (row.sectionId === 'bride') {
        const brideSvc = SERVICE_BY_ID[state.bride.serviceId];
        const title =
          state.bride.events.length === 1
            ? `BRIDE · ${brideSvc.name.toUpperCase()}`
            : `BRIDE · ${row.event.toUpperCase()}`;
        const subLine =
          row.drapeDisplay !== '—' && row.drapeDisplay !== 'None'
            ? `${row.stylingDisplay} · ${row.drapeDisplay}`
            : row.stylingDisplay;
        result.push({
          key: row.rowKey,
          title,
          metaLine: timeLine,
          subLine,
          priceDisplay: row.amountDisplay,
        });
        continue;
      }

      // Groom
      result.push({
        key: row.rowKey,
        title: `GROOM · ${
          state.groom.events.length === 1 ? row.service.toUpperCase() : row.event.toUpperCase()
        }`,
        metaLine: timeLine,
        subLine: row.stylingDisplay,
        priceDisplay: row.amountDisplay,
      });
    }

    return result;
  }, [summary.rows, state.bride.serviceId, state.bride.events.length, state.customOccasions, state.groom.events.length]);

  const sameDateRecSangeet = isReceptionSangeetSameDate(state.bride, state.includeBride);
  const itemCount = countConsultationPlanItems(state);
  const occasionCount = countConsultationOccasions(state);
  const canSendWhatsApp = ackServices && ackCancellation && summary.isValidForConfirmation;

  const firstCard = scheduleCards[0];

  const handleToggleSameDate = (card: ScheduleCardModel, checked: boolean) => {
    if (!firstCard) return;
    if (checked) {
      if (!firstCard.date) {
        pushToast({
          status: 'info',
          title: `Select ${firstCard.eventLabel} date first`,
          description: `Choose a date on the first card (${firstCard.eventLabel}) to sync.`,
        });
        return;
      }
      setSyncedFirstDateIds((prev) => ({ ...prev, [card.id]: true }));
      card.onUpdateDate(firstCard.date);
    } else {
      setSyncedFirstDateIds((prev) => ({ ...prev, [card.id]: false }));
      card.onUpdateDate('');
    }
  };

  const mobileBarCountText =
    bookingStep === 2
      ? `${occasionCount} ${occasionCount === 1 ? 'Occasion' : 'Occasions'}`
      : `${itemCount} ${itemCount === 1 ? 'Item' : 'Items'} Selected`;

  return (
    <section className="contact-section" id="consultation" aria-labelledby="consultation-heading">
      <div className="content-shell">
        <div className="consultation-header-bar">
          <div className="section-heading">
            <p className="section-label">Book a Consultation</p>
            <h2 id="consultation-heading">Your occasion, beautifully considered.</h2>
          </div>

          <div className="consultation-header-meta">
            <p className="section-intro">
              Switch between Bride, Bridesmaid, Groom, and Custom Makeover tabs without losing sight
              of your live plan, pick dates and ready-by times, and review your actual service
              budget plus 30% booking advance. Consultation &amp; enquiry only—no online payment
              collected here.
            </p>
            <ul className="consultation-trust-chips" aria-label="Consultation highlights">
              <li>Consultation &amp; Enquiry Only</li>
              <li>Actual Budget · 30% Advance</li>
              <li>WhatsApp &amp; Image Summary</li>
            </ul>
          </div>
        </div>

        {/* Unified #3B0D14 Consultation Builder Container */}
        <div className="cb-shell">
          {/* Top 3-Step Segmented Pill Navigation */}
          <nav className="cb-steps-nav" aria-label="Consultation booking steps">
            {STEP_META.map((step) => {
              const isActive = bookingStep === step.num;
              const isDone = bookingStep > step.num;
              return (
                <button
                  key={step.num}
                  type="button"
                  className={`cb-step-pill${isActive ? ' is-active' : ''}${
                    isDone ? ' is-done' : ''
                  }`}
                  aria-current={isActive ? 'step' : undefined}
                  onClick={() => onBookingStepChange(step.num)}
                >
                  <span className="cb-step-pill__num" aria-hidden="true">
                    {isDone ? <Check size={12} strokeWidth={3} /> : step.num}
                  </span>
                  <span className="cb-step-pill__label-desktop">{step.desktop}</span>
                  <span className="cb-step-pill__label-mobile">{step.mobile}</span>
                </button>
              );
            })}
          </nav>

          {/* STEPS 1 & 2: 62% / 38% Split with Sticky Live Consultation Plan */}
          {(bookingStep === 1 || bookingStep === 2) && (
            <>
              <div className="cb-workspace">
                <div className="cb-main-col">
                  {bookingStep === 1 ? (
                    <ServicesStepPlanner
                      state={state}
                      onStateChange={onStateChange}
                      activeTab={effectiveTab}
                      onActiveTabChange={setEffectiveTab}
                      activeBridesmaidIdx={activeBridesmaidIdx}
                      onActiveBridesmaidIdxChange={setActiveBridesmaidIdx}
                    />
                  ) : (
                    <>
                      <p className="cb-panel-eyebrow">
                        Step 2: Date &amp; Venue for Your Occasions
                      </p>

                      {scheduleCards.length === 0 ? (
                        <div className="booking-alert booking-alert--error" role="alert">
                          <AlertTriangle size={16} aria-hidden="true" />
                          <span>
                            No services selected yet.{' '}
                            <button
                              type="button"
                              className="alert-jump-link"
                              onClick={() => onBookingStepChange(1)}
                            >
                              Return to Step 1
                            </button>{' '}
                            to pick your services first.
                          </span>
                        </div>
                      ) : (
                        scheduleCards.map((card, idx) => {
                          const isSameDateChecked =
                            idx > 0 &&
                            Boolean(firstCard?.date) &&
                            card.date === firstCard.date &&
                            (syncedFirstDateIds[card.id] ?? true);

                          const showPerPersonExpanded =
                            card.isGroupedBridesmaid &&
                            card.bridesmaidEventKey &&
                            (card.hasDifferentSchedules ||
                              Boolean(expandedBmGroupKeys[card.bridesmaidEventKey]));

                          return (
                            <div key={card.id} className="cb-schedule-card">
                              <div className="cb-schedule-card__head">
                                <div className="cb-schedule-card__title">
                                  <Calendar size={14} aria-hidden="true" />
                                  <span>{card.title}</span>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                                  {card.isGroupedBridesmaid &&
                                    card.bridesmaidEventKey &&
                                    (card.bridesmaidMemberIndices?.length ?? 0) > 1 && (
                                      <button
                                        type="button"
                                        className="cb-per-person-toggle"
                                        onClick={() => {
                                          const key = card.bridesmaidEventKey!;
                                          if (showPerPersonExpanded && card.hasDifferentSchedules) {
                                            // Sync all members to primary
                                            onStateChange((prev) => ({
                                              ...prev,
                                              bridesmaids: prev.bridesmaids.map((bm, bIdx) => {
                                                if (!card.bridesmaidMemberIndices?.includes(bIdx)) {
                                                  return bm;
                                                }
                                                return {
                                                  ...bm,
                                                  events: bm.events.map((ev) =>
                                                    ev.eventKey === key
                                                      ? {
                                                          ...ev,
                                                          inheritBrideSchedule: false,
                                                          date: card.date,
                                                          slot: card.slot,
                                                          readyBy: card.readyBy,
                                                        }
                                                      : ev
                                                  ),
                                                };
                                              }),
                                            }));
                                            setExpandedBmGroupKeys((p) => ({
                                              ...p,
                                              [key]: false,
                                            }));
                                          } else {
                                            setExpandedBmGroupKeys((p) => ({
                                              ...p,
                                              [key]: !p[key],
                                            }));
                                          }
                                        }}
                                      >
                                        {showPerPersonExpanded
                                          ? card.hasDifferentSchedules
                                            ? 'Sync all guests'
                                            : 'Group all'
                                          : 'Customize per person'}
                                      </button>
                                    )}

                                  {idx > 0 && firstCard && (
                                    <label className="cb-same-date-toggle">
                                      <input
                                        type="checkbox"
                                        checked={isSameDateChecked}
                                        onChange={(e) =>
                                          handleToggleSameDate(card, e.target.checked)
                                        }
                                      />
                                      <span>Same date as {firstCard.eventLabel}</span>
                                    </label>
                                  )}
                                </div>
                              </div>

                              {!showPerPersonExpanded ? (
                                <div className="cb-schedule-controls">
                                  <div className="cb-field">
                                    <label
                                      className="cb-field__label"
                                      htmlFor={`cb-date-${card.id}`}
                                    >
                                      Event Date
                                    </label>
                                    <CalendarDatePicker
                                      id={`cb-date-${card.id}`}
                                      minDateIso={todayIst}
                                      value={card.date}
                                      ariaLabel={`${card.title} event date`}
                                      onChange={(val) => {
                                        if (idx > 0 && val !== firstCard?.date) {
                                          setSyncedFirstDateIds((prev) => ({
                                            ...prev,
                                            [card.id]: false,
                                          }));
                                        }
                                        card.onUpdateDate(val);
                                      }}
                                    />
                                  </div>

                                  <div className="cb-field">
                                    <span className="cb-field__label">Time Slot</span>
                                    <div
                                      className="cb-slot-pills"
                                      role="group"
                                      aria-label={`${card.title} time slot`}
                                    >
                                      {(['morning', 'evening'] as TimeSlotId[]).map((slotId) => {
                                        const cfg = TIME_SLOTS[slotId];
                                        const isActive = card.slot === slotId;
                                        return (
                                          <button
                                            key={slotId}
                                            type="button"
                                            className={`cb-slot-pill${
                                              isActive ? ' is-active' : ''
                                            }`}
                                            aria-pressed={isActive}
                                            onClick={() => card.onUpdateSlot(slotId)}
                                          >
                                            {isActive && <Check size={11} aria-hidden="true" />}
                                            <span>
                                              {cfg.label} {cfg.rangeLabel.replace(' – ', '–')}
                                            </span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>

                                  <div className="cb-field">
                                    <label
                                      className="cb-field__label"
                                      htmlFor={`cb-time-${card.id}`}
                                    >
                                      <Clock
                                        size={11}
                                        aria-hidden="true"
                                        style={{ display: 'inline', verticalAlign: '-1px' }}
                                      />{' '}
                                      Ready By
                                    </label>
                                    <select
                                      id={`cb-time-${card.id}`}
                                      className="cb-select"
                                      value={card.readyBy}
                                      onChange={(e) => card.onUpdateReadyBy(e.target.value)}
                                    >
                                      {TIME_SLOTS[card.slot].times.map((timeStr) => (
                                        <option key={timeStr} value={timeStr}>
                                          {timeStr}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                              ) : (
                                <div className="cb-per-person-list">
                                  {card.bridesmaidMemberIndices?.map((bmIdx) => {
                                    const bm = state.bridesmaids[bmIdx];
                                    const evKey = card.bridesmaidEventKey!;
                                    const entry = bm?.events.find((e) => e.eventKey === evKey);
                                    if (!bm || !entry) return null;
                                    const resolved = resolveEventSchedule(
                                      bm,
                                      entry,
                                      state.bride,
                                      state.includeBride
                                    );
                                    return (
                                      <div key={`${bm.id}-${evKey}`}>
                                        <div className="cb-per-person-label">
                                          Person {bmIdx + 1} · {EVENT_LABELS[evKey]}
                                        </div>
                                        <div className="cb-schedule-controls">
                                          <div className="cb-field">
                                            <label
                                              className="cb-field__label"
                                              htmlFor={`cb-date-${bm.id}-${evKey}`}
                                            >
                                              Event Date
                                            </label>
                                            <CalendarDatePicker
                                              id={`cb-date-${bm.id}-${evKey}`}
                                              minDateIso={todayIst}
                                              value={resolved.date}
                                              ariaLabel={`Person ${bmIdx + 1} ${EVENT_LABELS[evKey]} date`}
                                              onChange={(val) =>
                                                onStateChange((prev) =>
                                                  updatePersonEvent(prev, bm.id, evKey, (cur) => ({
                                                    ...cur,
                                                    inheritBrideSchedule: false,
                                                    date: val,
                                                  }))
                                                )
                                              }
                                            />
                                          </div>

                                          <div className="cb-field">
                                            <span className="cb-field__label">Time Slot</span>
                                            <div className="cb-slot-pills" role="group">
                                              {(['morning', 'evening'] as TimeSlotId[]).map(
                                                (slotId) => {
                                                  const cfg = TIME_SLOTS[slotId];
                                                  const isActive = resolved.slot === slotId;
                                                  return (
                                                    <button
                                                      key={slotId}
                                                      type="button"
                                                      className={`cb-slot-pill${
                                                        isActive ? ' is-active' : ''
                                                      }`}
                                                      aria-pressed={isActive}
                                                      onClick={() =>
                                                        onStateChange((prev) =>
                                                          updatePersonEvent(
                                                            prev,
                                                            bm.id,
                                                            evKey,
                                                            (cur) => {
                                                              const nextCfg = TIME_SLOTS[slotId];
                                                              const nextReadyBy =
                                                                nextCfg.times.includes(
                                                                  resolved.readyBy
                                                                )
                                                                  ? resolved.readyBy
                                                                  : nextCfg.defaultTime;
                                                              return {
                                                                ...cur,
                                                                inheritBrideSchedule: false,
                                                                date: resolved.date,
                                                                slot: slotId,
                                                                readyBy: nextReadyBy,
                                                              };
                                                            }
                                                          )
                                                        )
                                                      }
                                                    >
                                                      {isActive && (
                                                        <Check size={11} aria-hidden="true" />
                                                      )}
                                                      <span>
                                                        {cfg.label}{' '}
                                                        {cfg.rangeLabel.replace(' – ', '–')}
                                                      </span>
                                                    </button>
                                                  );
                                                }
                                              )}
                                            </div>
                                          </div>

                                          <div className="cb-field">
                                            <label
                                              className="cb-field__label"
                                              htmlFor={`cb-time-${bm.id}-${evKey}`}
                                            >
                                              Ready By
                                            </label>
                                            <select
                                              id={`cb-time-${bm.id}-${evKey}`}
                                              className="cb-select"
                                              value={resolved.readyBy}
                                              onChange={(e) => {
                                                const nextTime = e.target.value;
                                                onStateChange((prev) =>
                                                  updatePersonEvent(
                                                    prev,
                                                    bm.id,
                                                    evKey,
                                                    (cur) => ({
                                                      ...cur,
                                                      inheritBrideSchedule: false,
                                                      date: resolved.date,
                                                      slot: resolved.slot,
                                                      readyBy: nextTime,
                                                    })
                                                  )
                                                );
                                              }}
                                            >
                                              {TIME_SLOTS[resolved.slot].times.map((timeStr) => (
                                                <option key={timeStr} value={timeStr}>
                                                  {timeStr}
                                                </option>
                                              ))}
                                            </select>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}

                      {state.includeBride && state.bride.serviceId === 'reception-sangeet' && (
                        <p className="field-hint field-hint--gold">
                          {sameDateRecSangeet
                            ? 'Reception & Sangeet are on the same date: 1 saree drape is included in total.'
                            : 'Reception & Sangeet are on different dates: 2 separate sessions (1 saree drape per event) are reflected in your actual budget.'}
                        </p>
                      )}

                      {/* Client & Venue Details (Optional) */}
                      <div className="cb-client-card">
                        <div className="cb-drawer-kicker">Client &amp; Venue Details (Optional)</div>
                        <div className="cb-client-grid">
                          <div className="cb-field">
                            <label className="cb-field__label" htmlFor="client-name">
                              Your Name
                            </label>
                            <input
                              id="client-name"
                              name="clientName"
                              className="cb-input"
                              type="text"
                              maxLength={80}
                              autoComplete="name"
                              placeholder="e.g., Ananya Krishnan"
                              value={state.clientName}
                              onChange={(e) =>
                                onStateChange((prev) => ({
                                  ...prev,
                                  clientName: e.target.value,
                                }))
                              }
                            />
                          </div>

                          <div className="cb-field">
                            <label className="cb-field__label" htmlFor="venue-city">
                              City or Venue
                            </label>
                            <input
                              id="venue-city"
                              name="venueCity"
                              className="cb-input"
                              type="text"
                              maxLength={120}
                              autoComplete="off"
                              placeholder="e.g., Guduvanchery, Chennai / Outstation"
                              value={state.venueCity}
                              onChange={(e) =>
                                onStateChange((prev) => ({
                                  ...prev,
                                  venueCity: e.target.value,
                                }))
                              }
                            />
                          </div>
                        </div>
                        <span className="cb-helper-note">
                          <Info size={13} aria-hidden="true" />
                          <span>Helpful for travel/conveyance estimate · Past dates blocked in IST</span>
                        </span>
                      </div>

                      <div className="cb-step2-footer">
                        <button
                          type="button"
                          className="cb-btn-ghost"
                          onClick={() => onBookingStepChange(1)}
                        >
                          <ArrowLeft size={14} aria-hidden="true" />
                          <span>Back</span>
                        </button>

                        <button
                          type="button"
                          className="cb-btn-primary cb-step2-footer__next-mobile"
                          onClick={() => onBookingStepChange(3)}
                        >
                          <span>Review &amp; Confirm</span>
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </div>

                {/* Desktop 38% Sticky Right Column */}
                <div className="cb-side-col cb-side-col--desktop-plan">
                  <LiveConsultationPlanCard
                    state={state}
                    step={bookingStep}
                    activeTab={effectiveTab}
                    activeBridesmaidIdx={activeBridesmaidIdx}
                    onJumpToSection={handleJumpToSection}
                    onRemoveSection={handleRemoveSection}
                  />

                  <button
                    type="button"
                    className="cb-btn-primary"
                    onClick={() => onBookingStepChange(bookingStep === 1 ? 2 : 3)}
                  >
                    <span>{bookingStep === 1 ? 'Next: Date & Venue' : 'Review & Confirm'}</span>
                    <ChevronRight size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Mobile (<1024px) Pinned Sticky Bottom Plan Bar */}
              <div
                className="cb-mobile-plan-bar"
                role="region"
                aria-label="Consultation plan summary bar"
              >
                <button
                  type="button"
                  className="cb-mobile-plan-bar__view"
                  aria-expanded={mobilePlanDrawerOpen}
                  onClick={() => setMobilePlanDrawerOpen((v) => !v)}
                >
                  <span>
                    {mobileBarCountText} · View Plan
                  </span>
                  <ChevronUp size={15} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="cb-mobile-plan-bar__next"
                  onClick={() => onBookingStepChange(bookingStep === 1 ? 2 : 3)}
                >
                  <span>{bookingStep === 1 ? 'Next' : 'Review'}</span>
                  <ChevronRight size={15} aria-hidden="true" />
                </button>
              </div>
            </>
          )}

          {/* STEP 3: Review & Confirm */}
          {bookingStep === 3 && (
            <div className="cb-workspace cb-workspace--step3">
              {/* Left 62%: Numbered Summary Cards + Client Strip + Budget & Policy Cards */}
              <div className="cb-main-col">
                <p className="cb-panel-eyebrow">Step 3: Review &amp; Confirm Your Consultation</p>

                {summary.validationIssues.length > 0 && (
                  <div className="booking-alert booking-alert--error" role="alert">
                    <AlertTriangle size={16} aria-hidden="true" />
                    <div>
                      <strong>Please fix before confirming:</strong>
                      <ul>
                        {summary.validationIssues.map((issue, idx) => (
                          <li key={idx}>
                            <span>{issue.message}</span>{' '}
                            <button
                              type="button"
                              className="alert-jump-link"
                              onClick={() => onBookingStepChange(issue.step)}
                            >
                              Go to Step {issue.step}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {reviewCards.map((card, idx) => (
                  <div key={card.key} className="cb-summary-card">
                    <div className="cb-summary-card__body">
                      <div className="cb-summary-card__title">
                        {idx + 1}. {card.title}
                      </div>
                      <div className="cb-summary-card__meta">{card.metaLine}</div>
                      <div className="cb-summary-card__sub">{card.subLine}</div>
                    </div>
                    <div className="cb-summary-card__price">{card.priceDisplay}</div>
                  </div>
                ))}

                <div className="cb-client-strip">
                  <span>
                    <strong>CLIENT:</strong> {summary.clientNameDisplay}
                  </span>
                  <span>
                    <strong>VENUE:</strong> {summary.venueDisplay}
                  </span>
                  <span>
                    <strong>PHONE:</strong> {PHONE_DISPLAY}
                  </span>
                </div>

                <div className="cb-budget-policy-grid">
                  <div className="cb-budget-card">
                    <div className="cb-card-kicker">Consultation Budget Summary</div>
                    <div className="cb-budget-rows">
                      <div className="cb-budget-row is-total">
                        <span>Actual Budget:</span>
                        <strong>{summary.actualBudgetDisplay}</strong>
                      </div>
                      <div className="cb-budget-row">
                        <span>{summary.advancePercent}% Advance to Confirm:</span>
                        <strong>{summary.advanceDisplay}</strong>
                      </div>
                      <div className="cb-budget-row">
                        <span>{100 - summary.advancePercent}% Balance on Event Day:</span>
                        <strong>{summary.balanceDisplay}</strong>
                      </div>
                    </div>
                    <p className="cb-budget-foot">
                      Enquiry only · No immediate online payment required
                    </p>
                  </div>

                  <div
                    className={`cb-policy-card${
                      summary.cancellation.isLocked ? ' is-locked' : ''
                    }`}
                    role={summary.cancellation.isLocked ? 'alert' : 'note'}
                  >
                    <div className="cb-card-kicker">7-Day Cancellation Policy</div>
                    <p className="cb-policy-copy">{summary.cancellation.detail}</p>
                  </div>
                </div>
              </div>

              {/* Right 38%: Collapsible WA Card + Checkboxes + Final CTAs */}
              <div className="cb-side-col cb-side-col--step3">
                <div className="cb-confirm-panel">
                  <details className="cb-wa-accordion">
                    <summary className="cb-wa-accordion__summary">
                      <div className="cb-wa-accordion__title-wrap">
                        <span>Preview Shareable WhatsApp Summary Card</span>
                        <button
                          type="button"
                          className="cb-wa-accordion__copy-btn"
                          onClick={handleCopyWhatsAppNote}
                        >
                          {copyStatus === 'copied' ? (
                            <Check size={11} aria-hidden="true" />
                          ) : (
                            <Copy size={11} aria-hidden="true" />
                          )}
                          <span>
                            {copyStatus === 'copied'
                              ? 'Copied'
                              : copyStatus === 'failed'
                                ? 'Copy failed'
                                : 'Copy Note'}
                          </span>
                        </button>
                      </div>
                      <ChevronDown
                        size={17}
                        className="cb-wa-accordion__chevron"
                        aria-hidden="true"
                      />
                    </summary>

                    <div className="cb-wa-accordion__body">
                      <div className="stepper-preview-msg wa-note-card">
                        <div className="wa-note-card__banner">
                          <div>
                            <span className="wa-note-card__studio">Malar’s Makeover Studio</span>
                            <span className="wa-note-card__sub">
                              Consultation Booking Enquiry · {PHONE_DISPLAY}
                            </span>
                          </div>
                          <span className="wa-note-card__pill">
                            <MessageCircle size={12} aria-hidden="true" />
                            <span>WhatsApp Ready</span>
                          </span>
                        </div>

                        <div className="wa-note-card__section wa-note-card__client">
                          {waPreviewModel.clientDetails.map((item) => (
                            <div key={item.label} className="wa-note-kv">
                              <span className="wa-note-kv__label">{item.label}</span>
                              <span className="wa-note-kv__value">{item.value}</span>
                            </div>
                          ))}
                        </div>

                        <div className="wa-note-card__groups">
                          {waPreviewModel.sectionBlocks.map((sec) => (
                            <div key={sec.sectionId} className="wa-note-section-group">
                              <div className="wa-note-section-badge">{sec.sectionTitle}</div>
                              {sec.groups.map((group) => (
                                <div
                                  key={`${sec.sectionId}-${group.heading}`}
                                  className="wa-note-person"
                                >
                                  {sec.sectionId !== 'custom' && (
                                    <div className="wa-note-person__head">{group.heading}</div>
                                  )}
                                  <div className="wa-note-events-grid">
                                    {group.events.map((ev) => (
                                      <div
                                        key={`${group.heading}-${ev.eventTitle}`}
                                        className="wa-note-event"
                                      >
                                        <div className="wa-note-event__title">{ev.eventTitle}</div>
                                        <dl className="wa-note-event__list">
                                          {ev.fields.map((f) => (
                                            <div key={f.label} className="wa-note-event__row">
                                              <dt>{f.label}</dt>
                                              <dd>{f.value}</dd>
                                            </div>
                                          ))}
                                        </dl>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>

                        <div className="wa-note-card__summary-grid">
                          <div className="wa-note-callout wa-note-callout--budget">
                            <span className="wa-note-callout__kicker">Actual Budget</span>
                            <div className="wa-note-callout__headline">
                              <strong>{waPreviewModel.budgetHeadline}</strong>
                            </div>
                            {waPreviewModel.advanceHeadline !== '—' && (
                              <div className="wa-note-callout__split">
                                <span>
                                  Confirm ({waPreviewModel.advancePercent}% Advance):{' '}
                                  <strong>{waPreviewModel.advanceHeadline}</strong>
                                </span>
                                <span>
                                  Event-Day Balance ({100 - waPreviewModel.advancePercent}%):{' '}
                                  <strong>{waPreviewModel.balanceHeadline}</strong>
                                </span>
                              </div>
                            )}
                            <p className="wa-note-callout__note">
                              <em>{waPreviewModel.budgetNote}</em>
                            </p>
                          </div>

                          <div
                            className={`wa-note-callout${
                              summary.cancellation.isLocked ? ' wa-note-callout--locked' : ''
                            }`}
                          >
                            <span className="wa-note-callout__kicker">Cancellation Policy</span>
                            <div className="wa-note-callout__headline">
                              <strong>{waPreviewModel.policyHeadline}</strong>
                            </div>
                            <p className="wa-note-callout__note">
                              <em>{waPreviewModel.policyNote}</em>
                            </p>
                          </div>
                        </div>

                        <p className="wa-note-card__closing">{waPreviewModel.closingLine}</p>
                      </div>
                    </div>
                  </details>

                  {/* Dual Auto-Resetting Confirmation Checkboxes */}
                  <div className="cb-ack-list">
                    <label className="cb-ack-item">
                      <input
                        type="checkbox"
                        id="ack-services-checkbox"
                        checked={ackServices}
                        onChange={(e) => setAckServices(e.target.checked)}
                      />
                      <span>I have reviewed all scheduled events &amp; services</span>
                    </label>

                    <label className="cb-ack-item">
                      <input
                        type="checkbox"
                        id="ack-cancellation-checkbox"
                        checked={ackCancellation}
                        onChange={(e) => setAckCancellation(e.target.checked)}
                      />
                      <span>I accept the 7-day cancellation &amp; modification policy</span>
                    </label>
                  </div>

                  {canSendWhatsApp ? (
                    <a
                      className="cb-btn-primary"
                      href={whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span>Confirm on WhatsApp</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="cb-btn-primary"
                      disabled
                      aria-disabled="true"
                    >
                      <span>Confirm on WhatsApp</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  )}

                  {!canSendWhatsApp && (
                    <p className="cb-disabled-hint">
                      {!summary.isValidForConfirmation
                        ? 'Resolve the highlighted booking item on the left first'
                        : 'Tick both confirmation checkboxes above to enable WhatsApp'}
                    </p>
                  )}

                  <button
                    type="button"
                    className="cb-btn-secondary"
                    onClick={handleDownloadImage}
                    disabled={downloadingPng}
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>
                      {downloadingPng
                        ? 'Preparing PNG…'
                        : downloadStatus || 'Download Summary Image'}
                    </span>
                  </button>

                  <a className="cb-btn-secondary" href={`tel:+${WHATSAPP_NUMBER}`}>
                    <Phone size={15} aria-hidden="true" />
                    <span>Call Studio Directly {PHONE_DISPLAY}</span>
                  </a>

                  <button
                    type="button"
                    className="cb-back-link"
                    onClick={() => onBookingStepChange(2)}
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    <span>Back to Date &amp; Venue</span>
                  </button>

                  <p className="cb-privacy-caption">
                    Details stay in your browser until you download or open WhatsApp.{' '}
                    <a href="#privacy-terms">Privacy &amp; Booking Terms</a>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Animated Mobile Slide-Up Plan Drawer (<1024px) */}
      <AnimatePresence>
        {mobilePlanDrawerOpen && (bookingStep === 1 || bookingStep === 2) && (
          <motion.div
            className="cb-drawer-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Your Consultation Plan"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobilePlanDrawerOpen(false)}
          >
            <motion.div
              className="cb-drawer-sheet"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="cb-drawer-sheet__head">
                <h3 className="cb-plan-card__title">Your Consultation Plan</h3>
                <button
                  type="button"
                  className="cb-drawer-sheet__close"
                  aria-label="Close plan drawer"
                  onClick={() => setMobilePlanDrawerOpen(false)}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <LiveConsultationPlanCard
                state={state}
                step={bookingStep}
                activeTab={effectiveTab}
                activeBridesmaidIdx={activeBridesmaidIdx}
                onJumpToSection={handleJumpToSection}
                onRemoveSection={handleRemoveSection}
                hideTitle
              />

              <button
                type="button"
                className="cb-btn-primary"
                onClick={() => {
                  setMobilePlanDrawerOpen(false);
                  onBookingStepChange(bookingStep === 1 ? 2 : 3);
                }}
              >
                <span>{bookingStep === 1 ? 'Next: Date & Venue' : 'Review & Confirm'}</span>
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function syncAllFlaggedCardsToDate(
  state: ConsultationState,
  nextDate: string,
  syncedMap: Record<string, boolean>
): ConsultationState {
  let next = state;

  if (next.includeBride) {
    next = {
      ...next,
      bride: {
        ...next.bride,
        events: next.bride.events.map((ev) =>
          syncedMap[`bride-${ev.eventKey}`] ? { ...ev, date: nextDate } : ev
        ),
      },
    };
  }

  if (next.includeBridesmaids && next.bridesmaids.length > 0) {
    next = {
      ...next,
      bridesmaids: next.bridesmaids.map((bm) => ({
        ...bm,
        events: bm.events.map((ev) =>
          syncedMap[`bm-group-${ev.eventKey}`]
            ? { ...ev, inheritBrideSchedule: false, date: nextDate }
            : ev
        ),
      })),
    };
  }

  if (next.includeGroom) {
    next = {
      ...next,
      groom: {
        ...next.groom,
        events: next.groom.events.map((ev) =>
          syncedMap[`groom-${ev.eventKey}`] ? { ...ev, date: nextDate } : ev
        ),
      },
    };
  }

  if (next.includeCustomMakeover) {
    next = {
      ...next,
      customOccasions: next.customOccasions.map((occ) =>
        syncedMap[`custom-${occ.occasionId}`] ? { ...occ, date: nextDate } : occ
      ),
    };
  }

  return next;
}
