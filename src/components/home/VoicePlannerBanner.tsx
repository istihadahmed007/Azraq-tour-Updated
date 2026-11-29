import React from 'react';
import { Mic, ArrowRight, Sparkles } from 'lucide-react';

interface VoicePlannerBannerProps {
  onOpenVoiceModal: (initialTranscript?: string) => void;
  onNavigateToPlanner?: () => void;
}

export const VoicePlannerBanner: React.FC<VoicePlannerBannerProps> = ({
  onOpenVoiceModal,
  onNavigateToPlanner,
}) => {
  const samplePrompts = [
    '5-day family escape in Bangkok & Phuket',
    '7-day Maldives overwater luxury honeymoon',
    '4-day Dubai shopping & Burj Khalifa getaway',
  ];

  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl liquid-glass-dark text-white p-6 sm:p-8 lg:p-10">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#17BEBB]">
              <Mic className="w-3.5 h-3.5 text-[#17BEBB]" />
              <span>Voice Itinerary Draft</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-white leading-tight">
              Speak your trip dates and destinations
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal font-inter">
              Describe where you want to fly from Dhaka, trip duration, and travel style to generate an editable day-by-day draft with BDT cost estimates.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-300 font-inter">Examples:</span>
              {samplePrompts.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onOpenVoiceModal(sample)}
                  className="min-h-[34px] px-3 py-1 rounded-full bg-white/10 hover:bg-white/18 text-slate-100 border border-white/15 text-xs font-medium transition-colors cursor-pointer"
                >
                  "{sample}"
                </button>
              ))}
            </div>
          </div>

          <div className="shrink-0 w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenVoiceModal()}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#086788] hover:bg-[#09789E] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Mic className="w-4 h-4 text-[#17BEBB]" />
              <span>Start Speaking</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
