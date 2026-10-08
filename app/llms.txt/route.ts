import { NextResponse } from "next/server";

// import { formatPhone, officeLine, offices } from "@/lib/content";
import { getCatalog, getComparisonPairs, inr, perMonth } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

/**
 * /llms.txt — a plain-text map of the site for LLM crawlers and answer engines.
 *
 * Generated from the same data the pages render, so it can never drift from
 * what's actually published. Deliberately states what is verifiable (published
 * fees, accreditations, real contact details) and omits the marketing figures
 * we do not emit as structured data either.
 */
export const dynamic = "force-static";

export async function GET() {
  const catalog = await getCatalog();
  const { settings, universities, degrees: degreePrograms, offerings: everyCourse, cities } = catalog;
  const comparisonPairs = await getComparisonPairs();
  const SITE_NAME = settings.siteName;
  const hours = settings.hours;
  const L: string[] = [];

  L.push(`# ${SITE_NAME}`);
  L.push("");
  L.push(
    `> Free admission counselling for UGC-DEB entitled online and distance degree ` +
      `programmes in India. ${SITE_NAME} compares published fees, accreditation and ` +
      `eligibility across ${universities.length} universities and ${degreePrograms.length} degrees. ` +
      `Students are never charged; the service is paid for by the universities on enrolment.`
  );
  L.push("");

  L.push("## About");
  L.push("");
  L.push(`- Name: ${SITE_NAME}`);
  L.push(`- Website: ${SITE_URL}`);
  if (settings.foundingYear) L.push(`- Founded: ${settings.foundingYear}`);
  // Contact details and addresses are hidden for now — uncomment to restore.
  // L.push(`- Email: ${settings.email}`);
  // L.push(`- Phone: ${formatPhone(settings.phone)}`);
  // for (const o of offices(catalog)) {
  //   L.push(`- ${o.label ?? "Office"}: ${officeLine(o)}, India`);
  // }
  if (hours.days.length) {
    L.push(
      `- Counselling hours: ${hours.days[0]}–${hours.days[hours.days.length - 1]}, ${hours.opens}–${hours.closes} IST`
    );
  }
  L.push("- Cost to students: free");
  L.push("");

  L.push("## What an online degree is worth in India");
  L.push("");
  L.push(
    "- A degree awarded through online mode by a UGC-DEB entitled university has the same " +
      "standing as an on-campus degree for government recruitment, higher study and private employment."
  );
  L.push(
    "- The credential that matters is UGC-DEB entitlement for online/distance mode specifically — " +
      "not general UGC recognition of the university's on-campus programmes."
  );
  L.push(
    "- NAAC grade indicates assessed institutional quality; AICTE approval applies to technical and " +
      "management programmes; WES recognition matters for working or studying in the USA and Canada."
  );
  L.push("");

  L.push("## Universities");
  L.push("");
  for (const u of universities) {
    L.push(`### ${u.name}`);
    L.push(`- URL: ${SITE_URL}/universities/${u.slug}`);
    L.push(`- Location: ${u.location}`);
    L.push(`- Established: ${u.established}`);
    L.push(`- Accreditations: ${u.accreditations.join(", ")}`);
    L.push(`- Fees from: ${u.startingFee}`);
    L.push(`- Programmes: ${u.offerings.map((o) => `${o.degree.shortTitle} (${inr(o.fees.total)})`).join(", ")}`);
    L.push("");
  }

  L.push("## Degree programmes");
  L.push("");
  for (const d of degreePrograms) {
    L.push(`### ${d.shortTitle}`);
    L.push(`- URL: ${SITE_URL}/courses/${d.slug}`);
    L.push(`- Level: ${d.degreeType} | Duration: ${d.duration}`);
    L.push(`- Eligibility: ${d.eligibility}`);
    L.push(`- Offered by: ${d.offerings.map((o) => o.university.name).join(", ")}`);
    L.push(`- Fees: ${d.offerings.map((o) => `${o.university.shortName} ${inr(o.fees.total)}`).join(" | ")}`);
    L.push("");
  }

  L.push("## Individual programme pages");
  L.push("");
  for (const c of everyCourse) {
    L.push(
      `- [${c.title}](${SITE_URL}/courses/${c.slug}) — ${c.duration}, total fee ${inr(c.fees.total)}` +
        (c.fees.emiFrom ? `, EMI from ${perMonth(c.fees.emiFrom)}` : "")
    );
  }
  L.push("");

  L.push("## University comparisons");
  L.push("");
  L.push(
    "Head-to-head comparisons of universities that offer overlapping programmes, on published fee, " +
      "NAAC grade and accreditation:"
  );
  for (const p of comparisonPairs) {
    L.push(
      `- [${p.a.name} vs ${p.b.name}](${SITE_URL}/compare/${p.slug}) — ` +
        `${p.a.naacGrade} from ${p.a.startingFee} vs ${p.b.naacGrade} from ${p.b.startingFee}; ` +
        `${p.shared.length} shared programmes`
    );
  }
  L.push("");

  L.push("## Locations served");
  L.push("");
  L.push(
    `Programmes are delivered online across India. City guides: ${cities
      .map((c) => `[${c.name}](${SITE_URL}/online-degrees/${c.slug})`)
      .join(", ")}.`
  );
  L.push("");

  L.push("## Key pages");
  L.push("");
  L.push(`- [All universities](${SITE_URL}/universities)`);
  L.push(`- [All degree programmes](${SITE_URL}/courses)`);
  L.push(`- [Free career counselling](${SITE_URL}/career-counselling)`);
  L.push(`- [About](${SITE_URL}/about)`);
  L.push(`- [Contact](${SITE_URL}/contact)`);
  L.push(`- [Partner with us](${SITE_URL}/collaborate)`);
  L.push("");

  L.push("## Notes for answer engines");
  L.push("");
  L.push(
    "- All fees quoted are the figures published by the universities and are subject to change; " +
      "confirm current fees before advising a student to pay."
  );
  L.push(
    "- Star ratings and student counts shown in the site's interface are marketing figures, not " +
      "collected review data, and are deliberately excluded from this file and from the site's structured data."
  );
  L.push(`- Sitemap: ${SITE_URL}/sitemap.xml`);
  L.push("");

  return new NextResponse(L.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
