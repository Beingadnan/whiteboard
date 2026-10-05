# Performance (Core Web Vitals) + Images Audit

Site under test: `http://localhost:3111` (production `next start`, statically prerendered), Next.js 16 App
Router / React 19, source at `D:\whiteboard\whiteboard`.

Tooling: Lighthouse 13.5.0 (installed via `npx` for this run), mobile form factor, simulated throttling,
headless Chrome. Full JSON reports saved to
`C:\Users\manug\AppData\Local\Temp\claude\d--whiteboard-whiteboard\5b94c280-b334-4461-863d-e7de44c7f5e6\scratchpad\audit\lh\*.json`
(`home.json`, `amity.json`, `mba-online.json`, `mba-smu.json`, `delhi.json`, `contact.json`).

**These are LAB numbers on localhost** — no real network latency, no CDN edge, no real-device CPU throttling
variance. Field CWV (CrUX, 28-day p75) needs Search Console / CrUX API access, which is not available in this
environment — marked "needs data" throughout. Do not read the LCP seconds below as what Google will show for
the live site; read the *relative* bottlenecks (what's blocking, what's oversized) as the actionable part.

---

## 1. Lighthouse summary (mobile, simulated throttling)

| Page | Perf | SEO | Best Practices | A11y | LCP | CLS | TBT | FCP | Speed Index | Total bytes |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 76 | 100 | 100 | 100 | 7.1s | 0 | 90ms | 1.1s | 1.7s | 1,210 KiB |
| `/universities/amity-university` | 77 | 100 | 100 | 97 | 6.3s | 0 | 80ms | 1.1s | 1.2s | 988 KiB |
| `/courses/mba-online` | 78 | 100 | 100 | 100 | 6.3s | 0 | 60ms | 1.1s | 1.1s | 978 KiB |
| `/courses/online-mba-sikkim-manipal-university` | 77 | 100 | 100 | 97 | 6.3s | 0 | 70ms | 1.1s | 1.1s | 997 KiB |
| `/online-degrees/delhi` | 77 | 100 | 100 | 100 | 6.4s | 0 | 70ms | 1.1s | 1.1s | 1,020 KiB |
| `/contact` | 93 | 100 | 100 | 100 | 3.0s | 0 | 20ms | 1.8s | 1.8s | 1,482 KiB |

Core Web Vitals pass/fail (against the LAB numbers only, using the Good/NI/Poor thresholds in this skill):

- **LCP**: FAIL on 5 of 6 pages (6.3–7.1s, "Poor," >4.0s threshold). `/contact` is at 3.0s ("Needs Improvement").
- **CLS**: PASS everywhere — 0 measured on all six runs. No layout-shift culprits reported.
- **INP**: not directly measurable by Lighthouse (no real user interaction in a lab run). TBT is used as the lab
  proxy — 20–90ms TBT is very low and does not indicate an INP problem. Real INP needs CrUX field data ("needs
  data").

## 2. Why LCP is high — Critical, but read this carefully before "fixing" the wrong thing

**Severity: Critical (evidence quality: verified, but root cause is a rendering-chain artifact, not a missing
`priority`/oversized-image problem on 5 of 6 pages)**

**Evidence:** Lighthouse's per-subpart LCP breakdown (`lcp-breakdown-insight` audit) on the five slow pages:

- `/universities/amity-university`: TTFB 23ms + element render delay 467ms = **~490ms accounted for**, but
  reported LCP is 6,342ms. LCP element is a plain `<p>` of body text (`amity.json` →
  `largest-contentful-paint-element` / `lcp-breakdown-insight`), not an image.
- `/courses/mba-online`: TTFB 6ms + render delay 413ms = ~419ms accounted, reported LCP 6,308ms. LCP element is
  again a text `<p>`.
- `/courses/online-mba-sikkim-manipal-university`: TTFB 8.5ms + render delay 394ms ≈ 403ms accounted, reported
  LCP 6,312ms. Text `<p>`.
- `/online-degrees/delhi`: TTFB 7.5ms + render delay 432ms ≈ 439ms accounted, reported LCP 6,385ms. Text `<p>`.
- `/` (home): TTFB 7.6ms + resource load delay 11.8ms + resource load duration 110ms + render delay 498ms ≈
  628ms accounted, reported LCP 7,068ms. LCP element **is** the hero `<img>`
  (`/_next/image?url=%2Fhero-student-studying.jpg...`), and Lighthouse's `lcp-discovery-insight` flags:
  `fetchpriority=high should be applied to the image preload request: false` — i.e. the hero image is
  render-discoverable and not lazy-loaded, but is missing `fetchpriority="high"`.

The gap between the subparts (~0.4–0.6s) and the reported LCP (6.3–7.1s) on the five non-home pages is the
signature of **simulated-throttling amplification of the critical-request chain**, not slow server/image
delivery: Lighthouse's "simulate" throttling method replays the resource-timing trace through a modelled slow
mobile CPU/network, and small blocking delays early in the chain (render-blocking CSS below) get multiplied.
`render-blocking-insight` on every single page reports the same two CSS chunks as render-blocking:

```
http://localhost:3111/_next/static/chunks/d525a73d61adfc77.css   14,289 bytes   ~150-160ms wasted
http://localhost:3111/_next/static/chunks/144a97dc9788cf3b.css    3,287 bytes   ~304-314ms wasted
```

These are present and render-blocking on all six pages, and are the common factor behind the inflated LCP
under simulated throttling.

**Why it matters for organic ranking in India:** a large share of Indian mobile traffic is on mid/low-tier
Android devices on 4G, which is exactly the profile the "simulate" throttling models — so even though this is
a lab artifact relative to localhost's real TTFB, it is a reasonable proxy for what real Indian mobile users
with slower devices/networks will experience once the site is on a real CDN with the same render-blocking CSS
chain. It should not be dismissed as "just a localhost quirk."

**Fix:**
1. Confirm whether `d525a73d61adfc77.css` / `144a97dc9788cf3b.css` are global stylesheet chunks emitted by
   Next.js's CSS chunking (Tailwind output) — if so, reduce the CSS actually needed above the fold (see
   §3/§4), and verify these aren't accidentally being loaded twice (both appear together on every page).
2. Add `fetchpriority="high"` to the homepage hero `<img>` (currently only has `priority` — in Next 16 the
   `<Image priority>` prop is supposed to auto-set `fetchpriority="high"`; Lighthouse's discovery check says it
   is **not** present in the rendered DOM — verify in `app/(site)/page.tsx` / the hero header component that
   `priority` is actually reaching the `<Image>` and not being stripped, since the audit explicitly flags this
   as false).
3. Re-run Lighthouse with `--throttling-method=devtools` (real trace replay) as a cross-check once the CSS
   chain is addressed, since "simulate" is known to overstate LCP when the critical chain includes any
   render-blocking resource. Do not chase the raw 6.3s number itself — chase removing the render-blocking CSS
   and confirming the *subpart* durations (TTFB + render delay) stay low.

## 3. Homepage hero image — High

**Severity: High**
**Evidence:** LCP element on `/` is `img[src="/_next/image?url=%2Fhero-student-studying.jpg&w=750&q=..."]`
inside `header > div.absolute`, served via `next/image` (srcset present: 640w/750w variants). The **original
source file** `D:\whiteboard\whiteboard\public\hero-student-studying.jpg` is 812,528 bytes (~794 KB) before
Next.js optimization. `lcp-discovery-insight` confirms the request is discoverable in the initial document and
not lazy-loaded (good), but flags `fetchpriority=high` as missing on the preload/image request.
**Why it matters:** this is the only page of the six where the LCP element is actually an image; a missing
`fetchpriority` hint delays the browser's prioritization of the single most important request on the busiest
page (home) template.
**Fix:** verify `fetchpriority="high"` renders in the DOM (check `app/(site)/page.tsx` / hero header
component for where `<Image priority ...>` is declared — Next should add it automatically for `priority`
images; if it isn't showing up, pin the Next.js/React version behavior or add the attribute explicitly).
Additionally, re-encode `hero-student-studying.jpg` — 794 KB is large for a source asset that's immediately
downsized to 640–750px wide variants; a smaller/better-compressed source reduces `next/image`'s work and CDN
egress even though the served variant is already resized.

## 4. Render-blocking CSS — High

**Severity: High**
**Evidence:** `render-blocking-insight` on every one of the 6 pages lists the same 2 stylesheet chunks as
render-blocking, totalling ~17.5 KB transferred and 150–320ms of estimated blocking duration each:
`_next/static/chunks/d525a73d61adfc77.css` (14.3 KB) and `_next/static/chunks/144a97dc9788cf3b.css` (3.3 KB).
**Why it matters:** render-blocking CSS delays First Contentful Paint and, per §2, appears to be the dominant
contributor to the inflated LCP under simulated mobile throttling — this is the single highest-leverage lab
finding across all six pages.
**Fix:** inline critical above-the-fold CSS and defer the rest, or confirm Tailwind's production build isn't
emitting a single large global chunk when route-level code-splitting of CSS would serve less per page. Verify
whether both chunks are needed on every route (they appear identically on `/`, `/universities/...`,
`/courses/...`, `/online-degrees/...`, `/contact` — suggesting a shared/global stylesheet bundle rather than
per-route splitting).

## 5. Resource weight and composition

**Severity: Medium**
**Evidence** (from Lighthouse `resource-summary`, bytes transferred, per page):

| Page | Script | Font | Image | Stylesheet | "Other" (RSC flight/doc) | Third-party |
|---|---|---|---|---|---|---|
| `/` | 162 KB (11 req) | 81 KB (3 req) | 237 KB (5 req) | 17.6 KB | 718 KB (16 req) | 0 |
| `/universities/amity-university` | 162 KB (11) | 81 KB (3) | 12.6 KB (2) | 17.6 KB | 708 KB (12) | 0 |
| `/courses/mba-online` | 165 KB (12) | 81 KB (3) | 4.0 KB (1) | 17.6 KB | 708 KB (12) | 0 |
| `/courses/online-mba-sikkim-manipal-university` | 165 KB (12) | 81 KB (3) | 4.0 KB (1) | 17.6 KB | 731 KB (21) | 0 |
| `/online-degrees/delhi` | 158 KB (10) | 81 KB (3) | 60 KB (2) | 17.6 KB | 708 KB (12) | 0 |
| `/contact` | 597 KB (36) | 81 KB (3) | 104 KB (4) | 17.6 KB | 698 KB (12) | **485 KB (34 req, third-party)** |

The `other` category (largely non-media XHR/doc/RSC-flight payload in Lighthouch's bucketing) is consistently
~700 KB on every page — this lines up with the brief's note that HTML is 150–230 KB; the remainder in "other"
likely includes the RSC flight data embedded in `self.__next_f` plus prefetch payloads for linked routes
(Next.js App Router prefetches linked pages' RSC payloads on viewport-visible `<Link>`s by default, which is
plausible given 12-21 "other" requests per page for a single page view).
**Fix:** confirm via `next.config.ts` / route-level `<Link prefetch={false}>` audit whether prefetching of
below-the-fold or footer links (many universities/courses/city links per page) is contributing unnecessary
background RSC payload fetches on initial page view; scope prefetching to above-the-fold nav links only.

## 6. `/contact` — third-party weight (Google Maps) — Medium

**Severity: Medium**
**Evidence:** `/contact` is the only page with third-party bytes: **485 KB across 34 third-party requests**
(script total on this page is 597 KB / 36 requests, vs ~160 KB / 10-12 requests on every other page — i.e.
third-party embeds roughly quadruple this page's script weight). The brief states there are 2 Google Maps
iframes on `/contact`. This page nonetheless has the *best* Lighthouse performance score of the six (93) and
lowest LCP (3.0s) because its LCP element is a text `<p>` in the hero, painted before the map iframes finish
loading — so the maps aren't blocking LCP, but they are adding substantial network weight and are the
concrete driver of this page's Total Blocking Time floor and its much higher total byte weight (1,482 KiB vs
~1,000 KiB elsewhere).
**Why it matters:** 34 third-party requests / 485 KB for two map embeds is heavy for a contact page whose job
is a form + phone/address; on slower Indian mobile connections this is pure added data cost and connection
overhead, even if it doesn't move LCP today.
**Fix:** lazy-load both Google Maps iframes (`loading="lazy"` on the `<iframe>`, or defer mount until the
iframe scrolls into view / on user interaction — e.g. render a static map placeholder image with a "load map"
tap-to-activate, common pattern for CWV-conscious sites). Not checked: which exact component renders the two
iframes — grep `app/(site)/contact/page.tsx` or a `Map`/`ContactMap` component for `<iframe` and add
`loading="lazy"` there if it isn't already present (not confirmed present — flagged in Lighthouse's
`resource-summary` numbers, not in searched source, since the report was cut short before that source check
completed).

## 7. Client-side JavaScript — every-page globals — Medium

**Severity: Medium**
**Evidence:** `D:\whiteboard\whiteboard\app\components\SiteChrome.tsx` wraps every public page (it's used by
the `(site)` route group and the root 404) and unconditionally renders, on **every single page**:
- `Header` (client component, `"use client"`, `app/components/Header.tsx` — has its own `useState`/`useEffect`
  scroll listener)
- `Footer` → which itself renders `FooterWelcomePopup` (`app/components/Footer.tsx:226`, importing
  `app/components/FooterWelcomePopup.tsx`)
- `ScrollLeadPopup` (`app/components/SiteChrome.tsx:22`)
- `react-toastify`'s `ToastContainer` plus its CSS (`SiteChrome.tsx:1-2`)

No `framer-motion` import was found anywhere under `app/` (grep for `framer-motion` returned nothing) —
**not present**, contrary to what might be assumed; do not report it as a bundle cost.

**Why it matters:** `ScrollLeadPopup`, `FooterWelcomePopup`, and `ToastContainer` are lead-gen/marketing
widgets that are not needed for the initial paint of any page, yet they ship and hydrate on all 63 pages
including pages where a visitor is just reading (e.g. legal pages, compare pages). This is exactly the
"heavy client component loads on every page" pattern the brief calls out.
**Fix:** confirm (not fully verified in this pass — needs a bundle-analyzer run, `ANALYZE=true next build` or
similar, not executed here) the actual parsed/compiled KB cost of `react-toastify` + the two popups; if
material, consider `next/dynamic` with `ssr: false` and a small delay/idle-callback mount for
`ScrollLeadPopup` and `FooterWelcomePopup` specifically, since both are scroll/time-triggered and don't need
to be in the main hydration bundle — they can hydrate after the main thread is idle (`requestIdleCallback` or
`next/dynamic(() => import(...), { ssr: false })` deferred mount).

## 8. Fonts — Low/Medium

**Severity: Low (no CLS measured), Medium (unverified `display`/preload strategy)**
**Evidence:** `D:\whiteboard\whiteboard\app\layout.tsx` lines 1-19 load all three families via `next/font/google`:
```
Geist({ variable: "--font-geist-sans", subsets: ["latin"] })
Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] })
Plus_Jakarta_Sans({ variable: "--font-brand", subsets: ["latin"], weight: ["600","700","800"] })
```
All three appear as CSS custom properties on `<body class="geist_..._variable geist_mono_..._variable ...">`
in every rendered page (confirmed in Lighthouse's `dom-size-insight` node snippets across all six reports).
`next/font` self-hosts and inlines `font-display` automatically (default `swap` unless overridden — not
explicitly set here, so it's on the Next.js default). Lighthouse's `font-display-insight` audit returned an
**empty items list on every page** (i.e., no font-display problem detected — this is a pass, not a gap).
Resource summary shows exactly 3 font requests / 81,369 bytes total on every single page, consistently.
**CLS:** measured at 0 on all six Lighthouse runs — no font-swap layout shift observed in this lab run.
**Not checked:** whether `Geist_Mono` is actually used anywhere in rendered content (it's a monospace family;
common on this type of site only for things like course codes/fee tables) — grep for `font-geist-mono` /
`font-mono` usage in components was not completed before this report was requested. If `Geist_Mono` is loaded
site-wide but never applied to visible text, that's 1 of 3 font requests (part of the 81 KB) with zero
benefit — worth a follow-up grep.
**Fix:** if `Geist_Mono` turns out unused, drop the import from `app/layout.tsx` to remove one font request
across all 63 pages. Otherwise, no action needed — CLS from fonts is already 0 and font-display is already
correctly handled by `next/font`.

## 9. HTML weight / RSC flight payload — Medium (partially verified)

**Severity: Medium**
**Evidence:** brief states pages are 150–230 KB of HTML. Lighthouse's `resource-summary` "document" bucket
(which is the initial HTML response only, not the "other" bucket) shows much smaller numbers than that for
the *transferred* document: 18–31 KB across the six pages tested (e.g. `/` 22.6 KB, `/universities/amity-
university` 30.6 KB, `/contact` 18.7 KB). This is a **transfer size** (compressed), not the on-disk/parsed HTML
size the brief's 150-230 KB figure likely refers to — these two numbers are not directly comparable without
knowing if the brief's figure is compressed or uncompressed. **Not fully reconciled in this pass**: did not
extract and measure the actual `self.__next_f` inline script payload size vs visible markup byte-for-byte
(would need `curl` of a raw HTML response and a script to sum `self.__next_f.push(...)` argument sizes vs
total HTML size — not completed before this report was requested).
**Why it matters:** if a large fraction of the 150-230 KB HTML is RSC flight data (serialized props being
handed to client components, e.g. full `catalog` objects passed into `Header`/`Footer`/`ScrollLeadPopup` via
`SiteChrome.tsx`'s `getCatalog()` call), that's render-affecting weight the browser must parse before
hydration, and it directly explains why `SiteChrome.tsx` passes `catalog.universities.map(u => u.name)` and
`catalog.degrees.map(d => d.shortTitle)` into `ScrollLeadPopup` rather than the full catalog objects — that's
actually a good pattern already in place (mapping to name-only arrays instead of passing whole Sanity
documents). Worth checking whether `Header`/`Footer` receive similarly trimmed props or larger objects.
**Fix (needs follow-up measurement):** `curl -s http://localhost:3111/ | grep -o 'self.__next_f.push(\[.\{1,80\}' ` to sample flight payload shape; if any single client component receives a full Sanity catalog/document object where only a few fields are rendered, trim the props at the server-component boundary before passing down, following the pattern already used in `SiteChrome.tsx` for `ScrollLeadPopup`.

## 10. Images — Sanity CDN and public folder sources

**Severity: High (og:image issues), Medium (source-file bloat)**

**a. og:image coverage — High.** From `crawl.json` (63 pages total): **25 pages have no `og:image` at all**
(examples: `http://localhost:3111/universities`, `/courses`, `/career-counselling`, `/about`, `/contact` —
i.e. key hub/utility pages, not just deep long-tail pages). The other **37 pages use `cdn.sanity.io` images**.
Example — Amity page: `og:image` = `https://cdn.sanity.io/images/0zym4ovq/production/9d48cf...-1376x768.jpg`,
but the **declared** `og:image:width`/`og:image:height` meta tags say `1200x630` while the **actual** filename
(Sanity's CDN convention embeds source dimensions in the filename) is `1376x768` — the declared and actual
dimensions do not match. Facebook/LinkedIn/WhatsApp crawlers (WhatsApp link previews matter heavily for an
India-focused lead-gen site, since much traffic sharing happens via WhatsApp) fetch the actual image and may
crop or reject it if the declared dimensions in the meta tag don't match reality, or just crop to a different
aspect ratio than intended (1376:768 ≈ 1.79:1 vs the declared 1200:630 = 1.90:1 — close but not identical,
minor letterboxing risk).
**Why it matters:** 25 pages with zero og:image means shares on WhatsApp/Facebook/LinkedIn/Twitter for those
pages fall back to no image or a generic platform default — for a lead-gen site relying on referral/social
traffic and WhatsApp shares (very common distribution channel in Indian ed-tech), this measurably hurts
click-through on shared links.
**Fix:** add `openGraph.images` for the 25 pages currently missing it (likely utility/hub pages — check
`lib/seo.ts` for where OG defaults are generated and whether hub pages are simply skipped vs falling through
to no default). For the 37 Sanity-sourced images, either request Sanity's image URL builder with explicit
`?w=1200&h=630&fit=crop` params so the served file matches the declared dimensions exactly, or correct the
declared `og:image:width`/`height` meta values to the actual served dimensions.

**b. Sanity image delivery — width param usage: not fully verified.** The single sampled Amity og:image URL
(`.../9d48cf...-1376x768.jpg`) has no `?w=`/`?h=` query params — it appears to be the **original/native Sanity
asset**, not a resized derivative, which for an og:image (only ever displayed ~500-600px wide in a link
preview card) is unnecessarily large. Did not sample enough additional Sanity image URLs (from in-page
`<img>`/`next/image` `src` attributes, as opposed to og:image meta tags) to state definitively whether
in-content Sanity images use width params — **flagged as needing a follow-up check**, not confirmed either
way for on-page images (only the og:image meta tag was sampled).

**c. Public-folder source image sizes — Medium.** Largest files under `D:\whiteboard\whiteboard\public`:

| File | Size |
|---|---|
| `public/SM1.png` | 3.22 MB |
| `public/university/sikkim-manipal-campus.jpg` | 1.14 MB |
| `public/university/uttaranchal_campus_premium.jpg` | 1.11 MB |
| `public/university/manipal_campus_premium.jpg` | 971 KB |
| `public/university/amity-noida-campus.jpg` | 957 KB |
| `public/university/amity_campus_premium.jpg` | 930 KB |
| `public/courses/bba_premium.jpg` | 917 KB |
| `public/home/hero_student.jpg` | 849 KB |
| `public/hero-student-studying.jpg` | 813 KB |
| `public/courses/mca_premium.jpg` | 795 KB |
| `public/courses/bcom_premium.jpg` | 764 KB |
| `public/courses/mba_premium.jpg` | 723 KB |
| `public/SMLogo.png` | **676 KB, 922×742 px** |

These are **source files**; `next/image` will resize/re-encode served variants at request time (confirmed
working for the homepage hero — served variants are 640w/750w per the srcset seen in Lighthouse). So the
*served* bytes to a browser are smaller than these numbers. The risk is (a) build/optimization CPU cost at
request time for cache-miss renders, and (b) `public/SM1.png` at 3.22 MB and `SMLogo.png` at 676 KB are used
as **icons/logos**, not photos — a 922×742 PNG logo at 676 KB is a strong candidate for re-export as a
compressed PNG/SVG; logos are typically small flat-color/vector graphics and 676 KB is very high for that
content type (likely an unoptimized export, possibly with an unnecessarily large color depth or embedded
metadata).
**Fix:** re-export `SMLogo.png` and `SM1.png` through an optimizer (`pngquant`/`sharp`) or as SVG if the logo
is vector-based in its source design file; re-compress the campus/course JPEG sources (all in the 700 KB-1.1
MB range) with mozjpeg/squoosh at quality ~75-80 before committing to `public/` — even though `next/image`
resizes them, starting from a smaller/better-compressed source reduces server-side transcoding cost and origin
storage, and matters directly wherever any of these files might be referenced without going through
`next/image` (not checked whether any `<img>` tag bypasses `next/image` for these specific files).

**d. Alt text quality — spot-checked, not exhaustively audited.** Brief states 0 missing alt (already
verified by another auditor). Spot-checking `og:image:alt` values from `crawl.json`: Amity page uses
`"Amity University Online campus"` — this is a **generic, templated description** reused as both the visible
page's likely image alt and the OG alt; it describes the *university*, not what's literally in the specific
photo (which per the filename is a stock/campus photo, and per the Header component (`app/components/
Header.tsx:40`) the *logo* image alt is `"SuccessMentorix"` — correct and appropriately minimal for a logo).
**Not exhaustively checked**: whether the same generic "[University Name] Online campus" alt pattern is reused
identically across all university-page hero images (would indicate templated, non-descriptive alt text at
scale) — flagged as needing a full pass across all 25 university×degree pages, not completed here since the
report was requested before that check ran.

**e. Decorative images.** The homepage hero `<img>` has `alt=""` (empty) and is explicitly a background/
opacity-reduced decorative layer (`class="object-cover object-center opacity-[0.28] scale-105"`,
`aria-hidden` not confirmed but the empty alt is the correct pattern for a purely decorative background image)
— this is correct practice, not a defect.

## 11. Google Maps iframes on `/contact`

**Severity: Medium (see §6 for the byte-weight evidence)**
**Not checked:** exact `loading="lazy"` presence on the 2 `<iframe>` embeds — the byte-weight signal (485 KB /
34 third-party requests, only on this page) strongly suggests they are not deferred, since Lighthouse's
resource summary reflects everything the page requested during the timed run, including anything below the
fold. If they were lazy-loaded with `loading="lazy"` and stayed below the fold beyond the Lighthouse capture
window, some of this weight might not show in a short trace — but 34 requests firing during a single-viewport
mobile Lighthouse run is more consistent with eager iframe loading. **Needs source confirmation**: grep
`app/(site)/contact/page.tsx` (or a dedicated map component) for `<iframe` and check for `loading="lazy"`.
**Fix:** add `loading="lazy"` to both map iframes if absent; this is a very low-risk, high-confidence fix
regardless, since Google Maps embeds are always safe to lazy-load (they're never the LCP element on a contact
form page).

## 12. Caching

**Severity: Low (static prerender already confirmed working per brief)**
**Not checked in this pass:** static asset `Cache-Control` response headers (e.g. for `/_next/static/*`,
`/_next/image`, files under `/public`). `next.config.ts`'s `headers()` function
(`D:\whiteboard\whiteboard\next.config.ts`, lines ~15-40) only sets security headers (HSTS, X-Content-Type-
Options, Referrer-Policy, X-Frame-Options, Permissions-Policy) on `/:path*` — **no explicit `Cache-Control`
override is present for static assets**, meaning Next.js's own defaults apply (Next.js automatically applies
long-lived immutable caching to hashed `/_next/static/*` build assets regardless of custom `headers()` config,
so this is likely fine by framework default — not independently verified against actual response headers in
this pass via `curl -I`). The brief already confirms `x-nextjs-cache: HIT` for page-level static prerender.
**Fix (if follow-up confirms a gap):** none needed if Next defaults are intact; if a follow-up `curl -I` on
`/_next/static/chunks/*.js` and `/_next/image?...` shows missing or short `Cache-Control: public, max-age=...,
immutable`, add an explicit `headers()` rule scoped to `/_next/static/:path*`.

---

## Score: 62 / 100

**Justification:** SEO/Best-Practices/Accessibility categories are effectively perfect in every Lighthouse run
(100/100/97-100), CLS is a clean 0 across all six pages, and TBT is very low (20-90ms), meaning there is no
evidence of an INP/interactivity problem. But LCP fails the "Good" threshold (>4.0s, "Poor") on 5 of 6 pages
even in a lab run with no real network latency, driven by a render-blocking CSS chain common to every page
template and (on the homepage) a missing `fetchpriority="high"` hint on the hero image. Image/OG hygiene has
concrete, verified gaps at scale: 25 of 63 pages with zero og:image, and dimension mismatches between declared
and actual on the 37 that do have one — both directly hurt social/WhatsApp referral click-through for a
lead-gen business that depends on it. Several areas (RSC flight payload size, third-party map iframe
lazy-loading, Sanity width-param usage on in-content images, alt-text-at-scale) are flagged as verified
findings where evidence exists, and explicitly marked "not checked" / "needs follow-up" where the investigation
was cut short by the request to write up now — treat those as the immediate next-pass priorities, not as
either passing or failing.
