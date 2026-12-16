import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
import { fill, getCatalog, getPage, tokens, type UniversitiesPageContent } from "@/lib/content";
import {
  breadcrumbSchema,
  collegeSchema,
  faqSchema,
  siteGraph,

  itemListSchema,
  webPageSchema,
} from "@/lib/schema";
import { ADMISSION_YEAR as YEAR, listJoin, pageDescription } from "@/lib/seo";


export async function generateMetadata(): Promise<Metadata> {
  const catalog = await getCatalog();
  const page = await getPage<UniversitiesPageContent>("universitiesPage");
  const vars = tokens(catalog);
  const names = catalog.universities.map((u) => u.searchName);
  const count = catalog.universities.length;

  const title = page.seo?.title
    ? fill(page.seo.title, vars)
    : `Top Online Universities in India ${YEAR}: Fees & NAAC`;
  const description = page.seo?.description
    ? fill(page.seo.description, vars)
    : pageDescription(
        `Compare the best online universities in India for ${YEAR}: ${listJoin(names)}. Fees, NAAC grades & programmes side by side.`,
        `Compare the best online universities in India for ${YEAR}: ${listJoin(names)}. Fees, NAAC & programmes compared.`,
        `Compare ${count} UGC-DEB entitled online universities in India for ${YEAR}: fees, NAAC grades & programmes side by side.`,
        `Compare ${count} UGC-DEB online universities in India for ${YEAR}: fees, NAAC grades & programmes.`
      );

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/universities" },
    openGraph: {
      type: "website",
      url: "/universities",
      title,
      description,
    },
  };
}

export default async function UniversitiesPage() {
  const catalog = await getCatalog();
  const page = await getPage<UniversitiesPageContent>("universitiesPage");
  const vars = tokens(catalog);
  const t = (text?: string) => (text ? fill(text, vars) : undefined);
  const { universities } = catalog;

  const faqs = (page.faq?.faqs ?? []).map((f) => ({
    question: fill(f.question, vars),
    answer: fill(f.answer, vars),
  }));
  const glossary = page.glossary?.cards ?? [];

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: `Top Online Universities in India ${YEAR}`,
      description:
        "Compare UGC-DEB entitled online universities in India by fees, accreditation and programmes.",
      path: "/universities",
      type: "CollectionPage",
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Universities", path: "/universities" },
    ]),
    itemListSchema(
      universities.map((u) => ({ name: u.name, url: `/universities/${u.slug}` })),
      "UGC-DEB entitled online universities in India"
    ),
    ...universities.map((u) =>
      collegeSchema({
        name: u.name,
        description: u.description,
        location: u.location,
        established: u.established,
        image: u.image.url,
        accreditations: u.accreditations,
        slug: u.slug,
      })
    ),
    faqSchema(faqs)
  );

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <header className="border-b border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 text-xs text-[color:var(--text-muted)] list-none m-0 p-0">
                <li><Link href="/" className="hover:text-brand-600">Home</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-[color:var(--text-secondary)]">Universities</li>
              </ol>
            </nav>

            <div className="max-w-3xl">
              {page.hero?.heading && (
                <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                  {t(page.hero.heading)}
                </h1>
              )}
              {page.hero?.intro && (
                <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                  {t(page.hero.intro)}
                </p>
              )}
            </div>
          </div>
        </header>

        {/* ── Comparison table ─────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {page.table?.header?.heading && (
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t(page.table.header.heading)}
              </h2>
            )}
            {page.table?.header?.intro && (
              <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                {t(page.table.header.intro)}
              </p>
            )}

            <div className="mt-6 overflow-x-auto rounded-2xl border border-[color:var(--border-subtle)]">
              <table className="w-full text-left text-sm border-collapse">
                <caption className="sr-only">
                  Comparison of online universities by accreditation, fees, programmes and location
                </caption>
                <thead className="bg-[color:var(--surface-sunken)]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">University</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">NAAC</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Fees from</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Programmes</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Established</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {universities.map((u) => (
                    <tr key={u.slug} className="border-t border-[color:var(--border-subtle)]">
                      <th scope="row" className="px-4 py-3 font-semibold text-left">
                        <Link href={`/universities/${u.slug}`} className="text-brand-700 hover:text-brand-800 hover:underline">
                          {u.name}
                        </Link>
                      </th>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
                          {u.naacGrade}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-bold text-amber-700">{u.startingFee}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-[color:var(--text-secondary)]">{u.offerings.length}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-[color:var(--text-secondary)]">{u.established}</td>
                      <td className="px-4 py-3 text-[color:var(--text-secondary)]">{u.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* ── University cards ─────────────────────────────────── */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {page.cards?.header?.heading && (
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {t(page.cards.header.heading)}
              </h2>
            )}

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {universities.map((u) => (
                <article
                  key={u.slug}
                  className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] overflow-hidden shadow-[var(--shadow-card)]"
                >
                  <div className="relative h-40 bg-[color:var(--surface-sunken)]">
                    <Image
                      src={u.image.url}
                      alt={`${u.name} campus`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex flex-col flex-1 p-5">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[10px] font-bold">
                        {u.naacGrade}
                      </span>
                      {u.ugcApproved && (
                        <span className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[10px] font-bold">
                          UGC-DEB
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold leading-snug">
                      <Link href={`/universities/${u.slug}`} className="hover:text-brand-700">
                        {u.name}
                      </Link>
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[color:var(--text-secondary)] line-clamp-4">
                      {u.description}
                    </p>

                    <ul className="mt-3 space-y-1 list-none p-0 m-0">
                      {u.keyHighlights.slice(0, 2).map((h) => (
                        <li key={h} className="flex gap-2 text-[11px] text-[color:var(--text-secondary)]">
                          <span aria-hidden className="text-verify-700 shrink-0">✓</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto pt-4 flex items-center justify-between gap-3 border-t border-[color:var(--border-subtle)] mt-4">
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-[color:var(--text-muted)]">Fees from</div>
                        <div className="text-base font-black text-amber-700">{u.startingFee}</div>
                      </div>
                      <Link
                        href={`/universities/${u.slug}`}
                        className="px-4 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold transition"
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Accreditation glossary ───────────────────────────── */}
        {glossary.length > 0 && (
          <section className="py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {page.glossary?.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {t(page.glossary.header.heading)}
                </h2>
              )}
              {page.glossary?.header?.intro && (
                <p className="mt-2 max-w-2xl text-sm text-[color:var(--text-secondary)]">
                  {t(page.glossary.header.intro)}
                </p>
              )}
              <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {glossary.map((a, i) => (
                  <div
                    key={a.title ?? i}
                    className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5"
                  >
                    <dt className="text-sm font-bold text-verify-800">{t(a.title)}</dt>
                    <dd className="mt-1 text-xs leading-relaxed text-[color:var(--text-secondary)]">{t(a.text)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}

        {/* ── FAQ + enquiry ────────────────────────────────────── */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7">
                {page.faq?.heading && (
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {t(page.faq.heading)}
                  </h2>
                )}
                {faqs.length > 0 && (
                  <div className="mt-6">
                    <FaqAccordion faqs={faqs} />
                  </div>
                )}
              </div>
              <div className="lg:col-span-5">
                <EnquiryForm
                  source="Universities listing page"
                  heading={t(page.form?.heading)}
                  subheading={t(page.form?.subheading)}
                  submitLabel={t(page.form?.submitLabel)}
                  courseOptions={catalog.degrees.map((d) => d.shortTitle)}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
