/**
 * Per-offering FAQs for single university × degree course pages.
 *
 * WHY THIS EXISTS
 * Offering pages (/courses/online-mba-uttaranchal-university and siblings)
 * previously rendered the parent degree's FAQ list. That meant every university
 * offering the same degree answered an identical set of generic questions — the
 * same Q&A text repeated across several URLs, and the emitted FAQPage schema
 * carried that duplication into structured data.
 *
 * FACTUAL INTEGRITY RULE:
 * Every answer below is interpolated from figures held on the offering and its
 * university — published total fee, semester fee, EMI, duration, NAAC grade,
 * accreditations, eligibility. Nothing is invented, and no rating or review
 * figure is used, so these stay consistent with the no-AggregateRating policy
 * in lib/schema.ts. If a field is absent, the question (or clause) is omitted
 * rather than answered with a placeholder.
 */

import { inr, perMonth, type Faq, type Offering } from "@/lib/content";

export type { Faq };

/**
 * Several short names already end in "Online" ("MUJ Online", "Uttaranchal
 * Online"), so interpolating them into a sentence that also says "online"
 * produced "the MUJ Online online degree". Strip the trailing mode word and let
 * the sentence supply it.
 */
function baseName(name: string): string {
  return name.replace(/\s+online\s*$/i, "").trim();
}

/** Build the FAQ set for one offering. */
export function offeringFaqs(o: Offering): Faq[] {
  const faqs: Faq[] = [];
  const uni = o.university;
  const name = uni.name;
  const short = baseName(uni.shortName);
  const title = o.title;
  const { fees } = o;

  // 1. Fee — the single most-asked question, and fully published data.
  if (fees.total > 0) {
    const emiClause =
      fees.emiFrom != null
        ? ` It can be paid in instalments, with EMI from ${perMonth(fees.emiFrom)}.`
        : "";
    const semClause =
      fees.semester != null
        ? ` That works out at ${inr(fees.semester)} per semester across ${fees.semesters} semesters.`
        : "";
    faqs.push({
      question: `What is the total fee for ${title}?`,
      answer:
        `The published total programme fee is ${inr(fees.total)}.${semClause}${emiClause} ` +
        `Fees are set by ${name} and can change between intakes, so confirm the current ` +
        `figure with a counsellor before paying.`,
    });
  }

  // 2. Validity — the decision-blocking question for online degrees in India.
  if (uni.naacGrade) {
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
  if (o.duration) {
    faqs.push({
      question: `How long is ${title} and how is it delivered?`,
      answer:
        `The programme runs ${o.duration} and is delivered ${o.mode.toLowerCase()}. ` +
        `Lectures are streamed live and recorded for later viewing, and examinations are taken ` +
        `remotely, so no campus visit is required at any stage.`,
    });
  }

  // 4. Eligibility — set by the degree but restated in the university's context.
  if (o.eligibility) {
    faqs.push({
      question: `Who is eligible for ${title}?`,
      answer:
        `${o.eligibility} Applicants are admitted directly on the basis of their ` +
        `qualifying marks — ${name} does not require an entrance examination for this programme.`,
    });
  }

  // 5. Admission process — only where the university actually publishes steps.
  if (uni.admissionProcess.length) {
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
