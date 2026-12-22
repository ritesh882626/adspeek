import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  trailingSlash: true,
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
    return [
      { source: '/quote', headers: noStore },
      { source: '/quote/', headers: noStore },
      { source: '/quote/team', headers: noStore },
      { source: '/quote/team/', headers: noStore },
    ];
  },
};

export default nextConfig;
