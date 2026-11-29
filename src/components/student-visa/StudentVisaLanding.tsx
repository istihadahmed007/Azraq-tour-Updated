import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileText,
  GraduationCap,
  Languages,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  AZRAQ_STUDENT_SERVICE_CHARGE_AMOUNT,
  STUDENT_COUNTRIES,
  STUDENT_DOCUMENT_ITEMS,
  STUDENT_HOW_IT_WORKS_STEPS,
  STUDENT_INSTITUTIONS,
  STUDENT_STUDY_LEVELS,
  StudentStudyLevelId,
} from '../../data/student-visa';
import { StudentAssessmentForm, StudentEnquiryPrefill } from './StudentAssessmentForm';

interface StudentVisaLandingProps {
  initialCountry?: 'all' | 'malaysia' | 'china' | 'turkey';
  initialInstitutionSlug?: string;
}

export const StudentVisaLanding: React.FC<StudentVisaLandingProps> = ({
  initialCountry = 'all',
  initialInstitutionSlug,
}) => {
  const [selectedCountry, setSelectedCountry] = useState<'all' | 'malaysia' | 'china' | 'turkey'>(
    initialCountry
  );
  const [selectedLevel, setSelectedLevel] = useState<StudentStudyLevelId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllInstitutions, setShowAllInstitutions] = useState(Boolean(initialInstitutionSlug));
  const [expandedInstitutionIds, setExpandedInstitutionIds] = useState<Record<string, boolean>>(
    initialInstitutionSlug ? { [initialInstitutionSlug]: true } : {}
  );
  const [reqCountryTab, setReqCountryTab] = useState<'malaysia' | 'china' | 'turkey'>(
    initialCountry === 'all' ? 'malaysia' : initialCountry
  );
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>({});
  const [formPrefill, setFormPrefill] = useState<StudentEnquiryPrefill | undefined>(undefined);

  const handleSelectCountry = (slug: 'malaysia' | 'china' | 'turkey') => {
    setSelectedCountry(slug);
    setReqCountryTab(slug);
    setShowAllInstitutions(false);
    document.getElementById('universities-programs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleApplyWithSelection = (prefill?: StudentEnquiryPrefill) => {
    if (prefill) {
      setFormPrefill(prefill);
    }
    const el = document.getElementById('apply-now');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => {
      document.getElementById('sv-full-name')?.focus();
    }, 350);
  };

  const toggleExpandInstitution = (id: string) => {
    setExpandedInstitutionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleDocChecked = (id: string) => {
    setCheckedDocs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredInstitutions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STUDENT_INSTITUTIONS.filter((inst) => {
      if (selectedCountry !== 'all' && inst.countrySlug !== selectedCountry) return false;
      if (selectedLevel !== 'all' && !inst.studyLevels.includes(selectedLevel)) return false;
      if (!q) return true;
      const inMeta =
        inst.name.toLowerCase().includes(q) ||
        inst.location.toLowerCase().includes(q) ||
        inst.countryName.toLowerCase().includes(q) ||
        inst.shortSummary.toLowerCase().includes(q);
      const inPrograms = inst.programs.some((p) => p.name.toLowerCase().includes(q));
      const inMajors = (inst.majorsList || []).some((m) => m.name.toLowerCase().includes(q));
      return inMeta || inPrograms || inMajors;
    });
  }, [selectedCountry, selectedLevel, searchQuery]);

  const displayedInstitutions = useMemo(() => {
    if (showAllInstitutions || searchQuery.trim().length > 0) {
      return filteredInstitutions;
    }
    if (selectedCountry === 'all') {
      // Balanced showcase: Malaysia (YES), Türkiye (Beykent), plus top 4 Chinese universities
      const yes = filteredInstitutions.find((i) => i.slug === 'yes-international-college');
      const beykent = filteredInstitutions.find((i) => i.slug === 'istanbul-beykent-university');
      const chinaSample = filteredInstitutions.filter((i) => i.countrySlug === 'china').slice(0, 4);
      return [yes, beykent, ...chinaSample].filter(Boolean) as typeof filteredInstitutions;
    }
    return filteredInstitutions.slice(0, 6);
  }, [filteredInstitutions, showAllInstitutions, searchQuery, selectedCountry]);

  const activeReqCountry = useMemo(
    () => STUDENT_COUNTRIES.find((c) => c.slug === reqCountryTab) || STUDENT_COUNTRIES[0],
    [reqCountryTab]
  );

  const visibleDocuments = useMemo(() => {
    return STUDENT_DOCUMENT_ITEMS.filter(
      (doc) => selectedCountry === 'all' || doc.applicableCountries.includes(selectedCountry)
    );
  }, [selectedCountry]);

  const preparedDocsCount = useMemo(
    () => visibleDocuments.filter((d) => checkedDocs[d.id]).length,
    [visibleDocuments, checkedDocs]
  );

  return (
    <div className="space-y-16 sm:space-y-20 pb-20">
      {/* SECTION A. HERO SECTION */}
      <section className="relative bg-[#071A33] text-white overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/images/student-visa/hero-campus.jpg"
            alt="University library colonnade and courtyard at dusk"
            className="w-full h-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071A33] via-[#071A33]/92 to-[#071A33]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/85 via-transparent to-[#071A33]/35" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/12 backdrop-blur-md border border-white/25 text-xs font-medium text-[#17BEBB] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <GraduationCap className="w-4 h-4" strokeWidth={1.5} />
              <span>Azraq Trips International Education Desk</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-semibold text-white leading-[1.1] tracking-[-0.02em]">
              Start Your Study Abroad Journey with Azraq Trips
            </h1>

            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              We guide Bangladeshi students with honest university selection, admission applications, complete document preparation, and step-by-step student visa assistance.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleApplyWithSelection()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#17BEBB] hover:bg-[#0D9488] text-[#071A33] hover:text-white text-sm font-semibold transition-colors cursor-pointer min-h-[48px]"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('study-destinations')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 backdrop-blur-md text-white text-sm font-medium transition-colors cursor-pointer min-h-[48px]"
              >
                <span>Explore Study Destinations</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
        {/* SECTION B. STUDY DESTINATIONS */}
        <section id="study-destinations" className="scroll-mt-24 space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono text-[#086788] uppercase tracking-wider">
              Study Destinations
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-tight">
              Choose Where You Want to Study
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              Select a country below to browse its institutions, study programmes, academic requirements, and required documents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STUDENT_COUNTRIES.map((country) => {
              const isSelected = selectedCountry === country.slug;
              return (
                <div
                  key={country.slug}
                  className={`rounded-2xl bg-white border transition-all overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? 'border-[#086788] ring-2 ring-[#17BEBB]/30 shadow-md'
                      : 'border-[#071A33]/10 hover:border-[#086788]/40 shadow-xs'
                  }`}
                >
                  <div>
                    <div className="relative h-48 overflow-hidden bg-slate-100">
                      <img
                        src={country.heroImage}
                        alt={country.displayName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071A33]/92 via-[#071A33]/35 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-white">
                        <h3 className="text-xl font-semibold text-white">{country.name}</h3>
                        <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-white">
                          {country.availableLevels.length} Study Pathways
                        </span>
                      </div>
                    </div>

                    <div className="p-5 space-y-3">
                      <p className="text-sm text-slate-700 leading-relaxed">{country.tagline}</p>
                      <div className="text-xs text-[#086788] font-medium">
                        Intakes: {country.intakesSummary}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelectCountry(country.slug)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer min-h-[44px] ${
                        isSelected
                          ? 'bg-[#071A33] text-white'
                          : 'bg-[#FAF8F5] hover:bg-[#EAF7F8] text-[#071A33] border border-[#071A33]/12'
                      }`}
                    >
                      <span>Explore {country.name}</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION C. UNIVERSITIES & PROGRAMS */}
        <section id="universities-programs" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <span className="text-xs font-mono text-[#086788] uppercase tracking-wider">
                Universities &amp; Programs
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-tight">
                Available Institutions &amp; Study Options
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Browse colleges and universities across Malaysia, China, and Türkiye. Filter by country, level, or major.
              </p>
            </div>

            {/* Destination Pills */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: `All (${STUDENT_INSTITUTIONS.length})` },
                  { id: 'malaysia', label: 'Malaysia' },
                  { id: 'china', label: 'China (49)' },
                  { id: 'turkey', label: 'Türkiye' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setSelectedCountry(tab.id);
                    if (tab.id !== 'all') setReqCountryTab(tab.id);
                    setShowAllInstitutions(false);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer min-h-[44px] ${
                    selectedCountry === tab.id
                      ? 'bg-[#071A33] text-white'
                      : 'bg-white border border-[#071A33]/15 text-[#071A33] hover:bg-[#FAF8F5]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search & Study Level Filter Bar */}
          <div className="bg-white rounded-2xl border border-[#071A33]/10 p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-7 relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search university name, city, or course (e.g., Computer Science, MBBS, ACCA, Master's)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-sm text-[#071A33] focus:outline-none focus:border-[#086788] min-h-[44px]"
              />
            </div>

            <div className="md:col-span-5">
              <select
                aria-label="Filter by Study Level"
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as StudentStudyLevelId | 'all')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#071A33]/12 text-sm text-[#071A33] focus:outline-none focus:border-[#086788] min-h-[44px]"
              >
                <option value="all">All Study Levels</option>
                {STUDENT_STUDY_LEVELS.map((lvl) => (
                  <option key={lvl.id} value={lvl.id}>
                    {lvl.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Institution Cards Grid */}
          {displayedInstitutions.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#071A33]/10 p-8 text-center space-y-3">
              <p className="text-sm text-slate-600">
                No institutions match that search filter right now.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCountry('all');
                  setSelectedLevel('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-[#071A33] text-white text-xs font-medium cursor-pointer min-h-[44px]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {displayedInstitutions.map((inst) => {
                const isExpanded = !!expandedInstitutionIds[inst.id];
                const allCourses = inst.majorsList?.length
                  ? inst.majorsList.map((m) => m.name)
                  : inst.programs.map((p) => p.name);
                const visibleCourses = isExpanded ? allCourses : allCourses.slice(0, 4);

                return (
                  <article
                    key={inst.id}
                    className="rounded-2xl bg-white border border-[#071A33]/10 p-5 flex flex-col justify-between gap-4 hover:border-[#086788]/40 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#EAF7F8] text-[#086788]">
                            {inst.countryName}
                          </span>
                          <h3 className="text-base font-semibold text-[#071A33] leading-snug">
                            {inst.name}
                          </h3>
                        </div>
                        {inst.worldRank && (
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#071A33]/10 text-[#071A33] shrink-0">
                            {inst.worldRank}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#086788]" strokeWidth={1.5} />
                          {inst.location}
                        </span>
                        {inst.officialWebsite && (
                          <a
                            href={inst.officialWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#086788] hover:underline"
                          >
                            <span>Official site</span>
                            <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                          </a>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">{inst.shortSummary}</p>

                      {/* Courses / Majors preview */}
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                          Available Programmes ({allCourses.length})
                        </div>
                        <ul className="space-y-1 text-xs text-[#071A33]">
                          {visibleCourses.map((courseName, idx) => (
                            <li key={idx} className="flex items-start gap-1.5">
                              <Check
                                className="w-3.5 h-3.5 text-[#17BEBB] shrink-0 mt-0.5"
                                strokeWidth={2}
                              />
                              <span>{courseName}</span>
                            </li>
                          ))}
                        </ul>

                        {allCourses.length > 4 && (
                          <button
                            type="button"
                            onClick={() => toggleExpandInstitution(inst.id)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#086788] hover:text-[#071A33] cursor-pointer py-1"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="w-3.5 h-3.5" />
                                <span>Show fewer programmes</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3.5 h-3.5" />
                                <span>Show all {allCourses.length} programmes</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleApplyWithSelection({
                          country: inst.countrySlug,
                          institution: inst.name,
                          program: allCourses[0] || inst.programs[0]?.name,
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F5] hover:bg-[#071A33] text-[#071A33] hover:text-white border border-[#071A33]/15 text-xs font-semibold transition-colors cursor-pointer min-h-[44px]"
                    >
                      <span>Apply for This University</span>
                      <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}

          {filteredInstitutions.length > displayedInstitutions.length && !searchQuery.trim() && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setShowAllInstitutions(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-[#FAF8F5] border border-[#071A33]/20 text-sm font-medium text-[#071A33] transition-colors cursor-pointer min-h-[44px]"
              >
                <span>Show All {filteredInstitutions.length} Institutions</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>

        {/* SECTION D. ADMISSION REQUIREMENTS */}
        <section id="admission-requirements" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-mono text-[#086788] uppercase tracking-wider">
                Admission Requirements
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-tight">
                Academic &amp; English-Language Eligibility
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Academic qualifications and English requirements depend on the country and university you apply to.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {STUDENT_COUNTRIES.map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setReqCountryTab(c.slug)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors cursor-pointer min-h-[44px] ${
                    reqCountryTab === c.slug
                      ? 'bg-[#086788] text-white'
                      : 'bg-white border border-[#071A33]/15 text-[#071A33] hover:bg-[#FAF8F5]'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Academic Requirements */}
            <div className="bg-white rounded-2xl border border-[#071A33]/10 p-6 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#EAF7F8] text-[#086788] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#071A33]">
                    Academic Requirements ({activeReqCountry.name})
                  </h3>
                  <p className="text-xs text-slate-500">Educational background &amp; programme rules</p>
                </div>
              </div>

              <ul className="space-y-3">
                {activeReqCountry.academicRequirements.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                    <CheckCircle2
                      className="w-4 h-4 text-[#17BEBB] shrink-0 mt-1"
                      strokeWidth={1.75}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* English-Language Requirements */}
            <div className="bg-white rounded-2xl border border-[#071A33]/10 p-6 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#071A33]/10 text-[#071A33] flex items-center justify-center shrink-0">
                  <Languages className="w-5 h-5" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#071A33]">
                    English-Language Requirements ({activeReqCountry.name})
                  </h3>
                  <p className="text-xs text-slate-500">Language scores &amp; accepted alternatives</p>
                </div>
              </div>

              <ul className="space-y-3">
                {activeReqCountry.englishRequirements.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                    <CheckCircle2
                      className="w-4 h-4 text-[#086788] shrink-0 mt-1"
                      strokeWidth={1.75}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION E. REQUIRED DOCUMENTS */}
        <section id="required-documents" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-mono text-[#086788] uppercase tracking-wider">
                Required Documents
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-tight">
                Simple Document Checklist
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Check off documents as you prepare them. Exact paperwork varies by country and study level.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EAF7F8] border border-[#086788]/20 text-xs font-medium text-[#071A33] tabular-nums">
              <FileText className="w-4 h-4 text-[#086788]" strokeWidth={1.5} />
              <span>
                {preparedDocsCount} of {visibleDocuments.length} prepared
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleDocuments.map((doc) => {
              const isChecked = !!checkedDocs[doc.id];
              return (
                <label
                  key={doc.id}
                  className={`flex items-start gap-3 p-4 rounded-2xl border transition-colors cursor-pointer ${
                    isChecked
                      ? 'bg-[#EAF7F8]/60 border-[#17BEBB]'
                      : 'bg-white border-[#071A33]/10 hover:border-[#086788]/30'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleDocChecked(doc.id)}
                    className="mt-1 w-4 h-4 rounded accent-[#086788] shrink-0 cursor-pointer"
                  />
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#071A33]">{doc.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#071A33]/10 text-slate-600">
                        {doc.group}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{doc.detail}</p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        {/* SECTION F. OUR SERVICE CHARGE */}
        <section id="service-charge" className="scroll-mt-24">
          <div className="rounded-3xl liquid-glass p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <span className="text-xs font-mono text-[#086788] uppercase tracking-wider">
                Our Service Charge
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-tight">
                Azraq Trips Service Charge: {AZRAQ_STUDENT_SERVICE_CHARGE_AMOUNT}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                This covers our Dhaka consultancy support for destination &amp; university guidance, admission application preparation, document checklist verification, and student visa filing assistance.
              </p>
              <div className="flex items-start gap-2 text-xs text-slate-500 pt-1">
                <ShieldCheck className="w-4 h-4 text-[#086788] shrink-0 mt-0.5" strokeWidth={1.5} />
                <span>
                  Admission offers and student visa decisions are made solely by the destination university and immigration authorities.
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={() => handleApplyWithSelection()}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#071A33] hover:bg-[#086788] text-white text-sm font-semibold transition-colors cursor-pointer min-h-[48px]"
              >
                <span>Start Your Application</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </section>

        {/* SECTION G. HOW IT WORKS */}
        <section id="how-it-works" className="scroll-mt-24 space-y-6">
          <div className="max-w-2xl space-y-2">
            <span className="text-xs font-mono text-[#086788] uppercase tracking-wider">
              How It Works
            </span>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#071A33] tracking-tight">
              Four Simple Steps From Enquiry to Visa Assistance
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STUDENT_HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="ocean-card rounded-2xl p-5 space-y-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#071A33] text-[#17BEBB] font-mono text-sm font-semibold flex items-center justify-center tabular-nums">
                  {item.step}
                </div>
                <h3 className="text-base font-semibold text-[#071A33]">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION H. APPLY NOW */}
        <StudentAssessmentForm prefill={formPrefill} />
      </div>
    </div>
  );
};
