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
  Share2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import Stepper, { Step } from './reactbits/Stepper/Stepper';
import SpotlightCard from './reactbits/SpotlightCard/SpotlightCard';
import ContactActionButton from './uiverse/ContactActionButton/ContactActionButton';
import { ConsultationProgressCard } from './ConsultationProgressCard';
import { ServicesStepPlanner } from './consultation/ServicesStepPlanner';
import { CalendarDatePicker } from './spectrum-ui/CalendarDatePicker';
import { useToastStack } from './spectrum-ui/ToastStack';
import instagramQr from '../assets/instagram-qr.svg';
import igArtistAvatar from '../assets/ig-artist-avatar.png';
import { INSTAGRAM_URL, PHONE_DISPLAY, WHATSAPP_NUMBER } from '../data/studioData';
import {
  BOOKING_ASSUMPTIONS,
  CUSTOM_OCCASION_BY_ID,
  EVENT_LABELS,
  TIME_SLOTS,
  type BookingSectionId,
  type TimeSlotId,
} from '../config/bookingConfig';
import {
  buildWhatsAppNoteModel,
  formatCalendarDate,
  getBookingFingerprint,
  getBrideEventForKey,
  getTodayIstIso,
  isReceptionSangeetSameDate,
  resolveEventSchedule,
  updateCustomOccasion,
  updateGroomEvent,
  updatePersonEvent,
  type BookingSummary,
  type ConsultationState,
  type CustomOccasionBooking,
  type GroomEventEntry,
  type PersonBooking,
  type PersonEventEntry,
} from '../utils/bookingLogic';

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
  const [ackServices, setAckServices] = useState(false);
  const [ackCancellation, setAckCancellation] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [igLinkCopied, setIgLinkCopied] = useState(false);
  const { pushToast, updateToast } = useToastStack();
  const downloadTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const igCopyTimerRef = useRef<number | null>(null);

  const todayIst = useMemo(() => getTodayIstIso(), []);
  const fingerprint = useMemo(() => getBookingFingerprint(state), [state]);

  useEffect(() => {
    return () => {
      if (downloadTimerRef.current !== null) window.clearTimeout(downloadTimerRef.current);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (igCopyTimerRef.current !== null) window.clearTimeout(igCopyTimerRef.current);
    };
  }, []);

  const handleCopyInstagramLink = async () => {
    try {
      await navigator.clipboard.writeText(INSTAGRAM_URL);
      setIgLinkCopied(true);
      pushToast({
        status: 'success',
        title: 'Instagram link copied',
        description: '@malarsmakeover profile URL is ready to share.',
      });
      if (igCopyTimerRef.current !== null) window.clearTimeout(igCopyTimerRef.current);
      igCopyTimerRef.current = window.setTimeout(() => setIgLinkCopied(false), 2000);
    } catch {
      window.open(INSTAGRAM_URL, '_blank', 'noopener,noreferrer');
    }
  };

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
        description: 'Please select and copy the preview text manually.',
      });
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

  const canSendWhatsApp = ackServices && ackCancellation && summary.isValidForConfirmation;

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
              <CalendarDatePicker
                id={dateInputId}
                minDateIso={todayIst}
                value={entry.date}
                ariaLabel={`${person.label} ${EVENT_LABELS[entry.eventKey]} event date`}
                onChange={(val) => {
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
            <CalendarDatePicker
              id={dateInputId}
              minDateIso={todayIst}
              value={entry.date}
              ariaLabel={`Custom Makeover ${cfg.name} event date`}
              onChange={(val) => {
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

  const renderGroomScheduleControls = (entry: GroomEventEntry) => {
    const dateInputId = `date-groom-${entry.eventKey}`;
    const timeSelectId = `time-groom-${entry.eventKey}`;

    return (
      <div key={`groom-${entry.eventKey}`} className="schedule-event-card">
        <div className="schedule-event-card__head">
          <div className="schedule-event-card__title">
            <Calendar size={14} aria-hidden="true" />
            <strong>Groom · {EVENT_LABELS[entry.eventKey]}</strong>
          </div>
        </div>

        <div className="schedule-controls-grid">
          <div className="field-group">
            <label className="field-label field-label--sub" htmlFor={dateInputId}>
              Event Date
            </label>
            <CalendarDatePicker
              id={dateInputId}
              minDateIso={todayIst}
              value={entry.date}
              ariaLabel={`Groom ${EVENT_LABELS[entry.eventKey]} event date`}
              onChange={(val) => {
                onStateChange((prev) =>
                  updateGroomEvent(prev, entry.eventKey, (cur) => ({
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
              aria-label={`Groom ${EVENT_LABELS[entry.eventKey]} time slot`}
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
                        updateGroomEvent(prev, entry.eventKey, (cur) => {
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
                  updateGroomEvent(prev, entry.eventKey, (cur) => ({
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
              Switch between Bride, Groom, Bridesmaid, and Custom Makeover tabs without losing
              sight of your live plan, pick dates and ready-by times, and review your actual
              service budget plus 30% booking advance. Consultation &amp; enquiry only—no online
              payment collected here.
            </p>
            <ul className="consultation-trust-chips" aria-label="Consultation highlights">
              <li>Consultation &amp; Enquiry Only</li>
              <li>Actual Budget · 30% Advance</li>
              <li>WhatsApp &amp; Image Summary</li>
            </ul>
          </div>
        </div>

        <div className="booking-grid booking-grid--review">
          <Stepper
            className="booking-stepper"
            step={bookingStep}
            onStepChange={onBookingStepChange}
            onFinalStepCompleted={() => onBookingStepChange(3)}
            theme="dark"
            accentColor="#D4AF37"
            width="100%"
            radius={14}
            showFooter={bookingStep < 3}
            nextButtonText={bookingStep === 2 ? 'Review & Confirm' : 'Next step'}
            completeButtonText="Review & Confirm"
          >
            {/* STEP 1: Services & Occasions (Option E Hybrid Split Planner) */}
            <Step title="Services & Occasions">
              <ServicesStepPlanner
                state={state}
                onStateChange={onStateChange}
                activeTab={plannerTab}
                onActiveTabChange={onPlannerTabChange}
              />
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
                  {state.includeGroom &&
                    state.groom.events.map((entry) => renderGroomScheduleControls(entry))}
                  {activeCustomOccasions.map((entry) => renderCustomScheduleControls(entry))}
                </div>

                {state.includeBride && state.bride.serviceId === 'reception-sangeet' && (
                  <p className="field-hint field-hint--gold">
                    {sameDateRecSangeet
                      ? 'Reception & Sangeet are on the same date: 1 saree drape is included in total.'
                      : 'Reception & Sangeet are on different dates: 2 separate sessions (1 saree drape per event) are reflected in your actual budget.'}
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
                  actual budget (with 30% confirmation advance), and 7-day cancellation policy.
                </p>
              </div>
            </Step>

            {/* STEP 3: Review & Confirm */}
            <Step title="Review & Confirm">
              <div className="stepper-complete-box">
                <div className="stepper-preview-head">
                  <div>
                    <p className="stepper-complete-kicker">Step 3 · Review &amp; Confirm</p>
                    <h3>Booking Summary &amp; WhatsApp Note</h3>
                  </div>
                  <div className="stepper-head-actions">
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
                          <th scope="col" className="summary-table__amount-head">Amount</th>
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
                            <td className="summary-table__amount">{row.amountDisplay}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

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
                    <span className="summary-meta-label">Actual Budget</span>
                    <p className="summary-total-figure">{summary.totalDisplay}</p>
                    {summary.actualTotalInr > 0 && (
                      <div className="summary-advance-split" aria-label="Order confirmation payment split">
                        <div className="summary-advance-pill summary-advance-pill--advance">
                          <span>To Confirm Order ({summary.advancePercent}% Advance)</span>
                          <strong>{summary.advanceDisplay}</strong>
                        </div>
                        <div className="summary-advance-pill">
                          <span>Balance on Event Day ({100 - summary.advancePercent}%)</span>
                          <strong>{summary.balanceDisplay}</strong>
                        </div>
                      </div>
                    )}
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

                <p className="consultation-privacy-note">
                  Your enquiry details stay in your browser until you download the summary PNG or
                  open WhatsApp. An enquiry is not a confirmed booking.{' '}
                  <a href="#privacy-terms">Privacy &amp; Booking Terms</a>
                </p>

                <div className="stepper-complete-actions">
                  <button
                    type="button"
                    className="stepper-download-btn stepper-download-btn--footer"
                    onClick={handleDownloadImage}
                    disabled={downloadingPng}
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>
                      {downloadingPng
                        ? 'Preparing PNG…'
                        : downloadStatus || 'Download as Image'}
                    </span>
                  </button>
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
            </Step>
          </Stepper>

          <aside
            className="wa-preview-col wa-preview-col--review"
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
              intensity={0.22}
              spotlightSize={260}
              borderGlow={0.85}
              ambient
              grain={0.05}
            >
              <div className="ig-profile-card">
                <div className="ig-profile-card__top">
                  <img
                    className="ig-profile-card__avatar"
                    src={igArtistAvatar}
                    alt="Malar MakeOver Artist profile photo"
                    width={72}
                    height={72}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="ig-profile-card__qr-wrap">
                    <img
                      className="ig-profile-card__qr"
                      src={instagramQr}
                      alt="Scan QR code for @malarsmakeover on Instagram"
                      width={72}
                      height={72}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="ig-profile-card__qr-label">Scan QR</span>
                  </div>
                </div>

                <div className="ig-profile-card__identity">
                  <span className="ig-profile-card__kicker">Follow Our Daily Bridal Work</span>
                  <h3 className="ig-profile-card__name" translate="no">
                    Malar MakeOver Artist
                  </h3>
                  <p className="ig-profile-card__role">
                    <span translate="no">@malarsmakeover</span> · Guduvanchery, Chennai
                  </p>
                </div>

                <div className="ig-profile-card__tags" aria-label="Studio specialties">
                  <span>Bridal Makeup</span>
                  <span>Hair Stylist</span>
                  <span>Open to Travel</span>
                </div>

                <div className="ig-profile-card__stats" aria-label="Studio highlights">
                  <div className="ig-profile-card__stat">
                    <strong>Certified</strong>
                    <span>Pro Artist</span>
                  </div>
                  <div className="ig-profile-card__stat">
                    <strong>HD &amp; Glass</strong>
                    <span>Bridal Skin</span>
                  </div>
                  <div className="ig-profile-card__stat">
                    <strong>Silk Drapes</strong>
                    <span>All Styles</span>
                  </div>
                </div>

                <div className="ig-profile-card__actions">
                  <a
                    className="ig-profile-card__cta"
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Instagram size={16} aria-hidden="true" />
                    <span>Follow @malarsmakeover</span>
                  </a>
                  <button
                    type="button"
                    className={`ig-profile-card__share${igLinkCopied ? ' is-copied' : ''}`}
                    onClick={handleCopyInstagramLink}
                    aria-label={igLinkCopied ? 'Instagram link copied' : 'Copy Instagram profile link'}
                    title={igLinkCopied ? 'Instagram link copied!' : 'Copy Instagram profile link'}
                  >
                    {igLinkCopied ? (
                      <Check size={17} aria-hidden="true" />
                    ) : (
                      <Share2 size={17} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </SpotlightCard>
          </aside>
        </div>
      </div>
    </section>
  );
}
