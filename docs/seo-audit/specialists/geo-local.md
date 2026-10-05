# GEO (AI Search) + Local SEO + Authority/Off-Page Readiness Audit
## successmentorix.com - new build (localhost:3111)

Scope: AI search/GEO readiness, local SEO (Noida + Kanpur offices), and backlink/authority
readiness. READ-ONLY audit against D:\whiteboard\whiteboard. The live domain
(successmentorix.com) was fetched only for off-site/NAP-comparison signals as instructed; for
every specific page/fact compared (robots.txt, llms.txt, contact address, JSON-LD), the live
domain returned content identical to the new build. No content-drift example was found, so that
is not reported as a finding - only noting it was checked.

Tools not available: DataForSEO, Ahrefs, GSC, CrUX, GA4. WebFetch cannot render live Google/Bing
search result pages (confirmed by testing) so brand-mention/listing findings below are marked
unverified / needs data, not invented.

---

## A. AI Search / GEO

### A1. robots.txt - AI crawler rules
Severity: Pass (Info).
Evidence: curl http://localhost:3111/robots.txt (identical on live domain) gives named
Allow: / blocks for GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User,
Claude-SearchBot, anthropic-ai, PerplexityBot, Perplexity-User, Google-Extended,
Applebot-Extended, Bingbot, Amazonbot, Meta-ExternalAgent, plus User-agent: *. CCBot and
cohere-ai are also allowed (not blocked). Only /api/ and /studio are disallowed for everyone.
Source: app/robots.ts.
Why it matters: matches the GEO checklist's required crawlers exactly, each with its own named
block (safer than relying on * alone, since some bots ignore the wildcard block).
Fix: none required. Optional (Low): if the business wants to restrict training-only use, add
Disallow: / under CCBot and cohere-ai - currently reads as a deliberate choice to maximize
training-data inclusion, not a bug.

### A2. /llms.txt - format, accuracy, usefulness
Severity: Pass, with one Medium gap (no llms-full.txt).
Evidence: app/llms.txt/route.ts renders /llms.txt from the same getCatalog() / getComparisonPairs()
data the pages use, Content-Type: text/plain, dynamic = "force-static". Structure matches the
llms.txt proposal: H1 name, blockquote summary, H2 sections, markdown links. Content is
fact-dense (fees, NAAC grades, durations, eligibility, accreditations) and includes an explicit
"Notes for answer engines" section stating fees may change and that UI star ratings/review counts
are marketing figures deliberately excluded from structured data - an unusually good practice
that reduces the chance of an AI engine repeating unverified ratings as fact.
Cross-checked fee figures, NAAC grades and eligibility text in llms.txt against the rendered HTML
on /courses/mba-online and /universities/amity-university - no drift found in the fields checked.
Gap: no /llms-full.txt. Only summary-level data exists; full FAQ answer text, full curriculum
breakdowns, and full admission-process steps are not available in one consolidated text file, so
an LLM wanting that detail must crawl 63 individual HTML pages.
Fix: add app/llms-full.txt/route.ts using the same getCatalog() source, dumping each
degree/offering full description, FAQ pairs (degree.faqs, offeringFaqs(course)), curriculum
semesters/subjects, and each university admission-process steps. Effort: Medium.

### A3. Passage-level citability on key pages
Severity: Medium.
Strengths found:
- Fee/NAAC/EMI data renders in real HTML table markup with scope="col"/"row" and a
  screen-reader-only caption on /courses/mba-online (degree hub table,
  app/(site)/courses/[id]/page.tsx lines 310-346) and on every single-offering fees section
  (lines 677-733) - structured, extractable, exactly the shape AI Overviews/Perplexity prefer.
- /compare/<pair> pages compute an explicit self-contained answer sentence at build time
  (app/(site)/compare/[pair]/page.tsx lines 86-98), e.g. "For the MBA specifically, Manipal
  University Jaipur costs Rs 1,80,000 in total against Rs 2,25,000 at Amity University Online."
  This is the strongest citability asset on the site and worth extending to other page types.

Gaps found:
1. Eligibility copy is a single short paragraph under a non-question H2 ("Who can apply",
   app/(site)/courses/[id]/page.tsx lines 456-465). The MBA eligibility text (confirmed via
   llms.txt, matches rendered page) is about 35 words - well under the 134-167 word optimal
   citation length - and has no explicit subject noun ("Bachelor's degree..." rather than "The
   online MBA requires a bachelor's degree..."), so it is not fully self-contained if lifted out
   of context by an AI engine.
   Fix (Sanity content, not code): rewrite each degree eligibility field to roughly 140 words,
   restate the programme name inline, and change the H2 to a question form ("What is the
   eligibility for the Online MBA?"). Example rewrite: "The online MBA at Amity, Manipal
   University Jaipur, Sikkim Manipal University and Uttaranchal University requires a bachelor
   degree (10+2+3 pattern) in any discipline from a UGC-recognised university, with a minimum of
   50% aggregate marks (45% for SC/ST/OBC candidates). Prior work experience is preferred but not
   mandatory, so both fresh graduates and working professionals can apply..."
2. FAQ answer word counts were not measured in this pass before being redirected to write up
   findings - unverified. Recommend a follow-up specifically checking degree.faqs and
   offeringFaqs() answers against the 134-167 word target, since FAQPage content is the
   highest-value citation surface for ChatGPT/Perplexity-style answer queries.
3. No permanent fee-currency/date qualifier is guaranteed under every fee table on-page - the
   caveat only reliably exists in llms.txt; on-page it depends on the optional fees.note field
   (app/(site)/courses/[id]/page.tsx line 697, conditional render), so pages where that Sanity
   field is empty show a bare number with no attached "as published, subject to change"
   qualifier for an AI engine to quote alongside the figure.
   Fix: make a standard qualifier always render (not conditional on fees.note), e.g. "Fees shown
   are published by the university for the current admission year and may change - confirm
   before paying."

### A4. Entity clarity
Severity: Medium.
Evidence:
- Brand name is consistent everywhere checked ("SuccessMentorix"): sanity/seed/legacy/site.ts
  SITE_NAME, lib/schema.ts organizationSchema() name/legalName, llms.txt, footer, page titles.
  No variant spellings found.
- organizationSchema() (lib/schema.ts lines 32-83) emits one EducationalOrganization node with an
  @id, correctly referenced from every page via siteGraph() (lines 323-332) so all pages resolve
  to a single canonical org entity rather than duplicating it - confirmed on /courses/mba-online
  JSON-LD.
- sameAs is empty and is not even wired into the schema builder. sanity/seed/legacy/site.ts
  line 44: sameAs: [] as string[] (comment explains this is deliberate - no genuine owned profile
  exists yet, and a wa.me link was correctly rejected as not being a real social profile).
  Separately, organizationSchema() in lib/schema.ts never reads s.sameAs at all, so even once
  URLs exist in Sanity, nothing will render them until the schema builder is updated. Confirmed
  no sameAs key in the live JSON-LD output on /courses/mba-online.
  Why it matters: sameAs is one of the clearest machine-readable "this entity is real" signals
  for both Knowledge Graph resolution and LLM grounding; its absence is consistent with (and
  reinforces) minimal external brand presence - see A5.
  Fix (two parts): (1) code - add sameAs to organizationSchema() output in lib/schema.ts when
  s.sameAs is non-empty; (2) content - once a genuine Google Business Profile and/or LinkedIn
  company page exist (see B2), add those URLs to the Sanity site-settings sameAs field.
- No author/byline entities exist, but there is also no blog/editorial content type in the route
  list - authorship signals do not directly apply to a fee-comparison catalogue site. Flagging as
  Low priority / not applicable unless blog content is planned.

### A5. Brand mention / off-site signals
Severity: Needs data.
WebFetch cannot render live Google/Bing SERPs (confirmed by testing a Google search URL - it
returns only the empty search shell). DataForSEO/Ahrefs not connected. Mention counts, directory
listings, and social profile existence are not invented here.
What the codebase confirms as fact: sameAs is empty by design (A4) - the site currently claims
zero verified external profiles. unverifiedMarketingClaims (10,000+ students, 95% success rate,
300+ hiring partners, 55% avg salary hike, in sanity/seed/legacy/site.ts) are correctly excluded
from all structured data, meaning these figures are UI-only marketing copy an AI engine should
not be citing as fact from schema - but nothing stops an LLM from picking them up from page prose
if crawled, which is a possible unverified GEO risk (an AI engine may repeat "10,000+ students
helped" as if verified). Not flagged as a defect since this is a display-copy decision outside
SEO scope, but noting it.
Recommendation, not a finding: given the brief's own correlation table (YouTube about 0.737,
Reddit/Wikipedia high, Domain Rating only about 0.266), and that this looks like a 2022-founded
brand with limited off-site footprint, the highest-leverage GEO investment is likely off-page: a
YouTube channel with short per-university comparison videos, and monitored presence in
India-education forums/subreddits answering real questions using the same verified comparison
data already on the site. Wikipedia notability is unrealistic short-term for a private lead-gen
company - deprioritize.
Action needed: manual verification (Google/Bing search, JustDial/Sulekha/IndiaMART listing
check, GBP existence check) is outside what WebFetch/curl can reliably do here. Marked needs data.

---

## B. Local SEO

### B1. NAP consistency - Kanpur vs Unnao district issue
Severity: High.
Evidence:
- Noida (head office) address, consistent everywhere checked: "A-84, Office No. S6, 2nd Floor,
  Sector 4, Noida, Uttar Pradesh" with postal code 201301 in organizationSchema() output
  (addressLocality "Noida", postalCode "201301") and in llms.txt and the footer.
- Kanpur office address, from sanity/seed/add-kanpur-office.ts (the actual seed patch that
  created this office record), lines 13-22:
    street: "Building No. 12/279, Ground Floor, Gandhi Nagar, Shukla Ganj"
    locality: "Kanpur"
    region: "Uttar Pradesh"
    mapQuery: "12/279 Gandhi Nagar, Shuklaganj, Uttar Pradesh"
  Confirmed rendering identically on both the local build and the live domain fetch of
  https://successmentorix.com/contact: "Kanpur office: Building No. 12/279, Ground Floor, Gandhi
  Nagar, Shukla Ganj, Kanpur, Uttar Pradesh" - in visible text, in the embedded map iframe query,
  and in PostalAddress JSON-LD (addressLocality "Kanpur"). A direct text search for "Unnao" on
  the fetched old-site contact HTML returned zero matches.
The problem: Shuklaganj is a town on the south bank of the Ganga that is administratively part of
Unnao district, not Kanpur Nagar district (Kanpur city proper is on the north bank). The site
(both old live and new build) labels this office locality as "Kanpur" throughout - footer,
contact page, map query string, and structured data - with no mention of Unnao anywhere found.
Why this matters concretely: Google Business Profile verification and the local map pack match a
listing address against real postal/administrative geocoding, not brand-chosen locality labels.
If the actual registered/verifiable postal address for that office resolves to Unnao district in
Google's own geocoder (very likely, since Shuklaganj pin codes and local governance are Unnao's),
a GBP listing created with addressLocality "Kanpur" risks: (a) failed or flagged verification due
to a mismatch between claimed city and geocoded city, (b) the listing surfacing in Unnao/rural
local-pack results instead of the much higher-search-volume "Kanpur" local pack the business
presumably wants, and (c) a NAP-consistency penalty if any third-party directory has ever listed
the same address under Unnao - inconsistent locality across citations is a common cause of
suppressed local rankings.
This is a business/content decision, not something resolvable from code alone - it cannot be
determined from source whether "Kanpur" is a deliberate, informal commercial choice (Shuklaganj
is sometimes referred to commercially as greater Kanpur) or an oversight. What can be said with
confidence: the discrepancy exists, it is the same on old and new builds, and it is not
disclosed or qualified anywhere (e.g. no "Kanpur (Shuklaganj, Unnao district)" phrasing).
Fix: before creating or editing any Google Business Profile for this office, verify the actual
administrative district via an India Post PIN lookup or Google's own geocoder for "12/279 Gandhi
Nagar, Shuklaganj". If it geocodes to Unnao: either (a) list the GBP under the true
city/district to guarantee verification succeeds, using "Kanpur" only as a secondary descriptor
in the business description ("serving Kanpur and Unnao"), or (b) if the office genuinely wants to
rank for "Kanpur" searches, set addressLocality to "Shuklaganj" with "Kanpur" mentioned in a
description/areaServed field instead of overloading addressLocality. This is a Sanity content fix
(the otherOffices office document's locality field) plus a decision the business needs to make
with real geocoding data - flagged High severity because it can cause a wasted GBP verification
attempt if unaddressed, but the correct resolution depends on ground-truth data not available in
this audit.

### B2. Google Business Profile readiness
Severity: Medium.
Evidence / gaps:
- Categories: not applicable to code (GBP category is chosen at listing-creation time) - but the
  recommended primary category given the business model (free counselling, paid by universities,
  EducationalOrganization schema type) is "Educational Consultant", with secondary categories
  such as "Distance Learning Center" or "Education Center" if available. Recommendation only.
- Storefront vs service-area: the business has two real physical offices (Noida, Kanpur) where
  students can walk in, per the contact page's embedded maps and "Get directions" links - this
  supports a storefront-per-office GBP listing rather than service-area-only, once B1's district
  question is resolved for Kanpur.
- Per-office landing pages - gap confirmed: /contact is the only contact route
  (app/(site)/contact/page.tsx); there is no /contact/noida or /contact/kanpur. The single
  /contact page does render both offices with separate headings, addresses, and embedded map
  iframes per office (lines 207-246, looping over each office), which is good for users, but it
  means both future GBP listings would point to the same /contact URL rather than an office-
  specific page, which is a weaker relevance signal for local pack/Maps click-through, and there
  is no page that can independently rank for "SuccessMentorix Kanpur" style local-intent queries.
  Fix: add /contact/noida and /contact/kanpur (or /offices/noida, /offices/kanpur), each with
  that office's own LocalBusiness/ContactPage JSON-LD, address, map, and a short paragraph of
  office-specific copy. Link each from the corresponding GBP listing's website field. Effort:
  Medium (two new routes, reusing existing office data already in SiteSettings.otherOffices).
- Local schema - gap confirmed: organizationSchema() (lib/schema.ts lines 32-83) emits offices as
  generic "Place" nodes inside a location array, not as LocalBusiness entities with their own
  @id, and no geo/GeoCoordinates field exists anywhere in lib/schema.ts (confirmed via search -
  zero matches for geo, latitude, longitude or GeoCoordinates). There is also no per-office
  openingHoursSpecification - hours are only set once at the top-level organization, implying
  both offices share identical hours (unverified whether that is actually true).
  Fix: extend organizationSchema() (or add a new officeSchema() builder) to emit each office as
  LocalBusiness with its own @id, a geo field with real latitude/longitude (once B1 is resolved),
  its own telephone if distinct, openingHoursSpecification, and a parentOrganization back-
  reference to the main org @id. Reference these office @ids from the future per-office contact
  pages. Code location: lib/schema.ts after organizationSchema(); data source:
  SiteSettings.address plus otherOffices[] already present in lib/content/types.ts.

### B3. City pages (/online-degrees/<city>) - doorway risk vs value
Severity: Medium.
Evidence: sanity/seed/legacy/site.ts lines 93-104 lists the 10 targetCities: Delhi, Mumbai,
Bangalore, Hyderabad, Pune, Chennai, Kolkata, Lucknow, Jaipur, Ahmedabad. Neither Noida nor
Kanpur - the two cities where the business has actual physical offices - has a city page. This
is confirmed against llms.txt's "Locations served" section and the footer's city chip list, both
listing the same 10 cities.
Why this matters:
- This is backwards from a local-SEO-value standpoint: the cities with the weakest claim to
  genuine local relevance (no office, no GBP presence, no local phone number, nothing
  distinguishing "online MBA in Mumbai" from "online MBA in Chennai" beyond city-name
  substitution) are the ones that carry real doorway-page risk. Google's guidance specifically
  penalizes pages that exist mainly to rank for geo-modified keywords and funnel everyone to the
  same offer with no substantive local differentiation. Since the degree content, fees,
  universities and eligibility are identical regardless of the student's city (it is all fully
  online), a templated /online-degrees/<city> page is inherently at risk of being thin unless
  each page adds real local value. Whether the current 10 pages already differentiate well or are
  thin was not verified in this pass - unverified, flagged for follow-up.
- Meanwhile the two cities with genuine local relevance (a real staffed office, a real address, a
  real phone, real walk-in capability) - Noida and Kanpur - have no dedicated local page at all,
  only the shared /contact page.
Fix (recommend, not code - a content/IA decision):
1. Add /online-degrees/noida and /online-degrees/kanpur (or fold this into the per-office pages
   from B2) - these have the strongest legitimate local-SEO case of any city on the site because
   there is a real NAP to anchor them to, and they should link to/from the corresponding GBP
   listing.
2. For the existing 10 city pages, verify in a separate content pass that each has non-templated,
   genuinely differentiated content per Google's local/doorway-page guidance; if they are
   template-only with city-name substitution, either consolidate into fewer richer pages, or add
   real per-city substance (recognized local employers, nearby exam/counselling touch-points,
   region-specific content). Not verified in this pass - flag as needs follow-up.
3. Do not remove any of the 10 existing cities without checking current organic performance data
   (not available to this audit, GSC not connected) - removal recommendations should wait for
   that data rather than being made blind.

### B4. Local citations and review strategy
Severity: Medium (strategic gap, no code fix).
Evidence: no review/rating data is collected or displayed as structured data anywhere in
lib/schema.ts (deliberately, per the policy comment at the top of the file - correct decision,
already known-good per the brief). sameAs is empty (A4) - meaning even if the business has
directory listings, they are not currently linked from the site.
Recommendation (not a code fix):
1. Citations: get the business listed with identical NAP (once B1's Kanpur/Unnao question is
   resolved) on JustDial, Sulekha, IndiaMART, and education-specific directories - consistency
   across all of these is what local ranking algorithms weight, not volume.
2. Reviews: given the explicit, correct policy against fabricating AggregateRating/Review schema,
   the only legitimate path is to actually collect Google reviews on the GBP listings (once
   created, see B2) from real students post-counselling, via a simple post-call SMS/WhatsApp
   review-request link - genuine reviews could then be marked up because they would be real
   collected data, unlike the current UI star ratings which are explicitly marketing figures.
   This is a process/ops recommendation, not a code change.
3. Do not add AggregateRating/Review schema until reviews are genuinely collected via GBP or a
   verified review platform - the existing policy is correct and should not be relaxed for local
   SEO purposes.

---

## C. Authority / backlink-readiness (recommendations only - no backlink data available)

Severity: N/A (opportunity list, not a defect).
1. Linkable asset - fee comparison tool. The site already has the core data for this
   (/compare/<pair> pages, per-degree fee tables) but it is packaged as SEO landing pages rather
   than a standalone interactive tool (e.g. compare any 2 of the 4 universities across all shared
   programmes, side by side, exportable). An interactive/embeddable comparison widget is a
   classic, genuinely earnable digital-PR/backlink asset for education-vertical blogs and forums
   to link to. Recommendation only.
2. UGC-DEB approved list / accreditation explainer. The llms.txt "What an online degree is worth
   in India" section already contains genuinely useful, differentiated explainer content (UGC-DEB
   vs general UGC, NAAC vs AICTE vs WES). Turning this into a standalone, regularly updated
   "UGC-DEB entitled universities in India" resource page (going beyond just the 4 partner
   universities, if factually accurate to do so) is a strong link-earning candidate for education
   forums, Quora/Reddit answers, and journalist citations - but this only works if it is honest
   and complete, which is an editorial/business decision outside this audit's scope.
3. Partner/university link opportunities. Each of the 4 partner universities' own sites very
   plausibly list authorized counselling partners/study centres. Whether Amity Online, MUJ, SMU
   and Uttaranchal each list SuccessMentorix (or would agree to) on an official partners page is
   a direct, highly relevant, high-authority backlink opportunity specific to this business
   model - unverified, not checked in this pass (would require visiting each university's site),
   but a clear next step.
4. Digital PR angle: a fee-transparency angle ("what online MBAs actually cost across accredited
   Indian universities this year") pitched to Indian education journalists/EdTech newsletters,
   using the same verified fee dataset already structured in llms.txt - low production cost since
   the data already exists in structured form.

---

## Scores

### AI Readiness (GEO): 74 / 100
Strong technical foundation - SSR-rendered facts in real HTML tables, a genuinely well-built
data-driven /llms.txt with an honest "notes for answer engines" caveat section, correct and
complete AI-crawler allowlisting in robots.txt, and one standout citable pattern (the computed
comparison sentence on /compare/* pages). Held back by: no llms-full.txt, citation-passage length
not tuned on eligibility content (confirmed short) and unverified on FAQ content, sameAs not
wired into the schema builder at all (separate from having no URLs to put in it yet), and
off-site brand-mention presence (YouTube/Reddit/Wikipedia - the strongest citation correlators
per the brief's own table) is unverified and likely minimal for a 2022-founded, low-profile
lead-gen brand.

### Local SEO Readiness: 52 / 100
Two real offices with genuine, differentiated NAP data rendered server-side and in JSON-LD (a
solid base many competitors will not have), but undermined by: the unresolved Kanpur/Shuklaganj
vs Unnao district labeling risk (High severity - could cause a failed or mismatched GBP
verification), no per-office landing pages or office-level LocalBusiness/geo schema, zero city
pages for the two cities that actually have offices while 10 cities with no physical presence do,
and no citation/review infrastructure yet (expected pre-launch, but nothing to build on today
beyond the correct policy of not faking ratings).
