/**
 * Sanity Studio at /studio. Editors log in with their Sanity account.
 * Rendered client-side only; excluded from search via robots.ts and noindex.
 */
import { NextStudio } from "next-sanity/studio";

import config from "@/sanity.config";

export const dynamic = "force-static";

export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
