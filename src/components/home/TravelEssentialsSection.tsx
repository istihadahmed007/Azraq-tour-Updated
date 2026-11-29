import React from 'react';
import { Ticket, Smartphone, Car, ExternalLink, ShieldCheck, Compass, Sparkles } from 'lucide-react';
import { getAffiliateLink, trackAffiliateClick, AFFILIATE_DISCLOSURE_TEXT } from '../../data/agencyConfig';

export const TravelEssentialsSection: React.FC = () => {
  return (
    <section
      id="travel-essentials"
      aria-label="Travel Essentials"
      className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-20"
    >
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#086788]">
          <Sparkles className="w-3.5 h-3.5 text-[#086788]" />
          <span>Trip Add-Ons &amp; Partner Tools</span>
        </span>
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-[-0.02em]">
          Essential Services for Your International Trip
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 font-inter">
          Compare partner options for day tours, international eSIM data, and airport transfers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* 1. Tours & Tickets: Klook */}
        <div id="things-to-do" className="p-6 rounded-2xl ocean-card flex flex-col justify-between space-y-5 scroll-mt-20">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#086788]">
                <Ticket className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <span className="text-xs font-medium text-[#086788] bg-white/80 border border-white/90 px-2.5 py-1 rounded-full">
                Partner: Klook
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#071A33]">Tours, Attractions &amp; Experiences</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-inter">
                Browse city landmarks, museum passes, theme park admissions, and guided day excursions across Asia.
              </p>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#086788] shrink-0" />
                <span>Accredited partner booking inventory</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#086788] shrink-0" />
                <span>Live availability checked via Klook</span>
              </li>
            </ul>
          </div>

          <div className="pt-2">
            <a
              href={getAffiliateLink('klook', 'home_essentials_klook')}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => trackAffiliateClick('klook', 'home_essentials_klook')}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Explore activities on Klook</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#17BEBB]" />
            </a>
          </div>
        </div>

        {/* 2. Travel eSIM: Airalo & Yesim */}
        <div id="travel-esim" className="p-6 rounded-2xl ocean-card flex flex-col justify-between space-y-5 scroll-mt-20">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#086788]">
                <Smartphone className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <span className="text-xs font-medium text-[#086788] bg-white/80 border border-white/90 px-2.5 py-1 rounded-full">
                Airalo · Yesim
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#071A33]">International Travel eSIM</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-inter">
                Connect abroad with digital data packs while keeping your Bangladeshi WhatsApp number active.
              </p>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#086788] shrink-0" />
                <span>QR setup for eSIM-compatible devices</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#086788] shrink-0" />
                <span>Regional and global 4G/5G coverage</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            <a
              href={getAffiliateLink('airalo', 'home_essentials_airalo')}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => trackAffiliateClick('airalo', 'home_essentials_airalo')}
              className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-xs text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Compare Airalo</span>
              <ExternalLink className="w-3 h-3 text-[#17BEBB]" />
            </a>
            <a
              href={getAffiliateLink('yesim', 'home_essentials_yesim')}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => trackAffiliateClick('yesim', 'home_essentials_yesim')}
              className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#FAF8F5] hover:bg-slate-100 text-[#071A33] border border-[#071A33]/12 font-semibold text-xs text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Compare Yesim</span>
              <ExternalLink className="w-3 h-3 text-[#086788]" />
            </a>
          </div>
        </div>

        {/* 3. Transfers: Kiwitaxi & GetTransfer */}
        <div id="airport-transfers" className="p-6 rounded-2xl ocean-card flex flex-col justify-between space-y-5 scroll-mt-20">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="w-11 h-11 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center text-[#086788]">
                <Car className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <span className="text-xs font-medium text-[#086788] bg-white/80 border border-white/90 px-2.5 py-1 rounded-full">
                Kiwitaxi · GetTransfer
              </span>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-[#071A33]">Airport &amp; Private Transfers</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-inter">
                Pre-book fixed-fare airport pickups or compare private car offers for intercity transfers.
              </p>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-600 pt-1">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#086788] shrink-0" />
                <span>Flight tracking &amp; terminal pickup options</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#086788] shrink-0" />
                <span>Fixed routes and driver fare offers</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
            <a
              href={getAffiliateLink('kiwitaxi', 'home_essentials_kiwitaxi')}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => trackAffiliateClick('kiwitaxi', 'home_essentials_kiwitaxi')}
              className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-xs text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Kiwitaxi Transfers</span>
              <ExternalLink className="w-3 h-3 text-[#17BEBB]" />
            </a>
            <a
              href={getAffiliateLink('gettransfer', 'home_essentials_gettransfer')}
              target="_blank"
              rel="sponsored noopener noreferrer"
              onClick={() => trackAffiliateClick('gettransfer', 'home_essentials_gettransfer')}
              className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#FAF8F5] hover:bg-slate-100 text-[#071A33] border border-[#071A33]/12 font-semibold text-xs text-center transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>GetTransfer Rides</span>
              <ExternalLink className="w-3 h-3 text-[#086788]" />
            </a>
          </div>
        </div>
      </div>

      {/* Partner Disclosure Notice */}
      <div className="p-4 rounded-xl liquid-glass text-slate-600 text-xs leading-relaxed">
        <p>{AFFILIATE_DISCLOSURE_TEXT}</p>
      </div>
    </section>
  );
};
