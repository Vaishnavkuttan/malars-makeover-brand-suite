import React from 'react';
import { ArrowUpRight, Instagram, MessageCircle, Phone } from 'lucide-react';
import {
  INSTAGRAM_URL,
  PHONE_DISPLAY,
  STUDIO_LOCATION,
  WHATSAPP_NUMBER,
} from '../data/studioData';

interface SiteFooterProps {
  whatsappHref: string;
}

export function SiteFooter({ whatsappHref }: SiteFooterProps) {
  return (
    <>
      <footer className="site-footer">
        <div className="footer-brand-col">
          <a className="footer-wordmark" href="#top" translate="no">
            <span>Malar’s</span>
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
