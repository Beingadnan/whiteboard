import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";

import JsonLd from "../../components/JsonLd";
import EnquiryForm from "../../components/islands/EnquiryForm";
import FaqAccordion from "../../components/islands/FaqAccordion";
import SectionNav from "../../components/islands/SectionNav";
import {
  degreePrograms,
  getDegreeProgramBySlug,
  type CourseDetailItem,
  type DegreeProgram,
} from "../../../lib/coursesData";
import { everyCourse, getAnyCourseBySlugOrId } from "../../../lib/derivedCourses";
import { getUniversityBySlug } from "../../../lib/universitiesData";
import { offeringFaqs } from "../../../lib/offeringFaqs";
import { SITE_NAME, whatsappLink } from "../../../lib/site";
import {
  ADMISSION_YEAR as YEAR,
  degreeName,
  listJoin,
  pageDescription,
  pageTitle,
  searchName,
} from "../../../lib/seo";
import {
  breadcrumbSchema,
  courseSchema,
  faqSchema,
  howToSchema,
  itemListSchema,
  parseInr,
  siteGraph,
  webPageSchema,
} from "../../../lib/schema";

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
export function generateStaticParams(): Params[] {
  return [
    ...degreePrograms.map((d) => ({ id: d.slug })),
    ...everyCourse.map((c) => ({ id: c.slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { id } = await params;
  const degree = getDegreeProgramBySlug(id);
  const course = getAnyCourseBySlugOrId(id);

  if (degree) {
    const offerings = degree.universities;
    const cheapest = [...offerings].sort((a, b) => (parseInr(a.totalFee) ?? 0) - (parseInr(b.totalFee) ?? 0))[0];
    const names = offerings.map((o) => searchName(o.universitySlug, o.universityShortName));
    const dur = degree.duration.toLowerCase().replace(/s$/, "").replace(" ", "-");
    const title = pageTitle(
      `${degree.shortTitle} ${YEAR}: Fees, Syllabus & Top Universities`,
      `${degree.shortTitle} ${YEAR}: Fees & Top Universities`,
      `${degree.shortTitle} Fees ${YEAR}`
    );
    const description = pageDescription(
      `Compare ${degree.shortTitle} fees ${YEAR} at ${listJoin(names)}, from ${cheapest.totalFee} total. ` +
        `${dur} UGC-DEB entitled degree: syllabus, eligibility & careers.`,
      `Compare ${degree.shortTitle} fees ${YEAR} at ${listJoin(names)}, from ${cheapest.totalFee} total. ` +
        `Syllabus, eligibility & careers.`,
      `Compare ${degree.shortTitle} fees ${YEAR} at ${offerings.length} UGC-DEB entitled universities, ` +
        `from ${cheapest.totalFee} total. ${dur} programme: syllabus, eligibility, careers & free counselling.`,
      `Compare ${degree.shortTitle} fees ${YEAR} at ${offerings.length} UGC-DEB universities, from ` +
        `${cheapest.totalFee}. Syllabus, eligibility & careers.`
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
        images: [{ url: degree.image, width: 1200, height: 630, alt: degree.shortTitle }],
      },
      twitter: { card: "summary_large_image", title: title.absolute, description, images: [degree.image] },
    };
  }

  if (course) {
    const uni = getUniversityBySlug(course.universitySlug);
    const parent = getDegreeProgramBySlug(course.degreeSlug);
    const deg = COURSE_SEO_NAME[course.slug] ?? degreeName(parent?.shortTitle ?? course.shortTitle);
    const short = searchName(course.universitySlug, course.universityShortName);
    const full = (uni?.name ?? course.university).replace(/\s+Online$/i, "");
    const naac = uni?.naacGrade ? `, ${uni.naacGrade}` : "";
    const dur = course.duration.toLowerCase().replace(/s$/, "").replace(" ", "-");
    const title = pageTitle(
      `${short} Online ${deg} Fees ${YEAR}: ${course.fee} & Syllabus`,
      `${short} Online ${deg} Fees ${YEAR}: ${course.fee}`,
      `${short} Online ${deg} Fees ${YEAR}`
    );
    const description = pageDescription(
      `${full} online ${deg} fees ${YEAR}: ${course.fee} total or ${course.semesterFee}. ` +
        `${dur} UGC-DEB entitled${naac}. Syllabus, eligibility & EMI from ${course.emi}.`,
      `${full} online ${deg} fees ${YEAR}: ${course.fee} total or ${course.semesterFee}. ` +
        `${dur} UGC-DEB entitled${naac}. Syllabus, eligibility & admission.`,
      `${short} online ${deg} fees ${YEAR}: ${course.fee} total or ${course.semesterFee}. ` +
        `${dur} UGC-DEB entitled${naac}. Syllabus, eligibility & admission.`,
      `${short} online ${deg} fees ${YEAR}: ${course.fee} total or ${course.semesterFee}. ` +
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
        images: [{ url: course.image, width: 1200, height: 630, alt: course.title }],
      },
      twitter: { card: "summary_large_image", title: title.absolute, description, images: [course.image] },
    };
  }

  return { title: "Course not found" };
}

export default async function CoursePage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const degree = getDegreeProgramBySlug(id);
  const course = getAnyCourseBySlugOrId(id);

  if (!degree && !course) notFound();

  // Aliases and numeric ids are alternate spellings — send them to the canonical URL.
  if (degree && id !== degree.slug) permanentRedirect(`/courses/${degree.slug}`);
  if (!degree && course && id !== course.slug) permanentRedirect(`/courses/${course.slug}`);

  return degree ? <DegreeHub degree={degree} /> : <SingleCourse course={course!} />;
}

/* ══════════════════════════════════════════════════════════════
   View 1 — degree hub: one degree, every university offering it
   ══════════════════════════════════════════════════════════════ */
function DegreeHub({ degree }: { degree: DegreeProgram }) {
  const sections = [
    { id: "universities", label: "Universities & fees" },
    { id: "curriculum", label: "Syllabus" },
    { id: "careers", label: "Careers" },
    { id: "eligibility", label: "Eligibility" },
    { id: "faqs", label: "FAQs" },
  ];

  const jsonLd = siteGraph(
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
      providerName: SITE_NAME,
      educationalLevel: degree.degreeType,
      duration: degree.duration,
      image: degree.image,
    }),
    itemListSchema(
      degree.universities.map((u) => ({
        name: `${degree.shortTitle} at ${u.university}`,
        url: `/universities/${u.universitySlug}`,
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
                <p className="mt-3 text-sm text-[color:var(--text-secondary)]">{degree.tagline}</p>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[color:var(--text-secondary)]">
                  {degree.fullDescription}
                </p>

                <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Stat k="Duration" v={degree.duration} />
                  <Stat k="Level" v={degree.degreeType} />
                  <Stat k="Universities" v={String(degree.universities.length)} />
                  <Stat k="Mode" v="100% Online" />
                </dl>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="#enquire" className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                    Get free counselling
                  </a>
                  <a
                    href={whatsappLink(`Hi, I'd like details about the ${degree.shortTitle} programme.`)}
                    target="_blank" rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
                  >
                    Ask on WhatsApp
                  </a>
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
                    <th scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">EMI from</th>
                  </tr>
                </thead>
                <tbody>
                  {degree.universities.map((u) => (
                    <tr key={u.universitySlug} className="border-t border-[color:var(--border-subtle)]">
                      <th scope="row" className="px-4 py-3 text-left font-semibold">
                        <Link href={`/universities/${u.universitySlug}`} className="text-brand-700 hover:text-brand-800 hover:underline">
                          {u.university}
                        </Link>
                      </th>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[11px] font-bold">
                          {u.naacGrade}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-bold text-amber-700">{u.totalFee}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-[color:var(--text-secondary)]">{u.semesterFee}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-verify-700 font-semibold">{u.emiStarts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {degree.universities.map((u) => {
                // Link to the individual course page only when it genuinely exists.
                const real = everyCourse.find((c) => c.slug === u.courseSlug);
                const uni = getUniversityBySlug(u.universitySlug);
                return (
                  <article key={u.universitySlug} className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] p-5 shadow-[var(--shadow-card)]">
                    <h3 className="text-base font-bold leading-snug">
                      <Link href={`/universities/${u.universitySlug}`} className="hover:text-brand-700">
                        {u.university}
                      </Link>
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {u.approvals.slice(0, 4).map((a) => (
                        <span key={a} className="px-2 py-0.5 rounded bg-verify-50 text-verify-800 border border-verify-200 text-[10px] font-bold">
                          {a}
                        </span>
                      ))}
                    </div>
                    <ul className="mt-3 space-y-1 list-none p-0 m-0">
                      {u.highlights.slice(0, 3).map((h) => (
                        <li key={h} className="flex gap-2 text-[11px] text-[color:var(--text-secondary)]">
                          <span aria-hidden className="text-verify-700 shrink-0">✓</span>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-4 mt-4 border-t border-[color:var(--border-subtle)] flex items-end justify-between gap-3">
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-[color:var(--text-muted)]">Total fee</div>
                        <div className="text-base font-black text-amber-700">{u.totalFee}</div>
                      </div>
                      <Link
                        href={real ? `/courses/${real.slug}` : `/universities/${u.universitySlug}`}
                        className="px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold transition whitespace-nowrap"
                      >
                        {real ? "Syllabus" : `View ${uni?.shortName ?? "university"}`}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Curriculum */}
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

        {/* Careers */}
        <section id="careers" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Careers after {degree.shortTitle}
            </h2>
            <p className="mt-2 text-sm text-[color:var(--text-secondary)]">
              Typical roles this degree prepares you for. Reported salary range: {degree.averageSalary}.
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

        {/* Eligibility */}
        <section id="eligibility" className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Who can apply</h2>
            <p className="mt-4 text-base leading-relaxed text-[color:var(--text-secondary)]">
              {degree.eligibility}
            </p>
          </div>
        </section>

        {/* FAQs */}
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
      </article>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
   View 2 — a single university's offering of a degree
   ══════════════════════════════════════════════════════════════ */
function SingleCourse({ course }: { course: CourseDetailItem }) {
  const uni = getUniversityBySlug(course.universitySlug);
  const degree = getDegreeProgramBySlug(course.degreeSlug);

  // FAQs specific to THIS university's offering, built from its own published
  // fee, EMI, duration and accreditations. Previously this page rendered the
  // parent degree's generic FAQs, so all ~25 offering pages answered an
  // identical question set and emitted it as duplicate FAQPage schema.
  const faqs = offeringFaqs(course, uni);

  const sections = [
    { id: "overview", label: "Overview" },
    { id: "curriculum", label: "Syllabus" },
    { id: "fees", label: "Fees & EMI" },
    { id: "eligibility", label: "Eligibility" },
    ...(faqs.length ? [{ id: "faqs", label: "FAQs" }] : []),
  ];

  const jsonLd = siteGraph(
    webPageSchema({
      name: course.title,
      description: course.description,
      path: `/courses/${course.slug}`,
    }),
    breadcrumbSchema([
      { name: "Home", path: "/" },
      { name: "Courses", path: "/courses" },
      ...(degree ? [{ name: degree.shortTitle, path: `/courses/${degree.slug}` }] : []),
      { name: course.shortTitle, path: `/courses/${course.slug}` },
    ]),
    courseSchema({
      name: course.title,
      description: course.fullDescription,
      url: `/courses/${course.slug}`,
      providerName: course.university,
      providerUrl: `/universities/${course.universitySlug}`,
      educationalLevel: course.level,
      duration: course.duration,
      image: course.image,
      feeInr: parseInr(course.fee),
    }),
    uni?.admissionProcess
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
              ...(degree ? [{ name: degree.shortTitle, href: `/courses/${degree.slug}` }] : []),
              { name: course.shortTitle },
            ]} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 xl:col-span-8">
                <div className="flex flex-wrap gap-2 mb-5">
                  <Badge tone="verify">UGC-DEB entitled</Badge>
                  <Badge>{course.tag}</Badge>
                  <Badge>{course.duration}</Badge>
                </div>

                <h1 className="text-display-sm font-extrabold tracking-tight leading-tight">
                  {course.title}
                </h1>
                <p className="mt-3 text-sm text-[color:var(--text-secondary)]">
                  Offered by{" "}
                  <Link href={`/universities/${course.universitySlug}`} className="text-brand-700 hover:underline font-semibold">
                    {course.university}
                  </Link>
                </p>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-[color:var(--text-secondary)]">
                  {course.fullDescription}
                </p>

                <dl className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <Stat k="Total fee" v={course.fee} />
                  <Stat k="EMI from" v={course.emi} />
                  <Stat k="Duration" v={course.duration} />
                  <Stat k="Level" v={course.level} />
                </dl>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a href="#enquire" className="px-5 py-3 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold shadow-[var(--shadow-card)] transition">
                    Apply with free guidance
                  </a>
                  <a
                    href={whatsappLink(`Hi, I'm interested in ${course.title}.`)}
                    target="_blank" rel="noopener noreferrer"
                    className="px-5 py-3 rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] text-sm font-semibold hover:border-brand-500 transition"
                  >
                    Ask on WhatsApp
                  </a>
                </div>
              </div>

              <div id="enquire" className="lg:col-span-5 xl:col-span-4 scroll-mt-24">
                <EnquiryForm
                  source={`Course page — ${course.title}`}
                  university={course.university}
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

        <section id="overview" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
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
          </div>
        </section>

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

        <section id="fees" className="scroll-mt-20 py-14 sm:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Fees &amp; payment options</h2>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[color:var(--border-subtle)]">
              <table className="w-full text-left text-sm border-collapse">
                <caption className="sr-only">{course.title} fee structure</caption>
                <tbody>
                  <FeeRow k="Admission fee" v={course.feeStructure.admissionFee} />
                  <FeeRow k="Full programme fee" v={course.feeStructure.fullFee.prime} />
                  {course.feeStructure.annualFee?.prime && (
                    <FeeRow k="Annual" v={course.feeStructure.annualFee.prime} />
                  )}
                  <FeeRow k="Per semester" v={course.feeStructure.semesterFee.prime} />
                  <FeeRow k="Number of semesters" v={String(course.feeStructure.semesters)} />
                  <FeeRow k="EMI from" v={course.emi} />
                </tbody>
              </table>
            </div>
            {course.feeStructure.note && (
              <p className="mt-3 text-xs text-[color:var(--text-muted)]">{course.feeStructure.note}</p>
            )}
          </div>
        </section>

        <section id="eligibility" className="scroll-mt-20 py-14 sm:py-16 bg-[color:var(--surface-raised)] border-y border-[color:var(--border-subtle)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Eligibility</h2>
            <p className="mt-4 text-base leading-relaxed text-[color:var(--text-secondary)]">
              {course.eligibility}
            </p>

            {uni?.admissionProcess && (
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
              {degree ? (
                <p className="mt-8 text-sm text-[color:var(--text-secondary)]">
                  Comparing options?{" "}
                  <Link href={`/courses/${degree.slug}`} className="text-brand-700 font-semibold hover:underline">
                    See every university offering {degree.shortTitle}
                  </Link>
                  .
                </p>
              ) : null}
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
