import React from 'react';
import { ArrowUpRight, Instagram, MessageCircle, Phone } from 'lucide-react';
import {
  INSTAGRAM_URL,
  PHONE_DISPLAY,
  STUDIO_LOCATION,
  WHATSAPP_NUMBER,
} from '../data/studioData';
import { BrandWordmarkName } from './BrandWordmarkName';

interface SiteFooterProps {
  whatsappHref: string;
}

export function SiteFooter({ whatsappHref }: SiteFooterProps) {
  return (
    <>
      <footer className="site-footer">
        <div className="footer-brand-col">
          <a className="footer-wordmark" href="#top" translate="no">
            <span>
              <BrandWordmarkName />
            </span>
            <span>Makeover · Studio</span>
          </a>
          <p className="footer-location">{STUDIO_LOCATION}</p>
        </div>

        <div className="footer-links-col">
          <a href={`tel:+${WHATSAPP_NUMBER}`}>
            <Phone size={14} aria-hidden="true" /> {PHONE_DISPLAY}
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
            <Instagram size={14} aria-hidden="true" /> @malarsmakeover
          </a>
          <a href="#top" aria-label="Back to top">
            Back to top <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>

        <details className="footer-legal" id="privacy-terms">
          <summary className="footer-legal__summary">
            Privacy Notice &amp; Booking Terms
          </summary>
          <div className="footer-legal__body">
            <p>
              <strong>Enquiry vs. Confirmed Booking:</strong> Submitting a consultation summary or
              opening WhatsApp is an availability enquiry, not a confirmed booking. Your date is
              locked only after Malar&apos;s Makeover Studio confirms availability and receives the
              30% booking advance.
            </p>
            <p>
              <strong>Cancellation Policy:</strong> Cancellations are allowed up to and including 7
              days before the earliest event date (IST), and not after (6 days or fewer before the
              event is non-cancellable).
            </p>
            <p>
              <strong>Privacy &amp; Data Use:</strong> Your consultation details (name, venue/city,
              dates, and service selections) remain in your browser and are only formatted into your
              local PNG download or WhatsApp message when you choose to share them. This site uses
              no third-party analytics, session replay, or tracking cookies (only your theme
              preference is saved in browser storage). For privacy or data-correction requests,
              contact {PHONE_DISPLAY} or @malarsmakeover on Instagram.
            </p>
          </div>
        </details>
      </footer>

      {/* Mobile-only Sticky Booking Bar for Thumb-Friendly WhatsApp/Call Access */}
      <div className="mobile-sticky-bar" role="region" aria-label="Quick contact actions">
        <a className="mobile-sticky-bar__wa" href={whatsappHref} target="_blank" rel="noreferrer">
          <MessageCircle size={16} aria-hidden="true" />
          <span>Book on WhatsApp</span>
        </a>
        <a className="mobile-sticky-bar__call" href={`tel:+${WHATSAPP_NUMBER}`}>
          <Phone size={15} aria-hidden="true" />
          <span>Call</span>
        </a>
      </div>
    </>
  );
}
