# Visual / Mobile / UX Audit — successmentorix.com (local build, http://localhost:3111)

Method: Playwright (Chromium), mobile 390×844 @DPR3 (iPhone UA) and desktop 1440×900, for
`/`, `/universities/amity-university`, `/courses/mba-online`,
`/courses/online-mba-sikkim-manipal-university`,
`/compare/amity-university-vs-manipal-university-jaipur`, `/online-degrees/delhi`, `/contact`.
Script: `audit/capture.py`. Raw measurements: `audit/capture_results.json`. Screenshots:
`audit/screenshots/*.png` (named `<page>_<device>_fold.png` / `_full.png`,
`<page>_mobile_menu_open.png`, and `popup_*.png`).

Source read (read-only): `app/components/ScrollLeadPopup.tsx`, `app/components/FooterWelcomePopup.tsx`,
`app/components/Footer.tsx`, `app/components/Header.tsx`, `app/components/SiteChrome.tsx`, `app/globals.css`.

---

## 1. Intrusive interstitials — PRIORITY FINDING

### 1a. FooterWelcomePopup covers the primary CTA / value prop on first mobile view — Critical

**Evidence.** `app/components/FooterWelcomePopup.tsx:16-22`: the popup sets `show=true` in a
`useEffect` on mount, gated only by `sessionStorage.getItem("footer-welcome-closed")`. There is no
delay, no scroll-depth gate, and no timer — it renders as soon as the component hydrates, i.e. on
**every first page view in a session, including a user's very first click-through from Google**.
It is positioned by `app/globals.css:1274-1287` (`.footer-edukyu-popup`) as
`position: fixed; bottom: 100px; right: 24px; width: 280px` (mobile override
`app/globals.css:1397-1402`: `right:16px; bottom:80px; width:calc(100vw - 32px); max-width:300px`),
`z-index: 1000` — i.e. fixed over the viewport, not just the footer, even though it is rendered
inside `<Footer>` at the bottom of the DOM.

Reproduced with Playwright on a fresh mobile session, no scrolling, at 0.5s, 5s and 0.8s after
load: the popup (`.footer-edukyu-popup`) was present and visible every time
(`capture_results.json` → `popup_fresh_load` / `popup_5s` / `popup_footer_immediate`, all
`"footerWelcomePopup": true"`). Screenshots:
- `audit/screenshots/popup_fresh_0.5s.png`, `popup_5s.png`, `popup_footer_immediate.png` — all
  identical: the popup sits over the hero CTAs on the homepage.
- `audit/screenshots/home_mobile_fold.png` and `home_mobile_menu_open.png` — same overlap visible
  in the normal above-the-fold capture.
- `audit/screenshots/amity-university_mobile_fold.png` — on the university page the popup covers
  the **"Fees from ₹19,200"** figure and the **"Get fr[ee counselling]"** primary CTA button, i.e.
  it hides the exact value-proposition content (fees, UGC status is above it but the CTA and fee
  figure are blocked) that a searcher lands on the page to see.

This is a textbook Google "intrusive interstitial" pattern under the mobile-friendly / page
experience guidance: content-obscuring pop-up shown automatically on page load, before any user
interaction. Google's own guidance calls out interstitials that "hide the main content, either
immediately after the user navigates to a page from search results, or while the user is looking
through the page" as against the intent of mobile-friendly ranking. It doesn't carry a manual
webspam penalty on its own the way legacy "intrusive interstitial" demotions once did, but on a
lead-gen site whose whole B2C value is "free counselling / published fees," burying the fee number
and CTA button under a small marketing modal on the very first view is a self-inflicted UX/CRO and
page-experience problem, and it also **duplicates** the site name/tagline that's already in the H1
and header — it adds no information a crawler or user needs.

The close button is small (see §3) but present and functional; the popup does not block scrolling
or use a full-screen overlay/backdrop, and it auto-dismisses for the rest of the session once
closed (`sessionStorage`). So it is not the worst-case "unskippable full-screen" interstitial, but
it does overlap real content on every first view, which is the specific behavior Google's guidance
flags.

**Fix.** Either delay the popup behind a small scroll-depth or dwell-time threshold (e.g. only show
after 10–15s or 25% scroll, matching the more deliberate 3-minute gate already used for
`ScrollLeadPopup`), or reposition it as a small corner toast that does not overlap CTAs/content
(e.g. anchor `bottom` above the CTA row's measured height, or move it to `top` on mobile), or drop
it — its content (site name + tagline) is redundant with the header/H1 and adds no unique value
that justifies covering the fee figure and CTA on a landing page. Code: `app/globals.css:1274-1287`
and `:1397-1402` (position/size), `app/components/FooterWelcomePopup.tsx:16-22` (trigger timing).

### 1b. ScrollLeadPopup — lower risk, reasonably well-gated — Low/Info

**Evidence.** `app/components/ScrollLeadPopup.tsx:48-78`: opens via a 3-minute (`180000`ms)
`setTimeout` started on mount, re-armed on scroll only if not already running, and re-armed again
after the user closes it. It is gated by `localStorage.getItem("mentorix_lead_submitted")` (only
suppressed permanently after a successful submit, not merely after closing). It renders as a
full-viewport `fixed inset-0 z-[999999]` modal with a backdrop
(`app/components/ScrollLeadPopup.tsx:148-153`) that **does** cover all content when open, but only
after 3 minutes of dwell time (not immediate on load), and it has a clearly visible, adequately
sized close affordance (`w-8 h-8 sm:w-9 sm:h-9` ≈ 32–36px — still slightly under the 44–48px
guidance, see §3) with `aria-label="Close Popup"`, and click-outside-to-close via the backdrop
`onClick` handler (`:150-152`). Because it fires 3 minutes in, it will not be present "immediately
after the user navigates to a page from search results" for the vast majority of sessions (most
organic sessions are shorter), so it is materially lower page-experience risk than 1a. Not
independently screenshotted at the 3-minute mark (would require a real 180s wait; not run to keep
the audit fast — noted as **not checked** for the literal 3-minute trigger, but the code is
unambiguous and was read in full).

**Fix (minor).** Close button could be bumped to a full 44×44px hit target for consistency (see
§3). No urgent change needed to the trigger timing.

### 1c. Floating WhatsApp / phone buttons — Low, but stacks with 1a

**Evidence.** `app/components/Footer.tsx:202-224` renders a fixed FAB pair (call + WhatsApp),
styled by `app/globals.css:1240-1268` (desktop) and `:1387-1396` (mobile: `bottom:16px; right:16px;
width/height:50px`). These sit at `z-index` implied by stacking context under `.footer-edukyu-fab`
(no explicit z-index found > the popup's 1000, so the FooterWelcomePopup layers on top of/beside
it — see `popup_5s.png`, where the chat FAB is visible just below-right of the popup, not
overlapped by it, but both occupy the same bottom-right quadrant of the mobile viewport
simultaneously). On `contact_mobile_fold` the FAB does not overlap the page's own "Call now /
WhatsApp / Email" CTA rows (those sit higher up, `top:580/776/972` per
`capture_results.json`→`contact.tapfonts_mobile.data.smallTargets`), so no direct overlap was
found there. The main issue is the combination with 1a: on a first mobile visit, the bottom-right
corner of the screen simultaneously carries the welcome popup and the chat FAB, which is visually
noisy but not a hard blocking issue on its own.

**Fix.** No change required beyond resolving 1a; if 1a is repositioned, re-check that it doesn't
newly overlap the FAB.

---

## 2. Mobile usability

### 2a. Fee/comparison tables overflow their mobile viewport, but are correctly wrapped in a
horizontal-scroll container — Low (working as intended, flagging for confirmation)

**Evidence.** `capture_results.json` → `tables` arrays: on `amity-university` mobile, three tables
measured 782px, 928px and 550px wide inside a 390px viewport, each with
`scrollableParent: "overflow-x-auto rounded-2xl border ..."` and `overflowsViewport: true`. Same
pattern on `mba-online` (524px table) and `delhi-city` (443px table). This means the table itself
is wider than the screen, but it is correctly wrapped in an `overflow-x-auto` container, so it
scrolls **inside its own box** rather than blowing out the page (confirmed separately:
`document.documentElement.scrollWidth` equalled `window.innerWidth` — 390 — on every page tested,
i.e. no page-level horizontal scroll/overflow was found anywhere). This is the correct, accessible
pattern (contained scroll) — not a bug — but it does mean fee-comparison tables require a sideways
swipe on mobile, which some users won't discover; consider adding a "swipe for more →" affordance
or a visible scroll-shadow if not already present (not verified visually beyond the DOM check — CSS
for a scroll hint was not located in the read files, flagged as **not checked**).

**Fix (optional polish).** Add a subtle scroll-fade/shadow or "swipe to see more columns" hint on
`overflow-x-auto` table wrappers used across university/course/compare pages.

### 2b. No page-level horizontal overflow — Pass

`scrollWidth === innerWidth` (390) on all 7 pages tested at mobile viewport. No fix needed.

### 2c. Small tap targets — Medium

**Evidence.** Across every page, `capture_results.json` → `tapfonts_mobile.data.smallTargets`
lists the same recurring under-44px elements:
- Header hamburger toggle: `28×28px` (all pages, e.g. home: `top:32`).
- Header "SuccessMentorix" brand link: `201×40px` (height under 44px) and the "Enquire Now" pill:
  `94×34px` (height under 44px) — both in the fixed header on every page.
- FooterWelcomePopup close "×" button: `28×28px` (e.g. `home` `top:671`, `delhi-city` `top:671`,
  `mba-online`, `online-mba-sikkim-manipal` — appears wherever the popup screenshot coincided with
  the tap-target scan).
- Secondary in-page nav pills on detail pages ("Courses & Fees", "Why choose", "Overview",
  "Syllabus", etc.): consistently `~28px` tall.
- Comparison-table fee cells rendered as links (e.g. `₹2,25,000`, `₹1,80,000`) on the compare page:
  `64×19px` — well under the 44px guidance, and closely packed vertically (rows ~45px apart), which
  risks mis-taps between adjacent university columns.

These are all below the ~44–48px minimum recommended for mobile tap targets (Google's mobile-
friendly / Lighthouse "tap targets" audit threshold). None of these were mis-measured — full lists
per page are in `capture_results.json`.

**Fix.** Increase min-height to 44px (padding, not just font-size) on: `.mobile-menu-toggle`
(`app/globals.css:360-374`), the popup close button
(`app/components/FooterWelcomePopup.tsx:37-44` / `.footer-edukyu-popup-close` at
`app/globals.css:1301-1318`, currently `width:28px; height:28px`), the header CTA pill/brand link
padding, and the in-page secondary-nav pill links (component not located in this pass — search for
the class producing `top:1266`-style pill nav in the university/course page template, likely a
shared `PageTabs`/`SectionNav` component under `app/components/`). Lowest-effort fix: bump the
popup close button from `w-8 h-8`/28px to `w-11 h-11` (44px) and give the hamburger `min-width/height:44px`.

### 2d. Body text under 12px — Low/Medium

**Evidence.** Recurring `font-size: 9–11px` text on every page (see `smallText` arrays in
`capture_results.json`):
- Header tagline "Your Path to Extraordinary Success." — **9px** on every page
  (`.brand-header-tagline`).
- Trust badges ("NAAC A+", "UGC-DEB", "Fees from", "2 Years", etc.) — consistently **10px**.
- Body copy "Counselling is free. We never charge stu…" disclaimer — **11px** on every page.
- Compare-page fee summary lines ("NAAC A+ · fees from ₹19,200/sem · 8 prog…") — **11px**.

11px is close to but under the commonly cited 12px minimum for legible mobile body text without
zooming; 9-10px (the header tagline and trust badges) is clearly under it. These are mostly
secondary/label text, not primary body copy, which reduces severity, but the repeated "Counselling
is free…" trust line at 11px appears on every single page template and is meaningful legal/trust
copy, not decoration.

**Fix.** Raise the 9px header tagline to ≥12px (or hide on the smallest breakpoint if it's causing
layout pressure — check `app/globals.css` near `.brand-header-tagline`), and raise the 10-11px
badge/disclaimer text to 12px minimum. These are Tailwind arbitrary-value classes
(`text-[10px]`, `text-[11px]`) scattered through page templates under `app/(site)/**`, not one
central place — will need a find/replace pass or a shared `text-xs` (12px) utility.

### 2e. Wide tables inside their own scroll container — see 2a (not a new issue).

### 2f. Sticky/fixed header height — Info

**Evidence.** `.modern-header` is `position: fixed` (`app/globals.css:36-49`) with
`min-height: 108px` at desktop, stepping down via media queries to `88px` (≤1024px), `92px`
(≤768px), and staying `92px` at ≤480px (`app/globals.css:397-533`). On a 390×844 mobile viewport
that's ~11% of the viewport height permanently occupied by the header before any content — not
excessive, but combined with the hero's own top padding it pushes the H1 down (see §4).

### 2g. Mobile hamburger menu — Pass

**Evidence.** `capture_results.json` → `mobile_menu.nav` on every page: clicking
`.mobile-menu-toggle` opens `.header-nav.nav-open` with `maxHeight: 752px`, `visible: true`, and
all 7 nav links present (Home, Courses, Universities, About Us, Partner collaboration, Contact,
Free Counselling). Screenshot: `audit/screenshots/home_mobile_menu_open.png` (and equivalents per
page) confirm large, readable, correctly stacked link rows. This works correctly and exposes the
full nav — no fix needed. (One cosmetic note: the FooterWelcomePopup remains visible/overlapping
behind the open drawer, per the same screenshot, at the bottom of the visible hero — again pointing
back at 1a.)

### 2h. Form inputs — Pass (labels present)

**Evidence.** `capture_results.json` → `a11y.inputsWithoutLabel: []` on all 7 pages — every
`<input>/<select>/<textarea>` found had an associated `<label for>`, `aria-label`,
`aria-labelledby`, or label-wrapping. Consistent with the labeled fields visible in
`ScrollLeadPopup.tsx:200-277` (`<label>` above each field). No fix needed.

---

## 3. Above-the-fold content

**Evidence (from `capture_results.json` → `metrics`, mobile 390×844):**

| Page | H1 top (px) | H1 bottom (px) | Visible w/o scroll |
|---|---|---|---|
| Home | 210.5 | 329 | Yes |
| Amity University | 218.5 | 297 | Yes |
| MBA Online | 218.5 | 336 | Yes |
| Online MBA – Sikkim Manipal | 218.5 | 336 | Yes |
| Compare Amity vs MU Jaipur | 180 | 298 | Yes |
| Online degrees – Delhi | 180 | 219 | Yes |
| Contact | 180 | 258 | Yes |

H1 is visible without scrolling on every page tested (viewport height 844px, H1 always resolves
well within the first screen). On the homepage the value proposition text ("4 UGC-DEB entitled
universities… published fees… Counselling is free") and the trust checklist (100% online, 0%
interest EMI, degrees valid for government jobs) are also within the first screen per
`home_mobile_fold.png`. On `amity-university_mobile_fold.png`, "Fees from ₹19,200" and the primary
CTA are in the first screen too — **but are the exact elements the FooterWelcomePopup covers** (see
1a). So the content is correctly placed above the fold by the page templates; the popup is what
defeats it at runtime.

**LCP element (visual, not measured via Lighthouse/field data — flagged as not measured
quantitatively).** On the homepage the largest visible element on load is the dark hero background
photo behind the H1 (`home_mobile_fold.png`); on inner pages it's the H1 text block itself alongside
a small university thumbnail (`amity-university_mobile_fold.png`). No broken/missing hero images
observed. Actual LCP timing in ms was **not measured** (would need Lighthouse or CDP performance
trace, not run in this pass) — mark as **needs data**.

**No form/hero image pushes the H1 down below the fold on any tested page.** Pass.

---

## 4. Layout shift (CLS)

**Evidence.** `capture_results.json` → `cls` per page, measured via a `PerformanceObserver` for
`layout-shift` entries injected before navigation and read back ~2.5–3.7s after load, both mobile
and desktop, on all 7 pages: **`cls: 0` with an empty `entries` array on every single page/device
combination tested.** No layout-shift entries were recorded at all during or shortly after load.

This is a genuinely good result — no header/hero/table reflow was detected. Caveat: this is a
synthetic, single-run local measurement on a fast local server with cache-warm assets; it does not
capture real-world field CLS (slow 3G, cold cache, ad/font swap variance) and Google's CrUX field
data is explicitly unavailable per the brief. It also does not capture shifts caused by the
FooterWelcomePopup appearing (which is `position:fixed`, so it overlays rather than reflows
in-place content — consistent with the 0 CLS reading; fixed-position overlays don't count toward
CLS the way in-flow insertions do, which is a known CLS-metric blind spot: a popup can still be
disruptive to the user without moving the metric).

**Fix.** None required from this data; re-verify with field CWV (Search Console) once deployed,
since local synthetic CLS of 0 does not guarantee 0 in the field.

---

## 5. Accessibility (SEO-adjacent)

### 5a. No `<main>` landmark on any tested page — Medium

**Evidence.** `capture_results.json` → `a11y.hasMain: false` on all 7 pages (`hasNav`, `hasFooter`,
`hasHeader` all `true`). Screen readers and some crawlers use the `<main>` landmark to identify
primary content quickly; its absence also means there's no reliable target for a skip-link (see
5b). Likely fixable in `app/layout.tsx` or `app/(site)/**/page.tsx` / `SiteChrome.tsx` by wrapping
`{children}` in `<main id="main">` inside `app/components/SiteChrome.tsx:20` (currently
`{children}` is rendered directly between `<Header>` and `<Footer>` with no landmark wrapper).

**Fix.** Wrap the page content passed to `SiteChrome` in `<main id="main">…</main>` —
`app/components/SiteChrome.tsx:15-21`.

### 5b. No skip-to-content link — Medium

**Evidence.** `capture_results.json` → `a11y.hasSkipLink: false` on all 7 pages (checked for
`a[href="#main"]`, `a.skip-link`, `a[href^="#content"]`, `[class*=skip-link]`). Combined with 5a
(no `<main>` target), keyboard/screen-reader users have no fast way to bypass the header nav (7
links) on every single page load. This is a standard accessibility item with SEO overlap (site
usability signal, and required for WCAG 2.1 A "Bypass Blocks").

**Fix.** Add a visually-hidden-until-focused skip link as the first child of `<body>` or
`SiteChrome`, pointing to the new `#main` landmark from 5a.

### 5c. Landmarks otherwise present — Pass

`<header>`, `<nav>`, `<footer>` all present on every page (`Header.tsx:29-33` has
`role="banner" aria-label="Primary"` and a nested `<nav role="navigation" aria-label="Main">` —
correctly labeled).

### 5d. Form labels — Pass (see 2h above).

### 5e. Colour contrast — not systematically checked

Spot-check only, not a full contrast audit (would need axe-core or a contrast-ratio tool run
against real computed colors, not done in this pass). Visually, from the screenshots: the hero's
white text on a dark photographic background (`home_mobile_fold.png`) reads clearly; the
FooterWelcomePopup's dark navy heading on white and slate body text on white
(`popup_5s.png`) both look high-contrast on inspection. The 9-11px badge/label text noted in §2d is
a legibility (size) issue rather than an observed contrast issue. **Marked as not fully checked** —
recommend a follow-up automated pass (axe DevTools / Lighthouse accessibility) since this agent did
not compute contrast ratios programmatically.

### 5f. Focus visibility — not checked

Keyboard focus outlines were not exercised in this pass (would require `:focus-visible` screenshots
via keyboard Tab navigation in Playwright). **Not checked** — flag for a follow-up pass.

---

## Not checked (explicitly out of scope of what was verified this pass)

- Literal 3-minute `ScrollLeadPopup` trigger screenshot (code read and is unambiguous; not
  timed live to keep the audit within a reasonable run time).
- Tablet (768×1024) and laptop (1366×768) viewports — brief asked for mobile 390×844 and desktop
  1440×900 only; not extended to the other two viewports in the table in the skill notes.
- Quantitative LCP timing (ms) — needs Lighthouse/CDP trace or field CrUX data (unavailable per
  brief).
- Field CLS / real-world CWV — unavailable per brief (no GSC/CrUX access); only synthetic local CLS
  reported.
- Full colour-contrast audit (axe-core) — only visual spot-check done.
- Keyboard focus-visible styling.
- Scroll-hint affordance CSS for `overflow-x-auto` fee tables (existence not confirmed either way).
- Screenshots for the remaining pages not explicitly re-described above (courses/mba-online,
  online-mba-sikkim-manipal-university, compare, delhi-city, contact) were captured
  (`*_mobile_fold.png`, `*_desktop_fold.png`, `*_mobile_full.png`, `*_desktop_full.png` for each)
  but not all individually rendered/described in this report — raw metrics for all of them are in
  `capture_results.json` and files exist in `audit/screenshots/`.

---

## Score: 62 / 100

Justification: core technical mobile hygiene is strong — zero page-level horizontal overflow, zero
measured synthetic CLS, correctly contained (not page-breaking) table overflow, a working hamburger
menu exposing full nav, and fully labeled form inputs. This is pulled down primarily by one
Critical, self-inflicted issue: the `FooterWelcomePopup` opens on essentially every first mobile
page view with no delay and visually covers primary CTAs/fee figures — directly undermining the
"free counselling, published fees" value proposition Google's page-experience guidance and this
site's own conversion goals both care about — plus a cluster of Medium items (sub-44px tap targets
repeated across every page, 9-11px label/trust text, missing `<main>` landmark and skip link) that
are individually minor but consistently present site-wide.
