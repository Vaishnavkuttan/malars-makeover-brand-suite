import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Instagram, MessageCircle, Phone } from 'lucide-react';
import GlideSelect from './reactbits/GlideSelect/GlideSelect';
import ScrubField from './reactbits/ScrubField/ScrubField';
import SquishSwitch from './reactbits/SquishSwitch/SquishSwitch';
import Stepper, { Step } from './reactbits/Stepper/Stepper';
import SpotlightCard from './reactbits/SpotlightCard/SpotlightCard';
import instagramQr from '../assets/instagram-qr.svg';
import {
  CONSULTATION_OPTIONS,
  INSTAGRAM_URL,
  PHONE_DISPLAY,
  WHATSAPP_NUMBER,
} from '../data/studioData';

interface ConsultationSectionProps {
  serviceChoice: string;
  onServiceChoiceChange: (val: string) => void;
  guestCount: number;
  onGuestCountChange: (next: number) => void;
  homeVisit: boolean;
  onHomeVisitChange: (val: boolean) => void;
  includeDraping: boolean;
  onIncludeDrapingChange: (val: boolean) => void;
  includeHair: boolean;
  onIncludeHairChange: (val: boolean) => void;
  clientName: string;
  onClientNameChange: (val: string) => void;
  eventDate: string;
  onEventDateChange: (val: string) => void;
  venueCity: string;
  onVenueCityChange: (val: string) => void;
  whatsappMessage: string;
  whatsappHref: string;
}

export function ConsultationSection({
  serviceChoice,
  onServiceChoiceChange,
  guestCount,
  onGuestCountChange,
  homeVisit,
  onHomeVisitChange,
  includeDraping,
  onIncludeDrapingChange,
  includeHair,
  onIncludeHairChange,
  clientName,
  onClientNameChange,
  eventDate,
  onEventDateChange,
  venueCity,
  onVenueCityChange,
  whatsappMessage,
  whatsappHref,
}: ConsultationSectionProps) {
  const [noteCopied, setNoteCopied] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);

  const handleCopyNote = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(whatsappMessage).catch(() => {});
    }
    setNoteCopied(true);
    window.setTimeout(() => setNoteCopied(false), 1800);
  };

  return (
    <section className="contact-section" id="consultation" aria-labelledby="consultation-heading">
      <div className="content-shell">
        <div className="section-heading section-heading--light">
          <p className="section-label section-label--gold">Book a Consultation</p>
          <h2 id="consultation-heading">Your occasion, beautifully considered.</h2>
          <p className="section-intro">
            Follow the 3 quick steps below to prepare a ready-to-send WhatsApp enquiry. Nothing is
            stored on a server—you review and send directly from your WhatsApp.
          </p>
        </div>

        <div className="booking-grid">
          <Stepper
            className="booking-stepper"
            step={bookingStep}
            onStepChange={setBookingStep}
            onFinalStepCompleted={() => setBookingStep(4)}
            theme="dark"
            accentColor="#D4AF37"
            width="100%"
            radius={14}
            nextButtonText="Next step"
            completeButtonText="Review note"
            completedContent={
              <div className="stepper-complete-box">
                <p className="stepper-complete-kicker">Ready to send</p>
                <h3>Your WhatsApp note is prepared</h3>
                <p>
                  Tap <strong>Continue on WhatsApp</strong> on the right (or below) to share your
                  details for <strong>{serviceChoice}</strong> directly with Malarvizhi.
                </p>
                <div className="stepper-complete-actions">
                  <a className="stepper-complete-wa" href={whatsappHref} target="_blank" rel="noreferrer">
                    <MessageCircle size={16} aria-hidden="true" />
                    <span>Open WhatsApp Now</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="stepper-edit-btn"
                    onClick={() => setBookingStep(1)}
                  >
                    Edit details
                  </button>
                </div>
              </div>
            }
          >
            <Step title="Occasion">
              <div className="stepper-fields-stack">
                <div className="field-group">
                  <span className="field-label" id="service-select-label">
                    Service &amp; Occasion
                  </span>
                  <GlideSelect
                    options={CONSULTATION_OPTIONS}
                    value={serviceChoice}
                    accentColor="#D4AF37"
                    surfaceColor="#26070C"
                    highlightColor="rgba(212, 175, 55, 0.22)"
                    textColor="#FAF6F0"
                    onChange={onServiceChoiceChange}
                  />
                </div>

                <div className="field-group">
                  <span className="field-label">People to Style</span>
                  <div className="guest-stepper">
                    <button
                      type="button"
                      className="stepper-btn"
                      aria-label="Decrease guests"
                      disabled={guestCount <= 1}
                      onClick={() => onGuestCountChange(Math.max(1, guestCount - 1))}
                    >
                      −
                    </button>
                    <ScrubField
                      label="Guests"
                      suffix={guestCount === 1 ? ' person' : ' people'}
                      value={guestCount}
                      min={1}
                      max={15}
                      step={1}
                      accent="#D4AF37"
                      chipColor="#240509"
                      onChange={(v) => onGuestCountChange(Math.max(1, Math.min(15, Math.round(v))))}
                    />
                    <button
                      type="button"
                      className="stepper-btn"
                      aria-label="Increase guests"
                      disabled={guestCount >= 15}
                      onClick={() => onGuestCountChange(Math.min(15, guestCount + 1))}
                    >
                      +
                    </button>
                  </div>
                  <p className="field-hint">Use − / +, type digits, or drag horizontally (1–15).</p>
                </div>
              </div>
            </Step>

            <Step title="Date & Venue">
              <div className="stepper-fields-stack">
                <div className="field-group">
                  <label className="field-label" htmlFor="event-date">
                    Event Date
                  </label>
                  <input
                    id="event-date"
                    name="eventDate"
                    className="text-input date-input"
                    type="date"
                    autoComplete="off"
                    min={todayIso}
                    value={eventDate}
                    onClick={(e) => {
                      try {
                        e.currentTarget.showPicker?.();
                      } catch {
                        // Native browser fallback
                      }
                    }}
                    onChange={(e) => onEventDateChange(e.target.value)}
                  />
                  <p className="field-hint">Click anywhere on the field to open the calendar.</p>
                </div>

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
                      value={clientName}
                      onChange={(e) => onClientNameChange(e.target.value)}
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
                      value={venueCity}
                      onChange={(e) => onVenueCityChange(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </Step>

            <Step title="Styling">
              <div className="stepper-fields-stack">
                <fieldset className="switches-fieldset">
                  <legend className="field-label">Styling Preferences</legend>
                  <div className="switches-row">
                    <SquishSwitch
                      checked={homeVisit}
                      onChange={onHomeVisitChange}
                      label="Home / Venue Visit"
                      trackColor="rgba(255,255,255,0.16)"
                      trackOnColor="#D4AF37"
                      thumbColor="#FAF6F0"
                      thumbOnColor="#2B070C"
                    />
                    <SquishSwitch
                      checked={includeDraping}
                      onChange={onIncludeDrapingChange}
                      label="Saree Draping"
                      trackColor="rgba(255,255,255,0.16)"
                      trackOnColor="#D4AF37"
                      thumbColor="#FAF6F0"
                      thumbOnColor="#2B070C"
                    />
                    <SquishSwitch
                      checked={includeHair}
                      onChange={onIncludeHairChange}
                      label="Hairstyling"
                      trackColor="rgba(255,255,255,0.16)"
                      trackOnColor="#D4AF37"
                      thumbColor="#FAF6F0"
                      thumbOnColor="#2B070C"
                    />
                  </div>
                </fieldset>
                <p className="field-hint">
                  Everything updates your live WhatsApp note automatically before you tap Continue on
                  WhatsApp.
                </p>
              </div>
            </Step>
          </Stepper>

          <aside className="wa-preview-col" aria-label="WhatsApp message preview and studio contacts">
            <div className="wa-preview-box">
              <div className="wa-preview-box__head">
                <h3>WhatsApp Note Preview</h3>
                <button
                  type="button"
                  className="copy-note-btn"
                  onClick={handleCopyNote}
                  aria-label="Copy prepared WhatsApp note"
                >
                  {noteCopied ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    <Copy size={13} aria-hidden="true" />
                  )}
                  <span>{noteCopied ? 'Copied' : 'Copy note'}</span>
                </button>
                <span className="sr-only" role="status" aria-live="polite">
                  {noteCopied ? 'WhatsApp consultation note copied to clipboard.' : ''}
                </span>
              </div>

              <div className="wa-preview-msg">{whatsappMessage}</div>

              <div className="wa-cta-stack">
                <a className="wa-direct-btn" href={whatsappHref} target="_blank" rel="noreferrer">
                  <MessageCircle size={17} aria-hidden="true" />
                  <span>Continue on WhatsApp</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <a className="call-direct-btn" href={`tel:+${WHATSAPP_NUMBER}`}>
                  <Phone size={15} aria-hidden="true" />
                  <span>Call Studio Directly · {PHONE_DISPLAY}</span>
                </a>
              </div>
            </div>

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
