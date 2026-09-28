import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
import CourseFilter from "@/app/components/islands/CourseFilter";
import {
  fill,
  getCatalog,
  getPage,
  inr,
  perMonth,
  tokens,
  type CoursesPageContent,
} from "@/lib/content";
import {
  breadcrumbSchema,
  courseSchema,
  faqSchema,
  siteGraph,
  itemListSchema,
  webPageSchema,
} from "@/lib/schema";
import { ADMISSION_YEAR as YEAR } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const catalog = await getCatalog();
  const page = await getPage<CoursesPageContent>("coursesPage");
  const vars = tokens(catalog);

  const title = page.seo?.title
    ? fill(page.seo.title, vars)
    : `Online Degree Courses ${YEAR}: MBA, MCA, BBA & BCA Fees`;
  const description = page.seo?.description
    ? fill(page.seo.description, vars)
    : `Compare online MBA, MCA, BBA, BCA, B.Com, M.Com, BA & MA fees for ${YEAR} across ${catalog.universities.length} UGC-DEB universities. Syllabus, eligibility & free counselling.`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/courses" },
    openGraph: {
      type: "website",
      url: "/courses",
      title,
      description,
    },
  };
}

export default async function CoursesPage() {
  const catalog = await getCatalog();
  const page = await getPage<CoursesPageContent>("coursesPage");
  const vars = tokens(catalog);
  const { degrees, offerings } = catalog;

  const faqs = (page.faq?.faqs ?? []).map((f) => ({
    question: fill(f.question, vars),
    answer: fill(f.answer, vars),
  }));

  const hero = page.hero;
  const degreesHeader = page.degrees?.header;
  const allHeader = page.allProgrammes?.header;
  const form = page.form;

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: `Online Degree Courses ${YEAR}`,
      description:
        "Compare UGC-DEB entitled online degree programmes across Indian universities by fee, curriculum and eligibility.",
      path: "/courses",
      type: "CollectionPage",
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Courses", path: "/courses" },
    ]),
    itemListSchema(
      degrees.map((d) => ({ name: d.title, url: `/courses/${d.slug}` })),
      "Online degree programmes"
    ),
    ...degrees.map((d) =>
      courseSchema({
        name: d.title,
        description: d.description,
        url: `/courses/${d.slug}`,
        providerName: catalog.settings.siteName,
        educationalLevel: d.degreeType,
        duration: d.duration,
        image: d.image.url,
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
                <li aria-current="page" className="text-[color:var(--text-secondary)]">Courses</li>
              </ol>
            </nav>

            {(hero?.heading || hero?.intro) && (
              <div className="max-w-3xl">
                {hero?.heading && (
                  <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                    {fill(hero.heading, vars)}
                  </h1>
                )}
                {hero?.intro && (
                  <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                    {fill(hero.intro, vars)}
                  </p>
                )}
              </div>
            )}
          </div>
        </header>

        {/* ── Degree hubs ──────────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {degreesHeader?.heading && (
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {fill(degreesHeader.heading, vars)}
              </h2>
            )}
            {degreesHeader?.intro && (
              <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                {fill(degreesHeader.intro, vars)}
              </p>
            )}

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {degrees.map((d) => (
                <article
                  key={d.slug}
                  className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-800 text-[10px] font-bold">
                      {d.categoryLabel}
                    </span>
                    <span className="text-[10px] font-semibold text-[color:var(--text-muted)]">
                      {d.duration}
                    </span>
                  </div>

                  <h3 className="text-base font-bold leading-snug">
                    <Link href={`/courses/${d.slug}`} className="hover:text-brand-700">
                      {d.shortTitle}
                    </Link>
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[color:var(--text-secondary)] line-clamp-3">
                    {d.description}
                  </p>

                  <dl className="mt-3 text-[11px] text-[color:var(--text-secondary)]">
                    <div className="flex gap-1">
                      <dt className="font-semibold text-[color:var(--text-primary)]">Universities:</dt>
                      <dd>{d.offerings.length}</dd>
                    </div>
                    <div className="flex gap-1">
                      <dt className="font-semibold text-[color:var(--text-primary)]">Level:</dt>
                      <dd>{d.degreeType}</dd>
                    </div>
                  </dl>

                  <Link
                    href={`/courses/${d.slug}`}
                    className="mt-4 inline-block text-center w-full py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold transition"
                  >
                    Compare universities
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── All offerings, filterable ────────────────────────── */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {allHeader?.heading && (
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {fill(allHeader.heading, vars)}
              </h2>
            )}
            {allHeader?.intro && (
              <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                {fill(allHeader.intro, vars)}
              </p>
            )}

            {/*
              The full list is rendered server-side below; the filter island only
              toggles visibility, so crawlers see all programmes and their links
              regardless of JavaScript.
            */}
            <CourseFilter
              courses={offerings.map((o) => ({
                slug: o.slug,
                title: o.title,
                shortTitle: o.shortTitle,
                category: o.degree.category,
                categoryLabel: o.degree.categoryLabel,
                level: o.degree.degreeType,
                university: o.university.name,
                universitySlug: o.university.slug,
                duration: o.duration,
                fee: inr(o.fees.total),
                emi: o.fees.emiFrom != null ? perMonth(o.fees.emiFrom) : "",
                tag: o.tag,
              }))}
            />
          </div>
        </section>

        {/* ── FAQ + enquiry ────────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7">
                {page.faq?.heading && (
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {fill(page.faq.heading, vars)}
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
                  source="Courses listing page"
                  heading={form?.heading ? fill(form.heading, vars) : undefined}
                  subheading={form?.subheading ? fill(form.subheading, vars) : undefined}
                  submitLabel={form?.submitLabel ? fill(form.submitLabel, vars) : undefined}
                  courseOptions={degrees.map((d) => d.shortTitle)}
                  withMessage
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
