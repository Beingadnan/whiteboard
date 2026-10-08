import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
import {
  fill,
  getCatalog,
  getPage,
  tokens,
  // whatsappHref,
  type CareerCounsellingPageContent,
} from "@/lib/content";
import {
  breadcrumbSchema,
  faqSchema,
  siteGraph,

  howToSchema,
  webPageSchema,
} from "@/lib/schema";
import { pageDescription, pageTitle } from "@/lib/seo";

/** "19:00" -> "7", "10:30" -> "10:30" (12-hour clock, no suffix). */
function hour12(hhmm: string): string {
  const [h, m = "00"] = hhmm.split(":");
  const hour = parseInt(h, 10);
  if (Number.isNaN(hour)) return hhmm;
  const h12 = hour % 12 || 12;
  return m === "00" ? String(h12) : `${h12}:${m}`;
}

export async function generateMetadata(): Promise<Metadata> {
  const [catalog, page] = await Promise.all([
    getCatalog(),
    getPage<CareerCounsellingPageContent>("careerCounsellingPage"),
  ]);
  const n = catalog.universities.length;
  const { hours } = catalog.settings;
  const days = hours.days.length
    ? `${hours.days[0].slice(0, 3)}–${hours.days[hours.days.length - 1].slice(0, 3)}, `
    : "";
  const when = `${days}${hour12(hours.opens)}–${hour12(hours.closes)}.`;

  const title = page.seo?.title
    ? { absolute: page.seo.title }
    : pageTitle("Free Career Counselling for Online Degrees", "Free Career Counselling");
  const description =
    page.seo?.description ||
    pageDescription(
      `Free one-to-one career counselling to choose the right online MBA, MCA, BBA or BCA. Compare ${n} UGC-DEB universities by fee & eligibility. ${when}`,
      `Free one-to-one career counselling to choose the right online MBA, MCA, BBA or BCA. Compare ${n} UGC-DEB universities by fee & eligibility.`
    );

  return {
    title,
    description,
    alternates: { canonical: "/career-counselling" },
    openGraph: {
      type: "website",
      url: "/career-counselling",
      title: title.absolute,
      description,
    },
  };
}

export default async function CareerCounsellingPage() {
  const [catalog, page] = await Promise.all([
    getCatalog(),
    getPage<CareerCounsellingPageContent>("careerCounsellingPage"),
  ]);
  const vars = tokens(catalog);
  const { hours, siteName } = catalog.settings;
  const { hero, help, steps: stepsSection, browse, faq } = page;

  const steps = (stepsSection?.steps ?? []).filter(Boolean).map((s) => fill(s, vars));
  const helpTopics = (help?.cards ?? []).filter((c) => c?.title || c?.text);
  const browseDegrees = browse?.limit ? catalog.degrees.slice(0, browse.limit) : catalog.degrees;
  const faqs = (faq?.faqs ?? [])
    .filter((f) => f?.question && f?.answer)
    .map((f) => ({ question: fill(f.question, vars), answer: fill(f.answer, vars) }));

  const jsonLd = siteGraph(
    catalog.settings,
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
        `The steps from first enquiry to university application with a ${siteName} counsellor.`,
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
                <li><Link href="/" className="hover:text-brand-600">Home</Link></li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="text-[color:var(--text-secondary)]">Career counselling</li>
              </ol>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-7">
                {hero?.badge && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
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

                <dl className="mt-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-3">
                    <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Cost</dt>
                    <dd className="mt-0.5 text-sm font-bold text-verify-700">₹0</dd>
                  </div>
                  <div className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-3">
                    <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Universities</dt>
                    <dd className="mt-0.5 text-sm font-bold">{catalog.universities.length}</dd>
                  </div>
                  <div className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-3">
                    <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">Hours</dt>
                    <dd className="mt-0.5 text-sm font-bold">
                      {hours.opens}–{hours.closes}
                    </dd>
                  </div>
                </dl>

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

              <div id="book" className="lg:col-span-5 scroll-mt-24">
                <EnquiryForm
                  source="Career counselling"
                  heading={fill(hero?.form?.heading, vars) || undefined}
                  subheading={fill(hero?.form?.subheading, vars) || undefined}
                  submitLabel={fill(hero?.form?.submitLabel, vars) || undefined}
                  withMessage
                  courseOptions={catalog.degrees.map((d) => d.shortTitle)}
                />
              </div>
            </div>
          </div>
        </header>

        {/* What we help with */}
        {help && (help.header?.heading || helpTopics.length > 0) && (
          <section className="py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {help.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {fill(help.header.heading, vars)}
                </h2>
              )}
              {help.header?.intro && (
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">{fill(help.header.intro, vars)}</p>
              )}
              {helpTopics.length > 0 && (
                <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 list-none p-0 m-0">
                  {helpTopics.map((t, i) => (
                    <li key={`${t.title}-${i}`} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-6">
                      {t.icon && <span aria-hidden className="text-2xl">{t.icon}</span>}
                      {t.title && <h3 className="mt-3 text-base font-bold">{fill(t.title, vars)}</h3>}
                      {t.text && <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">{fill(t.text, vars)}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* How it works */}
        {steps.length > 0 && (
          <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              {stepsSection?.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{fill(stepsSection.header.heading, vars)}</h2>
              )}
              <ol className="mt-8 space-y-3 list-none p-0 m-0">
                {steps.map((s, i) => (
                  <li key={s} className="flex gap-4 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-4">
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

        {/* Where to start */}
        {browse && browseDegrees.length > 0 && (
          <section className="py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {browse.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  {fill(browse.header.heading, vars)}
                </h2>
              )}
              {browse.header?.intro && (
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                  {fill(browse.header.intro, vars)}
                </p>
              )}
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {browseDegrees.map((d) => (
                  <Link
                    key={d.slug}
                    href={`/courses/${d.slug}`}
                    className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 hover:border-brand-500 transition"
                  >
                    <h3 className="text-sm font-bold">{d.shortTitle}</h3>
                    <p className="mt-1 text-[11px] text-[color:var(--text-secondary)]">
                      {d.offerings.length} universities · {d.duration}
                    </p>
                  </Link>
                ))}
              </div>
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
