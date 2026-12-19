import React, { useEffect } from 'react';
import { NavView } from '../../types';
import {
  getStudentCountryBySlug,
  getStudentInstitutionBySlug,
} from '../../data/student-visa';
import { SEOHead } from '../SEOHead';
import { SITE_URL, getBreadcrumbSchema } from '../../lib/seo';
import { StudentVisaLanding } from './StudentVisaLanding';
import { PackagesVisaSegmentBar } from '../shared/PackagesVisaSegmentBar';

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

      {/* Unified 3-Segment Switcher: Holiday Packages · Tourist Visa · Student Visa */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
        <PackagesVisaSegmentBar activeSegment="student-visa" onNavigate={onNavigate} />
      </div>

      <StudentVisaLanding
        initialCountry={resolvedInitialCountry}
        initialInstitutionSlug={matchedInstitution?.id}
      />
    </div>
  );
};
