import { showCardPlaceholder } from '../../utils/cardImage';
import React from 'react';
import { BookOpen, Clock, ArrowRight, Plane, Sparkles } from 'lucide-react';
import { TRAVEL_GUIDES, TravelGuide } from '../../data/travelGuidesData';
import { getOptimizedUnsplashUrl } from '../../utils/imageOptimization';

interface EditorialStoriesSectionProps {
  onSelectGuide?: (slug: string) => void;
  onNavigateToGuides?: () => void;
}

export const EditorialStoriesSection: React.FC<EditorialStoriesSectionProps> = ({
  onSelectGuide,
  onNavigateToGuides,
}) => {
  // Use real editorial guides from our dataset
  const featuredGuide = TRAVEL_GUIDES[0]; // Malaysia or first guide
  const secondaryGuides = TRAVEL_GUIDES.slice(1, 4); // Thailand, Bali, Singapore

  const handleGuideClick = (slug: string) => {
    if (onSelectGuide) {
      onSelectGuide(slug);
    } else if (onNavigateToGuides) {
      onNavigateToGuides();
    }
  };

  return (
    <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#086788]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Travel Stories &amp; Insights</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#071A33] tracking-[-0.02em]">
            Practical Guides for Bangladeshi Travelers
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 font-inter max-w-xl">
            Written for trips originating from Dhaka with flight timings, embassy visa rules, and BDT cost estimates.
          </p>
        </div>

        {onNavigateToGuides && (
          <button
            type="button"
            onClick={onNavigateToGuides}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-[#071A33] hover:text-white text-[#071A33] border border-[#071A33]/15 font-semibold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-2 self-start sm:self-auto group"
          >
            <span>All Travel Guides</span>
            <ArrowRight className="w-4 h-4 text-[#086788] group-hover:text-[#17BEBB]" />
          </button>
        )}
      </div>

      {/* Editorial Grid: 1 Large Feature + 3 Column Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Main Featured Editorial Story */}
        {featuredGuide && (
          <div
            onClick={() => handleGuideClick(featuredGuide.slug)}
            className="lg:col-span-7 group cursor-pointer rounded-2xl overflow-hidden ocean-card flex flex-col justify-between"
          >
            <div className="relative h-64 sm:h-80 md:h-96 w-full overflow-hidden bg-slate-900">
              <img
                onError={showCardPlaceholder}
                src={getOptimizedUnsplashUrl(featuredGuide.featuredImage, 1000, 80)}
                alt={featuredGuide.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/92 via-[#071A33]/35 to-transparent" />
              
              <div className="absolute top-4 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-white text-[#071A33] text-xs font-semibold">
                  {featuredGuide.country}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#071A33]/85 text-white text-xs font-medium flex items-center gap-1 border border-white/15 tabular-nums">
                  <Clock className="w-3 h-3 text-[#17BEBB]" />
                  {featuredGuide.readingTimeMinutes} min read
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 text-white space-y-2">
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-semibold tracking-[-0.015em] leading-snug group-hover:text-[#17BEBB] transition-colors">
                  {featuredGuide.title}
                </h3>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-4 flex-1 flex flex-col justify-between">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-inter line-clamp-3">
                {featuredGuide.intro}
              </p>

              <div className="pt-4 border-t border-[#071A33]/8 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-600 font-inter">
                  <Plane className="w-4 h-4 text-[#086788]" />
                  <span className="font-medium text-slate-800">Departure:</span>
                  <span>Dhaka (DAC)</span>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#086788] group-hover:text-[#071A33] transition-colors">
                  <span>Read Full Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Secondary Column: 3 Editorial Cards */}
        <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
          {secondaryGuides.map((guide) => (
            <div
              key={guide.slug}
              onClick={() => handleGuideClick(guide.slug)}
              className="group cursor-pointer p-4 sm:p-5 rounded-2xl ocean-card flex items-center gap-4"
            >
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-slate-900 relative">
                <img
                  onError={showCardPlaceholder}
                  src={getOptimizedUnsplashUrl(guide.featuredImage, 300, 75)}
                  alt={guide.imageAlt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#086788]">
                    {guide.country}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="text-xs text-slate-500 font-medium tabular-nums">
                    {guide.readingTimeMinutes} min read
                  </span>
                </div>

                <h4 className="text-sm sm:text-base font-semibold text-[#071A33] group-hover:text-[#086788] transition-colors font-inter line-clamp-2 leading-snug">
                  {guide.title}
                </h4>

                <p className="text-xs text-slate-500 line-clamp-1 font-inter">
                  {guide.destination}
                </p>
              </div>

              <div className="shrink-0 pl-1 text-slate-400 group-hover:text-[#086788] transition-colors">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
