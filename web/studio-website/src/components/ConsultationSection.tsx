import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  Instagram,
  MessageCircle,
  Phone,
  Plus,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import GlideSelect from './reactbits/GlideSelect/GlideSelect';
import GooeySwitch from './uiverse/GooeySwitch/GooeySwitch';
import Stepper, { Step } from './reactbits/Stepper/Stepper';
import SpotlightCard from './reactbits/SpotlightCard/SpotlightCard';
import ContactActionButton from './uiverse/ContactActionButton/ContactActionButton';
import { ConsultationProgressCard } from './ConsultationProgressCard';
import instagramQr from '../assets/instagram-qr.svg';
import { INSTAGRAM_URL, PHONE_DISPLAY, WHATSAPP_NUMBER } from '../data/studioData';
import {
  BOOKING_ASSUMPTIONS,
  BRIDESMAID_EVENT_OPTIONS,
  BRIDESMAID_SERVICE_OPTIONS,
  BRIDE_SERVICES,
  CUSTOM_MAKEOVER_OCCASIONS,
  CUSTOM_OCCASION_BY_ID,
  DRAPE_CATEGORIES,
  EVENT_LABELS,
  SERVICE_BY_ID,
  TIME_SLOTS,
  type BridesmaidEventKey,
  type CustomOccasionId,
  type ServiceId,
  type StylingOptionKey,
  type TimeSlotId,
} from '../config/bookingConfig';
import {
  buildWhatsAppNoteModel,
  formatCalendarDate,
  getBookingFingerprint,
  getBrideEventForKey,
  getTodayIstIso,
  getTotalDrapes,
  isReceptionSangeetSameDate,
  resolveEventSchedule,
  setBrideService,
  setBridesmaidCount,
  setBridesmaidService,
  setIncludeBride,
  setIncludeBridesmaids,
  setIncludeCustomMakeover,
  toggleBridesmaidEvent,
  toggleCustomOccasion,
  toggleCustomOccasionStyling,
  toggleEventStyling,
  updateCustomOccasion,
  updateDrapeCategoryQty,
  updatePersonEvent,
  type BookingSummary,
  type ConsultationState,
  type CustomOccasionBooking,
  type DrapeSelection,
  type PersonBooking,
  type PersonEventEntry,
} from '../utils/bookingLogic';
import { downloadSummaryAsPng } from '../utils/exportSummaryImage';

interface ConsultationSectionProps {
  state: ConsultationState;
  onStateChange: React.Dispatch<React.SetStateAction<ConsultationState>>;
  summary: BookingSummary;
  whatsappMessage: string;
  whatsappHref: string;
  bookingStep: number;
  onBookingStepChange: (step: number) => void;
}

const STYLING_OPTION_LABELS: { key: StylingOptionKey; label: string }[] = [
  { key: 'makeup', label: 'Makeup' },
  { key: 'hairstyling', label: 'Hairstyle' },
  { key: 'sareeDraping', label: 'Saree Draping' },
];

interface DrapeSelectorProps {
  idPrefix: string;
  drapes: DrapeSelection;
  includedCount: number;
  note: string;
  onChangeDrapes: (next: DrapeSelection) => void;
}

function DrapeSelectorPanel({
  idPrefix,
  drapes,
  includedCount,
  note,
  onChangeDrapes,
}: DrapeSelectorProps) {
  const totalQty = getTotalDrapes(drapes);
  const extraCount = includedCount > 0 ? Math.max(0, totalQty - includedCount) : 0;

  return (
    <div className="drape-panel drape-panel--inline">
      <div className="drape-panel__head">
        <div>
          <span className="drape-panel__title">Saree Draping</span>
          <p className="drape-panel__note">{note}</p>
        </div>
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
  );
}

export function ConsultationSection({
  state,
  onStateChange,
  summary,
  whatsappMessage,
  whatsappHref,
  bookingStep,
  onBookingStepChange,
}: ConsultationSectionProps) {
  const [ackServices, setAckServices] = useState(false);
  const [ackCancellation, setAckCancellation] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const downloadTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const todayIst = useMemo(() => getTodayIstIso(), []);
  const fingerprint = useMemo(() => getBookingFingerprint(state), [state]);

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

  const waPreviewModel = useMemo(() => buildWhatsAppNoteModel(summary), [summary]);

  const handleCopyWhatsAppNote = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('failed');
    }
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopyStatus('idle'), 2400);
  };

  const activePeople: PersonBooking[] = useMemo(
    () => [
      ...(state.includeBride ? [state.bride] : []),
      ...(state.includeBridesmaids ? state.bridesmaids : []),
    ],
    [state.includeBride, state.bride, state.includeBridesmaids, state.bridesmaids]
  );

  const activeCustomOccasions: CustomOccasionBooking[] = useMemo(
    () => (state.includeCustomMakeover ? state.customOccasions : []),
    [state.includeCustomMakeover, state.customOccasions]
  );

  const sameDateRecSangeet = isReceptionSangeetSameDate(state.bride, state.includeBride);

  const handleDownloadImage = async () => {
    if (downloadingPng) return;
    setDownloadingPng(true);
    setDownloadStatus(null);
    try {
      await downloadSummaryAsPng(summary);
      setDownloadStatus('Summary PNG saved');
      if (downloadTimerRef.current !== null) window.clearTimeout(downloadTimerRef.current);
      downloadTimerRef.current = window.setTimeout(() => setDownloadStatus(null), 2600);
    } catch {
      setDownloadStatus('Could not export image — try again');
    } finally {
      setDownloadingPng(false);
    }
  };

  const canSendWhatsApp = ackServices && ackCancellation && summary.isValidForConfirmation;
  const isReviewStep = bookingStep >= 3;
  const isWideLayout = bookingStep === 1 || isReviewStep;

  const renderPersonScheduleControls = (person: PersonBooking, entry: PersonEventEntry) => {
    const brideMatch =
      person.role === 'bridesmaid'
        ? getBrideEventForKey(state.bride, state.includeBride, entry.eventKey)
        : undefined;
    const effective = resolveEventSchedule(person, entry, state.bride, state.includeBride);
    const activeSlot = TIME_SLOTS[effective.slot];
    const dateInputId = `date-${person.id}-${entry.eventKey}`;
    const timeSelectId = `time-${person.id}-${entry.eventKey}`;

    return (
      <div key={`${person.id}-${entry.eventKey}`} className="schedule-event-card">
        <div className="schedule-event-card__head">
          <div className="schedule-event-card__title">
            <Calendar size={14} aria-hidden="true" />
            <strong>
              {person.label} · {EVENT_LABELS[entry.eventKey]}
            </strong>
          </div>

          {brideMatch && (
            <button
              type="button"
              className="schedule-inherit-btn"
              onClick={() =>
                onStateChange((prev) =>
                  updatePersonEvent(prev, person.id, entry.eventKey, (cur) => ({
                    ...cur,
                    inheritBrideSchedule: !cur.inheritBrideSchedule,
                    date: cur.inheritBrideSchedule ? brideMatch.date : cur.date,
                    slot: cur.inheritBrideSchedule ? brideMatch.slot : cur.slot,
                    readyBy: cur.inheritBrideSchedule ? brideMatch.readyBy : cur.readyBy,
                  }))
                )
              }
            >
              {entry.inheritBrideSchedule ? 'Change date / slot' : 'Match Bride’s schedule'}
            </button>
          )}
        </div>

        {brideMatch && entry.inheritBrideSchedule ? (
          <p className="schedule-inherited-note">
            Inheriting Bride’s {EVENT_LABELS[entry.eventKey]} schedule:{' '}
            <strong>{effective.date ? formatCalendarDate(effective.date) : 'Date pending'}</strong>{' '}
            · {activeSlot.label} (Ready by {effective.readyBy})
          </p>
        ) : (
          <div className="schedule-controls-grid">
            <div className="field-group">
              <label className="field-label field-label--sub" htmlFor={dateInputId}>
                Event Date
              </label>
              <input
                id={dateInputId}
                className="text-input text-input--compact date-input"
                type="date"
                min={todayIst}
                value={entry.date}
                onClick={(e) => {
                  try {
                    e.currentTarget.showPicker?.();
                  } catch {
                    // Browser fallback
                  }
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  onStateChange((prev) =>
                    updatePersonEvent(prev, person.id, entry.eventKey, (cur) => ({
                      ...cur,
                      date: val,
                    }))
                  );
                }}
              />
            </div>

            <div className="field-group">
              <span className="field-label field-label--sub">Time Slot</span>
              <div
                className="slot-pills"
                role="group"
                aria-label={`${person.label} ${EVENT_LABELS[entry.eventKey]} time slot`}
              >
                {(['morning', 'evening'] as TimeSlotId[]).map((slotId) => {
                  const slotCfg = TIME_SLOTS[slotId];
                  const active = entry.slot === slotId;
                  return (
                    <button
                      key={slotId}
                      type="button"
                      className={`slot-pill${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() =>
                        onStateChange((prev) =>
                          updatePersonEvent(prev, person.id, entry.eventKey, (cur) => {
                            const nextCfg = TIME_SLOTS[slotId];
                            const nextReadyBy = nextCfg.times.includes(cur.readyBy)
                              ? cur.readyBy
                              : nextCfg.defaultTime;
                            return { ...cur, slot: slotId, readyBy: nextReadyBy };
                          })
                        )
                      }
                    >
                      <span>{slotCfg.label}</span>
                      <small>{slotCfg.rangeLabel}</small>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="field-group">
              <label className="field-label field-label--sub" htmlFor={timeSelectId}>
                <Clock size={12} aria-hidden="true" /> Ready By Time
              </label>
              <select
                id={timeSelectId}
                className="text-input text-input--compact select-input"
                value={entry.readyBy}
                onChange={(e) => {
                  const nextTime = e.target.value;
                  onStateChange((prev) =>
                    updatePersonEvent(prev, person.id, entry.eventKey, (cur) => ({
                      ...cur,
                      readyBy: nextTime,
                    }))
                  );
                }}
              >
                {TIME_SLOTS[entry.slot].times.map((timeStr) => (
                  <option key={timeStr} value={timeStr}>
                    {timeStr}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderCustomScheduleControls = (entry: CustomOccasionBooking) => {
    const cfg = CUSTOM_OCCASION_BY_ID[entry.occasionId];
    const dateInputId = `date-custom-${entry.occasionId}`;
    const timeSelectId = `time-custom-${entry.occasionId}`;

    return (
      <div key={`custom-${entry.occasionId}`} className="schedule-event-card">
        <div className="schedule-event-card__head">
          <div className="schedule-event-card__title">
            <Calendar size={14} aria-hidden="true" />
            <strong>Custom Makeover · {cfg.name}</strong>
          </div>
        </div>

        <div className="schedule-controls-grid">
          <div className="field-group">
            <label className="field-label field-label--sub" htmlFor={dateInputId}>
              Event Date
            </label>
            <input
              id={dateInputId}
              className="text-input text-input--compact date-input"
              type="date"
              min={todayIst}
              value={entry.date}
              onClick={(e) => {
                try {
                  e.currentTarget.showPicker?.();
                } catch {
                  // Browser fallback
                }
              }}
              onChange={(e) => {
                const val = e.target.value;
                onStateChange((prev) =>
                  updateCustomOccasion(prev, entry.occasionId, (cur) => ({
                    ...cur,
                    date: val,
                  }))
                );
              }}
            />
          </div>

          <div className="field-group">
            <span className="field-label field-label--sub">Time Slot</span>
            <div className="slot-pills" role="group" aria-label={`${cfg.name} time slot`}>
              {(['morning', 'evening'] as TimeSlotId[]).map((slotId) => {
                const slotCfg = TIME_SLOTS[slotId];
                const active = entry.slot === slotId;
                return (
                  <button
                    key={slotId}
                    type="button"
                    className={`slot-pill${active ? ' is-active' : ''}`}
                    aria-pressed={active}
                    onClick={() =>
                      onStateChange((prev) =>
                        updateCustomOccasion(prev, entry.occasionId, (cur) => {
                          const nextCfg = TIME_SLOTS[slotId];
                          const nextReadyBy = nextCfg.times.includes(cur.readyBy)
                            ? cur.readyBy
                            : nextCfg.defaultTime;
                          return { ...cur, slot: slotId, readyBy: nextReadyBy };
                        })
                      )
                    }
                  >
                    <span>{slotCfg.label}</span>
                    <small>{slotCfg.rangeLabel}</small>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field-group">
            <label className="field-label field-label--sub" htmlFor={timeSelectId}>
              <Clock size={12} aria-hidden="true" /> Ready By Time
            </label>
            <select
              id={timeSelectId}
              className="text-input text-input--compact select-input"
              value={entry.readyBy}
              onChange={(e) => {
                const nextTime = e.target.value;
                onStateChange((prev) =>
                  updateCustomOccasion(prev, entry.occasionId, (cur) => ({
                    ...cur,
                    readyBy: nextTime,
                  }))
                );
              }}
            >
              {TIME_SLOTS[entry.slot].times.map((timeStr) => (
                <option key={timeStr} value={timeStr}>
                  {timeStr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    );
  };

  const brideSvc = SERVICE_BY_ID[state.bride.serviceId];
  const anySectionSelected =
    state.includeBride ||
    (state.includeBridesmaids && state.bridesmaids.length > 0) ||
    (state.includeCustomMakeover && state.customOccasions.length > 0);

  return (
    <section className="contact-section" id="consultation" aria-labelledby="consultation-heading">
      <div className="content-shell">
        <div className="section-heading section-heading--light">
          <p className="section-label section-label--gold">Book a Consultation</p>
          <h2 id="consultation-heading">Your occasion, beautifully considered.</h2>
          <p className="section-intro">
            Pick your services across Bride, Bridesmaid, and Custom Makeover, choose dates and
            ready-by times, and review your combined budget estimate. Nothing is stored on a
            server—download your summary image or confirm directly on WhatsApp.
          </p>
        </div>

        <div className={`booking-grid${isWideLayout ? ' booking-grid--review' : ''}`}>
          <Stepper
            className="booking-stepper"
            step={bookingStep}
            onStepChange={onBookingStepChange}
            onFinalStepCompleted={() => onBookingStepChange(3)}
            theme="dark"
            accentColor="#D4AF37"
            width="100%"
            radius={14}
            nextButtonText="Next step"
            completeButtonText="Review & Confirm"
            completedContent={
              <div className="stepper-complete-box">
                <div className="stepper-preview-head">
                  <div>
                    <p className="stepper-complete-kicker">Step 3 · Review &amp; Confirm</p>
                    <h3>Booking Summary &amp; WhatsApp Note</h3>
                  </div>
                  <div className="stepper-head-actions">
                    <button
                      type="button"
                      className="stepper-download-btn"
                      onClick={handleDownloadImage}
                      disabled={downloadingPng}
                    >
                      <Download size={14} aria-hidden="true" />
                      <span>
                        {downloadingPng
                          ? 'Preparing PNG…'
                          : downloadStatus || 'Download as Image'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="stepper-edit-btn"
                      onClick={() => onBookingStepChange(1)}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>Edit booking details</span>
                    </button>
                  </div>
                </div>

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

                {/* Summary Table grouped by Section, Person & Occasion (per-row prices hidden) */}
                {summary.rows.length > 0 && (
                  <div
                    className="summary-table-scroll"
                    role="region"
                    aria-label="Booking summary table"
                    tabIndex={0}
                  >
                    <table className="summary-table">
                      <thead>
                        <tr>
                          <th scope="col">Section</th>
                          <th scope="col">Person</th>
                          <th scope="col">Service</th>
                          <th scope="col">Occasion / Event</th>
                          <th scope="col">Date</th>
                          <th scope="col">Time slot / Ready by</th>
                          <th scope="col">Styling</th>
                          <th scope="col">Drape category &amp; qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.rows.map((row) => (
                          <tr key={row.rowKey}>
                            <td className="summary-table__strong">{row.sectionLabel}</td>
                            <td>{row.person}</td>
                            <td>{row.service}</td>
                            <td>{row.event}</td>
                            <td className="summary-table__nowrap">{row.dateDisplay}</td>
                            <td>{row.timeDisplay}</td>
                            <td>{row.stylingDisplay}</td>
                            <td>{row.drapeDisplay}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Meta & Combined Estimated Budget */}
                <div className="summary-meta-grid">
                  <div className="summary-meta-card">
                    <span className="summary-meta-label">Client &amp; Venue</span>
                    <p className="summary-meta-value">
                      <strong>Name:</strong> {summary.clientNameDisplay}
                    </p>
                    <p className="summary-meta-value">
                      <strong>Venue / City:</strong> {summary.venueDisplay}
                    </p>
                  </div>

                  <div className="summary-meta-card summary-meta-card--total">
                    <span className="summary-meta-label">Estimated Budget</span>
                    <p className="summary-total-figure">{summary.totalDisplay}</p>
                    <p className="summary-meta-note">{summary.totalNote}</p>
                  </div>
                </div>

                <div
                  className={`cancellation-box${
                    summary.cancellation.isLocked ? ' cancellation-box--locked' : ''
                  }`}
                  role={summary.cancellation.isLocked ? 'alert' : 'note'}
                >
                  <ShieldAlert size={18} aria-hidden="true" />
                  <div>
                    <strong>Cancellation Policy · {summary.cancellation.headline}</strong>
                    <p>{summary.cancellation.detail}</p>
                  </div>
                </div>

                {/* WhatsApp Note Preview grouped by Section -> Person -> Occasion */}
                <div className="wa-preview-block">
                  <div className="wa-preview-block__head">
                    <span className="field-label">WhatsApp Note Preview</span>
                    <button
                      type="button"
                      className="wa-copy-btn"
                      onClick={handleCopyWhatsAppNote}
                    >
                      {copyStatus === 'copied' ? (
                        <Check size={13} aria-hidden="true" />
                      ) : (
                        <Copy size={13} aria-hidden="true" />
                      )}
                      <span>
                        {copyStatus === 'copied'
                          ? 'Copied'
                          : copyStatus === 'failed'
                            ? 'Clipboard blocked'
                            : 'Copy note'}
                      </span>
                    </button>
                  </div>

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
                            <div key={`${sec.sectionId}-${group.heading}`} className="wa-note-person">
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
                        <span className="wa-note-callout__kicker">Estimated Budget</span>
                        <div className="wa-note-callout__headline">
                          <strong>{waPreviewModel.budgetHeadline}</strong>
                        </div>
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

                {/* Two Mandatory Confirmation Checkboxes (both reset on any change) */}
                <div className="ack-checkbox-stack">
                  <label className="ack-checkbox-label">
                    <input
                      type="checkbox"
                      id="ack-services-checkbox"
                      className="ack-checkbox-input"
                      checked={ackServices}
                      onChange={(e) => setAckServices(e.target.checked)}
                    />
                    <span>{BOOKING_ASSUMPTIONS.ackServicesText}</span>
                  </label>

                  <label className="ack-checkbox-label">
                    <input
                      type="checkbox"
                      id="ack-cancellation-checkbox"
                      className="ack-checkbox-input"
                      checked={ackCancellation}
                      onChange={(e) => setAckCancellation(e.target.checked)}
                    />
                    <span>{BOOKING_ASSUMPTIONS.ackCancellationText}</span>
                  </label>
                </div>

                <div className="stepper-complete-actions">
                  <ContactActionButton
                    href={whatsappHref}
                    label="Confirm on WhatsApp"
                    hoverTitle="Malarvizhi · Bridal Studio"
                    hoverSubtitle="Open WhatsApp"
                    icon={<MessageCircle size={17} />}
                    badge={<ArrowUpRight size={12} strokeWidth={2.4} />}
                    variant="primary"
                    external
                    disabled={!canSendWhatsApp}
                    disabledHint={
                      !summary.isValidForConfirmation
                        ? 'Resolve the highlighted booking item above first'
                        : 'Tick both confirmation checkboxes above to enable WhatsApp booking'
                    }
                  />
                  <ContactActionButton
                    href={`tel:+${WHATSAPP_NUMBER}`}
                    label="Call Studio Directly"
                    hoverTitle="Malarvizhi · Studio Desk"
                    hoverSubtitle={`${PHONE_DISPLAY} · Call Now`}
                    icon={<Phone size={16} />}
                    variant="secondary"
                  />
                </div>
              </div>
            }
          >
            {/* STEP 1: Services & Occasions (3 Sections) */}
            <Step title="Services & Occasions">
              <div className="stepper-fields-stack">
                {!anySectionSelected && (
                  <div className="booking-alert booking-alert--error" role="alert">
                    <AlertTriangle size={16} aria-hidden="true" />
                    <span>
                      Select at least one service overall across <strong>Bride</strong>,{' '}
                      <strong>Bridesmaid</strong>, or <strong>Custom Makeover</strong>.
                    </span>
                  </div>
                )}

                <div className="consultation-sections-grid">
                  {/* SECTION 1: BRIDE (single select) */}
                  <div
                    className={`booking-section-card${state.includeBride ? ' is-enabled' : ''}`}
                    data-section="bride"
                  >
                    <div className="booking-section-card__head">
                      <div>
                        <span className="booking-section-card__title">Bride</span>
                        <p className="booking-section-card__sub">Choose one service</p>
                      </div>
                      <GooeySwitch
                        checked={state.includeBride}
                        onChange={(checked) =>
                          onStateChange((prev) => setIncludeBride(prev, checked))
                        }
                        label={state.includeBride ? 'On' : 'Off'}
                      />
                    </div>

                    {state.includeBride && (
                      <div className="booking-section-card__body">
                        <div
                          className="bride-radio-list"
                          role="radiogroup"
                          aria-label="Bride service selection"
                        >
                          {BRIDE_SERVICES.map((svc) => {
                            const selected = state.bride.serviceId === svc.id;
                            return (
                              <button
                                key={svc.id}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                className={`bride-radio-option${selected ? ' is-selected' : ''}`}
                                onClick={() =>
                                  onStateChange((prev) => setBrideService(prev, svc.id))
                                }
                              >
                                <span className="bride-radio-dot" aria-hidden="true">
                                  {selected && <Check size={11} strokeWidth={3} />}
                                </span>
                                <span className="bride-radio-label">{svc.name}</span>
                              </button>
                            );
                          })}
                        </div>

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

                        {state.bride.events.map((entry) => {
                          if (!entry.styling.sareeDraping) return null;
                          if (sameDateRecSangeet && entry.eventKey === 'sangeet') return null;
                          const drapeNote =
                            state.bride.serviceId === 'reception-sangeet' && sameDateRecSangeet
                              ? 'Reception & Sangeet (same date) · 1 drape included · Extra sarees added to estimate'
                              : `${EVENT_LABELS[entry.eventKey]} · 1 drape included · Extra sarees added to estimate`;

                          return (
                            <DrapeSelectorPanel
                              key={entry.eventKey}
                              idPrefix={`bride-${entry.eventKey}`}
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
                      </div>
                    )}
                  </div>

                  {/* SECTION 2: BRIDESMAID (optional, 1-3 people) */}
                  <div
                    className={`booking-section-card${state.includeBridesmaids ? ' is-enabled' : ''}`}
                    data-section="bridesmaid"
                  >
                    <div className="booking-section-card__head">
                      <div>
                        <span className="booking-section-card__title">Bridesmaid</span>
                        <p className="booking-section-card__sub">Optional · up to 3 people</p>
                      </div>
                      <GooeySwitch
                        checked={state.includeBridesmaids}
                        onChange={(checked) =>
                          onStateChange((prev) => setIncludeBridesmaids(prev, checked))
                        }
                        label={state.includeBridesmaids ? 'On' : 'Off'}
                      />
                    </div>

                    {state.includeBridesmaids && (
                      <div className="booking-section-card__body">
                        <div className="bridesmaid-count-inline">
                          <span className="field-label field-label--sub">
                            Number of bridesmaids
                          </span>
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

                        <div className="bridesmaid-cards-stack">
                          {state.bridesmaids.map((bm, bmIdx) => {
                            const bmSvc = SERVICE_BY_ID[bm.serviceId];
                            return (
                              <div key={bm.id} className="bridesmaid-card">
                                <div className="bridesmaid-card__head">
                                  <strong>Person {bmIdx + 1}</strong>
                                  <span className="bridesmaid-card__tag">{bmSvc.shortTag}</span>
                                </div>

                                <div className="field-group field-group--dropdown">
                                  <GlideSelect
                                    options={BRIDESMAID_SERVICE_OPTIONS}
                                    value={bm.serviceId}
                                    ariaLabel={`Select service for ${bm.label}`}
                                    accentColor="#D4AF37"
                                    surfaceColor="#26070C"
                                    highlightColor="rgba(212, 175, 55, 0.22)"
                                    textColor="#FAF6F0"
                                    menuWidth={286}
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
                                    <div
                                      className="event-check-pills"
                                      role="group"
                                      aria-label={`${bm.label} ceremonies`}
                                    >
                                      {BRIDESMAID_EVENT_OPTIONS.map((evOpt) => {
                                        const selected = bm.events.some(
                                          (e) => e.eventKey === evOpt.key
                                        );
                                        const isLastSelected = selected && bm.events.length === 1;
                                        return (
                                          <button
                                            key={evOpt.key}
                                            type="button"
                                            className={`event-check-pill${
                                              selected ? ' is-active' : ''
                                            }`}
                                            aria-pressed={selected}
                                            disabled={isLastSelected}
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
                                            {selected && <Check size={12} aria-hidden="true" />}
                                            <span>{evOpt.label}</span>
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {bm.events.map((entry) => {
                                  const allThree =
                                    entry.styling.makeup &&
                                    entry.styling.hairstyling &&
                                    entry.styling.sareeDraping;
                                  const includedDrapes =
                                    bm.serviceId === 'saree-draping'
                                      ? 0
                                      : allThree
                                        ? 1
                                        : 0;
                                  const drapeNote =
                                    bm.serviceId === 'saree-draping'
                                      ? 'Standalone saree draping · Each saree factored into estimate'
                                      : includedDrapes === 1
                                        ? '1 drape included in full bundle · Extra sarees added to estimate'
                                        : 'Each saree factored into your consultation estimate';

                                  return (
                                    <div key={entry.eventKey} className="bridesmaid-inline-event">
                                      {bm.events.length > 1 && (
                                        <span className="bridesmaid-inline-event__title">
                                          {EVENT_LABELS[entry.eventKey]}
                                        </span>
                                      )}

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

                                      <p className="inline-helper-note">
                                        {bm.serviceId === 'bridesmaid-makeover'
                                          ? 'All three included'
                                          : bm.serviceId === 'saree-draping'
                                            ? 'Standalone saree draping'
                                            : 'Tap + to add optional extras'}
                                      </p>

                                      {entry.styling.sareeDraping && (
                                        <DrapeSelectorPanel
                                          idPrefix={`${bm.id}-${entry.eventKey}`}
                                          drapes={entry.drapes}
                                          includedCount={includedDrapes}
                                          note={drapeNote}
                                          onChangeDrapes={(nextDrapes) =>
                                            onStateChange((prev) =>
                                              updatePersonEvent(
                                                prev,
                                                bm.id,
                                                entry.eventKey,
                                                (cur) => ({ ...cur, drapes: nextDrapes })
                                              )
                                            )
                                          }
                                        />
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SECTION 3: CUSTOM MAKEOVER (multi-select occasions) */}
                  <div
                    className={`booking-section-card${
                      state.includeCustomMakeover ? ' is-enabled' : ''
                    }`}
                    data-section="custom"
                  >
                    <div className="booking-section-card__head">
                      <div>
                        <span className="booking-section-card__title">Custom Makeover</span>
                        <p className="booking-section-card__sub">Choose one or more occasions</p>
                      </div>
                      <GooeySwitch
                        checked={state.includeCustomMakeover}
                        onChange={(checked) =>
                          onStateChange((prev) => setIncludeCustomMakeover(prev, checked))
                        }
                        label={state.includeCustomMakeover ? 'On' : 'Off'}
                      />
                    </div>

                    {state.includeCustomMakeover && (
                      <div className="booking-section-card__body">
                        <div className="custom-occasions-stack">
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
                                  className="custom-occasion-card__toggle"
                                  aria-pressed={isChecked}
                                  onClick={() =>
                                    onStateChange((prev) =>
                                      toggleCustomOccasion(prev, occ.id as CustomOccasionId)
                                    )
                                  }
                                >
                                  <span
                                    className={`custom-check-box${isChecked ? ' is-checked' : ''}`}
                                    aria-hidden="true"
                                  >
                                    {isChecked && <Check size={12} strokeWidth={3} />}
                                  </span>
                                  <span className="custom-occasion-card__name">{occ.name}</span>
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
                                      <DrapeSelectorPanel
                                        idPrefix={`custom-${occ.id}`}
                                        drapes={activeEntry.drapes}
                                        includedCount={allThree ? 1 : 0}
                                        note={
                                          allThree
                                            ? '1 drape included in full 3-service selection · Extra sarees added to estimate'
                                            : 'Each saree factored into your consultation estimate'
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
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Step>

            {/* STEP 2: Date & Venue (existing fields & rules, unchanged) */}
            <Step title="Date & Venue">
              <div className="stepper-fields-stack">
                <p className="field-hint">
                  Choose each event’s date, time slot, and <strong>Ready by</strong> time (when
                  styling must be finished). Past dates are blocked in IST.
                </p>

                <div className="schedule-stack">
                  {activePeople.map((person) =>
                    person.events.map((entry) => renderPersonScheduleControls(person, entry))
                  )}
                  {activeCustomOccasions.map((entry) => renderCustomScheduleControls(entry))}
                </div>

                {state.includeBride && state.bride.serviceId === 'reception-sangeet' && (
                  <p className="field-hint field-hint--gold">
                    {sameDateRecSangeet
                      ? 'Reception & Sangeet are on the same date: 1 saree drape is included in total.'
                      : 'Reception & Sangeet are on different dates: 2 separate sessions (1 saree drape per event) are reflected in your estimate.'}
                  </p>
                )}

                <div className="booking-row-2">
                  <div className="field-group">
                    <label className="field-label" htmlFor="client-name">
                      Your Name (Optional)
                    </label>
                    <input
                      id="client-name"
                      name="clientName"
                      className="text-input"
                      type="text"
                      maxLength={80}
                      autoComplete="name"
                      placeholder="e.g., Ananya…"
                      value={state.clientName}
                      onChange={(e) =>
                        onStateChange((prev) => ({ ...prev, clientName: e.target.value }))
                      }
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label" htmlFor="venue-city">
                      City or Venue (Optional)
                    </label>
                    <input
                      id="venue-city"
                      name="venueCity"
                      className="text-input"
                      type="text"
                      maxLength={120}
                      autoComplete="off"
                      placeholder="e.g., Guduvanchery / Chennai / Outstation…"
                      value={state.venueCity}
                      onChange={(e) =>
                        onStateChange((prev) => ({ ...prev, venueCity: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <p className="field-hint">
                  <Sparkles
                    size={13}
                    aria-hidden="true"
                    style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }}
                  />
                  Tap <strong>Review &amp; Confirm</strong> below to check your grouped summary,
                  budget estimate, and 7-day cancellation policy.
                </p>
              </div>
            </Step>
          </Stepper>

          <aside
            className={`wa-preview-col${isWideLayout ? ' wa-preview-col--review' : ''}`}
            aria-label="Interactive consultation progress and Instagram showcase"
          >
            <ConsultationProgressCard
              bookingStep={bookingStep}
              onSelectStep={onBookingStepChange}
              state={state}
              summary={summary}
            />

            <SpotlightCard
              className="ig-spotlight-card"
              theme="dark"
              spotlightColor="#D4AF37"
              intensity={0.26}
              borderGlow={0.8}
              grain={0.08}
            >
              <div className="ig-spotlight-inner">
                <img
                  src={instagramQr}
                  alt="Scan QR code for @malarsmakeover on Instagram"
                  width={76}
                  height={76}
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <span className="ig-spotlight-kicker">Follow Our Daily Bridal Work</span>
                  <strong translate="no">@malarsmakeover</strong>
                  <p>Scan on your phone or open Instagram to browse recent brides and reels.</p>
                  <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
                    <Instagram size={14} aria-hidden="true" />
                    <span>Open Instagram Profile</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </SpotlightCard>
          </aside>
        </div>
      </div>
    </section>
  );
}
