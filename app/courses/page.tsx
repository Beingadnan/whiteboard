import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import JsonLd from "../components/JsonLd";
import EnquiryForm from "../components/islands/EnquiryForm";
import FaqAccordion from "../components/islands/FaqAccordion";
import CourseFilter from "../components/islands/CourseFilter";
import { degreePrograms } from "../../lib/coursesData";
import { everyCourse } from "../../lib/derivedCourses";
import {
  breadcrumbSchema,
  courseSchema,
  faqSchema,
  siteGraph,

  itemListSchema,
  parseInr,
  webPageSchema,
} from "../../lib/schema";

const YEAR = new Date().getFullYear() + 1;

export const metadata: Metadata = {
  title: `Online Degree Courses ${YEAR} — MBA, MCA, BBA, BCA Fees & Syllabus`,
  description:
    "Compare UGC-DEB entitled online degrees — MBA, MCA, BBA, BCA, B.Com, M.Com, BA and MA — across six Indian universities. " +
    "Published fees, curriculum, eligibility and EMI options. Free admission counselling.",
  alternates: { canonical: "/courses" },
  openGraph: {
    type: "website",
    url: "/courses",
    title: `Online Degree Courses ${YEAR} — Compare Fees & Syllabus`,
    description:
      "UGC-DEB entitled online degrees across six universities, compared on published fees, curriculum and eligibility.",
  },
};

const faqs = [
  {
    question: "Which online degree should I choose?",
    answer:
      "Match the degree to the role you want. An MBA suits management and leadership tracks; MCA and BCA suit software, cloud and data roles; B.Com and M.Com suit finance, accounting and audit; BA and MA suit civil services preparation, teaching and communications. Every programme listed here is UGC-DEB entitled, so the difference is subject fit rather than validity.",
  },
  {
    question: "Is an online degree treated the same as a regular degree?",
    answer:
      "Yes, provided the university is UGC-DEB entitled for online or distance mode. Under UGC rules the degree carries the same status as an on-campus degree for government recruitment, higher study and private employment.",
  },
  {
    question: "How long do these programmes take?",
    answer:
      "Undergraduate programmes (BBA, BCA, B.Com, BA) run three years across six semesters. Postgraduate programmes (MBA, MCA, M.Com, MA) run two years across four semesters.",
  },
  {
    question: "What are the minimum eligibility requirements?",
    answer:
      "Undergraduate programmes require a 10+2 pass from a recognised board. Postgraduate programmes require a bachelor's degree, typically with at least 50% marks (45% for reserved categories). Some technical programmes expect mathematics at 10+2 level.",
  },
  {
    question: "Can I pay the fee in installments?",
    answer:
      "Yes. Every university here offers semester-wise payment, and most offer 0% interest no-cost EMI. Paying the full fee upfront usually attracts a discount, which is shown on each university page.",
  },
];

export default function CoursesPage() {
  const jsonLd = siteGraph(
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
      degreePrograms.map((d) => ({ name: d.title, url: `/courses/${d.slug}` })),
      "Online degree programmes"
    ),
    ...degreePrograms.map((d) =>
      courseSchema({
        name: d.title,
        description: d.description,
        url: `/courses/${d.slug}`,
        providerName: "SuccessMentorix",
        educationalLevel: d.degreeType,
        duration: d.duration,
        image: d.image,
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

            <div className="max-w-3xl">
              <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                Online degree courses in India
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                Eight UGC-DEB entitled degrees, offered across six universities. Start with
                the degree, then compare which university offers it best — on published fee,
                curriculum and accreditation.
              </p>
            </div>
          </div>
        </header>

        {/* ── Degree hubs ──────────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Choose your online degree
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Each degree page compares every university offering it, with fees side by side.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {degreePrograms.map((d) => (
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
                      <dd>{d.universities.length}</dd>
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
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              All {everyCourse.length} online degree programmes & fees
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Every degree-and-university combination we handle admissions for.
            </p>

            {/*
              The full list is rendered server-side below; the filter island only
              toggles visibility, so crawlers see all programmes and their links
              regardless of JavaScript.
            */}
            <CourseFilter
              courses={everyCourse.map((c) => ({
                slug: c.slug,
                title: c.title,
                shortTitle: c.shortTitle,
                category: c.category,
                categoryLabel: c.categoryLabel,
                level: c.level,
                university: c.university,
                universitySlug: c.universitySlug,
                duration: c.duration,
                fee: c.fee,
                emi: c.emi,
                tag: c.tag,
              }))}
            />
          </div>
        </section>

        {/* ── FAQ + enquiry ────────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Online degree courses — frequently asked questions
                </h2>
                <div className="mt-6">
                  <FaqAccordion faqs={faqs} />
                </div>
              </div>
              <div className="lg:col-span-5">
                <EnquiryForm
                  source="Courses listing page"
                  heading="Which degree fits your goal?"
                  subheading="Tell us where you want to be in three years. Free, no obligation."
                  submitLabel="Get a recommendation"
                  courseOptions={degreePrograms.map((d) => d.shortTitle)}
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
