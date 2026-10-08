import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "@/app/components/JsonLd";
import PartnerForm from "@/app/components/islands/PartnerForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
import {
  fill,
  getCatalog,
  getPage,
  tokens,
  // whatsappHref,
  type CollaboratePageContent,
} from "@/lib/content";
import {
  breadcrumbSchema,
  faqSchema,
  siteGraph,

  webPageSchema,
} from "@/lib/schema";
import { listJoin, pageDescription, pageTitle } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [catalog, page] = await Promise.all([
    getCatalog(),
    getPage<CollaboratePageContent>("collaboratePage"),
  ]);
  const { siteName } = catalog.settings;
  const names = listJoin(catalog.universities.map((u) => u.searchName));
  const n = catalog.universities.length;

  const title = page.seo?.title
    ? { absolute: page.seo.title }
    : pageTitle("Become an Online Degree Admission Partner", "Become an Admission Partner");
  const description =
    page.seo?.description ||
    pageDescription(
      `Join the ${siteName} admission partner programme. Offer UGC-DEB online degrees from ${names} with transparent payouts.`,
      `Join the ${siteName} partner programme. Offer UGC-DEB online degrees from ${names} with transparent payouts.`,
      `Join the ${siteName} admission partner programme. Offer UGC-DEB online degrees from ${n} accredited universities with transparent payouts.`
    );

  return {
    title,
    description,
    alternates: { canonical: "/collaborate" },
    openGraph: {
      type: "website",
      url: "/collaborate",
      title: title.absolute,
      description,
    },
  };
}

export default async function CollaboratePage() {
  const [catalog, page] = await Promise.all([
    getCatalog(),
    getPage<CollaboratePageContent>("collaboratePage"),
  ]);
  const vars = tokens(catalog);
  const { siteName } = catalog.settings;
  const { hero, benefits: benefitsSection, universities: uniSection, steps: stepsSection, faq } = page;

  const benefits = (benefitsSection?.cards ?? []).filter((c) => c?.title || c?.text);
  const universities = uniSection?.limit
    ? catalog.universities.slice(0, uniSection.limit)
    : catalog.universities;
  const steps = (stepsSection?.steps ?? []).filter(Boolean).map((s) => fill(s, vars));
  const faqs = (faq?.faqs ?? [])
    .filter((f) => f?.question && f?.answer)
    .map((f) => ({ question: fill(f.question, vars), answer: fill(f.answer, vars) }));

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: `Partner with ${siteName}`,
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
                <li><Link href="/" className="hover:text-brand-600">Home</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-[color:var(--text-secondary)]">Partner with us</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7">
                {hero?.badge && (
                  <span className="inline-block px-2.5 py-1 rounded-full bg-[color:var(--surface-sunken)] border border-[color:var(--border-subtle)] text-[11px] font-semibold text-[color:var(--text-secondary)]">
                    {fill(hero.badge, vars)}
                  </span>
                )}
                {hero?.heading && (
                  <h1 className="mt-4 text-display-sm font-extrabold tracking-tight leading-tight">
                    {fill(hero.heading, vars)}
                  </h1>
                )}
                {hero?.intro && (
                  <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                    {fill(hero.intro, vars)}
                  </p>
                )}

                {(hero?.primaryCta?.label || hero?.whatsappLabel) && (
                  <div className="mt-7 flex flex-wrap gap-3">
                    {hero?.primaryCta?.label && hero.primaryCta.href && (
                      <a href={hero.primaryCta.href} className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                        {fill(hero.primaryCta.label, vars)}
                      </a>
                    )}
                    {/* Contact buttons are hidden for now — uncomment to restore.
                    {hero?.whatsappLabel && (
                      <a
                        href={whatsappHref(catalog, fill(hero.whatsappMessage, vars))}
                        target="_blank" rel="noopener noreferrer"
                        className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
                      >
                        {fill(hero.whatsappLabel, vars)}
                      </a>
                    )}
                    */}
                  </div>
                )}
              </div>

              <div id="apply" className="lg:col-span-5 scroll-mt-24">
                <PartnerForm />
              </div>
            </div>
          </div>
        </header>

        {/* Benefits */}
        {benefitsSection && (benefitsSection.header?.heading || benefits.length > 0) && (
          <section className="py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {benefitsSection.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {fill(benefitsSection.header.heading, vars)}
                </h2>
              )}
              {benefitsSection.header?.intro && (
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                  {fill(benefitsSection.header.intro, vars)}
                </p>
              )}
              {benefits.length > 0 && (
                <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 list-none p-0 m-0">
                  {benefits.map((b, i) => (
                    <li
                      key={`${b.title}-${i}`}
                      className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 shadow-[var(--shadow-card)]"
                    >
                      {b.icon && <span aria-hidden className="text-2xl">{b.icon}</span>}
                      {b.title && <h3 className="mt-3 text-sm font-bold">{fill(b.title, vars)}</h3>}
                      {b.text && <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--text-secondary)]">{fill(b.text, vars)}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* Universities in the portfolio */}
        {uniSection && universities.length > 0 && (
          <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {uniSection.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {fill(uniSection.header.heading, vars)}
                </h2>
              )}
              {uniSection.header?.intro && (
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                  {fill(uniSection.header.intro, vars)}
                </p>
              )}
              <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
                {universities.map((u) => (
                  <li
                    key={u.slug}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-4"
                  >
                    <div className="min-w-0">
                      <Link href={`/universities/${u.slug}`} className="text-sm font-bold hover:text-brand-700">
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
        )}

        {/* How it works */}
        {steps.length > 0 && (
          <section className="py-12 sm:py-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              {stepsSection?.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{fill(stepsSection.header.heading, vars)}</h2>
              )}
              <ol className="mt-8 space-y-3 list-none p-0 m-0">
                {steps.map((s, i) => (
                  <li
                    key={s}
                    className="flex gap-4 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-4"
                  >
                    <span aria-hidden className="shrink-0 text-lg font-black text-brand-600">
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
        )}

        {/* FAQ */}
        {faqs.length > 0 && (
          <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              {faq?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {fill(faq.heading, vars)}
                </h2>
              )}
              <div className="mt-8">
                <FaqAccordion faqs={faqs} />
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
