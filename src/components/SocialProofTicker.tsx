import React, { useState, useEffect } from 'react';
import { SocialProofActivity } from '../types';
import { INITIAL_SOCIAL_PROOF_ACTIVITIES } from '../data/socialProofData';
import { Plane, CheckCircle2, Building2, Stamp, Sparkles, Activity, X } from 'lucide-react';

interface SocialProofTickerProps {
  variant?: 'ticker' | 'toast' | 'embedded';
  className?: string;
  onSelectActivity?: (activity: SocialProofActivity) => void;
}

export const SocialProofTicker: React.FC<SocialProofTickerProps> = ({
  variant = 'ticker',
  className = '',
  onSelectActivity,
}) => {
  const [activities, setActivities] = useState<SocialProofActivity[]>([]);
  const [currentToastIndex, setCurrentToastIndex] = useState(0);
  const [isToastDismissed, setIsToastDismissed] = useState(false);

  useEffect(() => {
    const fetchLiveSocialProof = async () => {
      try {
        const res = await fetch('/api/social-proof/live');
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.activities)) {
            setActivities(data.activities);
          }
        }
      } catch (e) {
        // empty or authentic fallback
      }
    };

    fetchLiveSocialProof();
    const interval = setInterval(fetchLiveSocialProof, 60000);
    return () => clearInterval(interval);
  }, []);

  // Cycle floating toast every 8 seconds if real activities exist
  useEffect(() => {
    if (variant !== 'toast' || activities.length === 0) return;

    const timer = setInterval(() => {
      setCurrentToastIndex((prev) => (prev + 1) % activities.length);
    }, 8000);

    return () => clearInterval(timer);
  }, [variant, activities.length]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'plane':
      case 'flight_quote':
        return <Plane className="w-3.5 h-3.5 text-sea" />;
      case 'visa':
      case 'visa_quote':
        return <Stamp className="w-3.5 h-3.5 text-amber-700" />;
      case 'hotel':
      case 'package_booking':
        return <Building2 className="w-3.5 h-3.5 text-emerald-700" />;
      case 'check':
      case 'visa_approval':
        return <CheckCircle2 className="w-3.5 h-3.5 text-sea" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-primary" />;
    }
  };

  // --- Variant 1: Continuous Horizontal Ticker ---
  if (variant === 'ticker') {
    return (
      <div
        className={`w-full overflow-hidden bg-mist border-y border-line backdrop-blur-md py-2.5 px-4 flex items-center gap-4 select-none ${className}`}
      >
        {/* Live Indicator Pill */}
        <div className="shrink-0 flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-full text-xs font-semibold text-emerald-700">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>AZRAQ VERIFIED</span>
          <span className="text-muted">•</span>
          <span className="text-ink font-normal">Direct Booking & Visa Desk</span>
        </div>

        {/* Scrolling Items */}
        <div className="flex-1 overflow-hidden relative">
          <div className="flex items-center gap-6 whitespace-nowrap animate-marquee">
            {activities.concat(activities).map((act, idx) => (
              <div
                key={`${act.id}-${idx}`}
                onClick={() => onSelectActivity && onSelectActivity(act)}
                className="inline-flex items-center gap-2 text-xs text-ink bg-mist hover:bg-teal-50 border border-line px-3 py-1 rounded-full transition-all cursor-pointer"
              >
                <span className="p-1 rounded-full bg-mist">{getIcon(act.iconType || act.type)}</span>
                <span className="font-semibold text-sea">{act.actorAnonymized}</span>
                <span className="text-muted">{act.actionText}</span>
                <span className="text-xs text-muted font-mono ml-1">({act.timeAgo})</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --- Variant 2: Embedded Modal / Form Social Proof Card ---
  if (variant === 'embedded') {
    return (
      <div className={`p-3.5 rounded-2xl bg-mist border border-sky-400/20 backdrop-blur-md ${className}`}>
        <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-line">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs font-semibold text-ink">Live Requests in Queue</span>
          </div>
          <span className="text-xs text-sea font-mono">Real-Time Azraq GDS</span>
        </div>

        <div className="flex flex-col gap-2">
          {activities.slice(0, 3).map((act) => (
            <div
              key={act.id}
              className="flex items-center justify-between text-xs py-1 px-2 rounded-lg bg-mist border border-line"
            >
              <div className="flex items-center gap-2 truncate">
                {getIcon(act.iconType || act.type)}
                <span className="font-medium text-sea">{act.actorAnonymized}</span>
                <span className="text-muted truncate">{act.destination || act.actionText}</span>
              </div>
              <span className="text-xs text-muted shrink-0 ml-2 font-mono">{act.timeAgo}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --- Variant 3: Floating Bottom-Right Toast ---
  if (variant === 'toast') {
    if (isToastDismissed || activities.length === 0) return null;
    const current = activities[currentToastIndex] || activities[0];

    return (
      <aside
        aria-label="Recent client activity notice"
        className={`fixed bottom-6 right-6 z-40 max-w-sm w-full transition-all duration-500 ease-out transform translate-y-0 opacity-100 ${className}`}
      >
        <div className="glass-card p-3.5 rounded-2xl border border-sky-400/30 shadow-studio backdrop-blur-xl bg-white flex items-start gap-3 relative group">
          <button
            onClick={() => setIsToastDismissed(true)}
            className="absolute top-2 right-2 text-muted hover:text-ink p-1 rounded-full transition-colors"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          <div className="p-2.5 rounded-xl bg-sky-500/20 border border-sky-400/30 shrink-0 mt-0.5">
            {getIcon(current.iconType || current.type)}
          </div>

          <div className="flex-1 pr-4">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-bold text-xs text-ink">{current.actorAnonymized}</span>
              <span className="text-xs text-emerald-700 font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Verified Request
              </span>
            </div>
            <p className="text-xs text-muted leading-snug">{current.actionText}</p>
            <div className="flex items-center gap-2 mt-1.5 text-xs text-sea font-mono">
              <span>{current.timeAgo}</span>
              <span>•</span>
              <span>Azraq 24/7 Desk</span>
            </div>
          </div>
        </div>
      </aside>
    );
  }

  return null;
};
