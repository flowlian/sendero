import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./lib/i18n/request.ts');

const nextConfig: NextConfig = {
  // Enable React strict mode for better development experience
  reactStrictMode: true,

  // Image optimization config
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
    ],
  },

  // Environment variables available to the browser
  env: {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  },

  // Reverse-proxy PostHog through /ingest to avoid ad-blockers and keep events in-domain.
  // Targets EU region for GDPR compliance.
  skipTrailingSlashRedirect: true,

  // The trip request page moved from /buchen to /anfragen — keep old links working.
  async redirects() {
    return [
      {
        source: '/:locale(de|en|es)/buchen',
        destination: '/:locale/anfragen',
        permanent: true,
      },
      {
        source: '/buchen',
        destination: '/anfragen',
        permanent: true,
      },
      {
        source: '/:locale(de|en|es)/mtb-reisen-7-tage',
        destination: '/:locale/mtb-reisen',
        permanent: true,
      },
      {
        source: '/mtb-reisen-7-tage',
        destination: '/mtb-reisen',
        permanent: true,
      },
      // The old Trails pages are outdated: send visitors (and search engines) to the home page.
      { source: '/:locale(de|en|es)/trails', destination: '/:locale', permanent: true },
      { source: '/:locale(de|en|es)/trails/:path*', destination: '/:locale', permanent: true },
      { source: '/trails', destination: '/', permanent: true },
      { source: '/trails/:path*', destination: '/', permanent: true },
    ];
  },

  async rewrites() {
    return [
      {
        source: '/ingest/static/:path*',
        destination: 'https://eu-assets.i.posthog.com/static/:path*',
      },
      {
        source: '/ingest/:path*',
        destination: 'https://eu.i.posthog.com/:path*',
      },
      {
        source: '/ingest/decide',
        destination: 'https://eu.i.posthog.com/decide',
      },
    ];
  },
};

export default withNextIntl(nextConfig);
