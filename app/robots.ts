import type { MetadataRoute } from "next";

import { SITE_URL } from "../lib/site";

/**
 * AI crawlers are explicitly allowed.
 *
 * This is a deliberate choice for an advisory site: being quotable by answer
 * engines (ChatGPT, Claude, Perplexity, Google AI Overviews) is a distribution
 * channel, not a leak — everything published here is public guidance we want
 * cited. /llms.txt gives those crawlers a clean, structured summary.
 */
export default function robots(): MetadataRoute.Robots {
  
  const aiCrawlers = [
    "GPTBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "ClaudeBot",
    "Claude-User",
    "Claude-SearchBot", 
    "anthropic-ai",
    "PerplexityBot",
    "Perplexity-User",
    "Google-Extended",
    "Applebot-Extended",
    "Bingbot",
    "CCBot",
    "Amazonbot",
    "Meta-ExternalAgent",
    "cohere-ai",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /api/ holds lead-submission endpoints only — nothing to index.
        disallow: ["/api/"],
      },
      ...aiCrawlers.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: ["/api/"],
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
