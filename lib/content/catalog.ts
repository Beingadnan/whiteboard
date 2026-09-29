import { cache } from "react";

import { perSem } from "./format";
import { CATALOG_QUERY } from "./queries";
import { query } from "./source";
import type {
  Catalog,
  City,
  Degree,
  Img,
  Offering,
  RawDegree,
  RawOffering,
  RawUniversity,
  SiteSettings,
} from "./types";

interface RawCatalog {
  settings: Partial<SiteSettings> | null;
  universities: RawUniversity[];
  degrees: RawDegree[];
  offerings: RawOffering[];
  cities: City[];
}

const PLACEHOLDER_IMAGE: Img = { url: "/SMLogo.png", alt: "" };

const arr = <T,>(v: T[] | undefined | null): T[] => (Array.isArray(v) ? v : []);
const img = (v: Img | undefined | null, fallback: Img): Img => (v?.url ? v : fallback);

function settingsOf(raw: Partial<SiteSettings> | null): SiteSettings {
  const phone = raw?.phone ?? "";
  return {
    siteName: raw?.siteName ?? "SuccessMentorix",
    tagline: raw?.tagline,
    foundingYear: raw?.foundingYear,
    phone,
    whatsapp: raw?.whatsapp || phone.replace(/^\+/, ""),
    email: raw?.email ?? "",
    address: raw?.address ?? {},
    otherOffices: arr(raw?.otherOffices),
    hours: {
      days: arr(raw?.hours?.days),
      opens: raw?.hours?.opens ?? "",
      closes: raw?.hours?.closes ?? "",
    },
    claims: raw?.claims ?? {},
  };
}

/** Resolve references, apply fallbacks and derive computed values. */
export function buildCatalog(raw: RawCatalog): Catalog {
  const universities = raw.universities.map((u) => ({
    ...u,
    id: u._id,
    searchName: u.searchName || u.shortName,
    description: u.description ?? "",
    fullDescription: u.fullDescription ?? u.description ?? "",
    location: u.location ?? "",
    established: u.established ?? "",
    students: u.students ?? "",
    image: img(u.image, PLACEHOLDER_IMAGE),
    ugcApproved: u.ugcApproved ?? true,
    accreditations: arr(u.accreditations),
    extraFeeRows: arr(u.extraFeeRows),
    keyFeatures: arr(u.keyFeatures),
    keyHighlights: arr(u.keyHighlights),
    benefits: arr(u.benefits),
    programBenefits: arr(u.programBenefits),
    placementPartners: arr(u.placementPartners),
    admissionProcess: arr(u.admissionProcess),
    faqs: arr(u.faqs),
    offerings: [] as Offering[],
    startingSemesterFee: null as number | null,
    startingFee: "",
  }));

  const degrees: Degree[] = raw.degrees.map((d) => ({
    ...d,
    id: d._id,
    aliases: arr(d.aliases),
    categoryLabel: d.categoryLabel ?? "",
    duration: d.duration ?? "",
    mode: d.mode ?? "100% Online",
    tagline: d.tagline ?? "",
    description: d.description ?? "",
    fullDescription: d.fullDescription ?? d.description ?? "",
    image: img(d.image, PLACEHOLDER_IMAGE),
    curriculumSemesters: arr(d.curriculumSemesters).map((s) => ({
      semester: s.semester,
      subjects: arr(s.subjects).map((x) => x.name),
    })),
    specializations: arr(d.specializations),
    averageSalary: d.averageSalary ?? "",
    careerRoles: arr(d.careerRoles),
    eligibility: d.eligibility ?? "",
    faqs: arr(d.faqs),
    offerings: [],
  }));

  const uniById = new Map(universities.map((u) => [u.id, u]));
  const degById = new Map(degrees.map((d) => [d.id, d]));

  const offerings: Offering[] = [];
  for (const o of raw.offerings) {
    const university = uniById.get(o.universityId);
    const degree = degById.get(o.degreeId);
    // A programme pointing at a deleted/unpublished university or degree has no page.
    if (!university || !degree || !o.fees?.total) continue;

    const offering: Offering = {
      id: o._id,
      slug: o.slug,
      title: o.title,
      shortTitle: o.shortTitle || `${degree.shortTitle} (${university.shortName})`,
      feeLabel: o.feeLabel || degree.shortTitle.replace(/^online\s+/i, ""),
      fees: o.fees,
      variants: arr(o.variants),
      duration: o.duration || degree.duration,
      mode: o.mode || "100% Online",
      tag: o.tag || university.naacGrade,
      rating: o.rating,
      reviewsCount: o.reviewsCount,
      students: o.students ?? "",
      image: img(o.image, degree.image.url !== PLACEHOLDER_IMAGE.url ? degree.image : university.image),
      approvals: arr(o.approvals),
      description: o.description ?? "",
      fullDescription: o.fullDescription || degree.fullDescription,
      highlights: arr(o.highlights),
      specializations: arr(o.specializations),
      careerRoles: arr(o.careerRoles).length ? arr(o.careerRoles) : degree.careerRoles,
      programStructure: arr(o.programStructure).length
        ? arr(o.programStructure).map((s) => ({ semester: s.semester, subjects: arr(s.subjects) }))
        : degree.curriculumSemesters.map((s) => ({
            semester: s.semester,
            subjects: s.subjects.map((name) => ({ name })),
          })),
      eligibility: o.eligibility || degree.eligibility,
      seo: o.seo,
      university,
      degree,
    };
    offerings.push(offering);
    university.offerings.push(offering);
    degree.offerings.push(offering);
  }

  const uniOrder = new Map(universities.map((u, i) => [u.id, i]));
  const degOrder = new Map(degrees.map((d, i) => [d.id, i]));
  for (const u of universities) {
    u.offerings.sort((a, b) => degOrder.get(a.degree.id)! - degOrder.get(b.degree.id)!);
    const sems = u.offerings.map((o) => o.fees.semester).filter((n): n is number => typeof n === "number");
    u.startingSemesterFee = sems.length ? Math.min(...sems) : null;
    u.startingFee = perSem(u.startingSemesterFee);
  }
  for (const d of degrees) {
    d.offerings.sort((a, b) => uniOrder.get(a.university.id)! - uniOrder.get(b.university.id)!);
  }
  offerings.sort(
    (a, b) =>
      degOrder.get(a.degree.id)! - degOrder.get(b.degree.id)! ||
      uniOrder.get(a.university.id)! - uniOrder.get(b.university.id)!
  );

  return {
    settings: settingsOf(raw.settings),
    universities,
    degrees,
    offerings,
    cities: arr(raw.cities),
  };
}

/** One fetch per request/build step; every page and component shares it. */
export const getCatalog = cache(async (): Promise<Catalog> => buildCatalog(await query<RawCatalog>(CATALOG_QUERY)));
