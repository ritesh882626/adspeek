import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  trailingSlash: true,
  // The small local database is only for development. It is never sent to Vercel.
  serverExternalPackages: ['@electric-sql/pglite'],
  outputFileTracingExcludes: { '*': ['node_modules/@electric-sql/**', '.crm2-local/**'] },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
  },
  async redirects() {
    return [
      {
        source: '/blog',
        destination: '/guides/',
        permanent: true,
      },
      {
        source: '/blog/:slug',
        destination: '/guides/:slug/',
        permanent: true,
      },
      {
        source: '/shopify-development/gurgaon',
        destination: '/shopify-development/gurugram/',
        permanent: true,
      },
      {
        source: '/shopify-development/bengaluru',
        destination: '/shopify-development/bangalore/',
        permanent: true,
      },
    ];
  },
  async headers() {
    const noStore = [
      {
        key: 'Cache-Control',
        value: 'no-store',
      },
    ];
    const crmHeaders = [
      {
        key: 'Cache-Control',
        value: 'no-store',
      },
      {
        key: 'Referrer-Policy',
        value: 'no-referrer',
      },
    ];
    return [
      { source: '/quote', headers: noStore },
      { source: '/quote/', headers: noStore },
      { source: '/quote/team', headers: noStore },
      { source: '/quote/team/', headers: noStore },
      { source: '/crm', headers: crmHeaders },
      { source: '/crm/:path*', headers: crmHeaders },
      { source: '/client', headers: crmHeaders },
      { source: '/client/:path*', headers: crmHeaders },
      { source: '/q/:path*', headers: crmHeaders },
      { source: '/crm2/:path*', headers: crmHeaders },
      { source: '/client2/:path*', headers: crmHeaders },
      { source: '/q2/:path*', headers: crmHeaders },
    ];
  },
};

export default nextConfig;
