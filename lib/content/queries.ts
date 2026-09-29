/** GROQ. Kept in one place so the seed snapshot and Sanity answer identically. */

const IMAGE = `{
  "url": asset->url,
  alt,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height
}`;

export const CATALOG_QUERY = `{
  "settings": *[_id == "siteSettings"][0]{
    siteName, tagline, foundingYear, phone, whatsapp, email, address, otherOffices, hours, claims
  },
  "universities": *[_type == "university"] | order(order asc, name asc){
    _id, "slug": slug.current, name, shortName, searchName, order, tagline, description,
    fullDescription, location, established, students, "image": image${IMAGE}, naacGrade,
    ugcApproved, highlightPill, rating, reviewsCount, accreditations, extraFeeRows, feeNote,
    keyFeatures, keyHighlights, benefits, programBenefits, placementPartners,
    admissionProcess, faqs, seo
  },
  "degrees": *[_type == "degree"] | order(order asc, shortTitle asc){
    _id, "slug": slug.current, aliases, order, title, shortTitle, degreeType, category,
    categoryLabel, duration, mode, tagline, description, fullDescription,
    "image": image${IMAGE}, curriculumSemesters, specializations, averageSalary,
    careerRoles, eligibility, faqs, seo
  },
  "offerings": *[_type == "offering" && defined(university._ref) && defined(degree._ref)]{
    _id, "slug": slug.current, "universityId": university._ref, "degreeId": degree._ref,
    title, shortTitle, feeLabel, fees, variants, duration, mode, tag, rating, reviewsCount,
    students, "image": image${IMAGE}, approvals, description, fullDescription, highlights,
    specializations, careerRoles, programStructure, eligibility, seo
  },
  "cities": *[_type == "city"] | order(order asc, name asc){
    "slug": slug.current, name, region, intro, faqs, seo
  }
}`;

export const DOC_BY_ID_QUERY = `*[_id == $id][0]`;
