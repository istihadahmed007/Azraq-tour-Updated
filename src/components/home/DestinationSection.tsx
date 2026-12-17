import { showCardPlaceholder } from '../../utils/cardImage';
import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { MapPin, Plane, ChevronRight } from 'lucide-react';
import { Destination } from '../../types';
import { POPULAR_AIRPORTS, BANGLADESH_AIRPORTS } from '../../data/flightsData';
import { FlightSearchParams } from '../AzraqTripFinder';
import { RouteLineMotif } from '../shared/RouteLineMotif';

interface DestinationSectionProps {
  destinations: Destination[];
  onSelectDestination: (dest: Destination) => void;
  onQuickGenerateItinerary: (destName: string) => void;
  onSearchFlights?: (params: FlightSearchParams) => void;
  onNavigateToDestinations?: () => void;
}

export const DestinationSection: React.FC<DestinationSectionProps> = ({
  destinations,
  onSelectDestination,
  onQuickGenerateItinerary,
  onSearchFlights,
  onNavigateToDestinations,
}) => {
  const shouldReduceMotion = useReducedMotion();

  const curatedList = [
    {
      id: 'dest-bangkok',
      name: 'Bangkok',
      country: 'Thailand',
      code: 'BKK',
      rating: 4.8,
      imageUrl: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=800&q=80',
      routeTag: 'Direct Flight · 2h 30m',
      visaType: 'Sticker / eVisa Available',
    },
    {
      id: 'dest-dubai',
      name: 'Dubai',
      country: 'UAE',
      code: 'DXB',
      rating: 4.9,
      imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
      routeTag: 'Direct Hub · 5h 15m',
      visaType: '30/60-Day Tourist Visa',
    },
    {
      id: 'dest-kuala-lumpur',
      name: 'Kuala Lumpur',
      country: 'Malaysia',
      code: 'KUL',
      rating: 4.7,
      imageUrl: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=800&q=80',
      routeTag: 'Direct Route · 3h 45m',
      visaType: 'eVisa Support',
    },
    {
      id: 'dest-maldives',
      name: 'Maldives',
      country: 'Maldives',
      code: 'MLE',
      rating: 4.9,
      imageUrl: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80',
      routeTag: 'Direct / 1-Stop',
      visaType: 'Free 30-Day On Arrival',
    },
  ];

  const handleCardClick = (destName: string) => {
    const found = destinations.find(
      (d) =>
        d.name.toLowerCase().includes(destName.toLowerCase()) ||
        d.country.toLowerCase().includes(destName.toLowerCase())
    );
    if (found) {
      onSelectDestination(found);
    } else {
      onQuickGenerateItinerary(destName);
    }
  };

  const handleFlightClick = (destCode: string) => {
    if (!onSearchFlights) return;
    const destAirport = POPULAR_AIRPORTS.find((a) => a.code === destCode) || POPULAR_AIRPORTS[4];
    const depDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const retDate = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    onSearchFlights({
      tripType: 'round',
      origin: BANGLADESH_AIRPORTS[0], // DAC
      destination: destAirport,
      departureDate: depDate,
      returnDate: retDate,
      adults: 1,
      children: 0,
      infants: 0,
      cabinClass: 'Economy',
      currency: 'BDT',
    });
  };

  const featuredDest = curatedList[0]; // Bangkok
  const supportingDests = curatedList.slice(1); // Dubai, Kuala Lumpur, Maldives

  return (
    <section id="popular-destinations" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#071A33]/10 pb-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#086788]">
            <MapPin className="w-3.5 h-3.5" />
            <span>Curated Asian Routes</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-semibold text-[#071A33] tracking-[-0.02em]">
            Featured Destinations
          </h2>
          <p className="text-sm text-slate-600 font-sans">
            Popular destinations served from Dhaka with flight connections, visa guides, and holiday packages.
          </p>
        </div>

        {onNavigateToDestinations && (
          <button
            onClick={onNavigateToDestinations}
            type="button"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#071A33] hover:bg-[#071A33] hover:text-white transition-colors cursor-pointer self-start sm:self-auto min-h-[44px] px-4 py-2 rounded-xl bg-white/75 backdrop-blur-md border border-white/90 shadow-xs group"
          >
            <span>View All Destinations</span>
            <ChevronRight className="w-4 h-4 text-[#086788] group-hover:text-[#17BEBB]" />
          </button>
        )}
      </div>

      {/* Asymmetric Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Large Featured Destination Lead (Span 7) */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7 group relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[400px] sm:min-h-[480px] flex flex-col justify-end p-6 sm:p-10 cursor-pointer border border-white/40 shadow-[0_14px_34px_rgba(7,26,51,0.12)] bg-[#071A33]"
          onClick={() => handleCardClick(featuredDest.name)}
        >
          <img
            onError={showCardPlaceholder}
            src={featuredDest.imageUrl}
            alt={featuredDest.name}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/92 via-[#071A33]/40 to-transparent" />

          {/* Content Overlay */}
          <div className="relative z-10 space-y-3.5 text-white">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-[#071A33]/80 text-xs font-medium text-white border border-white/20">
                Featured Route
              </span>
              <RouteLineMotif
                origin="DAC"
                destination={featuredDest.code}
                label={featuredDest.routeTag}
                tone="dark"
              />
            </div>

            <div>
              <h3 className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-white">
                {featuredDest.name}, {featuredDest.country}
              </h3>
              <p className="text-sm text-slate-200 mt-1.5 max-w-md leading-relaxed">
                Night markets, riverfront temples, shopping districts, and Thailand sticker or eVisa preparation.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFlightClick(featuredDest.code);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#071A33] hover:bg-[#FAF8F5] text-xs font-semibold transition-colors min-h-[44px] cursor-pointer"
              >
                <Plane className="w-3.5 h-3.5 text-[#086788]" />
                <span>Search Flights from DAC</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCardClick(featuredDest.name);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#071A33]/75 hover:bg-[#071A33] text-white text-xs font-semibold border border-white/25 transition-colors min-h-[44px] cursor-pointer"
              >
                <span>Explore Guide</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#17BEBB]" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Supporting Destinations Stack (Span 5) */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5">
          {supportingDests.map((dest, idx) => (
            <motion.div
              key={dest.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: shouldReduceMotion ? 0 : (idx + 1) * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={() => handleCardClick(dest.name)}
              className="group relative rounded-2xl overflow-hidden min-h-[155px] flex items-end p-5 cursor-pointer border border-[#071A33]/12 bg-[#071A33] transition-colors"
            >
              <img
                onError={showCardPlaceholder}
                src={dest.imageUrl}
                alt={dest.name}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/92 via-[#071A33]/40 to-transparent" />

              <div className="relative z-10 w-full flex items-end justify-between gap-3 text-white">
                <div className="space-y-1">
                  <RouteLineMotif
                    origin="DAC"
                    destination={dest.code}
                    label={dest.routeTag}
                    tone="dark"
                  />
                  <h4 className="text-xl font-semibold tracking-tight text-white">
                    {dest.name}, {dest.country}
                  </h4>
                  <p className="text-xs text-slate-200">
                    Visa: {dest.visaType}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFlightClick(dest.code);
                  }}
                  className="w-11 h-11 rounded-full bg-white text-[#071A33] hover:bg-[#17BEBB] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                  title={`Search flights to ${dest.name}`}
                  aria-label={`Search flights from Dhaka to ${dest.name}`}
                >
                  <Plane className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
