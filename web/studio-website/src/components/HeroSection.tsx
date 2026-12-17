import React from 'react';
import { ArrowDown, MapPin } from 'lucide-react';
import SpecularButton from './reactbits/SpecularButton/SpecularButton';
import Silk from './reactbits/Silk/Silk';
import SplitText from './reactbits/SplitText/SplitText';
import primaryDarkLogo from '../assets/malars-primary-dark.svg';
import bridalPortraitHero from '../assets/bridal-portrait-hero.png';
import { STUDIO_LOCATION } from '../data/studioData';

interface HeroSectionProps {
  onBookClick: () => void;
  active?: boolean;
}

export function HeroSection({ onBookClick, active = true }: HeroSectionProps) {
  return (
    <>
      <section className="brand-hero" aria-labelledby="hero-title">
        <div className="hero-silk-layer" aria-hidden="true">
          <Silk color="#5e1321" sheenColor="#c9a26b" speed={1.8} sheen={0.28} />
        </div>

        <div className="hero-media-frame" aria-hidden="true">
          <img
            className="hero-bg-photo"
            src={bridalPortraitHero}
            alt="South Indian bride styled in a maroon silk saree and antique temple gold jewellery"
            width={1024}
            height={640}
            fetchPriority="high"
            decoding="sync"
          />
          <div className="hero-bg-scrim" />
        </div>

        <div className="hero-content">
          <p className="hero-location-note">
            <MapPin size={13} aria-hidden="true" />
            <span>{STUDIO_LOCATION}</span>
          </p>

          <img
            className="hero-logo"
            src={primaryDarkLogo}
            alt="Malar’s Makeover Studio butterfly emblem and wordmark"
            width={204}
            height={250}
            decoding="async"
          />

          <SplitText
            text="Refine your natural beauty."
            id="hero-title"
            className="hero-title"
            tag="h1"
            splitType="chars"
            delay={38}
            duration={0.9}
            ease="power3.out"
            textAlign="left"
            enabled={active}
          />

          <p className="hero-tagline-serif">
            Considered bridal artistry for the moments you remember forever.
          </p>

          <p className="hero-description">
            Natural, skin-matched South Indian bridal makeup, hairstyling, saree draping, and
            coordinated party looks—prepared in studio or right at your wedding
            venue.
          </p>

          <div className="hero-cta-row">
            <SpecularButton
              size="md"
              tint="#d4af37"
              tintOpacity={0.3}
              lineColor="#f4db84"
              baseColor="#8a6a12"
              onClick={onBookClick}
            >
              Book Consultation
            </SpecularButton>
            <SpecularButton
              size="md"
              tint="#2b070c"
              tintOpacity={0.72}
              lineColor="#d4af37"
              baseColor="#785b0f"
              onClick={() => document.getElementById('lookbook')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Explore Lookbook <ArrowDown size={15} aria-hidden="true" />
            </SpecularButton>
          </div>
        </div>

        <ul className="hero-footnote" aria-label="Core disciplines">
          <li>Bridal Makeup</li>
          <li>Hairstyling</li>
          <li>Saree Draping</li>
          <li>Party &amp; Family Looks</li>
        </ul>
      </section>

      <section className="service-ribbon" aria-label="Studio credentials and availability">
        <p>Plush Academy Certified Artist</p>
        <span className="ribbon-sep" aria-hidden="true">
          ✦
        </span>
        <p>Guduvanchery &amp; Chennai</p>
        <span className="ribbon-sep" aria-hidden="true">
          ✦
        </span>
        <p>Home &amp; Mandapam Visits Across Tamil Nadu</p>
      </section>
    </>
  );
}
