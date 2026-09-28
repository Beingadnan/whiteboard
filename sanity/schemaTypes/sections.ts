import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Section building blocks for the fixed-layout pages.
 *
 * Text fields accept tokens, replaced on the site with live values so counts
 * and fees never go stale:
 *   {universityCount}  {degreeCount}  {programmeCount}  {year}  {siteName}
 *   {studentsHelped}   {phone}
 * Section-specific tokens are listed on the field that supports them.
 */
export const TOKEN_HELP =
  "Tokens: {universityCount}, {degreeCount}, {programmeCount}, {year}, {siteName}, {foundingYear}, {studentsHelped}, {phone}.";

export const formBlock = defineType({
  name: "formBlock",
  title: "Enquiry form",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({ name: "subheading", type: "string" }),
    defineField({ name: "submitLabel", title: "Button label", type: "string" }),
  ],
});

export const hero = defineType({
  name: "hero",
  title: "Hero",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({ name: "badge", title: "Badge above heading", type: "string", description: TOKEN_HELP }),
    defineField({ name: "heading", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "headingHighlight",
      title: "Highlighted end of heading",
      type: "string",
      description: "Optional. Shown after the heading in the brand gradient (homepage only).",
    }),
    defineField({ name: "intro", type: "text", rows: 4, description: TOKEN_HELP }),
    defineField({ name: "bullets", title: "Tick-list", type: "array", of: [defineArrayMember({ type: "string" })] }),
    defineField({ name: "primaryCta", title: "Primary button", type: "cta" }),
    defineField({ name: "secondaryCta", title: "Secondary button", type: "cta" }),
    defineField({
      name: "whatsappLabel",
      title: "WhatsApp button label",
      type: "string",
      description: "Leave blank to hide the WhatsApp button.",
    }),
    defineField({ name: "whatsappMessage", title: "WhatsApp pre-filled message", type: "string" }),
    defineField({
      name: "stats",
      type: "array",
      description: `Figures under the intro. ${TOKEN_HELP}`,
      of: [defineArrayMember({ type: "stat" })],
    }),
    defineField({ name: "form", type: "formBlock" }),
  ],
});

export const cardsSection = defineType({
  name: "cardsSection",
  title: "Cards section",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({ name: "header", type: "sectionHeader" }),
    defineField({ name: "cards", type: "array", of: [defineArrayMember({ type: "iconCard" })] }),
  ],
});

export const stepsSection = defineType({
  name: "stepsSection",
  title: "Steps section",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({ name: "header", type: "sectionHeader" }),
    defineField({ name: "steps", type: "array", of: [defineArrayMember({ type: "string" })] }),
  ],
});

export const faqSection = defineType({
  name: "faqSection",
  title: "FAQ section",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({ name: "eyebrow", type: "string" }),
    defineField({ name: "heading", type: "string" }),
    defineField({ name: "faqs", title: "FAQs", type: "array", of: [defineArrayMember({ type: "faq" })] }),
  ],
});

export const textSection = defineType({
  name: "textSection",
  title: "Text section",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({ name: "header", type: "sectionHeader" }),
    defineField({ name: "paragraphs", type: "array", of: [defineArrayMember({ type: "text", rows: 4 })] }),
    defineField({ name: "quote", type: "string" }),
    defineField({ name: "stats", type: "array", description: TOKEN_HELP, of: [defineArrayMember({ type: "stat" })] }),
  ],
});

export const ctaSection = defineType({
  name: "ctaSection",
  title: "Call-to-action",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({ name: "heading", type: "string" }),
    defineField({ name: "text", type: "text", rows: 3 }),
    defineField({ name: "button", type: "cta" }),
    defineField({ name: "form", type: "formBlock" }),
  ],
});

/** A section whose items come from the database (universities, degrees…); only its wording is edited here. */
export const listingSection = defineType({
  name: "listingSection",
  title: "Listing section",
  type: "object",
  options: { collapsible: true },
  fields: [
    defineField({ name: "header", type: "sectionHeader" }),
    defineField({ name: "linkLabel", title: "'See all' link label", type: "string", description: TOKEN_HELP }),
    defineField({
      name: "limit",
      title: "How many to show",
      type: "number",
      description: "Leave blank to show all.",
      validation: (r) => r.integer().min(1),
    }),
  ],
});

export const sectionTypes = [formBlock, hero, cardsSection, stepsSection, faqSection, textSection, ctaSection, listingSection];
