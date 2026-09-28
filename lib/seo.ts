/**
 * Title / meta-description helpers.
 *
 * Google shows roughly 60 characters of a title and 155–160 of a description
 * before truncating. Templates here are written keyword-first ("Amity Online
 * MBA Fees …") and `fit` picks the richest candidate that stays inside the
 * limit, so a long university or course name degrades to a shorter phrasing
 * instead of being cut off mid-word in the results page.
 */

/**
 * Brand suffix for titles ("… | SuccessMentorix"). A constant rather than Site
 * settings because titles are assembled synchronously in many places; the
 * brand is not something editors change.
 */
const SITE_NAME = "SuccessMentorix";

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

/**
 * The admission year students are searching for. Online universities run
 * January and July intakes; from July onward the next intake that is still
 * open is January of the following year.
 */
export const ADMISSION_YEAR = (() => {
  const now = new Date();
  return now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
})();

/** First candidate that fits `max`, else the shortest one. */
export function fit(candidates: string[], max: number): string {
  const found = candidates.find((c) => c.length <= max);
  return found ?? [...candidates].sort((a, b) => a.length - b.length)[0];
}

/**
 * Full `<title>` bypassing the layout's "%s | SuccessMentorix" template, so the
 * brand is appended only when there is room for it.
 */
export function pageTitle(...candidates: string[]): { absolute: string } {
  // Keywords outrank the brand: a richer phrasing without the suffix beats a
  // thinner one with it.
  const ordered = candidates.flatMap((c) => [`${c} | ${SITE_NAME}`, c]);
  return { absolute: fit(ordered, TITLE_MAX) };
}

export function pageDescription(...candidates: string[]): string {
  return fit(candidates, DESCRIPTION_MAX);
}

/** "Online MBA" -> "MBA" */
export function degreeName(shortTitle: string): string {
  return shortTitle.replace(/^online\s+/i, "");
}

/** "A, B, C and D" */
export function listJoin(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} & ${items[items.length - 1]}`;
}
