import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import igMuhurthamBride from '../assets/ig/ig-muhurtham-bride.jpg';
import { BRANCH_OCCASIONS, SERVICES } from '../data/studioData';
import './StudioServicesSection.css';

interface StudioServicesSectionProps {
  selectedOccasion: string;
  onSelectPreset: (preset: string) => void;
}

export function StudioServicesSection({
  selectedOccasion,
  onSelectPreset,
}: StudioServicesSectionProps) {
  const [openServiceIndex, setOpenServiceIndex] = useState<number | null>(0);
  const [activeTabIndex, setActiveTabIndex] = useState<number>(0);
  const [headingRevealed, setHeadingRevealed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  const headingRef = useRef<HTMLHeadingElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const instanceId = useId();

  useEffect(() => {
    if (headingRevealed) return;
    const headingEl = headingRef.current;
    if (!headingEl || typeof IntersectionObserver === 'undefined') {
      setHeadingRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHeadingRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(headingEl);
    return () => observer.disconnect();
  }, [headingRevealed]);

  const occasionGroups = BRANCH_OCCASIONS.slice(0, 2);
  const activeGroup = occasionGroups[activeTabIndex] ?? occasionGroups[0];
  const activeShortcuts = activeGroup?.children ?? [];

  const handleAccordionToggle = (index: number) => {
    setOpenServiceIndex((prev) => (prev === index ? null : index));
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (!occasionGroups.length) return;

    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % occasionGroups.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + occasionGroups.length) % occasionGroups.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = occasionGroups.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveTabIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section
      className="atelier-services content-shell"
      id="the-studio"
      aria-labelledby="studio-heading"
    >
      <div className="atelier-services__left">
        <div className="atelier-services__intro-group">
          <p className="atelier-services__eyebrow">Atelier Services</p>
          <h2
            ref={headingRef}
            id="studio-heading"
            className={`atelier-services__heading${headingRevealed ? ' is-revealed' : ''}`}
          >
            BEAUTY, MADE PERSONAL.
          </h2>
          <p className="atelier-services__body">
            Malar’s Makeover Studio brings natural, skin-matched bridal makeup, bridal hairstyling,
            precision saree draping, and entourage styling under one calm standard—tuned to your
            silk weave, jewellery, and lighting.
          </p>
        </div>

        <figure className="atelier-services__portrait">
          <img
            src={igMuhurthamBride}
            alt="South Indian bride in a burgundy silk saree and gold temple jewellery by Malar's Makeover Studio"
            className="atelier-services__portrait-img"
            width={640}
            height={640}
            loading="lazy"
          />
        </figure>
      </div>

      <div className="atelier-services__right">
        <div className="atelier-card">
          <p className="atelier-card__badge">Select a specialty to inspect inclusions</p>

          <div className="atelier-acc">
            {SERVICES.map((svc, index) => {
              const isOpen = openServiceIndex === index;
              const triggerId = `${instanceId}-acc-trigger-${svc.id}`;
              const panelId = `${instanceId}-acc-panel-${svc.id}`;

              return (
                <div
                  key={svc.id}
                  className={`atelier-acc__item${isOpen ? ' is-open' : ''}`}
                >
                  <button
                    type="button"
                    id={triggerId}
                    className="atelier-acc__trigger"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => handleAccordionToggle(index)}
                  >
                    <span className="atelier-acc__title-group">
                      <span className="atelier-acc__title-row">
                        <span className="atelier-acc__num">{svc.number}</span>
                        <span className="atelier-acc__title">{svc.title}</span>
                      </span>
                      {!isOpen && (
                        <span className="atelier-acc__short">{svc.shortDesc}</span>
                      )}
                    </span>

                    <span className="atelier-acc__meta">
                      <span className="atelier-acc__duration">{svc.duration}</span>
                      <ChevronDown
                        size={16}
                        className="atelier-acc__chevron"
                        aria-hidden="true"
                      />
                    </span>
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    aria-hidden={!isOpen}
                    className="atelier-acc__panel"
                  >
                    <div className="atelier-acc__panel-inner">
                      <div className="atelier-acc__drawer">
                        <p className="atelier-acc__detail">{svc.detail}</p>

                        <ul
                          className="atelier-acc__includes"
                          aria-label={`Included in ${svc.title}`}
                        >
                          {svc.includes.map((item) => (
                            <li key={item}>
                              <Check
                                size={15}
                                className="atelier-acc__check"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <button
                          type="button"
                          className="atelier-acc__cta"
                          tabIndex={isOpen ? 0 : -1}
                          onClick={() => onSelectPreset(svc.presetValue)}
                        >
                          <span>Enquire for {svc.title}</span>
                          <ArrowRight
                            size={15}
                            className="atelier-acc__cta-arrow"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="atelier-card">
          <div className="atelier-shortcuts__header">
            <h3 className="atelier-shortcuts__title">Quick booking shortcuts by ceremony</h3>
            <p className="atelier-shortcuts__sub">
              Pick an occasion to prefill your WhatsApp consultation note.
            </p>
          </div>

          <div
            className="atelier-tabs"
            role="tablist"
            aria-label="Quick booking occasion categories"
          >
            {occasionGroups.map((group, index) => {
              const isSelected = activeTabIndex === index;
              const tabId = `${instanceId}-tab-${index}`;
              const tabPanelId = `${instanceId}-tabpanel-${index}`;

              return (
                <button
                  key={group.label}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={tabId}
                  aria-selected={isSelected}
                  aria-controls={tabPanelId}
                  tabIndex={isSelected ? 0 : -1}
                  className="atelier-tabs__tab"
                  onClick={() => setActiveTabIndex(index)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                >
                  {group.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`${instanceId}-tabpanel-${activeTabIndex}`}
            aria-labelledby={`${instanceId}-tab-${activeTabIndex}`}
            className="atelier-shortcuts__grid"
          >
            {activeShortcuts.map((child) => {
              const isSelected = selectedOccasion === child.value;
              return (
                <button
                  key={child.value}
                  type="button"
                  aria-pressed={isSelected}
                  className={`atelier-shortcut-pill${isSelected ? ' is-selected' : ''}`}
                  onClick={() => onSelectPreset(child.value)}
                >
                  <span className="atelier-shortcut-pill__label">{child.label}</span>
                  <ArrowUpRight
                    size={14}
                    className="atelier-shortcut-pill__icon"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
