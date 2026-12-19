import { LiveHotelSearch } from './LiveHotelSearch';
import { type HotelSearch } from '../utils/hotelSearch';
import { reportEnquiry } from '../services/nexus';
import React, { useState } from 'react';
import { SEOHead } from './SEOHead';
import { Breadcrumbs } from './Breadcrumbs';
import { SITE_URL, getBreadcrumbSchema } from '../lib/seo';
import { hotelService } from '../services/hotelService';
import { useAuth } from '../context/AuthContext';
import { KlookActivitiesWidget, KlookWidgetFallbackCard } from './KlookActivitiesWidget';
import { ErrorBoundary } from './shared/ErrorBoundary';
import { Building2, X } from 'lucide-react';

interface HotelsViewProps {
  initialSearch?: HotelSearch;
  onNavigateToView?: (view: string) => void;
}

export const HotelsView: React.FC<HotelsViewProps> = ({ onNavigateToView, initialSearch }) => {
  const { user, showToast } = useAuth();
  const [activeHotelQuote, setActiveHotelQuote] = useState<HotelSearch | null>(null);
  const submitting = React.useRef(false);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [quoteForm, setQuoteForm] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    specialNotes: '',
  });

  const handleSubmitHotelQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeHotelQuote || isSubmittingQuote) return;

    if (!quoteForm.name.trim() || !quoteForm.phone.trim()) {
      showToast('Please provide your name and contact phone number.', 'error');
      return;
    }

    if (quoteForm.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(quoteForm.email.trim())) {
      showToast('Please enter a valid email address or leave blank for WhatsApp inquiry.', 'error');
      return;
    }

    if (submitting.current) return;
    submitting.current = true;
    setIsSubmittingQuote(true);
    try {
      const res = await hotelService.requestHotelQuote({
        customerName: quoteForm.name.trim(),
        email: quoteForm.email.trim() || undefined,
        phone: quoteForm.phone.trim(),
        destination: activeHotelQuote.city,
        checkInDate: activeHotelQuote.checkIn,
        checkOutDate: activeHotelQuote.checkOut,
        guestsCount: activeHotelQuote.guests,
        roomsCount: activeHotelQuote.rooms,
        specialRequests: quoteForm.specialNotes,
      });

      reportEnquiry('hotel', res, { name: quoteForm.name, phone: quoteForm.phone, email: quoteForm.email });
      const genuineId = res.id || res.quote?.id || 'SUBMITTED';
      showToast(`Hotel quote request for ${activeHotelQuote.city} submitted! Reference ID: ${genuineId}. Our Dhaka desk will contact you via WhatsApp.`, 'success');
      setActiveHotelQuote(null);
    } catch (err: any) {
      showToast(err.message || 'Could not submit quote. Please contact +880 1851-172032 directly.', 'error');
    } finally {
      submitting.current = false;
      setIsSubmittingQuote(false);
    }
  };

  const canonicalUrl = `${SITE_URL}/hotels`;
  const structuredData = [
    getBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Hotels & Resorts', url: '/hotels' },
    ]),
  ];

  return (
    <div className="w-full bg-transparent min-h-screen pb-24 text-slate-900">
      <SEOHead
        title="Hotels & Resorts for Bangladeshi Travelers – AzraqTrips"
        description="Search live hotel rates by destination, dates and guests. Compare rooms and cancellation terms with Azraq Trips on Nuitée, or request a quote from our Dhaka team."
        canonical={canonicalUrl}
        keywords={[
          'Bangkok hotels for Bangladeshi',
          'Kuala Lumpur hotels BDT',
          'Singapore hotels halal breakfast',
          'Bali luxury resorts Dhaka',
          'Dubai hotels Burj view',
          'Coxs Bazar 5 star hotel booking',
        ]}
        structuredData={structuredData}
      />

      {/* Hero Search Section */}
      <section className="bg-transparent text-ink pt-8 pb-12 px-4 sm:px-6 lg:px-8 border-b border-line">
        <div className="max-w-7xl mx-auto space-y-6">
          <Breadcrumbs
            items={[
              { name: 'Home', onClick: () => onNavigateToView && onNavigateToView('discover') },
              { name: 'Hotels & Resorts' },
            ]}
            className="text-muted"
          />

          <div className="rounded-3xl bg-cover bg-center p-4 sm:p-9 shadow-lg" style={{backgroundImage:"linear-gradient(105deg,rgba(4,27,52,.85),rgba(6,55,73,.34)),url('/images/hero/coast.webp')"}}>
            <p className="text-xs font-bold tracking-[.16em] uppercase !text-white">Azraq Trips · Hotels &amp; Resorts</p>
            <h1 className="mt-2 mb-6 text-3xl sm:text-5xl tracking-tight font-manrope font-bold !text-white">Where will you stay?</h1>
            <div className="rounded-2xl bg-white/95 backdrop-blur-md p-4 sm:p-6">
              <LiveHotelSearch initial={initialSearch} onQuote={setActiveHotelQuote}/>
            </div>
          </div>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="pt-4">
          <ErrorBoundary fallback={<KlookWidgetFallbackCard />}>
            <KlookActivitiesWidget />
          </ErrorBoundary>
        </div>
      </div>

      {/* Hotel Quote Modal */}
      {activeHotelQuote && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-[#071A33]/70">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-6 sm:p-8 shadow-xl border border-[#071A33]/12 space-y-5 relative">
            <button
              type="button"
              onClick={() => setActiveHotelQuote(null)}
              aria-label="Close quote request" className="absolute top-5 right-5 p-3.5 rounded-full text-slate-400 hover:text-slate-700 bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0759B8]">
                <Building2 className="w-3.5 h-3.5" />
                <span>Azraq Hotel Concierge</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 font-poppins">
                Request a quote for {activeHotelQuote.city}
              </h3>
              <p className="text-xs text-slate-500">
                {activeHotelQuote.checkIn} → {activeHotelQuote.checkOut} · Adults {activeHotelQuote.guests} · Rooms {activeHotelQuote.rooms}
              </p>
              <p className="text-sm text-slate-600">Our Dhaka team will confirm rates. A request does not reserve a room.</p>
            </div>

            <form onSubmit={handleSubmitHotelQuote} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={quoteForm.name}
                  onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                  placeholder="e.g. Istihad Ahmed"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0759B8]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">WhatsApp Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={quoteForm.phone}
                    onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                    placeholder="+880 1851-172032"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0759B8]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={quoteForm.email}
                    onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                    placeholder="name@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0759B8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Special Requests (e.g. Twin beds, Early check-in, Airport pickup)
                </label>
                <textarea
                  rows={2}
                  value={quoteForm.specialNotes}
                  onChange={(e) => setQuoteForm({ ...quoteForm, specialNotes: e.target.value })}
                  placeholder="Preferred hotel, room type or meal preferences..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-[#0759B8]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveHotelQuote(null)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingQuote}
                  className="px-6 py-2.5 rounded-xl bg-[#0759B8] hover:bg-blue-700 text-white font-extrabold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{isSubmittingQuote ? 'Submitting...' : 'Request quote'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
