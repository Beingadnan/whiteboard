import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "../components/JsonLd";
import EnquiryForm from "../components/islands/EnquiryForm";
import { universities } from "../../lib/universitiesData";
import { SITE_NAME, org, unverifiedMarketingClaims } from "../../lib/site";
import {
  breadcrumbSchema,
  siteGraph,

  webPageSchema,
} from "../../lib/schema";

export const metadata: Metadata = {
  title: { absolute: "About SuccessMentorix: Online Degree Admission Experts" },
  description:
    "SuccessMentorix is a Noida-based admission partner for UGC-DEB online degrees from Amity, " +
    "Manipal Jaipur, Sikkim Manipal & Uttaranchal. Free for students.",
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: "/about",
    title: "About SuccessMentorix: Online Degree Admission Experts",
    description:
      "SuccessMentorix is a Noida-based admission partner for UGC-DEB online degrees from Amity, " +
    "Manipal Jaipur, Sikkim Manipal & Uttaranchal. Free for students.",
  },
};

const values = [
  {
    icon: "🎯",
    title: "Student-first, and paid accordingly",
    desc:
      "We're paid by universities on enrolment, never by students. That's why counselling, fee comparison and application support cost you nothing — and why we'll tell you when a cheaper university is the better fit.",
  },
  {
    icon: "🏛️",
    title: "Accredited institutions only",
    desc:
      "We work exclusively with universities that are UGC-DEB entitled for online mode and hold NAAC accreditation. If a degree wouldn't be accepted for a government job or further study, we won't place you in it.",
  },
  {
    icon: "💳",
    title: "Fees shown in full",
    desc:
      "Published total fee, semester fee and EMI on every programme page — before you speak to anyone. No hidden processing charges.",
  },
  {
    icon: "🧭",
    title: "Guidance past enrolment",
    desc:
      "Document verification, LMS access, exam scheduling and re-registration questions don't stop after admission, so neither do we.",
  },
];

const functions = [
  {
    icon: "🏛️",
    role: "Academic advisory",
    desc: "Curriculum and accreditation specialists who verify that a programme is entitled for the mode it's sold in.",
  },
  {
    icon: "🎓",
    role: "Student counsellors",
    desc: "Advisors who take you through course fit, eligibility and fee planning one-to-one.",
  },
  {
    icon: "💼",
    role: "Placement liaison",
    desc: "The team that connects students to university career services and hiring partners.",
  },
  {
    icon: "💻",
    role: "Student support",
    desc: "Help with document processing, portal verification and online exam access.",
  },
];

export default function AboutPage() {
  const jsonLd = siteGraph(
    webPageSchema({
      name: `About ${SITE_NAME}`,
      description:
        "Independent admission counselling for UGC-DEB entitled online degree programmes in India.",
      path: "/about",
      type: "AboutPage",
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "About", path: "/about" },
    ])
  );

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
        <header className="border-b border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 text-xs text-[color:var(--text-muted)] list-none m-0 p-0">
                <li><Link href="/" className="hover:text-brand-600">Home</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-[color:var(--text-secondary)]">About</li>
              </ol>
            </nav>

            <div className="max-w-3xl">
              <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                Bridging ambition and accredited universities
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                {SITE_NAME} is an admission discovery service for online and distance
                higher education. We help students and working professionals compare
                UGC-DEB entitled degrees across four universities and enrol in the one that
                actually fits — with free counselling throughout.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/universities" className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition">
                  Explore universities
                </Link>
                <Link href="/courses" className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition">
                  Browse degrees
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* What we do */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Transforming how Indians choose a degree
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[color:var(--text-secondary)]">
                Choosing a degree online is a pivotal decision made badly by most portals.
                Students face inconsistent fee information, unclear accreditation claims and
                admission funnels designed to convert rather than advise.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[color:var(--text-secondary)]">
                We simplify that: career profiling, side-by-side fee comparison, 0% EMI
                options and complete application support for India&rsquo;s UGC-DEB entitled
                universities. Every fee on this site is the published figure, and every
                accreditation badge is one the university actually holds.
              </p>

              <blockquote className="mt-8 border-l-4 border-brand-600 pl-5 text-base italic text-[color:var(--text-secondary)]">
                &ldquo;Democratising access to prestigious higher education for everyone,
                everywhere.&rdquo;
              </blockquote>
            </div>

            <div className="lg:col-span-5">
              <dl className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5">
                  <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Founded</dt>
                  <dd className="mt-1 text-2xl font-black text-brand-700">{org.foundingYear}</dd>
                </div>
                <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5">
                  <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Universities</dt>
                  <dd className="mt-1 text-2xl font-black text-brand-700">{universities.length}</dd>
                </div>
                <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5">
                  <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Students advised</dt>
                  <dd className="mt-1 text-2xl font-black text-brand-700">
                    {unverifiedMarketingClaims.studentsHelped}
                  </dd>
                </div>
                <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5">
                  <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Cost to students</dt>
                  <dd className="mt-1 text-2xl font-black text-verify-700">₹0</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How we work</h2>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 list-none p-0 m-0">
              {values.map((v) => (
                <li key={v.title} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-6">
                  <span aria-hidden className="text-2xl">{v.icon}</span>
                  <h3 className="mt-3 text-base font-bold">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">{v.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Teams */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Who you&rsquo;ll deal with</h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              The functions that handle your application, from first call to final semester.
            </p>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 list-none p-0 m-0">
              {functions.map((f) => (
                <li key={f.role} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5">
                  <span aria-hidden className="text-2xl">{f.icon}</span>
                  <h3 className="mt-3 text-sm font-bold">{f.role}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--text-secondary)]">{f.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Start with a conversation, not a form
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[color:var(--text-secondary)]">
                Tell us what you want your degree to do for you. We&rsquo;ll shortlist the
                universities that fit — and say so if none of them do.
              </p>
            </div>
            <div className="lg:col-span-5">
              <EnquiryForm
                source="About page"
                heading="Free counselling"
                subheading="No charge, no obligation."
                submitLabel="Request a callback"
                courseOptions={[
                  "Online MBA", "Online MCA", "Online BBA", "Online BCA",
                  "Online B.Com", "Online M.Com", "Online BA", "Online MA",
                ]}
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
