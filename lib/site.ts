/**
 * The site's own URL — the one value that must be known without a network
 * call (metadataBase, canonical URLs, sitemap, robots).
 *
 * Everything else that used to live here (name, phone, WhatsApp, email,
 * address, hours, cities, marketing figures) is edited in Sanity Studio →
 * Site settings / City pages, and read through lib/content.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://successmentorix.com";
