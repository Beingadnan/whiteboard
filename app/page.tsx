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
  title: `Online MBA, MCA & BBA Admission ${YEAR} — Compare UGC-Approved Universities`,
  description:
    "Compare UGC-DEB entitled online degrees from Amity, Manipal Jaipur, Sikkim Manipal, Uttaranchal, MIT and Mangalayatan. " +
    "Published fees, accreditation and eligibility side by side. Free admission counselling.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: `Online MBA, MCA & BBA Admission ${YEAR} — Compare UGC-Approved Universities`,
    description:
      "Six UGC-DEB entitled universities compared on published fees, accreditation and programmes. Free counselling.",
    images: [{ url: "/hero-student-studying.jpg", width: 1376, height: 768, alt: "Student studying an online degree" }],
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
  {
    question: "What is the cheapest UGC-approved online MBA in India?",
    answer:
      "Among the universities listed here, Sikkim Manipal University has the lowest published Online MBA fee at ₹1,10,000 total, followed by Uttaranchal University at ₹1,40,000. Both are NAAC A+ and UGC-DEB entitled, so the degree carries the same standing as more expensive options.",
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

  const cheapestMba = [...universities]
    .filter((u) => u.courses.some((c) => /mba/i.test(c.name)))
    .sort(
      (a, b) =>
        parseInt(a.startingFee.replace(/[^\d]/g, ""), 10) -
        parseInt(b.startingFee.replace(/[^\d]/g, ""), 10)
    )[0];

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
        {/* ══ Hero — masked campus photo under a dark brand wash ══ */}
        <header className="relative overflow-hidden hero-dark text-white">
          {/* Background photograph, masked so the copy stays legible */}
          <div className="absolute inset-0 z-0" aria-hidden>
            <Image
              src="/hero-student-studying.jpg"
              alt=""
              fill
              priority
              sizes="100vw"
              quality={75}
              className="object-cover object-center opacity-[0.28] scale-105"
            />
            {/* Left-to-right scrim: dense behind the text, clearing to the right */}
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-ink-950)] via-[var(--color-ink-950)]/85 to-[var(--color-ink-950)]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink-950)] via-transparent to-transparent" />
          </div>
          <div className="absolute inset-0 z-0 texture-grid opacity-60" aria-hidden />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 text-[11px] sm:text-xs font-bold tracking-wide">
                  <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-verify-400 animate-pulse" />
                  Admissions open for {YEAR}
                </span>

                <h1 className="mt-6 text-display-md font-extrabold tracking-tight leading-[1.06]">
                  Compare India&rsquo;s top{" "}
                  <span className="bg-gradient-to-r from-brand-300 via-brand-200 to-amber-300 bg-clip-text text-transparent">
                    UGC-approved online degrees
                  </span>
                </h1>

                <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-white/75">
                  Online MBA, MCA, BBA and more from six UGC-DEB entitled universities —
                  with published fees, accreditation and eligibility side by side.
                  Counselling is free: we&rsquo;re paid by the universities, never by you.
                </p>

                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 list-none p-0 m-0">
                  {[
                    "100% online classes & exams",
                    "0% interest EMI available",
                    "Degrees valid for government jobs",
                  ].map((p) => (
                    <li key={p} className="flex items-center gap-2 text-sm font-medium text-white/85">
                      <span aria-hidden className="grid place-items-center w-5 h-5 rounded-full bg-verify-500/20 text-verify-300 text-[11px] font-bold">
                        ✓
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-wrap gap-3">
                  <Link
                    href="/universities"
                    className="btn-primary px-6 py-3.5 rounded-xl text-sm font-semibold"
                  >
                    Compare universities
                  </Link>
                  <Link
                    href="/courses"
                    className="px-6 py-3.5 rounded-xl border border-white/25 bg-white/5 backdrop-blur text-sm font-semibold hover:bg-white/10 hover:border-white/40 transition"
                  >
                    Browse degrees
                  </Link>
                  <a
                    href={whatsappLink("Hi, I'd like help choosing an online degree.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-xl border border-white/25 bg-white/5 backdrop-blur text-sm font-semibold hover:bg-white/10 hover:border-white/40 transition"
                  >
                    Ask on WhatsApp
                  </a>
                </div>

                <dl className="mt-11 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-white/15">
                  {[
                    { k: "Universities", v: String(universities.length) },
                    { k: "Degree programmes", v: String(degreePrograms.length) },
                    { k: "Students advised", v: unverifiedMarketingClaims.studentsHelped },
                    { k: "Cost to you", v: "₹0", accent: true },
                  ].map(({ k, v, accent }) => (
                    <div key={k}>
                      <dd
                        className={`text-2xl sm:text-3xl font-black leading-none ${
                          accent ? "text-verify-300" : "text-amber-300"
                        }`}
                      >
                        {v}
                      </dd>
                      <dt className="mt-1.5 text-[11px] sm:text-xs text-white/60">{k}</dt>
                    </div>
                  ))}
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

        {/* ══ Spotlight universities ══ */}
        <section className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                  Partner universities
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                  Where most students start
                </h2>
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                  Three of our six partner universities. All are UGC-DEB entitled.
                </p>
              </div>
              <Link href="/universities" className="text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline">
                See all {universities.length} universities →
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-1 md:grid-cols-3 gap-6">
              {spotlight.map((u, i) => (
                <article
                  key={u.slug}
                  className="card-interactive flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] overflow-hidden shadow-[var(--shadow-card)]"
                >
                  <div className="relative h-44 bg-[color:var(--surface-sunken)]">
                    <Image
                      src={u.image}
                      alt={`${u.name} campus`}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                      priority={i === 0}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-ink-950)]/75 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-verify-800 text-white text-[10px] font-bold shadow-sm">
                        {u.naacGrade}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/90 text-ink-900 text-[10px] font-bold shadow-sm">
                        UGC-DEB
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col flex-1 p-5">
                    <h3 className="text-base font-bold leading-snug">
                      <Link href={`/universities/${u.slug}`} className="hover:text-brand-700">
                        {u.name}
                      </Link>
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[color:var(--text-secondary)] line-clamp-3">
                      {u.description}
                    </p>
                    <div className="mt-auto pt-5 flex items-end justify-between gap-3">
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-[color:var(--text-muted)]">
                          Fees from
                        </div>
                        <div className="text-lg font-black text-amber-700">{u.startingFee}</div>
                      </div>
                      <Link
                        href={`/universities/${u.slug}`}
                        className="btn-primary px-4 py-2.5 rounded-xl text-xs font-semibold"
                      >
                        View fees
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ══ Flagship degrees ══ */}
        <section className="py-16 sm:py-20 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                  Degrees
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                  Popular degree programmes
                </h2>
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                  Each page compares every university offering that degree.
                </p>
              </div>
              <Link href="/courses" className="text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline">
                All {degreePrograms.length} degrees →
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {flagship.map((d) => (
                <article
                  key={d.slug}
                  className="card-interactive flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-5 shadow-[var(--shadow-card)]"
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
                  <Link
                    href={`/courses/${d.slug}`}
                    className="mt-5 inline-block text-center w-full py-2.5 rounded-xl border border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100 text-xs font-bold transition"
                  >
                    Compare {d.universities.length} universities
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ══ Why online ══ */}
        <section className="py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                Why online
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                An online degree is not a lesser degree
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[color:var(--text-secondary)]">
                Provided the university is UGC-DEB entitled, the qualification you earn is the
                same one awarded on campus — at a fraction of the cost, without leaving your job.
              </p>
            </div>
            <ul className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 list-none p-0 m-0">
              {whyOnline.map((w) => (
                <li
                  key={w.title}
                  className="card-interactive rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-6 shadow-[var(--shadow-card)]"
                >
                  <span aria-hidden className="grid place-items-center w-11 h-11 rounded-xl bg-brand-50 text-2xl">
                    {w.icon}
                  </span>
                  <h3 className="mt-4 text-base font-bold">{w.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">
                    {w.desc}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ══ Cheapest-option callout — genuinely useful, not a boast ══ */}
        {cheapestMba && (
          <section className="pb-16 sm:pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-2xl hero-dark text-white p-7 sm:p-10 shadow-[var(--shadow-deep)] overflow-hidden relative">
                <div className="absolute inset-0 texture-grid opacity-50" aria-hidden />
                <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8">
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                      Working to a budget? Start with{" "}
                      <span className="text-amber-300">{cheapestMba.name}</span>
                    </h2>
                    <p className="mt-3 text-sm sm:text-base text-white/75 max-w-2xl">
                      At {cheapestMba.startingFee} it has the lowest published starting fee of
                      the six, and it is {cheapestMba.naacGrade} and UGC-DEB entitled — so the
                      degree carries the same standing as options costing twice as much.
                    </p>
                  </div>
                  <div className="lg:col-span-4 flex lg:justify-end">
                    <Link
                      href={`/universities/${cheapestMba.slug}`}
                      className="px-6 py-3.5 rounded-xl bg-white text-ink-900 text-sm font-bold hover:bg-amber-100 transition shadow-lg"
                    >
                      See {cheapestMba.shortName} fees
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ══ FAQ ══ */}
        <section className="py-16 sm:py-20 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                Answers
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                Frequently asked questions
              </h2>
              <div className="mt-7">
                <FaqAccordion faqs={faqs} />
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-6 shadow-[var(--shadow-card)]">
                <h3 className="text-base font-bold">Still weighing options?</h3>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">
                  A counsellor will go through eligibility, fees and timing with you — free,
                  with no obligation to apply.
                </p>
                <Link
                  href="/career-counselling"
                  className="btn-primary mt-6 inline-block px-6 py-3.5 rounded-xl text-sm font-semibold"
                >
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
