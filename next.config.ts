import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Removes the `X-Powered-By: Next.js` response header, which advertises the
  // framework and version to anyone fingerprinting the stack for known CVEs.
  poweredByHeader: false,

  /**
   * Baseline security headers.
   *
   * No Content-Security-Policy yet: this site inlines JSON-LD and uses styled
   * third-party toasts, so a policy strict enough to be worth having needs a
   * nonce pipeline. Adding a permissive one here would be security theatre.
   * The headers below are the ones that are unambiguously safe to set.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            // 2 years, subdomains included — matches the preload-list criteria.
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          // Stop browsers MIME-sniffing a response into something executable.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Send the full referrer within the site, origin-only cross-site.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
    ];
  },

  images: {
    qualities: [75, 100],
    remotePatterns: [
      // Images uploaded in Sanity Studio.
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
        pathname: '/images/**',
      },
      {
        protocol: 'https',
        hostname: 'www.manipaldubai.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'manipalblobstorage.blob.core.windows.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.nmims.edu',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'edukyu.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'collegesgyan.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'gcetl.in',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'motion.ac.in',
        pathname: '/**',
      },
    ],
  },
  /**
   * These were previously `rewrites`, which served identical content at two
   * URLs with no canonical distinction — splitting authority across duplicates.
   * As permanent redirects, /universities/[slug] is the single canonical page
   * and any link equity on the flat URLs consolidates into it.
   */
  async redirects() {
    const map: Record<string, string> = {
      '/amity-university-online': 'amity-university',
      '/amity-univeristy-online': 'amity-university', // known misspelling in the wild
      '/uttaranchal-university-online': 'uttaranchal-university',
      '/sikkim-manipal-university-online': 'sikkim-manipal-university',
      '/manipal-university-jaipur-online': 'manipal-university-jaipur',
    };
    // MIT, Mangalayatan and SMU's BCA are no longer listed. Their old university and
    // course URLs point at the nearest live page instead of 404ing.
    const retired: Record<string, string> = {
      '/mit-university-online': '/universities',
      '/mangalayatan-university-online': '/universities',
      '/universities/mit-university': '/universities',
      '/universities/mangalayatan-university': '/universities',
      '/courses/online-mba-mit-university': '/courses/mba-online',
      '/courses/online-mca-mit-university': '/courses/mca-online',
      '/courses/online-mba-mangalayatan-university': '/courses/mba-online',
      '/courses/online-bca-mangalayatan-university': '/courses/bca-online',
      '/courses/online-bba-mangalayatan-university': '/courses/bba-online',
      '/courses/online-bcom-mangalayatan-university': '/courses/bcom-online',
      '/courses/online-mcom-mangalayatan-university': '/courses/mcom-online',
      '/courses/online-bca-sikkim-manipal-university': '/courses/bca-online',
    };
    return [
      ...Object.entries(map).map(([source, slug]) => ({
        source,
        destination: `/universities/${slug}`,
        permanent: true,
      })),
      ...Object.entries(retired).map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
    ];
  },
};

export default nextConfig;
