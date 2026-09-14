"use client";

import { useEffect, useState } from "react";

export interface SectionNavProps {
  sections: { id: string; label: string }[];
}

/**
 * Sticky in-page navigation that highlights the section currently in view.
 *
 * Uses real anchor links, so the navigation works (and is crawlable) without
 * JavaScript; the scroll-spy highlight is progressive enhancement.
 */
export default function SectionNav({ sections }: SectionNavProps) {
  const [active, setActive] = useState<string>(sections[0]?.id ?? "");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );

    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav
      aria-label="On this page"
      className="sticky top-0 z-30 bg-[color:var(--surface-raised)]/95 backdrop-blur
                 border-b border-[color:var(--border-subtle)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ul className="flex items-center gap-2 overflow-x-auto py-3 scrollbar-hide list-none m-0 p-0">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? "true" : undefined}
                className={`inline-block px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-trust-400
                  ${
                    active === s.id
                      ? "bg-trust-700 text-white"
                      : "bg-[color:var(--surface-sunken)] text-[color:var(--text-secondary)] hover:text-[color:var(--text-primary)]"
                  }`}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
