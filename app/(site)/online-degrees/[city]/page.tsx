import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
// import { whatsappHref } from "@/lib/content";
import { getCatalog, getCity, type University } from "@/lib/content";
import {
  breadcrumbSchema,
  faqSchema,
  siteGraph,

  itemListSchema,
  webPageSchema,
} from "@/lib/schema";
import { ADMISSION_YEAR as YEAR, pageDescription, pageTitle } from "@/lib/seo";

type Params = { city: string };

/** Cheapest-first by lowest published semester fee; unknown fees last. */
function byStartingFee(universities: University[]): University[] {
  const fee = (u: University) => u.startingSemesterFee ?? Number.POSITIVE_INFINITY;
  return [...universities].sort((a, b) => fee(a) - fee(b));
}


export async function generateStaticParams(): Promise<Params[]> {
  const { cities } = await getCatalog();
  return cities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { city } = await params;
  const { universities } = await getCatalog();
  const c = await getCity(city);
  if (!c) return { title: "City not found" };

  const cheapest = byStartingFee(universities)[0];
  const fromFee = cheapest?.startingFee ?? "";
  const title = c.seo?.title ? { absolute: c.seo.title } : pageTitle(
    `Online MBA & Degrees in ${c.name} ${YEAR}: Fees & Universities`,
    `Online Degrees in ${c.name} ${YEAR}: UGC Universities & Fees`,
    `Online Degrees in ${c.name} ${YEAR}: Fees & Universities`
  );
  const description = c.seo?.description || pageDescription(
    `Online MBA, MCA, BBA & BCA for ${c.name} students in ${YEAR}: compare ${universities.length} UGC-DEB ` +
      `entitled universities, fees from ${fromFee}, eligibility & free counselling.`,
    `Online MBA, MCA, BBA & BCA in ${c.name} ${YEAR}: compare ${universities.length} UGC-DEB universities, ` +
      `fees from ${fromFee}, eligibility & free counselling.`,
    `Online degrees in ${c.name} ${YEAR}: compare ${universities.length} UGC-DEB universities, fees from ` +
      `${fromFee} & free counselling.`
  );

  return {
    title,
    description,
    alternates: { canonical: `/online-degrees/${c.slug}` },
    openGraph: {
      type: "website",
      url: `/online-degrees/${c.slug}`,
      title: title.absolute,
      description,
    },
  };
}

export default async function CityPage({ params }: { params: Promise<Params> }) {
  const { city } = await params;
  const catalog = await getCatalog();
  const { universities, degrees } = catalog;
  const c = await getCity(city);
  if (!c) notFound();

  // Cheapest-first, so the page leads with what matters most locally.
  const byFee = byStartingFee(universities);

  const faqs = [
    {
      question: `Can I study an online degree from ${c.name}?`,
      answer:
        `Yes. Every programme listed here is delivered fully online, so your location in ${c.name} ` +
        `places no restriction on admission. Lectures are streamed live and recorded, and examinations ` +
        `are AI-proctored and taken from home — you never need to travel to the university campus.`,
    },
    {
      question: `Is an online degree valid for government jobs in ${c.region}?`,
      answer:
        `Yes. A degree awarded through online mode by a UGC-DEB entitled university carries the same ` +
        `standing as an on-campus degree for Central and ${c.region} State government recruitment, ` +
        `as well as for higher study and private employment.`,
    },
    {
      question: `Which university is cheapest for students in ${c.name}?`,
      answer:
        `On published fees, ${byFee[0]?.name} starts lowest at ${byFee[0]?.startingFee}` +
        (byFee[1] ? `, followed by ${byFee[1].name} at ${byFee[1].startingFee}` : "") +
        `. Because delivery is online, there are no ` +
        `hostel, relocation or commuting costs on top of tuition regardless of where you live.`,
    },
    {
      question: `Do I need to visit a centre in ${c.name}?`,
      answer:
        `No. Admission, document verification, classes and examinations are all handled online. ` +
        `Our counsellors work with you over phone and WhatsApp, so nothing requires a physical visit.`,
    },
    {
      question: "How do I verify a university is genuinely approved?",
      answer:
        "Check that the university appears on the UGC DEB list of institutions entitled to offer programmes " +
        "in online mode — general UGC recognition of a university's on-campus programmes is not the same thing. " +
        "Each university page on this site lists the accreditations that institution holds.",
    },
    ...(c.faqs ?? []),
  ];

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: `Online degrees in ${c.name}`,
      description: `UGC-DEB entitled online degree programmes available to students in ${c.name}, ${c.region}.`,
      path: `/online-degrees/${c.slug}`,
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Universities", path: "/universities" },
      { name: `Online degrees in ${c.name}`, path: `/online-degrees/${c.slug}` },
    ]),
    itemListSchema(
      universities.map((u) => ({ name: u.name, url: `/universities/${u.slug}` })),
      `Universities available to students in ${c.name}`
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
                <li aria-current="page" className="text-[color:var(--text-secondary)]">{c.name}</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7">
                <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                  Online degrees in {c.name}
                </h1>
                <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                  Students in {c.name} can enrol in any of these {universities.length} UGC-DEB
                  entitled universities. Delivery is fully online — no campus visit, no
                  relocation — so the decision comes down to fee, accreditation and which
                  degree fits your career.
                </p>
                {c.intro && (
                  <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                    {c.intro}
                  </p>
                )}

                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="#enquire" className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                    Free counselling
                  </a>
                  {/* Contact buttons are hidden for now — uncomment to restore.
                  <a
                    href={whatsappHref(catalog, `Hi, I'm in ${c.name} and would like online degree guidance.`)}
                    target="_blank" rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
                  >
                    Ask on WhatsApp
                  </a>
                  */}
                </div>
              </div>

              <div id="enquire" className="lg:col-span-5 scroll-mt-24">
                <EnquiryForm
                  source={`City page — ${c.name}`}
                  heading={`Counselling for ${c.name}`}
                  subheading="Free guidance on eligibility, fees and the current intake."
                  submitLabel="Request a callback"
                  courseOptions={degrees.map((d) => d.shortTitle)}
                />
              </div>
            </div>
          </div>
        </header>

        {/* Universities, cheapest first */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Universities open to {c.name} students
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Ordered by lowest published starting fee.
            </p>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-[color:var(--border-subtle)]">
              <table className="w-full text-left text-sm border-collapse">
                <caption className="sr-only">
                  Online universities available to students in {c.name}, by fee
                </caption>
                <thead className="bg-[color:var(--surface-sunken)]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">University</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">NAAC</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Fees from</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Programmes</th>
                  </tr>
                </thead>
                <tbody>
                  {byFee.map((u) => (
                    <tr key={u.slug} className="border-t border-[color:var(--border-subtle)]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold">
                        <Link href={`/universities/${u.slug}`} className="text-brand-700 hover:underline">
                          {u.name}
                        </Link>
                      </th>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
                          {u.naacGrade}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-bold text-amber-700">{u.startingFee}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-[color:var(--text-secondary)]">
                        {u.offerings.length}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Degrees */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Degrees you can study from {c.name}
            </h2>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 list-none p-0 m-0">
              {degrees.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/courses/${d.slug}`}
                    className="block h-full rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-5 hover:border-brand-500 transition"
                  >
                    <h3 className="text-sm font-bold">{d.shortTitle}</h3>
                    <p className="mt-1 text-[11px] text-[color:var(--text-secondary)]">
                      {d.offerings.length} universities · {d.duration}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-12 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Online degrees in {c.name} — FAQs
            </h2>
            <div className="mt-8">
              <FaqAccordion faqs={faqs} />
            </div>
          </div>
        </section>

        {/* Other cities */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-xl font-bold tracking-tight">Other cities</h2>
            <ul className="mt-4 flex flex-wrap gap-2 list-none p-0 m-0">
              {catalog.cities
                .filter((o) => o.slug !== c.slug)
                .map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={`/online-degrees/${o.slug}`}
                      className="inline-block px-3.5 py-2 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] text-xs font-semibold hover:border-brand-500 transition"
                    >
                      {o.name}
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
