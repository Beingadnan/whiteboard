import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import JsonLd from "@/app/components/JsonLd";
import EnquiryForm from "@/app/components/islands/EnquiryForm";
import FaqAccordion from "@/app/components/islands/FaqAccordion";
import SectionNav from "@/app/components/islands/SectionNav";
import {
  cheapestOf,
  getCatalog,
  getDegree,
  getOffering,
  inr,
  perMonth,
  perSem,
  perYear,
  registrationLabel,
  // whatsappHref,
  type Catalog,
  type Degree,
  type Offering,
} from "@/lib/content";
import { offeringFaqs } from "@/lib/offeringFaqs";
import {
  ADMISSION_YEAR as YEAR,
  degreeName,
  listJoin,
  pageDescription,
  pageTitle,
} from "@/lib/seo";
import {
  breadcrumbSchema,
  courseSchema,
  faqSchema,
  howToSchema,
  itemListSchema,
  siteGraph,
  webPageSchema,
} from "@/lib/schema";

type Params = { id: string };

/** Where the degree name alone is ambiguous, name the actual programme. */
const COURSE_SEO_NAME: Record<string, string> = {
  "online-ma-manipal-university-jaipur": "MA JMC",
};


/**
 * Prerender both shapes this route serves:
 *   - degree hubs      /courses/mba-online
 *   - single offerings /courses/online-mba-uttaranchal-university
 * Aliases are deliberately excluded — they redirect to the canonical slug.
 */
export async function generateStaticParams(): Promise<Params[]> {
  const catalog = await getCatalog();
  return [
    ...catalog.degrees.map((d) => ({ id: d.slug })),
    ...catalog.offerings.map((o) => ({ id: o.slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const degree = await getDegree(id);
  const course = degree ? undefined : await getOffering(id);

  if (degree) {
    const offerings = degree.offerings;
    const cheapest = cheapestOf(offerings);
    const from = cheapest ? inr(cheapest.fees.total) : "—";
    const names = offerings.map((o) => o.university.searchName);
    const dur = degree.duration.toLowerCase().replace(/s$/, "").replace(" ", "-");
    const title = degree.seo?.title
      ? { absolute: degree.seo.title }
      : pageTitle(
          `${degree.shortTitle} ${YEAR}: Fees, Syllabus & Top Universities`,
          `${degree.shortTitle} ${YEAR}: Fees & Top Universities`,
          `${degree.shortTitle} Fees ${YEAR}`
        );
    const description =
      degree.seo?.description ||
      pageDescription(
        `Compare ${degree.shortTitle} fees ${YEAR} at ${listJoin(names)}, from ${from} total. ` +
          `${dur} UGC-DEB entitled degree: syllabus, eligibility & careers.`,
        `Compare ${degree.shortTitle} fees ${YEAR} at ${listJoin(names)}, from ${from} total. ` +
          `Syllabus, eligibility & careers.`,
        `Compare ${degree.shortTitle} fees ${YEAR} at ${offerings.length} UGC-DEB entitled universities, ` +
          `from ${from} total. ${dur} programme: syllabus, eligibility, careers & free counselling.`,
        `Compare ${degree.shortTitle} fees ${YEAR} at ${offerings.length} UGC-DEB universities, from ` +
          `${from}. Syllabus, eligibility & careers.`
      );
    return {
      title,
      description,
      alternates: { canonical: `/courses/${degree.slug}` },
      openGraph: {
        type: "article",
        url: `/courses/${degree.slug}`,
        title: title.absolute,
        description,
        images: [{ url: degree.image.url, width: 1200, height: 630, alt: degree.shortTitle }],
      },
      twitter: { card: "summary_large_image", title: title.absolute, description, images: [degree.image.url] },
    };
  }

  if (course) {
    const uni = course.university;
    const { fees } = course;
    const deg = COURSE_SEO_NAME[course.slug] ?? degreeName(course.degree.shortTitle);
    const short = uni.searchName;
    const full = uni.name.replace(/\s+Online$/i, "");
    const naac = uni.naacGrade ? `, ${uni.naacGrade}` : "";
    const dur = course.duration.toLowerCase().replace(/s$/, "").replace(" ", "-");
    const fee = inr(fees.total);
    // "₹X total or ₹Y/sem" — the semester clause only where a semester fee is published.
    const feePart = fees.semester != null ? `${fee} total or ${perSem(fees.semester)}` : `${fee} total`;
    const title = course.seo?.title
      ? { absolute: course.seo.title }
      : pageTitle(
          `${short} Online ${deg} Fees ${YEAR}: ${fee} & Syllabus`,
          `${short} Online ${deg} Fees ${YEAR}: ${fee}`,
          `${short} Online ${deg} Fees ${YEAR}`
        );
    const description =
      course.seo?.description ||
      pageDescription(
        ...(fees.emiFrom != null
          ? [
              `${full} online ${deg} fees ${YEAR}: ${feePart}. ` +
                `${dur} UGC-DEB entitled${naac}. Syllabus, eligibility & EMI from ${perMonth(fees.emiFrom)}.`,
            ]
          : []),
        `${full} online ${deg} fees ${YEAR}: ${feePart}. ` +
          `${dur} UGC-DEB entitled${naac}. Syllabus, eligibility & admission.`,
        `${short} online ${deg} fees ${YEAR}: ${feePart}. ` +
          `${dur} UGC-DEB entitled${naac}. Syllabus, eligibility & admission.`,
        `${short} online ${deg} fees ${YEAR}: ${feePart}. ` +
          `UGC-DEB entitled. Syllabus & eligibility.`
      );
    return {
      title,
      description,
      alternates: { canonical: `/courses/${course.slug}` },
      openGraph: {
        type: "article",
        url: `/courses/${course.slug}`,
        title: title.absolute,
        description,
        images: [{ url: course.image.url, width: 1200, height: 630, alt: course.title }],
      },
      twitter: { card: "summary_large_image", title: title.absolute, description, images: [course.image.url] },
    };
  }

  return { title: "Course not found" };
}

export default async function CoursePage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const catalog = await getCatalog();
  const degree = await getDegree(id);
  const course = degree ? undefined : await getOffering(id);

  if (!degree && !course) notFound();

  // Aliases (and case variants) are alternate spellings — send them to the canonical URL.
  if (degree && id !== degree.slug) permanentRedirect(`/courses/${degree.slug}`);
  if (course && id !== course.slug) permanentRedirect(`/courses/${course.slug}`);

  return degree ? (
    <DegreeHub degree={degree} catalog={catalog} />
  ) : (
    <SingleCourse course={course!} catalog={catalog} />
  );
}

/* ══════════════════════════════════════════════════════════════
   View 1 — degree hub: one degree, every university offering it
   ══════════════════════════════════════════════════════════════ */
function DegreeHub({ degree, catalog }: { degree: Degree; catalog: Catalog }) {
  const offerings = degree.offerings;
  const showEmi = offerings.some((o) => o.fees.emiFrom != null);
  const hasCurriculum = degree.curriculumSemesters.length > 0 || degree.specializations.length > 0;
  const hasCareers = degree.careerRoles.length > 0;

  const sections = [
    { id: "universities", label: "Universities & fees" },
    ...(hasCurriculum ? [{ id: "curriculum", label: "Syllabus" }] : []),
    ...(hasCareers ? [{ id: "careers", label: "Careers" }] : []),
    ...(degree.eligibility ? [{ id: "eligibility", label: "Eligibility" }] : []),
    ...(degree.faqs.length ? [{ id: "faqs", label: "FAQs" }] : []),
  ];

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: `${degree.shortTitle} — fees, syllabus and universities`,
      description: degree.description,
      path: `/courses/${degree.slug}`,
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Courses", path: "/courses" },
      { name: degree.shortTitle, path: `/courses/${degree.slug}` },
    ]),
    courseSchema({
      name: degree.title,
      description: degree.fullDescription,
      url: `/courses/${degree.slug}`,
      providerName: catalog.settings.siteName,
      educationalLevel: degree.degreeType,
      duration: degree.duration,
      image: degree.image.url,
    }),
    itemListSchema(
      offerings.map((o) => ({
        name: `${degree.shortTitle} at ${o.university.name}`,
        url: `/universities/${o.university.slug}`,
      })),
      `Universities offering ${degree.shortTitle}`
    ),
    faqSchema(degree.faqs)
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
        <header className="border-b border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
            <Breadcrumb items={[
              { name: "Home", href: "/" },
              { name: "Courses", href: "/courses" },
              { name: degree.shortTitle },
            ]} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <div className="flex flex-wrap gap-2 mb-5">
                  <Badge tone="verify">UGC-DEB entitled</Badge>
                  <Badge>{degree.categoryLabel}</Badge>
                  <Badge>{degree.duration}</Badge>
                </div>

                <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                  {degree.title}
                </h1>
                {degree.tagline && (
                  <p className="mt-3 text-sm text-[color:var(--text-secondary)]">{degree.tagline}</p>
                )}
                {degree.fullDescription && (
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-[color:var(--text-secondary)]">
                    {degree.fullDescription}
                  </p>
                )}

                <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Stat k="Duration" v={degree.duration} />
                  <Stat k="Level" v={degree.degreeType} />
                  <Stat k="Universities" v={String(offerings.length)} />
                  <Stat k="Mode" v={degree.mode} />
                </dl>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="#enquire" className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                    Get free counselling
                  </a>
                  {/* Contact buttons are hidden for now — uncomment to restore.
                  <a
                    href={whatsappHref(catalog, `Hi, I'd like details about the ${degree.shortTitle} programme.`)}
                    target="_blank" rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
                  >
                    Ask on WhatsApp
                  </a>
                  */}
                </div>
              </div>

              <div id="enquire" className="lg:col-span-5 xl:col-span-4 scroll-mt-24">
                <EnquiryForm
                  source={`Degree hub — ${degree.shortTitle}`}
                  course={degree.shortTitle}
                  heading={`Enquire about ${degree.shortTitle}`}
                  subheading="Compare fees across universities. Free, no obligation."
                  submitLabel="Request a callback"
                />
              </div>
            </div>
          </div>
        </header>

        <SectionNav sections={sections} />

        {/* Universities offering this degree */}
        <section id="universities" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Universities offering {degree.shortTitle}
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Published fees, compared side by side.
            </p>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-[color:var(--border-subtle)]">
              <table className="w-full text-left text-sm border-collapse">
                <caption className="sr-only">{degree.shortTitle} fees by university</caption>
                <thead className="bg-[color:var(--surface-sunken)]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">University</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">NAAC</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Total fee</th>
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">Semester fee</th>
                    {showEmi && (
                      <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">EMI from</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {offerings.map((o) => (
                    <tr key={o.university.slug} className="border-t border-[color:var(--border-subtle)]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold">
                        <Link href={`/universities/${o.university.slug}`} className="text-brand-700 hover:text-brand-800 hover:underline">
                          {o.university.name}
                        </Link>
                      </th>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
                          {o.university.naacGrade}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-bold text-amber-700">{inr(o.fees.total)}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-[color:var(--text-secondary)]">{perSem(o.fees.semester)}</td>
                      {showEmi && (
                        <td className="px-4 py-3 whitespace-nowrap text-verify-700 font-semibold">{perMonth(o.fees.emiFrom)}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {offerings.map((o) => {
                return (
                  <article key={o.university.slug} className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 shadow-[var(--shadow-card)]">
                    <h3 className="text-base font-bold leading-snug">
                      <Link href={`/universities/${o.university.slug}`} className="hover:text-brand-700">
                        {o.university.name}
                      </Link>
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {o.approvals.slice(0, 4).map((a) => (
                        <span key={a} className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[10px] font-bold">
                          {a}
                        </span>
                      ))}
                    </div>
                    <ul className="mt-3 space-y-1 list-none p-0 m-0">
                      {o.highlights.slice(0, 3).map((h) => (
                        <li key={h} className="flex gap-2 text-[11px] text-[color:var(--text-secondary)]">
                          <span aria-hidden className="text-verify-700 shrink-0">✓</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-4 mt-4 border-t border-[color:var(--border-subtle)] flex items-end justify-between gap-3">
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-[color:var(--text-muted)]">Total fee</div>
                        <div className="text-base font-black text-amber-700">{inr(o.fees.total)}</div>
                      </div>
                      <Link
                        href={`/courses/${o.slug}`}
                        className="px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold transition whitespace-nowrap"
                      >
                        Syllabus
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Curriculum */}
        {hasCurriculum && (
        <section id="curriculum" className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {degree.shortTitle} syllabus
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Semester-by-semester structure. Exact subjects vary slightly by university.
            </p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
              {degree.curriculumSemesters.map((sem) => (
                <div key={sem.semester} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-5">
                  <h3 className="text-sm font-bold text-brand-700">{sem.semester}</h3>
                  <ul className="mt-3 space-y-1.5 list-none p-0 m-0">
                    {sem.subjects.map((s) => (
                      <li key={s} className="flex gap-2 text-xs text-[color:var(--text-secondary)]">
                        <span aria-hidden className="text-[color:var(--text-muted)] shrink-0">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {degree.specializations.length > 0 && (
              <div className="mt-10">
                <h3 className="text-lg font-bold">Specialisations</h3>
                <ul className="mt-4 flex flex-wrap gap-2 list-none p-0 m-0">
                  {degree.specializations.map((s) => (
                    <li key={s} className="px-3.5 py-2 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] text-xs font-semibold">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
        )}

        {/* Careers */}
        {hasCareers && (
        <section id="careers" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Careers after {degree.shortTitle}
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Typical roles this degree prepares you for.
              {degree.averageSalary ? ` Reported salary range: ${degree.averageSalary}.` : null}
            </p>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 list-none p-0 m-0">
              {degree.careerRoles.map((r) => (
                <li key={r} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-4 text-sm font-semibold">
                  {r}
                </li>
              ))}
            </ul>
          </div>
        </section>
        )}

        {/* Eligibility */}
        {degree.eligibility && (
        <section id="eligibility" className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Who can apply</h2>
            <p className="mt-4 text-base leading-relaxed text-[color:var(--text-secondary)]">
              {degree.eligibility}
            </p>
          </div>
        </section>
        )}

        {/* FAQs */}
        {degree.faqs.length > 0 && (
        <section id="faqs" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              {degree.shortTitle} — frequently asked questions
            </h2>
            <div className="mt-8">
              <FaqAccordion faqs={degree.faqs} />
            </div>
          </div>
        </section>
        )}
      </article>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
   View 2 — a single university's offering of a degree
   ══════════════════════════════════════════════════════════════ */
function SingleCourse({ course, catalog }: { course: Offering; catalog: Catalog }) {
  const uni = course.university;
  const degree = course.degree;
  const { fees } = course;

  // FAQs specific to THIS university's offering, built from its own published
  // fee, EMI, duration and accreditations. Previously this page rendered the
  // parent degree's generic FAQs, so all offering pages answered an
  // identical question set and emitted it as duplicate FAQPage schema.
  const faqs = offeringFaqs(course);

  const hasOverview = course.highlights.length > 0 || course.careerRoles.length > 0;
  const hasCurriculum = course.programStructure.length > 0;
  const hasEligibility = Boolean(course.eligibility) || uni.admissionProcess.length > 0;

  const sections = [
    ...(hasOverview ? [{ id: "overview", label: "Overview" }] : []),
    ...(hasCurriculum ? [{ id: "curriculum", label: "Syllabus" }] : []),
    { id: "fees", label: fees.emiFrom != null ? "Fees & EMI" : "Fees" },
    ...(hasEligibility ? [{ id: "eligibility", label: "Eligibility" }] : []),
    ...(faqs.length ? [{ id: "faqs", label: "FAQs" }] : []),
  ];

  const jsonLd = siteGraph(
    catalog.settings,
    webPageSchema({
      name: course.title,
      description: course.description,
      path: `/courses/${course.slug}`,
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Courses", path: "/courses" },
      { name: degree.shortTitle, path: `/courses/${degree.slug}` },
      { name: course.shortTitle, path: `/courses/${course.slug}` },
    ]),
    courseSchema({
      name: course.title,
      description: course.fullDescription,
      url: `/courses/${course.slug}`,
      providerName: uni.name,
      providerUrl: `/universities/${uni.slug}`,
      educationalLevel: degree.degreeType,
      duration: course.duration,
      image: course.image.url,
      feeInr: fees.total,
    }),
    uni.admissionProcess.length
      ? howToSchema({
          name: `How to apply for ${course.title}`,
          description: `Admission steps for ${course.title}.`,
          steps: uni.admissionProcess,
        })
      : null,
    faqSchema(faqs)
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="bg-[color:var(--surface-page)] text-[color:var(--text-primary)]">
        <header className="border-b border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
            <Breadcrumb items={[
              { name: "Home", href: "/" },
              { name: "Courses", href: "/courses" },
              { name: degree.shortTitle, href: `/courses/${degree.slug}` },
              { name: course.shortTitle },
            ]} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <div className="flex flex-wrap gap-2 mb-5">
                  <Badge tone="verify">UGC-DEB entitled</Badge>
                  {course.tag && <Badge>{course.tag}</Badge>}
                  <Badge>{course.duration}</Badge>
                </div>

                <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                  {course.title}
                </h1>
                <p className="mt-3 text-sm text-[color:var(--text-secondary)]">
                  Offered by{" "}
                  <Link href={`/universities/${uni.slug}`} className="text-brand-700 hover:underline font-semibold">
                    {uni.name}
                  </Link>
                </p>
                {course.fullDescription && (
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-[color:var(--text-secondary)]">
                    {course.fullDescription}
                  </p>
                )}

                <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Stat k="Total fee" v={inr(fees.total)} />
                  {fees.emiFrom != null ? (
                    <Stat k="EMI from" v={perMonth(fees.emiFrom)} />
                  ) : (
                    <Stat k="Per semester" v={perSem(fees.semester)} />
                  )}
                  <Stat k="Duration" v={course.duration} />
                  <Stat k="Level" v={degree.degreeType} />
                </dl>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="#enquire" className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                    Apply with free guidance
                  </a>
                  {/* Contact buttons are hidden for now — uncomment to restore.
                  <a
                    href={whatsappHref(catalog, `Hi, I'm interested in ${course.title}.`)}
                    target="_blank" rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
                  >
                    Ask on WhatsApp
                  </a>
                  */}
                </div>
              </div>

              <div id="enquire" className="lg:col-span-5 xl:col-span-4 scroll-mt-24">
                <EnquiryForm
                  source={`Course page — ${course.title}`}
                  university={uni.name}
                  course={course.title}
                  heading="Admission enquiry"
                  subheading={`Fees, documents and the current intake for ${course.shortTitle}.`}
                  submitLabel="Request a callback"
                />
              </div>
            </div>
          </div>
        </header>

        <SectionNav sections={sections} />

        {hasOverview && (
        <section id="overview" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
            {course.highlights.length > 0 && (
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Programme highlights</h2>
              <ul className="mt-6 space-y-3 list-none p-0 m-0">
                {course.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-3 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-4">
                    <span aria-hidden className="mt-0.5 shrink-0 w-6 h-6 rounded-full bg-verify-800 text-white grid place-items-center text-xs font-bold">✓</span>
                    <span className="text-sm leading-relaxed text-[color:var(--text-secondary)]">{h}</span>
                  </li>
                ))}
              </ul>
            </div>
            )}
            {course.careerRoles.length > 0 && (
            <div className="lg:col-span-5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Career roles</h2>
              <ul className="mt-6 flex flex-wrap gap-2 list-none p-0 m-0">
                {course.careerRoles.map((r) => (
                  <li key={r} className="px-3.5 py-2 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-xs font-semibold">
                    {r}
                  </li>
                ))}
              </ul>
            </div>
            )}
          </div>
        </section>
        )}

        {hasCurriculum && (
        <section id="curriculum" className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Syllabus</h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
              {course.programStructure.map((sem) => (
                <div key={sem.semester} className="rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-5">
                  <h3 className="text-sm font-bold text-brand-700">{sem.semester}</h3>
                  <ul className="mt-3 space-y-1.5 list-none p-0 m-0">
                    {sem.subjects.map((s) => (
                      <li key={s.name} className="flex justify-between gap-3 text-xs text-[color:var(--text-secondary)]">
                        <span>{s.name}</span>
                        {s.credits ? <span className="shrink-0 text-[color:var(--text-muted)]">{s.credits} cr</span> : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
        )}

        <section id="fees" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Fees &amp; payment options</h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[color:var(--border-subtle)]">
              <table className="w-full text-left text-sm border-collapse">
                <caption className="sr-only">{course.title} fee structure</caption>
                <tbody>
                  <FeeRow k="Registration fee" v={registrationLabel(fees.registration)} />
                  <FeeRow k="Full programme fee" v={inr(fees.total)} />
                  {fees.oneTime != null && <FeeRow k="One-time payment" v={inr(fees.oneTime)} />}
                  {fees.annual != null && <FeeRow k="Annual" v={perYear(fees.annual)} />}
                  {fees.semester != null && <FeeRow k="Per semester" v={perSem(fees.semester)} />}
                  <FeeRow k="Number of semesters" v={String(fees.semesters)} />
                  {fees.examPerSemester != null && (
                    <FeeRow k="Exam fee per semester" v={perSem(fees.examPerSemester)} />
                  )}
                  {fees.emiFrom != null && <FeeRow k="EMI from" v={perMonth(fees.emiFrom)} />}
                </tbody>
              </table>
            </div>
            {fees.note && (
              <p className="mt-3 text-xs text-[color:var(--text-muted)]">{fees.note}</p>
            )}

            {course.variants.length > 0 && (
              <>
                <h3 className="mt-10 text-lg font-bold">Other specialisations</h3>
                <div className="mt-4 overflow-x-auto rounded-2xl border border-[color:var(--border-subtle)]">
                  <table className="w-full text-left text-sm border-collapse">
                    <caption className="sr-only">{uni.name} — fees for other specialisations</caption>
                    <thead className="bg-[color:var(--surface-sunken)]">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">Specialisation</th>
                        <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap text-right">Total fee</th>
                        <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap text-right">Semester fee</th>
                      </tr>
                    </thead>
                    <tbody>
                      {course.variants.map((v) => (
                        <tr key={v.name} className="border-t border-[color:var(--border-subtle)]">
                          <th scope="row" className="px-4 py-3 text-left font-semibold">
                            {v.name}
                            {v.note && (
                              <span className="block text-[11px] font-normal text-[color:var(--text-muted)]">{v.note}</span>
                            )}
                          </th>
                          <td className="px-4 py-3 whitespace-nowrap text-right font-bold text-amber-700">{inr(v.total)}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-right text-[color:var(--text-secondary)]">{perSem(v.semester)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </section>

        {hasEligibility && (
        <section id="eligibility" className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Eligibility</h2>
            {course.eligibility && (
              <p className="mt-4 text-base leading-relaxed text-[color:var(--text-secondary)]">
                {course.eligibility}
              </p>
            )}

            {uni.admissionProcess.length > 0 && (
              <>
                <h3 className="mt-10 text-lg font-bold">Admission process</h3>
                <ol className="mt-4 space-y-3 list-none p-0 m-0">
                  {uni.admissionProcess.map((step, i) => (
                    <li key={step} className="flex gap-3 rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-page)] p-4">
                      <span aria-hidden className="shrink-0 text-lg font-black text-brand-600">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm leading-relaxed text-[color:var(--text-secondary)]">
                        {step.replace(/^step\s*\d+\s*[:.-]\s*/i, "")}
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        </section>
        )}

        {faqs.length ? (
          <section id="faqs" className="scroll-mt-20 py-14 sm:py-16">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {course.title} — frequently asked questions
              </h2>
              <div className="mt-8">
                {/* Same array drives the FAQPage schema above, so the markup can
                    never describe questions the page doesn't actually show. */}
                <FaqAccordion faqs={faqs} />
              </div>
              <p className="mt-8 text-sm text-[color:var(--text-secondary)]">
                Comparing options?{" "}
                <Link href={`/courses/${degree.slug}`} className="text-brand-700 font-semibold hover:underline">
                  See every university offering {degree.shortTitle}
                </Link>
                .
              </p>
            </div>
          </section>
        ) : null}
      </article>
    </>
  );
}

/* ── small shared pieces ─────────────────────────────────────── */

function Breadcrumb({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-2 text-xs text-[color:var(--text-muted)] list-none m-0 p-0">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2">
            {it.href ? (
              <Link href={it.href} className="hover:text-brand-600">{it.name}</Link>
            ) : (
              <span aria-current="page" className="text-[color:var(--text-secondary)]">{it.name}</span>
            )}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

function Badge({ children, tone }: { children: React.ReactNode; tone?: "verify" }) {
  return (
    <span
      className={
        tone === "verify"
          ? "px-2.5 py-1 rounded-full bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold"
          : "px-2.5 py-1 rounded-full bg-[color:var(--surface-sunken)] border border-[color:var(--border-subtle)] text-[11px] font-semibold text-[color:var(--text-secondary)]"
      }
    >
      {children}
    </span>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-sunken)] p-3">
      <dt className="text-[11px] uppercase tracking-wide text-[color:var(--text-muted)]">{k}</dt>
      <dd className={`mt-0.5 text-sm font-bold ${/fee|EMI/i.test(k) ? "text-amber-700" : ""}`}>{v}</dd>
    </div>
  );
}

function FeeRow({ k, v }: { k: string; v: string }) {
  return (
    <tr className="border-t border-[color:var(--border-subtle)] first:border-t-0">
      <th scope="row" className="px-4 py-3 text-left font-semibold">{k}</th>
      <td className="px-4 py-3 text-right font-bold text-amber-700">{v}</td>
    </tr>
  );
}
