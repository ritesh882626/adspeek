import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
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
