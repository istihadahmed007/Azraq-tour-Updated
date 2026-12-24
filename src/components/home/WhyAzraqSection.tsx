import React from 'react';
import { ShieldCheck, Headphones, Award, FileCheck2, MapPin, CheckCircle2 } from 'lucide-react';

export const WhyAzraqSection: React.FC = () => {
  const credentials = [
    {
      icon: <MapPin className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Dedicated Desk in Bangladesh',
      desc: 'Connect with our Bangladesh travel desk for consultations, passport document verification, and group trip planning.',
    },
    {
      icon: <Headphones className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Direct WhatsApp Support',
      desc: 'Human assistance for flight date adjustments, baggage rules, and tailored holiday quotes before booking.',
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Itemized BDT Quotes',
      desc: 'Program rates, airfare components, and embassy criteria are clearly outlined in Bangladeshi Taka before payment.',
    },
    {
      icon: <FileCheck2 className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Bangladeshi Passport Focus',
      desc: 'Visa checklists built around Dhaka embassy procedures, bank statements, tax records, and NOC templates.',
    },
  ];

  const travelPillars = [
    {
      number: '01',
      title: 'Practical Accommodations',
      description: 'Hotels selected for convenient transit access, clean rooms, and proximity to city neighborhoods.',
    },
    {
      number: '02',
      title: 'Direct Partner Airlines',
      description: 'Flight searches route directly through Travelpayouts and Aviasales for transparent route comparison.',
    },
    {
      number: '03',
      title: 'Structured BDT Itineraries',
      description: 'Day-by-day schedules balancing sightseeing, downtime, local transit, and halal dining choices.',
    },
  ];

  return (
    <section className="w-full glass-section py-14 sm:py-18">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#086788]">
            <Award className="w-3.5 h-3.5 text-[#086788]" />
            <span>Why Choose Azraq</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#071A33] tracking-[-0.02em]">
            Built around departures from Bangladesh
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-inter">
            Combining partner fare search with hands-on travel and visa assistance from our Dhaka desk.
          </p>
        </div>

        {/* 4 Trust Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {credentials.map((c, idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 rounded-2xl ocean-card space-y-3.5 flex flex-col justify-between"
            >
              <div className="w-11 h-11 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center">
                {c.icon}
              </div>
              <div className="space-y-1.5 flex-1">
                <h3 className="text-base font-semibold text-[#071A33] font-inter">{c.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-inter">{c.desc}</p>
              </div>
              <div className="pt-1 flex items-center gap-1.5 text-xs font-medium text-[#086788]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Dhaka Desk Standard</span>
              </div>
            </div>
          ))}
        </div>

        {/* Travel Standards Grid */}
        <div className="p-6 sm:p-10 rounded-2xl sm:rounded-3xl liquid-glass-dark text-white">
          <div className="max-w-2xl mb-8 space-y-2">
            <span className="text-xs font-medium text-[#17BEBB]">
              Our Commitment
            </span>
            <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-white">
              Clear logistics from departure to return.
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 border-t border-white/10 pt-8">
            {travelPillars.map((p, idx) => (
              <div key={idx} className="space-y-2.5">
                <span className="text-2xl font-semibold text-[#17BEBB] font-mono tabular-nums">{p.number}</span>
                <h4 className="text-base font-semibold text-white font-inter">{p.title}</h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-inter">{p.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
