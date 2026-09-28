/**
 * Sanity connection settings, shared by the Studio and the website.
 *
 * Only the project ID is required. Without it the site builds from the local
 * seed snapshot (see lib/content/source.ts) so development works offline, but a
 * production build refuses to run that way unless CONTENT_SOURCE=seed is set
 * deliberately — a missing env var must never silently ship stale content.
 */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? process.env.SANITY_STUDIO_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? process.env.SANITY_STUDIO_DATASET ?? "production";
export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2025-02-19";

export const isSanityConfigured = projectId.length > 0;
