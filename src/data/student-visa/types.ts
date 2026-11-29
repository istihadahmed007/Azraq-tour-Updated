export type StudentStudyLevelId =
  | 'certificate'
  | 'foundation'
  | 'language'
  | 'diploma'
  | 'bachelor'
  | 'mbbs-bds'
  | 'master-coursework'
  | 'master-research'
  | 'phd'
  | 'school-k10';

export interface StudentStudyLevel {
  id: StudentStudyLevelId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface StudentProgramCourse {
  id: string;
  catalogCode?: string;
  institutionId: string;
  institutionName: string;
  countrySlug: 'malaysia' | 'china' | 'turkey';
  name: string;
  studyLevel: StudentStudyLevelId;
  studyLevelLabel: string;
  duration?: string;
  teachingLanguage?: string;
  intakeLabels: string[];
  seats?: string;
  eligibilityNotes?: string;
  englishRequirement?: string;
  cscaRequirement?: string;
}

export interface StudentIntakeDetail {
  id: string;
  label: string;
  programmeType: string;
  cscaRequired?: string;
  englishProficiency?: string;
  deadline?: string;
  studyDuration?: string;
}

export interface StudentInstitution {
  id: string;
  slug: string;
  catalogCodes: string[];
  name: string;
  countrySlug: 'malaysia' | 'china' | 'turkey';
  countryName: string;
  cityRegion: string;
  location: string;
  worldRank?: string;
  officialWebsite?: string;
  shortSummary: string;
  studyLevels: StudentStudyLevelId[];
  intakes: StudentIntakeDetail[];
  programs: StudentProgramCourse[];
  majorsList?: Array<{
    name: string;
    track: string;
    seats?: string;
  }>;
  admissionRequirements: string[];
  englishRequirementsNote: string;
  requiredDocuments: string[];
}

export interface StudentCountryGuide {
  slug: 'malaysia' | 'china' | 'turkey';
  name: string;
  displayName: string;
  tagline: string;
  heroImage: string;
  overview: string;
  intakesSummary: string;
  availableLevels: StudentStudyLevelId[];
  academicRequirements: string[];
  englishRequirements: string[];
  requiredDocuments: string[];
}

export interface StudentDocumentItem {
  id: string;
  title: string;
  detail: string;
  applicableCountries: ('malaysia' | 'china' | 'turkey')[];
  group: 'Core Documents' | 'Country & Program Specific';
}

export interface SimpleStudentEnquiryPayload {
  customerName: string;
  phone: string;
  email: string;
  preferredCountry: string;
  desiredCourse: string;
  academicBackground: string;
  additionalNotes?: string;
  userId?: string;
}
