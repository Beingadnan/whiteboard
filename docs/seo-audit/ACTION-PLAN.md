# SEO Action Plan — successmentorix.com

Audit date: 30 Sep 2026 · Full findings: [FULL-AUDIT-REPORT.md](FULL-AUDIT-REPORT.md)

**SEO health score: 66 / 100.** The technical base is strong: every page is statically
built, titles and descriptions are tuned, and there are no broken links. The score is held back by
three problems that are costing rankings right now, plus weak trust signals and thin coverage of
the searches competitors win.

Owner key: **Code** = developer change · **Studio** = edit in Sanity (/studio) · **You** = account or
hosting setting only you can change.

---

## Critical — fix this week (actively costing rankings)

| # | Issue | Evidence | Fix | Owner |
|---|---|---|---|---|
| C1 | **Every canonical tag points at a URL that redirects.** The live site is served on `https://www.successmentorix.com`. Canonical tags, the sitemap, `og:url` and JSON-LD `@id`s all declare `https://successmentorix.com/…`, which 308-redirects to the www version. Google gets two conflicting answers for which URL is real, on all 63 pages. | `curl -I https://successmentorix.com/` → 308 to `www`; live `/courses/mba-online` has `<link rel="canonical" href="https://successmentorix.com/courses/mba-online">`; the live sitemap lists 63 non-www URLs | Pick one host. **Recommended:** in Vercel → Domains, make `successmentorix.com` primary and redirect `www` to it; that matches every tag already emitted. (Alternative: set `NEXT_PUBLIC_SITE_URL=https://www.successmentorix.com` and redeploy.) Then re-submit the sitemap in Search Console. | You |
| C2 | **Old numbered URLs return 404.** The first version of the site linked `/courses/1` … `/courses/11` and `/universities/1` … `/universities/6`. All 17 now 404, losing any rankings and links they earned. | Tested live: all 17 return 404. Old link pattern is `` `/courses/${course.id}` `` in commit `eabf865`. | Add 17 permanent redirects in `next.config.ts` (mapping below). | Code |
| C3 | **Welcome popup covers the fee and main button on every first mobile visit.** It opens instantly on load, including for visitors arriving from Google, and on university pages it hides "Fees from ₹19,200" and "Get free counselling". Google treats content-covering popups on arrival as a page-experience negative, and the popup only repeats the site name. | `app/components/FooterWelcomePopup.tsx:16-22` opens on mount; screenshot `amity-university_mobile_fold.png` | Remove it (recommended; it adds nothing), or show it only after 15 s or 30% scroll and never over page content. | Code |

**C2 redirect map** (old ID → current page):

| Old URL | Redirect to |
|---|---|
| /courses/1 | /courses/mba-amity-university |
| /courses/2, /courses/9 | /courses/online-mba-manipal-university-jaipur |
| /courses/3 | /courses/online-bba-amity-university |
| /courses/4 | /courses/online-mca-amity-university |
| /courses/5 | /courses/online-bca-amity-university |
| /courses/6 | /courses/online-mcom-amity-university |
| /courses/7 | /courses/online-bcom-amity-university |
| /courses/8 | /courses/online-ma-amity-university |
| /courses/10 | /courses/online-mba-sikkim-manipal-university |
| /courses/11 | /courses/online-mba-uttaranchal-university |
| /universities/1 | /universities/amity-university |
| /universities/2 | /universities/uttaranchal-university |
| /universities/3 | /universities/sikkim-manipal-university |
| /universities/4 | /universities/manipal-university-jaipur |
| /universities/5, /universities/6 | /universities (MIT and Mangalayatan were removed) |

---

## High — fix within 2 weeks

| # | Issue | Fix | Owner |
|---|---|---|---|
| H1 | **No analytics and no confirmed Search Console.** The live HTML has no GA4/GTM tag and no verification meta tags. Nothing about organic traffic can be measured, and indexing problems like C1 go unseen. | Create GA4 and add it to the site. Verify the domain in Google Search Console and Bing Webmaster Tools (DNS verification is best), then submit `/sitemap.xml`. Share the GSC access so the next audit can use real data. | You + Code |
| H2 | **The 10 city pages are ~78% identical** (measured 5-word overlap 0.784). Only the city name changes, which is the pattern Google's doorway-page policy targets. There are also no pages for Noida or Kanpur, where the offices actually are. | Write 150–250 words of genuinely local copy per city in Studio (City pages → Custom introduction + FAQs). Add **Noida** and **Kanpur** city pages that feature the real office. Consider removing cities with nothing local to say. | Studio (+ Code for Noida/Kanpur office blocks) |
| H3 | **Weak trust signals (E-E-A-T) for a big-money education decision.** No named counsellors, no "fees last verified" date, and unsourced claims: "India's #1 Ranked Online University by QS", "10,000+ students advised", "50,000+ students". | Add real counsellor names, photos and credentials to the About page. Add a *Fees last verified* date per university and show it beside every fee table. Source the QS claim with a link or soften it. | Code (fields) + Studio (content) |
| H4 | **Sitemap `lastmod` is always "now"**, so Google learns to ignore it and can't tell which pages changed after a fee update. | Fetch Sanity's `_updatedAt` in the catalog query and use it per URL in `app/sitemap.ts`. | Code |
| H5 | **Structured-data errors:** HowTo markup on 30 pages (Google dropped HowTo results in 2023); its name reads "…Amity University Online **Online**"; the WebSite search box points at `/courses?search=`, which does nothing. | Remove `howToSchema` calls. Remove `potentialAction` from `websiteSchema` until search exists. | Code |
| H6 | **Local business details conflict:** (a) counselling hours are 9:00–18:00 in Site settings (edited 29 Sep) but the contact FAQ says "10:00 AM to 7:00 PM", and Google sees both; (b) the Kanpur office is on Gandhi Nagar, Shukla Ganj, which is officially **Unnao district**, and a Google Business Profile address that doesn't match postal records often fails verification. | (a) Decide the real hours and make Site settings and the contact FAQ match. Write "09:00", not "9:00". (b) For the Business Profile use the postal form (Shuklaganj, Unnao 209861), and mirror it on the site. | Studio + You |
| H7 | **25 pages have no share image** (og:image): every city, compare and listing page, About, Contact and the legal pages. Shares on WhatsApp and LinkedIn show a bare link, and they miss Google Discover eligibility. | Add a default 1200×630 branded image in the root layout, plus a generated image per compare/city page (`opengraph-image.tsx`). | Code |
| H8 | **Missing the pages competitors rank with:** (1) one fees-comparison table for all universities × degrees, (2) a "UGC-DEB approved online universities list 2027" page, (3) Online MBA specialisation pages (HR, Finance, Marketing, Business Analytics…), (4) EMI / education-loan page, (5) online vs distance explainer. Items 1, 2 and 4 reuse data already in Sanity. | Build 1 and 2 first (low effort, high intent), then MBA specialisations. Check volumes with a keyword tool before blog or Hindi content. | Code + Studio |

---

## Medium — this month

| # | Issue | Fix | Owner |
|---|---|---|---|
| M1 | Privacy, terms and refund pages emit no structured data at all (no Organization or breadcrumb) | Wrap `LegalPage` output in `siteGraph()` with a breadcrumb | Code |
| M2 | Generic link text: "Syllabus" ×25 and "Syllabus & details" ×25 | Use descriptive anchors, e.g. "Amity Online MBA syllabus & fees" | Code |
| M3 | University pages repeat each programme's full fee table, so they compete with the programme page for "amity online mba fees" | Keep the full table on programme pages. On university pages show the summary rows, each linking to its programme page (links already exist, so the main change is emphasis). | Code |
| M4 | Course markup lacks recommended fields (courseSchedule / intake, offer validity) | Add an "Intakes" field (Jan/Jul) and fee-valid-until in Studio, then emit them | Code + Studio |
| M5 | No `sameAs` and no Google Business Profile, so the brand is thin as an entity | Create GBP (Noida first), a LinkedIn company page and a YouTube channel; add a `sameAs` field and emit it | You + Code |
| M6 | Programme pages at the same university are ~67% identical (e.g. MUJ BBA vs BCA) | Write degree-specific highlights, careers and outcomes per programme in Studio | Studio |
| M7 | `<html lang="en">`, while OG and the manifest say en-IN | Set `lang="en-IN"` | Code |
| M8 | No `<main>` landmark and no skip link; tap targets under 44 px (menu button 28 px); 9–11 px text in the header tagline and badges | Wrap page content in `<main id="main">` and add a skip link. Enlarge the menu button and popup close button. Raise tiny text to 12 px or more. | Code |
| M9 | Oversized source images: `SM1.png` 3.2 MB, `SMLogo.png` 676 KB (used as the logo and organisation image), campus JPEGs 0.7–1.1 MB. The university "logo" slot shows a shrunk campus photo. | Compress the sources. Upload real university logos in Studio (University → image), or add a separate logo field. | Code + Studio |
| M10 | Answers are short for AI citations: eligibility is ~35 words under a non-question heading, and fee tables have no standard date/qualifier line | Rewrite eligibility as 120–160 self-contained words with a question heading. Always show "Fees as published by the university for the {year} intake; confirm before paying." | Studio + Code |
| M11 | No IndexNow, so Bing and Yandex wait for their own crawl after edits | Ping IndexNow from `/api/revalidate` on publish | Code |
| M12 | No `llms-full.txt` for AI crawlers | Add a route with full FAQs, syllabi and admission steps | Code |
| M13 | 404 page emits two robots meta tags | Drop the explicit `robots` from `app/not-found.tsx` (Next already adds noindex) | Code |
| M14 | Commission disclosure only appears on About | Add a one-line disclosure near the forms on programme and compare pages | Code/Studio |

## Low — backlog

- `robots.txt` `Host:` line includes `https://`; it should be the bare host.
- Apple touch icon reuses the full logo PNG; add a 180×180 icon.
- `/courses/mba-amity-university` breaks the `online-<degree>-<university>` slug pattern. **Don't rename it** (it has history); leave it as is.
- `/studio` is publicly reachable (normal for Sanity; login is enforced by Sanity itself).
- An image sitemap and HSTS preload submission are optional.

## What's already strong (keep it)

- All 63 pages are statically served (3–4 ms from cache), return 200, are in the sitemap, and have zero broken links.
- Titles and descriptions: unique, keyword-first, within Google's limits.
- One H1 per page, no heading skips; all images have alt text.
- Canonicals are self-referencing (once C1 is fixed).
- Old alias URLs (`/courses/mba`, `/amity-university-online`, removed universities) redirect in one hop.
- Mixed-case URLs redirect to lowercase on Vercel.
- Security headers, HSTS and Brotli compression are in place.
- Fee tables are real HTML tables, easy for Google and AI engines to extract.
- AI crawlers are allowed and `llms.txt` is accurate.
- No fake review or rating markup.
- Real-browser LCP on throttled mobile: **1.1–1.4 s** on inner pages and **2.5 s** on the homepage; layout shift **0**.

## Needs real data (not available to this audit)

Rankings, search volumes, backlinks, Search Console indexing and Core Web Vitals field data were
out of reach: no Search Console, CrUX, DataForSEO or Ahrefs access, and PageSpeed Insights hit its
anonymous daily quota. After H1, re-run with GSC access to confirm what Google actually indexes.
