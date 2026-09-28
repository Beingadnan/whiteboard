import type { StructureResolver } from "sanity/structure";

import { LEGAL_PAGES, SINGLETONS } from "./schemaTypes";

const PAGE_SINGLETONS: { id: string; title: string }[] = [
  { id: SINGLETONS.homePage, title: "Home" },
  { id: SINGLETONS.universitiesPage, title: "Universities" },
  { id: SINGLETONS.coursesPage, title: "Courses" },
  { id: SINGLETONS.careerCounsellingPage, title: "Career counselling" },
  { id: SINGLETONS.collaboratePage, title: "Partner with us" },
  { id: SINGLETONS.aboutPage, title: "About" },
  { id: SINGLETONS.contactPage, title: "Contact" },
];

/**
 * Sidebar layout. Fees live on Programme documents; the "Fees by university"
 * list is the fastest way to update a fee sheet — open a university, and every
 * programme it offers is listed with its current total fee.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title("SuccessMentorix")
    .items([
      S.listItem()
        .title("Site settings")
        .id(SINGLETONS.siteSettings)
        .child(S.document().schemaType("siteSettings").documentId(SINGLETONS.siteSettings).title("Site settings")),

      S.listItem()
        .title("Pages")
        .child(
          S.list()
            .title("Pages")
            .items([
              ...PAGE_SINGLETONS.map((p) =>
                S.listItem()
                  .title(p.title)
                  .id(p.id)
                  .child(S.document().schemaType(p.id).documentId(p.id).title(`${p.title} page`))
              ),
              S.divider(),
              ...LEGAL_PAGES.map((p) =>
                S.listItem()
                  .title(p.title)
                  .id(p.id)
                  .child(S.document().schemaType("legalPage").documentId(p.id).title(p.title))
              ),
            ])
        ),

      S.divider(),

      S.documentTypeListItem("university").title("Universities"),

      S.listItem()
        .title("Fees by university")
        .child(
          S.documentTypeList("university")
            .title("Choose a university")
            .child((universityId) =>
              S.documentList()
                .title("Programmes & fees")
                .schemaType("offering")
                .filter('_type == "offering" && university._ref == $universityId')
                .params({ universityId })
                .initialValueTemplates([
                  S.initialValueTemplateItem("offering-for-university", { universityId }),
                ])
            )
        ),

      S.documentTypeListItem("offering").title("All programmes"),
      S.documentTypeListItem("degree").title("Degrees"),
      S.documentTypeListItem("city").title("City pages"),
    ]);
