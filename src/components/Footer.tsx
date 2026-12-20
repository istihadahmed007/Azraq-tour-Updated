import React, { useState } from 'react';
import { Download, MapPin, Phone, Mail, MessageSquare, ArrowRight, ShieldCheck, X, ExternalLink } from 'lucide-react';
import { NavView } from '../types';
import { AZRAQ_AGENCY_CONFIG } from '../data/agencyConfig';
import { AzraqLogo } from './AzraqLogo';
import { PartnerQuickLinks } from './PartnerQuickLinks';

interface FooterProps {
  onNavigate?: (view: NavView) => void;
  onOpenVisaQuote?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenVisaQuote,
}) => {
  const [activeLegalModal, setActiveLegalModal] = useState<'faq' | 'terms' | 'privacy' | 'affiliate' | null>(null);
  const currentYear = new Date().getFullYear();

  const handleNav = (view: NavView) => {
    if (onNavigate) {
      onNavigate(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleNavToSection = (view: NavView, sectionId: string) => {
    if (onNavigate) {
      onNavigate(view);
      // Wait for the view to render before scrolling to the anchor
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 350);
    }
  };

  return (
    <>
      <footer className="relative z-10 w-full bg-white backdrop-blur-xl border-t border-line shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] text-muted pt-16 pb-28 md:pb-16 px-4 sm:px-6 lg:px-8 font-inter">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Top Section: Brand + 4 Clean Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-line">
            {/* Brand and Direct Desk Info (Span 4) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="space-y-2.5">
                <AzraqLogo
                  size={40}
                  surface="pill"
                  className="px-3.5 py-2 rounded-2xl shadow-[0_6px_20px_rgba(0,0,0,0.22)]"
                />
                <p className="text-xs text-sea font-medium">
                  {AZRAQ_AGENCY_CONFIG.tagline}
                </p>
              </div>

              <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-sm">
                A modern travel platform engineered for Bangladeshi travelers. Transparent flight searches, verified embassy visa guidance, and bespoke Asian holiday packages.
              </p>

              <div className="pt-2 space-y-2 text-xs text-muted">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-sea shrink-0" />
                  <span>Banani, Dhaka 1213, Bangladesh</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-sea shrink-0" />
                  <a
                    href={`https://wa.me/${AZRAQ_AGENCY_CONFIG.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-ink font-mono"
                  >
                    {AZRAQ_AGENCY_CONFIG.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-sea shrink-0" />
                  <a
                    href={`mailto:${AZRAQ_AGENCY_CONFIG.email}`}
                    className="hover:text-ink transition-colors"
                  >
                    {AZRAQ_AGENCY_CONFIG.email}
                  </a>
                </div>
              </div>
            </div>

            {/* Column 1: Explore */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-semibold text-ink">
                Explore
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    onClick={() => handleNav('destinations')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Featured Destinations
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('guides')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Editorial Travel Guides
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('itineraries')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Curated Itineraries
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('feed')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Travel Buddies
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 2: Services */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-semibold text-ink">
                Services
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    onClick={() => {
                      window.location.replace('https://flights.azraqtrips.com/?marker=765415&trs=565363&currency=bdt');
                    }}
                    className="hover:text-sea transition-colors cursor-pointer text-left"
                  >
                    Flight Discovery from DAC
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('packages')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Holiday Packages
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('visa')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Visa Assistance Desk
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('student-visa')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Student Visa Center
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNavToSection('discover', 'travel-essentials')}
                    className="hover:text-sea transition-colors cursor-pointer text-left"
                  >
                    Travel Essentials
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('planner')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    AI Itinerary Planner
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Support */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-semibold text-ink">
                Support
              </h4>
              <ul className="space-y-2 text-xs">
                <li><a href="/help" className="inline-flex min-h-11 items-center text-sea font-bold">Booking Help Center</a></li>
                <li>
                  <a
                    href={`https://wa.me/${AZRAQ_AGENCY_CONFIG.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sea hover:text-ink font-semibold transition-colors inline-flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp Concierge</span>
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => handleNav('contact')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Contact Travel Desk
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveLegalModal('faq')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Frequently Asked Questions
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Company & Legal */}
            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-semibold text-ink">
                Company
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    onClick={() => handleNav('about')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    About Azraq
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveLegalModal('privacy')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveLegalModal('terms')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Terms & Conditions
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveLegalModal('affiliate')}
                    className="hover:text-sea transition-colors cursor-pointer"
                  >
                    Affiliate Disclosure
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <section aria-label="Azraq Trips Android app" className="my-8 flex flex-col gap-5 rounded-2xl border border-sky-100 bg-sky-50 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex items-center gap-4">
              <img src="/icons/icon-192.png?v=08c" alt="" width="56" height="56" loading="lazy" className="h-14 w-14 shrink-0 rounded-2xl bg-white shadow-sm" />
              <div>
                <h3 className="text-lg font-bold leading-tight text-[#071A33]">Azraq Trips for Android</h3>
                <p className="mt-1 text-sm text-slate-600">Android 8.0+ · v1.1.0 · 113 KB</p>
              </div>
            </div>
            <a href="/downloads/AzraqTrips-1.1.0.apk" download="AzraqTrips-1.1.0.apk"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#075985] px-5 py-3 text-sm font-bold !text-white transition-colors hover:bg-[#0c4a6e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700">
              <Download size={19} aria-hidden="true" />
              Download APK
            </a>
          </section>

          <PartnerQuickLinks placement="footer" title="Travel partner links" dark showFlightAlternative />

          {/* Compliance & Partner Transparency */}
          <div className="text-xs text-muted leading-relaxed space-y-2 border-b border-line pb-8">
            <p>
              <strong className="text-muted">Transparency Notice:</strong> {AZRAQ_AGENCY_CONFIG.partnerDisclaimer}
            </p>
            <p className="text-slate-500">
              {AZRAQ_AGENCY_CONFIG.affiliateDisclosureText}
            </p>
          </div>

          {/* Bottom Bar: Copyright & Verified Status */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
            <p>© {currentYear} Azraq Tours & Travels. All rights reserved.</p>
            <div className="flex items-center gap-4 text-xs text-muted">
              <span>Licensed Travel Agency Desk</span>
              <span>•</span>
              <span>Dhaka, Bangladesh</span>
              <span>•</span>
              <button
                onClick={() => setActiveLegalModal('affiliate')}
                className="hover:text-ink underline cursor-pointer"
              >
                Affiliate Policy
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal & Compliance Modals */}
      {activeLegalModal && (
        <div className="fixed inset-0 z-50 bg-[#071A33]/70 flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl relative border border-slate-200">
            <button
              onClick={() => setActiveLegalModal(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-xl cursor-pointer"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {activeLegalModal === 'faq' && (
              <div className="space-y-3">
                <h3 className="text-xl font-normal font-serif-display text-[#071A33]">Frequently Asked Questions</h3>
                <div className="space-y-3 text-xs sm:text-sm text-slate-600 max-h-80 overflow-y-auto pr-1">
                  <div>
                    <p className="font-bold text-slate-800">How does Azraq flight search work?</p>
                    <p>Azraq aggregates live flight routes and rates via our licensed travel distribution partner network. You can book directly with verified partners or contact our Dhaka desk for offline holds.</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">How do I request a customized holiday package?</p>
                    <p>Click "Trip Planner" in the navigation bar or contact our Banani desk directly via WhatsApp.</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">What documents are required for Asian tourist visas?</p>
                    <p>Visit our Visa tab for complete embassy checklists including minimum bank balances, solvency certificates, employer NOCs, and passport validity rules.</p>
                  </div>
                </div>
              </div>
            )}

            {activeLegalModal === 'affiliate' && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[#17BEBB]">
                  <ShieldCheck className="w-5 h-5 text-[#071A33]" />
                  <h3 className="text-xl font-normal font-serif-display text-[#071A33]">Affiliate & Partner Disclosure</h3>
                </div>
                <div className="space-y-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  <p>
                    Azraq partners with global travel aggregators including Travelpayouts and Aviasales to provide transparent airfare and accommodation comparisons.
                  </p>
                  <p>
                    When you click on flight links and complete a purchase with our approved partners, Azraq may receive an affiliate referral commission at no extra cost to you.
                  </p>
                  <p className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500">
                    For direct offline booking assistance, corporate GDS ticketing, or invoice payments, please contact our Dhaka concierge desk.
                  </p>
                </div>
              </div>
            )}

            {activeLegalModal === 'privacy' && (
              <div className="space-y-3">
                <h3 className="text-xl font-normal font-serif-display text-[#071A33]">Privacy Policy</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Azraq collects traveler contact details and itinerary preferences strictly to issue flight reservations, package quotations, and visa support. We never sell or share your personal data with third-party marketers.
                </p>
              </div>
            )}

            {activeLegalModal === 'terms' && (
              <div className="space-y-3">
                <h3 className="text-xl font-normal font-serif-display text-[#071A33]">Terms & Conditions</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Package rates and hotel availability are subject to property verification until final booking confirmation. Visa issuance remains under the sole authority of the respective foreign embassy in Dhaka.
                </p>
              </div>
            )}

            <button
              onClick={() => setActiveLegalModal(null)}
              className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#071A33] hover:bg-[#073B4C] text-white text-xs font-bold transition-colors cursor-pointer mt-4"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
