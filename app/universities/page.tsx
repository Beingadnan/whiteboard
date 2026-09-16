import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import JsonLd from "../components/JsonLd";
import EnquiryForm from "../components/islands/EnquiryForm";
import FaqAccordion from "../components/islands/FaqAccordion";
import { universities } from "../../lib/universitiesData";
import { SITE_NAME } from "../../lib/site";
import {
  breadcrumbSchema,
  collegeSchema,
  faqSchema,
  siteGraph,

  itemListSchema,
  webPageSchema,
} from "../../lib/schema";

const YEAR = new Date().getFullYear() + 1;

export const metadata: Metadata = {
  title: `Top Online Universities in India ${YEAR} — Compare Fees & Accreditation`,
  description:
    "Compare UGC-DEB entitled online universities in India: Amity, Manipal Jaipur, Sikkim Manipal, Uttaranchal, MIT and Mangalayatan. " +
    "Side-by-side fees, NAAC grades, programmes and admission process. Free counselling.",
  alternates: { canonical: "/universities" },
  openGraph: {
    type: "website",
    url: "/universities",
    title: `Top Online Universities in India ${YEAR} — Compare Fees & Accreditation`,
    description:
      "Side-by-side comparison of UGC-DEB entitled online universities in India — fees, NAAC grades, programmes and admissions.",
  },
};

/** Real questions about choosing between universities. */
const faqs = [
  {
    question: "Are online degrees valid for government and private sector jobs?",
    answer:
      "Yes. As per UGC notification, online degrees awarded by UGC-DEB recognised universities hold equal value and validity to on-campus degrees for Central and State government jobs, higher studies, and corporate hiring.",
  },
  {
    question: "How are examinations conducted in online universities?",
    answer:
      "Examinations are conducted online through AI-proctored secure examination portals. You can take exams from home, with flexible scheduling options including weekends.",
  },
  {
    question: "Can I pay the fees in monthly installments or via EMI?",
    answer:
      "Yes. All partner universities provide semester payment plans and 0% interest no-cost EMI options through leading banking partners.",
  },
  {
    question: "Do online universities provide placement assistance?",
    answer:
      "Yes. Universities such as Amity, Manipal Jaipur and Sikkim Manipal offer career services including resume support, virtual job fairs, mock interviews and access to hiring partners.",
  },
  {
    question: "Which accreditation should I check before enrolling?",
    answer:
      "Check that the university is UGC-entitled for online or distance mode (UGC-DEB), and look at its NAAC grade. AICTE approval matters for technical and management programmes, and WES recognition matters if you plan to work or study abroad.",
  },
];

const accreditationGlossary = [
  { title: "UGC-DEB", desc: "Distance Education Bureau entitlement — required for a valid online degree." },
  { title: "NAAC A+ / A++", desc: "National assessment grade reflecting institutional quality." },
  { title: "AICTE", desc: "Approval for technical and management programmes." },
  { title: "AIU", desc: "Association of Indian Universities — degree equivalence." },
  { title: "WES", desc: "Credential evaluation accepted in the USA and Canada." },
  { title: "NIRF", desc: "Government of India national institutional ranking framework." },
];

export default function UniversitiesPage() {
  const jsonLd = siteGraph(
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
        image: u.image,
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
              <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                Top online universities in India
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                Six UGC-DEB entitled universities, compared on the things that actually
                decide the outcome: accreditation, published fees, programmes offered and
                how admission works. {SITE_NAME} counselling is free — we are paid by the
                universities, never by students.
              </p>
            </div>
          </div>
        </header>

        {/* ── Comparison table ─────────────────────────────────── */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Compare at a glance
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Starting fee is the lowest published semester fee across that university&rsquo;s programmes.
            </p>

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
                      <td className="px-4 py-3 whitespace-nowrap text-[color:var(--text-secondary)]">{u.courses.length}</td>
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
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Every university in detail
            </h2>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {universities.map((u) => (
                <article
                  key={u.slug}
                  className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] overflow-hidden shadow-[var(--shadow-card)]"
                >
                  <div className="relative h-40 bg-[color:var(--surface-sunken)]">
                    <Image
                      src={u.image}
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
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              What the accreditations mean
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[color:var(--text-secondary)]">
              These are the credentials that decide whether your degree is accepted for
              government jobs, further study, or work abroad. Check them before you check the fee.
            </p>
            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {accreditationGlossary.map((a) => (
                <div
                  key={a.title}
                  className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5"
                >
                  <dt className="text-sm font-bold text-verify-800">{a.title}</dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[color:var(--text-secondary)]">{a.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── FAQ + enquiry ────────────────────────────────────── */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Frequently asked questions
                </h2>
                <div className="mt-6">
                  <FaqAccordion faqs={faqs} />
                </div>
              </div>
              <div className="lg:col-span-5">
                <EnquiryForm
                  source="Universities listing page"
                  heading="Not sure which university?"
                  subheading="Tell us your goal and budget — we'll shortlist the right fit, free."
                  submitLabel="Get a free shortlist"
                  courseOptions={[
                    "Online MBA", "Online MCA", "Online BBA", "Online BCA",
                    "Online B.Com", "Online M.Com", "Online BA", "Online MA",
                  ]}
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
