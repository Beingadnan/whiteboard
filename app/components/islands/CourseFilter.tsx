"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export interface FilterableCourse {
  slug: string;
  title: string;
  shortTitle: string;
  category: string;
  categoryLabel: string;
  level: string;
  university: string;
  universitySlug: string;
  duration: string;
  fee: string;
  emi: string;
  tag: string;
}

const CATEGORIES = [
  { id: "all", label: "All programmes" },
  { id: "business", label: "Management" },
  { id: "technology", label: "Computer & IT" },
  { id: "commerce", label: "Commerce" },
  { id: "arts", label: "Arts & Humanities" },
];

const LEVELS = [
  { id: "all", label: "All levels" },
  { id: "Undergraduate", label: "Undergraduate" },
  { id: "Postgraduate", label: "Postgraduate" },
];

/**
 * Filters an already-server-rendered list.
 *
 * Every course is rendered into the DOM; filtering only sets `hidden` on the
 * non-matching cards. That keeps all 25 programme links crawlable without
 * JavaScript, while still giving users instant filtering.
 */
export default function CourseFilter({ courses }: { courses: FilterableCourse[] }) {
  const [category, setCategory] = useState("all");
  const [level, setLevel] = useState("all");
  const [query, setQuery] = useState("");

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return new Set(
      courses
        .filter((c) => {
          if (category !== "all" && c.category !== category) return false;
          if (level !== "all" && c.level !== level) return false;
          if (
            q &&
            !`${c.title} ${c.university} ${c.shortTitle}`.toLowerCase().includes(q)
          )
            return false;
          return true;
        })
        .map((c) => c.slug)
    );
  }, [courses, category, level, query]);

  const controlBase =
    "px-3.5 py-2 rounded-xl text-xs font-semibold transition border " +
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-400";

  return (
    <div className="mt-8">
      {/* Controls */}
      <div className="flex flex-col gap-4">
        <div>
          <label htmlFor="course-search" className="sr-only">
            Search programmes
          </label>
          <input
            id="course-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by degree or university…"
            className="w-full sm:max-w-md px-4 py-2.5 text-sm rounded-xl border border-[color:var(--border-subtle)]
                       bg-[color:var(--surface-page)] text-[color:var(--text-primary)]
                       placeholder:text-[color:var(--text-muted)]
                       focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500"
          />
        </div>

        <fieldset className="m-0 p-0 border-0">
          <legend className="sr-only">Filter by subject area</legend>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
                className={`${controlBase} ${
                  category === c.id
                    ? "bg-brand-700 text-white border-brand-700"
                    : "bg-[color:var(--surface-page)] text-[color:var(--text-secondary)] border-[color:var(--border-subtle)] hover:border-brand-400"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="m-0 p-0 border-0">
          <legend className="sr-only">Filter by level</legend>
          <div className="flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={level === l.id}
                onClick={() => setLevel(l.id)}
                className={`${controlBase} ${
                  level === l.id
                    ? "bg-ink-800 text-white border-ink-800"
                    : "bg-[color:var(--surface-page)] text-[color:var(--text-secondary)] border-[color:var(--border-subtle)] hover:border-ink-400"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <p aria-live="polite" className="mt-4 text-xs text-[color:var(--text-muted)]">
        Showing {matches.size} of {courses.length} programmes
      </p>

      {/* Cards — all rendered, non-matching hidden */}
      <ul className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 list-none p-0 m-0">
        {courses.map((c) => (
          <li
            key={c.slug}
            hidden={!matches.has(c.slug)}
            className="flex flex-col rounded-2xl border border-[color:var(--border-subtle)]
                       bg-[color:var(--surface-page)] p-5 shadow-[var(--shadow-card)]"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="px-2 py-0.5 rounded bg-brand-50 text-brand-800 text-[10px] font-bold">
                {c.categoryLabel}
              </span>
              <span className="text-[10px] font-semibold text-[color:var(--text-muted)]">
                {c.duration}
              </span>
            </div>

            <h3 className="text-sm font-bold leading-snug">
              <Link href={`/courses/${c.slug}`} className="hover:text-brand-700">
                {c.title}
              </Link>
            </h3>

            <p className="mt-1.5 text-xs text-[color:var(--text-secondary)]">
              <Link
                href={`/universities/${c.universitySlug}`}
                className="hover:text-brand-700 hover:underline"
              >
                {c.university}
              </Link>
            </p>

            <div className="mt-auto pt-4 mt-4 border-t border-[color:var(--border-subtle)] flex items-end justify-between gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-wide text-[color:var(--text-muted)]">
                  Total fee
                </div>
                <div className="text-base font-black text-amber-700">{c.fee}</div>
                {c.emi && (
                  <div className="text-[10px] text-verify-700 font-semibold">EMI {c.emi}</div>
                )}
              </div>
              <Link
                href={`/courses/${c.slug}`}
                className="px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold transition whitespace-nowrap"
              >
                Details
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
