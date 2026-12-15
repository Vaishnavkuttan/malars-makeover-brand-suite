import type { GlideSelectOption } from '../components/reactbits/GlideSelect/GlideSelect';

export type BookingSectionId = 'bride' | 'bridesmaid' | 'custom' | 'groom';

export type BrideServiceId =
  | 'bridal-muhurtham'
  | 'two-look-combo'
  | 'reception-sangeet'
  | 'bridal-trial'
  | 'bridal-engagement'
  | 'party-makeup-hair';

export type BridesmaidServiceId =
  | 'bridesmaid-makeover'
  | 'bridesmaid-only-hair'
  | 'bridesmaid-only-draping'
  | 'bridesmaid-only-makeup'
  | 'saree-draping';

export type ServiceId = BrideServiceId | BridesmaidServiceId;

export type GroomServiceId = 'groom-hd' | 'groom-combo' | 'groom-party';

export type GroomEventKey = 'muhurtham' | 'reception' | 'engagement' | 'sangeet' | 'party';

export type CustomOccasionId =
  | 'babyshower'
  | 'puberty'
  | 'custom-party'
  | 'housewarming';

export type EventKey =
  | 'muhurtham'
  | 'reception'
  | 'sangeet'
  | 'engagement'
  | 'draping'
  | 'party'
  | 'trial'
  | 'babyshower'
  | 'puberty'
  | 'custom-party'
  | 'housewarming';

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
  /** Per-event full 3-service bundle price (used by Bridesmaid Makeover / all-3 add-ons) */
  fullBundlePriceInr?: number;
  /** Number of drapes included per look/event; Reception & Sangeet has date-aware logic */
  includedDrapesMode: 'none' | 'one_per_event' | 'reception_sangeet_date_aware' | 'one_on_full_bundle';
  isFullPackage: boolean;
}

export interface GroomServiceConfig {
  id: GroomServiceId;
  name: string;
  shortTag: string;
  subtitle: string;
  defaultEvents: GroomEventKey[];
  allowSingleEventSwitch: boolean;
  /** Event choices allowed when switching single event */
  eventOptions?: GroomEventKey[];
  /** Standard standalone rate in INR */
  standalonePriceInr: number;
  /** Discounted rate when paired with an active Bride booking */
  pairedWithBridePriceInr: number;
  includedServices: string[];
}

export interface CustomOccasionConfig {
  id: CustomOccasionId;
  name: string;
  defaultStyling: Record<StylingOptionKey, boolean>;
  /** Per-occasion pricing initialized to existing website rates so each occasion can be updated independently later */
  pricing: {
    makeupInr: number;
    hairstylingInr: number;
    fullBundleInr: number;
  };
}

export interface DrapeCategoryConfig {
  id: DrapeCategoryId;
  label: string;
  subtitle: string;
  /** Standalone Saree Draping rate per saree (used silently in consultation estimation) */
  standalonePriceInr: number;
  /** Extra saree / add-on drape rate inside packages, bridesmaid & custom makeover selections */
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
  cancellationCutoffDays: 7, // Allowed up to and including 7 days before; locked at < 7 days (6 days or fewer)
  confirmationAdvancePercent: 30, // 30% advance required to confirm order after consultation
  minBridesmaids: 1,
  maxBridesmaids: 3,
  minSareeQtyPerEvent: 1,
  maxSareeQtyPerEvent: 10,
  ackServicesText: 'I have checked my selected services and occasions',
  ackCancellationText:
    'I understand cancellations are allowed up to and including 7 days before the event date, and not after',
} as const;

export const SECTION_LABELS: Record<BookingSectionId, string> = {
  bride: 'Bride',
  bridesmaid: 'Bridesmaid',
  custom: 'Custom Makeover',
  groom: 'Groom',
};

export const EVENT_LABELS: Record<EventKey, string> = {
  muhurtham: 'Muhurtham',
  reception: 'Reception',
  sangeet: 'Sangeet Glam',
  engagement: 'Engagement',
  draping: 'Saree Draping',
  party: 'Party / Event',
  trial: 'Bridal Trial',
  babyshower: 'Babyshower Makeover',
  puberty: 'Puberty Makeover',
  'custom-party': 'Party Makeup & Hairstyling',
  housewarming: 'Housewarming Ceremony',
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
  babyshower: { slot: 'morning', readyBy: '9:00 AM' },
  puberty: { slot: 'morning', readyBy: '8:30 AM' },
  'custom-party': { slot: 'evening', readyBy: '5:00 PM' },
  housewarming: { slot: 'morning', readyBy: '7:30 AM' },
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
 * Silent per-option pricing for Bridesmaid "Only ..." selections and add-ons.
 * Selecting all 3 automatically applies the ₹3,000 bundle (includes 1 saree drape).
 */
export const BRIDESMAID_INDIVIDUAL_PRICING = {
  makeup: 1600,
  hairstyling: 1000,
} as const;

/**
 * Consultation Order Confirmation Advance Policy.
 * Website generates the exact Actual Budget from selected services;
 * once a client decides to confirm their order on WhatsApp, a 30% advance locks the date.
 */
export const BUDGET_PAYMENT_CONFIG = {
  confirmationAdvancePercent: 30,
  balancePercent: 70,
} as const;

/**
 * Canonical studio services — single source of truth for Consultation (Bride & Bridesmaid),
 * Curated Packages, Lookbook presets, and BranchedMenu shortcuts.
 * Launch Rate Card (First 10 Solo Brides · Guduvanchery / Chennai).
 */
export const BOOKING_SERVICES: ServiceConfig[] = [
  // ---- BRIDE (6 single-select options) ----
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
    basePriceInr: 11999,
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
    basePriceInr: 19999,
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
    basePriceInr: 9999,
    splitDateAddonInr: 7500,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'reception_sangeet_date_aware',
    isFullPackage: true,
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
  {
    id: 'bridal-engagement',
    name: 'Engagement Makeover',
    shortTag: 'Engagement',
    brideEligible: true,
    bridesmaidEligible: false,
    defaultEvents: ['engagement'],
    stylingRules: {
      makeup: 'included_locked',
      hairstyling: 'included_locked',
      sareeDraping: 'included_locked',
    },
    basePriceInr: 8999,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'one_per_event',
    isFullPackage: true,
  },
  {
    id: 'party-makeup-hair',
    name: 'Party Makeup & Hairstyling',
    shortTag: 'Party',
    brideEligible: true,
    bridesmaidEligible: false,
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

  // ---- BRIDESMAID (5 independent options) ----
  {
    id: 'bridesmaid-makeover',
    name: 'Bridesmaid Makeover',
    shortTag: 'All 3 Included',
    brideEligible: false,
    bridesmaidEligible: true,
    defaultEvents: ['muhurtham'],
    allowMultipleEvents: true,
    stylingRules: {
      makeup: 'included_locked',
      hairstyling: 'included_locked',
      sareeDraping: 'included_locked',
    },
    basePriceInr: null,
    fullBundlePriceInr: 3000,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'one_on_full_bundle',
    isFullPackage: false,
  },
  {
    id: 'bridesmaid-only-hair',
    name: 'Bridesmaid Looks › Only Hairstyling',
    shortTag: 'Hair Only',
    brideEligible: false,
    bridesmaidEligible: true,
    defaultEvents: ['muhurtham'],
    allowMultipleEvents: true,
    stylingRules: {
      makeup: 'optional',
      hairstyling: 'selected_locked',
      sareeDraping: 'optional',
    },
    basePriceInr: null,
    fullBundlePriceInr: 3000,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'one_on_full_bundle',
    isFullPackage: false,
  },
  {
    id: 'bridesmaid-only-draping',
    name: 'Bridesmaid Looks › Only Saree Draping',
    shortTag: 'Drape Only',
    brideEligible: false,
    bridesmaidEligible: true,
    defaultEvents: ['muhurtham'],
    allowMultipleEvents: true,
    stylingRules: {
      makeup: 'optional',
      hairstyling: 'optional',
      sareeDraping: 'selected_locked',
    },
    basePriceInr: null,
    fullBundlePriceInr: 3000,
    priceLabelPrefix: 'Starting from',
    includedDrapesMode: 'one_on_full_bundle',
    isFullPackage: false,
  },
  {
    id: 'bridesmaid-only-makeup',
    name: 'Bridesmaid Looks › Only Makeup',
    shortTag: 'Makeup Only',
    brideEligible: false,
    bridesmaidEligible: true,
    defaultEvents: ['muhurtham'],
    allowMultipleEvents: true,
    stylingRules: {
      makeup: 'selected_locked',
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
    id: 'saree-draping',
    name: 'Saree Draping (Traditional/Modern)',
    shortTag: 'Standalone',
    brideEligible: false,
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
];

export const GROOM_DHOTI_PLEATING_ADDON_INR = 500;

export const GROOM_EVENT_OPTIONS: { key: GroomEventKey; label: string }[] = [
  { key: 'muhurtham', label: 'Muhurtham' },
  { key: 'reception', label: 'Reception' },
  { key: 'engagement', label: 'Engagement' },
  { key: 'sangeet', label: 'Sangeet' },
  { key: 'party', label: 'Party' },
];

export const GROOM_SERVICES: GroomServiceConfig[] = [
  {
    id: 'groom-hd',
    name: 'Groom HD Matte Makeover',
    shortTag: 'Single Event',
    subtitle: 'Natural shine-free HD skin finish, grooming & hairstyling',
    defaultEvents: ['muhurtham'],
    allowSingleEventSwitch: true,
    eventOptions: ['muhurtham', 'reception'],
    standalonePriceInr: 4499,
    pairedWithBridePriceInr: 3999,
    includedServices: ['HD Matte Makeup', 'Hairstyling'],
  },
  {
    id: 'groom-combo',
    name: 'Groom 2-Look Wedding Combo',
    shortTag: '2 Looks',
    subtitle: 'Two-ceremony HD matte grooming & hairstyling for Muhurtham and Reception',
    defaultEvents: ['muhurtham', 'reception'],
    allowSingleEventSwitch: false,
    standalonePriceInr: 7999,
    pairedWithBridePriceInr: 7499,
    includedServices: ['HD Matte Makeup', 'Hairstyling'],
  },
  {
    id: 'groom-party',
    name: 'Groom Engagement & Party Grooming',
    shortTag: 'Pre-Wedding / Party',
    subtitle: 'Light oil-control prep, under-eye brightening & hair setting for Engagement, Sangeet or Party',
    defaultEvents: ['engagement'],
    allowSingleEventSwitch: true,
    eventOptions: ['engagement', 'sangeet', 'party'],
    standalonePriceInr: 2999,
    pairedWithBridePriceInr: 2499,
    includedServices: ['Light Matte Prep', 'Hairstyling'],
  },
];

export const GROOM_SERVICE_BY_ID: Record<GroomServiceId, GroomServiceConfig> =
  GROOM_SERVICES.reduce(
    (acc, svc) => {
      acc[svc.id] = svc;
      return acc;
    },
    {} as Record<GroomServiceId, GroomServiceConfig>
  );

export const GROOM_SERVICE_OPTIONS: GlideSelectOption[] = GROOM_SERVICES.map((s) => ({
  value: s.id,
  label: s.name,
  tag: s.shortTag,
}));

export const GROOM_PRESET_TO_SERVICE_ID: Record<string, GroomServiceId> = {
  'Groom HD Matte Makeover': 'groom-hd',
  'Groom 2-Look Wedding Combo': 'groom-combo',
  'Groom Engagement & Party Grooming': 'groom-party',
};

export const CUSTOM_MAKEOVER_OCCASIONS: CustomOccasionConfig[] = [
  {
    id: 'babyshower',
    name: 'Babyshower Makeover',
    defaultStyling: { makeup: true, hairstyling: true, sareeDraping: true },
    pricing: { makeupInr: 1600, hairstylingInr: 1000, fullBundleInr: 3000 },
  },
  {
    id: 'puberty',
    name: 'Puberty Makeover',
    defaultStyling: { makeup: true, hairstyling: true, sareeDraping: true },
    pricing: { makeupInr: 1600, hairstylingInr: 1000, fullBundleInr: 3000 },
  },
  {
    id: 'custom-party',
    name: 'Party Makeup & Hairstyling',
    defaultStyling: { makeup: true, hairstyling: true, sareeDraping: false },
    pricing: { makeupInr: 1600, hairstylingInr: 1000, fullBundleInr: 3000 },
  },
  {
    id: 'housewarming',
    name: 'Housewarming Ceremony',
    defaultStyling: { makeup: true, hairstyling: true, sareeDraping: false },
    pricing: { makeupInr: 1600, hairstylingInr: 1000, fullBundleInr: 3000 },
  },
];

export const CUSTOM_OCCASION_BY_ID: Record<CustomOccasionId, CustomOccasionConfig> =
  CUSTOM_MAKEOVER_OCCASIONS.reduce(
    (acc, occ) => {
      acc[occ.id] = occ;
      return acc;
    },
    {} as Record<CustomOccasionId, CustomOccasionConfig>
  );

export const SERVICE_BY_ID: Record<ServiceId, ServiceConfig> = BOOKING_SERVICES.reduce(
  (acc, svc) => {
    acc[svc.id] = svc;
    return acc;
  },
  {} as Record<ServiceId, ServiceConfig>
);

export const BRIDE_SERVICES: ServiceConfig[] = BOOKING_SERVICES.filter((s) => s.brideEligible);

export const BRIDE_SERVICE_OPTIONS: GlideSelectOption[] = BRIDE_SERVICES.map((s) => ({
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
 * Ensures any old preset labels cleanly resolve to the new 3-section consultation state.
 */
export const PRESET_TO_SERVICE_ID: Record<string, ServiceId> = {
  'Bridal Muhurtham (Full Package)': 'bridal-muhurtham',
  '2-Look Wedding Combo (Muhurtham + Reception)': 'two-look-combo',
  'Bridal Engagement Makeover': 'bridal-engagement',
  'Engagement Makeover': 'bridal-engagement',
  'Bridal & Engagement Makeup': 'bridal-engagement',
  'Reception & Sangeet Glam': 'reception-sangeet',
  'Saree Draping (Traditional/Modern)': 'saree-draping',
  'Saree Draping (Traditional / Designer)': 'saree-draping',
  'Classic Gujarati Drape & Traditional Styling': 'saree-draping',
  'Party Makeup & Hairstyling': 'party-makeup-hair',
  'Bridal & Party Hairstyling': 'party-makeup-hair',
  'Bridesmaid Looks': 'bridesmaid-makeover',
  'Bridesmaid Makeover': 'bridesmaid-makeover',
  'Party & Bridesmaid Looks': 'bridesmaid-makeover',
  'Bridal Trial Session': 'bridal-trial',
  'Bridal Trial Session (1 hr · Adjustable)': 'bridal-trial',
};

export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
