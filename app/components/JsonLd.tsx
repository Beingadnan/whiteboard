/**
 * Server-rendered JSON-LD.
 *
 * This is intentionally NOT a client component. The previous implementation
 * appended the <script> from a useEffect, which meant the structured data only
 * existed after hydration — invisible to AI crawlers (GPTBot, ClaudeBot,
 * PerplexityBot) that do not execute JavaScript. Rendering the tag during SSR
 * puts it in the raw HTML where every crawler can read it.
 */

export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Schema content is built from our own trusted data modules.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
