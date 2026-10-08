import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
import {
  fill,
  // formatPhone,
  getCatalog,
  getPage,
  // officeLine,
  // officeMapLinks,
  // offices,
  tokens,
  // whatsappHref,
  type ContactPageContent,
  // type SiteSettings,
} from "@/lib/content";
import {
  breadcrumbSchema,
  faqSchema,
  siteGraph,
  webPageSchema,
} from "@/lib/schema";
import { pageDescription, pageTitle } from "@/lib/seo";

/** "19:00" -> "7 PM", "10:30" -> "10:30 AM". */
function time12(hhmm: string): string {
  const [h, m = "00"] = hhmm.split(":");
  const hour = parseInt(h, 10);
  if (Number.isNaN(hour)) return hhmm;
  const suffix = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return m === "00" ? `${h12} ${suffix}` : `${h12}:${m} ${suffix}`;
}

/* Contact details and addresses are hidden for now — uncomment to restore.
// "A-84, Office No. S6, 2nd Floor, Sector 4" + "Noida" -> "A-84, Sector 4, Noida".
function shortAddress(a: SiteSettings["address"]): string {
  const parts = (a.street ?? "").split(",").map((p) => p.trim()).filter(Boolean);
  const street = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return [...street, a.locality].filter(Boolean).join(", ");
}
*/

export async function generateMetadata(): Promise<Metadata> {
  const [catalog, page] = await Promise.all([getCatalog(), getPage<ContactPageContent>("contactPage")]);
  const { hours } = catalog.settings;
  const days = hours.days.length
    ? `${hours.days[0].slice(0, 3)}–${hours.days[hours.days.length - 1].slice(0, 3)}, `
    : "";
  const when = `${days}${time12(hours.opens)}–${time12(hours.closes)} IST.`;

  const title = page.seo?.title
    ? { absolute: page.seo.title }
    : pageTitle("Contact Us: Free Admission Counselling", "Contact Us");
  const description =
    page.seo?.description ||
    // Contact details and addresses are hidden for now — uncomment to restore.
    // pageDescription(
    //   `Call or WhatsApp ${formatPhone(phone)} for free online degree admission counselling. Visit our office at ${shortAddress(address)}. ${when}`,
    //   `Call or WhatsApp ${formatPhone(phone)} for free online degree admission counselling. Visit our office in ${address.locality ?? ""}. ${when}`,
    //   `Call or WhatsApp ${formatPhone(phone)} for free online degree admission counselling, or visit our ${address.locality ?? ""} office. ${when}`
    // );
    pageDescription(`Get free online degree admission counselling from our advisors. ${when}`);

  return {
    title,
    description,
    alternates: { canonical: "/contact" },
    openGraph: {
      type: "website",
      url: "/contact",
      title: title.absolute,
      description,
    },
  };
}

export default async function ContactPage() {
  const [catalog, page] = await Promise.all([getCatalog(), getPage<ContactPageContent>("contactPage")]);
  const vars = tokens(catalog);
  const settings = catalog.settings;
  const { hours } = settings;
  const { hero, channels: ch, form, faq } = page;

  /* Contact details and addresses are hidden for now — uncomment to restore.
  const { address } = settings;
  const { map } = page;
  const officeList = offices(catalog);

  const channels = [
    {
      icon: "📞",
      title: fill(ch?.callTitle, vars),
      lines: [formatPhone(settings.phone)],
      action: { label: "Call now", href: `tel:${settings.phone}` },
    },
    {
      icon: "💬",
      title: fill(ch?.whatsappTitle, vars),
      lines: [formatPhone(settings.phone), fill(ch?.whatsappNote, vars)].filter(Boolean),
      action: { label: "Open WhatsApp", href: whatsappHref(catalog, fill(hero?.whatsappMessage, vars)) },
    },
    {
      icon: "✉️",
      title: fill(ch?.emailTitle, vars),
      lines: [settings.email, fill(ch?.emailNote, vars)].filter(Boolean),
      action: { label: "Send email", href: `mailto:${settings.email}` },
    },
    {
      icon: "📍",
      title: fill(ch?.officeTitle, vars),
      lines: officeList.map((o) => (o.label ? `${o.label}: ${officeLine(o, false)}` : officeLine(o))),
      action: { label: "Get directions", href: officeMapLinks(address).link },
    },
  ].filter((c) => c.title);
  */

  const faqs = (faq?.faqs ?? [])
    .filter((f) => f?.question && f?.answer)
    .map((f) => ({ question: fill(f.question, vars), answer: fill(f.answer, vars) }));

  const jsonLd = siteGraph(
    settings,
    webPageSchema({
      name: `Contact ${settings.siteName}`,
      description:
        `Contact details and counselling hours for ${settings.siteName} admission advisors.`,
      path: "/contact",
      type: "ContactPage",
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Contact", path: "/contact" },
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
                <li aria-current="page" className="text-[color:var(--text-secondary)]">Contact</li>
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
            </div>
          </div>
        </header>

        {/* Contact channels */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="sr-only">Ways to contact {settings.siteName}</h2>
            {/* Contact details and addresses are hidden for now — uncomment to restore.
            {channels.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 list-none p-0 m-0">
                {channels.map((c) => (
                  <li
                    key={c.title}
                    className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 shadow-[var(--shadow-card)]"
                  >
                    <span aria-hidden className="text-2xl">{c.icon}</span>
                    <h3 className="mt-3 text-sm font-bold">{c.title}</h3>
                    <div className="mt-1 space-y-0.5">
                      {c.lines.map((l) => (
                        <p key={l} className="text-xs text-[color:var(--text-secondary)]">{l}</p>
                      ))}
                    </div>
                    <a
                      href={c.action.href}
                      {...(c.action.href.startsWith("http")
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className="mt-auto pt-4 text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline"
                    >
                      {c.action.label} →
                    </a>
                  </li>
                ))}
              </ul>
            )}
            */}

            <div className="mt-6 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-5">
              <h3 className="text-sm font-bold">Counselling hours</h3>
              <p className="mt-1 text-sm text-[color:var(--text-secondary)]">
                {hours.days.length > 0 && (
                  <>
                    {hours.days[0]}–{hours.days[hours.days.length - 1]},{" "}
                  </>
                )}
                {hours.opens}–{hours.closes} IST.
                {ch?.hoursNote ? ` ${fill(ch.hoursNote, vars)}` : null}
              </p>
            </div>

            {/* Office maps — one per office. Contact details and addresses are hidden for now — uncomment to restore.
            <div className={`mt-6 grid grid-cols-1 gap-6 ${officeList.length > 1 ? "lg:grid-cols-2" : ""}`}>
              {officeList.map((o) => {
                const links = officeMapLinks(o);
                const name = o.label || o.locality || "office";
                return (
                  <div
                    key={officeLine(o)}
                    className="overflow-hidden rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] shadow-[var(--shadow-card)]"
                  >
                    <div className="flex flex-col gap-1 p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        {map?.heading && (
                          <h3 className="text-sm font-bold">{fill(map.heading, { ...vars, office: name })}</h3>
                        )}
                        <p className="mt-1 text-sm text-[color:var(--text-secondary)]">{officeLine(o)}</p>
                      </div>
                      {map?.linkLabel && (
                        <a
                          href={links.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline"
                        >
                          {fill(map.linkLabel, vars)}
                        </a>
                      )}
                    </div>
                    <iframe
                      title={`Map showing the ${settings.siteName} ${name}`}
                      src={links.embed}
                      className={`block w-full border-0 ${officeList.length > 1 ? "h-72" : "h-72 sm:h-96"}`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                );
              })}
            </div>
            */}
          </div>
        </section>

        {/* Form + FAQ */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5">
                <EnquiryForm
                  source="Contact page"
                  heading={fill(form?.heading, vars) || undefined}
                  subheading={fill(form?.subheading, vars) || undefined}
                  submitLabel={fill(form?.submitLabel, vars) || undefined}
                  withMessage
                  courseOptions={catalog.degrees.map((d) => d.shortTitle)}
                />
              </div>
              {(faq?.heading || faqs.length > 0) && (
                <div className="lg:col-span-7">
                  {faq?.heading && (
                    <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                      {fill(faq.heading, vars)}
                    </h2>
                  )}
                  {faqs.length > 0 && (
                    <div className="mt-6">
                      <FaqAccordion faqs={faqs} />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
