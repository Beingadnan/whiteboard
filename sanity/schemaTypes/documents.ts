import { defineArrayMember, defineField, defineType } from "sanity";

const stringList = (name: string, title: string, description?: string) =>
  defineField({ name, title, description, type: "array", of: [defineArrayMember({ type: "string" })] });

const faqs = (description?: string) =>
  defineField({ name: "faqs", title: "FAQs", description, type: "array", of: [defineArrayMember({ type: "faq" })] });

const slugField = (source: string) =>
  defineField({
    name: "slug",
    title: "URL slug",
    type: "slug",
    options: { source, maxLength: 96 },
    description: "Changing this changes the page URL. Avoid once the page is live.",
    validation: (r) => r.required(),
  });

const imageField = (name = "image", title = "Image") =>
  defineField({
    name,
    title,
    type: "image",
    options: { hotspot: true },
    fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
  });

/* ─────────────────────────────── Site settings ─────────────────────────────── */

const officeFields = [
  defineField({
    name: "label",
    title: "Office name",
    type: "string",
    description: "Shown above the address and on the map, e.g. Noida office.",
  }),
  defineField({ name: "street", type: "string", description: "e.g. A-84, Office No. S6, 2nd Floor, Sector 4" }),
  defineField({ name: "locality", title: "City", type: "string" }),
  defineField({ name: "region", title: "State", type: "string" }),
  defineField({ name: "postalCode", type: "string" }),
  defineField({ name: "country", title: "Country code", type: "string", initialValue: "IN" }),
  defineField({
    name: "mapQuery",
    title: "Google Maps search text",
    type: "string",
    description: "What the embedded map searches for. Paste a Google Maps place name or address.",
  }),
];

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "contact", title: "Contact", default: true },
    { name: "brand", title: "Brand" },
    { name: "claims", title: "Marketing figures" },
  ],
  fields: [
    defineField({ name: "siteName", type: "string", group: "brand", validation: (r) => r.required() }),
    defineField({ name: "tagline", type: "string", group: "brand" }),
    defineField({ name: "foundingYear", type: "string", group: "brand" }),
    defineField({
      name: "phone",
      title: "Phone (with country code)",
      type: "string",
      group: "contact",
      description: "e.g. +918112592546 — used for call buttons, WhatsApp and search results.",
      validation: (r) => r.required().regex(/^\+\d{10,15}$/, { name: "E.164 phone" }),
    }),
    defineField({
      name: "whatsapp",
      title: "WhatsApp number",
      type: "string",
      group: "contact",
      description: "Digits only with country code, e.g. 918112592546. Leave blank to use the phone number.",
      validation: (r) => r.regex(/^\d{10,15}$/, { name: "digits" }),
    }),
    defineField({ name: "email", type: "string", group: "contact", validation: (r) => r.required().email() }),
    defineField({
      name: "address",
      title: "Head office",
      type: "object",
      group: "contact",
      description: "The main address — used for Google business data and listed first everywhere.",
      fields: officeFields,
    }),
    defineField({
      name: "otherOffices",
      title: "Other offices",
      type: "array",
      group: "contact",
      description: "Listed after the head office in the footer and on the contact page, each with its own map.",
      of: [
        defineArrayMember({
          type: "object",
          name: "office",
          fields: officeFields,
          preview: { select: { title: "label", subtitle: "street" } },
        }),
      ],
    }),
    defineField({
      name: "hours",
      title: "Counselling hours",
      type: "object",
      group: "contact",
      fields: [
        defineField({
          name: "days",
          type: "array",
          of: [defineArrayMember({ type: "string" })],
          options: {
            list: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          },
        }),
        defineField({ name: "opens", type: "string", description: "24h, e.g. 10:00" }),
        defineField({ name: "closes", type: "string", description: "24h, e.g. 19:00" }),
      ],
    }),
    defineField({
      name: "claims",
      title: "Marketing figures",
      type: "object",
      group: "claims",
      description:
        "Shown in page copy only. Deliberately never added to search-engine structured data, because they are not independently verifiable.",
      fields: [
        defineField({ name: "studentsHelped", type: "string" }),
        defineField({ name: "successRate", type: "string" }),
        defineField({ name: "hiringPartners", type: "string" }),
        defineField({ name: "avgSalaryHike", type: "string" }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

/* ──────────────────────────────── University ──────────────────────────────── */

export const university = defineType({
  name: "university",
  title: "University",
  type: "document",
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "fees", title: "Fees" },
    { name: "why", title: "Why choose" },
    { name: "admission", title: "Admission" },
    { name: "faqs", title: "FAQs" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "name", title: "Full name", type: "string", group: "basics", description: "e.g. Amity University Online", validation: (r) => r.required() }),
    { ...slugField("name"), group: "basics" },
    defineField({ name: "shortName", type: "string", group: "basics", description: "e.g. Amity, MUJ, SMU", validation: (r) => r.required() }),
    defineField({
      name: "searchName",
      title: "Name people search for",
      type: "string",
      group: "basics",
      description: "Used in page titles, e.g. 'Sikkim Manipal' rather than 'SMU'. Defaults to the short name.",
    }),
    defineField({ name: "order", title: "Display order", type: "number", group: "basics" }),
    defineField({ name: "tagline", type: "string", group: "basics" }),
    defineField({ name: "description", title: "Card description", type: "text", rows: 3, group: "basics", description: "Short text on university cards." }),
    defineField({ name: "fullDescription", title: "Page introduction", type: "text", rows: 5, group: "basics" }),
    defineField({ name: "location", type: "string", group: "basics" }),
    defineField({ name: "established", type: "string", group: "basics" }),
    defineField({ name: "students", title: "Students (display)", type: "string", group: "basics", description: "e.g. 50,000+" }),
    { ...imageField("image", "Campus / logo image"), group: "basics" },
    defineField({ name: "naacGrade", title: "NAAC grade", type: "string", group: "basics", description: "e.g. NAAC A+", validation: (r) => r.required() }),
    defineField({ name: "ugcApproved", title: "UGC-DEB entitled", type: "boolean", group: "basics", initialValue: true }),
    defineField({ name: "highlightPill", type: "string", group: "basics" }),
    defineField({ name: "rating", type: "number", group: "basics", validation: (r) => r.min(0).max(5) }),
    defineField({ name: "reviewsCount", type: "number", group: "basics" }),
    stringList("accreditations", "Accreditations"),

    defineField({
      name: "extraFeeRows",
      title: "Other programmes in the fee table",
      group: "fees",
      description:
        "Programmes and variants WITHOUT their own course page (e.g. Hindi medium, integrated BBA+MBA, specialisation surcharges). Programmes with a course page come from their Programme document automatically — don't repeat them here.",
      type: "array",
      of: [defineArrayMember({ type: "feeRow" })],
    }),
    defineField({ name: "feeNote", title: "Fee note", type: "string", group: "fees", description: "Shown under the fee table, e.g. registration and exam fees." }),

    stringList("keyFeatures", "Why choose — points", "Shown in the 'Why choose' section."),
    stringList("keyHighlights", "Listing highlights", "Shown on the universities listing."),
    stringList("benefits", "Benefits"),
    stringList("programBenefits", "Programme benefits"),
    stringList("placementPartners", "Hiring partners"),
    { ...stringList("admissionProcess", "Admission steps"), group: "admission" },
    { ...faqs(), group: "faqs" },
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ].map((f) => ("group" in f ? f : { ...f, group: "why" })),
  orderings: [{ title: "Display order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "naacGrade", media: "image" } },
});

/* ───────────────────────────────── Degree ─────────────────────────────────── */

export const degree = defineType({
  name: "degree",
  title: "Degree",
  type: "document",
  description: "A degree comparison page, e.g. Online MBA. Universities offering it are linked from Programme documents.",
  groups: [
    { name: "basics", title: "Basics", default: true },
    { name: "syllabus", title: "Syllabus" },
    { name: "careers", title: "Careers & eligibility" },
    { name: "faqs", title: "FAQs" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", title: "Full title", type: "string", group: "basics", validation: (r) => r.required() }),
    defineField({ name: "shortTitle", title: "Short title", type: "string", group: "basics", description: "e.g. Online MBA", validation: (r) => r.required() }),
    { ...slugField("shortTitle"), group: "basics" },
    defineField({
      name: "aliases",
      title: "Old / alternative URLs",
      type: "array",
      group: "basics",
      of: [defineArrayMember({ type: "string" })],
      description: "Other slugs that should redirect here, e.g. mba, online-mba.",
    }),
    defineField({ name: "order", title: "Display order", type: "number", group: "basics" }),
    defineField({
      name: "degreeType",
      title: "Level",
      type: "string",
      group: "basics",
      options: { list: ["Undergraduate", "Postgraduate"], layout: "radio" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      group: "basics",
      options: { list: ["business", "technology", "commerce", "arts"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "categoryLabel", type: "string", group: "basics", description: "e.g. Management" }),
    defineField({ name: "duration", type: "string", group: "basics", description: "e.g. 2 Years" }),
    defineField({ name: "mode", type: "string", group: "basics" }),
    defineField({ name: "tagline", type: "string", group: "basics" }),
    defineField({ name: "description", title: "Card description", type: "text", rows: 3, group: "basics" }),
    defineField({ name: "fullDescription", title: "Page introduction", type: "text", rows: 5, group: "basics" }),
    { ...imageField(), group: "basics" },
    defineField({
      name: "curriculumSemesters",
      title: "Syllabus",
      type: "array",
      group: "syllabus",
      of: [defineArrayMember({ type: "semesterBlock" })],
    }),
    { ...stringList("specializations", "Specialisations"), group: "syllabus" },
    defineField({ name: "averageSalary", type: "string", group: "careers", description: "e.g. ₹7.5 LPA - ₹16.0 LPA" }),
    { ...stringList("careerRoles", "Career roles"), group: "careers" },
    defineField({ name: "eligibility", type: "text", rows: 3, group: "careers" }),
    { ...faqs(), group: "faqs" },
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  orderings: [{ title: "Display order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "shortTitle", subtitle: "degreeType", media: "image" } },
});

/* ───────────────────────────────── Offering ───────────────────────────────── */

export const offering = defineType({
  name: "offering",
  title: "Programme",
  type: "document",
  description:
    "One university's offering of one degree, e.g. Amity — Online MBA. Holds the fees used everywhere on the site, and its own course page.",
  groups: [
    { name: "fees", title: "Fees", default: true },
    { name: "basics", title: "Basics" },
    { name: "content", title: "Page content" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "university",
      type: "reference",
      to: [{ type: "university" }],
      group: "basics",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "degree",
      type: "reference",
      to: [{ type: "degree" }],
      group: "basics",
      validation: (r) => r.required(),
    }),
    defineField({ name: "title", title: "Page title (H1)", type: "string", group: "basics", validation: (r) => r.required() }),
    defineField({ name: "shortTitle", type: "string", group: "basics", description: "e.g. Online MBA (Amity)" }),
    defineField({
      name: "slug",
      title: "URL slug",
      type: "slug",
      group: "basics",
      options: { source: "title", maxLength: 96 },
      description: "e.g. online-mba-sikkim-manipal-university. Changing it changes the page URL.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "feeLabel",
      title: "Name in the university fee table",
      type: "string",
      group: "fees",
      description: "e.g. 'BBA (Bachelor of Business Admin)'. Defaults to the degree name.",
    }),
    defineField({ name: "fees", type: "fees", group: "fees", validation: (r) => r.required() }),
    defineField({
      name: "variants",
      title: "Fee variants / specialisations",
      type: "array",
      group: "fees",
      description:
        "Extra rows for the same programme at a different price, e.g. 'MBA (Dual Specialization)'. Shown in the university fee table.",
      of: [defineArrayMember({ type: "feeRow" })],
    }),
    defineField({ name: "duration", type: "string", group: "basics", description: "e.g. 2 Years" }),
    defineField({ name: "mode", type: "string", group: "basics", initialValue: "100% Online" }),
    defineField({ name: "tag", title: "Badge", type: "string", group: "basics", description: "Small badge on the course page." }),
    defineField({ name: "rating", type: "number", group: "basics", validation: (r) => r.min(0).max(5) }),
    defineField({ name: "reviewsCount", type: "number", group: "basics" }),
    defineField({ name: "students", title: "Students (display)", type: "string", group: "basics" }),
    { ...imageField(), group: "basics" },
    { ...stringList("approvals", "Approvals"), group: "basics" },

    defineField({ name: "description", title: "Short description", type: "text", rows: 3, group: "content" }),
    defineField({
      name: "fullDescription",
      title: "Page introduction",
      type: "text",
      rows: 5,
      group: "content",
      description: "Leave blank to use the degree's introduction.",
    }),
    { ...stringList("highlights", "Highlights"), group: "content" },
    { ...stringList("specializations", "Specialisations"), group: "content" },
    { ...stringList("careerRoles", "Career roles", "Leave empty to use the degree's."), group: "content" },
    defineField({
      name: "programStructure",
      title: "Syllabus",
      type: "array",
      group: "content",
      description: "Leave empty to use the degree's syllabus.",
      of: [defineArrayMember({ type: "semesterBlock" })],
    }),
    defineField({ name: "eligibility", type: "text", rows: 3, group: "content", description: "Leave blank to use the degree's." }),
    defineField({ name: "seo", type: "seo", group: "seo" }),
  ],
  preview: {
    select: {
      uni: "university.shortName",
      deg: "degree.shortTitle",
      total: "fees.total",
      media: "image",
    },
    prepare: ({ uni, deg, total, media }) => ({
      title: `${uni ?? "?"} — ${deg ?? "?"}`,
      subtitle: typeof total === "number" ? `₹${total.toLocaleString("en-IN")} total` : "No fee set",
      media,
    }),
  },
});

/* ─────────────────────────────────── City ─────────────────────────────────── */

export const city = defineType({
  name: "city",
  title: "City page",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "region", title: "State / region", type: "string", validation: (r) => r.required() }),
    defineField({ name: "order", title: "Display order", type: "number" }),
    defineField({
      name: "intro",
      title: "Custom introduction",
      type: "text",
      rows: 4,
      description: "Optional city-specific paragraph. Leave blank for the standard text.",
    }),
    faqs("Extra city-specific FAQs, shown after the standard ones."),
    defineField({ name: "seo", type: "seo" }),
  ],
  orderings: [{ title: "Display order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "region" } },
});

export const documentTypes = [siteSettings, university, degree, offering, city];
