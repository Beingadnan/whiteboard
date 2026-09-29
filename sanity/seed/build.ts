/**
 * Builds sanity/seed/dataset.json — every document the site needs — from the
 * content that used to be hard-coded in lib/ and app/.
 *
 *   npx tsx sanity/seed/build.ts
 *
 * The same file is (1) imported into Sanity by sanity/seed/import.ts and
 * (2) the offline source when no Sanity project is configured.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { degreePrograms } from "./legacy/coursesData";
import { allCourses } from "./legacy/coursesData";
import { derivedCourses } from "./legacy/derivedCourses";
import { universities as legacyUniversities } from "./legacy/universitiesData";
import { businessHours, org, SITE_NAME, SITE_TAGLINE, targetCities, unverifiedMarketingClaims } from "./legacy/site";
import { EXTRA_ROWS, FEE_NOTES, FEES } from "./fees";
import { pageSeeds } from "./pages";

type Doc = Record<string, unknown> & { _id: string; _type: string };

const ROOT = process.cwd();

export const KANPUR_OFFICE = {
  _type: "office",
  label: "Kanpur office",
  street: "Building No. 12/279, Ground Floor, Gandhi Nagar, Shukla Ganj",
  locality: "Kanpur",
  region: "Uttar Pradesh",
  country: "IN",
  mapQuery: "12/279 Gandhi Nagar, Shuklaganj, Uttar Pradesh",
};
const docs: Doc[] = [];

/* ── keys and images ─────────────────────────────────────────────────────── */

let keySeq = 0;
/** Sanity needs a unique _key on every object inside an array. */
function withKeys<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => {
      const v = withKeys(item);
      return v && typeof v === "object" && !Array.isArray(v)
        ? { _key: `k${(keySeq++).toString(36)}`, ...(v as object) }
        : v;
    }) as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) if (v !== undefined) out[k] = withKeys(v);
    return out as T;
  }
  return value;
}

const assets = new Map<string, string>();
/**
 * Image field pointing at a placeholder asset document whose `url` is the
 * current local path (or remote URL). The importer uploads the real file and
 * swaps the reference.
 */
function image(src: string | undefined, alt: string) {
  if (!src) return undefined;
  let id = assets.get(src);
  if (!id) {
    id = `image-seed-${createHash("sha1").update(src).digest("hex").slice(0, 16)}`;
    assets.set(src, id);
    docs.push({ _id: id, _type: "sanity.imageAsset", url: src, originalPath: src });
  }
  return { _type: "image", asset: { _type: "reference", _ref: id }, alt };
}

const ref = (id: string) => ({ _type: "reference", _ref: id });
const slug = (current: string) => ({ _type: "slug", current });
const faqs = (list?: { question: string; answer: string }[]) =>
  (list ?? []).map((f) => ({ _type: "faq", question: f.question, answer: f.answer }));
const parseRupees = (s?: string) => {
  const d = (s ?? "").replace(/[^\d]/g, "");
  return d ? parseInt(d, 10) : undefined;
};

/* ── site settings ───────────────────────────────────────────────────────── */

docs.push({
  _id: "siteSettings",
  _type: "siteSettings",
  siteName: SITE_NAME,
  tagline: SITE_TAGLINE,
  foundingYear: org.foundingYear,
  phone: org.phones[0],
  whatsapp: org.whatsapp[0],
  email: org.email,
  address: {
    label: "Noida office",
    ...org.address,
    postalCode: "201301",
    mapQuery: "A-84, Sector 4, Noida, Uttar Pradesh 201301",
  },
  otherOffices: [KANPUR_OFFICE],
  hours: { days: [...businessHours.days], opens: businessHours.opens, closes: businessHours.closes },
  claims: { ...unverifiedMarketingClaims },
});

/* ── universities ────────────────────────────────────────────────────────── */

const SEARCH_NAMES: Record<string, string> = {
  "amity-university": "Amity",
  "manipal-university-jaipur": "Manipal Jaipur",
  "sikkim-manipal-university": "Sikkim Manipal",
  "uttaranchal-university": "Uttaranchal",
};

const uniId = (s: string) => `university-${s}`;
legacyUniversities.forEach((u, i) => {
  docs.push({
    _id: uniId(u.slug),
    _type: "university",
    name: u.name,
    slug: slug(u.slug),
    shortName: u.shortName,
    searchName: SEARCH_NAMES[u.slug],
    order: i + 1,
    tagline: u.tagline,
    description: u.description,
    fullDescription: u.fullDescription,
    location: u.location,
    established: u.established,
    students: u.students,
    image: image(u.image, `${u.name} campus`),
    naacGrade: u.naacGrade,
    ugcApproved: u.ugcApproved,
    highlightPill: u.highlightPill,
    rating: u.rating,
    reviewsCount: u.reviewsCount,
    accreditations: u.accreditations,
    extraFeeRows: (EXTRA_ROWS[u.slug] ?? []).map((r) => ({ _type: "feeRow", ...r })),
    feeNote: FEE_NOTES[u.slug],
    keyFeatures: u.keyFeatures,
    keyHighlights: u.keyHighlights,
    benefits: u.benefits,
    programBenefits: u.programBenefits,
    placementPartners: u.placementPartners,
    admissionProcess: u.admissionProcess,
    faqs: faqs(u.faqs),
  });
});

/* ── degrees ─────────────────────────────────────────────────────────────── */

const degId = (s: string) => `degree-${s}`;
degreePrograms.forEach((d, i) => {
  docs.push({
    _id: degId(d.slug),
    _type: "degree",
    title: d.title,
    shortTitle: d.shortTitle,
    slug: slug(d.slug),
    aliases: d.aliases,
    order: i + 1,
    degreeType: d.degreeType,
    category: d.category,
    categoryLabel: d.categoryLabel,
    duration: d.duration,
    mode: d.mode,
    tagline: d.tagline,
    description: d.description,
    fullDescription: d.fullDescription,
    image: image(d.image, d.shortTitle),
    curriculumSemesters: d.curriculumSemesters.map((s) => ({
      _type: "semesterBlock",
      semester: s.semester,
      subjects: s.subjects.map((name) => ({ _type: "subject", name })),
    })),
    specializations: d.specializations,
    averageSalary: d.averageSalary,
    careerRoles: d.careerRoles,
    eligibility: d.eligibility,
    faqs: faqs(d.faqs),
  });
});

/* ── offerings (programme + fees) ────────────────────────────────────────── */

const handWritten = new Set(allCourses.map((c) => c.slug));
const everyCourse = [...allCourses, ...derivedCourses];
const missingFees: string[] = [];

for (const c of everyCourse) {
  const fee = FEES[c.slug];
  if (!fee) {
    missingFees.push(c.slug);
    continue;
  }
  const degree = degreePrograms.find((d) => d.slug === c.degreeSlug);
  const listing = degree?.universities.find((o) => o.courseSlug === c.slug);
  const own = handWritten.has(c.slug);
  const { feeLabel, variants, ...money } = fee;

  docs.push({
    _id: `offering-${c.slug}`,
    _type: "offering",
    university: ref(uniId(c.universitySlug)),
    degree: ref(degId(c.degreeSlug)),
    title: c.title,
    shortTitle: c.shortTitle,
    slug: slug(c.slug),
    feeLabel,
    fees: { _type: "fees", ...money, emiFrom: parseRupees(c.emi) },
    variants: (variants ?? []).map((v) => ({ _type: "feeRow", ...v })),
    duration: c.duration,
    mode: c.mode,
    tag: c.tag,
    rating: c.rating,
    reviewsCount: c.reviewsCount,
    students: c.students === "—" ? undefined : c.students,
    image: image(c.image, c.title),
    approvals: listing?.approvals,
    description: c.description,
    // Derived pages borrowed these from the degree; leave them empty so they keep doing so.
    fullDescription: own ? c.fullDescription : undefined,
    highlights: listing?.highlights?.length ? listing.highlights : c.highlights,
    specializations: listing?.specializations,
    careerRoles: own ? c.careerRoles : undefined,
    programStructure: own
      ? c.programStructure.map((s) => ({
          _type: "semesterBlock",
          semester: s.semester,
          subjects: s.subjects.map((x) => ({ _type: "subject", name: x.name, credits: x.credits })),
        }))
      : undefined,
    eligibility: own ? c.eligibility : undefined,
  });
}
const unusedFees = Object.keys(FEES).filter((s) => !everyCourse.some((c) => c.slug === s));

/* ── cities ──────────────────────────────────────────────────────────────── */

targetCities.forEach((c, i) => {
  docs.push({ _id: `city-${c.slug}`, _type: "city", name: c.name, slug: slug(c.slug), region: c.region, order: i + 1 });
});

/* ── page singletons ─────────────────────────────────────────────────────── */

for (const [id, content] of Object.entries(pageSeeds)) {
  docs.push({ _id: id, _type: id, ...content });
}

/* ── legal pages: JSX -> Portable Text ───────────────────────────────────── */

const ENTITIES: Record<string, string> = { "&apos;": "’", "&rsquo;": "’", "&quot;": '"', "&amp;": "&", "&ldquo;": "“", "&rdquo;": "”" };

function inlineToSpans(jsx: string) {
  const markDefs: { _key: string; _type: "link"; href: string }[] = [];
  const children: { _type: "span"; text: string; marks: string[] }[] = [];
  const clean = (t: string) =>
    t
      .replace(/\{"\s*"\}/g, " ")
      .replace(/\{org\.email\}/g, org.email)
      .replace(/\{formatPhone\(PRIMARY_PHONE\)\}/g, "+91 81125 92546")
      .replace(/&\w+;/g, (e) => ENTITIES[e] ?? e)
      .replace(/\s+/g, " ");
  const re = /<(a|Link)\s+href=(?:"([^"]+)"|\{`([^`]+)`\})[^>]*>([\s\S]*?)<\/\1>|<strong>([\s\S]*?)<\/strong>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const push = (text: string, marks: string[] = []) => {
    // Marked spans (links, bold) are trimmed; the plain text around them keeps its spaces.
    const t = marks.length ? clean(text).trim() : clean(text);
    if (t) children.push({ _type: "span", text: t, marks });
  };
  while ((m = re.exec(jsx))) {
    push(jsx.slice(last, m.index));
    if (m[5] !== undefined) {
      push(m[5], ["strong"]);
    } else {
      const href = (m[2] ?? m[3] ?? "")
        .replace("${org.email}", org.email)
        .replace("${PRIMARY_PHONE}", org.phones[0]);
      const key = `l${(keySeq++).toString(36)}`;
      markDefs.push({ _key: key, _type: "link", href });
      push(m[4], [key]);
    }
    last = m.index + m[0].length;
  }
  push(jsx.slice(last));
  if (children.length) {
    children[0].text = children[0].text.trimStart();
    children[children.length - 1].text = children[children.length - 1].text.trimEnd();
  }
  return { markDefs, children };
}

function legalBody(file: string) {
  const src = readFileSync(path.join(ROOT, file), "utf8");
  const content = src.slice(src.indexOf("{/* Content */}"));
  const blocks: unknown[] = [];
  const block = (inner: string, style: string, listItem?: "bullet" | "number") => {
    const { markDefs, children } = inlineToSpans(inner);
    if (children.length) blocks.push({ _type: "block", style, ...(listItem ? { listItem, level: 1 } : {}), markDefs, children });
  };
  const re = /<(h2|p|ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content))) {
    const [, tag, inner] = m;
    if (tag === "ul" || tag === "ol") {
      for (const li of inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)) {
        block(li[1], "normal", tag === "ol" ? "number" : "bullet");
      }
    } else {
      block(inner, tag === "h2" ? "h2" : "normal");
    }
  }
  const updated = /Last updated:\s*([A-Za-z]+ \d{4})/.exec(src)?.[1];
  return { blocks, updated };
}

const LEGAL = [
  { id: "legal-privacy", file: "sanity/seed/legacy/legal/privacy.tsx", title: "Privacy Policy" },
  { id: "legal-terms", file: "sanity/seed/legacy/legal/terms.tsx", title: "Terms of Service" },
  { id: "legal-refund", file: "sanity/seed/legacy/legal/refund.tsx", title: "Refund Policy" },
];
for (const l of LEGAL) {
  const { blocks, updated } = legalBody(l.file);
  if (blocks.length < 5) throw new Error(`${l.file}: parsed only ${blocks.length} blocks — wrong source file?`);
  const date = updated ? new Date(`1 ${updated}`) : null;
  docs.push({
    _id: l.id,
    _type: "legalPage",
    title: l.title,
    lastUpdated: date ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-01` : undefined,
    body: blocks,
  });
}

/* ── write ───────────────────────────────────────────────────────────────── */

const out = withKeys(docs);
writeFileSync(path.join(ROOT, "sanity/seed/dataset.json"), JSON.stringify(out, null, 1) + "\n");

const count = (t: string) => docs.filter((d) => d._type === t).length;
console.log(
  `Wrote ${docs.length} documents: ${count("university")} universities, ${count("degree")} degrees, ` +
    `${count("offering")} programmes, ${count("city")} cities, ${Object.keys(pageSeeds).length} pages, ` +
    `${count("legalPage")} legal pages, ${assets.size} images.`
);
if (missingFees.length) console.error("No fees for:", missingFees.join(", "));
if (unusedFees.length) console.error("Fees with no course:", unusedFees.join(", "));
if (missingFees.length || unusedFees.length) process.exit(1);
