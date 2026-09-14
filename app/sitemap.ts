import type { MetadataRoute } from "next";

import { SITE_URL, targetCities } from "../lib/site";
import { universities } from "../lib/universitiesData";
import { degreePrograms } from "../lib/coursesData";
import { everyCourse } from "../lib/derivedCourses";
import { comparisonPairs } from "../lib/comparisons";

/**
 * Generated from the data, not hand-maintained.
 *
 * The previous sitemap listed the flat /<name>-online URLs, which are now 301
 * redirects — a sitemap should only ever contain canonical, 200-returning URLs.
 * It also missed all 33 course pages entirely.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const url = (path: string) => `${SITE_URL}${path}`;

  const staticPages: MetadataRoute.Sitemap = [
    { url: url("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: url("/universities"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: url("/courses"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: url("/career-counselling"), lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: url("/about"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: url("/contact"), lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: url("/collaborate"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: url("/privacy"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: url("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: url("/refund"), lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const universityPages: MetadataRoute.Sitemap = universities.map((u) => ({
    url: url(`/universities/${u.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const degreeHubs: MetadataRoute.Sitemap = degreePrograms.map((d) => ({
    url: url(`/courses/${d.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }));

  const coursePages: MetadataRoute.Sitemap = everyCourse.map((c) => ({
    url: url(`/courses/${c.slug}`),
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const cityPages: MetadataRoute.Sitemap = targetCities.map((c) => ({
    url: url(`/online-degrees/${c.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const comparisonPages: MetadataRoute.Sitemap = comparisonPairs.map((p) => ({
    url: url(`/compare/${p.slug}`),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticPages,
    ...universityPages,
    ...degreeHubs,
    ...coursePages,
    ...cityPages,
    ...comparisonPages,
  ];
}
