import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import JsonLd from "./components/JsonLd";
import EnquiryForm from "./components/islands/EnquiryForm";
import FaqAccordion from "./components/islands/FaqAccordion";
import { universities } from "../lib/universitiesData";
import { degreePrograms } from "../lib/coursesData";
import { SITE_NAME, unverifiedMarketingClaims, whatsappLink } from "../lib/site";
import {
  breadcrumbSchema,
  faqSchema,
  graph,
  itemListSchema,
  organizationSchema,
  webPageSchema,
  websiteSchema,
} from "../lib/schema";

const YEAR = new Date().getFullYear() + 1;

export const metadata: Metadata = {
  title: `Online Degree Admissions ${YEAR} — Compare UGC-Approved Universities`,
  description:
    "Compare UGC-DEB entitled online degrees from Amity, Manipal Jaipur, Sikkim Manipal, Uttaranchal, MIT and Mangalayatan. " +
    "Published fees, accreditation and eligibility side by side. Free admission counselling.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: `Online Degree Admissions ${YEAR} — Compare UGC-Approved Universities`,
    description:
      "Six UGC-DEB entitled universities compared on published fees, accreditation and programmes. Free counselling.",
  },
};

const faqs = [
  {
    question: "Are online degrees from these universities valid for government and MNC jobs?",
    answer:
      "Yes. Under UGC-DEB rules, online degrees from entitled universities hold the same status as regular on-campus degrees for Central and State government exams (UPSC, SSC, banking), higher study, and corporate hiring.",
  },
  {
    question: `Does ${SITE_NAME} charge students for counselling or admission support?`,
    answer:
      "No. Counselling, university fee comparison, scholarship assistance and admission processing are free for students. We are authorised admission partners and are paid by the universities on enrolment.",
  },
  {
    question: "How do online classes and exams work?",
    answer:
      "Lectures are delivered live, usually at weekends, and recorded to your LMS for self-paced viewing. Semester examinations are conducted online through AI-proctored software, which you can sit from home.",
  },
  {
    question: "Can I pay my degree fee in monthly installments?",
    answer:
      "Yes. Every partner university offers semester installment plans, and most offer 0% interest no-cost EMI. Paying the full fee upfront usually attracts a discount.",
  },
  {
    question: "How do I know a university is genuinely approved?",
    answer:
      "Check that it is UGC-DEB entitled for online mode specifically — not simply 'UGC recognised' for on-campus programmes. Each university page here lists its accreditations, and you can verify them on the UGC DEB public list.",
  },
];

const whyOnline = [
  {
    icon: "💰",
    title: "Lower total cost",
    desc: "No hostel fees, no relocation, no daily commute — and tuition is typically well below the on-campus equivalent, with EMI available.",
  },
  {
    icon: "💼",
    title: "Keep earning while you study",
    desc: "Weekend live sessions and recorded lectures are built around a full-time job, so you don't trade income for a qualification.",
  },
  {
    icon: "🏛️",
    title: "The same degree validity",
    desc: "A UGC-DEB entitled online degree carries identical standing to an on-campus one for employment, government exams and further study.",
  },
];

export default function HomePage() {
  const spotlight = universities.slice(0, 3);
  const flagship = degreePrograms.slice(0, 4);

  const jsonLd = graph(
    organizationSchema(),
    websiteSchema(),
    webPageSchema({
      name: `Online degree admissions ${YEAR}`,
      description:
        "Compare UGC-DEB entitled online degree programmes from six Indian universities.",
      path: "/",
    }),
    breadcrumbSchema([{ name: "Home", path: "/" }]),
    itemListSchema(
      universities.map((u) => ({ name: u.name, url: `/universities/${u.slug}` })),
      "Partner universities"
    ),
    faqSchema(faqs)
  );

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <header className="relative overflow-hidden border-b border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)]">
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
                  <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-verify-600" />
                  Admissions open for {YEAR}
                </span>

                <h1 className="mt-5 text-display-md font-extrabold tracking-tight leading-[1.08]">
                  Compare online degrees before you commit to one
                </h1>

                <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                  Six UGC-DEB entitled universities, with published fees, accreditation and
                  eligibility shown side by side. Counselling is free — we&rsquo;re paid by
                  the universities, never by students.
                </p>

                <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 list-none p-0 m-0">
                  {["100% online classes & exams", "0% interest EMI available", "UGC-DEB entitled degrees"].map((p) => (
                    <li key={p} className="flex items-center gap-2 text-sm font-medium text-[color:var(--text-secondary)]">
                      <span aria-hidden className="text-verify-600 font-bold">✓</span>
                      {p}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/universities" className="px-5 py-3 rounded-xl bg-trust-700 hover:bg-trust-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                    Compare universities
                  </Link>
                  <Link href="/courses" className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-trust-500 transition">
                    Browse degrees
                  </Link>
                  <a
                    href={whatsappLink("Hi, I'd like help choosing an online degree.")}
                    target="_blank" rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-trust-500 transition"
                  >
                    Ask on WhatsApp
                  </a>
                </div>

                <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-[color:var(--border-subtle)]">
                  <div>
                    <dt className="text-xs text-[color:var(--text-muted)]">Universities</dt>
                    <dd className="text-2xl font-black text-trust-700">{universities.length}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[color:var(--text-muted)]">Degree programmes</dt>
                    <dd className="text-2xl font-black text-trust-700">{degreePrograms.length}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[color:var(--text-muted)]">Students advised</dt>
                    <dd className="text-2xl font-black text-trust-700">
                      {unverifiedMarketingClaims.studentsHelped}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[color:var(--text-muted)]">Cost to you</dt>
                    <dd className="text-2xl font-black text-verify-700">₹0</dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-5">
                <EnquiryForm
                  source="Home hero"
                  heading="Get a free shortlist"
                  subheading="Tell us your goal — we'll send matching programmes and fees on WhatsApp."
                  submitLabel="Get my shortlist"
                  courseOptions={degreePrograms.map((d) => d.shortTitle)}
                />
              </div>
            </div>
          </div>
        </header>

        {/* ── Spotlight universities ───────────────────────────── */}
        <section className="py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Where most students start
                </h2>
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                  Three of our six partner universities. All are UGC-DEB entitled.
                </p>
              </div>
              <Link href="/universities" className="text-sm font-semibold text-trust-700 hover:underline">
                See all {universities.length} universities →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {spotlight.map((u) => (
                <article key={u.slug} className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] overflow-hidden shadow-[var(--shadow-card)]">
                  <div className="relative h-44 bg-[color:var(--surface-sunken)]">
                    <Image
                      src={u.image}
                      alt={`${u.name} campus`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                      priority={u.id === spotlight[0].id}
                    />
                  </div>
                  <div className="flex flex-col flex-1 p-5">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      <span className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[10px] font-bold">
                        {u.naacGrade}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[10px] font-bold">
                        UGC-DEB
                      </span>
                    </div>
                    <h3 className="text-base font-bold leading-snug">
                      <Link href={`/universities/${u.slug}`} className="hover:text-trust-700">
                        {u.name}
                      </Link>
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[color:var(--text-secondary)] line-clamp-3">
                      {u.description}
                    </p>
                    <div className="mt-auto pt-4 mt-4 border-t border-[color:var(--border-subtle)] flex items-end justify-between gap-3">
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-[color:var(--text-muted)]">Fees from</div>
                        <div className="text-sm font-bold">{u.startingFee}</div>
                      </div>
                      <Link href={`/universities/${u.slug}`} className="px-3.5 py-2 rounded-xl bg-trust-700 hover:bg-trust-800 text-white text-xs font-semibold transition">
                        View fees
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Flagship degrees ─────────────────────────────────── */}
        <section className="py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Popular degree programmes
                </h2>
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                  Each page compares every university offering that degree.
                </p>
              </div>
              <Link href="/courses" className="text-sm font-semibold text-trust-700 hover:underline">
                All {degreePrograms.length} degrees →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {flagship.map((d) => (
                <article key={d.slug} className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-5 shadow-[var(--shadow-card)]">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2 py-0.5 rounded bg-trust-50 text-trust-800 text-[10px] font-bold">
                      {d.categoryLabel}
                    </span>
                    <span className="text-[10px] font-semibold text-[color:var(--text-muted)]">{d.duration}</span>
                  </div>
                  <h3 className="text-base font-bold leading-snug">
                    <Link href={`/courses/${d.slug}`} className="hover:text-trust-700">
                      {d.shortTitle}
                    </Link>
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[color:var(--text-secondary)] line-clamp-3">
                    {d.description}
                  </p>
                  <Link href={`/courses/${d.slug}`} className="mt-4 inline-block text-center w-full py-2 rounded-xl bg-trust-700 hover:bg-trust-800 text-white text-xs font-semibold transition">
                    Compare {d.universities.length} universities
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ── Why online ───────────────────────────────────────── */}
        <section className="py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Why an online degree works
            </h2>
            <ul className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5 list-none p-0 m-0">
              {whyOnline.map((w) => (
                <li key={w.title} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-6">
                  <span aria-hidden className="text-2xl">{w.icon}</span>
                  <h3 className="mt-3 text-base font-bold">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">{w.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── FAQ ──────────────────────────────────────────────── */}
        <section className="py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Frequently asked questions
              </h2>
              <div className="mt-6">
                <FaqAccordion faqs={faqs} />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-6">
                <h3 className="text-base font-bold">Still weighing options?</h3>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">
                  A counsellor will go through eligibility, fees and timing with you — free,
                  with no obligation to apply.
                </p>
                <Link href="/career-counselling" className="mt-5 inline-block px-5 py-3 rounded-xl bg-trust-700 hover:bg-trust-800 text-white text-sm font-semibold transition">
                  Book free counselling
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
