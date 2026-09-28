/**
 * Shapes of the page singletons (sanity/schemaTypes/pages.ts). Every field is
 * optional: an editor may clear anything, and a page must still render.
 * Text may contain {tokens} — pass it through `fill(text, tokens(catalog))`.
 */
import type { Faq, Seo } from "./types";

export interface Cta {
  label?: string;
  href?: string;
}

export interface Stat {
  value?: string;
  label?: string;
}

export interface SectionHeader {
  eyebrow?: string;
  heading?: string;
  intro?: string;
}

export interface FormBlock {
  heading?: string;
  subheading?: string;
  submitLabel?: string;
}

export interface Hero {
  badge?: string;
  heading?: string;
  headingHighlight?: string;
  intro?: string;
  bullets?: string[];
  primaryCta?: Cta;
  secondaryCta?: Cta;
  whatsappLabel?: string;
  whatsappMessage?: string;
  stats?: Stat[];
  form?: FormBlock;
}

export interface IconCard {
  icon?: string;
  title?: string;
  text?: string;
}

export interface CardsSection {
  header?: SectionHeader;
  cards?: IconCard[];
}

export interface StepsSection {
  header?: SectionHeader;
  steps?: string[];
}

export interface FaqSection {
  eyebrow?: string;
  heading?: string;
  faqs?: Faq[];
}

export interface TextSection {
  header?: SectionHeader;
  paragraphs?: string[];
  quote?: string;
  stats?: Stat[];
}

export interface CtaSection {
  heading?: string;
  text?: string;
  button?: Cta;
  form?: FormBlock;
}

export interface ListingSection {
  header?: SectionHeader;
  linkLabel?: string;
  limit?: number;
}

interface PageBase {
  seo?: Seo;
}

export interface HomePageContent extends PageBase {
  hero?: Hero;
  universities?: ListingSection;
  degrees?: ListingSection;
  whyOnline?: CardsSection;
  budgetCallout?: { enabled?: boolean; heading?: string; text?: string; buttonLabel?: string };
  faq?: FaqSection;
  autoCheapestMbaFaq?: boolean;
  sideCta?: CtaSection;
}

export interface AboutPageContent extends PageBase {
  hero?: Hero;
  story?: TextSection;
  values?: CardsSection;
  team?: CardsSection;
  cta?: CtaSection;
}

export interface ContactPageContent extends PageBase {
  hero?: Hero;
  channels?: {
    callTitle?: string;
    whatsappTitle?: string;
    whatsappNote?: string;
    emailTitle?: string;
    emailNote?: string;
    officeTitle?: string;
    hoursNote?: string;
  };
  map?: { heading?: string; linkLabel?: string };
  form?: FormBlock;
  faq?: FaqSection;
}

export interface CareerCounsellingPageContent extends PageBase {
  hero?: Hero;
  help?: CardsSection;
  steps?: StepsSection;
  browse?: ListingSection;
  faq?: FaqSection;
}

export interface CollaboratePageContent extends PageBase {
  hero?: Hero;
  benefits?: CardsSection;
  universities?: ListingSection;
  steps?: StepsSection;
  faq?: FaqSection;
}

export interface CoursesPageContent extends PageBase {
  hero?: Hero;
  degrees?: ListingSection;
  allProgrammes?: ListingSection;
  faq?: FaqSection;
  form?: FormBlock;
}

export interface UniversitiesPageContent extends PageBase {
  hero?: Hero;
  table?: ListingSection;
  cards?: ListingSection;
  glossary?: CardsSection;
  faq?: FaqSection;
  form?: FormBlock;
}

/** Portable Text blocks — rendered with @portabletext/react. */
export interface LegalPageContent extends PageBase {
  title?: string;
  intro?: string;
  lastUpdated?: string;
  body?: unknown[];
}
