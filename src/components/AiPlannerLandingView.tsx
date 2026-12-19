import React, { useState } from 'react';
import { SEOHead } from './SEOHead';
import {
  getSoftwareApplicationSchema,
  getBreadcrumbSchema,
  getFAQSchema,
  SITE_URL,
} from '../lib/seo';
import {
  Sparkles,
  ArrowRight,
  Mic,
  Users,
  CalendarDays,
  MapPin,
  Plus,
  Minus,
  Check,
  Trees,
  Landmark,
  Utensils,
  ShoppingBag,
  Waves,
  Wallet,
  LoaderCircle,
  HelpCircle,
  Compass,
} from 'lucide-react';
import { tripDate } from '../utils/tripDates';
import { estimateRecommendedBudgetBDT } from '../utils/tripBudget';
import './planner-dashboard.css';

const places: Array<[string, string, string]> = [
  ['Bali', 'Indonesia', '/images/planner/bali.webp'],
  ['Bangkok', 'Thailand', '/images/planner/bangkok.webp'],
  ['Kyoto', 'Japan', '/images/planner/kyoto.webp'],
  ['Dubai', 'UAE', '/images/planner/dubai.webp'],
  ['Maldives', 'Maldives', 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80'],
  ['Kuala Lumpur', 'Malaysia', 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=900&q=80'],
  ['Singapore', 'Singapore', 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=80'],
  ["Cox's Bazar", 'Bangladesh', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80'],
];
const interests = [
  ['Nature', Trees],
  ['Culture', Landmark],
  ['Food', Utensils],
  ['Beach', Waves],
  ['Shopping', ShoppingBag],
] as const;
const taka = (n: number) => '৳' + Math.round(n).toLocaleString('en-IN');

interface AiPlannerLandingViewProps {
  onPlanTripPrompt: (trip: {
    destination: string;
    startDate: string;
    endDate: string;
    travelerCount: number;
    targetBudget: number;
    vibes: string[];
    notes: string;
    origin: string;
  }) => Promise<void>;
  onNavigateToView: (view: string) => void;
  onOpenVoiceModal?: (initialTranscript?: string) => void;
}

export function AiPlannerLandingView({
  onPlanTripPrompt,
  onOpenVoiceModal,
}: AiPlannerLandingViewProps) {
  const [destination, setDestination] = useState('Bali, Indonesia');
  const [origin, setOrigin] = useState('Dhaka');
  const [start, setStart] = useState(tripDate(14));
  const [end, setEnd] = useState(tripDate(18));
  const [people, setPeople] = useState(2);
  const [amount, setAmount] = useState(() => String(estimateRecommendedBudgetBDT('Bali, Indonesia', 5, 2, 'economy')));
  const [budgetManuallyEdited, setBudgetManuallyEdited] = useState(false);
  const [vibes, setVibes] = useState<string[]>(['Nature', 'Culture']);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const days = (Date.parse(end) - Date.parse(start)) / 86400000 + 1;
  const valid = days >= 1 && days <= 30;
  const recommendedBudget = estimateRecommendedBudgetBDT(destination, valid ? days : 5, people, 'economy');

  React.useEffect(() => {
    if (!budgetManuallyEdited && valid) {
      setAmount(String(recommendedBudget));
    }
  }, [recommendedBudget, budgetManuallyEdited, valid]);

  const place = places.find(([city, country]) =>
    [city, city + ', ' + country].some(
      (x) => x.toLowerCase() === destination.trim().toLowerCase(),
    ),
  );
  const city = place?.[0] || destination.trim() || 'Your trip';
  const parsedAmount = Number(amount);
  const budget = Number.isFinite(parsedAmount) && parsedAmount > 0 ? Math.round(parsedAmount) : recommendedBudget;
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !valid || !destination.trim() || !origin.trim()) return;
    setBusy(true);
    try {
      await onPlanTripPrompt({
        destination: destination.trim(),
        origin: origin.trim(),
        startDate: start,
        endDate: end,
        travelerCount: people,
        targetBudget: budget,
        vibes,
        notes: notes.trim(),
      });
    } finally {
      setBusy(false);
    }
  }
  const faqs = [
    {
      question: 'How does the AzraqTrips AI Travel Planner work?',
      answer:
        'Our AI Planner uses advanced intelligence to generate complete, personalized day-by-day itineraries based on your starting city (Dhaka/Chittagong), destination, traveler type, budget in BDT, and preferences (such as Halal dining and kid-friendly attractions).',
    },
    {
      question: 'Is the AI Travel Planner free to use?',
      answer:
        'Yes, generating, customizing, and saving your AI travel itineraries on AzraqTrips is completely free for all travelers.',
    },
    {
      question:
        'Can the AI account for flights from Dhaka and visa requirements?',
      answer:
        'Your plan is a starting point. Check live fares with the airline and confirm entry rules with the relevant embassy before booking.',
    },
  ];

  const canonicalUrl = `${SITE_URL}/ai-travel-planner`;

  const structuredData = [
    getSoftwareApplicationSchema({
      name: 'AzraqTrips AI Travel Itinerary Planner',
      description:
        'Generate customized day-by-day travel itineraries with Halal food spots, BDT budgeting, and flight options from Dhaka.',
      url: '/ai-travel-planner',
    }),
    getBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'AI Travel Planner', url: '/ai-travel-planner' },
    ]),
    getFAQSchema(faqs),
  ];

  return (
    <div className="w-full bg-transparent min-h-screen pb-20">
      <SEOHead
        title="AI Travel Planner for Bangladeshi Travelers – AzraqTrips"
        description="Free AI-powered travel planner for Bangladeshi travelers. Create personalized day-by-day itineraries with a BDT budget, trip dates and your preferred activities."
        canonical={canonicalUrl}
        keywords={[
          'AI travel planner Bangladesh',
          'Free trip itinerary generator Dhaka',
          'AI trip planner Malaysia Thailand Bali',
          'Travel budget calculator BDT',
          'Halal travel planner AI',
        ]}
        structuredData={structuredData}
      />

      <div className="trip-studio">
        <header className="studio-title">
          <div>
            <div className="studio-label">
              <Sparkles size={16} /> AZRAQ TRIPS
            </div>
            <h1>AI Travel Planner</h1>
          </div>
          {onOpenVoiceModal && (
            <button
              className="voice-trip"
              onClick={() => onOpenVoiceModal(notes)}
            >
              <Mic size={18} /> Plan by voice
            </button>
          )}
        </header>
        <div className="studio-grid">
          <form onSubmit={submit} className="studio-card">
            <fieldset disabled={busy}>
              <div className="studio-heading">
                <h2>Trip details</h2>
                <span>
                  {valid
                    ? days + ' days · ' + (days - 1) + ' nights'
                    : 'Check dates'}
                </span>
              </div>
              <div className="studio-row">
                <label>
                  Leaving from
                  <input
                    required
                    maxLength={80}
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                  />
                </label>
                <label>
                  Destination
                  <input
                    required
                    maxLength={100}
                    placeholder="City or country"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                  />
                </label>
              </div>
              <div className="studio-row">
                <label>
                  Departure
                  <input
                    type="date"
                    required
                    min={tripDate(0)}
                    value={start}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value && valid) setEnd(tripDate(days - 1, value));
                      setStart(value);
                    }}
                  />
                </label>
                <label>
                  Return
                  <input
                    type="date"
                    required
                    min={start}
                    max={start ? tripDate(29, start) : undefined}
                    value={end}
                    onChange={(e) => setEnd(e.target.value)}
                  />
                </label>
              </div>
              {!valid && (
                <p role="alert">
                  Choose a trip of 1 to 30 days, including your return date.
                </p>
              )}
              <div className="studio-row">
                <div>
                  Travelers
                  <div className="studio-step">
                    <button
                      type="button"
                      aria-label="Remove traveler"
                      disabled={people <= 1}
                      onClick={() => setPeople(people - 1)}
                    >
                      <Minus size={16} />
                    </button>
                    <span>{people}</span>
                    <button
                      type="button"
                      aria-label="Add traveler"
                      disabled={people >= 20}
                      onClick={() => setPeople(people + 1)}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
                <label>
                  Total budget (BDT)
                  <input
                    type="number"
                    min="1"
                    max="999999999"
                    placeholder={String(recommendedBudget)}
                    value={amount}
                    onChange={(e) => {
                      setBudgetManuallyEdited(e.target.value.trim().length > 0);
                      setAmount(e.target.value);
                    }}
                  />
                </label>
              </div>
              <div>
                Interests
                <div className="studio-interests">
                  {interests.map(([name, Icon]) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={vibes.includes(name)}
                      onClick={() =>
                        setVibes(
                          vibes.includes(name)
                            ? vibes.filter((x) => x !== name)
                            : [...vibes, name],
                        )
                      }
                    >
                      <Icon size={16} />
                      {name}
                    </button>
                  ))}
                </div>
              </div>
              <label>
                Special requests <small>Optional</small>
                <textarea
                  rows={2}
                  maxLength={600}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Halal meals, quiet hotels, a slower pace…"
                />
              </label>
              <button
                className="studio-submit"
                disabled={
                  busy || !valid || !destination.trim() || !origin.trim()
                }
              >
                {busy ? (
                  <>
                    <LoaderCircle className="animate-spin" />
                    Planning your trip…
                  </>
                ) : (
                  <>
                    <Sparkles size={19} />
                    Generate itinerary
                    <ArrowRight size={19} />
                  </>
                )}
              </button>
            </fieldset>
          </form>
          <aside>
            <div className="studio-photo">
              <img
                src={
                  place
                    ? place[2]
                    : '/images/hero/azraq-hero-skyline.webp'
                }
                alt=""
              />
              <div>
                <span>
                  <MapPin size={16} />
                  {place?.[1] || 'Trip preview'}
                </span>
                <h2>{city}</h2>
                <span>
                  <CalendarDays size={16} />
                  {valid ? days + ' days' : '—'} <Users size={16} />
                  {people} {people === 1 ? 'traveler' : 'travelers'}
                </span>
              </div>
            </div>
            <div className="studio-card studio-cost" aria-live="polite">
              <div className="studio-heading">
                <h2>
                  <Wallet size={19} /> Budget overview
                </h2>
                <span>BDT</span>
              </div>
              <strong>{taka(Math.max(0, budget))}</strong>
              <div className="studio-split">
                <div>
                  Per traveler<b>{budget > 0 ? taka(budget / people) : '—'}</b>
                </div>
                <div>
                  Per person / day
                  <b>
                    {valid && budget > 0 ? taka(budget / people / days) : '—'}
                  </b>
                </div>
              </div>
              <p>
                {budgetManuallyEdited ? (
                  <>
                    Custom ceiling set · Typical market estimate:{' '}
                    <button
                      type="button"
                      onClick={() => {
                        setBudgetManuallyEdited(false);
                        setAmount(String(recommendedBudget));
                      }}
                      className="inline underline font-semibold text-[#086788] !min-h-0 !p-0"
                    >
                      {taka(recommendedBudget)}
                    </button>
                  </>
                ) : (
                  'Auto-estimated from Dhaka flights, shared 3★ rooms, meals & transfers.'
                )}
              </p>
            </div>
            <div className="studio-card studio-picks">
              <h2>
                <Compass size={19} /> Quick picks
              </h2>
              <div>
                {places.map(([name, country, imgUrl]) => (
                  <button
                    type="button"
                    key={name}
                    disabled={busy}
                    aria-pressed={place?.[0] === name}
                    onClick={() => {
                      setDestination(name + ', ' + country);
                      setBudgetManuallyEdited(false);
                    }}
                  >
                    <img
                      src={imgUrl}
                      alt=""
                    />
                    {name}
                    {place?.[0] === name && <Check size={17} />}
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
        {/* FAQs */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-[#071A33]/10 mt-7">
          <h2 className="text-xl sm:text-2xl font-semibold text-[#071A33] mb-6 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#086788]" />
            <span>Frequently Asked Questions</span>
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50 border border-slate-100"
              >
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  {faq.question}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
