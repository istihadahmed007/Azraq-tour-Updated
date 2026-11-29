import { StudentCountryGuide, StudentInstitution, StudentProgramCourse } from './types';

export const ISTANBUL_BEYKENT_COURSES: StudentProgramCourse[] = [
  {
    id: 'beykent-starter-package',
    catalogCode: 'TR-01',
    institutionId: 'istanbul-beykent-university',
    institutionName: 'Istanbul Beykent University',
    countrySlug: 'turkey',
    name: 'Master’s Degree — 1-Year Entry Track',
    studyLevel: 'master-coursework',
    studyLevelLabel: "Master's (1-Year Track)",
    duration: '1 Year',
    teachingLanguage: 'Confirmed per chosen Master’s programme',
    intakeLabels: ['Admission Open — Upcoming Intake'],
    eligibilityNotes: 'Recognized Bachelor’s degree and full semester-wise academic transcripts required.',
  },
  {
    id: 'beykent-masters-complete',
    catalogCode: 'TR-02',
    institutionId: 'istanbul-beykent-university',
    institutionName: 'Istanbul Beykent University',
    countrySlug: 'turkey',
    name: 'Master’s Degree — 2-Year Non-Thesis Track',
    studyLevel: 'master-coursework',
    studyLevelLabel: "Master's (Non-Thesis)",
    duration: '2 Years',
    teachingLanguage: 'Confirmed per chosen Master’s programme',
    intakeLabels: ['Admission Open — Upcoming Intake'],
    eligibilityNotes: 'Covers structured postgraduate coursework across 25+ Master’s disciplines.',
  },
  {
    id: 'beykent-masters-research',
    catalogCode: 'TR-03',
    institutionId: 'istanbul-beykent-university',
    institutionName: 'Istanbul Beykent University',
    countrySlug: 'turkey',
    name: 'Master’s Degree — 3-Year Research Thesis Track',
    studyLevel: 'master-research',
    studyLevelLabel: "Master's (Thesis / Research)",
    duration: '3 Years',
    teachingLanguage: 'Confirmed per chosen Master’s programme',
    intakeLabels: ['Admission Open — Upcoming Intake'],
    eligibilityNotes: 'Research thesis pathway; academic transcripts and thesis area confirmed during review.',
  },
];

export const ISTANBUL_BEYKENT_UNIVERSITY: StudentInstitution = {
  id: 'istanbul-beykent-university',
  slug: 'istanbul-beykent-university',
  catalogCodes: ['TR-BEYKENT'],
  name: 'Istanbul Beykent University',
  countrySlug: 'turkey',
  countryName: 'Türkiye',
  cityRegion: 'Istanbul',
  location: 'Istanbul, Türkiye',
  shortSummary:
    'Offers 25+ postgraduate Master’s study tracks in Istanbul across 1-year entry, 2-year non-thesis, and 3-year research thesis pathways.',
  studyLevels: ['master-coursework', 'master-research'],
  intakes: [
    {
      id: 'beykent-upcoming',
      label: 'Upcoming Postgraduate Intakes (Admission Open)',
      programmeType: '25+ Master’s Degree Programmes (1-Year, 2-Year Non-Thesis & 3-Year Thesis)',
      studyDuration: '1 to 3 Years depending on Master’s track',
      englishProficiency: 'Verified according to chosen major and language track',
    },
  ],
  programs: ISTANBUL_BEYKENT_COURSES,
  majorsList: [
    { name: 'Master’s Entry Track (1 Year)', track: 'Coursework Postgraduate' },
    { name: 'Master’s Non-Thesis Track (2 Years)', track: 'Coursework Postgraduate' },
    { name: 'Master’s Research Thesis Track (3 Years)', track: 'Thesis / Research' },
  ],
  admissionRequirements: [
    'Completed Bachelor’s degree certificate from a recognized institution.',
    'Complete semester-by-semester official undergraduate transcripts.',
    'Selection from available Master’s disciplines confirmed during academic evaluation.',
    'Updated CV / resume and study objective matching your chosen track.',
  ],
  englishRequirementsNote:
    'Language proficiency requirements depend on the specific Master’s major and teaching medium selected.',
  requiredDocuments: [
    'Valid passport scan and recent passport-size photographs',
    'Bachelor’s degree certificate and complete transcripts',
    'Updated CV / resume and Statement of Purpose',
    'Language proficiency document (where required for selected track)',
    'Certified translations and consular visa / student residence permit supporting documents',
  ],
};

export const TURKIYE_COUNTRY_GUIDE: StudentCountryGuide = {
  slug: 'turkey',
  name: 'Türkiye',
  displayName: 'Study in Türkiye',
  tagline: 'Postgraduate Master’s programmes in Istanbul with structured admission and student residence guidance.',
  heroImage: '/images/student-visa/dest-turkiye.jpg',
  overview:
    'Türkiye welcomes international postgraduate students to Istanbul across coursework, non-thesis, and research thesis Master’s pathways at Istanbul Beykent University, with end-to-end documentation support from Bangladesh.',
  intakesSummary: 'Admission open for upcoming postgraduate intakes',
  availableLevels: ['master-coursework', 'master-research'],
  academicRequirements: [
    'Recognized Bachelor’s degree certificate and complete semester-wise mark sheets / transcripts.',
    'Clear selection of Master’s track (1-Year Entry, 2-Year Non-Thesis, or 3-Year Research Thesis) and preferred major.',
    'Statement of Purpose / academic intent and updated CV.',
  ],
  englishRequirements: [
    'Language proficiency standards are verified against the exact Master’s programme chosen during admission screening.',
  ],
  requiredDocuments: [
    'Valid passport scan and recent white-background photographs.',
    'Bachelor’s degree certificate and complete academic transcripts (certified translations / legalization where required).',
    'Updated CV and Statement of Purpose.',
    'Language proficiency proof where applicable to the selected programme.',
    'University acceptance documents and supporting records needed for Turkish student visa & student residence permit submission.',
  ],
};
