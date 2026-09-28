/**
 * Where content comes from.
 *
 * - Sanity, when NEXT_PUBLIC_SANITY_PROJECT_ID is set. Every fetch is cached
 *   under the "sanity" tag; the /api/revalidate webhook clears that tag on
 *   publish, so the whole site refreshes within seconds of an edit. The site is
 *   small enough that refreshing everything beats tracking which of ~65 pages
 *   show a given fee.
 * - Otherwise the local seed snapshot (sanity/seed/dataset.json), queried with
 *   the very same GROQ via groq-js. For development before the project exists;
 *   a production build refuses it unless CONTENT_SOURCE=seed is set on purpose.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";

import { createClient } from "next-sanity";

import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";

export const CONTENT_TAG = "sanity";

const client = isSanityConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" })
  : null;

let seedDocs: Promise<unknown[]> | null = null;

function loadSeed(): Promise<unknown[]> {
  if (process.env.NODE_ENV === "production" && process.env.CONTENT_SOURCE !== "seed") {
    throw new Error(
      "Sanity is not configured: set NEXT_PUBLIC_SANITY_PROJECT_ID (and NEXT_PUBLIC_SANITY_DATASET). " +
        "To build from the local seed snapshot on purpose, set CONTENT_SOURCE=seed."
    );
  }
  seedDocs ??= readFile(path.join(process.cwd(), "sanity/seed/dataset.json"), "utf8").then(
    (raw) => JSON.parse(raw) as unknown[]
  );
  return seedDocs;
}

export async function query<T>(groq: string, params: Record<string, unknown> = {}): Promise<T> {
  if (client) {
    return client.fetch<T>(groq, params, { cache: "force-cache", next: { tags: [CONTENT_TAG] } });
  }
  const { parse, evaluate } = await import("groq-js");
  const result = await evaluate(parse(groq), { dataset: await loadSeed(), params });
  return (await result.get()) as T;
}
