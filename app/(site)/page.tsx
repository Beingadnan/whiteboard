import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
// import InaugurationPopup from "@/app/components/islands/InaugurationPopup";
import {
  cheapestOf,
  fill,
  getCatalog,
  getDegree,
  getPage,
  inr,
  tokens,
  // whatsappHref,
  type Faq,
  type HomePageContent,
  type Offering,
} from "@/lib/content";
import {
  breadcrumbSchema,
  faqSchema,
  siteGraph,

  itemListSchema,
  webPageSchema,
} from "@/lib/schema";
import { ADMISSION_YEAR as YEAR, listJoin, pageDescription, pageTitle } from "@/lib/seo";


export async function generateMetadata(): Promise<Metadata> {
  const [catalog, page] = await Promise.all([getCatalog(), getPage<HomePageContent>("homePage")]);
  const names = listJoin(catalog.universities.map((u) => u.searchName));
  const n = catalog.universities.length;

  const title = page.seo?.title
    ? { absolute: page.seo.title }
    : pageTitle(`Online MBA, MCA & BBA Admission ${YEAR}`, `Online MBA & MCA Admission ${YEAR}`);
  const description =
    page.seo?.description ||
    pageDescription(
      `Compare online MBA, MCA, BBA & BCA fees at ${names}. UGC-DEB entitled degrees with free admission counselling.`,
      `Compare online MBA, MCA, BBA & BCA fees across ${n} UGC-DEB entitled universities — published fees, accreditation and free admission counselling.`,
      `Compare online MBA, MCA, BBA & BCA fees across ${n} UGC-DEB entitled universities, with free admission counselling.`
    );

  return {
    title,
    description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      title: title.absolute,
      description,
      images: [{ url: "/hero-student-studying.jpg", width: 1376, height: 768, alt: "Student studying an online degree" }],
    },
  };
}

/** Cleans editor FAQs and resolves their {tokens}. */
function fillFaqs(faqs: Faq[] | undefined, vars: Record<string, string | number>): Faq[] {
  return (faqs ?? [])
    .filter((f) => f?.question && f?.answer)
    .map((f) => ({ question: fill(f.question, vars), answer: fill(f.answer, vars) }));
}

/** The FAQ answering "cheapest online MBA", built from the published fees. */
function cheapestMbaFaq(offerings: Offering[], degreeLabel: string): Faq | null {
  const sorted = [...offerings].sort((a, b) => a.fees.total - b.fees.total);
  const [first, second] = sorted;
  if (!first) return null;

  const a = first.university;
  let answer = `Among the universities listed here, ${a.name} has the lowest published ${degreeLabel} fee at ${inr(first.fees.total)} total`;
  if (second) {
    const b = second.university;
    answer += `, followed by ${b.name} at ${inr(second.fees.total)}. `;
    answer +=
      a.naacGrade === b.naacGrade
        ? `Both are ${a.naacGrade} and UGC-DEB entitled`
        : `${a.shortName} is ${a.naacGrade} and ${b.shortName} is ${b.naacGrade}, and both are UGC-DEB entitled`;
  } else {
    answer += `. It is ${a.naacGrade} and UGC-DEB entitled`;
  }
  answer += ", so the degree carries the same standing as more expensive options.";

  return { question: "What is the cheapest UGC-approved online MBA in India?", answer };
}

/** Renders `text` with every `{token}` replaced by a highlighted node. */
function highlightToken(
  text: string,
  token: string,
  node: ReactNode,
  vars: Record<string, string | number>
): ReactNode {
  const parts = text.split(`{${token}}`);
  return parts.map((p, i) => (
    <Fragment key={i}>
      {fill(p, vars)}
      {i < parts.length - 1 ? node : null}
    </Fragment>
  ));
}

export default async function HomePage() {
  const [catalog, page, mba] = await Promise.all([
    getCatalog(),
    getPage<HomePageContent>("homePage"),
    getDegree("mba-online"),
  ]);
  const vars = tokens(catalog);
  const { hero, universities: uniSection, degrees: degreeSection, whyOnline, budgetCallout, faq, sideCta } = page;

  const spotlight = uniSection?.limit ? catalog.universities.slice(0, uniSection.limit) : catalog.universities;
  const flagship = degreeSection?.limit ? catalog.degrees.slice(0, degreeSection.limit) : catalog.degrees;

  const cheapestMba = mba ? cheapestOf(mba.offerings) : undefined;
  const calloutVars = cheapestMba
    ? {
        ...vars,
        university: cheapestMba.university.name,
        shortName: cheapestMba.university.shortName,
        fee: inr(cheapestMba.fees.total),
        naac: cheapestMba.university.naacGrade,
      }
    : vars;
  const showCallout = !!cheapestMba && !!budgetCallout && budgetCallout.enabled !== false;

  const autoFaq =
    page.autoCheapestMbaFaq !== false && mba ? cheapestMbaFaq(mba.offerings, mba.shortTitle) : null;
  const faqs = [...fillFaqs(faq?.faqs, vars), ...(autoFaq ? [autoFaq] : [])];

  const heroStats = (hero?.stats ?? []).filter((s) => s?.value || s?.label);
  const bullets = (hero?.bullets ?? []).filter(Boolean);
  const whyCards = (whyOnline?.cards ?? []).filter((c) => c?.title || c?.text);

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: `Online degree admissions ${YEAR}`,
      description:
        `Compare UGC-DEB entitled online degree programmes from ${catalog.universities.length} Indian universities.`,
      path: "/",
    }),
    breadcrumbSchema([{ name: "Home", path: "/" }]),
    itemListSchema(
      catalog.universities.map((u) => ({ name: u.name, url: `/universities/${u.slug}` })),
      "Partner universities"
    ),
    faqSchema(faqs)
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      {/* Inauguration invite popup is hidden for now — uncomment to restore.
      <InaugurationPopup />
      */}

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
                {hero?.badge && (
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 text-[11px] sm:text-xs font-bold tracking-wide">
                    <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-verify-400 animate-pulse" />
                    {fill(hero.badge, vars)}
                  </span>
                )}

                {(hero?.heading || hero?.headingHighlight) && (
                  <h1 className="mt-6 text-display-md font-extrabold tracking-tight leading-[1.06]">
                    {fill(hero.heading, vars)}
                    {hero.heading && hero.headingHighlight ? " " : null}
                    {hero.headingHighlight && (
                      <span className="bg-gradient-to-r from-brand-300 via-brand-200 to-amber-300 bg-clip-text text-transparent">
                        {fill(hero.headingHighlight, vars)}
                      </span>
                    )}
                  </h1>
                )}

                {hero?.intro && (
                  <p className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-white/75">
                    {fill(hero.intro, vars)}
                  </p>
                )}

                {bullets.length > 0 && (
                  <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 list-none p-0 m-0">
                    {bullets.map((p) => (
                      <li key={p} className="flex items-center gap-2 text-sm font-medium text-white/85">
                        <span aria-hidden className="grid place-items-center w-5 h-5 rounded-full bg-verify-500/20 text-verify-300 text-[11px] font-bold">
                          ✓
                        </span>
                        {fill(p, vars)}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-9 flex flex-wrap gap-3">
                  {hero?.primaryCta?.label && hero.primaryCta.href && (
                    <Link
                      href={hero.primaryCta.href}
                      className="btn-primary px-6 py-3.5 rounded-xl text-sm font-semibold"
                    >
                      {fill(hero.primaryCta.label, vars)}
                    </Link>
                  )}
                  {hero?.secondaryCta?.label && hero.secondaryCta.href && (
                    <Link
                      href={hero.secondaryCta.href}
                      className="px-6 py-3.5 rounded-xl border border-white/25 bg-white/5 backdrop-blur text-sm font-semibold hover:bg-white/10 hover:border-white/40 transition"
                    >
                      {fill(hero.secondaryCta.label, vars)}
                    </Link>
                  )}
                  {/* Contact buttons are hidden for now — uncomment to restore.
                  {hero?.whatsappLabel && (
                    <a
                      href={whatsappHref(catalog, fill(hero.whatsappMessage, vars))}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3.5 rounded-xl border border-white/25 bg-white/5 backdrop-blur text-sm font-semibold hover:bg-white/10 hover:border-white/40 transition"
                    >
                      {fill(hero.whatsappLabel, vars)}
                    </a>
                  )}
                  */}
                </div>

                {heroStats.length > 0 && (
                  <dl className="mt-11 grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-white/15">
                    {heroStats.map((s, i) => {
                      const v = fill(s.value, vars);
                      const k = fill(s.label, vars);
                      const accent = v === "₹0";
                      return (
                        <div key={`${k}-${i}`}>
                          <dd
                            className={`text-2xl sm:text-3xl font-black leading-none ${
                              accent ? "text-verify-300" : "text-amber-300"
                            }`}
                          >
                            {v}
                          </dd>
                          <dt className="mt-1.5 text-[11px] sm:text-xs text-white/60">{k}</dt>
                        </div>
                      );
                    })}
                  </dl>
                )}
              </div>

              <div className="lg:col-span-5">
                <EnquiryForm
                  source="Home hero"
                  heading={fill(hero?.form?.heading, vars) || undefined}
                  subheading={fill(hero?.form?.subheading, vars) || undefined}
                  submitLabel={fill(hero?.form?.submitLabel, vars) || undefined}
                  courseOptions={catalog.degrees.map((d) => d.shortTitle)}
                />
              </div>
            </div>
          </div>
        </header>

        {/* ══ Spotlight universities ══ */}
        {uniSection && spotlight.length > 0 && (
          <section className="py-16 sm:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  {uniSection.header?.eyebrow && (
                    <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                      {fill(uniSection.header.eyebrow, vars)}
                    </span>
                  )}
                  {uniSection.header?.heading && (
                    <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                      {fill(uniSection.header.heading, vars)}
                    </h2>
                  )}
                  {uniSection.header?.intro && (
                    <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                      {fill(uniSection.header.intro, vars)}
                    </p>
                  )}
                </div>
                {uniSection.linkLabel && (
                  <Link href="/universities" className="text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline">
                    {fill(uniSection.linkLabel, vars)}
                  </Link>
                )}
              </div>

              <div className="mt-9 grid grid-cols-1 md:grid-cols-3 gap-6">
                {spotlight.map((u, i) => (
                  <article
                    key={u.slug}
                    className="card-interactive flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] overflow-hidden shadow-[var(--shadow-card)]"
                  >
                    <div className="relative h-44 bg-[color:var(--surface-sunken)]">
                      <Image
                        src={u.image.url}
                        alt={u.image.alt || `${u.name} campus`}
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
        )}

        {/* ══ Flagship degrees ══ */}
        {degreeSection && flagship.length > 0 && (
          <section className="py-16 sm:py-20 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  {degreeSection.header?.eyebrow && (
                    <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                      {fill(degreeSection.header.eyebrow, vars)}
                    </span>
                  )}
                  {degreeSection.header?.heading && (
                    <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                      {fill(degreeSection.header.heading, vars)}
                    </h2>
                  )}
                  {degreeSection.header?.intro && (
                    <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                      {fill(degreeSection.header.intro, vars)}
                    </p>
                  )}
                </div>
                {degreeSection.linkLabel && (
                  <Link href="/courses" className="text-sm font-semibold text-brand-700 hover:text-brand-800 hover:underline">
                    {fill(degreeSection.linkLabel, vars)}
                  </Link>
                )}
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
                      Compare {d.offerings.length} universities
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ══ Why online ══ */}
        {whyOnline && (whyOnline.header?.heading || whyCards.length > 0) && (
          <section className="py-16 sm:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                {whyOnline.header?.eyebrow && (
                  <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                    {fill(whyOnline.header.eyebrow, vars)}
                  </span>
                )}
                {whyOnline.header?.heading && (
                  <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                    {fill(whyOnline.header.heading, vars)}
                  </h2>
                )}
                {whyOnline.header?.intro && (
                  <p className="mt-3 text-sm sm:text-base text-[color:var(--text-secondary)]">
                    {fill(whyOnline.header.intro, vars)}
                  </p>
                )}
              </div>
              {whyCards.length > 0 && (
                <ul className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 list-none p-0 m-0">
                  {whyCards.map((w, i) => (
                    <li
                      key={`${w.title}-${i}`}
                      className="card-interactive rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-6 shadow-[var(--shadow-card)]"
                    >
                      {w.icon && (
                        <span aria-hidden className="grid place-items-center w-11 h-11 rounded-xl bg-brand-50 text-2xl">
                          {w.icon}
                        </span>
                      )}
                      {w.title && <h3 className="mt-4 text-base font-bold">{fill(w.title, vars)}</h3>}
                      {w.text && (
                        <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">
                          {fill(w.text, vars)}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* ══ Cheapest-option callout — genuinely useful, not a boast ══ */}
        {showCallout && cheapestMba && budgetCallout && (
          <section className="pb-16 sm:pb-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="rounded-2xl hero-dark text-white p-7 sm:p-10 shadow-[var(--shadow-deep)] overflow-hidden relative">
                <div className="absolute inset-0 texture-grid opacity-50" aria-hidden />
                <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8">
                    {budgetCallout.heading && (
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                        {highlightToken(
                          budgetCallout.heading,
                          "university",
                          <span className="text-amber-300">{cheapestMba.university.name}</span>,
                          calloutVars
                        )}
                      </h2>
                    )}
                    {budgetCallout.text && (
                      <p className="mt-3 text-sm sm:text-base text-white/75 max-w-2xl">
                        {fill(budgetCallout.text, calloutVars)}
                      </p>
                    )}
                  </div>
                  {budgetCallout.buttonLabel && (
                    <div className="lg:col-span-4 flex lg:justify-end">
                      <Link
                        href={`/universities/${cheapestMba.university.slug}`}
                        className="px-6 py-3.5 rounded-xl bg-white text-ink-900 text-sm font-bold hover:bg-amber-100 transition shadow-lg"
                      >
                        {fill(budgetCallout.buttonLabel, calloutVars)}
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ══ FAQ ══ */}
        {(faqs.length > 0 || sideCta) && (
          <section className="py-16 sm:py-20 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7">
                {faq?.eyebrow && (
                  <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
                    {fill(faq.eyebrow, vars)}
                  </span>
                )}
                {faq?.heading && (
                  <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                    {fill(faq.heading, vars)}
                  </h2>
                )}
                {faqs.length > 0 && (
                  <div className="mt-7">
                    <FaqAccordion faqs={faqs} />
                  </div>
                )}
              </div>
              {sideCta && (sideCta.heading || sideCta.text || sideCta.button?.label) && (
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-6 shadow-[var(--shadow-card)]">
                    {sideCta.heading && <h3 className="text-base font-bold">{fill(sideCta.heading, vars)}</h3>}
                    {sideCta.text && (
                      <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">
                        {fill(sideCta.text, vars)}
                      </p>
                    )}
                    {sideCta.button?.label && sideCta.button.href && (
                      <Link
                        href={sideCta.button.href}
                        className="btn-primary mt-6 inline-block px-6 py-3.5 rounded-xl text-sm font-semibold"
                      >
                        {fill(sideCta.button.label, vars)}
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
