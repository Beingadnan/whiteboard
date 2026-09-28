import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Reusable field groups.
 *
 * Money is always a plain integer number of rupees. Formatting ("₹1,20,000",
 * "/sem") happens in code, so the same fee can never be typed two different
 * ways on two pages.
 */

const rupees = (name: string, title: string, description?: string, required = false) =>
  defineField({
    name,
    title,
    type: "number",
    description,
    validation: (r) => {
      const base = r.integer().min(0).error("Whole rupees, no commas or ₹ sign");
      return required ? base.required() : base;
    },
  });

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  description:
    "Leave blank to use the automatic title and description, which already include the right keywords, fees and year.",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: "title",
      title: "Title override",
      type: "string",
      description: "Google shows about 60 characters. Put the search phrase first.",
      validation: (r) => r.max(60).warning("Longer than 60 characters — Google will cut it off"),
    }),
    defineField({
      name: "description",
      title: "Description override",
      type: "text",
      rows: 3,
      description: "Aim for 120–155 characters.",
      validation: (r) => [
        r.max(155).warning("Longer than 155 characters — Google will cut it off"),
        r.min(120).warning("Shorter than 120 characters — room for more detail"),
      ],
    }),
  ],
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "object",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "text", rows: 4, validation: (r) => r.required() }),
  ],
  preview: { select: { title: "question", subtitle: "answer" } },
});

export const fees = defineType({
  name: "fees",
  title: "Fees",
  type: "object",
  description:
    "Enter the general (non-loan) fee from the university's fee sheet. These numbers feed every page: university fee table, course page, degree comparison, university-vs-university pages, city pages and search snippets.",
  fields: [
    rupees("total", "Total programme fee", "Full fee for the whole programme (retail price).", true),
    rupees("semester", "Semester fee", "Per-semester instalment. Leave blank if the university has no semester plan."),
    defineField({
      name: "semesters",
      title: "Number of semesters",
      type: "number",
      validation: (r) => r.required().integer().min(1).max(12),
    }),
    rupees("annual", "Annual fee", "Per-year instalment."),
    rupees("oneTime", "One-time (full payment) fee", "Discounted price when paying everything upfront."),
    rupees("emiFrom", "EMI from (per month)", "Leave blank to hide EMI."),
    rupees("registration", "Registration fee", "0 shows as 'Nil'. Leave blank if unknown."),
    rupees("examPerSemester", "Exam fee per semester"),
    defineField({ name: "note", title: "Fee note", type: "string" }),
  ],
});

export const feeRow = defineType({
  name: "feeRow",
  title: "Fee row",
  type: "object",
  fields: [
    defineField({ name: "name", title: "Programme / variant", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "level",
      title: "Table",
      type: "string",
      description: "Which fee table on the university page this row appears in.",
      options: {
        list: [
          { title: "Undergraduate", value: "ug" },
          { title: "Postgraduate", value: "pg" },
          { title: "Integrated UG + PG", value: "integrated" },
          { title: "Certificate / other", value: "other" },
        ],
      },
    }),
    rupees("total", "Total fee", undefined, true),
    rupees("oneTime", "One-time fee"),
    rupees("semester", "Semester fee"),
    rupees("annual", "Annual fee"),
    defineField({ name: "note", type: "string" }),
  ],
  preview: {
    select: { title: "name", total: "total" },
    prepare: ({ title, total }) => ({
      title,
      subtitle: typeof total === "number" ? `₹${total.toLocaleString("en-IN")}` : "",
    }),
  },
});

export const subject = defineType({
  name: "subject",
  title: "Subject",
  type: "object",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "credits", type: "number" }),
  ],
  preview: {
    select: { title: "name", credits: "credits" },
    prepare: ({ title, credits }) => ({ title, subtitle: credits ? `${credits} credits` : "" }),
  },
});

export const semesterBlock = defineType({
  name: "semesterBlock",
  title: "Semester",
  type: "object",
  fields: [
    defineField({ name: "semester", title: "Label", type: "string", description: "e.g. Semester 1", validation: (r) => r.required() }),
    defineField({ name: "subjects", type: "array", of: [defineArrayMember({ type: "subject" })] }),
  ],
  preview: { select: { title: "semester" } },
});

export const iconCard = defineType({
  name: "iconCard",
  title: "Card",
  type: "object",
  fields: [
    defineField({ name: "icon", type: "string", description: "An emoji, e.g. 💰" }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "text", type: "text", rows: 3 }),
  ],
  preview: {
    select: { title: "title", icon: "icon", subtitle: "text" },
    prepare: ({ title, icon, subtitle }) => ({ title: `${icon ?? ""} ${title}`.trim(), subtitle }),
  },
});

export const cta = defineType({
  name: "cta",
  title: "Button",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "href", title: "Link", type: "string", description: "A path like /universities, or a full URL" }),
  ],
  preview: { select: { title: "label", subtitle: "href" } },
});

export const stat = defineType({
  name: "stat",
  title: "Stat",
  type: "object",
  fields: [
    defineField({ name: "value", type: "string", validation: (r) => r.required() }),
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "value", subtitle: "label" } },
});

/** Eyebrow + heading + intro — the header of most sections on the site. */
export const sectionHeader = defineType({
  name: "sectionHeader",
  title: "Section header",
  type: "object",
  fields: [
    defineField({ name: "eyebrow", title: "Small label above heading", type: "string" }),
    defineField({ name: "heading", type: "string" }),
    defineField({ name: "intro", type: "text", rows: 3 }),
  ],
});

export const richText = defineType({
  name: "richText",
  title: "Rich text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        { title: "Heading", value: "h2" },
        { title: "Subheading", value: "h3" },
      ],
      lists: [
        { title: "Bullets", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
        ],
        annotations: [
          {
            name: "link",
            type: "object",
            title: "Link",
            fields: [{ name: "href", type: "string", title: "URL or path" }],
          },
        ],
      },
    }),
  ],
});

export const objectTypes = [seo, faq, fees, feeRow, subject, semesterBlock, iconCard, cta, stat, sectionHeader, richText];
