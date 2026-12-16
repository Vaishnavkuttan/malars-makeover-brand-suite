import React, { useId, useMemo, useState } from 'react';
import { ArrowUpRight, MessageCircle, Minus, Plus, Search, X } from 'lucide-react';
import {
  BRIDAL_FAQS,
  WHATSAPP_NUMBER,
  type FaqCategory,
  type FaqItem,
} from '../data/studioData';
import './FaqSection.css';

interface FaqSectionProps {
  whatsappHref?: string;
  items?: FaqItem[];
}

const CATEGORIES: Array<'All' | FaqCategory> = [
  'All',
  'Travel & Booking',
  'Saree & Hair',
  'Family & Groom',
];

const MULTI_EVENT_WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Malar's Makeover Studio, I'm planning a multi-event wedding and would love to discuss a combined bridal schedule."
)}`;

export function FaqSection({ whatsappHref, items = BRIDAL_FAQS }: FaqSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string>('faq-entourage');
  const instanceId = useId();

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [items, selectedCategory, searchQuery]);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? '' : id));
  };

  const multiEventHref = whatsappHref ? MULTI_EVENT_WHATSAPP_URL : MULTI_EVENT_WHATSAPP_URL;

  const renderMultiEventCard = (variant: 'desktop' | 'mobile') => (
    <div className={`faq-multi-card faq-multi-card--${variant}`}>
      <h3 className="faq-multi-card__title">PLANNING A MULTI-EVENT WEDDING?</h3>
      <p className="faq-multi-card__copy">
        Share your Muhurtham, engagement, and reception dates together for a combined bridal
        schedule.
      </p>
      <a
        className="faq-multi-card__cta"
        href={multiEventHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        <MessageCircle size={15} className="faq-multi-card__wa-icon" aria-hidden="true" />
        <span>Ask directly on WhatsApp</span>
        <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  );

  return (
    <section className="faq-modern" id="faq" aria-labelledby="faq-heading">
      <div className="content-shell faq-modern__grid">
        {/* Left Sticky Column: Heading, Live Search & Desktop Multi-Event Card */}
        <div className="faq-modern__left">
          <p className="faq-modern__eyebrow">Before You Book</p>
          <h2 id="faq-heading" className="faq-modern__heading">
            QUESTIONS BRIDES ASK MOST.
          </h2>
          <p className="faq-modern__intro">
            Clear answers on venue travel, booking timelines, saree pre-pleating, hairstyling, and
            family bookings.
          </p>

          <div className="faq-search">
            <Search size={16} className="faq-search__icon" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search travel, saree pre-pleating, advance..."
              aria-label="Search frequently asked questions"
              className="faq-search__input"
            />
            {searchQuery && (
              <button
                type="button"
                className="faq-search__clear"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          {renderMultiEventCard('desktop')}
        </div>

        {/* Right Column: Category Filter Pills + Exclusive Single-Open Accordion */}
        <div className="faq-modern__right">
          <div className="faq-cats" role="tablist" aria-label="FAQ categories">
            {CATEGORIES.map((category) => {
              const count =
                category === 'All'
                  ? items.length
                  : items.filter((item) => item.category === category).length;
              const isActive = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`faq-cat-pill${isActive ? ' is-active' : ''}`}
                  onClick={(e) => {
                    setSelectedCategory(category);
                    const reduceMotion =
                      typeof window !== 'undefined' &&
                      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
                    e.currentTarget.scrollIntoView({
                      behavior: reduceMotion ? 'auto' : 'smooth',
                      block: 'nearest',
                      inline: 'center',
                    });
                  }}
                >
                  {category === 'All' ? `All (${count})` : category}
                </button>
              );
            })}
          </div>

          {filteredItems.length === 0 ? (
            <div className="faq-empty" role="status">
              <p className="faq-empty__title">
                No matching questions found for &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="faq-empty__sub">
                Try clearing your search or ask us directly on WhatsApp below.
              </p>
              <button
                type="button"
                className="faq-empty__reset"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="faq-cards" role="list">
              {filteredItems.map((item) => {
                const isOpen = openId === item.id;
                const triggerId = `${instanceId}-btn-${item.id}`;
                const panelId = `${instanceId}-panel-${item.id}`;

                return (
                  <div
                    key={item.id}
                    role="listitem"
                    className={`faq-card${isOpen ? ' is-open' : ''}`}
                  >
                    <h3>
                      <button
                        id={triggerId}
                        type="button"
                        className="faq-card__trigger"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => handleToggle(item.id)}
                      >
                        <span className="faq-card__question">{item.question}</span>
                        <span className="faq-card__badge" aria-hidden="true">
                          {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                        </span>
                      </button>
                    </h3>

                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={triggerId}
                      aria-hidden={!isOpen}
                      className="faq-card__panel"
                    >
                      <div className="faq-card__panel-inner">
                        <div className="faq-card__answer">{item.answer}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {renderMultiEventCard('mobile')}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
