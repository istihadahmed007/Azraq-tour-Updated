import React from 'react';
import { ArrowRight, Plane, MessageCircle } from 'lucide-react';
import { RouteLineMotif } from '../shared/RouteLineMotif';

interface FinalTravelCtaProps {
  onPlanTrip: () => void;
  onNavigateToPackages?: () => void;
  onNavigateToFlights?: () => void;
  onNavigateToContact?: () => void;
}

export const FinalTravelCta: React.FC<FinalTravelCtaProps> = ({
  onPlanTrip,
  onNavigateToPackages,
  onNavigateToFlights,
  onNavigateToContact,
}) => {
  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden text-white p-8 sm:p-14 text-center space-y-6 border border-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_18px_42px_rgba(7,26,51,0.22)] bg-[#071A33]/88 backdrop-blur-xl">
        <img
          src="https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=2400&q=85"
          alt="Golden sunset ocean horizon and peaceful shoreline"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/92 via-[#071A33]/75 to-[#071A33]/65" />

        <div className="relative z-10 max-w-2xl mx-auto space-y-6">
          <div className="space-y-3 flex flex-col items-center">
            <RouteLineMotif
              origin="DAC"
              destination="International"
              label="Dhaka Travel Desk"
              tone="dark"
            />
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.02em] text-white leading-tight">
              Outline your next international trip in BDT
            </h2>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-normal font-inter">
              Build a day-by-day itinerary with map grounding, compare partner fares, or connect directly with our Dhaka desk.
            </p>
          </div>

          {/* Primary Action + Secondary Links */}
          <div className="flex flex-col items-center justify-center gap-4 pt-2">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onPlanTrip}
                type="button"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-xl bg-[#086788] hover:bg-[#09789E] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer"
              >
                <span>Open AI Trip Planner</span>
                <ArrowRight className="w-4 h-4 text-[#17BEBB]" />
              </button>

              {onNavigateToPackages && (
                <button
                  onClick={onNavigateToPackages}
                  type="button"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-white/12 hover:bg-white/20 text-white border border-white/25 font-semibold text-sm transition-colors cursor-pointer"
                >
                  <span>Explore Holiday Packages</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-200 font-inter">
              <button
                type="button"
                onClick={() => {
                  if (onNavigateToFlights) onNavigateToFlights();
                  else window.location.replace('https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt');
                }}
                className="hover:text-white hover:underline flex items-center gap-1.5 cursor-pointer py-1"
              >
                <Plane className="w-3.5 h-3.5 text-[#17BEBB]" />
                <span>Search Flights</span>
              </button>
              <span className="text-white/30 hidden sm:inline">·</span>
              <a
                href="https://wa.me/8801851172032?text=Hello%20Azraq!%20I%20would%20like%20assistance%20with%20travel%20planning."
                target="_blank"
                rel="noreferrer"
                className="hover:text-white hover:underline flex items-center gap-1.5 cursor-pointer py-1"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#17BEBB]" />
                <span>Contact Azraq Support on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
