/**
 * Sanity publish webhook → refresh the site.
 *
 * Configured in sanity.io/manage → API → Webhooks (see docs/SANITY.md):
 *   URL      https://successmentorix.com/api/revalidate
 *   Trigger  create, update, delete    Filter: none (all document types)
 *   Secret   same value as SANITY_REVALIDATE_SECRET
 *
 * Every page reads from one cached catalog, so one tag covers the whole site:
 * a fee changed on a programme is shown on the university page, the degree
 * comparison, the head-to-head pages, city pages and search snippets alike.
 */
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

import { CONTENT_TAG } from "@/lib/content/source";

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });
  }

  try {
    // `true` waits for Sanity's eventual consistency, so the refetch sees the new version.
    const { isValidSignature, body } = await parseBody<{ _type?: string; _id?: string }>(req, secret, true);
    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }

    // Expire immediately rather than stale-while-revalidate: the next visitor gets the edit.
    revalidateTag(CONTENT_TAG, { expire: 0 });
    return NextResponse.json({ revalidated: true, type: body?._type ?? null, id: body?._id ?? null });
  } catch (err) {
    return NextResponse.json({ message: (err as Error).message }, { status: 500 });
  }
}
