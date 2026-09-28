import type { Metadata } from "next";
import Link from "next/link";

import SiteChrome from "@/app/components/SiteChrome";

import { getCatalog } from "@/lib/content";

/**
 * 404 page.
 *
 * `notFound()` is called from four dynamic routes (universities, courses,
 * compare, online-degrees); without this file they rendered Next's unstyled
 * default, which has no header, no footer and no way back into the site.
 *
 * Deliberately `noindex, follow`: the page itself must never be indexed, but
 * the links out of it should still be crawled so a bot that lands on a dead URL
 * is routed to live pages rather than dead-ending.
 */
export const metadata: Metadata = {
  title: "Page not found",
  description: "This page does not exist. Browse online degree courses and universities on SuccessMentorix.",
  robots: { index: false, follow: true },
};

export default async function NotFound() {
  const { degrees: degreePrograms, universities } = await getCatalog();
  return (
    <SiteChrome>
    <main className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
        <p className="text-sm font-bold uppercase tracking-wide text-brand-600">404</p>
        <h1 className="mt-3 text-display-sm font-extrabold tracking-tight leading-tight">
          We couldn&rsquo;t find that page
        </h1>
        <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
          The link may be out of date, or the page may have moved. Everything below is
          live — pick up from here.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
          >
            Go to homepage
          </Link>
          <Link
            href="/courses"
            className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
          >
            Browse all degrees
          </Link>
          <Link
            href="/contact"
            className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
          >
            Talk to a counsellor
          </Link>
        </div>

        <section className="mt-14">
          <h2 className="text-xl font-bold tracking-tight">Degree programmes</h2>
          <ul className="mt-4 flex flex-wrap gap-2 list-none p-0 m-0">
            {degreePrograms.map((d) => (
              <li key={d.slug}>
                <Link
                  href={`/courses/${d.slug}`}
                  className="inline-block px-3.5 py-2 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-xs font-semibold hover:border-brand-500 transition"
                >
                  {d.shortTitle}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold tracking-tight">Universities</h2>
          <ul className="mt-4 flex flex-wrap gap-2 list-none p-0 m-0">
            {universities.map((u) => (
              <li key={u.slug}>
                <Link
                  href={`/universities/${u.slug}`}
                  className="inline-block px-3.5 py-2 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-xs font-semibold hover:border-brand-500 transition"
                >
                  {u.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
    </SiteChrome>
  );
}
