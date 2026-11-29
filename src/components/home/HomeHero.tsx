import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AzraqTripFinder, FlightSearchParams } from '../AzraqTripFinder';
import { RouteLineMotif } from '../shared/RouteLineMotif';
import { TourPackage } from '../../types';

interface HomeHeroProps {
  onSearchFlights: (params: FlightSearchParams) => void;
  onNavigateToView?: (view: string, extra?: any) => void;
  onPlanTripPrompt: (promptText: any) => void;
  onOpenVisaModal?: (country?: string) => void;
  onOpenQuote?: (pkg?: TourPackage) => void;
  onOpenVoiceModal?: (initialTranscript?: string) => void;
}

export const HomeHero: React.FC<HomeHeroProps> = ({
  onSearchFlights,
  onNavigateToView,
  onPlanTripPrompt,
  onOpenVisaModal,
  onOpenQuote,
  onOpenVoiceModal,
}) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative w-full text-white pt-6 sm:pt-14 pb-10 sm:pb-16 bg-gradient-to-b from-[#071A33] via-[#071A33]/80 to-transparent">
      {/* Aerial backdrop fading seamlessly into the luminous coastal Liquid Glass canvas */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2560&q=85"
          alt="Commercial aircraft flying above sunlit clouds"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#071A33]/78 via-[#071A33]/48 to-transparent" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        {/* Editorial Hero Header */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl space-y-3.5"
        >
          <RouteLineMotif
            origin="DAC · Dhaka"
            destination="Asia & Beyond"
            label="Bangladesh International Travel Desk"
            tone="dark"
          />

          <h1 className="text-3xl sm:text-5xl md:text-[3.5rem] font-semibold tracking-[-0.025em] text-white leading-[1.08] font-manrope">
            Plan international travel from Dhaka with clarity.
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-slate-100/95 font-normal max-w-2xl leading-relaxed font-manrope">
            Compare flights priced in BDT, review country-specific tourist and student visa checklists, or build a day-by-day trip itinerary with our Banani travel desk.
          </p>

          <p className="text-xs sm:text-sm text-slate-200/90 font-medium pt-0.5">
            Direct flights from DAC <span className="text-[#17BEBB] px-1.5">·</span> Embassy visa guidance <span className="text-[#17BEBB] px-1.5">·</span> Student visa center <span className="text-[#17BEBB] px-1.5">·</span> Asian holiday packages
          </p>
        </motion.div>

        {/* 5-Mode Travel Search Panel */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: shouldReduceMotion ? 0 : 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="w-full pt-1"
        >
          <AzraqTripFinder
            initialMode="flights"
            onSearchFlights={onSearchFlights}
            onNavigateToView={(view, extra) => {
              if (extra?.prompt) onPlanTripPrompt(extra.prompt);
              else if (onNavigateToView) onNavigateToView(view);
            }}
            onOpenVisaModal={onOpenVisaModal}
            onOpenQuoteModal={onOpenQuote ? () => onOpenQuote() : undefined}
            onOpenVoiceModal={onOpenVoiceModal}
          />
        </motion.div>
      </div>
    </section>
  );
};
