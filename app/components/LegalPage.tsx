import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PortableText, type PortableTextComponents } from "@portabletext/react";

import { getPage, type LegalPageContent } from "@/lib/content";

/**
 * Privacy, terms and refund pages. Content is one rich-text field per page in
 * Sanity; every "Heading" block starts a new card, which reproduces the
 * original hand-coded layout while letting editors add or reorder sections.
 */

type Block = { _type?: string; style?: string };

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => <h2 className="text-2xl font-bold text-slate-900 mb-4">{children}</h2>,
    h3: ({ children }) => <h3 className="text-lg font-bold text-slate-900 mt-4 mb-2">{children}</h3>,
    normal: ({ children }) => <p className="text-slate-600 leading-relaxed mb-4 last:mb-0">{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className="list-disc list-inside space-y-2 text-slate-600 mb-4 last:mb-0">{children}</ul>,
    number: ({ children }) => <ol className="list-decimal list-inside space-y-2 text-slate-600 mb-4 last:mb-0">{children}</ol>,
  },
  marks: {
    strong: ({ children }) => <strong>{children}</strong>,
    link: ({ value, children }) => {
      const href: string = value?.href ?? "#";
      const cls = "text-[#17356b] hover:underline font-medium";
      return href.startsWith("/") ? (
        <Link href={href} className={cls}>{children}</Link>
      ) : (
        <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      );
    },
  },
};

/** Split the body into cards at each h2. */
function cards(body: Block[]): Block[][] {
  const out: Block[][] = [];
  for (const b of body) {
    if (b._type === "block" && b.style === "h2") out.push([b]);
    else if (out.length) out[out.length - 1].push(b);
    else out.push([b]);
  }
  return out;
}

function monthYear(iso?: string): string | null {
  if (!iso) return null;
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export async function legalMetadata(
  id: string,
  path: string,
  fallback: { title: string; description: string }
): Promise<Metadata> {
  const page = await getPage<LegalPageContent>(id);
  const title = page.seo?.title || fallback.title;
  const description = page.seo?.description || fallback.description;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title, description },
  };
}

export default async function LegalPage({ id }: { id: string }) {
  const page = await getPage<LegalPageContent>(id);
  if (!page.title) notFound();

  // Last word of the title gets the brand gradient, as in the original design.
  const words = page.title.trim().split(/\s+/);
  const last = words.pop();
  const updated = monthYear(page.lastUpdated);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative py-24 overflow-hidden bg-gradient-to-b from-white to-slate-50">
        <div className="absolute inset-0 overflow-hidden" aria-hidden>
          <div className="absolute w-[500px] h-[500px] bg-gradient-to-br from-[#3b73b4]/15 to-[#d97706]/15 rounded-full blur-[100px] -top-[150px] -right-[150px] animate-pulse" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <span className="inline-block px-6 py-2.5 mb-6 bg-[#17356b]/10 border border-[#17356b]/20 rounded-full text-sm font-semibold text-[#17356b]">
            Legal
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight text-slate-900 mb-6">
            {words.join(" ")}{words.length ? " " : ""}
            <span className="bg-gradient-to-r from-[#17356b] via-[#b45309] to-[#d97706] bg-clip-text text-transparent">
              {last}
            </span>
          </h1>
          {page.intro && <p className="text-lg text-slate-600 mb-2">{page.intro}</p>}
          {updated && <p className="text-lg text-slate-600">Last updated: {updated}</p>}
        </div>
      </section>

      {/* Content */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6 space-y-8">
          {cards((page.body ?? []) as Block[]).map((blocks, i) => (
            <div key={i} className="bg-slate-50 rounded-2xl p-8 border border-slate-200">
              <PortableText value={blocks as never} components={components} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
