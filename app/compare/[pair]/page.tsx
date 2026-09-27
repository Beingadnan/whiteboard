import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import JsonLd from "../../components/JsonLd";
import EnquiryForm from "../../components/islands/EnquiryForm";
import FaqAccordion from "../../components/islands/FaqAccordion";
import {
  comparisonPairs,
  feeValue,
  getComparisonBySlug,
  naacRank,
} from "../../../lib/comparisons";
import { whatsappLink } from "../../../lib/site";
import {
  breadcrumbSchema,
  collegeSchema,
  faqSchema,
  siteGraph,

  itemListSchema,
  webPageSchema,
} from "../../../lib/schema";
import { ADMISSION_YEAR as YEAR, listJoin, pageDescription, pageTitle, searchName } from "../../../lib/seo";

type Params = { pair: string };


export function generateStaticParams(): Params[] {
  return comparisonPairs.map((p) => ({ pair: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { pair } = await params;
  const c = getComparisonBySlug(pair);
  if (!c) return { title: "Comparison not found" };

  const A = searchName(c.a.slug, c.a.shortName);
  const B = searchName(c.b.slug, c.b.shortName);
  const shared = c.sharedPrograms.map((n) =>
    n.replace(/^(online|distance)\s+/i, "").replace(/\s*\(.*\)$/, "")
  );
  const title = pageTitle(
    `${A} vs ${B} Online ${YEAR}: Fees & NAAC Compared`,
    `${A} vs ${B} Online ${YEAR}: Fees Compared`,
    `${c.a.shortName} vs ${c.b.shortName} Online ${YEAR}: Fees & NAAC Compared`
  );
  const feeA = c.a.startingFee.replace("/Sem", "/sem");
  const feeB = c.b.startingFee.replace("/Sem", "/sem");
  const lead = `${A} vs ${B} online ${YEAR}: fees from ${feeA} vs ${feeB}, ${c.a.naacGrade} vs ${c.b.naacGrade}`;
  const description = pageDescription(
    ...shared.map((_, i) => `${lead}, and ${listJoin(shared.slice(0, shared.length - i))} compared side by side.`),
    ...shared.map((_, i) => `${lead}, and ${listJoin(shared.slice(0, shared.length - i))} compared.`),
    `${lead}, ${shared.length} shared programmes compared.`
  );

  return {
    title,
    description,
    alternates: { canonical: `/compare/${c.slug}` },
    openGraph: { type: "article", url: `/compare/${c.slug}`, title: title.absolute, description },
  };
}

export default async function ComparePage({ params }: { params: Promise<Params> }) {
  const { pair } = await params;
  const c = getComparisonBySlug(pair);
  if (!c) notFound();

  // "/b-vs-a" resolves but isn't canonical — send it to the canonical order.
  if (pair !== c.slug) permanentRedirect(`/compare/${c.slug}`);

  const { a, b } = c;

  const cheaper = feeValue(a.startingFee) <= feeValue(b.startingFee) ? a : b;
  const higherNaac =
    naacRank(a.naacGrade) === naacRank(b.naacGrade)
      ? null
      : naacRank(a.naacGrade) > naacRank(b.naacGrade)
      ? a
      : b;
  const moreAccredited =
    a.accreditations.length === b.accreditations.length
      ? null
      : a.accreditations.length > b.accreditations.length
      ? a
      : b;

  const rows: { label: string; a: string; b: string }[] = [
    { label: "NAAC grade", a: a.naacGrade, b: b.naacGrade },
    { label: "Fees from", a: a.startingFee, b: b.startingFee },
    { label: "Established", a: a.established, b: b.established },
    { label: "Location", a: a.location, b: b.location },
    { label: "Programmes offered", a: String(a.courses.length), b: String(b.courses.length) },
    { label: "Accreditations", a: a.accreditations.join(", "), b: b.accreditations.join(", ") },
    { label: "UGC-DEB entitled", a: a.ugcApproved ? "Yes" : "—", b: b.ugcApproved ? "Yes" : "—" },
  ];

  const faqs = [
    {
      question: `Which is cheaper, ${a.shortName} or ${b.shortName}?`,
      answer:
        `On published starting fees, ${cheaper.name} is lower at ${cheaper.startingFee} ` +
        `compared with ${(cheaper.slug === a.slug ? b : a).startingFee} at ${(cheaper.slug === a.slug ? b : a).name}. ` +
        `Compare the total programme fee for your specific degree too, since the gap varies by programme.`,
    },
    {
      question: `Is ${a.shortName} or ${b.shortName} better accredited?`,
      answer: higherNaac
        ? `${higherNaac.name} holds the higher NAAC grade (${higherNaac.naacGrade} against ` +
          `${(higherNaac.slug === a.slug ? b : a).naacGrade}). Both are UGC-DEB entitled, so both degrees ` +
          `carry equal legal standing for government jobs and higher study — the NAAC grade reflects assessed ` +
          `institutional quality rather than degree validity.`
        : `Both hold the same NAAC grade (${a.naacGrade}) and both are UGC-DEB entitled, so their degrees ` +
          `carry equal standing. ${moreAccredited ? `${moreAccredited.name} lists more additional recognitions.` : "Their recognition profiles are comparable."}`,
    },
    {
      question: `Which programmes do both ${a.shortName} and ${b.shortName} offer?`,
      answer: `Both offer ${c.sharedPrograms.join(", ")}. Where only one offers a programme you want, that settles the choice for you.`,
    },
    {
      question: "Does the university name matter to employers?",
      answer:
        "For most employers, what matters is that the degree is UGC-DEB entitled and the university is " +
        "recognised. Both universities here meet that bar. Brand recognition can matter at the margin for " +
        "competitive roles, which is where NAAC grade and rankings are worth weighing.",
    },
  ];

  const jsonLd = siteGraph(
    webPageSchema({
      name: `${a.name} vs ${b.name}`,
      description: `Side-by-side comparison of ${a.name} and ${b.name} on fees, accreditation and programmes.`,
      path: `/compare/${c.slug}`,
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Universities", path: "/universities" },
      { name: `${a.shortName} vs ${b.shortName}`, path: `/compare/${c.slug}` },
    ]),
    collegeSchema({
      name: a.name, description: a.description, location: a.location,
      established: a.established, image: a.image, accreditations: a.accreditations, slug: a.slug,
    }),
    collegeSchema({
      name: b.name, description: b.description, location: b.location,
      established: b.established, image: b.image, accreditations: b.accreditations, slug: b.slug,
    }),
    itemListSchema(
      [
        { name: a.name, url: `/universities/${a.slug}` },
        { name: b.name, url: `/universities/${b.slug}` },
      ],
      `${a.name} and ${b.name}`
    ),
    faqSchema(faqs)
  );

  return (
    <>
      <JsonLd data={jsonLd} />

      <div className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
        <header className="border-b border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-[color:var(--text-muted)] list-none m-0 p-0">
                <li><Link href="/" className="hover:text-brand-600">Home</Link></li>
                <li aria-hidden>/</li>
                <li><Link href="/universities" className="hover:text-brand-600">Universities</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-[color:var(--text-secondary)]">
                  {a.shortName} vs {b.shortName}
                </li>
              </ol>
            </nav>

            <div className="max-w-3xl">
              <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                {a.name} vs {b.name}
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                Both are UGC-DEB entitled, so both degrees carry the same legal standing.
                What actually differs is fee, NAAC grade and which programmes each offers —
                set out below from published figures.
              </p>
            </div>

            {/* Verdict strip — factual, not a ranking */}
            <dl className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-4">
                <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Lower starting fee</dt>
                <dd className="mt-1 text-sm font-bold text-amber-700">{cheaper.shortName} · {cheaper.startingFee}</dd>
              </div>
              <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-4">
                <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Higher NAAC grade</dt>
                <dd className="mt-1 text-sm font-bold">
                  {higherNaac ? `${higherNaac.shortName} · ${higherNaac.naacGrade}` : `Tied · ${a.naacGrade}`}
                </dd>
              </div>
              <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-4">
                <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Shared programmes</dt>
                <dd className="mt-1 text-sm font-bold">{c.sharedPrograms.length}</dd>
              </div>
            </dl>
          </div>
        </header>

        {/* Full comparison */}
        <section className="py-12 sm:py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Side by side</h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[color:var(--border-subtle)]">
              <table className="w-full text-left text-sm border-collapse">
                <caption className="sr-only">{a.name} compared with {b.name}</caption>
                <thead className="bg-[color:var(--surface-sunken)]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">&nbsp;</th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      <Link href={`/universities/${a.slug}`} className="text-brand-700 hover:underline">{a.name}</Link>
                    </th>
                    <th scope="col" className="px-4 py-3 font-semibold">
                      <Link href={`/universities/${b.slug}`} className="text-brand-700 hover:underline">{b.name}</Link>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.label} className="border-t border-[color:var(--border-subtle)]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold whitespace-nowrap">{r.label}</th>
                      <td className="px-4 py-3 text-[color:var(--text-secondary)]">{r.a}</td>
                      <td className="px-4 py-3 text-[color:var(--text-secondary)]">{r.b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Shared programmes */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Programmes both offer
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Where both teach the same degree, compare the fee on each university page.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2 list-none p-0 m-0">
              {c.sharedPrograms.map((p) => (
                <li key={p} className="px-3.5 py-2 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] text-xs font-semibold">
                  {p}
                </li>
              ))}
            </ul>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[a, b].map((u) => (
                <Link
                  key={u.slug}
                  href={`/universities/${u.slug}`}
                  className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-5 hover:border-brand-500 transition"
                >
                  <h3 className="text-sm font-bold">{u.name}</h3>
                  <p className="mt-1 text-[11px] text-[color:var(--text-secondary)]">
                    {u.naacGrade} · fees from {u.startingFee} · {u.courses.length} programmes
                  </p>
                  <span className="mt-3 inline-block text-xs font-semibold text-brand-700">
                    See full fee structure →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ + enquiry */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {a.shortName} vs {b.shortName} — FAQs
              </h2>
              <div className="mt-6">
                <FaqAccordion faqs={faqs} />
              </div>
            </div>
            <div className="lg:col-span-5">
              <EnquiryForm
                source={`Comparison — ${a.shortName} vs ${b.shortName}`}
                heading="Still can't decide?"
                subheading="A counsellor will compare both against your specific goal — free."
                submitLabel="Get an honest recommendation"
                courseOptions={c.sharedPrograms}
              />
              <a
                href={whatsappLink(`Hi, I'm deciding between ${a.name} and ${b.name}.`)}
                target="_blank" rel="noopener noreferrer"
                className="mt-4 block text-center px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
              >
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* Other comparisons */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold tracking-tight">Other comparisons</h2>
            <ul className="mt-4 flex flex-wrap gap-2 list-none p-0 m-0">
              {comparisonPairs
                .filter((p) => p.slug !== c.slug)
                .slice(0, 12)
                .map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/compare/${p.slug}`}
                      className="inline-block px-3.5 py-2 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] text-xs font-semibold hover:border-brand-500 transition"
                    >
                      {p.a.shortName} vs {p.b.shortName}
                    </Link>
                  </li>
                ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
