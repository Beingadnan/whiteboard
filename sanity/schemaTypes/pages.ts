import { defineField, defineType, type FieldDefinition } from "sanity";

import { TOKEN_HELP } from "./sections";

/**
 * One singleton document per page. Every field maps to a named section on that
 * page, in the order it appears, so an editor can find "the FAQ on the courses
 * page" without knowing anything about the code.
 */

const seoField = defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" });

function page(name: string, title: string, fields: FieldDefinition[]) {
  return defineType({
    name,
    title,
    type: "document",
    groups: [
      { name: "content", title: "Sections", default: true },
      { name: "seo", title: "SEO" },
    ],
    fields: [...fields.map((f) => ({ ...f, group: "content" })), seoField],
    preview: { prepare: () => ({ title }) },
  });
}

const f = (name: string, title: string, type: string, description?: string) =>
  defineField({ name, title, type, description });

export const homePage = page("homePage", "Home page", [
  f("hero", "Hero", "hero"),
  f("universities", "Partner universities section", "listingSection", "Cards come from University documents."),
  f("degrees", "Popular degrees section", "listingSection", "Cards come from Degree documents."),
  f("whyOnline", "Why online section", "cardsSection"),
  defineField({
    name: "budgetCallout",
    title: "Cheapest MBA callout",
    type: "object",
    description:
      "Picks the university with the lowest total Online MBA fee automatically. Tokens: {university}, {shortName}, {fee}, {naac}.",
    fields: [
      defineField({ name: "enabled", type: "boolean", initialValue: true }),
      defineField({ name: "heading", type: "string" }),
      defineField({ name: "text", type: "text", rows: 3 }),
      defineField({ name: "buttonLabel", type: "string" }),
    ],
  }),
  f("faq", "FAQ section", "faqSection"),
  defineField({
    name: "autoCheapestMbaFaq",
    title: "Add automatic 'cheapest online MBA' FAQ",
    type: "boolean",
    initialValue: true,
    description: "Answer is generated from current Online MBA fees, so it never goes out of date.",
  }),
  f("sideCta", "Box next to the FAQ", "ctaSection"),
]);

export const aboutPage = page("aboutPage", "About page", [
  f("hero", "Hero", "hero"),
  f("story", "What we do", "textSection", `Stats box on the right. ${TOKEN_HELP}`),
  f("values", "How we work", "cardsSection"),
  f("team", "Who you'll deal with", "cardsSection"),
  f("cta", "Closing call-to-action", "ctaSection"),
]);

export const contactPage = page("contactPage", "Contact page", [
  f("hero", "Hero", "hero"),
  defineField({
    name: "channels",
    title: "Contact cards",
    type: "object",
    description: "Numbers, email and address come from Site settings — only the wording is edited here.",
    fields: [
      defineField({ name: "callTitle", type: "string" }),
      defineField({ name: "whatsappTitle", type: "string" }),
      defineField({ name: "whatsappNote", type: "string" }),
      defineField({ name: "emailTitle", type: "string" }),
      defineField({ name: "emailNote", type: "string" }),
      defineField({ name: "officeTitle", type: "string" }),
      defineField({ name: "hoursNote", title: "Text after counselling hours", type: "string" }),
    ],
  }),
  defineField({
    name: "map",
    title: "Office map",
    type: "object",
    fields: [
      defineField({
        name: "heading",
        type: "string",
        description: "One map per office. {office} becomes each office's name, e.g. 'Visit our {office}'.",
      }),
      defineField({ name: "linkLabel", type: "string" }),
    ],
  }),
  f("form", "Enquiry form", "formBlock"),
  f("faq", "FAQ section", "faqSection"),
]);

export const careerCounsellingPage = page("careerCounsellingPage", "Career counselling page", [
  f("hero", "Hero", "hero"),
  f("help", "What we'll work through", "cardsSection"),
  f("steps", "How it works", "stepsSection"),
  f("browse", "Start browsing yourself", "listingSection", "Degree cards come from Degree documents."),
  f("faq", "FAQ section", "faqSection"),
]);

export const collaboratePage = page("collaboratePage", "Partner with us page", [
  f("hero", "Hero", "hero"),
  f("benefits", "What partners get", "cardsSection"),
  f("universities", "Universities you'll represent", "listingSection"),
  f("steps", "How onboarding works", "stepsSection"),
  f("faq", "FAQ section", "faqSection"),
]);

export const coursesPage = page("coursesPage", "Courses page", [
  f("hero", "Hero", "hero"),
  f("degrees", "Choose your degree", "listingSection"),
  f("allProgrammes", "All programmes & fees", "listingSection", "Heading supports {programmeCount}."),
  f("faq", "FAQ section", "faqSection"),
  f("form", "Enquiry form", "formBlock"),
]);

export const universitiesPage = page("universitiesPage", "Universities page", [
  f("hero", "Hero", "hero"),
  f("table", "Compare at a glance", "listingSection"),
  f("cards", "Every university in detail", "listingSection"),
  f("glossary", "What the accreditations mean", "cardsSection"),
  f("faq", "FAQ section", "faqSection"),
  f("form", "Enquiry form", "formBlock"),
]);

export const legalPage = defineType({
  name: "legalPage",
  title: "Legal page",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({ name: "intro", type: "text", rows: 3, group: "content" }),
    defineField({ name: "lastUpdated", type: "date", group: "content" }),
    defineField({ name: "body", type: "richText", group: "content" }),
    seoField,
  ],
  preview: { select: { title: "title" } },
});

export const pageTypes = [
  homePage,
  aboutPage,
  contactPage,
  careerCounsellingPage,
  collaboratePage,
  coursesPage,
  universitiesPage,
  legalPage,
];

/** Singleton id per page type — fixed so the site can fetch each by id. */
export const SINGLETONS = {
  siteSettings: "siteSettings",
  homePage: "homePage",
  aboutPage: "aboutPage",
  contactPage: "contactPage",
  careerCounsellingPage: "careerCounsellingPage",
  collaboratePage: "collaboratePage",
  coursesPage: "coursesPage",
  universitiesPage: "universitiesPage",
} as const;

export const LEGAL_PAGES = [
  { id: "legal-privacy", slug: "privacy", title: "Privacy policy" },
  { id: "legal-terms", slug: "terms", title: "Terms of service" },
  { id: "legal-refund", slug: "refund", title: "Refund policy" },
] as const;
