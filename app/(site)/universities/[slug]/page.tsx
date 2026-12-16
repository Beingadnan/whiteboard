import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
import SectionNav from "@/app/components/islands/SectionNav";
import {
  getCatalog,
  getUniversity,
  inr,
  planSummary,
  universityFeeTables,
  // whatsappHref,
} from "@/lib/content";
import {
  breadcrumbSchema,
  collegeSchema,
  faqSchema,
  siteGraph,

  howToSchema,
  itemListSchema,
  webPageSchema,
} from "@/lib/schema";
import { ADMISSION_YEAR, degreeName, listJoin, pageDescription, pageTitle } from "@/lib/seo";

type Params = { slug: string };

/** Prerender every university at build time. */
export async function generateStaticParams(): Promise<Params[]> {
  const { universities } = await getCatalog();
  return universities.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const u = await getUniversity(slug);
  if (!u) return { title: "University not found" };

  // Several names already end in "Online" (e.g. "Amity University Online") —
  // don't produce "… Online Online".
  const nameWithMode = /\bonline\b/i.test(u.name) ? u.name : `${u.name} Online`;
  const degrees = u.offerings
    .map((o) => degreeName(o.degree.shortTitle))
    .filter((d, i, all) => all.indexOf(d) === i);
  const fromFee = u.startingFee;
  const title = u.seo?.title ? { absolute: u.seo.title } : pageTitle(
    `${nameWithMode} Fees ${ADMISSION_YEAR}: Courses & Admission`,
    `${nameWithMode} Fees ${ADMISSION_YEAR} & Courses`,
    `${nameWithMode} Fees ${ADMISSION_YEAR}`
  );
  const description = u.seo?.description || pageDescription(
    `${nameWithMode} fees ${ADMISSION_YEAR}: ${listJoin(degrees.slice(0, 5))} from ${fromFee}. ` +
      `${u.naacGrade}, UGC-DEB entitled. Fee structure & admission process.`,
    `${nameWithMode} fees ${ADMISSION_YEAR}: ${listJoin(degrees.slice(0, 4))} from ${fromFee}. ` +
      `${u.naacGrade}, UGC-DEB entitled. Full fee structure & admission.`,
    `${nameWithMode} fees ${ADMISSION_YEAR}: ${listJoin(degrees.slice(0, 3))} from ${fromFee}. ` +
      `${u.naacGrade}, UGC-DEB entitled. Fee structure & admission.`
  );
  const canonical = `/universities/${u.slug}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: title.absolute,
      description,
      images: [{ url: u.image.url, width: 1200, height: 630, alt: `${u.name} campus` }],
    },
    twitter: {
      card: "summary_large_image",
      title: title.absolute,
      description,
      images: [u.image.url],
    },
  };
}

export default async function UniversityPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const u = await getUniversity(slug);
  if (!u) notFound();

  // getUniversity also resolves the "<slug>-online"
  // form. Those are alternate spellings of the same page, so send them to the
  // canonical URL rather than serving duplicate content at several paths.
  if (slug !== u.slug) permanentRedirect(`/universities/${u.slug}`);

  // Every programme has its own course page.
  const offerings = u.offerings;
  const feeTables = universityFeeTables(u);

  const sections = [
    { id: "courses", label: "Courses & Fees" },
    { id: "why", label: "Why choose" },
    { id: "accreditations", label: "Accreditations" },
    ...(u.admissionProcess.length ? [{ id: "admission", label: "Admission" }] : []),
    { id: "placements", label: "Placements" },
    { id: "faqs", label: "FAQs" },
  ];

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: `${u.name} — Fees, Courses & Admission`,
      description: u.description,
      path: `/universities/${u.slug}`,
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Universities", path: "/universities" },
      { name: u.name, path: `/universities/${u.slug}` },
    ]),
    collegeSchema({
      name: u.name,
      description: u.fullDescription,
      location: u.location,
      established: u.established,
      image: u.image.url,
      accreditations: u.accreditations,
      slug: u.slug,
    }),
    offerings.length
      ? itemListSchema(
          offerings.map((c) => ({ name: c.title, url: `/courses/${c.slug}` })),
          `Online programmes at ${u.name}`
        )
      : null,
    u.admissionProcess.length
      ? howToSchema({
          name: `How to get admission at ${u.name} Online`,
          description: `Step-by-step admission process for online degrees at ${u.name}.`,
          steps: u.admissionProcess,
        })
      : null,
    faqSchema(u.faqs)
  );

  return (
    <>
      <JsonLd data={jsonLd} />

      <article className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <header className="border-b border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
            {/* Breadcrumb — real links, crawlable, matches BreadcrumbList */}
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-[color:var(--text-muted)] list-none m-0 p-0">
                <li><Link href="/" className="hover:text-brand-600">Home</Link></li>
                <li aria-hidden>/</li>
                <li><Link href="/universities" className="hover:text-brand-600">Universities</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-[color:var(--text-secondary)]">{u.name}</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
                    ✓ {u.naacGrade}
                  </span>
                  {u.ugcApproved && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
                      ✓ UGC-DEB Entitled
                    </span>
                  )}
                  <span className="px-2.5 py-1 rounded-full bg-[color:var(--surface-sunken)] border border-[color:var(--border-subtle)] text-[11px] font-semibold text-[color:var(--text-secondary)]">
                    Est. {u.established}
                  </span>
                </div>

                <div className="flex items-start gap-4 mb-5">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl overflow-hidden border border-[color:var(--border-subtle)] bg-white p-2">
                    <Image
                      src={u.image.url}
                      alt={`${u.name} logo`}
                      fill
                      sizes="80px"
                      className="object-contain p-1"
                      priority
                    />
                  </div>
                  <div className="min-w-0">
                    <h1 className="text-display-sm font-extrabold leading-tight tracking-tight">
                      {u.name}
                    </h1>
                    <p className="mt-1 text-sm text-[color:var(--text-secondary)]">{u.tagline}</p>
                  </div>
                </div>

                <p className="max-w-2xl text-base leading-relaxed text-[color:var(--text-secondary)]">
                  {u.fullDescription}
                </p>

                <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { k: "Location", v: u.location },
                    { k: "Students", v: u.students },
                    { k: "Fees from", v: u.startingFee },
                    { k: "Mode", v: "100% Online" },
                  ].map(({ k, v }) => (
                    <div
                      key={k}
                      className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-3"
                    >
                      <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">{k}</dt>
                      <dd className={`mt-0.5 text-sm font-bold ${k === "Fees from" ? "text-amber-700" : "text-[color:var(--text-primary)]"}`}>{v}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href="#enquire"
                    className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition"
                  >
                    Get free counselling
                  </a>
                  {/* Contact buttons are hidden for now — uncomment to restore.
                  <a
                    href={whatsappHref(catalog, `Hi, I'd like fees and admission details for ${u.name}.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
                  >
                    Ask on WhatsApp
                  </a>
                  */}
                </div>
              </div>

              <div id="enquire" className="lg:col-span-5 xl:col-span-4 scroll-mt-24">
                <EnquiryForm
                  source={`University page — ${u.name}`}
                  university={u.name}
                  courseOptions={u.offerings.map((o) => o.degree.shortTitle)}
                  heading={`Enquire about ${u.shortName}`}
                  subheading="Fees, eligibility and the current intake — free, on WhatsApp."
                  submitLabel="Request a callback"
                />
              </div>
            </div>
          </div>
        </header>

        <SectionNav sections={sections} />

        {/* ── Courses & fees ───────────────────────────────────── */}
        <section id="courses" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {u.name} courses &amp; fees
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              All figures in INR, as published by the university. Semester plans and
              no-cost EMI are available on most programmes.
            </p>

            {feeTables.map((tbl) => (
              <div key={tbl.title} className="mt-8">
                <h3 className="text-base font-bold mb-3">{tbl.title}</h3>
                <div className="overflow-x-auto rounded-2xl border border-[color:var(--border-subtle)]">
                  <table className="w-full text-left text-sm border-collapse">
                    <caption className="sr-only">{tbl.title}</caption>
                    <thead className="bg-[color:var(--surface-sunken)]">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                          Programme
                        </th>
                        {tbl.columns.map((col) => (
                          <th key={col.key} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, ri) => (
                        <tr key={ri} className="border-t border-[color:var(--border-subtle)]">
                          <td className="px-4 py-3 whitespace-nowrap font-semibold">
                            {row.slug ? (
                              <Link href={`/courses/${row.slug}`} className="text-brand-700 hover:underline">
                                {row.name}
                              </Link>
                            ) : (
                              row.name
                            )}
                            {row.note && (
                              <span className="block text-[11px] font-normal text-[color:var(--text-muted)]">
                                {row.note}
                              </span>
                            )}
                          </td>
                          {tbl.columns.map((col) => (
                            <td
                              key={col.key}
                              className="px-4 py-3 whitespace-nowrap text-[color:var(--text-secondary)]"
                            >
                              {row.cells[col.key] ?? "—"}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {u.feeNote && (
              <p className="mt-3 text-xs text-[color:var(--text-muted)]">Note: {u.feeNote}</p>
            )}

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {offerings.map((o) => (
                <div
                  key={o.slug}
                  className="flex flex-col justify-between rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 shadow-[var(--shadow-card)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-800 text-[10px] font-bold">
                        {o.duration}
                      </span>
                      <span className="text-[11px] font-bold text-verify-700">✓ UGC entitled</span>
                    </div>
                    <h3 className="text-base font-bold">{o.degree.shortTitle}</h3>
                    <dl className="mt-2 space-y-1 text-xs text-[color:var(--text-secondary)]">
                      <div className="flex gap-1">
                        <dt className="font-semibold text-[color:var(--text-primary)]">Total fee:</dt>
                        <dd className="font-bold text-amber-700">{inr(o.fees.total)}</dd>
                      </div>
                      <div className="flex gap-1">
                        <dt className="font-semibold text-[color:var(--text-primary)]">Plan:</dt>
                        <dd>{planSummary(o.fees)}</dd>
                      </div>
                    </dl>
                  </div>
                  <Link
                    href={`/courses/${o.slug}`}
                    className="mt-4 inline-block text-center w-full py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold transition"
                  >
                    Syllabus &amp; details
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Why choose ───────────────────────────────────────── */}
        <section
          id="why"
          className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Why choose {u.shortName}?
            </h2>
            <ul className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 list-none p-0 m-0">
              {u.keyFeatures.map((f) => (
                <li
                  key={f}
                  className="flex items-start gap-3 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-5"
                >
                  <span
                    aria-hidden
                    className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-verify-800 text-white grid place-items-center text-xs font-bold"
                  >
                    ✓
                  </span>
                  <span className="text-sm leading-relaxed text-[color:var(--text-secondary)]">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Accreditations ───────────────────────────────────── */}
        <section id="accreditations" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Rankings &amp; accreditations
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Recognitions held by {u.name}. These are the verifiable credentials that
              determine whether a degree is accepted for government jobs and higher study.
            </p>
            <ul className="mt-8 flex flex-wrap gap-3 list-none p-0 m-0">
              {u.accreditations.map((a) => (
                <li
                  key={a}
                  className="px-4 py-2.5 rounded-xl border border-verify-200 bg-verify-50 text-verify-900 text-sm font-bold"
                >
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Admission process ────────────────────────────────── */}
        {u.admissionProcess.length > 0 && (
          <section
            id="admission"
            className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]"
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                How to get admission at {u.shortName}
              </h2>
              <ol className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 list-none p-0 m-0">
                {u.admissionProcess.map((step, i) => (
                  <li
                    key={step}
                    className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-5"
                  >
                    <span className="block text-2xl font-black text-brand-600" aria-hidden>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">
                      <span className="sr-only">Step {i + 1}: </span>
                      {step.replace(/^step\s*\d+\s*[:.-]\s*/i, "")}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* ── Placements ───────────────────────────────────────── */}
        <section id="placements" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Hiring partners</h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Organisations that recruit from {u.shortName} programmes.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2.5 list-none p-0 m-0">
              {u.placementPartners.map((p) => (
                <li
                  key={p}
                  className="px-4 py-2 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold"
                >
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── FAQs ─────────────────────────────────────────────── */}
        <section
          id="faqs"
          className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {u.shortName} — frequently asked questions
            </h2>
            <div className="mt-8">
              <FaqAccordion faqs={u.faqs} />
            </div>

            <div className="mt-10 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-6 text-center">
              <p className="text-sm text-[color:var(--text-secondary)]">
                Still deciding between universities?
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-3">
                <Link
                  href="/universities"
                  className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
                >
                  Compare all universities
                </Link>
                {/* Contact buttons are hidden for now — uncomment to restore.
                <a
                  href={whatsappHref(catalog)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
                >
                  Talk to a counsellor
                </a>
                */}
              </div>
            </div>
          </div>
        </section>
      </article>
    </>
  );
}
