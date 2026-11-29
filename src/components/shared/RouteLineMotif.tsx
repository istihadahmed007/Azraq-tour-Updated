import React from 'react';

interface RouteLineMotifProps {
  origin?: string;
  destination?: string;
  label?: string;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Azraq Trips signature motif: a clean origin-to-destination route hairline
 * connecting an open departure ring to a solid teal arrival marker.
 */
export const RouteLineMotif: React.FC<RouteLineMotifProps> = ({
  origin,
  destination,
  label,
  tone = 'light',
  className = '',
}) => {
  const isDark = tone === 'dark';
  const textClass = isDark ? 'text-slate-200' : 'text-[#071A33]';
  const lineClass = isDark ? 'bg-white/25' : 'bg-[#071A33]/20';
  const ringClass = isDark ? 'border-[#17BEBB]' : 'border-[#086788]';

  return (
    <div
      className={`inline-flex items-center gap-2 text-xs font-mono tabular-nums ${textClass} ${className}`}
      aria-hidden={!label && !origin && !destination}
    >
      {origin && <span className="font-medium tracking-tight">{origin}</span>}
      <span className="inline-flex items-center">
        <span className={`w-2 h-2 rounded-full border-[1.5px] ${ringClass} bg-transparent`} />
        <span className={`h-px w-8 sm:w-10 ${lineClass}`} />
        <span className="w-2 h-2 rounded-full bg-[#17BEBB]" />
      </span>
      {destination && <span className="font-medium tracking-tight">{destination}</span>}
      {label && (
        <span className={`font-sans text-xs ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          {label}
        </span>
      )}
    </div>
  );
};
