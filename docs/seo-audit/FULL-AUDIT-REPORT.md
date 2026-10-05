# Full SEO Audit — successmentorix.com

**Date:** 30 Sep 2026 · **Scope:** all 63 indexable pages, crawled from the production build and cross-checked against the live
site (`https://www.successmentorix.com`, the same code) · **Business type:** lead-generation / admission counselling for
UGC-DEB online degrees, India, two offices (Noida head office, Kanpur).

Prioritised fixes: **[ACTION-PLAN.md](ACTION-PLAN.md)**. The six specialist reports behind this summary are in
[specialists/](specialists/).

---

## Executive summary

### SEO health score: **66 / 100**

| Category | Weight | Score | Main reason |
|---|---|---|---|
| Technical SEO | 22% | 62 | Solid base, but canonical host ≠ served host on every page, and 17 old URLs 404 |
| Content quality | 23% | 52 | Near-duplicate city pages, no named experts, unsourced superlatives, missing key page types |
| On-page SEO | 20% | 80 | Titles/descriptions/H1s excellent; generic anchors, some cannibalisation |
| Schema / structured data | 10% | 65 | Good identity graph; deprecated HowTo, broken SearchAction, gaps on legal pages |
| Performance (CWV) | 10% | 75 | Real-browser LCP 1.1–2.6 s, CLS 0; popup on load, heavy source images |
| AI search readiness | 10% | 74 | llms.txt, tables and compare-page answer sentences are strong; no sameAs, short answers |
| Images | 5% | 60 | 25 pages without og:image; campus photo used as logo; 3.2 MB source file |
| *Local SEO (not weighted)* | — | *52* | *No Business Profile, district mismatch, hours conflict, no office-city pages* |

### Top 5 critical issues
1. **Canonical/sitemap/schema point to `successmentorix.com`, but the site is served on `www.` and the bare domain redirects there.** This affects all 63 pages.
2. **17 old numbered URLs (`/courses/1–11`, `/universities/1–6`) return 404**, losing whatever rankings and links they had.
3. **The welcome popup covers the fee figure and the main button on first mobile view**, which is an intrusive-interstitial pattern.
4. **No analytics and no confirmed Search Console**, so organic performance and indexing are invisible.
5. **The 10 city pages are 78% identical**, which is the doorway-page risk pattern.

### Top 5 quick wins
1. One Vercel domain setting fixes #1 site-wide.
2. 17 redirect lines fix #2.
3. Deleting one component fixes #3.
4. Removing the HowTo + SearchAction markup cleans structured-data errors on 30+ pages.
5. A default share image fixes og:image on 25 pages.

---

## 1. Technical SEO — 62/100

**Verified passing:**
- **Status and structure:** all 63 URLs return 200 and are in the sitemap; there are no orphan pages and no broken or redirected internal links.
- **Indexing controls:** robots.txt is correct (`/api`, `/studio` blocked; AI crawlers allowed; sitemap referenced). Unknown URLs return a real 404, not a soft 404. `/studio` and the 404 page are noindexed.
- **URL variants:** a trailing slash redirects in 1 hop, and query strings don't create duplicates.
- **Old aliases:** `/courses/mba`, `/amity-university-online` and the removed universities all redirect in 1 hop.
- **Live host behaviour:** mixed-case URLs 308 to lowercase on Vercel. (A specialist flagged this as critical, but that came from the Windows test machine; on production it is not an issue.)
- **Serving:** HSTS (preload-ready), nosniff, referrer and permissions policies and Brotli are in place. Every page is served statically from cache in 3–4 ms, and all content (including FAQ answers) is in the server HTML.

**Findings**
| Sev | Finding | Evidence |
|---|---|---|
| Critical | Canonical host mismatch (C1) | live: `https://successmentorix.com/*` → 308 → `https://www.successmentorix.com/*`; canonicals, sitemap `<loc>`, og:url and `@id` all use the bare host; `lib/site.ts` `SITE_URL` defaults to the bare host and no `NEXT_PUBLIC_SITE_URL` is set |
| Critical | 17 legacy numbered URLs 404 (C2) | [specialists/legacy-url-test.txt](specialists/legacy-url-test.txt); the old link pattern is in commit `eabf865` |
| High | No GA4/GTM or verification tags in the live HTML (H1) | `curl` of the live homepage |
| High | Sitemap `lastmod` = request time on every URL (H4) | `app/sitemap.ts:17` |
| Medium | IndexNow not implemented; no `llms-full.txt` | repo search |
| Medium | 404 page has two robots meta tags | live 404 HTML |
| Medium | `<html lang="en">` vs en-IN elsewhere | `app/layout.tsx` |
| Low | `Host:` directive has a scheme; shared apple-touch icon | `app/robots.ts`, `app/layout.tsx` |

HTML is 107–236 KB per page, mostly the React Server Components payload. It doesn't affect crawling and measured LCP is
good, so this is monitor-only for now.

## 2. Content quality — 52/100

**E-E-A-T (46/100 weighted).** The site advises on ₹75,000–₹4,00,000 decisions but shows no named counsellors or credentials
(the About team section is four role cards), no fee-verification dates, and no outbound citations to UGC-DEB/NAAC. It also makes
unsourced claims: "India's #1 Ranked Online University by QS World Ranking" (Amity tagline), "10,000+ students advised" and
"50,000+ students". The commission model ("paid by universities, never by students") is disclosed, which is a real positive,
but only on About.

**Duplication (measured, 5-word shingle Jaccard):**
- **City pages: average 0.784** (range 0.776–0.812). Every heading and 5 of 6 FAQs are templates with only the city name
  swapped. This is high risk.
- **Programme pages: average 0.363** overall. Same-university pairs reach **0.677** (MUJ BBA↔BCA) because of shared
  narrative blocks.
- **Compare pages: average 0.474**, which is expected for pairwise pages.

**Cannibalisation.** For "amity online mba fees", the programme page, the university page (full fee table) and the MBA hub
all compete. Make the programme page the clear owner (M3).

**Content gaps vs competitors** (volumes need a keyword tool):
- a single all-university fees comparison page
- a "UGC-DEB approved online universities list"
- MBA specialisation pages
- an EMI / education-loan page
- an online-vs-distance explainer
- intake dates / admission deadlines
- exam-mode and placement detail
- a blog / guides section
- Hindi content (a later phase)

## 3. On-page SEO — 80/100

- **Passing:** titles (≤ 60 characters, keyword-first) and descriptions (120–155) are unique on all 63 pages. There is one H1
  per page with no heading skips, breadcrumbs on all inner pages, and descriptive URLs.
- **Generic link text:** anchors like "Syllabus" ×25 and "Syllabus & details" ×25 waste relevance signals on the
  least-linked pages. The programme pages have 4–5 inbound internal links each.
- **One slug outlier:** `/courses/mba-amity-university` breaks the naming pattern. Leave it as is; renaming would throw away
  its history.

## 4. Structured data — 65/100

- **Passing:**
  - One EducationalOrganization and one WebSite node, referenced by `@id` from every page, with no dangling references.
  - Course `offers` prices match the visible fees.
  - ISO durations and E.164 phone format are correct.
  - The logo meets size rules.
  - Both offices appear as `location` Places.
  - No self-serving ratings.
- **Issues:**
  - Deprecated HowTo markup on 30 pages, including the doubled "Online Online" name.
  - SearchAction points at a search that doesn't work: `/courses?search=mba` returns byte-identical HTML.
  - Legal pages emit no JSON-LD.
  - Opening hours conflict with the visible FAQ (and "9:00" should be "09:00").
  - Course markup lacks courseSchedule and offer validity.
  - No `sameAs`.
- FAQPage markup stays: FAQ rich results are limited to government and health sites since 2023, but the markup still helps AI
  answer engines.

Corrected JSON-LD examples are in [specialists/schema.md](specialists/schema.md).

## 5. Performance — 75/100

**Real browser** (Playwright, 390 px mobile, 4× CPU throttle, 1.6 Mbps / 150 ms network):

| Page | LCP | LCP element |
|---|---|---|
| Home | 2.5–2.6 s | hero image |
| University (Amity) | 1.3–1.4 s | intro paragraph |
| MBA hub | 1.2–1.3 s | intro paragraph |
| City (Delhi) | 1.1 s | intro paragraph |

CLS is 0 on every page tested.

**Lighthouse (simulated)** reports LCP 6.3–7.1 s with FCP 1.1 s and render-blocking savings of only 30–50 ms. That gap is a
simulation artifact; the real browser paints the LCP element at first paint. The specialist's "render-blocking CSS is the
cause" diagnosis is **not** supported by its own data, and is not in the action plan.

**Real items:**
- The popup opens on load (C3).
- ScrollLeadPopup, FooterWelcomePopup and the toast library load on every page.
- The contact page carries ~485 KB of Google Maps weight (two embeds).
- Source images are large: `SM1.png` 3.2 MB, `SMLogo.png` 676 KB, campus JPEGs 0.7–1.1 MB. Next/image resizes what visitors
  download, but share images and the Organization logo use the originals.

**Field Core Web Vitals:** needs data (PageSpeed Insights quota exhausted; no CrUX/GSC access).

## 6. Mobile & UX — (feeds Performance/Content)

- **Passing:**
  - No horizontal page overflow.
  - Wide fee tables scroll inside their own containers.
  - The H1 and value proposition are above the fold on all 7 templates.
  - The mobile menu works, and all form fields have labels.
- **Issues:**
  - **FooterWelcomePopup** (C3) opens on load, gated only by `sessionStorage`, and sits over the content (screenshot:
    [screenshots/amity-university_mobile_fold.png](screenshots/amity-university_mobile_fold.png)).
  - **ScrollLeadPopup** waits 3 minutes, so it's acceptable.
  - **Accessibility:** tap targets under 44 px (menu 28 px, popup close 28 px), 9–11 px text (header tagline, badges),
    no `<main>` landmark, no skip link.

## 7. AI search readiness — 74/100

- **Strong:**
  - Accurate, fact-dense `llms.txt`.
  - Fees in real HTML tables.
  - Compare pages generate self-contained answer sentences ("For the MBA specifically, Manipal University Jaipur costs
    ₹1,80,000 … against ₹2,25,000 at Amity").
  - All major AI crawlers are allowed.
- **Gaps:**
  - Short, context-dependent passages (eligibility ~35 words).
  - No standard date/qualifier line under fee tables.
  - No `sameAs` or other off-site entity signals.
  - No `llms-full.txt`.
  - Unsourced marketing figures in the prose, which AI engines may repeat.

## 8. Local SEO — 52/100 (not weighted)

- No Google Business Profile is referenced anywhere.
- Kanpur office: Gandhi Nagar, Shukla Ganj is in **Unnao district**. Use the postal form for the Business Profile and match it
  on the site.
- Hours: Site settings says 9:00–18:00, while the contact FAQ says 10:00–19:00.
- There are no city pages for Noida or Kanpur, the two cities with real offices, which are exactly where local-pack rankings
  are winnable.
- There's no review programme. Ask real students for Google reviews after admission, and never incentivise or fake them.

## 9. Images — 60/100

- **Passing:** all 138 images have alt text; dimensions or `fill` are set; next/image serves AVIF/WebP.
- **No share image on 25 pages:** every listing, city, compare, About, Contact and legal page is missing og:image.
- **Oversized share images:** the ones that exist are full-size originals rather than 1200×630.
- **Photo in the logo slot:** university pages show a shrunk campus photo where the logo belongs, so the alt text says
  "logo" for a photo.

---

## Method & limits

- Crawled 63 URLs from the production build (`next start`) and diffed them against the live sitemap. The live site runs the
  same code.
- Six specialist passes: technical, content, schema, performance (Lighthouse), mobile/visual (Playwright) and GEO/local.
- Every Critical/High claim was re-verified against the live site or the raw data. Two specialist claims were **corrected**:
  the "critical" case-sensitivity finding was a Windows artifact, and the "render-blocking CSS causes 6 s LCP" diagnosis
  didn't hold.
- Not measured: rankings, search volumes, backlinks, GSC index coverage and CrUX field data. Tool access is missing; see H1.
