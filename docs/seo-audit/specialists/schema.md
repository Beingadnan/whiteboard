# Structured Data Audit — successmentorix.com (local build, http://localhost:3111)

Method: fetched rendered HTML with curl for `/`, `/universities`, `/universities/amity-university`,
`/courses`, `/courses/mba-online`, `/courses/online-mba-sikkim-manipal-university`,
`/courses/mba-amity-university`, `/compare/amity-university-vs-manipal-university-jaipur`,
`/online-degrees/delhi`, `/about`, `/contact`, `/career-counselling`, `/collaborate`, `/privacy`,
extracted the `<script type="application/ld+json">` blocks and validated by hand against
schema.org and Google's Search Central structured-data docs. Cross-referenced against
`lib/schema.ts` (builders) and the crawl summary's `== jsonld ==` type counter
(`EducationalOrganization: 60, WebSite: 60, BreadcrumbList: 60, FAQPage: 59, WebPage: 56,
Course: 41, ItemList: 31, HowTo: 30, CollegeOrUniversity: 20, CollectionPage: 2, AboutPage: 1,
ContactPage: 1`).

All builders live in `D:\whiteboard\whiteboard\lib\schema.ts`. Wiring per route:
`app/(site)/page.tsx`, `app/(site)/universities/page.tsx`, `app/(site)/universities/[slug]/page.tsx`,
`app/(site)/courses/page.tsx`, `app/(site)/courses/[id]/page.tsx`, `app/(site)/compare/[pair]/page.tsx`,
`app/(site)/online-degrees/[city]/page.tsx`, `app/(site)/about/page.tsx`, `app/(site)/contact/page.tsx`,
`app/(site)/career-counselling/page.tsx`, `app/(site)/collaborate/page.tsx`. `/privacy` has **no**
`app/(site)/privacy/page.tsx` call into `siteGraph`/`graph` at all.

---

## 1. Critical

### 1.1 HowTo schema is still emitted on 30 of 63 pages — rich result deprecated since Sept 2023
**Evidence:** crawl summary `== jsonld ==` shows `HowTo: 30`. Confirmed directly in the fetched
JSON-LD on `/universities/amity-university` (node `"@type": "HowTo", "name": "How to get admission
at Amity University Online Online"` — note the double "Online Online", a second bug), on
`/courses/mba-amity-university`, `/courses/online-mba-sikkim-manipal-university`, and
`/career-counselling`. Built by `howToSchema()` in `lib/schema.ts:224-246` and called from
`app/(site)/career-counselling/page.tsx:97`, `app/(site)/courses/[id]/page.tsx:536`, and
`app/(site)/universities/[slug]/page.tsx:141`.
**Why it matters:** Google removed HowTo rich results from Search (desktop and mobile) in
September 2023. The markup is 100% dead weight for Google — it earns no SERP feature, costs
render/parse time, and Search Console will report it as a non-actionable "unrecognized" or
inert `HowTo` type in the Rich Results report (noise for whoever monitors GSC). It is on the
skill's explicit deprecated list.
**Fix:** Remove `howToSchema()` entirely, or keep the step content as visible on-page HTML only
(no JSON-LD). Delete the three call sites and the function, or repurpose the four/five step
objects as a plain `ol`/`ItemList` of `CreativeWork`-free text if you want it machine-readable
for AI crawlers (HowTo has no such restriction for LLM citation, but a generic `ItemList` is
cleaner and never listed as deprecated).
```ts
// lib/schema.ts — delete howToSchema() (lines 223-246), and remove the three call sites:
//   app/(site)/career-counselling/page.tsx:97
//   app/(site)/courses/[id]/page.tsx:536
//   app/(site)/universities/[slug]/page.tsx:141
```
Also fix the "Online Online" duplication bug independently if HowTo content is kept as visible
copy — evidence: `/universities/amity-university` HowTo `name` field reads "How to get admission
at Amity University Online Online" (university name already ends in "Online", template appends
" Online" again). Likely in `app/(site)/universities/[slug]/page.tsx` around the HowTo call —
check the template string feeding `name:` at line ~141.

---

## 2. High

### 2.1 WebSite SearchAction points at a search that does not work
**Evidence:** `websiteSchema()` (`lib/schema.ts:85-102`) emits
`potentialAction.target.urlTemplate = "https://successmentorix.com/courses?search={search_term_string}"`
on every page (confirmed on home, `/universities/amity-university`, `/courses`, all course/compare/
city pages checked). Tested directly: `curl http://localhost:3111/courses` vs
`curl "http://localhost:3111/courses?search=mba"` returns **byte-identical HTML** (diff exit 0) —
the `search` query param is not read anywhere in `app/(site)/courses/page.tsx` and does not filter
results. There is no visible search box on `/courses` in the rendered markup either.
**Why it matters:** A `SearchAction` asserts to Google that the URL template is a working
site-internal search endpoint, eligible for the Sitelinks Search Box. Google's guidelines require
the target to actually return filtered results for the query. Shipping a non-functional
`SearchAction` risks the feature simply never being granted (low-severity outcome) but is also a
straightforward "markup doesn't match page behaviour" violation of the mainstay
structured-data policy ("the structured data must be an accurate reflection of the page"), and if
a Sitelinks Search Box were ever shown, users searching would land on an unfiltered course list —
a bad, credibility-damaging result for organic visitors in India searching by brand.
**Fix — pick one:**
- **Preferred, low effort:** remove `potentialAction` from `websiteSchema()` entirely until search
  is real. It is not required for `WebSite` to validate.
- **Better, if search is planned:** implement real filtering on `/courses` reading `?search=`
  (client or server-side `.filter()` over the catalog by name/slug), then keep the SearchAction as-is.
```ts
// lib/schema.ts:85-102 — minimal fix (remove the action until search exists)
export function websiteSchema(siteName: string): Json {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: siteName,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-IN",
    // potentialAction removed — no working site search yet, see /courses
  };
}
```

### 2.2 FAQPage emitted on every page, including plain commercial pages — Google restricted rich results to gov/health in Aug 2023
**Evidence:** crawl summary shows `FAQPage: 59` of 63 pages. Confirmed present on home,
`/universities/amity-university`, `/courses`, `/courses/mba-online`,
`/courses/online-mba-sikkim-manipal-university`, `/courses/mba-amity-university`,
`/compare/amity-university-vs-manipal-university-jaipur`, `/online-degrees/delhi`,
`/career-counselling`, `/collaborate`, `/contact` (all via `faqSchema()`,
`lib/schema.ts:126-136`, called from 8+ page files). SuccessMentorix is a commercial lead-gen
site, not government or healthcare.
**Why it matters:** Since August 2023 Google only shows the FAQ rich result (expandable Q&A
snippet) for well-known, authoritative government and health sites. On a commercial education
counselling site this markup will not produce the SERP rich result — so it earns nothing in
Google Search specifically. This is a **known, deliberate trade-off already present on the old
site**, not a regression, so per the brief's "don't re-report as new" rule this is flagged at
**Info/Medium** rather than Critical: the content itself has real value for AI answer engines
(ChatGPT, Perplexity, Gemini, Copilot, AI Overviews) that do use FAQ markup as a citation/answer
signal even without the classic Google rich result, and llms.txt is already in place per the
brief, so the FAQPage content is consistent with a GEO-oriented content strategy. No removal
recommended. Recommend only: **do not expect a Google SERP rich-result win from it**, and do not
let its presence create false confidence in a "FAQ rich result" GSC report — check Search Console
Enhancements periodically to see whether Google is honouring it (it will very likely show 0
impressions with rich results, which is expected and fine, not a bug to fix).
**Fix:** No code change required. Optional: add an internal comment in `lib/schema.ts` above
`faqSchema()` noting the Aug 2023 restriction explicitly (the current comment block at the top of
the file already documents the AggregateRating/Review policy in the same style — a one-line
addition keeps future maintainers from "fixing" this by adding a fake rich-result assumption).

### 2.3 Course markup on programme pages is missing several of Google's recommended Course properties
**Evidence:** `courseSchema()` (`lib/schema.ts:175-221`), verified in the fetched JSON-LD for
`/courses/mba-amity-university` and `/courses/online-mba-sikkim-manipal-university`. Per
Google's Course structured data guidelines (Course info + Course list rich results), required
properties are `name`, `description`; **strongly recommended** are `provider.name` +
(`provider.sameAs` **or** `provider.url`), and for `hasCourseInstance`: `courseMode`, plus at
least one of `startDate`/`endDate` or `courseSchedule`, and for pricing, `offers.price`,
`offers.priceCurrency`, `offers.category`. Current output:
- `provider` has `name` + `url` on offering pages (good) but **no `provider.sameAs`** — acceptable
  since `url` is present (Google requires one of the two).
- `hasCourseInstance` has `courseMode` ("online") and `courseWorkload` — **but no `courseSchedule`,
  `startDate`, or `endDate`** anywhere in any Course node checked (mba-online, mba-amity-university,
  online-mba-sikkim-manipal-university). This is the single biggest gap: Google's Course list rich
  result explicitly wants `courseSchedule` (repeatFrequency/duration) or start/end dates per
  instance when the course runs in cohorts — which these programmes do (semester-based intakes are
  described throughout the FAQ text, e.g. "4 semesters", "intake dates").
- `offers` is present with `price`/`priceCurrency`/`availability`/`category` on offering pages that
  have a real fee (good, matches visible price — see §3 below) but **no `priceValidUntil`**, which
  Google recommends for Course/Offer combinations since fees "can change between intakes" (the
  page's own FAQ text says this verbatim on `/courses/online-mba-sikkim-manipal-university`).
- The generic degree hub pages (`/courses/mba-online`, `/courses/bca-online`, etc.) correctly emit
  **no `offers`** since they aggregate 4 universities with different fees — appropriate, not a bug.
- `educationalCredentialAwarded` is never emitted (recommended by Google for Course, since these
  are full degree programmes, not short courses) — would strengthen eligibility for the Course rich
  result grouping.
**Why it matters:** Missing `courseSchedule`/start-end dates and `priceValidUntil` are the most
commonly cited reasons Course markup fails Google's Rich Results Test with a "missing field"
warning (non-blocking, but reduces rich-result eligibility and trust signals). For a lead-gen site
competing for `<degree> online fees` queries in India, the Course rich result (price + provider
badge in SERP) is one of the few remaining schema-driven visual differentiators after HowTo/FAQ
were curtailed — worth completing correctly.
**Fix — `lib/schema.ts:175-221`, extend `courseSchema()`:**
```ts
export function courseSchema(c: {
  name: string;
  description: string;
  url: string;
  providerName: string;
  providerUrl?: string;
  educationalLevel: string;
  duration: string;
  image?: string;
  feeInr?: number;
  /** NEW: e.g. "Postgraduate Degree" / credential awarded */
  credentialAwarded?: string;
  /** NEW: ISO date the current published fee is valid through, if known */
  priceValidUntil?: string;
}): Json {
  const schema: Json = {
    "@type": "Course",
    "@id": `${abs(c.url)}#course`,
    name: c.name,
    description: c.description,
    url: abs(c.url),
    provider: {
      "@type": "CollegeOrUniversity",
      name: c.providerName,
      ...(c.providerUrl ? { url: abs(c.providerUrl) } : {}),
    },
    educationalLevel: c.educationalLevel,
    timeRequired: isoDuration(c.duration),
    inLanguage: "en",
    availableLanguage: "en",
    courseMode: "online",
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: isoDuration(c.duration),
      // NEW — required by Google's Course list guidance when a course runs in
      // recurring intakes rather than one fixed date; matches the "semester
      // installment" / recurring-intake language already on every offering page.
      courseSchedule: {
        "@type": "Schedule",
        repeatFrequency: "P1Y", // adjust if intakes are more frequent than annual
        repeatCount: 1,
      },
    },
  };
  if (c.image) schema.image = abs(c.image);
  if (c.credentialAwarded) {
    schema.educationalCredentialAwarded = c.credentialAwarded;
  }
  if (typeof c.feeInr === "number" && c.feeInr > 0) {
    schema.offers = {
      "@type": "Offer",
      category: "Tuition",
      price: c.feeInr,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: abs(c.url),
      ...(c.priceValidUntil ? { priceValidUntil: c.priceValidUntil } : {}),
    };
  }
  return schema;
}
```
Only add `courseSchedule`/`priceValidUntil` if the underlying intake cadence and fee-validity date
are genuinely known in Sanity — do not invent a `repeatFrequency`. If intake cadence isn't modelled
in Sanity today, this is a **content model gap to raise with whoever owns Sanity schema**, not a
pure code fix — flag as "needs a Sanity field for intake cycle / fee valid-until" before
implementing the code change above.

---

## 3. Medium

### 3.1 Organization opening hours conflict with the hours stated in visible FAQ copy
**Evidence:** `organizationSchema()` (`lib/schema.ts:76-81`) emits
`openingHoursSpecification.opens = "9:00", closes = "18:00"` (9 AM–6 PM) on every page. But the
`/contact` page's own FAQ answer (visible on-page text, rendered into `FAQPage` JSON-LD) states:
*"Our advisors usually call back within 15 minutes during working hours (10:00 AM to 7:00 PM IST,
Monday to Saturday)"* — a full hour different at both ends.
**Why it matters:** This is exactly the kind of mismatched-data risk the brief calls out:
structured data and visible page content disagree about a verifiable fact (business hours).
Google's guidelines require structured data to reflect the actual page content; a Local Business
panel showing "Open until 6 PM" while the page text says 7 PM erodes trust and could show
"Closed" in Google's hours widget while the office is actually still taking calls.
**Fix:** Reconcile in Sanity Site Settings (`s.hours.opens`/`s.hours.closes`, feeding
`organizationSchema()` at `lib/schema.ts:76-81`) — confirm the real hours with the business and
update either the Sanity field or the `/contact` FAQ copy so both match. This is a **content fix
in Sanity Studio** (Site Settings hours field, and/or the Contact page FAQ text), not a code change
— code is already correctly wired to whatever the Sanity value is.

### 3.2 Single national `location` list mixed into one `EducationalOrganization` node — no per-office LocalBusiness signal
**Evidence:** `organizationSchema()` (`lib/schema.ts:32-83`) emits one `EducationalOrganization`
with a `location: [Place, Place]` array (Noida + Kanpur), each `Place` with only `name` + `address`
— no `geo` (lat/long), no `openingHoursSpecification` per place, no `telephone` per place. Same
node, byte-identical, on every page checked.
**Why it matters:** For local intent queries ("admission counselling Noida", "education
consultant Kanpur"), a `Place` with just a postal address inside an `EducationalOrganization.location`
array is not eligible for a Local Business panel or Maps-linked rich result on its own — Google's
LocalBusiness guidance wants `geo`, `telephone`, and `openingHoursSpecification` on the entity
representing the place. Two offices sharing one `EducationalOrganization` @id is defensible (one
legal entity, two branches) but currently under-specified for local pack visibility in either city.
**Why NOT to split into two separate `LocalBusiness` nodes:** the brief's known-issues list says
ratings are deliberately not emitted because they're marketing figures, and the same discipline
applies here — don't invent two independent legal-sounding `LocalBusiness` entities for what is
one company with two addresses; that risks Google reading it as duplicate/conflicting NAP across
two "businesses" with the same phone number, which is a common cause of local-pack suppression.
The correct pattern is to keep one `EducationalOrganization`/`Organization` and enrich its
`location[]` `Place` entries — not to fork the entity.
**Fix — `lib/schema.ts:55-66`, enrich each `Place`:**
```ts
location: [s.address, ...s.otherOffices].map((o) => ({
  "@type": "Place",
  name: o.label ? `${s.siteName} — ${o.label}` : s.siteName,
  address: {
    "@type": "PostalAddress",
    streetAddress: o.street,
    addressLocality: o.locality,
    addressRegion: o.region,
    postalCode: o.postalCode,
    addressCountry: o.country ?? "IN",
  },
  // NEW — only add once real coordinates exist in Sanity for each office;
  // do not hardcode/guess lat-long.
  ...(o.geo ? { geo: { "@type": "GeoCoordinates", latitude: o.geo.lat, longitude: o.geo.lng } } : {}),
  ...(o.phone ? { telephone: o.phone } : {}),
})),
```
This needs a `geo` (and optionally per-office `phone`) field added to the office/otherOffices
schema in `sanity/schemaTypes/*` first — **content-model gap**, flag to Sanity Studio owner before
the code change lands, since `o.geo` doesn't exist on `SiteSettings` today (checked
`lib/content/types` is out of scope for this audit's direct read, but no `geo` key appears in any
emitted `Place` object across all 14 pages fetched, confirming it isn't populated).

### 3.3 `/privacy` (and by extension `/terms`, `/refund` — not directly fetched but same page group) emits zero JSON-LD
**Evidence:** `curl http://localhost:3111/privacy` → 0 `<script type="application/ld+json">` blocks
found (confirmed via parse: `privacy.html 0` matches produced, vs. 1 block on every other page
fetched). No `app/(site)/privacy/page.tsx` call site for `siteGraph`/`webPageSchema` found in the
codebase search.
**Why it matters:** Every other indexable page in this audit carries at minimum
`EducationalOrganization` + `WebSite` + a page-type node + `BreadcrumbList`, per the `siteGraph()`
helper's own stated purpose ("Previously only 6 of 14 routes emitted Organization... most pages
shipped unresolvable @id references"). Legal pages are low-value for rich results, but omitting
even the base identity graph here is inconsistent with the rest of the site and means these pages
contribute nothing to the entity graph an AI/answer engine or Google would use to understand
"successmentorix.com is an EducationalOrganization with these pages." Low ranking impact, but an
easy, cheap consistency fix and likely an oversight given `siteGraph()` exists specifically to
avoid this gap.
**Fix:** Add a minimal `siteGraph()` call to `app/(site)/privacy/page.tsx` (and check/fix
`/terms`, `/refund` identically):
```ts
import { breadcrumbSchema, siteGraph, webPageSchema } from "@/lib/schema";
import JsonLd from "@/app/components/JsonLd";
// ...
const jsonLd = siteGraph(
  settings,
  webPageSchema({ name: "Privacy Policy", description: <page meta description>, path: "/privacy" }),
  breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Privacy Policy", path: "/privacy" }])
);
// render <JsonLd data={jsonLd} /> as every other page does
```

### 3.4 `Organization.sameAs` never emitted — no social profile linking
**Evidence:** `grep -rn "sameAs"` across `app/` and `lib/` returns zero matches. Confirmed absent
from the `EducationalOrganization` node on all 14 pages fetched.
**Why it matters:** `sameAs` is one of the standard signals Google (and every LLM crawler) uses to
disambiguate and consolidate an entity across the web (Knowledge Panel eligibility, entity
resolution for AI Overviews/GEO). Its complete absence here is consistent with the brief's implicit
note that this is a newer/smaller brand.
**Fix — do not add placeholder or invented profiles.** This is explicitly a "the social profiles
must exist first" item per the audit brief. Action: confirm with the business whether
SuccessMentorix has active, owned LinkedIn/Instagram/Facebook/YouTube/X profiles. If yes, add:
```ts
// lib/schema.ts:32-83, inside organizationSchema(), after `telephone`:
sameAs: [
  "https://www.linkedin.com/company/<real-handle>",
  "https://www.instagram.com/<real-handle>",
  // only real, live, owned profiles — no placeholders
],
```
Source the URLs from a new `socialProfiles` array in Sanity Site Settings if none exists yet
(content-model gap, not purely code).

---

## 4. Low / opportunities (not urgent)

- **4.1 ItemList → Course carousel eligibility.** `/courses` already emits an `ItemList` of the 8
  degree-hub pages (`itemListSchema()`, `lib/schema.ts:248-260`) and each of those degree Course
  nodes is present in the same graph — structurally close to Google's Course list carousel pattern,
  but the `ItemList.itemListElement[].item` should reference the `Course` `@id`
  (`#course`) rather than only `name`/`url` on a bare `ListItem`, for the tightest carousel
  eligibility. Minor; not required, `url` alone is accepted.
- **4.2 EducationalOccupationalProgram** is not used anywhere; Google's newer program markup
  (`EducationalOccupationalProgram` + `EducationalOccupationalProgramApplication`) is more precise
  for degree pages than `Course`, but `Course` remains valid and is what Google's own Course rich
  result documentation still targets — no change needed unless Google formally moves off `Course`.
  Track only.
- **4.3 Speakable** — not present anywhere; low priority for a non-news, non-voice-assistant-
  targeted site. Skip unless a voice-search initiative is planned.
- **4.4 SiteNavigationElement** — absent; brief and this skill both rate this as low value. Skip.
- **4.5 Article/author markup** — N/A today (no guide/blog content exists per the brief's page
  list). Add `BlogPosting`/`Article` with real `author` (Person, with `sameAs` once available) only
  when/if a content section ships.
- **4.6 `CollegeOrUniversity.address`** on `/universities/amity-university` and the comparison/
  university-index pages has only `addressLocality: "Noida / Pan India"` — a non-standard locality
  value ("Pan India" is not a real place) that will not geocode. Low severity since this is the
  *partner university's* address, not SuccessMentorix's own, and SuccessMentorix doesn't operate
  the campus — but if a cleaner locality string is available in Sanity (university document), use
  it instead of the marketing phrase "Noida / Pan India" so the `PostalAddress` is machine-usable.
  Evidence: `lib/schema.ts:139-169` `collegeSchema()` just passes through `u.location` verbatim —
  fix, if any, is a Sanity content edit on the Amity University document, not code.

---

## 5. Validated / no action needed

- `@context` is `"https://schema.org"` (https, correct) on every block checked — pass.
- `@id`s consistently use `https://successmentorix.com` (the brief's target production host), not
  `localhost:3111` — confirmed the app derives absolute URLs from `SITE_URL` (`lib/site.ts`,
  referenced by `abs()` in `lib/schema.ts:27-29`), so URLs will be correct once deployed. No
  canonical/JSON-LD host mismatch found in any of the 14 pages fetched.
- `Organization`/`WebSite` `@id` references (`#organization`, `#website`) resolve correctly on
  every page via `siteGraph()` — no dangling references found (this was apparently a prior bug,
  per the code comment at `lib/schema.ts:309-322`, and it is fixed in this build).
- ISO 8601 durations (`P2Y`, `P3Y`) correct via `isoDuration()` (`lib/schema.ts:280-290`) on every
  Course node checked.
- `Offer.price`/`priceCurrency`/`category` on `/courses/mba-amity-university`
  (₹2,25,000 / INR) and `/courses/online-mba-sikkim-manipal-university` (₹1,20,000 / INR) match
  the same figures quoted in that page's own FAQ answer text — verified consistent, not invented.
- `telephone: "+918112592546"` — valid E.164 format, consistent across every page.
- Logo: `https://successmentorix.com/SMLogo.png`, fetched and measured at **922×742px** — well
  above Google's 112×112 minimum for `Organization.logo`, and above the 1:1-ish aspect Google
  prefers for Knowledge Panel use. Pass.
- No `AggregateRating`/`Review` anywhere — confirmed by inspection of all 14 fetched pages, matches
  the brief's stated deliberate policy. Correct, not a gap.
- `CollectionPage`/`AboutPage`/`ContactPage` types used correctly and match page intent
  (`/universities`, `/courses` → `CollectionPage`; `/about` → `AboutPage`; `/contact` →
  `ContactPage`) via `webPageSchema()`'s `type` param (`lib/schema.ts:262-278`).
- `BreadcrumbList` present and correctly nested (4 levels deep on offering pages, e.g.
  Home → Courses → Online MBA → Online MBA (SMU)) — matches visible on-page breadcrumb UI
  (not independently re-verified pixel-for-pixel, but structurally sound and consistent with the
  brief's confirmed "no broken internal links" finding).

---

## Score: 68 / 100

The core identity graph (`EducationalOrganization`/`WebSite`/`WebPage`/`BreadcrumbList`) is
well-engineered — de-duplicated via `siteGraph()`, correct `@id` resolution, correct host,
correct ISO durations, and prices that genuinely match visible content (no fabricated data found,
no self-serving ratings). That is real, deliberate craftsmanship and pulls the score up.

It's held back from a higher score by one clear policy violation still shipping in 30 pages
(deprecated `HowTo`, Critical), one functionally broken piece of markup (`SearchAction` pointing
at a search that provably does not filter anything, High), an internal data inconsistency between
JSON-LD-driven hours and visible FAQ copy (Medium), incomplete `Course`/`Offer` properties against
Google's own published Course guidance (missing `courseSchedule`/`priceValidUntil`, Medium-High),
and a legal-page (`/privacy`) with no structured data at all despite the rest of the site having a
purpose-built helper (`siteGraph()`) specifically meant to prevent that gap. FAQPage's restricted
Google eligibility is flagged for awareness only (not scored down further, per the skill's own
guidance that it retains AI/GEO value) since it is a pre-existing, deliberate trade-off rather than
a new defect.
