import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "../components/JsonLd";
import EnquiryForm from "../components/islands/EnquiryForm";
import FaqAccordion from "../components/islands/FaqAccordion";
import { universities } from "../../lib/universitiesData";
import { degreePrograms } from "../../lib/coursesData";
import { businessHours, whatsappLink } from "../../lib/site";
import {
  breadcrumbSchema,
  faqSchema,
  graph,
  howToSchema,
  organizationSchema,
  webPageSchema,
} from "../../lib/schema";

export const metadata: Metadata = {
  title: "Free Career Counselling — Choose the Right Online Degree",
  description:
    "Free one-to-one career counselling for online degree admissions. Compare UGC-DEB entitled programmes " +
    "across six universities by fee, eligibility and career outcome. Mon–Sat, 10:00 AM–7:00 PM IST.",
  alternates: { canonical: "/career-counselling" },
  openGraph: {
    type: "website",
    url: "/career-counselling",
    title: "Free Career Counselling for Online Degrees",
    description:
      "One-to-one guidance on choosing an online degree — free, from admission counsellors who are paid by universities, not students.",
  },
};

const steps = [
  "Share your background, working hours and what you want the degree to change.",
  "A counsellor calls you back — usually within 15 minutes during working hours.",
  "We shortlist programmes that fit your eligibility, budget and schedule.",
  "You compare published fees and EMI options side by side, with no pressure.",
  "If you choose to apply, we handle documentation and the university application.",
];

const helpTopics = [
  {
    icon: "🎯",
    title: "Which degree actually fits",
    desc: "An MBA is not automatically the answer. We start from the role you want and work backwards to the qualification that gets you there.",
  },
  {
    icon: "🏛️",
    title: "Whether the degree will be accepted",
    desc: "UGC-DEB entitlement, NAAC grade, AICTE approval and WES recognition each decide something different. We check them against your plans, including government exams and study abroad.",
  },
  {
    icon: "💳",
    title: "What it really costs",
    desc: "Total fee, semester fee, one-time-payment discounts and EMI, compared across universities before you commit to anything.",
  },
  {
    icon: "📅",
    title: "Whether you can sustain it",
    desc: "Live class timings, recorded lecture access and online exam scheduling, matched against your working week.",
  },
];

const faqs = [
  {
    question: "Is career counselling really free?",
    answer:
      "Yes. We are authorised admission partners and are paid by the universities when a student enrols. Students pay us nothing for counselling, comparison or application support.",
  },
  {
    question: "What happens on the counselling call?",
    answer:
      "The counsellor asks about your qualifications, current work, budget and what you want the degree to do for you, then shortlists programmes that match. You get the published fee structure and eligibility criteria for each, in writing on WhatsApp.",
  },
  {
    question: "Will you push me toward the most expensive university?",
    answer:
      "No. Several of the most affordable programmes on this site — Sikkim Manipal and Uttaranchal in particular — are the right answer for many students, and we say so. The comparison tables show published fees precisely so you can check our advice.",
  },
  {
    question: "I'm working full time. Can I manage an online degree?",
    answer:
      "Most students on these programmes are working professionals. Live sessions are usually at weekends and all lectures are recorded for later viewing; examinations are conducted online with flexible scheduling.",
  },
  {
    question: "How quickly can I start?",
    answer:
      "Admissions run in cycles through the year. Once your documents are ready, an application typically takes a few days to process, and LMS access follows fee confirmation. A counsellor can tell you the current intake dates for your chosen university.",
  },
];

export default function CareerCounsellingPage() {
  const jsonLd = graph(
    organizationSchema(),
    webPageSchema({
      name: "Free career counselling for online degrees",
      description:
        "One-to-one admission counselling for UGC-DEB entitled online degree programmes in India.",
      path: "/career-counselling",
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Career counselling", path: "/career-counselling" },
    ]),
    howToSchema({
      name: "How free career counselling works",
      description:
        "The steps from first enquiry to university application with a SuccessMentorix counsellor.",
      steps,
    }),
    faqSchema(faqs)
  );

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
        <header className="border-b border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 text-xs text-[color:var(--text-muted)] list-none m-0 p-0">
                <li><Link href="/" className="hover:text-trust-600">Home</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-[color:var(--text-secondary)]">Career counselling</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
                  ✓ Free for students
                </span>
                <h1 className="mt-4 text-display-sm font-extrabold tracking-tight leading-tight">
                  Free career counselling
                </h1>
                <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                  Talk to a counsellor before you pick a degree. We&rsquo;ll go through
                  eligibility, accreditation, published fees and how the programme fits
                  around your job — and tell you honestly if none of them suit you.
                </p>

                <dl className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-3">
                    <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Cost</dt>
                    <dd className="mt-0.5 text-sm font-bold text-verify-700">₹0</dd>
                  </div>
                  <div className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-3">
                    <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Universities</dt>
                    <dd className="mt-0.5 text-sm font-bold">{universities.length}</dd>
                  </div>
                  <div className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-3">
                    <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Hours</dt>
                    <dd className="mt-0.5 text-sm font-bold">
                      {businessHours.opens}–{businessHours.closes}
                    </dd>
                  </div>
                </dl>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="#book" className="px-5 py-3 rounded-xl bg-trust-700 hover:bg-trust-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                    Book a free session
                  </a>
                  <a
                    href={whatsappLink("Hi, I'd like a free career counselling session.")}
                    target="_blank" rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-trust-500 transition"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>

              <div id="book" className="lg:col-span-5 scroll-mt-24">
                <EnquiryForm
                  source="Career counselling"
                  heading="Book your free session"
                  subheading="Tell us a little, and a counsellor will call you back."
                  submitLabel="Book free counselling"
                  withMessage
                  courseOptions={degreePrograms.map((d) => d.shortTitle)}
                />
              </div>
            </div>
          </div>
        </header>

        {/* What we help with */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              What we&rsquo;ll work through with you
            </h2>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 list-none p-0 m-0">
              {helpTopics.map((t) => (
                <li key={t.title} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-6">
                  <span aria-hidden className="text-2xl">{t.icon}</span>
                  <h3 className="mt-3 text-base font-bold">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">{t.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How it works</h2>
            <ol className="mt-8 space-y-3 list-none p-0 m-0">
              {steps.map((s, i) => (
                <li key={s} className="flex gap-4 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-4">
                  <span aria-hidden className="shrink-0 text-lg font-black text-trust-600">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-relaxed text-[color:var(--text-secondary)]">
                    <span className="sr-only">Step {i + 1}: </span>
                    {s}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Where to start */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Or start browsing yourself
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Every fee and accreditation on this site is published up front, so you can do
              your own comparison before you talk to anyone.
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {degreePrograms.slice(0, 4).map((d) => (
                <Link
                  key={d.slug}
                  href={`/courses/${d.slug}`}
                  className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 hover:border-trust-500 transition"
                >
                  <h3 className="text-sm font-bold">{d.shortTitle}</h3>
                  <p className="mt-1 text-[11px] text-[color:var(--text-secondary)]">
                    {d.universities.length} universities · {d.duration}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Counselling — frequently asked questions
            </h2>
            <div className="mt-8">
              <FaqAccordion faqs={faqs} />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
