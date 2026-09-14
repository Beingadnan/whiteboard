import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 100],
    remotePatterns: [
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
      '/mit-university-online': 'mit-university',
      '/mangalayatan-university-online': 'mangalayatan-university',
    };
    return Object.entries(map).map(([source, slug]) => ({
      source,
      destination: `/universities/${slug}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
