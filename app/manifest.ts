import type { MetadataRoute } from "next";

import { getCatalog } from "@/lib/content";

/**
 * Web app manifest.
 *
 * Kept minimal and truthful: this is a content site, not an installable app, so
 * `display: "browser"` rather than claiming standalone. The theme colour matches
 * the one already declared in the root layout's viewport export.
 */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { settings } = await getCatalog();
  return {
    name: settings.tagline ? `${settings.siteName} — ${settings.tagline}` : settings.siteName,
    short_name: settings.siteName,
    description:
      "Compare UGC-DEB entitled online degrees from accredited Indian universities. " +
      "Published fees, accreditation and eligibility side by side, with free admission counselling.",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#17356b",
    lang: "en-IN",
    categories: ["education"],
    icons: [
      { src: "/SMLogo.png", sizes: "any", type: "image/png" },
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
    ],
  };
}
