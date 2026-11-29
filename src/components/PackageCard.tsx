import React from 'react';
import { TourPackage } from '../types';
import { getVisaFeeForDestination } from '../data/visaRequirementsData';
import {
  Calendar,
  MapPin,
  CheckCircle2,
  FileCheck,
  Heart,
  ArrowRight,
  Eye
} from 'lucide-react';
import { getOptimizedUnsplashUrl, getUnsplashSrcSet } from '../utils/imageOptimization';
import { usePackages } from '../context/PackageContext';

const formatDisplayLocation = (val?: string) => {
  if (!val) return '';
  return val
    .replace(/\bSrilanka\b/gi, 'Sri Lanka')
    .replace(/\bSingapure\b/gi, 'Singapore');
};

const FALLBACK_PACKAGE_IMAGE =
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=75';

interface PackageCardProps {
  pkg: TourPackage;
  onViewDetails: (pkg: TourPackage) => void;
  onRequestQuote: (pkg: TourPackage) => void;
}

export const PackageCard: React.FC<PackageCardProps> = ({
  pkg,
  onViewDetails,
  onRequestQuote,
}) => {
  const packageContext = usePackages();
  const isPackageSaved = packageContext?.isPackageSaved;
  const toggleSavePackage = packageContext?.toggleSavePackage;
  const isSaved = typeof isPackageSaved === 'function' ? isPackageSaved(pkg.id) : false;

  const displayImage =
    pkg.images && pkg.images.length > 0
      ? pkg.images[0]
      : FALLBACK_PACKAGE_IMAGE;

  return (
    <div className="group ocean-card rounded-2xl overflow-hidden flex flex-col h-full">
      {/* Hero Image & Badges */}
      <div className="relative h-56 sm:h-60 overflow-hidden bg-slate-900">
        <img
          src={getOptimizedUnsplashUrl(displayImage, 800, 75)}
          srcSet={getUnsplashSrcSet(displayImage, [400, 800, 1000], 75)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
          alt={pkg.package_name}
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.dataset.fallbackApplied) return;
            img.dataset.fallbackApplied = '1';
            img.srcset = '';
            img.src = FALLBACK_PACKAGE_IMAGE;
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/85 via-transparent to-transparent" />

        {/* Destination & Country Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10 pr-14">
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#071A33] text-white flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-[#17BEBB]" />
            {formatDisplayLocation(pkg.destination_name)}
          </span>
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-white/95 text-[#071A33] border border-[#071A33]/10">
            {formatDisplayLocation(pkg.country)}
          </span>
        </div>

        {/* Wishlist Button (min 44x44px tap target) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (typeof toggleSavePackage === 'function') {
              toggleSavePackage(pkg.id);
            }
          }}
          type="button"
          aria-label={isSaved ? 'Remove from saved trips' : 'Save trip to wishlist'}
          className="absolute top-2.5 right-2.5 z-20 min-h-[44px] min-w-[44px] p-2.5 rounded-full bg-white hover:bg-[#FAF8F5] border border-[#071A33]/12 text-slate-700 flex items-center justify-center shadow-sm transition-colors cursor-pointer"
        >
          <Heart className={`w-4.5 h-4.5 ${isSaved ? 'fill-rose-600 text-rose-600' : 'text-slate-700'}`} />
        </button>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-3 right-3 z-10 bg-[#071A33]/92 border border-white/15 rounded-xl px-3.5 py-1.5 shadow-sm text-right">
          <p className="text-[11px] font-medium text-[#17BEBB]">From</p>
          <p className="text-base font-semibold text-white font-sans leading-tight tabular-nums">
            {pkg.currency === 'BDT' ? '৳' : pkg.currency || '৳'}{' '}
            {pkg.price.toLocaleString()}
            <span className="text-[11px] font-normal text-slate-300"> / pax</span>
          </p>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4 bg-white">
        <div className="space-y-2.5">
          {/* Package Title */}
          <h3
            onClick={() => onViewDetails(pkg)}
            className="text-lg font-semibold text-[#071A33] group-hover:text-[#086788] transition-colors line-clamp-2 cursor-pointer leading-snug"
          >
            {pkg.package_name}
          </h3>

          {/* Meta Bar */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-700 font-medium">
            <span className="flex items-center gap-1.5 bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-[#071A33]/10 text-[#071A33]">
              <Calendar className="w-3.5 h-3.5 text-[#086788]" />
              {pkg.duration}
            </span>
            <span className="flex items-center gap-1.5 bg-[#FAF8F5] text-[#071A33] px-2.5 py-1 rounded-lg border border-[#071A33]/10 text-[11px] font-medium">
              <FileCheck className="w-3.5 h-3.5 text-[#086788]" />
              Visa: {pkg.visa_fee || getVisaFeeForDestination(pkg.country || pkg.destination_name)}
            </span>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 font-sans">
            {pkg.description}
          </p>

          {/* Highlights */}
          {pkg.highlights && pkg.highlights.length > 0 && (
            <div className="pt-2.5 border-t border-[#071A33]/8 space-y-1">
              {pkg.highlights.slice(0, 2).map((hl, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#086788] shrink-0 mt-0.5" />
                  <span className="truncate">{hl}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-[#071A33]/8 grid grid-cols-2 gap-2">
          <button
            onClick={() => onViewDetails(pkg)}
            type="button"
            className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-[#FAF8F5] hover:bg-slate-100 text-[#071A33] font-semibold text-xs border border-[#071A33]/12 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5 text-slate-600" />
            <span>Itinerary</span>
          </button>

          <button
            onClick={() => onRequestQuote(pkg)}
            type="button"
            className="w-full min-h-[44px] py-2 px-3 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Book / Quote</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#17BEBB]" />
          </button>
        </div>
      </div>
    </div>
  );
};
