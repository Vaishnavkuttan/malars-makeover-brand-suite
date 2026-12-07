import React, { useState } from 'react';
import { ArrowUpRight, MessageCircle, Minus, Plus } from 'lucide-react';
import { BRIDAL_FAQS } from '../data/studioData';

interface FaqSectionProps {
  whatsappHref: string;
}

export function FaqSection({ whatsappHref }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(BRIDAL_FAQS[0]?.id ?? null);

  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-heading">
      <div className="content-shell faq-layout">
        <div className="faq-intro-col">
          <p className="section-label">Before You Book</p>
          <h2 id="faq-heading">Questions brides ask most.</h2>
          <p className="section-intro">
            Clear answers on venue travel, booking timelines, Kanjeevaram pre-pleating, fresh
            jasmine styling, and family bookings.
          </p>

          <div className="faq-callout">
            <h3>Planning a multi-event wedding?</h3>
            <p>
              Share your Muhurtham, engagement, and reception dates together for a combined bridal
              schedule.
            </p>
            <a className="faq-wa-link" href={whatsappHref} target="_blank" rel="noreferrer">
              <MessageCircle size={15} aria-hidden="true" />
              <span>Ask directly on WhatsApp</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="faq-list" role="list">
          {BRIDAL_FAQS.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `${item.id}-panel`;
            const buttonId = `${item.id}-btn`;
            return (
              <div className={`faq-item${isOpen ? ' is-open' : ''}`} key={item.id} role="listitem">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span>{item.question}</span>
                    <span className="faq-icon" aria-hidden="true">
                      {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="faq-answer"
                >
                  <p>{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
