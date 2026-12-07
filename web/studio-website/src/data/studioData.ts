import type { BranchedMenuItem } from '../components/reactbits/BranchedMenu/BranchedMenu';
import type { GlideSelectOption } from '../components/reactbits/GlideSelect/GlideSelect';
import type { MagicBentoItem } from '../components/reactbits/MagicBento/MagicBento';

import silkDrapeLook from '../assets/silk-drape-look.jpg';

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
}

export const SERVICES: ServiceDetail[] = [
  {
    id: 'bridal',
    number: '01',
    title: 'Bridal & Engagement Makeup',
    shortDesc: 'Natural, skin-matched HD & luminous South Indian bridal artistry',
    detail:
      'Humidity-resistant bridal artistry built around your natural undertone, saree colours, and jewellery—crafted to look effortless in dawn Muhurtham rituals and evening photography alike.',
    duration: '2.5 – 3 hrs',
    includes: ['Custom skin prep', 'Undertone-matched HD base', 'Waterproof eye & lash styling'],
    presetValue: 'Bridal & Engagement Makeup',
  },
  {
    id: 'draping',
    number: '02',
    title: 'Saree Draping',
    shortDesc: 'Classic Gujarati drape, box-pleating & designer silhouettes',
    detail:
      'Neat, pre-ironed pleating and secure pinning for Classic Gujarati drapes, traditional styling, and modern designer sarees—so the pallu and pleats stay crisp and comfortable all day.',
    duration: '30 – 45 mins',
    includes: [
      'Classic Gujarati & traditional drapes',
      'Pre-pleating & iron-press',
      'Comfort-locked pinning',
    ],
    presetValue: 'Classic Gujarati Drape & Traditional Styling',
  },
  {
    id: 'hairstyling',
    number: '03',
    title: 'Heritage Floral & Bridal Hairstyling',
    shortDesc: 'Fresh mallipoo braids, poola jada & reception waves',
    detail:
      'From traditional South Indian fresh jasmine braids and temple jada billa ornamentation to soft sculpted buns and modern textured reception waves secured for long celebrations.',
    duration: '60 – 90 mins',
    includes: ['Fresh jasmine & floral pinning', 'Antique jada & netti chutti set', 'Reception change-over ready'],
    presetValue: 'Bridal & Party Hairstyling',
  },
  {
    id: 'party',
    number: '04',
    title: 'Party, Bridesmaid & Family Looks',
    shortDesc: 'Coordinated radiant styling for mothers, sisters & guests',
    detail:
      'Refined, camera-ready makeup, draping, and hairstyling for bridesmaids, mothers of the bride, and family members so the entire wedding party looks harmonious without feeling overdone.',
    duration: '45 – 75 mins / guest',
    includes: ['Soft luminous skin finish', 'Custom hair & floral pin-up', 'Group booking scheduling'],
    presetValue: 'Party & Bridesmaid Looks',
  },
];

export const BRANCH_OCCASIONS: BranchedMenuItem[] = [
  {
    label: 'Bridal Ceremonies',
    children: [
      { label: 'Muhurtham Bride', value: 'Bridal Muhurtham (Full Package)' },
      { label: '2-Look Wedding Combo', value: '2-Look Wedding Combo (Muhurtham + Reception)' },
      { label: 'Engagement Look', value: 'Bridal & Engagement Makeup' },
      { label: 'Reception Glam', value: 'Reception & Sangeet Glam' },
      { label: 'Bridal Trial', value: 'Bridal Trial Session (1 hr · Adjustable)' },
    ],
  },
  {
    label: 'Draping & Entourage',
    children: [
      { label: 'Classic Gujarati Drape', value: 'Classic Gujarati Drape & Traditional Styling' },
      { label: 'Saree Draping', value: 'Saree Draping (Traditional / Designer)' },
      { label: 'Bridal & Party Hair', value: 'Bridal & Party Hairstyling' },
      { label: 'Bridesmaids & Family', value: 'Party & Bridesmaid Looks' },
    ],
  },
];

export type LookCategory = 'all' | 'makeup' | 'hair' | 'draping' | 'reception';

export interface LookbookItem {
  id: string;
  category: Exclude<LookCategory, 'all'>;
  tag: string;
  title: string;
  caption: string;
  details: string;
  image: string;
  width: number;
  height: number;
  objectPosition: string;
  preset: string;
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
    category: 'makeup',
    tag: 'Bridal Makeup',
    title: 'Classic Bridal & Engagement Glow',
    caption:
      'Warm luminous skin, sculpted kohl eyes, temple gold jewellery, and pink-emerald silk harmony.',
    details:
      'Real client showcase from @malarsmakeover. Crafted with breathable undertone-matched base and balanced blush to let natural features and heritage gold stand out.',
    image: igClassicBridal,
    width: 1440,
    height: 1440,
    objectPosition: '50% 18%',
    preset: 'Bridal & Engagement Makeup',
    igUrl: 'https://www.instagram.com/malarsmakeover/p/Dflu9q6EhbP/',
  },
  {
    id: 'ig-muhurtham-bride',
    category: 'makeup',
    tag: 'Muhurtham Bride',
    title: 'Traditional South Indian Muhurtham',
    caption:
      'Soft makeup with strong presence—crafted for dawn Muhurtham rituals, gold netti chutti, and heritage silks.',
    details:
      'Real client showcase from @malarsmakeover. Designed to stay fresh and radiant through warm mandapam lighting and hours of traditional rituals.',
    image: igMuhurthamBride,
    width: 640,
    height: 640,
    objectPosition: '50% 16%',
    preset: 'Bridal Muhurtham (Full Package)',
    igUrl: 'https://www.instagram.com/malarsmakeover/p/De6OCBlDDTT/',
  },
  {
    id: 'ig-kanjeevaram-drape',
    category: 'draping',
    tag: 'Saree Draping',
    title: 'Graceful Silk Saree Draping',
    caption:
      'Crisp pleated draping with temple gold layering—traditional, secure, and comfortable all day.',
    details:
      'Real client showcase from @malarsmakeover. Pre-pleated silk pallu engineered to frame heirloom necklaces cleanly without slipping.',
    image: igKanjeevaramDrape,
    width: 360,
    height: 640,
    objectPosition: '50% 16%',
    preset: 'Saree Draping (Traditional / Designer)',
    igUrl: 'https://www.instagram.com/malarsmakeover/reel/DfPI-QWT4yh/',
  },
  {
    id: 'ig-jasmine-hairstyle',
    category: 'hair',
    tag: 'Hairstyling',
    title: 'Fresh Jasmine Textured Braid',
    caption:
      'Traditional half-saree and festive textured braid adorned with fresh mallipoo blossoms.',
    details:
      'Real client showcase from @malarsmakeover. Hand-secured volume braiding paired with fresh jasmine florals that hold shape throughout the ceremony.',
    image: igJasmineHairstyle,
    width: 1440,
    height: 1440,
    objectPosition: '50% 20%',
    preset: 'Bridal & Party Hairstyling',
    igUrl: 'https://www.instagram.com/malarsmakeover/p/DemFRNTTpe1/',
  },
  {
    id: 'ig-reception-glam',
    category: 'reception',
    tag: 'Reception Glam',
    title: 'Luminous Reception & Festive Look',
    caption:
      'Skin that looks like skin—just a little more luminous. Soft sculpted reception finish for evening lighting.',
    details:
      'Real client showcase from @malarsmakeover. Paired with pastel beaded blouse styling, stone jewellery, and soft dew-lit cheek highlights.',
    image: igReceptionGlam,
    width: 640,
    height: 640,
    objectPosition: '50% 16%',
    preset: 'Reception & Sangeet Glam',
    igUrl: 'https://www.instagram.com/malarsmakeover/p/DY1booOE49Z/',
  },
  {
    id: 'kanjeevaram-pleats',
    category: 'draping',
    tag: 'Editorial Drape',
    title: 'Royal Maroon Saree Drape',
    caption:
      'Neat border alignment and waist-sculpted pleating tailored to stay crisp through every ceremony.',
    details:
      'Studio drape study showing a neatly pleated maroon silk pallu with a low-bun jasmine finish.',
    image: silkDrapeLook,
    width: 819,
    height: 1024,
    objectPosition: '50% 15%',
    preset: 'Saree Draping (Traditional / Designer)',
    igUrl: INSTAGRAM_URL,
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
      'Fresh mallipoo floral pinning, secure antique hair ornaments, and neat, pre-pleated saree draping built for all-day comfort.',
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
  startingFrom: string;
  highlights: string[];
  presetValue: string;
  featured?: boolean;
}

export const BRIDAL_PACKAGES: BridalPackage[] = [
  {
    id: 'pkg-muhurtham',
    badge: 'Most Requested',
    title: 'Muhurtham Bridal Signature',
    idealFor: 'Complete dawn-to-ceremony South Indian bridal preparation.',
    duration: '3 – 3.5 hrs',
    startingFrom: '₹15,000',
    highlights: [
      'Natural, skin-matched HD & waterproof bridal makeup',
      'Traditional jasmine braid or floral bun styling',
      'Temple jewellery, netti chutti & jada setting',
      'Pre-pleated saree draping',
    ],
    presetValue: 'Bridal Muhurtham (Full Package)',
    featured: true,
  },
  {
    id: 'pkg-combo',
    badge: 'Best Value',
    title: '2-Look Wedding Combo',
    idealFor: 'Muhurtham + Reception or Engagement handled with cohesive styling.',
    duration: '2 Ceremonies',
    startingFrom: '₹26,000',
    highlights: [
      'Two distinct full looks across Muhurtham & Reception/Engagement',
      'Natural, skin-matched HD bridal makeup for both events',
      'Hairstyling & pre-pleated saree draping for each look',
      'Includes 1 complimentary saree drape for Mother of the Bride',
    ],
    presetValue: '2-Look Wedding Combo (Muhurtham + Reception)',
  },
  {
    id: 'pkg-reception',
    badge: 'Evening & Engagement',
    title: 'Engagement & Reception Glam',
    idealFor: 'Dewy, flash-balanced looks for engagements, sangeet, and receptions.',
    duration: '2 – 2.5 hrs',
    startingFrom: '₹12,000',
    highlights: [
      'Luminous soft-sculpted evening makeup',
      'Textured waves, soft curls, or sleek low bun',
      'Designer saree, tissue silk, or lehenga draping',
      'Lash styling & long-wear lip finish',
    ],
    presetValue: 'Reception & Sangeet Glam',
  },
  {
    id: 'pkg-drape-hair',
    badge: 'Standalone Craft',
    title: 'Saree Draping & Hairstyling',
    idealFor:
      'Classic Gujarati drape, traditional Gujarati styling, half-saree ceremonies, and festivals.',
    duration: '60 – 90 mins',
    startingFrom: '₹2,500',
    highlights: [
      'Classic Gujarati drape (seedha pallu) & traditional Gujarati styling',
      'Box-folded & iron-pressed saree draping',
      'Fresh mallipoo floral braiding or sleek bun',
      'Pin-locked waist & neat border alignment (studio or home visit)',
    ],
    presetValue: 'Saree Draping (Traditional / Designer)',
  },
  {
    id: 'pkg-entourage',
    badge: 'Group Bookings',
    title: 'Bridesmaids & Family Entourage',
    idealFor: 'Coordinated looks for mothers, sisters, bridesmaids, and close guests.',
    duration: '2 – 15 guests',
    startingFrom: '₹3,000 / guest',
    highlights: [
      'Fresh, breathable party makeup per guest',
      'Custom saree draping & neat hairstyling',
      'Synchronised ready-by-ceremony timeline',
      'Tailored group quotes via WhatsApp',
    ],
    presetValue: 'Party & Bridesmaid Looks',
  },
  {
    id: 'pkg-trial',
    badge: 'Try Before Booking',
    title: 'Bridal Trial Session',
    idealFor: 'Preview your base finish, undertone match & eye look before locking your date.',
    duration: '60 mins · Studio',
    startingFrom: '₹2,500',
    highlights: [
      'In-studio foundation shade & undertone matching',
      'Custom eye look & coverage finish preview',
      'Saree, jewellery & ceremony timeline planning',
      '100% adjusted into your bridal bill if booked within 7 days',
    ],
    presetValue: 'Bridal Trial Session (1 hr · Adjustable)',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const BRIDAL_FAQS: FaqItem[] = [
  {
    id: 'faq-travel',
    question: 'Do you travel to homes, mandapams, and outstation wedding venues?',
    answer:
      'Yes. We are based in Guduvanchery, Chennai and regularly travel across Chennai and outstation venues across Tamil Nadu. We bring our own portable lighting, hygiene-sanitised kits, and draping tools so you can get ready calmly at your home, hotel suite, or marriage hall.',
  },
  {
    id: 'faq-lead-time',
    question: 'How early should I reserve my wedding or engagement date?',
    answer:
      'For auspicious Muhurtham dates, we recommend reaching out 2 to 4 months in advance so your preferred slot is blocked exclusively. For party looks, saree draping, or last-minute family bookings, message us on WhatsApp to check immediate availability.',
  },
  {
    id: 'faq-prepleating',
    question: 'Can you pre-pleat and box-fold my saree before the wedding day?',
    answer:
      'Yes. Pre-ironed box-folding makes wedding morning dressing faster and keeps the pleats and borders sharp throughout the ceremony. Let us know when you message on WhatsApp so we can coordinate saree drop-off or on-venue steaming.',
  },
  {
    id: 'faq-flowers',
    question: 'How do fresh jasmine flowers (mallipoo), lashes, and hair ornaments work?',
    answer:
      'Lashes, hair padding, bobby pins, and secure drape pinning are part of your styling kit. Fresh flowers (mallipoo/roses) and heirloom temple ornaments (netti chutti, jada billa, rakodi) are placed and secured during your session—we will send you a simple checklist ahead of your ceremony.',
  },
  {
    id: 'faq-entourage',
    question: 'Can we book bridesmaids, mothers, and sisters along with the bride?',
    answer:
      'Yes. Use the Guests selector in the Consultation section below (up to 15 people) so we can plan the exact start time and assistant team needed to get everyone ready without delaying the bride.',
  },
  {
    id: 'faq-pricing',
    question: 'How do I receive a quote and confirm my booking?',
    answer:
      'Because every ceremony varies by look count, saree transitions, travel location, and group size, we share clear custom package details directly on WhatsApp. Simply pick your ceremony details below and tap "Continue on WhatsApp"—no forms are stored online.',
  },
];

export const CONSULTATION_OPTIONS: GlideSelectOption[] = [
  { value: 'Bridal Muhurtham (Full Package)', label: 'Bridal Muhurtham (Full Package)', tag: 'Signature' },
  { value: '2-Look Wedding Combo (Muhurtham + Reception)', label: '2-Look Wedding Combo (Muhurtham + Reception)', tag: 'Best Value' },
  { value: 'Bridal & Engagement Makeup', label: 'Bridal & Engagement Makeup', tag: 'Bridal' },
  { value: 'Reception & Sangeet Glam', label: 'Reception & Sangeet Glam', tag: 'Evening' },
  { value: 'Saree Draping (Traditional / Designer)', label: 'Saree Draping (Traditional / Designer)', tag: 'Draping' },
  { value: 'Classic Gujarati Drape & Traditional Styling', label: 'Classic Gujarati Drape & Traditional Styling', tag: 'Gujarati' },
  { value: 'Bridal & Party Hairstyling', label: 'Bridal & Party Hairstyling', tag: 'Hair' },
  { value: 'Party & Bridesmaid Looks', label: 'Party & Bridesmaid Looks', tag: 'Group' },
  { value: 'Bridal Trial Session (1 hr · Adjustable)', label: 'Bridal Trial Session (1 hr · Adjustable)', tag: 'Trial' },
];
