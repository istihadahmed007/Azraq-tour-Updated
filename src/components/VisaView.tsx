import React, { useState } from 'react';
import {
  CANONICAL_COUNTRY_VISAS,
  CanonicalCountryVisa,
  VisaCategoryVariant,
  OFFICIAL_VISA_DISCLAIMER
} from '../data/visaRequirementsData';
import {
  FileCheck2,
  Search,
  CheckCircle2,
  Clock,
  DollarSign,
  ShieldCheck,
  ArrowRight,
  Building,
  ExternalLink,
  Calendar,
  AlertCircle,
  Sparkles,
  Info,
  GraduationCap
} from 'lucide-react';
import { SEOHead } from './SEOHead';
import { Breadcrumbs } from './Breadcrumbs';
import { getBreadcrumbSchema, SITE_URL } from '../lib/seo';

interface VisaViewProps {
  onOpenVisaQuote: (country?: string) => void;
  onNavigateToView?: (view: string, extra?: any) => void;
}

export const VisaView: React.FC<VisaViewProps> = ({ onOpenVisaQuote, onNavigateToView }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CanonicalCountryVisa>(CANONICAL_COUNTRY_VISAS[0]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(CANONICAL_COUNTRY_VISAS[0].primaryCategory.id);
  const [activeTab, setActiveTab] = useState<'general' | 'job' | 'business' | 'student'>('general');

  const filteredCountries = CANONICAL_COUNTRY_VISAS.filter(
    (item) =>
      item.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.primaryCategory.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.primaryCategory.entryType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Determine current active variant data
  const currentVariant: VisaCategoryVariant =
    selectedCountry.availableVariants?.find((v) => v.id === selectedVariantId) ||
    selectedCountry.primaryCategory;

  const canonicalUrl = `${SITE_URL}/visa`;

  const structuredData = [
    getBreadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Visa Assistance', url: '/visa' },
    ]),
  ];

  const handleSelectCountry = (country: CanonicalCountryVisa) => {
    setSelectedCountry(country);
    setSelectedVariantId(country.primaryCategory.id);
    setActiveTab('general');
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8 animate-fadeIn">
      <SEOHead
        title="Tourist Visa Assistance for Bangladeshi Citizens – AzraqTrips"
        description="Official tourist visa requirements, bank solvency guidelines, embassy fees, and step-by-step document preparation for Bangladeshi passport holders traveling from Dhaka."
        canonical={canonicalUrl}
        keywords={[
          'Tourist visa Bangladesh',
          'Malaysia visa Dhaka',
          'Thailand visa VFS Bangladesh',
          'Singapore eVisa Dhaka',
          'Japan visa Bangladesh',
          'Dubai visa processing BD',
        ]}
        structuredData={structuredData}
      />

      <Breadcrumbs
        items={[
          { name: 'Home', url: '/' },
          { name: 'Visa Assistance' },
        ]}
      />

      {/* Visa Center Section Switcher (Keep Tourist & Student Visas Strictly Separate) */}
      <div className="section-toolbar flex flex-wrap items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#FAF8F5] border border-slate-200/90 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-current="page"
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-[#071A33] text-white text-xs sm:text-sm font-semibold shadow-xs"
          >
            <FileCheck2 className="w-4 h-4 text-[#17BEBB]" />
            <span>Travel &amp; Tourist Visas</span>
          </span>
          <button
            type="button"
            onClick={() => onNavigateToView && onNavigateToView('student-visa')}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-white hover:bg-[#EAF7F8] text-[#071A33] border border-slate-200 hover:border-[#086788]/40 text-xs sm:text-sm font-semibold transition-all cursor-pointer"
          >
            <GraduationCap className="w-4 h-4 text-[#086788]" />
            <span>Student Visa Center</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#086788]" />
          </button>
        </div>
        <p className="text-xs text-slate-600 px-2">
          Dedicated international education, university admissions &amp; student visa guidance from Bangladesh.
        </p>
      </div>

      {/* Page Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#086788]">
          <FileCheck2 className="w-3.5 h-3.5" />
          <span>Official Visa &amp; Embassy Guidance</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#071A33] tracking-[-0.02em] font-manrope">
          Visa Assistance for Bangladeshi Travelers
        </h1>
        <p className="text-slate-600 text-base leading-relaxed">
          Documentation checklists, bank solvency rules, embassy fee breakdowns, and submission support for Bangladeshi passport holders.
        </p>
      </div>

      {/* 3 Step Process Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 rounded-2xl bg-white border border-[#071A33]/10 shadow-xs">
        <div className="flex items-start gap-4">
          <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#071A33]/10 text-[#086788] font-semibold flex items-center justify-center shrink-0 text-sm">
            1
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#071A33]">Choose Destination</h3>
            <p className="text-xs text-slate-600 mt-0.5">Select from destinations visited by Bangladeshi tourists and business travelers.</p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#071A33]/10 text-[#086788] font-semibold flex items-center justify-center shrink-0 text-sm">
            2
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#071A33]">Verify Requirements</h3>
            <p className="text-xs text-slate-600 mt-0.5">Check embassy fees, 6-month bank statement rules, and occupation checklists.</p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#071A33]/10 text-[#086788] font-semibold flex items-center justify-center shrink-0 text-sm">
            3
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#071A33]">Submission Support</h3>
            <p className="text-xs text-slate-600 mt-0.5">Our Dhaka visa desk reviews your papers before embassy or VFS submission.</p>
          </div>
        </div>
      </div>

      {/* Quick Destination Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-500 mr-1">Popular:</span>
        {[
          { label: 'All Destinations', query: '' },
          { label: 'Malaysia', query: 'Malaysia' },
          { label: 'Thailand', query: 'Thailand' },
          { label: 'China', query: 'China' },
          { label: 'Singapore', query: 'Singapore' },
          { label: 'Indonesia', query: 'Indonesia' },
          { label: 'India', query: 'India' },
          { label: 'Sri Lanka', query: 'Sri Lanka' },
          { label: 'UAE / Dubai', query: 'United Arab Emirates' },
          { label: 'Vietnam', query: 'Vietnam' },
          { label: 'Japan', query: 'Japan' },
          { label: 'Maldives', query: 'Maldives' },
          { label: 'Nepal', query: 'Nepal' },
          { label: 'Saudi Arabia', query: 'Saudi Arabia' },
          { label: 'Turkey', query: 'Turkey' },
        ].map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={() => setSearchQuery(f.query)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
              searchQuery.toLowerCase() === f.query.toLowerCase()
                ? 'bg-[#071A33] text-white'
                : 'bg-white/75 backdrop-blur-md border border-white/90 text-[#071A33] hover:bg-white shadow-xs'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Search and Country Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Country List */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search destination (e.g. Malaysia, Thailand)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#071A33]/12 text-sm text-[#071A33] placeholder:text-slate-400 focus:outline-none focus:border-[#086788]"
            />
          </div>

          <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
            {filteredCountries.map((item) => {
              const isSelected = selectedCountry.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectCountry(item)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-white/95 backdrop-blur-md border-[#086788] ring-1 ring-[#086788]/25 shadow-sm'
                      : 'bg-white/74 backdrop-blur-md border-white/90 hover:bg-white/90 hover:border-[#086788]/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-[#FAF8F5] border border-[#071A33]/10 flex items-center justify-center text-xs font-mono font-semibold text-[#086788] shrink-0">
                      {item.id.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-semibold text-sm text-[#071A33] truncate">{item.country}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{item.primaryCategory.name}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-2">
                    <span className="text-xs font-semibold text-[#086788] font-mono tabular-nums block">
                      {item.primaryCategory.totalEstimatedBDT}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {item.primaryCategory.processingTime}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Country Details */}
        <div className="lg:col-span-2 liquid-glass rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#071A33]/10 text-xs font-mono font-semibold text-[#086788]">
                  {selectedCountry.id.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-xs font-medium text-[#086788]">
                  {selectedCountry.targetNationality}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] mt-1 font-manrope">
                {selectedCountry.country} Visa Guidelines
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                {selectedCountry.overview}
              </p>
            </div>

            <button
              onClick={() => onOpenVisaQuote(selectedCountry.country)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white font-semibold text-sm transition-colors flex items-center gap-2 cursor-pointer shrink-0 self-start sm:self-auto"
            >
              <span>Request Assistance</span>
              <ArrowRight className="w-4 h-4 text-[#17BEBB]" />
            </button>
          </div>

          {/* Visa Sub-Variant Selector (if multiple exist for this country) */}
          {(selectedCountry.availableVariants && selectedCountry.availableVariants.length > 0) && (
            <div className="p-3.5 bg-[#FAF8F5] rounded-xl border border-[#071A33]/10">
              <label className="block text-xs font-semibold text-[#071A33] mb-2">
                Available Visa Categories for {selectedCountry.country}
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedVariantId(selectedCountry.primaryCategory.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    selectedVariantId === selectedCountry.primaryCategory.id
                      ? 'bg-[#086788] text-white'
                      : 'bg-white text-[#071A33] border border-[#071A33]/12 hover:bg-slate-50'
                  }`}
                >
                  {selectedCountry.primaryCategory.name}
                </button>
                {selectedCountry.availableVariants.map((variant) => (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      selectedVariantId === variant.id
                        ? 'bg-[#086788] text-white'
                        : 'bg-white text-[#071A33] border border-[#071A33]/12 hover:bg-slate-50'
                    }`}
                  >
                    {variant.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Key Facts Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#071A33]/10">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <Clock className="w-3.5 h-3.5 text-[#086788]" />
                <span>Processing Time</span>
              </div>
              <p className="text-sm font-semibold text-[#071A33] mt-1 tabular-nums">
                {currentVariant.processingTime}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#071A33]/10">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <DollarSign className="w-3.5 h-3.5 text-[#086788]" />
                <span>Total Estimated</span>
              </div>
              <p className="text-sm font-semibold text-[#086788] mt-1 font-mono tabular-nums">
                {currentVariant.totalEstimatedBDT}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#071A33]/10">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <ShieldCheck className="w-3.5 h-3.5 text-[#086788]" />
                <span>Min Bank Balance</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[#071A33] mt-1 truncate tabular-nums">
                {currentVariant.minBankBalanceBDT}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#F4FAFD] border border-[#E1EFF8]">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Building className="w-3.5 h-3.5 text-slate-400" />
                <span>Method</span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#12304A] mt-1 truncate">
                {currentVariant.applicationMethod}
              </p>
            </div>
          </div>

          {/* Submission Center & Official Authority */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-[#0759B8]" />
                <span className="text-xs font-bold text-slate-800">Submission Center / Authority:</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <Calendar className="w-3 h-3" />
                <span>Verified: {selectedCountry.lastVerifiedDate}</span>
              </div>
            </div>
            <p className="text-xs text-slate-700 font-medium">
              {selectedCountry.submissionCenter}
            </p>
            {selectedCountry.officialEmbassySourceUrl && (
              <div className="pt-1">
                <a
                  href={selectedCountry.officialEmbassySourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#0759B8] hover:text-[#064B9C] font-bold hover:underline"
                >
                  <span>Official Authority: {selectedCountry.officialAuthorityName}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
            <button
              onClick={() => setActiveTab('general')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'general'
                  ? 'bg-[#EAF7FF] text-[#0759B8]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              General Checklist
            </button>
            <button
              onClick={() => setActiveTab('job')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'job'
                  ? 'bg-[#EAF7FF] text-[#0759B8]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Job Holders
            </button>
            <button
              onClick={() => setActiveTab('business')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'business'
                  ? 'bg-[#EAF7FF] text-[#0759B8]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Business Owners
            </button>
            <button
              onClick={() => setActiveTab('student')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'student'
                  ? 'bg-[#EAF7FF] text-[#0759B8]'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              Students / Minors
            </button>
          </div>

          {/* Checklist Area */}
          <div className="space-y-3 min-h-[160px]">
            {activeTab === 'general' && (
              <ul className="space-y-2.5">
                {currentVariant.generalRequirements.map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === 'job' && (
              <ul className="space-y-2.5">
                {(currentVariant.occupationRequirements?.jobHolder || selectedCountry.primaryCategory.occupationRequirements?.jobHolder || [
                  'No Objection Certificate (NOC) on company letterhead.',
                  'Official Visiting Card & Employee ID copy.',
                  'Salary bank statement for last 6 months.',
                  'Pay slips / salary certificate for last 3 months.',
                ]).map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === 'business' && (
              <ul className="space-y-2.5">
                {(currentVariant.occupationRequirements?.businessPerson || selectedCountry.primaryCategory.occupationRequirements?.businessPerson || [
                  'Valid Trade License translated into English with Notary public.',
                  'Memorandum of Articles for Limited Companies.',
                  'Company blank letterhead & visiting card.',
                  'Company bank statement and solvency certificate.',
                ]).map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            )}

            {activeTab === 'student' && (
              <ul className="space-y-2.5">
                {(currentVariant.occupationRequirements?.student || selectedCountry.primaryCategory.occupationRequirements?.student || [
                  'Valid Student ID card photocopy.',
                  'Leave letter / permission letter from educational institution.',
                  'Parent/Sponsor financial documents & affidavit of support.',
                  'Birth certificate copy (for child/infant applications).'
                ]).map((req, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Photo & Passport Specifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FAF8F5] p-4 rounded-xl border border-[#071A33]/10">
            <div>
              <span className="font-semibold text-[#071A33] flex items-center gap-1.5 mb-1">
                <Info className="w-3.5 h-3.5 text-[#086788]" />
                <span>Photo Specification</span>
              </span>
              <p className="text-slate-600 leading-relaxed">{selectedCountry.photoSpec}</p>
            </div>
            <div>
              <span className="font-semibold text-[#071A33] flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#086788]" />
                <span>Passport Validity</span>
              </span>
              <p className="text-slate-600 leading-relaxed">{selectedCountry.passportValidity}</p>
            </div>
          </div>

          {/* Trust & Safety Disclaimer Notice */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs text-amber-900">
              <p className="font-bold">Visa Trust & Safety Advisory:</p>
              <p className="leading-relaxed">{selectedCountry.disclaimer || OFFICIAL_VISA_DISCLAIMER}</p>
            </div>
          </div>

          {/* Quick CTA Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <span>Need assistance preparing your embassy file? Our Dhaka visa desk is ready.</span>
            <button
              onClick={() => onOpenVisaQuote(selectedCountry.country)}
              className="text-[#0759B8] font-bold hover:underline cursor-pointer"
            >
              Start Free Visa Check →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
