import React, { useEffect, useMemo, useState } from 'react';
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
  Lock,
  MessageCircle,
  Phone,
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
  BRIDE_SERVICE_OPTIONS,
  DRAPE_CATEGORIES,
  EVENT_LABELS,
  SERVICE_BY_ID,
  TIME_SLOTS,
  type BridesmaidEventKey,
  type DrapeCategoryId,
  type EventKey,
  type ServiceId,
  type StylingOptionKey,
  type StylingRuleState,
  type TimeSlotId,
} from '../config/bookingConfig';
import {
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
  setIncludeBridesmaids,
  toggleBridesmaidEvent,
  toggleEventStyling,
  updateDrapeCategoryQty,
  updatePersonEvent,
  type BookingSummary,
  type ConsultationState,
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
  { key: 'hairstyling', label: 'Hairstyling' },
  { key: 'sareeDraping', label: 'Saree Draping' },
];

interface DrapeSelectorProps {
  drapes: DrapeSelection;
  includedCount: number;
  note: string;
  onChangeDrapes: (next: DrapeSelection) => void;
}

function DrapeSelectorPanel({
  drapes,
  includedCount,
  note,
  onChangeDrapes,
}: DrapeSelectorProps) {
  const totalQty = getTotalDrapes(drapes);
  const extraCount = includedCount > 0 ? Math.max(0, totalQty - includedCount) : 0;

  return (
    <div className="drape-panel">
      <div className="drape-panel__head">
        <div>
          <span className="drape-panel__title">Saree Draping Categories &amp; Quantity</span>
          <p className="drape-panel__note">{note}</p>
        </div>
        <span className="drape-panel__total">
          Total: <strong>{totalQty}</strong> / {BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent}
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
                  <label className="sr-only" htmlFor={`custom-drape-${cat.id}`}>
                    Describe custom drape style
                  </label>
                  <input
                    id={`custom-drape-${cat.id}`}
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
          will be automatically factored into your combined consultation estimate.
        </p>
      )}
    </div>
  );
}

function renderWaInline(text: string): React.ReactNode {
  const trimmed = text.trim();
  if (trimmed.startsWith('*') && trimmed.endsWith('*') && trimmed.length > 2) {
    return <strong>{trimmed.slice(1, -1)}</strong>;
  }
  if (trimmed.startsWith('_') && trimmed.endsWith('_') && trimmed.length > 2) {
    return <em>{trimmed.slice(1, -1)}</em>;
  }
  return text;
}

interface ParsedEventBlock {
  eventTitle: string;
  fields: { label: string; value: string }[];
}

interface ParsedPersonBlock {
  heading: string;
  events: ParsedEventBlock[];
}

function parseWhatsAppPreview(message: string) {
  const sections = message.split('\n━━━━━━━━━━━━━━\n');
  const headerLines = (sections[0] ?? '').split('\n').filter((l) => l.trim().length > 0);
  const bookingLines = (sections[1] ?? '').split('\n');
  const footerLines = (sections[2] ?? '').split('\n').filter((l) => l.trim().length > 0);

  const clientDetails: { label: string; value: string }[] = [];
  for (const line of headerLines) {
    if (line.startsWith('• ')) {
      const idx = line.indexOf(':');
      if (idx > -1) {
        clientDetails.push({
          label: line.slice(2, idx).trim(),
          value: line.slice(idx + 1).trim(),
        });
      }
    }
  }

  const personBlocks: ParsedPersonBlock[] = [];
  let currentPerson: ParsedPersonBlock | null = null;
  let currentEvent: ParsedEventBlock | null = null;

  for (const raw of bookingLines) {
    const line = raw.trim();
    if (!line) continue;
    if (/^\*\d+\./.test(line)) {
      currentPerson = {
        heading: line.replace(/^\*|\*$/g, ''),
        events: [],
      };
      personBlocks.push(currentPerson);
      currentEvent = null;
    } else if (line.startsWith('▸ ')) {
      currentEvent = {
        eventTitle: line.slice(2).replace(/^\*|\*$/g, ''),
        fields: [],
      };
      currentPerson?.events.push(currentEvent);
    } else if (currentEvent) {
      const idx = line.indexOf(':');
      if (idx > -1) {
        currentEvent.fields.push({
          label: line.slice(0, idx).trim(),
          value: line.slice(idx + 1).trim(),
        });
      }
    }
  }

  const budgetIdx = footerLines.findIndex((l) => l.includes('ESTIMATED BUDGET'));
  const policyIdx = footerLines.findIndex((l) => l.includes('CANCELLATION POLICY'));

  const budgetHeadline = budgetIdx > -1 ? footerLines[budgetIdx + 1] ?? '' : '';
  const budgetNote = budgetIdx > -1 ? footerLines[budgetIdx + 2] ?? '' : '';
  const policyHeadline = policyIdx > -1 ? footerLines[policyIdx + 1] ?? '' : '';
  const policyNote = policyIdx > -1 ? footerLines[policyIdx + 2] ?? '' : '';
  const closingLine = footerLines[footerLines.length - 1] ?? '';

  return {
    clientDetails,
    personBlocks,
    budgetHeadline,
    budgetNote,
    policyHeadline,
    policyNote,
    closingLine,
  };
}

function renderRuleBadge(rule: StylingRuleState): string {
  switch (rule) {
    case 'included_locked':
      return 'Included';
    case 'selected_locked':
      return 'Selected';
    case 'disabled':
      return 'Not included';
    case 'optional':
      return 'Optional';
  }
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
  const [acknowledged, setAcknowledged] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [copiedNote, setCopiedNote] = useState(false);

  const parsedWaPreview = useMemo(() => parseWhatsAppPreview(whatsappMessage), [whatsappMessage]);

  const handleCopyWhatsAppNote = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedNote(true);
      window.setTimeout(() => setCopiedNote(false), 2200);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const todayIst = useMemo(() => getTodayIstIso(), []);
  const fingerprint = useMemo(() => getBookingFingerprint(state), [state]);

  // Mandatory rule 5.4: if ANY selection changes, untick acknowledgement automatically
  useEffect(() => {
    setAcknowledged(false);
  }, [fingerprint]);

  const people: PersonBooking[] = useMemo(
    () => [state.bride, ...(state.includeBridesmaids ? state.bridesmaids : [])],
    [state.bride, state.includeBridesmaids, state.bridesmaids]
  );

  const sameDateRecSangeet = isReceptionSangeetSameDate(state.bride);

  const handleDownloadImage = async () => {
    if (downloadingPng) return;
    setDownloadingPng(true);
    setDownloadStatus(null);
    try {
      await downloadSummaryAsPng(summary);
      setDownloadStatus('Summary PNG saved');
      window.setTimeout(() => setDownloadStatus(null), 2600);
    } catch {
      setDownloadStatus('Could not export image — try again');
    } finally {
      setDownloadingPng(false);
    }
  };

  const canSendWhatsApp = acknowledged && summary.isValidForConfirmation;
  const isReviewStep = bookingStep >= 4;

  const renderScheduleControls = (person: PersonBooking, entry: PersonEventEntry) => {
    const brideMatch =
      person.role === 'bridesmaid' ? getBrideEventForKey(state.bride, entry.eventKey) : undefined;
    const effective = resolveEventSchedule(person, entry, state.bride);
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
              <div className="slot-pills" role="group" aria-label={`${person.label} ${EVENT_LABELS[entry.eventKey]} time slot`}>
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

  return (
    <section className="contact-section" id="consultation" aria-labelledby="consultation-heading">
      <div className="content-shell">
        <div className="section-heading section-heading--light">
          <p className="section-label section-label--gold">Book a Consultation</p>
          <h2 id="consultation-heading">Your occasion, beautifully considered.</h2>
          <p className="section-intro">
            Follow the 3 quick steps below to build your consultation summary with dates,
            ready-by times, styling preferences, saree draping details, and a combined budget
            estimate. Nothing is stored on a server—download your summary image or send directly
            on WhatsApp.
          </p>
        </div>

        <div className={`booking-grid${isReviewStep ? ' booking-grid--review' : ''}`}>
          <Stepper
            className="booking-stepper"
            step={bookingStep}
            onStepChange={onBookingStepChange}
            onFinalStepCompleted={() => onBookingStepChange(4)}
            theme="dark"
            accentColor="#D4AF37"
            width="100%"
            radius={14}
            nextButtonText="Next step"
            completeButtonText="Review note"
            completedContent={
              <div className="stepper-complete-box">
                <div className="stepper-preview-head">
                  <div>
                    <p className="stepper-complete-kicker">Step 4 · Review &amp; Send</p>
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
                      <strong>Please fix before sending:</strong>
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

                {/* 5.1 Full 7-Column Summary Table (per-service prices intentionally hidden) */}
                <div className="summary-table-scroll" role="region" aria-label="Booking summary table" tabIndex={0}>
                  <table className="summary-table">
                    <thead>
                      <tr>
                        <th scope="col">Person</th>
                        <th scope="col">Service</th>
                        <th scope="col">Event</th>
                        <th scope="col">Date</th>
                        <th scope="col">Time slot / Ready by</th>
                        <th scope="col">Styling</th>
                        <th scope="col">Drape category &amp; qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.rows.map((row) => (
                        <tr key={row.rowKey}>
                          <td className="summary-table__strong">{row.person}</td>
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

                {/* Meta, Estimated Budget & Cancellation Policy */}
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

                {/* 5.3 WhatsApp Note Preview (structured card rendered directly from shared WhatsApp text) */}
                <div className="wa-preview-block">
                  <div className="wa-preview-block__head">
                    <span className="field-label">WhatsApp Note Preview</span>
                    <button
                      type="button"
                      className="wa-copy-btn"
                      onClick={handleCopyWhatsAppNote}
                    >
                      {copiedNote ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
                      <span>{copiedNote ? 'Copied' : 'Copy note'}</span>
                    </button>
                  </div>

                  <div className="stepper-preview-msg wa-note-card">
                    <div className="wa-note-card__banner">
                      <div>
                        <span className="wa-note-card__studio">Malar’s Makeover Studio</span>
                        <span className="wa-note-card__sub">Consultation Booking Enquiry · {PHONE_DISPLAY}</span>
                      </div>
                      <span className="wa-note-card__pill">
                        <MessageCircle size={12} aria-hidden="true" />
                        <span>WhatsApp Ready</span>
                      </span>
                    </div>

                    <div className="wa-note-card__section wa-note-card__client">
                      {parsedWaPreview.clientDetails.map((item) => (
                        <div key={item.label} className="wa-note-kv">
                          <span className="wa-note-kv__label">{item.label}</span>
                          <span className="wa-note-kv__value">{item.value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="wa-note-card__groups">
                      {parsedWaPreview.personBlocks.map((group) => (
                        <div key={group.heading} className="wa-note-person">
                          <div className="wa-note-person__head">{group.heading}</div>
                          <div className="wa-note-events-grid">
                            {group.events.map((ev) => (
                              <div key={`${group.heading}-${ev.eventTitle}`} className="wa-note-event">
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

                    <div className="wa-note-card__summary-grid">
                      <div className="wa-note-callout wa-note-callout--budget">
                        <span className="wa-note-callout__kicker">Estimated Budget</span>
                        <div className="wa-note-callout__headline">
                          {renderWaInline(parsedWaPreview.budgetHeadline)}
                        </div>
                        <p className="wa-note-callout__note">
                          {renderWaInline(parsedWaPreview.budgetNote)}
                        </p>
                      </div>

                      <div
                        className={`wa-note-callout${
                          summary.cancellation.isLocked ? ' wa-note-callout--locked' : ''
                        }`}
                      >
                        <span className="wa-note-callout__kicker">Cancellation Policy</span>
                        <div className="wa-note-callout__headline">
                          {renderWaInline(parsedWaPreview.policyHeadline)}
                        </div>
                        <p className="wa-note-callout__note">
                          {renderWaInline(parsedWaPreview.policyNote)}
                        </p>
                      </div>
                    </div>

                    <p className="wa-note-card__closing">{parsedWaPreview.closingLine}</p>
                  </div>
                </div>

                {/* 5.4 Mandatory Acknowledgement Checkbox */}
                <label className="ack-checkbox-label">
                  <input
                    type="checkbox"
                    className="ack-checkbox-input"
                    checked={acknowledged}
                    onChange={(e) => setAcknowledged(e.target.checked)}
                  />
                  <span>{BOOKING_ASSUMPTIONS.acknowledgementText}</span>
                </label>

                <div className="stepper-complete-actions">
                  <ContactActionButton
                    href={whatsappHref}
                    label="Continue on WhatsApp"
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
                        : 'Tick the acknowledgement checkbox above to enable WhatsApp confirmation'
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
            {/* STEP 1: Service & Occasion */}
            <Step title="Occasion">
              <div className="stepper-fields-stack">
                {/* 2.1 Service & Occasion (Bride) */}
                <div className="booking-subpanel">
                  <div className="booking-subpanel__head">
                    <span className="booking-subpanel__badge">Bride</span>
                    <span className="field-label" id="bride-service-label">
                      Service &amp; Occasion (Bride)
                    </span>
                  </div>
                  <div className="field-group field-group--dropdown">
                    <GlideSelect
                      options={BRIDE_SERVICE_OPTIONS}
                      value={state.bride.serviceId}
                      ariaLabel="Select service and occasion for Bride"
                      accentColor="#D4AF37"
                      surfaceColor="#26070C"
                      highlightColor="rgba(212, 175, 55, 0.22)"
                      textColor="#FAF6F0"
                      menuWidth={320}
                      onChange={(val) =>
                        onStateChange((prev) => setBrideService(prev, val as ServiceId))
                      }
                    />
                    <p className="field-hint">
                      Covers{' '}
                      {state.bride.events.map((e) => EVENT_LABELS[e.eventKey]).join(' & ')} ·
                      Combined budget estimate calculated automatically on review
                    </p>
                  </div>
                </div>

                {/* 2.2 Service & Occasion (Bridesmaid), optional */}
                <div className="booking-subpanel">
                  <div className="booking-subpanel__toggle-row">
                    <div>
                      <span className="field-label">Service &amp; Occasion (Bridesmaids)</span>
                      <p className="field-hint">Optional — add 1 to 3 bridesmaids with independent choices.</p>
                    </div>
                    <GooeySwitch
                      checked={state.includeBridesmaids}
                      onChange={(checked) =>
                        onStateChange((prev) => setIncludeBridesmaids(prev, checked))
                      }
                      label={state.includeBridesmaids ? 'Enabled' : 'Off'}
                    />
                  </div>

                  {state.includeBridesmaids && (
                    <div className="bridesmaid-builder">
                      <div className="bridesmaid-count-row">
                        <span className="field-label field-label--sub">Number of Bridesmaids (1–3)</span>
                        <div className="count-pills" role="group" aria-label="Number of bridesmaids">
                          {[1, 2, 3].map((count) => (
                            <button
                              key={count}
                              type="button"
                              className={`count-pill${state.bridesmaidCount === count ? ' is-active' : ''}`}
                              aria-pressed={state.bridesmaidCount === count}
                              onClick={() =>
                                onStateChange((prev) => setBridesmaidCount(prev, count))
                              }
                            >
                              {count} {count === 1 ? 'Bridesmaid' : 'Bridesmaids'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bridesmaid-cards-stack">
                        {state.bridesmaids.map((bm, bmIdx) => (
                          <div key={bm.id} className="bridesmaid-card">
                            <div className="bridesmaid-card__head">
                              <strong>{bm.label}</strong>
                              <span className="bridesmaid-card__tag">
                                {SERVICE_BY_ID[bm.serviceId].shortTag}
                              </span>
                            </div>

                            <div className="field-group field-group--dropdown">
                              <span className="field-label field-label--sub">Service</span>
                              <GlideSelect
                                options={BRIDESMAID_SERVICE_OPTIONS}
                                value={bm.serviceId}
                                ariaLabel={`Select service for ${bm.label}`}
                                accentColor="#D4AF37"
                                surfaceColor="#26070C"
                                highlightColor="rgba(212, 175, 55, 0.22)"
                                textColor="#FAF6F0"
                                menuWidth={290}
                                onChange={(val) =>
                                  onStateChange((prev) =>
                                    setBridesmaidService(prev, bmIdx, val as ServiceId)
                                  )
                                }
                              />
                            </div>

                            {bm.serviceId === 'bridesmaid-looks' && (
                              <div className="field-group">
                                <span className="field-label field-label--sub">
                                  Select Events (1 or more)
                                </span>
                                <div className="event-check-pills" role="group" aria-label={`${bm.label} events`}>
                                  {BRIDESMAID_EVENT_OPTIONS.map((evOpt) => {
                                    const selected = bm.events.some(
                                      (e) => e.eventKey === evOpt.key
                                    );
                                    const isLastSelected = selected && bm.events.length === 1;
                                    return (
                                      <button
                                        key={evOpt.key}
                                        type="button"
                                        className={`event-check-pill${selected ? ' is-active' : ''}`}
                                        aria-pressed={selected}
                                        disabled={isLastSelected}
                                        title={
                                          isLastSelected
                                            ? 'At least one event must remain selected'
                                            : undefined
                                        }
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
                                        {selected && <Check size={13} aria-hidden="true" />}
                                        <span>{evOpt.label}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Step>

            {/* STEP 2: Date & Venue */}
            <Step title="Date & Venue">
              <div className="stepper-fields-stack">
                <p className="field-hint">
                  Choose each event’s date, time slot, and <strong>Ready by</strong> time (when
                  styling must be finished). Past dates are blocked in IST.
                </p>

                <div className="schedule-stack">
                  {people.map((person) =>
                    person.events.map((entry) => renderScheduleControls(person, entry))
                  )}
                </div>

                {state.bride.serviceId === 'reception-sangeet' && (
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
                      autoComplete="off"
                      placeholder="e.g., Guduvanchery / Chennai / Outstation…"
                      value={state.venueCity}
                      onChange={(e) =>
                        onStateChange((prev) => ({ ...prev, venueCity: e.target.value }))
                      }
                    />
                  </div>
                </div>
              </div>
            </Step>

            {/* STEP 3: Styling Preferences */}
            <Step title="Styling">
              <div className="stepper-fields-stack">
                <p className="field-hint">
                  Styling options below automatically reflect each person’s selected service.
                  Whenever Saree Draping is included or selected, pick your drape categories and
                  quantities (1–10 per event).
                </p>

                <div className="styling-cards-stack">
                  {people.map((person) => {
                    const svc = SERVICE_BY_ID[person.serviceId];
                    const isBridesmaidLooks = person.serviceId === 'bridesmaid-looks';
                    const isRecSangeetSameDay =
                      person.role === 'bride' &&
                      person.serviceId === 'reception-sangeet' &&
                      sameDateRecSangeet;

                    return (
                      <div key={person.id} className="styling-person-card">
                        <div className="styling-person-card__head">
                          <div>
                            <strong>{person.label}</strong>
                            <span className="styling-person-card__svc">{svc.name}</span>
                          </div>
                          <span className="styling-person-card__charge">
                            {svc.isFullPackage
                              ? 'Full Bridal Package'
                              : person.serviceId === 'bridal-trial'
                                ? 'In-Studio Trial · Adjustable'
                                : isBridesmaidLooks
                                  ? 'Flexible Per-Event Selection'
                                  : 'Standalone Styling'}
                          </span>
                        </div>

                        {isBridesmaidLooks ? (
                          <div className="bridesmaid-event-styling-stack">
                            {person.events.map((entry) => {
                              const allThree =
                                entry.styling.makeup &&
                                entry.styling.hairstyling &&
                                entry.styling.sareeDraping;
                              const noneSelected =
                                !entry.styling.makeup &&
                                !entry.styling.hairstyling &&
                                !entry.styling.sareeDraping;

                              return (
                                <div
                                  key={entry.eventKey}
                                  className="bridesmaid-event-styling-block"
                                >
                                  <div className="bridesmaid-event-styling-block__head">
                                    <strong>{EVENT_LABELS[entry.eventKey]}</strong>
                                    <span
                                      className={`event-pricing-pill${
                                        allThree
                                          ? ' is-bundle'
                                          : noneSelected
                                            ? ' is-warning'
                                            : ''
                                      }`}
                                    >
                                      {allThree
                                        ? 'Complete 3-Service Bundle'
                                        : noneSelected
                                          ? 'Select at least 1 option'
                                          : 'Custom Selection'}
                                    </span>
                                  </div>

                                  <div className="switches-row">
                                    {STYLING_OPTION_LABELS.map((opt) => (
                                      <GooeySwitch
                                        key={opt.key}
                                        checked={entry.styling[opt.key]}
                                        onChange={(checked) =>
                                          onStateChange((prev) =>
                                            updatePersonEvent(
                                              prev,
                                              person.id,
                                              entry.eventKey,
                                              (cur) =>
                                                toggleEventStyling(
                                                  cur,
                                                  person.serviceId,
                                                  opt.key,
                                                  checked
                                                )
                                            )
                                          )
                                        }
                                        label={opt.label}
                                      />
                                    ))}
                                  </div>

                                  {entry.styling.sareeDraping && (
                                    <DrapeSelectorPanel
                                      drapes={entry.drapes}
                                      includedCount={allThree ? 1 : 0}
                                      note={
                                        allThree
                                          ? '1 saree drape included in the 3-service bundle · Extra sarees factored into estimate'
                                          : 'Selected sarees factored into your combined consultation estimate'
                                      }
                                      onChangeDrapes={(nextDrapes) =>
                                        onStateChange((prev) =>
                                          updatePersonEvent(
                                            prev,
                                            person.id,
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
                        ) : (
                          <>
                            <div className="locked-options-grid">
                              {STYLING_OPTION_LABELS.map((opt) => {
                                const rule = svc.stylingRules[opt.key];
                                const isDisabled = rule === 'disabled';
                                return (
                                  <div
                                    key={opt.key}
                                    className={`locked-option-pill${
                                      isDisabled ? ' is-disabled' : ' is-locked'
                                    }`}
                                    aria-disabled={isDisabled}
                                  >
                                    <span className="locked-option-pill__icon" aria-hidden="true">
                                      {isDisabled ? <Lock size={13} /> : <Check size={13} />}
                                    </span>
                                    <span className="locked-option-pill__text">
                                      <strong>{opt.label}</strong>
                                      <small>{renderRuleBadge(rule)}</small>
                                    </span>
                                  </div>
                                );
                              })}
                            </div>

                            {person.events.map((entry) => {
                              if (!entry.styling.sareeDraping) return null;
                              if (isRecSangeetSameDay && entry.eventKey === 'sangeet') return null;

                              const includedCount = svc.isFullPackage ? 1 : 0;
                              const drapeNote = isRecSangeetSameDay
                                ? 'Reception & Sangeet (same date) · 1 saree drape included in total · Extra sarees factored into estimate'
                                : svc.isFullPackage
                                  ? `${EVENT_LABELS[entry.eventKey]} · 1 saree drape included in package · Extra sarees factored into estimate`
                                  : `${EVENT_LABELS[entry.eventKey]} · Choose your drape categories and quantities for your estimate`;

                              return (
                                <DrapeSelectorPanel
                                  key={entry.eventKey}
                                  drapes={entry.drapes}
                                  includedCount={includedCount}
                                  note={drapeNote}
                                  onChangeDrapes={(nextDrapes) =>
                                    onStateChange((prev) =>
                                      updatePersonEvent(
                                        prev,
                                        person.id,
                                        entry.eventKey,
                                        (cur) => ({ ...cur, drapes: nextDrapes })
                                      )
                                    )
                                  }
                                />
                              );
                            })}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="field-hint">
                  <Sparkles size={13} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
                  Tap <strong>Review note</strong> below to inspect your booking summary,
                  combined budget estimate, download as an image, and confirm on WhatsApp or call.
                </p>
              </div>
            </Step>
          </Stepper>

          <aside
            className={`wa-preview-col${isReviewStep ? ' wa-preview-col--review' : ''}`}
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
