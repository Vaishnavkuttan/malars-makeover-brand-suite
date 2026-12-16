import {
  BOOKING_ASSUMPTIONS,
  BRIDESMAID_INDIVIDUAL_PRICING,
  BUDGET_PAYMENT_CONFIG,
  CUSTOM_MAKEOVER_OCCASIONS,
  CUSTOM_OCCASION_BY_ID,
  DEFAULT_SLOT_BY_EVENT,
  DRAPE_CATEGORIES,
  EVENT_LABELS,
  GROOM_DHOTI_PLEATING_ADDON_INR,
  GROOM_SERVICE_BY_ID,
  SECTION_LABELS,
  SERVICE_BY_ID,
  TIME_SLOTS,
  formatInr,
  type BookingSectionId,
  type BrideServiceId,
  type BridesmaidEventKey,
  type BridesmaidServiceId,
  type CustomOccasionId,
  type DrapeCategoryId,
  type EventKey,
  type GroomEventKey,
  type GroomServiceId,
  type ServiceId,
  type StylingOptionKey,
  type TimeSlotId,
} from '../config/bookingConfig';

export interface DrapeSelection {
  traditional: number;
  bridalModern: number;
  custom: number;
  customNote: string;
}

export interface EventStylingState {
  makeup: boolean;
  hairstyling: boolean;
  sareeDraping: boolean;
}

export interface PersonEventEntry {
  eventKey: EventKey;
  date: string; // YYYY-MM-DD or ''
  slot: TimeSlotId;
  readyBy: string;
  inheritBrideSchedule: boolean;
  styling: EventStylingState;
  drapes: DrapeSelection;
}

export interface PersonBooking {
  id: string;
  role: 'bride' | 'bridesmaid';
  label: string;
  serviceId: ServiceId;
  events: PersonEventEntry[];
}

export interface CustomGuestAddons {
  makeup: number;
  hairstyling: number;
  sareeDraping: number;
}

export interface CustomOccasionBooking {
  occasionId: CustomOccasionId;
  date: string;
  slot: TimeSlotId;
  readyBy: string;
  styling: EventStylingState;
  drapes: DrapeSelection;
  guestAddons: CustomGuestAddons;
}

export interface GroomEventEntry {
  eventKey: GroomEventKey;
  date: string; // YYYY-MM-DD or ''
  slot: TimeSlotId;
  readyBy: string;
}

export interface GroomBooking {
  serviceId: GroomServiceId;
  dhotiPleating: boolean;
  dhotiCount: number;
  events: GroomEventEntry[];
}

export interface ConsultationState {
  includeBride: boolean;
  bride: PersonBooking;
  includeBridesmaids: boolean;
  bridesmaidCount: number;
  bridesmaids: PersonBooking[];
  includeCustomMakeover: boolean;
  customOccasions: CustomOccasionBooking[];
  includeGroom: boolean;
  groom: GroomBooking;
  clientName: string;
  venueCity: string;
}

export interface SummaryRow {
  rowKey: string;
  sectionId: BookingSectionId;
  sectionLabel: string;
  person: string;
  service: string;
  event: string;
  eventKey: EventKey;
  dateIso: string;
  dateDisplay: string;
  slotLabel: string;
  readyBy: string;
  timeDisplay: string;
  stylingDisplay: string;
  drapeDisplay: string;
  /** Exact service contribution in INR for this row */
  amountInr: number;
  /** Formatted INR display for Step 3 Review table, WhatsApp note & PNG summary */
  amountDisplay: string;
  isPackageIncludedRow?: boolean;
}

export interface CancellationSummary {
  status: 'no_date' | 'cancellable' | 'locked';
  earliestEventDateIso: string | null;
  earliestEventDateDisplay: string | null;
  lastCancellationDateIso: string | null;
  lastCancellationDateDisplay: string | null;
  daysUntil: number | null;
  isLocked: boolean;
  headline: string;
  detail: string;
}

export interface ValidationIssue {
  step: 1 | 2;
  message: string;
}

export interface BookingSummary {
  rows: SummaryRow[];
  venueDisplay: string;
  clientNameDisplay: string;
  actualTotalInr: number;
  advancePercent: number;
  advanceAmountInr: number;
  balanceAmountInr: number;
  hasCustomDrapes: boolean;
  hasSplitReceptionSangeet: boolean;
  actualBudgetDisplay: string;
  advanceDisplay: string;
  balanceDisplay: string;
  totalDisplay: string;
  advanceLineDisplay: string;
  totalNote: string;
  cancellation: CancellationSummary;
  validationIssues: ValidationIssue[];
  isValidForConfirmation: boolean;
}

export function createEmptyDrapes(): DrapeSelection {
  return { traditional: 0, bridalModern: 0, custom: 0, customNote: '' };
}

export function createDefaultActiveDrapes(): DrapeSelection {
  return { traditional: 1, bridalModern: 0, custom: 0, customNote: '' };
}

export function getTotalDrapes(drapes: DrapeSelection): number {
  return drapes.traditional + drapes.bridalModern + drapes.custom;
}

export function isBridesmaidLooksService(serviceId: ServiceId): boolean {
  return (
    serviceId === 'bridesmaid-makeover' ||
    serviceId === 'bridesmaid-only-hair' ||
    serviceId === 'bridesmaid-only-draping' ||
    serviceId === 'bridesmaid-only-makeup'
  );
}

export function createEventEntry(
  serviceId: ServiceId,
  eventKey: EventKey,
  isBridesmaid: boolean
): PersonEventEntry {
  const svc = SERVICE_BY_ID[serviceId];
  const slotDefault = DEFAULT_SLOT_BY_EVENT[eventKey];
  const makeup =
    svc.stylingRules.makeup === 'included_locked' || svc.stylingRules.makeup === 'selected_locked';
  const hairstyling =
    svc.stylingRules.hairstyling === 'included_locked' ||
    svc.stylingRules.hairstyling === 'selected_locked';
  const sareeDraping =
    svc.stylingRules.sareeDraping === 'included_locked' ||
    svc.stylingRules.sareeDraping === 'selected_locked';

  return {
    eventKey,
    date: '',
    slot: slotDefault.slot,
    readyBy: slotDefault.readyBy,
    inheritBrideSchedule: isBridesmaid,
    styling: {
      makeup,
      hairstyling,
      sareeDraping,
    },
    drapes: sareeDraping ? createDefaultActiveDrapes() : createEmptyDrapes(),
  };
}

export function createPersonBooking(
  id: string,
  role: 'bride' | 'bridesmaid',
  label: string,
  serviceId: ServiceId
): PersonBooking {
  const svc = SERVICE_BY_ID[serviceId];
  return {
    id,
    role,
    label,
    serviceId,
    events: svc.defaultEvents.map((ev) => createEventEntry(serviceId, ev, role === 'bridesmaid')),
  };
}

export function createCustomOccasionBooking(occasionId: CustomOccasionId): CustomOccasionBooking {
  const slotDefault = DEFAULT_SLOT_BY_EVENT[occasionId];
  const styling: EventStylingState = { makeup: true, hairstyling: true, sareeDraping: true };
  return {
    occasionId,
    date: '',
    slot: slotDefault.slot,
    readyBy: slotDefault.readyBy,
    styling,
    drapes: createDefaultActiveDrapes(),
    guestAddons: { makeup: 0, hairstyling: 0, sareeDraping: 0 },
  };
}

export function createGroomEventEntry(eventKey: GroomEventKey): GroomEventEntry {
  const slotDefault = DEFAULT_SLOT_BY_EVENT[eventKey];
  return {
    eventKey,
    date: '',
    slot: slotDefault.slot,
    readyBy: slotDefault.readyBy,
  };
}

export function createGroomBooking(
  serviceId: GroomServiceId = 'groom-hd',
  dhotiPleating = false,
  dhotiCount?: number
): GroomBooking {
  const cfg = GROOM_SERVICE_BY_ID[serviceId];
  const resolvedCount =
    typeof dhotiCount === 'number' ? clampInt(dhotiCount, 0, 5) : dhotiPleating ? 1 : 0;
  return {
    serviceId,
    dhotiPleating: resolvedCount > 0,
    dhotiCount: resolvedCount,
    events: cfg.defaultEvents.map((ev) => createGroomEventEntry(ev)),
  };
}

export function createInitialConsultationState(
  initialBrideService: BrideServiceId = 'bridal-muhurtham'
): ConsultationState {
  const safeBrideService: BrideServiceId = SERVICE_BY_ID[initialBrideService]?.brideEligible
    ? initialBrideService
    : 'bridal-muhurtham';
  return {
    includeBride: true,
    bride: createPersonBooking('bride', 'bride', 'Bride', safeBrideService),
    includeBridesmaids: false,
    bridesmaidCount: 1,
    bridesmaids: [],
    includeCustomMakeover: false,
    customOccasions: [],
    includeGroom: false,
    groom: createGroomBooking('groom-hd', false),
    clientName: '',
    venueCity: '',
  };
}

export function setIncludeBride(state: ConsultationState, enabled: boolean): ConsultationState {
  return {
    ...state,
    includeBride: enabled,
  };
}

export function setBrideService(state: ConsultationState, serviceId: ServiceId): ConsultationState {
  if (!SERVICE_BY_ID[serviceId]?.brideEligible) return state;
  return {
    ...state,
    includeBride: true,
    bride: createPersonBooking('bride', 'bride', 'Bride', serviceId),
  };
}

export function setIncludeBridesmaids(
  state: ConsultationState,
  enabled: boolean,
  defaultService: BridesmaidServiceId = 'bridesmaid-makeover'
): ConsultationState {
  if (!enabled) {
    return {
      ...state,
      includeBridesmaids: false,
      bridesmaids: [],
    };
  }
  const count = clampInt(
    state.bridesmaidCount,
    BOOKING_ASSUMPTIONS.minBridesmaids,
    BOOKING_ASSUMPTIONS.maxBridesmaids
  );
  const existing = state.bridesmaids.slice(0, count);
  while (existing.length < count) {
    const idx = existing.length + 1;
    existing.push(
      createPersonBooking(`bridesmaid-${idx}`, 'bridesmaid', `Bridesmaid ${idx}`, defaultService)
    );
  }
  return {
    ...state,
    includeBridesmaids: true,
    bridesmaidCount: count,
    bridesmaids: existing,
  };
}

export function setBridesmaidCount(state: ConsultationState, nextCount: number): ConsultationState {
  const count = clampInt(
    nextCount,
    BOOKING_ASSUMPTIONS.minBridesmaids,
    BOOKING_ASSUMPTIONS.maxBridesmaids
  );
  if (!state.includeBridesmaids) {
    return { ...state, bridesmaidCount: count };
  }
  const nextList = state.bridesmaids.slice(0, count);
  while (nextList.length < count) {
    const idx = nextList.length + 1;
    nextList.push(
      createPersonBooking(
        `bridesmaid-${idx}`,
        'bridesmaid',
        `Bridesmaid ${idx}`,
        'bridesmaid-makeover'
      )
    );
  }
  return {
    ...state,
    bridesmaidCount: count,
    bridesmaids: nextList,
  };
}

export function setBridesmaidService(
  state: ConsultationState,
  bridesmaidIndex: number,
  serviceId: ServiceId
): ConsultationState {
  if (!SERVICE_BY_ID[serviceId]?.bridesmaidEligible) return state;
  const next = state.bridesmaids.map((bm, idx) =>
    idx === bridesmaidIndex
      ? createPersonBooking(bm.id, 'bridesmaid', bm.label, serviceId)
      : bm
  );
  return { ...state, bridesmaids: next };
}

export function toggleBridesmaidEvent(
  state: ConsultationState,
  bridesmaidIndex: number,
  eventKey: BridesmaidEventKey
): ConsultationState {
  const next = state.bridesmaids.map((bm, idx) => {
    if (idx !== bridesmaidIndex || !SERVICE_BY_ID[bm.serviceId]?.allowMultipleEvents) return bm;
    const exists = bm.events.some((e) => e.eventKey === eventKey);
    let nextEvents: PersonEventEntry[];
    if (exists) {
      if (bm.events.length <= 1) return bm;
      nextEvents = bm.events.filter((e) => e.eventKey !== eventKey);
    } else {
      const order: BridesmaidEventKey[] = ['muhurtham', 'reception', 'sangeet'];
      nextEvents = [...bm.events, createEventEntry(bm.serviceId, eventKey, true)].sort(
        (a, b) =>
          order.indexOf(a.eventKey as BridesmaidEventKey) -
          order.indexOf(b.eventKey as BridesmaidEventKey)
      );
    }
    return { ...bm, events: nextEvents };
  });
  return { ...state, bridesmaids: next };
}

export function setIncludeCustomMakeover(
  state: ConsultationState,
  enabled: boolean
): ConsultationState {
  if (!enabled) {
    return {
      ...state,
      includeCustomMakeover: false,
      customOccasions: [],
    };
  }
  const nextOccasions =
    state.customOccasions.length > 0
      ? state.customOccasions
      : [createCustomOccasionBooking('babyshower')];
  return {
    ...state,
    includeCustomMakeover: nextOccasions.length > 0,
    customOccasions: nextOccasions,
  };
}

export function toggleCustomOccasion(
  state: ConsultationState,
  occasionId: CustomOccasionId
): ConsultationState {
  const exists = state.customOccasions.some((o) => o.occasionId === occasionId);
  let nextOccasions: CustomOccasionBooking[];
  if (exists) {
    nextOccasions = state.customOccasions.filter((o) => o.occasionId !== occasionId);
  } else {
    const order = CUSTOM_MAKEOVER_OCCASIONS.map((c) => c.id);
    nextOccasions = [...state.customOccasions, createCustomOccasionBooking(occasionId)].sort(
      (a, b) => order.indexOf(a.occasionId) - order.indexOf(b.occasionId)
    );
  }
  return {
    ...state,
    includeCustomMakeover: nextOccasions.length > 0,
    customOccasions: nextOccasions,
  };
}

export function setCustomOccasionAddonQty(
  state: ConsultationState,
  occasionId: CustomOccasionId,
  key: StylingOptionKey,
  qty: number
): ConsultationState {
  const nextQty = Number.isFinite(qty) ? clampInt(qty, 0, 10) : 0;
  return {
    ...state,
    customOccasions: state.customOccasions.map((o) =>
      o.occasionId === occasionId
        ? {
            ...o,
            guestAddons: {
              ...(o.guestAddons ?? { makeup: 0, hairstyling: 0, sareeDraping: 0 }),
              [key]: nextQty,
            },
          }
        : o
    ),
  };
}

export function updateCustomOccasion(
  state: ConsultationState,
  occasionId: CustomOccasionId,
  updater: (entry: CustomOccasionBooking) => CustomOccasionBooking
): ConsultationState {
  return {
    ...state,
    customOccasions: state.customOccasions.map((o) =>
      o.occasionId === occasionId ? updater(o) : o
    ),
  };
}

export function toggleCustomOccasionStyling(
  entry: CustomOccasionBooking,
  option: StylingOptionKey,
  checked: boolean
): CustomOccasionBooking {
  const nextStyling: EventStylingState = {
    ...entry.styling,
    [option]: checked,
  };
  let nextDrapes = entry.drapes;
  if (option === 'sareeDraping') {
    nextDrapes = checked ? createDefaultActiveDrapes() : createEmptyDrapes();
  }
  return {
    ...entry,
    styling: nextStyling,
    drapes: nextDrapes,
  };
}

export function setIncludeGroom(state: ConsultationState, enabled: boolean): ConsultationState {
  return {
    ...state,
    includeGroom: enabled,
  };
}

export function setGroomService(
  state: ConsultationState,
  serviceId: GroomServiceId
): ConsultationState {
  const cfg = GROOM_SERVICE_BY_ID[serviceId];
  if (!cfg) return state;
  const prevByKey = new Map(state.groom.events.map((e) => [e.eventKey, e]));
  const nextEvents = cfg.defaultEvents.map(
    (ev) => prevByKey.get(ev) ?? createGroomEventEntry(ev)
  );
  return {
    ...state,
    includeGroom: true,
    groom: {
      ...state.groom,
      serviceId,
      events: nextEvents,
    },
  };
}

export function setGroomSingleEvent(
  state: ConsultationState,
  eventKey: GroomEventKey
): ConsultationState {
  const cfg = GROOM_SERVICE_BY_ID[state.groom.serviceId];
  if (!cfg?.allowSingleEventSwitch) return state;
  const existing = state.groom.events.find((e) => e.eventKey === eventKey);
  return {
    ...state,
    groom: {
      ...state.groom,
      events: [existing ?? createGroomEventEntry(eventKey)],
    },
  };
}

export function setGroomDhotiPleating(
  state: ConsultationState,
  enabled: boolean
): ConsultationState {
  const nextCount = enabled ? Math.max(1, state.groom.dhotiCount ?? 0) : 0;
  return {
    ...state,
    groom: {
      ...state.groom,
      dhotiPleating: enabled,
      dhotiCount: nextCount,
    },
  };
}

export function setGroomDhotiCount(
  state: ConsultationState,
  count: number
): ConsultationState {
  const clamped = Number.isFinite(count) ? clampInt(count, 0, 5) : 0;
  return {
    ...state,
    groom: {
      ...state.groom,
      dhotiCount: clamped,
      dhotiPleating: clamped > 0,
    },
  };
}

export function updateGroomEvent(
  state: ConsultationState,
  eventKey: GroomEventKey,
  updater: (entry: GroomEventEntry) => GroomEventEntry
): ConsultationState {
  return {
    ...state,
    groom: {
      ...state.groom,
      events: state.groom.events.map((e) => (e.eventKey === eventKey ? updater(e) : e)),
    },
  };
}

export function getGroomBasePriceInr(
  serviceId: GroomServiceId,
  pairedWithBride: boolean
): number {
  const cfg = GROOM_SERVICE_BY_ID[serviceId];
  return pairedWithBride ? cfg.pairedWithBridePriceInr : cfg.standalonePriceInr;
}

export function updatePersonEvent(
  state: ConsultationState,
  personId: string,
  eventKey: EventKey,
  updater: (entry: PersonEventEntry, person: PersonBooking) => PersonEventEntry
): ConsultationState {
  if (state.bride.id === personId) {
    return {
      ...state,
      bride: {
        ...state.bride,
        events: state.bride.events.map((e) =>
          e.eventKey === eventKey ? updater(e, state.bride) : e
        ),
      },
    };
  }
  return {
    ...state,
    bridesmaids: state.bridesmaids.map((bm) =>
      bm.id === personId
        ? {
            ...bm,
            events: bm.events.map((e) => (e.eventKey === eventKey ? updater(e, bm) : e)),
          }
        : bm
    ),
  };
}

export function toggleEventStyling(
  entry: PersonEventEntry,
  serviceId: ServiceId,
  option: StylingOptionKey,
  checked: boolean
): PersonEventEntry {
  const rule = SERVICE_BY_ID[serviceId].stylingRules[option];
  if (rule !== 'optional') return entry;

  const nextStyling: EventStylingState = {
    ...entry.styling,
    [option]: checked,
  };

  let nextDrapes = entry.drapes;
  if (option === 'sareeDraping') {
    nextDrapes = checked ? createDefaultActiveDrapes() : createEmptyDrapes();
  }

  return {
    ...entry,
    styling: nextStyling,
    drapes: nextDrapes,
  };
}

export function updateDrapeCategoryQty(
  drapes: DrapeSelection,
  categoryId: DrapeCategoryId,
  rawQty: number
): DrapeSelection {
  if (!Number.isFinite(rawQty)) return drapes;
  const sanitized = Math.max(0, Math.floor(rawQty));
  const otherTotal = getTotalDrapes(drapes) - drapes[categoryId];
  const maxForCat = Math.max(0, BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent - otherTotal);
  const minForCat = otherTotal === 0 ? BOOKING_ASSUMPTIONS.minSareeQtyPerEvent : 0;
  const nextQty = clampInt(sanitized, minForCat, maxForCat);

  const next: DrapeSelection = {
    ...drapes,
    [categoryId]: nextQty,
  };
  if (categoryId === 'custom' && nextQty === 0) {
    next.customNote = '';
  }
  return next;
}

export function clampInt(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Math.floor(value)));
}

export function getBrideEventForKey(
  bride: PersonBooking,
  includeBride: boolean,
  eventKey: EventKey
): PersonEventEntry | undefined {
  if (!includeBride) return undefined;
  return bride.events.find((e) => e.eventKey === eventKey);
}

export function resolveEventSchedule(
  person: PersonBooking,
  entry: PersonEventEntry,
  bride: PersonBooking,
  includeBride: boolean
): { date: string; slot: TimeSlotId; readyBy: string; inherited: boolean } {
  if (person.role === 'bridesmaid' && entry.inheritBrideSchedule) {
    const brideMatch = getBrideEventForKey(bride, includeBride, entry.eventKey);
    if (brideMatch) {
      return {
        date: brideMatch.date,
        slot: brideMatch.slot,
        readyBy: brideMatch.readyBy,
        inherited: true,
      };
    }
  }
  return {
    date: entry.date,
    slot: entry.slot,
    readyBy: entry.readyBy,
    inherited: false,
  };
}

/**
 * Check if Bride's Reception & Sangeet Glam has both events on the same date
 * (or neither dated yet -> treated as combined 1-drape allowance until split across dates).
 */
export function isReceptionSangeetSameDate(bride: PersonBooking, includeBride: boolean): boolean {
  if (!includeBride || bride.serviceId !== 'reception-sangeet') return false;
  const rec = bride.events.find((e) => e.eventKey === 'reception');
  const san = bride.events.find((e) => e.eventKey === 'sangeet');
  if (!rec || !san) return true;
  if (!rec.date && !san.date) return true;
  if (rec.date && san.date && rec.date === san.date) return true;
  if (!rec.date || !san.date) return true;
  return false;
}

/**
 * Asia/Kolkata (IST) calendar helpers — immune to browser timezone differences.
 */
export function getTodayIstIso(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BOOKING_ASSUMPTIONS.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

function parseIsoToUtcMs(iso: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function diffCalendarDays(fromIso: string, toIso: string): number | null {
  const a = parseIsoToUtcMs(fromIso);
  const b = parseIsoToUtcMs(toIso);
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86_400_000);
}

export function addCalendarDays(iso: string, deltaDays: number): string {
  const ms = parseIsoToUtcMs(iso);
  if (ms === null) return iso;
  const dt = new Date(ms + deltaDays * 86_400_000);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatCalendarDate(iso: string): string {
  const ms = parseIsoToUtcMs(iso);
  if (ms === null) return 'Not selected';
  const dt = new Date(ms);
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function evaluateCancellationPolicy(
  eventDateIsos: string[],
  todayIst: string = getTodayIstIso()
): CancellationSummary {
  const validDates = eventDateIsos.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  if (validDates.length === 0) {
    return {
      status: 'no_date',
      earliestEventDateIso: null,
      earliestEventDateDisplay: null,
      lastCancellationDateIso: null,
      lastCancellationDateDisplay: null,
      daysUntil: null,
      isLocked: false,
      headline: '7-day cancellation policy applies',
      detail:
        'Cancellations are allowed up to and including 7 days before the earliest event date, and not after (6 days or fewer is locked, India time). Select your event date(s) to see the exact cutoff date.',
    };
  }

  const earliest = validDates[0];
  const earliestDisplay = formatCalendarDate(earliest);
  const daysUntil = diffCalendarDays(todayIst, earliest) ?? 0;
  // Cutoff: allowed up to and including 7 days before event; locked when fewer than 7 days remain
  const lastCancelIso = addCalendarDays(earliest, -BOOKING_ASSUMPTIONS.cancellationCutoffDays);
  const lastCancelDisplay = formatCalendarDate(lastCancelIso);
  const isLocked = daysUntil < BOOKING_ASSUMPTIONS.cancellationCutoffDays;

  if (isLocked) {
    const timingDesc =
      daysUntil < 0
        ? 'in the past'
        : daysUntil === 0
          ? 'today'
          : daysUntil === 1
            ? '1 day away'
            : `${daysUntil} days away`;
    return {
      status: 'locked',
      earliestEventDateIso: earliest,
      earliestEventDateDisplay: earliestDisplay,
      lastCancellationDateIso: lastCancelIso,
      lastCancellationDateDisplay: lastCancelDisplay,
      daysUntil,
      isLocked: true,
      headline: 'Non-cancellable once confirmed',
      detail: `Your earliest event (${earliestDisplay}) is ${timingDesc} — fewer than 7 days away (last cancellation date was ${lastCancelDisplay}, IST). This booking cannot be cancelled once confirmed.`,
    };
  }

  return {
    status: 'cancellable',
    earliestEventDateIso: earliest,
    earliestEventDateDisplay: earliestDisplay,
    lastCancellationDateIso: lastCancelIso,
    lastCancellationDateDisplay: lastCancelDisplay,
    daysUntil,
    isLocked: false,
    headline: `Last cancellation date: ${lastCancelDisplay}`,
    detail: `Free cancellation up to and including ${lastCancelDisplay} (IST) — 7 days before your earliest event (${earliestDisplay}). Fewer than 7 days before the event, the booking is locked and non-cancellable.`,
  };
}

export function formatDrapeSelection(drapes: DrapeSelection): string {
  const parts: string[] = [];
  for (const cat of DRAPE_CATEGORIES) {
    const qty = drapes[cat.id];
    if (qty > 0) {
      const cleanNote = drapes.customNote.replace(/\s+/g, ' ').trim();
      if (cat.id === 'custom' && cleanNote) {
        parts.push(`${cat.label} × ${qty} (${cleanNote})`);
      } else {
        parts.push(`${cat.label} × ${qty}`);
      }
    }
  }
  return parts.length > 0 ? parts.join(', ') : 'None';
}

export function formatStylingSelection(styling: EventStylingState): string {
  const chosen: string[] = [];
  if (styling.makeup) chosen.push('Makeup');
  if (styling.hairstyling) chosen.push('Hairstyle');
  if (styling.sareeDraping) chosen.push('Saree Draping');
  return chosen.length > 0 ? chosen.join(', ') : 'None selected';
}

export function calculateDrapeCostInr(
  drapes: DrapeSelection,
  mode: 'standalone' | 'extra_or_bridesmaid',
  includedCount: number
): number {
  const unitPrices: number[] = [];
  for (const cat of DRAPE_CATEGORIES) {
    const qty = drapes[cat.id];
    const rate = mode === 'standalone' ? cat.standalonePriceInr : cat.extraSareePriceInr;
    for (let i = 0; i < qty; i += 1) {
      unitPrices.push(rate);
    }
  }
  unitPrices.sort((a, b) => a - b);
  const chargeable = unitPrices.slice(Math.max(0, includedCount));
  return chargeable.reduce((sum, val) => sum + val, 0);
}

export function computeConfirmationSplit(actualTotalInr: number): {
  advancePercent: number;
  advanceInr: number;
  balanceInr: number;
} {
  const advancePercent = BUDGET_PAYMENT_CONFIG.confirmationAdvancePercent;
  if (actualTotalInr <= 0) {
    return { advancePercent, advanceInr: 0, balanceInr: 0 };
  }
  const advanceInr = Math.round((actualTotalInr * advancePercent) / 100);
  const balanceInr = actualTotalInr - advanceInr;
  return { advancePercent, advanceInr, balanceInr };
}

function formatRowAmount(amountInr: number, isPackageIncludedRow: boolean): string {
  if (isPackageIncludedRow) {
    return amountInr > 0 ? `+${formatInr(amountInr)} extra` : 'Included';
  }
  return amountInr > 0 ? formatInr(amountInr) : '—';
}

export function buildBookingSummary(
  state: ConsultationState,
  todayIst: string = getTodayIstIso()
): BookingSummary {
  const rows: SummaryRow[] = [];
  const validationIssues: ValidationIssue[] = [];
  const allDates: string[] = [];
  let silentTotalInr = 0;
  let hasCustomDrapes = false;

  const activeBride = state.includeBride ? state.bride : null;
  const activeBridesmaids = state.includeBridesmaids ? state.bridesmaids : [];
  const activeCustom = state.includeCustomMakeover ? state.customOccasions : [];
  const activeGroom = state.includeGroom ? state.groom : null;

  const totalSelectedServices =
    (activeBride ? 1 : 0) +
    activeBridesmaids.length +
    activeCustom.length +
    (activeGroom ? 1 : 0);

  if (totalSelectedServices === 0) {
    validationIssues.push({
      step: 1,
      message:
        'Select at least one service overall (Bride, Groom, Bridesmaid, or Custom Makeover).',
    });
  } else if (state.includeCustomMakeover && activeCustom.length === 0) {
    validationIssues.push({
      step: 1,
      message: 'Custom Makeover: Select at least one occasion or switch Custom Makeover off.',
    });
  }

  const sameDateRecSangeet = isReceptionSangeetSameDate(state.bride, state.includeBride);
  const hasSplitReceptionSangeet =
    state.includeBride && state.bride.serviceId === 'reception-sangeet' && !sameDateRecSangeet;

  const people: PersonBooking[] = [...(activeBride ? [activeBride] : []), ...activeBridesmaids];

  for (const person of people) {
    const svc = SERVICE_BY_ID[person.serviceId];
    const sectionId: BookingSectionId = person.role === 'bride' ? 'bride' : 'bridesmaid';

    person.events.forEach((entry, eventIdx) => {
      const schedule = resolveEventSchedule(person, entry, state.bride, state.includeBride);
      if (schedule.date) {
        allDates.push(schedule.date);
        const days = diffCalendarDays(todayIst, schedule.date);
        if (days !== null && days < 0) {
          validationIssues.push({
            step: 2,
            message: `${person.label} (${EVENT_LABELS[entry.eventKey]}): Event date cannot be in the past.`,
          });
        }
      }

      const isSharedSangeetRow =
        person.role === 'bride' &&
        person.serviceId === 'reception-sangeet' &&
        sameDateRecSangeet &&
        entry.eventKey === 'sangeet';

      const effectiveDrapes = isSharedSangeetRow ? createEmptyDrapes() : entry.drapes;
      const totalDrapeQty = getTotalDrapes(effectiveDrapes);
      if (entry.styling.sareeDraping && !isSharedSangeetRow && effectiveDrapes.custom > 0) {
        hasCustomDrapes = true;
      }

      if (entry.styling.sareeDraping && !isSharedSangeetRow) {
        if (
          totalDrapeQty < BOOKING_ASSUMPTIONS.minSareeQtyPerEvent ||
          totalDrapeQty > BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent
        ) {
          validationIssues.push({
            step: 1,
            message: `${person.label} (${EVENT_LABELS[entry.eventKey]}): Saree quantity must be between ${BOOKING_ASSUMPTIONS.minSareeQtyPerEvent} and ${BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent}.`,
          });
        }
      }

      // Silent internal estimate calculation
      let rowEstimateInr = 0;
      let isPackageIncludedRow = false;

      if (svc.isFullPackage && svc.basePriceInr !== null) {
        const includedDrapes = isSharedSangeetRow ? 0 : 1;
        const extraDrapeCharge = isSharedSangeetRow
          ? 0
          : calculateDrapeCostInr(effectiveDrapes, 'extra_or_bridesmaid', includedDrapes);

        if (eventIdx === 0) {
          rowEstimateInr = svc.basePriceInr + extraDrapeCharge;
        } else if (
          person.role === 'bride' &&
          person.serviceId === 'reception-sangeet' &&
          !sameDateRecSangeet &&
          svc.splitDateAddonInr
        ) {
          rowEstimateInr = svc.splitDateAddonInr + extraDrapeCharge;
        } else {
          isPackageIncludedRow = true;
          rowEstimateInr = extraDrapeCharge;
        }
      } else if (person.serviceId === 'bridal-trial' && svc.basePriceInr !== null) {
        rowEstimateInr = svc.basePriceInr;
      } else if (person.serviceId === 'party-makeup-hair' && svc.basePriceInr !== null) {
        rowEstimateInr = svc.basePriceInr;
      } else if (person.serviceId === 'saree-draping') {
        rowEstimateInr = calculateDrapeCostInr(effectiveDrapes, 'standalone', 0);
      } else if (isBridesmaidLooksService(person.serviceId)) {
        const allThree =
          entry.styling.makeup && entry.styling.hairstyling && entry.styling.sareeDraping;
        if (allThree && svc.fullBundlePriceInr) {
          const extraDrapeCharge = calculateDrapeCostInr(
            effectiveDrapes,
            'extra_or_bridesmaid',
            1
          );
          rowEstimateInr = svc.fullBundlePriceInr + extraDrapeCharge;
        } else {
          let partial = 0;
          if (entry.styling.makeup) partial += BRIDESMAID_INDIVIDUAL_PRICING.makeup;
          if (entry.styling.hairstyling) partial += BRIDESMAID_INDIVIDUAL_PRICING.hairstyling;
          if (entry.styling.sareeDraping) {
            partial += calculateDrapeCostInr(effectiveDrapes, 'extra_or_bridesmaid', 0);
          }
          rowEstimateInr = partial;
        }
      }

      silentTotalInr += rowEstimateInr;

      const drapeDisplay = !entry.styling.sareeDraping
        ? '—'
        : isSharedSangeetRow
          ? 'Included with Reception (same date)'
          : formatDrapeSelection(effectiveDrapes);

      const slotCfg = TIME_SLOTS[schedule.slot];
      rows.push({
        rowKey: `${person.id}-${entry.eventKey}`,
        sectionId,
        sectionLabel: SECTION_LABELS[sectionId],
        person: person.label,
        service: svc.name,
        event: EVENT_LABELS[entry.eventKey],
        eventKey: entry.eventKey,
        dateIso: schedule.date,
        dateDisplay: schedule.date ? formatCalendarDate(schedule.date) : 'Date not chosen',
        slotLabel: slotCfg.label,
        readyBy: schedule.readyBy,
        timeDisplay: `${slotCfg.label} · Ready by ${schedule.readyBy}`,
        stylingDisplay: formatStylingSelection(entry.styling),
        drapeDisplay,
        amountInr: rowEstimateInr,
        amountDisplay: formatRowAmount(rowEstimateInr, isPackageIncludedRow),
        isPackageIncludedRow,
      });
    });
  }

  // Custom Makeover occasions
  for (const entry of activeCustom) {
    const cfg = CUSTOM_OCCASION_BY_ID[entry.occasionId];
    if (entry.date) {
      allDates.push(entry.date);
      const days = diffCalendarDays(todayIst, entry.date);
      if (days !== null && days < 0) {
        validationIssues.push({
          step: 2,
          message: `Custom Makeover (${cfg.name}): Event date cannot be in the past.`,
        });
      }
    }

    const selectedToggleCount =
      (entry.styling.makeup ? 1 : 0) +
      (entry.styling.hairstyling ? 1 : 0) +
      (entry.styling.sareeDraping ? 1 : 0);

    if (selectedToggleCount === 0) {
      validationIssues.push({
        step: 1,
        message: `Custom Makeover (${cfg.name}): Select at least one option (Makeup, Hairstyle, or Saree Draping).`,
      });
    }

    const totalDrapeQty = getTotalDrapes(entry.drapes);
    if (entry.styling.sareeDraping) {
      if (entry.drapes.custom > 0) {
        hasCustomDrapes = true;
      }
      if (
        totalDrapeQty < BOOKING_ASSUMPTIONS.minSareeQtyPerEvent ||
        totalDrapeQty > BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent
      ) {
        validationIssues.push({
          step: 1,
          message: `Custom Makeover (${cfg.name}): Saree quantity must be between ${BOOKING_ASSUMPTIONS.minSareeQtyPerEvent} and ${BOOKING_ASSUMPTIONS.maxSareeQtyPerEvent}.`,
        });
      }
    }

    // Silent Custom Makeover pricing using existing website rates (editable per-occasion in bookingConfig.ts)
    let rowEstimateInr = 0;
    const allThree =
      entry.styling.makeup && entry.styling.hairstyling && entry.styling.sareeDraping;
    if (allThree) {
      const extraDrapeCharge = calculateDrapeCostInr(entry.drapes, 'extra_or_bridesmaid', 1);
      rowEstimateInr = cfg.pricing.fullBundleInr + extraDrapeCharge;
    } else if (!entry.styling.makeup && !entry.styling.hairstyling && entry.styling.sareeDraping) {
      // Saree Draping only -> standalone saree rates (₹1,000 / ₹1,200 / ₹1,500 per saree)
      rowEstimateInr = calculateDrapeCostInr(entry.drapes, 'standalone', 0);
    } else {
      let partial = 0;
      if (entry.styling.makeup) partial += cfg.pricing.makeupInr;
      if (entry.styling.hairstyling) partial += cfg.pricing.hairstylingInr;
      if (entry.styling.sareeDraping) {
        partial += calculateDrapeCostInr(entry.drapes, 'extra_or_bridesmaid', 0);
      }
      rowEstimateInr = partial;
    }

    const addons = entry.guestAddons ?? { makeup: 0, hairstyling: 0, sareeDraping: 0 };
    const addonTotalInr =
      addons.makeup * cfg.pricing.makeupInr +
      addons.hairstyling * cfg.pricing.hairstylingInr +
      addons.sareeDraping * 800;
    rowEstimateInr += addonTotalInr;

    const addonParts: string[] = [];
    if (addons.makeup > 0) addonParts.push(`${addons.makeup} Makeup`);
    if (addons.hairstyling > 0) addonParts.push(`${addons.hairstyling} Hair`);
    if (addons.sareeDraping > 0) addonParts.push(`${addons.sareeDraping} Drape`);
    const baseLabel = allThree
      ? 'Base: Makeup, Hairstyle, Saree Drape'
      : `Base: ${formatStylingSelection(entry.styling)}`;
    const customStylingDisplay =
      addonParts.length > 0 ? `${baseLabel} · Add-Ons: ${addonParts.join(', ')}` : baseLabel;
    const baseDrapeDisplay = entry.styling.sareeDraping ? formatDrapeSelection(entry.drapes) : '—';
    const customDrapeDisplay =
      addons.sareeDraping > 0
        ? baseDrapeDisplay === '—'
          ? `Add-On Drape × ${addons.sareeDraping}`
          : `${baseDrapeDisplay} + ${addons.sareeDraping} Add-On`
        : baseDrapeDisplay;

    silentTotalInr += rowEstimateInr;
    const slotCfg = TIME_SLOTS[entry.slot];
    rows.push({
      rowKey: `custom-${entry.occasionId}`,
      sectionId: 'custom',
      sectionLabel: SECTION_LABELS.custom,
      person: 'Client',
      service: 'Custom Makeover',
      event: cfg.name,
      eventKey: entry.occasionId,
      dateIso: entry.date,
      dateDisplay: entry.date ? formatCalendarDate(entry.date) : 'Date not chosen',
      slotLabel: slotCfg.label,
      readyBy: entry.readyBy,
      timeDisplay: `${slotCfg.label} · Ready by ${entry.readyBy}`,
      stylingDisplay: customStylingDisplay,
      drapeDisplay: customDrapeDisplay,
      amountInr: rowEstimateInr,
      amountDisplay: formatRowAmount(rowEstimateInr, false),
    });
  }

  // Groom Makeover
  if (activeGroom) {
    const groomCfg = GROOM_SERVICE_BY_ID[activeGroom.serviceId];
    const baseInr = getGroomBasePriceInr(activeGroom.serviceId, state.includeBride);
    const dhotiCount = activeGroom.dhotiCount ?? (activeGroom.dhotiPleating ? 1 : 0);
    const dhotiAddonPerEventInr = GROOM_DHOTI_PLEATING_ADDON_INR * dhotiCount;
    const baseStyling = groomCfg.includedServices.join(', ');
    const groomingLabel =
      dhotiCount > 0
        ? `${baseStyling}, Dhoti/Veshti & Angavastram Pleating${dhotiCount > 1 ? ` × ${dhotiCount}` : ''}`
        : baseStyling;

    activeGroom.events.forEach((entry, eventIdx) => {
      if (entry.date) {
        allDates.push(entry.date);
        const days = diffCalendarDays(todayIst, entry.date);
        if (days !== null && days < 0) {
          validationIssues.push({
            step: 2,
            message: `Groom (${EVENT_LABELS[entry.eventKey]}): Event date cannot be in the past.`,
          });
        }
      }

      const isPackageIncludedRow =
        activeGroom.serviceId === 'groom-combo' && eventIdx > 0;
      const rowEstimateInr = isPackageIncludedRow
        ? dhotiAddonPerEventInr
        : baseInr + dhotiAddonPerEventInr;

      silentTotalInr += rowEstimateInr;
      const slotCfg = TIME_SLOTS[entry.slot];
      rows.push({
        rowKey: `groom-${entry.eventKey}`,
        sectionId: 'groom',
        sectionLabel: SECTION_LABELS.groom,
        person: 'Groom',
        service: groomCfg.name,
        event: EVENT_LABELS[entry.eventKey],
        eventKey: entry.eventKey,
        dateIso: entry.date,
        dateDisplay: entry.date ? formatCalendarDate(entry.date) : 'Date not chosen',
        slotLabel: slotCfg.label,
        readyBy: entry.readyBy,
        timeDisplay: `${slotCfg.label} · Ready by ${entry.readyBy}`,
        stylingDisplay: groomingLabel,
        drapeDisplay: '—',
        amountInr: rowEstimateInr,
        amountDisplay: formatRowAmount(rowEstimateInr, isPackageIncludedRow),
        isPackageIncludedRow,
      });
    });
  }

  const actualTotalInr = silentTotalInr;
  const { advancePercent, advanceInr, balanceInr } = computeConfirmationSplit(actualTotalInr);
  let actualBudgetDisplay: string;
  let advanceDisplay: string;
  let balanceDisplay: string;
  let totalDisplay: string;
  let advanceLineDisplay: string;
  let totalNote: string;

  if (actualTotalInr > 0) {
    actualBudgetDisplay = formatInr(actualTotalInr);
    advanceDisplay = formatInr(advanceInr);
    balanceDisplay = formatInr(balanceInr);
    totalDisplay = `Actual Budget: ${actualBudgetDisplay}`;
    advanceLineDisplay = `${advancePercent}% Advance to Confirm: ${advanceDisplay} · Balance (${100 - advancePercent}%): ${balanceDisplay}`;
    const noteParts: string[] = [
      `Consultation enquiry only — no online payment is taken on this webpage. To confirm your order and lock your date after WhatsApp consultation, a ${advancePercent}% booking advance (${advanceDisplay}) is required.`,
    ];
    if (hasSplitReceptionSangeet) {
      noteParts.push(
        'Includes two separate event sessions for Reception and Sangeet on different dates.'
      );
    }
    if (hasCustomDrapes) {
      noteParts.push(
        'Travel/outstation conveyance and custom drape detailing are confirmed separately on WhatsApp.'
      );
    } else {
      noteParts.push(
        'Travel/outstation conveyance, if applicable, is confirmed separately on WhatsApp.'
      );
    }
    totalNote = noteParts.join(' ');
  } else {
    actualBudgetDisplay = 'Pending selection';
    advanceDisplay = '—';
    balanceDisplay = '—';
    totalDisplay = 'Actual Budget: Pending selection';
    advanceLineDisplay = `${advancePercent}% booking advance applies upon order confirmation`;
    totalNote =
      'Select at least one service and styling option to calculate your exact actual budget and 30% booking confirmation advance.';
  }

  const cancellation = evaluateCancellationPolicy(allDates, todayIst);

  return {
    rows,
    venueDisplay: state.venueCity.replace(/\s+/g, ' ').trim() || 'Not specified yet',
    clientNameDisplay: state.clientName.replace(/\s+/g, ' ').trim() || 'Not provided',
    actualTotalInr,
    advancePercent,
    advanceAmountInr: advanceInr,
    balanceAmountInr: balanceInr,
    hasCustomDrapes,
    hasSplitReceptionSangeet,
    actualBudgetDisplay,
    advanceDisplay,
    balanceDisplay,
    totalDisplay,
    advanceLineDisplay,
    totalNote,
    cancellation,
    validationIssues,
    isValidForConfirmation: validationIssues.length === 0,
  };
}

export interface WhatsAppEventBlock {
  eventTitle: string;
  fields: { label: string; value: string }[];
}

export interface WhatsAppPersonBlock {
  heading: string;
  events: WhatsAppEventBlock[];
}

export interface WhatsAppSectionBlock {
  sectionId: BookingSectionId;
  sectionTitle: string;
  groups: WhatsAppPersonBlock[];
}

export interface WhatsAppNoteModel {
  clientDetails: { label: string; value: string }[];
  sectionBlocks: WhatsAppSectionBlock[];
  budgetHeadline: string;
  advanceHeadline: string;
  balanceHeadline: string;
  advancePercent: number;
  budgetNote: string;
  policyHeadline: string;
  policyNote: string;
  closingLine: string;
}

/**
 * Single structured model powering BOTH the on-screen WhatsApp Note Preview card
 * and the plain-text WhatsApp message, grouped by Section -> Person -> Occasion.
 */
export function buildWhatsAppNoteModel(summary: BookingSummary): WhatsAppNoteModel {
  const clientDetails: { label: string; value: string }[] = [];
  if (summary.clientNameDisplay !== 'Not provided') {
    clientDetails.push({ label: 'Name', value: summary.clientNameDisplay });
  }
  clientDetails.push({ label: 'Venue / City', value: summary.venueDisplay });

  const sectionOrder: BookingSectionId[] = ['bride', 'groom', 'bridesmaid', 'custom'];
  const sectionBlocks: WhatsAppSectionBlock[] = [];

  for (const secId of sectionOrder) {
    const secRows = summary.rows.filter((r) => r.sectionId === secId);
    if (secRows.length === 0) continue;

    const grouped: { person: string; service: string; rows: SummaryRow[] }[] = [];
    for (const row of secRows) {
      const existing = grouped.find((g) => g.person === row.person && g.service === row.service);
      if (existing) {
        existing.rows.push(row);
      } else {
        grouped.push({ person: row.person, service: row.service, rows: [row] });
      }
    }

    const groups: WhatsAppPersonBlock[] = grouped.map((group, gIdx) => ({
      heading:
        secId === 'custom'
          ? 'Selected Custom Occasions'
          : secId === 'bridesmaid'
            ? `${gIdx + 1}. ${group.person.toUpperCase()} · ${group.service}`
            : `${group.person.toUpperCase()} · ${group.service}`,
      events: group.rows.map((row) => {
        const fields: { label: string; value: string }[] = [
          { label: 'Date', value: row.dateDisplay },
          { label: 'Time', value: row.timeDisplay },
          { label: 'Styling', value: row.stylingDisplay },
        ];
        if (row.drapeDisplay !== '—') {
          fields.push({ label: 'Draping', value: row.drapeDisplay });
        }
        fields.push({ label: 'Amount', value: row.amountDisplay });
        return { eventTitle: row.event, fields };
      }),
    }));

    sectionBlocks.push({
      sectionId: secId,
      sectionTitle: SECTION_LABELS[secId],
      groups,
    });
  }

  return {
    clientDetails,
    sectionBlocks,
    budgetHeadline: summary.actualBudgetDisplay,
    advanceHeadline: summary.advanceDisplay,
    balanceHeadline: summary.balanceDisplay,
    advancePercent: summary.advancePercent,
    budgetNote: summary.totalNote,
    policyHeadline: summary.cancellation.headline,
    policyNote: summary.cancellation.detail,
    closingLine: 'Please confirm date availability and share payment details for the 30% booking advance when ready. Thank you!',
  };
}

/**
 * Single shared formatter for the URL-encoded https://wa.me/... message and Copy Note action.
 * Built directly from buildWhatsAppNoteModel so on-screen preview and WhatsApp text stay 100% in sync.
 */
export function buildWhatsAppNote(summary: BookingSummary): string {
  const model = buildWhatsAppNoteModel(summary);
  const lines: string[] = [
    `*MALAR'S MAKEOVER STUDIO*`,
    `_Consultation Booking Enquiry_`,
    '',
    '*CLIENT DETAILS*',
    ...model.clientDetails.map((item) => `• ${item.label}: ${item.value}`),
  ];

  model.sectionBlocks.forEach((sec) => {
    lines.push('');
    lines.push('━━━━━━━━━━━━━━');
    lines.push(`*[${sec.sectionTitle.toUpperCase()}]*`);
    sec.groups.forEach((group, gIdx) => {
      if (sec.sectionId !== 'custom') {
        lines.push(`*${group.heading}*`);
      }
      group.events.forEach((ev) => {
        lines.push('');
        lines.push(`▸ *${ev.eventTitle}*`);
        ev.fields.forEach((f) => {
          lines.push(`  ${f.label}: ${f.value}`);
        });
      });
      if (gIdx < sec.groups.length - 1) {
        lines.push('');
      }
    });
  });

  lines.push('');
  lines.push('━━━━━━━━━━━━━━');
  lines.push('*ACTUAL BUDGET*');
  lines.push(`• *Total Budget:* ${model.budgetHeadline}`);
  if (model.advanceHeadline !== '—') {
    lines.push(`• *To Confirm Order (${model.advancePercent}% Advance):* ${model.advanceHeadline}`);
    lines.push(`• *Balance on Event Day (${100 - model.advancePercent}%):* ${model.balanceHeadline}`);
  }
  lines.push(`_${model.budgetNote}_`);
  lines.push('');
  lines.push('*CANCELLATION POLICY*');
  lines.push(`*${model.policyHeadline}*`);
  lines.push(`_${model.policyNote}_`);
  lines.push('');
  lines.push(model.closingLine);

  return lines.join('\n');
}

export function getBookingFingerprint(state: ConsultationState): string {
  return JSON.stringify(state);
}
