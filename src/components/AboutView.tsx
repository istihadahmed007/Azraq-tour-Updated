import React from 'react';
import { ShieldCheck, MapPin, Users, Phone, Mail, Award, Clock, HeartHandshake, ArrowRight } from 'lucide-react';
import { SEOHead } from './SEOHead';
import { getOrganizationSchema } from '../lib/seo';
import { AzraqLogo } from './AzraqLogo';

interface AboutViewProps {
  onNavigateToContact?: () => void;
  onOpenTripPlanner?: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({ onNavigateToContact, onOpenTripPlanner }) => {
  return (
    <article className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-12 animate-fadeIn">
      <SEOHead
        title="About Azraq Trips – Leading Bangladesh Travel Agency & Tour Operator"
        description="Learn about Azraq Trips Dhaka. Certified outbound tour packages, authorized Asian visa processing, direct flight connections, and AI-driven custom travel itineraries."
        canonical="https://www.azraqtrips.com/about"
        structuredData={getOrganizationSchema()}
      />

      {/* Hero Intro */}
      <section aria-labelledby="about-heading" className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 liquid-glass p-6 sm:p-8 rounded-2xl">
        <div className="max-w-2xl space-y-3.5">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-[#086788]">
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Bangladesh Travel Agency &amp; Tour Operator</span>
          </div>
          <h1 id="about-heading" className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#071A33] tracking-[-0.02em] leading-tight">
            Curating Journeys Across Asia from Dhaka
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Azraq provides day-by-day itineraries, embassy visa checklists, flight comparison from DAC, and holiday packages tailored for travelers departing Bangladesh.
          </p>
        </div>

        <div className="shrink-0 self-center md:self-auto px-6 py-4 rounded-2xl bg-white/95 border border-[#071A33]/10 shadow-[0_6px_20px_rgba(7,26,51,0.06)]">
          <AzraqLogo size={54} surface="transparent" />
        </div>
      </section>

      {/* 4 Pillars of Credibility */}
      <section aria-label="Core Pillars of Service" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-2xl ocean-card space-y-3">
          <div className="w-10 h-10 rounded-xl bg-white/90 border border-white text-[#086788] flex items-center justify-center shadow-xs" aria-hidden="true">
            <ShieldCheck className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h2 className="text-base font-semibold text-[#071A33]">Trusted Support</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Direct travel coordination with our Dhaka office from trip scoping to ticketing.
          </p>
        </div>

        <div className="p-6 rounded-2xl ocean-card space-y-3">
          <div className="w-10 h-10 rounded-xl bg-white/90 border border-white text-[#086788] flex items-center justify-center shadow-xs" aria-hidden="true">
            <HeartHandshake className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h2 className="text-base font-semibold text-[#071A33]">Tailored Itineraries</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Schedules built around your departure dates, pace, family requirements, and BDT budget.
          </p>
        </div>

        <div className="p-6 rounded-2xl ocean-card space-y-3">
          <div className="w-10 h-10 rounded-xl bg-white/90 border border-white text-[#086788] flex items-center justify-center shadow-xs" aria-hidden="true">
            <Award className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h2 className="text-base font-semibold text-[#071A33]">Visa Documentation</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Structured checklists for tourist and student visas across Asian and Middle East embassies.
          </p>
        </div>

        <div className="p-6 rounded-2xl ocean-card space-y-3">
          <div className="w-10 h-10 rounded-xl bg-white/90 border border-white text-[#086788] flex items-center justify-center shadow-xs" aria-hidden="true">
            <Clock className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <h2 className="text-base font-semibold text-[#071A33]">Regional Focus</h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Destination expertise across Thailand, Malaysia, Singapore, UAE, Maldives, Nepal, and Sri Lanka.
          </p>
        </div>
      </section>

      {/* Office & Operations Card */}
      <section aria-labelledby="office-heading" className="p-8 sm:p-10 rounded-2xl liquid-glass-dark text-white space-y-6">
        <div className="max-w-2xl space-y-2">
          <span className="text-xs font-medium text-[#17BEBB]">Dhaka Office</span>
          <h2 id="office-heading" className="text-2xl sm:text-3xl font-semibold">Visit or Contact Our Travel Desk</h2>
          <p className="text-sm text-slate-300">
            Our Dhaka travel and visa desk assists with custom holiday quotes, group travel requests, and student admission inquiries.
          </p>
        </div>

        <address className="not-italic grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-white/10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#17BEBB]">
              <MapPin className="w-4 h-4" aria-hidden="true" />
              <span>Location</span>
            </div>
            <p className="text-sm text-slate-200">
              Dhaka, Bangladesh
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#17BEBB]">
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>Direct Hotline</span>
            </div>
            <a
              href="tel:+8801851172032"
              className="text-sm text-slate-200 font-mono hover:text-[#17BEBB] transition-colors block focus-visible:ring-2 focus-visible:ring-[#17BEBB] focus-visible:outline-none rounded"
              aria-label="Call Azraq Hotline at +880 1851-172032"
            >
              +880 1851-172032
            </a>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#17BEBB]">
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>Inquiries</span>
            </div>
            <a
              href="mailto:info@azraqtrips.com"
              className="text-sm text-slate-200 hover:text-[#17BEBB] transition-colors block focus-visible:ring-2 focus-visible:ring-[#17BEBB] focus-visible:outline-none rounded"
              aria-label="Send email to info@azraqtrips.com"
            >
              info@azraqtrips.com
            </a>
          </div>
        </address>
      </section>
    </article>
  );
};
