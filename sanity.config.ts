"use client";

/**
 * Sanity Studio, mounted at /studio (app/studio/[[...tool]]/page.tsx).
 */
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes, SINGLETONS } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

const singletonTypes = new Set<string>(Object.keys(SINGLETONS));
// Legal pages share one type but are fixed documents too.
const fixedTypes = new Set<string>([...singletonTypes, "legalPage"]);

export default defineConfig({
  name: "successmentorix",
  title: "SuccessMentorix",
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    templates: (templates) => [
      // Pages and settings exist exactly once — no "create new Home page".
      ...templates.filter(({ schemaType }) => !fixedTypes.has(schemaType)),
      {
        id: "offering-for-university",
        title: "Programme for this university",
        schemaType: "offering",
        parameters: [{ name: "universityId", type: "string" }],
        value: (params: { universityId: string }) => ({
          university: { _type: "reference", _ref: params.universityId },
        }),
      },
    ],
  },
  document: {
    // Singletons can be edited and published, never duplicated or deleted.
    actions: (actions, { schemaType }) =>
      fixedTypes.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
});
