import { showCardPlaceholder } from '../utils/cardImage';
import React, { useState, useMemo } from 'react';
import { Destination } from '../types';
import { Search, MapPin, ArrowRight, Star, Sparkles, Filter } from 'lucide-react';
import { getOptimizedUnsplashUrl, getUnsplashSrcSet } from '../utils/imageOptimization';
import { SEOHead } from './SEOHead';
import { Breadcrumbs } from './Breadcrumbs';
import { getBreadcrumbSchema, SITE_URL } from '../lib/seo';

interface DestinationsViewProps {
  destinations: Destination[];
  onSelectDestination: (destination: Destination) => void;
  onPlanTripPrompt: (promptText: string) => void;
}

export const DestinationsView: React.FC<DestinationsViewProps> = ({
  destinations,
  onSelectDestination,
  onPlanTripPrompt,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedCountry, setSelectedCountry] = useState<string>('All');

  const categories = ['All', 'Beach', 'City', 'Culture', 'Nature', 'Luxury'];

  const countries = useMemo(() => {
    const set = new Set<string>();
    destinations.forEach((d) => {
      if (d.country) set.add(d.country);
    });
    return ['All', ...Array.from(set).sort()];
  }, [destinations]);

  const filteredDestinations = useMemo(() => {
    return destinations.filter((d) => {
      const matchCat = selectedCategory === 'All' || d.category === selectedCategory;
      const matchCountry = selectedCountry === 'All' || d.country === selectedCountry;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      return matchCat && matchCountry && matchQuery;
    });
  }, [destinations, selectedCategory, selectedCountry, searchQuery]);

  const canonicalUrl = `${SITE_URL}/destinations`;

  const structuredData = [
    getBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Destinations', url: '/destinations' },
    ]),
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 animate-fadeIn">
      <SEOHead
        title="Top Travel Destinations for Bangladeshi Tourists – AzraqTrips"
        description="Discover top vacation destinations for Bangladeshi travelers. Direct flights from Dhaka, BDT budget calculators, visa guidelines, and seasonal weather forecasts."
        canonical={canonicalUrl}
        keywords={[
          'Travel destinations Bangladesh',
          'Tour packages Dhaka',
          'Best holiday spots for Bangladeshis',
          'Malaysia Thailand Bali Singapore Dubai travel',
        ]}
        structuredData={structuredData}
      />

      <Breadcrumbs
        items={[
          { name: 'Home', url: '/' },
          { name: 'Destinations' },
        ]}
      />

      {/* Header */}
      <div className="max-w-3xl space-y-2.5">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#086788]">
          <MapPin className="w-3.5 h-3.5" />
          <span>Destination Catalog</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#071A33] tracking-[-0.02em]">
          Explore Asian Destinations
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Handcrafted escapes with visa guidelines, seasonal weather forecasts, and direct flights from Dhaka.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between liquid-glass p-4 rounded-2xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by city or country (e.g. Bali, Bangkok, Dubai)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-sm text-[#071A33] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#086788]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#071A33] text-white font-semibold'
                  : 'bg-[#FAF8F5] text-slate-700 hover:bg-slate-100 hover:text-[#071A33] border border-[#071A33]/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Clean Destination Cards */}
      {filteredDestinations.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-[#071A33]/10 p-8 space-y-3 shadow-xs">
          <p className="text-base font-semibold text-[#071A33]">No destinations found</p>
          <p className="text-xs text-slate-600">
            Try adjusting your search criteria or category filter.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
            }}
            className="px-4 py-2 rounded-lg bg-[#FAF8F5] border border-[#071A33]/12 text-[#086788] font-semibold text-xs hover:bg-slate-100 cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDestinations.map((dest) => (
            <div
              key={dest.id}
              className="group ocean-card rounded-2xl overflow-hidden flex flex-col justify-between"
            >
              {/* Image Container */}
              <div
                className="relative h-48 sm:h-52 overflow-hidden bg-slate-900 cursor-pointer"
                onClick={() => onSelectDestination(dest)}
              >
                <img
                  onError={showCardPlaceholder}
                  src={getOptimizedUnsplashUrl(dest.imageUrl, 600, 80)}
                  srcSet={getUnsplashSrcSet(dest.imageUrl, [300, 600, 800], 80)}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                  alt={dest.name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#071A33]/90 text-white text-xs font-semibold flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#17BEBB]" />
                  <span>{dest.country}</span>
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white text-[#071A33] text-xs font-semibold flex items-center gap-1 border border-[#071A33]/10 tabular-nums">
                  <Star className="w-3 h-3 fill-[#086788] text-[#086788]" />
                  <span>{dest.rating}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                <div className="space-y-1.5">
                  <h3
                    onClick={() => onSelectDestination(dest)}
                    className="text-lg font-semibold text-[#071A33] group-hover:text-[#086788] transition-colors cursor-pointer"
                  >
                    {dest.name}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {dest.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#071A33]/8 flex items-center justify-between">
                  <span className="text-xs text-slate-600">
                    Visa: <strong className="text-[#071A33] font-mono">{dest.visaFee || 'Available'}</strong>
                  </span>
                  <button
                    onClick={() => onSelectDestination(dest)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#086788] hover:text-[#071A33] cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
