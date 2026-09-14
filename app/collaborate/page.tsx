import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "../components/JsonLd";
import PartnerForm from "../components/islands/PartnerForm";
import FaqAccordion from "../components/islands/FaqAccordion";
import { universities } from "../../lib/universitiesData";
import { SITE_NAME, whatsappLink } from "../../lib/site";
import {
  breadcrumbSchema,
  faqSchema,
  graph,
  organizationSchema,
  webPageSchema,
} from "../../lib/schema";

export const metadata: Metadata = {
  title: "Partner With Us — Education Counsellor & Agency Programme",
  description:
    "Become a SuccessMentorix admission partner. Offer UGC-DEB entitled online degrees from six universities, " +
    "with a partner portal, marketing collateral, a dedicated account manager and transparent payouts.",
  alternates: { canonical: "/collaborate" },
  openGraph: {
    type: "website",
    url: "/collaborate",
    title: "Partner With SuccessMentorix",
    description:
      "Join our admission partner network — six UGC-DEB entitled universities, partner portal, marketing support and transparent payouts.",
  },
};

const benefits = [
  {
    icon: "💰",
    title: "Transparent commission payouts",
    desc: "Competitive, on-time payouts for every verified admission, with real-time tracking in the partner portal.",
  },
  {
    icon: "📊",
    title: "Partner CRM & lead tracking",
    desc: "Track lead status, documentation and payouts live, so you always know where each application stands.",
  },
  {
    icon: "🏛️",
    title: "Six UGC-DEB entitled universities",
    desc: "Offer NAAC A+ and A++ programmes from Amity, Manipal Jaipur, Sikkim Manipal, Uttaranchal, MIT and Mangalayatan.",
  },
  {
    icon: "🚀",
    title: "Marketing collateral",
    desc: "Digital brochures, fee comparison sheets, social media creatives and campaign-ready landing pages.",
  },
  {
    icon: "🤝",
    title: "Dedicated account manager",
    desc: "Direct access to a senior relationship manager to expedite application processing and counselling.",
  },
  {
    icon: "💳",
    title: "Student EMI support",
    desc: "Close more admissions with 0% interest no-cost EMI options and semester installment plans for students.",
  },
];

const steps = [
  "Submit the partner application form with your business details.",
  "Our partnership team reviews and calls you, usually within one working day.",
  "Sign the partner agreement and receive your portal credentials.",
  "Get onboarded with collateral, fee sheets and your account manager.",
  "Start submitting student applications and tracking payouts.",
];

const faqs = [
  {
    question: "Who can become an admission partner?",
    answer:
      "Education consultants, coaching institutes, training centres, career counsellors and individual advisors with access to students seeking higher education. You need a legitimate business presence and the ability to counsel students honestly.",
  },
  {
    question: "Is there a joining fee?",
    answer:
      "No. There is no fee to join the partner programme. You earn on verified admissions.",
  },
  {
    question: "Which programmes can I offer?",
    answer:
      "All UGC-DEB entitled online degrees from our six partner universities — MBA, MCA, BBA, BCA, B.Com, M.Com, BA and MA, across management, technology, commerce and humanities.",
  },
  {
    question: "How are payouts calculated and released?",
    answer:
      "Payouts are tied to verified admissions and confirmed fee payment by the student. Rates and the payout cycle are set out in the partner agreement, and every transaction is visible in the partner portal.",
  },
  {
    question: "Do you provide training and support?",
    answer:
      "Yes. Partners receive onboarding on programme details, fee structures and eligibility, plus continuing support from a dedicated account manager.",
  },
];

export default function CollaboratePage() {
  const jsonLd = graph(
    organizationSchema(),
    webPageSchema({
      name: `Partner with ${SITE_NAME}`,
      description:
        "Admission partner programme for education consultants and agencies offering UGC-DEB entitled online degrees.",
      path: "/collaborate",
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Partner with us", path: "/collaborate" },
    ]),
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
                <li aria-current="page" className="text-[color:var(--text-secondary)]">Partner with us</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[color:var(--surface-sunken)] border border-[color:var(--border-subtle)] text-[11px] font-semibold text-[color:var(--text-secondary)]">
                  B2B partner programme
                </span>
                <h1 className="mt-4 text-display-sm font-extrabold tracking-tight leading-tight">
                  Partner with us
                </h1>
                <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                  If you already advise students, add a portfolio of UGC-DEB entitled online
                  degrees from six universities — with the systems, collateral and support to
                  place them properly. No joining fee.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="#apply" className="px-5 py-3 rounded-xl bg-trust-700 hover:bg-trust-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                    Apply to partner
                  </a>
                  <a
                    href={whatsappLink("Hi, I'd like to know more about the partner programme.")}
                    target="_blank" rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-trust-500 transition"
                  >
                    Ask on WhatsApp
                  </a>
                </div>
              </div>

              <div id="apply" className="lg:col-span-5 scroll-mt-24">
                <PartnerForm />
              </div>
            </div>
          </div>
        </header>

        {/* Benefits */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              What partners get
            </h2>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 list-none p-0 m-0">
              {benefits.map((b) => (
                <li
                  key={b.title}
                  className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 shadow-[var(--shadow-card)]"
                >
                  <span aria-hidden className="text-2xl">{b.icon}</span>
                  <h3 className="mt-3 text-sm font-bold">{b.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--text-secondary)]">{b.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Universities in the portfolio */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              The universities you&rsquo;ll represent
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Every one is UGC-DEB entitled for online mode.
            </p>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
              {universities.map((u) => (
                <li
                  key={u.slug}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-4"
                >
                  <div className="min-w-0">
                    <Link href={`/universities/${u.slug}`} className="text-sm font-bold hover:text-trust-700">
                      {u.name}
                    </Link>
                    <p className="text-[11px] text-[color:var(--text-secondary)]">{u.location}</p>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[10px] font-bold">
                    {u.naacGrade}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* How it works */}
        <section className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">How onboarding works</h2>
            <ol className="mt-8 space-y-3 list-none p-0 m-0">
              {steps.map((s, i) => (
                <li
                  key={s}
                  className="flex gap-4 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-4"
                >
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

        {/* FAQ */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Partner programme FAQs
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
