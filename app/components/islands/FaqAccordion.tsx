"use client";

import { useState } from "react";

export interface FaqAccordionProps {
  faqs: { question: string; answer: string }[];
  /** Index open on first render; -1 for all closed. */
  defaultOpen?: number;
}

/**
 * Accessible FAQ accordion.
 *
 * The answer text is always present in the DOM (hidden with [hidden], not
 * conditionally rendered) so crawlers that don't run JS still read every answer
 * — this is what keeps the visible content consistent with the FAQPage schema
 * emitted server-side alongside it.
 */
export default function FaqAccordion({ faqs, defaultOpen = 0 }: FaqAccordionProps) {
  const [open, setOpen] = useState<number>(defaultOpen);

  if (!faqs.length) return null;

  return (
    <div className="space-y-3">
      {faqs.map((faq, i) => {
        const isOpen = open === i;
        const panelId = `faq-panel-${i}`;
        const btnId = `faq-btn-${i}`;
        return (
          <div
            key={faq.question}
            className="rounded-xl border border-[color:var(--border-subtle)] bg-[color:var(--surface-raised)] overflow-hidden"
          >
            <h3>
              <button
                id={btnId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="w-full px-5 py-4 text-left flex items-start justify-between gap-4
                           hover:bg-[color:var(--surface-sunken)] transition
                           focus:outline-none focus-visible:ring-2 focus-visible:ring-trust-400 focus-visible:ring-inset"
              >
                <span className="text-sm font-semibold text-[color:var(--text-primary)]">
                  {faq.question}
                </span>
                <span
                  aria-hidden
                  className={`mt-0.5 shrink-0 text-trust-600 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                >
                  ▾
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              hidden={!isOpen}
              className="px-5 pb-4 pt-1 text-sm leading-relaxed text-[color:var(--text-secondary)]
                         border-t border-[color:var(--border-subtle)]"
            >
              {faq.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
