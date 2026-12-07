import React from 'react';
import { ArrowRight, Award, MapPin } from 'lucide-react';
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
            Trained and certified in Makeup &amp; Hairstyling at{' '}
            <strong>Plush Academy, Chennai</strong> (an ISO 9001:2015 certified academy) under
            educator <strong>Santhoshi K.</strong>, Malarvizhi brings calm, natural skin-matched
            artistry to every bridal morning—honouring each bride’s real undertone, silk weave,
            and heirloom jewellery without heavy or cakey finishes.
          </p>

          <dl className="artist-credentials">
            <div className="credential-row">
              <dt>
                <Award size={15} aria-hidden="true" />
                <span>Certification</span>
              </dt>
              <dd>Trained at Plush Academy, Chennai (ISO 9001:2015 certified academy)</dd>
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
              width={1024}
              height={968}
              loading="lazy"
              decoding="async"
            />
            <span className="artist-cert-pill">
              <Award size={13} aria-hidden="true" />
              <span>Certified at Plush Academy</span>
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
