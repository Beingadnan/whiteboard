import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import { fill, getCatalog, getPage, tokens, type AboutPageContent } from "@/lib/content";
import {
  breadcrumbSchema,
  siteGraph,

  webPageSchema,
} from "@/lib/schema";
import { listJoin, pageDescription, pageTitle } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const [catalog, page] = await Promise.all([getCatalog(), getPage<AboutPageContent>("aboutPage")]);
  const { siteName, address } = catalog.settings;
  const names = listJoin(catalog.universities.map((u) => u.searchName));
  const n = catalog.universities.length;
  const based = address.locality ? `a ${address.locality}-based` : "an";

  const title = page.seo?.title
    ? { absolute: page.seo.title }
    : pageTitle(
        `About ${siteName}: Online Degree Admission Experts`,
        `About ${siteName}: Online Degree Admissions`,
        `About ${siteName}`
      );
  const description =
    page.seo?.description ||
    pageDescription(
      `${siteName} is ${based} admission partner for UGC-DEB online degrees from ${names}. Free for students.`,
      `${siteName} is ${based} admission partner for UGC-DEB online degrees from ${n} accredited universities. Free counselling for students.`,
      `${siteName} is an admission partner for UGC-DEB online degrees from ${n} accredited universities. Free counselling for students.`
    );

  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      type: "website",
      url: "/about",
      title: title.absolute,
      description,
    },
  };
}

export default async function AboutPage() {
  const [catalog, page] = await Promise.all([getCatalog(), getPage<AboutPageContent>("aboutPage")]);
  const vars = tokens(catalog);
  const { siteName } = catalog.settings;
  const { hero, story, values, team, cta } = page;

  const paragraphs = (story?.paragraphs ?? []).filter(Boolean);
  const storyStats = (story?.stats ?? []).filter((s) => s?.value || s?.label);
  const valueCards = (values?.cards ?? []).filter((c) => c?.title || c?.text);
  const teamCards = (team?.cards ?? []).filter((c) => c?.title || c?.text);

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: `About ${siteName}`,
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
              {hero?.heading && (
                <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                  {fill(hero.heading, vars)}
                </h1>
              )}
              {hero?.intro && (
                <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                  {fill(hero.intro, vars)}
                </p>
              )}
              {(hero?.primaryCta?.label || hero?.secondaryCta?.label) && (
                <div className="mt-7 flex flex-wrap gap-3">
                  {hero?.primaryCta?.label && hero.primaryCta.href && (
                    <Link href={hero.primaryCta.href} className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition">
                      {fill(hero.primaryCta.label, vars)}
                    </Link>
                  )}
                  {hero?.secondaryCta?.label && hero.secondaryCta.href && (
                    <Link href={hero.secondaryCta.href} className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition">
                      {fill(hero.secondaryCta.label, vars)}
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* What we do */}
        {story && (story.header?.heading || paragraphs.length > 0 || story.quote || storyStats.length > 0) && (
          <section className="py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7">
                {story.header?.heading && (
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {fill(story.header.heading, vars)}
                  </h2>
                )}
                {paragraphs.map((p, i) => (
                  <p
                    key={i}
                    className={`${i === 0 ? "mt-5" : "mt-4"} text-base leading-relaxed text-[color:var(--text-secondary)]`}
                  >
                    {fill(p, vars)}
                  </p>
                ))}

                {story.quote && (
                  <blockquote className="mt-8 border-l-4 border-brand-600 pl-5 text-base italic text-[color:var(--text-secondary)]">
                    &ldquo;{fill(story.quote, vars)}&rdquo;
                  </blockquote>
                )}
              </div>

              {storyStats.length > 0 && (
                <div className="lg:col-span-5">
                  <dl className="grid grid-cols-2 gap-4">
                    {storyStats.map((s, i) => {
                      const v = fill(s.value, vars);
                      return (
                        <div key={i} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5">
                          <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">{fill(s.label, vars)}</dt>
                          <dd className={`mt-1 text-2xl font-black ${v === "₹0" ? "text-verify-700" : "text-brand-700"}`}>{v}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Values */}
        {values && (values.header?.heading || valueCards.length > 0) && (
          <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {values.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{fill(values.header.heading, vars)}</h2>
              )}
              {values.header?.intro && (
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">{fill(values.header.intro, vars)}</p>
              )}
              {valueCards.length > 0 && (
                <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5 list-none p-0 m-0">
                  {valueCards.map((v, i) => (
                    <li key={`${v.title}-${i}`} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-6">
                      {v.icon && <span aria-hidden className="text-2xl">{v.icon}</span>}
                      {v.title && <h3 className="mt-3 text-base font-bold">{fill(v.title, vars)}</h3>}
                      {v.text && <p className="mt-2 text-sm leading-relaxed text-[color:var(--text-secondary)]">{fill(v.text, vars)}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* Teams */}
        {team && (team.header?.heading || teamCards.length > 0) && (
          <section className="py-12 sm:py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {team.header?.heading && (
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">{fill(team.header.heading, vars)}</h2>
              )}
              {team.header?.intro && (
                <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
                  {fill(team.header.intro, vars)}
                </p>
              )}
              {teamCards.length > 0 && (
                <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 list-none p-0 m-0">
                  {teamCards.map((f, i) => (
                    <li key={`${f.title}-${i}`} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5">
                      {f.icon && <span aria-hidden className="text-2xl">{f.icon}</span>}
                      {f.title && <h3 className="mt-3 text-sm font-bold">{fill(f.title, vars)}</h3>}
                      {f.text && <p className="mt-1.5 text-xs leading-relaxed text-[color:var(--text-secondary)]">{fill(f.text, vars)}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        {/* CTA */}
        {cta && (
          <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-t border-[color:var(--border-subtle)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7">
                {cta.heading && (
                  <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    {fill(cta.heading, vars)}
                  </h2>
                )}
                {cta.text && (
                  <p className="mt-3 text-base leading-relaxed text-[color:var(--text-secondary)]">
                    {fill(cta.text, vars)}
                  </p>
                )}
              </div>
              <div className="lg:col-span-5">
                <EnquiryForm
                  source="About page"
                  heading={fill(cta.form?.heading, vars) || undefined}
                  subheading={fill(cta.form?.subheading, vars) || undefined}
                  submitLabel={fill(cta.form?.submitLabel, vars) || undefined}
                  courseOptions={catalog.degrees.map((d) => d.shortTitle)}
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
