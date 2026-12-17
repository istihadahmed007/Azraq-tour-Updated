import React, { useEffect } from 'react';
import { ArrowRight, FileCheck2, GraduationCap } from 'lucide-react';
import { NavView } from '../../types';
import {
  getStudentCountryBySlug,
  getStudentInstitutionBySlug,
} from '../../data/student-visa';
import { SEOHead } from '../SEOHead';
import { SITE_URL, getBreadcrumbSchema } from '../../lib/seo';
import { StudentVisaLanding } from './StudentVisaLanding';

interface StudentVisaHubProps {
  currentView: NavView;
  slug?: string;
  onNavigate: (view: NavView, extra?: any) => void;
}

export const StudentVisaHub: React.FC<StudentVisaHubProps> = ({
  currentView,
  slug,
  onNavigate,
}) => {
  const initialCountry =
    currentView === 'student-visa-country' && slug
      ? getStudentCountryBySlug(slug)?.slug || 'all'
      : 'all';

  const matchedInstitution =
    currentView === 'student-visa-institution' && slug
      ? getStudentInstitutionBySlug(slug)
      : undefined;

  const resolvedInitialCountry =
    matchedInstitution?.countrySlug || initialCountry;

  useEffect(() => {
    const scrollMap: Partial<Record<NavView, string>> = {
      'student-visa-destinations': 'study-destinations',
      'student-visa-country': 'universities-programs',
      'student-visa-institutions': 'universities-programs',
      'student-visa-institution': 'universities-programs',
      'student-visa-programs': 'universities-programs',
      'student-visa-checklists': 'required-documents',
      'student-visa-assessment': 'apply-now',
    };
    const targetId = scrollMap[currentView];
    if (targetId) {
      const timer = setTimeout(() => {
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [currentView, slug]);

  const seoCountry =
    resolvedInitialCountry !== 'all' ? getStudentCountryBySlug(resolvedInitialCountry) : undefined;

  const seoTitle = seoCountry
    ? `Study in ${seoCountry.name} from Bangladesh — Student Visa & Admissions | Azraq Trips`
    : 'Student Visa Assistance for Bangladeshi Students | Azraq Trips';

  const seoDescription =
    'Start your study abroad journey with Azraq Trips. Explore universities and programs in Malaysia, China, and Türkiye, review admission & document checklists, and apply with Dhaka student advisors.';

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        canonical={`${SITE_URL}/visa/student`}
        ogImage={`${SITE_URL}/images/student-visa/hero-campus.jpg`}
        structuredData={[
          getBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Visa Center', url: '/visa' },
            { name: 'Student Visa Center', url: '/visa/student' },
          ]),
        ]}
      />

      {/* Clean Visa Center Mode Bar (Tourist vs Student Visas Kept Strictly Separate) */}
      <div className="section-toolbar bg-white/95 backdrop-blur-md border-b border-[#071A33]/10 md:sticky md:top-[calc(var(--navbar-height)+1rem)] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <GraduationCap className="w-4 h-4 text-[#086788]" strokeWidth={1.5} />
            <span className="font-semibold text-[#071A33]">Azraq Student Visa Desk</span>
            <span className="hidden sm:inline text-slate-400">·</span>
            <span className="hidden sm:inline">Dedicated Admission &amp; Student Visa Guidance</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('visa')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#071A33]/15 bg-[#FAF8F5] hover:bg-white text-xs font-medium text-[#071A33] transition-colors cursor-pointer min-h-[44px]"
          >
            <FileCheck2 className="w-3.5 h-3.5 text-[#086788]" strokeWidth={1.5} />
            <span>Tourist &amp; Travel Visas</span>
            <ArrowRight className="w-3 h-3 text-slate-400" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <StudentVisaLanding
        initialCountry={resolvedInitialCountry}
        initialInstitutionSlug={matchedInstitution?.id}
      />
    </div>
  );
};
