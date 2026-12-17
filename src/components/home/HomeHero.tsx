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
    <section className="relative w-full text-white pt-8 sm:pt-12 lg:pt-14 pb-10 sm:pb-14 min-h-[580px] lg:min-h-[670px] flex flex-col justify-between bg-[#0B3C6D]">
      <div aria-hidden="true" className="coastal-hero absolute inset-0 overflow-hidden pointer-events-none">
        <picture>
          <source media="(max-width: 639px)" srcSet="/images/hero/coast-mobile.webp" />
          <img
            src="/images/hero/coast.webp"
            alt=""
            fetchPriority="high"
            loading="eager"
            className="w-full h-full object-cover"
          />
        </picture>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-between gap-8 sm:gap-12">
        {/* Editorial Hero Header anchored cleanly in calm upper-left azure sky */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl space-y-3.5 pt-2 sm:pt-4"
        >
          <RouteLineMotif
            origin="DAC · Dhaka"
            destination="Asia & Beyond"
            label="Bangladesh International Travel Desk"
            tone="dark"
          />

          <h1 className="text-3xl sm:text-5xl md:text-[3.5rem] font-semibold tracking-[-0.025em] text-white leading-[1.08] font-manrope [text-shadow:0_2px_16px_rgba(7,26,51,0.34)]">
            Plan international travel from Dhaka with clarity.
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-white/95 font-normal max-w-xl leading-relaxed font-manrope [text-shadow:0_1px_10px_rgba(7,26,51,0.38)]">
            Compare flights priced in BDT, review country-specific tourist and student visa checklists, or build a day-by-day trip itinerary with our Banani travel desk.
          </p>

          <p className="text-xs sm:text-sm text-white/95 font-medium pt-0.5 [text-shadow:0_1px_8px_rgba(7,26,51,0.36)]">
            Direct flights from DAC <span className="text-[#17BEBB] px-1.5 font-bold">·</span> Embassy visa guidance <span className="text-[#17BEBB] px-1.5 font-bold">·</span> Student visa center <span className="text-[#17BEBB] px-1.5 font-bold">·</span> Asian holiday packages
          </p>
        </motion.div>

        {/* 5-Mode Transparent Liquid Glass Search Panel */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: shouldReduceMotion ? 0 : 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <AzraqTripFinder
            initialMode="flights"
            onSearchFlights={onSearchFlights}
            onNavigateToView={(view, extra) => {
              if (extra?.prompt) {
                const days = extra.prompt.match(/\b(\d{1,2})[- ]days?\b/i);
                onPlanTripPrompt({ destination: extra.prompt, durationDays: days ? Math.min(30, Number(days[1])) : 7 });
              }
              else if (onNavigateToView) onNavigateToView(view, extra);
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
