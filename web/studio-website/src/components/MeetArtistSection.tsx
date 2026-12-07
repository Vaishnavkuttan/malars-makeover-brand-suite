import React from 'react';
import { ArrowRight, Award, MapPin, ShieldCheck } from 'lucide-react';
import artistCertification from '../assets/artist-certification.jpg';

interface MeetArtistSectionProps {
  onBookClick: () => void;
}

export function MeetArtistSection({ onBookClick }: MeetArtistSectionProps) {
  return (
    <section className="artist-section" id="artist" aria-labelledby="artist-heading">
      <div className="content-shell artist-layout">
        <div className="artist-copy">
          <p className="section-label">Meet the Artist</p>
          <h2 id="artist-heading">Malarvizhi M.</h2>
          <p className="artist-role">Founder &amp; Certified Bridal Makeup Artist</p>

          <p className="artist-bio">
            Professionally certified in Makeup &amp; Hairstyling at{' '}
            <strong>Plush Academy, Chennai</strong> (ISO 9001:2015) under renowned educator{' '}
            <strong>Santhoshi K.</strong>, Malarvizhi brings calm, skin-first artistry to every
            bridal morning—honouring each bride’s natural skin tone, silk weave, and heirloom
            jewellery without heavy or cakey finishes.
          </p>

          <dl className="artist-credentials">
            <div className="credential-row">
              <dt>
                <Award size={15} aria-hidden="true" />
                <span>Certification</span>
              </dt>
              <dd>Plush Academy, Chennai (ISO 9001:2015 Certified)</dd>
            </div>
            <div className="credential-row">
              <dt>
                <ShieldCheck size={15} aria-hidden="true" />
                <span>Training</span>
              </dt>
              <dd>18-Day Professional Makeup &amp; Hairstyling Master Class · Feb 2026</dd>
            </div>
            <div className="credential-row">
              <dt>
                <MapPin size={15} aria-hidden="true" />
                <span>Studio &amp; Travel</span>
              </dt>
              <dd>Guduvanchery, Chennai · Home &amp; Mandapam Visits Across Tamil Nadu</dd>
            </div>
          </dl>

          <button type="button" className="text-link artist-cta" onClick={onBookClick}>
            <span>Book a consultation with Malarvizhi</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>

        <figure className="artist-figure">
          <div className="artist-photo-frame">
            <img
              src={artistCertification}
              alt="Malarvizhi M. receiving her Makeup and Hairstyling Master Class Certificate of Achievement and trophy from educator Santhoshi K. at Plush Academy, Chennai"
              decoding="async"
            />
            <span className="artist-cert-pill">
              <Award size={13} aria-hidden="true" />
              <span>Plush Academy Certified</span>
            </span>
          </div>
          <figcaption className="artist-caption">
            Malarvizhi M. receiving the Makeup &amp; Hairstyling Master Class Certificate of
            Achievement from educator Santhoshi K. at Plush Academy, Chennai.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
