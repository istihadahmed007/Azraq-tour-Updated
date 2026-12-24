import React from 'react';
import { Search, FileText, CheckCircle2, ArrowRight, ExternalLink } from 'lucide-react';
import { getAffiliateLink, trackAffiliateClick } from '../../data/agencyConfig';

interface FlightWorkflowSectionProps {
  onNavigateToFlights?: () => void;
}

export const FlightWorkflowSection: React.FC<FlightWorkflowSectionProps> = ({
  onNavigateToFlights,
}) => {
  const steps = [
    {
      step: '01',
      icon: <Search className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Compare Live Airfares',
      desc: 'Browse direct and 1-stop routes from Dhaka across Asia and the Middle East priced in BDT.',
    },
    {
      step: '02',
      icon: <FileText className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Request Agency Hold',
      desc: 'Coordinate group fares, baggage options, or special assistance with our Dhaka travel specialists.',
    },
    {
      step: '03',
      icon: <CheckCircle2 className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Receive Official E-Tickets',
      desc: 'Receive your booking confirmation and PNR ticket directly by WhatsApp and email.',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-medium text-[#086788]">
          How Booking Works
        </span>
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-[-0.02em]">
          From flight comparison to issued e-ticket
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-inter">
          Pair live partner flight inventory with direct Bangladesh desk support whenever you need manual assistance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {steps.map((s, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl ocean-card relative space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center">
                {s.icon}
              </div>
              <span className="text-xl font-semibold text-[#086788]/50 font-mono tabular-nums">{s.step}</span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#071A33] tracking-[-0.015em]">{s.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-inter">{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center pt-2 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            if (onNavigateToFlights) onNavigateToFlights();
            else window.location.replace('https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt');
          }}
          className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Search Flights on Azraq Flights</span>
          <ArrowRight className="w-4 h-4 text-[#17BEBB]" />
        </button>

        <div>
          <a
            href={getAffiliateLink('aviasales', 'home_flight_aviasales')}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => trackAffiliateClick('aviasales', 'home_flight_aviasales')}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-[#086788] transition-colors"
          >
            <span>Optional: Browse flights on Aviasales</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </section>
  );
};
