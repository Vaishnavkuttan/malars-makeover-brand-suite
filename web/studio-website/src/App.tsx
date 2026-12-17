import React, { useEffect, useMemo, useState } from 'react';
import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';
import { BrandsStrip } from './components/BrandsStrip';
import { StudioServicesSection } from './components/StudioServicesSection';
import { MeetArtistSection } from './components/MeetArtistSection';
import { LookbookSection } from './components/LookbookSection';
import { PackagesSection } from './components/PackagesSection';
import { FaqSection } from './components/FaqSection';
import { ConsultationSection } from './components/ConsultationSection';
import { StudioSignatureBar } from './components/StudioSignatureBar';
import { SiteFooter } from './components/SiteFooter';
import { LogoRevealIntro } from './components/LogoRevealIntro';
import { useStudioTheme } from './components/animate-ui/ThemeTogglerButton';
import { ToastProvider } from './components/spectrum-ui/ToastStack';
import { FeedbackWidget } from './components/spectrum-ui/FeedbackWidget';
import AnimatedContent from './components/reactbits/AnimatedContent/AnimatedContent';
import { NAV_LINKS, WHATSAPP_NUMBER } from './data/studioData';
import { useLenisScroll } from './hooks/useLenisScroll';
import {
  GROOM_PRESET_TO_SERVICE_ID,
  PRESET_TO_SERVICE_ID,
  SERVICE_BY_ID,
  type BookingSectionId,
  type BridesmaidServiceId,
} from './config/bookingConfig';
import {
  buildBookingSummary,
  buildWhatsAppNote,
  createInitialConsultationState,
  setBrideService,
  setBridesmaidService,
  setGroomService,
  setIncludeBridesmaids,
  setIncludeGroom,
  type ConsultationState,
} from './utils/bookingLogic';

const GENERAL_WHATSAPP_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hello Malar's Makeover Studio, I would like to enquire about availability and bridal/makeup bookings."
)}`;

export default function App() {
  const { theme, resolvedTheme, setTheme } = useStudioTheme();
  const [showIntro, setShowIntro] = useState(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    return !hash || hash === '#top';
  });
  const lenisRef = useLenisScroll(showIntro);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [bookingStep, setBookingStep] = useState<number>(1);
  const [plannerTab, setPlannerTab] = useState<BookingSectionId>('bride');
  const [consultationState, setConsultationState] = useState<ConsultationState>(() =>
    createInitialConsultationState('bridal-muhurtham')
  );

  // Preserve direct section hash links while preventing scroll-restoration traps when the intro overlay is active
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash && hash !== 'top') {
      const target = document.getElementById(hash);
      if (target) {
        let userScrolled = false;
        const mainEl = document.getElementById('main-content');
        let resizeObserver: ResizeObserver | null = null;
        let stopResizeTimer = 0;

        const cleanupListeners = () => {
          window.removeEventListener('wheel', markUserScrolled);
          window.removeEventListener('touchstart', markUserScrolled);
          window.removeEventListener('pointerdown', markUserScrolled);
          window.removeEventListener('keydown', markUserScrolled);
          window.removeEventListener('load', realign);
          resizeObserver?.disconnect();
          window.clearTimeout(stopResizeTimer);
        };

        const markUserScrolled = () => {
          userScrolled = true;
          cleanupListeners();
        };

        const realign = () => {
          if (!userScrolled) {
            scrollToSection(hash, true);
          }
        };

        if (typeof ResizeObserver !== 'undefined' && mainEl) {
          resizeObserver = new ResizeObserver(() => realign());
          resizeObserver.observe(mainEl);
        }

        stopResizeTimer = window.setTimeout(() => {
          resizeObserver?.disconnect();
        }, 2500);

        window.addEventListener('wheel', markUserScrolled, { passive: true });
        window.addEventListener('touchstart', markUserScrolled, { passive: true });
        window.addEventListener('pointerdown', markUserScrolled, { passive: true });
        window.addEventListener('keydown', markUserScrolled);
        window.addEventListener('load', realign);

        realign();
        window.requestAnimationFrame(realign);
        document.fonts?.ready.then(realign).catch(() => {});

        return cleanupListeners;
      }
    }
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    return undefined;
  }, []);

  const handleEnterStudio = () => {
    setActiveSection('');
    setShowIntro(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    });
  };

  useEffect(() => {
    const ids = NAV_LINKS.map((link) => link.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (!elements.length || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -58% 0px', threshold: [0.05, 0.25, 0.5] }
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

  const summary = useMemo(() => buildBookingSummary(consultationState), [consultationState]);
  const whatsappMessage = useMemo(() => buildWhatsAppNote(summary), [summary]);
  const consultationWhatsappHref = useMemo(
    () => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`,
    [whatsappMessage]
  );

  const scrollToSection = (id: string, instant = false) => {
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
    const targetTop = Math.max(0, layoutTop - headerHeight);
    if (lenisRef.current && !reduceMotion) {
      lenisRef.current.scrollTo(targetTop, {
        immediate: instant,
        duration: instant ? 0 : 1.05,
      });
      return;
    }
    window.scrollTo({
      top: targetTop,
      behavior: instant || reduceMotion ? 'instant' : 'smooth',
    });
  };

  const choosePresetAndScroll = (preset: string) => {
    const groomId = GROOM_PRESET_TO_SERVICE_ID[preset];
    if (groomId) {
      setConsultationState((prev) => setGroomService(setIncludeGroom(prev, true), groomId));
      setPlannerTab('groom');
      setBookingStep(1);
      scrollToSection('consultation');
      return;
    }

    const resolvedId = PRESET_TO_SERVICE_ID[preset] ?? 'bridal-muhurtham';
    const svc = SERVICE_BY_ID[resolvedId];
    if (svc?.bridesmaidEligible && !svc.brideEligible) {
      setConsultationState((prev) => {
        const enabled = setIncludeBridesmaids(prev, true, resolvedId as BridesmaidServiceId);
        return setBridesmaidService(enabled, 0, resolvedId);
      });
      setPlannerTab('bridesmaid');
    } else {
      setConsultationState((prev) => setBrideService(prev, resolvedId));
      setPlannerTab('bride');
    }
    setBookingStep(1);
    scrollToSection('consultation');
  };

  const selectedBrideServiceName = SERVICE_BY_ID[consultationState.bride.serviceId].name;

  return (
    <ToastProvider>
      <div className="studio-page" id="top">
      {showIntro && <LogoRevealIntro onEnter={handleEnterStudio} />}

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
        whatsappHref={GENERAL_WHATSAPP_HREF}
        theme={theme}
        resolvedTheme={resolvedTheme}
        onSelectTheme={setTheme}
      />

      <main id="main-content">
        <HeroSection
          onBookClick={() => scrollToSection('consultation')}
          active={!showIntro}
        />

        <BrandsStrip />

        <AnimatedContent distance={32} duration={0.65} threshold={0.06} once>
          <StudioServicesSection
            selectedOccasion={selectedBrideServiceName}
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
          <FaqSection whatsappHref={GENERAL_WHATSAPP_HREF} />
        </AnimatedContent>

        <AnimatedContent distance={32} duration={0.65} threshold={0.06} once>
          <ConsultationSection
            state={consultationState}
            onStateChange={setConsultationState}
            summary={summary}
            whatsappMessage={whatsappMessage}
            whatsappHref={consultationWhatsappHref}
            bookingStep={bookingStep}
            onBookingStepChange={setBookingStep}
            plannerTab={plannerTab}
            onPlannerTabChange={setPlannerTab}
          />
        </AnimatedContent>

        <AnimatedContent distance={20} duration={0.5} ease="power3.out" once>
          <StudioSignatureBar />
        </AnimatedContent>
      </main>

      <SiteFooter whatsappHref={GENERAL_WHATSAPP_HREF} />
      {!showIntro && <FeedbackWidget />}
    </div>
    </ToastProvider>
  );
}
