/**
 * Single source of truth for site-wide identity, contact data and SEO config.
 *
 * IMPORTANT — factual integrity rule:
 * Everything in `org` below is REAL, verifiable business data taken from the
 * site's own footer/contact page. Only these values may be emitted into
 * structured data (JSON-LD).
 *
 * Marketing figures that are NOT independently verifiable (star ratings,
 * review counts, salary-hike percentages, student testimonials) live in
 * `unverifiedMarketingClaims` and are deliberately kept OUT of all schema.
 * Emitting AggregateRating/Review markup for uncollected reviews violates
 * Google's structured data guidelines and risks a sitewide manual action.
 */

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://successmentorix.com";

export const SITE_NAME = "SuccessMentorix";
export const SITE_TAGLINE = "Your Path to Extraordinary Success.";

/** Real, verifiable organisation data — safe for JSON-LD. */
export const org = {
  name: SITE_NAME,
  legalName: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/SMLogo.png`,
  email: "info@successmentorix.com",
  /** Primary line is used for tel: links and schema. */
  phones: ["+918112592546"] as const,
  whatsapp: ["918112592546"] as const,
  address: {
    street: "A-84, Office No. S6, 2nd Floor, Sector 4",
    locality: "Noida",
    region: "Uttar Pradesh",
    country: "IN",
  },
  foundingYear: "2022",
  /**
   * Only add a profile URL here once it genuinely exists and is owned by the
   * business. `sameAs` pointing at a wa.me link is not a social profile and has
   * been removed.
   */
  sameAs: [] as string[],
} as const;

export const PRIMARY_PHONE = org.phones[0];
export const PRIMARY_WHATSAPP = org.whatsapp[0];

/** Office location for the embedded Google Map and "get directions" links. */
export const MAP_QUERY = "A-84, Sector 4, Noida, Uttar Pradesh 201301";
export const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`;
export const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`;

/** Build a prefilled WhatsApp deep link. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${PRIMARY_WHATSAPP}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * "+918112592546" -> "+91 81125 92546" for display.
 *
 * The digits stay in one place (`org.phones`) and the presentation is derived,
 * so a corrected number can never end up formatted one way in the footer and
 * another way on the contact page.
 */
export function formatPhone(e164: string): string {
  const m = /^\+91(\d{5})(\d{5})$/.exec(e164);
  return m ? `+91 ${m[1]} ${m[2]}` : e164;
}

/**
 * Claims shown in the UI as marketing copy but NOT eligible for structured
 * data. Kept here so it is obvious to future maintainers why they are excluded.
 */
export const unverifiedMarketingClaims = {
  studentsHelped: "10,000+",
  successRate: "95%",
  hiringPartners: "300+",
  avgSalaryHike: "55%",
} as const;

/** Counselling availability — used for OpeningHoursSpecification. */
export const businessHours = {
  days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  opens: "10:00",
  closes: "19:00",
  timezone: "Asia/Kolkata",
} as const;

/** Cities with genuinely differentiated location pages. */
export const targetCities = [
  { slug: "delhi", name: "Delhi", region: "Delhi NCR" },
  { slug: "mumbai", name: "Mumbai", region: "Maharashtra" },
  { slug: "bangalore", name: "Bangalore", region: "Karnataka" },
  { slug: "hyderabad", name: "Hyderabad", region: "Telangana" },
  { slug: "pune", name: "Pune", region: "Maharashtra" },
  { slug: "chennai", name: "Chennai", region: "Tamil Nadu" },
  { slug: "kolkata", name: "Kolkata", region: "West Bengal" },
  { slug: "lucknow", name: "Lucknow", region: "Uttar Pradesh" },
  { slug: "jaipur", name: "Jaipur", region: "Rajasthan" },
  { slug: "ahmedabad", name: "Ahmedabad", region: "Gujarat" },
] as const;

export type TargetCity = (typeof targetCities)[number];

export function getCityBySlug(slug: string): TargetCity | undefined {
  return targetCities.find((c) => c.slug === slug.toLowerCase().trim());
}
