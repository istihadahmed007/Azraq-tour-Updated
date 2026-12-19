import { showCardPlaceholder } from '../utils/cardImage';
import React, { useState } from 'react';
import { usePackages } from '../context/PackageContext';
import { PackageCard } from './PackageCard';
import { PackageDetailModal } from './PackageDetailModal';
import { PackageQuotationModal } from './PackageQuotationModal';
import { PackageComparisonModal } from './PackageComparisonModal';
import { NavView, TourPackage } from '../types';
import { SEOHead } from './SEOHead';
import { getTourPackageSchema } from '../lib/seo';
import { PackagesVisaSegmentBar } from './shared/PackagesVisaSegmentBar';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Sparkles,
  FileText,
  DollarSign,
  Compass,
  RefreshCw,
  Scale,
} from 'lucide-react';
import { getOptimizedUnsplashUrl, getUnsplashSrcSet } from '../utils/imageOptimization';
import { RouteLineMotif } from './shared/RouteLineMotif';

const formatPackageLabel = (value: string) =>
  value.replace(/\bSrilanka\b/gi, 'Sri Lanka').replace(/\bSingapure\b/gi, 'Singapore');


interface PackagesViewProps {
  onNavigateToView?: (view: NavView, extra?: any) => void;
}

export const PackagesView: React.FC<PackagesViewProps> = ({ onNavigateToView }) => {
  const {
    packages,
    destinations,
    allCountries,
    searchQuery,
    setSearchQuery,
    selectedCountry,
    setSelectedCountry,
    selectedDestinationId,
    setSelectedDestinationId,
    selectedDuration,
    setSelectedDuration,
    maxPriceFilter,
    setMaxPriceFilter,
    filteredPackages,
    activePackageModal,
    setActivePackageModal,
    activeQuotationModal,
    setActiveQuotationModal,
    clearAllPackages,
  } = usePackages();

  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const toggleCompare = (pkgId: string) => {
    setSelectedForCompare((prev) =>
      prev.includes(pkgId) ? prev.filter((id) => id !== pkgId) : prev.length < 3 ? [...prev, pkgId] : prev
    );
  };

  const packagesToCompare = packages.filter((p) => selectedForCompare.includes(p.id));

  return (
    <div className="w-full min-h-screen pb-20 pt-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
      <SEOHead
        title="Asian Holiday Tour Packages from Dhaka – Verified PDF Itineraries | Azraq Trips"
        description="Browse all-inclusive verified holiday tour packages from Bangladesh. Complete day-by-day itineraries, 4-star hotel stays, airport transfers, and visa checklists in BDT (৳)."
        canonical="https://www.azraqtrips.com/packages"
        structuredData={
          packages.length > 0
            ? getTourPackageSchema(
                packages[0].package_name,
                packages[0].overview || 'Curated Asian Holiday Tour Package',
                packages[0].price,
                packages[0].currency || 'BDT',
                packages[0].images?.[0]
              )
            : undefined
        }
      />

      {/* Unified 3-Segment Switcher: Holiday Packages · Tourist Visa · Student Visa */}
      <PackagesVisaSegmentBar activeSegment="packages" onNavigate={onNavigateToView} />

      {/* Hero Banner */}
      <section aria-labelledby="packages-hero-heading" className="relative rounded-2xl sm:rounded-3xl overflow-hidden liquid-glass-dark p-6 sm:p-10 text-white">
        <div className="relative z-10 max-w-3xl space-y-4">
          <RouteLineMotif
            origin="DAC"
            destination="Asia"
            label="Curated Holiday Programs"
            tone="dark"
          />

          <h1 id="packages-hero-heading" className="text-3xl sm:text-5xl font-semibold text-white tracking-[-0.02em] font-manrope">
            Explore Curated Tour Packages
          </h1>

          <p className="text-sm sm:text-base text-slate-200 font-normal leading-relaxed">
            Browse multi-day itineraries, accommodation tiers, and transparent BDT package rates coordinated from our Dhaka desk.
          </p>

          {/* Quick Metrics Badge */}
          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-white">
            <span className="flex items-center gap-1.5 bg-white/10 px-3.5 py-1.5 rounded-xl border border-white/15 text-white font-semibold text-xs sm:text-sm tabular-nums">
              <Compass className="w-4 h-4 text-[#17BEBB]" aria-hidden="true" />
              {filteredPackages.length === packages.length
                ? `${packages.length} Tour Packages Available`
                : `${filteredPackages.length} of ${packages.length} Packages Showing`}
            </span>
            <span className="flex items-center gap-1.5 bg-white/8 px-3 py-1.5 rounded-xl border border-white/12 text-slate-200 tabular-nums">
              <MapPin className="w-4 h-4 text-[#17BEBB]" aria-hidden="true" />
              {destinations.length} Destinations ({allCountries.length} Countries)
            </span>
          </div>
        </div>
      </section>

      {/* Filter and Search Control Bar */}
      <section aria-label="Search and Filter Tour Packages" className="liquid-glass p-5 rounded-2xl space-y-4">
        {/* Search Input */}
        <div className="relative w-full">
          <label htmlFor="package-search-input" className="sr-only">
            Search tour packages
          </label>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#086788]" aria-hidden="true" />
          <input
            id="package-search-input"
            name="searchQuery"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by package name, destination, country, or hotel..."
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-[#071A33] placeholder-slate-400 text-sm focus:outline-none focus:border-[#086788] focus:bg-white transition-colors focus-visible:ring-2 focus-visible:ring-[#086788]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-[#071A33] cursor-pointer focus-visible:ring-2 focus-visible:ring-[#086788] focus-visible:outline-none rounded"
              aria-label="Clear package search query"
            >
              Clear
            </button>
          )}
        </div>

        {/* Selectors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-3 border-t border-[#071A33]/8">
          {/* Country Filter */}
          <div>
            <label htmlFor="package-country-select" className="block text-xs font-semibold text-[#071A33] mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#086788]" aria-hidden="true" />
              Country
            </label>
            <select
              id="package-country-select"
              name="country"
              value={selectedCountry}
              onChange={(e) => {
                setSelectedCountry(e.target.value);
                setSelectedDestinationId('All');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-[#071A33] text-sm font-medium focus:outline-none focus:border-[#086788] focus:bg-white cursor-pointer focus-visible:ring-2 focus-visible:ring-[#086788]"
            >
              <option value="All">All Countries ({allCountries.length})</option>
              {allCountries.map((country) => (
                <option key={country} value={country}>
                  {formatPackageLabel(country)}
                </option>
              ))}
            </select>
          </div>

          {/* Destination Filter */}
          <div>
            <label htmlFor="package-destination-select" className="block text-xs font-semibold text-[#071A33] mb-1.5 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[#086788]" aria-hidden="true" />
              Destination
            </label>
            <select
              id="package-destination-select"
              name="destination"
              value={selectedDestinationId}
              onChange={(e) => setSelectedDestinationId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-[#071A33] text-sm font-medium focus:outline-none focus:border-[#086788] focus:bg-white cursor-pointer focus-visible:ring-2 focus-visible:ring-[#086788]"
            >
              <option value="All">All Destinations ({destinations.length})</option>
              {destinations
                .filter((d) => selectedCountry === 'All' || d.country === selectedCountry)
                .map((d) => (
                  <option key={d.id} value={d.id}>
                    {formatPackageLabel(d.name)} ({d.packageCount} pkg)
                  </option>
                ))}
            </select>
          </div>

          {/* Duration Filter */}
          <div>
            <label htmlFor="package-duration-select" className="block text-xs font-semibold text-[#071A33] mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#086788]" aria-hidden="true" />
              Duration
            </label>
            <select
              id="package-duration-select"
              name="duration"
              value={selectedDuration}
              onChange={(e) => setSelectedDuration(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-[#071A33] text-sm font-medium focus:outline-none focus:border-[#086788] focus:bg-white cursor-pointer focus-visible:ring-2 focus-visible:ring-[#086788]"
            >
              <option value="All">All Durations</option>
              <option value="Short (1-3 Days)">Short (1-3 Days)</option>
              <option value="Medium (4-6 Days)">Medium (4-6 Days)</option>
              <option value="Long (7+ Days)">Long (7+ Days)</option>
            </select>
          </div>

          {/* Price Range Slider */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="package-price-range" className="text-xs font-semibold text-[#071A33] flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-[#086788]" aria-hidden="true" />
                Max Price
              </label>
              <span className="text-xs font-mono font-semibold text-[#086788] tabular-nums">
                ৳ {maxPriceFilter.toLocaleString()}
              </span>
            </div>
            <input
              id="package-price-range"
              type="range"
              min={2000}
              max={100000}
              step={1000}
              value={maxPriceFilter}
              onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
              className="w-full accent-[#086788] cursor-pointer"
            />
          </div>
        </div>

        {/* Active Filters Pill Bar */}
        {(selectedCountry !== 'All' ||
          selectedDestinationId !== 'All' ||
          selectedDuration !== 'All' ||
          searchQuery !== '' ||
          maxPriceFilter < 100000) && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-500">Active Filters:</span>
            {selectedCountry !== 'All' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EAF7FF] text-[#0759B8] border border-[#CDE9FB]">
                Country: {selectedCountry}
              </span>
            )}
            {selectedDestinationId !== 'All' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EAF7FF] text-[#0759B8] border border-[#CDE9FB]">
                Destination: {destinations.find((d) => d.id === selectedDestinationId)?.name || selectedDestinationId}
              </span>
            )}
            {selectedDuration !== 'All' && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#EAF7FF] text-[#0759B8] border border-[#CDE9FB]">
                Duration: {selectedDuration}
              </span>
            )}
            {maxPriceFilter < 100000 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Under ৳ {maxPriceFilter.toLocaleString()}
              </span>
            )}
            <button
              onClick={() => {
                setSelectedCountry('All');
                setSelectedDestinationId('All');
                setSelectedDuration('All');
                setMaxPriceFilter(100000);
                setSearchQuery('');
              }}
              className="px-2.5 py-0.5 rounded-full text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Featured Destinations Row */}
      {destinations.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#071A33] flex items-center gap-2 font-manrope">
              <Compass className="w-5 h-5 text-[#086788]" />
              Popular Destinations ({destinations.length})
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {destinations.map((dest) => {
              const isSelected = selectedDestinationId === dest.id;
              return (
                <button
                  key={dest.id}
                  onClick={() => {
                    if (isSelected) {
                      setSelectedDestinationId('All');
                    } else {
                      setSelectedDestinationId(dest.id);
                      setSelectedCountry(dest.country);
                    }
                  }}
                  className={`relative rounded-xl overflow-hidden h-28 border text-left group transition-colors cursor-pointer bg-[#071A33] ${
                    isSelected
                      ? 'border-[#086788] ring-2 ring-[#086788]/40'
                      : 'border-[#071A33]/12 hover:border-[#086788]/60'
                  }`}
                >
                  <img
                    src={getOptimizedUnsplashUrl(dest.image, 300, 70)}
                    srcSet={getUnsplashSrcSet(dest.image, [200, 350], 70)}
                    sizes="(max-width: 640px) 120px, 160px"
                    alt={formatPackageLabel(dest.name)}
                    loading="lazy"
                    onError={showCardPlaceholder}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/92 via-[#071A33]/35 to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5">
                    <p className="text-xs font-semibold text-white truncate">{formatPackageLabel(dest.name)}</p>
                    <p className="text-[11px] text-slate-200 font-medium">{formatPackageLabel(dest.country)}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tour Packages Grid Header & Compare Trigger */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-[#071A33] flex items-center gap-2 font-manrope">
            <Sparkles className="w-5 h-5 text-[#086788]" />
            Tour Packages List ({filteredPackages.length})
          </h2>

          <div className="flex items-center gap-2">
            {selectedForCompare.length > 0 && (
              <button
                onClick={() => setIsCompareModalOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#086788] hover:bg-[#071A33] text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Scale className="w-4 h-4 text-[#17BEBB]" />
                <span>Compare Selected ({selectedForCompare.length}/3)</span>
              </button>
            )}

            {filteredPackages.length >= 2 && selectedForCompare.length === 0 && (
              <button
                onClick={() => {
                  setSelectedForCompare(filteredPackages.slice(0, 3).map((p) => p.id));
                  setIsCompareModalOpen(true);
                }}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#FAF8F5] text-[#071A33] border border-[#071A33]/15 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Scale className="w-4 h-4 text-[#086788]" />
                <span>Quick Compare Top 3</span>
              </button>
            )}
          </div>
        </div>

        {filteredPackages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPackages.map((pkg) => {
              const isCompared = selectedForCompare.includes(pkg.id);
              return (
                <div key={pkg.id} className="flex flex-col gap-2">
                  <div className="flex-1 flex flex-col">
                    <PackageCard
                      pkg={pkg}
                      onViewDetails={setActivePackageModal}
                      onRequestQuote={setActiveQuotationModal}
                    />
                  </div>
                  {/* Aligned Compare Toggle (no overlap with photo heart icon) */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleCompare(pkg.id);
                    }}
                    className={`w-full min-h-[40px] py-2 px-3 rounded-xl text-xs font-semibold border transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                      isCompared
                        ? 'bg-[#086788] text-white border-[#086788]'
                        : 'bg-white hover:bg-[#FAF8F5] text-[#071A33] border-[#071A33]/12'
                    }`}
                    title="Add to side-by-side comparison"
                  >
                    <Scale className="w-3.5 h-3.5" />
                    <span>{isCompared ? 'Added to Comparison' : 'Add to Compare'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#071A33]/10 p-12 text-center space-y-4 max-w-xl mx-auto shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#FAF8F5] text-[#086788] border border-[#071A33]/10 flex items-center justify-center mx-auto">
              <Compass className="w-6 h-6" strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-semibold text-[#071A33]">No Tour Packages Found</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              No tour packages matched your selected search criteria or price filters. Reset your filters to browse all itineraries.
            </p>
            <button
              onClick={() => {
                setSelectedCountry('All');
                setSelectedDestinationId('All');
                setSelectedDuration('All');
                setMaxPriceFilter(100000);
                setSearchQuery('');
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              Show All Packages
            </button>
          </div>
        )}
      </div>

      {/* Active Modals */}
      <PackageDetailModal
        pkg={activePackageModal}
        onClose={() => setActivePackageModal(null)}
        onRequestQuote={setActiveQuotationModal}
      />

      <PackageQuotationModal
        pkg={activeQuotationModal}
        onClose={() => setActiveQuotationModal(null)}
      />

      <PackageComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        packages={packagesToCompare.length > 0 ? packagesToCompare : filteredPackages.slice(0, 3)}
        onRequestQuote={(pkg) => {
          setIsCompareModalOpen(false);
          setActiveQuotationModal(pkg);
        }}
      />
    </div>
  );
};
