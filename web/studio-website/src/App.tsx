import React, { useEffect, useMemo, useState } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';
import { StudioServicesSection } from './components/StudioServicesSection';
import { MeetArtistSection } from './components/MeetArtistSection';
import { LookbookSection } from './components/LookbookSection';
import { PackagesSection } from './components/PackagesSection';
import { FaqSection } from './components/FaqSection';
import { ConsultationSection } from './components/ConsultationSection';
import { SiteFooter } from './components/SiteFooter';
import { LogoRevealIntro } from './components/LogoRevealIntro';
import AnimatedContent from './components/reactbits/AnimatedContent/AnimatedContent';
import { CONSULTATION_OPTIONS, NAV_LINKS, WHATSAPP_NUMBER } from './data/studioData';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');

  // WhatsApp Consultation Builder state (100% frontend-only)
  const [serviceChoice, setServiceChoice] = useState<string>(CONSULTATION_OPTIONS[0].value);
  const [guestCount, setGuestCount] = useState<number>(1);
  const [homeVisit, setHomeVisit] = useState<boolean>(true);
  const [includeDraping, setIncludeDraping] = useState<boolean>(true);
  const [includeHair, setIncludeHair] = useState<boolean>(true);
  const [clientName, setClientName] = useState<string>('');
  const [eventDate, setEventDate] = useState<string>('');
  const [venueCity, setVenueCity] = useState<string>('');

  useEffect(() => {
    const ids = NAV_LINKS.map((link) => link.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 180) {
          setActiveSection('');
          return;
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    const handleScrollTop = () => {
      if (window.scrollY < 180) setActiveSection('');
    };

    elements.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', handleScrollTop, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScrollTop);
    };
  }, []);

  const whatsappMessage = useMemo(() => {
    const addOns: string[] = [];
    if (includeDraping) addOns.push('Saree Draping');
    if (includeHair) addOns.push('Hairstyling');
    if (homeVisit) addOns.push('Home / Venue Visit');

    const lines = [
      `Hello Malar's Makeover Studio,`,
      `I would like to enquire about booking a consultation:`,
      `• Service: ${serviceChoice}`,
      `• People: ${guestCount} ${guestCount === 1 ? 'person' : 'people'}`,
      addOns.length ? `• Preferences: ${addOns.join(', ')}` : '',
      clientName.trim() ? `• Name: ${clientName.trim()}` : '',
      eventDate.trim() ? `• Event Date: ${eventDate.trim()}` : '',
      venueCity.trim() ? `• Location / Venue: ${venueCity.trim()}` : '',
      `Please share availability and package details. Thank you!`,
    ].filter(Boolean);

    return lines.join('\n');
  }, [serviceChoice, guestCount, homeVisit, includeDraping, includeHair, clientName, eventDate, venueCity]);

  const whatsappHref = useMemo(
    () => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`,
    [whatsappMessage]
  );

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (!el) return;

    // Accumulate layout offsetTop rather than getBoundingClientRect so GSAP reveal transforms do not shift the scroll target
    let layoutTop = 0;
    let node: HTMLElement | null = el;
    while (node) {
      layoutTop += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
    }

    const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 76;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(0, layoutTop - headerHeight),
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  const choosePresetAndScroll = (preset: string) => {
    setServiceChoice(preset);
    scrollToSection('consultation');
  };

  return (
    <div className="studio-page" id="top">
      {showIntro && <LogoRevealIntro onEnter={() => setShowIntro(false)} />}

      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <SiteHeader
        activeSection={activeSection}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        onCloseMenu={() => setMenuOpen(false)}
        onNavigateSection={scrollToSection}
        onBookClick={() => scrollToSection('consultation')}
        whatsappHref={whatsappHref}
      />

      <main id="main-content">
        <HeroSection onBookClick={() => scrollToSection('consultation')} />

        <AnimatedContent distance={32} duration={0.65} threshold={0.06} once>
          <StudioServicesSection
            selectedOccasion={serviceChoice}
            onSelectPreset={choosePresetAndScroll}
          />
        </AnimatedContent>

        <AnimatedContent distance={32} duration={0.65} threshold={0.06} once>
          <MeetArtistSection onBookClick={() => scrollToSection('consultation')} />
        </AnimatedContent>

        <AnimatedContent distance={32} duration={0.65} threshold={0.06} once>
          <LookbookSection onSelectPreset={choosePresetAndScroll} />
        </AnimatedContent>

        <AnimatedContent distance={32} duration={0.65} threshold={0.06} once>
          <PackagesSection onSelectPreset={choosePresetAndScroll} />
        </AnimatedContent>

        <AnimatedContent distance={32} duration={0.65} threshold={0.06} once>
          <FaqSection whatsappHref={whatsappHref} />
        </AnimatedContent>

        <AnimatedContent distance={32} duration={0.65} threshold={0.06} once>
          <ConsultationSection
            serviceChoice={serviceChoice}
            onServiceChoiceChange={setServiceChoice}
            guestCount={guestCount}
            onGuestCountChange={setGuestCount}
            homeVisit={homeVisit}
            onHomeVisitChange={setHomeVisit}
            includeDraping={includeDraping}
            onIncludeDrapingChange={setIncludeDraping}
            includeHair={includeHair}
            onIncludeHairChange={setIncludeHair}
            clientName={clientName}
            onClientNameChange={setClientName}
            eventDate={eventDate}
            onEventDateChange={setEventDate}
            venueCity={venueCity}
            onVenueCityChange={setVenueCity}
            whatsappMessage={whatsappMessage}
            whatsappHref={whatsappHref}
          />
        </AnimatedContent>
      </main>

      <SiteFooter whatsappHref={whatsappHref} />
    </div>
  );
}
