import type { BranchedMenuItem } from '../components/reactbits/BranchedMenu/BranchedMenu';
import type { MagicBentoItem } from '../components/reactbits/MagicBento/MagicBento';
import { GROOM_SERVICE_BY_ID, SERVICE_BY_ID, formatInr } from '../config/bookingConfig';

import silkDrapeLook from '../assets/silk-drape-look.jpg';
import jasmineBraidLook from '../assets/jasmine-braid-look.jpg';
import groomHdShowcase from '../assets/groom-hd-showcase.svg';

import igClassicBridal from '../assets/ig/ig-classic-bridal.jpg';
import igMuhurthamBride from '../assets/ig/ig-muhurtham-bride.jpg';
import igJasmineHairstyle from '../assets/ig/ig-jasmine-hairstyle.jpg';
import igKanjeevaramDrape from '../assets/ig/ig-kanjeevaram-drape.jpg';
import igReceptionGlam from '../assets/ig/ig-reception-glam.jpg';

export const WHATSAPP_NUMBER = '916382196722';
export const PHONE_DISPLAY = '+91 6382196722';
export const INSTAGRAM_URL = 'https://www.instagram.com/malarsmakeover';
export const STUDIO_LOCATION = 'Guduvanchery, Chennai · Open to Travel';

export interface NavLinkItem {
  id: string;
  href: string;
  label: string;
}

export const NAV_LINKS: NavLinkItem[] = [
  { id: 'the-studio', href: '#the-studio', label: 'Services' },
  { id: 'artist', href: '#artist', label: 'About' },
  { id: 'lookbook', href: '#lookbook', label: 'Lookbook' },
  { id: 'packages', href: '#packages', label: 'Packages' },
  { id: 'faq', href: '#faq', label: 'FAQ' },
  { id: 'consultation', href: '#consultation', label: 'Consultation' },
];

export interface ServiceDetail {
  id: string;
  number: string;
  title: string;
  shortDesc: string;
  detail: string;
  duration: string;
  includes: string[];
  presetValue: string;
  imageUrl: string;
  imageAlt: string;
  badgeLabel: string;
}

export const SERVICES: ServiceDetail[] = [
  {
    id: 'bridal',
    number: '01',
    title: 'Bridal Engagement Makeover',
    shortDesc: 'Natural, skin-matched HD & luminous South Indian bridal artistry',
    detail:
      'Humidity-resistant bridal artistry built around your natural undertone, saree colours, and jewellery—crafted to look effortless in dawn Muhurtham rituals, engagements, and evening photography alike.',
    duration: '2.5 – 3 hrs',
    includes: ['Custom skin prep', 'Undertone-matched HD base', 'Waterproof eye & lash styling'],
    presetValue: 'Bridal Engagement Makeover',
    imageUrl: igClassicBridal,
    imageAlt:
      "South Indian bridal engagement makeover portrait with undertone-matched HD finish by Malar's Makeover Studio",
    badgeLabel: '01',
  },
  {
    id: 'draping',
    number: '02',
    title: 'Saree Draping (Traditional/Modern)',
    shortDesc: 'Traditional & regional drapes, bridal & modern variations, and custom styling',
    detail:
      'Neat, pre-ironed pleating and secure pinning for traditional & regional drapes, bridal & modern variations, and custom saree styles—so the pallu and pleats stay crisp and comfortable all day.',
    duration: '30 – 45 mins',
    includes: [
      'Traditional, regional & modern drapes',
      'Pre-pleating & iron-press',
      'Comfort-locked pinning',
    ],
    presetValue: 'Saree Draping (Traditional/Modern)',
    imageUrl: silkDrapeLook,
    imageAlt:
      "Precision Kanjeevaram silk saree draping and crisp pleating detail by Malar's Makeover Studio",
    badgeLabel: '02',
  },
  {
    id: 'hairstyling',
    number: '03',
    title: 'Party Makeup & Hairstyling',
    shortDesc: 'Luminous party makeup paired with braids, sleek buns & sculpted waves',
    detail:
      'Camera-ready party makeup paired with traditional braids, soft sculpted buns, or modern waves tailored for weddings and festive occasions.',
    duration: '60 – 90 mins',
    includes: ['Natural party makeup finish', 'Braid, bun & wave hairstyling', 'Long-wear hair styling'],
    presetValue: 'Party Makeup & Hairstyling',
    imageUrl: jasmineBraidLook,
    imageAlt:
      "Party makeup and traditional braided hairstyling portrait by Malar's Makeover Studio",
    badgeLabel: '03',
  },
  {
    id: 'party',
    number: '04',
    title: 'Bridesmaid Looks',
    shortDesc: 'Flexible Makeup, Hairstyling & Saree Draping per ceremony for bridesmaids',
    detail:
      'Coordinated makeup, hairstyling, and saree draping for up to 3 bridesmaids directly in the booking planner—choose individual services or the complete 3-service bundle per event.',
    duration: '45 – 75 mins / event',
    includes: ['Optional Makeup, Hair & Draping per event', 'Muhurtham, Reception & Sangeet support', 'Synchronised bridal timeline'],
    presetValue: 'Bridesmaid Looks',
    imageUrl: igReceptionGlam,
    imageAlt:
      "Coordinated bridesmaid and festive entourage styling portrait by Malar's Makeover Studio",
    badgeLabel: '04',
  },
  {
    id: 'groom',
    number: '05',
    title: 'Groom HD Matte Makeover',
    shortDesc: 'Sweat-resistant HD matte finish, grooming, hairstyling & optional dhoti pleating',
    detail:
      'Natural, shine-free HD matte skin correction and hairstyling built for ceremony lights and humid mandapams—never heavy or cakey, with optional Dhoti/Veshti & Angavastram pleating.',
    duration: '45 – 60 mins',
    includes: [
      'Sweat-resistant HD matte base',
      'Hairstyling & neat grooming finish',
      'Optional dhoti & angavastram pleating',
    ],
    presetValue: 'Groom HD Matte Makeover',
    imageUrl: groomHdShowcase,
    imageAlt:
      "Groom HD matte makeover, hairstyling, and traditional silk veshti pleating showcase by Malar's Makeover Studio",
    badgeLabel: '05',
  },
];

export const BRANCH_OCCASIONS: BranchedMenuItem[] = [
  {
    label: 'Bridal Ceremonies',
    children: [
      { label: 'Bridal Muhurtham (Full Package)', value: 'Bridal Muhurtham (Full Package)' },
      {
        label: '2-Look Wedding Combo (Muhurtham + Reception)',
        value: '2-Look Wedding Combo (Muhurtham + Reception)',
      },
      { label: 'Bridal Engagement Makeover', value: 'Bridal Engagement Makeover' },
      { label: 'Reception & Sangeet Glam', value: 'Reception & Sangeet Glam' },
      { label: 'Bridal Trial Session', value: 'Bridal Trial Session' },
    ],
  },
  {
    label: 'Draping, Groom & Entourage',
    children: [
      { label: 'Saree Draping (Traditional/Modern)', value: 'Saree Draping (Traditional/Modern)' },
      { label: 'Party Makeup & Hairstyling', value: 'Party Makeup & Hairstyling' },
      { label: 'Bridesmaid Looks', value: 'Bridesmaid Looks' },
      { label: 'Groom HD Matte Makeover', value: 'Groom HD Matte Makeover' },
      { label: 'Groom 2-Look Wedding Combo', value: 'Groom 2-Look Wedding Combo' },
      { label: 'Groom Engagement & Party Grooming', value: 'Groom Engagement & Party Grooming' },
    ],
  },
];

export type LookCategory = 'all' | 'makeup' | 'hair' | 'draping' | 'reception';

export interface LookbookBookingPreset {
  role: 'bride' | 'bridesmaid' | 'groom' | 'custom';
  serviceName: string;
}

export interface LookbookItem {
  id: string;
  plateNumber?: string;
  category: Exclude<LookCategory, 'all'>;
  tag: string;
  title: string;
  caption: string;
  details: string;
  inThisLook: string[];
  image: string;
  width: number;
  height: number;
  objectPosition: string;
  preset: string;
  bookingPreset?: LookbookBookingPreset;
  igUrl: string;
}

export const LOOKBOOK_FILTERS: { key: LookCategory; label: string }[] = [
  { key: 'all', label: 'All Looks' },
  { key: 'makeup', label: 'Bridal Makeup' },
  { key: 'hair', label: 'Hairstyling' },
  { key: 'draping', label: 'Saree Draping' },
  { key: 'reception', label: 'Reception' },
];

export const LOOKBOOK_ITEMS: LookbookItem[] = [
  {
    id: 'ig-classic-bridal',
    plateNumber: '01',
    category: 'makeup',
    tag: 'Bridal Makeup',
    title: 'Classic Bridal & Engagement Glow',
    caption:
      'Warm luminous complexion, sculpted kohl eyes, temple gold jewellery, and pink-emerald silk harmony.',
    details:
      'Real client showcase from @malarsmakeover. Crafted with breathable undertone-matched base and balanced blush to let natural features and heritage gold stand out.',
    inThisLook: ['Undertone-Matched Base', 'Sculpted Kohl Eyes', 'Temple Gold Harmony'],
    image: igClassicBridal,
    width: 1440,
    height: 1440,
    objectPosition: '50% 18%',
    preset: 'Bridal Engagement Makeover',
    bookingPreset: { role: 'bride', serviceName: 'Bridal Engagement Makeover' },
    igUrl: 'https://www.instagram.com/malarsmakeover/p/Dflu9q6EhbP/',
  },
  {
    id: 'ig-muhurtham-bride',
    plateNumber: '02',
    category: 'makeup',
    tag: 'Muhurtham Bride',
    title: 'Traditional South Indian Muhurtham',
    caption:
      'Soft makeup with strong presence—crafted for dawn Muhurtham rituals, gold netti chutti, and heritage silks.',
    details:
      'Real client showcase from @malarsmakeover. Designed to stay fresh and radiant through warm mandapam lighting and hours of traditional rituals.',
    inThisLook: ['Dawn Muhurtham Finish', 'Mandapam-Ready Hold', 'Netti Chutti & Silks'],
    image: igMuhurthamBride,
    width: 640,
    height: 640,
    objectPosition: '50% 16%',
    preset: 'Bridal Muhurtham (Full Package)',
    bookingPreset: { role: 'bride', serviceName: 'Bridal Muhurtham (Full Package)' },
    igUrl: 'https://www.instagram.com/malarsmakeover/p/De6OCBlDDTT/',
  },
  {
    id: 'ig-jasmine-hairstyle',
    plateNumber: '03',
    category: 'hair',
    tag: 'Hairstyling',
    title: 'Fresh Jasmine Textured Braid',
    caption:
      'Traditional half-saree and festive textured braid adorned with fresh mallipoo blossoms.',
    details:
      'Real client showcase from @malarsmakeover. Hand-secured volume braiding paired with fresh jasmine florals that hold shape throughout the ceremony.',
    inThisLook: ['Hand-Secured Volume Braid', 'Fresh Mallipoo Florals', 'Ceremony-Ready Hold'],
    image: igJasmineHairstyle,
    width: 1440,
    height: 1440,
    objectPosition: '50% 20%',
    preset: 'Party Makeup & Hairstyling',
    bookingPreset: { role: 'bride', serviceName: 'Party Makeup & Hairstyling' },
    igUrl: 'https://www.instagram.com/malarsmakeover/p/DemFRNTTpe1/',
  },
  {
    id: 'ig-kanjeevaram-drape',
    plateNumber: '04',
    category: 'draping',
    tag: 'Saree Draping',
    title: 'Graceful Silk Saree Draping',
    caption:
      'Crisp pleated draping with temple gold layering—traditional, secure, and comfortable all day.',
    details:
      'Real client showcase from @malarsmakeover. Pre-pleated silk pallu engineered to frame heirloom necklaces cleanly without slipping.',
    inThisLook: ['Pre-Pleated Silk Pallu', 'Crisp All-Day Pleats', 'Heirloom Necklace Frame'],
    image: igKanjeevaramDrape,
    width: 360,
    height: 640,
    objectPosition: '50% 16%',
    preset: 'Saree Draping (Traditional/Modern)',
    bookingPreset: { role: 'bridesmaid', serviceName: 'Saree Draping (Traditional/Modern)' },
    igUrl: 'https://www.instagram.com/malarsmakeover/reel/DfPI-QWT4yh/',
  },
  {
    id: 'kanjeevaram-pleats',
    plateNumber: '05',
    category: 'draping',
    tag: 'Editorial Drape',
    title: 'Royal Maroon Saree Drape',
    caption:
      'Neat border alignment and waist-sculpted pleating tailored to stay crisp through every ceremony.',
    details:
      'Studio drape study showing a neatly pleated maroon silk pallu with a low-bun jasmine finish.',
    inThisLook: ['Neat Border Alignment', 'Waist-Sculpted Pleats', 'Low-Bun Jasmine Finish'],
    image: silkDrapeLook,
    width: 819,
    height: 1024,
    objectPosition: '50% 15%',
    preset: 'Saree Draping (Traditional/Modern)',
    bookingPreset: { role: 'bridesmaid', serviceName: 'Saree Draping (Traditional/Modern)' },
    igUrl: INSTAGRAM_URL,
  },
  {
    id: 'ig-reception-glam',
    plateNumber: '06',
    category: 'reception',
    tag: 'Reception Glam',
    title: 'Luminous Reception & Festive Look',
    caption:
      'Dewy, flash-balanced bridal finish—soft sculpted reception radiance for evening stage lighting.',
    details:
      'Real client showcase from @malarsmakeover. Paired with pastel beaded blouse styling, stone jewellery, and soft dew-lit cheek highlights.',
    inThisLook: ['Dew-Lit Cheek Highlights', 'Soft Sculpted Finish', 'Evening Lighting Glow'],
    image: igReceptionGlam,
    width: 640,
    height: 640,
    objectPosition: '50% 16%',
    preset: 'Reception & Sangeet Glam',
    bookingPreset: { role: 'bride', serviceName: 'Reception & Sangeet Glam' },
    igUrl: 'https://www.instagram.com/malarsmakeover/p/DY1booOE49Z/',
  },
];

export interface TimelineStep {
  step: string;
  phase: string;
  title: string;
  description: string;
}

export const BRIDAL_TIMELINE: TimelineStep[] = [
  {
    step: '01',
    phase: 'Before the Day',
    title: 'Consultation & Silk Harmony',
    description:
      'Share your saree shade, blouse embroidery, jewellery, and ceremony timing on WhatsApp so we align skin prep and look direction early.',
  },
  {
    step: '02',
    phase: 'Bridal Prep',
    title: 'Breathable, Skin-Matched Base',
    description:
      'Calm hydration, colour correction, and weightless HD blending tailored to Chennai humidity and temple lighting—never cakey or grey.',
  },
  {
    step: '03',
    phase: 'Hair & Draping',
    title: 'Hairstyling & Saree Draping',
    description:
      'Long-wear skin-matched makeup, custom hairstyling, and neat, pre-pleated saree draping built for all-day comfort.',
  },
  {
    step: '04',
    phase: 'Ceremony Ready',
    title: 'Final Touch-Up & Transitions',
    description:
      'Unhurried final checks before you step into the mandapam, with optional Muhurtham-to-Reception saree and hair transitions.',
  },
];

export const BENTO_FEATURES: MagicBentoItem[] = [
  {
    id: 'bento-1',
    label: 'Philosophy',
    title: 'Refine Your Natural Beauty',
    description:
      'Every brushstroke respects your skin tone and features—soft sculpted definition that feels like you on your most radiant day.',
    colSpan: 2,
  },
  {
    id: 'bento-2',
    label: 'On-Location Travel',
    title: 'Guduvanchery, Chennai & Outstation',
    description:
      'Studio appointments plus punctual travel to homes, mandapams, and hotel suites with studio lighting and sanitised kits.',
    colSpan: 2,
  },
  {
    id: 'bento-3',
    label: 'Bridal Schedule',
    title: 'Calm, Punctual Mornings',
    description:
      'Structured ready-by-muhurtham timelines so portraits and rituals unfold calmly without last-minute rush.',
    colSpan: 2,
  },
  {
    id: 'bento-4',
    label: 'Complete Entourage',
    title: 'Bride, Bridesmaids & Family',
    description:
      'One cohesive studio handling bridal makeup, hairstyling, saree draping, and family looks together.',
    colSpan: 2,
  },
];

export interface BridalPackage {
  id: string;
  badge: string;
  title: string;
  idealFor: string;
  duration: string;
  priceCaption: string;
  priceValue: string;
  highlights: string[];
  presetValue: string;
  featured?: boolean;
}

export const BRIDAL_PACKAGES: BridalPackage[] = [
  {
    id: 'pkg-muhurtham',
    badge: 'Most Requested',
    title: SERVICE_BY_ID['bridal-muhurtham'].name,
    idealFor: 'Complete dawn-to-ceremony South Indian bridal preparation.',
    duration: '3 – 3.5 hrs',
    priceCaption: 'Starting from',
    priceValue: formatInr(SERVICE_BY_ID['bridal-muhurtham'].basePriceInr!),
    highlights: [
      'Natural, skin-matched HD & waterproof bridal makeup',
      'Bridal hairstyling (traditional braids, sleek buns, or sculpted waves)',
      'Lash styling, long-wear setting & ceremony-ready finish',
      'Includes 1 pre-pleated saree drape (extra sarees priced per drape)',
    ],
    presetValue: SERVICE_BY_ID['bridal-muhurtham'].name,
    featured: true,
  },
  {
    id: 'pkg-combo',
    badge: 'Best Value',
    title: SERVICE_BY_ID['two-look-combo'].name,
    idealFor: 'Muhurtham + Reception handled across separate dates or slots with cohesive styling.',
    duration: '2 Ceremonies',
    priceCaption: 'Starting from',
    priceValue: formatInr(SERVICE_BY_ID['two-look-combo'].basePriceInr!),
    highlights: [
      'Two distinct full looks for Muhurtham & Reception',
      'Saves ₹1,999 vs. booking both ceremonies separately',
      'Natural, skin-matched HD bridal makeup & hairstyling for both events',
      'Includes 1 saree drape per look (extra sarees priced per drape)',
    ],
    presetValue: SERVICE_BY_ID['two-look-combo'].name,
  },
  {
    id: 'pkg-engagement',
    badge: 'Engagement',
    title: SERVICE_BY_ID['bridal-engagement'].name,
    idealFor: 'Soft, radiant bridal finish tailored for engagement ceremonies & daylight photography.',
    duration: '2 – 2.5 hrs',
    priceCaption: 'Starting from',
    priceValue: formatInr(SERVICE_BY_ID['bridal-engagement'].basePriceInr!),
    highlights: [
      'Undertone-matched HD engagement makeup',
      'Braids, sleek bun, or soft waves hairstyling',
      'Includes 1 saree drape (extra sarees priced per drape)',
      'Lash styling & long-wear lip finish included',
    ],
    presetValue: SERVICE_BY_ID['bridal-engagement'].name,
  },
  {
    id: 'pkg-reception',
    badge: 'Evening Glam',
    title: SERVICE_BY_ID['reception-sangeet'].name,
    idealFor: 'Dewy, flash-balanced looks for Reception and Sangeet celebrations.',
    duration: '2 – 2.5 hrs',
    priceCaption: 'Starting from',
    priceValue: formatInr(SERVICE_BY_ID['reception-sangeet'].basePriceInr!),
    highlights: [
      'Luminous soft-sculpted evening makeup',
      'Textured waves, soft curls, or sleek low bun',
      '1 drape included on same date (split-date 2nd session added automatically)',
      'Lash styling & long-wear lip finish',
    ],
    presetValue: SERVICE_BY_ID['reception-sangeet'].name,
  },
  {
    id: 'pkg-drape',
    badge: 'Standalone Craft',
    title: SERVICE_BY_ID['saree-draping'].name,
    idealFor: 'Traditional & regional drapes, bridal & modern variations, and custom drape styles.',
    duration: '30 – 45 mins',
    priceCaption: 'Starting from',
    priceValue: formatInr(SERVICE_BY_ID['saree-draping'].basePriceInr!),
    highlights: [
      'Traditional & Regional Drapes (including Classic Gujarati)',
      'Bridal & Modern Variations',
      'Custom Drapes tailored to your outfit note',
      'Box-folded, pre-pleated & pin-locked comfort',
    ],
    presetValue: SERVICE_BY_ID['saree-draping'].name,
  },
  {
    id: 'pkg-party',
    badge: 'Events & Festive',
    title: SERVICE_BY_ID['party-makeup-hair'].name,
    idealFor: 'Polished makeup and hairstyling for receptions, festive gatherings, and family events.',
    duration: '60 – 90 mins',
    priceCaption: 'Starting from',
    priceValue: formatInr(SERVICE_BY_ID['party-makeup-hair'].basePriceInr!),
    highlights: [
      'Breathable, luminous party makeup finish',
      'Custom hairstyling (braids, buns, or soft waves)',
      'Long-wear eye & lip styling',
      'Available at studio or event venue',
    ],
    presetValue: SERVICE_BY_ID['party-makeup-hair'].name,
  },
  {
    id: 'pkg-bridesmaid',
    badge: 'Up to 3 Bridesmaids',
    title: 'Bridesmaid Looks',
    idealFor: 'Flexible per-event styling across Muhurtham, Reception, and Sangeet Glam.',
    duration: 'Per ceremony',
    priceCaption: 'All 3 services · Starting from',
    priceValue: `${formatInr(SERVICE_BY_ID['bridesmaid-makeover'].fullBundlePriceInr!)} / event`,
    highlights: [
      'Choose full Bridesmaid Makeover or Only Makeup / Hair / Draping + extras',
      'Complete 3-service bundle includes 1 saree drape (saves ₹400)',
      'Flexible 1- or 2-service selections calculated automatically',
      'Add up to 3 bridesmaids directly in Book a Consultation',
    ],
    presetValue: SERVICE_BY_ID['bridesmaid-makeover'].name,
  },
  {
    id: 'pkg-trial',
    badge: 'Try Before Booking',
    title: SERVICE_BY_ID['bridal-trial'].name,
    idealFor: 'Preview your base finish, undertone match & eye look before locking your date.',
    duration: '60 mins · Studio',
    priceCaption: 'Starting from',
    priceValue: formatInr(SERVICE_BY_ID['bridal-trial'].basePriceInr!),
    highlights: [
      'In-studio foundation shade & undertone matching',
      'Custom eye look & coverage finish preview',
      'Saree drape & ceremony timeline planning',
      '100% adjusted into your bridal bill if booked within 7 days',
    ],
    presetValue: SERVICE_BY_ID['bridal-trial'].name,
  },
  {
    id: 'pkg-groom-hd',
    badge: 'Paired Rate Available',
    title: GROOM_SERVICE_BY_ID['groom-hd'].name,
    idealFor: 'Natural, shine-free HD matte grooming and hairstyling for Muhurtham or Reception.',
    duration: '45 – 60 mins',
    priceCaption: 'Standalone ₹4,499 · With Bride',
    priceValue: formatInr(GROOM_SERVICE_BY_ID['groom-hd'].pairedWithBridePriceInr),
    highlights: [
      'Lightweight, sweat-resistant HD matte skin finish (never cakey)',
      '₹3,999 when paired with Bride booking (₹4,499 standalone)',
      'Hairstyling & neat grooming finish for camera & stage lights',
      'Optional Dhoti / Veshti & Angavastram pleating (+ ₹500)',
    ],
    presetValue: GROOM_SERVICE_BY_ID['groom-hd'].name,
  },
  {
    id: 'pkg-groom-combo',
    badge: '2 Ceremonies',
    title: GROOM_SERVICE_BY_ID['groom-combo'].name,
    idealFor: 'Coordinated Muhurtham + Reception grooming and hairstyling across both events.',
    duration: '2 Ceremonies',
    priceCaption: 'Standalone ₹7,999 · With Bride',
    priceValue: formatInr(GROOM_SERVICE_BY_ID['groom-combo'].pairedWithBridePriceInr),
    highlights: [
      'Two distinct, camera-ready grooming & hair looks for Muhurtham & Reception',
      '₹7,499 when paired with Bride booking (₹7,999 standalone)',
      'Saves ₹999 vs. booking two standalone groom sessions',
      'Optional Dhoti / Veshti & Angavastram pleating (+ ₹500 / event)',
    ],
    presetValue: GROOM_SERVICE_BY_ID['groom-combo'].name,
  },
  {
    id: 'pkg-groom-party',
    badge: 'Pre-Wedding / Party',
    title: GROOM_SERVICE_BY_ID['groom-party'].name,
    idealFor: 'Light oil-control prep, under-eye brightening & hair setting for Engagement, Sangeet or Party.',
    duration: '30 – 45 mins',
    priceCaption: 'Standalone ₹2,999 · With Bride',
    priceValue: formatInr(GROOM_SERVICE_BY_ID['groom-party'].pairedWithBridePriceInr),
    highlights: [
      'Light matte oil-control skin prep & under-eye brightening',
      '₹2,499 when paired with Bride booking (₹2,999 standalone)',
      'Neat hair setting for Engagement, Sangeet, or Party events',
      'Optional Dhoti / Veshti & Angavastram pleating (+ ₹500)',
    ],
    presetValue: GROOM_SERVICE_BY_ID['groom-party'].name,
  },
];

export type FaqCategory = 'Travel & Booking' | 'Saree & Hair' | 'Family & Groom';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  keywords: string[];
}

export const BRIDAL_FAQS: FaqItem[] = [
  {
    id: 'faq-travel',
    category: 'Travel & Booking',
    question: 'Do you travel to homes, mandapams, and outstation wedding venues?',
    answer:
      'Yes. We are based in Guduvanchery, Chennai and regularly travel across Chennai and outstation venues across Tamil Nadu. We bring our own portable lighting, hygiene-sanitised kits, and draping tools so you can get ready calmly at your home, hotel suite, or marriage hall.',
    keywords: ['outstation', 'chennai', 'guduvanchery', 'mandapam', 'home', 'venue', 'travel'],
  },
  {
    id: 'faq-lead-time',
    category: 'Travel & Booking',
    question: 'How early should I reserve my wedding or engagement date?',
    answer:
      'For auspicious Muhurtham dates, we recommend reaching out 2 to 4 months in advance so your preferred slot is blocked exclusively. For party looks, saree draping, or last-minute family bookings, message us on WhatsApp to check immediate availability.',
    keywords: ['advance', 'muhurtham', 'early', 'reserve', 'date', 'timeline'],
  },
  {
    id: 'faq-prepleating',
    category: 'Saree & Hair',
    question: 'Can you pre-pleat and box-fold my saree before the wedding day?',
    answer:
      'Yes. Pre-ironed box-folding makes wedding morning dressing faster and keeps the pleats and borders sharp throughout the ceremony. Let us know when you message on WhatsApp so we can coordinate saree drop-off or on-venue steaming.',
    keywords: ['pre-pleat', 'box-fold', 'kanjeevaram', 'silk', 'saree', 'draping'],
  },
  {
    id: 'faq-flowers',
    category: 'Saree & Hair',
    question: 'Are fresh flowers (mallipoo), temple jewellery, or hair ornaments included?',
    answer:
      'No. Our packages cover makeup artistry, hairstyling, and saree draping only—lashes, hair padding, and drape pins are part of our kit, while fresh flowers (mallipoo/roses), temple jewellery, netti chutti, and jada ornaments are client-arranged.',
    keywords: ['mallipoo', 'flowers', 'temple jewellery', 'jadai', 'hair ornaments', 'netti chutti'],
  },
  {
    id: 'faq-entourage',
    category: 'Family & Groom',
    question: 'Can we book bridesmaids, mothers, and sisters along with the bride?',
    answer:
      'Yes. In the Book a Consultation section below, simply switch to the Bridesmaid tab (to add 1 to 3 bridesmaids individually) or the Custom Makeover tab (to add extra family heads for makeup, hairstyling, or saree draping). For larger wedding groups, message us directly on WhatsApp.',
    keywords: ['bridesmaids', 'mothers', 'sisters', 'family', 'group', 'headcount'],
  },
  {
    id: 'faq-pricing',
    category: 'Travel & Booking',
    question: 'How do I receive a quote and confirm my booking?',
    answer:
      'Select your services, dates, ready-by time slots, and styling preferences in Book a Consultation below. You will receive an itemized booking summary, your exact actual budget, the 30% booking advance needed to confirm your order on WhatsApp, and your cancellation cutoff date—ready to download as an image or share directly.',
    keywords: ['quote', 'price', 'budget', '30%', 'advance', 'confirm', 'payment'],
  },
  {
    id: 'faq-groom',
    category: 'Family & Groom',
    question: 'Do you offer natural, non-cakey Groom makeup and dhoti pleating?',
    answer:
      'Yes. We offer Groom Engagement & Party Grooming (₹2,999 standalone, or ₹2,499 paired with Bride), Groom HD Matte Makeover (₹4,499 standalone, or ₹3,999 paired with Bride) for Muhurtham or Reception, and a Groom 2-Look Wedding Combo (₹7,999 standalone, or ₹7,499 paired with Bride) for Muhurtham and Reception. The finish is lightweight, sweat-resistant, and matte—never heavy or cakey—and includes hairstyling plus optional Dhoti/Veshti & Angavastram pleating (₹500 per event).',
    keywords: ['groom', 'hd matte', 'dhoti', 'veshti', 'angavastram', 'non-cakey'],
  },
];

export interface StudioBrandItem {
  name: string;
  subLabel?: string;
  styleVariant: 'display' | 'sans' | 'geo' | 'serif';
}

export const STUDIO_BRANDS: StudioBrandItem[] = [
  { name: 'M·A·C', styleVariant: 'display' },
  { name: 'KRYOLAN', subLabel: 'PROFESSIONAL', styleVariant: 'sans' },
  { name: 'FOREVER52', subLabel: 'DAILY LIFE', styleVariant: 'geo' },
  { name: 'EMBRYOLISSE', subLabel: 'PARIS', styleVariant: 'serif' },
  { name: 'MAYBELLINE', subLabel: 'NEW YORK', styleVariant: 'sans' },
];
