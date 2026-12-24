import React from 'react';
import { Tag, ShieldCheck, Headphones, Compass } from 'lucide-react';

export const TrustStrip: React.FC = () => {
  const trustItems = [
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Accredited Partners',
      desc: 'Flights, stays, and day tours',
    },
    {
      icon: <Tag className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Priced in BDT',
      desc: 'Itemized quotes before you book',
    },
    {
      icon: <Compass className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Dhaka Departure Desk',
      desc: 'Routes and visas built for DAC flyers',
    },
    {
      icon: <Headphones className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Bangladesh Support Desk',
      desc: 'Human confirmation on WhatsApp',
    },
  ];

  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {trustItems.map((item, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3.5 p-4 rounded-2xl liquid-glass cursor-default transition-all duration-200 hover:bg-white/88"
          >
            <div className="w-10 h-10 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center shrink-0">
              {item.icon}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#071A33] font-inter">{item.title}</h3>
              <p className="text-xs text-slate-600 font-inter mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
