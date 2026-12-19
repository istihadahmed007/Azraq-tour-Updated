import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AzraqTripFinder, FlightSearchParams } from '../AzraqTripFinder';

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
    <section className="relative w-full text-white pt-4 sm:pt-10 lg:pt-14 pb-10 sm:pb-14 min-h-[580px] lg:min-h-[670px] flex flex-col justify-between bg-[#0B3C6D]">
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

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 flex-1 flex flex-col justify-between gap-5 sm:gap-8">
        {/* Editorial Hero Header anchored cleanly in calm upper-left azure sky */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl space-y-3.5 pt-2 sm:pt-4"
        >
          <h1 className="font-manrope text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
            Where will you go next?
          </h1>
          <p className="hidden sm:block text-white text-sm sm:text-lg">Compare flights from Dhaka, book hotels and plan your trip.</p>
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
