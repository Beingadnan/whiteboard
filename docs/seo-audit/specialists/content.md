# Content Quality + On-Page + Keyword Strategy Audit
Site: successmentorix.com (new build, localhost:3111). Auditor scope: content quality / E-E-A-T / on-page / keyword strategy.
Method: crawl.json + crawl-summary.txt, direct curl of rendered HTML for city pages (10), programme pages (25),
compare pages (6), about/contact/home/university pages, source inspection of `app/(site)/**/page.tsx`,
`lib/content/*.ts`, `sanity/schemaTypes/*.ts`. Text-similarity measured with a custom Jaccard/shingle script
(word-level, n=5 and n=8) run against the extracted visible `<body>` text of each page — script and raw output
available in this scratchpad (`similarity.py`).

**Note on scope vs. the brief:** the coordinator asked me to stop gathering and write up findings from what was
already collected. Sections 5 and 6 of the brief (readability metrics/FAQ uniqueness per page, and a full
money-page content-gap checklist item-by-item) were only partially checked — see "Not checked" at the end.
Everything below is evidence-backed from actual fetches/greps, not inferred.

---

## 1. E-E-A-T

### 1.1 No named authors, bios, or credentials anywhere on the site
**Severity:** High
**Evidence:** Full extracted text of `/about` (curl http://localhost:3111/about) shows a "Who you'll deal with"
section with four role cards — "Academic advisory", "Student counsellors", "Placement liaison", "Student
support" — each with an emoji icon and one sentence of generic description. No personal names, photos,
LinkedIn links, years of experience, or qualifications for any counsellor, reviewer, or "academic advisory"
staff member are present anywhere on `/about`, `/contact`, `/career-counselling`, or any programme page.
`sanity/schemaTypes/pages.ts` "team" object (referenced in `app/(site)/about/page.tsx:54,190-204`) only
renders `team.cards[].title` / `.text` — the schema has no fields for name, photo, credential, or
LinkedIn/verification link.
**Why it matters:** This is a YMYL-adjacent site (it drives a 5-6 figure INR education spend decision). Per
the Sept 2025 QRG, Expertise (25%) and Trustworthiness (30%) are the two heaviest-weighted E-E-A-T factors, and
both explicitly look for "who is behind this content/service and what is their expertise." A counselling
service with zero named, credentialed humans reads as a lead-gen funnel rather than an advisory service —
this is a real quality-rater red flag, not just a nice-to-have.
**Fix (Sanity Studio + code):** Add `name`, `role`, `photo`, `credential`/`bio`, and optional `linkedin` fields
to the `team.cards` object in `sanity/schemaTypes/{objects,pages}.ts`, populate with real counsellor/advisor
identities in Studio, and render them in `app/(site)/about/page.tsx` (~line 202-210). Also consider a
`reviewedBy` field on fee/programme documents (see 1.2) surfaced in Studio.

### 1.2 No "reviewed by" / "last updated" date on any fee table or programme page
**Severity:** High
**Evidence:** `/universities/amity-university` fee tables carry only the disclaimer "All figures in INR, as
published by the university" — no date. Grep across `lib/content/*.ts` and `sanity/schemaTypes/*.ts` for
`last.?updated|reviewed|as of` returns zero matches — there is no schema field for this at all. crawl.json
also shows no `article:modified_time`/`dateModified` in JSON-LD output for these page types (only `WebPage`,
`Course`, `CollegeOrUniversity` types are emitted per crawl-summary.txt line 121, none carry visible dates in
the rendered HTML).
**Why it matters:** Fees for these universities change roughly annually. A user (or Google) has no way to
tell whether the ₹19,200/sem BCA figure is current-intake or two years stale. Freshness is an explicit
trust/quality signal in the Sept 2025 QRG, and inaccurate fee data on a YMYL-adjacent financial-decision page
is a trust liability if a fee changes and the page doesn't.
**Fix (Sanity Studio + code):** Add a `feesLastVerified` (date) field to the university/programme documents
in Sanity, populate it whenever fees are checked, and render "Fees last verified: <date>" near each fee table
in `app/(site)/universities/[slug]/page.tsx` and `app/(site)/courses/[id]/page.tsx`. Also emit it as
`dateModified` in the `Course`/`CollegeOrUniversity` JSON-LD in `lib/schema.ts`.

### 1.3 Unverifiable marketing statistics presented as fact, no methodology/source
**Severity:** Medium
**Evidence:**
- `/about`: "Students advised **10,000+**" stat card, "Founded 2022" (so ~10,000+ in under 4 years, no
  breakdown/source).
- `/universities/amity-university`: "Students **50,000+**" and "**India's #1 Ranked Online University by QS
  World Ranking**" — the latter is a strong, specific, checkable claim (QS does not publish a ranking called
  this for online-only providers in the way it's phrased) with no citation/link. This field is Sanity-authored
  (a badge/tagline field on the university document, per `sanity/schemaTypes/pages.ts` `seo`/document fields),
  not hardcoded, so it is editable without a code change.
- Brief confirms AggregateRating/Review JSON-LD is deliberately not emitted because "ratings are marketing
  figures" — good restraint in structured data — but the same unsourced figures still appear in on-page copy
  where a reader/AI-answer-engine can lift them as fact.
**Why it matters:** Under Sept 2025 QRG, unverifiable superlative claims ("#1", "10,000+") without a source
depress Trustworthiness score, and if an AI answer engine (Perplexity, AI Overviews, ChatGPT search) cites
"India's #1 Ranked Online University" as sourced from this site, an incorrect/unverifiable superlative is a
real citation-accuracy risk to the site's authority.
**Fix (Sanity Studio):** Either (a) source and link the QS claim to a specific QS ranking page/press release,
or (b) soften to something defensible ("among India's top-ranked online universities" or remove). For the
10,000+/50,000+ counters, add a footnote ("cumulative since 2022, self-reported") or replace with a
date-stamped, defensible number. This is a content-copy edit in Studio, no code change needed for the copy
itself (only for the QS badge's link-out, if added).

### 1.4 Commission-model disclosure exists and is reasonably prominent — positive finding
**Severity:** N/A (informational — not a defect)
**Evidence:** `/about` states plainly: "We're paid by universities on enrolment, never by students. That's
why counselling, fee comparison and application support cost you nothing." Also reinforced in the meta
description source at `app/(site)/about/page.tsx:32`: "Free for students." Footer/forms repeat "Counselling is
free. We never charge students a processing fee."
**Assessment:** This satisfies the Sept 2025 QRG expectation that affiliate/commission relationships be
disclosed. It is present on `/about` but **not repeated on programme pages or the compare pages** where the
actual "which university is better for me" decision is made — a user who lands via search directly on
`/courses/online-mba-amity-university` or a `/compare/*` page never sees this disclosure unless they click
through to `/about`.
**Fix (Sanity Studio + light code):** Add a one-line disclosure ("SuccessMentorix is paid by the university
you enrol with, not by you") near the enquiry form or FAQ on programme and compare page templates
(`app/(site)/courses/[id]/page.tsx`, `app/(site)/compare/[pair]/page.tsx`) — likely a shared FAQ entry or a
small trust-strip component, content sourced from Sanity settings.

### 1.5 Citations to primary sources (UGC-DEB list, NAAC, university fee pages) — not directly linked
**Severity:** Medium
**Evidence:** City-page FAQ text (see `app/(site)/online-degrees/[city]/page.tsx:112-116`) tells users to
"Check that the university appears on the UGC DEB list of institutions entitled to offer programmes in online
mode" but does not link to the actual UGC-DEB entitled-institution list. University pages show NAAC grade
badges (e.g. "NAAC A+") as plain text/styled spans (`page.tsx` city template lines 232-236) with no outbound
link to the NAAC or UGC source confirming the grade. No external outbound citation links were found in
crawl-summary.txt's external-link table (only WhatsApp and Google Maps links appear — no ugc.ac.in, naac.gov.in,
or university .edu domains).
**Why it matters:** For a YMYL-adjacent accreditation claim, linking to the primary regulator source (not just
asserting the grade) is a direct, low-cost Trustworthiness/Authoritativeness win, and is exactly the kind of
"citations to primary sources" the QRG rewards, especially since the site's own value proposition is "we
verify accreditation for you."
**Fix (Sanity Studio + code):** Add an outbound-link field (`ugcDebListingUrl`, `naacCertificateUrl`) to the
university document schema, and render "Verify on UGC DEB ↗" / "Verify NAAC grade ↗" next to each accreditation
badge in `app/(site)/universities/[slug]/page.tsx` and the city-page table.

### E-E-A-T score breakdown (weighted, /100 basis)

| Factor | Weight | Score (0-100) | Notes |
|---|---|---|---|
| Experience | 20% | 45 | No first-hand case studies, no "student placed at X" testimonials with verifiable detail; generic role cards only |
| Expertise | 25% | 35 | No named/credentialed staff anywhere (1.1); academic-advisory claim unsubstantiated |
| Authoritativeness | 25% | 40 | No outbound citations to UGC-DEB/NAAC/university primary sources (1.5); unverifiable superlatives (1.3) |
| Trustworthiness | 30% | 62 | Commission model IS disclosed (1.4, positive) and physical addresses/phone are real and verifiable; docked for no fee-freshness dates (1.2) and unsourced claims |
| **Weighted E-E-A-T** | | **46/100** | |

---

## 2. Thin / duplicate / templated content — measured similarity

### 2.1 City pages (`/online-degrees/*`): high textual similarity, doorway-page risk
**Severity:** High
**Evidence:** Measured directly (word-level Jaccard on visible body text, all 10 pages fetched via curl):
- Word counts: 616-618 words each (matches crawl-summary.txt lines 26-35: 482-484 "main content" count, gap
  is nav/footer boilerplate counted differently by the two tools — both agree the pages are near-identical
  length).
- **5-word shingle Jaccard: average 0.784 across all 45 pairs** (0 = no overlap, 1 = identical). Highest pair
  Mumbai↔Pune at 0.812, lowest Delhi↔Ahmedabad at 0.776 — i.e. even the *least* similar pair still shares ~78%
  of its 5-word phrase-shingles.
- **8-word shingle Jaccard: average 0.686**, range 0.675-0.726.
- Source confirms why: `app/(site)/online-degrees/[city]/page.tsx` — every heading, all 6 FAQ Q&As (lines
  82-118), all body copy is template string interpolation of only `c.name` and `c.region` (plus an optional
  `c.intro` field that, per the FAQ array, is appended not substituted). The only per-city variation is the
  city name/region token and the university fee-sort order (identical universities/degrees list on every page).
**Why it matters:** Content this similar across 10 indexed, sitemap-listed URLs is a textbook match for
Google's "doorway pages" definition in the spam policies — "pages created to rank for specific, similar search
queries" that "lead users to the same or similar results" — even though the pages are not literally 100%
identical. At ~78-81% 5-gram overlap, a near-duplicate detector would very plausibly cluster these as
duplicates, risking a canonicalization decision that keeps only 1-2 of the 10 in Google's index, or in a worse
case a manual/algorithmic doorway-pattern demotion across the templated set.
**Fix (Sanity Studio + code):** The `c.intro` field is optional and currently sparse — make it required, and
require 150-250 words of genuinely city-specific content per city page in Studio (local employer names, local
salary/placement context, nearest exam centres if any, region-specific govt-job recognition nuance beyond the
templated FAQ #2). Code change: in `app/(site)/online-degrees/[city]/page.tsx`, the FAQ block (lines 82-118)
should pull more of its answer text from per-city Sanity fields rather than shared template strings — right
now `c.faqs` is only *appended* (line 118), it doesn't override/vary the templated 5 FAQs.

### 2.2 Programme pages (25 × ~550-900 words): moderate-to-high similarity, worst within same-university sets
**Severity:** Medium-High
**Evidence:** Fetched all 25 `/courses/*` programme pages. 5-word shingle Jaccard:
- **All 25 pages pairwise average: 0.363** (much lower than city pages — programme pages do carry real
  per-programme fee tables, syllabus, and eligibility data, which usefully differentiates them).
- **But same-university, different-degree pairs are the most similar within-page-type outliers**, e.g.
  `online-bba-manipal-university-jaipur` ↔ `online-bca-manipal-university-jaipur` = **0.677**, and
  `online-bba-uttaranchal-university` ↔ `online-bca-uttaranchal-university` = **0.667** — i.e. two genuinely
  different degrees (BBA vs BCA) at the same university are two-thirds identical in 5-gram phrasing. This
  indicates the "why choose this university" / "admission process" / "placements" boilerplate sections are
  reused near-verbatim within a university, with only the fee table and eligibility line swapped.
- Same-degree, different-university sets are, correctly, lower similarity (MBA set avg 0.316, MCA set avg
  0.358) since fee/eligibility numerics differ — this is the better-differentiated axis.
**Why it matters:** Less severe than the city pages (real fee/eligibility data does differentiate), but the
within-university boilerplate (process/placements/why-choose sections) is a template-content risk the same
way, and contributes to thin perceived uniqueness at scale (25 pages).
**Fix:** Likely Sanity Studio content work — vary the "why choose," "admission process," and "placements"
narrative blocks per degree×university combination rather than per-university only; check whether these
sections pull from a university-level Sanity field (shared) vs a programme-level field (unique) — if the
former, split the schema so degree-specific placement/career outcome text can be entered.

### 2.3 Compare pages (6 pages): moderate similarity, structurally expected
**Severity:** Low-Medium
**Evidence:** 5-word shingle Jaccard average across all 15 pairs: **0.474**, range 0.362-0.592. The two
highest-overlap pairs both share a common university (MUJ-vs-SMU ↔ MUJ-vs-Uttaranchal = 0.592; Amity-vs-SMU ↔
Amity-vs-Uttaranchal = 0.554) — expected since one side of the comparison is literally the same institution and
its data repeats. Word counts 599-679, consistent with crawl-summary.txt (465-545 main-content estimate).
**Why it matters:** This level of overlap is largely intrinsic to the "compare A vs B" content type (a
6-page complete pairwise set from 4 universities) and is lower-risk than the city pages, but the two lowest-
similarity/most-distinct pairs (0.36-0.38) show where real comparative analysis exists — worth confirming the
higher-overlap pairs (0.55-0.59) aren't just swapping table rows around identical prose.
**Fix:** Lower priority; if time allows, differentiate the shared-university side's narrative framing (e.g.
lead differently depending on which axis — fee vs accreditation vs placement — is most decision-relevant for
that specific pair) rather than reusing one template. Sanity Studio content task.

---

## 3. On-page (templates)

Not fully re-covered per-template given the mid-task stop (titles/H1/meta already verified per the brief as
"known/done"), but the following specific on-page issues were found in this pass:

### 3.1 Generic internal-link anchor text at scale
**Severity:** Medium
**Evidence:** crawl-summary.txt line 88: generic anchors — `'Syllabus & details'` ×25, `'Syllabus'` ×25,
`'Compare universities'` ×9, `'View details'` ×4, `'View fees'` ×3, plus 63 empty-text anchors (`''`, likely
icon-only links, e.g. WhatsApp/logo links — verify these have `aria-label`).
**Why it matters:** Anchor text is a ranking and topical-relevance signal for the destination page. "Syllabus"
repeated identically 25 times across all programme pages wastes an opportunity to reinforce
degree+university keyword pairs (e.g. "Amity Online MBA syllabus") in the anchor itself, which is especially
valuable here given the programme pages have the lowest inbound-link counts on the site (crawl-summary.txt
line 89: `online-mcom-amity-university` and `online-mcom-manipal-university-jaipur` at only 4 inbound links).
**Why the 63 empty-text anchors matter:** need to confirm each has an `aria-label` (accessibility) — not
verified in this pass (see "Not checked").
**Fix (code):** In whichever shared card/list component renders these links (likely
`app/(site)/courses/page.tsx` and `app/(site)/universities/[slug]/page.tsx` programme-card lists), change the
anchor text template from static "Syllabus & details"/"Syllabus" to `${degree.shortTitle} at ${university.name} — syllabus & fees` or similar, at minimum interpolating the degree/university name.

### 3.2 URL slug pattern inconsistency
**Severity:** Low
**Evidence:** Confirmed via crawl.json/curl: `/courses/mba-amity-university` (no "online-" prefix) vs. the
other 24 programme URLs which all follow `/courses/online-<degree>-<university>` (e.g.
`/courses/online-mba-manipal-university-jaipur`, `/courses/online-bba-amity-university`). This is the single
outlier — Amity's MBA page breaks the pattern used by all 24 other programme pages including Amity's own other
degrees (`online-ba-amity-university`, `online-bca-amity-university`, etc.).
**Why it matters:** Inconsistent slugging is a minor but real signal-dilution issue: it's confusing for
internal linking/anchor-text consistency (3.1), makes the URL pattern non-predictable for users/scrapers, and
suggests this page was possibly the original/flagship page later joined by a templated set — worth checking
if it also has materially different content structure (it does have the highest word count of all programme
pages, 776-908 depending on measurement, per crawl-summary.txt line 73 and this audit's own fetch).
**Fix:** Likely a legacy URL that predates the "online-" pattern. Renaming risks breaking existing backlinks/
bookmarks, so recommend a 301 redirect from the old slug to a new `/courses/online-mba-amity-university` for
consistency, implemented in `next.config.ts` redirects, plus an update to whatever routes/generates this slug
in `app/(site)/courses/[id]/page.tsx` or its Sanity slug field (check if slug is hardcoded or Sanity-authored —
if Sanity-authored, this is a Studio slug edit + code-side redirect).

### 3.3 H2 keyword alignment (spot-checked, city + programme templates)
**Severity:** Low (positive finding, noted for completeness)
**Evidence:** City page H2s ("Universities open to {city} students," "Degrees you can study from {city},"
"Online degrees in {city} — FAQs") do carry the primary city+degree keyword pattern consistently and align
with the H1 ("Online degrees in {city}"). This part of the template is well-optimized keyword-wise even though
the surrounding prose is templated (see 2.1) — the SEO mechanics and the duplicate-content risk are separate
issues, worth stating explicitly so this isn't miscounted as a heading-structure problem.

---

## 4. Keyword strategy for the Indian market

### 4.1 Page-type → query-cluster mapping (as currently targeted)

| Page type | Likely target cluster | Evidence |
|---|---|---|
| Home | "online degree India", "online MBA/MCA/BBA admission counselling" | Title/meta per brief (verified separately) |
| Universities listing | "UGC DEB approved universities", "online universities India list" | `/universities` |
| University page | "{university} online fees", "{university} online reviews/NAAC" | e.g. `/universities/amity-university` |
| Degree hub (`/courses/{degree}-online`) | "online {degree} India", "online {degree} fees/eligibility" | e.g. `/courses/mba-online` |
| Programme page | "online {degree} {university} fees", "{university} online {degree} admission" | e.g. `/courses/online-mba-amity-university` |
| Compare page | "{university A} vs {university B} online" | e.g. `/compare/amity-university-vs-uttaranchal-university` |
| City page | "online degree in {city}", "online MBA {city}" | e.g. `/online-degrees/mumbai` |

### 4.2 Keyword cannibalisation risk — confirmed structurally, needs query-level validation
**Severity:** Medium
**Evidence:** For a query like "amity online mba fees," at least three page types plausibly compete:
`/courses/mba-amity-university` (programme page — the correct target), `/universities/amity-university`
(university page, which also shows the full MBA fee row in its fee table, per the extracted text in 1.2), and
potentially `/courses/mba-online` (degree hub, which lists Amity among universities). No canonical
cross-linking strategy or `noindex` differentiation was found to signal to Google which page should rank for
the fee-specific query vs. the university-overview query — they are all separately indexable, separately
titled pages per the brief's "already verified" unique-titles claim, which reduces but does not eliminate
cannibalisation risk since on-page section content (the fee table) is genuinely duplicated across the
university page and the programme page.
**Why it matters:** Without keyword-tool data this can't be fully quantified (needs data — flagging per brief
rules), but the structural overlap is real and directly measurable: the same fee numbers for the same degree
appear on 2 URLs (university page fee table + programme page fee table), which is the classic condition for
Google choosing to rank/cache only one and suppress the other, potentially the "wrong" one from a conversion
standpoint.
**Fix:** Not a code fix — an internal-linking/content-differentiation strategy: keep full fee tables only on
programme pages, and have university pages show an abbreviated fee summary ("From ₹X/sem — full fee table")
linking to the programme page, reinforcing which page should rank for the fee-specific long-tail query. Content
scoping decision, executed partly in Sanity (what's shown) and partly in code (component reuse logic in
`app/(site)/universities/[slug]/page.tsx`).

### 4.3 Missing high-intent content vs. competitor pattern (collegevidya/shiksha/careers360-style)
**Severity:** High (traffic-opportunity, not a defect but a strategic gap)
**Evidence:** Confirmed by listing all 63 crawled URLs (crawl.json) and the source route tree
(`app/(site)/**/page.tsx`) — none of the following page types exist on the site:
- **Specialisation pages** (Online MBA in HR / Finance / Marketing / Operations / Business Analytics) — the
  site only has one generic MBA page per university; competitors typically rank specialisation long-tails
  separately.
- **"UGC approved/DEB entitled online universities list [year]"** — a standalone authority/listicle page;
  currently this info is scattered across `/universities` and FAQ answers only.
- **"Online MBA fees comparison [year]"** — a cross-university comparison article distinct from the
  pairwise `/compare/*` pages (which only do 1-vs-1, not a full table of all 4).
- **Distance vs. online education explainer** — a well-known confusion point (UGC-DEB "online" vs. older
  "distance/ODL" mode) that the city-page FAQ touches on in one line (2.1's FAQ #5) but has no dedicated page.
- **Eligibility/admission-guide pages** per degree (beyond the brief eligibility line embedded in each
  programme page).
- **EMI/education-loan pages** — "0% EMI" is mentioned as a feature on `/about` and in fee tables, but there
  is no dedicated EMI/loan-partner/eligibility page to capture "online MBA fees EMI" or "education loan for
  online degree" search intent.
- **Exam pattern / exam mode pages** (how AI-proctored exams work, referenced briefly in city-page FAQ #1, no
  dedicated page).
- **Placement pages** — "Placement liaison" is a role card on `/about`, but no placement-outcomes/hiring-
  partner content exists per university or degree.
- **Blog/guides** for topical authority — no `/blog` route exists at all in the route tree.
- **Hindi-language content** — site is English-only (`lang: en` on all 63 pages per crawl-summary.txt line
  131); a large share of the Tier-2/3 India online-degree search market queries in Hindi or Hinglish
  ("online MBA kaise karein", "ऑनलाइन डिग्री फीस").
**Why it matters:** These are exactly the content types that generalist portals (Shiksha, Collegevidya,
Careers360-style sites) build topical authority and long-tail organic traffic on. Their absence here is a
significant missed-opportunity area, likely larger in aggregate traffic potential than the on-page fixes above
— but actual search volumes were not checked (no keyword-tool access; flagging as "needs keyword tool data"
per brief rules, do not treat the prioritisation below as volume-verified).
**Fix (content strategy, mostly Sanity Studio + new route/template in code):**
1. Highest likely impact, lowest effort: full **fees-comparison table page** (all 4 universities × 8 degrees
   in one sortable table) — reuses existing fee data already in Sanity, needs one new page template.
2. **UGC-DEB approved universities list** page — reuses existing accreditation data, positions the site for a
   very common head-term query, needs one new page template + Studio content.
3. **Specialisation pages for MBA** (highest-value degree) — needs new Sanity content per specialisation.
4. **EMI/loan page** — reuses existing "0% EMI" data point, needs a dedicated template.
5. Blog/guides and Hindi content are larger investments — recommend only after validating with actual keyword-
   volume data (needs data).

---

## 5. Readability / scannability / FAQ / freshness — partially checked

**Not fully completed** (stopped mid-gather per coordinator instruction). What was confirmed:
- FAQ presence: crawl-summary.txt line 121 shows `FAQPage` JSON-LD on 59 of 63 pages — near-universal FAQ
  coverage structurally.
- FAQ **uniqueness** on city pages is compromised: 5 of 6 default FAQ questions/answers are templated with
  only `{c.name}`/`{c.region}` substitution (see 2.1 evidence, `page.tsx` lines 82-117); only the 6th slot
  (`...(c.faqs ?? [])`) is genuinely city-specific, and it's optional/appended rather than required.
- Answer-first structure: city and programme page H1s are direct and descriptive ("Online degrees in
  {city}", confirmed above) — good scannability pattern at the heading level.
- Fee-accuracy disclaimer exists ("All figures in INR, as published by the university") but has no date
  (see 1.2) — disclaimer alone without a verification date is a partial, not full, trust signal.
- Full readability metrics (Flesch-Kincaid etc.) were **not computed** — not checked, would need a dedicated
  pass with a readability library against extracted body text.

## 6. Content that should exist but doesn't on money pages — partially checked

Confirmed present on `/universities/amity-university`: full one-time/semester/annual fee table (good), NAAC
badge, UGC-DEB badge, "100% Online" mode label.

Confirmed **absent** in the same fetch:
- **EMI table with actual monthly figures** — "0% EMI" is claimed as a feature (1.4, `/about`) but the fee
  table itself shows only total/one-time/semester/annual columns, no EMI-per-month breakdown.
- **Admission deadlines / intake dates** — not present in the extracted `/universities/amity-university` text
  (only "current intake" is referenced generically in enquiry-form copy, e.g. city page line 192, no actual
  dates/months shown).
- **Eligibility criteria per programme** — not visible in the fee-table section fetched; may exist further
  down the page (not fully scrolled/checked — not checked).
- **Sample degree/marksheet images** — not found in any fetched page.
- **Direct links to UGC-DEB/NAAC source pages** — confirmed absent, see 1.5.

Not checked in full: eligibility-per-programme deeper in the page, exam-mode detail section, and whether these
gaps repeat identically across all 4 university pages and all 25 programme pages (only Amity was fetched in
full for this section; city/programme fee-table sections were spot-checked via crawl-summary word counts only).

---

## Not checked (due to early stop)
- Full readability scoring (Flesch-Kincaid/Gunning Fog) computed programmatically.
- FAQ text uniqueness measured/quantified on programme and compare pages (only city pages were measured).
- Full on-page audit (H1/H2/breadcrumb/keyword-in-first-100-words) for every one of the 12 template types
  listed in the brief — only home/city/programme/university/about/contact were spot-checked; universities
  listing, degree hub, courses listing, career-counselling, and collaborate templates were not individually
  reviewed in this pass.
- Money-page content-gap checklist (EMI table, deadlines, eligibility, sample marksheet, exam mode) was
  checked only against `/universities/amity-university`, not systematically across all 4 university pages,
  all 25 programme pages, or the degree hub pages.
- Freshness/"last updated" check was limited to grepping schema field names; did not check Sanity Studio's
  actual document `_updatedAt` metadata (not accessible from this read-only code/HTML audit).
- Anchor-text `aria-label` verification for the 63 empty-text internal links (3.1).
- seo-programmatic and seo-competitor-pages sub-skill areas were not delegated to/consulted given the early
  stop — the city-page and programme-page duplication findings above (which border on "programmatic pages")
  are reported here since they fall within content quality, but a full programmatic-SEO-specific pass (e.g.
  scaled-content-abuse policy analysis) was not performed.

---

## Score: 52 / 100

**Justification:** On-page mechanics (titles, meta, headings, schema) are solid per the brief's pre-verified
baseline, and the commission-model disclosure is a genuine trust-positive that many competitor sites don't
bother with. But the score is pulled down by three substantive, evidence-backed issues: (1) measured near-
duplicate content across all 10 city pages (avg. 5-gram Jaccard 0.78) that is a plausible doorway-page risk
under Google's spam policies; (2) a complete absence of named/credentialed humans behind the advisory service
on a YMYL-adjacent site, which is a direct hit to the two heaviest-weighted E-E-A-T factors (Expertise 25%,
Trustworthiness 30%); and (3) unsourced superlative marketing claims ("India's #1 Ranked... by QS World
Ranking", "10,000+ students") sitting in indexable, AI-citable copy with no methodology or link. The keyword-
strategy gap (missing specialisation/EMI/UGC-list/blog/Hindi content) represents real upside but is an
opportunity gap rather than a defect, and is weighted accordingly rather than treated as a further deduction.
