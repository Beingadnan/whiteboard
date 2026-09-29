import { cache } from "react";

import { ADMISSION_YEAR } from "@/lib/seo";

import { getCatalog } from "./catalog";
import { formatPhone, inr, perSem, perYear } from "./format";
import { DOC_BY_ID_QUERY } from "./queries";
import { query } from "./source";
import type { Catalog, Degree, FeeLevel, FeeRow, Office, Offering, University } from "./types";

export { getCatalog } from "./catalog";
export * from "./format";
export type * from "./types";
export type * from "./pages";

/* ── Lookups ─────────────────────────────────────────────────────────────── */

/** Resolves the canonical slug and the legacy "<slug>-online" form. */
export async function getUniversity(slug: string): Promise<University | undefined> {
  const clean = (slug || "").toLowerCase().trim();
  const { universities } = await getCatalog();
  return universities.find((u) => u.slug === clean || `${u.slug}-online` === clean);
}

export async function getDegree(slugOrAlias: string): Promise<Degree | undefined> {
  const clean = (slugOrAlias || "").toLowerCase().trim();
  const { degrees } = await getCatalog();
  return degrees.find((d) => d.slug === clean || d.aliases.includes(clean));
}

export async function getOffering(slug: string): Promise<Offering | undefined> {
  const clean = (slug || "").toLowerCase().trim();
  const { offerings } = await getCatalog();
  return offerings.find((o) => o.slug === clean);
}

export async function getCity(slug: string) {
  const clean = (slug || "").toLowerCase().trim();
  const { cities } = await getCatalog();
  return cities.find((c) => c.slug === clean);
}

/* ── Fees ────────────────────────────────────────────────────────────────── */

export interface FeeTable {
  level: FeeLevel;
  title: string;
  columns: { key: "total" | "oneTime" | "semester" | "annual"; label: string }[];
  rows: { name: string; slug?: string; cells: Record<string, string>; note?: string }[];
}

const LEVEL_TITLES: Record<FeeLevel, string> = {
  ug: "Undergraduate (UG) – Fee Structure (INR)",
  pg: "Postgraduate (PG) – Fee Structure (INR)",
  integrated: "Integrated UG + PG – Fee Structure (INR)",
  other: "Other programmes – Fee Structure (INR)",
};

/**
 * A university's full fee structure: every programme's main fee and its
 * variants, plus the extra rows kept on the university itself. Built from the
 * same numbers the course pages use, so the two cannot disagree.
 */
export function universityFeeTables(u: University): FeeTable[] {
  const rows: (FeeRow & { slug?: string })[] = [];
  for (const o of u.offerings) {
    const level: FeeLevel = o.degree.degreeType === "Undergraduate" ? "ug" : "pg";
    rows.push({ name: o.feeLabel, level, slug: o.slug, ...pickFees(o.fees) });
    for (const v of o.variants) rows.push({ ...v, level: v.level ?? level });
  }
  for (const r of u.extraFeeRows) rows.push({ ...r, level: r.level ?? "other" });

  const order: FeeLevel[] = ["ug", "pg", "integrated", "other"];
  return order
    .map((level): FeeTable | null => {
      const group = rows.filter((r) => r.level === level);
      if (!group.length) return null;
      const columns: FeeTable["columns"] = (
        [
          { key: "total", label: "Total fee" },
          { key: "oneTime", label: "One-time fee" },
          { key: "semester", label: "Semester fee" },
          { key: "annual", label: "Annual fee" },
        ] as const
      ).filter((c) => group.some((r) => typeof r[c.key] === "number"));
      return {
        level,
        title: LEVEL_TITLES[level],
        columns,
        rows: group.map((r) => ({
          name: r.name,
          slug: r.slug,
          note: r.note,
          cells: {
            total: inr(r.total),
            oneTime: r.oneTime != null ? inr(r.oneTime) : "—",
            semester: r.semester != null ? perSem(r.semester) : "—",
            annual: r.annual != null ? perYear(r.annual) : "—",
          },
        })),
      };
    })
    .filter((t): t is FeeTable => t !== null);
}

function pickFees(f: Offering["fees"]) {
  return { total: f.total, oneTime: f.oneTime, semester: f.semester, annual: f.annual };
}

/** One-line payment plan, e.g. "Sem ₹56,300 · One-time ₹2,07,000". */
export function planSummary(f: Offering["fees"]): string {
  const parts = [
    f.semester != null ? `Sem ${inr(f.semester)}` : null,
    f.annual != null ? `Year ${inr(f.annual)}` : null,
    f.oneTime != null ? `One-time ${inr(f.oneTime)}` : null,
  ].filter(Boolean);
  return parts.join(" · ") || "Full fee";
}

/** The cheapest offering of a degree by total fee. */
export function cheapestOf(offerings: Offering[]): Offering | undefined {
  return [...offerings].sort((a, b) => a.fees.total - b.fees.total)[0];
}

/* ── Comparisons ─────────────────────────────────────────────────────────── */

export interface ComparisonPair {
  slug: string;
  a: University;
  b: University;
  /** Degrees offered by both, in degree order. */
  shared: { degree: Degree; a: Offering; b: Offering }[];
}

/**
 * Head-to-head pages for universities sharing at least two degrees — fewer
 * than that leaves nothing substantive to compare.
 */
export const getComparisonPairs = cache(async (): Promise<ComparisonPair[]> => {
  const { universities, degrees } = await getCatalog();
  const pairs: ComparisonPair[] = [];
  for (let i = 0; i < universities.length; i++) {
    for (let j = i + 1; j < universities.length; j++) {
      const a = universities[i];
      const b = universities[j];
      const shared = degrees
        .map((degree) => {
          const oa = a.offerings.find((o) => o.degree.id === degree.id);
          const ob = b.offerings.find((o) => o.degree.id === degree.id);
          return oa && ob ? { degree, a: oa, b: ob } : null;
        })
        .filter((x): x is ComparisonPair["shared"][number] => x !== null);
      if (shared.length >= 2) pairs.push({ slug: `${a.slug}-vs-${b.slug}`, a, b, shared });
    }
  }
  return pairs;
});

export async function getComparison(slug: string): Promise<ComparisonPair | undefined> {
  const clean = (slug || "").toLowerCase().trim();
  const pairs = await getComparisonPairs();
  const direct = pairs.find((p) => p.slug === clean);
  if (direct) return direct;
  const m = clean.match(/^(.+)-vs-(.+)$/);
  return m ? pairs.find((p) => p.a.slug === m[2] && p.b.slug === m[1]) : undefined;
}

export function naacRank(grade: string): number {
  const g = grade.toUpperCase();
  if (g.includes("A++")) return 3;
  if (g.includes("A+")) return 2;
  if (g.includes("A")) return 1;
  return 0;
}

/* ── Pages ───────────────────────────────────────────────────────────────── */

/** A page singleton by id. Missing fields fall back to the page's own defaults. */
export const getPage = cache(async <T,>(id: string): Promise<Partial<T>> => {
  return (await query<T | null>(DOC_BY_ID_QUERY, { id })) ?? {};
});

/** Values for {tokens} in editor-written text. */
export function tokens(c: Catalog): Record<string, string | number> {
  return {
    universityCount: c.universities.length,
    degreeCount: c.degrees.length,
    programmeCount: c.offerings.length,
    year: ADMISSION_YEAR,
    siteName: c.settings.siteName,
    foundingYear: c.settings.foundingYear ?? "",
    studentsHelped: c.settings.claims.studentsHelped ?? "",
    phone: formatPhone(c.settings.phone),
  };
}

/* ── Contact helpers ─────────────────────────────────────────────────────── */

export function whatsappHref(c: Catalog, message?: string): string {
  const base = `https://wa.me/${c.settings.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Head office first, then the others — the order every page lists them in. */
export function offices(c: Catalog): Office[] {
  return [c.settings.address, ...c.settings.otherOffices].filter((o) => o.street || o.locality);
}

/** "A-84, …, Sector 4, Noida, Uttar Pradesh" */
export function officeLine(o: Office, withRegion = true): string {
  return [o.street, o.locality, withRegion ? o.region : undefined].filter(Boolean).join(", ");
}

export function officeMapLinks(o: Office) {
  const q = o.mapQuery || [o.street, o.locality, o.region, o.postalCode].filter(Boolean).join(", ");
  return {
    embed: `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`,
    link: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  };
}

/** Map links for the head office. */
export function mapLinks(c: Catalog) {
  return officeMapLinks(c.settings.address);
}
