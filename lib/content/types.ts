/**
 * Content types as the website sees them — resolved, with fallbacks applied.
 *
 * Raw* types mirror what the GROQ catalog query returns. `buildCatalog` turns
 * them into University / Degree / Offering with the relations wired both ways,
 * so a page can walk from a university to its programmes to their degree
 * without another query.
 */

export interface Img {
  url: string;
  alt?: string;
  width?: number;
  height?: number;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface Seo {
  title?: string;
  description?: string;
}

/** All amounts are whole rupees. */
export interface Fees {
  total: number;
  semester?: number;
  semesters: number;
  annual?: number;
  oneTime?: number;
  emiFrom?: number;
  /** 0 means "Nil". */
  registration?: number;
  examPerSemester?: number;
  note?: string;
}

export type FeeLevel = "ug" | "pg" | "integrated" | "other";

export interface FeeRow {
  name: string;
  level?: FeeLevel;
  total: number;
  oneTime?: number;
  semester?: number;
  annual?: number;
  note?: string;
}

export interface SemesterBlock {
  semester: string;
  subjects: { name: string; credits?: number }[];
}

export interface RawUniversity {
  _id: string;
  slug: string;
  name: string;
  shortName: string;
  searchName?: string;
  order?: number;
  tagline?: string;
  description?: string;
  fullDescription?: string;
  location?: string;
  established?: string;
  students?: string;
  image?: Img;
  naacGrade: string;
  ugcApproved?: boolean;
  highlightPill?: string;
  rating?: number;
  reviewsCount?: number;
  accreditations?: string[];
  extraFeeRows?: FeeRow[];
  feeNote?: string;
  keyFeatures?: string[];
  keyHighlights?: string[];
  benefits?: string[];
  programBenefits?: string[];
  placementPartners?: string[];
  admissionProcess?: string[];
  faqs?: Faq[];
  seo?: Seo;
}

export interface RawDegree {
  _id: string;
  slug: string;
  aliases?: string[];
  order?: number;
  title: string;
  shortTitle: string;
  degreeType: "Undergraduate" | "Postgraduate";
  category: "business" | "technology" | "commerce" | "arts";
  categoryLabel?: string;
  duration?: string;
  mode?: string;
  tagline?: string;
  description?: string;
  fullDescription?: string;
  image?: Img;
  curriculumSemesters?: { semester: string; subjects: { name: string; credits?: number }[] }[];
  specializations?: string[];
  averageSalary?: string;
  careerRoles?: string[];
  eligibility?: string;
  faqs?: Faq[];
  seo?: Seo;
}

export interface RawOffering {
  _id: string;
  slug: string;
  universityId: string;
  degreeId: string;
  title: string;
  shortTitle?: string;
  feeLabel?: string;
  fees: Fees;
  variants?: FeeRow[];
  duration?: string;
  mode?: string;
  tag?: string;
  rating?: number;
  reviewsCount?: number;
  students?: string;
  image?: Img;
  approvals?: string[];
  description?: string;
  fullDescription?: string;
  highlights?: string[];
  specializations?: string[];
  careerRoles?: string[];
  programStructure?: SemesterBlock[];
  eligibility?: string;
  seo?: Seo;
}

export interface City {
  slug: string;
  name: string;
  region: string;
  intro?: string;
  faqs?: Faq[];
  seo?: Seo;
}

export interface Office {
  label?: string;
  street?: string;
  locality?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  mapQuery?: string;
}

export interface SiteSettings {
  siteName: string;
  tagline?: string;
  foundingYear?: string;
  phone: string;
  whatsapp: string;
  email: string;
  /** Head office. */
  address: Office;
  otherOffices: Office[];
  hours: { days: string[]; opens: string; closes: string };
  claims: {
    studentsHelped?: string;
    successRate?: string;
    hiringPartners?: string;
    avgSalaryHike?: string;
  };
}

export interface University extends Omit<RawUniversity, "_id"> {
  id: string;
  searchName: string;
  description: string;
  fullDescription: string;
  location: string;
  established: string;
  students: string;
  image: Img;
  ugcApproved: boolean;
  accreditations: string[];
  extraFeeRows: FeeRow[];
  keyFeatures: string[];
  keyHighlights: string[];
  benefits: string[];
  programBenefits: string[];
  placementPartners: string[];
  admissionProcess: string[];
  faqs: Faq[];
  offerings: Offering[];
  /** Lowest semester fee across its programmes, in rupees. */
  startingSemesterFee: number | null;
  /** Formatted, e.g. "₹10,200/sem". */
  startingFee: string;
}

export interface Degree extends Omit<RawDegree, "_id" | "curriculumSemesters"> {
  id: string;
  aliases: string[];
  categoryLabel: string;
  duration: string;
  mode: string;
  tagline: string;
  description: string;
  fullDescription: string;
  image: Img;
  curriculumSemesters: { semester: string; subjects: string[] }[];
  specializations: string[];
  averageSalary: string;
  careerRoles: string[];
  eligibility: string;
  faqs: Faq[];
  /** Cheapest total first. */
  offerings: Offering[];
}

export interface Offering {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  feeLabel: string;
  fees: Fees;
  variants: FeeRow[];
  duration: string;
  mode: string;
  tag: string;
  rating?: number;
  reviewsCount?: number;
  students: string;
  image: Img;
  approvals: string[];
  description: string;
  fullDescription: string;
  highlights: string[];
  specializations: string[];
  careerRoles: string[];
  programStructure: SemesterBlock[];
  eligibility: string;
  seo?: Seo;
  university: University;
  degree: Degree;
}

export interface Catalog {
  settings: SiteSettings;
  universities: University[];
  degrees: Degree[];
  offerings: Offering[];
  cities: City[];
}
