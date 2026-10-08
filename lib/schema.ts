/**
 * JSON-LD builders.
 *
 * POLICY (deliberate, do not "fix" by adding ratings):
 *   - No AggregateRating. No Review. The star ratings and review counts shown
 *     in the UI are marketing figures, not collected reviews. Marking them up
 *     would violate Google's structured-data guidelines and put the whole
 *     domain at risk of a manual action.
 *   - Only facts from Site settings in Sanity (real NAP) or the university and
 *     programme documents (real fees, durations, curricula, accreditations) are
 *     emitted.
 *
 * All builders return plain objects; render them with <JsonLd /> which emits a
 * real <script> tag during SSR so non-JS crawlers (GPTBot, ClaudeBot,
 * PerplexityBot) can actually read them.
 */

import type { SiteSettings } from "./content/types";
import { SITE_URL } from "./site";

type Json = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;

/** Absolute URL helper. */
export function abs(path = "/"): string {
  return path.startsWith("http") ? path : `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** The publishing entity. Referenced by @id everywhere else. */
export function organizationSchema(s: SiteSettings): Json {
  const logo = `${SITE_URL}/SMLogo.png`;
  return {
    "@type": "EducationalOrganization",
    "@id": ORG_ID,
    name: s.siteName,
    legalName: s.siteName,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: logo },
    image: logo,
    // Contact details and addresses are hidden for now — uncomment to restore.
    // email: s.email,
    // telephone: s.phone,
    foundingDate: s.foundingYear,
    description:
      "Free admission counselling for UGC-DEB entitled online and distance degree programmes from accredited Indian universities.",
    // Contact details and addresses are hidden for now — uncomment to restore.
    // address: {
    //   "@type": "PostalAddress",
    //   streetAddress: s.address.street,
    //   addressLocality: s.address.locality,
    //   addressRegion: s.address.region,
    //   postalCode: s.address.postalCode,
    //   addressCountry: s.address.country ?? "IN",
    // },
    // location: [s.address, ...s.otherOffices].map((o) => ({
    //   "@type": "Place",
    //   name: o.label ? `${s.siteName} — ${o.label}` : s.siteName,
    //   address: {
    //     "@type": "PostalAddress",
    //     streetAddress: o.street,
    //     addressLocality: o.locality,
    //     addressRegion: o.region,
    //     postalCode: o.postalCode,
    //     addressCountry: o.country ?? "IN",
    //   },
    // })),
    // contactPoint: [
    //   {
    //     "@type": "ContactPoint",
    //     telephone: s.phone,
    //     contactType: "admissions",
    //     areaServed: "IN",
    //     availableLanguage: ["en", "hi"],
    //   },
    // ],
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: s.hours.days,
      opens: s.hours.opens,
      closes: s.hours.closes,
    },
  };
}

export function websiteSchema(siteName: string): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: siteName,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/courses?search={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbSchema(crumbs: Crumb[]): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: abs(c.path),
    })),
  };
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqSchema(faqs: FaqItem[]): Json | null {
  if (!faqs.length) return null;
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** A university we broker admissions for. No ratings — see policy above. */
export function collegeSchema(u: {
  name: string;
  description: string;
  location: string;
  established: string;
  image: string;
  accreditations?: readonly string[];
  slug: string;
}): Json {
  const schema: Json = {
    "@type": "CollegeOrUniversity",
    "@id": abs(`/universities/${u.slug}#university`),
    name: u.name,
    description: u.description,
    url: abs(`/universities/${u.slug}`),
    image: abs(u.image),
    foundingDate: u.established,
    address: {
      "@type": "PostalAddress",
      addressLocality: u.location,
      addressCountry: "IN",
    },
  };
  if (u.accreditations?.length) {
    schema.hasCredential = u.accreditations.map((a) => ({
      "@type": "EducationalOccupationalCredential",
      credentialCategory: a,
    }));
  }
  return schema;
}

/**
 * A degree programme. Uses Course + hasCourseInstance, and
 * offers where a real published fee exists.
 */
export function courseSchema(c: {
  name: string;
  description: string;
  url: string;
  providerName: string;
  providerUrl?: string;
  educationalLevel: string;
  duration: string;
  image?: string;
  /** Numeric INR total fee, when genuinely published. */
  feeInr?: number;
}): Json {
  const schema: Json = {
    "@type": "Course",
    "@id": `${abs(c.url)}#course`,
    name: c.name,
    description: c.description,
    url: abs(c.url),
    provider: {
      "@type": "CollegeOrUniversity",
      name: c.providerName,
      ...(c.providerUrl ? { url: abs(c.providerUrl) } : {}),
    },
    educationalLevel: c.educationalLevel,
    timeRequired: isoDuration(c.duration),
    inLanguage: "en",
    availableLanguage: "en",
    courseMode: "online",
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: isoDuration(c.duration),
    },
  };
  if (c.image) schema.image = abs(c.image);
  if (typeof c.feeInr === "number" && c.feeInr > 0) {
    schema.offers = {
      "@type": "Offer",
      category: "Tuition",
      price: c.feeInr,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: abs(c.url),
    };
  }
  return schema;
}

/** Admission steps as a HowTo — real, published process. */
export function howToSchema(opts: {
  name: string;
  description: string;
  steps: readonly string[];
}): Json | null {
  if (!opts.steps.length) return null;
  return {
    "@type": "HowTo",
    name: opts.name,
    description: opts.description,
    step: opts.steps.map((s, i) => {
      // Strip a leading "Step 1: " / "01 " style prefix for the step name.
      const cleaned = s.replace(/^(step\s*\d+\s*[:.-]\s*)/i, "").trim();
      const [head, ...rest] = cleaned.split(" - ");
      return {
        "@type": "HowToStep",
        position: i + 1,
        name: rest.length ? head.trim() : `Step ${i + 1}`,
        text: rest.length ? rest.join(" - ").trim() : cleaned,
      };
    }),
  };
}

export function itemListSchema(items: { name: string; url: string }[], listName: string): Json {
  return {
    "@type": "ItemList",
    name: listName,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      url: abs(it.url),
    })),
  };
}

export function webPageSchema(opts: {
  name: string;
  description: string;
  path: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
}): Json {
  return {
    "@type": opts.type ?? "WebPage",
    "@id": `${abs(opts.path)}#webpage`,
    url: abs(opts.path),
    name: opts.name,
    description: opts.description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    inLanguage: "en-IN",
  };
}

/** "2 Years" / "3 years" -> ISO 8601 duration. */
export function isoDuration(human: string): string {
  const m = /(\d+(?:\.\d+)?)\s*(year|yr|month|mo|week|day)/i.exec(human);
  if (!m) return human;
  const n = parseFloat(m[1]);
  const unit = m[2].toLowerCase();
  if (unit.startsWith("year") || unit === "yr") return `P${n}Y`;
  if (unit.startsWith("mo")) return `P${n}M`;
  if (unit.startsWith("week")) return `P${n}W`;
  return `P${n}D`;
}

/** "₹1,99,000" -> 199000. Returns undefined when not a clean figure. */
export function parseInr(fee?: string): number | undefined {
  if (!fee) return undefined;
  const digits = fee.replace(/[^\d]/g, "");
  if (!digits) return undefined;
  const n = parseInt(digits, 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Wrap one or more node objects into a single @graph document. */
export function graph(...nodes: (Json | null | undefined)[]): Json {
  return {
    "@context": "https://schema.org",
    "@graph": nodes.filter(Boolean) as Json[],
  };
}

/**
 * Every page's graph, with the publishing identity attached.
 *
 * `webPageSchema` and friends reference the organisation and website by @id
 * (`isPartOf`, `about`, `publisher`). Those references only resolve if the
 * nodes they point at are actually present in the document — otherwise each
 * page declares two dangling identifiers and a consuming engine cannot
 * traverse from the page to the entity that publishes it.
 *
 * Previously only 6 of 14 routes emitted Organization and only the homepage
 * emitted WebSite, so most pages shipped unresolvable @id references. Use this
 * instead of `graph()` for any indexable page: it prepends both identity nodes
 * exactly once, and de-duplicates if a caller also passes its own copy.
 */
export function siteGraph(settings: SiteSettings, ...nodes: (Json | null | undefined)[]): Json {
  const present = nodes.filter(Boolean) as Json[];
  const hasId = (id: string) => present.some((n) => n["@id"] === id);

  return graph(
    hasId(ORG_ID) ? null : organizationSchema(settings),
    hasId(WEBSITE_ID) ? null : websiteSchema(settings.siteName),
    ...present
  );
}
