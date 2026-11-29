import {
  StudentCountryGuide,
  StudentDocumentItem,
  StudentInstitution,
  StudentProgramCourse,
  StudentStudyLevel,
  StudentStudyLevelId,
} from './types';
import { MALAYSIA_COUNTRY_GUIDE, YES_INTERNATIONAL_COLLEGE } from './malaysiaData';
import { CHINA_COUNTRY_GUIDE, CHINA_INSTITUTIONS } from './chinaData';
import { ISTANBUL_BEYKENT_UNIVERSITY, TURKIYE_COUNTRY_GUIDE } from './turkiyeData';

export * from './types';
export { MALAYSIA_COUNTRY_GUIDE, YES_INTERNATIONAL_COLLEGE } from './malaysiaData';
export { CHINA_COUNTRY_GUIDE, CHINA_INSTITUTIONS } from './chinaData';
export { TURKIYE_COUNTRY_GUIDE, ISTANBUL_BEYKENT_UNIVERSITY } from './turkiyeData';

export const AZRAQ_STUDENT_SERVICE_CHARGE_LABEL = 'Azraq Trips Service Charge: ৳50,000';
export const AZRAQ_STUDENT_SERVICE_CHARGE_AMOUNT = '৳50,000';

export const STUDENT_COUNTRIES: StudentCountryGuide[] = [
  MALAYSIA_COUNTRY_GUIDE,
  CHINA_COUNTRY_GUIDE,
  TURKIYE_COUNTRY_GUIDE,
];

export const STUDENT_INSTITUTIONS: StudentInstitution[] = [
  YES_INTERNATIONAL_COLLEGE,
  ISTANBUL_BEYKENT_UNIVERSITY,
  ...CHINA_INSTITUTIONS,
];

export const STUDENT_PROGRAMS: StudentProgramCourse[] = STUDENT_INSTITUTIONS.flatMap((inst) => inst.programs);

export const STUDENT_STUDY_LEVELS: StudentStudyLevel[] = [
  {
    id: 'certificate',
    label: 'Certificate / Skills',
    shortLabel: 'Certificate',
    description: '1.5 to 1.83-year hospitality, business, and IT certificates (Malaysia).',
  },
  {
    id: 'language',
    label: 'Language Study',
    shortLabel: 'Language',
    description: 'Intensive English (Malaysia) and Chinese Language pathways (China).',
  },
  {
    id: 'foundation',
    label: 'Foundation / Pre-University',
    shortLabel: 'Foundation',
    description: 'ACCA FIA (Malaysia) and March Foundation pathways (China).',
  },
  {
    id: 'diploma',
    label: 'Diploma Programmes',
    shortLabel: 'Diploma',
    description: '2.5 to 3-year career diplomas including UTM collaborations and ODL tracks (Malaysia).',
  },
  {
    id: 'bachelor',
    label: "Bachelor's Degree / Level 6",
    shortLabel: "Bachelor's",
    description: 'Undergraduate degree majors across China (2027) and ACCA Level 6 (Malaysia).',
  },
  {
    id: 'mbbs-bds',
    label: 'MBBS & BDS (Medical / Dental)',
    shortLabel: 'MBBS / BDS',
    description: 'English-medium medical and dental undergraduate programmes in China.',
  },
  {
    id: 'master-coursework',
    label: "Master's (Non-Thesis / Coursework)",
    shortLabel: "Master's",
    description: 'Istanbul Beykent University (Türkiye) and Malaysia postgraduate coursework tracks.',
  },
  {
    id: 'master-research',
    label: "Master's (Research / Thesis)",
    shortLabel: 'Research Master’s',
    description: 'Thesis Master’s tracks in Türkiye and research Master’s pathways in Malaysia.',
  },
  {
    id: 'phd',
    label: 'Doctoral Study (PhD)',
    shortLabel: 'PhD',
    description: 'Doctoral research pathways in Malaysia requiring research proposal and supervisor match.',
  },
  {
    id: 'school-k10',
    label: 'School Admission (Grades 1–10)',
    shortLabel: 'Grades 1–10',
    description: 'Authorized international & private school Student Pass pathways in Malaysia.',
  },
];

export const STUDENT_DOCUMENT_ITEMS: StudentDocumentItem[] = [
  {
    id: 'doc-passport',
    title: 'Valid Passport (Colour Scan of Biodata & Pages)',
    detail: 'All passport pages clearly scanned; minimum 18 months remaining validity required for Malaysia.',
    applicableCountries: ['malaysia', 'china', 'turkey'],
    group: 'Core Documents',
  },
  {
    id: 'doc-photos',
    title: 'White-Background Passport Photographs',
    detail: 'Destination-specific size: 35×45 mm for Malaysia student pass (35×50 mm for Malaysia family/guardian passes); digital white-background photo for China & Türkiye.',
    applicableCountries: ['malaysia', 'china', 'turkey'],
    group: 'Core Documents',
  },
  {
    id: 'doc-academic',
    title: 'Academic Certificates & Full Transcripts',
    detail: 'SSC / O-Level, HSC / A-Level, Bachelor’s or Master’s certificates and complete mark sheets (certified English translation if any document is in Bangla only).',
    applicableCountries: ['malaysia', 'china', 'turkey'],
    group: 'Core Documents',
  },
  {
    id: 'doc-english',
    title: 'English Proficiency or MOI Proof',
    detail: 'IELTS, TOEFL, PTE, MUET, Duolingo, or Medium of Instruction (MOI) certificate as accepted by your chosen university.',
    applicableCountries: ['malaysia', 'china', 'turkey'],
    group: 'Core Documents',
  },
  {
    id: 'doc-cv-gap',
    title: 'Updated CV & Study Gap Explanation (If Applicable)',
    detail: 'Required alongside work experience proof where an applicant has a study gap (e.g., over 1 year).',
    applicableCountries: ['malaysia', 'china', 'turkey'],
    group: 'Core Documents',
  },
  {
    id: 'doc-malaysia-health-proposal',
    title: 'Malaysia Health Declaration (Lampiran B) & Research Proposal',
    detail: 'Health Declaration Form required for Malaysia Student Pass (plus post-arrival EMGS screening within 7 working days). Master’s Research & PhD applicants also submit a structured Research Proposal.',
    applicableCountries: ['malaysia'],
    group: 'Country & Program Specific',
  },
  {
    id: 'doc-malaysia-family-school',
    title: 'Malaysia Family Dependant & School Documents (If Applicable)',
    detail: 'Master’s/PhD students applying for eligible spouse/child Dependant Passes provide verified marriage/birth certificates & medical insurance (Bachelor’s students do not qualify for Dependant Passes). Grade 1–10 school applicants include school transfer records.',
    applicableCountries: ['malaysia'],
    group: 'Country & Program Specific',
  },
  {
    id: 'doc-china-study-plan-video',
    title: 'China Study Plan, Introduction Video & Recommendations',
    detail: 'Study plan (500+ words), 2–3 minute self-introduction video, and two recommendation letters where required by the university.',
    applicableCountries: ['china'],
    group: 'Country & Program Specific',
  },
  {
    id: 'doc-china-medical-pcc-bank',
    title: 'China Medical Form, Police Clearance & Financial Proof',
    detail: 'Foreigner Physical Examination Form, Police Clearance Certificate (with apostille/attestation where required), and verifiable financial sponsorship / bank statement proof.',
    applicableCountries: ['china'],
    group: 'Country & Program Specific',
  },
  {
    id: 'doc-turkey-sop-residence',
    title: 'Türkiye Statement of Purpose & Residence Permit Records',
    detail: 'Statement of Purpose, translated degree/transcript set, and supporting records needed for consular student visa & student residence permit filing.',
    applicableCountries: ['turkey'],
    group: 'Country & Program Specific',
  },
];

export const STUDENT_HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Submit Your Information',
    description: 'Fill out the short enquiry form below with your academic qualification, preferred destination, and study program.',
  },
  {
    step: '02',
    title: 'Get Admission Guidance',
    description: 'Our Dhaka advisors match your academic background and language credentials with suitable universities and intakes.',
  },
  {
    step: '03',
    title: 'Complete Your Documents',
    description: 'Prepare, verify, and organize your certificates, transcripts, passport scans, and country-specific admission forms.',
  },
  {
    step: '04',
    title: 'Receive Student Visa Assistance',
    description: 'We guide your student visa file preparation and submission step-by-step after your institution offer is confirmed.',
  },
];

export function getStudentCountryBySlug(slug: string): StudentCountryGuide | undefined {
  const normalized = (slug || '').toLowerCase().trim();
  if (normalized === 'turkiye' || normalized === 'turkey') {
    return STUDENT_COUNTRIES.find((c) => c.slug === 'turkey');
  }
  return STUDENT_COUNTRIES.find((c) => c.slug === normalized);
}

export function getStudentInstitutionBySlug(slug: string): StudentInstitution | undefined {
  const normalized = (slug || '').toLowerCase().trim();
  return STUDENT_INSTITUTIONS.find((inst) => inst.slug === normalized || inst.id === normalized);
}

export function getInstitutionsByCountry(countrySlug: string): StudentInstitution[] {
  const country = getStudentCountryBySlug(countrySlug);
  if (!country) return [];
  return STUDENT_INSTITUTIONS.filter((inst) => inst.countrySlug === country.slug);
}

export function getProgramsByCountryAndLevel(
  countrySlug: string,
  levelId?: StudentStudyLevelId
): StudentProgramCourse[] {
  const country = getStudentCountryBySlug(countrySlug);
  if (!country) return [];
  return STUDENT_PROGRAMS.filter(
    (p) => p.countrySlug === country.slug && (!levelId || p.studyLevel === levelId)
  );
}
