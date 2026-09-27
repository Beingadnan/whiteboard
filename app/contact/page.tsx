import type { Metadata } from "next";
import Link from "next/link";

import JsonLd from "../components/JsonLd";
import EnquiryForm from "../components/islands/EnquiryForm";
import FaqAccordion from "../components/islands/FaqAccordion";
import {
  businessHours,
  formatPhone,
  mapEmbedUrl,
  mapLink,
  org,
  whatsappLink,
} from "../../lib/site";
import {
  breadcrumbSchema,
  faqSchema,
  siteGraph,
  webPageSchema,
} from "../../lib/schema";

export const metadata: Metadata = {
  title: { absolute: "Contact Us: Free Admission Counselling | SuccessMentorix" },
  description:
    "Call or WhatsApp +91 81125 92546 for free online degree admission counselling. Visit our office " +
    "at A-84, Sector 4, Noida. Mon–Sat, 10 AM–7 PM IST.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    url: "/contact",
    title: "Contact Us: Free Admission Counselling | SuccessMentorix",
    description:
      "Call or WhatsApp +91 81125 92546 for free online degree admission counselling. Visit our office " +
    "at A-84, Sector 4, Noida. Mon–Sat, 10 AM–7 PM IST.",
  },
};

const channels = [
  {
    icon: "📞",
    title: "Call our advisors",
    lines: [formatPhone(org.phones[0])],
    action: { label: "Call now", href: `tel:${org.phones[0]}` },
  },
  {
    icon: "💬",
    title: "WhatsApp",
    lines: [formatPhone(org.phones[0]), "Fastest way to get fee sheets"],
    action: { label: "Open WhatsApp", href: whatsappLink("Hi, I'd like admission guidance.") },
  },
  {
    icon: "✉️",
    title: "Email",
    lines: [org.email, "Replies within one working day"],
    action: { label: "Send email", href: `mailto:${org.email}` },
  },
  {
    icon: "📍",
    title: "Office",
    lines: [org.address.street, `${org.address.locality}, ${org.address.region}`],
    action: { label: "Get directions", href: mapLink },
  },
];

const faqs = [
  {
    question: "How soon will I receive a call from an admission counsellor?",
    answer:
      "Our advisors usually call back within 15 minutes during working hours (10:00 AM to 7:00 PM IST, Monday to Saturday). Enquiries sent outside those hours are answered the next working morning.",
  },
  {
    question: "Can I get a detailed brochure with semester-by-semester fees?",
    answer:
      "Yes. Mention your preferred university and degree in the form and we'll send the complete curriculum, semester fee breakdown and EMI options to your WhatsApp.",
  },
  {
    question: "Are the consultation and admission services really free?",
    answer:
      "Yes. We are authorised admission partners with the universities and are paid by them. We do not charge students any counselling or processing fee.",
  },
  {
    question: "Which universities can you help me apply to?",
    answer:
      "Amity University Online, Manipal University Jaipur, Sikkim Manipal University and Uttaranchal University — all UGC-DEB entitled for online mode.",
  },
];

export default function ContactPage() {
  const jsonLd = siteGraph(
    webPageSchema({
      name: "Contact SuccessMentorix",
      description:
        "Contact details and counselling hours for SuccessMentorix admission advisors.",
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
              <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                Talk to an admission counsellor
              </h1>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-[color:var(--text-secondary)]">
                Questions about eligibility, accreditation, or semester fee installments?
                Reach us on any channel below. Counselling is free — we&rsquo;re paid by the
                universities, never by students.
              </p>
            </div>
          </div>
        </header>

        {/* Contact channels */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="sr-only">Ways to contact SuccessMentorix</h2>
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

            <div className="mt-6 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-5">
              <h3 className="text-sm font-bold">Counselling hours</h3>
              <p className="mt-1 text-sm text-[color:var(--text-secondary)]">
                {businessHours.days[0]}–{businessHours.days[businessHours.days.length - 1]},{" "}
                {businessHours.opens}–{businessHours.closes} IST. Sunday appointments on request.
              </p>
            </div>

            {/* Office map */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] shadow-[var(--shadow-card)]">
              <div className="flex flex-col gap-1 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-bold">Visit our Noida office</h3>
                  <p className="mt-1 text-sm text-[color:var(--text-secondary)]">
                    {org.address.street}, {org.address.locality}, {org.address.region}
                  </p>
                </div>
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline"
                >
                  Open in Google Maps →
                </a>
              </div>
              <iframe
                title={`Map showing the ${org.name} office in ${org.address.locality}`}
                src={mapEmbedUrl}
                className="block h-72 w-full border-0 sm:h-96"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </section>

        {/* Form + FAQ */}
        <section className="py-12 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5">
                <EnquiryForm
                  source="Contact page"
                  heading="Send us your question"
                  subheading="We'll call you back, usually within 15 minutes during working hours."
                  submitLabel="Request a callback"
                  withMessage
                  courseOptions={[
                    "Online MBA", "Online MCA", "Online BBA", "Online BCA",
                    "Online B.Com", "Online M.Com", "Online BA", "Online MA",
                  ]}
                />
              </div>
              <div className="lg:col-span-7">
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Admission counselling — frequently asked questions
                </h2>
                <div className="mt-6">
                  <FaqAccordion faqs={faqs} />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
