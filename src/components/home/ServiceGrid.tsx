import React from 'react';
import { Plane, Package, FileCheck2, Sparkles, ArrowRight, MapPin, Smartphone, Car, Ticket } from 'lucide-react';

interface ServiceGridProps {
  onNavigateToView?: (view: string) => void;
  onOpenLocationFinder?: () => void;
  onScrollToSection?: (sectionId: string) => void;
}

export const ServiceGrid: React.FC<ServiceGridProps> = ({ onNavigateToView, onOpenLocationFinder, onScrollToSection }) => {

  const scrollTo = (id: string) => {
    if (onScrollToSection) {
      onScrollToSection(id);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const services = [
    {
      id: 'flights',
      icon: <Plane className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Flight Comparison & Ticketing',
      desc: 'Partner airfares from Dhaka to Thailand, Malaysia, Singapore, UAE, Maldives, and beyond.',
      cta: 'Search Flights',
      action: () => {
        window.location.replace('https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt');
      },
    },
    {
      id: 'packages',
      icon: <Package className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Curated Holiday Packages',
      desc: 'Multi-day itineraries with hotel options, transfers, and day-by-day BDT pricing.',
      cta: 'Explore Packages',
      action: () => onNavigateToView && onNavigateToView('packages'),
    },
    {
      id: 'location',
      icon: <MapPin className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Destination & Map Scout',
      desc: 'Locate landmarks, neighborhood transit cues, and halal food districts before departure.',
      cta: 'Explore Map',
      action: () => {
        if (onOpenLocationFinder) onOpenLocationFinder();
        else if (onNavigateToView) onNavigateToView('map');
      },
    },
    {
      id: 'visa',
      icon: <FileCheck2 className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Tourist & Student Visas',
      desc: 'Embassy document checklists, NOC guides, eVisa preparation, and student admission desk.',
      cta: 'Check Visa Rules',
      action: () => onNavigateToView && onNavigateToView('visa'),
    },
    {
      id: 'planner',
      icon: <Sparkles className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'AI Itinerary & Voice Planner',
      desc: 'Custom day-by-day travel outlines tailored to your budget in BDT and travel preferences.',
      cta: 'Plan with AI',
      action: () => onNavigateToView && onNavigateToView('planner'),
    },
    {
      id: 'things-to-do-shortcut',
      icon: <Ticket className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Things to Do & Day Tours',
      desc: 'Browse attraction tickets, island trips, and theme park passes via Klook.',
      cta: 'Explore Activities',
      action: () => scrollTo('things-to-do'),
    },
    {
      id: 'travel-esim-shortcut',
      icon: <Smartphone className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Travel eSIM & Data Plans',
      desc: 'Digital mobile data plans from Airalo and Yesim across international destinations.',
      cta: 'Compare eSIMs',
      action: () => scrollTo('travel-esim'),
    },
    {
      id: 'airport-transfers-shortcut',
      icon: <Car className="w-5 h-5 text-[#086788]" strokeWidth={1.5} />,
      title: 'Airport & Private Transfers',
      desc: 'Pre-book fixed-fare airport pickups with Kiwitaxi or compare transfers with GetTransfer.',
      cta: 'Book Transfer',
      action: () => scrollTo('airport-transfers'),
    },
  ];

  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="space-y-1">
        <span className="text-xs font-medium text-[#086788]">
          Travel Desk Services
        </span>
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-[-0.02em]">
          Services built around departure from Dhaka
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {services.map((srv) => (
          <div
            key={srv.id}
            onClick={srv.action}
            className="p-5 rounded-2xl ocean-card transition-all duration-200 flex flex-col justify-between cursor-pointer group"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center">
                {srv.icon}
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-semibold text-[#071A33] group-hover:text-[#086788] transition-colors font-inter line-clamp-2">
                  {srv.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 font-inter">{srv.desc}</p>
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-[#071A33]/8 flex items-center justify-between text-xs font-semibold text-[#086788] group-hover:text-[#071A33]">
              <span>{srv.cta}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#086788]" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
