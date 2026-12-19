import React from 'react';
import { Mic, ArrowRight } from 'lucide-react';

interface VoicePlannerBannerProps {
  onOpenVoiceModal: (initialTranscript?: string) => void;
  onNavigateToPlanner?: () => void;
}

export const VoicePlannerBanner: React.FC<VoicePlannerBannerProps> = ({
  onOpenVoiceModal,
}) => {
  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
      <div className="glass-card rounded-[24px] p-5 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row">
          {/* Dynamic Mini Voice Orb */}
          <button
            type="button"
            onClick={() => onOpenVoiceModal()}
            aria-label="Open Azraq AI Voice"
            className="relative w-14 h-14 rounded-full shrink-0 flex items-center justify-center cursor-pointer shadow-[0_10px_26px_-8px_rgba(8,103,136,0.5)] border border-white/60 transition-transform hover:scale-105"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, #17BEBB 0%, #086788 65%, #053550 100%)',
            }}
          >
            <Mic className="w-6 h-6 text-white" strokeWidth={1.9} />
          </button>

          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-bold text-[#111322] tracking-[-0.02em]">
              Azraq AI Voice
            </h2>
            <p className="text-sm text-[#40576c]">
              Tap and speak in English or বাংলা for instant trips, budgets, and flights.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenVoiceModal()}
          className="min-h-[46px] px-6 py-2.5 rounded-[14px] bg-[#086788] hover:bg-[#054d69] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0 w-full sm:w-auto"
        >
          <Mic className="w-4 h-4 text-[#17BEBB]" />
          <span>Talk to AI</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
