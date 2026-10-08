import Link from "next/link";
import Image from "next/image";

// import WhatsAppIcon from "./WhatsAppIcon";
import FooterWelcomePopup from "./FooterWelcomePopup";
// import { formatPhone, officeLine, officeMapLinks, offices, whatsappHref } from "@/lib/content";
import { getCatalog, getComparisonPairs } from "@/lib/content";

/**
 * Site footer — a server component.
 *
 * It was previously "use client" purely to drive a sessionStorage welcome
 * popup, which meant the NAP block and every link below only existed after
 * hydration. AI crawlers largely don't execute JavaScript, so the site's
 * contact details and a third of its internal link graph were invisible to
 * them. The popup now lives in its own island (FooterWelcomePopup).
 *
 * Contact details, universities, degrees and cities all come from Sanity
 * (Site settings and the catalog), so the footer can never list a university
 * or number that the rest of the site no longer has.
 */

const FOOTER_QUICK_LINKS = [
  { name: "About Us", href: "/about" },
  { name: "Partner with Us", href: "/collaborate" },
  { name: "Career Counselling", href: "/career-counselling" },
  { name: "Courses", href: "/courses" },
  { name: "Universities", href: "/universities" },
  { name: "Contact Us", href: "/contact" },
  { name: "Privacy Policy", href: "/privacy" },
  { name: "Terms of Service", href: "/terms" },
  { name: "Refund Policy", href: "/refund" },
];

export default async function Footer() {
  const currentYear = new Date().getFullYear();
  const catalog = await getCatalog();
  const { settings } = catalog;
  // const phone = formatPhone(settings.phone);

  // The comparison and city routes appear in no navigation menu. Without these
  // two blocks they are orphans — 25 indexable pages reachable only from the
  // sitemap, which passes no internal link equity.
  const footerComparisons = (await getComparisonPairs()).slice(0, 8);

  return (
    <footer className="footer-edukyu">
      <div className="footer-edukyu-container">
        <div className="footer-edukyu-grid">
          {/* Brand + Contact + Follow */}
          <div className="footer-edukyu-brand-col">
            <Link href="/" className="footer-edukyu-logo footer-edukyu-logo-img-wrap">
              <Image
                src="/SMLogo.png"
                alt={settings.siteName}
                width={440}
                height={140}
                className="footer-edukyu-logo-img"
                quality={100}
                sizes="(max-width: 600px) 100vw, 400px"
              />
            </Link>
            <p className="footer-edukyu-desc">
              {settings.siteName} – {settings.tagline}
            </p>
            {/* Contact details and addresses are hidden for now — uncomment to restore.
            <h3 className="footer-edukyu-heading">Contact Us</h3>
            <ul className="footer-edukyu-contact-list">
              {offices(catalog).map((o) => (
                <li key={officeLine(o)} className="footer-edukyu-contact-address">
                  <span className="footer-edukyu-contact-icon" aria-hidden>📍</span>
                  <a
                    href={officeMapLinks(o).link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-edukyu-address-text footer-edukyu-link"
                  >
                    {o.label && <strong>{o.label}: </strong>}
                    {officeLine(o, false)}
                  </a>
                </li>
              ))}
              {[settings.whatsapp].map((number) => (
                <li key={number}>
                  <a
                    href={whatsappHref(catalog)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="footer-edukyu-wa-link"
                    aria-label={`WhatsApp ${phone}`}
                  >
                    <WhatsAppIcon className="w-5 h-5 flex-shrink-0" />
                    <span>{phone}</span>
                  </a>
                </li>
              ))}
              <li>
                <span className="footer-edukyu-contact-icon" aria-hidden>✉️</span>
                <a href={`mailto:${settings.email}`} className="footer-edukyu-link">
                  {settings.email}
                </a>
              </li>
            </ul>
            */}
            {/* Contact buttons are hidden for now — uncomment to restore.
            <h3 className="footer-edukyu-heading">Follow us on</h3>
            <div className="footer-edukyu-social">
              {[settings.whatsapp].map((number) => (
                <a
                  key={number}
                  href={whatsappHref(catalog)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-edukyu-social-btn"
                  aria-label={`WhatsApp ${phone}`}
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                  </svg>
                </a>
              ))}
            </div>
            */}
          </div>

          {/* Colleges */}
          <div className="footer-edukyu-nav-col">
            <h3 className="footer-edukyu-heading">Colleges</h3>
            <ul className="footer-edukyu-nav-list">
              {catalog.universities.map((u) => ({ name: u.name, href: `/universities/${u.slug}` })).map(({ name, href }) => (
                <li key={name}>
                  <Link href={href} className="footer-edukyu-nav-link">
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Online Courses */}
          <div className="footer-edukyu-nav-col">
            <h3 className="footer-edukyu-heading">Online Courses</h3>
            <ul className="footer-edukyu-nav-list">
              {catalog.degrees.map((d) => ({ name: d.shortTitle.replace(/^online\s+/i, ""), href: `/courses/${d.slug}` })).map(({ name, href }) => (
                <li key={name}>
                  <Link href={href} className="footer-edukyu-nav-link footer-edukyu-nav-link-arrow">
                    {name}
                    <span className="footer-edukyu-arrow" aria-hidden>›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="footer-edukyu-nav-col">
            <h3 className="footer-edukyu-heading">Quick Links</h3>
            <ul className="footer-edukyu-nav-list">
              {FOOTER_QUICK_LINKS.map(({ name, href }) => (
                <li key={name}>
                  <Link href={href} className="footer-edukyu-nav-link footer-edukyu-nav-link-arrow">
                    {name}
                    <span className="footer-edukyu-arrow" aria-hidden>›</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Compare universities — sole discovery path for /compare/* */}
        <div className="footer-edukyu-extra">
          <h3 className="footer-edukyu-heading">Compare universities</h3>
          <ul className="footer-edukyu-chip-list">
            {footerComparisons.map((p) => (
              <li key={p.slug}>
                <Link href={`/compare/${p.slug}`} className="footer-edukyu-chip">
                  {p.a.shortName} vs {p.b.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Cities — sole discovery path for /online-degrees/* */}
        <div className="footer-edukyu-extra">
          <h3 className="footer-edukyu-heading">Online degrees by city</h3>
          <ul className="footer-edukyu-chip-list">
            {catalog.cities.map((c) => (
              <li key={c.slug}>
                <Link href={`/online-degrees/${c.slug}`} className="footer-edukyu-chip">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom bar */}
        <div className="footer-edukyu-bottom">
          <p className="footer-edukyu-copy">
            © {currentYear} {settings.siteName}. All rights reserved.
          </p>
        </div>
      </div>

      {/* Floating action buttons. Contact buttons are hidden for now — uncomment to restore.
      <div className="footer-edukyu-fab-wrap">
        <a
          href={`tel:${settings.phone}`}
          className="footer-edukyu-fab footer-edukyu-fab-phone"
          aria-label="Call us"
        >
          <svg className="footer-edukyu-fab-icon" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
          </svg>
        </a>
        <a
          href={whatsappHref(catalog)}
          target="_blank"
          rel="noopener noreferrer"
          className="footer-edukyu-fab footer-edukyu-fab-chat"
          aria-label="Chat on WhatsApp"
        >
          <svg className="footer-edukyu-fab-icon" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z" />
          </svg>
        </a>
      </div>
      */}

      <FooterWelcomePopup siteName={settings.siteName} tagline={settings.tagline ?? ""} />
    </footer>
  );
}
