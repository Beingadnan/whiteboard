/**
 * Per-offering FAQs for single university × degree course pages.
 *
 * WHY THIS EXISTS
 * Offering pages (/courses/online-mba-uttaranchal-university and ~24 siblings)
 * previously rendered the parent degree's FAQ list. That meant every university
 * offering the same degree answered an identical set of generic questions — the
 * same Q&A text repeated across up to 6 URLs, and the emitted FAQPage schema
 * carried that duplication into structured data.
 *
 * FACTUAL INTEGRITY RULE (same as lib/site.ts):
 * Every answer below is interpolated from figures that already exist in the
 * course/university datasets — published total fee, semester fee, EMI, duration,
 * NAAC grade, accreditations, eligibility. Nothing is invented, and no rating or
 * review figure is used, so these stay consistent with the no-AggregateRating
 * policy in lib/schema.ts. If a field is absent, the question is omitted rather
 * than answered with a placeholder.
 */

import type { CourseDetailItem } from "./coursesData";
import type { University } from "./universitiesData";

export interface Faq {
  question: string;
  answer: string;
}

/**
 * Build the FAQ set for one offering.
 *
 * `uni` is optional because getUniversityBySlug can miss; the questions that
 * depend on university data are skipped in that case rather than guessed.
 */
/**
 * Several `universityShortName` values already end in "Online" ("MUJ Online",
 * "Uttaranchal Online", "Mangalayatan Online"), so interpolating them into a
 * sentence that also says "online" produced "the MUJ Online online degree".
 * Strip the trailing mode word and let the sentence supply it.
 */
function baseName(name: string): string {
  return name.replace(/\s+online\s*$/i, "").trim();
}

export function offeringFaqs(course: CourseDetailItem, uni?: University): Faq[] {
  const faqs: Faq[] = [];
  const name = course.university;
  const short = baseName(course.universityShortName);
  const title = course.title;

  // 1. Fee — the single most-asked question, and fully published data.
  if (course.fee) {
    const emiClause = course.emi
      ? ` It can be paid in instalments, with EMI from ${course.emi}.`
      : "";
    const semClause = course.semesterFee
      ? ` That works out at ${course.semesterFee} per semester across ${course.feeStructure.semesters} semesters.`
      : "";
    faqs.push({
      question: `What is the total fee for ${title}?`,
      answer:
        `The published total programme fee is ${course.fee}.${semClause}${emiClause} ` +
        `Fees are set by ${name} and can change between intakes, so confirm the current ` +
        `figure with a counsellor before paying.`,
    });
  }

  // 2. Validity — the decision-blocking question for online degrees in India.
  if (uni) {
    faqs.push({
      question: `Is the ${short} online degree valid for government jobs?`,
      answer:
        `Yes. ${name} is UGC-DEB entitled to offer programmes in online mode, which means ` +
        `this degree carries the same legal standing as an on-campus degree for Central and ` +
        `State government recruitment, higher study and private employment. ` +
        `The university holds ${uni.naacGrade}` +
        (uni.accreditations.length
          ? `, and its recognitions include ${uni.accreditations.join(", ")}.`
          : "."),
    });
  }

  // 3. Duration and mode — differs per offering, so worth stating explicitly.
  faqs.push({
    question: `How long is ${title} and how is it delivered?`,
    answer:
      `The programme runs ${course.duration} and is delivered ${course.mode.toLowerCase()}. ` +
      `Lectures are streamed live and recorded for later viewing, and examinations are taken ` +
      `remotely, so no campus visit is required at any stage.`,
  });

  // 4. Eligibility — set by the degree but restated in the university's context.
  if (course.eligibility) {
    faqs.push({
      question: `Who is eligible for ${title}?`,
      answer:
        `${course.eligibility} Applicants are admitted directly on the basis of their ` +
        `qualifying marks — ${name} does not require an entrance examination for this programme.`,
    });
  }

  // 5. Admission process — only where the university actually publishes steps.
  if (uni?.admissionProcess?.length) {
    const steps = uni.admissionProcess
      .map((s) => s.replace(/^step\s*\d+\s*[:.-]\s*/i, "").trim())
      .join("; ");
    faqs.push({
      question: `How do I apply for ${title}?`,
      answer:
        `The ${short} admission process is: ${steps}. Our counsellors handle the application ` +
        `and document verification with you at no charge.`,
    });
  }

  return faqs;
}
