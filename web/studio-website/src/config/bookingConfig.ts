import type { GlideSelectOption } from '../components/reactbits/GlideSelect/GlideSelect';

export type ServiceId =
  | 'bridal-muhurtham'
  | 'two-look-combo'
  | 'bridal-engagement'
  | 'reception-sangeet'
  | 'saree-draping'
  | 'party-makeup-hair'
  | 'bridesmaid-looks'
  | 'bridal-trial';

export type EventKey =
  | 'muhurtham'
  | 'reception'
  | 'sangeet'
  | 'engagement'
  | 'draping'
  | 'party'
  | 'trial';

export type BridesmaidEventKey = 'muhurtham' | 'reception' | 'sangeet';

export type TimeSlotId = 'morning' | 'evening';

export type StylingOptionKey = 'makeup' | 'hairstyling' | 'sareeDraping';

export type StylingRuleState = 'included_locked' | 'selected_locked' | 'disabled' | 'optional';

export type DrapeCategoryId = 'traditional' | 'bridalModern' | 'custom';

export interface ServiceConfig {
  id: ServiceId;
  name: string;
  shortTag: string;
  brideEligible: boolean;
  bridesmaidEligible: boolean;
  defaultEvents: EventKey[];
  allowMultipleEvents?: boolean;
  stylingRules: Record<StylingOptionKey, StylingRuleState>;
  /** Numeric "Starting from" base price in INR (used on Curated Packages & silent estimation) */
  basePriceInr: number | null;
  priceLabelPrefix?: 'Starting from';
  /** Extra session charge when Reception & Sangeet are scheduled on two separate dates */
  splitDateAddonInr?: number;
  /** Per-event full 3-service bundle price (used by Bridesmaid Looks) */
  fullBundlePriceInr?: number;
  /** Number of drapes included per look/event; Reception & Sangeet has date-aware logic */
  includedDrapesMode: 'none' | 'one_per_event' | 'reception_sangeet_date_aware' | 'one_on_full_bundle';
  isFullPackage: boolean;
}

export interface DrapeCategoryConfig {
  id: DrapeCategoryId;
  label: string;
  subtitle: string;
  /** Standalone Saree Draping rate per saree (used silently in consultation estimation) */
  standalonePriceInr: number;
  /** Extra saree add-on rate inside full packages / bridesmaid selections */
  extraSareePriceInr: number;
  hasCustomText?: boolean;
}

export interface TimeSlotConfig {
  id: TimeSlotId;
  label: string;
  rangeLabel: string;
  times: string[];
  defaultTime: string;
}

/**
 * Editable Booking Assumptions & Constants
 * Kept centralized here so policy, limits, slots and prices can be changed in one place.
 */
export const BOOKING_ASSUMPTIONS = {
  timezone: 'Asia/Kolkata',
  cancellationCutoffDays: 7, // Exactly 7 days before counts as locked
  minBridesmaids: 1,
  maxBridesmaids: 3,
  minSareeQtyPerEvent: 1,
  maxSareeQtyPerEvent: 10,
  acknowledgementText:
    'I have checked the selected services, occasions, dates, time slots and quantities. I understand that this booking cannot be cancelled within 7 days of the event date.',
} as const;

export const EVENT_LABELS: Record<EventKey, string> = {
  muhurtham: 'Muhurtham',
  reception: 'Reception',
  sangeet: 'Sangeet Glam',
  engagement: 'Engagement',
  draping: 'Saree Draping',
  party: 'Party / Event',
  trial: 'Bridal Trial',
};

export const BRIDESMAID_EVENT_OPTIONS: { key: BridesmaidEventKey; label: string }[] = [
  { key: 'muhurtham', label: 'Muhurtham' },
  { key: 'reception', label: 'Reception' },
  { key: 'sangeet', label: 'Sangeet Glam' },
];

export const DEFAULT_SLOT_BY_EVENT: Record<EventKey, { slot: TimeSlotId; readyBy: string }> = {
  muhurtham: { slot: 'morning', readyBy: '6:00 AM' },
  reception: { slot: 'evening', readyBy: '5:30 PM' },
  sangeet: { slot: 'evening', readyBy: '5:00 PM' },
  engagement: { slot: 'morning', readyBy: '8:30 AM' },
  draping: { slot: 'morning', readyBy: '7:30 AM' },
  party: { slot: 'evening', readyBy: '5:00 PM' },
  trial: { slot: 'morning', readyBy: '10:00 AM' },
};

export const TIME_SLOTS: Record<TimeSlotId, TimeSlotConfig> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    rangeLabel: '4:00 AM – 11:00 AM',
    times: [
      '4:00 AM',
      '4:30 AM',
      '5:00 AM',
      '5:30 AM',
      '6:00 AM',
      '6:30 AM',
      '7:00 AM',
      '7:30 AM',
      '8:00 AM',
      '8:30 AM',
      '9:00 AM',
      '9:30 AM',
      '10:00 AM',
      '10:30 AM',
      '11:00 AM',
    ],
    defaultTime: '6:00 AM',
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    rangeLabel: '3:00 PM – 7:00 PM',
    times: [
      '3:00 PM',
      '3:30 PM',
      '4:00 PM',
      '4:30 PM',
      '5:00 PM',
      '5:30 PM',
      '6:00 PM',
      '6:30 PM',
      '7:00 PM',
    ],
    defaultTime: '5:30 PM',
  },
};

export const DRAPE_CATEGORIES: DrapeCategoryConfig[] = [
  {
    id: 'traditional',
    label: 'Traditional & Regional Drapes',
    subtitle: 'Kanjeevaram, Gujarati, Madisar & classic regional pleats',
    standalonePriceInr: 1000,
    extraSareePriceInr: 800,
  },
  {
    id: 'bridalModern',
    label: 'Bridal & Modern Variations',
    subtitle: 'Sculpted bridal pleats, floating pallu & modern silhouettes',
    standalonePriceInr: 1200,
    extraSareePriceInr: 1000,
  },
  {
    id: 'custom',
    label: 'Custom Drapes',
    subtitle: 'Lehenga-style, double drape or custom outfit requirement',
    standalonePriceInr: 1500,
    extraSareePriceInr: 1200,
    hasCustomText: true,
  },
];

/**
 * Silent per-option pricing for partial Bridesmaid Looks (when 1 or 2 services are selected).
 * Selecting all 3 automatically applies the ₹3,000 bundle (saves ₹400 on a standard drape).
 */
export const BRIDESMAID_INDIVIDUAL_PRICING = {
  makeup: 1600,
  hairstyling: 1000,
} as const;

/**
 * Silent Estimation Range parameters for Book a Consultation.
 * Lower bound matches exact calculated base; upper bound adds ~13% rounded up to nearest ₹500
 * to leave room for venue timing, hair extensions, fresh florals, or custom drape detailing.
 */
export const ESTIMATE_RANGE_CONFIG = {
  upperBufferMultiplier: 1.13,
  roundStepInr: 500,
  minSpreadInr: 200,
} as const;

/**
 * Exact 8 canonical studio services — single source of truth for Consultation,
 * Packages, Lookbook presets, and BranchedMenu shortcuts.
 * Launch Rate Card (First 10 Solo Brides · Guduvanchery / Chennai).
 */
export const BOOKING_SERVICES: ServiceConfig[] = [
  {
    id: 'bridal-muhurtham',
    name: 'Bridal Muhurtham (Full Package)',
    shortTag: 'Signature',
    brideEligible: true,
    bridesmaidEligible: false,
    defaultEvents: ['muhurtham'],
    stylingRules: {
      makeup: 'included_locked',
      hairstyling: 'included_locked',
      sareeDraping: 'included_locked',
    },
    basePriceInr: 11500,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'one_per_event',
    isFullPackage: true,
  },
  {
    id: 'two-look-combo',
    name: '2-Look Wedding Combo (Muhurtham + Reception)',
    shortTag: 'Best Value',
    brideEligible: true,
    bridesmaidEligible: false,
    defaultEvents: ['muhurtham', 'reception'],
    stylingRules: {
      makeup: 'included_locked',
      hairstyling: 'included_locked',
      sareeDraping: 'included_locked',
    },
    basePriceInr: 19500,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'one_per_event',
    isFullPackage: true,
  },
  {
    id: 'bridal-engagement',
    name: 'Bridal Engagement Makeover',
    shortTag: 'Engagement',
    brideEligible: true,
    bridesmaidEligible: false,
    defaultEvents: ['engagement'],
    stylingRules: {
      makeup: 'included_locked',
      hairstyling: 'included_locked',
      sareeDraping: 'included_locked',
    },
    basePriceInr: 9000,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'one_per_event',
    isFullPackage: true,
  },
  {
    id: 'reception-sangeet',
    name: 'Reception & Sangeet Glam',
    shortTag: 'Evening',
    brideEligible: true,
    bridesmaidEligible: false,
    defaultEvents: ['reception', 'sangeet'],
    stylingRules: {
      makeup: 'included_locked',
      hairstyling: 'included_locked',
      sareeDraping: 'included_locked',
    },
    basePriceInr: 9500,
    splitDateAddonInr: 7500,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'reception_sangeet_date_aware',
    isFullPackage: true,
  },
  {
    id: 'saree-draping',
    name: 'Saree Draping (Traditional/Modern)',
    shortTag: 'Draping',
    brideEligible: true,
    bridesmaidEligible: true,
    defaultEvents: ['draping'],
    stylingRules: {
      makeup: 'disabled',
      hairstyling: 'disabled',
      sareeDraping: 'selected_locked',
    },
    basePriceInr: Math.min(...DRAPE_CATEGORIES.map((c) => c.standalonePriceInr)),
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'none',
    isFullPackage: false,
  },
  {
    id: 'party-makeup-hair',
    name: 'Party Makeup & Hairstyling',
    shortTag: 'Party',
    brideEligible: true,
    bridesmaidEligible: true,
    defaultEvents: ['party'],
    stylingRules: {
      makeup: 'selected_locked',
      hairstyling: 'selected_locked',
      sareeDraping: 'disabled',
    },
    basePriceInr: 3000,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'none',
    isFullPackage: false,
  },
  {
    id: 'bridesmaid-looks',
    name: 'Bridesmaid Looks',
    shortTag: 'Entourage',
    brideEligible: false,
    bridesmaidEligible: true,
    defaultEvents: ['muhurtham'],
    allowMultipleEvents: true,
    stylingRules: {
      makeup: 'optional',
      hairstyling: 'optional',
      sareeDraping: 'optional',
    },
    basePriceInr: null,
    fullBundlePriceInr: 3000,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'one_on_full_bundle',
    isFullPackage: false,
  },
  {
    id: 'bridal-trial',
    name: 'Bridal Trial Session',
    shortTag: 'Trial',
    brideEligible: true,
    bridesmaidEligible: false,
    defaultEvents: ['trial'],
    stylingRules: {
      makeup: 'selected_locked',
      hairstyling: 'disabled',
      sareeDraping: 'disabled',
    },
    basePriceInr: 2500,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'none',
    isFullPackage: false,
  },
];

export const SERVICE_BY_ID: Record<ServiceId, ServiceConfig> = BOOKING_SERVICES.reduce(
  (acc, svc) => {
    acc[svc.id] = svc;
    return acc;
  },
  {} as Record<ServiceId, ServiceConfig>
);

export const BRIDE_SERVICE_OPTIONS: GlideSelectOption[] = BOOKING_SERVICES.filter(
  (s) => s.brideEligible
).map((s) => ({
  value: s.id,
  label: s.name,
  tag: s.shortTag,
}));

export const BRIDESMAID_SERVICE_OPTIONS: GlideSelectOption[] = BOOKING_SERVICES.filter(
  (s) => s.bridesmaidEligible
).map((s) => ({
  value: s.id,
  label: s.name,
  tag: s.shortTag,
}));

/**
 * Legacy preset mapping -> canonical ServiceId
 * Ensures any old preset labels cleanly resolve to the new 8 services.
 */
export const PRESET_TO_SERVICE_ID: Record<string, ServiceId> = {
  'Bridal Muhurtham (Full Package)': 'bridal-muhurtham',
  '2-Look Wedding Combo (Muhurtham + Reception)': 'two-look-combo',
  'Bridal Engagement Makeover': 'bridal-engagement',
  'Bridal & Engagement Makeup': 'bridal-engagement',
  'Reception & Sangeet Glam': 'reception-sangeet',
  'Saree Draping (Traditional/Modern)': 'saree-draping',
  'Saree Draping (Traditional / Designer)': 'saree-draping',
  'Classic Gujarati Drape & Traditional Styling': 'saree-draping',
  'Party Makeup & Hairstyling': 'party-makeup-hair',
  'Bridal & Party Hairstyling': 'party-makeup-hair',
  'Bridesmaid Looks': 'bridesmaid-looks',
  'Party & Bridesmaid Looks': 'bridesmaid-looks',
  'Bridal Trial Session': 'bridal-trial',
  'Bridal Trial Session (1 hr · Adjustable)': 'bridal-trial',
};

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
