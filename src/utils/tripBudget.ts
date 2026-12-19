import { BudgetItem, BudgetTier, ExpenseCategory, ItineraryBudget } from '../types';

export interface DestinationCostProfile {
  key: string;
  label: string;
  domestic?: boolean;
  flightPerPaxBDT: number;       // Economy round-trip from Dhaka (DAC)
  hotelPerNightRoomBDT: number;  // Standard 3-star double room per night
  foodPerDayPerPaxBDT: number;   // 3 meals + cafes per traveler per day
  transportPerDayRoomBDT: number;// Local metro/Grab/transfers per day (per 2 travelers)
  activitiesPerDayPerPaxBDT: number; // Sightseeing / tickets per traveler per day
  visaPerPaxBDT: number;         // Tourist visa + insurance per traveler (0 if domestic/VoA free)
}

const DESTINATION_COST_PROFILES: DestinationCostProfile[] = [
  {
    key: 'coxs-bazar',
    label: "Cox's Bazar, Bangladesh",
    domestic: true,
    flightPerPaxBDT: 9500,
    hotelPerNightRoomBDT: 6500,
    foodPerDayPerPaxBDT: 1600,
    transportPerDayRoomBDT: 1800,
    activitiesPerDayPerPaxBDT: 1200,
    visaPerPaxBDT: 0,
  },
  {
    key: 'sylhet',
    label: 'Sylhet, Bangladesh',
    domestic: true,
    flightPerPaxBDT: 8500,
    hotelPerNightRoomBDT: 5500,
    foodPerDayPerPaxBDT: 1400,
    transportPerDayRoomBDT: 2800,
    activitiesPerDayPerPaxBDT: 1000,
    visaPerPaxBDT: 0,
  },
  {
    key: 'sajek',
    label: 'Sajek Valley, Bangladesh',
    domestic: true,
    flightPerPaxBDT: 5500,
    hotelPerNightRoomBDT: 4800,
    foodPerDayPerPaxBDT: 1200,
    transportPerDayRoomBDT: 3200,
    activitiesPerDayPerPaxBDT: 800,
    visaPerPaxBDT: 0,
  },
  {
    key: 'kathmandu',
    label: 'Kathmandu & Pokhara, Nepal',
    flightPerPaxBDT: 26000,
    hotelPerNightRoomBDT: 6500,
    foodPerDayPerPaxBDT: 2200,
    transportPerDayRoomBDT: 2600,
    activitiesPerDayPerPaxBDT: 2400,
    visaPerPaxBDT: 0,
  },
  {
    key: 'colombo',
    label: 'Colombo & Kandy, Sri Lanka',
    flightPerPaxBDT: 42000,
    hotelPerNightRoomBDT: 8500,
    foodPerDayPerPaxBDT: 2600,
    transportPerDayRoomBDT: 3400,
    activitiesPerDayPerPaxBDT: 2800,
    visaPerPaxBDT: 6500,
  },
  {
    key: 'bangkok',
    label: 'Bangkok, Thailand',
    flightPerPaxBDT: 32000,
    hotelPerNightRoomBDT: 7800,
    foodPerDayPerPaxBDT: 2600,
    transportPerDayRoomBDT: 2400,
    activitiesPerDayPerPaxBDT: 3000,
    visaPerPaxBDT: 6500,
  },
  {
    key: 'phuket',
    label: 'Phuket, Thailand',
    flightPerPaxBDT: 39000,
    hotelPerNightRoomBDT: 9200,
    foodPerDayPerPaxBDT: 2900,
    transportPerDayRoomBDT: 3000,
    activitiesPerDayPerPaxBDT: 4200,
    visaPerPaxBDT: 6500,
  },
  {
    key: 'kuala-lumpur',
    label: 'Kuala Lumpur, Malaysia',
    flightPerPaxBDT: 34000,
    hotelPerNightRoomBDT: 8200,
    foodPerDayPerPaxBDT: 2500,
    transportPerDayRoomBDT: 2400,
    activitiesPerDayPerPaxBDT: 3200,
    visaPerPaxBDT: 6000,
  },
  {
    key: 'singapore',
    label: 'Singapore',
    flightPerPaxBDT: 42000,
    hotelPerNightRoomBDT: 15500,
    foodPerDayPerPaxBDT: 4200,
    transportPerDayRoomBDT: 3000,
    activitiesPerDayPerPaxBDT: 5200,
    visaPerPaxBDT: 6500,
  },
  {
    key: 'bali',
    label: 'Bali, Indonesia',
    flightPerPaxBDT: 54000,
    hotelPerNightRoomBDT: 9500,
    foodPerDayPerPaxBDT: 2800,
    transportPerDayRoomBDT: 3600,
    activitiesPerDayPerPaxBDT: 3400,
    visaPerPaxBDT: 4500,
  },
  {
    key: 'vietnam',
    label: 'Hanoi & Ha Long Bay, Vietnam',
    flightPerPaxBDT: 46000,
    hotelPerNightRoomBDT: 7800,
    foodPerDayPerPaxBDT: 2400,
    transportPerDayRoomBDT: 2800,
    activitiesPerDayPerPaxBDT: 3600,
    visaPerPaxBDT: 5500,
  },
  {
    key: 'maldives',
    label: 'Maldives',
    flightPerPaxBDT: 44000,
    hotelPerNightRoomBDT: 14500,
    foodPerDayPerPaxBDT: 4500,
    transportPerDayRoomBDT: 5500,
    activitiesPerDayPerPaxBDT: 5200,
    visaPerPaxBDT: 0,
  },
  {
    key: 'dubai',
    label: 'Dubai, UAE',
    flightPerPaxBDT: 58000,
    hotelPerNightRoomBDT: 13500,
    foodPerDayPerPaxBDT: 4200,
    transportPerDayRoomBDT: 3800,
    activitiesPerDayPerPaxBDT: 5500,
    visaPerPaxBDT: 14500,
  },
  {
    key: 'doha',
    label: 'Doha, Qatar',
    flightPerPaxBDT: 56000,
    hotelPerNightRoomBDT: 13000,
    foodPerDayPerPaxBDT: 3900,
    transportPerDayRoomBDT: 3400,
    activitiesPerDayPerPaxBDT: 4200,
    visaPerPaxBDT: 8500,
  },
  {
    key: 'jeddah',
    label: 'Makkah & Madinah (Umrah)',
    flightPerPaxBDT: 72000,
    hotelPerNightRoomBDT: 12000,
    foodPerDayPerPaxBDT: 3000,
    transportPerDayRoomBDT: 4200,
    activitiesPerDayPerPaxBDT: 1500,
    visaPerPaxBDT: 19500,
  },
  {
    key: 'istanbul',
    label: 'Istanbul, Türkiye',
    flightPerPaxBDT: 82000,
    hotelPerNightRoomBDT: 12500,
    foodPerDayPerPaxBDT: 3600,
    transportPerDayRoomBDT: 3200,
    activitiesPerDayPerPaxBDT: 4800,
    visaPerPaxBDT: 13500,
  },
  {
    key: 'tokyo',
    label: 'Tokyo, Japan',
    flightPerPaxBDT: 88000,
    hotelPerNightRoomBDT: 15500,
    foodPerDayPerPaxBDT: 4800,
    transportPerDayRoomBDT: 4000,
    activitiesPerDayPerPaxBDT: 4800,
    visaPerPaxBDT: 6000,
  },
  {
    key: 'kyoto',
    label: 'Kyoto, Japan',
    flightPerPaxBDT: 90000,
    hotelPerNightRoomBDT: 14500,
    foodPerDayPerPaxBDT: 4500,
    transportPerDayRoomBDT: 3800,
    activitiesPerDayPerPaxBDT: 4200,
    visaPerPaxBDT: 6000,
  },
  {
    key: 'kashmir',
    label: 'Srinagar & Gulmarg, Kashmir',
    flightPerPaxBDT: 28000,
    hotelPerNightRoomBDT: 7500,
    foodPerDayPerPaxBDT: 2200,
    transportPerDayRoomBDT: 3800,
    activitiesPerDayPerPaxBDT: 2800,
    visaPerPaxBDT: 2500,
  },
];

const DEFAULT_INTERNATIONAL_PROFILE: DestinationCostProfile = {
  key: 'international',
  label: 'International Destination',
  flightPerPaxBDT: 48000,
  hotelPerNightRoomBDT: 10500,
  foodPerDayPerPaxBDT: 3200,
  transportPerDayRoomBDT: 3000,
  activitiesPerDayPerPaxBDT: 3500,
  visaPerPaxBDT: 8000,
};

export function matchDestinationCostProfile(destination?: string): DestinationCostProfile {
  const q = (destination || '').toLowerCase();
  if (!q) return DEFAULT_INTERNATIONAL_PROFILE;

  const aliases: Array<[RegExp, string]> = [
    [/cox|কক্সবাজার|saint martin|inani/, 'coxs-bazar'],
    [/sylhet|সিলেট|jaflong|ratargul|srimangal/, 'sylhet'],
    [/sajek|সাজেক|bandarban|rangamati|khagrachari/, 'sajek'],
    [/nepal|kathmandu|pokhara|কাঠমান্ডু|নেপাল/, 'kathmandu'],
    [/sri\s*lanka|colombo|kandy|ella|শ্রীলঙ্কা/, 'colombo'],
    [/phuket|krabi|phi phi|ফুকেট/, 'phuket'],
    [/bangkok|thailand|pattaya|chiang mai|ব্যাংকক|থাইল্যান্ড/, 'bangkok'],
    [/malaysia|kuala lumpur|genting|langkawi|penang|মালয়েশিয়া|কুয়ালালামপুর/, 'kuala-lumpur'],
    [/singapore|sentosa|সিঙ্গাপুর/, 'singapore'],
    [/bali|ubud|indonesia|jakarta|বালি|ইন্দোনেশিয়া/, 'bali'],
    [/vietnam|hanoi|ha long|ho chi minh|da nang|ভিয়েতনাম/, 'vietnam'],
    [/maldives|male|maafushi|মালদ্বীপ/, 'maldives'],
    [/dubai|uae|abu dhabi|দুবাই/, 'dubai'],
    [/doha|qatar|দোহা|কাতার/, 'doha'],
    [/jeddah|makkah|mecca|madinah|medina|umrah|saudi|উমরাহ|মক্কা|জেদ্দা/, 'jeddah'],
    [/istanbul|turkey|türkiye|cappadocia|ইস্তাম্বুল|তুরস্ক/, 'istanbul'],
    [/kyoto|osaka|কিয়োটো/, 'kyoto'],
    [/tokyo|japan|টোকিও|জাপান/, 'tokyo'],
    [/kashmir|srinagar|gulmarg|pahalgam|কাশ্মীর/, 'kashmir'],
  ];

  for (const [pattern, key] of aliases) {
    if (pattern.test(q)) {
      const found = DESTINATION_COST_PROFILES.find((p) => p.key === key);
      if (found) return found;
    }
  }
  return DEFAULT_INTERNATIONAL_PROFILE;
}

const TIER_MULTIPLIERS: Record<
  BudgetTier,
  { flight: number; hotel: number; food: number; transport: number; activities: number; label: string; hotelDesc: string }
> = {
  backpacker: {
    flight: 0.85,
    hotel: 0.55,
    food: 0.65,
    transport: 0.65,
    activities: 0.70,
    label: 'Pocket-Friendly',
    hotelDesc: 'Clean Hostel / 2★ Guesthouse',
  },
  economy: {
    flight: 1.0,
    hotel: 1.0,
    food: 1.0,
    transport: 1.0,
    activities: 1.0,
    label: 'Smart Economy',
    hotelDesc: 'Comfort 3★ Central Hotel',
  },
  moderate: {
    flight: 1.25,
    hotel: 1.75,
    food: 1.5,
    transport: 1.55,
    activities: 1.45,
    label: 'Comfort & Family',
    hotelDesc: '4★ Hotel with Buffet Breakfast',
  },
  luxury: {
    flight: 2.0,
    hotel: 3.4,
    food: 2.5,
    transport: 2.4,
    activities: 2.2,
    label: 'Luxury & VIP',
    hotelDesc: '5★ Luxury Resort / Suite',
  },
  custom: {
    flight: 1.0,
    hotel: 1.0,
    food: 1.0,
    transport: 1.0,
    activities: 1.0,
    label: 'Custom Budget',
    hotelDesc: 'Tailored Hotel Stay',
  },
};

export interface BudgetEstimateInput {
  destination: string;
  durationDays: number;
  travelerCount: number;
  tier?: BudgetTier;
  targetBudgetBDT?: number;
  currency?: string;
  rateFromBDT?: number; // e.g., 1 for BDT, 1/120 for USD
}

const roundToStep = (value: number, step = 100) => Math.max(0, Math.round(value / step) * step);

/**
 * Computes a realistic, mathematically exact group trip budget breakdown.
 * - Uses realistic destination pricing from Dhaka (DAC)
 * - Uses shared rooms: Math.ceil(travelerCount / 2)
 * - Scales flights/visa/food/activities by travelerCount and hotel/daily costs by durationDays
 * - If targetBudgetBDT is provided, scales all categories proportionally so sum(items) === totalBudget
 */
export function buildRealisticTripBudget(input: BudgetEstimateInput): {
  budget: ItineraryBudget;
  recommendedTotalBDT: number;
  budgetAssessment: 'comfortable' | 'balanced' | 'tight';
} {
  const pax = Math.max(1, Math.min(20, Math.round(input.travelerCount || 2)));
  const days = Math.max(1, Math.min(30, Math.round(input.durationDays || 5)));
  const nights = Math.max(1, days - 1);
  const rooms = Math.ceil(pax / 2);
  const tier: BudgetTier = input.tier || 'economy';
  const mult = TIER_MULTIPLIERS[tier] || TIER_MULTIPLIERS.economy;
  const profile = matchDestinationCostProfile(input.destination);
  const destShort = (input.destination || profile.label).split(',')[0].trim();

  const rawFlight = roundToStep(profile.flightPerPaxBDT * mult.flight * pax, 500);
  const rawHotel = roundToStep(profile.hotelPerNightRoomBDT * mult.hotel * nights * rooms, 500);
  const rawFood = roundToStep(profile.foodPerDayPerPaxBDT * mult.food * days * pax, 500);
  const rawActivities = roundToStep(profile.activitiesPerDayPerPaxBDT * mult.activities * days * pax, 500);
  const rawTransport = roundToStep(profile.transportPerDayRoomBDT * mult.transport * days * rooms, 500);
  const rawVisa = roundToStep(profile.visaPerPaxBDT * pax, 500);

  const recommendedTotalBDT = rawFlight + rawHotel + rawFood + rawActivities + rawTransport + rawVisa;

  const hasCustomTarget = typeof input.targetBudgetBDT === 'number' && input.targetBudgetBDT > 0;
  const finalTotalBDT = hasCustomTarget ? Math.round(input.targetBudgetBDT!) : recommendedTotalBDT;

  let budgetAssessment: 'comfortable' | 'balanced' | 'tight' = 'balanced';
  if (hasCustomTarget) {
    if (finalTotalBDT < recommendedTotalBDT * 0.78) budgetAssessment = 'tight';
    else if (finalTotalBDT > recommendedTotalBDT * 1.18) budgetAssessment = 'comfortable';
  }

  const rawEntries: Array<{ name: string; category: ExpenseCategory; rawBDT: number; notes: string }> = [
    {
      name: profile.domestic
        ? `Dhaka ↔ ${destShort} Flights / AC Coach (${pax} ${pax === 1 ? 'Traveler' : 'Travelers'})`
        : `Round-trip Flights DAC ↔ ${destShort} (${pax} ${pax === 1 ? 'Traveler' : 'Travelers'})`,
      category: 'Flights',
      rawBDT: rawFlight,
      notes: `${mult.label} fare estimate with checked baggage for ${pax} passenger(s)`,
    },
    {
      name: `${mult.hotelDesc} (${nights} ${nights === 1 ? 'Night' : 'Nights'} · ${rooms} ${rooms === 1 ? 'Room' : 'Rooms'})`,
      category: 'Accommodation',
      rawBDT: rawHotel,
      notes: `Double/twin occupancy (${rooms} room${rooms > 1 ? 's' : ''} for ${pax} guest${pax > 1 ? 's' : ''})`,
    },
    {
      name: `Local Dining, Halal Meals & Cafes (${days} Days · ${pax} Pax)`,
      category: 'Food & Dining',
      rawBDT: rawFood,
      notes: `Daily meals, snacks & coffee tailored to ${mult.label.toLowerCase()} pace`,
    },
    {
      name: `Sightseeing, Tickets & Guided Experiences (${days} Days)`,
      category: 'Activities',
      rawBDT: rawActivities,
      notes: `Key landmarks, tours & entry passes in ${destShort}`,
    },
    {
      name: `Airport Transfers & City Transit (${days} Days)`,
      category: 'Transport',
      rawBDT: rawTransport,
      notes: `Airport transfers, metro cards & local rideshares for ${pax} traveler(s)`,
    },
  ];

  if (rawVisa > 0) {
    rawEntries.push({
      name: `Tourist Visa & Travel Insurance (${pax} ${pax === 1 ? 'Applicant' : 'Applicants'})`,
      category: 'Visa & Insurance',
      rawBDT: rawVisa,
      notes: 'Embassy/eVisa processing & basic travel medical coverage',
    });
  }

  const rate = input.rateFromBDT || 1;
  const currency = input.currency || 'BDT';
  const targetInCurrency = Math.max(1, Math.round(finalTotalBDT * rate));

  // Scale proportionally and reconcile exact rounding difference onto the largest item
  const sumRaw = rawEntries.reduce((acc, e) => acc + e.rawBDT, 0) || 1;
  const scaledCosts = rawEntries.map((e) => Math.round((e.rawBDT / sumRaw) * targetInCurrency));
  const diff = targetInCurrency - scaledCosts.reduce((acc, v) => acc + v, 0);
  if (diff !== 0 && scaledCosts.length > 0) {
    let maxIdx = 0;
    for (let i = 1; i < scaledCosts.length; i++) {
      if (scaledCosts[i] > scaledCosts[maxIdx]) maxIdx = i;
    }
    scaledCosts[maxIdx] = Math.max(0, scaledCosts[maxIdx] + diff);
  }

  const items: BudgetItem[] = rawEntries.map((entry, idx) => ({
    id: `plan_${profile.key}_${tier}_${idx}`,
    name: entry.name,
    category: entry.category,
    estimatedCost: scaledCosts[idx],
    isPaid: false,
    notes: entry.notes,
  }));

  return {
    budget: {
      currency,
      totalBudget: targetInCurrency,
      items,
    },
    recommendedTotalBDT,
    budgetAssessment,
  };
}

export function estimateRecommendedBudgetBDT(
  destination: string,
  durationDays: number,
  travelerCount: number,
  tier: BudgetTier = 'economy'
): number {
  return buildRealisticTripBudget({ destination, durationDays, travelerCount, tier }).recommendedTotalBDT;
}
