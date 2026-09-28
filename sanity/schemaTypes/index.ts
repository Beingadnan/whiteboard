import { documentTypes } from "./documents";
import { objectTypes } from "./objects";
import { pageTypes } from "./pages";
import { sectionTypes } from "./sections";

export const schemaTypes = [...objectTypes, ...sectionTypes, ...documentTypes, ...pageTypes];

export { SINGLETONS, LEGAL_PAGES } from "./pages";
