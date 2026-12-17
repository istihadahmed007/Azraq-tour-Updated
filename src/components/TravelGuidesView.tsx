import { showCardPlaceholder } from '../utils/cardImage';
import React, { useState } from 'react';
import { TRAVEL_GUIDES, TravelGuide } from '../data/travelGuidesData';
import { Breadcrumbs } from './Breadcrumbs';
import { SEOHead } from './SEOHead';
import { getBreadcrumbSchema, SITE_URL } from '../lib/seo';
import { BookOpen, Clock, Calendar, ArrowRight, Sparkles, MapPin, Search } from 'lucide-react';

interface TravelGuidesViewProps {
  onSelectGuide: (slug: string) => void;
  onNavigateToView: (view: string) => void;
}

export const TravelGuidesView: React.FC<TravelGuidesViewProps> = ({
  onSelectGuide,
  onNavigateToView,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('All');

  const countries = ['All', ...Array.from(new Set(TRAVEL_GUIDES.map((g) => g.country)))];

  const filteredGuides = TRAVEL_GUIDES.filter((g) => {
    const matchesSearch =
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.metaDescription.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCountry = selectedCountry === 'All' || g.country === selectedCountry;
    return matchesSearch && matchesCountry;
  });

  const canonicalUrl = `${SITE_URL}/travel-guides`;

  const structuredData = [
    getBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Travel Guides', url: '/travel-guides' },
    ]),
  ];

  return (
    <div className="w-full bg-transparent min-h-screen pb-20">
      <SEOHead
        title="Travel Guides for Bangladeshi Travelers – AzraqTrips"
        description="Comprehensive, authentic travel guides for Bangladeshi travelers. Practical visa advice, Dhaka flight routes, BDT budget breakdowns, halal dining, and itinerary suggestions."
        canonical={canonicalUrl}
        keywords={[
          'Travel guides Bangladesh',
          'Malaysia travel guide Dhaka',
          'Thailand travel guide from Bangladesh',
          'Bali travel guide Bangladesh',
          'Singapore travel guide BD',
          'Japan travel guide Dhaka',
          'Dubai travel guide Bangladesh',
        ]}
        structuredData={structuredData}
      />

      {/* Header Banner */}
      <section className="bg-transparent text-ink pt-10 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Breadcrumbs
            items={[
              { name: 'Home', onClick: () => onNavigateToView('discover') },
              { name: 'Travel Guides' },
            ]}
            className="text-ink mb-6"
          />

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-sea text-xs font-medium mb-3">
              <BookOpen className="w-3.5 h-3.5" />
              <span>AzraqTrips Editorial Hub</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.02em] text-ink">
              Travel Guides for Bangladeshi Travelers
            </h1>
            <p className="mt-3 text-sm sm:text-base text-muted leading-relaxed max-w-2xl">
              Destination guides written for trips originating in Dhaka with embassy visa criteria, flight connections, BDT budgets, and local food tips.
            </p>
          </div>

          {/* Search & Country Filter Bar */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country, city, or topic..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white text-slate-900 placeholder-slate-400 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#17BEBB]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {countries.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCountry(c)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCountry === c
                      ? 'bg-white text-[#071A33]'
                      : 'bg-mist text-ink hover:bg-teal-50'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Guides Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGuides.map((guide) => (
            <article
              key={guide.slug}
              className="bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-[0_10px_28px_rgba(7,26,51,0.08)] border border-[#071A33]/10 hover:border-[#086788]/40 transition-all duration-200 flex flex-col group cursor-pointer"
              onClick={() => onSelectGuide(guide.slug)}
            >
              <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-900">
                <img
                  onError={showCardPlaceholder}
                  src={guide.featuredImage}
                  alt={guide.imageAlt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#071A33]/90 text-white text-xs font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 text-[#17BEBB]" />
                  <span>{guide.country}</span>
                </div>
                <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-white text-[#071A33] text-xs font-semibold flex items-center gap-1 border border-[#071A33]/10 tabular-nums">
                  <Clock className="w-3 h-3 text-[#086788]" />
                  <span>{guide.readingTimeMinutes} min read</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-semibold text-[#071A33] group-hover:text-[#086788] transition-colors leading-snug line-clamp-2">
                    {guide.title}
                  </h2>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {guide.metaDescription}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-[#071A33]/8 flex items-center justify-between text-xs font-semibold text-[#086788]">
                  <span className="flex items-center gap-1.5 text-slate-600">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Updated {guide.modifiedDate}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredGuides.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#071A33]/10 shadow-xs mt-6">
            <BookOpen className="w-10 h-10 text-[#086788] mx-auto mb-3" />
            <h3 className="font-semibold text-[#071A33] text-base">No guides found for "{searchQuery}"</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">Try clearing your search query or selecting another country.</p>
          </div>
        )}
      </main>
    </div>
  );
};
