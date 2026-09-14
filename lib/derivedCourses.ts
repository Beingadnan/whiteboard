/**
 * Course pages derived from offering data that already exists.
 *
 * `degreePrograms[].universities[]` declared 33 degree × university offerings,
 * but `allCourses` only contained 25 detail pages. The degree hub pages linked
 * to all 33 via `courseSlug`, so eight links resolved to "Course Not Found":
 *
 *   online-mca-mit-university            online-bcom-mangalayatan-university
 *   online-bba-mangalayatan-university   online-mcom-mangalayatan-university
 *   online-bcom-sikkim-manipal-university  online-ba-sikkim-manipal-university
 *   online-ma-manipal-university-jaipur    online-ma-sikkim-manipal-university
 *
 * Rather than delete the links or hand-write eight near-duplicate records, these
 * are built from the offering entry (real fee, EMI, approvals, highlights,
 * image) plus the parent degree (curriculum, career roles, eligibility). Every
 * value below traces back to data already in coursesData.ts — nothing invented.
 */

import {
  allCourses,
  degreePrograms,
  type CourseDetailItem,
  type DegreeProgram,
  type UniversityCourseOffering,
} from "./coursesData";

/** Offerings that have no hand-written page in `allCourses`. */
function findGaps(): { degree: DegreeProgram; offering: UniversityCourseOffering }[] {
  const existing = new Set(allCourses.map((c) => `${c.degreeSlug}|${c.universitySlug}`));
  const gaps: { degree: DegreeProgram; offering: UniversityCourseOffering }[] = [];
  for (const degree of degreePrograms) {
    for (const offering of degree.universities) {
      if (!existing.has(`${degree.slug}|${offering.universitySlug}`)) {
        gaps.push({ degree, offering });
      }
    }
  }
  return gaps;
}

/** "₹36,250/sem" -> 36250 */
function toNumber(fee: string): number {
  const digits = fee.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

function semesterCount(duration: string): number {
  const years = parseFloat(duration) || 2;
  return Math.round(years * 2);
}

function buildDerived(
  degree: DegreeProgram,
  offering: UniversityCourseOffering,
  id: number
): CourseDetailItem {
  const semesters = semesterCount(offering.duration);
  const total = toNumber(offering.totalFee);

  return {
    id,
    slug: offering.courseSlug,
    title: offering.courseTitle,
    shortTitle: `${degree.shortTitle} — ${offering.universityShortName}`,
    category: degree.category,
    categoryLabel: degree.categoryLabel,
    degreeSlug: degree.slug,
    university: offering.university,
    universitySlug: offering.universitySlug,
    universityShortName: offering.universityShortName,
    duration: offering.duration,
    level: degree.degreeType,
    mode: offering.mode,
    description: `${degree.shortTitle} at ${offering.university} — ${offering.duration}, ${offering.mode}, total fee ${offering.totalFee}.`,
    fullDescription: degree.fullDescription,
    highlights: offering.highlights,
    careerRoles: degree.careerRoles,
    rating: offering.rating,
    reviewsCount: offering.reviewsCount,
    students: "—",
    fee: offering.totalFee,
    semesterFee: offering.semesterFee,
    emi: offering.emiStarts,
    image: offering.image,
    tag: offering.naacGrade,
    // Reuse the degree's semester structure; subject lists are set by the
    // degree, not the university.
    programStructure: degree.curriculumSemesters.map((s) => ({
      semester: s.semester,
      subjects: s.subjects.map((name) => ({ name })),
    })),
    eligibility: degree.eligibility,
    feeStructure: {
      admissionFee: "—",
      fullFee: { prime: offering.totalFee },
      semesterFee: { prime: offering.semesterFee },
      semesters,
      note:
        total > 0
          ? `Total programme fee ${offering.totalFee} across ${semesters} semesters. EMI from ${offering.emiStarts}. Confirm current figures with a counsellor before paying.`
          : undefined,
    },
  };
}

const gaps = findGaps();
const startId = Math.max(0, ...allCourses.map((c) => c.id)) + 1;

export const derivedCourses: CourseDetailItem[] = gaps.map((g, i) =>
  buildDerived(g.degree, g.offering, startId + i)
);

/** Hand-written pages plus the derived ones. */
export const everyCourse: CourseDetailItem[] = [...allCourses, ...derivedCourses];

export function getAnyCourseBySlugOrId(idOrSlug: string): CourseDetailItem | undefined {
  const clean = (idOrSlug || "").toLowerCase().trim();
  const numId = parseInt(clean, 10);
  return everyCourse.find(
    (c) => c.slug === clean || (!Number.isNaN(numId) && c.id === numId)
  );
}
