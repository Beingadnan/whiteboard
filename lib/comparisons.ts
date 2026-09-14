/**
 * Head-to-head comparison pages.
 *
 * Pairs are generated from the university data rather than hand-listed, but
 * only for combinations that a student would realistically weigh against each
 * other — universities that share at least two degree programmes. Comparing
 * institutions with no overlapping programmes would produce a page with nothing
 * to compare, which is exactly the thin content these pages must avoid.
 *
 * Everything shown is a published figure or a held accreditation. There is no
 * "winner": the page states which is cheaper, which holds the higher NAAC grade
 * and which has broader recognition, and lets the reader decide.
 */

import { universities, type University } from "./universitiesData";

export interface ComparisonPair {
  slug: string;
  a: University;
  b: University;
  /** Programme names offered by both. */
  sharedPrograms: string[];
}

/** Normalise "Online MBA" / "Distance MBA" to a comparable key. */
function programKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/^(online|distance)\s+/, "")
    .replace(/\s*\(.*\)\s*/, "")
    .trim();
}

function sharedPrograms(a: University, b: University): string[] {
  const aKeys = new Map(a.courses.map((c) => [programKey(c.name), c.name]));
  const shared: string[] = [];
  for (const c of b.courses) {
    const k = programKey(c.name);
    if (aKeys.has(k) && !shared.includes(aKeys.get(k)!)) shared.push(aKeys.get(k)!);
  }
  return shared;
}

function buildPairs(): ComparisonPair[] {
  const pairs: ComparisonPair[] = [];
  for (let i = 0; i < universities.length; i++) {
    for (let j = i + 1; j < universities.length; j++) {
      const a = universities[i];
      const b = universities[j];
      const shared = sharedPrograms(a, b);
      // Fewer than two shared programmes means there's nothing substantive to compare.
      if (shared.length < 2) continue;
      pairs.push({ slug: `${a.slug}-vs-${b.slug}`, a, b, sharedPrograms: shared });
    }
  }
  return pairs;
}

export const comparisonPairs: ComparisonPair[] = buildPairs();

export function getComparisonBySlug(slug: string): ComparisonPair | undefined {
  const clean = (slug || "").toLowerCase().trim();
  const direct = comparisonPairs.find((p) => p.slug === clean);
  if (direct) return direct;
  // Accept the reversed order too, so /b-vs-a resolves (and redirects) to /a-vs-b.
  const m = clean.match(/^(.+)-vs-(.+)$/);
  if (!m) return undefined;
  return comparisonPairs.find((p) => p.a.slug === m[2] && p.b.slug === m[1]);
}

/** Numeric value of a "₹16,500/Sem" style figure, for comparison. */
export function feeValue(fee: string): number {
  const digits = fee.replace(/[^\d]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

/** NAAC grades ranked for comparison: A++ > A+ > A. */
export function naacRank(grade: string): number {
  const g = grade.toUpperCase();
  if (g.includes("A++")) return 3;
  if (g.includes("A+")) return 2;
  if (g.includes("A")) return 1;
  return 0;
}
