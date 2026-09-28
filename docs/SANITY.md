# Sanity CMS — setup and editing guide

All site content lives in Sanity: every page's text (by section), every
university, degree and programme, and **all fees**. The editing dashboard is at
**/studio** on the site (e.g. `https://successmentorix.com/studio`).

---

## For editors

### Where things are

| Sidebar item | What it controls |
|---|---|
| **Site settings** | Phone, WhatsApp, email, office address (and the Google Map), counselling hours, marketing figures ("10,000+ students"). Used in the header, footer, contact page, search results. |
| **Pages** | One document per page — Home, Universities, Courses, Career counselling, Partner with us, About, Contact, and the three legal pages. Each is split into the sections you see on the page, in order. |
| **Universities** | Name, description, NAAC grade, accreditations, "Why choose" points, admission steps, hiring partners, FAQs. |
| **Fees by university** | **The place to update fees.** Pick a university → every programme it offers, with its current total fee. |
| **All programmes** | The same programme documents, in one list. |
| **Degrees** | The degree comparison pages (Online MBA, Online BCA…): syllabus, careers, eligibility, FAQs. |
| **City pages** | The "Online degrees in Delhi" style pages: add a city, or give one a custom intro/FAQs. |

### Updating fees (e.g. a new fee sheet arrives)

1. **Fees by university** → choose the university.
2. Open a programme (e.g. *Amity — Online MBA*) → **Fees** tab.
3. Type plain numbers only — `225000`, not `₹2,25,000`. The site adds the ₹ and commas.
4. **Variants** hold other prices for the same programme (e.g. *MBA (Dual Specialization)*).
5. **Publish.** The change appears everywhere within seconds: the university's fee
   table, the course page, the degree comparison, university-vs-university pages,
   city pages, the homepage "cheapest MBA" box, and Google snippets.

Programmes **without** their own course page (Hindi-medium, integrated BBA+MBA, etc.)
are under the university → **Fees** tab → *Other programmes in the fee table*.

"Fees from" on university cards is calculated automatically — the lowest semester fee
across that university's programmes. You never type it.

### Tokens in page text

Page text can include these, replaced with live values so counts never go stale:

`{universityCount}` `{degreeCount}` `{programmeCount}` `{year}` `{siteName}`
`{foundingYear}` `{studentsHelped}` `{phone}`

The homepage "cheapest MBA" box also accepts `{university}` `{shortName}` `{fee}` `{naac}`.

Write "across {universityCount} universities", never "across four universities".

### SEO fields

Every page, university, degree and programme has an **SEO** tab. Leave it blank —
the automatic titles and descriptions already contain the search phrase, fee and
year, and are kept within Google's length limits. Only fill it to override one page.

### Adding a new university

1. **Universities** → create → fill Basics (slug becomes the URL:
   `/universities/<slug>`), upload an image, set **Display order**.
2. **Fees by university** → the new university → create a programme for each degree
   it offers: pick the degree, set a slug like `online-mba-<university-slug>`, fill Fees.
3. Publish. The university appears in the listings, footer, comparisons, sitemap and
   enquiry forms automatically.

Removing a university: delete its programmes first, then the university.

---

## For developers

### How it fits together

```
sanity/schemaTypes/   schema: objects, sections, documents, pages
sanity.config.ts      Studio config (mounted at /studio)
sanity/structure.ts   Studio sidebar
lib/content/          data layer — the ONLY way pages read content
  queries.ts          GROQ (one catalog query + doc-by-id)
  source.ts           Sanity client, or the local seed via groq-js
  catalog.ts          resolves refs, applies fallbacks, computes "fees from"
  index.ts            lookups, universityFeeTables, comparisons, tokens
app/api/revalidate    publish webhook → revalidateTag("sanity")
sanity/seed/          dataset.json snapshot + build/import scripts
```

Fees are stored as integers and formatted in `lib/content/format.ts`. Every page
derives its figures from the same catalog, so they cannot disagree.

### One-time setup

```bash
npx sanity login                      # the account that should own the project
npx sanity init --bare --create-project "SuccessMentorix" --dataset production
# → copy the project ID into .env.local (see .env.example)
npm run sanity:schema                  # deploy schema (enables Studio validation/AI)
npm run seed:import                    # import all current content + images
npx sanity cors add http://localhost:3000 --credentials
npx sanity cors add https://successmentorix.com --credentials
```

On the host (Vercel): set `NEXT_PUBLIC_SANITY_PROJECT_ID`,
`NEXT_PUBLIC_SANITY_DATASET`, `SANITY_REVALIDATE_SECRET`.

**Webhook** — sanity.io/manage → project → API → Webhooks → Create:

- URL: `https://successmentorix.com/api/revalidate`
- Dataset: `production` · Trigger on: Create, Update, Delete · Filter: *(empty)*
- HTTP method: POST · Secret: the `SANITY_REVALIDATE_SECRET` value

Invite editors: sanity.io/manage → Members.

### Without a project (offline development)

With no project ID set, the site reads `sanity/seed/dataset.json` using the same
GROQ queries (groq-js). A production build refuses to do this unless
`CONTENT_SOURCE=seed` is set, so a missing env var can never ship stale content.

`npm run seed:build` regenerates the snapshot from `sanity/seed/legacy` +
`sanity/seed/fees.ts` + `sanity/seed/pages.ts`. After the import, Sanity is the
source of truth — the snapshot is only a fallback and a record of the migration.
